---
translation_locale: ur
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# JavaScript اور TypeScript {#javascript-and-typescript}

[منتقلی چلائیں](/ur/guide/tutorials/index.md#run-the-transfer)

موجودہ JavaScript SDK، Iroha سورس ٹری کا `@iroha/iroha-js` پیکج ہے۔ Node.js سے لیجر کی حالت پڑھنے، ٹرانزیکشنز بنانے اور ان پر دستخط کرنے، حتمیت کا انتظار کرنے، ایونٹس اسٹریم کرنے اور Kotodama کنٹریکٹس کمپائل کرنے کے لیے اسے استعمال کریں۔ براؤزر ایپلیکیشنز Torii سے پڑھنے اور والیٹ جوڑنے کے لیے اس کے ماڈیولز کا ایک چھوٹا مجموعہ استعمال کرتی ہیں۔

## سورس سے بلڈ کریں {#build-from-source}

یہ پیکج فی الحال عوامی npm رجسٹری پر دستیاب نہیں۔ اسے Iroha کے اسی پن شدہ سورس ریویژن سے بلڈ کریں جو آپ کے ہدف نوڈ کا ہے:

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

آپ کو Node.js 24 اور `rustup` کے ذریعے انسٹال کیا گیا Rust 1.99.1 درکار ہے۔ اگر ان متغیرات میں سے کوئی ایک موجود نہ ہو تو نیٹو بلڈ رک جاتا ہے۔ `RUSTC_BOOTSTRAP` اور تمام `CARGO_PROFILE_*` متغیرات کو سیٹ نہ کریں۔

نیٹو بلڈ `cargo build -p iroha_js_host` کو چلاتا ہے اور پلیٹ فارم کے لیے مخصوص وہ چیک سم درج کرتا ہے جو SDK کے آغاز پر استعمال ہوتا ہے۔ سورس بلڈ اس تصدیق شدہ ہوسٹ کو `native/` میں رکھتا ہے۔ `IROHA_JS_NATIVE_DIR` صرف اس وقت مقرر کریں جب آپ جان بوجھ کر الگ سے بلڈ کیا گیا ہوسٹ فراہم کر رہے ہوں جس کے چیک سم کی تصدیق ہو چکی ہو۔ پیکج صرف ESM ہے؛ CommonJS سے ڈائنامک `import()` استعمال کریں۔

بلڈ شدہ پیکج کو پاتھ کے ذریعے اپنی ایپلیکیشن میں شامل کریں:

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## فوری آغاز {#quickstart}

مثالیں [مقامی نیٹ ورک تیار کریں](/ur/guide/tutorials/index.md#prepare-a-local-network) میں دیے گئے ماحولیاتی متغیرات پڑھتی ہیں۔

### جڑیں {#connect}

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

`chainDiscriminant` نیٹ ورک کا ایڈریس پریفکس ہے: ڈیفالٹ طور پر 753 اور Taira پر 369۔ جب اینڈ پوائنٹ HTTPS استعمال کرے تو `allowInsecure` شامل نہ کریں۔ اس کے بغیر کلائنٹ سادہ HTTP پر اسناد یا دستخط شدہ درخواستیں بھیجنے سے انکار کر دیتا ہے۔

`generateKeyPair()` ایک نئی ML-DSA-65 کلید بناتا ہے۔ Ed25519 کلید کے لیے `{ algorithm: "ed25519" }` دیں۔

### پڑھیں {#read}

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

`list` ایک صفحہ پڑھتا ہے اور `items`، `nextCursor` اور `total` واپس کرتا ہے۔ `iterate` آپ کے لیے کرسر کے ساتھ آگے بڑھتا رہتا ہے۔ مقداریں اعشاری اسٹرنگز ہوتی ہیں؛ انہیں JavaScript نمبرز میں تبدیل نہ کریں۔

`domains`، `accounts`، `assetDefinitions`، `nfts`، `rwas`، `transactions`، `subscriptions`، `contractEvents`، `assetHolders(id)`، `accountTransactions(id)` اور `accountPermissions(id)` اسی طرح کام کرتے ہیں۔

### جمع کرائیں اور تصدیق کریں {#submit-and-confirm}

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

`feePayment` بتاتا ہے کہ فیس دستخط کرنے والا اکاؤنٹ ادا کرتا ہے۔ خالی فہرست ایک مسودہ ہے۔ `quoteAndSignTransaction` اس پے لوڈ کی عین فیس Torii سے پوچھتا ہے، واپس آنے والی حدود اس میں ڈالتا ہے، اور دستخط کرتا ہے۔ نیٹ ورک دستخط شدہ حدود سے زیادہ کبھی وصول نہیں کرتا۔

`privateKeyAlgorithm` کی ڈیفالٹ قدر Ed25519 ہے، اس لیے اپنی کلید کا الگورتھم دیں۔ `canonicalAuth` تخمینے کی درخواست پر دستخط کرتا ہے اور صرف Ed25519 کلید قبول کرتا ہے۔

`submitTransactionAndWait` اس وقت مکمل ہوتا ہے جب ٹرانزیکشن `Applied` ہو جائے۔ اسٹیٹس الگ سے پوچھنے کے لیے پہلے `submitTransaction` اور پھر `waitForTransactionStatus(hash)` کال کریں۔

### ایونٹس اسٹریم کریں {#stream-events}

::: warning
اسٹریم صرف لائیو ہوتی ہے اور گزشتہ ایونٹس دوبارہ نہیں بھیجتی۔ اسے جمع کرانے سے پہلے کھولیں، اور دوبارہ جڑنے کے بعد ٹرانزیکشن کا اسٹیٹس پڑھیں۔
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

### خرابیوں سے نمٹیں {#handle-errors}

| خرابی | مطلب |
| --- | --- |
| `ToriiHttpError` | Torii نے درخواست رد کر دی۔ `status`، `envelopeCode`، `errorMessage` اور `rejectCode` پڑھیں۔ |
| `ListQueryError`, `FilterSyntaxError` | کوئری غلط ہے۔ SDK نے اسے نہیں بھیجا۔ |
| `TransactionStatusError` | ٹرانزیکشن `Rejected` یا `Expired` پر ختم ہوئی۔ |
| `TransactionTimeoutError` | نتیجہ معلوم نہیں۔ `hashHex` جانچیں؛ نئی ٹرانزیکشن نہ بھیجیں۔ |

## Taira کو صرف پڑھنے کے لیے آزمائیں {#try-taira-read-only}

دستخط اور Norito ٹرانزیکشن کا کوڈ شامل کرنے سے پہلے Node.js 24 کے بلٹ اِن `fetch` سے Taira کو جانچیں:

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

اسے `taira-readonly.mjs` کے نام سے محفوظ کریں، پھر چلائیں:

```bash
node taira-readonly.mjs
```

SDK کی دستخط شدہ کالز کی طرف صرف تب بڑھیں جب صرف پڑھنے والی یہ جانچیں کام کریں۔ عوامی Taira عارضی طور پر بھری ہوئی قطار یا گیٹ وے کی خرابی واپس کر سکتا ہے، اس لیے CI میں لائیو نیٹ ورک کے ٹیسٹس اختیاری رکھیں۔

مفید ذیلی پاتھ امپورٹس:

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## براؤزر ایپلیکیشنز {#browser-applications}

صرف براؤزر میں Connect شروع کرنے کے لیے Node پر مبنی `ToriiClient` امپورٹ کرنے کے بجائے `@iroha/iroha-js/connect-browser` استعمال کریں۔ پڑھنے اور ایونٹ اسٹریمز کے لیے `@iroha/iroha-js/torii-browser` کا `ToriiBrowserClient` استعمال کریں۔

اکاؤنٹ بنانے، اکاؤنٹ کو خام بائٹس سے ڈیکوڈ کرنے، I105 پارس کرنے، اور عوامی کلید یا ملٹی سگ کنٹرولر قبول کرنے کے لیے تصدیق شدہ نیٹو Rust بائنڈنگ درکار ہے۔ براؤزر کے ایکسپورٹس میں وہی عوامی نام اور TypeScript ٹائپس رہتے ہیں، مگر اکاؤنٹ قبول کرنے والا ہر انٹری پوائنٹ اپنا ان پٹ پڑھنے سے پہلے ہی نیٹو ماڈیول دستیاب نہ ہونے کی خرابی دیتا ہے۔ ایڈریس کی ساخت کا درست ہونا اسے قبول کرنے کے لیے کافی نہیں۔ اکاؤنٹ پر منحصر ٹرانزیکشن بنانے، بیرونی دستخط مکمل کرنے، Connect میں اکاؤنٹ قبول کرنے اور ڈیپلائمنٹ کے لیے ایسا Node.js رن ٹائم استعمال کریں جس میں تصدیق شدہ نیٹو ہوسٹ موجود ہو۔ براؤزر ٹرانسپورٹ، آرٹیفیکٹ کی ہیشنگ اور Connect کا ابتدائی سیٹ اپ وہاں دستیاب رہتے ہیں جہاں وہ کسی اکاؤنٹ کو قبول نہیں کرتے۔

`javascript/iroha_connect_widget` میں موجود الگ پیکج `@iroha/connect-widget` والیٹ کا بٹن ایک ویب کمپوننٹ کے طور پر شامل کرتا ہے:

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

یہ `iroha-connect-approved` ایونٹ بھیجتا ہے، جس کے `event.detail.accountId` میں والیٹ کا اکاؤنٹ ہوتا ہے، اور `iroha-connect-disconnected` بھی۔ Torii نوڈ کو آپ کے صفحے کے اوریجن کی اجازت دینی چاہیے: `torii.cors.enabled = true` سیٹ کریں اور اوریجن کو `torii.cors.allowed_origins` میں شامل کریں۔ مکمل طریقے کے لیے [والیٹ جوڑیں](/ur/cookbook/wallet-connect.md) دیکھیں۔

## بلٹ اِن ایسکرو {#native-escrow}

JavaScript اور TypeScript ایپلیکیشنز Kotodama کنٹریکٹس کے ذریعے مارکیٹ پلیس ایسکرو استعمال کر سکتی ہیں۔ ایسکرو کی ہوسٹ کالز `@iroha/iroha-js/kotodama-compiler` سے کمپائل کریں۔ ایسکرو ہوسٹ کال کی مثال کے لیے [اثاثوں کا بلٹ اِن ایسکرو](/ur/blockchain/escrow.md#javascript-and-typescript-kotodama) دیکھیں۔

مشروط ایسکرو کے لیے انسٹرکشن بنانے والے فنکشنز براہِ راست موجود ہیں: `buildOpenConditionalEscrowInstruction`، `buildAttestEscrowConditionInstruction` اور `buildExpireConditionalEscrowInstruction`۔ اثاثے کا لاک منسوخ کرنے کے لیے `buildCancelAssetLockInstruction` استعمال کریں۔

## موجودہ سپورٹ {#current-coverage}

SDK کی توجہ ان چیزوں پر ہے:

- Torii HTTP، سرور سے بھیجے گئے ایونٹس، اور WebSocket کے معاون فنکشنز
- Norito ٹرانزیکشن اور انسٹرکشن بلڈرز
- Kotodama کی کمپائلیشن، جس میں ایسکرو کی ہوسٹ کالز کے بلٹ اِن فنکشنز شامل ہیں
- ML-DSA-65 (ڈیفالٹ)، Ed25519 اور دوسرے الگورتھمز سے دستخط اور کلیدیں بنانا
- صفحہ بندی اور دوبارہ کوشش کے معاون فنکشنز
- براؤزر میں Connect شروع کرنے کے معاون فنکشنز
- نجی Kaigi کالز؛ [Kaigi کی اجازت دہی](/ur/guide/tutorials/kaigi.md) دیکھیں
- Kagemusha والیٹ کے شواہد پڑھنا: اجرا، حتمیت اور ایپوک کے ریکارڈز لوڈ کریں

## اپ اسٹریم حوالہ جات {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
