---
translation_locale: kk
translation_source: /blockchain/instructions.md
translation_source_hash: 6253ae73576c5407b17489a45e726988133f585ed2bb1dfa12b9c1c7c999747f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha арнайы нұсқаулары {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/kk/reference/binaries.md)

[Iroha қалай жұмыс істейтінін](/kk/blockchain/iroha-explained) айтқанда, Iroha арнайы нұсқаулары (ISI) жаһандық күйді өзгертетінін атап өттік. Смарт-келісімшарттар да оны дәл осы нұсқаулар арқылы өзгертеді. Осы практикалық сабақтағы тілдерге арналған нұсқаулықтарды оқыған болсаңыз, бірнеше нұсқауды көріп те үлгердіңіз: `Register<Account>` және `Mint<Quantity, Asset>`.

Бұл бетте қолданбалардың көпшілігі пайдаланатын нұсқаулар түсіндіріледі. [Нұсқаулар анықтамасында](/kk/reference/instructions.md) барлық нұсқау тізілген және желі олардың қайсысын әдепкі бойынша қабылдайтыны көрсетілген.

| Нұсқау | Сипаттамасы |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Тіркеу және тіркеуден шығару](#un-register) | Блокчейндегі жаңа нысанға ID беру. |
| [Mint/Burn](#mint-burn) | Сандық активтерді немесе триггер қайталауларын эмиссиялау/жою. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Блокчейн нысандарының метадеректерін жаңарту. |
| [SetParameter](#setparameter) | Бүкіл тізбекке ортақ параметрді орнату. |
| [Grant/Revoke](#grant-revoke) | Рұқсаттар мен рөлдерді беру немесе алып тастау. |
| [Transfer](#transfer) | Иелік құқығын немесе актив құндылығын аудару. |
| [Кіріктірілген эскроу және актив құлыптары](#native-escrow-and-asset-locks) | Сандық активтерді протоколдық кастодиандық сақтауда құлыптау. |
| [Қаржы нұсқаулары](#financial-instructions) | Мәмілелер бойынша есеп айырысу, облигациялар мен репо жүргізу, лимиттер қою. |
| [Атомарлық құпия есеп айырысу](#atomic-private-settlement) | Құпия пулдар мен атомарлық бумаларды басқару. |
| [ExecuteTrigger](#executetrigger) | Триггерлерді орындау. |
| [Log/Custom/Upgrade](#other-instructions) | Орындау ортасының жұмысын логқа жазу, кеңейту немесе жаңарту. |

Iroha арнайы нұсқауларының қысқаша шолуынан бастайық: әр нұсқауды қандай нысандар үшін шақыруға болады және әр нысан үшін қандай нұсқаулар қолжетімді.

## Қысқаша мазмұны {#summary}

Әр нұсқау үшін оны орындауға болатын нысандар тізімі берілген. Мысалы, аудару нұсқалары иелік етуге болатын тізілім нысандары мен сандық активтерді қамтиды, ал эмиссиялау сандық активтер мен триггер қайталауларын қамтиды.

Кейбір нұсқаулар мақсатты аккаунтты немесе нысанды көрсетуді талап етеді. Мысалы, активтерді аударғанда оларды қай аккаунтқа аударатыныңызды әрқашан көрсетуіңіз керек. Ал бірдеңені тіркегенде тіркегіңіз келетін нысанның өзі ғана қажет.

| Нұсқау | Нысандар | Мақсатты нысан |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | кәдімгі доменді, деректер кеңістігінің және аккаунттың бүркеншік аттарын баптау | |
| [Тіркеу және тіркеуден шығару](#un-register) | аккаунттар, актив анықтамалары, NFT, рөлдер, триггерлер, түйіндер; доменді алып тастау | |
| [Mint/Burn](#mint-burn) | сандық активтер, триггер қайталаулары | аккаунттар немесе триггерлер |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | [метадеректері](./metadata.md) бар нысандар: домендер, аккаунттар, актив анықтамалары, NFT, RWA, триггерлер | |
| [SetParameter](#setparameter) | тізбек параметрлері | |
| [Grant/Revoke](#grant-revoke) | [рөлдер, рұқсат токендері](/kk/blockchain/permissions.md) | аккаунттар немесе рөлдер |
| [Transfer](#transfer) | домендер, актив анықтамалары, сандық активтер, NFT | аккаунттар |
| [Кіріктірілген эскроу және актив құлыптары](#native-escrow-and-asset-locks) | сандық актив эскроулары, актив құлыптары, шартты эскроулар | сатып алушылар, алушы аккаунттар немесе дау бойынша бөлу үлестері |
| [Қаржы нұсқаулары](#financial-instructions) | есеп айырысу бөліктері, облигациялар, репо келісімдері, актив аударымдарын бақылау құралдары | аккаунттар |
| [Атомарлық құпия есеп айырысу](#atomic-private-settlement) | маршрутпен шектелген құпия пулдар, саясатты ауыстырулар, түпкілікті аяқталған бумалар және тоқтату белгілері | |
| [ExecuteTrigger](#executetrigger) | триггерлер | |
| [Log/Custom/Upgrade](#other-instructions) | логтар, орындаушы модульге тән мазмұндар, орындаушы модульді жаңартулар | |

ISI нұсқауларын басқаша, олар қай тізілім нысанына қатысты екеніне қарай да қарастыруға болады:

| Нысан | Нұсқаулар |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Аккаунт | аккаунттарды тіркеу/тіркеуден шығару, активтерді алу, аккаунт метадеректерін жаңарту, рұқсаттар мен рөлдерді беру/қайтарып алу |
| Домен | домен баптауын қамтамасыз ету, домендерді тіркеуден шығару, домен иелігін аудару, домен метадеректерін жаңарту |
| Актив анықтамасы | анықтамаларды тіркеу/тіркеуден шығару, иелік құқығын аудару, метадеректерді жаңарту |
| Актив | сандық мөлшерді эмиссиялау/жою, сандық мөлшерді аудару |
| Эскроу | кіріктірілген кастодиандық сақтау жазбаларын ашу, қабылдау, төлем жіберілді деп белгілеу, босату, күшін жою, дау ашу, шешу, аттестаттау, ішінара төлеу немесе мерзімін аяқтау |
| NFT | NFT тіркеу/тіркеуден шығару, иелік құқығын аудару, метадеректерді жаңарту |
| RWA | лоттарды тіркеу, мөлшерді аудару, уақытша ұстап қалу/босату, мұздату/мұздатуды алып тастау, өтеу, біріктіру, метадеректер мен бақылау құралдарын жаңарту |
| Триггер | тіркеу/тіркеуден шығару, триггер қайталауларын эмиссиялау/жою, триггерді орындау, триггер метадеректерін жаңарту |
| Жаһандық күй | түйіндер мен рөлдерді тіркеу/тіркеуден шығару, параметрлерді орнату, орындаушы модульді жаңарту |

## CLI мысалдары {#cli-examples}

Осы беттегі мысалдар `iroha` екілік файлын және [жергілікті желінің](/kk/get-started/launch-iroha.md) клиент конфигурациясын пайдаланады:

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Транзакция жіберетін әр пәрменге `--fee-payer` қажет. `authority` мәні комиссияны қол қоятын аккаунттың өзі төлейтінін білдіреді. Төмендегі толтырғыштарды өз желіңіздің мәндерімен алмастырыңыз:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

Мысалдарды жалпыға ашық Taira сынақ желісінде орындау үшін Taira клиент конфигурациясын пайдаланыңыз және алдымен сынақ XOR алыңыз. [Taira желісінде сынақ XOR алу](/kk/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) бетін қараңыз.

## EnsureAlias {#ensurealias}

`EnsureAlias` домендерді және олардың Sora Name Service (SNS) жалға алу жазбаларын жасайды. Ол дәл деректер кеңістігін, иені, жалдау мерзімін және алдын ала есептің бақылау мәнін декларативті түрде байлайды, содан кейін бүкіл қажетті күйді атомарлық түрде жасайды немесе қалпына келтіреді. Аутентификацияланған `POST /v1/aliases/setup/plan` соңғы нүктесін немесе сәйкес CLI жұмыс ретін пайдаланыңыз:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

Ниет пен жоспарда құпия дерек болмайды, бірақ қолдану қадамы конфигурацияланған аккаунтпен кәдімгі транзакцияға қол қойып, оны жібереді. Жоспар өз желісіне, уәкілетті аккаунтына, ағымдағы күйдің тірек нүктесіне және соңғы мерзіміне байланған; оны ешқашан басқа желіде қайта пайдаланбаңыз.

## Тіркеу және тіркеуден шығару {#un-register}

Тіркеу және тіркеуден шығару — блокчейндегі жаңа нысанға ID беру үшін пайдаланылатын нұсқаулар.

Тіркеуге болатынның бәрі әрі `Registrable`, әрі `Identifiable`, бірақ `Identifiable` болып табылатынның бәрі бірдей `Registrable` емес. Көп нәрсе тікелей тіркеледі, бірақ кейбір жағдайда блокчейндегі көрінісі әлдеқайда көп деректі қамтиды. Қауіпсіздік пен өнімділік үшін мұндай деректер құрылымдарына құрастырушыларды (мысалы, `NewAccount`) пайдаланамыз, ал түйінді тіркеудің кілтке иелік дәлелдемесін қамтитын арнайы нұсқауы бар. Әдетте тіркеуге болатынның бәрін тіркеуден шығаруға да болады, бірақ бұл қатаң ереже емес.

Аккаунттарды, актив анықтамаларын, NFT, түйіндерді, рөлдерді және триггерлерді тіркеуге болады. Доменді баптау `EnsureAlias` нұсқауын пайдаланады; шикі `Register::Domain` мазмұны генезис/бастапқы іске қосу үшін резервтелген. Түйінді тіркеу түйін кілтінің иелік дәлелдемесін қамтитын `RegisterPeerWithPop` нұсқауын пайдаланады. Нысан атауларына қойылатын шектеулерді [атау беру ережелерінен](/kk/reference/naming.md) қараңыз.

RWA лоттары арнайы `RegisterRwa` нұсқауы арқылы жасалады. `UnregisterRwa` нұсқауы жоқ; білдірілген мөлшерді айналымнан шығару үшін `RedeemRwa` пайдаланыңыз. Әдепкі орындаушы модуль RWA нұсқауларын қабылдамайды, сондықтан желі оларға жол беретін орындаушы модульді орнатуы тиіс. [Нақты әлем активтері](/kk/blockchain/rwas.md) бетін қараңыз.

::: info

Тіркелген кез келген аккаунт басқа аккаунтты тіркей алады. Iroha аккаунтты ол активті алғаш алған кезде де жасай алады. Оны жасау-жасамауды, бір транзакция қанша аккаунт жасай алатынын және қандай комиссия қолданылатынын желінің аккаунттарды қабылдау саясаты анықтайды. [Аккаунттар](/kk/blockchain/accounts.md) бетін қараңыз.

:::

::: info

Бастапқы сенімді түйіндер жиынына кірмеген түйінді қосу үшін оны тіркеңіз.

:::

Блокчейн нысандарын тіркеу үшін өз тіліңізге арналған нұсқаулықты пайдаланыңыз:

| Тіл | Нұсқаулық |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | Домендерді баптау, аккаунттар мен активтерді тіркеу үшін [Iroha CLI](/kk/get-started/operate-iroha-via-cli.md) құралын пайдаланыңыз. |
| Rust | [Rust практикалық сабағын](/kk/guide/tutorials/rust.md) пайдаланыңыз. |
| Kotlin/Java | [Kotlin/Java практикалық сабағын](/kk/guide/tutorials/kotlin-java.md) пайдаланыңыз. |
| Python | [Python практикалық сабағын](/kk/guide/tutorials/python.md) пайдаланыңыз. |
| JavaScript/TypeScript | [JavaScript/TypeScript практикалық сабағын](/kk/guide/tutorials/javascript.md) пайдаланыңыз. |

Кәдімгі домен баптауын жоспарлап, қолданыңыз, ал домен енді қажет болмағанда оны тіркеуден шығарыңыз:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Аккаунттарды тіркеу және тіркеуден шығару. `BOB` аккаунтын тіркеуден шығару үшін қол қоюшыға сол аккаунтқа арналған `CanUnregisterAccount` рұқсаты қажет, оны `BOB` бере алады; [Тіркеу және рұқсаттар](/kk/blockchain/accounts.md#registration-and-permissions) бөлімін қараңыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Актив анықтамаларын тіркеу және тіркеуден шығару. Доменде анықтаманы тек сол доменнің иесі тіркей алады:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

NFT тіркеңіз және тіркеуден шығарыңыз. NFT тіркеуі мазмұн JSON дерегін стандартты кірістен оқиды:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Рөлдерді тіркеңіз және тіркеуден шығарыңыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Триггерлерді тіркеу және тіркеуден шығару. Триггерді тіркеу үшін компиляцияланған IVM байт-коды немесе серияланған нұсқаулар тізімі қажет. Бұл мысал CLI көмегімен `Log` нұсқауын құрастырып, оны триггерді тіркеу пәрменіне береді. Триггер сағат сайын, барлығы 24 рет іске қосылады:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Түйіндерді тіркеу және тіркеуден шығару. Қол қоюшыға `CanManagePeers` рұқсаты қажет, оны тек генезис бере алады; жасалған жергілікті желіде ол жоқ. BLS кілті мен PoP әлі жоқ болса, оларды `kagami` арқылы жасаңыз:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Эмиссиялау/жою {#mint-burn}

Эмиссиялау және жою нұсқаулары сандық активтерге және қайталану саны шектеулі триггерлерге қатысты болуы мүмкін. Активті қанша рет эмиссиялауға болатынын актив анықтамасы белгілейді: шектеусіз, бір рет, белгіленген рет немесе мүлде болмайды.

Актив анықтамасының иесі кез келген аккаунтқа эмиссиялай алады, [эмиссиялау рұқсаты](/kk/reference/permissions.md) бар аккаунт та солай істей алады. Активті баланс ұстайтын аккаунт, анықтаманың иесі немесе жою рұқсаты бар аккаунт жоя алады. Актив мөлшері теріс болмайды, сондықтан сізде ешқашан `$-1.0` актив бола алмайды және теріс мөлшерді жойып, эмиссия ала алмайсыз.

Блокчейн активтерін эмиссиялау үшін өз тіліңізге арналған нұсқаулықты пайдаланыңыз:

- [CLI](/kk/get-started/operate-iroha-via-cli.md)
- [Rust](/kk/guide/tutorials/rust.md)
- [Kotlin/Java](/kk/guide/tutorials/kotlin-java.md)
- [Python](/kk/guide/tutorials/python.md)
- [JavaScript/TypeScript](/kk/guide/tutorials/javascript.md)

Активтерді жою мысалдары:

- [CLI](/kk/get-started/operate-iroha-via-cli.md)
- [Rust](/kk/guide/tutorials/rust.md)

Сандық активтерді эмиссиялаңыз және жойыңыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Триггер қайталауларын эмиссиялаңыз және жойыңыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Аудару {#transfer}

Аударымдар иелік құқығын немесе құндылықты аккаунттар арасында жылжытады. Жалпы аудару нұсқалары домендерді, актив анықтамаларын, сандық активтерді және NFT қамтиды. RWA мөлшерін жылжыту [Нақты әлем активтері](/kk/blockchain/rwas.md) бетінде сипатталған арнайы `TransferRwa` және `ForceTransferRwa` нұсқауларын пайдаланады.

Аккаунт өз баланстарын аудара алады. Басқа аккаунт ұстайтын балансты жылжыту үшін оған [аудару рұқсаты](/kk/reference/permissions.md) қажет. Активтерді [CLI](/kk/get-started/operate-iroha-via-cli.md) немесе [Rust](/kk/guide/tutorials/rust.md) арқылы аудару мысалын қараңыз.

Сандық активтерді аударыңыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Доменге, актив анықтамасына және NFT токеніне иелік құқығын аударыңыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Кіріктірілген эскроу және актив құлыптары {#native-escrow-and-asset-locks}

Кіріктірілген эскроу нұсқаулары сандық активтерді тізілім басқаратын протоколдық кастодиандық сақтауда құлыптайды. Олар маркетплейс түріндегі есеп айырысуға, жалпылама актив құлыптарына және шартты төлемдерге қолданылады.

Маркетплейс эскроуы `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` және `ResolveEscrowDispute` нұсқауларын пайдаланады. Активтердің жалпылама құлыптары `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` және `ExpireAssetLock` нұсқауларын пайдаланады. Шартты эскроу `OpenConditionalEscrow`, `AttestEscrowCondition` және `ExpireConditionalEscrow` нұсқауларын пайдаланады.

CLI құралында бұл ISI үшін типтелген пәрмендер жоқ. Типтелген SDK құрастырушыларын немесе серияланған нұсқау мазмұндарын пайдаланыңыз, ал өмірлік цикл мәліметтерін, рұқсаттарды, сұрауларды, оқиғаларды және Rust мысалдарын [Активтерге арналған кіріктірілген эскроу](/kk/blockchain/escrow.md) бетінен қараңыз.

## Қаржы нұсқаулары {#financial-instructions}

Iroha жүйесінде кең таралған қаржы процестеріне арналған кіріктірілген нұсқаулар бар:

- `DvpIsi`, `PvpIsi` және `SettleAtomic` бірнеше балансты бір қадамда алмастырады: не барлық бөлік орындалады, не ешқайсысы орындалмайды.
- `RepoIsi` және оған қатысты нұсқаулар кері сатып алу келісімдерін ашады, тексереді және жабады.
- `RegisterBond` және оған қатысты нұсқаулар облигация шығарып, оның купондары мен өтеуін төлейді.
- `SetAssetTransferAvailability`, `SetAssetTransferControl` және `SetAssetHoldingLimit` актив эмитентіне аккаунттың аударымдарын кідіртуге, оның күніне, аптасына немесе айына шығатын сомасын шектеуге не балансына шек қоюға мүмкіндік береді.

Әрқайсысының өмірлік циклі мен авторизациясын [Қаржы құралдары](/kk/blockchain/financial-instruments.md) бетінен қараңыз.

## Атомарлық құпия есеп айырысу {#atomic-private-settlement}

Басқаруға бағынатын атомарлық құпия есеп айырысу нұсқауларының тобы ашық Native AMX механизмінен бөлек. `ActivatePrivateSettlementPoolV1` құпия деректері алынған басқару проекциясы мен канондық бастапқы коммитменттер негізінде бір маршрутқа арналған бір құпия пул құрады. `RegisterAtomicPrivateSettlementPrepareV1` комитеттер буманы бекітуге дауыс бергенге дейін дайындалған бума пайдаланатын күйді құлыптайды. `FinalizeAtomicPrivateSettlementV1` комитеттер сертификаттаған бір толық буманы атомарлық түрде қолданады, ал `AbortAtomicPrivateSettlementV1` тек демеуші рұқсат еткен жалпыға ашық соңғы белгіні жариялайды.

`RotatePrivateSettlementPoolPolicyV1` нұсқауын тек құпиялықты басқару пайдалана алады. Ол дәл ағымдағы басқару дайджестін талап етеді, маршрутты, пулды, активті байланыстыру коммитментін, күй шебін, қайталаудан қорғау жиындарын және түпкілікті аяқталған түбіртектерді сақтайды, жалпыға ашық ревизияны бірге арттырады және аудитор кілтінің жаңарақ эпохасын пайдаланады. Ауыстыру блокқа енгізілген биіктігінде белсендіріледі және сол биіктікті дәл сол маршрут/пул түбіртегімен бөлісе алмайды. Жалпыға ашық ревизиялар тізбегінің арқасында ауыстыруға дейін түпкілікті аяқталған түбіртектер қайта іске қосылғаннан кейін де жарамды болып қалады, ал мұндай түбіртекті дәл қайталау күйді өзгертпей қабылданбайды. Пулда дайындалған бума тіркеулі тұрғанда ауыстырудан бас тартылады. Операторлар сақталған капсулалардың шифрын ашатын ескі кілттерді сақтауы тиіс немесе оларды жоймас бұрын капсулаларды қайта орауды басқару арқылы бекітіп, сынауы тиіс.

Басқару шешімімен әрбір деректер кеңістігінде есеп айырысу пулы белсендірілмейінше, бұл жол ештеңе істемейді және өндірістік пайдалануға жарамды деп танылмаған. Конфигурация, өкілеттік, аудит, қалпына келтіру және шығарылым талаптарын [Деректер кеңістіктері арасында атомарлық құпия есеп айырысуды жүргізу](/kk/get-started/atomic-private-settlement) бетінен қараңыз.

## Беру/қайтарып алу {#grant-revoke}

Беру және қайтарып алу нұсқаулары аккаунттың [рұқсаттары мен рөлдері](permissions.md) үшін пайдаланылады.

`Grant` аккаунтқа не жеке бір рұқсатты, не рұқсаттар тобын («рөлді») береді. Берілген рұқсат `Revoke` нұсқауы оны алып тастағанша немесе рұқсатта аталған нысан тіркеуден шығарылғанша күшінде болады. Рұқсаттарды мұқият беріңіз.

Аккаунтқа рөл беріңіз және оны қайтарып алыңыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Рұқсат токендерін беріңіз және қайтарып алыңыз. Рұқсат пәрмендері рұқсат нысанын стандартты кірістен оқиды:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Рөлге рұқсаттар беріңіз және оларды қайтарып алыңыз:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

Бұл нұсқаулар нысанның [метадеректерін](/kk/blockchain/metadata.md) жаңартады. Метадерек жазбасын енгізу немесе алмастыру үшін `SetKeyValue`, ал алып тастау үшін `RemoveKeyValue` пайдаланыңыз.

Метадеректің `set` пәрмендері JSON мәнін стандартты кірістен оқиды:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

Дәл осы үлгіні аккаунттар, актив анықтамалары, NFT, RWA және триггерлер үшін де пайдалануға болады:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` белсенді деректер моделі мен орындаушы модуль ұсынатын, бүкіл тізбекке ортақ параметрлерді өзгертеді.

Параметрді орнату үшін стандартты кіріске бір параметрдің JSON нысанын беріңіз. Нысанда параметрлер тобы мен ондағы бір параметр аталады. Бұл мысал блокты 512 транзакциямен шектейді:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

Бұл нұсқау [триггерлерді](./triggers.md) орындау үшін пайдаланылады.

Бұлай тек шақыру бойынша іске қосылатын, яғни `ExecuteTrigger` сүзгісі бар триггерді ғана орындауға болады. Аргументтер ретінде JSON нысанын бере аласыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Басқа нұсқаулар {#other-instructions}

Iroha орындау ортасымен және орындаушы модульмен біріктіруге арналған төменгі деңгейлі нұсқауларды да ұсынады:

- `Log`: орындау кезінде лог жазбасын шығару
- `CustomInstruction`: орындаушы модульге тән JSON мазмұндарын тасымалдайды. Әдепкі орындаушы модуль тек өзінің көп қолтаңбалы мазмұндарын қабылдайды.
- `Upgrade`: IVM байт-кодына компиляцияланған [орындаушы модульді](/kk/blockchain/permissions.md#runtime-validators) орнатады. Аккаунтқа `CanUpgradeExecutor` рұқсаты қажет.

`Log` нұсқауын ping көмекші құралы арқылы жіберіңіз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Өзіңіз орнатқан орындаушы модульге арналған теңшелмелі нұсқауды серияланған `InstructionBox` түрінде жіберіңіз. Мазмұн құрылымы орындаушы модульге байланысты, сондықтан нұсқауды сәйкес SDK немесе орындаушы модуль құралдарымен жасаңыз:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Орындаушы модульді компиляцияланған IVM байт-код файлынан жаңартыңыз:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
