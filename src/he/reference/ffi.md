---
translation_locale: he
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# ממשקי פונקציות זרות (FFI) {#foreign-function-interfaces-ffi}

ה-SDK של Swift, Kotlin, Java ו-.NET קוראים לקוד Rust של Iroha דרך ספריית native אחת, `connect_norito_bridge`. הדף הזה מסביר מה הספרייה עושה, איך כל SDK טוען אותה ואיך לקרוא לה מקוד משלכם שתואם ל-C.

רוב היישומים לעולם אינם קוראים לספרייה ישירות. השתמשו ב-[SDK](/he/guide/tutorials/index.md) אם קיים אחד לשפה שלכם.

## למה FFI {#why-ffi}

ממשק פונקציות זרות (FFI) מאפשר לקוד בשפה אחת לקרוא לקוד בשפה אחרת. Iroha משתמשת בו כדי שכל SDK יריץ אותו מימוש Rust של הפעולות שבהן הבדל קטן היה יוצר בעיית אבטחה:

- בדיקה של כתובות חשבון, שמות דומיינים ושמות אחרים
- קידוד הוראות וחתימה על עסקאות
- יצירה ובדיקה של הוכחות באפס ידיעה להעברות פרטיות ולשיחות Kaigi פרטיות
- הפעלת הארנק הלא מקוון של Kagemusha

SDK שאינו יכול לטעון את הספרייה מדווח על שגיאה בפעולות האלה. הוא אינו עובר למימוש אחר כחלופה.

## איך כל SDK טוען קוד native {#how-each-sdk-loads-native-code}

| SDK | ספריית native | איך היא נטענת |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | `NoritoBridge.xcframework` סטטי, שמקושר באמצעות Swift Package Manager |
| Kotlin ו-Java | `connect_norito_bridge` | JNI. חבילות Android כוללות אותה; בדיקות JVM במחשב המארח קוראות את התיקייה שב-`IROHA_NATIVE_LIBRARY_PATH` |
| C# / .NET | `connect_norito_bridge` | P/Invoke. חבילת NuGet מכילה בניות ל-`linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` ו-`win-x64` |
| JavaScript / TypeScript | `iroha_js_host` | תוסף Node.js שנבנה באמצעות `npm run build:native`; נקודות הכניסה לדפדפן אינן משתמשות בו |
| Python | `iroha_native._crypto` | מודול הרחבה של Python ב-wheel הנפרד `iroha-native` |
| Rust | אין | יישומים משתמשים ישירות ב-crates של Rust |

הספריות של JavaScript ושל Python הן crates נפרדים של Rust. שאר הדף עוסק ב-`connect_norito_bridge`.

## בניית הגשר {#build-the-bridge}

בנו אותו מאותה גרסת קוד כמו ה-SDK והצומת:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

הבנייה מפיקה ספרייה דינמית, ספרייה סטטית וספריית Rust. הצהרות ה-C נמצאות ב-[`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h). לפלטפורמות Apple, השתמשו ב-[`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh), שאורז את הספרייה עבור Swift Package Manager.

## בדיקת הגרסה תחילה {#check-the-version-first}

לספרייה ולקובץ הכותרת שלה יש גרסת ABI (ממשק בינארי של יישומים) אחת משותפת. השוו ביניהן לפני כל קריאה אחרת, ועצרו אם הן שונות:

```c
#include <stdio.h>
#include "connect_norito_bridge.h"

int main(void) {
    if (connect_norito_bridge_abi_version() != CONNECT_NORITO_BRIDGE_ABI_VERSION) {
        fprintf(stderr, "bridge and header do not match\n");
        return 1;
    }
    return 0;
}
```

הגרסה בגרסת הקוד הזאת היא `34`. המספר לבדו אינו מוכיח שפונקציה קיימת, ולכן תוכנית שטוענת את הספרייה בזמן ריצה חייבת גם לאתר כל פונקציה שהיא זקוקה לה.

