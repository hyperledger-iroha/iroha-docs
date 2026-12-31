---
translation_locale: ba
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+reviewed-supplemental-naming-link
---

# Миҫалдар һәм практик ҡулланмалар {#samples-and-recipes}

[Күсермәне башҡарыу](/ba/guide/tutorials/index.md#run-the-transfer)

Iroha сығанаҡ коды репозиторийында төйөн менән бер үк редакцияға ярашлы яңыртылып торған SDK практик миҫалдары һәм һынауҙар йыйылмалары бар.

## Rust телендәге миҫалдар {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) каталогында ике программа бар. `tutorial.rs` аккаунтты һәм актив билдәләмәһен теркәй, шунан актив берәмектәрен сығара һәм юҡ итә. `nexus_app_transfer.rs` ҡушымтаның янсыҡтан күсереүгә ҡул ҡуйыуҙы нисек һорағанын күрһәтә. Был миҫалда янсыҡтың һәм төйөндөң эше имитациялана.

## JavaScript өсөн практик миҫалдар {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) Детерминистик транзакцияларҙы партиялаштырыу буйынса маҡсатлы миҫалдар бар, SORA Nexus ҡушымталар күсереүҙәре, NFT һәм хисап иҫәбен ҡабатлау, ISO күпер ағымы, һәм Torii Һәр рецепт документтар, ул офлайн эшләйме йәки тере кәрәкме Torii һуңғы нөктә.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) — статик веб-бит. Ул браузерҙа сеанс асҡысын булдыра һәм транзакция әҙерләй. Спонсор JavaScript SDK ярҙамында ошо транзакцияға ҡул ҡуя һәм уны ебәрә.

## Swift һәм iOS {#swift-and-ios}

Ғәмәлдәге Swift SDK менән тикшерелгән миҫалдарҙы `IrohaSwift/Tests/IrohaSwiftTests` каталогынан алығыҙ. Пакетты һәм күперҙе көйләү өсөн [Swift һәм iOS](/ba/guide/tutorials/swift.md) бүлеген ҡарағыҙ.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) каталогында ҡушымта миҫалдары бар. `ConnectMinimalApp` янсыҡҡа тоташыуҙы әҙерләй, ә `NoritoDemo` һәм `NoritoDemoXcode` — SwiftUI ҡушымталары.

## Android {#android}

Android өсөн яңы проекттарҙа [Kotlin, Android һәм Java](/ba/guide/tutorials/kotlin-java.md) бүлегендә тасуирланған, тәү сиратта Kotlin өсөн тәғәйенләнгән `core-jvm`, `client-android` һәм `kagemusha-wallet-android` модулдәрен ҡулланығыҙ. Android өсөн ҡушымта яҙыусылар эште башлау өсөн ҡулланған каноник ҡорал — Kotlin SDK.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) каталогында Kotlin SDK ҡулланған ике ҡушымта бар. Уларҙың береһе — оператор консоле, икенсеһе — офлайн ҡул ҡуйылған транзакциялар менән эшләүсе шәхси янсыҡ.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) каталогында ике консоль программаһы бар. Береһе төйөндән мәғлүмәт уҡый һәм комиссияһы алдан иҫәпләнгән күсереүгә ҡул ҡуя. Икенсеһе конфиденциаль яҙмаларҙы ҡаплай. Көйләү тәртибен [C# һәм .NET](/ba/guide/tutorials/csharp.md) бүлегендә ҡарағыҙ.

## Kotodama контракттары {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) — тулы [Musubi](/ba/guide/tutorials/musubi.md) пакеты. Уға бүләк мәрәйҙәрен иҫәпләгән контракт һәм дүрт һынау инә. Йәнәш урынлашҡан `hello`, `map`, `nft` һәм `transfer` каталогтарының һәр береһендә бер ҡыҫҡа контракт һәм уны компиляциялау һөҙөмтәһендә алынған байт-код бар.
