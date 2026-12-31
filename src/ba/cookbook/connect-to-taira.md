---
translation_locale: ba
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 4dc9144ca0046407c8e073092b21e5333246491d360aba19497993affb507d66
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+codex+claude-opus-5-5
---

# Taira-ға тоташыу {#connect-to-taira}

## Һөҙөмтә {#outcome}

Taira-ға тоташып булғанын тикшерегеҙ, клиенттың локаль конфигурацияһынан аккаунттың каноник I105 ID-һын иҫәпләп сығарығыҙ, ҡул ҡуйыусының балансын һынау селтәрендәге XOR менән тулыландырығыҙ һәм комиссияһы алдан иҫәпләнгән бер һынау транзакцияһын ебәрегеҙ. Был практик миҫалда Minamoto-ға бер ҡасан да яҙыу һорауы ебәрелмәй.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- `curl`, `jq`, шулай уҡ [Iroha 3-тө урынлаштырыу](/ba/get-started/install-iroha.md) бүлегендәге `iroha` һәм `kagami` башҡарылма файлдары.
- Taira блоктар сылбырын, селтәр ID-һын, мөрәжәғәт нөктәһен, аккаунт профилен һәм һынау селтәре өсөн айырым асҡысты күрһәтеп төҙөлгән `taira.client.toml` файлы. [Taira өсөн клиент конфигурацияһын булдырыу](/ba/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) бүлегендәге күрһәтмәләрҙе үтәгеҙ. Файлды һәм уның асҡысын версиялар менән идара итеү системаһына индермәгеҙ.

## Аҙымдар {#steps}

### 1. Эшләп тороуҙы әҙерлектән айырыу {#_1-separate-liveness-from-readiness}

`/livez` һәм `/readyz` тикшереүҙәренә яуап ябай текст рәүешендә килә, ә `/status` JSON ҡайтара. Эшләп торған төйөн әлегә консенсуста ҡатнаша алмаһа, `/readyz` өсөн `503` ҡайтарыуы ғәҙәти хәл.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez`-ты процесс яуап бирәме-юҡмы икәнен хәл итеү өсөн генә ҡулланығыҙ. `/readyz`-ты трафикты ҡабул итеү өсөн ҡулланығыҙ. Уның `503` яуабы — блоклау сәбәбе күрһәтелмәгән `service_unavailable` хата конверты, шуға күрә уны хеҙмәт өҙөклөгө тип һанағансы түбәндәге диагностиканы үткәрегеҙ.

### 2. Асыҡ диагностиканы үткәреү {#_2-run-the-public-diagnostics}

Был тикшереү мәғлүмәттәрҙе генә уҡый, ҡул ҡуйыусының конфигурацияһын тейәмәй:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Диагностика ҡоралы DNS, TLS, блоктар сылбыры йәки мөрәжәғәт нөктәһе менән бәйле етди хата тураһында хәбәр итһә, яҙыуға күсмәгеҙ. Асыҡ сираттың тулыуы — ваҡытлыса күренеш. Бер аҙ көтөгөҙ ҙә сәйәсәттә билдәләнгән сиктәрҙә ҡабатлап ҡарағыҙ.

### 3. Серҙе күрһәтмәйенсә Taira аккаунты ID-һын сығарыу {#_3-derive-the-taira-account-id-without-printing-a-secret}

Конфигурациянан асыҡ асҡысты ғына уҡығыҙ, шунан уны Taira-ның I105 профиле буйынса кодлағыҙ. Аккаунттың ID-һына домен инмәй.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

Һөҙөмтәлә доменһыҙ каноник I105 адресы сығарыла. `wallet@payments.universal` кеүек исемдәр — псевдонимдар. Уларҙы аккаунт форматына ҡәтғи талаптар ҡуйылған ҡырҙарҙа ҡулланыр алдынан уларға ярашлы адрестарҙы табырға кәрәк.

### 4. Һынау селтәрендә XOR алыу {#_4-claim-testnet-xor}

Taira-ла комиссия XOR (`xor#universal`) менән түләнә. Токендар таратыу хеҙмәтенең ҡағиҙәләрен уҡығыҙ, ҡултамғалы ғариза әҙерләгеҙ һәм уны ебәрегеҙ. Аккаунтығыҙ булмаһа, хеҙмәт уны булдыра һәм һәр осраҡта ла ғариза өсөн комиссияларҙы түләй.

