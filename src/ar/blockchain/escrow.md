---
translation_locale: ar
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# الضمان المدمج للأصول {#native-asset-escrow}

الضمان المدمج آلية حفظ أمين يديرها دفتر الأستاذ للأصول العددية. فبدلًا من إرسال الأصول إلى حساب يملكه التطبيق والاعتماد على شيفرة التطبيق لحماية ذلك الحساب، تنقل تعليمات ISI الخاصة بالضمان القيمة إلى حساب حفظ أمين حتمي يتبع البروتوكول، وتسجّل دورة حياة الضمان في حالة العالم.

استخدم الضمان المدمج لتسوية معاملات الأسواق، وتنسيق الدفع خارج السلسلة على طريقة Aitai، وأقفال مراحل الإنجاز، والمدفوعات التي يُفرج عنها عندما تقدّم حسابات مسمّاة إفادات باستيفاء الشروط. وكل سجل جزء من الحالة العلنية لدفتر الأستاذ.

## المفاهيم {#concepts}

| المفهوم | الوصف |
| --- | --- |
| `EscrowId` | معرّف يختاره المستدعي ويغلّف قيمة تجزئة. ويجب أن يكون فريدًا بين جميع الضمانات والأقفال على الشبكة. |
| `AssetEscrowRecord` | سجل ضمان واحد أو قفل واحد. ونوعه `Marketplace` أو `Lock` أو `Conditional`. |
| حساب الحفظ الأمين | حساب بروتوكول حتمي مشتق من معرّف الشبكة ومعرّف الضمان وتعريف الأصل. ولا يملك أحد مفتاحًا له. |
| قيم تجزئة الأدلة | يمكن لقيم تجزئة الأدلة أن تحدد فواتير أو أحكامًا أو رسائل أو ملفات بيان تخزين أو أدلة أخرى خارج السلسلة. ولا تُخزَّن حمولة الدليل نفسها في سجل الضمان. |

تحمل السجلات البائع، والمشتري الاختياري، وتعريف الأصل، والمبلغ الإجمالي، وحساب الحفظ الأمين، وحالة دورة الحياة، ونوع السلوك، والمبلغ المتبقي، وحساب تفويض اختياريًا بالإفراج، وطابعًا زمنيًا اختياريًا لانتهاء الصلاحية، وقيم تجزئة الأدلة، والشروط، والطوابع الزمنية، وتفاصيل اختيارية لحل النزاع.

يجب أن تكون مبالغ الضمان كميات موجبة من أصول عددية، وأن تطابق المواصفة العددية لتعريف الأصل. وما دام الضمان أو القفل نشطًا، لا تستطيع عمليات نقل الأصول العامة تفريغ حساب الحفظ الأمين؛ ومسارات الخروج منه هي تعليمات ISI الخاصة بالضمان الموضحة أدناه. ولا يمكن إلغاء تسجيل تعريف أصل ما دام ضمان نشط يستخدمه.

## ضمان الأسواق {#marketplace-escrow}

ينسّق ضمان الأسواق بين الإفراج عن أصل على السلسلة وسير عمل للدفع أو التسليم خارج السلسلة.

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

| ISI | من يرسلها | الأثر |
| --- | --- | --- |
| `OpenAssetEscrow` | البائع | تقفل الأصل العددي للبائع في الحفظ الأمين للبروتوكول وتنشئ سجل سوق بالحالة `Open`. |
| `AcceptAssetEscrow` | المشتري | تسجّل المشتري وتنقل الحالة من `Open` إلى `Accepted`. ولا يستطيع البائع قبول ضمانه بنفسه. |
| `MarkEscrowPaymentSent` | المشتري المقبول | تنقل الحالة من `Accepted` إلى `PaymentSent` بعد أن يرسل المشتري الدفع خارج السلسلة. |
| `ReleaseAssetEscrow` | البائع | تنقل الحالة من `PaymentSent` إلى `Released` وتنقل كامل المبلغ المودع في الضمان إلى المشتري. |
| `CancelAssetEscrow` | البائع | تنقل الحالة من `Open` أو `Accepted` إلى `Cancelled` وترد المبلغ إلى البائع قبل تعليم الدفع بأنه أُرسل. |
| `OpenEscrowDispute` | البائع أو المشتري المقبول | تنقل الحالة من `Accepted` أو `PaymentSent` إلى `Disputed` وتُلحق قيم تجزئة الأدلة. |
| `ResolveEscrowDispute` | حساب يملك `CanResolveEscrowDispute` | تنقل الحالة من `Disputed` إلى `Resolved` وتقسّم المبلغ بين المشتري والبائع. |

