---
translation_locale: he
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# דוגמאות ומתכונים {#samples-and-recipes}

[ביצוע ההעברה](/he/guide/tutorials/index.md#run-the-transfer)

מאגר המקור של Iroha מכיל מתכוני SDK וחבילות בדיקה מאותה גרסת קוד כמו הצומת.

## דוגמאות ב-Rust {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) מכילה שתי תוכניות. `tutorial.rs` רושמת חשבון והגדרת נכס, ואז מנפיקה את הנכס ושורפת אותו. `nexus_app_transfer.rs` מראה איך יישום מבקש מארנק לחתום על העברה; היא משתמשת בארנק ובצומת מדומים.

## מתכונים ל-JavaScript {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) מכיל דוגמאות ממוקדות לאצוות עסקאות דטרמיניסטיות, העברות אפליקציה ב-SORA Nexus, איטרציה על NFT וחשבונות, זרימות גשר ISO וזרימת Torii. כל מתכון מתעד אם הוא פועל במצב לא מקוון או זקוק לנקודת קצה חיה של Torii.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) הוא דף אינטרנט סטטי. הוא יוצר מפתח הפעלה בדפדפן ומכין עסקה שמממן חותם עליה ושולח אותה באמצעות ה-SDK של JavaScript.

## Swift ו-iOS {#swift-and-ios}

השתמשו ב-`IrohaSwift/Tests/IrohaSwiftTests` לדוגמאות שנבדקו מול ה-SDK הנוכחי של Swift. ראו [Swift ו-iOS](/he/guide/tutorials/swift.md) להגדרת החבילה והגשר.

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) מכילה יישומים לדוגמה: `ConnectMinimalApp` מכין חיבור לארנק, ו-`NoritoDemo` ו-`NoritoDemoXcode` הם יישומי SwiftUI.

## Android {#android}

לפיתוח חדש ל-Android, השתמשו במודולים `core-jvm`, `client-android` ו-`kagemusha-wallet-android`, שמיועדים קודם כול ל-Kotlin ומתוארים ב-[Kotlin, Android ו-Java](/he/guide/tutorials/kotlin-java.md). ה-SDK של Kotlin הוא נקודת ההתחלה הקנונית למפתחי Android.

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) מכילה שני יישומים שמשתמשים ב-SDK של Kotlin: מסוף למפעילים, וארנק קמעונאי שעובד עם עסקאות חתומות לא מקוונות.

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) מכילה שתי תוכניות מסוף. האחת קוראת מצומת וחותמת על העברה עם אומדן. האחרת מחזירה שטרות חסויים ליתרה הציבורית. להגדרה, ראו [C# ו-.NET](/he/guide/tutorials/csharp.md).

## חוזי Kotodama {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) היא חבילת [Musubi](/he/guide/tutorials/musubi.md) שלמה: חוזה שמחשב נקודות תגמול, עם ארבע בדיקות. התיקיות `hello`, `map`, `nft` ו-`transfer` שלצידה מכילות כל אחת חוזה קצר אחד ואת הבייטקוד המהודר שלו.
