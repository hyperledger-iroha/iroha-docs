---
translation_locale: ar
translation_source: /guide/tutorials/csharp.md
translation_source_hash: 9beb9ab171b844db05eac449fb19d5726745291cff24660bea7e820da8914afa
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# لغة C# ومنصة .NET {#c-and-net}

[تنفيذ التحويل](/ar/guide/tutorials/index.md#run-the-transfer)

تربط حزمة SDK الخاصة بـ C# تطبيقات .NET بـ Torii. استخدمها لقراءة حالة دفتر الأستاذ، وبناء المعاملات وتوقيعها، وانتظار النهائية، وبث الأحداث. وتوجد الشيفرة المصدرية في مجلد `csharp/` من مستودع Iroha.

تستهدف الحزمة .NET 10 ولا توقّع إلا بمفاتيح Ed25519. ولحساب ذي نوع مفتاح آخر، استخدم حزمة SDK الخاصة بـ [Rust](/ar/guide/tutorials/rust.md) أو [JavaScript](/ar/guide/tutorials/javascript.md).

## التثبيت {#install}

تحتاج إلى .NET 10 SDK. ويثبّت `csharp/global.json` الإصدار الذي يُبنى به المستودع. استنسخ المستودع عند النسخة نفسها التي تشغّلها عقدتك، ثم ابنِ حزمة SDK:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd csharp
dotnet restore Hyperledger.Iroha.Sdk.sln
dotnet build Hyperledger.Iroha.Sdk.sln -c Release
```

أضف مرجعًا إلى المشروع من تطبيقك:

```xml
<ItemGroup>
  <ProjectReference Include="path/to/iroha/csharp/src/Hyperledger.Iroha.Sdk/Hyperledger.Iroha.Sdk.csproj" />
</ItemGroup>
```

### المكتبة الأصلية {#native-library}

ترمّز حزمة SDK المعاملات العادية وتوقّعها في الشيفرة المُدارة. أما بعض الميزات فتستدعي بدلًا من ذلك المكتبة الأصلية `connect_norito_bridge`:

- إنشاء معرّف حساب من مفتاح عام
- ترميز الأسماء، مثل أسماء النطاقات ومفاتيح البيانات الوصفية
- دوال الخصوصية، ووحدات القيمة السرّية، وإثباتات Kaigi

ابنِ المكتبة بسلسلة أدوات Rust المثبّتة من جذر المستودع:

```bash
cargo build --locked --release -p connect_norito_bridge
```

ثم انسخها من `target/release` إلى جانب تجميعات تطبيقك، أو أضف ذلك المجلد إلى مسار بحث النظام عن المكتبات:

| النظام | الملف |
| --- | --- |
| Linux (معمارية x64 وArm64) | `libconnect_norito_bridge.so` |
| macOS (معمارية x64 وArm64) | `libconnect_norito_bridge.dylib` |
| Windows (معمارية x64) | `connect_norito_bridge.dll` |

يجب أن تأتي المكتبة من نسخة المصدر نفسها التي تأتي منها حزمة SDK. ومن دونها تفشل الميزات المذكورة أعلاه بخطأ يسمّي المكتبة الناقصة.

## الاتصال {#connect}

تقرأ الأمثلة متغيرات البيئة من [إعداد شبكة محلية](/ar/guide/tutorials/index.md#prepare-a-local-network).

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

يحتوي `client.Torii` على استدعاءات HTTP. ويبني `client.Ledger` المعاملات ويوقّعها ويرسلها. وتوقّع بيانات الاعتماد الطلبات التي تحتاج إلى توقيع حساب، مثل تقدير الرسوم.

تكتب `ToI105()` معرّف الحساب ببادئة العنوان الافتراضية 753. ولشبكة الاختبار Taira، استدعِ `ToI105(AccountAddress.TestChainDiscriminant)`، التي تستخدم البادئة 369. ويقع `AccountAddress` في مساحة الأسماء `Hyperledger.Iroha.Address`.

لإنشاء مفتاح جديد، استدعِ `Ed25519KeyPair.Generate()` وخزّن نتيجة `ExportPrivateKeySeed()` في مخزن أسرار. وتخلّص من كائن زوج المفاتيح عند الانتهاء؛ فهذا يمحو نسخته من البذرة.

## القراءة {#read}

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

تطلب `EnumerateAsync` الصفحة التالية عندما تصل الحلقة إليها. استخدم `GetPageAsync` لقراءة صفحة واحدة بنفسك؛ وهي تعيد `Items` و`NextCursor` و`Total`. ويعمل نوع الاستعلام نفسه مع كل مجموعة:

| الخاصية أو الدالة | الصفوف |
| --- | --- |
| `Domains`، `Accounts`، `AssetDefinitions`، `Nfts`، `Rwas` | الكائنات المسجّلة |
| `AccountAssets(id)`، `AssetHolders(id)` | أرصدة حساب واحد، أو أرصدة أصل واحد |
| `Transactions`، `AccountTransactions(id)`، `AccountHistory(id)` | السجل المعتمد، من الأحدث إلى الأقدم |
| `AccountPermissions(id)` | أذونات حساب واحد |
| `RepoAgreements`، `SubscriptionPlans`، `Subscriptions` | الاتفاقيات المالية |
| `ContractActivity`، `ContractEvents` | استدعاءات العقود وأحداثها |

يُبنى عامل التصفية من اسم حقل:

```csharp
var page = await client.Torii.AccountAssets(accountId).GetPageAsync(new ListQuery
{
    Filter = Filter.Field("asset").Eq(Env("IROHA_ASSET_DEFINITION")),
    Limit = 10,
});
```

استخدم `client.Torii.GetHealthAsync()` لفحص لا يحتاج إلى بيانات اعتماد.

## الإرسال والتأكيد {#submit-and-confirm}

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

يبيّن `FeePaymentIntent.Authority` أن حساب التوقيع يدفع الرسوم. والحدود الفارغة مسودة. وتطلب `QuoteAndSignAsync` من Torii الرسوم الدقيقة لهذه الحمولة، وتضع فيها الحدود المعادة، ثم توقّع. ولا تفرض الشبكة أبدًا أكثر من الحدود الموقّعة.

تستعلم `SubmitAndWaitAsync` دوريًا إلى أن تصبح المعاملة `Applied`. وهي تستعلم افتراضيًا مرة كل ثانية لمدة 30 ثانية. احفظ قيمة التجزئة قبل الإرسال كي تتمكن من التحقق من النتيجة بعد انتهاء المهلة:

```csharp
var latest = await client.Torii.GetPipelineTransactionStatusAsync(hash, "global");
Console.WriteLine(latest?.RawKind ?? "unknown");
```

تنفّذ `QuoteSignAndSubmitAsync` الخطوات الثلاث كلها في استدعاء واحد. وتنتهي صلاحية المعاملة بعد 100 ثانية من إنشائها ما لم تستدعِ `SetTimeToLiveMilliseconds`.

تتضمن أداة بناء المعاملات دوال محددة الأنواع لهذه الإجراءات:

- نقل أصل أو نطاق أو تعريف أصل أو رمز NFT
- سكّ أصل وحرقه
- ضبط البيانات الوصفية وإزالتها للحسابات والنطاقات وتعريفات الأصول والأصول ورموز NFT والمحفزات
- تنفيذ محفز وتغيير عدد مرات تكراره
- استدعاء عقد ذكي باستخدام `AddContractCall`
- إلغاء قفل أصل، وتغيير تصويت حوكمة عادي، وإدارة أوامر النسخ المتماثل في SoraFS

لا تتضمن الأداة دالة محددة الأنواع لتسجيل نطاق أو حساب أو تعريف أصل. استخدم [CLI](/ar/get-started/operate-iroha-via-cli.md) أو حزمة SDK أخرى لذلك.

## بث الأحداث {#stream-events}

::: warning
البث مباشر فقط. وهو لا يعيد الأحداث التي وقعت قبل فتحه، لذا افتحه قبل الإرسال، واقرأ الحالة أو سجل المعاملات بعد إعادة الاتصال. ويخبرك الحدث بما رأته عقدة واحدة؛ فاستخدم `SubmitAndWaitAsync` لتقرير هل نجحت عملية الدفع.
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

تعيد `StreamEventsAsync` كل أنواع الأحداث، وتعيد `StreamProofEventsAsync` أحداث التحقق من الإثباتات.

## معالجة الأخطاء {#handle-errors}

| الاستثناء | المعنى |
| --- | --- |
| `ToriiApiException` | رفض Torii الطلب. اقرأ `StatusCode` و`Code` و`Message` و`RejectCode`. |
| `ListQueryException`، `FilterSyntaxException` | الاستعلام غير صالح. لم ترسله حزمة SDK. |
| `ToriiDataModelMismatchException`، `ToriiTransactionSchemaMismatchException` | تأتي حزمة SDK والعقدة من نسختين مختلفتين. |
| `ToriiStreamException` | انتهى بث الأحداث بخطأ. |
| `InvalidOperationException` من الانتظار | انتهت المعاملة إلى `Rejected` أو `Expired`. |
| `TimeoutException` من الانتظار | النتيجة غير معروفة. تحقق من قيمة التجزئة؛ ولا ترسل معاملة جديدة. |

## تشغيل المثال {#run-the-sample}

يحتوي المستودع على مثال لتطبيق طرفية. وهو يقرأ من العقدة، ثم يطلب تقدير رسوم عملية نقل ويوقّعها، لكنه لا يرسلها:

```bash
cd iroha/csharp
export IROHA_CSHARP_TORII_BASE_URL=https://taira.sora.org
export IROHA_CSHARP_NETWORK_ID='<network-id>'
export IROHA_CSHARP_CANONICAL_ACCOUNT_ID='<account-id>'
export IROHA_CSHARP_PRIVATE_KEY_SEED_HEX='<ed25519-seed-hex>'
dotnet run --project samples/Hyperledger.Iroha.Sdk.Sample
```

يوضح `samples/ConfidentialRedemption` كيفية استرداد وحدات القيمة السرّية.

## ميزات أخرى {#other-features}

تغطي حزمة SDK أيضًا الرسوم المرعية، والمقترحات متعددة التوقيعات، واستدعاءات العقود واستدعاءات القراءة، ومجموعات المستكشف وعمليات بثه، والأسماء المستعارة، وصنبور شبكة الاختبار، وSora VPN، وسمعة SoraFS، والنقل البصري برموز QR.

يقتصر دعم [Kaigi](/ar/guide/tutorials/kaigi.md) على سجلات المكالمات والإيداعات ومطالبات الاستخدام. ولا تشفّر حزمة SDK الخاصة بـ C# صوت المكالمات أو صورتها ولا تفك تشفيرهما.

راجع [ملف README لحزمة C# SDK](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md) للاطلاع على API كل وحدة.
