---
translation_locale: ka
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# და .NET {#c-and-net}

[გადარიცხვის შესრულება](/ka/guide/tutorials/index.md#run-the-transfer)

C# SDK .NET აპლიკაციებს Torii-ს უკავშირებს. გამოიყენეთ ის რეესტრის მდგომარეობის წასაკითხად, ტრანზაქციების ასაგებად და ხელმოსაწერად, ფინალურობის დასალოდებლად და მოვლენების ნაკადის მისაღებად. საწყისი კოდი Iroha რეპოზიტორიის `csharp/` დირექტორიაშია.

ის .NET 10-ისთვისაა და მხოლოდ Ed25519 გასაღებებით აწერს ხელს. სხვა ტიპის გასაღების მქონე ანგარიშისთვის გამოიყენეთ [Rust](/ka/guide/tutorials/rust.md) ან [JavaScript](/ka/guide/tutorials/javascript.md) SDK.

## ინსტალაცია {#install}

დაგჭირდებათ .NET 10 SDK. რეპოზიტორიის ასაწყობ ვერსიას `csharp/global.json` აფიქსირებს. რეპოზიტორია თქვენი კვანძის რევიზიაზე დააკლონირეთ, შემდეგ კი SDK ააწყვეთ:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

თქვენი აპლიკაციიდან პროექტს მიუთითეთ:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### ნატიური ბიბლიოთეკა {#native-library}

SDK ჩვეულებრივ ტრანზაქციებს მართულ კოდში კოდირებს და აწერს ხელს. ზოგი ფუნქცია ამის ნაცვლად ნატიურ `connect_norito_bridge` ბიბლიოთეკას იძახებს:

- ანგარიშის ID-ის შექმნა საჯარო გასაღებიდან
- სახელების კოდირება, მაგალითად, დომენების სახელებისა და მეტამონაცემების გასაღებების
- კონფიდენციალურობის ფუნქციები, კონფიდენციალური ჩანაწერები და Kaigi-ს მტკიცებულებები

ბიბლიოთეკა რეპოზიტორიის ძირეული დირექტორიიდან Rust-ის დაფიქსირებული ინსტრუმენტებით ააწყვეთ:

```bash
cargo build --locked --release -p connect_norito_bridge
```

შემდეგ ის `target/release`-დან თქვენი აპლიკაციის ასამბლეების გვერდით დააკოპირეთ ან ეს დირექტორია სისტემის ბიბლიოთეკების საძიებო გზას დაუმატეთ:

| სისტემა | ფაილი |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

ბიბლიოთეკა SDK-ის იმავე საწყისი რევიზიიდან უნდა იყოს. მის გარეშე ზემოთ ჩამოთვლილი ფუნქციები შეცდომით სრულდება, რომელიც ნაკლულ ბიბლიოთეკას ასახელებს.

## დაკავშირება {#connect}

მაგალითები გარემოს ცვლადებს სექციიდან [ლოკალური ქსელის მომზადება](/ka/guide/tutorials/index.md#prepare-a-local-network) კითხულობს.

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

`client.Torii` HTTP გამოძახებებს შეიცავს. `client.Ledger` ტრანზაქციებს აგებს, აწერს ხელს და აგზავნის. ავთენტიფიკაციის მონაცემები ხელს აწერს მოთხოვნებს, რომლებსაც ანგარიშის ხელმოწერა სჭირდება, მაგალითად, საკომისიოს შეფასებას.

`ToI105()` ანგარიშის ID-ს მისამართის ნაგულისხმევი პრეფიქსით, 753-ით, წერს. Taira სატესტო ქსელისთვის გამოიძახეთ `ToI105(AccountAddress.TestChainDiscriminant)`, რომელიც პრეფიქს 369-ს იყენებს. `AccountAddress` მდებარეობს სახელთა სივრცეში `Hyperledger.Iroha.Address`.

ახალი გასაღების შესაქმნელად გამოიძახეთ `Ed25519KeyPair.Generate()` და `ExportPrivateKeySeed()`-ის შედეგი საიდუმლოების საცავში შეინახეთ. დასრულებისას გასაღებების წყვილი გაათავისუფლეთ; ეს საწყისი მნიშვნელობის მის ასლს შლის.

## წაკითხვა {#read}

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

`EnumerateAsync` მომდევნო გვერდს მაშინ ითხოვს, როცა ციკლი მას მიაღწევს. ერთი გვერდის დამოუკიდებლად წასაკითხად გამოიყენეთ `GetPageAsync`; ის აბრუნებს `Items`-ს, `NextCursor`-სა და `Total`-ს. მოთხოვნის ერთი და იგივე ტიპი ყველა კოლექციისთვის მუშაობს:

| თვისება ან მეთოდი | სტრიქონები |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | რეგისტრირებული ობიექტები |
| `AccountAssets(id)`, `AssetHolders(id)` | ერთი ანგარიშის ან ერთი აქტივის ბალანსები |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | დაფიქსირებული ისტორია, უახლესი პირველია |
| `AccountPermissions(id)` | ერთი ანგარიშის უფლებები |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | ფინანსური შეთანხმებები |
| `ContractActivity`, `ContractEvents` | კონტრაქტის გამოძახებები და მოვლენები |

ფილტრი ველის სახელიდან იგება:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

შემოწმებისთვის, რომელსაც ავთენტიფიკაციის მონაცემები არ სჭირდება, გამოიყენეთ `client.Torii.GetHealthAsync()`.

## გაგზავნა და დადასტურება {#submit-and-confirm}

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

`FeePaymentIntent.Authority` ნიშნავს, რომ საკომისიოს ხელმომწერი ანგარიში იხდის. ცარიელი ლიმიტები მონახაზია. `QuoteAndSignAsync` Torii-ს ამ შიგთავსის ზუსტ საკომისიოს სთხოვს, დაბრუნებულ ლიმიტებს მასში ათავსებს და ხელს აწერს. ქსელი ხელმოწერილ ლიმიტებზე მეტს არასოდეს იღებს.

`SubmitAndWaitAsync` სტატუსს პერიოდულად ამოწმებს, სანამ ტრანზაქცია `Applied` გახდება. ნაგულისხმევად ის 30 წამის განმავლობაში წამში ერთხელ ამოწმებს. ჰეში გაგზავნამდე შეინახეთ, რომ ტაიმაუტის შემდეგ შედეგის შემოწმება შეძლოთ:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` სამივე ნაბიჯს ერთი გამოძახებით ასრულებს. ტრანზაქციას ვადა შექმნიდან 100 წამში ეწურება, თუ `SetTimeToLiveMilliseconds`-ს არ გამოიძახებთ.

ტრანზაქციის ამგებს ტიპიზებული მეთოდები აქვს ამ მოქმედებებისთვის:

- აქტივის გადარიცხვა, ხოლო დომენის, აქტივის განსაზღვრების ან NFT-ის გადაცემა
- აქტივის გამოშვება და განადგურება
- მეტამონაცემების დაყენება და წაშლა ანგარიშებზე, დომენებზე, აქტივის განსაზღვრებებზე, აქტივებზე, NFT-სა და ტრიგერებზე
- ტრიგერის შესრულება და მისი გამეორებების შეცვლა
- სმარტ-კონტრაქტის გამოძახება `AddContractCall`-ით
- აქტივის ჩაკეტვის გაუქმება, მმართველობის ჩვეულებრივი ხმის შეცვლა და SoraFS-ის რეპლიკაციის შეკვეთების მართვა

მას დომენის, ანგარიშის ან აქტივის განსაზღვრების რეგისტრაციის ტიპიზებული მეთოდი არ აქვს. ამისთვის გამოიყენეთ [CLI](/ka/get-started/operate-iroha-via-cli.md) ან სხვა SDK.

## მოვლენების ნაკადის მიღება {#stream-events}

::: warning
ნაკადი მხოლოდ რეალურ დროში მუშაობს. ის არ იმეორებს მოვლენებს, რომლებიც მის გახსნამდე მოხდა, ამიტომ გახსენით გაგზავნამდე და ხელახლა დაკავშირების შემდეგ წაიკითხეთ სტატუსი ან ტრანზაქციების ისტორია. მოვლენა გეუბნებათ, რა დაინახა ერთმა კვანძმა; იმის დასადგენად, წარმატებით შესრულდა თუ არა გადახდა, გამოიყენეთ `SubmitAndWaitAsync`.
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

`StreamEventsAsync` მოვლენის ყველა ტიპს აბრუნებს, `StreamProofEventsAsync` კი — მტკიცებულების შემოწმების მოვლენებს.

## შეცდომების დამუშავება {#handle-errors}

| გამონაკლისი | მნიშვნელობა |
| --- | --- |
| `ToriiApiException` | Torii-მ მოთხოვნა უარყო. წაიკითხეთ `StatusCode`, `Code`, `Message` და `RejectCode`. |
| `ListQueryException`, `FilterSyntaxException` | მოთხოვნა არასწორია. SDK-მ ის არ გაგზავნა. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK და კვანძი სხვადასხვა რევიზიიდანაა. |
| `ToriiStreamException` | მოვლენების ნაკადი შეცდომით დასრულდა. |
| `InvalidOperationException` ლოდინისას | ტრანზაქცია `Rejected` ან `Expired` სტატუსით დასრულდა. |
| `TimeoutException` ლოდინისას | შედეგი უცნობია. შეამოწმეთ ჰეში; ახალი ტრანზაქცია არ გააგზავნოთ. |

## ნიმუშის გაშვება {#run-the-sample}

რეპოზიტორია კონსოლის ნიმუშს შეიცავს. ის კვანძიდან კითხულობს, შემდეგ გადარიცხვის საკომისიოს აფასებს და ხელს აწერს, მაგრამ არ აგზავნის:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` აჩვენებს, როგორ გამოისყიდოთ კონფიდენციალური ჩანაწერები.

## სხვა შესაძლებლობები {#other-features}

SDK ასევე მოიცავს სპონსორის გადახდილ საკომისიოებს, მრავალხელმოწერიან წინადადებებს, კონტრაქტის გამოძახებებსა და წაკითხვის ფუნქციებს, ექსპლორერის კოლექციებსა და ნაკადებს, ფსევდონიმებს, სატესტო ქსელის მონეტების გამცემს, Sora VPN-ს, SoraFS-ის რეპუტაციასა და ოპტიკურ QR გადაცემას.

[Kaigi](/ka/guide/tutorials/kaigi.md)-ს მხარდაჭერა ზარების ჩანაწერებით, დეპოზიტებითა და გამოყენების მოთხოვნებით შემოიფარგლება. C# SDK ზარის აუდიოსა და ვიდეოს არც შიფრავს და არც გაშიფრავს.

თითოეული მოდულის API იხილეთ [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md)-ში.
