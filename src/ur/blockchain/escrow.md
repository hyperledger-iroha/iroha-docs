---
translation_locale: ur
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# اثاثوں کا بلٹ اِن ایسکرو {#native-asset-escrow}

بلٹ اِن ایسکرو عددی اثاثوں کی تحویل کا ایسا طریقۂ کار ہے جسے لیجر خود چلاتا ہے۔ اثاثے ایپلیکیشن کی ملکیت والے اکاؤنٹ میں بھیجنے اور اس اکاؤنٹ کی حفاظت کے لیے ایپلیکیشن کوڈ پر انحصار کرنے کے بجائے، ایسکرو ISI مالیت کو پروٹوکول کے ایک ڈیٹرمنسٹک تحویلی اکاؤنٹ میں منتقل کرتی ہیں اور ایسکرو کا لائف سائیکل ورلڈ اسٹیٹ میں ریکارڈ کرتی ہیں۔

بلٹ اِن ایسکرو مارکیٹ پلیس کے تصفیے، Aitai طرز کی آف چین ادائیگیوں کی کوآرڈینیشن، سنگِ میل پر مبنی لاکس، اور ایسی ادائیگیوں کے لیے استعمال کریں جو نامزد اکاؤنٹس کی طرف سے شرائط پوری ہونے کی تصدیق پر جاری ہوتی ہیں۔ ہر ریکارڈ لیجر کی عوامی حالت کا حصہ ہے۔

## تصورات {#concepts}

| تصور | وضاحت |
| --- | --- |
| `EscrowId` | کال کرنے والے کا منتخب کردہ آئیڈینٹیفائر جو ایک ہیش کو سموئے ہوتا ہے۔ یہ نیٹ ورک کے تمام ایسکروز اور لاکس میں منفرد ہونا چاہیے۔ |
| `AssetEscrowRecord` | ایک ایسکرو یا لاک کا ریکارڈ۔ اس کی قسم `Marketplace`، `Lock` یا `Conditional` ہوتی ہے۔ |
| تحویلی اکاؤنٹ | نیٹ ورک آئی ڈی، ایسکرو آئی ڈی اور اثاثے کی تعریف سے اخذ کردہ ڈیٹرمنسٹک پروٹوکول اکاؤنٹ۔ اس کی کلید کسی کے پاس نہیں ہوتی۔ |
| شواہد کے ہیشز | شواہد کے ہیشز انوائسز، فیصلوں، پیغامات، اسٹوریج مینی فیسٹس یا دیگر آف چین شواہد کی شناخت کر سکتے ہیں۔ شواہد کا اصل مواد ایسکرو ریکارڈ میں محفوظ نہیں ہوتا۔ |

ریکارڈز میں بیچنے والا، اختیاری خریدار، اثاثے کی تعریف، کل رقم، تحویلی اکاؤنٹ، لائف سائیکل کا اسٹیٹس، طرزِ عمل کی قسم، باقی رقم، رقم جاری کرنے کا اختیاری مجاز اکاؤنٹ، میعاد ختم ہونے کا اختیاری ٹائم اسٹیمپ، شواہد کے ہیشز، شرائط، ٹائم اسٹیمپس، اور تصفیے کی اختیاری تفصیلات ہوتی ہیں۔

ایسکرو کی رقوم اثاثے کی مثبت عددی مقداریں ہونی چاہییں اور اثاثے کی تعریف کی عددی تصریح کے مطابق ہونی چاہییں۔ جب تک ایسکرو یا لاک فعال ہو، اثاثوں کی عام منتقلیاں تحویلی اکاؤنٹ کو خالی نہیں کر سکتیں؛ تحویل سے نکلنے کے راستے نیچے بیان کردہ ایسکرو ISI ہیں۔ جب تک کوئی فعال ایسکرو اثاثے کی تعریف استعمال کر رہا ہو، اس کی رجسٹریشن ختم نہیں کی جا سکتی۔

## مارکیٹ پلیس ایسکرو {#marketplace-escrow}

