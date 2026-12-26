---
translation_locale: hy
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# և .NET {#c-and-net}

[Կատարել փոխանցումը](/hy/guide/tutorials/index.md#run-the-transfer)

C# SDK-ն .NET հավելվածները միացնում է Torii-ին։ Դրա միջոցով կարելի է կարդալ մատյանի վիճակը, կառուցել և ստորագրել գործարքներ, սպասել վերջնականության և ստանալ իրադարձությունների հոսքը։ Սկզբնական կոդը Iroha-ի պահոցի `csharp/` գրացուցակում է։

Այն նախատեսված է .NET 10-ի համար և ստորագրում է միայն Ed25519 բանալիներով։ Այլ տեսակի բանալի ունեցող հաշվի համար օգտագործեք [Rust](/hy/guide/tutorials/rust.md) կամ [JavaScript](/hy/guide/tutorials/javascript.md) SDK-ն։

## Տեղադրում {#install}

Անհրաժեշտ է .NET 10 SDK-ն։ `csharp/global.json`-ն ամրագրում է այն տարբերակը, որով կառուցվում է պահոցը։ Կլոնավորեք պահոցը ձեր հանգույցի նույն վերանայմամբ, ապա կառուցեք SDK-ն՝

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Ձեր հավելվածում հղում ավելացրեք նախագծին՝

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Նատիվ գրադարան {#native-library}

Սովորական գործարքները SDK-ն կոդավորում և ստորագրում է կառավարվող կոդում։ Որոշ հնարավորություններ դրա փոխարեն կանչում են `connect_norito_bridge` նատիվ գրադարանը՝

- հանրային բանալուց հաշվի ID-ի ստեղծում
- անունների կոդավորում, օրինակ՝ դոմենների անունների և մետատվյալների բանալիների
- գաղտնիության ֆունկցիաներ, կոնֆիդենցիալ գաղտնի գրառումներ և Kaigi-ի ապացույցներ

Գրադարանը կառուցեք պահոցի արմատից՝ ամրագրված տարբերակի Rust գործիքաշարով՝

```bash
cargo build --locked --release -p connect_norito_bridge
```

Այնուհետև այն `target/release`-ից պատճենեք ձեր հավելվածի հավաքույթների կողքին կամ այդ գրացուցակն ավելացրեք համակարգի գրադարանների որոնման ուղում՝

| Համակարգ | Ֆայլ |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

Գրադարանը պետք է ստացված լինի սկզբնական կոդի նույն վերանայումից, ինչ SDK-ն։ Առանց դրա վերը նշված հնարավորությունները ձախողվում են բացակայող գրադարանի անունը նշող սխալով։

## Միացում {#connect}

Օրինակները կարդում են [Տեղային ցանցի նախապատրաստում](/hy/guide/tutorials/index.md#prepare-a-local-network) բաժնի միջավայրի փոփոխականները։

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

`client.Torii`-ն պարունակում է HTTP կանչերը։ `client.Ledger`-ը կառուցում, ստորագրում և ուղարկում է գործարքները։ Մուտքի տվյալներով ստորագրվում են այն հարցումները, որոնց անհրաժեշտ է հաշվի ստորագրություն, օրինակ՝ միջնորդավճարի գնահատման հարցումը։

`ToI105()`-ը հաշվի ID-ն գրում է հասցեի լռելյայն նախածանցով՝ 753։ Taira փորձարկման ցանցի համար կանչեք `ToI105(AccountAddress.TestChainDiscriminant)`, որն օգտագործում է 369 նախածանցը։ `AccountAddress`-ը գտնվում է `Hyperledger.Iroha.Address` անվանատարածքում։

Նոր բանալի ստեղծելու համար կանչեք `Ed25519KeyPair.Generate()` և `ExportPrivateKeySeed()`-ի արդյունքը պահեք գաղտնի տվյալների պահոցում։ Ավարտելուց հետո ազատեք բանալիների զույգը. դա մաքրում է դրա պահած սկզբնարժեքի պատճենը։

## Ընթերցում {#read}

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

`EnumerateAsync`-ը հաջորդ էջը պահանջում է, երբ ցիկլը հասնում է դրան։ Մեկ էջն ինքներդ կարդալու համար օգտագործեք `GetPageAsync`. այն վերադարձնում է `Items`, `NextCursor` և `Total`։ Հարցման նույն տիպն աշխատում է բոլոր հավաքածուների համար՝

| Հատկություն կամ մեթոդ | Տողեր |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | գրանցված օբյեկտներ |
| `AccountAssets(id)`, `AssetHolders(id)` | մեկ հաշվի կամ մեկ ակտիվի մնացորդներ |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | ամրագրված պատմություն՝ նորից հին |
| `AccountPermissions(id)` | մեկ հաշվի թույլտվությունները |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | ֆինանսական համաձայնագրեր |
| `ContractActivity`, `ContractEvents` | պայմանագրերի կանչեր և իրադարձություններ |

Ֆիլտրը կառուցվում է դաշտի անունից՝

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Մուտքի տվյալներ չպահանջող ստուգման համար օգտագործեք `client.Torii.GetHealthAsync()`։

## Ուղարկում և հաստատում {#submit-and-confirm}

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

`FeePaymentIntent.Authority`-ն նշում է, որ միջնորդավճարը վճարում է ստորագրող հաշիվը։ Դատարկ սահմանաչափերը սևագիր են։ `QuoteAndSignAsync`-ը Torii-ից ստանում է այս բովանդակության ճշգրիտ միջնորդավճարը, վերադարձված սահմանաչափերը տեղադրում դրանում և ստորագրում։ Ցանցը երբեք չի գանձում ստորագրված սահմանաչափերից ավելի։

`SubmitAndWaitAsync`-ը պարբերաբար հարցնում է կարգավիճակը, մինչև գործարքը դառնա `Applied`։ Լռելյայն այն հարցնում է վայրկյանը մեկ՝ 30 վայրկյանի ընթացքում։ Հեշը պահպանեք ուղարկելուց առաջ, որպեսզի սպասման ժամանակը սպառվելուց հետո կարողանաք ստուգել արդյունքը՝

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync`-ը երեք քայլն էլ կատարում է մեկ կանչով։ Գործարքի ժամկետը լրանում է դրա ստեղծումից 100 վայրկյան հետո, եթե չեք կանչում `SetTimeToLiveMilliseconds`։

Գործարքներ կառուցող օբյեկտն ունի տիպավորված մեթոդներ հետևյալ գործողությունների համար՝

- փոխանցել ակտիվ, դոմեն, ակտիվի սահմանում կամ NFT
- թողարկել և ոչնչացնել ակտիվ
- սահմանել և հեռացնել հաշիվների, դոմենների, ակտիվների սահմանումների, ակտիվների, NFT-ների և տրիգերների մետատվյալները
- կատարել տրիգեր և փոխել դրա կրկնությունները
- կանչել խելացի պայմանագիր `AddContractCall`-ով
- չեղարկել ակտիվի արգելափակումը, փոխել կառավարման սովորական ձայնը և կառավարել SoraFS-ի կրկնօրինակման պատվերները

Այն դոմեն, հաշիվ կամ ակտիվի սահմանում գրանցելու տիպավորված մեթոդ չունի։ Դրանց համար օգտագործեք [CLI-ն](/hy/get-started/operate-iroha-via-cli.md) կամ այլ SDK։

## Իրադարձությունների հոսքի ստացում {#stream-events}

::: warning
Հոսքը փոխանցում է միայն ընթացիկ իրադարձությունները։ Մինչև իր բացվելը տեղի ունեցած իրադարձություններն այն կրկին չի ուղարկում, ուստի հոսքը բացեք ուղարկելուց առաջ, իսկ վերամիանալուց հետո կարդացեք կարգավիճակը կամ գործարքների պատմությունը։ Իրադարձությունը հայտնում է, թե ինչ է տեսել մեկ հանգույցը. վճարման հաջողվելը որոշելու համար օգտագործեք `SubmitAndWaitAsync`։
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

`StreamEventsAsync`-ը վերադարձնում է բոլոր տեսակի իրադարձությունները, իսկ `StreamProofEventsAsync`-ը՝ ապացույցների ստուգման իրադարձությունները։

## Սխալների մշակում {#handle-errors}

| Բացառություն | Նշանակություն |
| --- | --- |
| `ToriiApiException` | Torii-ն մերժել է հարցումը։ Կարդացեք `StatusCode`, `Code`, `Message` և `RejectCode`։ |
| `ListQueryException`, `FilterSyntaxException` | Հարցումն անվավեր է։ SDK-ն այն չի ուղարկել։ |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK-ն և հանգույցը տարբեր վերանայումներից են։ |
| `ToriiStreamException` | Իրադարձությունների հոսքն ավարտվել է սխալով։ |
| `InvalidOperationException` սպասման մեթոդից | Գործարքն ավարտվել է `Rejected` կամ `Expired` կարգավիճակով։ |
| `TimeoutException` սպասման մեթոդից | Արդյունքն անհայտ է։ Ստուգեք հեշը. նոր գործարք մի ուղարկեք։ |

## Նմուշի գործարկում {#run-the-sample}

Պահոցը պարունակում է կոնսոլային ծրագրի նմուշ։ Այն տվյալներ է կարդում հանգույցից, ապա հաշվարկում փոխանցման միջնորդավճարը և ստորագրում այն, բայց չի ուղարկում՝

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption`-ը ցույց է տալիս, թե ինչպես կոնֆիդենցիալ գաղտնի գրառումները վերադարձնել հանրային մնացորդ։

## Այլ հնարավորություններ {#other-features}

SDK-ն ընդգրկում է նաև հովանավորվող միջնորդավճարները, բազմաստորագրային առաջարկները, պայմանագրերի կանչերն ու միայն կարդացող ֆունկցիաները, էքսփլորերի հավաքածուներն ու հոսքերը, այլանունները, փորձարկման ցանցի ֆոսեթը, Sora VPN-ը, SoraFS-ի հեղինակության տվյալները և օպտիկական QR փոխանցումը։

[Kaigi-ի](/hy/guide/tutorials/kaigi.md) աջակցությունը սահմանափակվում է զանգերի գրառումներով, դեպոզիտներով և օգտագործման պահանջներով։ C# SDK-ն չի գաղտնագրում և չի վերծանում զանգի ձայնն ու տեսապատկերը։

Յուրաքանչյուր մոդուլի API-ի մասին տե՛ս [C# SDK-ի README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) ֆայլը։
