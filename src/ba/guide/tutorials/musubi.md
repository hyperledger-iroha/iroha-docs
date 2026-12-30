---
translation_locale: ba
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama Пакеттар {#musubi-kotodama-packages}

Musubi — Kotodama сығанаҡ код пакеттары өсөн беренсе релиздың пакет менеджеры. Ул сылбырҙағы бәйлелектәрҙең теүәл графын хәл итә, SoraFS сығанаҡ код архивтарын аутентификациялай, һайланған эш киңлеген компиляциялай һәм һынай, каноник CAR архивтарын төҙөй һәм үҙгәрмәҫ релиздарҙы Iroha аша баҫтыра. Ул шулай уҡ контракт маҡсаттарын урынлаштыра, әүҙемләштерә һәм уларҙың инеү нөктәләрен саҡыра. Телдең үҙе тураһында [Kotodama теле буйынса күҙәтеүҙе](/ba/guide/tutorials/kotodama.md) ҡарағыҙ.

Әгәр кәрәк булһа, Musubi ҡулланығыҙ:

- Kotodama контракт проектын булдырыу, һынау, урынлаштырыу һәм саҡырыу
- компиляцияланған контракт өсөн типлы TypeScript, Swift йәки Kotlin клиенттарын булдырыу
- ҡабаттан ҡулланыла торған Kotodama китапханаларын баҫтырыу
- `Musubi.lock` тип теүәл күсереү графикаһын яҙығыҙ.
- SoraFS архив йөкләмәләренән бәйлелек сығанағын үҙгәртергә.
- бер пакет йәки күп пакетта эш итеү урыны төҙөргә һәм һынарға.
- Сылбырҙағы реестр аша пакеттарҙы тикшерергә, баҫтырырға, тартып алырға, һаҡлауға йә исем-шәрифкә алмаштырырға

## Пакеттарҙың исемдәре {#package-names}

Канонник пакеттар һайлап алыу аппараттары ҡуллана:

```text
namespace/package
```

Дөрөҫ сығарыу идентификаторҙары версияны өҫтәй:

```text
namespace/package@version
```

Исемдәр киңлеге алдында `@` билдәһе ҡуйылмай. Исемдәр киңлеге йә `universal` кеүек мәғлүмәт киңлеге тамыры, йә `dex.universal` кеүек домен менән квалификацияланған исемдәр киңлеге була. Пакетҡа хоҡуҡ алыу мөмкин булғансы, реестр был структур исемдәр киңлеген бер тотороҡло төп мәғлүмәт киңлегенә бәйләй.

## Манифест һәм бикләү файлы {#manifest-and-lockfile}

Бер пакетта ябыҡ беренсе сығарылыш ҡулланыла `Musubi.toml` схема. манифестҡа белдерергә тейеш `manifest-version = 1`, Kotodama баҫмаһы `"1"`, һәм IVM ABI версияһы `1`; Яуаплы билдә юҡ, йәки ABI режимы.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

Тейешле версиялар, ҡарау йәки тилде талаптары, wildcards кеүек ҡулланырға мөмкин. `1.*`, һәм комета менән айырылған сағыштырыу йыйылмалары, мәҫәлән: `>=1.0.0,<2.0.0`. Яҡшылыҡ таблицаһы асҡысы - ата-әсә урындағы импорт исемдәре; `package` һәр ваҡыт канонический реестр һайлаусыһы.

`Musubi.lock` графты теүәл генезистарҙан алынған `NetworkId` һәм тамамланған реестр снапшотына бәйләй. Ул һайлап алынған эш урыны тамырҙарын һәм үҙгәрешһеҙ сығарыу узелдарын теркәп бара, релиз, сығанаҡ, интерфейс, архив, ABI һәм теүәл бәйлелек сигендәге йөкләмәләрҙе үҙ эсенә ала. Resolved graph талап иткәндә parallel versions рөхсәт ителә.

## Контракт проектын төҙөү {#create-a-contract-project}

Контракт миҫалдары шул уҡ Iroha ревизияһынан төҙөлгән `musubi`, `koto` һәм `iroha` башҡарыла торған файлдарын саҡыра. `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` түбәндәге пакет миҫалдарындағы кеүек шул уҡ Musubi CLI-ны теләһә ниндәй каталогтан эшләтә.

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

Ғәҙәттәге контракт ҡалыбы түбәндәгеләрҙе булдыра:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

`Counter` seiyaku контрактында бөтөн һанлы иҫәпләгес, `hajimari` әүҙемләштереү функцияһы, иғлан ителгән `Increment` рөхсәте менән һаҡланған `increment` инеү нөктәһе һәм асыҡ `current` ҡарау функцияһы бар. Дүрт һынау әүҙемләштереүҙе, уңышлы яңыртыуҙарҙы, исемле контракт хатаһын һәм вәкәләтһеҙ саҡырыусыны кире ҡағыуҙы тикшерә. Уларҙың фикстураһы экземпляр рөхсәтен һәм йәшәү циклы рөхсәтен асыҡ бирә, шуға күрә урындағы һынауҙарға янсыҡ, реестр йәки эшләп торған селтәр кәрәкмәй.

Булған каталог өсөн `musubi init .` ҡулланығыҙ; ул булған сығанаҡ код файлдарын һаҡлай. `--name` каталогтан сығарылған пакет исемен алмаштыра. Булдырылған манифест:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Һәр контракт маҡсаты бер `.ko` сығанаҡ файлын атай һәм бер артефакт булдыра. Һынау маҡсаты һынау файлын йәки һынау файлдары каталогын атай. Әҙер ҡалыптың һынау модуле үҙ контрактын `koto_test { target: "../contracts/counter.ko" }` менән һайлай, ә уның саҡырыуҙары `arguments: { step: 2 }` кеүек типлы аргумент яҙмаларын тапшыра.

Урындағы төҙөүҙәр `dev` профилен ҡуллана һәм артефактты, уның манифесын һәм асыҡ интерфейсын `target/kotodama/local/counter/dev/` эсенә яҙа. `--profile NAME` башҡа сығыу каталогын һайлай; урынлаштырыу һәм саҡырыуҙар `production` менән төҙөлә. `local` урын тотоусы исемдәр киңлеге урындағы эш өсөн: `[package] namespace` һеҙгә баҫтырырға рөхсәт ителгән реестр исемдәр киңлеген атамайынса, `musubi publish` уны кире ҡаға.

## Тикшереү, һынау һәм ҡарап сығыу {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

Эш киңлегендә `--workspace` бөтә ағзаларҙы һайлай, ә `-p namespace/package` бер пакетты һайлай. `--manifest-path PATH` юғарғы каталогтарҙа эҙләү урынына асыҡ манифесты күрһәтә. `--format json` бер версиялы документ яҙа; `--format sarif` `check`, `build` һәм `test` командаларына ҡағыла һәм шул уҡ Kotodama диагностикаһын йөрөтә.

Kotodama линттары ғәҙәттә иҫкәртеү бирә. `[lints]` таблицаһы һәр линт исеме өсөн кимәл билдәләй:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

Үҙ таблицаһы булмаған пакет эш киңлеге тамырының таблицаһын ҡуллана. `musubi check`, `build` һәм `test` бер эшләтеү өсөн `--deny-warnings` ҡабул итә. `koto explain --list` диагностика кодтарын һәм линттарҙы һанап сыға, ә `koto explain K5013` уларҙың береһен аңлата; шулай уҡ [Kotodama диагностикаһын](/ba/reference/kotodama-diagnostics.md) ҡарағыҙ.

Тел серверы протоколын хуплаған мөхәррир өсөн түбәндәгене эшләтегеҙ:

```bash
musubi lsp --manifest-path Musubi.toml
```

Сервер төҙөүҙәр менән бер үк пакет һәм бикләү мәғлүмәтен ҡуллана. Ул контракт һәм китапхана маҡсаттарына, һаҡланмаған сығанаҡ код һәм манифест буферҙарына, диагностикаға, навигацияға һәм һынау линзаларына хеҙмәт күрһәтә. Уртаҡ сығанаҡ файл бер нисә контрактҡа ҡараһа, уның семантик маҡсатын `--contract NAME` менән һайлағыҙ. Ҡабаттан йөкләү бәйлелектәрҙе бер ҡасан да үҙгәртмәй: мөхәррирҙе ҡабаттан йөкләгәнсе бәйлелек үҙгәрештәрен һаҡлағыҙ һәм `musubi check` эшләтегеҙ.

Урындағы `check`, `build` һәм `test` ғәҙәттә `753` иҫәп адресы сылбыр дискриминантын ҡуллана. Эш киңлегенең селтәр бәйләнеше, `--network taira` кеүек эсенә һалынған профиль, `--config` менән бирелгән клиент конфигурацияһы йәки асыҡ `--chain-discriminant` башҡа ҡиммәтте һайлай ала. `--zk` һайланған контракттар һәм һынауҙар өсөн Kotodama ZK мөмкинлектәрен ҡабыҙа; мөхәррир серверы ла шул уҡ опцияны ҡабул итә.

## Типлы клиенттар булдырыу {#generate-typed-clients}

`musubi build`-тан һуң тулы артефакттан клиент булдырығыҙ:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

Һәр файлды тап килгән Iroha SDK менән ҡулланығыҙ. Булдырыу ваҡытында артефакт тикшерелә һәм уның аутентификацияланған аргумент һәм ҡайтарыу схемалары уҡыла; айырым манифест ҡабул ителмәй. Төрлө пакеттарҙың исемле типтары бер-береһенән айырым ҡала. Булдырылған һәр конструктор теүәл код хешын, инеү нөктәһен һәм схемаларҙы йөрөтә һәм тикшерелгән һөҙөмтә декодеры булған айырым ҡарау, саҡырыу, әүҙемләштереү (`hajimari`) йәки яңыртыу (`kaizen`) һорауы тибын ҡайтара.

Конструкторҙар ҡул ҡуймай, комиссияларҙы һайламай һәм урынлаштырыу адресын һайламай. Тап килгән SDK операцияһын һайлағыҙ һәм маҡсаттың әүҙем код хешы булдырылған клиентҡа тап килеүен тикшерегеҙ. Kotodama `int`, унарлы һәм күләм ҡиммәттәре SDKs юғалтыуһыҙ һан типтарын ҡуллана; уларҙы йөҙөүсе өтөрлө һандарға әйләндермәгеҙ. TypeScript JSON транспорты `DataSpaceId`-ты тик JavaScript хәүефһеҙ бөтөн һандар диапазонында ҡабул итә, ә Swift һәм Kotlin тулы тамғаһыҙ 64 битлы диапазонды һаҡлай.

Асыҡ инеү нөктәләре `crypto::private_input`-ҡа етә алған контрактҡа эшкәртелмәгән шәхси шаһит мәғлүмәттәрен биргән иҫбатлаусы йәки урындағы һынау хосты кәрәк. Төҙөүҙәр ҡағылған инеү нөктәләре менән бергә `W_PROVER_PRIVATE_INPUT` тураһында хәбәр итә, һәм Musubi артефактты урынлаштырыуҙан баш тарта, сөнки эш мөхитендәге консенсус хосттары был шаһит мәғлүмәттәрен бирә алмай. `--zk` үҙе генә быға килтермәй. Иҫбаттарҙы консенсус хостынан тыш булдырығыҙ һәм асыҡ иҫбаттарҙы тикшергән контрактты урынлаштырығыҙ. Детерминистик срогтар, асыҡ эпоха орлоҡтары һәм тулы йөкләмә миҫалы өсөн [Детерминизм һәм осраҡлылыҡ](/ba/guide/tutorials/randomness.md) бүлеген ҡарағыҙ.

## Сығанаҡ китапханаларын ҡабаттан ҡулланыу {#reuse-source-libraries}

Контракт проекты янында асыҡ интерфейсы аныҡ билдәләнгән китапхана булдырығыҙ:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

Китапхана манифесында түбәндәгеләр бар:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

`arithmetic/src/lib.ko` эсендәге булдырылған TODO функцияһын алмаштырығыҙ:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

Китапхана — `module`. Ул функцияларҙы, константаларҙы, структураларҙы, һанауҙарҙы һәм хата һанауҙарын экспортлай ала; башҡа иғландар ябыҡ ҡала. Модуль һәм пакет идентификацияһы исемле тип идентификацияһының өлөшө булып ҡала. Даими торош һәм йәшәү циклы функциялары `seiyaku` контракт маҡсатына ҡарай.

Контракт проектына кире ҡайтығыҙ һәм урындағы бәйлелекте өҫтәгеҙ:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

Юл бәйлелектәре бер эш киңлеге тамыры аҫтында ҡалырға тейеш. Ике үҙаллы күрше пакет өсөн `--create-workspace` икеһен дә ағза итеп күрһәткән юғары кимәлдәге `Musubi.toml` яҙа. Ул селтәр бәйләнештәре, урынлаштырыу йәки саҡырыу журналдары йәки баҫтырыу торошо булған пакеттарҙы кире ҡаға һәм эш киңлеге башҡаса уҡымаған теләһә ҡайһы ағзаның `Musubi.lock` файлын һанап сыға, шулай итеп уны юйырға мөмкин. Эш киңлеге инде булһа, ике пакетты ла уның `members` исемлегенә индерегеҙ һәм `--create-workspace` ҡулланмағыҙ.

Бәйлелек псевдонимы экспортланған исемдәрҙе контрактҡа ҡулланырлыҡ итә, шуға күрә уның сығанаҡ коды `arithmetic::twice(3)` саҡыра ала. Экспортланмаған исемде саҡырыу кире ҡағыла. Реестр бәйлелектәре [Урындағы эш ағымы](#local-workflow) бүлегендәге кеүек каноник пакет селекторын һәм версия талабын ҡуллана.

Компиляцияланған интерфейсты импортлау, `import seiyaku "./interfaces/pool.to" as Pool;`, импортлаусы пакеттан тулы `.to` артефактын уҡый. Musubi тап ошо байттарҙы пакеттың сығанаҡ код исемлегенә һәм йөкләмәһенә индерә; айырым JSON манифесы артефакт урынына ярамай. [Тел буйынса күҙәтеү](/ba/guide/tutorials/kotodama.md#typed-contract-calls-and-events) импортланған интерфейстар аша типлы саҡырыуҙарҙы күрһәтә.

## Селтәрҙе бәйләү һәм урынлаштырыу {#bind-a-network-and-deploy}

Клиент конфигурацияһы проекттан тыш һаҡланған, аҡсаһы булған иҫәпте һәм ул идара итә алған псевдонимды ҡулланығыҙ. Башҡарыусы [Смарт-контракт төҙөү һәм урынлаштырыу](/ba/cookbook/smart-contracts.md#prerequisites) бүлегендә тасуирланғанса, тап ошо псевдоним йәки уның юғары ҡапсамы өсөн `CanManageAccountAlias` рөхсәтен талап итә. Селтәрҙе һәм контракт маҡсатының псевдонимын бәйләгеҙ:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

`counter::your-domain.universal`-ды үҙегеҙгә ҡараған домендағы псевдоним менән (`name::domain.dataspace`) алмаштырығыҙ. Бәйләнеш селтәр идентификацияһын, адрес профилен, комиссия түләүсене, клиент конфигурацияһына һылтанманы һәм маҡсат псевдонимын теркәй һәм эш киңлегенең ғәҙәттәге ҡиммәтенә әйләнә. Пакет исемдәр киңлектәре һәм урынлаштырыу псевдонимдары бер-береһенә бәйһеҙ һайлана.

Урынлаштырыу бикләнгән сығанаҡ кодты ҡабаттан төҙөй, тергеҙергә мөмкин булған ҡул ҡуйылған транзакция планын һаҡлай һәм һаҡланған артефакт менән псевдонимды тикшергәндән һуң контракт адресы булған квитанцияны сығара. Әҙер ҡалып `hajimari` иғлан иткәнгә күрә, яңы экземпляр әүҙемләштерелгәнсе башҡа бөтә саҡырыуҙарҙы һәм ҡарауҙарҙы кире ҡаға, ә урынлаштырыу һөҙөмтәһе әүҙемләштереү командаһын сығара, уға түбәндә күрһәтелгән комиссия сиге флагтарын өҫтәйһегеҙ.

`increment` саҡырғансы саҡырыусыға экземпляр кимәлендәге `Increment` рөхсәтен бирегеҙ. Был JSON-ды адресты урынлаштырыу квитанцияһындағы адрес менән алмаштырып, `increment-permission.json` итеп һаҡлағыҙ:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

Эсләнгән `payload` объектын күрһәтелгәнсә ҡыҫҡа рәүештә ҡалдырығыҙ; CLI каноник JSON формаһында булмаған рөхсәт мәғлүмәт йөгөн кире ҡаға.

Экземплярҙың ағымдағы иҫәп хужаһы йәки тап ошо рөхсәткә инде эйә булған иҫәп уны бирә ала; Парламенттың хужалығы рөхсәт биреү вәкәләтен бирмәй. Шул рөхсәт биреүсенең клиент конфигурацияһын һәм саҡырыусының каноник иҫәп идентификаторын ҡулланығыҙ:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

Һуңынан контрактты әүҙемләштерегеҙ һәм ҡулланығыҙ:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

JSON `int` аргументтары — каноник унарлы юл ҡиммәттәре, шуға күрә `step` `"1"` була. `--args-file PATH` шул уҡ исемле аргументтар объектын файлдан уҡый. Көйләнгән саҡырыусыла ул әлегә булмаһа, әүҙемләштереү саҡырыуы башта `hajimari` өсөн теүәл `CanInvokeContractEntrypoint` рөхсәтен үҙенә биреүҙе әҙерләй; саҡырыу эш барышы бер ҡасан да `Increment` бирмәй. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` бер команда менән урынлаштыра һәм әүҙемләштерә. Был әҙер ҡалып өсөн `Increment` рөхсәтен әүҙемләштереүҙән һуң бирергә мөмкин.

Торошто үҙгәртеүсе саҡырыуҙар сикле дөйөм комиссия рөхсәтен талап итә. Өҫтәге селтәр бәйләнеше комиссия түләүсене теркәй, әммә комиссияның максималь ҡиммәттәрен теркәмәй, шуға күрә комиссия сиге флагтарын бирегеҙ: `FEE_ASSET`-ҡа түләү алынған актив билдәләмәһе ID-һын, ә `MAX_FEE`-ға саҡырыуҙы һәм теләһә ниндәй йәшәү циклы рөхсәтен үҙенә биреүҙе ҡаплаған ыңғай дөйөм сикте ҡуйығыҙ. `musubi call` ҡул ҡуйғансы ағымдағы торошта симуляция яһай һәм газ сиген симуляцияланған газдан запас ҡалдырып сығара; `--gas-limit` уны асыҡ ҡуя. Башта үҙенең йәшәү циклы рөхсәтен биргән саҡырыуҙы алдан симуляциялап булмай, һәм `--gas-limit` бирелмәһә, ул 1,500,000 газ ҡуллана.

Саҡырыусы рөхсәттәре һәм контракттың үҙ ғәмәлдәре өсөн рөхсәттәр айырым. Саҡырыусыға иғлан ителгән рөхсәтте биреү контракт иҫәбенә реестр операцияларын башҡарырға мөмкинлек бирмәй; был ғәмәлдәргә контракттың үҙендә булған рөхсәттәр кәрәк.

`--prepare` урынлаштырыу йәки саҡырыу планын ебәрмәйенсә һаҡлай һәм уның журналын сығара. `musubi deploy --resume JOURNAL` йәки `musubi call --resume JOURNAL` тап шул ҡул ҡуйылған транзакцияларҙы ҡабаттан төҙөмәйенсә һәм ҡабаттан ҡул ҡуймайынса тергеҙә.

## Конфигурация Taira SoraFS Ашырыу {#configure-taira-sorafs-fetching}

Был эш барышы өсөн Taira асыҡ һынау селтәре булып тора. Репозиторийҙағы сылбырҙы һәм әлеге версияға беркетелгән башланғыс блоктан сығарылған аныҡ селтәр идентификаторын күрһәткән Taira клиент көйләүҙәренән башлағыҙ. Аҙаҡ аҫта бирелгән, провайдерға хас аутентификацияланған уҡыу бәйләнештәрен өҫтәгеҙ. Taira селтәре баштан ҡоролғанда, `NetworkId` үҙгәрергә мөмкин. Уны тотороҡло сылбыр UUID ҡиммәтенән фаразламағыҙ, ҡултамғалы урынлаштырыу профиленән яңыртығыҙ. Иҫәп ҡултамғаһы серҙәре һәм провайдер операторының асҡыстары эш барышында тик хужаһы уҡый алған файлдарҙа һаҡланырға тейеш.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Taira асыҡ тест селтәре тамырҙарынан ҡабул ителгән провайдерҙарҙы табығыҙ:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

Провайдер каталогы провайдер идентификаторҙарын һәм иғлан ителгән нөктәләрҙе бирә. Һайланған провайдерҙан тап килгән оператор рөхсәтен алығыҙ. Башҡарыу мөхите был асҡыс ярҙамында сикләнгән ағым токендарын һорай; токендар CLI аргументтары ла, бәйлелектәрҙе беркетеү файлының йөкмәткеһе лә түгел.

Ҡулланырға ярамай Taira раҫлаусы штрих URL тип `url`. Теркәлгән валидаторҙар индерелгән SoraFS Һаҡлау һәләте һүндерелгән. `https://taira-validator-{1,2,3,4}.sora.org` һуңғы нөктәләр PIN теркәү ҡабул итә, ә архив уҡыуҙар һайлап алынған рөхсәт ителгән провайдерҙың HTTPS сығышы.

## Урындағы эш ағымы {#local-workflow}

Iroha өҫтөнлөктәге эш урыны тамырҙан, пакет каталогын булдырығыҙ йәки индерегеҙ һәм Musubi ҙы Cargo аша эшләйһегеҙ:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` тамамланған реестр графикаһын хәл итә, рөхсәт ителгән ваҡытта `Musubi.lock`-ны яңырта һәм аутентификацияланған SoraFS урындарҙан үҙгәрешһеҙ локаль кеште тултыра. `check`, `build`, `test` һәм `package` үҙ эштәре алдынан шул уҡ график һәм кеште тикшерәләр.

`--locked` ҡулланып, ниндәй ҙә булһа бикләү файлы үҙгәрештәрен кире ҡаҡ. `--offline`-ны тик реестр индексы ла, бөтә кәрәкле архивтар ҙа һаҡланған саҡта ғына ҡулланығыҙ. `--frozen` был ике сикләүҙе берләштерә. Оффлайн кэш уңышһыҙлыҡҡа осрай; Musubi бер ҡасан да хәл ителмәгән бикләү файлын яҙмай.

Бәйлелектәрҙең сығанаҡ коды `math::add()` кеүек тулы исемле саҡырыуҙарҙы детерминистик эске Kotodama исемдәренә ҡабаттан яҙыу юлы менән бәйләнә. Бәйлелектең экспортланмаған исемен саҡырыу кире ҡағыла. Импортланған китапханалар тик үҙҙәре иғлан иткән экспорттарҙы ғына тәҡдим итә; урындағы `[[contract]]` һәм `[[test]]` маҡсаттары асыҡ пакет маҡсаттары булып ҡала.

## Кэшты тикшереү һәм ремонтлау {#cache-verification-and-repair}

Йәмәғәт кеши командалары үҙгәрешһеҙ, реестр commit ителгән архивтарҙа эшләй:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` карантин ышаныслы нәҫелдәрҙе боҙоу һәм аныҡ архивтарҙы үҙгәртеү, әгәр раҫланған тәьмин итеүсе иҫбатлау быны рөхсәт итә. тере буш булмаған мутация өсөн ҡырҡыу атама менән ябыла; классификацияланған кандидаттарҙы тикшереү өсөн `--dry-run` ҡулланалар.

## Баҫмалар һәм баҫмалар {#packaging-and-publishing}

Архив яҙыр алдынан саф ыңғай файлдар йыйылмаһын тикшерегеҙ, һуңынан канонник пакет төҙөгөҙ:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` яҙа `target/package/<namespace>-<name>-<version>.car`. CAR каноник пакет манифест, семантик сығарыу манифест бәйләй, теүәл тикшереү бикләү, сығанаҡ ағасы, интерфейс. digest һәм SoraFS архив йөкләмәһе. Тәүге сығарылышта `pack`, `--car-out`, `--sorafs-manifest-out` йәки `--source-plan-out` бойороҡтары юҡ CLI.

Баҫтырып сығарыу — ҡултамға талап иткән һәм өҙөлгән урындан дауам итә алған селтәр процедураһы. Һайланған `client.toml` эсендә мотлаҡ `[musubi.publication]` бәйләнештәре, иҫәп һәм Taira селтәренең көйләүҙәре булырға тейеш. Эш киңлегенең бер генә ағзаһын пакетҡа индерегеҙ:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

`--detach` флагын операция журналы һәм seed-ingress сиге тотороҡло һаҡланғандан һуң ғына кире ҡайтыу өсөн ҡулланығыҙ. Тотороҡло операцияны `publish --resume <operation-id> --config client.toml` командаһы менән дауам итегеҙ. Тарыраҡ `--recover <operation-id>` юлы pristine pre-ingress журналы өсөн юғалған үҙгәрмәҫ sidecar-ҙарҙы ғына яңынан төҙөй. Publication өсөн `--dry-run` мөмкинлеге юҡ. Дөйөм public upload fallback та юҡ. Урындағы preflight тикшереүе өсөн `package --list` һәм `package` командаларын эшләтегеҙ.

## Теркәү һорауҙары һәм ғүмер циклы {#registry-queries-and-lifecycle}

Шул уҡ Taira клиент конфигурацияһы менән тамамланған реестрҙы эҙлә һәм тикшерегеҙ:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

Йәнкин яңы резолюцияларҙан үҙгәрешһеҙ сығарыуҙы ситләтә, ә ғәмәлдәге теүәл бикләүҙәр ҡабатланмаҫ булып ҡала. Тәүҙә хәҙерге yank ревизияһын уҡығыҙ, һуңынан сағыштырыу һәм билдәләү мутацияһын тапшырығыҙ:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

`unyank` ҡулланырға шул уҡ пакеты, версияһы һәм яңы уҡып ревизия менән был хәлде кире ҡайтарыу өсөн. Пакеттар хужалыҡ һәм һаҡлау ролдәрен контроль баҫтырып сығарыу, yank, метамәғлүмәттәрҙе, һәм архив урынлаштырыу рөхсәттәре. Глобаль алфавиттарҙың үҙ хаҡлы теркәлеүе, ретаргет тарихы һәм сағыштырыу һәм ҡуйыу ревизиялары бар; улар пакеттың милекселеге өсөн ҡыҫҡа юлдар түгел.

## Iroha Ер өҫтө {#iroha-surfaces}

Musubi беренсе тапҡыр сығарылған V1 күрһәтмәләрен һәм һорауҙарын ҡуллана:

|Йөҙөлөш |Маҡсат |
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1` |Исемдәр киңлеген уның тотороҡло йорт мәғлүмәттәр киңлегенә бәйләү. |
|`RegisterMusubiArchiveV1` |Үҙгәрмәсле аутентификацияланған сығанаҡ архивы йөкләмәһен теркәгеҙ. |
|`AddMusubiArchiveLocationV1` |SoraFS архивының иҫбатланған урынын өҫтәү йәки яңыртыу. |
|`PublishMusubiReleaseV1` |Пакетты талап итегеҙ йәки яңыртығыҙ һәм бер үҙгәрешһеҙ версияны баҫтырығыҙ. |
|`SetMusubiReleaseYankV1` |Сағыштырығыҙ һәм туранан-тура иреккә сығарыуҙың тартылған торошон билдәләгеҙ|
|`InviteMusubiPackageMaintainerV1` |Яуаплы пакет роле саҡырыу ағымын башлағыҙ. |
|`RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` |Хакимлыҡ иткән глобаль алфавитты теркәү йәки яңынан адреслау. |
|`AssertMusubiReleaseDigestV1` |Дөрөҫ, үҙгәрешһеҙ сығартыуҙы раҫлау. |
|`FindMusubiExactPackageV1` |Дөрөҫ генә бер пакетты һәм уның үҙгәртеп ҡороуҙарын уҡығыҙ. |
|`FindMusubiExactReleaseV1` |Дөрөҫөн генә әйткәндә, бер фотоны уҡығыҙ. |
|`FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |Аҙаҡтан сығарылған кандидаттарҙы хәл итергә йәки исемлеккә индерергә. |
|`FindMusubiArchiveLocationsV1` |Провайдер ярҙамында архив ҡуйылған урындарҙы уҡығыҙ. |
|`FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` |Хәҙерге алфавитты йәки уның үҙгәрешһеҙ тарихын уҡығыҙ. |

Torii ҡушымта маршруты ғаиләһен `/v1/musubi/*` аҫтында асыҡлай. MCP инструменттар хәҙерге `iroha.musubi.queries.*` һәм `iroha.musubi.instructions.*` исемдәрен ҡуллана. киңрәк API картаһы өсөн [Torii һуңғы нөктәләрен](/ba/reference/torii-endpoints.md) һәм [ һорау шиғырын](/ba/reference/queries.md) ҡарағыҙ.
