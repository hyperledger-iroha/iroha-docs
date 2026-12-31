---
translation_locale: ur
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# نمونے اور عملی مثالیں {#samples-and-recipes}

[منتقلی چلائیں](/ur/guide/tutorials/index.md#run-the-transfer)

Iroha کی سورس ریپوزٹری میں SDK کی عملی مثالیں اور ٹیسٹ سوئٹس موجود ہیں جو نوڈ کے اسی ریویژن کے مطابق رہتے ہیں۔

## Rust کی مثالیں {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) میں دو پروگرام ہیں۔ `tutorial.rs` ایک اکاؤنٹ اور اثاثے کی ایک تعریف رجسٹر کرتا ہے، پھر اثاثہ جاری اور تلف کرتا ہے۔ `nexus_app_transfer.rs` دکھاتا ہے کہ ایپلیکیشن والیٹ سے منتقلی پر دستخط کی درخواست کیسے کرتی ہے؛ یہ نقلی والیٹ اور نقلی نوڈ استعمال کرتا ہے۔

## JavaScript کی عملی مثالیں {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) ڈیٹرمینسٹ ٹرانزیکشن بیچنگ کے لئے مرکوز مثالیں شامل ہیں، SORA Nexus ایپ ٹرانسفر، NFT اور حساب کی تکرار، ISO پل کے بہاؤ، اور Torii سٹریمنگ. ہر نسخہ دستاویزات چاہے یہ آف لائن چلتا ہے یا ایک زندہ کی ضرورت ہے Torii اختتامی نقطہ.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) ایک اسٹیٹک ویب صفحہ ہے۔ یہ براؤزر میں سیشن کی کلید بناتا ہے اور ایک ٹرانزیکشن تیار کرتا ہے جس پر اسپانسر دستخط کرتا ہے اور اسے JavaScript SDK سے جمع کراتا ہے۔

## Swift اور iOS {#swift-and-ios}

موجودہ Swift SDK کے مقابل تصدیق شدہ مثالوں کے لیے `IrohaSwift/Tests/IrohaSwiftTests` استعمال کریں۔ پیکج اور برج کے سیٹ اپ کے لیے [Swift اور iOS](/ur/guide/tutorials/swift.md) دیکھیں۔

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) میں نمونہ ایپلیکیشنز ہیں: `ConnectMinimalApp` والیٹ کنکشن تیار کرتا ہے، اور `NoritoDemo` اور `NoritoDemoXcode` SwiftUI ایپلیکیشنز ہیں۔

## Android {#android}

Android پر نئے کام کے لیے `core-jvm`، `client-android` اور `kagemusha-wallet-android` ماڈیولز استعمال کریں، جو بنیادی طور پر Kotlin کے لیے ہیں اور [Kotlin، Android اور Java](/ur/guide/tutorials/kotlin-java.md) میں بیان کیے گئے ہیں۔ Android ایپس کے لیے Kotlin SDK ہی کینونیکل نقطۂ آغاز ہے۔

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) میں Kotlin SDK استعمال کرنے والی دو ایپلیکیشنز ہیں: ایک آپریٹر کنسول، اور ایک ریٹیل والیٹ جو آف لائن دستخط شدہ ٹرانزیکشنز کے ساتھ کام کرتا ہے۔

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) میں دو کنسول پروگرام ہیں۔ ایک نوڈ سے پڑھتا ہے اور فیس کے تخمینے والی منتقلی پر دستخط کرتا ہے۔ دوسرا رازدارانہ نوٹس بھناتا ہے۔ سیٹ اپ کے لیے [C# اور .NET](/ur/guide/tutorials/csharp.md) دیکھیں۔

## Kotodama کنٹریکٹس {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) ایک مکمل [Musubi](/ur/guide/tutorials/musubi.md) پیکج ہے: انعامی پوائنٹس کا حساب لگانے والا کنٹریکٹ، چار ٹیسٹس کے ساتھ۔ اس کے برابر والی ڈائریکٹریوں `hello`، `map`، `nft` اور `transfer` میں سے ہر ایک میں ایک مختصر کنٹریکٹ اور اس کا کمپائل شدہ بائٹ کوڈ ہے۔
