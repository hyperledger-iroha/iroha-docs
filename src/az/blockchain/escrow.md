---
translation_locale: az
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Daxili aktiv eskrousu {#native-asset-escrow}

Daxili eskrou ədədi aktivlər üçün reyestrin idarə etdiyi kastodi mexanizmidir. Aktivləri tətbiqə məxsus hesaba göndərib həmin hesabın qorunmasını tətbiq koduna həvalə etmək əvəzinə, eskrou ISI-ləri dəyəri deterministik protokol kastodi hesabına köçürür və eskrounun həyat dövrünü qlobal vəziyyətdə qeydə alır.

Daxili eskroudan ticarət meydançasında hesablaşma, Aitai tipli zəncirdənkənar ödənişlərin əlaqələndirilməsi, mərhələ kilidləri və adı göstərilən hesablar şərtlərin yerinə yetirildiyini attestasiya etdikdə buraxılan ödənişlər üçün istifadə edin. Hər qeyd reyestrin açıq vəziyyətidir.

## Anlayışlar {#concepts}

| Anlayış | Təsvir |
| --- | --- |
| `EscrowId` | Çağıranın seçdiyi, heşdən ibarət identifikator. O, şəbəkədəki bütün eskroular və kilidlər arasında unikal olmalıdır. |
| `AssetEscrowRecord` | Bir eskrounun və ya kilidin qeydi. Növü `Marketplace`, `Lock` və ya `Conditional` olur. |
| Kastodi hesabı | Şəbəkə ID-sindən, eskrou ID-sindən və aktiv tərifindən törədilən deterministik protokol hesabı. Onun açarı heç kimdə yoxdur. |
| Dəlil heşləri | Dəlil heşləri hesab-fakturaları, qərarları, mesajları, saxlama manifestlərini və ya digər zəncirdənkənar dəlilləri müəyyən edə bilər. Dəlilin məzmunu özü eskrou qeydində saxlanılmır. |

Qeydlərdə satıcı, istəyə bağlı alıcı, aktiv tərifi, ümumi məbləğ, kastodi hesabı, həyat dövrü statusu, davranış növü, qalan məbləğ, vəsaiti buraxan istəyə bağlı səlahiyyətli hesab, istəyə bağlı bitmə vaxtı nişanı, dəlil heşləri, şərtlər, vaxt nişanları və istəyə bağlı həll təfərrüatları olur.

Eskrou məbləğləri müsbət ədədi aktiv miqdarları olmalı və aktiv tərifinin ədədi spesifikasiyasına uyğun gəlməlidir. Eskrou və ya kilid aktiv olduqca ümumi aktiv köçürmələri kastodi hesabını boşalda bilməz; oradan yeganə çıxış yolları aşağıda təsvir olunan eskrou ISI təlimatlarıdır. Aktiv eskrou ondan istifadə etdikcə aktiv tərifini qeydiyyatdan çıxarmaq olmaz.

## Ticarət meydançası eskrousu {#marketplace-escrow}

Ticarət meydançası eskrousu aktivin zəncirdə buraxılmasını zəncirdənkənar ödəniş və ya çatdırılma iş axını ilə əlaqələndirir.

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

| ISI | Kim göndərir | Təsiri |
| --- | --- | --- |
| `OpenAssetEscrow` | Satıcı | Satıcının ədədi aktivini protokol kastodisində kilidləyir və `Open` vəziyyətində ticarət meydançası qeydi yaradır. |
| `AcceptAssetEscrow` | Alıcı | Alıcını qeydə alır və `Open` vəziyyətini `Accepted` vəziyyətinə keçirir. Satıcı öz eskrousunu qəbul edə bilməz. |
| `MarkEscrowPaymentSent` | Qəbul edilmiş alıcı | Alıcı zəncirdənkənar ödənişi göndərdikdən sonra `Accepted` vəziyyətini `PaymentSent` vəziyyətinə keçirir. |
| `ReleaseAssetEscrow` | Satıcı | `PaymentSent` vəziyyətini `Released` vəziyyətinə keçirir və eskroudakı tam məbləği alıcıya köçürür. |
| `CancelAssetEscrow` | Satıcı | Ödəniş qeyd edilməzdən əvvəl `Open` və ya `Accepted` vəziyyətini `Cancelled` vəziyyətinə keçirir və vəsaiti satıcıya geri qaytarır. |
| `OpenEscrowDispute` | Satıcı və ya qəbul edilmiş alıcı | `Accepted` və ya `PaymentSent` vəziyyətini `Disputed` vəziyyətinə keçirir və dəlil heşlərini əlavə edir. |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` icazəsi olan hesab | `Disputed` vəziyyətini `Resolved` vəziyyətinə keçirir və məbləği alıcı ilə satıcı arasında bölür. |

Mübahisənin həllində məbləğlər mənfi olmamalı, `buyer_amount + seller_amount` cəmi isə eskrou məbləğinə bərabər olmalıdır. Sıfır dəyərli hissələrə icazə verilir, lakin bölgü bütövlükdə kilidlənmiş balansı tam əhatə etməlidir.

### Rust nümunəsi {#rust-example}

Bu nümunədə satıcı və alıcı hesablarının artıq mövcud olduğu, aktiv tərifinin ədədi kimi qeydiyyatdan keçdiyi və satıcının kifayət qədər balansı olduğu fərz edilir. Hər hesab öz tranzaksiya komissiyasını ödəyir. `submit` tranzaksiya yekunlaşdıqdan sonra nəticə qaytarır.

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

Nəticəni oxumaq üçün [Sorğular və hadisələr](#queries-and-events) bölməsinə baxın.

## Ümumi aktiv kilidləri {#generic-asset-locks}

Aktiv kilidləri eyni kastodi qeydi tipindən istifadə edir, lakin alıcı ilə satıcı arasında təklif deyil. Onlar vəsaiti təyinat hesabı üçün kilidləyir və istəyə görə kiliddən çıxarış üçün vəsaiti buraxan ayrıca səlahiyyətli hesab tələb edir.

| ISI | Kim göndərir | Təsiri |
| --- | --- | --- |
| `OpenAssetLock` | Mənbə hesab | Müsbət məbləği kilidləyir, təyinat hesabını qeyddə alıcı kimi göstərir və statusu `Locked` edir. |
| `DrawdownAssetLock` | Vəsaiti buraxan səlahiyyətli hesab; belə hesab təyin edilməyibsə, təyinat hesabı | Kastodidə qalan məbləğin bir hissəsini və ya hamısını təyinat hesabına köçürür. |
| `CancelAssetLock` | Kilidi yaradan hesab | Aktiv kilidi ləğv edir və qalan məbləği həmin hesaba geri qaytarır. |
| `ExpireAssetLock` | Son müddətdən sonra istənilən səlahiyyətli hesab | Blokun vaxtı `expires_at_ms` dəyərinə çatanda kilidin müddətini bitirir və qalan məbləği kilidi yaradana qaytarır. `expires_at_ms` olmayan kilidin müddəti bitə bilməz. |

`DrawdownAssetLock` və `CancelAssetLock` imzalayanın gözlədiyi qalan məbləği daşıyır. Başqa tranzaksiya kilidi daha əvvəl dəyişibsə, məbləğlər fərqlənir və təlimat uğursuz olur. Buna görə təkrar cəhd iki dəfə ödəyə bilməz.

Müəyyən məbləğ qaldığı müddətdə `DrawdownAssetLock` qeydi `Locked` vəziyyətində saxlayır. Qalan məbləğ sıfıra çatdıqda status `DrawnDown` olur və qeyd bağlanır.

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

Son müddəti olan kilid üçün onu yaradarkən `Some(expires_at_ms)` ötürün. Həmin vaxtdan sonra istənilən hesab `ExpireAssetLock::new(lock_id)` göndərə bilər.

## Şərti eskrou {#conditional-escrow}

Şərti eskrou attestasiya verən hesablar adlanan müəyyən hesablar şərtlər siyahısını təsdiq edənə qədər vəsaiti kilidləyir. Heç bir tərəf vəsaiti əl ilə buraxmalı deyil: sonuncu uyğun attestasiya bütün məbləği benefisiara ödəyir.

| ISI | Kim göndərir | Təsiri |
| --- | --- | --- |
| `OpenConditionalEscrow` | Mənbə hesab | Müsbət məbləği kilidləyir və benefisiarı, şərtləri və bitmə vaxtını qeydə alır. Status `Locked` olur. |
| `AttestEscrowCondition` | Şərtdə göstərilən attestasiya verən hesab | Növbəti şərt üçün dəyəri qeydə alır. Sonuncu şərt bütün məbləği benefisiara buraxır və `Released` statusunu təyin edir. |
| `ExpireConditionalEscrow` | Son müddətdən sonra istənilən səlahiyyətli hesab | Bütün məbləği eskrounu yaradana qaytarır və `Expired` statusunu təyin edir. |

<FlowScene name="conditionalEscrow">

1. Eskrounu yaradan vəsaiti heç kimin imzalaya bilmədiyi kastodi hesabında kilidləyir.
2. Attestasiya verən hər hesab öz şərtini növbə ilə təsdiq edir.
3. Sonuncu təsdiq bütün məbləği benefisiara ödəyir.
4. Son müddət daha əvvəl bitərsə, istənilən şəxs vəsaitin eskrounu yaradana qaytarılmasını işə sala bilər.

</FlowScene>

Şərtin iki növü var:

- `Oracle` attestasiya verən bir hesabı, sıra nömrəsini və sınağı göstərir. Sınaq ya məntiqi, mətn və ya miqdar dəyərini müqayisə edən `Equals`, ya da miqdarı limitə qədər qəbul edən `QuantityAtMost` olur.
- `Within` eskrounu yaradan blokdan hesablanan vaxt pəncərəsini təyin edir. Eskrouda ən çoxu bir belə şərt ola bilər.

Bu qaydalar tətbiq edilir:

- Eskrounun unikal ID-ləri olan 1-dən 64-ə qədər şərti olur və onlardan ən azı biri `Oracle` növündədir. O, 64-ə qədər dəlil heşi daşıya bilər.
- Sıra nömrələri 1-dən başlayır və aralarında boşluq olmur. Attestasiya verən hesablar bu ardıcıllıqla hərəkət etməlidir.
- Dəyəri sınaqdan keçməyən attestasiya rədd edilir və heç nəyi dəyişmir.
- Son müddət `expires_at_ms` dəyəri və ya `Within` pəncərəsinin sonudur; hansı daha tez gəlirsə, o qüvvədədir. Ondan sonra attestasiyalar rədd edilir.
- Eskrounu yaradan onu ləğv edə və ya dəyişə bilməz.

Bu nümunədə anbar çatdırılmanı təsdiq edir, sonra müfəttiş temperaturun ən çoxu 8 dərəcə olduğunu bildirir:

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

Şərti eskrou atomik hesablaşmanın bir hissəsi də ola bilər. Bax: [Maliyyə alətləri](/az/blockchain/financial-instruments.md#settlement).

## Müqavilənin idarə etdiyi kilidlər {#contract-controlled-locks}

Smart müqavilə yalnız özünün hərəkət etdirə bildiyi kilidi saxlaya bilər. Ödəyən müqavilənin çağırışını imzalayır və müqavilə eyni tranzaksiyada kilidi yaradır. Bundan sonra nə ödəyən, nə də təyinat hesabı birbaşa kiliddən vəsait çıxara, onu ləğv edə və ya müddətini bitirə bilər: hər dəyişiklik eyni yerləşdirilmiş müqavilədən gəlməlidir.

Kotodama müqavilələri bu funksiyalardan istifadə edir:

| Funksiya | Təsiri |
| --- | --- |
| `ledger::asset_lock::open` | Məbləği müqavilənin seçdiyi açar altında kilidləyir. |
| `ledger::asset_lock::drawdown` | Qalan məbləğin bir hissəsini və ya hamısını təyinat hesabına ödəyir. |
| `ledger::asset_lock::cancel` | Qalan məbləği ödəyənə qaytarır. |
| `ledger::asset_lock::expire` | `expires_at_ms` vaxtından sonra qalan məbləği qaytarır. |

`release_until_ms` müqavilənin ödəniş edə biləcəyi son vaxtı müəyyən edir. `cancel_not_before_ms` onun kilidi ləğv edə biləcəyi ilk vaxtı müəyyən edir. Hər ikisi kilid yaradılanda sabitlənir. `OpenControlledAssetLockV1` kimi uyğun ISI hesab onları müqavilə çağırışından kənarda göndərdikdə rədd edilir.

## Mübahisələr {#disputes}

Ticarət meydançası eskrousu `Accepted` və ya `PaymentSent` vəziyyətindən mübahisəyə keçə bilər. Mübahisəni yalnız qeyddəki satıcı və ya alıcı aça bilər. Həll üçün `CanResolveEscrowDispute` icazəsi tələb olunur; o, mübahisəni həll edən hesaba birbaşa verilir və ya rol vasitəsilə keçir.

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

## SDK-dan istifadə {#sdk-usage}

SDK daxili eskrounun müxtəlif hissələrini əhatə edir. Rust tam tipli məlumat modelinə malikdir.

| SDK | İstifadə ediləcək interfeys | Əhatə |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Bütün eskrou və kilid təlimatları, sorğuları və hadisələri. |
| [Python](#python-asset-locks) | `TransactionDraft` metodları və müştərinin `*_and_wait` köməkçiləri | Ümumi aktiv kilidləri və şərti eskrou, həmçinin qeyd sorğuları. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` funksiyaları və `@iroha/iroha-js/kotodama-compiler` paketindən `compileKotodamaProgram` | Şərti eskrou, aktiv kilidinin ləğvi və Kotodama müqavilələrinin daxilində eskrou çağırışları. |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` paketindəki `InstructionTemplate` sinifləri | Ticarət meydançası eskrousu. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` və `IrohaSDK.build*Escrow*` köməkçiləri | Ticarət meydançası eskrousu və aktiv kilidinin ləğvi. |

Aşağıdakı nümunələr əsasən təlimatların qurulmasını göstərir. Hesabın maliyyələşdirilməsi, imzaların idarə edilməsi və tranzaksiyanın göndərilməsi hər SDK-nın adi axını ilə aparılır.

### Rust SDK {#rust-sdk}

Daxili eskrounun tam əhatəsi və ya sorğu/hadisə dəstəyi lazım olduqda Rust SDK-dan istifadə edin. Yuxarıdakı nümunələr `iroha::data_model::isi::escrow` ilə ticarət meydançasında vəsaitin buraxılmasını, ümumi kiliddən çıxarışı, şərti buraxılışı və mübahisənin həllini göstərir.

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

`FindAssetEscrowById` üçün `CanReadAllLedgerData` icazəsi lazımdır. Bu icazəsi olmayan satıcı və ya alıcı öz qeydləri üçün `FindAssetEscrowsBySeller` və ya `FindAssetEscrowsByBuyer` sorğusundan istifadə edə bilər.

### Python-da aktiv kilidləri {#python-asset-locks}

Python SDK ümumi aktiv kilidləri üçün hazır köməkçilər təqdim edir. Onlardan mərhələli ödənişlər, vəsaiti buraxan səlahiyyətli hesabın kiliddən çıxarışları, kilidi yaradanın ləğvi və müddət bitdikdə geri qaytarmalar üçün istifadə edin. Şəbəkəni müştəri konfiqurasiyası seçir, komissiyanı kimin ödədiyini isə `fee_payment` müəyyən edir.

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

İki tərəfli kilid üçün `release_authority` parametrini göstərməyin; bu halda `drawdown_asset_lock` əməliyyatını təyinat hesabı göndərə bilər. Kiliddən çıxarışda `expected_remaining_amount` parametrini buraxsanız, müştəri əvvəlcə qeydi oxuyur və onun cari dəyərindən istifadə edir. `cancel_asset_lock_and_wait` həmişə həmin arqumenti tələb edir.

Şərti eskrou üçün `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` və `expire_conditional_escrow_and_wait` metodlarından istifadə edin. Şərtləri `iroha_python.settlement` modulunun `OracleCondition` və `DeadlineCondition` sinifləri ilə qurun.

### JavaScript və TypeScript ilə Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK şərti eskrou təlimatlarını birbaşa qurur:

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

`buildExpireConditionalEscrowInstruction` son müddətdən sonra geri qaytarma təlimatını qurur, `buildCancelAssetLockInstruction` isə ümumi aktiv kilidini ləğv edir.

Ticarət meydançası eskrousu üçün `ledger::escrow` funksiyalarını çağıran Kotodama müqaviləsini kompilyasiya edin:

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

Digər funksiyalar `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` və `resolve_dispute` funksiyalarıdır. [Daxili eskrou nümunəsi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) ticarət meydançasının bütün həyat dövrünü əhatə edir.

Kompilyator hər giriş nöqtəsinin müraciət metaməlumatlarını onun əməliyyatlarından yaradır, buna görə də mənbə kodunda heç bir müraciət göstərişi olmur. Hər `kotoage` giriş nöqtəsi bir `authorize(...)` siyasətini göstərir. Giriş nöqtəsinin çağırılması hər eskrou əməliyyatı üçün lazım olan reyestr icazələrini vermir; həmin icazələr ayrıca yoxlanılır.

### Kotlin və JVM {#kotlin-and-jvm}

Kotlin/JVM SDK daxili eskrounu xüsusi təlimat şablonları kimi modelləşdirir. Hər şablon tələb olunan sahələri yoxlayır və tranzaksiya qurucusunun istifadə etdiyi kanonik arqument xəritəsini təqdim edir.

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

Android-də Java kodu Android artefaktındakı uyğun `NativeEscrowInstructions.*` qurucularından istifadə edə bilər.

### Swift və iOS {#swift-and-ios}

Swift SDK eskrou təlimatlarını Norito JSON məzmunu kimi qurur. `NativeEscrowInstructionBuilders` tipindən birbaşa istifadə edin və ya tətbiqinizdə artıq `IrohaSDK` nüsxəsi varsa, uyğun `IrohaSDK.build*Escrow*` köməkçisini çağırın.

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

`NativeEscrowInstructionBuilders.cancelAssetLock` ümumi aktiv kilidini ləğv edir. Mübahisəni həll edən tərəfin icazə tokeni `NativeEscrowPermissions.canResolveEscrowDispute` kimi mövcuddur.

## Sorğular və hadisələr {#queries-and-events}

Status səhifələri, uzlaşdırma işləri və dəstək alətləri üçün eskrou sorğularından istifadə edin:

| Sorğu | Məqsəd | Kim icra edə bilər |
| --- | --- | --- |
| `FindAssetEscrowById` | Bir eskrounu və ya kilidi `EscrowId` ilə oxumaq. | `CanReadAllLedgerData` icazəsi olan hesab |
| `FindAssetEscrows` | Eskrou və kilid qeydlərini sadalamaq. | `CanReadAllLedgerData` icazəsi olan hesab |
| `FindAssetEscrowsByStatus` | Qeydləri `AssetEscrowStatus` üzrə sadalamaq. | `CanReadAllLedgerData` icazəsi olan hesab |
| `FindAssetEscrowsBySeller` | Satıcının və ya kilidi yaradan hesabın yaratdığı qeydləri sadalamaq. | Həmin satıcı |
| `FindAssetEscrowsByBuyer` | Alıcının qəbul etdiyi ticarət meydançası eskroularını və ya təyinat hesabına ödəyən kilidləri və şərti eskrouları sadalamaq. | Həmin alıcı |
| `FindAssetEscrowsByAssetDefinitionV1` | Bir aktiv tərifi üzrə vəsait saxlayan bütün eskrouları sadalamaq. | Aktiv tərifinin sahibi |

İlk `FindAssetEscrowsByAssetDefinitionV1` sorğusundan əvvəl sahib həmin aktiv tərifi üçün bir dəfə `InitializeAssetEscrowReadScopeV1` göndərir.

`EscrowEventFilter` eskrou və kilid hadisələrinə eskrou ID-si, satıcı, alıcı, status və hadisə dəsti maskası üzrə abunə ola bilər. Hadisə ailəsinə `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` və `Resolved` daxildir. Kiliddən çıxarış `Released` hadisəsini yaradır.

## İstismar qeydləri {#operational-notes}

- Böyük hesab-fakturaları, söhbət loqlarını, qərarları və ya audit dəstlərini eskrou qeydindən kənarda saxlayın və onların heşlərini dəlil kimi əlavə edin.
- Təkrar cəhdlər eyni təklif üçün təkrar eskrou yarada bilməsin deyə tətbiqlərdə `EscrowId` dəyərini sabit qayda ilə törədin.
- `CanResolveEscrowDispute` icazəsini yalnız mübahisə prosesini aparan hesablara və ya rollara verin.
- Zəncirdənkənar ödənişin yoxlanmasını tətbiqin siyasəti sayın. Iroha kastodini və həyat dövrü keçidlərini qeydə alır; fiat və ya xarici ödəniş kanallarını özü yoxlamır.
