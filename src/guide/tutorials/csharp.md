# C# and .NET

[Run the transfer](/guide/tutorials/index.md#run-the-transfer)

The C# SDK connects .NET applications to Torii. Use it to read ledger state,
build and sign transactions, wait for finality, and stream events. The source is
in the `csharp/` directory of the Iroha repository.

It targets .NET 10 and signs with Ed25519 keys only. For an account with another
key type, use the [Rust](/guide/tutorials/rust.md) or
[JavaScript](/guide/tutorials/javascript.md) SDK.

## Install

You need the .NET 10 SDK. `csharp/global.json` pins the version that the
repository is built with. Clone the repository at the same revision as your
node, then build the SDK:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Reference the project from your application:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Native Library

The SDK encodes and signs ordinary transactions in managed code. Some features
call the native `connect_norito_bridge` library instead:

- creating an account ID from a public key
- encoding names, such as domain names and metadata keys
- privacy functions, confidential notes, and Kaigi proofs

Build the library with the pinned Rust toolchain from the root of the
repository:

```bash
cargo build --locked --release -p connect_norito_bridge
```

Then copy it from `target/release` next to your application's assemblies, or add
that directory to the system's library search path:

| System | File |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

The library must come from the same source revision as the SDK. Without it, the
features above fail with an error that names the missing library.

## Connect

The examples read the environment variables from
[Prepare a Local Network](/guide/tutorials/index.md#prepare-a-local-network).

```csharp
using Hyperledger.Iroha;
using Hyperledger.Iroha.Crypto;
using Hyperledger.Iroha.Http;
using Hyperledger.Iroha.Query;
using Hyperledger.Iroha.Torii;
using Hyperledger.Iroha.Transactions;

static string Env(string name) =>
    Environment.GetEnvironmentVariable(name)
    ?? throw new InvalidOperationException($"Set {name}.");

var networkId = NetworkId.Parse(Env("IROHA_NETWORK_ID"));
var seed = Convert.FromHexString(Env("IROHA_PRIVATE_KEY_HEX"));

using var keyPair = Ed25519KeyPair.FromSeed(seed);
var accountId = keyPair.ToAccountAddress().ToI105();

using var credentials = new CanonicalRequestCredentials(accountId, seed);
using var client = new IrohaClient(
    new Uri(Env("IROHA_TORII_URL")),
    new ToriiClientOptions
    {
        NetworkId = networkId,
        CanonicalRequestCredentials = credentials,
    });
```

`client.Torii` holds the HTTP calls. `client.Ledger` builds, signs, and submits
transactions. The credentials sign the requests that need an account signature,
such as a fee quote.

`ToI105()` writes the account ID for the default address prefix, 753. For the
Taira testnet, call `ToI105(AccountAddress.TestChainDiscriminant)`, which uses
the prefix 369. `AccountAddress` is in the `Hyperledger.Iroha.Address`
namespace.

To create a new key, call `Ed25519KeyPair.Generate()` and store the result of
`ExportPrivateKeySeed()` in a secret store. Dispose the key pair when you finish;
this clears its copy of the seed.

## Read

```csharp
var capabilities = await client.Torii.GetNodeCapabilitiesAsync();
Console.WriteLine(
    $"ABI {capabilities.AbiVersion}, data model {capabilities.DataModelVersion}");

await foreach (var balance in client.Torii
    .AccountAssets(accountId)
    .EnumerateAsync(new ListQuery { Limit = 100 }))
{
    Console.WriteLine($"{balance.Asset} {balance.Quantity}");
}
```

`EnumerateAsync` requests the next page when the loop reaches it. Use
`GetPageAsync` to read one page yourself; it returns `Items`, `NextCursor`, and
`Total`. The same query type works for every collection:

| Property or method | Rows |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | registered objects |
| `AccountAssets(id)`, `AssetHolders(id)` | balances of one account, or of one asset |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | committed history, newest first |
| `AccountPermissions(id)` | permissions of one account |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | financial agreements |
| `ContractActivity`, `ContractEvents` | contract calls and events |

A filter is built from a field name:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Use `client.Torii.GetHealthAsync()` for a check that needs no credentials.

## Submit and Confirm

```csharp
var transaction = client.Ledger
    .BuildTransaction(
        networkId,
        accountId,
        FeePaymentIntent.Authority(Array.Empty<FeeChargeLimit>()))
    .TransferAsset(Env("IROHA_ASSET_DEFINITION"), "1", Env("IROHA_RECIPIENT"));

var signed = await client.Ledger.QuoteAndSignAsync(transaction, seed);
var hash = signed.Transaction.TransactionHashHex;
Console.WriteLine($"Submitting {hash}");

var status = await client.Ledger.SubmitAndWaitAsync(
    signed.Transaction,
    new PipelineSubmitOptions { Timeout = TimeSpan.FromSeconds(60) });
Console.WriteLine($"Applied in block {status.BlockHeight}");
```

`FeePaymentIntent.Authority` says that the signing account pays the fee. The
empty limits are a draft. `QuoteAndSignAsync` asks Torii for the exact fee of
this payload, puts the returned limits into it, and signs. The network never
charges more than the signed limits.

`SubmitAndWaitAsync` polls until the transaction is `Applied`. By default it
polls once a second for 30 seconds. Save the hash before you submit, so that you
can check the outcome after a timeout:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` runs all three steps in one call. A transaction
expires 100 seconds after its creation unless you call
`SetTimeToLiveMilliseconds`.

The transaction builder has typed methods for these actions:

- transfer an asset, a domain, an asset definition, or an NFT
- mint and burn an asset
- set and remove metadata on accounts, domains, asset definitions, assets, NFTs,
  and triggers
- execute a trigger and change its repetitions
- call a smart contract, with `AddContractCall`
- cancel an asset lock, change a plain governance vote, and manage SoraFS
  replication orders

It has no typed method to register a domain, an account, or an asset definition.
Use the [CLI](/get-started/operate-iroha-via-cli.md) or another SDK for those.

## Stream Events

::: warning
The stream is live only. It does not replay events that happened before it
opened, so open it before you submit, and read the status or the transaction
history after a reconnect. An event tells you what one node saw; use
`SubmitAndWaitAsync` to decide whether a payment succeeded.
:::

```csharp
using var stop = new CancellationTokenSource(TimeSpan.FromMinutes(1));

var filter = Filter.Field("tx_hash").Eq(hash)
    & Filter.Field("tx_status").In("Approved", "Rejected");

await foreach (var item in client.Torii.StreamPipelineEventsAsync(filter, stop.Token))
{
    if (item is ToriiTransactionEvent update)
    {
        Console.WriteLine($"{update.Hash} {update.Status} {update.RejectionCode}");
        break;
    }
}
```

`StreamEventsAsync` returns every event type, and `StreamProofEventsAsync`
returns proof verification events.

## Handle Errors

| Exception | Meaning |
| --- | --- |
| `ToriiApiException` | Torii rejected the request. Read `StatusCode`, `Code`, `Message`, and `RejectCode`. |
| `ListQueryException`, `FilterSyntaxException` | The query is invalid. The SDK did not send it. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | The SDK and the node come from different revisions. |
| `ToriiStreamException` | The event stream ended with an error. |
| `InvalidOperationException` from a wait | The transaction ended as `Rejected` or `Expired`. |
| `TimeoutException` from a wait | The outcome is unknown. Check the hash; do not send a new transaction. |

## Run the Sample

The repository contains a console sample. It reads from the node, then quotes
and signs a transfer, but does not submit it:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` shows how to redeem confidential notes.

## Other Features

The SDK also covers sponsored fees, multisig proposals, contract calls and
views, the explorer collections and streams, aliases, the testnet faucet, the
Sora VPN, SoraFS reputation, and optical QR transfer.

[Kaigi](/guide/tutorials/kaigi.md) support is limited to call records, deposits,
and usage claims. The C# SDK does not encrypt or decrypt call audio and video.

See the
[C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md)
for the API of each module.
