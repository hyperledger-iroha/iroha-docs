---
translation_locale: he
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# סיור בשפת Kotodama {#kotodama-language-tour}

Kotodama מהדרת קוד מקור `.ko` לקוד בייט `.to` עבור המכונה הווירטואלית של Iroha (IVM). `seiyaku` הוא חוזה פרוס עם נקודות כניסה ציבוריות בעלות שם, מצב עמיד וכללי גישה מפורשים. `module` מכיל הצהרות מקור לשימוש חוזר שחבילה יכולה לייצא.

השתמשו במהדר `koto` עבור יחידות מקור בודדות וב־[Musubi](./musubi.md) עבור פרויקטים עם `Musubi.toml`, תלויות ויעדים מרובים. בנו את המהדר, את ה־SDK ואת הצומת מאותה גרסת מקור, כדי שכללי ABI V1 והגז שלהם יתאימו. בעותק עבודה של Iroha, הריצו את המהדר כ־`cargo run -p kotodama_toolchain --bin koto --`, או הציבו את קובץ ההפעלה `koto` שנבנה ב־`PATH`, כפי שהפקודות שלהלן מניחות.

## חוזה שלם {#a-complete-contract}

שמור את זה כ- `counter.ko`:

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

בדקו, עצבו, הדרו ובחנו את הממשק הציבורי שלו:

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

פרופיל הבנייה המוגדר כברירת מחדל הוא `dev`, והפלטים נכתבים תחת `target/kotodama/dev`: `counter.to`, `counter.manifest.json` וקובצי לוואי הממופתחים לפי גיבוב, הכוללים את מפת המקור. ארטיפקט ה־`.to` קושר את הממשק שהצומת מקבל. המניפסט ומפת המקור שלו מאפשרים לכלים לקודד קריאות ולהסביר כשלים מול אותו ארטיפקט בדיוק.

המופע שנפרס נשאר ממתין עד שפונקציית האתחול `hajimari` שלו מסתיימת. החשבון שמפעיל אותה זקוק להרשאה [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) עבור כתובת החוזה שנפרס והבורר המדויק שלה. הבעלים הנוכחי של המופע שהוא חשבון יכול להעניק את `Increment` כ־`CanUseContractPermission` עבור הכתובת שנפרסה לחשבונות שרשאים לקרוא ל־`increment`. גם מי שכבר מחזיק בהרשאה שהוענקה כך רשאי להעניק אותה לאחרים. כל אחד רשאי להפעיל את `current`, משום שההצהרה שלו אומרת במפורש `authorize(anyone)`. הענקה עבור כתובת פרוסה אחת אינה פותחת כתובת אחרת, גם אם שתיהן מריצות קוד בייט זהה.

## מילות המפתח הממותגות {#the-branded-keywords}

כל זוג של רומאג'י וקאנג'י הוא מילת מפתח אחת. ערבבו את צורות הכתיב בחופשיות; העיצוב שומר על הכתיב שבחרתם.

| רומאג'י | קאנג'י | משמעות בחוזה |
| ---------- | -------- | ------------------------------- |
|`seiyaku` |`誓約` |הצהרת החוזה |
| `kotoage` | `言挙げ` | נקודת כניסה ציבורית לשינוי מצב |
| `hajimari` | `始まり` | hook ההפעלה הראשונית |
| `kaizen` | `改善` | hook מיגרציה לקוד חלופי |

השתמשו ב־`view fn` לקריאה ציבורית וב־`fn` לפונקציית עזר פרטית. טוהר התצוגה נבדק גם דרך קריאות לפונקציות עזר. hooks של מחזור החיים משתמשים בהרשאה שנשלטת על ידי סביבת זמן הריצה, ואין להם פסוקית `authorize` בקוד המקור.

העורך מסביר את שתי צורות הכתיב. המסוף מספק את אותו מילון מונחים:

```sh
koto explain kotoage
koto explain 言挙げ
```

## הצהרות וקריאות {#declarations-and-calls}

