---
translation_locale: uz
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Namunalar va amaliy misollar {#samples-and-recipes}

[O‘tkazmani bajarish](/uz/guide/tutorials/index.md#run-the-transfer)

Iroha manba kodi repozitoriysida tugun bilan bir xil reviziyaga mos keladigan SDK amaliy misollari va testlar to‘plamlari bor.

## Rust misollari {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) ichida ikkita dastur bor. `tutorial.rs` hisob va aktiv ta’rifini ro‘yxatdan o‘tkazadi, keyin aktivni zarb qiladi va yo‘q qiladi. `nexus_app_transfer.rs` ilova hamyondan o‘tkazmani imzolashni qanday so‘rashini ko‘rsatadi; unda simulyatsiya qilingan hamyon va tugun ishlatiladi.

## JavaScript amaliy misollari {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) aniq tranzaksiya to'plamini guruhlash uchun mo'ljallangan misollarni o'z ichiga oladi, SORA Nexus ilova uzatmalari, NFT va hisob qayta ishlash, ISO ko‘prik oqadi, va Torii oqim. Har bir retsept uning oflayn ishlashini yoki jonli kerakligini hujjatlashtiradi Torii API yakun nuqtasi.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) — statik veb-sahifa. U brauzerda seans kalitini yaratadi va tranzaksiyani tayyorlaydi, homiy esa uni JavaScript SDK bilan imzolab yuboradi.

## Swift va iOS {#swift-and-ios}

Joriy Swift SDK bilan tekshirilgan misollar uchun `IrohaSwift/Tests/IrohaSwiftTests` dan foydalaning. Paket va ko‘prikni sozlash uchun [Swift va iOS](/uz/guide/tutorials/swift.md) sahifasiga qarang.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) ichida namunaviy ilovalar bor: `ConnectMinimalApp` hamyon ulanishini tayyorlaydi, `NoritoDemo` va `NoritoDemoXcode` esa SwiftUI ilovalaridir.

## Android {#android}

Yangi Android loyihalari uchun birinchi navbatda Kotlin tiliga mo‘ljallangan `core-jvm`, `client-android` va `kagemusha-wallet-android` modullaridan foydalaning; ular [Kotlin, Android va Java](/uz/guide/tutorials/kotlin-java.md) sahifasida tavsiflangan. Kotlin SDK — Android foydalanuvchilari uchun asosiy boshlang‘ich nuqta.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) ichida Kotlin SDK to‘plamidan foydalanadigan ikkita ilova bor: operator konsoli va oflayn imzolangan tranzaksiyalar bilan ishlaydigan chakana hamyon.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) ichida ikkita konsol dasturi bor. Biri tugundan o‘qiydi va smetasi olingan o‘tkazmani imzolaydi. Ikkinchisi maxfiy yozuvlarni qaytarib almashtiradi. Sozlash uchun [C# va .NET](/uz/guide/tutorials/csharp.md) sahifasiga qarang.

## Kotodama shartnomalari {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) — to‘liq [Musubi](/uz/guide/tutorials/musubi.md) paketi: mukofot ballarini hisoblaydigan shartnoma va to‘rtta sinov. Uning yonidagi `hello`, `map`, `nft` va `transfer` kataloglarining har birida bittadan qisqa shartnoma va uning kompilyatsiya qilingan baytkodi bor.
