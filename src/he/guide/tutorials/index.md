---
translation_locale: he
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# מדריכים מעשיים ל-SDK {#sdk-tutorials}

הדפים האלה מסכמים את נקודות הכניסה ללקוחות של Iroha 3 שמסופקות מה-workspace הראשי, כולל שמות החבילות הקנוניים, נתיבי ההתקנה ונקודות התחלה מינימליות.

## סדר מומלץ {#recommended-order}

1. [התקנת Iroha 3](/he/get-started/install-iroha.md)
2. [הפעלת Iroha 3](/he/get-started/launch-iroha.md)
3. בחרו SDK:
   - [Rust](/he/guide/tutorials/rust.md)
   - [Python](/he/guide/tutorials/python.md)
   - [JavaScript / TypeScript ](/he/guide/tutorials/javascript.md)
   - [Kotlin, Android ו-Java](/he/guide/tutorials/kotlin-java.md)
   - [Swift ו-iOS](/he/guide/tutorials/swift.md)
   - [C# ו-.NET](/he/guide/tutorials/csharp.md)
4. עיינו ב[יישומים לדוגמה](/he/guide/tutorials/sample-apps.md) כשאתם צריכים דוגמה של יישום לקוח שלם.
5. השתמשו ב[הרשאות Kaigi](/he/guide/tutorials/kaigi.md) כדי לשלב פעולות הקשורות להוכחה במחזור החיים של פגישה עם מצב מאומת של ספר החשבונות.
6. התחילו את [סיור השפה Kotodama](/he/guide/tutorials/kotodama.md) כדי לכתוב חוזים, ולאחר מכן השתמשו ב[חבילות Musubi](/he/guide/tutorials/musubi.md) לספריות מקור של Kotodama הניתנות לשימוש חוזר, עם תלויות מקובעות במרשם שעל השרשרת.

## בחירת SDK {#choose-an-sdk}

בנו כל SDK מאותה גרסת קוד כמו הצומת שאתם מתחברים אליו.

| SDK | חבילה | דרישות | אלגוריתמי מפתח לחתימה |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | כל מה שהבנייה של `iroha` מפעילה |
| Python | `iroha-python` | Python 3.10 ואילך | Ed25519 לעסקאות עם אומדן; אלגוריתמים אחרים דרך כלי העזר הקריפטוגרפיים |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | ML-DSA-65 כברירת מחדל, Ed25519 ואחרים |
| Kotlin ו-Java | `core-jvm`, `client-android` | רמת API של Java 8, או Android API 24 | ML-DSA-65, Ed25519 ואחרים |
| Swift | `IrohaSwift` | iOS 15 או macOS 12, Swift tools 5.9 | ML-DSA-65 כברירת מחדל, Ed25519 ואחרים |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Ed25519 בלבד |

פרט ל-crate של Rust, כל SDK משתמש בספריית native שנבנתה מקוד המקור של Iroha לחלק מעבודת החשבונות, הקידוד והחתימה שלו או לכולה. כל דף מפרט למה היא נחוצה.

## הדוגמה המשותפת {#the-shared-example}

כל דף SDK משתמש באותה תוכנית קטנה:

1. התחברות לנקודת קצה אחת של Torii.
2. קריאת הסטטוס של הצומת והיתרות של חשבון.
3. העברת יחידה אחת של נכס.
4. המתנה עד שהעסקה מגיעה למצב `Applied`.
5. ודאו שיתרת הנמען החדש היא `1 XOR`.

עסקה נוקבת בשם הרשת שאליה היא מיועדת, ולכן לקוח זקוק לשלושה ערכים נוסף על נקודת הקצה: מזהה הרשת, מפתח פרטי והחשבון שהמפתח שולט בו. מזהה הרשת הוא הגיבוב של בלוק הבראשית של הרשת. הוא אינו ה-UUID של `chain` מתצורת הלקוח.

### ביצוע ההעברה {#run-the-transfer}

תחילה בנו את ה־SDK. עבור JavaScript השתמשו בעותק נקי של המאגר כדי שבניית הרכיב המקומי תתעד את קוד המקור ללא שינויים. אם אתם משתמשים ב־CLI, דלגו על בניית ה־SDK.

הפעילו את [הרשת שיצרתם](/he/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network). שמרו את הארכיון בתיקיית השורש של מאגר Iroha.

[הורדת הפרויקטים עם קוד המקור](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

הריצו את הפקודות מלשונית אחת באמצעות Python 3.11 או גרסה חדשה יותר. כל הרצה שולחת `1 XOR` לנמען חדש.

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

בדקו את שתי השורות האחרונות. כדי לאמת את היתרה בנפרד, החליפו את `<RECIPIENT>` בכתובת שהודפסה.

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### הכנת רשת מקומית {#prepare-a-local-network}

ההגדרות הבאות נחוצות רק להרצת קטעי קוד בנפרד.

[צרו והפעילו רשת מקומית](/he/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), ואז צרו מפתח לנמען וייצאו את הערכים שהדוגמאות קוראות. ללקוח שנוצר יש מפתח Ed25519 ויתרת XOR זמינה:

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

`802620` מסמן בתצורה מפתח פרטי של Ed25519, ו-`ed0120` מסמן מפתח ציבורי של Ed25519. 64 הספרות ההקסדצימליות שאחרי כל קידומת הן המפתח הגולמי שה-SDK מקבלים. הנכס הוא XOR, שמשמש ברשת הזאת גם לתשלום עמלת הרשת. במדיניות החשבונות של ברירת המחדל, ההעברה יוצרת את חשבון הנמען.

::: warning
השתמשו במשתני סביבה רק במפתחות זמניים. יישום בסביבת ייצור טוען את המפתח שלו ממאגר מפתחות או ממנהל סודות.
:::

### מה פירוש "הסתיים" {#what-done-means}

בקשת HTTP שהתקבלה אינה עסקה שהסתיימה. כל ה-SDK מדווחים על הצלחה רק אחרי שהמצב הגלובלי של הצומת מראה שהעסקה הגיעה למצב `Applied` בבלוק. `Rejected` ו-`Expired` הם כשלים סופיים.

אם החיבור מתנתק אחרי השליחה, התוצאה אינה ידועה. שמרו את גיבוב העסקה ובקשו את הסטטוס שלה. אל תבנו ואל תשלחו עסקה שנייה: שתיהן עלולות להיות מוחלות.

## דוגמאות {#samples}

ה-workspace שבמאגר המקור מכיל מתכונים ל-JavaScript, פרויקטים לדוגמה ל-Swift/iOS ול-Android ודוגמאות ליישומי מסוף ב-C#.

- [סקירת היישומים לדוגמה](/he/guide/tutorials/sample-apps.md)
- [הרשאות Kaigi ביישום JavaScript](/he/guide/tutorials/kaigi.md)
- [דטרמיניזם ואקראיות ב-Kotodama](/he/guide/tutorials/randomness.md)

## מקור האמת {#source-of-truth}

כל דפי ה-SDK כאן נגזרים מה-workspace הנוכחי במאגר המקור:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (העתק ב-Java של ממשק ה-Android שנכתב קודם כול ל-Kotlin)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

כשיש ספק, העדיפו את ה-README ואת המטא-נתונים של החבילה שבתיקיות האלה; הם מתארים את גרסת הקוד שאתם בונים.
