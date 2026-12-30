---
translation_locale: ba
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-5
---

# Метамәғлүмәттәр {#metadata}

## Һөҙөмтә {#outcome}

Taira-ла метамәғлүмәттәрҙе уҡығыҙ, комиссияны кем түләүе аныҡ күрһәтелгән транзакция менән аккаунттың бер метамәғлүмәт ҡиммәтен билдәләгеҙ, уны тикшерегеҙ һәм ҡабат юйығыҙ. Метамәғлүмәттәр — аккаунтта, доменда, актив билдәләмәһендә, NFT-ла йәки триггерҙа һаҡланған, асҡыстарға JSON ҡиммәттәрен ярашлы ҡуйған бәләкәй һүҙлек.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- `curl`, `jq`, Python 3.11 йәки яңыраҡ версияһы һәм `iroha` CLI-ының ағымдағы версияһы.
- [Taira-ға тоташыу](./connect-to-taira.md) бүлегендәге балансы тулыландырылған аккаунт өсөн `taira.client.toml` файлы.
- Маҡсатлы аккаунттың метамәғлүмәттәре менән идара итеү вәкәләте. Миҫалда конфигурацияла күрһәтелгән вәкәләтле аккаунттың үҙе ҡулланыла. Башҡа аккаунт өсөн тап шул ғәмәлгә рөхсәт кәрәк.

## Аҙымдар {#steps}

### 1. Метамәғлүмәттәрҙе ҡул ҡуйыусыһыҙ уҡыу {#_1-read-metadata-without-a-signer}

Метамәғлүмәттәр — һәр `Name` асҡысына JSON ҡиммәте ярашлы ҡуйылған, тикшереү үткән һүҙлек. Буш һүҙлек тә, фильтрлағандан һуң алынған буш һөҙөмтә лә дөрөҫ тип иҫәпләнә.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Тасуирлау йәки индексациялау өсөн тәғәйенләнгән бәләкәй ҡырҙарҙы метамәғлүмәттәрҙә һаҡлағыҙ. Ҙур күләмле файҙалы мәғлүмәттәрҙе реестрҙан тыш урынлаштырығыҙ, ә реестрҙа уларҙың хеш-ҡиммәтен, URI адресын йәки SoraFS һылтанмаһын һаҡлағыҙ.

### 2. Маҡсатлы аккаунтты билдәләү {#_2-derive-the-target-account}

