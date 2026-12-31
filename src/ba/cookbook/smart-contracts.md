---
translation_locale: ba
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Смарт-контракт төҙөү һәм йәйелдереү {#build-and-deploy-a-smart-contract}

## Һөҙөмтә {#outcome}

Kotodama телендә бәләкәй контракт яҙығыҙ, уны компьютерығыҙҙа һынағыҙ, локаль селтәрҙә йәйелдерегеҙ һәм саҡырығыҙ. Контракт сәләмләүҙәр һанын реестр торошонда иҫәпләп бара.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- Iroha репозиторийындағы сығанаҡ кодтың `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` коммитына ярашлы эш күсермәһе. `PATH` аша бер үк йыйылманан алынған `kagami`, `iroha3d` һәм `iroha` ҡоралдарына мөрәжәғәт итеп булырға тейеш. [Iroha-ны урынлаштырыу](/ba/get-started/install-iroha.md) бүлеген ҡарағыҙ.
- Шул уҡ биттә күрһәтелгән `koto` компиляторы.
- `jq`.

Һеҙгә балансы тулыландырылған аккаунтты алдан әҙерләргә кәрәкмәй. Контрактты йәйелдергәндә `kagami` локаль селтәр булдыра һәм унда программа яҙыусы өсөн балансында аҡсаһы булған аккаунт аса.

Эш түбәндәге ҡоралдар араһында бүленә:

| Ҡорал | Тәғәйенләнеше |
| --- | --- |
| `koto` | айырым Kotodama файлдарын тикшереү, һынау, форматлау һәм компиляциялау |
| `kagami contract` | локаль селтәрҙә контракттарҙы йәйелдереү һәм саҡырыу |
| `musubi` | контракт менән пакет рәүешендә идара итеү, уны Taira-ла йәки башҡа селтәрҙә йәйелдереү |
| `iroha contract` | байт-кодты локаль рәүештә көйләү һәм теләһә ниндәй селтәрҙә контракттарҙы уҡыу |

## Аҙымдар {#steps}

### 1. Контрактты яҙыу {#_1-write-the-contract}

Git репозиторийығыҙҙа каталог булдырығыҙ һәм был файлды `contracts/hello.ko` исеме менән һаҡлағыҙ. Был — Iroha репозиторийындағы [`hello` миҫалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko):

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

| Асҡыс һүҙ | Мәғәнәһе |
| --- | --- |
| `seiyaku` | контракт |
| `state` | саҡырыуҙар араһында реестрҙа һаҡланған ҡиммәт |
| `hajimari` | башланғыс торошто билдәләгән функция, бер тапҡыр үтәлә |
| `kotoage fn` | транзакция саҡырған асыҡ функция, торошто үҙгәртә ала |
| `view fn` | торошто уҡыу өсөн генә тәғәйенләнгән асыҡ функция, уға транзакция кәрәкмәй |
| `authorize(anyone)` | функцияны кем саҡыра алыуы. Быны һәр асыҡ функцияла күрһәтергә кәрәк |

Kotodama коды Iroha виртуаль машинаһы (IVM) өсөн байт-кодҡа компиляциялана. Ул WASM йәки EVM өсөн сығанаҡ код яҙыу теле түгел.

### 2. Контрактты һынау {#_2-test-it}

Һынауҙар контракттың исеме күрһәтелгән айырым модулдә урынлаша. Был файлды `tests/hello.test.ko` исеме менән һаҡлағыҙ:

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

Контрактты тикшерегеҙ, шунан һынауҙы эшләтеп ебәрегеҙ. Һынау барышында компиляцияланған контракт локаль IVM-да селтәргә тоташмайынса башҡарыла:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Компиляциялау һәм байт-кодты тикшереү {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` компиляцияны һеҙҙең урынға башҡара. Ниндәй артефакт килеп сыҡҡанын ентекләп ҡарарға йәки бер инеү нөктәһен көйләү ҡоралында эшләтеп ебәрергә теләһәгеҙ, файлды үҙегеҙ йыйығыҙ:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` файлында байт-код һаҡлана. Манифеста инеү нөктәләре, уларҙың аргументтары һәм уларҙы кем саҡыра алыуы күрһәтелә. Һуңыраҡ ике файлдың да һаман сығанаҡ кодҡа тап килеүен тикшереү өсөн команданы `--verify` параметры менән ҡабатлағыҙ. Был осраҡта ул бер нәмә лә яҙмай.

### 4. Контрактты локаль селтәрҙә йәйелдереү {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` сығанаҡ кодты компиляциялай, байт-кодты селтәргә тейәй, манифесты теркәй һәм контракт экземплярын булдыра. Ул һәр транзакцияға һеҙҙең компьютерҙа ҡул ҡуя һәм уның статусы Applied булғансы көтә. Контрактҡа `Hello::universal` псевдонимы бирелә. Был — уның `universal` мәғлүмәт киңлегендәге исеме.

Йәйелдереү ярты юлда туҡтаһа, `kagami contract saved` уның журналын исемлектә күрһәтә. Шул уҡ ҡул ҡуйылған транзакциялар менән дауам итеү өсөн `kagami contract deploy --resume <JOURNAL>` командаһын үтәгеҙ.

### 5. Башланғыс торошто билдәләү һәм контрактты саҡырыу {#_5-initialize-and-call-it}

Йәйелдереү ваҡытында `hajimari` үтәлмәй. Һеҙ уны эшләтеп ебәргәнсе, контракт башҡа бөтә саҡырыуҙарҙы кире ҡаға:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Һәр саҡырыу — комиссия түләнә торған транзакция. `--max-fee` һеҙ түләргә риза булған иң юғары сумманы билдәләй. Айырым күрһәтелмәһә, ул селтәрҙә комиссия түләү өсөн ҡулланылған активтың 1000 берәмегенә тиң. Саҡырыу Applied статусын алғас, `--readback` торошто уҡыу функцияһын эшләтеп ебәрә һәм һөҙөмтәһен сығара.

Аргументтарҙы бер JSON объекты итеп тапшырығыҙ. `int` ҡиммәттәрен унарлы системала текст юлдары итеп яҙығыҙ, мәҫәлән, `--args '{"step":"2"}'`.

### 6. Taira-ла йәйелдереү {#_6-deploy-to-taira}

`kagami` үҙ селтәрҙәрегеҙ менән идара итә. Taira өсөн контрактты Musubi пакетына индерегеҙ. Пакет уны янсыҡҡа һәм һеҙгә ҡараған домендағы контракт псевдонимына бәйләй:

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

Контрактты балансы тулыландырылған ғәҙәти аккаунт йәйелдерә ала, операторҙың рөхсәте талап ителмәй. Домен өсөн йыл һайын ҡуртым хаҡы түләнә, шуға күрә алдан иҫәпләнгән хаҡты ҡарағыҙ. Саҡырыуҙар, торошто уҡыу функциялары һәм яңыртыуҙар тураһында [Musubi пакеттары](/ba/guide/tutorials/musubi.md) бүлеген ҡарағыҙ.

## Тикшереү {#verify}

Һанағыс ҡиммәтен транзакцияһыҙ уҡығыҙ:

```bash
kagami contract view Hello::universal --entrypoint count
```

Бер сәләмләүҙән һуң һөҙөмтә `"1"` була. Шунан шул уҡ контрактты теләһә ниндәй селтәр һәм клиент конфигурацияһы менән эшләгән `iroha` CLI аша уҡығыҙ:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

Псевдоним буйынса табылған адрес `build/deployment.json` файлындағы адресҡа тап килергә тейеш. Селтәрҙе `kagami localnet down` командаһы менән туҡтатығыҙ. Реестр һаҡланып ҡала.

## Проблемаларҙы хәл итеү {#troubleshooting}

- `koto` компиляторҙың һәр хатаһы менән бергә уның кодын күрһәтә. `koto explain <CODE>` кодтың нимә аңлатҡанын һәм хатаны нисек төҙәтергә икәнен күрһәтә.
- Башланғыс торош билдәләнгәнсе саҡырыу кире ҡағылһа, тимәк, `hajimari` үтәлмәгән. Теүәл команда йәйелдереү һөҙөмтәһендә күрһәтелә.
- Инеү нөктәһендә рөхсәт талап ителеүе күрһәтелһә, мәҫәлән, `authorize(Increment)` тип яҙылһа, рөхсәте булмаған яҡтың саҡырыуы кире ҡағыла. Был рөхсәтте контракт хужаһы `CanUseContractPermission` ярҙамында бирә. [Смарт-контракттар](/ba/blockchain/smart-contracts.md) бүлеген ҡарағыҙ.
- Активтарҙы күсергән йәки реестрҙың башҡа объекттарын үҙгәрткән контракт үҙ аккаунты исеменән эш итә. Кәрәкле рөхсәттәрҙе контрактты саҡырыусыға түгел, ошо аккаунтҡа бирегеҙ һәм уның баланстарын кәрәкле күләмдә тулыландырығыҙ.
- `kagami` һәм `iroha3d` бер үк йыйылманан булырға тейеш. Яңынан йыйғандан һуң `localnet up` һаҡланған реестрҙы ҡабул итмәһә, `kagami localnet reset local` командаһын үтәгеҙ.
- `deployment authority lacks CanManageAccountAlias` йәки башҡарыусының `authority is not permitted to manage contract alias` хатаһы иҫәптең был ҡушаматты бәйләй алмауын аңлата. Үҙегеҙгә ҡараған домендағы ҡушаматты ҡулланығыҙ йәки теүәл ҡушамат рөхсәтен, йә уның домены йәки мәғлүмәттәр киңлеге рөхсәтен шул даирәнең хужаһынан алығыҙ; локаль селтәрҙә уны генезиста бирегеҙ.
- Манифест йәки ABI тап килмәүе байт-кодтың, манифесттың һәм узелдың башҡарыу мөхитенең бер үк артефактты һүрәтләмәүен аңлата. Ҡуйылған commit-та ҡабат йыйығыҙ, һуңынан йыйылышты `--verify` менән ҡабат эшләтегеҙ.
- Селтәр исемдәр киңлеген һаҡлай ала. Унда контракттар хупланған идара итеү тәҡдиме буйынса йәйелдерелә, ә туранан-тура йәйелдереү кире ҡағыла.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммиттағы контракт миҫалдары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Беркетелгән коммиттағы Kotodama ҡоралдары йыйылмаһының командаһы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Беркетелгән коммиттағы Kagami ҡулланмаһы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Беркетелгән коммиттағы контрактты йәйелдереү спецификацияһы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Беркетелгән коммитта контракттар өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Смарт-контракттар](/ba/blockchain/smart-contracts.md)
- [CLI буйынса белешмә](/ba/get-started/operate-iroha-via-cli.md)