Faucet сәйәсәте ағымдағы түләү активы билдәләмәһен атай. Башҡа селтәрҙән йәки иҫке эшләтеүҙән ID күсереү урынына уның Base58 ID-һын һаҡлағыҙ. Сәйәсәт — ҡул ҡуйылмаған асыҡлау мәғлүмәттәре, шуға күрә автоматлаштырыу һәр яуапҡа ышаныу урынына үҙе көткән эмитентты, актив билдәләмәһен һәм сумманы беркетергә тейеш.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` таратыу хеҙмәтенең эш башҡарылыуын иҫбатлау мәсьәләһен сисә һәм ҡул ҡуйылған ғаризаны яңы каталогта һаҡлай. `submit` уны ебәрә һәм һөҙөмтәне көтә. Шунан балансты уҡығыҙ:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` һәм уның артынан `musubi wallet fund` командаларын үтәһәгеҙ, шул уҡ эш ике команда менән башҡарыла. Был осраҡта асҡыс менән Musubi идара итә.

## Тикшереү {#verify}

Журналға яҙыу инструкцияһын ебәрегеҙ, JSON квитанцияһын һаҡлағыҙ һәм транзакцияның Applied статусында тулыһынса раҫланыуын көтөгөҙ. Һеҙ ҡул ҡуйған мәғлүмәттәргә түләүсене `--fee-payer authority` аша асыҡтан-асыҡ һайлауығыҙ ҙа инә. CLI ҡул ҡуйыр алдынан комиссияның алдан иҫәпләнгән теүәл күләмен ала. `--no-wait` параметрын төшөрөп ҡалдырһағыҙ, ебәреү командаһы раҫлауҙы көтә. Статусты айырым уҡыу эшкәртеү конвейерының һуңғы торошон раҫлай.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

Һуңғы команда транзакция `Applied` тигән аҙаҡҡы торошҡа еткәс кенә уңышлы үтәлә. Хешты һынау һөҙөмтәләрен раҫлаусы материалдарҙа һаҡлағыҙ. Уның менән бергә бер ҡасан да йәшерен асҡысты йәки клиенттың тулы конфигурацияһын һаҡламағыҙ.

## Проблемаларҙы хәл итеү {#troubleshooting}

- `/livez`, `/health` һәм `/readyz` тик JSON һоралғанда `406` ҡайтара, сөнки улар `text/plain` форматында яуап бирә. Өҫтә күрһәтелгән `Accept` башлыҡтарын ебәрегеҙ.
- `/livez` һәм `/status` эшләп торғанда ла `/readyz` яуабы `503` булыуы мөмкин. Төйөндөң әҙер булыуын көтөгөҙ. Асҡыстарҙы яңынан булдырыу уның әҙерлегенә йоғонто яһамай.
- `submit` ваҡытында faucet-тан килгән `502` йәки ваҡыт сығыуы һорауҙың һөҙөмтәһен билдәһеҙ ҡалдыра: тағы бер һорау әҙерләү урынына шул уҡ конфигурация һәм журнал менән `taira account faucet resume` эшләтегеҙ. Иҫкергән proof-of-work якоры `prepare`-ҙы уңышһыҙлыҡҡа килтерә; яңы журнал каталогында ҡабат әҙерләгеҙ.
- Селтәр ID-һындағы хата Taira-ның башланғыс торошона ҡайтарылыуын йәки конфигурацияның башҡа селтәргә тәғәйенләнеүен аңлата. `network_id` ҡиммәтен оператор баҫтырып сығарған ҡиммәт менән сағыштырығыҙ.
- I105 префиксы хатаһы асыҡ асҡыстың дөрөҫ булмаған профиль буйынса кодланғанын аңлата. `iroha tools address convert --profile taira` командаһын ҡабат үтәгеҙ.
- Комиссия иҫәбенең кире ҡағылыуы, ғәҙәттә, вәкәләтле иҫәптең финансланмағанын йәки көйләнгән `network_id` Taira-ныҡы түгеллеген аңлата. `--fee-payer` булмаһа йәки `--metadata` эсендә `gas_asset_id` кеүек комиссия асҡысы булһа, команда комиссия иҫәбенә тиклем үк локаль уңышһыҙлыҡҡа осрай.
- Был һынау уңышлы үткәс тә, теркәү, актив берәмектәрен сығарыу йәки исемдәр киңлеге менән идара итеү ғәмәлдәре кире ҡағылыуы мөмкин. Улар өсөн башҡарыу мөхитендә айырым рөхсәттәр кәрәк. Taira-ла эшләү хоҡуғы бирелмәгән булһа, был ғәмәлдәрҙе үҙегеҙ булдырған локаль селтәрҙә һынағыҙ.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- Ҡуйылған commit-тағы [Taira CLI диагностикаһы һәм контроль транзакция сығанаҡ коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs) һәм [faucet командалары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs)
- [Беркетелгән коммитта комиссияны түләү ысулын аныҡ һайлау һәм CLI аша ебәреү өсөн сығанаҡ код](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Taira аккаунты һәм токендар таратыу хеҙмәте буйынса ҡулланма](/ba/get-started/sora-nexus-dataspaces.md)
- [Клиент конфигурацияһы](/ba/guide/configure/client-configuration.md)
- [Транзакциялар](/ba/blockchain/transactions.md)
