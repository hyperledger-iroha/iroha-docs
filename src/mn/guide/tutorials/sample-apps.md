---
translation_locale: mn
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Жишээ ба жор {#samples-and-recipes}

[Шилжүүлгийг гүйцэтгэх](/mn/guide/tutorials/index.md#run-the-transfer)

Iroha-ийн эх кодын репозитор нь зангилаатай ижил хувилбарыг дагадаг SDK жорууд, тестийн багцуудыг агуулдаг.

## Rust жишээнүүд {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) хоёр программтай. `tutorial.rs` данс болон хөрөнгийн тодорхойлолт бүртгээд, хөрөнгийг шинээр гаргаж, эргэлтээс устгана. `nexus_app_transfer.rs` аппликейшн хэтэвчээс шилжүүлэгт гарын үсэг зурахыг хэрхэн хүсэхийг харуулна; энэ нь симуляц хийсэн хэтэвч, зангилаа ашигладаг.

## JavaScript жорууд {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) нь гүйлгээг детерминистик багцлах, Nexus аппликейшний шилжүүлэг, NFT болон дансыг давтан унших, ISO гүүрийн урсгал, Torii-ийн урсгалд зориулсан төвлөрсөн жишээнүүд агуулна. Жор бүр офлайн ажилладаг эсвэл ажиллаж буй Torii-ийн төгсгөлийн цэг хэрэгтэйг баримтжуулсан.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) нь статик вэб хуудас юм. Хөтөч дотор сессийн түлхүүр үүсгэж, гүйлгээ бэлтгэдэг бөгөөд спонсор түүнд гарын үсэг зурж, JavaScript SDK-гаар илгээнэ.

## Swift ба iOS {#swift-and-ios}

Одоогийн Swift SDK дээр шалгасан жишээнүүдийг `IrohaSwift/Tests/IrohaSwiftTests`-ээс ашиглана уу. Багц болон гүүрийн тохиргоог [Swift ба iOS](/mn/guide/tutorials/swift.md)-оос үзнэ үү.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) жишээ аппликейшнүүд агуулна: `ConnectMinimalApp` хэтэвчийн холболт бэлтгэдэг, `NoritoDemo` ба `NoritoDemoXcode` нь SwiftUI аппликейшн юм.

## Android {#android}

Android-ийн шинэ ажилд [Kotlin, Android ба Java](/mn/guide/tutorials/kotlin-java.md)-д тайлбарласан, юуны өмнө Kotlin-д зориулсан `core-jvm`, `client-android`, `kagemusha-wallet-android` модулиудыг ашиглана уу. Kotlin SDK нь Android хэрэглэгчдийн каноник эхлэх цэг юм.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) Kotlin SDK ашигладаг хоёр аппликейшнтэй: операторын консол, мөн гарын үсэгтэй офлайн гүйлгээтэй ажилладаг жижиглэнгийн хэтэвч.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) консолын хоёр программтай. Нэг нь зангилаанаас уншиж, урьдчилан тооцоолсон шилжүүлэгт гарын үсэг зурна. Нөгөө нь нууцлалтай токены бичлэгийг эргэн төлүүлнэ. Тохиргоог [C# ба .NET](/mn/guide/tutorials/csharp.md)-ээс үзнэ үү.

## Kotodama гэрээнүүд {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) бол бүрэн [Musubi](/mn/guide/tutorials/musubi.md) багц юм: урамшууллын оноо тооцдог гэрээ, дөрвөн тесттэй. Хажууд нь байрлах `hello`, `map`, `nft`, `transfer` хавтас тус бүр нэг богино гэрээ болон түүний эмхэтгэсэн байткодыг агуулна.
