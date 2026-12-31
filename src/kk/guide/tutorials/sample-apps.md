---
translation_locale: kk
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Үлгілер және мысалдар {#samples-and-recipes}

[Аударымды орындау](/kk/guide/tutorials/index.md#run-the-transfer)

Iroha бастапқы код репозиторийінде түйінмен бірдей ревизияға сәйкес келетін SDK мысалдары мен тест жинақтары бар.

## Rust мысалдары {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) ішінде екі бағдарлама бар. `tutorial.rs` аккаунт пен актив анықтамасын тіркейді, содан кейін активті эмиссиялайды және жояды. `nexus_app_transfer.rs` қолданбаның әмияннан аударымға қол қоюды қалай сұрайтынын көрсетеді; ол симуляцияланған әмиян мен түйінді пайдаланады.

## JavaScript мысалдары {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) анық транзакциялық топтастыру үшін бағытталған мысалдарды қамтиды, SORA Nexus қосымша аударымдары, NFT және есептік қайталау, ISO көпір ағады, және Torii ағынды тарату. Әрбір рецепт оның офлайн жұмыс істейтінін немесе тікелей қажет екенін көрсетеді Torii API соңғы нүкте.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) — статикалық веб-бет. Ол браузерде сеанс кілтін жасап, транзакция дайындайды, ал демеуші оған JavaScript SDK арқылы қол қойып, жібереді.

## Swift және iOS {#swift-and-ios}

Ағымдағы Swift SDK бойынша тексерілген мысалдарды `IrohaSwift/Tests/IrohaSwiftTests` ішінен алыңыз. Пакет пен көпірді баптау үшін [Swift және iOS](/kk/guide/tutorials/swift.md) бетін қараңыз.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) ішінде үлгі қолданбалар бар: `ConnectMinimalApp` әмиянмен қосылымды дайындайды, ал `NoritoDemo` және `NoritoDemoXcode` — SwiftUI қолданбалары.

## Android {#android}

Жаңа Android жобалары үшін [Kotlin, Android және Java](/kk/guide/tutorials/kotlin-java.md) бетінде сипатталған, алдымен Kotlin тіліне бейімделген `core-jvm`, `client-android` және `kagemusha-wallet-android` модульдерін пайдаланыңыз. Android әзірлеушілері үшін Kotlin SDK — негізгі бастау нүктесі.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) ішінде Kotlin SDK пайдаланатын екі қолданба бар: оператор консолі және офлайн қол қойылған транзакциялармен жұмыс істейтін бөлшек сауда әмияны.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) ішінде екі консольдік бағдарлама бар. Бірі түйіннен деректер оқып, комиссиясы алдын ала есептелген аударымға қол қояды. Екіншісі құпия ноталарды жалпыға ашық балансқа қайтарады. Баптау жолын [C# және .NET](/kk/guide/tutorials/csharp.md) бетінен қараңыз.

## Kotodama келісімшарттары {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) — толық [Musubi](/kk/guide/tutorials/musubi.md) пакеті: сыйақы ұпайларын есептейтін келісімшарт және төрт сынақ. Оның қасындағы `hello`, `map`, `nft` және `transfer` каталогтарының әрқайсысында бір қысқа келісімшарт пен оның компиляцияланған байт-коды бар.