يجب ألا تكون مبالغ حل النزاع سالبة، ويجب أن يساوي `buyer_amount + seller_amount` مبلغ الضمان. ويُسمح بأن تكون إحدى الحصتين صفرًا، لكن يجب أن يغطي التقسيم كله الرصيد المقفل.

### مثال Rust {#rust-example}

يفترض هذا المثال أن حسابي البائع والمشتري موجودان مسبقًا، وأن تعريف الأصل مسجّل بنوع عددي، وأن لدى البائع رصيدًا كافيًا. ويدفع كل حساب رسوم معاملته. وتنتهي `submit` بعد أن تصبح المعاملة نهائية.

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

لقراءة النتيجة، راجع [الاستعلامات والأحداث](#queries-and-events).

## أقفال الأصول العامة {#generic-asset-locks}

تستخدم أقفال الأصول نوع سجل الحفظ الأمين نفسه، لكنها ليست عروضًا بين بائع ومشترٍ. فهي تقفل الأموال لصالح حساب وجهة، وتشترط اختياريًا حساب تفويض منفصلًا بالإفراج لسحب الأموال.

| ISI | من يرسلها | الأثر |
| --- | --- | --- |
| `OpenAssetLock` | الحساب المصدر | تقفل مبلغًا موجبًا، وتسجّل الوجهة بوصفها المشتري في السجل، وتضبط الحالة على `Locked`. |
| `DrawdownAssetLock` | حساب التفويض بالإفراج، أو الوجهة عند عدم تعيين حساب تفويض بالإفراج | تنقل جزءًا من المبلغ المتبقي في الحفظ الأمين أو كله إلى الوجهة. |
| `CancelAssetLock` | الحساب الذي أنشأ القفل | تلغي قفلًا نشطًا وترد المبلغ المتبقي إلى ذلك الحساب. |
| `ExpireAssetLock` | أي حساب تفويض للمعاملة بعد الموعد النهائي | تُنهي صلاحية القفل عندما يبلغ وقت الكتلة `expires_at_ms` وتعيد المبلغ المتبقي إلى منشئ القفل. ولا يمكن أن تنتهي صلاحية قفل من دون `expires_at_ms`. |

تحمل كل من `DrawdownAssetLock` و`CancelAssetLock` المبلغ المتبقي الذي يتوقعه الموقّع. وإذا غيّرت معاملة أخرى القفل أولًا، يختلف المبلغان وتفشل التعليمة. لذا لا يمكن أن تؤدي إعادة المحاولة إلى الدفع مرتين.

تُبقي `DrawdownAssetLock` السجل بالحالة `Locked` ما دام هناك مبلغ متبقٍّ. وعندما يصل المبلغ المتبقي إلى صفر، تصبح الحالة `DrawnDown` ويُغلق السجل.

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

لقفل له موعد نهائي، مرّر `Some(expires_at_ms)` عند إنشائه. وبعد ذلك الوقت، يستطيع أي حساب إرسال `ExpireAssetLock::new(lock_id)`.

## الضمان المشروط {#conditional-escrow}

يقفل الضمان المشروط الأموال إلى أن تؤكد حسابات مسمّاة، تُدعى مقدّمي الإفادات، قائمة من الشروط. ولا يحتاج أي طرف إلى الإفراج عن الأموال يدويًا: فآخر إفادة مطابقة تدفع المبلغ كاملًا إلى المستفيد.

| ISI | من يرسلها | الأثر |
| --- | --- | --- |
| `OpenConditionalEscrow` | حساب المصدر | تقفل مبلغًا موجبًا وتسجّل المستفيد والشروط ووقت انتهاء الصلاحية. والحالة هي `Locked`. |
| `AttestEscrowCondition` | مقدّم الإفادة الذي يسمّيه الشرط | تسجّل قيمة للشرط التالي. ويُفرج الشرط الأخير عن المبلغ كاملًا للمستفيد ويضبط الحالة على `Released`. |
| `ExpireConditionalEscrow` | أي حساب تفويض للمعاملة بعد الموعد النهائي | تعيد المبلغ كاملًا إلى منشئ الضمان وتضبط الحالة على `Expired`. |

<FlowScene name="conditionalEscrow">

1. يقفل منشئ الضمان الأموال في حساب حفظ أمين لا يستطيع أحد التوقيع عنه.
2. يؤكد كل مقدّم إفادة شرطه بالترتيب.
3. يدفع التأكيد الأخير المبلغ كاملًا إلى المستفيد.
4. إذا انقضى الموعد النهائي أولًا، يستطيع أي شخص بدء رد المبلغ إلى منشئ الضمان.

</FlowScene>

هناك نوعان من الشروط:

- يسمّي `Oracle` مقدّم إفادة واحدًا ورقمًا تسلسليًا واختبارًا. والاختبار إما `Equals`، الذي يقارن قيمة منطقية أو نصية أو كمية، أو `QuantityAtMost`، الذي يقبل كمية لا تتجاوز حدًا معيّنًا.
- يحدد `Within` نافذة زمنية تُحسب من الكتلة التي تفتح الضمان. ويمكن أن يكون للضمان شرط واحد منه على الأكثر.

تنطبق هذه القواعد:

- للضمان من 1 إلى 64 شرطًا بمعرّفات فريدة، ويكون شرط واحد منها على الأقل من نوع `Oracle`. ويمكن أن يحمل ما يصل إلى 64 قيمة تجزئة للأدلة.
- تبدأ الأرقام التسلسلية من 1 ولا فجوات فيها. ويجب أن يتصرف مقدّمو الإفادات بهذا الترتيب.
- تُرفض الإفادة التي تحمل قيمة لا تجتاز الاختبار، ولا تغيّر شيئًا.
- الموعد النهائي هو `expires_at_ms` أو نهاية نافذة `Within`، أيهما أسبق. وتُرفض الإفادات بعده.
- لا يستطيع منشئ الضمان إلغاءه أو تغييره.

في هذا المثال، يؤكد مستودع التسليم، ثم يبلّغ مفتّش عن درجة حرارة لا تزيد على 8 درجات:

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

يمكن أن يكون الضمان المشروط أيضًا جزءًا من تسوية ذرية. راجع [الأدوات المالية](/ar/blockchain/financial-instruments.md#settlement).

## الأقفال التي يتحكم فيها العقد {#contract-controlled-locks}

يستطيع العقد الذكي الاحتفاظ بقفل لا يمكن لغير العقد تحريكه. يوقّع الدافع استدعاءً للعقد، وينشئ العقد القفل في المعاملة نفسها. وبعد ذلك، لا يستطيع الدافع ولا الوجهة السحب من القفل أو إلغاءه أو إنهاء صلاحيته مباشرةً: فكل تغيير يجب أن يأتي من العقد المنشور نفسه.

تستخدم عقود Kotodama هذه الدوال:

| الدالة | الأثر |
| --- | --- |
| `ledger::asset_lock::open` | تقفل مبلغًا تحت مفتاح يختاره العقد. |
| `ledger::asset_lock::drawdown` | تدفع جزءًا من المبلغ المتبقي أو كله إلى الوجهة. |
| `ledger::asset_lock::cancel` | تعيد المبلغ المتبقي إلى الدافع. |
| `ledger::asset_lock::expire` | تعيد المبلغ المتبقي بعد `expires_at_ms`. |

يحدد `release_until_ms` آخر وقت يستطيع فيه العقد الدفع. ويحدد `cancel_not_before_ms` أول وقت يستطيع فيه الإلغاء. وتثبَّت القيمتان عند إنشاء القفل. أما تعليمات ISI المقابلة، مثل `OpenControlledAssetLockV1`، فتُرفض عندما يرسلها حساب خارج استدعاء عقد.

## النزاعات {#disputes}

يمكن أن يدخل ضمان الأسواق في نزاع من الحالة `Accepted` أو `PaymentSent`. ولا يستطيع فتح النزاع إلا البائع أو المشتري المسجّل. ويتطلب الحل الإذن `CanResolveEscrowDispute`، سواء مُنح مباشرةً لحساب من يحل النزاع أو اكتُسب عبر دور.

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

## استخدام SDK {#sdk-usage}

تغطي حزم SDK أجزاء مختلفة من الضمان المدمج. ولدى Rust نموذج البيانات الكامل المحدد الأنواع.

| SDK | الواجهة المستخدمة | المجال |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | جميع تعليمات الضمان والقفل واستعلاماتها وأحداثها. |
| [Python](#python-asset-locks) | دوال `TransactionDraft` ودوال العميل المساعدة `*_and_wait` | أقفال الأصول العامة والضمان المشروط، إضافةً إلى استعلامات السجلات. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | دوال `build*Instruction`، و`compileKotodamaProgram` من `@iroha/iroha-js/kotodama-compiler` | الضمان المشروط، وإلغاء قفل الأصل، واستدعاءات الضمان داخل عقود Kotodama. |
| [Kotlin / JVM](#kotlin-and-jvm) | أصناف `InstructionTemplate` في `org.hyperledger.iroha.sdk.core.model.instructions` | ضمان الأسواق. |
| [Swift / iOS](#swift-and-ios) | الأدوات المساعدة `NativeEscrowInstructionBuilders` و`IrohaSDK.build*Escrow*` | ضمان الأسواق وإلغاء قفل الأصل. |

تركّز الأمثلة أدناه على إنشاء التعليمات. أما تمويل الحسابات وإدارة التوقيعات وإرسال المعاملات فتتبع التدفق المعتاد في كل SDK.

### Rust SDK {#rust-sdk}

استخدم حزمة SDK الخاصة بـ Rust عندما تحتاج إلى تغطية أصلية كاملة أو إلى دعم الاستعلامات والأحداث. وتعرض الأمثلة أعلاه الإفراج في الأسواق، والسحب من القفل العام، والإفراج المشروط، وحل النزاعات باستخدام `iroha::data_model::isi::escrow`.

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

يحتاج `FindAssetEscrowById` إلى الإذن `CanReadAllLedgerData`. ويمكن للبائع أو المشتري الذي لا يملكه استخدام `FindAssetEscrowsBySeller` أو `FindAssetEscrowsByBuyer` لسجلاته الخاصة.

### أقفال الأصول في Python {#python-asset-locks}

توفّر حزمة SDK الخاصة بـ Python دوال مساعدة مخصصة لأقفال الأصول العامة. استخدمها لمدفوعات مراحل الإنجاز، وعمليات السحب بواسطة حساب التفويض بالإفراج، والإلغاء بواسطة منشئ القفل، ورد المبلغ عند انتهاء الصلاحية. وتحدد إعدادات العميل الشبكة، ويحدد `fee_payment` من يدفع الرسوم.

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

لقفل بين طرفين، احذف `release_authority`؛ فيستطيع حساب الوجهة عندئذٍ إرسال `drawdown_asset_lock`. وإذا حذفت `expected_remaining_amount` في عملية سحب، يقرأ العميل السجل أولًا ويستخدم قيمته الحالية. أما `cancel_asset_lock_and_wait` فتتطلب هذا الوسيط دائمًا.

للضمان المشروط، استخدم `open_conditional_escrow_and_wait` و`attest_escrow_condition_and_wait` و`expire_conditional_escrow_and_wait`. وابنِ الشروط باستخدام `OracleCondition` و`DeadlineCondition` من `iroha_python.settlement`.

### Kotodama من JavaScript وTypeScript {#javascript-and-typescript-kotodama}

تبني حزمة SDK الخاصة بـ JavaScript تعليمات الضمان المشروط مباشرةً:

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

تبني `buildExpireConditionalEscrowInstruction` عملية رد المبلغ بعد الموعد النهائي، وتلغي `buildCancelAssetLockInstruction` قفل أصل عامًا.

لضمان الأسواق، صرِّف عقد Kotodama يستدعي `ledger::escrow`:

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

الدوال الأخرى هي `ledger::escrow::accept` و`mark_payment_sent` و`cancel` و`open_dispute` و`resolve_dispute`. ويغطي [نموذج الضمان المدمج](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) دورة حياة السوق بأكملها.

يولّد المصرّف بيانات الوصول الوصفية لكل نقطة دخول من عملياتها، لذلك لا تحمل الشيفرة المصدرية أي تلميحات للوصول. تُسمّي كل نقطة دخول `kotoage` سياسة `authorize(...)`. لا يمنح استدعاء نقطة الدخول أذونات دفتر السجل التي تحتاجها كل عملية ضمان؛ إذ يُتحقق منها بشكل منفصل.

### Kotlin وJVM {#kotlin-and-jvm}

تمثّل حزمة SDK الخاصة بـ Kotlin/JVM الضمان المدمج على شكل قوالب تعليمات مخصصة. ويتحقق كل قالب من الحقول المطلوبة ويوفّر خريطة الوسائط المعيارية التي تستخدمها أداة بناء المعاملات.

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

يمكن لمستدعي Java على Android استخدام دوال البناء المقابلة `NativeEscrowInstructions.*` من حزمة Android.

### Swift وiOS {#swift-and-ios}

تبني حزمة SDK الخاصة بـ Swift تعليمات الضمان على شكل حمولات Norito JSON. استخدم `NativeEscrowInstructionBuilders` مباشرةً، أو استدعِ الدالة المساعدة المكافئة `IrohaSDK.build*Escrow*` عندما يكون لدى تطبيقك بالفعل مثيل من `IrohaSDK`.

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

تلغي `NativeEscrowInstructionBuilders.cancelAssetLock` قفل أصل عامًا. ورمز إذن حل النزاعات متاح بالاسم `NativeEscrowPermissions.canResolveEscrowDispute`.

## الاستعلامات والأحداث {#queries-and-events}

استخدم استعلامات الضمان لصفحات الحالة ومهام المطابقة وأدوات الدعم:

| الاستعلام | الغرض | من يستطيع تنفيذه |
| --- | --- | --- |
| `FindAssetEscrowById` | قراءة ضمان أو قفل واحد بواسطة `EscrowId`. | حامل `CanReadAllLedgerData` |
| `FindAssetEscrows` | سرد سجلات الضمان والأقفال. | حامل `CanReadAllLedgerData` |
| `FindAssetEscrowsByStatus` | سرد السجلات حسب `AssetEscrowStatus`. | حامل `CanReadAllLedgerData` |
| `FindAssetEscrowsBySeller` | سرد السجلات التي فتحها بائع أو الحساب الذي أنشأ قفلًا. | ذلك البائع |
| `FindAssetEscrowsByBuyer` | سرد ضمانات الأسواق التي قبلها مشترٍ، أو الأقفال والضمانات المشروطة التي تدفع إلى وجهة. | ذلك المشتري |
| `FindAssetEscrowsByAssetDefinitionV1` | سرد كل ضمان يحتفظ بأصل من تعريف واحد. | مالك تعريف الأصل |

قبل أول استعلام `FindAssetEscrowsByAssetDefinitionV1`، يرسل المالك `InitializeAssetEscrowReadScopeV1` مرة واحدة لتعريف الأصل ذلك.

يستطيع `EscrowEventFilter` الاشتراك في أحداث الضمان والأقفال حسب معرّف الضمان والبائع والمشتري والحالة وقناع مجموعة الأحداث. وتشمل عائلة الأحداث: `Opened`، `Accepted`، `PaymentSent`، `Released`، `Cancelled`، `Expired`، `Disputed`، `Attested`، `Resolved`. ويُصدر السحب من القفل الحدث `Released`.

## ملاحظات تشغيلية {#operational-notes}

- خزّن الفواتير الكبيرة أو سجلات المحادثات أو الأحكام أو حزم المراجعة خارج سجل الضمان، وأرفق قيم تجزئتها بوصفها أدلة.
- استخدم في التطبيقات اشتقاقًا ثابتًا لقيمة `EscrowId` كي لا تنشئ إعادة المحاولة ضمانات مكررة للعرض نفسه.
- لا تمنح `CanResolveEscrowDispute` إلا للحسابات أو الأدوار التي تدير عملية النزاعات.
- تعامل مع التحقق من الدفع خارج السلسلة على أنه من سياسة التطبيق. يسجّل Iroha الحفظ الأمين وانتقالات دورة الحياة، ولا يتحقق بنفسه من شبكات الدفع بالعملات الورقية أو شبكات الدفع الخارجية.