Taira конфигурацияһынан асыҡ асҡысты ғына уҡығыҙ һәм уны доменһыҙ каноник I105 форматына үҙгәртегеҙ.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Бер JSON ҡиммәтен билдәләү {#_3-set-one-json-value}

Стандарт инеү ағымынан уҡылған JSON аккаунттың `cookbook_profile` ҡиммәтенә әйләнә. Ул [каноник JSON](/ba/blockchain/metadata.md#json-input-for-the-cli) форматында булырға тейеш. Асҡыстарҙы тәртипкә һалығыҙ, буш аралар ҡалдырмағыҙ һәм аҙаҡта яңы юлға күсеү билдәһен ҡуймағыҙ. Глобаль `--metadata <PATH>` параметрының тәғәйенләнеше башҡа. Ул һүҙлекте аккаунтҡа түгел, транзакцияның үҙенә беркетә.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI ҡул ҡуйыр алдынан теүәл комиссияны Taira-ның түләү активында иҫәпләп күрһәтә, һуңынан транзакцияны тапшыра һәм эшен тамамлағансы уның Applied һуңғы торошона етеүен көтә.

::: warning Рөхсәт сиктәре

Һәр объектты кем үҙгәртә алыуын селтәрҙең башҡарыусыһы билдәләй. Икенсе аккаунтты яңыртыу өсөн ғәҙәттә `CanModifyAccountMetadata` рөхсәте кәрәк. Домендарҙың, актив билдәләмәләренең, NFT-тың һәм триггерҙарҙың метамәғлүмәттәрен үҙгәртеү өсөн һәр объект төрөнә айырым рөхсәттәр ҡаралған. Локаль мөхиттә һынап ҡарау өсөн `./localnet/client.toml` файлын һәм шул аккаунттың I105 форматындағы каноник ID-һын күрһәтеп, шул уҡ командаларҙы башҡарығыҙ.

:::

### 4. Асҡысты алып ташлау {#_4-remove-the-key}

Тәүҙә реестрҙа раҫланған ҡиммәтте уҡығыҙ, шунан уны юйыу өсөн айырым транзакция ебәрегеҙ.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Python ҡушымталарында быға типтары билдәләнгән `Instruction.set_account_key_value` һәм `Instruction.remove_account_key_value` төҙөү методтары тап килә. Улар төҙөгән инструкцияларҙы [Python буйынса аҙымлап өйрәнеү ҡулланмаһындағы](/ba/guide/tutorials/python.md#shared-setup) һөҙөмтәне көтөүсе ярҙамсы метод менән ебәрегеҙ.

## Тикшереү {#verify}

Ҡиммәтте билдәләү транзакцияһынан һуң `meta get` командаһы `version: 1` яҙмаһы булған объектты ҡайтарырға тейеш. Юйғандан һуң туранан-тура эҙләгәндә ҡиммәт башҡаса ҡайтарылырға тейеш түгел:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

Аккаунтты айырым уҡыу метамәғлүмәттәр асҡысының булмауын селтәр йәки аккаунт хатаһынан айырырға мөмкинлек бирә. Эш мөхитендәге кодта ҡиммәтте билдәләгәндән һуң JSON ҡиммәтен тулыһынса тикшерергә лә кәрәк.

## Проблемаларҙы хәл итеү {#troubleshooting}

- Стандарт инеү ағымында бер дөрөҫ JSON ҡиммәте булырға тейеш. Символдар теҙмәләрен JSON ҡағиҙәләре буйынса тырнаҡ эсенә алығыҙ. Объекттар һәм массивтар дөрөҫ төҙөлгән булырға тейеш.
- Метамәғлүмәттәр асҡыстары — `Name` ҡиммәттәре. Синтаксик анализдан һуң уларҙа ҙур һәм бәләкәй хәрефтәр айырыла. Схема үҙгәргән һайын версияһы күрһәтелгән яңы асҡыстар булдырмағыҙ, даими асҡыстар йыйылмаһын ҡулланығыҙ.
- `--metadata` транзакцияның метамәғлүмәттәрен билдәләй. Ул реестр объектының метамәғлүмәттәрен билдәләмәй. Бының өсөн тейешле объекттың `meta set` ярҙамсы командаһын ҡулланығыҙ.
- Яҙғандан һуң уҡ иҫке ҡиммәтте алһағыҙ, уҡыу һорауы бер блокҡа артта ҡалған төйөнгә барып еткән булыуы мөмкин. Яҙыу һорауын яңынан ебәрер алдынан уҡыу һорауын ҡабатлап ҡарағыҙ.
- Рөхсәт етмәгәнлектән һорау кире ҡағылһа, яуапта маҡсатлы объект һәм вәкәләт сиктәре күрһәтелә. Ғәмәлде локаль селтәрҙә һынап ҡарағыҙ йәки тап ошо рөхсәт токенын һорағыҙ. Файҙаланыу хоҡуғын тикшереүҙе урап үтеү өсөн ҡушымтаның ябыҡ мәғлүмәттәрен метамәғлүмәттәрҙең асыҡ ҡырына күсермәгеҙ.
- Йәшерен асҡыстарҙы, эшкәртелмәгән шәхси идентификаторҙарҙы, инеү токендарын йәки ҙур документтарҙы бер ҡасан да метамәғлүмәттәрҙә һаҡламағыҙ.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммитта метамәғлүмәттәрҙе уҡыу һорауҙары өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Беркетелгән коммиттағы Python SDK транзакция төҙөү саралары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Метамәғлүмәттәр](/ba/blockchain/metadata.md)
- [Метамәғлүмәттәр һәм реестрҙа һаҡлау ысулдары](/ba/guide/configure/metadata-and-store-assets.md)
- [Инструкциялар буйынса белешмә](/ba/reference/instructions.md)
- [Рөхсәт токендары](/ba/reference/permissions.md)
