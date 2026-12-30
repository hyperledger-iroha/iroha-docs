---
translation_locale: ur
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# اثاثوں کا بلٹ اِن ایسکرو {#native-asset-escrow}

## نتیجہ {#outcome}

مارکیٹ پلیس ایسکرو اور مقررہ وصول کنندہ والے اثاثے کے لاک میں سے انتخاب کریں، Rust یا Python سے موجودہ ٹائپ شدہ لائف سائیکل چلائیں، لاک کی ہر دوبارہ کوشش کو اس باقی رقم سے جوڑیں جو آپ نے واقعی دیکھی ہو، اور JavaScript سے Kotodama کا بلٹ اِن ایسکرو انٹرفیس کمپائل کریں۔

## پیشگی ضروریات {#prerequisites}

- ایک عددی اثاثے کی تعریف، اور ایسا ایسکرو یا لاک بنانے والا یا بیچنے والا جس کے پاس کافی مقدار ہو۔
- کوئی مرحلہ جمع کرانے والے ہر فریق کے لیے ایک کلید والا I105 اکاؤنٹ جس میں رقم موجود ہو۔ ہر فریق اپنی ٹرانزیکشنز کی نیٹ ورک فیس خود ادا کرتا ہے۔
- Iroha کمٹ `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` سے موجودہ Rust یا Python SDK۔
- JavaScript کمپائلر کی مثال کے لیے Node.js 24، مقامی طور پر بلڈ کیا گیا `@iroha/iroha-js` پیکج اور اس کا نیٹو `iroha_js_host`؛ [JavaScript SDK کو سورس سے بلڈ کرنے کے سیٹ اپ](/ur/guide/tutorials/javascript.md#build-from-source) پر عمل کریں۔ براؤزر بلڈز کو نیٹو ہوسٹ لوڈ کرنے کے بجائے `compilerUrl` فراہم کرنا چاہیے۔
- [Iroha شروع کریں](/ur/get-started/launch-iroha.md) سے تیار کردہ مقامی نیٹ ورک، یا کوئی اور نیٹ ورک جہاں فریقوں کے پاس اثاثہ ہو۔ اثاثوں کے مالکان معمول کا لائف سائیکل استعمال کر سکتے ہیں، اگر ان کے اثاثے کی پالیسی اس کی اجازت دے۔ تنازعہ حل کرنے کے لیے گلوبل `CanResolveEscrowDispute` اجازت درکار ہے۔

مارکیٹ پلیس ایسکرو بیچنے والے، خریدار، آف چین ادائیگی اور رقم کے اجرا کا ماڈل بناتا ہے۔ عام لاکس میں وصول کنندہ مقرر ہوتا ہے اور اختیاری طور پر رقم جاری کرنے کا ایک الگ مجاز اکاؤنٹ بھی؛ یہ جزوی ادائیگی، منسوخی اور میعاد ختم ہونے کو سپورٹ کرتے ہیں۔

## مراحل {#steps}

### 1. Rust سے مارکیٹ پلیس ایسکرو مکمل کریں {#_1-complete-a-marketplace-escrow-with-rust}

یہ فنکشن حقیقی ٹائپ شدہ آئی ڈیز اور کلائنٹس لیتا ہے۔ یہ 40 اکائیوں کا ایسکرو بناتا ہے، خریدار کو اسے قبول کرنے اور آف چین ادائیگی کا نشان لگانے دیتا ہے، پھر بیچنے والے کو تحویل میں رکھی رقم جاری کرنے دیتا ہے۔ جمع کرانے کی ہر کارروائی `FeePaymentIntent` کے ذریعے مجاز اکاؤنٹ کو فیس ادا کنندہ نامزد کرتی ہے، اور `submit` ٹرانزیکشن کے Applied ہونے کے بعد واپس آتا ہے۔

```rust
use eyre::{Result, ensure};
use iroha::{
    blocking::Client,
    crypto::Hash,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};

fn complete_marketplace_escrow(
    seller: &Client,
    buyer: &Client,
    escrow_id: EscrowId,
    asset_definition: AssetDefinitionId,
) -> Result<AssetEscrowRecord> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition,
            Quantity::from(40_u64),
            vec![Hash::new("cookbook-fiat-invoice")],
        ),
        fee.clone(),
    )?;
    buyer.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    let record = seller
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?;
    ensure!(record.status == AssetEscrowStatus::Released);
    Ok(record)
}
```

`EscrowId::new(Hash::new("your-offer-name"))` نام سے ایسکرو کی آئی ڈی اخذ کرتا ہے۔ تحویل کا اکاؤنٹ لیجر کے زیرِ انتظام ہوتا ہے۔ اثاثہ منتقل کرنے کا عام اجازتی ٹوکن دینے سے فعال تحویل کا اثاثہ ایسکرو کے لائف سائیکل سے باہر نہیں نکالا جا سکتا۔

### 2. Python سے عام لاک بنائیں اور جزوی ادائیگی کریں {#_2-open-and-partially-draw-a-generic-lock-with-python}

رقم جاری کرنے کا مجاز اکاؤنٹ جزوی ادائیگی سے پہلے دستخط شدہ کوئری سے بلٹ اِن ریکارڈ پڑھتا ہے۔ عین وہی `remaining_amount` دینے سے بیک وقت تبدیلیوں سے تحفظ ملتا ہے: پرانی قدر پر مبنی متوازی درخواست تحویل سے دو بار رقم کاٹنے کے بجائے رد ہو جاتی ہے۔

کلائنٹ کو کسی ایک مخصوص نیٹ ورک کے لیے بنائیں، جیسا کہ [Python ٹیوٹوریل](/ur/guide/tutorials/python.md) میں ہے:

```python
import os

from iroha_python import LocalSigningContext, NetworkId, create_torii_client

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    chain_discriminant=753,
)
```

یہ فنکشن وہی کلائنٹ، فریقوں کی اکاؤنٹ آئی ڈیز اور ان کی نجی کلیدوں کے خام بائٹس لیتا ہے۔ SDK لیجر کی ایسکرو آئی ڈی `escrow_id` متن کا ہیش بنا کر اخذ کرتا ہے۔

```python
import secrets
import time
from decimal import Decimal


def escrow_status(record):
    status = record["status"]
    if isinstance(status, dict):
        return status.get("status", status.get("kind"))
    return str(status)


def open_and_draw_lock(
    *,
    client,
    network_id,
    opener,
    opener_private_key,
    release_authority,
    release_private_key,
    destination,
    asset_definition_id,
):
    escrow_id = f"cookbook_lock_{secrets.token_hex(12)}"

    client.open_asset_lock_and_wait(
        authority=opener,
        private_key=opener_private_key,
        escrow_id=escrow_id,
        asset_definition_id=asset_definition_id,
        destination=destination,
        amount="10",
        release_authority=release_authority,
        expires_at_ms=int(time.time() * 1000) + 3_600_000,
        wait=True,
    )

    before = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )
    client.drawdown_asset_lock_and_wait(
        authority=release_authority,
        private_key=release_private_key,
        escrow_id=escrow_id,
        amount="4",
        expected_remaining_amount=before["remaining_amount"],
        wait=True,
    )
    after = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )

    assert escrow_status(before) == "Locked"
    assert Decimal(str(before["remaining_amount"])) == Decimal("10")
    assert escrow_status(after) == "Locked"
    assert Decimal(str(after["remaining_amount"])) == Decimal("6")
    return escrow_id, after
```

جب تک آپ `fee_payment` نہ دیں، فیس دستخط کرنے والا اکاؤنٹ ادا کرتا ہے۔

جب `expected_remaining_amount` نہ دیا جائے تو Python SDK خود بخود کوئری کر سکتا ہے، لیکن دیکھی ہوئی قدر دینے سے دستخط شدہ معاشی پیشگی شرط ایپلیکیشن کے کوڈ میں نظر آتی ہے۔

Rust میں لاک کے عمل کے لیے موجودہ کنسٹرکٹرز کو مشاہدہ کی گئی رقم بھی درکار ہوتی ہے:

```rust
let before = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
release_authority.submit(
    DrawdownAssetLock::new(
        lock_id,
        Quantity::from(4_u64),
        before.remaining_amount,
    ),
    FeePaymentIntent::authority(Vec::new(), None),
)?;

let current = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
opener.submit(
    CancelAssetLock::new(lock_id, current.remaining_amount),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

`DrawdownAssetLock::new` تین قدریں لیتا ہے؛ `CancelAssetLock::new` دو لیتا ہے۔ اگر لاک میں رقم مختلف ہو تو دونوں درخواست رد کر دیتے ہیں۔

### 3. JavaScript سے Kotodama کا ایسکرو انٹرفیس کمپائل کریں {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript کو غیر ٹائپ شدہ مقامی ہدایات ایجاد کرنے کی ضرورت نہیں ہے۔ موجودہ مرتب کنندہ لیجر ایسکرو بلٹ ان کو Kotodama کے سامنے رکھتا ہے؛ اس کے بعد تعیناتی [ایک سمارٹ معاہدہ بنائیں اور تعینات کریں](./smart-contracts.md) کے مطابق ہوتی ہے۔ `open_offer` انٹری پوائنٹ `authorize(Admin)` ہے، اس لیے عملدرآمد کنندہ تقاضا کرتا ہے کہ اس کے کالر کے پاس تعینات شدہ ایڈریس اور `permission: "Admin"` کے لیے `CanUseContractPermission` ہو۔

اسے `native_escrow.ko` کے نام سے محفوظ کریں:

```kotodama
seiyaku NativeEscrowAitai {
    permission Admin;
    error enum EscrowError {
        NonPositiveAmount = 1,
    }

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        require(amount > 0, EscrowError::NonPositiveAmount);
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
```

نیچے کا کوڈ `compile-native-escrow.mjs` کے نام سے محفوظ کریں اور عین اسی سورس کو Node.js سے کمپائل کرنے کے لیے استعمال کریں:

```js
import { readFile } from 'node:fs/promises'
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = await readFile('./native_escrow.ko', 'utf8')

const result = await compileKotodamaProgram(source, {
  sourceName: 'native_escrow.ko',
})
if (!result.ok) {
  throw new Error(JSON.stringify(result.diagnostics, null, 2))
}
console.log({
  codeHashHex: result.output.codeHashHex,
  entrypoints: result.output.manifest.entrypoints.map(({ name }) => name),
})
```

اسے پیشگی شرائط میں بیان کردہ، سورس سے بلڈ کیے گئے پیکج کے ماحول سے چلائیں:

```bash
node ./compile-native-escrow.mjs
```

## تصدیق کریں {#verify}

مارکیٹ پلیس ایسکرو کے لیے رقم جاری ہونے کے بعد `FindAssetEscrowById` اور دونوں فریقوں کے اثاثوں کی کوئری کریں۔ ریکارڈ کا اسٹیٹس `Released` ہونا چاہیے، اس میں قبول کرنے والے خریدار کا نام ہونا چاہیے، اور تحویل میں کچھ باقی نہیں ہونا چاہیے۔ اوپر والے Python لاک کے لیے واپس آنے والی آئی ڈی محفوظ رکھیں اور دستخط شدہ کوئری دہرائیں:

```python
record = client.get_asset_escrow(
    escrow_id=escrow_id,
    network_id=network_id,
    authority=release_authority,
    private_key=release_private_key,
)
assert escrow_status(record) == "Locked"
assert Decimal(str(record["remaining_amount"])) == Decimal("6")
```

منزل کے اکاؤنٹ کے پاس موجود اثاثے کی بھی کوئری کریں اور تصدیق کریں کہ اس میں چار اکائیوں کا اضافہ ہوا۔ ایسکرو ریکارڈ اور منزل کی بعد کی حالت کے بغیر صرف ٹرانزیکشن کی رسید سے تصدیق نامکمل رہتی ہے۔

## مسائل کا حل {#troubleshooting}

- ایسکرو بناتے وقت `Not permitted` کا مطلب عموماً یہ ہے کہ مجاز اکاؤنٹ منتخب اثاثے کو تحویل میں منتقل نہیں کر سکتا۔ تنازعہ حل کرنے کے لیے الگ گلوبل اجازت `CanResolveEscrowDispute` درکار ہے۔
- `asset lock remaining amount changed since the drawdown was prepared` (یا `...since the cancellation was prepared`) پر امید ہم وقتی کا تنازعہ ہے۔ ریکارڈ کا دوبارہ استفسار کریں، فیصلہ کریں کہ آیا دوسری واپسی / منسوخی کا ارادہ کیا گیا تھا، اور صرف اس صورت میں نئی ہدایت پر دستخط کریں جب نئی حالت قابل قبول ہو۔
- اعتماد پر مبنی لاک سے صرف رقم جاری کرنے کا کنفیگر کردہ مجاز اکاؤنٹ رقم نکال سکتا ہے۔ وصول کنندہ اسے محض اس لیے جاری نہیں کر سکتا کہ رقم اسی کو ملے گی۔
- مارکیٹ پلیس میں تحویل سے رقم جاری کرنا صرف قبولیت اور ادائیگی بھیجے جانے کی حالت کے بعد درست ہے؛ منسوخی لائف سائیکل کی ابتدائی حالتوں تک محدود ہے۔
- میعاد کے اختتام کے لیے لیجر کا مستند وقت استعمال ہوتا ہے۔ مقامی گھڑی کے ٹائم آؤٹ کو اس بات کا ثبوت نہ سمجھیں کہ `ExpireAssetLock` کامیاب ہوگی۔
- فیس کی ناکامی کا تعلق اس فریق سے ہے جو لائف سائیکل کا وہ مرحلہ جمع کرا رہا ہے۔ خریدار، بیچنے والے یا ایسکرو بنانے والے، اور رقم جاری کرنے کے مجاز اکاؤنٹ میں الگ الگ رقم ڈالیں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر بلٹ اِن ایسکرو کی انسٹرکشنز کا ماڈل](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [پن شدہ کمٹ پر بلٹ اِن ایسکرو کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [پن شدہ کمٹ پر Python ایسکرو کلائنٹ کے میتھڈز](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [پن شدہ کمٹ پر Kotodama کے بلٹ اِن ایسکرو کا نمونہ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [اثاثوں کا بلٹ اِن ایسکرو](/ur/blockchain/escrow.md)
- [فنجیبل اثاثے](./fungible-assets.md)
- [اجازتیں اور کردار](./permissions-and-roles.md)
