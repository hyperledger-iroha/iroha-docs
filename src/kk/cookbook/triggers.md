---
translation_locale: kk
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Триггерлер {#triggers}

## Нәтиже {#outcome}

Шағын бағдарламаны тізілімде сақтап, кейін іске қосыңыз. Үш рет орындала алатын триггерді тіркейсіз, оны бір рет орындайсыз, Applied түпкіліктілігін күтесіз және оның сәтті аяқталғанын бекітілген блоктар тарихынан растайсыз.

## Алғышарттар {#prerequisites}

- [Iroha желісін іске қосу](/kk/get-started/launch-iroha.md) бетінен алынған, `./localnet/client.toml` файлы бар жасалған жергілікті желі және ағымдағы `iroha` CLI.
- Аяқталу тарихын оқу үшін желінің оператор кілті. Жасалған желі оны `./localnet/runtime/operator-signer.key` файлында сақтайды.

Аккаунт өз триггерлерін арнайы рұқсатсыз тіркей, іске қоса және алып тастай алады. Мысалды Taira желісінде орындау үшін `taira.client.toml` файлын пайдаланыңыз және аяқталуды 3-қадамда сипатталғандай оқыңыз.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Қадамдар {#steps}

### 1. Нұсқауға негізделген триггерді тіркеу {#_1-register-an-instruction-backed-trigger}

Триггердің әрекеті, оның қашан іске қосылатынын көрсететін сүзгісі, қайталану саны және уәкілетті аккаунты болады. `--emit-instructions` пәрменнің нұсқауларын жібермей, экранға шығарады, сондықтан CLI құралының кез келген жазу пәрменін әрекет ретінде пайдалана аласыз. Лог хабары бұл мысалды шағын етеді:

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

`--filter execute` біреу шақырғанда ғана іске қосылатын триггер жасайды. Басқа сүзгілер: `time` — басталу уақыты мен міндетті емес кезең үшін, `data` — аккаунттың немесе активтің өзгеруі сияқты тізілім оқиғалары үшін.

Триггер әрекетінің ішіндегі нұсқауларға триггердің уәкілетті аккаунты рұқсат береді. `--authority` берілмесе, ол — қол қоюшы.

### 2. Орындаудан бұрын сипаттаманы тексеру {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Тағы бір ақы жұмсамас бұрын I105 уәкілетті субъектісін, орындау сүзгісін, қалған қайталауларды және `executable` ішіндегі жалғыз кодталған нұсқауды растаңыз.

### 3. Орындау және екі қабатты да күту {#_3-execute-and-wait-for-both-layers}

Транзакция мен триггер әрекетінің нәтижелері бөлек болады. `--wait` транзакция Applied болғанша күтеді. `--trace` триггердің аяқталуын блоктар тарихынан да оқиды, ал оған оператор кілті қажет:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

Сіз оператор емес желіде кілт пен `--trace` опциясын қоспаңыз. Триггерді орындамас бұрын мына пәрменді екінші терминалда іске қосыңыз:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust клиенттері дәл сол екі типтелген нұсқауды құрастырады. Мұнда `client` — `authority` ішіндегі `AccountId` ретінде қол қоятын `iroha::blocking::Client`:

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

## Тексеру {#verify}

Аяқталуды бекітілген блоктар тарихынан оқып, азайған қайталану санын қараңыз:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Кемінде бір аяқталу сәттілікті хабарлауы тиіс. Триггер белсенді күйде қалып, екі орындалуы қалуы тиіс. Триггер сәтті аяқталмаса, сәтті жіберудің өзі жеткілікті тексеру болмайды.

Жұмыс аяқталғанда триггерді алып тастаңыз:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Ақауларды жою {#troubleshooting}

- `Can't register trigger owned by another account` қатесі `--authority` қол қоюшыдан басқа аккаунтты атағанын білдіреді. Ол үшін аталған аккаунтқа арналған `CanRegisterTrigger` қажет. Басқа аккаунтқа сіздің триггеріңізді іске қосу үшін `CanExecuteTrigger`, ал оны алып тастау үшін `CanUnregisterTrigger` қажет.
- Триггер әрекеті сәтсіздікті хабарласа да, транзакция Applied мәртебесіне жетуі мүмкін. Аяқталу нәтижесі мен қатені оқыңыз; содан кейін триггердің уәкілетті аккаунтында әрбір ендірілген нұсқауға рұқсат бар-жоғын тексеріңіз.
- Триггердің табылмауы тіркеудің қабылданбағанын немесе басқа желіні пайдаланып отырғаныңызды білдіреді.
- Оператор өкілеттігі туралы қате кілт файлының жоқ екенін, оның жолы абсолютті емес екенін немесе түйін кілтті қабылдамайтынын білдіреді.
- Қайталану саны нөлге жеткенде желі триггерді алып тастайды. Оған дейін `trigger mint --id "$TRIGGER_ID" --repetitions 3` арқылы қайталануларды қосыңыз немесе триггерді қайта тіркеңіз.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі шақыру бойынша триггердің интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Бекітілген коммиттегі оқиғалар мен триггерлердің интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Бекітілген коммиттегі триггер нұсқауларының орындалуы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Триггерлер](/kk/blockchain/triggers.md)
- [Триггер мысалдары](/kk/blockchain/trigger-examples.md)
- [Оқиғалар](./stream-events.md)
