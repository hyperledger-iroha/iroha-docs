---
translation_locale: uz
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Namunalar va amaliy misollar {#samples-and-recipes}

[O‘tkazmani bajarish](/uz/guide/tutorials/index.md#run-the-transfer)

Iroha manba kodi repozitoriysida tugun bilan bir xil reviziyaga mos keladigan SDK amaliy misollari va testlar to‘plamlari bor.

## Rust misollari {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) ichida ikkita dastur bor. `tutorial.rs` hisob va aktiv ta’rifini ro‘yxatdan o‘tkazadi, keyin aktivni zarb qiladi va yo‘q qiladi. `nexus_app_transfer.rs` ilova hamyondan o‘tkazmani imzolashni qanday so‘rashini ko‘rsatadi; unda simulyatsiya qilingan hamyon va tugun ishlatiladi.

## JavaScript amaliy misollari {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) ichida deterministik tranzaksiyalar paketlari, Nexus ilova o‘tkazmalari, NFT va hisoblarni ketma-ket o‘qish, ISO ko‘prigi jarayonlari hamda Torii oqimlari uchun aniq mavzuli misollar bor. Har bir amaliy misolda u oflayn ishlashi yoki jonli Torii so‘nggi nuqtasini talab qilishi yozilgan.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) — statik veb-sahifa. U brauzerda seans kalitini yaratadi va tranzaksiyani tayyorlaydi, homiy esa uni JavaScript SDK bilan imzolab yuboradi.

## Swift va iOS {#swift-and-ios}

Joriy Swift SDK bilan tekshirilgan misollar uchun `IrohaSwift/Tests/IrohaSwiftTests` dan foydalaning. Paket va ko‘prikni sozlash uchun [Swift va iOS](/uz/guide/tutorials/swift.md) sahifasiga qarang.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) ichida namunaviy ilovalar bor: `ConnectMinimalApp` hamyon ulanishini tayyorlaydi, `NoritoDemo` va `NoritoDemoXcode` esa SwiftUI ilovalaridir.

## Android {#android}

Yangi Android loyihalari uchun birinchi navbatda Kotlin tiliga mo‘ljallangan `core-jvm`, `client-android` va `kagemusha-wallet-android` modullaridan foydalaning; ular [Kotlin, Android va Java](/uz/guide/tutorials/kotlin-java.md) sahifasida tavsiflangan. Kotlin SDK — Android foydalanuvchilari uchun asosiy boshlang‘ich nuqta.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) ichida Kotlin SDK to‘plamidan foydalanadigan ikkita ilova bor: operator konsoli va oflayn imzolangan tranzaksiyalar bilan ishlaydigan chakana hamyon.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) ichida ikkita konsol dasturi bor. Biri tugundan o‘qiydi va smetasi olingan o‘tkazmani imzolaydi. Ikkinchisi maxfiy yozuvlarni qaytarib almashtiradi. Sozlash uchun [C# va .NET](/uz/guide/tutorials/csharp.md) sahifasiga qarang.

## Kotodama shartnomalari {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) — to‘liq [Musubi](/uz/guide/tutorials/musubi.md) paketi: mukofot ballarini hisoblaydigan shartnoma va to‘rtta sinov. Uning yonidagi `hello`, `map`, `nft` va `transfer` kataloglarining har birida bittadan qisqa shartnoma va uning kompilyatsiya qilingan baytkodi bor.
