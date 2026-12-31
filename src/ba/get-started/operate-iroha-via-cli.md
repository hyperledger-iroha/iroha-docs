---
translation_locale: ba
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Iroha 3 менән CLI аша эшләү {#operate-iroha-3-via-cli}

`iroha` башҡарылма файлы — Iroha 3 өсөн команда юлы клиенты. Уның ярҙамында реестр торошон уҡыу һорауҙарын һәм транзакцияларҙы ебәрегеҙ, операторҙар өсөн мөрәжәғәт нөктәләрен тикшерегеҙ.

## 1. Алдан үтәлергә тейешле шарттар {#_1-prerequisites}

Тәүҙә локаль селтәрҙе эшләтеп ебәрегеҙ:

- [Iroha 3-тө эшләтеп ебәреү](./launch-iroha.md)

Түбәндәге миҫалдарҙа `iroha` программаһы `PATH` аша табыла тип иҫәпләнә һәм [Iroha 3-тө эшләтеп ебәреү](./launch-iroha.md) бүлегендә булдырылған локаль селтәр өсөн генерацияланған клиент конфигурацияһы ҡулланыла:

```bash
./localnet/client.toml
```

## 2. CLI-ҙы башланғыс көйләү {#_2-basic-cli-setup}

Иң юғары кимәлдәге белешмәне экранға сығарығыҙ:

```bash
iroha --help
```

Һәр төркөмдөң һәм команданың үҙ белешмәһе бар, мәҫәлән, `iroha ledger asset --help`. CLI командалары юғары кимәлдә түбәндәге төркөмдәргә бүленә:

| Төркөм | Тәғәйенләнеше |
| --- | --- |
| `account` | аккаунттар, уларҙың метамәғлүмәттәре, ролдәре, рөхсәттәре һәм тарихы |
| `ledger` | домендар, активтар, NFT, ролдәр, параметрҙар, күп ҡултамғалы аккаунттар, блоктар һәм ваҡиғалар |
| `tx` | транзакция статусы, пакеттар һәм транзакциялар менән эшләү өсөн ярҙамсы ҡоралдар |
| `explorer` | фильтрҙар һәм биттәргә бүлеү мөмкинлеге булған күҙәткес ағымдары |
| `trigger` | триггерҙарҙы теркәү, тикшереү һәм эшләтеп ебәреү |
| `contract` | контракт коды, псевдонимдар, саҡырыуҙар, ҡарау функциялары һәм локаль рәүештә хаталарҙы эҙләү |
| `app` | ҡушымтаның API-һы өсөн ярҙамсы ҡоралдар, шул иҫәптән псевдонимды көйләү һәм идара итеү саралары |
| `dataspace` | мәғлүмәт киңлеге билдәләмәһен планлаштырыу, ҡулланыу һәм тикшереү |
| `ops` | оператор өсөн диагностика |
| `taira` | Taira һынау селтәрендә диагностика, һынау токендарын таратыу хеҙмәте һәм эш башлау |
| `tools` | адрестарҙы үҙгәртеү, асҡыстар менән эшләү өсөн ярҙамсы ҡоралдар һәм программистар өсөн башҡа утилиталар |
| `offline`, `soracloud`, `sccp` | офлайн кодлағыстар һәм отчеттар, SoraCloud ҡушымта хеҙмәттәре, SORA сылбырҙары араһында күсереүҙәр һәм иҫбатлауҙар |

Глобаль параметрҙарҙы төркөм исеме алдынан күрһәтегеҙ:

| Параметр | Ғәмәл |
| --- | --- |
| `--config <PATH>` | клиент конфигурацияһын һайлай |
| `--fee-payer authority` | транзакция комиссияһын ҡул ҡуйыусы аккаунт түләй. Ебәрелгән һәр транзакция өсөн комиссия түләүсене аныҡ күрһәтергә кәрәк |
| `--output-format text` йәки `json` | сығарыу форматын һайлай. Айырым күрһәтелмәһә, терминалда текст, ә канал аша тапшырғанда JSON ҡулланыла |
| `--machine` | ҡәтғи автоматлаштырыу режимы. Һөҙөмтә JSON форматында сығарыла, запас конфигурацияға күсеү ҡаралмаған |

Комиссияны спонсор түләһен өсөн `--fee-payer sponsor` менән бергә спонсорҙың `--fee-program` һәм `--fee-program-revision` параметрҙарын ҡулланығыҙ.

## 3. Taira асыҡ һынау селтәрен һынап ҡарау {#_3-try-the-public-taira-testnet}

Локаль төйөндө эшләтеп ебәргәнсе йәки ҡул ҡуйыусыны булдырғансы уҡ Taira селтәрендә уҡыу менән генә сикләнгән тикшереүҙәрҙе һынап ҡарай алаһығыҙ. Был командалар асыҡ Torii JSON маршруттарын ҡуллана һәм һынау селтәренең XOR токендарын тотонмай.

Taira статусын тикшерегеҙ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Аутентификацияланмаған уҡыусыға күренгән домендарҙы күрһәтегеҙ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Бер нисә актив билдәләмәһен һәм һәр активтың әйләнештәге берәмектәре һанын сығарығыҙ:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Ҡулығыҙҙа `iroha` башҡарылма файлының ағымдағы версияһы булһа, Taira диагностикаһы өсөн ярҙамсы программаны эшләтеп ебәрегеҙ:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Ҡул ҡуйылған командаларҙы һынарға әҙер булғас ҡына `taira.client.toml` файлын булдырығыҙ. Конфигурация өсөн [SORA Nexus мәғлүмәт киңлектәренә тоташыу](/ba/get-started/sora-nexus-dataspaces.md), ә токен таратыу хеҙмәте өсөн [Taira селтәрендә һынау өсөн XOR алыу](/ba/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) бүлеген ҡарағыҙ. Хеҙмәт аккаунтҡа аҡса күсергәнсе Taira селтәрендә яҙыу командаларын башҡармағыҙ.

Баланс күренгәс, бәләкәй генә транзакция ебәрегеҙ:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Реестрҙың төп командалары {#_4-basic-ledger-commands}

Бөтә домендар исемлеген сығарығыҙ:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Исемлек сығарыу командаларының параметрҙары бер үк: `--filter`, `--sort`, `--select`, `--limit` һәм `--cursor`. Мәҫәлән, актив билдәләмәләренең ике генә ҡырын күрһәтегеҙ:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Клиент аккаунтының XOR балансын уҡығыҙ:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Ябай пинг-транзакция ебәрегеҙ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Транзакция ебәреү командаһы комиссия күләмен алдан иҫәпләй, транзакцияға ҡул ҡуя, уны ебәрә һәм ғәмәлгә ашырылғанын көтә. Квитанцияла транзакцияның `hash` ҡыры бар. Транзакцияны ҡабат табыу өсөн уны ҡулланығыҙ:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Һуңғы блоктарҙың береһен уҡығыҙ йәки блок ваҡиғаларына яҙылығыҙ:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` һәр ваҡиғаны Base64 менән кодланған Norito форматында сығара. Ваҡиғаларҙы JSON форматында уҡыу өсөн [ваҡиғалар ағымы маршрутын](/ba/cookbook/stream-events.md) ҡулланығыҙ.

### Домен булдырыу {#create-a-domain}

Домен — ҡуртымға алынған исем, шуға күрә `ledger domain` төркөмөндә `register` командаһы юҡ. Musubi янсығы бер йылға ҡуртым хаҡын алдан иҫәпләй, уны түләй һәм доменды һеҙҙең аккаунтҡа теркәй:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` ҡул ҡуйыусыны `local` исеме менән Musubi янсығының ябыҡ һаҡлағысына күсереп яҙа. `--wallet` күрһәтелмәһә, ике команда ла `default` исемле янсыҡты ҡуллана.

`iroha` клиенты ла һеҙ алдан ҡарап сыҡҡан JSON форматындағы ниәт тасуирламаһы буйынса ошо уҡ эште башҡара ала. Ниәттең нисек яҙылыуы [SNS теркәүсеһенең API белешмәһендә](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) аңлатылған. Планды бер минут эсендә ғәмәлгә ашырығыҙ йәки яңынан төҙөгөҙ:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

Ниәт тасуирламаһында мәғлүмәт киңлегенең ID-һы, эйәһенең каноник аккаунты, ҡуртым мөҙҙәте һәм ағымдағы хаҡ иҫәбен һаҡлаусы шарт беркетелә. Был шарттың ҡиммәттәрен башҡа селтәрҙән ҡулдан күсереп яҙмағыҙ.

## 5. Оператор командалары {#_5-operator-commands}

Консенсус операторы командалары өсөн валидаторҙар ҡабул иткән асҡыс кәрәк. Уны `client.toml` файлына индермәгеҙ, эйәһе генә уҡый алған файлды айырым күрһәтегеҙ. Файл юлы абсолют булырға тейеш. Генерацияланған локаль селтәрҙә бындай асҡыс бар:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Сират, эшкәртеү конвейеры, һайлау һәм һыҙаттар буйынса белешмә өсөн генә тәғәйенләнгән диагностика:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Консенсус һыҙаттары һәм уларҙың һәр береһендә ошо төйөндөң торошо:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Валидаторҙың ҡағиҙә боҙоуын раҫлаған теркәлгән дәлилдәр:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

Операторҙың ҡайһы бер командалары, мәҫәлән, `ops sumeragi params` өсөн `developer` йәки `full` [телеметрия профиле](/ba/reference/torii-endpoints.md#telemetry-profiles) булған төйөн дә кәрәк. Генерацияланған локаль селтәрҙә `extended` ҡулланыла. Блокчейнда һаҡланған параметрҙарҙы оператор асҡысын ҡулланмайынса уҡыу өсөн түбәндәге команданы башҡарығыҙ:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Артабан ҡайҙа күсергә {#_6-where-to-go-next}

- [Практик миҫалдар йыйынтығы](/ba/cookbook/)
- [SDK буйынса аҙымлап өйрәнеү ҡулланмалары](/ba/guide/tutorials/)
- [Torii мөрәжәғәт нөктәләре](/ba/reference/torii-endpoints.md)
- [Iroha башҡарылма файлдары менән эшләү](/ba/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

Командалар буйынса тулы белешмәне Markdown файлына яҙыу өсөн түбәндәге команданы башҡарығыҙ:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
