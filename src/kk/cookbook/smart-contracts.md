---
translation_locale: kk
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Смарт-келісімшартты құрастыру және орналастыру {#build-and-deploy-a-smart-contract}

## Нәтиже {#outcome}

Шағын Kotodama келісімшартын жазып, оны компьютеріңізде сынаңыз, жергілікті желіге орналастырыңыз және шақырыңыз. Келісімшарт сәлемдесулер санын тізілім күйінде есептейді.

## Алғышарттар {#prerequisites}

- `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` коммитіндегі Iroha бастапқы код репозиторийінің жергілікті көшірмесі; бір құрастырылымнан алынған `kagami`, `iroha3d` және `iroha` файлдары `PATH` ішінде болуы керек. [Iroha орнату](/kk/get-started/install-iroha.md) бетін қараңыз.
- Сол беттегі `koto` компиляторы.
- `jq`.

Сізге қаржыландырылған аккаунт қажет емес. Орналастырған кезде `kagami` қаржыландырылған әзірлеуші аккаунты бар жергілікті желі жасайды.

Жұмыс мына құралдар арасында бөлінеді:

| Құрал | Не үшін пайдаланылады |
| --- | --- |
| `koto` | жеке Kotodama файлдарын тексеру, сынау, пішімдеу және компиляциялау |
| `kagami contract` | жергілікті желіге келісімшарттарды орналастыру және оларды шақыру |
| `musubi` | келісімшартты пакет ретінде басқару және оны Taira немесе басқа желіге орналастыру |
| `iroha contract` | байт-кодты жергілікті түрде жөндеу және кез келген желідегі келісімшарттарды оқу |

## Қадамдар {#steps}

### 1. Келісімшартты жазу {#_1-write-the-contract}

Git репозиторийіңізде каталог жасап, бұл файлды `contracts/hello.ko` атауымен сақтаңыз. Бұл — Iroha репозиторийіндегі [`hello` мысалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko):

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| Кілт сөз | Мағынасы |
| --- | --- |
| `seiyaku` | келісімшарт |
| `state` | тізілім шақырулар арасында сақтайтын мән |
| `hajimari` | бастапқы күйді орнататын функция; ол бір рет орындалады |
| `kotoage fn` | транзакция шақыратын жалпыға ашық функция; ол күйді өзгерте алады |
| `view fn` | күйді тек оқитын жалпыға ашық функция; оған транзакция қажет емес |
| `authorize(anyone)` | функцияны кім шақыра алатыны; әрбір жалпыға ашық функция мұны көрсетуі тиіс |

Kotodama Iroha виртуалды машинасына (IVM) арналған байт-кодқа компиляцияланады. Ол WASM немесе EVM үшін бастапқы код тілі емес.

### 2. Келісімшартты сынау {#_2-test-it}

Сынақтар келісімшартты атап көрсететін бөлек модульде орналасады. Бұл файлды `tests/hello.test.ko` атауымен сақтаңыз:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

Келісімшартты тексеріп, содан кейін сынақты орындаңыз. Сынақ компиляцияланған келісімшартты желісіз, жергілікті IVM ішінде орындайды:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Компиляциялау және байт-кодты қарап шығу {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` компиляцияны сіздің орныңызға орындайды. Нақты артефактіні қарап шыққыңыз немесе бір кіру нүктесін жөндеуіште орындағыңыз келсе, файлды өзіңіз құрастырыңыз:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` файлы — байт-код. Манифест кіру нүктелерін, олардың аргументтерін және оларды кім шақыра алатынын тізіп береді. Екі файлдың да бастапқы кодқа әлі сәйкес келетінін кейін растау үшін пәрменді `--verify` опциясымен қайталаңыз; ол ештеңе жазбайды.

### 4. Жергілікті желіге орналастыру {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` бастапқы кодты компиляциялайды, байт-кодты жүктеп салады, манифесті тіркейді және келісімшарт данасын жасайды. Ол әр транзакцияға компьютеріңізде қол қояды және ол Applied болғанша күтеді. Келісімшарт `Hello::universal` бүркеншік атын алады: бұл — оның `universal` деректер кеңістігіндегі атауы.

Орналастыру жартысында тоқтап қалса, `kagami contract saved` оның операциялар журналын көрсетеді. Дәл сол қол қойылған транзакциялармен жалғастыру үшін `kagami contract deploy --resume <JOURNAL>` пәрменін орындаңыз.

### 5. Инициализациялау және шақыру {#_5-initialize-and-call-it}

Орналастыру `hajimari` функциясын орындамайды. Оны өзіңіз орындағанша, келісімшарт басқа барлық шақырудан бас тартады:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Әр шақыру — комиссия төлейтін транзакция. `--max-fee` төлеуге келісетін ең көп соманы белгілейді; әдепкі мәні — желінің комиссия активінің 1000 бірлігі. `--readback` шақыру Applied болғаннан кейін оқу функциясын орындап, нәтижесін шығарады.

Аргументтерді бір JSON нысаны ретінде беріңіз. `int` мәндерін ондық жолдар түрінде жазыңыз, мысалы `--args '{"step":"2"}'`.

### 6. Taira желісіне орналастыру {#_6-deploy-to-taira}

`kagami` өз желілеріңізді басқарады. Taira үшін келісімшартты Musubi пакетіне салыңыз; пакет оны әмиянға және сіз иелік ететін домендегі келісімшарттың бүркеншік атына байлайды:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

Кәдімгі қаржыландырылған аккаунт орналастыра алады; оператордың рұқсаты қажет емес. Домен үшін жыл сайын жалдау ақысы төленеді, сондықтан алдын ала есепті оқып шығыңыз. Шақырулар, оқу функциялары және жаңартулар туралы [Musubi пакеттері](/kk/guide/tutorials/musubi.md) бетінен қараңыз.

## Тексеру {#verify}

Санауышты транзакциясыз оқыңыз:

```bash
kagami contract view Hello::universal --entrypoint count
```

Бір сәлемдесуден кейін нәтиже `"1"` болады. Содан кейін дәл сол келісімшартты кез келген желімен және кез келген клиент конфигурациясымен жұмыс істейтін `iroha` CLI арқылы оқыңыз:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

Бүркеншік ат `build/deployment.json` ішіндегі мекенжайды көрсетуі тиіс. Желіні `kagami localnet down` арқылы тоқтатыңыз; ол тізілімді сақтайды.

## Ақауларды жою {#troubleshooting}

- `koto` әр компилятор қатесімен бірге кодын хабарлайды. `koto explain <CODE>` оның нені білдіретінін және қалай түзетуге болатынын көрсетеді.
- Инициализацияға дейін шақырудан бас тартылса, `hajimari` әлі орындалмаған. Нақты пәрмен орналастыру шығысында көрсетіледі.
- Кіру нүктесі `authorize(Increment)` сияқты рұқсатты жарияласа, рұқсаты жоқ шақырушыға бас тартылады. Келісімшарт иесі оны `CanUseContractPermission` арқылы береді; [Смарт-келісімшарттар](/kk/blockchain/smart-contracts.md) бетін қараңыз.
- Активтерді аударатын немесе тізілімнің басқа нысандарын өзгертетін келісімшарт өз аккаунты ретінде әрекет етеді. Қажет рұқсаттар мен баланстарды шақырушыға емес, сол аккаунтқа беріңіз.
- `kagami` және `iroha3d` бір құрастырылымнан алынуы тиіс. Қайта құрастырғаннан кейін `localnet up` сақталған тізілімнен бас тартса, `kagami localnet reset local` пәрменін орындаңыз.
- `deployment authority lacks CanManageAccountAlias` немесе орындаушының `authority is not permitted to manage contract alias` қатесі есептік жазба бұл алиасты байланыстыра алмайтынын білдіреді. Өзіңізге тиесілі домендегі алиасты пайдаланыңыз немесе сол ауқымның иесінен нақты алиас рұқсатын не оның домені немесе деректер кеңістігі рұқсатын алыңыз; жергілікті желіде оны генезисте беріңіз.
- Манифест немесе ABI сәйкессіздігі байткод, манифест және түйіннің орындау ортасы бір артефактті сипаттамайтынын білдіреді. Бекітілген бастапқы код нұсқасында қайта құрастырыңыз, содан кейін құрастыруды `--verify` арқылы қайта іске қосыңыз.
- Желі атаулар кеңістігін қорғай алады. Ондағы келісімшарттар мақұлданған басқару ұсынысымен орналастырылады, ал тікелей орналастырудан бас тартылады.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі келісімшарт мысалдары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Бекітілген коммиттегі Kotodama құралдар жинағының пәрмені](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Бекітілген коммиттегі Kagami нұсқаулығы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Бекітілген коммиттегі келісімшартты орналастыру спецификациясы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Бекітілген коммиттегі келісімшарттардың интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Смарт-келісімшарттар](/kk/blockchain/smart-contracts.md)
- [CLI анықтамасы](/kk/get-started/operate-iroha-via-cli.md)