مارکیٹ پلیس ایسکرو آن چین اثاثے کے اجرا کو آف چین ادائیگی یا ترسیل کے ورک فلو سے مربوط کرتا ہے۔

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | کون جمع کراتا ہے | اثر |
| --- | --- | --- |
| `OpenAssetEscrow` | بیچنے والا | بیچنے والے کے عددی اثاثے کو پروٹوکول کی تحویل میں لاک کرتی ہے اور `Open` اسٹیٹس والا مارکیٹ پلیس ریکارڈ بناتی ہے۔ |
| `AcceptAssetEscrow` | خریدار | خریدار کو ریکارڈ کرتی ہے اور `Open` کو `Accepted` میں بدلتی ہے۔ بیچنے والا اپنا ہی ایسکرو قبول نہیں کر سکتا۔ |
| `MarkEscrowPaymentSent` | قبول کرنے والا خریدار | خریدار کے آف چین ادائیگی بھیجنے کے بعد `Accepted` کو `PaymentSent` میں بدلتی ہے۔ |
| `ReleaseAssetEscrow` | بیچنے والا | `PaymentSent` کو `Released` میں بدلتی ہے اور ایسکرو کی پوری رقم خریدار کو منتقل کرتی ہے۔ |
| `CancelAssetEscrow` | بیچنے والا | ادائیگی کا نشان لگنے سے پہلے `Open` یا `Accepted` کو `Cancelled` میں بدلتی ہے اور رقم بیچنے والے کو واپس کرتی ہے۔ |
| `OpenEscrowDispute` | بیچنے والا یا قبول کرنے والا خریدار | `Accepted` یا `PaymentSent` کو `Disputed` میں بدلتی ہے اور شواہد کے ہیشز شامل کرتی ہے۔ |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` رکھنے والا اکاؤنٹ | `Disputed` کو `Resolved` میں بدلتی ہے اور رقم خریدار اور بیچنے والے کے درمیان تقسیم کرتی ہے۔ |

تنازعے کے حل کی رقوم منفی نہیں ہونی چاہییں، اور `buyer_amount + seller_amount` کا ایسکرو کی رقم کے برابر ہونا لازم ہے۔ کسی ایک حصے کا صفر ہونا جائز ہے، لیکن پوری تقسیم میں لاک شدہ بیلنس کا مکمل حساب ہونا چاہیے۔

### Rust کی مثال {#rust-example}

اس مثال میں فرض کیا گیا ہے کہ بیچنے والے اور خریدار کے اکاؤنٹس پہلے سے موجود ہیں، اثاثے کی تعریف عددی طور پر رجسٹر ہے، اور بیچنے والے کے پاس کافی بیلنس ہے۔ ہر اکاؤنٹ اپنی ٹرانزیکشن فیس خود ادا کرتا ہے۔ `submit` ٹرانزیکشن کے حتمی ہونے کے بعد واپس آتا ہے۔

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

نتیجہ پڑھنے کے لیے [کوئریز اور ایونٹس](#queries-and-events) دیکھیں۔

## اثاثوں کے عام لاکس {#generic-asset-locks}

اثاثوں کے لاکس تحویل کے ریکارڈ کی یہی قسم استعمال کرتے ہیں، لیکن یہ خریدار اور بیچنے والے کے درمیان پیشکشیں نہیں ہیں۔ یہ کسی وصول کنندہ اکاؤنٹ کے لیے رقوم لاک کرتے ہیں، اور اختیاری طور پر رقوم کی جزوی ادائیگی کے لیے رقم جاری کرنے کا ایک الگ مجاز اکاؤنٹ لازم کر سکتے ہیں۔

| ISI | کون جمع کراتا ہے | اثر |
| --- | --- | --- |
| `OpenAssetLock` | سورس اکاؤنٹ | ایک مثبت رقم لاک کرتی ہے، وصول کنندہ کو ریکارڈ میں خریدار کے طور پر درج کرتی ہے، اور اسٹیٹس کو `Locked` پر سیٹ کرتی ہے۔ |
| `DrawdownAssetLock` | رقم جاری کرنے کا مجاز اکاؤنٹ، یا اگر وہ مقرر نہ ہو تو وصول کنندہ اکاؤنٹ | تحویل میں باقی رقم کا کچھ حصہ یا پوری رقم وصول کنندہ کو منتقل کرتی ہے۔ |
| `CancelAssetLock` | وہ اکاؤنٹ جس نے لاک بنایا | فعال لاک منسوخ کرتی ہے اور باقی رقم اسی اکاؤنٹ کو واپس کرتی ہے۔ |
| `ExpireAssetLock` | آخری وقت گزرنے کے بعد ٹرانزیکشن کا کوئی بھی مجاز اکاؤنٹ | جب بلاک کا وقت `expires_at_ms` تک پہنچ جائے تو لاک کی میعاد ختم کرتی ہے اور باقی رقم لاک بنانے والے کو واپس کرتی ہے۔ `expires_at_ms` کے بغیر لاک کی میعاد ختم نہیں ہو سکتی۔ |

`DrawdownAssetLock` اور `CancelAssetLock` دونوں میں وہ باقی رقم درج ہوتی ہے جس کی دستخط کنندہ کو توقع ہو۔ اگر کسی دوسری ٹرانزیکشن نے پہلے لاک کو بدل دیا ہو تو رقوم مختلف ہوں گی اور انسٹرکشن ناکام ہو جائے گی۔ اس لیے دوبارہ کوشش سے دو بار ادائیگی نہیں ہو سکتی۔

جب تک کچھ رقم باقی رہے، `DrawdownAssetLock` ریکارڈ کو `Locked` ہی رکھتی ہے۔ جب باقی رقم صفر ہو جائے تو اسٹیٹس `DrawnDown` ہو جاتا ہے اور ریکارڈ بند ہو جاتا ہے۔

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

آخری وقت والے لاک کے لیے اسے بناتے وقت `Some(expires_at_ms)` دیں۔ اس وقت کے بعد کوئی بھی اکاؤنٹ `ExpireAssetLock::new(lock_id)` جمع کرا سکتا ہے۔

## مشروط ایسکرو {#conditional-escrow}

مشروط ایسکرو رقوم کو اس وقت تک لاک رکھتا ہے جب تک نامزد اکاؤنٹس، جنہیں تصدیق دہندگان کہا جاتا ہے، شرائط کی فہرست کی تصدیق نہ کر دیں۔ کسی فریق کو رقم ہاتھ سے جاری کرنے کی ضرورت نہیں: آخری مماثل تصدیق نامہ پوری رقم مستفید کو ادا کر دیتا ہے۔

| ISI | کون جمع کراتا ہے | اثر |
| --- | --- | --- |
| `OpenConditionalEscrow` | سورس اکاؤنٹ | ایک مثبت رقم لاک کرتی ہے اور مستفید، شرائط اور میعاد ختم ہونے کا وقت ریکارڈ کرتی ہے۔ اسٹیٹس `Locked` ہوتا ہے۔ |
| `AttestEscrowCondition` | شرط میں نامزد تصدیق دہندہ | اگلی شرط کے لیے ایک قدر ریکارڈ کرتی ہے۔ آخری شرط پوری رقم مستفید کو جاری کرتی ہے اور `Released` سیٹ کرتی ہے۔ |
| `ExpireConditionalEscrow` | آخری وقت گزرنے کے بعد ٹرانزیکشن کا کوئی بھی مجاز اکاؤنٹ | پوری رقم ایسکرو بنانے والے کو واپس کرتی ہے اور `Expired` سیٹ کرتی ہے۔ |

<FlowScene name="conditionalEscrow">

1. ایسکرو بنانے والا رقوم کو ایک ایسے تحویلی اکاؤنٹ میں لاک کرتا ہے جس کی طرف سے کوئی دستخط نہیں کر سکتا۔
2. ہر تصدیق دہندہ ترتیب کے ساتھ اپنی شرط کی تصدیق کرتا ہے۔
3. آخری تصدیق پوری رقم مستفید کو ادا کر دیتی ہے۔
4. اگر آخری وقت پہلے گزر جائے تو کوئی بھی ایسکرو بنانے والے کو رقم کی واپسی شروع کر سکتا ہے۔

</FlowScene>

شرط کی دو قسمیں ہیں:

- `Oracle` ایک تصدیق دہندہ، ایک ترتیبی نمبر اور ایک ٹیسٹ نامزد کرتی ہے۔ ٹیسٹ یا تو `Equals` ہوتا ہے، جو بولین، متن یا مقدار کی قدر کا موازنہ کرتا ہے، یا `QuantityAtMost`، جو ایک حد تک کی مقدار قبول کرتا ہے۔
- `Within` وقت کی ایک مدت مقرر کرتی ہے، جو اس بلاک سے گنی جاتی ہے جس میں ایسکرو بنایا گیا۔ ایک ایسکرو میں یہ زیادہ سے زیادہ ایک ہو سکتی ہے۔

یہ قواعد لاگو ہوتے ہیں:

- ایسکرو میں منفرد آئی ڈیز والی 1 سے 64 شرائط ہوتی ہیں، اور ان میں سے کم از کم ایک `Oracle` ہوتی ہے۔ اس میں شواہد کے 64 تک ہیشز ہو سکتے ہیں۔
- ترتیبی نمبر 1 سے شروع ہوتے ہیں اور ان میں کوئی وقفہ نہیں ہوتا۔ تصدیق دہندگان کو اسی ترتیب سے کارروائی کرنی ہوتی ہے۔
- جس تصدیق نامے کی قدر ٹیسٹ میں ناکام ہو، وہ رد کر دیا جاتا ہے اور کچھ نہیں بدلتا۔
- آخری وقت `expires_at_ms` یا `Within` مدت کا اختتام ہے، جو بھی پہلے ہو۔ اس کے بعد تصدیق نامے رد کر دیے جاتے ہیں۔
- ایسکرو بنانے والا اسے منسوخ یا تبدیل نہیں کر سکتا۔

اس مثال میں ایک گودام ترسیل کی تصدیق کرتا ہے، اور پھر ایک انسپکٹر زیادہ سے زیادہ 8 ڈگری درجۂ حرارت رپورٹ کرتا ہے:

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

مشروط ایسکرو اٹامک تصفیے کا ایک حصہ بھی ہو سکتا ہے۔ [مالیاتی انسٹرومنٹس](/ur/blockchain/financial-instruments.md#settlement) دیکھیں۔

## کنٹریکٹ کے زیرِ کنٹرول لاکس {#contract-controlled-locks}

اسمارٹ کنٹریکٹ ایسا لاک رکھ سکتا ہے جسے صرف وہی کنٹریکٹ منتقل کر سکے۔ ادائیگی کنندہ کنٹریکٹ کی ایک کال پر دستخط کرتا ہے، اور کنٹریکٹ اسی ٹرانزیکشن میں لاک بناتا ہے۔ اس کے بعد نہ ادائیگی کنندہ اور نہ وصول کنندہ لاک سے براہِ راست رقم نکال سکتا ہے، نہ اسے منسوخ کر سکتا ہے اور نہ اس کی میعاد ختم کر سکتا ہے: ہر تبدیلی اسی ڈیپلائے شدہ کنٹریکٹ سے آنی چاہیے۔

Kotodama کنٹریکٹس یہ فنکشنز استعمال کرتے ہیں:

| فنکشن | اثر |
| --- | --- |
| `ledger::asset_lock::open` | کنٹریکٹ کی منتخب کردہ کلید کے تحت رقم لاک کرتا ہے۔ |
| `ledger::asset_lock::drawdown` | باقی رقم کا کچھ حصہ یا پوری رقم وصول کنندہ کو ادا کرتا ہے۔ |
| `ledger::asset_lock::cancel` | باقی رقم ادائیگی کنندہ کو واپس کرتا ہے۔ |
| `ledger::asset_lock::expire` | `expires_at_ms` کے بعد باقی رقم واپس کرتا ہے۔ |

`release_until_ms` وہ آخری وقت مقرر کرتا ہے جس تک کنٹریکٹ ادائیگی کر سکتا ہے۔ `cancel_not_before_ms` وہ پہلا وقت مقرر کرتا ہے جس سے وہ منسوخ کر سکتا ہے۔ دونوں لاک بنتے وقت طے ہو جاتے ہیں۔ متعلقہ ISI، جیسے `OpenControlledAssetLockV1`، اس وقت رد کر دی جاتی ہیں جب کوئی اکاؤنٹ انہیں کنٹریکٹ کال سے باہر جمع کرائے۔

## تنازعات {#disputes}

مارکیٹ پلیس ایسکرو `Accepted` یا `PaymentSent` سے تنازعے میں جا سکتا ہے۔ تنازعہ صرف ریکارڈ میں درج بیچنے والا یا خریدار اٹھا سکتا ہے۔ اسے حل کرنے کے لیے `CanResolveEscrowDispute` درکار ہے، جو یا تو حل کرنے والے اکاؤنٹ کو براہِ راست دی گئی ہو یا کسی کردار کے ذریعے ملی ہو۔

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## SDK کا استعمال {#sdk-usage}

SDK بلٹ اِن ایسکرو کے مختلف حصے فراہم کرتے ہیں۔ مکمل ٹائپ شدہ ڈیٹا ماڈل Rust میں ہے۔

| SDK | یہ انٹرفیس استعمال کریں | دائرہ |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | ایسکرو اور لاک کی تمام انسٹرکشنز، کوئریز اور ایونٹس۔ |
| [Python](#python-asset-locks) | `TransactionDraft` کے میتھڈز اور کلائنٹ کے `*_and_wait` معاون فنکشنز | اثاثوں کے عام لاکس اور مشروط ایسکرو، اور ساتھ ریکارڈز کی کوئریز۔ |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` فنکشنز، اور `@iroha/iroha-js/kotodama-compiler` سے `compileKotodamaProgram` | مشروط ایسکرو، اثاثہ لاک کی منسوخی، اور Kotodama کنٹریکٹس کے اندر ایسکرو کالز۔ |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` میں `InstructionTemplate` کلاسز | مارکیٹ پلیس ایسکرو۔ |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` اور `IrohaSDK.build*Escrow*` معاون فنکشنز | مارکیٹ پلیس ایسکرو اور اثاثہ لاک کی منسوخی۔ |

