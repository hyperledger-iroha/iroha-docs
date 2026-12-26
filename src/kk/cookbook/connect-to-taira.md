---
translation_locale: kk
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Taira желісіне қосылу {#connect-to-taira}

## Нәтиже {#outcome}

Taira желісінің қолжетімді екенін растаңыз, жергілікті клиент конфигурациясынан канондық I105 аккаунт ID-ін алыңыз, қол қоюшыны сынақ желісінің XOR токенімен қаржыландырыңыз және комиссиясы алдын ала есептелген бір сынақ транзакциясын жіберіңіз. Бұл мысал Minamoto желісіне ешқашан жазу операциясын жібермейді.

## Алғышарттар {#prerequisites}

- `curl`, `jq`, Python 3.11 немесе одан кейінгі нұсқа, сондай-ақ [Iroha 3 орнату](/kk/get-started/install-iroha.md) бетіндегі `iroha` және `kagami` екілік файлдары.
- Taira тізбегі, желі ID-і, соңғы нүктесі, аккаунт профилі және сынақ желісіне арналған бөлек кілтпен жасалған `taira.client.toml` файлы. [Taira клиент конфигурациясын жасау](/kk/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) қадамдарын орындаңыз және файл мен оның кілтін нұсқаларды басқару жүйесіне қоспаңыз.

## Қадамдар {#steps}

### 1. Түйіннің іске қосылғанын оның дайындығынан ажырату {#_1-separate-liveness-from-readiness}

`/livez` және `/readyz` қарапайым мәтінмен жауап беретін тексерулер, ал `/status` JSON қайтарады. Жұмыс істеп тұрған түйін консенсусқа әлі қатыса алмаса, `/readyz` үшін `503` қайтаруы қалыпты жағдай.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez` маршрутын тек процестің жауап беретінін анықтау үшін пайдаланыңыз. Трафикті қабылдау туралы шешімге `/readyz` маршрутын қолданыңыз. Ол `Ready` деп немесе себебін атайтын бір сөйлеммен `503` деп жауап береді.

### 2. Жалпыға ашық диагностиканы іске қосу {#_2-run-the-public-diagnostics}

Бұл тексеру тек оқиды және қол қоюшының конфигурациясын жүктемейді:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Диагностика пәрмені DNS, TLS, тізбек немесе соңғы нүкте бойынша түбегейлі ақау хабарласа, жазуға көшпеңіз. Жалпыға ашық кезектің толып кетуі уақытша; күтіп, шектеулі қайталау саясатымен қайта көріңіз.

### 3. Құпияны экранға шығармай Taira аккаунт ID-ін алу {#_3-derive-the-taira-account-id-without-printing-a-secret}

Конфигурациядан тек ашық кілтті оқып, содан кейін оны Taira I105 профилімен кодтаңыз. Аккаунт ID-інде домен болмайды.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

Шығыста доменсіз канондық I105 мекенжайы болады. `wallet@payments.universal` сияқты атаулар — бүркеншік аттар, оларды қатаң аккаунт өрістерінде пайдаланбас бұрын анықтау керек.

### 4. Сынақ желісінің XOR токенін алу {#_4-claim-testnet-xor}

Taira комиссияны XOR (`xor#universal`) активімен алады. Faucet саясатын оқып, қол қойылған өтінім дайындаңыз және оны жіберіңіз. Аккаунтыңыз болмаса, faucet қызметі оны жасайды және өтінімнің комиссияларын төлейді.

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

`prepare` faucet қызметінің жұмыс дәлелдемесі есебін шешіп, қол қойылған өтінімді жаңа каталогқа сақтайды. `submit` оны жіберіп, нәтижесін күтеді. Содан кейін балансты оқыңыз:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create`, одан кейін `musubi wallet fund` дәл осы жұмысты екі пәрменмен, Musubi басқаратын кілтпен орындайды.

## Тексеру {#verify}

Лог нұсқауын жіберіп, JSON түбіртегін сақтаңыз және Applied түпкіліктілігін күтіңіз. Айқын көрсетілген `--fee-payer authority` таңдауы сіз қол қоятын мазмұнға кіреді, ал CLI қол қоймас бұрын комиссияның нақты алдын ала есебін алады. `--no-wait` опциясы берілмесе, жіберу растауды күтеді; мәртебені бөлек оқу өңдеу тізбегінің соңғы күйін дәлелдейді.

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

Соңғы пәрмен транзакция `Applied` соңғы мәртебесіне жеткеннен кейін ғана сәтті аяқталады. Хэшті сынақ айғақтарымен бірге сақтаңыз; онымен бірге жеке кілтті немесе толық клиент конфигурациясын ешқашан сақтамаңыз.

## Ақауларды жою {#troubleshooting}

- `/livez` және `/status` жұмыс істеп тұрғанда да `/readyz` маршруты `503` қайтаруы мүмкін. Түйінді күтіңіз; кілттерді қайта жасау оның дайындығын өзгертпейді.
- Faucet қызметінен келген `404` бұл орналастыруда ондай қызмет жоқ екенін білдіреді. `502` немесе тайм-аут — жалпыға ашық қызметтің ақауы; кейінірек қайталап көріңіз. `submit` үзіліп қалса, басқа өтінім дайындамас бұрын `taira account faucet resume --journal ./taira-faucet-journal` пәрменін орындаңыз.
- Желі ID-інің қатесі Taira желісі қайта басталғанын немесе конфигурация басқа желіге арналғанын білдіреді. `network_id` мәнін оператор жариялаған мәнмен салыстырыңыз.
- I105 префиксінің қатесі ашық кілттің қате профильмен кодталғанын білдіреді. `iroha tools address convert --profile taira` пәрменін қайта орындаңыз.
- Комиссияның алдын ала есебінің қабылданбауы әдетте уәкілетті аккаунтта XOR жоқ екенін немесе комиссия төлеуші айқын таңдалмағанын білдіреді.
- Бұл сынақ сәтті өткеннен кейін де тіркеу, эмиссиялау немесе атаулар кеңістігін басқару қабылданбауы мүмкін. Ол операцияларға орындау ортасының бөлек рұқсаттары қажет; Taira желісінде қол жеткізу рұқсаты берілмеген болса, оларды жасалған жергілікті желіде сынап көріңіз.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі Taira CLI диагностикасының және faucet қызметінің бастапқы коды](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [Бекітілген коммиттегі комиссияны айқын таңдау және CLI арқылы жіберу бастапқы коды](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Taira аккаунты және faucet нұсқаулығы](/kk/get-started/sora-nexus-dataspaces.md)
- [Клиент конфигурациясы](/kk/guide/configure/client-configuration.md)
- [Транзакциялар](/kk/blockchain/transactions.md)
