---
translation_locale: kk
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Iroha 3 жүйесін CLI арқылы басқару {#operate-iroha-3-via-cli}

`iroha` екілік файлы — Iroha 3 жүйесінің пәрмен жолы клиенті. Оны тізілім күйін сұрау, транзакцияларды жіберу және оператор соңғы нүктелерін қарау үшін пайдаланыңыз.

## 1. Алғышарттар {#_1-prerequisites}

Алдымен жергілікті желіні іске қосыңыз:

- [Iroha 3 желісін іске қосу](./launch-iroha.md)

Төмендегі мысалдар `iroha` файлы `PATH` айнымалысында бар деп есептейді және [Iroha 3 желісін іске қосу](./launch-iroha.md) бетінде жасалған жергілікті желінің клиент конфигурациясын пайдаланады:

```bash
./localnet/client.toml
```

## 2. CLI құралын негізгі баптау {#_2-basic-cli-setup}

Жоғарғы деңгейлі анықтаманы көрсетіңіз:

```bash
iroha --help
```

Әрбір топ пен пәрменнің өз анықтамасы бар, мысалы, `iroha ledger asset --help`. CLI мына жоғарғы деңгейлі пәрмен топтарына бөлінген:

| Топ | Не үшін пайдаланылады |
| --- | --- |
| `account` | аккаунттар, олардың метадеректері, рөлдері, рұқсаттары және тарихы |
| `ledger` | домендер, активтер, NFT, рөлдер, параметрлер, көп қолтаңбалы аккаунттар, блоктар және оқиғалар |
| `tx` | транзакция мәртебесі, топтамалар және транзакцияға арналған көмекші құралдар |
| `explorer` | сүзгілері мен беттеуі бар блокчейн шолғышының таспалары |
| `trigger` | триггерлерді тіркеу, қарау және іске қосу |
| `contract` | келісімшарт коды, бүркеншік аттар, шақырулар, тек оқу шақырулары және жергілікті жөндеу |
| `app` | бүркеншік атты орнату және басқару сияқты қолданба API-іне арналған көмекші құралдар |
| `dataspace` | деректер кеңістігінің анықтамасын жоспарлау, қолдану және тексеру |
| `ops` | оператор диагностикасы |
| `taira` | Taira сынақ желісі: диагностика, faucet қызметі және желіге қосылу |
| `tools` | мекенжайды түрлендіру, кілтке арналған көмекші құралдар және басқа әзірлеуші утилиталары |
| `offline`, `soracloud`, `sccp` | офлайн кодтауыштар мен есептер, SoraCloud қолданба қызметтері және SORA желісінің тізбекаралық аударымдары мен дәлелдемелері |

Жалпы опциялар топ атауының алдында жазылады:

| Опция | Әсері |
| --- | --- |
| `--config <PATH>` | клиент конфигурациясын таңдайды |
| `--fee-payer authority` | транзакция комиссиясын қол қоятын аккаунт төлейді; әрбір жіберілетін транзакцияда комиссия төлеушісі айқын көрсетілуі керек |
| `--output-format text` немесе `json` | шығыс пішімін таңдайды; әдепкісі — терминалда мәтін, ал деректер басқа бағдарламаға берілгенде JSON |
| `--machine` | қатаң автоматтандыру режимі: JSON шығысы және қосымша конфигурация ізделмейді |

Комиссияны демеуші төлеуі үшін `--fee-payer sponsor` опциясын демеушінің `--fee-program` және `--fee-program-revision` мәндерімен бірге пайдаланыңыз.

## 3. Жалпыға ашық Taira сынақ желісін сынап көру {#_3-try-the-public-taira-testnet}

Жергілікті түйінді іске қоспай және қол қоюшы жасамай тұрып, Taira желісінде тек оқу тексерулерін орындап көруге болады. Бұл пәрмендер Torii қызметінің жалпыға ашық JSON маршруттарын пайдаланады және сынақ желісінің XOR токенін жұмсамайды.

Taira мәртебесін тексеріңіз:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

Аутентификацияланбаған оқырманға көрінетін домендерді тізімдеңіз:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

Бірнеше актив анықтамасын және олардың ағымдағы жалпы көлемін көрсетіңіз:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Ағымдағы `iroha` екілік файлы болса, Taira диагностикасының көмекші құралын іске қосыңыз:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml` файлын қол қойылатын пәрмендерді сынауға дайын болғанда ғана жасаңыз. Конфигурацияны [SORA Nexus деректер кеңістіктеріне қосылу](/kk/get-started/sora-nexus-dataspaces.md) бетінен, ал faucet қызметін [Taira желісінде сынақ XOR алу](/kk/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) бетінен қараңыз. Faucet қызметі аккаунтты қаржыландырғанша, Taira желісінде жазу пәрмендерін іске қоспаңыз.

Баланс көрінгеннен кейін шағын транзакция жіберіңіз:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. Тізіліммен жұмыс істеудің негізгі пәрмендері {#_4-basic-ledger-commands}

Барлық домендер тізімін көрсетіңіз:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

Тізім пәрмендерінің опциялары ортақ: `--filter`, `--sort`, `--select`, `--limit` және `--cursor`. Мысалы, актив анықтамаларын тек екі өріспен көрсетіңіз:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

Клиент аккаунтының XOR балансын оқыңыз:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

Қарапайым ping транзакциясын жіберіңіз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

Транзакция жіберетін пәрмен комиссияны алдын ала есептейді, қол қояды, жібереді және транзакция қолданылғанша күтеді. Түбіртекте оның `hash` мәні болады. Транзакцияны қайта табу үшін осы мәнді пайдаланыңыз:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

Жақында жасалған блокты оқыңыз немесе блок оқиғаларына жазылыңыз:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` әр оқиғаны Base64 пішімінде кодталған Norito түрінде шығарады. Оқиғаларды JSON түрінде оқу үшін [оқиғалар ағынының маршрутын](/kk/cookbook/stream-events.md) пайдаланыңыз.

### Домен жасау {#create-a-domain}

Домен — жалға алынатын атау, сондықтан `ledger domain` тобында `register` пәрмені жоқ. Musubi әмияны бір жылдық жалдау ақысын алдын ала есептеп, төлейді және доменді аккаунтыңызға тіркейді:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` қол қоюшыны Musubi құралының жеке әмиян қоймасына `local` атауымен көшіреді. `--wallet` көрсетілмесе, екі пәрмен де `default` атты әмиянды пайдаланады.

`iroha` клиенті дәл осыны өзіңіз алдымен қарап шығатын JSON ниетінен де орындай алады. Ниет [SNS тіркеуші API-інде](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) сипатталған. Жоспарды бір минут ішінде қолданыңыз немесе қайта жасаңыз:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

Ниет деректер кеңістігінің ID-ін, канондық ие аккаунтын, жалдау мерзімін және ағымдағы алдын ала есептің бақылау мәндерін бекітеді. Бақылау мәндерін басқа желіден қолмен көшірмеңіз.

## 5. Оператор пәрмендері {#_5-operator-commands}

Консенсус операторының пәрмендері валидаторлар қабылдайтын кілтті талап етеді. Оны `client.toml` файлында сақтамаңыз, тек иесі оқи алатын файлды айқын көрсетіңіз. Жол абсолютті болуы тиіс. Жасалған жергілікті желіде мұндай кілт бар:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

Кезектің, өңдеу тізбегінің, сайлаулардың және жолақтардың сенімді дереккөз болып саналмайтын диагностикасы:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

Консенсус жолақтары және олардың әрқайсысындағы осы түйіннің күйі:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

Валидаторлардың тәртіп бұзуы туралы тіркелген дәлелдер:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

`ops sumeragi params` сияқты кейбір оператор пәрмендеріне `developer` немесе `full` [телеметрия профилі](/kk/reference/torii-endpoints.md#telemetry-profiles) бар түйін де қажет. Жасалған жергілікті желі `extended` профилін пайдаланады. Тізбектегі параметрлерді оператор кілтінсіз оқу үшін мынаны пайдаланыңыз:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. Әрі қарай не оқу керек {#_6-where-to-go-next}

- [Мысалдар жинағы](/kk/cookbook/)
- [SDK практикалық сабақтары](/kk/guide/tutorials/)
- [Torii соңғы нүктелері](/kk/reference/torii-endpoints.md)
- [Iroha екілік файлдарымен жұмыс істеу](/kk/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

Пәрмендердің толық анықтамасын Markdown файлына жазу үшін мынаны іске қосыңыз:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
