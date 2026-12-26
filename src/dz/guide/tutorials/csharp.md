---
translation_locale: dz
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# C# དང་ .NET {#c-and-net}

[སྤོ་སོར་འབད་ནི](/dz/guide/tutorials/index.md#run-the-transfer)

C# SDK གིས་ .NET གློག་རིམ་ཚུ་ Torii དང་མཐུདཔ་ཨིན། རྩིས་དེབ་ཀྱི་གནས་སྟངས་ལྷག་ནི་ ཚོང་འབྲེལ་བཟོ་སྟེ་མིང་རྟགས་བཀོད་ནི་ མཐའ་བཅད་ཚུན་བསྒུག་ནི་དང་ འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི་ལུ་འདི་ལག་ལེན་འཐབ། འབྱུང་ཁུངས་ཀོཌི་དེ་ Iroha ཀོཌི་མཛོད་ཀྱི་ `csharp/` སྣོད་ཐོ་ནང་ཡོད།

འདི་ .NET 10 གི་དོན་ལུ་བཟོ་ཡོདཔ་དང་ Ed25519 ལྡེ་མིག་གིས་རྐྱངམ་ཅིག་མིང་རྟགས་བཀོདཔ་ཨིན། ལྡེ་མིག་རིགས་གཞན་ཡོད་པའི་རྩིས་ཐོ་ལུ་ [Rust](/dz/guide/tutorials/rust.md) ཡང་ན་ [JavaScript](/dz/guide/tutorials/javascript.md) SDK ལག་ལེན་འཐབ།

## གཞི་བཙུགས {#install}

.NET 10 SDK དགོ། `csharp/global.json` གིས་ཀོཌི་མཛོད་བཟོ་སྐྲུན་འབད་སྐབས་ལག་ལེན་འཐབ་མི་ཐོན་རིམ་གཏན་འཁེལ་བཟོཝ་ཨིན། ཁྱོད་ཀྱི་མཐུད་མཚམས་དང་བསྐྱར་བཅོས་གཅིག་པའི་ཀོཌི་མཛོད་འདྲ་བཤུས་འབད་དེ་ SDK བཟོ་སྐྲུན་འབད།

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

ཁྱོད་ཀྱི་གློག་རིམ་ནང་ལས་ལས་འགུལ་ལུ་གཞི་བསྟུན་འབད།

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### རང་ལུགས་དཔེ་མཛོད {#native-library}

SDK གིས་ཚོང་འབྲེལ་སྤྱིར་བཏང་ཚུ་ འཛིན་སྐྱོང་ཅན་གྱི་ཀོཌི་ནང་ཨེན་ཀོཌི་འབད་དེ་མིང་རྟགས་བཀོདཔ་ཨིན། ཁྱད་ཆོས་ལ་ལུ་ཅིག་གིས་དེ་གི་ཚབ་ལུ་ རང་ལུགས་དཔེ་མཛོད་ `connect_norito_bridge` འབོདཔ་ཨིན།

- མི་མང་ལྡེ་མིག་ལས་རྩིས་ཐོའི་ ID བཟོ་ནི
- མངའ་ཁོངས་ཀྱི་མིང་དང་མེ་ཊ་ཌེ་ཊ་གི་ལྡེ་མིག་བཟུམ་གྱི་མིང་ཚུ་ཨེན་ཀོཌི་འབད་ནི
- སྒེར་གསང་གི་ལས་འགན་ཚུ་དང་ གསང་བའི་ཊོ་ཀེན་ཐོ་ དེ་ལས་ Kaigi བདེན་ཁུངས་ཚུ

ཀོཌི་མཛོད་ཀྱི་རྩ་བ་ལས་ ཐོན་རིམ་གཏན་འཁེལ་བཟོ་མི་ Rust ལག་ཆས་ཀྱི་ཚོགས་ལག་ལེན་འཐབ་སྟེ་དཔེ་མཛོད་བཟོ་སྐྲུན་འབད།

```bash
cargo build --locked --release -p connect_norito_bridge
```

དེ་ལས་ `target/release` ལས་ཁྱོད་ཀྱི་གློག་རིམ་གྱི་སྦྱོར་ཚན་ཚུ་ཡོད་སར་འདྲ་བཤུས་འབད་ ཡང་ན་སྣོད་ཐོ་དེ་རིམ་ལུགས་ཀྱི་དཔེ་མཛོད་འཚོལ་ལམ་ལུ་ཁ་སྐོང་རྐྱབ།

| རིམ་ལུགས | ཡིག་སྣོད |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

དཔེ་མཛོད་དེ་ SDK དང་འབྱུང་ཁུངས་ཀོཌི་གི་བསྐྱར་བཅོས་གཅིག་པ་ལས་འོང་དགོ། དེ་མེད་པ་ཅིན་ གོང་གི་ཁྱད་ཆོས་ཚུ་གིས་ལཱ་མ་འབད་བར་ མ་ཚང་མི་དཔེ་མཛོད་ཀྱི་མིང་སྟོན་པའི་འཛོལ་བ་འཐོནམ་ཨིན།

## མཐུད་ནི {#connect}

དཔེ་ཚུ་གིས་ [ས་གནས་ཡོངས་འབྲེལ་གྲ་སྒྲིག་འབད་ནི](/dz/guide/tutorials/index.md#prepare-a-local-network) ནང་གི་མཐའ་འཁོར་འགྱུར་ཅན་ཚུ་ལྷགཔ་ཨིན།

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

HTTP འབོད་ནི་ཚུ་ `client.Torii` ནང་ཡོད། `client.Ledger` གིས་ཚོང་འབྲེལ་བཟོ་ མིང་རྟགས་བཀོད་དེ་ཕུལཝ་ཨིན། འཐུས་ཀྱི་སྔོན་རྩིས་བཟུམ་གྱི་རྩིས་ཐོའི་མིང་རྟགས་དགོ་མི་ཞུ་བ་ཚུ་ལུ་ ངོ་སྤྲོད་གནད་སྡུད་ཀྱིས་མིང་རྟགས་བཀོདཔ་ཨིན།

`ToI105()` གིས་ ཁ་བྱང་གི་སྔོན་རྟགས་སྔོན་སྒྲིག་ 753 ལག་ལེན་འཐབ་སྟེ་ རྩིས་ཐོའི་ ID འབྲིཝ་ཨིན། Taira བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་དོན་ལུ་ སྔོན་རྟགས་ 369 ལག་ལེན་འཐབ་མི་ `ToI105(AccountAddress.TestChainDiscriminant)` འབོད། `AccountAddress` འདི་ `Hyperledger.Iroha.Address` ཟེར་མི་མིང་གི་ས་ཁོངས་ནང་ཡོད།

ལྡེ་མིག་གསརཔ་བཟོ་ནི་ལུ་ `Ed25519KeyPair.Generate()` འབོད་དེ་ `ExportPrivateKeySeed()` གི་གྲུབ་འབྲས་གསང་མཛོད་ནང་བཞག། ལཱ་ཚརཝ་ད་ལྡེ་མིག་ཆ་གཅིག་གི་དངོས་པོ་དེ་གི་ཐོན་ཁུངས་ཚུ་གློད། དེ་གིས་དངོས་པོ་དེ་ནང་ཡོད་མི་འགོ་འཛུགས་གནས་གོང་གི་འདྲ་བཤུས་བསལཝ་ཨིན།

## ལྷག་ནི {#read}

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

འཁོར་རིམ་དེ་ཤོག་ལེབ་ཤུལ་མམ་གུ་ལྷོདཔ་ད་ `EnumerateAsync` གིས་ཤོག་ལེབ་དེ་ཞུཝ་ཨིན། རང་གིས་ཤོག་ལེབ་གཅིག་ལྷག་ནི་ལུ་ `GetPageAsync` ལག་ལེན་འཐབ། དེ་གིས་ `Items` དང་ `NextCursor` དེ་ལས་ `Total` སླར་ལོག་བྱིནམ་ཨིན། བསྡུ་གསོག་ག་ར་ལུ་འདྲི་དཔྱད་རིགས་གཅིག་གིས་བཏུབ།

| ཁྱད་ཆོས་ཡང་ན་ཐབས་ལམ | གྲལ་ཐིག |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | ཐོ་བཀོད་གྲུབ་པའི་དངོས་པོ |
| `AccountAssets(id)`, `AssetHolders(id)` | རྩིས་ཐོ་གཅིག་ཡང་ན་རྒྱུ་དངོས་གཅིག་གི་ལྷག་ལུས་ཚུ |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | གཏན་འཁེལ་བཟོ་བའི་ལོ་རྒྱུས་ གསར་ཤོས་ཧེ་མ |
| `AccountPermissions(id)` | རྩིས་ཐོ་གཅིག་གི་གནང་བ་ཚུ |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | དངུལ་འབྲེལ་གྱི་གན་རྒྱ་ཚུ |
| `ContractActivity`, `ContractEvents` | གན་རྒྱ་འབོད་ནི་དང་འབྱུང་རྐྱེན་ཚུ |

ས་སྒོའི་མིང་ལས་ཚགས་མ་བཟོཝ་ཨིན།

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

ངོ་སྤྲོད་གནད་སྡུད་མ་དགོ་པའི་ཞིབ་དཔྱད་ལུ་ `client.Torii.GetHealthAsync()` ལག་ལེན་འཐབ།

## ཕུལ་ཏེ་ངེས་གཏན་བཟོ་ནི {#submit-and-confirm}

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

`FeePaymentIntent.Authority` གིས་མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་གིས་འཐུས་སྤྲོདཔ་ཨིནམ་སྟོནམ་ཨིན། ཚད་བཀག་སྟོངམ་ཚུ་ཟིན་བྲིས་ཨིན། `QuoteAndSignAsync` གིས་ Torii ལས་ནང་དོན་གནད་སྡུད་འདི་གི་འཐུས་ཏག་ཏག་ཞུ་སྟེ་ ལོག་ཐོབ་མི་ཚད་བཀག་ཚུ་དེ་ནང་བཙུགས་ཏེ་མིང་རྟགས་བཀོདཔ་ཨིན། ཡོངས་འབྲེལ་གྱིས་མིང་རྟགས་བཀོད་པའི་ཚད་བཀག་ལས་ལྷག་སྟེ་ནམ་ཡང་མི་ལེན།

`SubmitAndWaitAsync` གིས་ཚོང་འབྲེལ་ `Applied` མ་འགྱོ་ཚུན་ཡང་བསྐྱར་འདྲིཝ་ཨིན། སྔོན་སྒྲིག་ལུ་སྐར་ཆ་ 30 གི་རིང་ལུ་སྐར་ཆ་རེ་ལུ་ཐེངས་རེ་འདྲིཝ་ཨིན། དུས་ཚོད་ཚང་ཞིནམ་ལས་གྲུབ་འབྲས་བལྟ་ཚུགས་ནི་ལུ་ མ་ཕུལ་བའི་ཧེ་མ་ཧེཤ་ཉར་བཞག།

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` ཐེངས་གཅིག་འབོདཔ་ད་རིམ་པ་གསུམ་ཆ་ར་གཡོག་བཀོལཝ་ཨིན། `SetTimeToLiveMilliseconds` མ་འབོད་པ་ཅིན་ ཚོང་འབྲེལ་བཟོ་སྟེ་སྐར་ཆ་ 100 ལས་དུས་ཡོལཝ་ཨིན།

ཚོང་འབྲེལ་བཟོ་མི་ནང་བྱ་བ་འདི་ཚུ་ལུ་རིགས་ངེས་ཅན་གྱི་ཐབས་ལམ་ཚུ་ཡོད།

- རྒྱུ་དངོས་དང་ མངའ་ཁོངས་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ ཡང་ན་ NFT སྤོ་སོར་འབད་ནི
- རྒྱུ་དངོས་གསར་བཏོན་འབད་ནི་དང་རྩ་མེད་གཏང་ནི
- རྩིས་ཐོ་དང་ མངའ་ཁོངས་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ རྒྱུ་དངོས་ NFT དང་སྐུལ་རྟེན་ཚུ་གུ་མེ་ཊ་ཌེ་ཊ་བཀོད་ནི་དང་བཏོན་ནི
- སྐུལ་རྟེན་ལག་བསྟར་འབད་ནི་དང་དེ་གི་བསྐྱར་ཟློས་གྲངས་བསྒྱུར་ནི
- `AddContractCall` གིས་རིག་རྩལ་གན་རྒྱ་འབོད་ནི
- རྒྱུ་དངོས་བཀག་སྡོམ་འབད་མི་ཆ་མེད་གཏང་ནི་ གཞུང་སྐྱོང་གི་མངོན་གསལ་ཚོགས་རྒྱན་བསྒྱུར་ནི་དང་ SoraFS འདྲ་བཤུས་ཀྱི་བཀའ་རྒྱ་ཚུ་འཛིན་སྐྱོང་འཐབ་ནི

མངའ་ཁོངས་དང་ རྩིས་ཐོ་ཡང་ན་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཐོ་བཀོད་འབད་ནི་ལུ་ རིགས་ངེས་ཅན་གྱི་ཐབས་ལམ་མེད། དེ་ཚུ་ལུ་ [CLI](/dz/get-started/operate-iroha-via-cli.md) ཡང་ན་ SDK གཞན་ཅིག་ལག་ལེན་འཐབ།

## འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་འབད་ནི {#stream-events}

::: warning
རྒྱུན་སྤེལ་འདི་ཐད་ཀར་རྐྱངམ་ཅིག་ཨིན། མ་ཕྱེ་བའི་ཧེ་མའི་འབྱུང་རྐྱེན་ཚུ་ལོག་མི་གཏང་ནི་དེ་གིས་ མ་ཕུལ་བའི་ཧེ་མ་ཁ་ཕྱེ་སྟེ་ ལོག་མཐུད་ཞིནམ་ལས་གནས་ཚད་ཡང་ན་ཚོང་འབྲེལ་གྱི་ལོ་རྒྱུས་ལྷག། འབྱུང་རྐྱེན་ཅིག་གིས་མཐུད་མཚམས་གཅིག་གིས་མཐོང་མི་སྟོནམ་ཨིན། དངུལ་སྤྲོད་འགྲུབ་མ་འགྲུབ་ཐག་བཅད་ནི་ལུ་ `SubmitAndWaitAsync` ལག་ལེན་འཐབ།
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

`StreamEventsAsync` གིས་འབྱུང་རྐྱེན་རིགས་ག་ར་དང་ `StreamProofEventsAsync` གིས་བདེན་ཁུངས་ཞིབ་དཔྱད་ཀྱི་འབྱུང་རྐྱེན་ཚུ་སླར་ལོག་བྱིནམ་ཨིན།

## འཛོལ་བ་སེལ་ནི {#handle-errors}

| དམིགས་བསལ་གནས་སྟངས | གོ་དོན |
| --- | --- |
| `ToriiApiException` | Torii གིས་ཞུ་བ་ངོས་ལེན་མ་འབད། `StatusCode` དང་ `Code` `Message` དེ་ལས་ `RejectCode` ལྷག། |
| `ListQueryException`, `FilterSyntaxException` | འདྲི་དཔྱད་ནུས་མེད་ཨིན། SDK གིས་མ་བཏང་། |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK དང་མཐུད་མཚམས་གཉིས་བསྐྱར་བཅོས་སོ་སོ་ལས་ཨིན། |
| `ToriiStreamException` | འཛོལ་བ་འཐོན་ཏེ་འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་མཇུག་བསྡུ་ཡི། |
| བསྒུག་སྐབས་ཀྱི་ `InvalidOperationException` | ཚོང་འབྲེལ་ `Rejected` ཡང་ན་ `Expired` སྦེ་མཇུག་བསྡུ་ཡི། |
| བསྒུག་སྐབས་ཀྱི་ `TimeoutException` | ཚོང་འབྲེལ་གྱི་གྲུབ་འབྲས་ག་ཅི་ཨིན་ན་མ་ཤེས། ཧེཤ་ཞིབ་དཔྱད་འབད། ཚོང་འབྲེལ་གསརཔ་མ་གཏང་། |

## དཔེ་ཚད་གཡོག་བཀོལ་ནི {#run-the-sample}

ཀོཌི་མཛོད་ནང་ཀོན་སོལ་དཔེ་ཚད་ཅིག་ཡོད། དེ་གིས་མཐུད་མཚམས་ལས་ལྷག་སྟེ་ སྤོ་སོར་གྱི་འཐུས་ཀྱི་སྔོན་རྩིས་ལེན་ཏེ་མིང་རྟགས་བཀོད་རུང་མི་ཕུལ།

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` གིས་གསང་བའི་ཊོ་ཀེན་ཐོ་ཚུ་ག་དེ་སྦེ་བརྗེ་ལེན་འབད་ནི་ཨིན་ན་སྟོནམ་ཨིན།

## ཁྱད་ཆོས་གཞན {#other-features}

SDK ནང་ ཚབ་སྤྲོད་འབད་མི་འཐུས་དང་ མིང་རྟགས་སྣ་མང་གི་གྲོས་འཆར་ གན་རྒྱ་འབོད་ནི་དང་ལྷག་ནི་ འཚོལ་ཞིབ་འཕྲུལ་ཆས་ཀྱི་བསྡུ་གསོག་དང་རྒྱུན་སྤེལ་ མིང་གཞན་ བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་ཊོ་ཀེན་བཀྲམ་ས་ Sora VPN དང་ SoraFS གི་སྙན་གྲགས་ འོད་ཐོག་གི་ QR སྤོ་སོར་ཚུ་ཡང་ཚུདཔ་ཨིན།

[Kaigi](/dz/guide/tutorials/kaigi.md) ལུ་ཁ་པར་གྱི་ཐོ་དང་ བཙུགས་དངུལ་ ལག་ལེན་གྱི་ཐོབ་བརྗོད་ཚུ་རྐྱངམ་ཅིག་ལུ་རྒྱབ་སྐྱོར་ཡོད། C# SDK གིས་ཁ་པར་གྱི་སྒྲ་དང་བརྙན་གསང་བཟོ་འབད་ནི་དང་གསང་བཟོ་བཀྲོལ་ནི་མེད།

སྡེ་ཕྲན་རེ་རེའི་ API གི་དོན་ལུ་ [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) བལྟ།