نیچے کی مثالیں انسٹرکشنز بنانے پر توجہ دیتی ہیں۔ اکاؤنٹ میں رقم ڈالنا، دستخطوں کا انتظام، اور ٹرانزیکشن جمع کرانا ہر SDK کے عام طریقۂ کار کے مطابق ہوتا ہے۔

### Rust SDK {#rust-sdk}

جب آپ کو مکمل نیٹو کوریج یا کوئری/ایونٹ سپورٹ درکار ہو تو Rust SDK استعمال کریں۔ اوپر کی مثالیں `iroha::data_model::isi::escrow` کے ساتھ مارکیٹ پلیس میں رقم کا اجرا، عام لاک سے جزوی ادائیگی، مشروط اجرا اور تنازعے کا حل دکھاتی ہیں۔

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById` کے لیے `CanReadAllLedgerData` اجازت درکار ہے۔ جس بیچنے والے یا خریدار کے پاس یہ نہ ہو، وہ اپنے ریکارڈز کے لیے `FindAssetEscrowsBySeller` یا `FindAssetEscrowsByBuyer` استعمال کر سکتا ہے۔

### Python میں اثاثوں کے لاکس {#python-asset-locks}

Python SDK اثاثوں کے عام لاکس کے لیے باقاعدہ معاون فنکشنز فراہم کرتا ہے۔ انہیں سنگِ میل کی ادائیگیوں، رقم جاری کرنے کے مجاز اکاؤنٹ کی طرف سے جزوی ادائیگیوں، لاک بنانے والے کی طرف سے منسوخی، اور میعاد ختم ہونے پر رقم کی واپسی کے لیے استعمال کریں۔ کلائنٹ کنفیگریشن نیٹ ورک منتخب کرتی ہے، اور `fee_payment` طے کرتا ہے کہ فیس کون ادا کرے گا۔

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

دو فریقوں کے لاک کے لیے `release_authority` چھوڑ دیں؛ پھر وصول کنندہ اکاؤنٹ `drawdown_asset_lock` جمع کرا سکتا ہے۔ اگر آپ جزوی ادائیگی میں `expected_remaining_amount` چھوڑ دیں تو کلائنٹ پہلے ریکارڈ پڑھتا ہے اور اس کی موجودہ قدر استعمال کرتا ہے۔ `cancel_asset_lock_and_wait` کے لیے یہ آرگیومنٹ ہمیشہ لازم ہے۔

مشروط ایسکرو کے لیے `open_conditional_escrow_and_wait`، `attest_escrow_condition_and_wait` اور `expire_conditional_escrow_and_wait` استعمال کریں۔ شرائط `iroha_python.settlement` کے `OracleCondition` اور `DeadlineCondition` سے بنائیں۔

### JavaScript اور TypeScript میں Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK مشروط ایسکرو کی انسٹرکشنز براہِ راست بناتا ہے:

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` آخری وقت کے بعد رقم کی واپسی کی انسٹرکشن بناتا ہے، اور `buildCancelAssetLockInstruction` اثاثے کا عام لاک منسوخ کرتا ہے۔