## כללים לקריאה לפונקציות {#calling-rules}

הפונקציות של C פועלות לפי אותו דפוס:

- **ערך מוחזר.** `0` פירושו הצלחה. מספר שלילי הוא קוד שגיאה. קובץ הכותרת נוקב בשמות הקודים ומתאר כל פונקציה ששונה מכך.
- **קלט.** העבירו מצביע ואורך. מחרוזות הן UTF-8 ואינן זקוקות לבית אפס בסוף.
- **פלט.** העבירו כתובת של מצביע וכתובת של אורך. בהצלחה, הספרייה מקצה מאגר זיכרון וממלאת את שניהם.
- **בעלות.** מאגר זיכרון שהוחזר שייך לכם, ואתם חייבים לשחרר אותו באמצעות `connect_norito_free`. אל תשתמשו בפונקציה `free` של C.
- **נתונים פרטיים.** שחררו מאגרי זיכרון שהתקבלו מן הפונקציות `iroha_privacy_*` באמצעות `iroha_privacy_free_buffer`, שגם מוחקת את תוכן הזיכרון.

::: warning

הספרייה אינה יכולה לבדוק שמצביע תקין. אורך שגוי, מאגר זיכרון שמשתמשים בו אחרי שחרורו או פלט שחופף לקלט הם התנהגות לא מוגדרת.

:::

## דוגמה {#example}

הפונקציה הזאת בודקת כתובת חשבון עבור רשת אחת וקוראת את מזהה החשבון שלה, שאורכו 50 בתים:

```c
#include <stdint.h>
#include <string.h>
#include "connect_norito_bridge.h"

int read_account_id(const char *address, uint16_t network, uint8_t account_id[50]) {
    uint8_t *canonical = NULL, *error = NULL;
    unsigned long canonical_len = 0, error_len = 0;
    uint16_t prefix = 0;

    int32_t status = connect_norito_account_address_parse(
        address, strlen(address), network, 1,
        &canonical, &canonical_len, &prefix, &error, &error_len);

    int ok = status == 0 && canonical_len == 50;
    if (ok) {
        memcpy(account_id, canonical, 50);
    }
    connect_norito_free(canonical);
    connect_norito_free(error);
    return ok ? 0 : -1;
}
```

הארגומנט הרביעי קובע ש-`network` הוא מבחין השרשרת הצפוי. אם הכתובת שגויה, הפונקציה מחזירה `-200`, ו-`error` מכיל תיאור JSON. ראו [כתובות חשבון I105](./i105.md) לפורמט.

## פונקציות נפוצות {#common-functions}

| משימה | פונקציה |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| קריאה או כתיבה של כתובת חשבון | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| בדיקת מפתח ציבורי לפני גזירת חשבון ממנו | `connect_norito_account_public_key_admit_v1` |
| בדיקת שם `domain.dataspace` | `connect_norito_domain_id_validate_v1` |
| בדיקת שם | `connect_norito_name_validate_v1` |
| חתימה על מטען עסקה מקודד | `connect_norito_sign_transaction_payload_v1` |
| הצגת עסקה חתומה כ-JSON | `connect_norito_decode_signed_transaction_json_v1` |
| המרת הוראה אחת בין שני מבני Norito | `connect_norito_transcode_instruction_v1` |

פונקציות שתלויות ב[מבנה Norito](./norito.md) מקבלות אותו כארגומנט: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) או `CONNECT_NORITO_LAYOUT_DENSE` (`1`). הספרייה לעולם אינה מנחשת את המבנה מתוך הבתים.

קובץ הכותרת מצהיר גם על פונקציות לעמלות קמעונאיות, לבדיקות של עסקאות שאושרו סופית, לסליקות פרטיות, ל-Kaigi, להצבעות של הפרלמנט, ל-SoraFS ולארנק Kagemusha. [ה-README של הגשר](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) מתאר את כללי האבטחה שלהן.
