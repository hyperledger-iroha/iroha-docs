---
translation_locale: kk
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Активтерге арналған кіріктірілген эскроу {#native-asset-escrow}

Кіріктірілген эскроу — сандық активтерге арналған, тізілім басқаратын кастодиандық сақтау механизмі. Активтерді қолданбаға тиесілі аккаунтқа жіберіп, сол аккаунтты қорғауды қолданба кодына сеніп тапсырудың орнына, эскроу ISI нұсқаулары құндылықты протоколдың детерминистік кастодиандық аккаунтына көшіреді және эскроудың өмірлік циклін жаһандық күйге жазады.

Кіріктірілген эскроуды маркетплейс есеп айырысуы, Aitai үлгісіндегі блокчейннен тыс төлемдерді үйлестіру, жұмыс кезеңдері бойынша құлыптар және аталған аккаунттар шарттардың орындалғанын растағанда босатылатын төлемдер үшін пайдаланыңыз. Әрбір жазба — жалпыға ашық тізілім күйі.

## Негізгі ұғымдар {#concepts}

| Ұғым | Сипаттамасы |
| --- | --- |
| `EscrowId` | Шақырушы таңдаған, хэшті орайтын идентификатор. Ол желідегі барлық эскроу мен құлып арасында бірегей болуы тиіс. |
| `AssetEscrowRecord` | Бір эскроу немесе құлып жазбасы. Оның түрі — `Marketplace`, `Lock` немесе `Conditional`. |
| Кастодиандық аккаунт | Желі ID-інен, эскроу ID-інен және актив анықтамасынан шығарылатын детерминистік протокол аккаунты. Оның кілті ешкімде жоқ. |
| Дәлел хэштері | Дәлел хэштері шот-фактураларды, шешімдерді, хабарларды, сақтау манифестерін немесе блокчейннен тыс басқа дәлелдерді көрсете алады. Дәлелдің мазмұны эскроу жазбасында сақталмайды. |

Жазбаларда сатушы, сатып алушы (болса), актив анықтамасы, жалпы сома, кастодиандық аккаунт, өмірлік цикл мәртебесі, әрекет түрі, қалған сома, босату құқығы бар аккаунт (болса), мерзімі өтетін уақыт (болса), дәлел хэштері, шарттар, уақыт белгілері және дауды шешу мәліметтері (болса) көрсетіледі.

Эскроу сомалары активтің оң сандық мөлшері болуы және актив анықтамасының сандық сипаттамасына сәйкес келуі тиіс. Эскроу немесе құлып белсенді болғанда, кәдімгі актив аударымдары кастодиандық аккаунттан қаражат шығара алмайды; одан шығу жолдары — төменде сипатталған эскроу ISI нұсқаулары. Белсенді эскроу пайдаланып тұрған актив анықтамасын тіркеуден шығаруға болмайды.

## Маркетплейс эскроуы {#marketplace-escrow}

Маркетплейс эскроуы блокчейндегі активті босатуды блокчейннен тыс төлем немесе жеткізу процесімен үйлестіреді.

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

| ISI | Кім жібереді | Әсері |
| --- | --- | --- |
| `OpenAssetEscrow` | Сатушы | Сатушының сандық активін протоколдық кастодиандық сақтауда құлыптап, `Open` күйіндегі маркетплейс жазбасын жасайды. |
| `AcceptAssetEscrow` | Сатып алушы | Сатып алушыны жазып, `Open` күйін `Accepted` күйіне ауыстырады. Сатушы өз эскроуын қабылдай алмайды. |
| `MarkEscrowPaymentSent` | Қабылданған сатып алушы | Сатып алушы блокчейннен тыс төлемді жібергеннен кейін `Accepted` күйін `PaymentSent` күйіне ауыстырады. |
| `ReleaseAssetEscrow` | Сатушы | `PaymentSent` күйін `Released` күйіне ауыстырып, эскроудағы бүкіл соманы сатып алушыға аударады. |
| `CancelAssetEscrow` | Сатушы | Төлем белгіленгенге дейін `Open` немесе `Accepted` күйін `Cancelled` күйіне ауыстырып, қаражатты сатушыға қайтарады. |
| `OpenEscrowDispute` | Сатушы немесе қабылданған сатып алушы | `Accepted` немесе `PaymentSent` күйін `Disputed` күйіне ауыстырып, дәлел хэштерін қосады. |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` рұқсаты бар аккаунт | `Disputed` күйін `Resolved` күйіне ауыстырып, соманы сатып алушы мен сатушы арасында бөледі. |

Дауды шешу сомалары теріс болмауы, ал `buyer_amount + seller_amount` эскроу сомасына тең болуы тиіс. Мәні нөлге тең бөліктерге рұқсат етіледі, бірақ бөлу құлыпталған балансты толық қамтуы керек.

### Rust мысалы {#rust-example}

Бұл мысалда сатушы мен сатып алушының аккаунттары бұрыннан бар, актив анықтамасы сандық түрде тіркелген және сатушының балансы жеткілікті деп есептеледі. Әр аккаунт өз транзакциясының комиссиясын өзі төлейді. `submit` транзакция түпкілікті болғаннан кейін аяқталады.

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

Нәтижені оқу үшін [Сұраулар және оқиғалар](#queries-and-events) бөлімін қараңыз.

## Активтердің жалпылама құлыптары {#generic-asset-locks}

Актив құлыптары сол кастодиандық жазба түрін пайдаланады, бірақ олар сатып алушы мен сатушы арасындағы ұсыныс емес. Олар қаражатты мақсатты аккаунт үшін құлыптайды және қаражатты ішінара төлеуге босату құқығы бар бөлек аккаунтты талап ете алады.

| ISI | Кім жібереді | Әсері |
| --- | --- | --- |
| `OpenAssetLock` | Бастапқы аккаунт | Оң соманы құлыптап, мақсатты аккаунтты жазбадағы сатып алушы ретінде жазады және мәртебені `Locked` етіп орнатады. |
| `DrawdownAssetLock` | Босату құқығы бар аккаунт немесе ол көрсетілмесе, мақсатты аккаунт | Сақтаудағы қалған соманың бір бөлігін немесе бәрін мақсатты аккаунтқа аударады. |
| `CancelAssetLock` | Құлыпты жасаған аккаунт | Белсенді құлыптың күшін жойып, қалған соманы сол аккаунтқа қайтарады. |
| `ExpireAssetLock` | Соңғы мерзімнен кейін транзакцияның кез келген уәкілетті аккаунты | Блок уақыты `expires_at_ms` мәніне жеткенде құлыптың мерзімін аяқтап, қалған соманы құлыпты жасаған аккаунтқа қайтарады. `expires_at_ms` мәні жоқ құлыптың мерзімі өте алмайды. |

`DrawdownAssetLock` пен `CancelAssetLock` нұсқауларының екеуінде де қол қоюшы күтетін қалған сома беріледі. Басқа транзакция құлыпты бұрын өзгертсе, сомалар сәйкес келмейді де, нұсқау қатемен аяқталады. Сондықтан қайталау әрекеті екі рет төлеуге әкелмейді.

Белгілі бір сома қалып тұрғанда, `DrawdownAssetLock` жазбаны `Locked` күйінде ұстайды. Қалған сома нөлге жеткенде, мәртебе `DrawnDown` болып өзгереді және жазба жабылады.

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

Соңғы мерзімі бар құлыпты жасағанда `Some(expires_at_ms)` беріңіз. Сол уақыттан кейін кез келген аккаунт `ExpireAssetLock::new(lock_id)` жібере алады.

## Шартты эскроу {#conditional-escrow}

Шартты эскроу аттестаттаушылар деп аталатын белгіленген аккаунттар шарттар тізімін растағанша қаражатты құлыптап қояды. Қаражатты ешбір тарап қолмен босатуы қажет емес: соңғы сәйкес аттестация бүкіл соманы бенефициарға төлейді.

| ISI | Кім жібереді | Әсері |
| --- | --- | --- |
| `OpenConditionalEscrow` | Бастапқы аккаунт | Оң соманы құлыптап, бенефициарды, шарттарды және мерзім уақытын жазады. Мәртебесі — `Locked`. |
| `AttestEscrowCondition` | Шартта аталған аттестаттаушы | Келесі шарттың мәнін жазады. Соңғы шарт бүкіл соманы бенефициарға босатып, `Released` мәртебесін орнатады. |
| `ExpireConditionalEscrow` | Соңғы мерзімнен кейін транзакцияның кез келген уәкілетті аккаунты | Бүкіл соманы эскроуды жасаған аккаунтқа қайтарып, `Expired` мәртебесін орнатады. |

<FlowScene name="conditionalEscrow">

1. Эскроуды жасаған аккаунт қаражатты ешкім қол қоя алмайтын кастодиандық аккаунтта құлыптайды.
2. Әр аттестаттаушы өз шартын ретімен растайды.
3. Соңғы растау бүкіл соманы бенефициарға төлейді.
4. Соңғы мерзім бұрын өтіп кетсе, эскроуды жасаған аккаунтқа қайтаруды кез келген адам іске қоса алады.

</FlowScene>

Шарттың екі түрі бар:

- `Oracle` бір аттестаттаушыны, реттік нөмірді және тексеруді атайды. Тексеру — логикалық, мәтіндік немесе сандық мөлшер мәнін салыстыратын `Equals` немесе белгілі бір шектен аспайтын мөлшерді қабылдайтын `QuantityAtMost`.
- `Within` эскроу жасалған блоктан есептелетін уақыт аралығын белгілейді. Эскроуда ең көбі біреуі болуы мүмкін.

Мына ережелер қолданылады:

- Эскроуда ID мәндері бірегей 1-ден 64-ке дейін шарт болады және олардың кемінде біреуі — `Oracle`. Онда 64-ке дейін дәлел хэші болуы мүмкін.
- Реттік нөмірлер 1-ден басталады және үзіліссіз жүреді. Аттестаттаушылар осы ретпен әрекет етуі тиіс.
- Мәні тексеруден өтпеген аттестация қабылданбайды және ештеңені өзгертпейді.
- Соңғы мерзім — `expires_at_ms` немесе `Within` аралығының соңы, қайсысы ертерек болса, сол. Одан кейін аттестациялар қабылданбайды.
- Эскроуды жасаған аккаунт оның күшін жоя алмайды және оны өзгерте алмайды.

Бұл мысалда қойма жеткізуді растайды, содан кейін инспектор 8 градустан аспайтын температураны хабарлайды:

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

Шартты эскроу атомарлық есеп айырысудың бір бөлігі де бола алады. [Қаржы құралдары](/kk/blockchain/financial-instruments.md#settlement) бетін қараңыз.

## Келісімшарт басқаратын құлыптар {#contract-controlled-locks}

Смарт-келісімшарт тек өзі ғана қозғай алатын құлыпты ұстай алады. Төлеуші келісімшартты шақыруға қол қояды, ал келісімшарт құлыпты сол транзакцияда жасайды. Содан кейін төлеуші де, алушы жақ та құлыптан тікелей қаражат ала алмайды, оның күшін жоя алмайды немесе мерзімін аяқтай алмайды: әрбір өзгеріс орналастырылған сол келісімшарттан келуі тиіс.

Kotodama келісімшарттары мына функцияларды пайдаланады:

| Функция | Әсері |
| --- | --- |
| `ledger::asset_lock::open` | Келісімшарт таңдаған кілтпен соманы құлыптайды. |
| `ledger::asset_lock::drawdown` | Қалған соманың бір бөлігін немесе бәрін алушы аккаунтқа төлейді. |
| `ledger::asset_lock::cancel` | Қалған соманы төлеушіге қайтарады. |
| `ledger::asset_lock::expire` | `expires_at_ms` уақытынан кейін қалған соманы қайтарады. |

`release_until_ms` келісімшарт қаражатты төлей алатын соңғы уақытты белгілейді. `cancel_not_before_ms` ол күшін жоя алатын алғашқы уақытты белгілейді. Екеуі де құлып жасалғанда бекітіледі. Аккаунт `OpenControlledAssetLockV1` сияқты сәйкес ISI нұсқауларын келісімшартты шақырудан тыс жіберсе, олар қабылданбайды.

## Даулар {#disputes}

Маркетплейс эскроуы дауға `Accepted` немесе `PaymentSent` күйінен өте алады. Дауды тек жазбадағы сатушы немесе сатып алушы аша алады. Шешу үшін `CanResolveEscrowDispute` рұқсаты қажет; ол шешуші аккаунтқа тікелей берілуі немесе рөл арқылы алынуы мүмкін.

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

## SDK пайдалану {#sdk-usage}

SDK кіріктірілген эскроудың әртүрлі бөліктерін қамтиды. Толық типтелген деректер моделі Rust тілінде бар.

| SDK | Пайдаланылатын интерфейс | Ауқымы |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Эскроу мен құлыпқа қатысты барлық нұсқау, сұрау және оқиға. |
| [Python](#python-asset-locks) | `TransactionDraft` әдістері және клиенттің `*_and_wait` көмекші құралдары | Жалпылама актив құлыптары мен шартты эскроу, сондай-ақ жазбаларды сұрау. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` функциялары және `@iroha/iroha-js/kotodama-compiler` пакетіндегі `compileKotodamaProgram` | Шартты эскроу, актив құлпының күшін жою және Kotodama келісімшарттарының ішіндегі эскроу шақырулары. |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` ішіндегі `InstructionTemplate` кластары | Маркетплейс эскроуы. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` және `IrohaSDK.build*Escrow*` көмекші құралдары | Маркетплейс эскроуы және актив құлпының күшін жою. |

Төмендегі мысалдар нұсқауларды құрастыруға арналған. Аккаунтты қаржыландыру, қолтаңбаларды басқару және транзакцияны жіберу әр SDK құралының әдеттегі тәртібімен орындалады.

### Rust SDK {#rust-sdk}

Кіріктірілген мүмкіндіктердің толық жиыны немесе сұраулар мен оқиғаларды қолдау қажет болса, Rust SDK пайдаланыңыз. Жоғарыдағы мысалдар `iroha::data_model::isi::escrow` арқылы маркетплейсте қаражатты босатуды, жалпы құлыптан ішінара төлеуді, шартты босатуды және дауды шешуді көрсетеді.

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

`FindAssetEscrowById` үшін `CanReadAllLedgerData` рұқсаты қажет. Бұл рұқсаты жоқ сатушы немесе сатып алушы өз жазбалары үшін `FindAssetEscrowsBySeller` немесе `FindAssetEscrowsByBuyer` пайдалана алады.

### Python тіліндегі актив құлыптары {#python-asset-locks}

Python SDK жалпылама актив құлыптарына арналған дайын көмекші құралдарды ұсынады. Оларды жұмыс кезеңдері бойынша төлемдер, босату құқығы бар аккаунттың ішінара төлеулері, құлыпты жасаған аккаунттың оның күшін жоюы және мерзімі өткендегі қайтарулар үшін пайдаланыңыз. Клиент конфигурациясы желіні таңдайды, ал `fee_payment` комиссияны кім төлейтінін белгілейді.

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

Екі тарапты құлып үшін `release_authority` параметрін көрсетпеңіз; сонда алушы аккаунт `drawdown_asset_lock` жібере алады. Ішінара төлеуде `expected_remaining_amount` көрсетілмесе, клиент алдымен жазбаны оқып, оның ағымдағы мәнін пайдаланады. `cancel_asset_lock_and_wait` бұл аргументті әрқашан талап етеді.

Шартты эскроу үшін `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` және `expire_conditional_escrow_and_wait` пайдаланыңыз. Шарттарды `iroha_python.settlement` модуліндегі `OracleCondition` және `DeadlineCondition` арқылы құрастырыңыз.

### JavaScript және TypeScript үшін Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK шартты эскроу нұсқауларын тікелей құрастырады:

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

`buildExpireConditionalEscrowInstruction` соңғы мерзімнен кейінгі қайтаруды құрастырады, ал `buildCancelAssetLockInstruction` жалпылама актив құлпының күшін жояды.

Маркетплейс эскроуы үшін `ledger::escrow` функцияларын шақыратын Kotodama келісімшартын компиляциялаңыз:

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

Қалған функциялар: `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` және `resolve_dispute`. [Кіріктірілген эскроу үлгісі](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) маркетплейстің бүкіл өмірлік циклін қамтиды.

Компилятор әрбір кіру нүктесінің қолжетімділік метадеректерін оның операцияларынан жасайды, сондықтан бастапқы кодта қолжетімділік көрсеткіштері болмайды. Әрбір `kotoage` кіру нүктесі `authorize(...)` саясатын атайды. Кіру нүктесін шақыру әрбір эскроу операциясына қажет тіркелім рұқсаттарын бермейді; олар бөлек тексеріледі.

### Kotlin және JVM {#kotlin-and-jvm}

Kotlin/JVM SDK кіріктірілген эскроуды теңшелмелі нұсқау үлгілері ретінде модельдейді. Әр үлгі міндетті өрістерді тексереді және транзакция құрастырушысы пайдаланатын аргументтердің канондық картасын ұсынады.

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

Android жүйесіндегі Java коды Android артефактісіндегі сәйкес `NativeEscrowInstructions.*` құрастырғыштарын пайдалана алады.

### Swift және iOS {#swift-and-ios}

Swift SDK эскроу нұсқауларын Norito JSON мазмұны ретінде құрастырады. `NativeEscrowInstructionBuilders` құралын тікелей пайдаланыңыз немесе қолданбаңызда `IrohaSDK` данасы бар болса, баламалы `IrohaSDK.build*Escrow*` көмекші әдісін шақырыңыз.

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

`NativeEscrowInstructionBuilders.cancelAssetLock` жалпылама актив құлпының күшін жояды. Дауды шешушінің рұқсат токені `NativeEscrowPermissions.canResolveEscrowDispute` түрінде қолжетімді.

## Сұраулар және оқиғалар {#queries-and-events}

Эскроу сұрауларын мәртебе беттері, салыстырып тексеру тапсырмалары және қолдау құралдары үшін пайдаланыңыз:

| Сұрау | Мақсаты | Кім орындай алады |
| --- | --- | --- |
| `FindAssetEscrowById` | Бір эскроуды немесе құлыпты `EscrowId` бойынша оқу. | `CanReadAllLedgerData` рұқсатының иесі |
| `FindAssetEscrows` | Эскроу мен құлып жазбаларының тізімін алу. | `CanReadAllLedgerData` рұқсатының иесі |
| `FindAssetEscrowsByStatus` | Жазбалар тізімін `AssetEscrowStatus` бойынша алу. | `CanReadAllLedgerData` рұқсатының иесі |
| `FindAssetEscrowsBySeller` | Сатушы немесе құлыпты жасаған аккаунт ашқан жазбалардың тізімін алу. | Сол сатушы |
| `FindAssetEscrowsByBuyer` | Сатып алушы қабылдаған маркетплейс эскроуларының немесе алушы аккаунтқа төлейтін құлыптар мен шартты эскроулардың тізімін алу. | Сол сатып алушы |
| `FindAssetEscrowsByAssetDefinitionV1` | Бір актив анықтамасын ұстайтын әрбір эскроудың тізімін алу. | Актив анықтамасының иесі |

Алғашқы `FindAssetEscrowsByAssetDefinitionV1` сұрауына дейін иесі сол актив анықтамасы үшін `InitializeAssetEscrowReadScopeV1` нұсқауын бір рет жібереді.

`EscrowEventFilter` эскроу мен құлып оқиғаларына эскроу ID-і, сатушы, сатып алушы, мәртебе және оқиғалар жиынының маскасы бойынша жазыла алады. Оқиғалар тобына `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` және `Resolved` кіреді. Құлыптан ішінара төлеу `Released` оқиғасын шығарады.

## Пайдалану туралы ескертпелер {#operational-notes}

- Үлкен шот-фактураларды, чат жазбаларын, шешімдерді немесе аудит бумаларын эскроу жазбасынан тыс сақтап, олардың хэштерін дәлел ретінде қоса беріңіз.
- Қайталау әрекеттері бір ұсыныс үшін қайталанған эскроу жасамауы үшін қолданбаларда `EscrowId` мәнін тұрақты түрде шығарыңыз.
- `CanResolveEscrowDispute` рұқсатын тек дау процесін жүргізетін аккаунттарға немесе рөлдерге беріңіз.
- Блокчейннен тыс төлемді тексеруді қолданба саясаты деп қараңыз. Iroha кастодиандық сақтауды және өмірлік цикл ауысуларын жазады; фиат немесе сыртқы төлем арналарын өздігінен тексермейді.
