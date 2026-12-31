---
translation_locale: ba
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-5
---

# Триггерҙар {#triggers}

## Һөҙөмтә {#outcome}

Бәләкәй программаны реестрҙа һаҡлағыҙ һәм уны һуңыраҡ эшләтеп ебәрегеҙ. Һеҙ өс тапҡыр үтәлә алған триггерҙы теркәрһегеҙ, уны бер тапҡыр башҡарырһығыҙ, транзакцияның Applied статусында тулыһынса раҫланыуын көтөрһөгөҙ һәм реестрҙа раҫланған блоктар тарихынан триггерҙың уңышлы үтәлеп бөткәнен тикшерерһегеҙ.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- [Iroha-ны эшләтеп ебәреү](/ba/get-started/launch-iroha.md) бүлеге буйынса булдырылған локаль селтәр, уның `./localnet/client.toml` файлы һәм `iroha` CLI-ҙың ағымдағы версияһы.
- Үтәлеп бөткән ғәмәлдәр тарихын уҡыу өсөн селтәр операторының асҡысы. Булдырылған селтәрҙә ул `./localnet/runtime/operator-signer.key` файлында һаҡлана.

Аккаунт үҙ триггерҙарын махсус рөхсәтһеҙ теркәй, эшләтеп ебәрә һәм юя ала. Практик миҫалды Taira-ла башҡарыу өсөн `taira.client.toml` файлын ҡулланығыҙ һәм үтәлеү һөҙөмтәһен 3-сө аҙымда тасуирланғанса уҡығыҙ.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Аҙымдар {#steps}

### 1. Инструкцияға нигеҙләнгән триггерҙы теркәү {#_1-register-an-instruction-backed-trigger}

Триггерҙың ғәмәле, уны ҡасан башҡарырға икәнен билдәләгән фильтры, ҡабатлауҙар һаны һәм вәкәләтле аккаунты бар. `--emit-instructions` команданың инструкцияларын ебәреү урынына сығара, шуға күрә ғәмәл итеп CLI-ҙың теләһә ниндәй яҙыу командаһын ҡулланырға мөмкин. Миҫал ҡыҫҡа булһын өсөн журналға бер хәбәр яҙабыҙ:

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

`--filter execute` кемдер саҡырғанда ғына эшләгән триггер булдыра. Башҡа фильтрҙар — башланыу ваҡытын һәм, кәрәк булһа, ҡабатланыу осорон күрһәтеү өсөн `time`, шулай уҡ аккаунт йәки актив үҙгәреүе кеүек реестр ваҡиғалары өсөн `data`.

Триггерҙың вәкәләтле аккаунты ғәмәл составындағы инструкцияларҙы үтәүгә рөхсәт бирә. `--authority` параметрын тапшырмаһағыҙ, был вазифаны ҡул ҡуйыусы башҡара.

### 2. Башҡарғансы билдәләмәне тикшереү {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Тағы бер комиссия түләгәнсе I105 вәкәләтле иҫәбен, башҡарыу фильтрын, ҡалған ҡабатлауҙарҙы һәм `executable` эсендәге берҙән-бер кодланған инструкцияны раҫлағыҙ.

### 3. Башҡарыу һәм ике ҡатламды ла көтөү {#_3-execute-and-wait-for-both-layers}

Транзакцияның һәм триггер ғәмәленең һөҙөмтәләре айырым. `--wait` транзакция Applied статусын алғансы көтә. `--trace` блоктар тарихынан триггерҙың үтәлеп бөтөүе хаҡындағы яҙманы ла уҡый. Бының өсөн оператор асҡысы кәрәк:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

Селтәрҙә оператор булмаһағыҙ, асҡысты һәм `--trace` параметрын төшөрөп ҡалдырығыҙ. Триггерҙы эшләтеп ебәрер алдынан икенсе терминалда ошо команданы эшләтеп ебәрегеҙ:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Rust клиенттары типтары билдәләнгән шул уҡ ике инструкцияны төҙөй. Бында `client` — `authority` ҡырында күрһәтелгән `AccountId` исеменән ҡул ҡуйыусы `iroha::blocking::Client`:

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

## Тикшереү {#verify}

Реестрҙа раҫланған блоктар тарихынан триггерҙың үтәлеп бөтөүе хаҡындағы яҙманы уҡығыҙ һәм ҡабатлауҙар һанының кәмеүен тикшерегеҙ:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Кәм тигәндә бер тамамланыу ваҡиғаһы уңышлы һөҙөмтә тураһында хәбәр итергә тейеш. Триггер әүҙем килеш ҡалырға һәм тағы ике тапҡыр үтәлә алырға тейеш. Триггер уңышлы үтәлмәһә, транзакцияның уңышлы ебәрелеүе генә тикшереү өсөн етмәй.

Эшегеҙҙе тамамлағас, триггерҙы юйығыҙ:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Проблемаларҙы хәл итеү {#troubleshooting}

- `Can't register trigger owned by another account` хатаһы `--authority` параметрында ҡул ҡуйыусының аккаунтынан башҡа аккаунт күрһәтелгәнен аңлата. Бының өсөн аталған аккаунтҡа ҡарата `CanRegisterTrigger` рөхсәте кәрәк. Икенсе аккаунтҡа һеҙҙең триггерҙы эшләтеп ебәреү өсөн `CanExecuteTrigger`, ә юйыу өсөн `CanUnregisterTrigger` рөхсәте кәрәк.
- Триггер ғәмәле хата менән тамамланһа ла, транзакция Applied статусын алыуы мөмкин. Тамамланыу һөҙөмтәһен һәм хатаны уҡығыҙ, шунан триггерҙың вәкәләтле аккаунтына триггерға индерелгән һәр инструкцияны үтәргә рөхсәт бирелгәнме икәнен тикшерегеҙ.
- Триггер табылмаһа, тимәк, теркәү кире ҡағылған йәки һеҙ башҡа селтәрҙе ҡулланаһығыҙ.
- Оператор вәкәләте тураһындағы хата асҡыс файлының булмауын, уға юлдың абсолют булмауын йәки төйөндөң асҡысты ҡабул итмәүен аңлата.
- Ҡабатлауҙар һаны нулгә еткәс, селтәр триггерҙы юя. Уға тиклем `trigger mint --id "$TRIGGER_ID" --repetitions 3` командаһы менән ҡабатлауҙар өҫтәгеҙ йәки триггерҙы яңынан теркәгеҙ.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммитта саҡырыу буйынса эшләгән триггерҙың интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Беркетелгән коммитта ваҡиғалар һәм триггерҙар өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Беркетелгән коммитта триггер инструкцияларын үтәү](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Триггерҙар](/ba/blockchain/triggers.md)
- [Триггер миҫалдары](/ba/blockchain/trigger-examples.md)
- [Ваҡиғалар](./stream-events.md)
