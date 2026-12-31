---
translation_locale: ar
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# الضمان المدمج للأصول {#native-asset-escrow}

## النتيجة {#outcome}

اختر بين ضمان السوق وقفل أصل مرتبط بوجهة، ونفّذ دورة الحياة الحالية محددة النوع بلغة Rust أو Python، واربط كل إعادة محاولة على القفل بالمبلغ المتبقي الذي رصدته فعلًا، وصرّف واجهة الضمان المدمج في Kotodama من JavaScript.

## المتطلبات المسبقة {#prerequisites}

- تعريف أصل عددي، ومنشئ قفل أو بائع يملك كمية كافية.
- حساب I105 مموَّل بمفتاح واحد لكل طرف يرسل خطوة. ويدفع كل طرف رسوم الشبكة عن معاملاته.
- حزمة SDK الحالية للغة Rust أو Python من إيداع Iroha `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`.
- لمثال مصرِّف JavaScript، تحتاج إلى Node.js 24 وحزمة `@iroha/iroha-js` مبنية محليًا مع مكوّنها الأصلي `iroha_js_host`؛ اتبع [إعداد بناء JavaScript SDK من المصدر](/ar/guide/tutorials/javascript.md#build-from-source). ويجب أن توفر نسخ المتصفح `compilerUrl` بدلًا من تحميل المكوّن الأصلي.
- شبكة محلية مولّدة من [تشغيل Iroha](/ar/get-started/launch-iroha.md)، أو شبكة أخرى يحمل فيها الأطراف الأصل. ويستطيع مالكو الأصل استخدام دورة الحياة العادية عندما تسمح سياسة الأصل بذلك. ويتطلب حل النزاع الإذن العام `CanResolveEscrowDispute`.

يمثّل ضمان السوق البائع والمشتري والدفع خارج السلسلة والإفراج. أما الأقفال العامة فتسمّي وجهة، واختياريًا حساب تفويض منفصلًا بالإفراج؛ وهي تدعم السحب الجزئي والإلغاء وانتهاء الصلاحية.

## الخطوات {#steps}

### 1. إكمال ضمان في السوق باستخدام Rust {#_1-complete-a-marketplace-escrow-with-rust}

تتلقى هذه الدالة معرّفات وعملاء حقيقيين محددي الأنواع. وهي تفتح ضمانًا بمقدار 40 وحدة، وتتيح للمشتري القبول وتأكيد الدفع خارج السلسلة، ثم تتيح للبائع الإفراج عن الأموال المودعة. ويسمّي كل إرسال حساب التفويض دافعًا للرسوم عبر `FeePaymentIntent`، وتعود `submit` بعد أن تصبح المعاملة Applied.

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

تشتق `EscrowId::new(Hash::new("your-offer-name"))` معرّف ضمان من اسم. ويدير دفتر الأستاذ حساب الحفظ الأمين. ومنح رمز إذن عادي لنقل الأصول لا يتيح سحب الأموال المحفوظة النشطة خارج دورة حياة الضمان.

### 2. إنشاء قفل عام والسحب منه جزئيًا باستخدام Python {#_2-open-and-partially-draw-a-generic-lock-with-python}

يستعلم حساب التفويض بالإفراج عن السجل الأصلي بطلب موقّع قبل السحب. ويوفر تمرير قيمة `remaining_amount` نفسها تزامنًا متفائلًا: فيُرفض الطلب المتوازي القديم بدلًا من الخصم من الحفظ الأمين مرتين.

أنشئ العميل لشبكة واحدة محددة بالضبط، كما في [درس Python التعليمي](/ar/guide/tutorials/python.md):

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

تأخذ الدالة ذلك العميل ومعرّفات حسابات الأطراف وبايتات مفاتيحهم الخاصة الخام. وتشتق حزمة SDK معرّف الضمان في دفتر الأستاذ بحساب تجزئة نص `escrow_id`.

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

يدفع حساب التوقيع الرسوم ما لم تمرّر `fee_payment`.

تستطيع حزمة Python SDK أن تستعلم تلقائيًا عندما لا يُمرَّر `expected_remaining_amount`، لكن تمرير القيمة المرصودة يجعل الشرط الاقتصادي المسبق الموقّع ظاهرًا في شيفرة التطبيق.

في مسارات عمل القفل بلغة Rust، تتطلب المُنشئات الحالية أيضًا المبلغ المرصود:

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

تأخذ `DrawdownAssetLock::new` ثلاث قيم، وتأخذ `CancelAssetLock::new` قيمتين. وترفض كلتاهما الطلب عندما يحمل القفل مبلغًا مختلفًا.

### 3. تصريف واجهة الضمان في Kotodama من JavaScript {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript لا يحتاج إلى اختراع تعليمات أصلية غير محددة النوع. يتيح المترجم الحالي لـ Kotodama الدوال المدمجة لضمان دفتر الأستاذ؛ ثم يتبع النشر [بناء ونشر عقد ذكي](./smart-contracts.md). نقطة الدخول `open_offer` هي `authorize(Admin)`، لذا يشترط المُنفِّذ أن يحمل مستدعيها الإذن `CanUseContractPermission` للعنوان المنشور و`permission: "Admin"`.

احفظ هذا باسم `native_escrow.ko`:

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

احفظ ما يلي باسم `compile-native-escrow.mjs`، واستخدمه لتصريف ذلك المصدر نفسه من Node.js:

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

شغّله من بيئة الحزمة المبنية من المصدر والموصوفة في المتطلبات المسبقة:

```bash
node ./compile-native-escrow.mjs
```

## التحقق {#verify}

لضمان السوق، استعلم بعد الإفراج عن `FindAssetEscrowById` وعن أرصدة الأصل لدى الطرفين. ويجب أن تكون حالة السجل `Released`، وأن يسمّي المشتري الذي قبِل، وألا يُظهر أي مبلغ متبقٍ في الحفظ الأمين. ولقفل Python أعلاه، احتفظ بالمعرّف المُعاد وكرّر الاستعلام الموقّع:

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

استعلم أيضًا عن رصيد الأصل لدى الوجهة وتأكد من أنه زاد بأربع وحدات. فإيصال المعاملة من دون سجل الضمان والحالة اللاحقة للوجهة تحقّق غير مكتمل.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يعني `Not permitted` أثناء الفتح عادةً أن حساب التفويض لا يستطيع نقل الأصل المحدد إلى الحفظ الأمين. ولحل النزاعات شرط عالمي منفصل هو `CanResolveEscrowDispute`.
- الخطأ `asset lock remaining amount changed since the drawdown was prepared` (أو `...since the cancellation was prepared`) هو تعارض في التزامن التفاؤلي. أعد استعلام السجل، وقرّر ما إذا كانت عملية السحب/الإلغاء الأخرى مقصودة، ووقّع تعليمات جديدة فقط إذا كانت الحالة الجديدة مقبولة.
- لا يستطيع السحب من القفل الموثوق إلا حساب التفويض بالإفراج المضبوط. ولا تستطيع الوجهة الإفراج عنه لمجرد أنها ستتلقى الأموال.
- لا يصح الإفراج في ضمان السوق إلا بعد القبول وحالة إرسال الدفع؛ ويقتصر الإلغاء على حالات دورة الحياة السابقة لذلك.
- يستخدم انتهاء الصلاحية الوقت المرجعي لدفتر الأستاذ. ولا تعدّ انقضاء مهلة بالساعة المحلية دليلًا على أن `ExpireAssetLock` ستنجح.
- يخص إخفاق الرسوم الطرف الذي يرسل تلك الخطوة من دورة الحياة. موّل المشتري والبائع/المنشئ وحساب التفويض بالإفراج كلًا على حدة.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [نموذج تعليمات الضمان المدمج عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [اختبارات تكامل الضمان المدمج عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [دوال عميل Python للضمان عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [مثال Kotodama للضمان المدمج عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [الضمان المدمج للأصول](/ar/blockchain/escrow.md)
- [الأصول القابلة للاستبدال](./fungible-assets.md)
- [الأذونات والأدوار](./permissions-and-roles.md)
