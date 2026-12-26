---
translation_locale: mn
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# ба .NET {#c-and-net}

[Шилжүүлгийг гүйцэтгэх](/mn/guide/tutorials/index.md#run-the-transfer)

C# SDK нь .NET аппликейшнүүдийг Torii-той холбодог. Бүртгэлийн төлөвийг унших, гүйлгээ бүтээж гарын үсэг зурах, эцэслэлтийг хүлээх, үйл явдлыг урсгалаар авахад ашиглана уу. Эх код нь Iroha репозиторын `csharp/` хавтаст байна.

Энэ нь .NET 10-д зориулагдсан бөгөөд зөвхөн Ed25519 түлхүүрээр гарын үсэг зурна. Өөр төрлийн түлхүүртэй дансанд [Rust](/mn/guide/tutorials/rust.md) эсвэл [JavaScript](/mn/guide/tutorials/javascript.md) SDK-г ашиглана уу.

## Суурилуулах {#install}

.NET 10 SDK шаардлагатай. `csharp/global.json` репозиторыг бүтээхэд ашигладаг хувилбарыг тогтоодог. Репозиторыг зангилаатайгаа ижил хувилбар дээр хувилаад, SDK-г бүтээнэ үү:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

Төслийг аппликейшнээсээ холбоно уу:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### Нэйтив сан {#native-library}

SDK энгийн гүйлгээг удирдлагатай (managed) кодоор кодолж, гарын үсэг зурдаг. Зарим боломж оронд нь нэйтив `connect_norito_bridge` санг дууддаг:

- нийтийн түлхүүрээс дансны ID үүсгэх
- домэйны нэр, метадатагийн түлхүүр зэрэг нэрийг кодлох
- нууцлалын функцүүд, нууцлалтай токены бичлэгүүд, Kaigi-ийн нотолгоонууд

Репозиторын үндсэн хавтаснаас, бэхэлсэн Rust хэрэгслийн багцаар санг бүтээнэ үү:

```bash
cargo build --locked --release -p connect_norito_bridge
```

Дараа нь түүнийг `target/release`-ээс аппликейшнийхээ assembly файлуудын хажууд хуулах, эсвэл тэр хавтсыг системийн сан хайх замд нэмнэ үү:

| Систем | Файл |
| --- | --- |
| Linux (x64, Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64, Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

Сан нь SDK-тай ижил эх кодын хувилбараас гарсан байх ёстой. Үүнгүйгээр дээрх боломжууд дутуу сангийн нэрийг заасан алдаагаар амжилтгүй болно.

## Холбогдох {#connect}

Жишээнүүд [Дотоод сүлжээ бэлтгэх](/mn/guide/tutorials/index.md#prepare-a-local-network) хэсгийн орчны хувьсагчдыг уншина.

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

`client.Torii` HTTP дуудлагуудыг агуулна. `client.Ledger` гүйлгээ бүтээж, гарын үсэг зурж, илгээнэ. Танилтын мэдээлэл нь хураамжийн урьдчилсан тооцоолол зэрэг дансны гарын үсэг шаарддаг хүсэлтэд гарын үсэг зурна.

`ToI105()` дансны ID-г анхдагч хаягийн угтвар болох 753-аар бичнэ. Taira туршилтын сүлжээнд 369 угтвар ашигладаг `ToI105(AccountAddress.TestChainDiscriminant)`-ийг дуудна уу. `AccountAddress` нь `Hyperledger.Iroha.Address` нэрийн орон зайд байдаг.

Шинэ түлхүүр үүсгэхийн тулд `Ed25519KeyPair.Generate()`-ийг дуудаж, `ExportPrivateKeySeed()`-ийн үр дүнг нууц утгын санд хадгална уу. Дууссаны дараа хос түлхүүрийг чөлөөлнө үү; ингэснээр түүн дэх үүсгэгч утгын хуулбар арилна.

## Унших {#read}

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

Давталт дараагийн хуудсанд хүрэхэд `EnumerateAsync` түүнийг хүснэ. Нэг хуудсыг өөрөө уншихдаа `GetPageAsync`-ийг ашиглана уу; энэ нь `Items`, `NextCursor`, `Total`-ыг буцаана. Бүх цуглуулгад ижил төрлийн лавлах хүсэлт ажиллана:

| Шинж эсвэл метод | Мөрүүд |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | бүртгэгдсэн объектууд |
| `AccountAssets(id)`, `AssetHolders(id)` | нэг дансны эсвэл нэг хөрөнгийн үлдэгдлүүд |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | эцэслэн баталсан түүх, шинэ нь эхэндээ |
| `AccountPermissions(id)` | нэг дансны зөвшөөрлүүд |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | санхүүгийн гэрээнүүд |
| `ContractActivity`, `ContractEvents` | гэрээний дуудлага ба үйл явдлууд |

Шүүлтүүрийг талбарын нэрээс бүтээнэ:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

Танилтын мэдээлэл шаарддаггүй шалгалтад `client.Torii.GetHealthAsync()`-ийг ашиглана уу.

## Илгээж, баталгаажуулах {#submit-and-confirm}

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

`FeePaymentIntent.Authority` нь хураамжийг гарын үсэг зурж буй данс төлөхийг заана. Хоосон хязгаар нь ноорог юм. `QuoteAndSignAsync` Torii-оос энэ агуулгын яг хураамжийг асууж, буцаж ирсэн хязгаарыг түүнд оруулаад гарын үсэг зурна. Сүлжээ гарын үсэг зурсан хязгаараас илүү хураамж хэзээ ч авахгүй.

`SubmitAndWaitAsync` гүйлгээ `Applied` болтол статусыг давтан шалгана. Анхдагчаар 30 секундийн турш секундэд нэг удаа шалгадаг. Хугацаа хэтэрсний дараа үр дүнг шалгаж чадахын тулд илгээхээсээ өмнө хэшийг хадгална уу:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` гурван алхмыг нэг дуудлагаар гүйцэтгэнэ. `SetTimeToLiveMilliseconds`-ийг дуудаагүй бол гүйлгээний хугацаа үүсгэснээс хойш 100 секундийн дараа дуусна.

Гүйлгээ бүтээгч дараах үйлдлүүдэд төрөлжүүлсэн методтой:

- хөрөнгө, домэйн, хөрөнгийн тодорхойлолт, эсвэл NFT шилжүүлэх
- хөрөнгийг шинээр гаргах ба эргэлтээс устгах
- данс, домэйн, хөрөнгийн тодорхойлолт, хөрөнгө, NFT, триггерийн метадатаг тогтоох ба устгах
- триггер ажиллуулах, давталтын тоог нь өөрчлөх
- `AddContractCall`-аар ухаалаг гэрээ дуудах
- хөрөнгийн түгжээг цуцлах, засаглалын энгийн саналыг өөрчлөх, SoraFS хуулбарлалтын захиалгыг удирдах

Домэйн, данс, хөрөнгийн тодорхойлолт бүртгэх төрөлжүүлсэн метод байхгүй. Тэдгээрт [CLI](/mn/get-started/operate-iroha-via-cli.md) эсвэл өөр SDK ашиглана уу.

## Үйл явдлыг урсгалаар авах {#stream-events}

::: warning
Урсгал зөвхөн шууд горимтой. Нээгдэхээс өмнө болсон үйл явдлыг дахин илгээдэггүй тул илгээхээсээ өмнө урсгалыг нээж, дахин холбогдсоны дараа статус эсвэл гүйлгээний түүхийг уншина уу. Үйл явдал нь нэг зангилаа юу харсныг хэлдэг; төлбөр амжилттай болсон эсэхийг шийдэхдээ `SubmitAndWaitAsync`-ийг ашиглана уу.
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

`StreamEventsAsync` бүх төрлийн үйл явдлыг, `StreamProofEventsAsync` нотолгоо шалгалтын үйл явдлуудыг буцаана.

## Алдаа боловсруулах {#handle-errors}

| Онцгой тохиолдол | Утга учир |
| --- | --- |
| `ToriiApiException` | Torii хүсэлтээс татгалзсан. `StatusCode`, `Code`, `Message`, `RejectCode`-ыг уншина уу. |
| `ListQueryException`, `FilterSyntaxException` | Лавлах хүсэлт хүчингүй. SDK түүнийг илгээгээгүй. |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK болон зангилаа өөр өөр хувилбараас гарсан. |
| `ToriiStreamException` | Үйл явдлын урсгал алдаагаар дууссан. |
| Хүлээлтээс гарсан `InvalidOperationException` | Гүйлгээ `Rejected` эсвэл `Expired` болж дууссан. |
| Хүлээлтээс гарсан `TimeoutException` | Үр дүн тодорхойгүй. Хэшийг шалгана уу; шинэ гүйлгээ бүү илгээ. |

## Жишээг ажиллуулах {#run-the-sample}

Репозиторт консолын жишээ бий. Энэ нь зангилаанаас уншаад, шилжүүлгийн хураамжийг урьдчилан тооцоолж, гарын үсэг зурдаг боловч илгээдэггүй:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` нууцлалтай токены бичлэгийг ил үлдэгдэл рүү хэрхэн буцаан гаргахыг харуулна.

## Бусад боломж {#other-features}

SDK мөн спонсортой хураамж, олон гарын үсэгтэй саналын төсөл, гэрээний дуудлага ба харах функц, эксплорерын цуглуулга ба урсгал, алиас, туршилтын сүлжээний токен түгээгч (faucet), Sora VPN, SoraFS-ийн нэр хүнд, оптик QR дамжуулалтыг хамардаг.

[Kaigi](/mn/guide/tutorials/kaigi.md)-ийн дэмжлэг дуудлагын бичлэг, орлого, хэрэглээний нэхэмжлэлээр хязгаарлагдана. C# SDK дуудлагын аудио, видеог шифрлэдэггүй, тайлдаггүй.

Модуль бүрийн API-г [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md)-ээс үзнэ үү.
