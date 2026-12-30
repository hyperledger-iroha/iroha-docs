---
translation_locale: kk
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Транзакцияларды жіберу және тексеру {#submit-and-verify-transactions}

## Нәтиже {#outcome}

Taira транзакциясын алдын ала тексеріңіз, комиссияның нақты алдын ала есебін қабылдаңыз, транзакцияға қол қойып жіберіңіз, Applied түпкіліктілігін күтіңіз және бекітілген транзакцияны хэші бойынша тексеріңіз.

<FlowScene name="feeQuote">

1. Клиент қол қойылмаған транзакцияны Torii-ге жіберіп, комиссияның алдын ала есебін сұрайды.
2. Torii нақты комиссияны қайтарады.
3. Клиент алдын ала есепті транзакцияға қосып, оған қол қояды.
4. Клиент қол қойылған транзакцияны бір рет жібереді.
5. Валидаторлар оны блокта бекітеді.
6. Клиент мәртебе `Applied` болғанша оны сұрап тұрады.

</FlowScene>

## Алғышарттар {#prerequisites}

- [Taira желісіне қосылу](./connect-to-taira.md) бетінде алынған, қаржыландырылған `taira.client.toml` және `TAIRA_ACCOUNT_ID`.
- Ағымдағы `iroha` CLI және `jq`.
- Бір реттік Taira қол қоюшысы. Оның кілтін немесе осы жазу пәрмендерін Minamoto желісінде қайта пайдаланбаңыз.

## Қадамдар {#steps}

### 1. Соңғы нүктені, уәкілетті аккаунтты және комиссия балансын алдын ала тексеру {#_1-preflight-the-endpoint-authority-and-fee-balance}

Алдымен кезек снапшотын оқыңыз, содан кейін уәкілетті аккаунттың комиссия балансы көрінетініне көз жеткізіңіз.

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

Аккаунт немесе комиссия балансы болмаса, тоқтаңыз. Уәкілетті аккаунт төлей алмаса, жарамды нұсқау да комиссия бойынша қабылдаудан өтпейді.

### 2. Комиссияны алдын ала есептеу, қол қою және бір рет жіберу {#_2-quote-sign-and-submit-once}

CLI комиссияны алдын ала есептеу үшін дәл сол қол қойылмаған мазмұнды жібереді, қабылданған төлем ниетін транзакцияға байлайды, қол қояды және жібереді. JSON режимі транзакция хэшін, қол қойылған транзакцияны және қабылданған алдын ала есепті бірге қайтарады.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

Бұл мысалда `--no-wait` пайдаланбаңыз. Пәрмен сәтті түбіртекті жазбас бұрын растауды күтеді.

### 3. Өңдеу тізбегінің соңғы күйін күту {#_3-wait-for-terminal-pipeline-state}

HTTP сұранысының қабылдануына немесе кезекке қойылуына қарап сәттілік туралы қорытынды жасамай, типтелген мәртебе көмекші құралын пайдаланыңыз. `--wait` берілсе, пәрмен бүкіл желіден сұрайды және тек транзакция Applied болғанда ғана сәтті аяқталады.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` және `Expired` — қайталап көруге болатын сәтті күйлер емес, соңғы сәтсіздіктер. Транзакцияны өзгертпес немесе қайта құрастырмас бұрын олардың себебін жазып алыңыз.

### 4. Сақталған транзакцияны оқу {#_4-read-the-stored-transaction}

Өңдеу тізбегінің мәртебесі өңдеудің аяқталған-аяқталмағанын көрсетеді. Транзакция сұрауы қабылданған транзакция дәл сол хэшпен сақталғанын тексереді.

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

Блокчейн шолғышы — дәл сол транзакцияның тек оқуға арналған екінші көрінісі. Ол хэшті бас әріптермен және бақылау сомасымен бірге `hash:<HEX>#<CHECKSUM>` түрінде жазады.

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Өз нұсқауларыңызды жіберу үшін олардың JSON массивін `tx stdin` пәрменіне арна (pipe) арқылы беріңіз. `--emit-instructions` қосылса, CLI құралының кез келген жазу пәрмені нұсқауларын жібермей, экранға шығарады, ал `--stdin-instructions` арна арқылы келген нұсқауларды пәрменнің өз нұсқауларының алдына қояды. Мына мысал екі нұсқауды бір атомарлық транзакцияда жібереді:

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

Күйді өзгертетін нұсқаудан кейін соңында өзгертілген нысанды сұраңыз. [Метадеректер](./metadata.md), [Өзара алмастырылатын активтер](./fungible-assets.md) және [NFT](./nfts.md) мысалдарында операциядан кейінгі күйді осылай оқу бар.

## Тексеру {#verify}

Үш жазбаның барлығы бір хэш бойынша сәйкес келетінін және блок шолушысы `Rejected` емес, `Committed` деп хабарлайтынын тексеріңіз:

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

Жіберу түбіртегі мен соңғы мәртебені сынақ айғағы ретінде сақтаңыз. Оларда қол қою кілті емес, транзакцияның жалпыға ашық материалы болады.

## Ақауларды жою {#troubleshooting}

- HTTP `202` немесе кезектегі мәртебе тек қабылдауды дәлелдейді. Applied, Rejected, Expired мәртебесіне немесе шектеулі тайм-аутқа жеткенше типтелген мәртебені сұрап тұрыңыз.
- Жіберу хэшті қайтарғаннан кейін тайм-аутпен аяқталса, басқа транзакция құрастырмас бұрын сол хэшті сұраңыз. Тексермей қайта жіберу жаңадан есептелген және қол қойылған мазмұн жасайды.
- Екі рет жіберуге болмайтын төлемге `tx prepare --journal <DIR> < instructions.json` арқылы қол қойып, содан кейін оны `tx submit --journal <DIR>` арқылы жіберіңіз. Үзілістен кейін `tx resume` дәл сол қол қойылған транзакцияны қадағалайды және ешқашан жаңасын жібермейді.
- Комиссияның алдын ала есебі қол қойылғанға дейін қабылданбауы мүмкін. `--fee-payer authority` опциясын, уәкілетті аккаунттың XOR балансын және желі ID-ін тексеріңіз.
- `Rejected` әдетте нұсқау валидациясының, рұқсаттардың, комиссиялардың немесе ескірген күйдің мәселесін көрсетеді. Бұл — сәтсіз орындаудың бекітілген дәлелі, оны тасымал деңгейіндегі қайталап көруге болатын қате деп санамаңыз.
- Applied мәртебесінен кейін бірден шолғыштан `404` келуі сіз қосылған түйіннің бір блокқа артта қалғанын білдіруі мүмкін. Оқуды қайталаңыз; транзакцияны қайта жібермеңіз.
- Артықшылықты нұсқау жасалған жергілікті желіде жұмыс істеп, бірақ Taira оны қабылдамаса, Taira желісіндегі нақты рұқсатты немесе басқару бөлген атаулар кеңістігін алыңыз. Жергілікті нәтиже жалпыға ашық желіде өкілеттік бермейді.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі транзакцияны жіберу және комиссияны алдын ала есептеу іске асырылымы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Бекітілген коммиттегі транзакцияны растау іске асырылымы және тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [Транзакциялар](/kk/blockchain/transactions.md)
- [CLI нұсқаулығы](/kk/get-started/operate-iroha-via-cli.md)
- [Torii соңғы нүктелері](/kk/reference/torii-endpoints.md)
