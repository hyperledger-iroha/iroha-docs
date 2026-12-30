---
translation_locale: ar
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# الأمثلة والوصفات {#samples-and-recipes}

[تنفيذ التحويل](/ar/guide/tutorials/index.md#run-the-transfer)

يحتوي مستودع مصدر Iroha على وصفات SDK ومجموعات اختبار تتبع النسخة نفسها التي تتبعها العقدة.

## أمثلة Rust {#rust-examples}

يحتوي [`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) على برنامجين. يسجّل `tutorial.rs` حسابًا وتعريف أصل، ثم يسكّ الأصل ويحرقه. ويوضح `nexus_app_transfer.rs` كيف يطلب تطبيق من محفظة توقيع عملية نقل؛ وهو يستخدم محفظة وعقدة تجريبيتين بالمحاكاة.

## وصفات JavaScript {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) يحتوي على أمثلة مركزة لتجميع المعاملات الحتمية، SORA Nexus تحويلات التطبيق, NFT وتكرار الحساب، ISO تدفقات الجسر، و Torii البث المباشر. كل وصفة توثق ما إذا كانت تعمل بدون اتصال أو تحتاج إلى بث مباشر Torii API نقطة النهاية.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) صفحة ويب ثابتة. وهي تنشئ مفتاح جلسة في المتصفح وتجهّز معاملة يوقّعها راعٍ ويرسلها باستخدام حزمة JavaScript SDK.

## Swift وiOS {#swift-and-ios}

استخدم `IrohaSwift/Tests/IrohaSwiftTests` للاطلاع على أمثلة جرى التحقق منها مع حزمة Swift SDK الحالية. وراجع [Swift وiOS](/ar/guide/tutorials/swift.md) لإعداد الحزمة والجسر.

يحتوي [`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) على تطبيقات أمثلة: يجهّز `ConnectMinimalApp` اتصال محفظة، أما `NoritoDemo` و`NoritoDemoXcode` فتطبيقا SwiftUI.

## Android {#android}

لأعمال Android الجديدة، استخدم الوحدات `core-jvm` و`client-android` و`kagemusha-wallet-android` المصمّمة لـ Kotlin أولًا والموضّحة في [Kotlin وAndroid وJava](/ar/guide/tutorials/kotlin-java.md). وحزمة Kotlin SDK هي نقطة البداية المعيارية لمستخدمي Android.

يحتوي [`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) على تطبيقين يستخدمان حزمة Kotlin SDK: لوحة تحكم للمشغّل، ومحفظة تجزئة تتعامل مع معاملات موقّعة دون اتصال.

## C# {#c}

يحتوي [`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) على برنامجي طرفية. يقرأ أحدهما من عقدة ويوقّع عملية نقل ذات تقدير رسوم. ويسترد الآخر وحدات القيمة السرّية. راجع [لغة C# ومنصة .NET](/ar/guide/tutorials/csharp.md) للاطلاع على الإعداد.

## عقود Kotodama {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) حزمة [Musubi](/ar/guide/tutorials/musubi.md) كاملة: عقد يحسب نقاط المكافآت، مع أربعة اختبارات. ويحتوي كل من المجلدات `hello` و`map` و`nft` و`transfer` المجاورة لها على عقد قصير واحد والبايت كود المصرَّف الخاص به.
