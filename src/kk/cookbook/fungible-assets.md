---
translation_locale: kk
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Өзара алмастырылатын активтер {#fungible-assets}

## Нәтиже {#outcome}

Өз токеніңізді жасаңыз. Taira желісіндегі қолданыстағы актив анықтамаларын қарап шығып, содан кейін жасалған жергілікті желіде активті тіркеңіз, эмиссиялаңыз, аударыңыз және жойыңыз, баланстарды тексеріңіз. Мысал префикссіз канондық Base58 актив анықтамасы ID мәндерін, домені көрсетілген бүркеншік аттарды, доменсіз I105 аккаунт ID мәндерін және комиссия төлеушіні айқын көрсетуді пайдаланады.

## Алғышарттар {#prerequisites}

- `curl`, `jq`, Node.js 24 және ағымдағы `iroha`, `kagami` және `musubi` екілік файлдары.
- Taira желісіне тек оқу үшін қол жеткізу.
- Жазу қадамдары үшін [Iroha желісін іске қосу](/kk/get-started/launch-iroha.md) бетінен алынған, `./localnet/client.toml` файлы және `http://127.0.0.1:8080` мекенжайындағы Torii қызметі бар жасалған жергілікті желі.

## Қадамдар {#steps}

### 1. Taira анықтамаларын қол қоюшысыз қарап шығу {#_1-inspect-taira-definitions-without-a-signer}

Актив анықтамаларында мөлдір емес Base58 ID, көрсетілетін атау, шығару саясаты, сандық масштаб, міндетті емес алиас, иесі, міндетті емес иелік ететін домен немесе деректер кеңістігі, баланс саясаты және жалпы саны болады. Нақты баланс сонымен қатар оны ұстаушы есептік жазбаны және міндетті емес деректер кеңістігінің аясын қамтиды.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript нұсқасын `node taira-assets.mjs` пәрменімен орындаңыз. Активтердің жалпыға ашық ID мәндері — таза Base58 мәндері; `cookbook_credit#docs.universal` сияқты оқуға ыңғайлы мән — сол ID мәндерінің бірін көрсететін бүркеншік ат.

### 2. Жергілікті уәкілетті аккаунт пен алушы аккаунтты дайындау {#_2-prepare-the-local-authority-and-destination}

Әрбір актив анықтамасы оны жасаушы иелік ететін доменге тиесілі. Жергілікті клиент аккаунты үшін домен алыңыз:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Клиенттің аккаунт ID-ін оның ашық кілтінен алып, содан кейін активті қабылдайтын екінші аккаунтты жасаңыз. Ешбір жеке кілт экранға шығарылмайды.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

Осы желіде басқа мысалды орындап қойған болсаңыз, `musubi`, `kagami` және `account register` пәрмендерін өткізіп жіберіп, тек айнымалыларды орнатыңыз.

### 3. Сандық анықтаманы тіркеу {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` сияқты бүркеншік ат адамдарға Base58 ID орнына оқуға ыңғайлы атауды пайдалануға мүмкіндік береді. Домен иесі сол домендегі актив бүркеншік аттарын басқару рұқсатын өзіне бере алады:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI `payload` мәнін тек бос орынсыз [канондық JSON](/kk/blockchain/metadata.md#json-input-for-the-cli) түрінде қабылдайды.

Анықтаманы тіркеңіз. `2` масштабы үтірден кейін екі ондық таңбаға рұқсат береді; `--mint-once` берілмесе, әдепкі `Infinitely` саясаты сақталады.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

Бұл ID — жабық желіге арналған мысал. Taira желісіндегі анықтамаға өз ID-і және аккаунтыңыз сол желіде жалға алған домен қажет. Rust тілінде `AssetDefinitionId::derive_from_components(domain, name)` доменіңіз бен актив атауынан жарамды ID шығарады.

### 4. Эмиссиялау, аудару және жою {#_4-mint-transfer-and-burn}

Барлық жазу пәрмені комиссия төлеуші ретінде уәкілетті аккаунтты айқын таңдайды. CLI қол қоймас бұрын дәл сол транзакцияның комиссиясын алдын ала есептейді және әдепкі бойынша нәтижені күтеді.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

Жоюдан кейін бастапқы баланс `64.50`, алушы балансы `25.50` және жалпы мөлшер `90.00` болуы керек.

::: warning Рұқсат шекарасы

Taira-да әр жазу операциясы үшін `--fee-payer authority` пайдаланыңыз; CLI қол қоюдан бұрын Taira ақы активіндегі нақты ақы бағасын алады. Тіркеу үшін анықтаманың `--domain` доменіне иелік ету қажет, ал алиасқа қосымша `CanManageAssetDefinitionAlias` керек. Шығару үшін анықтамаға иелік ету немесе `CanMintAssetWithDefinition` не `CanMintAssetToAccount` рұқсатына ие болу қажет; аудару мен жою бастапқы баланс бойынша өкілеттікті талап етеді. Faucet қаржыландырған есептік жазба автоматты түрде эмитент болып саналмайды.

:::

## Тексеру {#verify}

Алдымен екі нақты балансты, содан кейін анықтаманы оқыңыз. Сәттілік өлшемі — операциядан кейінгі күйге жіберілген осы сұраулар; жіберу түбіртегінің өзі жеткіліксіз. Соңғы пәрмен барлық ұстаушының тізімін шығарады:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Қолданбадағы тексерулер сандық мәндерді екілік өзгермелі нүктелі сандар емес, тұрақты нүктелі ондық сандар ретінде салыстыруы, сондай-ақ аккаунтпен қатар анықтама ID-ін де тексеруі керек.

## Ақауларды жою {#troubleshooting}

- `#` таңбасы бар ID — канондық актив анықтамасы ID-і емес, бүркеншік ат немесе нақты баланс литералы. `--definition` опциясымен таза Base58 мәнін пайдаланыңыз немесе байланған бүркеншік атты `--definition-alias` арқылы беріңіз.
- `Scale` қателері мөлшердегі бөлшек цифрлар саны анықтама рұқсат еткеннен көп екенін білдіреді.
- `Mintability` себебімен қабылдамау `Once`, `Not` немесе `Limited(n)` саясаты бойынша эмиссия мүмкіндігі таусылғанын немесе оған тыйым салынғанын білдіреді. Тарихты қайта жазбаңыз; анықтама сұрауы қайтарған саясатты пайдаланыңыз.
- Әдепкі бойынша тіркелмеген аккаунт ID-іне аудару сол аккаунтты жасайды. Желі мұны өшіріп қоюы мүмкін, сондықтан 2-қадам алдымен алушы аккаунтты тіркейді.
- `Can't register asset definition` қол қоюшының `--domain` ішіндегі доменге ие емес екенін білдіреді. `CanManageAssetDefinitionAlias` туралы қате бүркеншік атқа қатысты рұқсаттың берілмегенін білдіреді.
- Комиссияға байланысты бас тарту нұсқау орындалғанға дейін болады. Төлеушіні таңдап, оның XOR балансын тексеріңіз.
- Тұрақты жергілікті анықтама бұрынғы іске қосудан қалған болса, жаңа жергілікті желі жасап іске қосыңыз немесе оның бұрыннан бар күйімен жалғастырыңыз. Base58 ID орнына ешқашан пішімі дұрыс емес кездейсоқ жол қоймаңыз.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі активтің өмірлік циклінің интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Бекітілген коммиттегі Rust тілінде актив құрастыру мысалдары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Активтер](/kk/blockchain/assets.md)
- [Нұсқаулар](/kk/blockchain/instructions.md)
- [Рұқсат токендері](/kk/reference/permissions.md)
- [JavaScript және TypeScript](/kk/guide/tutorials/javascript.md)
