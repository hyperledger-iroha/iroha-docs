---
translation_locale: kk
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Активтер {#assets}

Iroha активі — аккаунт ұстайтын сандық баланс. Әрбір нақты баланс `AssetDefinition` анықтамасына сілтейді, ал анықтама сол активтің қалай аталатынын, эмиссияланатынын, көрсетілетінін және бөлінетінін сипаттайды.

## Актив анықтамасы {#asset-definition}

`AssetDefinition` мыналарды қамтиды:

- `id`: актив анықтамасының канондық мекенжайы
- `name`: адамға түсінікті көрсетілетін атау
- `description`: адамға түсінікті міндетті емес сипаттама
- `alias`: `<name>#<domain>.<dataspace>` немесе `<name>#<dataspace>` түріндегі міндетті емес бүркеншік ат
- `spec`: баланстардың сандық дәлдігі мен шектеулері
- `mintable`: эмиссиялану мүмкіндігінің саясаты
- `logo`: міндетті емес `SoraFS` URI мекенжайы
- `metadata`: «кілт — мән» түріндегі кез келген метадеректер
- `balance_scope_policy`: баланстар жаһандық па, әлде деректер кеңістігімен шектелген бе
- `owning_domain`: анықтама тиесілі домен, егер бар болса
- `owned_by`: анықтаманы тіркеген немесе оған иелік ететін аккаунт
- `total_quantity`: шығарылған жалпы мөлшер
- `confidential_policy`: активпен жасалатын жасырылған операциялардың саясаты

Актив анықтамаларының ID мәндері — мазмұны көрінбейтін канондық мекенжайлар. Анықтама домен мен атаудан құрастырылғанда, Iroha пайдаланушы интерфейсі (UX) мен сұраулар үшін сол домен/атау көрінісін сақтай алады, бірақ канондық мәтін түрі — жасалған мекенжай.

## Актив балансы {#asset-balance}

`Asset` мыналарды қамтиды:

- `id`: актив анықтамасын, ұстаушы аккаунтты және міндетті емес баланс ауқымын біріктіретін `AssetId`
- `value`: `Quantity` балансы, ол теріс бола алмайды

Иеленушінің есептік жазбасы канондық әрі доменсіз. Актив анықтамасы деректер кеңістігімен нақтыланған домен аясында көрсетілуі мүмкін, мысалы, `payments.universal`.

Бастапқыда актив анықтамасына оны тіркеген есептік жазба иелік етеді. Бастапқы блокта актив анықтамасын қазынашылыққа, ал доменді сақтаушыға беріңіз. Желі іске қосылғаннан кейін актив шығару құқығы қазынашылықта қалады. Доменді беру актив шығаруға құқық бермейді әрі клиенттердің шоттарындағы қалдықтарды басқа шотқа ауыстырмайды.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Эмиссиялану мүмкіндігі {#mintability}

Актив анықтамалары эмиссиялану мүмкіндігінің мына режимдерін қолдайды:

| Режим | Мағынасы |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Жалпы көлемі икемді. Активті қайта-қайта эмиссиялауға және жоюға болады. |
| `Once` | Жалпы көлемі тұрақты токен. Оны бір рет эмиссиялауға, содан кейін жоюға болады. |
| `Not` | Жоюға болатын, бірақ қайта эмиссияланбайтын, жалпы көлемі тұрақты токен. |
| `Limited(n)` | Саясат активтің жаңа бірліктерін қосымша операциялардың шектеулі санында шығаруға рұқсат береді. |

Кәдімгі икемді активтер үшін `Infinitely`, ал жалпы көлемі тұрақты немесе шектелген активтер үшін `Once` не `Limited(n)` пайдаланыңыз. Активтің жалпы көлемі бұрыннан белгіленген болмаса, `Not` мәнін бастапқы саясат ретінде пайдаланбаңыз.

## Баланс ауқымы {#balance-scope}

`balance_scope_policy` баланстардың қалай топталатынын басқарады:

- `Global`: әр аккаунт пен актив анықтамасына бір баланс бөлімі
- `DataspaceRestricted`: баланстар деректер кеңістігінің контексті бойынша бөлінеді

Бір актив анықтамасы бірнеше SORA Nexus деректер кеңістігінде қолданылып, бірақ баланстар оқшау қалуы керек болса, деректер кеңістігімен шектелген баланстар пайдалы.

## Taira желісінде сынап көру {#try-it-on-taira}

Мына тек оқу шақырулары жалпыға ашық Taira сынақ желісіндегі нақты актив анықтамаларын көрсетеді:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Taira желісіндегі ағымдағы XOR комиссия активінің анықтамасын табыңыз:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Метадеректері бар анықтамаларды іздеңіз:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Үш мысал да — оқу операциялары. Taira желісінде актив шығару, жою немесе аудару үшін тест токендерін беру қызметінен қаржыландырылған есептік жазбаны және [Taira және Minamoto арқылы SORA Nexus жүйесінде қолданба әзірлеу](/kk/get-started/sora-nexus-dataspaces.md) бөліміндегі тексерілетін үдерісті пайдаланыңыз.

Taira желісіндегі комиссия төленетін актив мысалы үшін алдымен [Taira желісінде тестілік XOR алу](/kk/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) бөліміндегі дайындау қадамы бар токен беру үдерісі арқылы қол қоюшыны қаржыландырыңыз. Содан кейін `ledger asset mint`, `ledger asset burn` және `ledger asset transfer` пәрмендеріне `--fee-payer authority` параметрін беріңіз; CLI қол қою алдында нақты комиссияны Taira комиссия активімен бағалайды:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## Нұсқаулар {#instructions}

Активтерді Iroha арнайы нұсқаулары арқылы тіркеуге, эмиссиялауға, жоюға және аударуға болады:

- [`Register` және `Unregister`](/kk/blockchain/instructions.md#un-register)
- [`Mint` және `Burn`](/kk/blockchain/instructions.md#mint-burn)
- [`Transfer`](/kk/blockchain/instructions.md#transfer)
- [`SetKeyValue` және `RemoveKeyValue`](/kk/blockchain/instructions.md#setkeyvalue-removekeyvalue)

Әдепкі бойынша мына ережелер қолданылады:

| Әрекет | Кім орындай алады | Басқа аккаунттарға арналған токендер |
| --- | --- | --- |
| Доменде анықтаманы тіркеу | Домен иесі | Жоқ |
| Эмиссиялау | Анықтама иесі | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Жою | Баланс ұстаушысы немесе анықтама иесі | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Балансты аудару | Баланс ұстаушысы | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

Анықтама иесі аккаунттарға шектеу де қоя алады: аударымдарды бұғаттау, белгілі бір кезеңде шығатын соманы шектеу немесе балансты шектеу. [Актив аударымдарын бақылау](/kk/blockchain/financial-instruments.md#asset-transfer-controls) бөлімін қараңыз.

Сондай-ақ қараңыз:

- [CLI нұсқаулығы](/kk/get-started/operate-iroha-via-cli.md)
- [Rust практикалық сабағы](/kk/guide/tutorials/rust.md)
- [Python практикалық сабағы](/kk/guide/tutorials/python.md)
- [JavaScript/TypeScript практикалық сабағы](/kk/guide/tutorials/javascript.md)
- [Деректер моделі](/kk/blockchain/data-model.md)
- [NFT](/kk/blockchain/nfts.md)
- [Активтерге арналған кіріктірілген эскроу](/kk/blockchain/escrow.md)
- [Қаржы құралдары](/kk/blockchain/financial-instruments.md)
