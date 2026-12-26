---
translation_locale: ur
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# نمونے اور عملی مثالیں {#samples-and-recipes}

[منتقلی چلائیں](/ur/guide/tutorials/index.md#run-the-transfer)

Iroha کی سورس ریپوزٹری میں SDK کی عملی مثالیں اور ٹیسٹ سوئٹس موجود ہیں جو نوڈ کے اسی ریویژن کے مطابق رہتے ہیں۔

## Rust کی مثالیں {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) میں دو پروگرام ہیں۔ `tutorial.rs` ایک اکاؤنٹ اور اثاثے کی ایک تعریف رجسٹر کرتا ہے، پھر اثاثہ جاری اور تلف کرتا ہے۔ `nexus_app_transfer.rs` دکھاتا ہے کہ ایپلیکیشن والیٹ سے منتقلی پر دستخط کی درخواست کیسے کرتی ہے؛ یہ نقلی والیٹ اور نقلی نوڈ استعمال کرتا ہے۔

## JavaScript کی عملی مثالیں {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) میں ٹرانزیکشنز کی ڈیٹرمنسٹک بیچنگ، Nexus ایپ کی منتقلیوں، NFT اور اکاؤنٹس کی ترتیب وار ریڈنگ، ISO برج کے عمل، اور Torii اسٹریمنگ کی مرکوز مثالیں ہیں۔ ہر عملی مثال میں لکھا ہے کہ وہ آف لائن چلتی ہے یا اسے لائیو Torii اینڈ پوائنٹ درکار ہے۔

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) ایک اسٹیٹک ویب صفحہ ہے۔ یہ براؤزر میں سیشن کی کلید بناتا ہے اور ایک ٹرانزیکشن تیار کرتا ہے جس پر اسپانسر دستخط کرتا ہے اور اسے JavaScript SDK سے جمع کراتا ہے۔

## Swift اور iOS {#swift-and-ios}

موجودہ Swift SDK کے مقابل تصدیق شدہ مثالوں کے لیے `IrohaSwift/Tests/IrohaSwiftTests` استعمال کریں۔ پیکج اور برج کے سیٹ اپ کے لیے [Swift اور iOS](/ur/guide/tutorials/swift.md) دیکھیں۔

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) میں نمونہ ایپلیکیشنز ہیں: `ConnectMinimalApp` والیٹ کنکشن تیار کرتا ہے، اور `NoritoDemo` اور `NoritoDemoXcode` SwiftUI ایپلیکیشنز ہیں۔

## Android {#android}

Android پر نئے کام کے لیے `core-jvm`، `client-android` اور `kagemusha-wallet-android` ماڈیولز استعمال کریں، جو بنیادی طور پر Kotlin کے لیے ہیں اور [Kotlin، Android اور Java](/ur/guide/tutorials/kotlin-java.md) میں بیان کیے گئے ہیں۔ Android ایپس کے لیے Kotlin SDK ہی کینونیکل نقطۂ آغاز ہے۔

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) میں Kotlin SDK استعمال کرنے والی دو ایپلیکیشنز ہیں: ایک آپریٹر کنسول، اور ایک ریٹیل والیٹ جو آف لائن دستخط شدہ ٹرانزیکشنز کے ساتھ کام کرتا ہے۔

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) میں دو کنسول پروگرام ہیں۔ ایک نوڈ سے پڑھتا ہے اور فیس کے تخمینے والی منتقلی پر دستخط کرتا ہے۔ دوسرا رازدارانہ نوٹس بھناتا ہے۔ سیٹ اپ کے لیے [C# اور .NET](/ur/guide/tutorials/csharp.md) دیکھیں۔

## Kotodama کنٹریکٹس {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) ایک مکمل [Musubi](/ur/guide/tutorials/musubi.md) پیکج ہے: انعامی پوائنٹس کا حساب لگانے والا کنٹریکٹ، چار ٹیسٹس کے ساتھ۔ اس کے برابر والی ڈائریکٹریوں `hello`، `map`، `nft` اور `transfer` میں سے ہر ایک میں ایک مختصر کنٹریکٹ اور اس کا کمپائل شدہ بائٹ کوڈ ہے۔
