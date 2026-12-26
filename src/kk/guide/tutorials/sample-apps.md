---
translation_locale: kk
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Үлгілер және мысалдар {#samples-and-recipes}

[Аударымды орындау](/kk/guide/tutorials/index.md#run-the-transfer)

Iroha бастапқы код репозиторийінде түйінмен бірдей ревизияға сәйкес келетін SDK мысалдары мен тест жинақтары бар.

## Rust мысалдары {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) ішінде екі бағдарлама бар. `tutorial.rs` аккаунт пен актив анықтамасын тіркейді, содан кейін активті эмиссиялайды және жояды. `nexus_app_transfer.rs` қолданбаның әмияннан аударымға қол қоюды қалай сұрайтынын көрсетеді; ол симуляцияланған әмиян мен түйінді пайдаланады.

## JavaScript мысалдары {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) ішінде транзакцияларды детерминистік топтамаға біріктіру, Nexus қолданба аударымдары, NFT нысандары мен аккаунттарды аралау, ISO көпірінің ағындары және Torii ағынмен беруі бойынша нақты мысалдар бар. Әр мысалда оның офлайн орындалатыны немесе жұмыс істеп тұрған Torii соңғы нүктесін қажет ететіні көрсетілген.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) — статикалық веб-бет. Ол браузерде сеанс кілтін жасап, транзакция дайындайды, ал демеуші оған JavaScript SDK арқылы қол қойып, жібереді.

## Swift және iOS {#swift-and-ios}

Ағымдағы Swift SDK бойынша тексерілген мысалдарды `IrohaSwift/Tests/IrohaSwiftTests` ішінен алыңыз. Пакет пен көпірді баптау үшін [Swift және iOS](/kk/guide/tutorials/swift.md) бетін қараңыз.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) ішінде үлгі қолданбалар бар: `ConnectMinimalApp` әмиянмен қосылымды дайындайды, ал `NoritoDemo` және `NoritoDemoXcode` — SwiftUI қолданбалары.

## Android {#android}

Жаңа Android жобалары үшін [Kotlin, Android және Java](/kk/guide/tutorials/kotlin-java.md) бетінде сипатталған, алдымен Kotlin тіліне бейімделген `core-jvm`, `client-android` және `kagemusha-wallet-android` модульдерін пайдаланыңыз. Android әзірлеушілері үшін Kotlin SDK — негізгі бастау нүктесі.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) ішінде Kotlin SDK пайдаланатын екі қолданба бар: оператор консолі және офлайн қол қойылған транзакциялармен жұмыс істейтін бөлшек сауда әмияны.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) ішінде екі консольдік бағдарлама бар. Бірі түйіннен деректер оқып, комиссиясы алдын ала есептелген аударымға қол қояды. Екіншісі құпия ноталарды жалпыға ашық балансқа қайтарады. Баптау жолын [C# және .NET](/kk/guide/tutorials/csharp.md) бетінен қараңыз.

## Kotodama келісімшарттары {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) — толық [Musubi](/kk/guide/tutorials/musubi.md) пакеті: сыйақы ұпайларын есептейтін келісімшарт және төрт сынақ. Оның қасындағы `hello`, `map`, `nft` және `transfer` каталогтарының әрқайсысында бір қысқа келісімшарт пен оның компиляцияланған байт-коды бар.
