---
translation_locale: ur
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# C# اور .NET {#c-and-net}

[منتقلی چلائیں](/ur/guide/tutorials/index.md#run-the-transfer)

C# SDK .NET ایپلیکیشنز کو Torii سے جوڑتا ہے۔ اسے لیجر کی حالت پڑھنے، ٹرانزیکشنز بنانے اور ان پر دستخط کرنے، حتمیت کا انتظار کرنے اور ایونٹس اسٹریم کرنے کے لیے استعمال کریں۔ اس کا سورس Iroha ریپوزٹری کی `csharp/` ڈائریکٹری میں ہے۔

اس کا ہدف .NET 10 ہے اور یہ صرف Ed25519 کلیدوں سے دستخط کرتا ہے۔ کسی اور قسم کی کلید والے اکاؤنٹ کے لیے [Rust](/ur/guide/tutorials/rust.md) یا [JavaScript](/ur/guide/tutorials/javascript.md) SDK استعمال کریں۔

## انسٹال کریں {#install}

آپ کو .NET 10 SDK درکار ہے۔ `csharp/global.json` وہ ورژن پن کرتا ہے جس سے ریپوزٹری بلڈ ہوتی ہے۔ ریپوزٹری کو اسی ریویژن پر کلون کریں جو آپ کے نوڈ کا ہے، پھر SDK بلڈ کریں:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

اپنی ایپلیکیشن میں پروجیکٹ کا ریفرنس شامل کریں:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### نیٹو لائبریری {#native-library}

SDK عام ٹرانزیکشنز کو مینیجڈ کوڈ میں انکوڈ کرتا اور ان پر دستخط کرتا ہے۔ کچھ فیچرز اس کے بجائے نیٹو `connect_norito_bridge` لائبریری کو کال کرتے ہیں:

- عوامی کلید سے اکاؤنٹ آئی ڈی بنانا
- ناموں کی انکوڈنگ، جیسے ڈومین کے نام اور میٹا ڈیٹا کی کلیدیں
- رازداری کے فنکشنز، رازدارانہ نوٹس اور Kaigi ثبوت

ریپوزٹری کی روٹ ڈائریکٹری سے، پن شدہ Rust ٹول چین کے ساتھ لائبریری بلڈ کریں:

```bash
cargo build --locked --release -p connect_norito_bridge
```

پھر اسے `target/release` سے اپنی ایپلیکیشن کی اسمبلیز کے ساتھ کاپی کریں، یا اس ڈائریکٹری کو سسٹم کے لائبریری تلاش کرنے کے پاتھ میں شامل کریں:

| سسٹم | فائل |
| --- | --- |
| Linux (x64، Arm64) | `libconnect_norito_bridge.so` |
| macOS (x64، Arm64) | `libconnect_norito_bridge.dylib` |
| Windows (x64) | `connect_norito_bridge.dll` |

لائبریری اسی سورس ریویژن کی ہونی چاہیے جس کا SDK ہے۔ اس کے بغیر اوپر دیے گئے فیچرز ایسی خرابی کے ساتھ ناکام ہو جاتے ہیں جس میں غائب لائبریری کا نام ہوتا ہے۔

## جڑیں {#connect}

مثالیں [مقامی نیٹ ورک تیار کریں](/ur/guide/tutorials/index.md#prepare-a-local-network) میں دیے گئے ماحولیاتی متغیرات پڑھتی ہیں۔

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

`client.Torii` میں HTTP کالز ہوتی ہیں۔ `client.Ledger` ٹرانزیکشنز بناتا، ان پر دستخط کرتا اور انہیں جمع کراتا ہے۔ اسناد ان درخواستوں پر دستخط کرتی ہیں جنہیں اکاؤنٹ کا دستخط درکار ہو، جیسے فیس کا تخمینہ۔

`ToI105()` اکاؤنٹ آئی ڈی کو ڈیفالٹ ایڈریس پریفکس، 753، کے ساتھ لکھتا ہے۔ Taira ٹیسٹ نیٹ کے لیے `ToI105(AccountAddress.TestChainDiscriminant)` کال کریں، جو پریفکس 369 استعمال کرتا ہے۔ `AccountAddress` نیم اسپیس `Hyperledger.Iroha.Address` میں ہے۔

نئی کلید بنانے کے لیے `Ed25519KeyPair.Generate()` کال کریں اور `ExportPrivateKeySeed()` کا نتیجہ خفیہ معلومات کے محفوظ اسٹور میں رکھیں۔ کام مکمل ہونے پر کلیدی جوڑے کو ڈسپوز کریں؛ اس سے اس کے پاس موجود سیڈ کی نقل مٹ جاتی ہے۔

## پڑھیں {#read}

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

`EnumerateAsync` اگلا صفحہ اس وقت مانگتا ہے جب لوپ اس تک پہنچتا ہے۔ کوئی ایک صفحہ خود پڑھنے کے لیے `GetPageAsync` استعمال کریں؛ یہ `Items`، `NextCursor` اور `Total` واپس کرتا ہے۔ کوئری کی یہی ٹائپ ہر مجموعے کے لیے کام کرتی ہے:

| پراپرٹی یا میتھڈ | سطریں |
| --- | --- |
| `Domains`, `Accounts`, `AssetDefinitions`, `Nfts`, `Rwas` | رجسٹر شدہ آبجیکٹس |
| `AccountAssets(id)`, `AssetHolders(id)` | ایک اکاؤنٹ یا ایک اثاثے کے بیلنس |
| `Transactions`, `AccountTransactions(id)`, `AccountHistory(id)` | کمٹ شدہ تاریخچہ، تازہ ترین پہلے |
| `AccountPermissions(id)` | ایک اکاؤنٹ کی اجازتیں |
| `RepoAgreements`, `SubscriptionPlans`, `Subscriptions` | مالیاتی معاہدے |
| `ContractActivity`, `ContractEvents` | کنٹریکٹ کالز اور ایونٹس |

فلٹر فیلڈ کے نام سے بنتا ہے:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

ایسی جانچ کے لیے جسے اسناد درکار نہیں، `client.Torii.GetHealthAsync()` استعمال کریں۔

## جمع کرائیں اور تصدیق کریں {#submit-and-confirm}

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

`FeePaymentIntent.Authority` بتاتا ہے کہ فیس دستخط کرنے والا اکاؤنٹ ادا کرتا ہے۔ خالی حدود ایک مسودہ ہیں۔ `QuoteAndSignAsync` اس پے لوڈ کی عین فیس Torii سے پوچھتا ہے، واپس آنے والی حدود اس میں ڈالتا ہے، اور دستخط کرتا ہے۔ نیٹ ورک دستخط شدہ حدود سے زیادہ کبھی وصول نہیں کرتا۔

`SubmitAndWaitAsync` ٹرانزیکشن کے `Applied` ہونے تک بار بار اسٹیٹس پوچھتا ہے۔ ڈیفالٹ طور پر یہ 30 سیکنڈ تک ہر سیکنڈ میں ایک بار پوچھتا ہے۔ جمع کرانے سے پہلے ہیش محفوظ کریں تاکہ ٹائم آؤٹ کے بعد نتیجہ جانچ سکیں:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

`QuoteSignAndSubmitAsync` تینوں مرحلے ایک ہی کال میں مکمل کرتا ہے۔ ٹرانزیکشن کی میعاد بننے کے 100 سیکنڈ بعد ختم ہو جاتی ہے، سوائے اس کے کہ آپ `SetTimeToLiveMilliseconds` کال کریں۔

ٹرانزیکشن بلڈر میں ان کارروائیوں کے لیے ٹائپ شدہ میتھڈز ہیں:

- اثاثہ، ڈومین، اثاثے کی تعریف یا NFT منتقل کرنا
- اثاثہ جاری کرنا اور تلف کرنا
- اکاؤنٹس، ڈومینز، اثاثوں کی تعریفوں، اثاثوں، NFT اور ٹرگرز پر میٹا ڈیٹا سیٹ کرنا اور ہٹانا
- ٹرگر چلانا اور اس کی تکرار کی تعداد بدلنا
- `AddContractCall` کے ذریعے اسمارٹ کنٹریکٹ کال کرنا
- اثاثے کا لاک منسوخ کرنا، گورننس کا سادہ ووٹ بدلنا، اور SoraFS کے ریپلیکیشن آرڈرز کا انتظام کرنا

اس میں ڈومین، اکاؤنٹ یا اثاثے کی تعریف رجسٹر کرنے کا کوئی ٹائپ شدہ میتھڈ نہیں۔ ان کے لیے [CLI](/ur/get-started/operate-iroha-via-cli.md) یا کوئی دوسرا SDK استعمال کریں۔

## ایونٹس اسٹریم کریں {#stream-events}

::: warning
اسٹریم صرف لائیو ہوتی ہے۔ یہ اپنے کھلنے سے پہلے کے ایونٹس دوبارہ نہیں بھیجتی، اس لیے اسے جمع کرانے سے پہلے کھولیں، اور دوبارہ جڑنے کے بعد اسٹیٹس یا ٹرانزیکشن کا تاریخچہ پڑھیں۔ ایونٹ بتاتا ہے کہ ایک نوڈ نے کیا دیکھا؛ یہ فیصلہ کرنے کے لیے کہ ادائیگی کامیاب ہوئی یا نہیں، `SubmitAndWaitAsync` استعمال کریں۔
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

`StreamEventsAsync` ہر قسم کا ایونٹ واپس کرتا ہے، اور `StreamProofEventsAsync` ثبوتوں کی تصدیق کے ایونٹس واپس کرتا ہے۔

## خرابیوں سے نمٹیں {#handle-errors}

| ایکسیپشن | مطلب |
| --- | --- |
| `ToriiApiException` | Torii نے درخواست رد کر دی۔ `StatusCode`، `Code`، `Message` اور `RejectCode` پڑھیں۔ |
| `ListQueryException`, `FilterSyntaxException` | کوئری غلط ہے۔ SDK نے اسے نہیں بھیجا۔ |
| `ToriiDataModelMismatchException`, `ToriiTransactionSchemaMismatchException` | SDK اور نوڈ مختلف ریویژنز کے ہیں۔ |
| `ToriiStreamException` | ایونٹ اسٹریم خرابی کے ساتھ ختم ہوئی۔ |
| انتظار سے ملنے والا `InvalidOperationException` | ٹرانزیکشن `Rejected` یا `Expired` پر ختم ہوئی۔ |
| انتظار سے ملنے والا `TimeoutException` | نتیجہ معلوم نہیں۔ ہیش جانچیں؛ نئی ٹرانزیکشن نہ بھیجیں۔ |

## نمونہ چلائیں {#run-the-sample}

ریپوزٹری میں ایک کنسول نمونہ شامل ہے۔ یہ نوڈ سے پڑھتا ہے، پھر ایک منتقلی کی فیس کا تخمینہ لے کر اس پر دستخط کرتا ہے، مگر اسے جمع نہیں کراتا:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

`samples/ConfidentialRedemption` دکھاتا ہے کہ رازدارانہ نوٹس کیسے بھنائے جاتے ہیں۔

## دیگر فیچرز {#other-features}

SDK میں اسپانسر شدہ فیس، ملٹی سگ تجاویز، کنٹریکٹ کالز اور ویو فنکشنز، ایکسپلورر کے مجموعے اور اسٹریمز، عرفی نام، ٹیسٹ نیٹ فاسیٹ، Sora VPN، SoraFS کی ساکھ، اور آپٹیکل QR منتقلی بھی شامل ہیں۔

[Kaigi](/ur/guide/tutorials/kaigi.md) کی سپورٹ کال ریکارڈز، ڈپازٹس اور استعمال کے کلیمز تک محدود ہے۔ C# SDK کال کی آڈیو اور ویڈیو کو انکرپٹ یا ڈکرپٹ نہیں کرتا۔

ہر ماڈیول کے API کے لیے [C# SDK README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) دیکھیں۔
