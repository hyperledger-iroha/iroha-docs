---
translation_locale: kk
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Метадеректер {#metadata}

## Нәтиже {#outcome}

Taira желісінде метадеректерді оқыңыз, комиссия төлеушісі айқын көрсетілген транзакциямен бір аккаунт метадерегінің мәнін орнатып, тексеріңіз және сол мәнді қайта алып тастаңыз. Метадеректер — аккаунтта, доменде, актив анықтамасында, NFT нысанында немесе триггерде сақталатын JSON мәндерінің шағын сөздігі.

## Алғышарттар {#prerequisites}

- `curl`, `jq`, Python 3.11 немесе одан кейінгі нұсқа және ағымдағы `iroha` CLI.
- [Taira желісіне қосылу](./connect-to-taira.md) бетінен алынған, қаржыландырылған `taira.client.toml`.
- Нысаналы аккаунттың метадеректерін өзгерту өкілеттігі. Мысал конфигурацияланған уәкілетті аккаунттың өзіне бағытталған; басқа аккаунт үшін нақты рұқсат қажет.

## Қадамдар {#steps}

### 1. Метадеректерді қол қоюшысыз оқу {#_1-read-metadata-without-a-signer}

Метадеректер — тексерілген `Name` кілттерін JSON мәндеріне сәйкестендіретін сөздік. Бос сөздіктер мен сүзгіден кейінгі бос шығыс — жарамды нәтижелер.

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

Метадеректерді шағын сипаттама немесе индекстеу өрістері үшін пайдаланыңыз. Үлкен мазмұндарды тізілімнен тыс орналастырып, олардың орнына дайджест, URI немесе SoraFS сілтемесін сақтаңыз.

### 2. Нысаналы аккаунтты анықтау {#_2-derive-the-target-account}

Taira конфигурациясынан тек ашық кілтті оқып, оны доменсіз канондық I105 түріне түрлендіріңіз.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. Бір JSON мәнін орнату {#_3-set-one-json-value}

Стандартты кірістен оқылған JSON аккаунттың `cookbook_profile` мәніне айналады. Ол [канондық JSON](/kk/blockchain/metadata.md#json-input-for-the-cli) болуы тиіс: кілттері сұрыпталған, бос орынсыз және соңында жол ауысуы жоқ. Жаһандық `--metadata <PATH>` опциясы басқаша жұмыс істейді: ол сөздікті аккаунтқа емес, транзакцияның өзіне тіркейді.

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

CLI қол қоюдан бұрын Taira ақы активіндегі нақты ақы бағасын алады, содан кейін транзакцияны жіберіп, жұмысын аяқтамас бұрын Applied түпкілікті күйін күтеді.

::: warning Рұқсат шекарасы

Әр нысанды кім өзгерте алатынын желінің орындаушы модулі шешеді. Басқа аккаунтты жаңарту үшін әдетте `CanModifyAccountMetadata` қажет; домендердің, актив анықтамаларының, NFT нысандарының және триггерлердің нысанға тән өз метадерек рұқсаттары бар. Жергілікті түрде жаттығу үшін дәл сол пәрмендерді `./localnet/client.toml` файлымен және сол аккаунттың канондық I105 ID-імен орындаңыз.

:::

### 4. Кілтті алып тастау {#_4-remove-the-key}

Алдымен бекітілген мәнді оқып, содан кейін оны алып тастайтын бөлек транзакцияны жіберіңіз.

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

Python қолданбалары үшін сәйкес типтелген құрастырушылар — `Instruction.set_account_key_value` және `Instruction.remove_account_key_value`; оларды [Python практикалық сабағындағы](/kk/guide/tutorials/python.md#shared-setup) күтетін көмекші функциямен жіберіңіз.

## Тексеру {#verify}

Мәнді орнататын транзакциядан кейін `meta get` ішінде `version: 1` бар нысанды қайтаруы тиіс. Алып тастағаннан кейін тікелей іздеу енді мән қайтармауы тиіс:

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

Аккаунтты бөлек оқу метадерек кілтінің жоқтығын желі немесе аккаунт ақауынан ажыратады. Өндірістік код мәнді орнатқаннан кейін бүкіл JSON мәнін де тексеруі керек.

## Ақауларды жою {#troubleshooting}

- Стандартты кірісте бір жарамды JSON мәні болуы тиіс. Жолдарға JSON тырнақшалары қажет; нысандар мен массивтер дұрыс құрылған болуы керек.
- Метадеректер кілттері — `Name` мәндері және талдаудан кейін бас және кіші әріптерді ажыратады. Схеманың әр өзгерісіне нұсқасы бар кілттер жасамай, кілттердің тұрақты жиынын сақтаңыз.
- `--metadata` — транзакция метадеректері; ол тізілім нысанының метадеректерін орнатпайды. Соңғысы үшін сол нысанның `meta set` ішкі пәрменін пайдаланыңыз.
- Жазудан кейін бірден ескі мәннің шығуы оқу сұрауының бір блокқа артта қалған түйінге түскенін білдіруі мүмкін. Қайта жібермес бұрын сұрауды қайталаңыз.
- Рұқсаттың жоқтығынан қабылдамау мақсатты нысан мен өкілеттік шекарасын көрсетеді. Жергілікті желіде жаттығыңыз немесе нақты токенді сұраңыз; қол жеткізуді бақылауды айналып өту үшін қолданбаның құпия деректерін жалпыға ашық метадеректер өрісіне көшірмеңіз.
- Метадеректерде жеке кілттерді, өңделмеген жеке идентификаторларды, қол жеткізу токендерін немесе үлкен құжаттарды ешқашан сақтамаңыз.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі метадеректер сұрауының интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [Бекітілген коммиттегі Python SDK транзакция құрастырғыштары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [Метадеректер](/kk/blockchain/metadata.md)
- [Метадеректер және тізілімде сақтау нұсқалары](/kk/guide/configure/metadata-and-store-assets.md)
- [Нұсқаулар анықтамасы](/kk/reference/instructions.md)
- [Рұқсат токендері](/kk/reference/permissions.md)
