---
translation_locale: kk
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Аккаунттар және бүркеншік аттар {#accounts-and-aliases}

## Нәтиже {#outcome}

Доменсіз канондық I105 аккаунт ID мәндерімен және оларға бөлек байланған, адамға түсінікті бүркеншік аттармен, мысалы `treasury@payments.universal`, қауіпсіз жұмыс істеңіз. Сіз Taira аккаунттарын қарап шығасыз, өз канондық ID-іңізді аласыз және бүркеншік аттарды анықтайсыз. Жергілікті желіде екінші аккаунтты тіркеп, өз аккаунтыңызға бүркеншік ат бересіз.

## Алғышарттар {#prerequisites}

- `curl`, `jq`, Python 3.11 немесе одан кейінгі нұсқа және ағымдағы `iroha` CLI.
- Өз аккаунтыңызды қарап шығу үшін [Taira желісіне қосылу](./connect-to-taira.md) бетінен алынған `taira.client.toml`.
- Белгілі бір аккаунтқа қатысты оқу сәтті болуы үшін алдын ала Taira faucet қызметі немесе желінің басқаруға бағынатын пайдаланушыларды қосу жолы арқылы жасалған аккаунт.
- Жазу қадамдары үшін: [Iroha желісін іске қосу](/kk/get-started/launch-iroha.md) бетіндегі жергілікті желі, `kagami` және `musubi` екілік файлдары.

## Қадамдар {#steps}

### 1. Taira желісінде канондық аккаунттарды қарап шығу {#_1-inspect-canonical-accounts-on-taira}

Аккаунттардың жалпыға ашық тізімі әрқашан канондық I105 ID мәндерін қайтарады. Бүркеншік аттар міндетті емес. Оларды `select` арқылы сұраңыз:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id` өрісінен алынған ID қатаң аккаунт өрістерінде жарамды. Оған домен қоспаңыз. Бүркеншік ат — басқа канондық сәйкестендіргіш емес, пайдаланушыға арналған іздеу кілті.

### 2. Taira I105 ID мәнін шығару және нормалау {#_2-derive-and-normalize-your-taira-i105-id}

Жергілікті конфигурациядан тек ашық кілтті оқыңыз. Бір ашық кілт әртүрлі жалпыға ашық желі профильдері үшін әртүрлі кодталады, сондықтан `taira` профилін айқын таңдаңыз.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

Қалыпқа келтірілген мән `TAIRA_ACCOUNT_ID` мәнімен бірдей болуы керек. ID — ашық кілттің коммитменті: ол аккаунтты сәйкестендіреді, бірақ кілтті ашпайды.

### 3. Аккаунт пен оның активтерін оқу {#_3-read-the-account-and-its-assets}

Аккаунт жасалғаннан кейін оны тікелей сұрап, активтерінің өлшемі шектеулі бір бетін шығарыңыз. I105 мәнін жолда пайдаланбас бұрын оны URL пішімінде кодтаңыз.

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

Соңғы бетте `next_cursor` мәні `null` болады. Басқа жағдайда оны `cursor` ретінде қайта беріңіз.

### 4. Аккаунтқа байланған бүркеншік аттарды іздеу {#_4-look-up-aliases-bound-to-the-account}

Кері шешуші бір дәл бір протокол-стандартты есептік жазба идентификаторын қабылдайды. Қоғамдық деректер кеңістігінің жолдарын сұраныс-қолтаңба тақырыптарысыз оқу мүмкін; шектеулі деректер кеңістіктері рұқсат етілген қол қойылған сұранысты талап етеді.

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

`total: 0` — жарамды нәтиже: аккаунтқа бүркеншік ат міндетті емес. Байланыс бар болса, оның дәл толық бүркеншік атын анықтап, қайтарылған аккаунт ID-ін салыстырыңыз:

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

### 5. Жергілікті желіде аккаунт тіркеу {#_5-register-an-account-on-a-local-network}

Kagami жаңа кілттері бар клиент конфигурацияларын жасай алады. Мына пәрмен `alice` үшін конфигурацияны `./localnet/clients/alice.toml` файлында жасайды. Шығыс каталогы жаңа немесе бос болуы тиіс, сондықтан кейін басқа конфигурациялар жасағанда басқа `--out-dir` мәнін пайдаланыңыз:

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

`753` — жасалған жергілікті желінің мекенжай префиксі. Жеке кілті жойылған ID-ді тіркеу пайдалануға келмейтін аккаунт жасайды, сондықтан `alice.toml` файлын басқа жергілікті кілттеріңізбен бірге сақтаңыз.

### 6. Жергілікті желіде бүркеншік атты байлау {#_6-bind-an-alias-on-a-local-network}

Бүркеншік ат — домен сияқты жалға алынатын атау. Алдымен оны ұстайтын домен алыңыз:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Содан кейін клиент аккаунты үшін `treasury@docs.universal` бүркеншік атын сипаттаңыз. Алдын ала есептің бақылау мәні жалдау ақысын шектейді және сіз қабылдайтын баға саясатын атайды:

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

`4097` — аккаунт бүркеншік аттарының баға саясатының ID-і. Өзгерісті жоспарлап, алдын ала есептелген жалдау ақысын қараңыз да, жоспарды бір минут ішінде қолданыңыз:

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

Анықталған `account_id` — `OWNER` мәні.

::: warning Рұқсат шекарасы

Taira faucet қызметі өтінім берушінің аккаунтын жасай алады, бірақ бұл аккаунттарды тіркеуге немесе бүркеншік аттарды басқаруға жалпы өкілеттік бермейді. Басқа аккаунтты тіркеуге `CanRegisterAccount` рұқсаты қажет болуы мүмкін. Бүркеншік атқа сондай-ақ белсенді жалға алу және оның домені немесе деректер кеңістігі бойынша өкілеттік қажет.

:::

## Тексеру {#verify}

Конфигурациядағы ашық кілт, I105 кодталуы және бүркеншік ат байланысы бәрі бір канондық аккаунт ID-іне әкелетінін дәлелдеңіз:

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

Канондық аккаунт ID мәндерін сақтаңыз. Қолтаңбаларда, рұқсаттарда және транзакция нұсқауларында канондық ID мәндерін пайдаланыңыз. Бүркеншік атты қолданба шекарасында анықтаңыз. Операцияға пайдаланылған канондық аккаунт ID-ін сақтап қойыңыз.

## Ақауларды жою {#troubleshooting}

- Талдау немесе префикс қатесі әдетте мекенжай басқа желі профилі үшін кодталғанын білдіреді. Оны `--profile taira` арқылы қалыпқа келтіріп, сәйкес келмейтін мәндерді қабылдамаңыз.
- Аккаунт үшін `404` жауабы аккаунттың әлі жоқ екенін білдіреді. Жазу операциясын жібермес бұрын faucet өтінімін аяқтаңыз.
- Кері анықтау қызметінен келген `total: 0` көрінетін бүркеншік ат байланбағанын білдіреді; бұл аккаунтты іздеудің сәтсіздігі емес.
- `401` немесе `403` жалған ат бағытынан шектеулі деректер кеңістігін немесе жеткілікті дәл шешім рұқсаттарының болмауын көрсетеді. Альтернативті ретінде кең префиксті іздеуді қолданбаңыз.
- Канондық I105 ID талап етілетін жердің бәрінде оқуға ыңғайлы `name@domain.dataspace` мәні қабылдана бермейді. Алдымен оны анықтаңыз.
- Аккаунтты жергілікті тіркеу сәтті өтіп, бірақ Taira оны қабылдамаса, айырмашылық авторизацияда. `CanRegisterAccount` рұқсатын алыңыз; валидацияны айналып өту үшін аккаунт ID-ін өзгертпеңіз.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі канондық аккаунт мекенжайының іске асырылымы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- Бекітілген нұсқадағы [Torii есептік жазба нүктесінің жылдам тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) және [алиас маршрут тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [Аккаунттар](/kk/blockchain/accounts.md)
- [Деректер моделіндегі бүркеншік аттар](/kk/blockchain/data-model.md#aliases)
- [Атау беру ережелері](/kk/reference/naming.md)
- [Рұқсат токендері](/kk/reference/permissions.md)
