---
translation_locale: ba
translation_source: /blockchain/escrow.md
translation_source_hash: 6098908ecd247e630a7b71014bf8b305ec5ca5b5db569658ce39a4bae1c95cac
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Протоколға индерелгән актив эскроуы {#native-asset-escrow}

Native escrow — һанлы активтар өсөн ledger идара иткән һаҡлау механизмы. Активтарҙы ҡушымтаға ҡараған иҫәпкә ебәреп, уны һаҡлау өсөн ҡушымта кодына таяныу урынына, escrow ISIs ҡиммәтте детерминистик протокол һаҡлау иҫәбенә күсерә һәм escrow-ҙың йәшәү циклын донъя торошонда теркәй.

Реестрҙа күренеп торған йәшәү циклы торошо кәрәк булған баҙар иҫәп-хисабы, Aitai стилендәге сылбырҙан тыш түләүҙәрҙе координациялау, этаплы бикләүҙәр һәм раҫлаусыға бәйле шартлы тапшырыуҙар өсөн протоколға индерелгән эскроуҙы ҡулланығыҙ.

## Концепциялар {#concepts}

|Концепция |Тасуирлау |
| --- | --- |
|`EscrowId` |Саҡырыусы һайлаған, хешты үҙ эсенә алған идентификатор. Ул бөтә эскроу яҙмалары араһында ҡабатланмаҫ булырға тейеш. |
|`AssetEscrowRecord` |Транспарентлы һанлы активтар иҫәбенә һаҡланыу йәки бикләү. |
|Һаҡлыҡ иҫәбе |ID, ID һәм активтар билдәләмәһенән алынған детерминистик протокол иҫәбенә. |
| Дәлил хэштары | Дәлил хэштары иҫәп-фактураларҙы, суд ҡарарҙарын, хәбәрҙәрҙе, һаҡлау манифесттарын йәки сылбырҙан тыш башҡа дәлилдәрҙе билдәләй ала. Дәлилдең мәғлүмәт йөгө үҙе эскроу яҙмаһында һаҡланмай. |

Транспарентлы яҙмаларҙа һатыусы, факультатив һатып алыусы, активтар билдәләмәһе, дөйөм сумма, һаҡ аҫтында тотоу иҫәбенең торошо, ғүмер циклы, тәртибе төрө, ҡалған сумма, ирекле сығарыу хоҡуғы, ирекле ваҡыттың тамамланыуы мөһерҙәре, иҫбатлау хэштәре, ваҡыт мөһәрҙәре һәм ирекле хәл итеү мәғлүмәттәре бар.

Һаҡ аҫты суммалары позитив һанлы актив күләме булырға тейеш һәм активтар билдәләмәһенең һанлы спецификацияһына тап килергә тейеш. Һаҡ аҫтын йәки бикләү әүҙем булһа, дөйөм активтар күсереүҙәре һаҡлыҡ иҫәбенә сыға алмай; һаҡлыҡтан сығыу юлдары түбәндә һүрәтләнгән һаҡ аҫты ISIs булып тора.

## Баҙарҙағы банкротлыҡ {#marketplace-escrow}

Баҙарҙа һаҡланыу системаһы сылбырҙағы активтарҙы түләү йәки тапшырыу эш аҙымынан ситтә сығарыуҙы координациялай.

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

|ISI |Уны кем тапшыра ?|Һөҙөмтә |
| --- | --- | --- |
|`OpenAssetEscrow` |Һатыусы |Протокол һаҡ аҫтында һатыусының һанлы активын бикләй һәм `Open` баҙарҙа рекорд булдыра. |
|`AcceptAssetEscrow` |Сатып алыусы |Һатып алыусыны теркәп, `Open` менән `Accepted` күсерә. Сатыусы үҙенең депозитын ала алмай. |
|`MarkEscrowPaymentSent` |Ҡабул ителгән һатып алыусы |`Accepted` -ға күсә `PaymentSent` һатып алыусы селтәрҙән тыш түләү ебәргәндән һуң. |
|`ReleaseAssetEscrow` |Һатыусы |`PaymentSent` менән `Released` күсерә һәм һатып алыусыға тотош суммаһын тапшыра. |
|`CancelAssetEscrow` |Һатыусы |`Open` йәки `Accepted`-ны `Cancelled`-гә күсерә һәм һатыусыға түләү билдәләнмәйенсә кире ҡайтара. |
|`OpenEscrowDispute` |Һатыусы йәки ҡабул ителгән һатып алыусы |`Accepted` йәки `PaymentSent`-ны `Disputed`-ға күсерә һәм иҫбатлау хештарын ҡуша. |
|`ResolveEscrowDispute` |`CanResolveEscrowDispute` менән иҫәп|`Disputed` менән `Resolved` күсә һәм сумманы һатып алыусы менән һатыусы араһында бүленә. |

Низағдарҙы хәл итеү күләме кире түгел, ә `buyer_amount + seller_amount` депозит суммаһына тиң булырға тейеш. Һөнәрле этаптар рөхсәт ителә, әммә бөтә бүленеше ябыҡ балансты иҫәпкә алырға тейеш.

### Rust Миҫал {#rust-example}

Был миҫал һатыусы һәм һатып алыусы иҫәбтәре бар тип фаразлай, активтың билдәләмәһе һанлы булып теркәлгән, ә һатыусының балансы етерлек.

```rust
use iroha::{
    client::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));

    seller_client.submit_blocking(OpenAssetEscrow::with_evidence_hashes(
        escrow_id,
        asset_definition_id,
        Numeric::from(40_u64),
        vec![Hash::new("invoice:2026-001")],
    ))?;

    buyer_client.submit_blocking(AcceptAssetEscrow::new(escrow_id))?;
    buyer_client.submit_blocking(MarkEscrowPaymentSent::new(escrow_id))?;
    seller_client.submit_blocking(ReleaseAssetEscrow::new(escrow_id))?;

    let record = seller_client.query_single(FindAssetEscrowById::new(escrow_id))?;
    assert_eq!(record.status, AssetEscrowStatus::Released);
    assert_eq!(record.remaining_amount, Numeric::zero());

    Ok(())
}
```

## Дөйөм активтар бикләүҙәре {#generic-asset-locks}

Активтар бикләүҙәре бер үк һаҡланыу яҙмаһы тибын ҡуллана, әммә улар һатып алыусы-һатыусы тәҡдимдәре түгел. Улар тәғәйенләнештәге иҫәп өсөн аҡсаны бикләй һәм аҡсаны алыу өсөн айырым сығарыу органы талап ителә.

|ISI |Уны кем тапшыра ?|Һөҙөмтә |
| --- | --- | --- |
|`OpenAssetLock` |Сығанаҡ иҫәбе |Яҡшы сумманы бикләй, тәғәйенләнешен рекордлы һатып алыусы итеп теркәп ҡуя һәм статусын `Locked` тип билдәләй. |
|`DrawdownAssetLock` |Азат итеү вәкәләте йәки тәғәйенләнеше, әгәр иреккә сығарыу вәкәләттәре билдәләнмәгән |Ҡалған һаҡлыҡтың бер өлөшөн йәки бөтәһен дә билдәләнгән урынға күсерә. |
|`CancelAssetLock` |Ҡоҙаҡты асыу |Актив бикләүҙе юҡҡа сығара һәм ҡалған сумманы асыусыға ҡайтарып бирә. |
|`ExpireAssetLock` |Ваҡыт үткәндән һуң ниндәй ҙә булһа транзакция органы |Үткәндә `expires_at_ms` менән бикләнгән сумма юҡҡа сыға һәм ҡалған сумманы асыусыға ҡайтарыла. |

`DrawdownAssetLock` `Locked` иҫәбен һаҡлай, ә күпмедер сумма тороп ҡала. Ҡалған сумма нулға еткәндә, статус `DrawnDown` булып китә һәм иҫәп ябыла.

```rust
use iroha::{
    client::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, ExpireAssetLock, OpenAssetLock},
        prelude::*,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_close_asset_locks(
    opener_client: &Client,
    destination_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let trusted_lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));

    opener_client.submit_blocking(OpenAssetLock::with_options(
        trusted_lock_id,
        asset_definition_id.clone(),
        destination.clone(),
        Numeric::from(40_u64),
        Some(release_authority),
        None,
        vec![Hash::new("milestone-plan-v1")],
    ))?;

    release_authority_client.submit_blocking(DrawdownAssetLock::new(
        trusted_lock_id,
        Numeric::from(15_u64),
    ))?;

    let partially_drawn =
        opener_client.query_single(FindAssetEscrowById::new(trusted_lock_id))?;
    assert_eq!(partially_drawn.status, AssetEscrowStatus::Locked);
    assert_eq!(partially_drawn.remaining_amount, Numeric::from(25_u64));

    opener_client.submit_blocking(CancelAssetLock::new(trusted_lock_id))?;
    let cancelled = opener_client.query_single(FindAssetEscrowById::new(trusted_lock_id))?;
    assert_eq!(cancelled.status, AssetEscrowStatus::Cancelled);

    let expiring_lock_id = EscrowId::new(Hash::new("docs-asset-lock-expiring"));
    opener_client.submit_blocking(OpenAssetLock::with_options(
        expiring_lock_id,
        asset_definition_id,
        destination,
        Numeric::from(10_u64),
        None,
        Some(0),
        Vec::new(),
    ))?;

    destination_client.submit_blocking(ExpireAssetLock::new(expiring_lock_id))?;
    let expired = opener_client.query_single(FindAssetEscrowById::new(expiring_lock_id))?;
    assert_eq!(expired.status, AssetEscrowStatus::Expired);

    Ok(())
}
```

Python әлеге ваҡытта дөйөм бикләүҙәр өсөн юғары кимәлдәге ярҙамсы функцияларҙы тәҡдим итә: `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock` һәм `expire_asset_lock`. Python-дан баҙар һәм шартлы эскроу өсөн SDK-ның JSON аша айланып үтеү мөмкинлеге ярҙамында каноник `InstructionBox` JSON ҡулланығыҙ йәки эскроу өсөн тулы хоҡуҡлы төҙөүселәр тәҡдим иткән SDK аша тапшырығыҙ.

## Низағтар {#disputes}

Баҙарҙа ышаныслы депозит бәхәскә инә ала: `Accepted` йәки `PaymentSent`. Тик теркәлгән һатыусы йәки һатып алыусы ғына бәхәсте асырға мөмкин. `CanResolveEscrowDispute`, йәки туранан-тура хәл итеүсе иҫәбенә бирелгән йәки роль аша мираҫ итеп алынған.

```rust
use iroha::{
    client::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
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
    admin_client.submit_blocking(Grant::account_permission(
        Permission::from(CanResolveEscrowDispute),
        court,
    ))?;

    buyer_client.submit_blocking(OpenEscrowDispute::with_evidence_hashes(
        escrow_id,
        vec![Hash::new("buyer-payment-receipt")],
    ))?;

    court_client.submit_blocking(ResolveEscrowDispute::with_evidence_hashes(
        escrow_id,
        Numeric::from(30_u64),
        Numeric::from(10_u64),
        vec![Hash::new("court-judgement-001")],
    ))?;

    let record = admin_client.query_single(FindAssetEscrowById::new(escrow_id))?;
    assert_eq!(record.status, AssetEscrowStatus::Resolved);
    assert_eq!(
        record.resolution.as_ref().map(|resolution| resolution.buyer_amount.clone()),
        Some(Numeric::from(30_u64)),
    );

    Ok(())
}
```

## Шартлы эскроу {#conditional-escrow}

Шартлы эскроу һанлы активты файҙа алыусы өсөн бикләй һәм уны бөтә шарттар ҙа тәртип буйынса үтәлгәндән һуң ғына тапшыра. Һәр шартта раҫлаусы иҫәп, реестр баһалай торған предикат (`Equals` — типлы ҡиммәткә тиңлек, йәки `QuantityAtMost` — билдәле сиктән артмау) һәм уның берҙән башланған тәртип һаны күрһәтелә. Факультатив реестр ваҡыты тәҙрәһе бөтә раҫлауҙарҙы сикләй.

|ISI |Саҡырыусы |Һөҙөмтә |
| --- | --- | --- |
|`OpenConditionalEscrow` |Асыусы |Сумманы үҙгәрмәҫ шарттар һәм абсолют тамамланыу ваҡыты менән протокол һаҡлауында бикләй. |
|`AttestEscrowCondition` |Шартты раҫлаусы |Киләһе шарт өсөн `Bool`, `Text` йәки `Quantity` ҡиммәтен бирә. Һуңғы шарт үтәлгәс, эскроу файҙа алыусыға тапшырыла. |
|`ExpireConditionalEscrow` |Теләһә ҡайһы иҫәп |Эскроу тапшырылмаған булһа, тамамланыу ваҡыты үткәс, сумманы асыусыға кире ҡайтара. |

## SDK Ҡулланыу {#sdk-usage}

Эскроу ярҙамы SDKs буйынса төрлөсә тәҡдим ителә. Rust-та каноник типлы мәғлүмәттәр моделе бар. Python әлеге ваҡытта дөйөм актив бикләү ярҙамсыларын тәҡдим итә. JavaScript һәм TypeScript Kotodama эскроу хост саҡырыуҙарын ҡуллана. Kotlin/JVM һәм Swift баҙар эскроуы өсөн типлы файҙалы йөк төҙөүселәрен бирә.

|SDK |Был өҫкө йөҙөн ҡулланығыҙ.|Күләмдәре |
| --- | --- | --- |
| [Rust](#rust-sdk) |`iroha::data_model::isi::escrow` |Баҙар эскроуы, дөйөм бикләүҙәр, шартлы эскроу, һорауҙар һәм ваҡиғалар. |
| [Python](#python-asset-locks) |`Instruction.open_asset_lock`, `TransactionDraft.open_asset_lock` һәм клиенттың `*_and_wait` ярҙамсылары |Дөйөм актив бикләүҙәре. Баҙар һәм шартлы эскроу ярҙамсылары әлегә тулы хоҡуҡлы Python методтары түгел. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) |`compileKotodamaProgram` от `@iroha/iroha-js/kotodama-compiler` |Kotodama килешеүҙәр эсендә эскроу хостинг саҡырыуҙар. |
| [Kotlin / JVM](#kotlin-and-jvm) |`org.hyperledger.iroha.sdk.core.model.instructions` эсендәге `InstructionTemplate` кластары |Баҙар эскроуы өсөн махсус инструкция ҡалыптары. |
| [Swift / iOS](#swift-and-ios) |`NativeEscrowInstructionBuilders` һәм `IrohaSDK.build*Escrow*` ярҙамсылары |Баҙар эскроуы өсөн Norito JSON инструкция файҙалы йөктәре. |

Төмәндәге миҫалдар инструкция төҙөүгә йүнәлтелгән. иҫәпкә финанслау, ҡултамғалар менән идара итеү һәм транзакцияларҙы тапшырыу һәр SDK өсөн нормаль ағымды күҙәтә.

### Rust SDK {#rust-sdk}

Протоколға индерелгән мөмкинлектәрҙе тулыһынса ҡулланыу йәки һорау/ваҡиға ярҙамы кәрәк булғанда Rust SDK ҡулланығыҙ. Юғарыла килтерелгән миҫалдар `iroha::data_model::isi::escrow` ярҙамында баҙар эскроуын тапшырыуҙы, дөйөм бикләүҙән сумма алыуҙы һәм бәхәсте хәл итеүҙе күрһәтә.

```rust
use iroha::{
    client::Client,
    data_model::{isi::escrow::OpenAssetEscrow, prelude::*},
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit_blocking(OpenAssetEscrow::new(
        escrow_id,
        asset_definition_id,
        Numeric::from(10_u64),
    ))?;

    client.query_single(FindAssetEscrowById::new(escrow_id))
}
```

### Python Яҡшылыҡ ҡағиҙәләре {#python-asset-locks}

Python SDK беренсе класлы ярҙамсыларҙы дөйөм активтарҙы бикләү өсөн асыҡлай. Уларҙы йылъяҙма түләүҙәр, иреккә сығарыу органы ярҙамында түләтеүҙәр, асыусының аннулированиеһы һәм ваҡыты тамамланған аҡсаны ҡайтарыу өсөн файҙаланыу.

```python
client.open_asset_lock_and_wait(
    chain_id="dev-chain",
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_704_000_000_000,
)

client.drawdown_asset_lock_and_wait(
    chain_id="dev-chain",
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
)

client.expire_asset_lock_and_wait(
    chain_id="dev-chain",
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
)
```

Ике яҡлы бикләү өсөн `release_authority` ҡалдырығыҙ; киләсәктең иҫәбенә `drawdown_asset_lock` тапшырырға мөмкин.

### JavaScript һәм TypeScript Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK әлеге ваҡытта туранан-тура урындағы эскроу транзакция төҙөүселәрҙе асыҡламай. Kotodama килешеүҙәрен урынлаштырыусы JavaScript йәки TypeScript ҡушымталары өсөн, Kotodama компиляторы менән экстроу хостинг саҡырыуҙарын төҙөгеҙ.

Компилятор һәр инеү нөктәһенең инеү метамәғлүмәттәрен уның операцияларынан булдыра, шуға күрә сығанаҡ кодта инеү күрһәткестәре юҡ. Һәр `kotoage` инеү нөктәһе `authorize(...)` сәйәсәтен атай. Инеү нөктәһен саҡырыу һәр эскроу операцияһына кәрәкле реестр рөхсәттәрен бирмәй; улар айырым тикшерелә.

```js
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = `seiyaku MarketplaceEscrow {
    permission OpenEscrow;

    kotoage fn open(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(OpenEscrow) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
`

const compiled = await compileKotodamaProgram(source, {
  sourceName: 'escrow.ko',
})

if (!compiled.ok) {
  throw new Error(JSON.stringify(compiled.diagnostics, null, 2))
}
```

Баҙарҙың башҡа саҡырыуҙары: `ledger::escrow::accept(offer: offer)`, `ledger::escrow::mark_payment_sent(offer: offer)`, `ledger::escrow::release(offer: offer)`, `ledger::escrow::cancel(offer: offer)`, `ledger::escrow::open_dispute(offer: offer)` һәм `ledger::escrow::resolve_dispute(offer: offer, buyer_amount: buyer_amount, seller_amount: seller_amount)`. `open_offer`, `open_dispute` һәм `resolve_dispute` шулай уҡ Norito менән кодланған иҫбатлау хештары булған мотлаҡ булмаған `evidence` аргументын ҡабул итә. Һәр саҡырыу тап килгән баҙар ISI инструкцияһын сиратҡа ҡуя, ә өҫтә тасуирланған йәшәү циклы ҡағиҙәләре үҙгәрешһеҙ ҡулланыла.

### Kotlin һәм JVM {#kotlin-and-jvm}

Kotlin/JVM SDK үҙенсәлекле эскроу моделдәрен ҡулайлаштырылған инструкция өлгөләре. Һәр өлгө талап ителгән ҡырҙарҙы раҫлай һәм транзакция төҙөүсе ҡулланған каноник аргумент картаһын аса.

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val open = OpenAssetEscrowInstruction(
    escrowId = "escrow-hash",
    assetDefinition = "xor#wonderland",
    amount = "42.5",
    evidenceHashes = listOf("invoice-hash"),
)
val accept = AcceptAssetEscrowInstruction("escrow-hash")
val paid = MarkEscrowPaymentSentInstruction("escrow-hash")
val release = ReleaseAssetEscrowInstruction("escrow-hash")
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = "escrow-hash",
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("judgement-hash"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

### Swift һәм iOS {#swift-and-ios}

Ҡоролтай Swift SDK конфиденциаль йөкләмәләр төҙөй Norito JSON файҙалы йөкләмәләр. `NativeEscrowInstructionBuilders` туранан-тура, йәки эквивалент `IrohaSDK.build*Escrow*` ярҙамсы, әгәр һеҙҙең ҡушымтаһы инде бар `IrohaSDK` миҫал.

```swift
import IrohaSwift

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: "escrow-hash",
    assetDefinition: "xor#wonderland",
    amount: "42.5",
    evidenceHashes: ["invoice-hash"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: "escrow-hash"
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: "escrow-hash"
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: "escrow-hash"
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: "escrow-hash",
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["judgement-hash"]
)
```

Бәхәсте хәл итеүсе рөхсәт токены `NativeEscrowPermissions.canResolveEscrowDispute` булараҡ ҡулланыуға әҙер.

## Һорауҙар һәм ваҡиғалар {#queries-and-events}

Статус биттәренә, яраштырыу эштәренә һәм ярҙам инструменттарына эскроу һорауҙарын ҡулланығыҙ:

|Һорау |Маҡсат |
| --- | --- |
|`FindAssetEscrowById` |`EscrowId` менән бер үтә күренмәле депозит йәки йоҙаҡ уҡығыҙ. |
|`FindAssetEscrows` |Прозрачный депозит һәм бикләү яҙмалары исемлеге. |
|`FindAssetEscrowsBySeller` |Һатыусы йәки йоҙаҡты асыусы тарафынан асылған яҙмаларҙы исемлеккә килтерегеҙ. |
| `FindAssetEscrowsByBuyer` | Һатып алыусы ҡабул иткән баҙар эскроуларын йәки билдәле алыусыға йүнәлтелгән бикләүҙәрҙе исемлеккә сығарығыҙ. |
|`FindAssetEscrowsByStatus` |`AssetEscrowStatus` иҫәбен алыу. |

`EscrowEventFilter` үтә күренмәле протокол эскроуы һәм бикләү ваҡиғаларына эскроу идентификаторы, һатыусы, һатып алыусы, статус һәм ваҡиғалар йыйылмаһы битлеге буйынса яҙыла ала. Ваҡиғалар ғаиләһенә `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed` һәм `Resolved` инә.

## Оператив иҫкәрмәләр {#operational-notes}

- Оло счеттарҙы, яҙмаларҙы, ҡарарҙарҙы йәки аудиторҙар төркөмдәрен һаҡлағыҙ һәм уларҙы иҫбатлау сифатында беркетегеҙ.
- Ҡабул итеүҙәрҙә тотороҡло `EscrowId` сығарылышын ҡулланыу, шуға күрә ҡабаттан һынауҙар бер үк тәҡдим өсөн икеләтә гарантиялар булдыра алмаясаҡ.
- `CanResolveEscrowDispute` бары тик бәхәсле процесты үҙләштереүсе иҫәптәргә йәки ролдәргә генә бирелә.
- Сылбырҙан тыш түләүҙәр менән тикшереүҙе ғариза сәйәсәте итеп ҡабул итегеҙ. Iroha һаҡланыу һәм йәшәү циклы күсештәрен теркәп бара; ул үҙенән-үҙе фиат йәки тышҡы түләү рельстарын тикшермәй.