مارکیٹ پلیس ایسکرو کے لیے ایسا Kotodama کنٹریکٹ کمپائل کریں جو `ledger::escrow` کو کال کرتا ہو:

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

باقی فنکشنز `ledger::escrow::accept`، `mark_payment_sent`، `cancel`، `open_dispute` اور `resolve_dispute` ہیں۔ [بلٹ اِن ایسکرو کا نمونہ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) مارکیٹ پلیس کے پورے لائف سائیکل کا احاطہ کرتا ہے۔

کمپائلر ہر انٹری پوائنٹ کا رسائی میٹا ڈیٹا اس کی کارروائیوں سے تیار کرتا ہے، اس لیے سورس میں رسائی کے اشارے شامل نہیں ہوتے۔ ہر `kotoage` انٹری پوائنٹ ایک `authorize(...)` پالیسی کا نام دیتا ہے۔ انٹری پوائنٹ کو کال کرنے سے ہر ایسکرو کارروائی کے لیے درکار لیجر اجازتیں نہیں ملتیں؛ ان کی جانچ الگ سے ہوتی ہے۔

### Kotlin اور JVM {#kotlin-and-jvm}

Kotlin/JVM SDK بلٹ اِن ایسکرو کو کسٹم انسٹرکشن ٹیمپلیٹس کی صورت میں پیش کرتا ہے۔ ہر ٹیمپلیٹ لازمی فیلڈز کی توثیق کرتا ہے اور آرگیومنٹس کا وہ کینونیکل میپ فراہم کرتا ہے جسے ٹرانزیکشن بلڈر استعمال کرتا ہے۔

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

