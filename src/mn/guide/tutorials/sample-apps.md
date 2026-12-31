---
translation_locale: mn
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Жишээ ба жор {#samples-and-recipes}

[Шилжүүлгийг гүйцэтгэх](/mn/guide/tutorials/index.md#run-the-transfer)

Iroha-ийн эх кодын репозитор нь зангилаатай ижил хувилбарыг дагадаг SDK жорууд, тестийн багцуудыг агуулдаг.

## Rust жишээнүүд {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) хоёр программтай. `tutorial.rs` данс болон хөрөнгийн тодорхойлолт бүртгээд, хөрөнгийг шинээр гаргаж, эргэлтээс устгана. `nexus_app_transfer.rs` аппликейшн хэтэвчээс шилжүүлэгт гарын үсэг зурахыг хэрхэн хүсэхийг харуулна; энэ нь симуляц хийсэн хэтэвч, зангилаа ашигладаг.

## JavaScript жорууд {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) тодорхой шийдвэртэй гүйлгээний багцлахад чиглэсэн жишээг агуулдаг, SORA Nexus програм дамжуулах, NFT бүртгэл болон давталт, ISO гүүр урсдаг, ба Torii стриминг. Бүх жор бүр офлайнаар ажилладаг эсэх эсвэл шууд холболт хэрэгтэй эсэхийг тэмдэглэдэг Torii API төгсгөлийн цэг.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) нь статик вэб хуудас юм. Хөтөч дотор сессийн түлхүүр үүсгэж, гүйлгээ бэлтгэдэг бөгөөд спонсор түүнд гарын үсэг зурж, JavaScript SDK-гаар илгээнэ.

## Swift ба iOS {#swift-and-ios}

Одоогийн Swift SDK дээр шалгасан жишээнүүдийг `IrohaSwift/Tests/IrohaSwiftTests`-ээс ашиглана уу. Багц болон гүүрийн тохиргоог [Swift ба iOS](/mn/guide/tutorials/swift.md)-оос үзнэ үү.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) жишээ аппликейшнүүд агуулна: `ConnectMinimalApp` хэтэвчийн холболт бэлтгэдэг, `NoritoDemo` ба `NoritoDemoXcode` нь SwiftUI аппликейшн юм.

## Android {#android}

Android-ийн шинэ ажилд [Kotlin, Android ба Java](/mn/guide/tutorials/kotlin-java.md)-д тайлбарласан, юуны өмнө Kotlin-д зориулсан `core-jvm`, `client-android`, `kagemusha-wallet-android` модулиудыг ашиглана уу. Kotlin SDK нь Android хэрэглэгчдийн каноник эхлэх цэг юм.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) Kotlin SDK ашигладаг хоёр аппликейшнтэй: операторын консол, мөн гарын үсэгтэй офлайн гүйлгээтэй ажилладаг жижиглэнгийн хэтэвч.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) консолын хоёр программтай. Нэг нь зангилаанаас уншиж, урьдчилан тооцоолсон шилжүүлэгт гарын үсэг зурна. Нөгөө нь нууцлалтай токены бичлэгийг эргэн төлүүлнэ. Тохиргоог [C# ба .NET](/mn/guide/tutorials/csharp.md)-ээс үзнэ үү.

## Kotodama гэрээнүүд {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) бол бүрэн [Musubi](/mn/guide/tutorials/musubi.md) багц юм: урамшууллын оноо тооцдог гэрээ, дөрвөн тесттэй. Хажууд нь байрлах `hello`, `map`, `nft`, `transfer` хавтас тус бүр нэг богино гэрээ болон түүний эмхэтгэсэн байткодыг агуулна.
