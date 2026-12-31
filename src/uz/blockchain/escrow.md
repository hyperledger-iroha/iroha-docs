---
translation_locale: uz
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Aktivlar uchun o‘rnatilgan eskrou {#native-asset-escrow}

O‘rnatilgan eskrou — sonli aktivlarni reyestrning o‘zi boshqaradigan saqlash mexanizmi. Aktivlarni ilovaga tegishli hisobga yuborib, o‘sha hisobni himoya qilishni ilova kodiga ishonib topshirish o‘rniga, eskrou ISI ko‘rsatmalari qiymatni protokolning deterministik saqlash hisobiga ko‘chiradi va eskrou hayot siklini global holatda qayd etadi.

O‘rnatilgan eskroudan savdo maydonchalaridagi hisob-kitob, Aitai uslubidagi zanjirdan tashqari to‘lovlarni muvofiqlashtirish, bosqichli qulflar hamda ko‘rsatilgan hisoblar shartlar bajarilganini tasdiqlaganda beriladigan to‘lovlar uchun foydalaning. Har bir yozuv ochiq reyestr holatidir.

## Tushunchalar {#concepts}

| Tushuncha | Tavsif |
| --- | --- |
| `EscrowId` | Chaqiruvchi tanlaydigan, xeshni o‘rab turadigan identifikator. U tarmoqdagi barcha eskroular va qulflar orasida yagona bo‘lishi shart. |
| `AssetEscrowRecord` | Bitta eskrou yoki qulf yozuvi. Uning turi `Marketplace`, `Lock` yoki `Conditional`. |
| Saqlash hisobi | Tarmoq identifikatori, eskrou identifikatori va aktiv ta’rifidan hosil qilinadigan deterministik protokol hisobi. Uning kaliti hech kimda yo‘q. |
| Dalil xeshlari | Dalil xeshlari hisob-fakturalar, qarorlar, xabarlar, saqlash manifestlari yoki zanjirdan tashqari boshqa dalillarni ko‘rsatishi mumkin. Dalilning o‘z mazmuni eskrou yozuvida saqlanmaydi. |

Yozuvlarda sotuvchi, ixtiyoriy xaridor, aktiv ta’rifi, umumiy summa, saqlash hisobi, hayot sikli holati, xatti-harakat turi, qolgan summa, ixtiyoriy chiqarish vakolati, ixtiyoriy muddat vaqt belgisi, dalil xeshlari, shartlar, vaqt belgilari va ixtiyoriy hal etish tafsilotlari bo‘ladi.

Eskrou summalari musbat sonli aktiv miqdorlari bo‘lishi va aktiv ta’rifining sonli spetsifikatsiyasiga mos kelishi shart. Eskrou yoki qulf faol ekan, umumiy aktiv o‘tkazmalari saqlash hisobini bo‘shata olmaydi; undan chiqish yo‘llari — quyida tavsiflangan eskrou ISI ko‘rsatmalari. Faol eskrou foydalanayotgan aktiv ta’rifini ro‘yxatdan chiqarib bo‘lmaydi.

## Savdo maydonchasi eskrousi {#marketplace-escrow}

Savdo maydonchasi eskrousi zanjirdagi aktivni bo‘shatishni zanjirdan tashqari to‘lov yoki yetkazib berish jarayoni bilan muvofiqlashtiradi.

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

| ISI | Kim yuboradi | Ta’siri |
| --- | --- | --- |
| `OpenAssetEscrow` | Sotuvchi | Sotuvchining sonli aktivini protokol saqlovida qulflaydi va `Open` holatidagi savdo maydonchasi yozuvini yaratadi. |
| `AcceptAssetEscrow` | Xaridor | Xaridorni qayd etadi va holatni `Open` dan `Accepted` ga o‘tkazadi. Sotuvchi o‘z eskrousini qabul qila olmaydi. |
| `MarkEscrowPaymentSent` | Qabul qilgan xaridor | Xaridor zanjirdan tashqari to‘lovni yuborgandan keyin holatni `Accepted` dan `PaymentSent` ga o‘tkazadi. |
| `ReleaseAssetEscrow` | Sotuvchi | Holatni `PaymentSent` dan `Released` ga o‘tkazadi va eskroudagi butun summani xaridorga o‘tkazadi. |
| `CancelAssetEscrow` | Sotuvchi | To‘lov belgilanmasidan oldin holatni `Open` yoki `Accepted` dan `Cancelled` ga o‘tkazadi va mablag‘ni sotuvchiga qaytaradi. |
| `OpenEscrowDispute` | Sotuvchi yoki qabul qilgan xaridor | Holatni `Accepted` yoki `PaymentSent` dan `Disputed` ga o‘tkazadi va dalil xeshlarini qo‘shadi. |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` ruxsatiga ega hisob | Holatni `Disputed` dan `Resolved` ga o‘tkazadi va summani xaridor bilan sotuvchi o‘rtasida bo‘ladi. |

Nizoni hal qilishdagi summalar manfiy bo‘lmasligi, `buyer_amount + seller_amount` esa eskrou summasiga teng bo‘lishi shart. Nolga teng qismlarga ruxsat beriladi, lekin umumiy taqsimot qulflangan balansni to‘liq qamrab olishi kerak.

### Rust misoli {#rust-example}

Bu misolda sotuvchi va xaridor hisoblari allaqachon mavjud, aktiv ta’rifi sonli sifatida ro‘yxatdan o‘tgan va sotuvchining balansi yetarli deb olinadi. Har bir hisob o‘z tranzaksiya komissiyasini o‘zi to‘laydi. `submit` tranzaksiya yakuniy bo‘lgandan keyin qaytadi.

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

Natijani o‘qish uchun [So‘rovlar va hodisalar](#queries-and-events) bo‘limiga qarang.

## Umumiy aktiv qulflari {#generic-asset-locks}

Aktiv qulflari xuddi shu saqlash yozuvi turidan foydalanadi, lekin ular xaridor va sotuvchi o‘rtasidagi takliflar emas. Ular mablag‘ni oluvchi hisob uchun qulflaydi va mablag‘ni yechib olish uchun alohida chiqarish vakolatiga ega hisobni ixtiyoriy ravishda talab qilishi mumkin.

| ISI | Kim yuboradi | Ta’siri |
| --- | --- | --- |
| `OpenAssetLock` | Manba hisob | Musbat summani qulflaydi, oluvchini yozuvda xaridor sifatida qayd etadi va holatni `Locked` qilib belgilaydi. |
| `DrawdownAssetLock` | Chiqarish vakolatiga ega hisob yoki bunday hisob belgilanmagan bo‘lsa, oluvchi | Saqlovda qolgan summaning bir qismini yoki hammasini oluvchiga o‘tkazadi. |
| `CancelAssetLock` | Qulfni yaratgan hisob | Faol qulfni bekor qiladi va qolgan summani shu hisobga qaytaradi. |
| `ExpireAssetLock` | Muddat o‘tgandan keyin istalgan tranzaksiyaning vakolatli hisobi | Blok vaqti `expires_at_ms` ga yetgach, qulf muddatini tugatadi va qolgan summani qulfni yaratgan hisobga qaytaradi. `expires_at_ms` bo‘lmagan qulfning muddati tugashi mumkin emas. |

`DrawdownAssetLock` va `CancelAssetLock` imzolovchi kutayotgan qolgan summani o‘z ichiga oladi. Boshqa tranzaksiya qulfni oldinroq o‘zgartirgan bo‘lsa, summalar farq qiladi va ko‘rsatma bajarilmaydi. Shu sababli qayta urinish ikki marta to‘lay olmaydi.

Biror summa qolgan ekan, `DrawdownAssetLock` yozuvni `Locked` holatida saqlaydi. Qolgan summa nolga yetganda holat `DrawnDown` bo‘ladi va yozuv yopiladi.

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

Muddatli qulf uchun uni yaratayotganda `Some(expires_at_ms)` ni bering. Shu vaqtdan keyin istalgan hisob `ExpireAssetLock::new(lock_id)` ni yuborishi mumkin.

## Shartli eskrou {#conditional-escrow}

Shartli eskrou mablag‘ni tasdiqlovchi deb ataladigan, ko‘rsatilgan hisoblar shartlar ro‘yxatini tasdiqlaguncha qulflaydi. Hech bir tomon mablag‘ni qo‘lda chiqarishi shart emas: oxirgi mos tasdiqnoma butun summani benefitsiarga to‘laydi.

| ISI | Kim yuboradi | Ta’siri |
| --- | --- | --- |
| `OpenConditionalEscrow` | Manba hisob | Musbat summani qulflaydi va benefitsiar, shartlar hamda muddat tugash vaqtini yozadi. Holat `Locked` bo‘ladi. |
| `AttestEscrowCondition` | Shartda ko‘rsatilgan tasdiqlovchi | Navbatdagi shart uchun qiymatni yozadi. Oxirgi shart butun summani benefitsiarga chiqaradi va `Released` ni belgilaydi. |
| `ExpireConditionalEscrow` | Muddat o‘tgandan keyin istalgan tranzaksiyaning vakolatli hisobi | Butun summani eskrouni yaratgan hisobga qaytaradi va `Expired` ni belgilaydi. |

<FlowScene name="conditionalEscrow">

1. Eskrouni yaratgan hisob mablag‘ni hech kim uning nomidan imzolay olmaydigan saqlash hisobida qulflaydi.
2. Har bir tasdiqlovchi o‘z shartini navbati bilan tasdiqlaydi.
3. Oxirgi tasdiq butun summani benefitsiarga to‘laydi.
4. Muddat undan oldin o‘tib ketsa, mablag‘ni eskrouni yaratgan hisobga qaytarishni istalgan kishi ishga tushirishi mumkin.

</FlowScene>

Shartlarning ikki turi bor:

- `Oracle` bitta tasdiqlovchini, tartib raqamini va tekshiruvni ko‘rsatadi. Tekshiruv mantiqiy, matnli yoki miqdoriy qiymatni solishtiradigan `Equals` yoki belgilangan cheklovgacha bo‘lgan miqdorni qabul qiladigan `QuantityAtMost` bo‘ladi.
- `Within` eskrou ochilgan blokdan hisoblanadigan vaqt oralig‘ini belgilaydi. Eskrouda bunday shart ko‘pi bilan bitta bo‘lishi mumkin.

Quyidagi qoidalar amal qiladi:

- Eskrouda takrorlanmas identifikatorli 1 tadan 64 tagacha shart bo‘ladi va ulardan kamida bittasi `Oracle` bo‘lishi kerak. U ko‘pi bilan 64 ta dalil xeshini olib yurishi mumkin.
- Tartib raqamlari 1 dan boshlanadi va oraliqsiz davom etadi. Tasdiqlovchilar shu tartibda harakat qilishi shart.
- Qiymati tekshiruvdan o‘tmagan tasdiqnoma rad etiladi va hech narsani o‘zgartirmaydi.
- Muddat — `expires_at_ms` yoki `Within` oralig‘ining oxiri, qaysi biri oldinroq bo‘lsa. Undan keyingi tasdiqnomalar rad etiladi.
- Eskrouni yaratgan hisob uni bekor qila olmaydi va o‘zgartira olmaydi.

Bu misolda avval ombor yetkazib berilganini tasdiqlaydi, so‘ng inspektor harorat ko‘pi bilan 8 daraja ekanini bildiradi:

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

Shartli eskrou atomik hisob-kitobning bitta qismi ham bo‘lishi mumkin. [Moliyaviy instrumentlar](/uz/blockchain/financial-instruments.md#settlement) sahifasiga qarang.

## Shartnoma boshqaradigan qulflar {#contract-controlled-locks}

Aqlli shartnoma faqat shu shartnomaning o‘zi harakatlantira oladigan qulfga egalik qilishi mumkin. To‘lovchi shartnoma chaqiruvini imzolaydi va shartnoma qulfni o‘sha tranzaksiyada yaratadi. Shundan keyin to‘lovchi ham, oluvchi ham qulfdan bevosita mablag‘ yechib ololmaydi, uni bekor qila olmaydi va muddatini tugata olmaydi: har bir o‘zgarish o‘sha joylashtirilgan shartnomadan kelishi shart.

Kotodama shartnomalari quyidagi funksiyalardan foydalanadi:

| Funksiya | Ta’siri |
| --- | --- |
| `ledger::asset_lock::open` | Shartnoma tanlagan kalit ostida summani qulflaydi. |
| `ledger::asset_lock::drawdown` | Qolgan summaning bir qismini yoki hammasini oluvchiga to‘laydi. |
| `ledger::asset_lock::cancel` | Qolgan summani to‘lovchiga qaytaradi. |
| `ledger::asset_lock::expire` | `expires_at_ms` dan keyin qolgan summani qaytaradi. |

`release_until_ms` shartnoma to‘lov qila oladigan oxirgi vaqtni belgilaydi. `cancel_not_before_ms` esa u bekor qila oladigan eng birinchi vaqtni belgilaydi. Ikkalasi ham qulf yaratilganda qat’iy belgilanadi. `OpenControlledAssetLockV1` kabi mos ISI ko‘rsatmalarini hisob shartnoma chaqiruvidan tashqarida yuborsa, ular rad etiladi.

## Nizolar {#disputes}

Savdo maydonchasi eskrousi `Accepted` yoki `PaymentSent` holatidan nizoga o‘tishi mumkin. Nizoni faqat yozuvda qayd etilgan sotuvchi yoki xaridor ochishi mumkin. Uni hal qilish uchun `CanResolveEscrowDispute` kerak; bu ruxsat hal qiluvchi hisobga bevosita berilgan yoki rol orqali o‘tgan bo‘lishi mumkin.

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

## SDK to‘plamidan foydalanish {#sdk-usage}

SDK to‘plamlari o‘rnatilgan eskrouning turli qismlarini qamrab oladi. Rust to‘plamida to‘liq tiplangan ma’lumotlar modeli bor.

| SDK | Foydalaniladigan interfeys | Qamrovi |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Eskrou va qulfga oid barcha ko‘rsatmalar, so‘rovlar va hodisalar. |
| [Python](#python-asset-locks) | `TransactionDraft` metodlari va mijozning `*_and_wait` yordamchilari | Umumiy aktiv qulflari va shartli eskrou hamda yozuvlar bo‘yicha so‘rovlar. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` funksiyalari va `@iroha/iroha-js/kotodama-compiler` dagi `compileKotodamaProgram` | Shartli eskrou, aktiv qulfini bekor qilish va Kotodama shartnomalari ichidagi eskrou chaqiruvlari. |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` ichidagi `InstructionTemplate` klasslari | Savdo maydonchasi eskrousi. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` va `IrohaSDK.build*Escrow*` yordamchilari | Savdo maydonchasi eskrousi va aktiv qulfini bekor qilish. |

Quyidagi misollar asosan ko‘rsatmalarni tuzishga bag‘ishlangan. Hisobga mablag‘ kiritish, imzolarni boshqarish va tranzaksiyani yuborish har bir SDK uchun odatdagi tartibda bajariladi.

### Rust SDK {#rust-sdk}

O‘rnatilgan imkoniyatlarni to‘liq qamrash yoki so‘rov/hodisalarni qo‘llab-quvvatlash kerak bo‘lsa, Rust SDK to‘plamidan foydalaning. Yuqoridagi misollarda `iroha::data_model::isi::escrow` yordamida savdo maydonchasida mablag‘ni chiqarish, umumiy qulfdan yechib olish, shartli chiqarish va nizoni hal qilish ko‘rsatilgan.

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

`FindAssetEscrowById` uchun `CanReadAllLedgerData` ruxsati kerak. Bu ruxsati yo‘q sotuvchi yoki xaridor o‘z yozuvlari uchun `FindAssetEscrowsBySeller` yoki `FindAssetEscrowsByBuyer` dan foydalanishi mumkin.

### Python yordamida aktiv qulflari {#python-asset-locks}

Python SDK umumiy aktiv qulflari uchun to‘laqonli yordamchi funksiyalarni taqdim etadi. Ulardan bosqichma-bosqich to‘lovlar, chiqarish vakolatiga ega hisobning mablag‘ yechib olishi, qulfni yaratgan hisobning bekor qilishi va muddat tugaganda mablag‘ni qaytarish uchun foydalaning. Mijoz konfiguratsiyasi tarmoqni tanlaydi, `fee_payment` esa komissiyani kim to‘lashini belgilaydi.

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

Ikki tomonlama qulf uchun `release_authority` ni ko‘rsatmang; shunda oluvchi hisob `drawdown_asset_lock` ni yuborishi mumkin. Yechib olishda `expected_remaining_amount` ni ko‘rsatmasangiz, mijoz avval yozuvni o‘qiydi va uning joriy qiymatidan foydalanadi. `cancel_asset_lock_and_wait` esa bu argumentni har doim talab qiladi.

Shartli eskrou uchun `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` va `expire_conditional_escrow_and_wait` dan foydalaning. Shartlarni `iroha_python.settlement` ichidagi `OracleCondition` va `DeadlineCondition` bilan tuzing.

### JavaScript va TypeScript uchun Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK shartli eskrou ko‘rsatmalarini bevosita tuzadi:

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

`buildExpireConditionalEscrowInstruction` muddatdan keyin mablag‘ni qaytarish ko‘rsatmasini tuzadi, `buildCancelAssetLockInstruction` esa umumiy aktiv qulfini bekor qiladi.

Savdo maydonchasi eskrousi uchun `ledger::escrow` ni chaqiradigan Kotodama shartnomasini kompilyatsiya qiling:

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

Qolgan funksiyalar: `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` va `resolve_dispute`. [O‘rnatilgan eskrou namunasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) savdo maydonchasi eskrousining butun hayot siklini qamrab oladi.

Kompilyator har bir kirish nuqtasining kirish metama’lumotlarini uning amallaridan hosil qiladi, shuning uchun manba kodda kirish bo‘yicha ishoralar bo‘lmaydi. Har bir `kotoage` kirish nuqtasi `authorize(...)` siyosatini ko‘rsatadi. Kirish nuqtasini chaqirish har bir eskrou amali uchun zarur bo‘lgan reyestr ruxsatlarini bermaydi; ular alohida tekshiriladi.

### Kotlin va JVM {#kotlin-and-jvm}

Kotlin/JVM SDK o‘rnatilgan eskrouni maxsus ko‘rsatma shablonlari sifatida modellashtiradi. Har bir shablon majburiy maydonlarni tekshiradi va tranzaksiya tuzuvchisi ishlatadigan kanonik argumentlar xaritasini taqdim etadi.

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

Android tizimida Java kodidan chaqiruvchilar Android artefaktidagi mos `NativeEscrowInstructions.*` tuzuvchilaridan foydalanishi mumkin.

### Swift va iOS {#swift-and-ios}

Swift SDK eskrou ko‘rsatmalarini Norito JSON foydali yuklari sifatida tuzadi. `NativeEscrowInstructionBuilders` dan bevosita foydalaning yoki ilovangizda allaqachon `IrohaSDK` nusxasi bo‘lsa, unga teng `IrohaSDK.build*Escrow*` yordamchi funksiyasini chaqiring.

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

`NativeEscrowInstructionBuilders.cancelAssetLock` umumiy aktiv qulfini bekor qiladi. Nizoni hal qiluvchining ruxsat tokeni `NativeEscrowPermissions.canResolveEscrowDispute` sifatida mavjud.

## So‘rovlar va hodisalar {#queries-and-events}

Holat sahifalari, solishtirish vazifalari va yordam xizmati vositalari uchun eskrou so‘rovlaridan foydalaning:

| So‘rov | Maqsadi | Kim bajara oladi |
| --- | --- | --- |
| `FindAssetEscrowById` | Bitta eskrou yoki qulfni `EscrowId` bo‘yicha o‘qish. | `CanReadAllLedgerData` egasi |
| `FindAssetEscrows` | Eskrou va qulf yozuvlari ro‘yxatini olish. | `CanReadAllLedgerData` egasi |
| `FindAssetEscrowsByStatus` | Yozuvlar ro‘yxatini `AssetEscrowStatus` bo‘yicha olish. | `CanReadAllLedgerData` egasi |
| `FindAssetEscrowsBySeller` | Sotuvchi yoki qulfni yaratgan hisob ochgan yozuvlar ro‘yxatini olish. | O‘sha sotuvchi |
| `FindAssetEscrowsByBuyer` | Xaridor qabul qilgan savdo maydonchasi eskroulari yoki oluvchiga to‘laydigan qulflar va shartli eskroular ro‘yxatini olish. | O‘sha xaridor |
| `FindAssetEscrowsByAssetDefinitionV1` | Bitta aktiv ta’rifi saqlanayotgan har bir eskrou ro‘yxatini olish. | Aktiv ta’rifining egasi |

Birinchi `FindAssetEscrowsByAssetDefinitionV1` so‘rovidan oldin egasi o‘sha aktiv ta’rifi uchun `InitializeAssetEscrowReadScopeV1` ni bir marta yuboradi.

`EscrowEventFilter` eskrou va qulf hodisalariga eskrou identifikatori, sotuvchi, xaridor, holat va hodisalar to‘plami niqobi bo‘yicha obuna bo‘lishi mumkin. Hodisalar oilasiga `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` va `Resolved` kiradi. Qulfdan yechib olish `Released` hodisasini chiqaradi.

## Ishlatishga oid eslatmalar {#operational-notes}

- Katta hisob-fakturalar, chat jurnallari, qarorlar yoki audit to‘plamlarini eskrou yozuvidan tashqarida saqlang va ularning xeshlarini dalil sifatida biriktiring.
- Ilovalarda `EscrowId` ni barqaror tarzda hosil qiling, shunda qayta urinishlar bitta taklif uchun takroriy eskroular yarata olmaydi.
- `CanResolveEscrowDispute` ni faqat nizolar jarayonini yuritadigan hisoblar yoki rollarga bering.
- Zanjirdan tashqari to‘lovni tekshirishga ilova siyosati sifatida qarang. Iroha saqlash va hayot sikli o‘tishlarini qayd etadi; fiat yoki tashqi to‘lov tizimlarini o‘zi tekshirmaydi.