Android پر Java استعمال کرنے والے Android آرٹیفیکٹ سے متعلقہ `NativeEscrowInstructions.*` بلڈرز استعمال کر سکتے ہیں۔

### Swift اور iOS {#swift-and-ios}

Swift SDK ایسکرو انسٹرکشنز کو Norito JSON پے لوڈز کی صورت میں بناتا ہے۔ `NativeEscrowInstructionBuilders` براہِ راست استعمال کریں، یا اگر آپ کی ایپ کے پاس پہلے سے `IrohaSDK` کا انسٹینس موجود ہو تو مساوی معاون فنکشن `IrohaSDK.build*Escrow*` کال کریں۔

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` اثاثے کا عام لاک منسوخ کرتا ہے۔ تنازعہ حل کرنے والے کی اجازت کا ٹوکن `NativeEscrowPermissions.canResolveEscrowDispute` کے طور پر دستیاب ہے۔

## کوئریز اور ایونٹس {#queries-and-events}

اسٹیٹس کے صفحات، ریکارڈز کے ملان کے کاموں اور سپورٹ ٹولز کے لیے ایسکرو کوئریز استعمال کریں:

| کوئری | مقصد | کون چلا سکتا ہے |
| --- | --- | --- |
| `FindAssetEscrowById` | `EscrowId` سے ایک ایسکرو یا لاک پڑھنا۔ | `CanReadAllLedgerData` رکھنے والا |
| `FindAssetEscrows` | ایسکرو اور لاک ریکارڈز کی فہرست دینا۔ | `CanReadAllLedgerData` رکھنے والا |
| `FindAssetEscrowsByStatus` | `AssetEscrowStatus` کے لحاظ سے ریکارڈز کی فہرست دینا۔ | `CanReadAllLedgerData` رکھنے والا |
| `FindAssetEscrowsBySeller` | کسی بیچنے والے یا لاک بنانے والے اکاؤنٹ کے بنائے ہوئے ریکارڈز کی فہرست دینا۔ | وہی بیچنے والا |
| `FindAssetEscrowsByBuyer` | کسی خریدار کے قبول کردہ مارکیٹ پلیس ایسکروز، یا کسی وصول کنندہ کو ادائیگی کرنے والے لاکس اور مشروط ایسکروز کی فہرست دینا۔ | وہی خریدار |
| `FindAssetEscrowsByAssetDefinitionV1` | ایک اثاثے کی تعریف رکھنے والے ہر ایسکرو کی فہرست دینا۔ | اثاثے کی تعریف کا مالک |

پہلی `FindAssetEscrowsByAssetDefinitionV1` کوئری سے پہلے مالک اس اثاثے کی تعریف کے لیے ایک بار `InitializeAssetEscrowReadScopeV1` جمع کراتا ہے۔

`EscrowEventFilter` ایسکرو آئی ڈی، بیچنے والے، خریدار، اسٹیٹس اور ایونٹ سیٹ ماسک کے لحاظ سے ایسکرو اور لاک کے ایونٹس کو سبسکرائب کر سکتا ہے۔ ایونٹس کے اس خاندان میں `Opened`، `Accepted`، `PaymentSent`، `Released`، `Cancelled`، `Expired`، `Disputed`، `Attested` اور `Resolved` شامل ہیں۔ لاک سے جزوی ادائیگی پر `Released` جاری ہوتا ہے۔

## آپریشنل نکات {#operational-notes}

- بڑی انوائسز، چیٹ لاگز، فیصلے یا آڈٹ بنڈلز ایسکرو ریکارڈ سے باہر محفوظ کریں اور ان کے ہیشز کو شواہد کے طور پر منسلک کریں۔
- ایپلیکیشنز میں `EscrowId` ہمیشہ ایک ہی مستحکم طریقے سے اخذ کریں، تاکہ دوبارہ کوشش سے ایک ہی پیشکش کے لیے ڈپلیکیٹ ایسکروز نہ بن سکیں۔
- `CanResolveEscrowDispute` صرف ان اکاؤنٹس یا کرداروں کو دیں جو تنازعات کا عمل چلاتے ہیں۔
- آف چین ادائیگی کی تصدیق کو ایپلیکیشن کی پالیسی سمجھیں۔ Iroha تحویل اور لائف سائیکل کی تبدیلیاں ریکارڈ کرتا ہے؛ یہ روایتی کرنسی یا بیرونی ادائیگی کے نظاموں کی خود تصدیق نہیں کرتا۔
