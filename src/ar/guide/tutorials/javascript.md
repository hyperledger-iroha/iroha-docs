---
translation_locale: ar
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript وTypeScript {#javascript-and-typescript}

[تنفيذ التحويل](/ar/guide/tutorials/index.md#run-the-transfer)

حزمة JavaScript SDK الحالية هي حزمة `@iroha/iroha-js` في شجرة مصدر Iroha. استخدمها من Node.js لقراءة حالة دفتر الأستاذ، وبناء المعاملات وتوقيعها، وانتظار النهائية، وبث الأحداث، وتصريف عقود Kotodama. وتستخدم تطبيقات المتصفح مجموعة أصغر من وحداتها للقراءة من Torii وربط محفظة.

## البناء من المصدر {#build-from-source}

الحزمة غير متاحة حاليًا في سجل npm العام. ابنِها من نسخة مصدر Iroha المثبّتة نفسها التي بُنيت منها العقدة المستهدفة:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd javascript/iroha_js
npm ci --ignore-scripts
export IROHA_ROOT="$(cd ../.. && pwd -P)"
(cd "$IROHA_ROOT" && cargo fetch --locked)

CARGO_BUILD_JOBS=1 CARGO_INCREMENTAL=0 CARGO_NET_OFFLINE=true \
CARGO_TARGET_DIR="$IROHA_ROOT/target" \
IROHA_JS_CARGO_LOCKFILE_PATH="$IROHA_ROOT/Cargo.lock" \
IROHA_JS_CARGO_PATH="$(rustup which --toolchain 1.99.1 cargo)" \
RUSTC="$(rustup which --toolchain 1.99.1 rustc)" \
RUSTDOC="$(rustup which --toolchain 1.99.1 rustdoc)" \
npm run build:native

npm run build:dist
```

تحتاج إلى Node.js 24 وRust 1.99.1 مثبّتًا عبر `rustup`. ويتوقف البناء الأصلي إذا كان أحد هذه المتغيرات مفقودًا. واترك `RUSTC_BOOTSTRAP` وجميع متغيرات `CARGO_PROFILE_*` من دون ضبط.

يغلّف البناء الأصلي الأمر `cargo build -p iroha_js_host`، ويسجّل مجموع التحقق الخاص بالمنصة الذي تستخدمه حزمة SDK عند بدء التشغيل. ويضع البناء من المصدر ذلك المكوّن الأصلي المتحقق منه في `native/`. ولا تضبط `IROHA_JS_NATIVE_DIR` إلا عندما تقدّم عن قصد مكوّنًا أصليًا بُني على حدة وتحقق منه مجموع التحقق. والحزمة من نوع ESM فقط؛ ومن CommonJS استخدم `import()` الديناميكي.

أضف الحزمة المبنية إلى تطبيقك بواسطة مسارها:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## البدء السريع {#quickstart}

تقرأ الأمثلة متغيرات البيئة من [إعداد شبكة محلية](/ar/guide/tutorials/index.md#prepare-a-local-network).

### الاتصال {#connect}

```js
import {
  AccountAddress,
  LocalSigningContext,
  NetworkId,
  ToriiClient,
  buildTransferAssetInstruction,
  field,
  loadKeyPair,
  quoteAndSignTransaction,
} from "@iroha/iroha-js";

const networkId = NetworkId.parse(process.env.IROHA_NETWORK_ID);
const chainDiscriminant = 753;

const keys = loadKeyPair(Buffer.from(process.env.IROHA_PRIVATE_KEY_HEX, "hex"), {
  algorithm: "ed25519",
});
const accountId = AccountAddress.fromAccount({
  publicKey: keys.publicKey,
  algorithm: keys.algorithm,
}).toI105(chainDiscriminant);

const torii = new ToriiClient(process.env.IROHA_TORII_URL, {
  localSigningContext: new LocalSigningContext(networkId, chainDiscriminant),
  allowInsecure: true, // Only for http:// on your own machine.
});
```

`chainDiscriminant` هو بادئة العنوان للشبكة: 753 افتراضيًا و369 على Taira. ولا تضع `allowInsecure` عندما تستخدم نقطة النهاية HTTPS. ومن دونه يرفض العميل إرسال بيانات الاعتماد أو الطلبات الموقّعة عبر HTTP غير المشفّر.

تنشئ `generateKeyPair()` مفتاح ML-DSA-65 جديدًا. ومرّر `{ algorithm: "ed25519" }` للحصول على مفتاح Ed25519.

### القراءة {#read}

```js
const { status } = await torii.getStatusSnapshot();
console.log(status.peers, status.queue_size);

for await (const balance of torii.accountAssets(accountId).iterate({ limit: 100 })) {
  console.log(balance.asset, balance.quantity);
}

const xor = await torii.accountAssets(accountId).list({
  filter: field("asset").eq(process.env.IROHA_ASSET_DEFINITION),
  limit: 10,
});
console.log(xor.items[0]?.quantity);
```

تقرأ `list` صفحة واحدة وتعيد `items` و`nextCursor` و`total`. وتتبع `iterate` المؤشر نيابةً عنك. والكميات سلاسل نصية عشرية؛ لا تحوّلها إلى أرقام JavaScript.

تعمل المجموعات `domains`، `accounts`، `assetDefinitions`، `nfts`، `rwas`، `transactions`، `subscriptions`، `contractEvents`، `assetHolders(id)`، `accountTransactions(id)`، `accountPermissions(id)` كلها بالطريقة نفسها.

### الإرسال والتأكيد {#submit-and-confirm}

```js
const definition = process.env.IROHA_ASSET_DEFINITION;

const signed = await quoteAndSignTransaction(
  torii,
  {
    networkId,
    authority: accountId,
    instructions: [
      buildTransferAssetInstruction({
        sourceAssetHoldingId: `${definition}#${accountId}`,
        quantity: "1",
        destinationAccountId: process.env.IROHA_RECIPIENT,
      }),
    ],
    feePayment: { payer: "authority", chargeLimits: [] },
    privateKey: keys.privateKey,
    privateKeyAlgorithm: keys.algorithm,
  },
  { canonicalAuth: { accountId, privateKey: keys.privateKey } },
);
const hash = signed.hash.toString("hex");
console.log("Submitting", hash);

const result = await torii.submitTransactionAndWait(signed.signedTransaction, {
  timeoutMs: 60_000,
});
console.log(result.status.kind, result.status.block_height);
```

يبيّن `feePayment` أن حساب التوقيع يدفع الرسوم. والقائمة الفارغة مسودة. وتطلب `quoteAndSignTransaction` من Torii الرسوم الدقيقة لهذه الحمولة، وتضع فيها الحدود المعادة، ثم توقّع. ولا تفرض الشبكة أبدًا أكثر من الحدود الموقّعة.

القيمة الافتراضية لـ `privateKeyAlgorithm` هي Ed25519، لذا مرّر خوارزمية مفتاحك. ويوقّع `canonicalAuth` طلب التقدير ولا يقبل إلا مفتاح Ed25519.

تكتمل `submitTransactionAndWait` عندما تصبح المعاملة `Applied`. وللاستعلام الدوري بصورة منفصلة، استدعِ `submitTransaction` ثم `waitForTransactionStatus(hash)`.

### بث الأحداث {#stream-events}

::: warning
البث مباشر فقط ولا يعيد الأحداث الماضية. افتحه قبل الإرسال، واقرأ حالة المعاملة بعد إعادة الاتصال.
:::

```js
const signal = AbortSignal.timeout(60_000);
const filter = field("tx_hash")
  .eq(hash)
  .and(field("tx_status").in(["Approved", "Rejected"]));

for await (const event of torii.streamEvents({ filter, signal })) {
  if (event.event === "stream_error") throw new Error("event stream ended");
  console.log(event.data.status, event.data.rejection_code);
  break;
}
```

### معالجة الأخطاء {#handle-errors}

| الخطأ | المعنى |
| --- | --- |
| `ToriiHttpError` | رفض Torii الطلب. اقرأ `status` و`envelopeCode` و`errorMessage` و`rejectCode`. |
| `ListQueryError`، `FilterSyntaxError` | الاستعلام غير صالح. لم ترسله حزمة SDK. |
| `TransactionStatusError` | انتهت المعاملة إلى `Rejected` أو `Expired`. |
| `TransactionTimeoutError` | النتيجة غير معروفة. تحقق من `hashHex`؛ ولا ترسل معاملة جديدة. |

## تجربة Taira للقراءة فقط {#try-taira-read-only}

استخدم `fetch` المدمج في Node.js 24 لفحص Taira قبل إضافة التوقيع وشيفرة معاملات Norito:

```js
const root = "https://taira.sora.org";

const status = await fetch(`${root}/status`, {
  headers: { Accept: "application/json" },
}).then((res) => res.json());
console.log({
  blocks: status.blocks,
  queueSize: status.queue_size,
  peers: status.peers,
});

const domains = await fetch(`${root}/v1/domains?limit=5`).then((res) =>
  res.json(),
);
console.log(domains.items.map((domain) => domain.id));

const assets = await fetch(`${root}/v1/assets/definitions?limit=5`).then((res) =>
  res.json(),
);
for (const asset of assets.items) {
  console.log(asset.id, asset.name, asset.mintable);
}
```

احفظه باسم `taira-readonly.mjs`، ثم شغّله:

```bash
node taira-readonly.mjs
```

لا تنتقل إلى استدعاءات SDK الموقّعة إلا بعد نجاح هذه الفحوص المخصصة للقراءة فقط. وقد تُرجع شبكة Taira العامة مؤقتًا خطأ امتلاء قائمة الانتظار أو خطأ بوابة، لذا اجعل اختبارات الشبكة العاملة اختيارية في CI.

استيرادات مفيدة من المسارات الفرعية للحزمة:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## تطبيقات المتصفح {#browser-applications}

لتهيئة Connect في المتصفح وحده، استخدم `@iroha/iroha-js/connect-browser` بدلًا من استيراد واجهة `ToriiClient` المصمّمة لبيئة Node أولًا. ولعمليات القراءة وبث الأحداث، استخدم `ToriiBrowserClient` من `@iroha/iroha-js/torii-browser`.

يتطلب إنشاء الحسابات، وفك ترميز الحسابات الخام، وتحليل صيغة I105، وقبول المفاتيح العامة أو المتحكّمات متعددة التوقيعات، وجود رابط Rust الأصلي المتحقَّق منه. وتحتفظ صادرات المتصفح بالأسماء العامة نفسها وأنواع TypeScript نفسها، لكن كل نقطة دخول لقبول الحسابات تطرح خطأً يفيد بعدم توفر المكوّن الأصلي قبل أن تقرأ مدخلاتها. ولا يكفي أن يكون العنوان سليم البنية لقبوله. استخدم بيئة Node.js مع المضيف الأصلي المتحقَّق منه لبناء المعاملات التي تعتمد على الحسابات، وإتمام التوقيع الخارجي، وقبول حسابات Connect، والنشر. ويبقى النقل عبر المتصفح، وحساب تجزئة النواتج، وتهيئة Connect متاحة ما دامت لا تقبل حسابًا.

تضيف الحزمة المنفصلة `@iroha/connect-widget` في `javascript/iroha_connect_widget` زرّ محفظة على هيئة مكوّن ويب:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

يطلق المكوّن `iroha-connect-approved`، مع حساب المحفظة في `event.detail.accountId`، و`iroha-connect-disconnected`. ويجب أن تسمح عقدة Torii بمنشأ صفحتك (origin): اضبط `torii.cors.enabled = true` وأضف المنشأ إلى `torii.cors.allowed_origins`. راجع [ربط محفظة](/ar/cookbook/wallet-connect.md) للاطلاع على التسلسل الكامل.

## الضمان المدمج {#native-escrow}

تستطيع تطبيقات JavaScript وTypeScript استخدام ضمان السوق عبر عقود Kotodama. صرّف استدعاءات المضيف الخاصة بالضمان باستخدام `@iroha/iroha-js/kotodama-compiler`. وراجع [الضمان المدمج للأصول](/ar/blockchain/escrow.md#javascript-and-typescript-kotodama) للاطلاع على مثال استدعاء المضيف الخاص بالضمان.

للضمان المشروط دوال بناء تعليمات مباشرة: `buildOpenConditionalEscrowInstruction` و`buildAttestEscrowConditionInstruction` و`buildExpireConditionalEscrowInstruction`. واستخدم `buildCancelAssetLockInstruction` لإلغاء قفل أصل.

## التغطية الحالية {#current-coverage}

تركّز حزمة SDK على ما يلي:

- أدوات Torii المساعدة لاتصالات HTTP والأحداث المرسلة من الخادم وWebSocket
- دوال بناء معاملات Norito وتعليماته
- تصريف Kotodama، بما فيه الدوال المدمجة لاستدعاءات المضيف الخاصة بالضمان
- التوقيع وتوليد المفاتيح باستخدام ML-DSA-65 (الافتراضي) وEd25519 وخوارزميات أخرى
- أدوات مساعدة للتقسيم إلى صفحات وإعادة المحاولة
- أدوات مساعدة لتهيئة Connect في المتصفح
- مكالمات Kaigi الخاصة؛ راجع [تفويض Kaigi](/ar/guide/tutorials/kaigi.md)
- قراءة أدلة محفظة Kagemusha: تحميل سجلات الإصدار والنهائية والحقب

## مراجع المستودع الأصلي {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
