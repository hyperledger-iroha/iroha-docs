---
translation_locale: ba
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Аккаунттар һәм псевдонимдар {#accounts-and-aliases}

## Һөҙөмтә {#outcome}

Доменһыҙ каноник I105 аккаунт ID һәм уларға айырым бәйләнгән, кеше уҡый алған `treasury@payments.universal` кеүек псевдонимдар менән хәүефһеҙ эшләргә өйрәнегеҙ. Һеҙ Taira аккаунттарын ҡарап сығырһығыҙ, үҙегеҙҙең каноник ID-ны иҫәпләп сығарырһығыҙ һәм псевдонимдар буйынса аккаунттарҙы табырһығыҙ. Локаль селтәрҙә шулай уҡ икенсе аккаунтты теркәрһегеҙ һәм үҙегеҙҙекенә псевдоним бирерһегеҙ.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- `curl`, `jq`, Python 3.11 йәки яңыраҡ версияһы һәм `iroha` CLI-ының ағымдағы версияһы.
- Үҙ аккаунтығыҙҙы тикшергәндә — [Taira-ға тоташыу](./connect-to-taira.md) бүлегендә булдырылған `taira.client.toml` файлы.
- Айырым аккаунт буйынса уҡыу һорауы уңышлы үтәлһен өсөн, тәүҙә Taira-ның токендар таратыу хеҙмәте аша йәки селтәр менән идара итеү ҡағиҙәләрендә ҡаралған тәртиптә аккаунт булдырырға кәрәк.
- Яҙыу аҙымдары өсөн [Iroha-ны эшләтеп ебәреү](/ba/get-started/launch-iroha.md) бүлегендәге локаль селтәр һәм `kagami` менән `musubi` башҡарылма файлдары.

## Аҙымдар {#steps}

### 1. Taira-ла каноник аккаунттарҙы ҡарау {#_1-inspect-canonical-accounts-on-taira}

Аккаунттарҙың асыҡ исемлеге һәр ваҡыт каноник I105 ID ҡайтара. Псевдонимдар мотлаҡ түгел. Уларҙы `select` ярҙамында һорағыҙ:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id` ҡырындағы ID аккаунт форматына ҡәтғи талаптар ҡуйылған ҡырҙар өсөн ярай. Уға домен өҫтәмәгеҙ. Псевдоним — ҡулланыусыға эҙләү өсөн тәғәйенләнгән асҡыс, ул икенсе каноник идентификатор түгел.

### 2. Taira өсөн I105 ID-һын сығарыу һәм нормалләштереү {#_2-derive-and-normalize-your-taira-i105-id}

Локаль конфигурациянан асыҡ асҡысты ғына уҡығыҙ. Бер үк асыҡ асҡыс төрлө асыҡ селтәр профилдәрендә төрлөсә кодлана, шуға күрә `taira` профилен аныҡ күрһәтегеҙ.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

Нормалләштерелгән ҡиммәт `TAIRA_ACCOUNT_ID` менән бер үк булырға тейеш. ID — асыҡ асҡысҡа бәйле криптографик бәйләү ҡиммәте. Ул аккаунтты билдәләй, әммә асҡысты асмай.

### 3. Аккаунтты һәм уның активтарын уҡыу {#_3-read-the-account-and-its-assets}

Аккаунт булдырылғас, уның тураһындағы мәғлүмәтте туранан-тура һорағыҙ һәм активтар исемлегенең күләме сикләнгән бер битен сығарығыҙ. I105 ҡиммәтен юлда ҡулланыр алдынан URL форматына ярашлы кодлағыҙ.

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

Һуңғы биттә `next_cursor` ҡиммәте — `null`. Башҡа осраҡтарҙа уны киләһе һорауҙа `cursor` итеп тапшырығыҙ.

### 4. Аккаунтҡа бәйләнгән псевдонимдарҙы табыу {#_4-look-up-aliases-bound-to-the-account}

Кире рельсер бер үк каноник иҫәпте ҡабул итә ID. асыҡ мәғлүмәти майҙансыҡ һыҙыҡтарын үтенес ҡултамғаһы башлыҡтарыһыҙ уҡырға мөмкин; сикләнгән мәғлүмәт майҙансыҡтары рөхсәт ителгән имзалы һорау талап итә.

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` — дөрөҫ һөҙөмтә, сөнки аккаунттың псевдонимы булыуы мотлаҡ түгел. Бәйләнеш булһа, тулы псевдонимды теүәл күрһәтеп, уға ярашлы аккаунтты табығыҙ һәм ҡайтарылған аккаунт ID-һын сағыштырығыҙ:

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. Локаль селтәрҙә аккаунтты теркәү {#_5-register-an-account-on-a-local-network}

Kagami яңы асҡыстар менән клиент конфигурациялары булдыра ала. Түбәндәге команда `alice` өсөн `./localnet/clients/alice.toml` файлында шундай конфигурация булдыра. Һөҙөмтә яҙыласаҡ каталог яңы йәки буш булырға тейеш, шуға күрә һуңынан башҡа конфигурациялар булдырғанда `--out-dir` өсөн бүтән каталог күрһәтегеҙ:

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` — булдырылған локаль селтәрҙең адрес префиксы. Йәшерен асҡысы юйылған ID-ны теркәһәгеҙ, аккаунтты ҡулланып булмаясаҡ, шуға күрә `alice.toml` файлын башҡа локаль асҡыстарығыҙ менән бергә һаҡлағыҙ.

### 6. Локаль селтәрҙә псевдонимды аккаунтҡа бәйләү {#_6-bind-an-alias-on-a-local-network}

Псевдоним да, домен кеүек үк, ҡуртымға алынған исем. Тәүҙә псевдоним өсөн домен алығыҙ:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Шунан клиент аккаунты өсөн `treasury@docs.universal` псевдонимын тасуирлағыҙ. Хаҡты сикләү шарты ҡуртым хаҡының иң юғары күләмен билдәләй һәм һеҙ ҡабул иткән хаҡ сәйәсәтен күрһәтә:

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` — аккаунт псевдонимдары өсөн хаҡ сәйәсәтенең ID-һы. Үҙгәреште планлаштырығыҙ, алдан иҫәпләнгән ҡуртым хаҡын ҡарағыҙ һәм планды бер минут эсендә ҡулланығыҙ:

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

Псевдоним буйынса табылған `account_id` — `OWNER` ҡиммәте.

::: warning Рөхсәт сиктәре

Taira-ның һынау токендарын таратыу хеҙмәте мөрәжәғәт итеүсенең аккаунтын булдыра ала, әммә был уға дөйөм тәртиптә аккаунттарҙы теркәү йәки псевдонимдар менән идара итеү вәкәләтен бирмәй. Башҡа аккаунтты теркәү өсөн `CanRegisterAccount` рөхсәте талап ителеүе мөмкин. Псевдоним өсөн шулай уҡ ғәмәлдәге ҡуртым һәм уның домены йәки мәғлүмәт киңлеге менән идара итеү вәкәләте кәрәк.

:::

## Тикшереү {#verify}

Конфигурациялағы асыҡ асҡыс, уның I105 кодировкаһы һәм псевдоним бәйләнеше бер үк каноник аккаунт ID-һын биргәнен иҫбатлағыҙ:

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

Аккаунттарҙың каноник ID ҡиммәттәрен һаҡлағыҙ. Ҡултамғалар, рөхсәттәр һәм транзакция инструкциялары өсөн каноник ID ҡулланығыҙ. Псевдонимға ярашлы аккаунтты ҡушымтаға мәғлүмәт ингән саҡта уҡ табығыҙ. Ғәмәлде башҡарғанда ҡулланылған каноник аккаунт ID-һын һаҡлап ҡалығыҙ.

## Проблемаларҙы хәл итеү {#troubleshooting}

- Синтаксик анализ йәки префикс хатаһы ғәҙәттә адрестың башҡа селтәр профиле өсөн кодланғанын аңлата. Адресты `--profile taira` ярҙамында нормалләштерегеҙ һәм тап килмәгән ҡиммәттәрҙе кире ҡағығыҙ.
- Аккаунт өсөн `404` яуабы был аккаунттың әлегә булмауын аңлата. Яҙыу һорауын ебәрер алдынан таратыу хеҙмәтенән токендар алыуҙы тамамлағыҙ.
- Аккаунт буйынса псевдонимдарҙы эҙләгәндә `total: 0` яуабы килһә, аккаунтҡа һеҙгә күренгән бер псевдоним да бәйләнмәгән. Был аккаунтты эҙләү хатаһы түгел.
- `401` йәки `403` ҡушамат маршруты сикләнгән мәғлүмәт киңлеге йәки дөрөҫ хәл итеү рөхсәте етерлек булмаған күрһәткән. Яуызлыҡ өсөн киң префикс эҙләмәгеҙ.
- Кеше уҡый алған `name@domain.dataspace` ҡиммәте каноник I105 ID-һы талап ителгән бөтә урында ла ҡабул ителмәй. Тәүҙә уға ярашлы аккаунтты табығыҙ.
- Аккаунт локаль селтәрҙә теркәлһә, ә Taira теркәүҙе кире ҡаҡһа, айырма вәкәләттәрҙә. `CanRegisterAccount` рөхсәтен алығыҙ. Тикшереүҙе урап үтеү өсөн аккаунт ID-һын үҙгәртмәгеҙ.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммитта аккаунттың каноник адресын эшкәртеү коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- Ҡуйылған commit-тағы [Torii-ҙың иҫәп API нөктәләре өсөн тиҙ тикшереү һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) һәм [ҡушамат маршруттары һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [Аккаунттар](/ba/blockchain/accounts.md)
- [Мәғлүмәттәр моделендәге псевдонимдар](/ba/blockchain/data-model.md#aliases)
- [Исем биреү ҡағиҙәләре](/ba/reference/naming.md)
- [Рөхсәт токендары](/ba/reference/permissions.md)
