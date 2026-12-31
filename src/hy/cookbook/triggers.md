---
translation_locale: hy
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# Տրիգերներ {#triggers}

## Արդյունք {#outcome}

Փոքր ծրագիր պահեք մատյանում և գործարկեք այն ավելի ուշ։ Կգրանցեք տրիգեր, որը կարող է կատարվել երեք անգամ, կկատարեք այն մեկ անգամ, կսպասեք Applied վերջնականությանը և դրա հաջող ավարտը կհաստատեք ամրագրված բլոկների պատմությունից։

## Նախապայմաններ {#prerequisites}

- Գեներացված տեղային ցանց [Iroha-ի գործարկում](/hy/get-started/launch-iroha.md) էջից՝ `./localnet/client.toml`-ով, և ընթացիկ `iroha` CLI-ն։
- Ցանցի օպերատորի բանալին՝ ավարտների պատմության համար։ Գեներացված ցանցն այն պահում է `./localnet/runtime/operator-signer.key`-ում։

Հաշիվը կարող է գրանցել, գործարկել և հեռացնել իր սեփական տրիգերներն առանց հատուկ թույլտվության։ Օրինակը Taira-ում գործարկելու համար օգտագործեք `taira.client.toml` և ավարտը կարդացեք 3-րդ քայլում նկարագրված եղանակով։

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Քայլեր {#steps}

### 1. Հրահանգներով աշխատող տրիգերի գրանցում {#_1-register-an-instruction-backed-trigger}

Տրիգերն ունի գործողություն, ֆիլտր, որը նշում է կատարման պահը, կրկնությունների քանակ և լիազորող հաշիվ։ `--emit-instructions`-ը տպում է հրամանի հրահանգները՝ ուղարկելու փոխարեն, ուստի որպես գործողություն կարող եք օգտագործել CLI-ի գրելու ցանկացած հրաման։ Լոգի հաղորդագրությունն օրինակը պարզ է պահում՝

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute`-ը ստեղծում է տրիգեր, որը կատարվում է միայն այն ժամանակ, երբ որևէ մեկը կանչում է այն։ Մյուս ֆիլտրերն են `time`-ը՝ մեկնարկի ժամանակի և ոչ պարտադիր պարբերության համար, և `data`-ն՝ մատյանի իրադարձությունների համար, օրինակ՝ հաշվի կամ ակտիվի փոփոխության։

Տրիգերի լիազորող հաշիվը լիազորում է գործողության ներսի հրահանգները։ Դա ստորագրողն է, եթե `--authority` չեք փոխանցում։

### 2. Հայտարարման զննում կատարումից առաջ {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Մեկ այլ վճար ծախսելուց առաջ հաստատեք I105 լիազոր հաշիվը, կատարման ֆիլտրը, մնացած կրկնությունները և `executable`-ում կոդավորված միակ հրահանգը։

### 3. Կատարում և սպասում երկու շերտերի արդյունքին {#_3-execute-and-wait-for-both-layers}

Գործարքը և տրիգերի գործողությունն ունեն առանձին արդյունքներ։ `--wait`-ը սպասում է, մինչև գործարքը դառնա Applied։ `--trace`-ը նաև կարդում է տրիգերի ավարտը բլոկների պատմությունից, ինչի համար անհրաժեշտ է օպերատորի բանալին՝

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

Այն ցանցում, որի օպերատորը չեք, բաց թողեք բանալին և `--trace`-ը։ Նախքան տրիգերը կատարելը երկրորդ տերմինալում գործարկեք այս հրամանը՝

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust կլիենտները կառուցում են նույն երկու տիպավորված հրահանգները։ Այստեղ `client`-ը `iroha::blocking::Client` է, որը ստորագրում է որպես `authority`-ում նշված `AccountId`՝

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## Ստուգում {#verify}

Ավարտը կարդացեք ամրագրված բլոկների պատմությունից և ստուգեք կրկնությունների նվազած քանակը՝

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Առնվազն մեկ ավարտի իրադարձություն պետք է հաջողություն հաղորդի։ Տրիգերը պետք է մնա ակտիվ՝ ևս երկու կատարման հնարավորությամբ։ Հաջող ուղարկումն առանց տրիգերի հաջող ավարտի բավարար ստուգում չէ։

Աշխատանքն ավարտելուց հետո հեռացրեք տրիգերը՝

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Խնդիրների լուծում {#troubleshooting}

- `Can't register trigger owned by another account` նշանակում է, որ `--authority`-ում նշված հաշիվը ստորագրողինը չէ։ Դրա համար անհրաժեշտ է նշված հաշվի `CanRegisterTrigger`-ը։ Այլ հաշվին ձեր տրիգերը գործարկելու համար անհրաժեշտ է `CanExecuteTrigger`, իսկ հեռացնելու համար՝ `CanUnregisterTrigger`։
- Գործարքը կարող է հասնել Applied վիճակին, մինչդեռ տրիգերի գործողությունը ձախողում է հաղորդում։ Կարդացեք ավարտի արդյունքն ու սխալը, ապա ստուգեք տրիգերի լիազորող հաշվի թույլտվությունները ներդրված յուրաքանչյուր հրահանգի համար։
- Եթե տրիգերը չի գտնվում, ուրեմն գրանցումը մերժվել է կամ դուք օգտագործում եք այլ ցանց։
- Օպերատորի լիազորության մասին սխալը նշանակում է, որ բանալու ֆայլը բացակայում է, դրա ուղին բացարձակ չէ կամ հանգույցը չի ընդունում բանալին։
- Երբ կրկնությունների քանակը հասնում է զրոյի, ցանցը հեռացնում է տրիգերը։ Մինչ այդ ավելացրեք կրկնություններ `trigger mint --id "$TRIGGER_ID" --repetitions 3`-ով կամ տրիգերը նորից գրանցեք։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Կանչով գործարկվող տրիգերների ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Իրադարձությունների և տրիգերների ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Տրիգերների հրահանգների կատարումը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Տրիգերներ](/hy/blockchain/triggers.md)
- [Տրիգերների օրինակներ](/hy/blockchain/trigger-examples.md)
- [Իրադարձություններ](./stream-events.md)
