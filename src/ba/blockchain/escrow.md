---
translation_locale: ba
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Активтар өсөн реестрҙағы эскроу {#native-asset-escrow}

Реестрҙағы эскроу — һан менән күрһәтелгән активтарҙы яуаплы һаҡлау механизмы. Уның менән реестр идара итә. Активтарҙы ҡушымтаға ҡараған аккаунтҡа ебәреп, уны һаҡлауҙы ҡушымта кодына ышанып тапшырыу урынына, эскроу өсөн ISI ҡиммәтте протоколдың детерминистик ысул менән билдәләнгән яуаплы һаҡлау аккаунтына күсерә һәм эскроуҙың йәшәү циклын глобаль торошта теркәй.

Реестрҙағы эскроуҙы сауҙа майҙансығында иҫәпләшеү, Aitai өлгөһөндә блокчейндан тыш түләүҙәрҙе яраштырыу, аҡсаны билдәле бер этапҡа тиклем бикләү һәм күрһәтелгән аккаунттар шарттарҙың үтәлеүен таныҡлағас башҡарылған түләүҙәр өсөн ҡулланығыҙ. Һәр яҙма реестрҙың асыҡ торошона инә.

## Төшөнсәләр {#concepts}

| Төшөнсә | Тасуирлама |
| --- | --- |
| `EscrowId` | Саҡырыусы һайлаған, хешты үҙ эсенә алған идентификатор. Ул селтәрҙәге бөтә эскроуҙар һәм бикләүҙәр араһында уникаль булырға тейеш. |
| `AssetEscrowRecord` | Бер эскроу йәки бикләү яҙмаһы. Уның төрө `Marketplace`, `Lock` йәки `Conditional` була. |
| Яуаплы һаҡлау аккаунты | Селтәр ID-һы, эскроу ID-һы һәм актив билдәләмәһе нигеҙендә детерминистик ысул менән алынған протокол аккаунты. Уның асҡысы бер кемдә лә юҡ. |
| Дәлил хештары | Дәлил хештары түләү иҫәптәрен, суд ҡарарҙарын, хәбәрҙәрҙе, һаҡлау манифестарын йәки блокчейндан тыш башҡа дәлилдәрҙе билдәләргә мөмкинлек бирә. Дәлилдең файҙалы мәғлүмәттәре үҙҙәре эскроу яҙмаһында һаҡланмай. |

Яҙмаларҙа һатыусы, һатып алыусы (булһа), актив билдәләмәһе, дөйөм сумма, яуаплы һаҡлау аккаунты, йәшәү циклы статусы, эш итеү төрө, ҡалған сумма, аҡсаны азат итергә вәкәләтле аккаунт (булһа), мөҙҙәт тамамланыу ваҡыты (булһа), дәлилдәрҙең хештары, шарттар, ваҡыт тамғалары һәм, булһа, ҡарар тураһында ентекле мәғлүмәт күрһәтелә.

Эскроу суммаһы һанлы активтың ыңғай миҡдары булырға һәм актив билдәләмәһендәге һан спецификацияһына тап килергә тейеш. Эскроу йәки бикләү әүҙем саҡта яуаплы һаҡлау аккаунтынан ғәҙәти актив күсереү ғәмәлдәре менән аҡса сығарып булмай. Бының өсөн түбәндә тасуирланған эскроу ISI ҡулланыла. Әүҙем эскроуҙа ҡулланылған актив билдәләмәһен теркәүҙән төшөрөп булмай.

## Сауҙа майҙансығы эскроуы {#marketplace-escrow}

Сауҙа майҙансығындағы эскроу блокчейнда активты азат итеүҙе блокчейндан тыш түләү йәки тауарҙы еткереү барышы менән яраштыра.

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

| ISI | Кем ебәрә | Һөҙөмтәһе |
| --- | --- | --- |
| `OpenAssetEscrow` | Һатыусы | Һатыусының һан менән күрһәтелгән активын протоколдың яуаплы һаҡлау аккаунтында бикләй һәм сауҙа майҙансығында `Open` статуслы яҙма булдыра. |
| `AcceptAssetEscrow` | Һатып алыусы | Һатып алыусыны теркәй һәм статусты `Open`-дан `Accepted`-ҡа күсерә. Һатыусы үҙ эскроуын үҙе ҡабул итә алмай. |
| `MarkEscrowPaymentSent` | Тәҡдимде ҡабул иткән һатып алыусы | Һатып алыусы блокчейндан тыш түләүҙе ебәргәс, статусты `Accepted`-тан `PaymentSent`-ҡа күсерә. |
| `ReleaseAssetEscrow` | Һатыусы | Статусты `PaymentSent`-тан `Released`-ҡа күсерә һәм эскроуҙағы бөтә сумманы һатып алыусыға күсерә. |
| `CancelAssetEscrow` | Һатыусы | Түләү ебәрелеүе билдәләнгәнсе статусты `Open` йәки `Accepted` торошонан `Cancelled` торошона күсерә һәм һатыусыға аҡсаны кире ҡайтара. |
| `OpenEscrowDispute` | Һатыусы йәки тәҡдимде ҡабул иткән һатып алыусы | Статусты `Accepted` йәки `PaymentSent` торошонан `Disputed` торошона күсерә һәм дәлил хештарын өҫтәй. |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` рөхсәте булған аккаунт | Статусты `Disputed` торошонан `Resolved` торошона күсерә һәм сумманы һатып алыусы менән һатыусы араһында бүлә. |

Бәхәсте хәл иткәндә билдәләнгән суммалар тиҫкәре булмаҫҡа, ә `buyer_amount + seller_amount` эскроу суммаһына тигеҙ булырға тейеш. Айырым иҫәпләшеү өлөшө нулгә тигеҙ була ала, әммә бүлгәндә бикләнгән баланс тулыһынса иҫәпкә алынырға тейеш.

### Rust телендә миҫал {#rust-example}

Был миҫалда һатыусы һәм һатып алыусы аккаунттары бар, актив билдәләмәһе һанлы тип теркәлгән һәм һатыусының балансында етерлек аҡса бар тип иҫәпләнә. Һәр аккаунт үҙ транзакцияһы өсөн комиссияны үҙе түләй. `submit` транзакция тулыһынса раҫланғас ҡына идара итеүҙе кире ҡайтара.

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

Һөҙөмтәне уҡыу өсөн [Уҡыу һорауҙары һәм ваҡиғалар](#queries-and-events) бүлеген ҡарағыҙ.

## Активтарҙы дөйөм тәртиптә бикләү {#generic-asset-locks}

Активтарҙы бикләү өсөн дә шул уҡ төрҙәге яуаплы һаҡлау яҙмаһы ҡулланыла, әммә бындай бикләүҙәр һатыусы менән һатып алыусы араһындағы тәҡдимдәр түгел. Аҡса алыусы аккаунт өсөн бикләнә. Кәрәк булһа, уны сығарыу өсөн аҡсаны азат итергә вәкәләтле айырым аккаунт талап ителә.

| ISI | Кем ебәрә | Һөҙөмтәһе |
| --- | --- | --- |
| `OpenAssetLock` | Аҡса сығанағы булған аккаунт | Нулдән ҙур сумманы бикләй, яҙмала алыусы аккаунтты һатып алыусы итеп теркәй һәм `Locked` статусын ҡуя. |
| `DrawdownAssetLock` | Аҡсаны азат итергә вәкәләтле аккаунт йәки, ул билдәләнмәһә, алыусы аккаунт | Яуаплы һаҡлауҙа ҡалған сумманы өлөшләтә йәки тулыһынса алыусы аккаунтҡа күсерә. |
| `CancelAssetLock` | Бикләүҙе булдырған аккаунт | Әүҙем бикләүҙе бөтөрә һәм ҡалған сумманы шул аккаунтҡа кире ҡайтара. |
| `ExpireAssetLock` | Мөҙҙәт үткәс, транзакцияға ҡул ҡуйырға вәкәләтле теләһә ҡайһы аккаунт | Блок ваҡыты `expires_at_ms` ҡиммәтенә еткәс, бикләүҙе туҡтата һәм ҡалған сумманы бикләүҙе булдырған аккаунтҡа кире ҡайтара. `expires_at_ms` күрһәтелмәһә, бикләүҙең мөҙҙәте үтмәй. |

`DrawdownAssetLock` һәм `CancelAssetLock` инструкцияларының икеһендә лә ҡул ҡуйыусы көткән ҡалдыҡ суммаһы күрһәтелә. Башҡа транзакция бикләүҙе алдараҡ үҙгәрткән булһа, суммалар тап килмәй һәм инструкция үтәлмәй. Шуға күрә ҡабатлап ҡарағанда икенсе тапҡыр түләү мөмкин түгел.

Аҡсаның бер өлөшө ҡалғанда `DrawdownAssetLock` яҙманың `Locked` статусын һаҡлай. Ҡалдыҡ нулгә еткәс, статус `DrawnDown` булып үҙгәрә һәм яҙма ябыла.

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

Мөҙҙәте булған бикләүҙе булдырғанда `Some(expires_at_ms)` тапшырығыҙ. Шул ваҡыттан һуң теләһә ҡайһы аккаунт `ExpireAssetLock::new(lock_id)` ебәрә ала.

## Шартлы эскроу {#conditional-escrow}

Шартлы эскроу таныҡлаусылар тип аталған билдәләнгән аккаунттар исемлектәге шарттарҙың үтәлеүен раҫлағансы аҡсаны бикләй. Бер яҡҡа ла аҡсаны ҡулдан азат итергә кәрәкмәй. Шарттарға тап килгән һуңғы таныҡлауҙан һуң бөтә сумма түләү алыусыға күсерелә.

| ISI | Кем ебәрә | Һөҙөмтәһе |
| --- | --- | --- |
| `OpenConditionalEscrow` | Аҡса сығарылған аккаунт | Нулдән ҙур сумманы бикләй, аҡса алыусыны, шарттарҙы һәм мөҙҙәттең ҡасан тамамланыуын теркәй. Статусы — `Locked`. |
| `AttestEscrowCondition` | Шартта күрһәтелгән таныҡлаусы | Сираттағы шарт өсөн ҡиммәтте теркәй. Һуңғы шарт үтәлгәс, бөтә сумманы алыусыға күсерә һәм `Released` статусын ҡуя. |
| `ExpireConditionalEscrow` | Мөҙҙәт үткәс, транзакцияға ҡул ҡуйырға вәкәләтле теләһә ҡайһы аккаунт | Бөтә сумманы эскроуҙы асҡан аккаунтҡа кире ҡайтара һәм `Expired` статусын ҡуя. |

<FlowScene name="conditionalEscrow">

1. Эскроуҙы асыусы аҡсаны яуаплы һаҡлау аккаунтында бикләй. Был аккаунт исеменән бер кем дә ҡул ҡуя алмай.
2. Һәр таныҡлаусы үҙ сиратында үҙ шартының үтәлеүен раҫлай.
3. Һуңғы раҫлауҙан һуң бөтә сумма алыусыға түләнә.
4. Быға тиклем мөҙҙәт үтеп китһә, теләһә кем аҡсаны эскроуҙы асыусыға кире ҡайтарыу ғәмәлен башлай ала.

</FlowScene>

Шарттар ике төрлө була:

- `Oracle` бер таныҡлаусыны, тәртип номерын һәм тикшереү ысулын билдәләй. Тикшереү өсөн йә логик ҡиммәтте, тексты йәки миҡдарҙы сағыштырған `Equals`, йә билдәләнгән сиктән артмаған миҡдарҙы ҡабул иткән `QuantityAtMost` ҡулланыла.
- `Within` эскроу асылған блоктан башлап иҫәпләнгән ваҡыт арауығын билдәләй. Бер эскроуҙа күп тигәндә бер шундай шарт була ала.

Түбәндәге ҡағиҙәләр ғәмәлдә:

- Бер эскроуҙа уникаль ID менән билдәләнгән 1-ҙән 64-кә тиклем шарт була, уларҙың кәм тигәндә береһе — `Oracle`. Эскроуға 64-кә тиклем дәлил хешы индерергә мөмкин.
- Тәртип номерҙары 1-ҙән башлана һәм өҙлөкһөҙ дауам итә. Таныҡлаусылар ошо тәртиптә эш итергә тейеш.
- Ҡиммәте тикшереүҙе үтмәгән таныҡлау кире ҡағыла һәм бер нәмәне лә үҙгәртмәй.
- Һуңғы мөҙҙәт итеп `expires_at_ms` йәки `Within` арауығының аҙағы алына — ҡайһыһы алдараҡ етһә, шуныһы. Унан һуң таныҡлауҙар кире ҡағыла.
- Эскроуҙы асҡан аккаунт уны ғәмәлдән сығара ла, үҙгәртә лә алмай.

Был миҫалда тәүҙә келәт тауарҙың килтерелеүен раҫлай, унан инспектор температураның 8 градустан артмауын хәбәр итә:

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

Шартлы эскроу атомар иҫәпләшеүҙең бер өлөшө лә була ала. [Финанс инструменттары](/ba/blockchain/financial-instruments.md#settlement) бүлеген ҡарағыҙ.

## Контракт идара иткән бикләүҙәр {#contract-controlled-locks}

Смарт-контракт аҡсаны үҙе генә күсерә алырлыҡ итеп бикләй ала. Түләүсе контрактты саҡырыуға ҡул ҡуя, ә контракт шул уҡ транзакцияла бикләүҙе булдыра. Артабан түләүсе лә, алыусы ла туранан-тура бикләнгән аҡсаны ала, бикләүҙе ғәмәлдән сығара йәки мөҙҙәте үтеү сәбәпле туҡтата алмай. Һәр үҙгәреште шул уҡ йәйелдерелгән контракт башҡарырға тейеш.

Kotodama контракттары түбәндәге функцияларҙы ҡуллана:

| Функция | Һөҙөмтәһе |
| --- | --- |
| `ledger::asset_lock::open` | Сумманы контракт һайлаған асҡыс буйынса бикләй. |
| `ledger::asset_lock::drawdown` | Ҡалған сумманы өлөшләтә йәки тулыһынса алыусыға түләй. |
| `ledger::asset_lock::cancel` | Ҡалған сумманы түләүсегә кире ҡайтара. |
| `ledger::asset_lock::expire` | `expires_at_ms` ваҡыты үткәс, ҡалған сумманы кире ҡайтара. |

`release_until_ms` контракт түләү башҡара алған иң һуңғы мәлде билдәләй. `cancel_not_before_ms` бикләүҙе ғәмәлдән сығарыу мөмкин булған иң тәүге мәлде билдәләй. Ике ҡиммәт тә бикләү булдырылғанда беркетелә. Аккаунт тейешле ISI инструкцияларын, мәҫәлән, `OpenControlledAssetLockV1` инструкцияһын, контрактты саҡырыуҙан тыш ебәрһә, улар кире ҡағыла.

## Бәхәстәр {#disputes}

Сауҙа майҙансығындағы эскроу буйынса бәхәсте `Accepted` йәки `PaymentSent` торошонда башларға була. Бәхәсте яҙмала күрһәтелгән һатыусы йәки һатып алыусы ғына аса ала. Уны хәл итеү өсөн `CanResolveEscrowDispute` рөхсәте кәрәк. Был рөхсәт бәхәсте хәл итеүсе аккаунтҡа туранан-тура бирелергә йәки роль аша күсергә тейеш.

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

## SDK аша ҡулланыу {#sdk-usage}

Төрлө SDK реестрҙағы эскроуҙың төрлө өлөштәрен үҙ эсенә ала. Rust-та типтары билдәләнгән тулы мәғлүмәттәр моделе бар.

| SDK | Ҡулланыласаҡ интерфейс | Ҡулланыу өлкәһе |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Эскроуға һәм бикләүгә ҡағылған бөтә инструкциялар, уҡыу һорауҙары һәм ваҡиғалар. |
| [Python](#python-asset-locks) | `TransactionDraft` методтары һәм клиенттың `*_and_wait` ярҙамсы функциялары | Активтарҙы дөйөм ҡағиҙәләр буйынса бикләү, шартлы эскроу һәм яҙмаларҙы уҡыу һорауҙары. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` функциялары һәм `@iroha/iroha-js/kotodama-compiler` модуленән `compileKotodamaProgram` | Шартлы эскроу, активты бикләүҙе ғәмәлдән сығарыу һәм Kotodama контракттары эсендә эскроу функцияларын саҡырыу. |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` пакетындағы `InstructionTemplate` кластары | Сауҙа майҙансығы өсөн эскроу. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` һәм `IrohaSDK.build*Escrow*` ярҙамсы саралары | Сауҙа майҙансығы өсөн эскроу һәм активты бикләүҙе ғәмәлдән сығарыу. |

Түбәндәге миҫалдарҙа төп иғтибар инструкция төҙөүгә бүленә. Аккаунтҡа аҡса һалыу, ҡултамғалар менән идара итеү һәм транзакция ебәреү һәр SDK өсөн ғәҙәти тәртиптә башҡарыла.

### Rust SDK {#rust-sdk}

Эскроуҙың бөтә мөмкинлектәре йәки уҡыу һорауҙары һәм ваҡиғалар менән эшләү кәрәк булһа, Rust SDK ҡулланығыҙ. Өҫтәге миҫалдарҙа `iroha::data_model::isi::escrow` ярҙамында сауҙа майҙансығында аҡсаны азат итеү, ғәҙәти бикләүҙән аҡса алыу, шарт үтәлгәс аҡсаны азат итеү һәм бәхәсте хәл итеү күрһәтелә.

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

`FindAssetEscrowById` өсөн `CanReadAllLedgerData` рөхсәте кәрәк. Был рөхсәте булмаған һатыусы йәки һатып алыусы үҙ яҙмалары өсөн `FindAssetEscrowsBySeller` йәки `FindAssetEscrowsByBuyer` ҡуллана ала.

### Python телендә активтарҙы бикләү {#python-asset-locks}

Python SDK активтарҙы ғәҙәти тәртиптә бикләү өсөн махсус ярҙамсы функциялар тәҡдим итә. Уларҙы этаптар буйынса түләү, вәкәләтле аккаунттың бикләнгән аҡсанан түләү башҡарыуы, бикләүҙе булдырған аккаунттың уны ғәмәлдән сығарыуы һәм мөҙҙәт үткәс аҡсаны кире ҡайтарыу өсөн ҡулланығыҙ. Клиент конфигурацияһы селтәрҙе һайлай, ә `fee_payment` комиссияны кем түләүен билдәләй.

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

Ике яҡлы бикләү өсөн `release_authority` параметрын күрһәтмәгеҙ. Был осраҡта алыусы аккаунт `drawdown_asset_lock` ебәрә ала. Бикләнгән аҡсаны алғанда `expected_remaining_amount` күрһәтмәһәгеҙ, клиент тәүҙә яҙманы уҡый һәм ундағы ағымдағы ҡиммәтте ҡуллана. `cancel_asset_lock_and_wait` өсөн был аргумент һәр саҡ кәрәк.

Шартлы эскроу өсөн `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` һәм `expire_conditional_escrow_and_wait` ҡулланығыҙ. Шарттарҙы `iroha_python.settlement` модулендәге `OracleCondition` һәм `DeadlineCondition` ярҙамында төҙөгөҙ.

### JavaScript һәм TypeScript өсөн Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK шартлы эскроу инструкцияларын туранан-тура төҙөй:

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

`buildExpireConditionalEscrowInstruction` мөҙҙәт үткәс аҡсаны кире ҡайтарыу инструкцияһын төҙөй, ә `buildCancelAssetLockInstruction` активты ғәҙәти бикләүҙе ғәмәлдән сығара.

Сауҙа майҙансығында эскроу ҡулланыу өсөн `ledger::escrow` саҡырған Kotodama контрактын компиляциялағыҙ:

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

Башҡа функциялар — `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` һәм `resolve_dispute`. [Реестрҙағы эскроу миҫалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) сауҙа майҙансығындағы бөтә этаптарҙы үҙ эсенә ала.

Компилятор һәр инеү нөктәһенең инеү метамәғлүмәттәрен уның операцияларынан булдыра, шуға күрә сығанаҡ кодта инеү күрһәткестәре юҡ. Һәр `kotoage` инеү нөктәһе `authorize(...)` сәйәсәтен атай. Инеү нөктәһен саҡырыу һәр эскроу операцияһына кәрәкле реестр рөхсәттәрен бирмәй; улар айырым тикшерелә.

### Kotlin һәм JVM {#kotlin-and-jvm}

Kotlin/JVM SDK-ла реестрҙағы эскроу махсус инструкция ҡалыптары рәүешендә бирелә. Һәр ҡалып мотлаҡ ҡырҙарҙы тикшерә һәм транзакция конструкторы ҡулланған каноник аргументтар һүҙлеген бирә.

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

Android өсөн Java кодынан Android артефактындағы тейешле `NativeEscrowInstructions.*` конструкторҙарын ҡулланырға мөмкин.

### Swift һәм iOS {#swift-and-ios}

Swift SDK эскроу инструкцияларын Norito JSON форматындағы файҙалы мәғлүмәттәр итеп төҙөй. Туранан-тура `NativeEscrowInstructionBuilders` ҡулланығыҙ йәки, ҡушымтағыҙҙа `IrohaSDK` экземпляры бар икән, уға ярашлы `IrohaSDK.build*Escrow*` ярҙамсы функцияһын саҡырығыҙ.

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

`NativeEscrowInstructionBuilders.cancelAssetLock` активты ғәҙәти бикләүҙе ғәмәлдән сығара. Бәхәсте хәл итеүсенең рөхсәт токенын `NativeEscrowPermissions.canResolveEscrowDispute` аша алырға мөмкин.

## Уҡыу һорауҙары һәм ваҡиғалар {#queries-and-events}

Статус биттәре, мәғлүмәттәрҙе сағыштырып тикшереү эштәре һәм техник ярҙам ҡоралдары өсөн эскроу буйынса уҡыу һорауҙарын ҡулланығыҙ:

| Уҡыу һорауы | Маҡсаты | Кем башҡара ала |
| --- | --- | --- |
| `FindAssetEscrowById` | `EscrowId` буйынса бер эскроуҙы йәки бикләүҙе уҡыу. | `CanReadAllLedgerData` рөхсәте булған аккаунт |
| `FindAssetEscrows` | Эскроу һәм бикләү яҙмалары исемлеген алыу. | `CanReadAllLedgerData` рөхсәте булған аккаунт |
| `FindAssetEscrowsByStatus` | `AssetEscrowStatus` буйынса яҙмалар исемлеген алыу. | `CanReadAllLedgerData` рөхсәте булған аккаунт |
| `FindAssetEscrowsBySeller` | Һатыусы йәки бикләүҙе булдырған аккаунт асҡан яҙмалар исемлеген алыу. | Шул һатыусы |
| `FindAssetEscrowsByBuyer` | Һатып алыусы ҡабул иткән сауҙа майҙансығы эскроуҙары йәки алыусыға түләүҙе күҙ уңында тотҡан бикләүҙәр һәм шартлы эскроуҙар исемлеген алыу. | Шул һатып алыусы |
| `FindAssetEscrowsByAssetDefinitionV1` | Билдәле бер актив билдәләмәһе буйынса активтар һаҡлаған бөтә эскроуҙар исемлеген алыу. | Актив билдәләмәһе эйәһе |

Тәүге `FindAssetEscrowsByAssetDefinitionV1` уҡыу һорауына тиклем эйәһе ошо актив билдәләмәһе өсөн бер тапҡыр `InitializeAssetEscrowReadScopeV1` ебәрә.

`EscrowEventFilter` ярҙамында эскроу ID-һы, һатыусы, һатып алыусы, статус һәм ваҡиғалар йыйылмаһы маскаһы буйынса эскроу һәм бикләү ваҡиғаларына яҙылырға мөмкин. Был төркөмгә `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` һәм `Resolved` ваҡиғалары инә. Бикләнгән аҡсанан түләү башҡарғанда `Released` ваҡиғаһы барлыҡҡа килә.

## Эксплуатация буйынса иҫкәрмәләр {#operational-notes}

- Ҙур күләмле түләү иҫәптәрен, чат журналдарын, суд ҡарарҙарын йәки аудит тупланмаларын эскроу яҙмаһынан айырым һаҡлағыҙ һәм дәлил итеп уларҙың хештарын беркетегеҙ.
- Ҡабатлап ҡарағанда бер үк тәҡдим өсөн бер нисә эскроу барлыҡҡа килмәһен өсөн ҡушымталарҙа `EscrowId` ҡиммәтен һәр саҡ бер үк һөҙөмтә биргән ысул менән иҫәпләгеҙ.
- `CanResolveEscrowDispute` рөхсәтен бәхәстәрҙе хәл итеү процедураһын алып барған аккаунттарға йәки ролдәргә генә бирегеҙ.
- Блокчейндан тыш түләүҙәрҙе тикшереү тәртибен ҡушымта сәйәсәтендә билдәләгеҙ. Iroha яуаплы һаҡлауҙы һәм йәшәү циклының бер торошонан икенсеһенә күсеүҙәрҙе теркәй. Фиат валютаһында йәки тышҡы түләү системалары аша башҡарылған түләүҙәрҙе үҙе тикшермәй.
