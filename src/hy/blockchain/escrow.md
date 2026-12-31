---
translation_locale: hy
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Ակտիվների ներկառուցված էսքրոու {#native-asset-escrow}

Ներկառուցված էսքրոուն թվային ակտիվների պահառության մեխանիզմ է, որը կառավարում է մատյանը։ Ակտիվները հավելվածին պատկանող հաշվին ուղարկելու և այդ հաշվի պաշտպանությունը հավելվածի կոդին վստահելու փոխարեն էսքրոուի ISI-ներն արժեքը տեղափոխում են արձանագրության դետերմինացված պահառության հաշիվ և էսքրոուի կենսացիկլը գրանցում գլոբալ վիճակում։

Ներկառուցված էսքրոուն օգտագործեք առևտրային հարթակների վերջնահաշվարկի, Aitai-ի տիպի արտաշղթայական վճարումների համակարգման, փուլային արգելափակումների և այնպիսի վճարումների համար, որոնք ապաարգելափակվում են, երբ նշված հաշիվները հավաստում են պայմանների կատարումը։ Յուրաքանչյուր գրառում մատյանի հանրային վիճակի մաս է։

## Հիմնական հասկացություններ {#concepts}

| Հասկացություն | Նկարագրություն |
| --- | --- |
| `EscrowId` | Կանչողի ընտրած նույնացուցիչ, որը պարունակում է հեշ։ Այն պետք է եզակի լինի ցանցի բոլոր էսքրոուների և արգելափակումների մեջ։ |
| `AssetEscrowRecord` | Մեկ էսքրոուի կամ արգելափակման գրառում։ Դրա տեսակը `Marketplace`, `Lock` կամ `Conditional` է։ |
| Պահառության հաշիվ | Արձանագրության դետերմինացված հաշիվ, որն ածանցվում է ցանցի ID-ից, էսքրոուի ID-ից և ակտիվի սահմանումից։ Դրա բանալին ոչ ոք չունի։ |
| Վկայությունների հեշեր | Վկայությունների հեշերը կարող են նույնականացնել հաշիվ-ապրանքագրեր, վճիռներ, հաղորդագրություններ, պահպանման մանիֆեստներ կամ այլ արտաշղթայական վկայություններ։ Վկայությունների բուն բովանդակությունն էսքրոուի գրառման մեջ չի պահվում։ |

Գրառումները պարունակում են վաճառողին, ոչ պարտադիր գնորդին, ակտիվի սահմանումը, ընդհանուր գումարը, պահառության հաշիվը, կենսացիկլի կարգավիճակը, վարքագծի տեսակը, մնացած գումարը, ապաարգելափակող ոչ պարտադիր հաշիվը, ժամկետի լրանալու ոչ պարտադիր ժամանակադրոշմը, վկայությունների հեշերը, պայմանները, ժամանակադրոշմները և լուծման ոչ պարտադիր մանրամասները։

Էսքրոուի գումարները պետք է լինեն ակտիվի դրական թվային քանակներ և համապատասխանեն ակտիվի սահմանման թվային մասնագրին։ Քանի դեռ էսքրոուն կամ արգելափակումն ակտիվ է, ակտիվների սովորական փոխանցումները չեն կարող դատարկել պահառության հաշիվը. պահառությունից դուրս գալու ուղիները ստորև նկարագրված էսքրոուի ISI-ներն են։ Ակտիվի սահմանումը հնարավոր չէ գրանցումից հանել, քանի դեռ այն օգտագործվում է որևէ ակտիվ էսքրոուում։

## Առևտրային հարթակի էսքրոու {#marketplace-escrow}

Առևտրային հարթակի էսքրոուն շղթայում ակտիվի ապաարգելափակումը համաձայնեցնում է արտաշղթայական վճարման կամ առաքման գործընթացի հետ։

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

| ISI | Ով է ուղարկում | Ազդեցություն |
| --- | --- | --- |
| `OpenAssetEscrow` | Վաճառողը | Վաճառողի թվային ակտիվն արգելափակում է արձանագրության պահառության մեջ և ստեղծում առևտրային հարթակի գրառում՝ `Open` կարգավիճակով։ |
| `AcceptAssetEscrow` | Գնորդը | Գրանցում է գնորդին և `Open`-ը փոխում `Accepted`-ի։ Վաճառողը չի կարող ընդունել իր սեփական էսքրոուն։ |
| `MarkEscrowPaymentSent` | Ընդունված գնորդը | `Accepted`-ը փոխում է `PaymentSent`-ի այն բանից հետո, երբ գնորդն ուղարկում է արտաշղթայական վճարումը։ |
| `ReleaseAssetEscrow` | Վաճառողը | `PaymentSent`-ը փոխում է `Released`-ի և էսքրոուի ամբողջ գումարը փոխանցում գնորդին։ |
| `CancelAssetEscrow` | Վաճառողը | `Open`-ը կամ `Accepted`-ը փոխում է `Cancelled`-ի և գումարը վերադարձնում վաճառողին, քանի դեռ վճարումը նշված չէ որպես ուղարկված։ |
| `OpenEscrowDispute` | Վաճառողը կամ ընդունված գնորդը | `Accepted`-ը կամ `PaymentSent`-ը փոխում է `Disputed`-ի և ավելացնում վկայությունների հեշերը։ |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` ունեցող հաշիվը | `Disputed`-ը փոխում է `Resolved`-ի և գումարը բաժանում գնորդի ու վաճառողի միջև։ |

Վեճի լուծման գումարները չպետք է լինեն բացասական, և `buyer_amount + seller_amount`-ը պետք է հավասար լինի էսքրոուի գումարին։ Զրոյական մասերը թույլատրվում են, բայց բաժանումն ամբողջությամբ պետք է ընդգրկի արգելափակված մնացորդը։

### Rust-ի օրինակ {#rust-example}

Այս օրինակը ենթադրում է, որ վաճառողի և գնորդի հաշիվներն արդեն գոյություն ունեն, ակտիվի սահմանումը գրանցված է որպես թվային, և վաճառողը բավարար մնացորդ ունի։ Յուրաքանչյուր հաշիվ վճարում է իր գործարքի միջնորդավճարը։ `submit`-ն ավարտվում է գործարքը վերջնական դառնալուց հետո։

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

Արդյունքը կարդալու համար տե՛ս [Հարցումներ և իրադարձություններ](#queries-and-events)։

## Ակտիվների ընդհանուր արգելափակումներ {#generic-asset-locks}

Ակտիվների արգելափակումներն օգտագործում են պահառության գրառման նույն տեսակը, սակայն գնորդի և վաճառողի միջև առաջարկներ չեն։ Դրանք միջոցներն արգելափակում են նպատակային հաշվի համար և ըստ ցանկության պահանջում ապաարգելափակող առանձին հաշիվ, որը կարող է մաս-մաս դուրս բերել միջոցները։

| ISI | Ով է ուղարկում | Ազդեցություն |
| --- | --- | --- |
| `OpenAssetLock` | Աղբյուր հաշիվը | Արգելափակում է դրական գումար, նպատակային հաշիվը գրանցում որպես գրառման գնորդ և սահմանում `Locked` կարգավիճակը։ |
| `DrawdownAssetLock` | Ապաարգելափակող հաշիվը կամ, եթե այն նշված չէ, նպատակային հաշիվը | Պահառության մնացած գումարի մի մասը կամ ամբողջը փոխանցում է նպատակային հաշվին։ |
| `CancelAssetLock` | Արգելափակումն ստեղծած հաշիվը | Չեղարկում է ակտիվ արգելափակումը և մնացած գումարը վերադարձնում այդ հաշվին։ |
| `ExpireAssetLock` | Ցանկացած լիազորող հաշիվ՝ վերջնաժամկետից հետո | Ավարտում է արգելափակումը, երբ բլոկի ժամանակը հասնում է `expires_at_ms`-ին, և մնացած գումարը վերադարձնում այն ստեղծած հաշվին։ Առանց `expires_at_ms`-ի արգելափակման ժամկետը չի կարող լրանալ։ |

`DrawdownAssetLock`-ը և `CancelAssetLock`-ը կրում են այն մնացած գումարը, որն ակնկալում է ստորագրողը։ Եթե ավելի վաղ մեկ այլ գործարք փոխել է արգելափակումը, գումարները տարբերվում են, և հրահանգը ձախողվում է։ Ուստի կրկնափորձը չի կարող երկրորդ անգամ վճարել։

`DrawdownAssetLock`-ը գրառումը պահում է `Locked` կարգավիճակում, քանի դեռ որոշ գումար մնում է։ Երբ մնացած գումարը հասնում է զրոյի, կարգավիճակը դառնում է `DrawnDown`, և գրառումը փակվում է։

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

Վերջնաժամկետով արգելափակման համար այն ստեղծելիս փոխանցեք `Some(expires_at_ms)`։ Այդ ժամանակից հետո ցանկացած հաշիվ կարող է ուղարկել `ExpireAssetLock::new(lock_id)`։

## Պայմանական էսքրոու {#conditional-escrow}

Պայմանական էսքրոուն միջոցներն արգելափակում է, մինչև նշված հաշիվները, որոնք կոչվում են հավաստողներ, հաստատեն պայմանների ցանկը։ Կողմերից ոչ մեկը ստիպված չէ միջոցները ձեռքով ապաարգելափակել. վերջին համապատասխանող հավաստումը ամբողջ գումարը վճարում է շահառուին։

| ISI | Ով է ուղարկում | Ազդեցություն |
| --- | --- | --- |
| `OpenConditionalEscrow` | Աղբյուր հաշիվը | Արգելափակում է դրական գումար և գրանցում շահառուին, պայմաններն ու ժամկետի լրանալու պահը։ Կարգավիճակը `Locked` է։ |
| `AttestEscrowCondition` | Պայմանում նշված հավաստողը | Գրանցում է հաջորդ պայմանի արժեքը։ Վերջին պայմանն ամբողջ գումարն ապաարգելափակում է հօգուտ շահառուի և սահմանում `Released`։ |
| `ExpireConditionalEscrow` | Ցանկացած լիազորող հաշիվ՝ վերջնաժամկետից հետո | Ամբողջ գումարը վերադարձնում է էսքրոուն ստեղծած հաշվին և սահմանում `Expired`։ |

<FlowScene name="conditionalEscrow">

1. Էսքրոուն ստեղծողը միջոցներն արգելափակում է պահառության հաշվում, որի անունից ոչ ոք չի կարող ստորագրել։
2. Յուրաքանչյուր հավաստող հերթականությամբ հաստատում է իր պայմանը։
3. Վերջին հաստատումն ամբողջ գումարը վճարում է շահառուին։
4. Եթե նախ լրանում է վերջնաժամկետը, ցանկացած ոք կարող է գործարկել գումարի վերադարձը էսքրոուն ստեղծողին։

</FlowScene>

Գոյություն ունի պայմանի երկու տեսակ՝

- `Oracle`-ը նշում է մեկ հավաստող, հերթական համար և ստուգում։ Ստուգումը կա՛մ `Equals`-ն է, որը համեմատում է բուլյան, տեքստային կամ քանակական արժեք, կա՛մ `QuantityAtMost`-ը, որն ընդունում է սահմանաչափը չգերազանցող քանակ։
- `Within`-ը սահմանում է ժամանակային պատուհան, որը հաշվվում է էսքրոուն բացող բլոկից։ Էսքրոուն կարող է ունենալ առավելագույնը մեկ այդպիսի պայման։

Գործում են հետևյալ կանոնները՝

- Էսքրոուն ունի եզակի ID-ներով 1-ից 64 պայման, որոնցից առնվազն մեկը `Oracle` է։ Այն կարող է պարունակել վկայությունների մինչև 64 հեշ։
- Հերթական համարները սկսվում են 1-ից և բացթողումներ չունեն։ Հավաստողները պետք է գործեն այդ հերթականությամբ։
- Ստուգումը չանցնող արժեքով հավաստումը մերժվում է և ոչինչ չի փոխում։
- Վերջնաժամկետը `expires_at_ms`-ն է կամ `Within` պատուհանի վերջը՝ դրանցից ավելի վաղը։ Դրանից հետո հավաստումները մերժվում են։
- Էսքրոուն ստեղծողը չի կարող չեղարկել կամ փոխել այն։

Այս օրինակում պահեստը հաստատում է առաքումը, այնուհետև տեսուչը հաղորդում է առավելագույնը 8 աստիճան ջերմաստիճան՝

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

Պայմանական էսքրոուն կարող է լինել նաև ատոմար վերջնահաշվարկի մասերից մեկը։ Տե՛ս [Ֆինանսական գործիքներ](/hy/blockchain/financial-instruments.md#settlement)։

## Պայմանագրով կառավարվող արգելափակումներ {#contract-controlled-locks}

Խելացի պայմանագիրը կարող է պահել այնպիսի արգելափակում, որը կարող է տեղաշարժել միայն պայմանագիրը։ Վճարողը ստորագրում է պայմանագրի կանչը, և պայմանագիրը նույն գործարքում ստեղծում է արգելափակումը։ Դրանից հետո ո՛չ վճարողը, ո՛չ ստացողը չեն կարող ուղղակիորեն մաս-մաս դուրս բերել, չեղարկել կամ ժամկետանց դարձնել արգելափակումը. յուրաքանչյուր փոփոխություն պետք է գա նույն տեղակայված պայմանագրից։

Kotodama պայմանագրերն օգտագործում են հետևյալ ֆունկցիաները՝

| Ֆունկցիա | Ազդեցություն |
| --- | --- |
| `ledger::asset_lock::open` | Գումարն արգելափակում է պայմանագրի ընտրած բանալու ներքո։ |
| `ledger::asset_lock::drawdown` | Մնացած գումարի մի մասը կամ ամբողջը վճարում է ստացողին։ |
| `ledger::asset_lock::cancel` | Մնացած գումարը վերադարձնում է վճարողին։ |
| `ledger::asset_lock::expire` | `expires_at_ms`-ից հետո վերադարձնում է մնացած գումարը։ |

`release_until_ms`-ը սահմանում է վերջին պահը, երբ պայմանագիրը կարող է վճարել։ `cancel_not_before_ms`-ը սահմանում է առաջին պահը, երբ այն կարող է չեղարկել։ Երկուսն էլ ֆիքսվում են արգելափակումն ստեղծելիս։ Համապատասխան ISI-ները, օրինակ՝ `OpenControlledAssetLockV1`-ը, մերժվում են, երբ հաշիվը դրանք ուղարկում է պայմանագրի կանչից դուրս։

## Վեճեր {#disputes}

Առևտրային հարթակի էսքրոուն կարող է վեճի փուլ մտնել `Accepted`-ից կամ `PaymentSent`-ից։ Վեճ կարող է բացել միայն գրանցված վաճառողը կամ գնորդը։ Լուծման համար պահանջվում է `CanResolveEscrowDispute`, որը կա՛մ ուղղակիորեն տրամադրված է լուծող հաշվին, կա՛մ ժառանգված է դերի միջոցով։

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

## SDK-ի օգտագործում {#sdk-usage}

SDK-ներն ընդգրկում են ներկառուցված էսքրոուի տարբեր մասեր։ Տվյալների ամբողջական տիպավորված մոդելն ունի Rust-ը։

| SDK | Ինչ օգտագործել | Ընդգրկում |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Էսքրոուի և արգելափակման բոլոր հրահանգները, հարցումները և իրադարձությունները։ |
| [Python](#python-asset-locks) | `TransactionDraft`-ի մեթոդները և կլիենտի `*_and_wait` օժանդակ ֆունկցիաները | Ակտիվների ընդհանուր արգելափակումներ և պայմանական էսքրոու, ինչպես նաև գրառումների հարցումներ։ |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` ֆունկցիաները և `compileKotodamaProgram`-ը `@iroha/iroha-js/kotodama-compiler`-ից | Պայմանական էսքրոու, ակտիվների արգելափակման չեղարկում և էսքրոուի կանչեր Kotodama պայմանագրերի ներսում։ |
| [Kotlin / JVM](#kotlin-and-jvm) | `InstructionTemplate` դասերը `org.hyperledger.iroha.sdk.core.model.instructions`-ում | Առևտրային հարթակի էսքրոու։ |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders`-ը և `IrohaSDK.build*Escrow*` օժանդակ ֆունկցիաները | Առևտրային հարթակի էսքրոու և ակտիվների արգելափակման չեղարկում։ |

Ստորև բերված օրինակները կենտրոնանում են հրահանգների կազմման վրա։ Հաշիվների ֆինանսավորումը, ստորագրությունների կառավարումը և գործարքների ուղարկումը կատարվում են յուրաքանչյուր SDK-ի սովորական ընթացքով։

### Rust SDK {#rust-sdk}

Օգտագործեք Rust SDK-ն, երբ ձեզ անհրաժեշտ է ներկառուցված հնարավորությունների լիարժեք ընդգրկում կամ հարցումների/իրադարձությունների աջակցություն։ Վերը բերված օրինակները `iroha::data_model::isi::escrow`-ով ցույց են տալիս առևտրային հարթակի միջոցների ապաարգելափակումը, ընդհանուր արգելափակումից մասնակի դուրսբերումը, պայմանական ապաարգելափակումը և վեճերի լուծումը։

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

`FindAssetEscrowById`-ին անհրաժեշտ է `CanReadAllLedgerData` թույլտվությունը։ Առանց դրա վաճառողը կամ գնորդն իր սեփական գրառումների համար կարող է օգտագործել `FindAssetEscrowsBySeller`-ը կամ `FindAssetEscrowsByBuyer`-ը։

### Ակտիվների արգելափակումներ Python-ում {#python-asset-locks}

Python SDK-ն ակտիվների ընդհանուր արգելափակումների համար տրամադրում է լիարժեք օժանդակ ֆունկցիաներ։ Օգտագործեք դրանք փուլային վճարումների, ապաարգելափակող հաշվի կողմից մասնակի դուրսբերումների, արգելափակումն ստեղծողի կողմից չեղարկման և ժամկետը լրանալու դեպքում գումարի վերադարձի համար։ Ցանցն ընտրում է կլիենտի կազմաձևումը, իսկ `fee_payment`-ը սահմանում է, թե ով է վճարում միջնորդավճարը։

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

Երկկողմ արգելափակման համար բաց թողեք `release_authority`-ն. այդ դեպքում `drawdown_asset_lock`-ը կարող է ուղարկել ստացող հաշիվը։ Եթե մասնակի դուրսբերման ժամանակ բաց եք թողնում `expected_remaining_amount`-ը, կլիենտը նախ կարդում է գրառումը և օգտագործում դրա ընթացիկ արժեքը։ `cancel_asset_lock_and_wait`-ը միշտ պահանջում է այդ արգումենտը։

Պայմանական էսքրոուի համար օգտագործեք `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` և `expire_conditional_escrow_and_wait`։ Պայմանները կազմեք `iroha_python.settlement`-ի `OracleCondition`-ով և `DeadlineCondition`-ով։

### Kotodama JavaScript-ում և TypeScript-ում {#javascript-and-typescript-kotodama}

JavaScript SDK-ն պայմանական էսքրոուի հրահանգները կազմում է ուղղակիորեն՝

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

`buildExpireConditionalEscrowInstruction`-ը կազմում է վերջնաժամկետից հետո գումարը վերադարձնող հրահանգը, իսկ `buildCancelAssetLockInstruction`-ը չեղարկում է ակտիվի ընդհանուր արգելափակումը։

Առևտրային հարթակի էսքրոուի համար կոմպիլացրեք Kotodama պայմանագիր, որը կանչում է `ledger::escrow`-ն՝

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

Մյուս ֆունկցիաներն են՝ `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` և `resolve_dispute`։ [Ներկառուցված էսքրոուի օրինակն](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) ընդգրկում է առևտրային հարթակի ամբողջ կենսացիկլը։

Կոմպիլյատորը յուրաքանչյուր մուտքի կետի հասանելիության մետատվյալները ստեղծում է դրա գործողություններից, ուստի սկզբնական կոդը հասանելիության հուշումներ չի պարունակում։ Յուրաքանչյուր `kotoage` մուտքի կետ նշում է `authorize(...)` քաղաքականություն։ Մուտքի կետի կանչը չի տրամադրում մատյանի այն թույլտվությունները, որոնք անհրաժեշտ են էսկրոուի յուրաքանչյուր գործողության համար։ Դրանք ստուգվում են առանձին։

### Kotlin և JVM {#kotlin-and-jvm}

Kotlin/JVM SDK-ն ներկառուցված էսքրոուն մոդելավորում է որպես հատուկ հրահանգների ձևանմուշներ։ Յուրաքանչյուր ձևանմուշ վավերացնում է պարտադիր դաշտերը և տրամադրում արգումենտների կանոնիկ քարտեզը, որն օգտագործում է գործարքներ կազմող բաղադրիչը։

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

Android-ում Java-ից կանչողները կարող են օգտագործել Android-ի արտեֆակտի համապատասխան `NativeEscrowInstructions.*` կառուցող մեթոդները։

### Swift և iOS {#swift-and-ios}

Swift SDK-ն էսքրոուի հրահանգները կազմում է որպես Norito JSON բովանդակություն։ Օգտագործեք `NativeEscrowInstructionBuilders`-ն ուղղակիորեն կամ կանչեք համապատասխան `IrohaSDK.build*Escrow*` օժանդակ ֆունկցիան, երբ ձեր հավելվածն արդեն ունի `IrohaSDK`-ի օրինակ։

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

`NativeEscrowInstructionBuilders.cancelAssetLock`-ը չեղարկում է ակտիվի ընդհանուր արգելափակումը։ Վեճերը լուծողի թույլտվության թոքենը հասանելի է որպես `NativeEscrowPermissions.canResolveEscrowDispute`։

## Հարցումներ և իրադարձություններ {#queries-and-events}

Էսքրոուի հարցումներն օգտագործեք կարգավիճակի էջերի, համադրման առաջադրանքների և աջակցության գործիքների համար՝

| Հարցում | Նպատակ | Ով կարող է կատարել |
| --- | --- | --- |
| `FindAssetEscrowById` | Կարդալ մեկ էսքրոու կամ արգելափակում ըստ `EscrowId`-ի։ | `CanReadAllLedgerData` ունեցողը |
| `FindAssetEscrows` | Թվարկել էսքրոուների և արգելափակումների գրառումները։ | `CanReadAllLedgerData` ունեցողը |
| `FindAssetEscrowsByStatus` | Թվարկել գրառումներն ըստ `AssetEscrowStatus`-ի։ | `CanReadAllLedgerData` ունեցողը |
| `FindAssetEscrowsBySeller` | Թվարկել վաճառողի կամ արգելափակումն ստեղծած հաշվի բացած գրառումները։ | Այդ վաճառողը |
| `FindAssetEscrowsByBuyer` | Թվարկել գնորդի ընդունած առևտրային հարթակի էսքրոուները կամ նպատակային հաշվին վճարող արգելափակումներն ու պայմանական էսքրոուները։ | Այդ գնորդը |
| `FindAssetEscrowsByAssetDefinitionV1` | Թվարկել ակտիվի մեկ սահմանում պահող բոլոր էսքրոուները։ | Ակտիվի սահմանման սեփականատերը |

Մինչև `FindAssetEscrowsByAssetDefinitionV1` առաջին հարցումը սեփականատերն ակտիվի այդ սահմանման համար մեկ անգամ ուղարկում է `InitializeAssetEscrowReadScopeV1`։

`EscrowEventFilter`-ը կարող է բաժանորդագրվել էսքրոուների և արգելափակումների իրադարձություններին ըստ էսքրոուի ID-ի, վաճառողի, գնորդի, կարգավիճակի և իրադարձությունների բազմության դիմակի։ Իրադարձությունների ընտանիքը ներառում է `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` և `Resolved`։ Արգելափակումից մասնակի դուրսբերումն արձակում է `Released`։

## Նշումներ շահագործման վերաբերյալ {#operational-notes}

- Մեծ հաշիվ-ապրանքագրերը, զրույցների պատմությունները, վճիռները կամ աուդիտի փաթեթները պահեք էսքրոուի գրառումից դուրս և դրանց հեշերը կցեք որպես վկայություն։
- Հավելվածներում օգտագործեք `EscrowId`-ի կայուն ածանցում, որպեսզի կրկնափորձերը չկարողանան նույն առաջարկի համար կրկնօրինակ էսքրոուներ ստեղծել։
- `CanResolveEscrowDispute`-ը տրամադրեք միայն այն հաշիվներին կամ դերերին, որոնք վարում են վեճերի լուծման գործընթացը։
- Արտաշղթայական վճարման ստուգումը համարեք հավելվածի քաղաքականության մաս։ Iroha-ն գրանցում է պահառությունը և կենսացիկլի անցումները. այն ինքնուրույն չի ստուգում ֆիատ արժույթով կամ արտաքին վճարային համակարգերով կատարված վճարումները։