הצהרות מציבות את הטיפוס תחילה: `int amount`. קריאות נוקבות בארגומנט באמצעות תווית הפרמטר המוצהרת שלו: `amount: 30`. קריאות לפונקציות פרטיות מקבלות גם ארגומנטים לפי מיקום; קריאות לחוזה אחר מחייבות את כל התוויות. פסוקית ההרשאה באה לפני טיפוס ההחזרה, כמו ב־`authorize(anyone) -> int`.

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` יוצר קישור בלתי ניתן לשינוי; `var` מתיר השמה. עדכון של רשומה מקומית שנקראה מהמצב אינו שומר אותה אוטומטית. כתבו את הרשומה המעודכנת בחזרה לחריץ המצב הסקלרי שלה או לרשומת `StateMap`.

השתמשו ב־`int` למספרים שלמים עם בדיקת גלישה, ב־`decimal` לערכים עשרוניים עם סימן וב־`quantity` לכמויות אי־שליליות. החשבון לעולם אינו גולש בשקט ואינו עובר לנקודה צפה. חלוקת `int` מקצצת את התוצאה לכיוון אפס. חלוקת `decimal` או `quantity` שאת תוצאתה המדויקת אי אפשר לייצג מסתיימת בתקלה מספרית בעלת טיפוס; השתמשו בפעולת עיגול מפורשת כאשר עיגול הוא חלק מכלל היישום. בגבולות JSON API, ערכים מספריים אלה הם מחרוזות עשרוניות.

## טיפוסי מנייה נומינליים {#nominal-enums}

השתמשו ב־`enum` רגיל עבור ערך יישום סופי. לכל וריאנט יש קוד מפורש שאינו אפס; סדר ההצהרה אינו קובע את זהותו. התאמה חייבת לכסות כל וריאנט בדיוק פעם אחת.

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

טיפוסים מהצהרות שונות נשארים נפרדים גם אם שמות הווריאנטים והקודים שלהם תואמים. ערכי enum יכולים להופיע ברשומות, באפשרויות, בתוצאות, ברשימות מוגבלות ובמצב מאוחסן. קריאות JSON משתמשות בשם הווריאנט המדויק, לדוגמה `{"status":"Paused"}`, ודוחות קוד מספרי או ביטוי מקור מסווג. המניפסט החתום רושם טיפוסי enum רגילים ב־`enum_types`; לשגיאות יישום יש קטלוג משלהן.

## ערכים חסרים וטעויות יישום {#missing-values-and-application-errors}

`Option<T>` הופך היעדרות למפורשת. `StateMap.get(key)` מחזיר אפשרות; השתמשו בהתאמה, בברירת מחדל מפורשת או ב־`.expect(Error::Variant)` בהתאם לכלל של היישום. `Option::none` שונה מערך יחידה קיים. ארגומנט ברירת המחדל של `.unwrap_or(value)` מוערך מיד; `.expect(error)` מעריך את ביטוי השגיאה שלו רק בעת כישלון.

`error enum` מצהיר על כשלי יישום נומינליים עם קודים מפורשים שאינם אפס. `require(condition, Error::Variant)` מבטל את הביצוע אם התנאי שקרי. הדחייה מזהה את טיפוס השגיאה ואת הווריאנט המדויקים. `Result<T, E>` מאפשר לנקודת כניסה להחזיר שגיאת יישום הניתנת להתאוששות. מטען השגיאה שלו יכול להיות כל טיפוס ערך נתמך, כולל enum רגיל. העלאת דחייה באמצעות `require` או `.expect` מחייבת וריאנט של `error enum`.

החזרת `Result::err` חיצוני ממוטציה ציבורית מגלגלת לאחור את המצב ואת ההשפעות שבתור של אותה הפעלה, כולל קריאות מקוננות שהצליחו. ערך השגיאה, הגז שנצרך ותלויות הקריאה נשארים. `Result` בתוך ערך מוחזר אחר הוא נתונים רגילים. פונקציות עזר פרטיות שומרות על סמנטיקת ערכים רגילה.

## סמכות ומשמורת {#authority-and-custody}

הרשאת נקודת כניסה קובעת מי רשאי להפעיל את נקודת הכניסה. פעולות בספר החשבונות בודקות גם את ההרשאות שלהן על ישות החוזה המבצע. הענקת `Increment` אינה מעניקה הרשאה להעביר כספים או לשנות מטא־נתונים של מישהו אחר.

`context::authority()` מזהה את המתקשר הישיר. בקריאת חוזה מקוננת, זוהי הישות של החוזה הקורא. השתמשו ב־`context::seiyaku_subject()` עבור הישות של החוזה הנוכחי עצמו. סביבת זמן הריצה דוחה קריאות לכתובת חוזה שכבר פעילה, כולל תצוגות, ומגבילה את הקינון ל־32 קריאות.

השתמשו בהרשאות מופע מוצהרות עבור תפקידי יישום. `import permission` מפורש קושר הרשאת שרשרת משותפת כאשר היישום זקוק לכזו; מחרוזת שרירותית אינה מדיניות הרשאה.

## קריאות חוזה ואירועים בעלי טיפוסים {#typed-contract-calls-and-events}

ייבאו את ארטיפקט ה־`.to` המלא של החוזה שאתם מתכוונים לקרוא לו. נתיב הייבוא יחסי לקובץ המקור ונשאר במלאי המקורות שבבעלות החבילה. לדוגמה, כאשר `pool.to` נשמר לצד המקור, הצהירו על `import seiyaku "pool.to" as Pool;` בתוך ה־`seiyaku` הקורא. בתוך פונקציה משנה מצב, קשרו את הכתובת וקראו למתודה המיובאת:

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

המהדר בודק שמות מתודות, תוויות, טיפוסי ארגומנטים וטיפוסי החזרה מול הארטיפקט שהתקבל. בזמן ריצה הכתובת חייבת להיפתר לאותו גיבוב קוד ולאותה נקודת כניסה. לכן החלפת הקוד של החוזה הנקרא מחייבת לבנות מחדש את הקוראים מול הארטיפקט החדש שלו. ההפניה אטומה; השתמשו במתודות שהתקבלו שלה במקום בבורר ללא טיפוס או במטען JSON.

תצוגה יכולה לקרוא לתצוגה אחרת. נקודת כניסה משנה מצב יכולה לקרוא לתצוגה או למוטציה. כל קריאה מקוננת אוכפת את כללי מחזור החיים וההרשאות של החוזה הנקרא. טיפוסי משתמש שומרים על הזהות הנומינלית המלאה שלהם מעבר לגבול. השתמשו ב־`Pool::Receipt` עבור טיפוס ציבורי ש־`Pool` עצמו מצהיר עליו, וב־`Pool::Data::Receipt` עבור טיפוס ציבורי חד־משמעי שמודול ה־`Data` שלו מצהיר עליו. עבור גרסאות תלות מתנגשות, קשרו את הזהות המדויקת במפורש:

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

המונה שלעיל מצהיר על `Incremented` ופולט אותו לאחר עדכון מוצלח. הממשק החתום מקבע את סכמת האירוע. כל פליטה שנרשמה רושמת את כתובת החוזה, את גיבוב הקוד, את נקודת הכניסה, את המתקשר ואת המטען הקשור לסכמה, לפי סדר הפליטה. הפעלה שנכשלה או גולגלה לאחור אינה מפרסמת אף אחת מהפליטות שלה.

## תבדקו את החוזה {#test-the-contract}

שמרו את זה לצד `counter.ko` בשם `counter.test.ko`:

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

ארגומנטים של בדיקה הם ערכים רגילים בעלי טיפוס: `step: 3` הוא מספר שלם, וסמן או רשומה נומינלית שומרים על הטיפוס שלהם לאורך הקריאה. המהדר דוחה ארגומנטים חסרים, עודפים, בעלי טיפוס שגוי או בעלי איות שגוי לפני הרצת הבדיקות. פונקציות עזר פרטיות במודול הבדיקה יכולות גם לקרוא לפונקציות המובנות `test::`, כך שאפשר לשתף את ההכנה; פונקציות העזר של החוזה עצמו אינן יכולות.

כל בדיקה מתחילה עם ערכת בדיקה משלה. `actor("owner")` גוזר חשבון בדיקה באופן דטרמיניסטי מהכינוי שלו וממבחין השרשרת שנבחר. החשבונות האלה הם נתוני בדיקה מקומיים. ההפעלה מפורשת: קריאות רגילות לפני ש־`hajimari` מסתיים מדווחות על דחייה של מחזור החיים. דוחות הבדיקה כוללים ספירות גז ומחזורים ומיקומי מקור. `test::assert_eq` שנכשל מדווח גם על הערכים בפועל והצפויים כאשר אפשר להציג אותם. עקבות ביצוע מציגים אוגרים שהשתנו ומיקומי הוראות, כולל מקורות של פונקציות עזר לאחר הטמעה.

הפקדים של ערכת הבדיקה הם:

| פעולה | מטרה |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `actor(alias[, account[, seed]])` | רישום שחקן בדיקה דטרמיניסטי או בעל זהות מפורשת. |
| `caller(account)` | בחירת המתקשר הראשוני; כינוי של שחקן מתקבל. |
| `register_account(account)` | זריעת זהות חשבון קנונית. |
| `register_account_alias(alias, account[, dataspace])` | קישור כינוי לחשבון, תוך יצירת חשבון ערכת הבדיקה שלו בעת הצורך. |
| `register_domain(domain)` | זריעת דומיין. |
| `register_asset_definition(asset_definition[, mintability])` | זריעת הגדרת נכס. |
| `set_balance(account, asset_definition, amount)` | מימון חשבון בערכת הבדיקה. |
| `set_account_metadata(account, key, value)` | זריעת מטא־נתונים של חשבון. |
| `grant_permission([account,] permission)` | הענקת הרשאת ספר חשבונות לחשבון או למתקשר הראשוני. |
| `grant_seiyaku_permission(account, permission)` | הענקת הרשאה מוצהרת אחת של מופע היעד. |
| `grant_seiyaku_lifecycle_permission(account, hook)` | הענקת גישה ל־hook מוצהר אחד של מחזור החיים. |
| `grant_seiyaku_effect_permission(permission)` | מתן הרשאת ספר חשבונות לישות של חוזה היעד. |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | מתן אפשרות לישות היעד להעביר את יתרת הנכס הזאת; השמיטו את `dataspace` עבור היתרה הגלובלית. |
| `state_set(path, value)` | זריעת ערך עמיד מקודד אחד תחת מופע היעד. |
| `upgrade_from("previous.to")` | אימות המצב הקודם שנזרע והכנת היעד הנוכחי כקוד חלופי. |
| `vrf_epoch_seed(epoch, seed)` | זריעת זרע ה־VRF בן 32 הבייטים של תקופה מדויקת אחת; תקופות שלא נזרעו נשארות חסרות. |
| `public_input(name, value)` | אספקת מעטפת קלט ציבורי מקודדת. |

בבדיקת מיגרציה, זרעו את הערכים הסקלריים הישנים לפני `upgrade_from` ושמרו את הארטיפקט המלא הקודם במלאי המקורות של הבדיקה. לאחר מכן קראו ל־`kaizen` על הקוד החלופי. סכמות מאוחסנות שאינן תואמות נדחות; מיגרציות שנכשלו שומרות את המעבר הממתין ומגלגלות לאחור את ההשפעות שלהן, כך שהבדיקה יכולה לבדוק ניסיון חוזר מתוקן.

## שינויים עמידים ואבחון {#durable-changes-and-diagnostics}

החלפת קוד שומרת על המצב המאוחסן. בדיקת השדרוג דוחה שדות מאוחסנים שהוסרו או ששונה הטיפוס שלהם. מפות שנוספו לאחרונה מתחילות ריקות; מצב סקלרי שנוסף לאחרונה מחייב `kaizen` וערך מאותחל תקף לפני שהמיגרציה יכולה להסתיים. מיגרציה שנכשלה משאירה את המעבר ממתין לניסיון חוזר. בדקו קוד חלופי מול הארטיפקט המלא הקודם לפני הפריסה:

```sh
koto build --upgrade-from previous.to counter.ko
```

המהדר מדווח על קוד אבחון יחד עם טווח המקור שלו ועם תיקון כשיש כזה. השתמשו ב־`koto explain CODE` לקבלת הסבר. אבחוני LSP, בדיקות שורת הפקודה והידור הבדיקות חולקים את אותו מהדר.

תקלות זמן ריצה נושאות סוג תקלה מתוך קבוצה סגורה, גיבוב קוד, זהות נקודת כניסה ומיקום ביצוע. מפת מקור תואמת ממפה היסט של הוראה למקור. כשלים מקוננים שומרים את המיקום של החוזה שבו נוצרו. דחיות יישום נומינליות נשארות נפרדות מתקלות VM.

המקור הנורמטיבי הוא [מפרט השפה Kotodama V1](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md) המקובע; `koto --help` ו־`koto <command> --help` מפרטים כל אפשרות. המשיכו עם [חבילות Musubi](./musubi.md), [המדריך לדטרמיניזם ואקראיות](./randomness.md) ו[מחזור החיים של חוזים חכמים](../../blockchain/smart-contracts.md).
