---
translation_locale: mn
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Хөрөнгийн нэйтив эскроу {#native-asset-escrow}

Нэйтив эскроу бол тоон хөрөнгөд зориулсан, бүртгэлийн удирддаг хариуцан хадгалах механизм юм. Хөрөнгийг аппликейшний эзэмшдэг данс руу илгээж, тэр дансыг хамгаалахад аппликейшний кодод найдахын оронд эскроугийн ISI үнэ цэнийг протоколын детерминистик хариуцан хадгалах данс руу шилжүүлж, эскроугийн амьдралын мөчлөгийг дэлхийн төлөвт бичдэг.

Нэйтив эскроуг худалдааны талбарын тооцоо, Aitai маягийн гинжээс гадуурх төлбөрийн зохицуулалт, үе шатны түгжээ, нэрлэсэн данснууд нөхцөл биелснийг гэрчлэхэд суллагддаг төлбөрт ашиглана уу. Бичлэг бүр бүртгэлийн ил төлөв юм.

## Үндсэн ойлголт {#concepts}

| Ойлголт | Тайлбар |
| --- | --- |
| `EscrowId` | Дуудагчийн сонгосон, хэшийг агуулсан танигч. Сүлжээ даяарх бүх эскроу, түгжээний дунд давтагдашгүй байх ёстой. |
| `AssetEscrowRecord` | Нэг эскроу эсвэл түгжээний бичлэг. Төрөл нь `Marketplace`, `Lock` эсвэл `Conditional`. |
| Хариуцан хадгалах данс | Сүлжээний ID, эскроугийн ID, хөрөнгийн тодорхойлолтоос гаргасан детерминистик протоколын данс. Түүний түлхүүр хэнд ч байхгүй. |
| Нотлох баримтын хэш | Нотлох баримтын хэш нь нэхэмжлэх, шүүхийн шийдвэр, мессеж, хадгалалтын манифест эсвэл гинжээс гадуурх бусад нотлох баримтыг тодорхойлж болно. Нотлох баримтын агуулга өөрөө эскроугийн бичлэгт хадгалагддаггүй. |

Бичлэгт худалдагч, заавал биш худалдан авагч, хөрөнгийн тодорхойлолт, нийт дүн, хариуцан хадгалах данс, амьдралын мөчлөгийн статус, төрөл, үлдсэн дүн, заавал биш суллах эрхтэй данс, заавал биш дуусах хугацаа, нотлох баримтын хэшүүд, нөхцөлүүд, цагийн тэмдэглэгээ, заавал биш шийдвэрлэлтийн дэлгэрэнгүй багтана.

Эскроугийн дүн эерэг тоон хөрөнгийн хэмжээ байх ба хөрөнгийн тодорхойлолтын тоон тодорхойлолттой таарах ёстой. Эскроу эсвэл түгжээ идэвхтэй байхад хөрөнгийн энгийн шилжүүлэг хариуцан хадгалах данснаас мөнгө гаргаж чадахгүй; хадгалалтаас гарах зам нь зөвхөн доор тайлбарласан эскроугийн ISI юм. Идэвхтэй эскроу ашиглаж байхад хөрөнгийн тодорхойлолтыг бүртгэлээс хасаж болохгүй.

## Худалдааны талбарын эскроу {#marketplace-escrow}

Худалдааны талбарын эскроу нь хөрөнгийг гинжин дээр суллахыг гинжээс гадуурх төлбөр эсвэл хүргэлтийн ажлын урсгалтай уялдуулна.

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

| ISI | Хэн илгээдэг | Үйлчлэл |
| --- | --- | --- |
| `OpenAssetEscrow` | Худалдагч | Худалдагчийн тоон хөрөнгийг протоколын хариуцан хадгалалтад түгжиж, `Open` төлөвтэй худалдааны талбарын бичлэг үүсгэнэ. |
| `AcceptAssetEscrow` | Худалдан авагч | Худалдан авагчийг бичиж, `Open`-оос `Accepted` руу шилжүүлнэ. Худалдагч өөрийн эскроуг хүлээн зөвшөөрч болохгүй. |
| `MarkEscrowPaymentSent` | Хүлээн зөвшөөрсөн худалдан авагч | Худалдан авагч гинжээс гадуурх төлбөрийг илгээсний дараа `Accepted`-ээс `PaymentSent` руу шилжүүлнэ. |
| `ReleaseAssetEscrow` | Худалдагч | `PaymentSent`-ээс `Released` руу шилжүүлж, эскроуд байгаа бүх дүнг худалдан авагчид шилжүүлнэ. |
| `CancelAssetEscrow` | Худалдагч | `Open` эсвэл `Accepted`-ээс `Cancelled` руу шилжүүлж, төлбөр илгээсэн гэж тэмдэглэхээс өмнө худалдагчид буцаан олгоно. |
| `OpenEscrowDispute` | Худалдагч эсвэл хүлээн зөвшөөрсөн худалдан авагч | `Accepted` эсвэл `PaymentSent`-ээс `Disputed` руу шилжүүлж, нотлох баримтын хэшүүдийг нэмнэ. |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute`-тэй данс | `Disputed`-ээс `Resolved` руу шилжүүлж, дүнг худалдан авагч ба худалдагчийн хооронд хуваана. |

Маргаан шийдвэрлэх дүнгүүд сөрөг байж болохгүй бөгөөд `buyer_amount + seller_amount` нь эскроугийн дүнтэй тэнцүү байх ёстой. Тэг дүнтэй хэсэг байж болно, гэхдээ хуваалт бүхэлдээ түгжсэн үлдэгдлийг бүрэн хамрах ёстой.

### Rust жишээ {#rust-example}

Энэ жишээ худалдагч, худалдан авагчийн данс аль хэдийн байгаа, хөрөнгийн тодорхойлолт тоон хэлбэрээр бүртгэгдсэн, худалдагч хангалттай үлдэгдэлтэй гэж үзнэ. Данс бүр өөрийн гүйлгээний хураамжийг төлнө. `submit` гүйлгээ эцэслэгдсэний дараа буцна.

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

Үр дүнг унших талаар [Лавлах хүсэлт ба үйл явдал](#queries-and-events) хэсгийг үзнэ үү.

## Хөрөнгийн ерөнхий түгжээ {#generic-asset-locks}

Хөрөнгийн түгжээ нь хариуцан хадгалалтын ижил төрлийн бичлэг ашигладаг боловч худалдан авагч, худалдагчийн хоорондын санал биш. Энэ нь хөрөнгийг хүлээн авах дансанд зориулж түгжих ба шаардлагатай бол түгжээнээс олгоход суллах эрхтэй тусдаа данс шаардаж болно.

| ISI | Хэн илгээдэг | Үйлчлэл |
| --- | --- | --- |
| `OpenAssetLock` | Эх данс | Эерэг дүнг түгжиж, хүлээн авах дансыг бичлэгийн худалдан авагч болгон бичээд, статусыг `Locked` болгоно. |
| `DrawdownAssetLock` | Суллах эрхтэй данс; тийм данс тогтоогоогүй бол хүлээн авах данс | Хариуцан хадгалж буй үлдсэн дүнгийн хэсгийг эсвэл бүгдийг хүлээн авах дансанд шилжүүлнэ. |
| `CancelAssetLock` | Түгжээг үүсгэсэн данс | Идэвхтэй түгжээг цуцалж, үлдсэн дүнг тэр дансанд буцаан олгоно. |
| `ExpireAssetLock` | Эцсийн хугацааны дараа гүйлгээний аль ч эрх бүхий данс | Блокийн цаг `expires_at_ms`-д хүрмэгц түгжээг дуусгавар болгож, үлдсэн дүнг түгжээг үүсгэсэн дансанд буцаан олгоно. `expires_at_ms`-гүй түгжээний хугацаа дуусахгүй. |

`DrawdownAssetLock` болон `CancelAssetLock` хоёулаа гарын үсэг зурагчийн хүлээж буй үлдсэн дүнг агуулна. Өөр гүйлгээ түгжээг түрүүлж өөрчилсөн бол дүн зөрж, заавар амжилтгүй болно. Тиймээс дахин оролдлого хоёр удаа төлж чадахгүй.

Үлдсэн дүн байгаа үед `DrawdownAssetLock` бичлэгийг `Locked` төлөвт үлдээнэ. Үлдсэн дүн тэг болоход статус `DrawnDown` болж, бичлэг хаагдана.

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

Эцсийн хугацаатай түгжээний хувьд нээхдээ `Some(expires_at_ms)` дамжуулна уу. Тэр хугацаанаас хойш аль ч данс `ExpireAssetLock::new(lock_id)` илгээж болно.

## Нөхцөлт эскроу {#conditional-escrow}

Нөхцөлт эскроу нь гэрчлэгч гэж нэрлэгдэх тодорхой данснууд нөхцөлүүдийн жагсаалтыг батлах хүртэл мөнгийг түгждэг. Аль ч тал мөнгийг гараар суллах шаардлагагүй: сүүлийн таарсан гэрчлэл бүх дүнг хүртэгчид төлнө.

| ISI | Хэн илгээдэг | Үйлчлэл |
| --- | --- | --- |
| `OpenConditionalEscrow` | Эх данс | Эерэг дүнг түгжиж, хүртэгч, нөхцөлүүд, дуусах хугацааг бичнэ. Статус `Locked` болно. |
| `AttestEscrowCondition` | Нөхцөлд нэрлэсэн гэрчлэгч | Дараагийн нөхцөлийн утгыг бичнэ. Сүүлийн нөхцөл бүх дүнг хүртэгчид суллаж, статусыг `Released` болгоно. |
| `ExpireConditionalEscrow` | Эцсийн хугацааны дараа гүйлгээний аль ч эрх бүхий данс | Бүх дүнг эскроуг үүсгэсэн дансанд буцаан олгож, статусыг `Expired` болгоно. |

<FlowScene name="conditionalEscrow">

1. Эскроуг үүсгэсэн данс мөнгийг хэн ч гарын үсэг зурж чадахгүй хариуцан хадгалах дансанд түгжинэ.
2. Гэрчлэгч бүр өөрийн нөхцөлийг дарааллаар нь батална.
3. Сүүлийн баталгаа бүх дүнг хүртэгчид төлнө.
4. Эцсийн хугацаа түрүүлж өнгөрвөл хэн ч эскроуг үүсгэсэн дансанд буцаан олгох үйлдлийг эхлүүлж чадна.

</FlowScene>

Хоёр төрлийн нөхцөл бий:

- `Oracle` нь нэг гэрчлэгч, дарааллын дугаар, нэг шалгуурыг нэрлэнэ. Шалгуур нь Буль, текст эсвэл хэмжээний утгыг харьцуулдаг `Equals`, эсвэл хязгаар хүртэлх хэмжээг хүлээн авдаг `QuantityAtMost` байна.
- `Within` нь эскроуг үүсгэсэн блокоос тоолох хугацааны цонх тогтооно. Нэг эскроу хамгийн ихдээ нэгтэй байж болно.

Дараах дүрмүүд үйлчилнэ:

- Эскроу давтагдашгүй ID бүхий 1-ээс 64 нөхцөлтэй, дор хаяж нэг нь `Oracle` байна. Нотлох баримтын 64 хүртэлх хэш агуулж болно.
- Дарааллын дугаар 1-ээс эхэлж, завсаргүй байна. Гэрчлэгчид тэр дарааллаар үйлдэл хийх ёстой.
- Шалгуурт тэнцээгүй утгатай гэрчлэлийг татгалзах бөгөөд юу ч өөрчлөгдөхгүй.
- Эцсийн хугацаа нь `expires_at_ms` эсвэл `Within` цонхны төгсгөлийн аль эрт нь байна. Түүнээс хойшхи гэрчлэлийг татгалзана.
- Эскроуг үүсгэсэн данс түүнийг цуцлах, өөрчлөх боломжгүй.

Энэ жишээнд агуулах хүргэлтийг баталж, дараа нь байцаагч хамгийн ихдээ 8 градусын температур мэдээлнэ:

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

Нөхцөлт эскроу атомар тооцооны нэг хэсэг мөн байж болно. [Санхүүгийн хэрэгсэл](/mn/blockchain/financial-instruments.md#settlement) хуудсыг үзнэ үү.

## Гэрээний удирддаг түгжээ {#contract-controlled-locks}

Ухаалаг гэрээ зөвхөн өөрөө хөдөлгөж чадах түгжээг эзэмшиж болно. Төлөгч гэрээний дуудлагад гарын үсэг зурж, гэрээ тэр гүйлгээнд түгжээг үүсгэнэ. Үүний дараа төлөгч ч, хүлээн авах тал ч түгжээнээс шууд олгох, цуцлах, хугацааг нь дуусгах боломжгүй: өөрчлөлт бүр тэр байршуулсан гэрээнээс ирэх ёстой.

Kotodama гэрээнүүд дараах функцүүдийг ашиглана:

| Функц | Үйлчлэл |
| --- | --- |
| `ledger::asset_lock::open` | Гэрээний сонгосон түлхүүрийн дор тодорхой дүнг түгжинэ. |
| `ledger::asset_lock::drawdown` | Үлдсэн дүнгийн зарим эсвэл бүгдийг хүлээн авах талд төлнө. |
| `ledger::asset_lock::cancel` | Үлдсэн дүнг төлөгчид буцаан олгоно. |
| `ledger::asset_lock::expire` | `expires_at_ms`-ийн дараа үлдсэн дүнг буцаан олгоно. |

`release_until_ms` нь гэрээ төлбөр гаргаж чадах хамгийн сүүлийн хугацааг тогтооно. `cancel_not_before_ms` нь цуцалж чадах хамгийн эхний хугацааг тогтооно. Хоёулаа түгжээг үүсгэхэд тогтоно. `OpenControlledAssetLockV1` зэрэг харгалзах ISI-ийг данс гэрээний дуудлагаас гадуур илгээвэл татгалзана.

## Маргаан {#disputes}

Худалдааны талбарын эскроу `Accepted` эсвэл `PaymentSent` төлөвөөс маргаанд орж болно. Зөвхөн бичлэгт заасан худалдагч эсвэл худалдан авагч маргаан нээж чадна. Шийдвэрлэхэд `CanResolveEscrowDispute` шаардлагатай; үүнийг шийдвэрлэгч дансанд шууд олгох эсвэл үүргээр дамжуулан өвлүүлж болно.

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

## SDK ашиглах {#sdk-usage}

SDK нэйтив эскроугийн өөр өөр хэсгийг хамардаг. Rust бүрэн төрөлжүүлсэн өгөгдлийн загвартай.

| SDK | Ашиглах интерфейс | Хамрах хүрээ |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Эскроу, түгжээний бүх заавар, лавлах хүсэлт, үйл явдал. |
| [Python](#python-asset-locks) | `TransactionDraft`-ийн методууд болон клиентийн `*_and_wait` туслах функцүүд | Хөрөнгийн ерөнхий түгжээ ба нөхцөлт эскроу, мөн бичлэгийн лавлах хүсэлтүүд. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` функцүүд болон `@iroha/iroha-js/kotodama-compiler`-ийн `compileKotodamaProgram` | Нөхцөлт эскроу, хөрөнгийн түгжээг цуцлах, Kotodama гэрээн доторх эскроугийн дуудлагууд. |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` дахь `InstructionTemplate` классууд | Худалдааны талбарын эскроу. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` болон `IrohaSDK.build*Escrow*` туслах функцүүд | Худалдааны талбарын эскроу ба хөрөнгийн түгжээг цуцлах. |

Доорх жишээнүүд заавар бүтээхэд төвлөрнө. Данс санхүүжүүлэх, гарын үсэг удирдах, гүйлгээ илгээх нь SDK бүрийн ердийн урсгалаар явагдана.

### Rust SDK {#rust-sdk}

Нэйтив боломжийг бүрэн хамрах эсвэл лавлах хүсэлт, үйл явдлын дэмжлэг хэрэгтэй бол Rust SDK-г ашиглана уу. Дээрх жишээнүүд `iroha::data_model::isi::escrow`-ээр худалдааны талбарын суллалт, ерөнхий түгжээнээс олголт, нөхцөлт суллалт, маргаан шийдвэрлэлтийг харуулна.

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

`FindAssetEscrowById` нь `CanReadAllLedgerData` зөвшөөрөл шаарддаг. Энэ зөвшөөрөлгүй худалдагч эсвэл худалдан авагч өөрийн бичлэгт `FindAssetEscrowsBySeller` эсвэл `FindAssetEscrowsByBuyer`-ийг ашиглаж болно.

### Python дахь хөрөнгийн түгжээ {#python-asset-locks}

Python SDK хөрөнгийн ерөнхий түгжээнд зориулсан бэлэн туслах функцүүдтэй. Эдгээрийг үе шатны төлбөр, суллах эрхтэй дансны олголт, түгжээг үүсгэсэн дансны цуцлалт, хугацаа дууссаны буцаан олголтод ашиглана уу. Клиентийн тохиргоо сүлжээг сонгож, `fee_payment` хураамжийг хэн төлөхийг тогтооно.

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

Хоёр талт түгжээнд `release_authority`-г орхино уу; тэгвэл хүлээн авах данс `drawdown_asset_lock`-ийг илгээж чадна. Олголтод `expected_remaining_amount`-ийг орхивол клиент эхлээд бичлэгийг уншиж, одоогийн утгыг нь ашиглана. `cancel_asset_lock_and_wait` тэр аргументыг үргэлж шаарддаг.

Нөхцөлт эскроуд `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait`, `expire_conditional_escrow_and_wait`-ийг ашиглана уу. Нөхцөлүүдийг `iroha_python.settlement`-ийн `OracleCondition` болон `DeadlineCondition`-оор бүтээнэ үү.

### JavaScript ба TypeScript Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK нөхцөлт эскроугийн зааврыг шууд бүтээдэг:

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

`buildExpireConditionalEscrowInstruction` эцсийн хугацааны дараах буцаан олголтыг бүтээж, `buildCancelAssetLockInstruction` хөрөнгийн ерөнхий түгжээг цуцална.

Худалдааны талбарын эскроуд `ledger::escrow`-г дуудсан Kotodama гэрээг эмхэтгэнэ үү:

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

Бусад функц нь `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute`, `resolve_dispute` юм. [Нэйтив эскроугийн жишээ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) худалдааны талбарын амьдралын мөчлөгийг бүтнээр нь хамарна.

Хөрвүүлэгч оролтын цэг бүрийн хандалтын метаөгөгдлийг түүний үйлдлүүдээс үүсгэдэг тул эх кодод хандалтын зөвлөмж агуулагдахгүй. `kotoage` оролтын цэг бүр `authorize(...)` бодлогыг заана. Оролтын цэгийг дуудах нь эскроугийн үйлдэл бүрт шаардлагатай бүртгэлийн зөвшөөрлийг олгохгүй; тэдгээрийг тусад нь шалгана.

### Kotlin ба JVM {#kotlin-and-jvm}

Kotlin/JVM SDK нэйтив эскроуг тусгай зааврын загвар болгон илэрхийлдэг. Загвар бүр шаардлагатай талбаруудыг шалгаж, гүйлгээ бүтээгчийн ашигладаг аргументуудын каноник харгалзааг өгнө.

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

Android дээрх Java дуудагчид Android артефактын харгалзах `NativeEscrowInstructions.*` бүтээгч функцүүдийг ашиглаж болно.

### Swift ба iOS {#swift-and-ios}

Swift SDK эскроугийн заавруудыг Norito JSON агуулга болгон бүтээдэг. `NativeEscrowInstructionBuilders`-ийг шууд ашиглана уу, эсвэл аппликейшн тань `IrohaSDK` инстанцтай бол харгалзах `IrohaSDK.build*Escrow*` туслах функцийг дуудна уу.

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

`NativeEscrowInstructionBuilders.cancelAssetLock` хөрөнгийн ерөнхий түгжээг цуцална. Маргаан шийдвэрлэгчийн зөвшөөрлийн токеныг `NativeEscrowPermissions.canResolveEscrowDispute`-ээр авч болно.

## Лавлах хүсэлт ба үйл явдал {#queries-and-events}

Эскроугийн лавлах хүсэлтийг статусын хуудас, тулгалтын ажил, дэмжлэгийн хэрэгсэлд ашиглана уу:

| Лавлах хүсэлт | Зорилго | Хэн ажиллуулж чадах |
| --- | --- | --- |
| `FindAssetEscrowById` | `EscrowId`-аар нэг эскроу эсвэл түгжээг унших. | `CanReadAllLedgerData`-тай данс |
| `FindAssetEscrows` | Эскроу ба түгжээний бичлэгүүдийг жагсаах. | `CanReadAllLedgerData`-тай данс |
| `FindAssetEscrowsByStatus` | Бичлэгүүдийг `AssetEscrowStatus`-аар жагсаах. | `CanReadAllLedgerData`-тай данс |
| `FindAssetEscrowsBySeller` | Худалдагчийн, эсвэл түгжээг үүсгэсэн дансны үүсгэсэн бичлэгүүдийг жагсаах. | Тухайн худалдагч |
| `FindAssetEscrowsByBuyer` | Худалдан авагчийн хүлээн зөвшөөрсөн худалдааны талбарын эскроу, эсвэл хүлээн авах талд төлдөг түгжээ, нөхцөлт эскроуг жагсаах. | Тухайн худалдан авагч |
| `FindAssetEscrowsByAssetDefinitionV1` | Нэг хөрөнгийн тодорхойлолтыг агуулсан бүх эскроуг жагсаах. | Хөрөнгийн тодорхойлолтын эзэмшигч |

Анхны `FindAssetEscrowsByAssetDefinitionV1` лавлах хүсэлтийн өмнө эзэмшигч тухайн хөрөнгийн тодорхойлолтод `InitializeAssetEscrowReadScopeV1`-ийг нэг удаа илгээнэ.

`EscrowEventFilter` нь эскроугийн ID, худалдагч, худалдан авагч, статус, үйл явдлын багцын маскаар эскроу ба түгжээний үйл явдалд бүртгүүлж чадна. Үйл явдлын бүлэгт `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested`, `Resolved` багтана. Түгжээнээс олголт хийхэд `Released` гарна.

## Ашиглалтын тэмдэглэл {#operational-notes}

- Том хэмжээтэй нэхэмжлэх, чатын лог, шүүхийн шийдвэр, аудитын багцыг эскроугийн бичлэгээс гадна хадгалж, хэшийг нь нотлох баримт болгон хавсаргана уу.
- Дахин оролдлого нэг саналд давхардсан эскроу үүсгэхээс сэргийлж, аппликейшнд `EscrowId`-г тогтвортой аргаар гаргана уу.
- `CanResolveEscrowDispute`-ийг зөвхөн маргааны үйл явцыг хариуцдаг данс эсвэл үүрэгт олгоно уу.
- Гинжээс гадуурх төлбөрийн шалгалтыг аппликейшний бодлого гэж үзнэ үү. Iroha хариуцан хадгалалт болон амьдралын мөчлөгийн шилжилтийг бичдэг; мөнгөн тэмдэгтийн эсвэл гадаад төлбөрийн системийг өөрөө шалгадаггүй.
