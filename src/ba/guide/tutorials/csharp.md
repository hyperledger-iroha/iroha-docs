---
translation_locale: ba
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# C# һәм .NET {#c-and-net}

[Күсермәне башҡарыу](/ba/guide/tutorials/index.md#run-the-transfer)

C# SDK .NET ҡушымталарын Torii-ға тоташтыра. Уны реестр торошон уҡыу, транзакциялар төҙөү һәм уларға ҡул ҡуйыу, тулыһынса раҫланыуҙы көтөү һәм ваҡиғаларҙы ағым аша алыу өсөн ҡулланығыҙ. Сығанаҡ код Iroha репозиторийының `csharp/` каталогында урынлашҡан.

Ул .NET 10 өсөн тәғәйенләнгән һәм Ed25519 асҡыстары менән генә ҡул ҡуя. Асҡысы башҡа төрҙәге аккаунт өсөн [Rust](/ba/guide/tutorials/rust.md) йәки [JavaScript](/ba/guide/tutorials/javascript.md) SDK ҡулланығыҙ.

## Урынлаштырыу {#install}

Һеҙгә .NET 10 SDK кәрәк. Репозиторийҙы йыйыу өсөн ҡулланылған версия `csharp/global.json` файлында нығытылған. Репозиторийҙың төйөнөгөҙ менән бер үк редакцияһын клонлағыҙ, шунан SDK-ны йыйығыҙ:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Ҡушымтағыҙҙа проектҡа һылтанма күрһәтегеҙ:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Платформаға хас китапхана {#native-library}

SDK ғәҙәти транзакцияларҙы идара ителеүсе кодта кодлай һәм уларға ҡул ҡуя. Ҡайһы бер функциялар бының урынына платформаға хас `connect_norito_bridge` китапханаһын саҡыра:

- асыҡ асҡыстан аккаунт ID-һын булдырыу
- домен исемдәре һәм метамәғлүмәттәр асҡыстары кеүек атамаларҙы кодлау
- конфиденциаллекте һаҡлау функциялары, конфиденциаль токен яҙмалары һәм Kaigi иҫбатлауҙары

Репозиторийҙың тамыр каталогында Rust ҡоралдар йыйылмаһының нығытылған версияһын ҡулланып, китапхананы йыйығыҙ:

```bash
cargo build --locked --release -p connect_norito_bridge
```

Шунан уны `target/release` каталогынан ҡушымтағыҙҙың йыйылмалары эргәһенә күсерегеҙ йәки шул каталогты системаның китапханалар эҙләү юлына өҫтәгеҙ:

| Система | Файл |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

Китапхана һәм SDK сығанаҡ кодтың бер үк редакцияһынан йыйылырға тейеш. Китапхана булмаһа, үрҙәге функциялар хата менән тамамлана, хата хәбәрендә етмәгән китапхананың исеме күрһәтелә.

## Тоташыу {#connect}

Миҫалдар [Локаль селтәр әҙерләү](/ba/guide/tutorials/index.md#prepare-a-local-network) бүлегендәге мөхит үҙгәреүсәндәрен уҡый.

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

`client.Torii` эсендә HTTP саҡырыуҙары тупланған. `client.Ledger` транзакциялар төҙөй, уларға ҡул ҡуя һәм ебәрә. Аккаунт ҡултамғаһын талап иткән һорауҙарға, мәҫәлән, комиссияның алдан иҫәпләнгән күләмен алыу һорауына, таныу мәғлүмәттәре ярҙамында ҡул ҡуйыла.

`ToI105()` аккаунттың ID-һын адрестың ғәҙәттәге префиксы (753) менән яҙа. Taira һынау селтәре өсөн `ToI105(AccountAddress.TestChainDiscriminant)` методын саҡырығыҙ. Ул 369 префиксын ҡуллана. `AccountAddress` тибы `Hyperledger.Iroha.Address` исемдәр киңлегендә урынлашҡан.

Яңы асҡыс булдырыу өсөн `Ed25519KeyPair.Generate()` функцияһын саҡырығыҙ һәм `ExportPrivateKeySeed()` һөҙөмтәһен серҙәр һаҡлағысында һаҡлағыҙ. Эшегеҙҙе тамамлағас, асҡыстар пары биләгән ресурстарҙы бушатығыҙ. Был ундағы башланғыс ҡиммәттең күсермәһен юя.

## Уҡыу {#read}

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

Цикл сираттағы биткә еткәс, `EnumerateAsync` шул битте һорай. Бер битте үҙегеҙ уҡыу өсөн `GetPageAsync` ҡулланығыҙ. Ул `Items`, `NextCursor` һәм `Total` ҡайтара. Бер үк төрҙәге уҡыу һорауы бөтә коллекциялар өсөн дә ярай:

| Үҙсәнлек йәки метод | Юлдар |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | теркәлгән объекттар |
| `AccountAssets(id)`, `AssetHolders(id)` | бер аккаунттың йәки бер активтың баланстары |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | реестрҙа раҫланған тарих, иң яңы яҙмаларҙан башлап |
| `AccountPermissions(id)` | бер аккаунттың рөхсәттәре |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | финанс килешеүҙәре |
| `ContractActivity`, `ContractEvents` | контрактты саҡырыуҙар һәм ваҡиғалар |

Фильтр ҡыр исеменән төҙөлә:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Таныу мәғлүмәттәрен талап итмәгән тикшереү өсөн `client.Torii.GetHealthAsync()` ҡулланығыҙ.

## Ебәреү һәм раҫлау {#submit-and-confirm}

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

`FeePaymentIntent.Authority` комиссияны ҡул ҡуйыусы аккаунт түләүен белдерә. Лимиттар буш булһа, был — ҡаралама. `QuoteAndSignAsync` Torii-ҙан ошо файҙалы мәғлүмәттәр өсөн комиссияның теүәл күләмен һорай, яуапта алынған лимиттарҙы файҙалы мәғлүмәттәргә индерә һәм ҡул ҡуя. Селтәр бер ҡасан да ҡултамға менән раҫланған лимиттарҙан артыҡ түләү алмай.

`SubmitAndWaitAsync` транзакция `Applied` статусын алғанға тиклем уның статусын һорап тора. Айырым күрһәтелмәһә, 30 секунд дауамында секундына бер тапҡыр һорау ебәрә. Тайм-ауттан һуң һөҙөмтәне тикшерә алыр өсөн транзакцияны ебәргәнгә тиклем хешты һаҡлағыҙ:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` бер саҡырыуҙа өс аҙымды ла башҡара. `SetTimeToLiveMilliseconds` ысулын саҡырмаһағыҙ, транзакцияның ғәмәлдә булыу мөҙҙәте ул булдырылғандан һуң 100 секунд үткәс бөтә.

Транзакция төҙөү сараһында түбәндәге ғәмәлдәр өсөн типтары билдәләнгән методтар бар:

- активты, доменды, актив билдәләмәһен йәки NFT-ны күсереү
- актив берәмектәрен сығарыу һәм юҡ итеү
- аккаунттарҙың, домендарҙың, актив билдәләмәләренең, активтарҙың, NFT-тың һәм триггерҙарҙың метамәғлүмәттәрен биреү һәм алып ташлау
- триггерҙы башҡарыу һәм уның ҡабатланыу һанын үҙгәртеү
- `AddContractCall` ярҙамында смарт-контрактты саҡырыу
- активты бикләүҙе ғәмәлдән сығарыу, идара итеүҙә асыҡ бирелгән тауышты үҙгәртеү һәм SoraFS репликация заказдары менән идара итеү

Доменды, аккаунтты йәки актив билдәләмәһен теркәү өсөн унда типтары билдәләнгән метод юҡ. Был ғәмәлдәр өсөн [CLI](/ba/get-started/operate-iroha-via-cli.md) йәки башҡа SDK ҡулланығыҙ.

## Ваҡиғаларҙы ағым аша алыу {#stream-events}

::: warning
Ағым реаль ваҡытта ғына эшләй. Ул асылғанға тиклем булған ваҡиғаларҙы ҡабат ебәрмәй, шуға күрә ағымды транзакцияны ебәрер алдынан асығыҙ, ә яңынан тоташҡас, статусты йәки транзакциялар тарихын уҡығыҙ. Ваҡиға бер төйөндөң нимә күргәнен хәбәр итә. Түләүҙең уңышлы үтеүен асыҡлау өсөн `SubmitAndWaitAsync` ҡулланығыҙ.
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

`StreamEventsAsync` бөтә төр ваҡиғаларҙы, ә `StreamProofEventsAsync` иҫбатлауҙарҙы тикшереү ваҡиғаларын ҡайтара.

## Хаталарҙы эшкәртеү {#handle-errors}

| Айырмалы осраҡ | Мәғәнәһе |
| --- | --- |
| `ToriiApiException` | Torii һорауҙы кире ҡаҡты. `StatusCode`, `Code`, `Message` һәм `RejectCode` ҡырҙарын уҡығыҙ. |
| `ListQueryException`, `FilterSyntaxException` | Уҡыу һорауы яраҡһыҙ. SDK уны ебәрмәне. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK һәм төйөн сығанаҡ кодтың төрлө редакцияларынан йыйылған. |
| `ToriiStreamException` | Ваҡиғалар ағымы хата менән тамамланды. |
| Көткәндә `InvalidOperationException` | Транзакция `Rejected` йәки `Expired` статусы менән тамамланды. |
| Көткәндә `TimeoutException` | Һөҙөмтә билдәһеҙ. Хешты тикшерегеҙ, яңы транзакция ебәрмәгеҙ. |

## Миҫалды эшләтеп ебәреү {#run-the-sample}

Репозиторийҙа консолдә эшләгән миҫал бар. Ул төйөндән мәғлүмәт уҡый, шунан күсереү өсөн комиссия күләмен алдан иҫәпләй һәм күсереүгә ҡул ҡуя, әммә уны ебәрмәй:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` токендарҙың конфиденциаль яҙмалары буйынса активтарҙы нисек алырға икәнен күрһәтә.

## Башҡа мөмкинлектәр {#other-features}

SDK шулай уҡ спонсор түләгән комиссиялар, күп ҡултамғалы тәҡдимдәр, контракт саҡырыуҙары һәм ҡарау функциялары, күҙәткес коллекциялары һәм ағымдары, псевдонимдар, һынау селтәрендә токендар таратыу хеҙмәте, Sora VPN, SoraFS абруйы һәм QR аша оптик тапшырыу менән эш итә ала.

[Kaigi](/ba/guide/tutorials/kaigi.md) өсөн шылтыратыу яҙмалары, депозиттар һәм файҙаланыу өсөн түләү талаптары ғына хуплана. C# SDK шылтыратыуҙың аудиоһын һәм видеоһын шифрламай ҙа, шифрҙан сығармай ҙа.

Һәр модулдең API-һын [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) файлында ҡарағыҙ.
