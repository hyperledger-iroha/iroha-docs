---
translation_locale: he
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama חבילות {#musubi-kotodama-packages}

Musubi הוא מנהל החבילות של הגרסה הראשונה עבור חבילות מקור של Kotodama. הוא פותר גרף תלויות מדויק על השרשרת, מאמת ארכיוני מקור ב־SoraFS, מהדר ובודק את סביבת העבודה הנבחרת, בונה ארכיוני CAR קנוניים ומפרסם גרסאות בלתי ניתנות לשינוי באמצעות Iroha. הוא גם פורס יעדי חוזה, מפעיל אותם וקורא לנקודות הכניסה שלהם. ראו את [סיור השפה Kotodama](/he/guide/tutorials/kotodama.md) לשפה עצמה.

השתמשו Musubi כאשר אתם צריכים:

- ליצור, לבדוק, לפרוס ולקרוא לפרויקט חוזה של Kotodama
- ליצור לקוחות בעלי טיפוסים ב־TypeScript, ב־Swift או ב־Kotlin עבור חוזה מהודר
- לפרסם ספריות Kotodama הניתנות לשימוש חוזר
- צבעו גרף מעבר מדויק ב `Musubi.lock`
- לשחזר את מקור ההסתמכות על מחויבויות ארכיון SoraFS הסופיות
- בניית ומבחן חלל עבודה אחד או מספר חבילות
- לבחון, לפרסם, למשוך, לשמור או לחשוף חבילות באמצעות רישום שרשרת.

## שמות החבילה {#package-names}

בוחרים חבילות קנוניים משתמשים:

```text
namespace/package
```

מזהים שחרור מדויקים מוסיפים גרסה:

```text
namespace/package@version
```

אין `@` מוביל לפני מרחב שמות. מרחב שמות הוא שורש של מרחב נתונים, כגון `universal`, או מרחב שמות המסווג לפי דומיין, כגון `dex.universal`. ספר החשבונות קושר את מרחב השמות המבני הזה למרחב נתונים ביתי יציב אחד לפני שניתן לתבוע חבילה.

## מוניפסט וארכיב נעול {#manifest-and-lockfile}

חבילה משתמשת במפרט הסגור של הגרסה הראשונה. המניפסט `Musubi.toml` חייב להצהיר על `manifest-version = 1`, על מהדורת Kotodama `"1"` ועל IVM ABI גרסה `1`; אין מצב חלופי למניפסט או ל־ABI.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

תלויות יכולות להשתמש בגרסאות מדויקות, בדרישות caret או tilde, בתווים כלליים כגון `1.*` ובקבוצות תנאים מופרדות בפסיקים כגון `>=1.0.0,<2.0.0`. מפתח טבלת התלויות הוא כינוי הייבוא המקומי של ההורה; `package` הוא תמיד בורר המרשם הקנוני.

`Musubi.lock` קושר את הגרף ל־`NetworkId` המדויק הנגזר מ־Genesis ולתמונת מצב סופית של המרשם. הוא מתעד את שורשי סביבת העבודה שנבחרו ואת צומתי ההפצה הבלתי משתנים, כולל התחייבויות מדויקות להפצה, לקוד המקור, לממשק, לארכיון, ל־ABI ולקצוות התלויות. גרסאות מקבילות מותרות כאשר הגרף שנפתר דורש אותן.

## יצרו פרויקט חוזה {#create-a-contract-project}

דוגמאות החוזים קוראות לקובצי ההפעלה `musubi`, `koto` ו־`iroha` שנבנו מאותה גרסת Iroha. `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` מריץ את אותו Musubi CLI מכל תיקייה, כפי שעושות דוגמאות החבילות שלהלן.

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

תבנית החוזה המוגדרת כברירת מחדל יוצרת:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

ל־seiyaku בשם `Counter` יש מונה של מספר שלם, hook הפעלה `hajimari`, נקודת כניסה `increment` המוגנת בהרשאה המוצהרת `Increment` ותצוגה ציבורית `current`. ארבע בדיקות מכסות הפעלה, עדכונים מוצלחים, שגיאת חוזה נומינלית ודחייה של מתקשר לא מורשה. ערכת הבדיקה שלהן מעניקה במפורש את הרשאת המופע ואת הרשאת מחזור החיים, ולכן בדיקות מקומיות אינן זקוקות לארנק, למרשם או לרשת פועלת.

השתמשו ב־`musubi init .` עבור תיקייה קיימת; הפקודה שומרת על קובצי המקור הקיימים. `--name` עוקף את שם החבילה שנגזר מהתיקייה. המניפסט שנוצר הוא:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

כל יעד חוזה מציין קובץ מקור `.ko` אחד ומפיק ארטיפקט אחד. יעד בדיקה מציין קובץ בדיקה או תיקייה של קובצי בדיקה. מודול הבדיקה של השלד בוחר את החוזה שלו באמצעות `koto_test { target: "../contracts/counter.ko" }`, והקריאות שלו מעבירות רשומות ארגומנטים בעלות טיפוס, כגון `arguments: { step: 2 }`.

בניות מקומיות משתמשות בפרופיל `dev` וכותבות את הארטיפקט, את המניפסט שלו ואת הממשק הציבורי שלו תחת `target/kotodama/local/counter/dev/`. `--profile NAME` בוחר תיקיית פלט אחרת; פריסה וקריאות נבנות עם `production`. מרחב השמות הזמני `local` מיועד לעבודה מקומית: `musubi publish` דוחה אותו עד ש־`[package] namespace` מציין מרחב שמות במרשם שבו אתם מורשים לפרסם.

## בדיקה, הרצת בדיקות וסקירה {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

בסביבת עבודה, `--workspace` בוחר את כל החברים ו־`-p namespace/package` בוחר חבילה אחת. `--manifest-path PATH` מציין מניפסט מפורש במקום גילוי בתיקיות האב. `--format json` כותב מסמך אחד בעל גרסה; `--format sarif` חל על `check`, `build` ו־`test` ונושא את אותם אבחוני Kotodama.

כללי ה־lint של Kotodama מפיקים אזהרות כברירת מחדל. טבלת `[lints]` קובעת רמה לכל שם של כלל lint:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

חבילה ללא טבלה משלה משתמשת בטבלה של שורש סביבת העבודה שלה. `musubi check`, `build` ו־`test` מקבלים `--deny-warnings` להרצה אחת. `koto explain --list` מפרט קודי אבחון וכללי lint, ו־`koto explain K5013` מסביר אחד מהם; ראו גם [אבחוני Kotodama](/he/reference/kotodama-diagnostics.md).

עבור עורך שמדבר את פרוטוקול שרת השפה, תתחילו:

```bash
musubi lsp --manifest-path Musubi.toml
```

השרת משתמש באותו מידע חבילה ונעילה כמו הבניות. הוא משרת יעדי חוזה וספרייה, מאגרים לא שמורים של מקור ומניפסט, אבחונים, ניווט ועדשות בדיקה. אם מקור משותף שייך לכמה חוזים, בחרו את היעד הסמנטי שלו באמצעות `--contract NAME`. טעינות מחדש לעולם אינן משנות תלויות: שמרו שינויים בתלויות והריצו `musubi check` לפני טעינה מחדש של העורך.

`check`, `build` ו־`test` מקומיים משתמשים כברירת מחדל במבחין השרשרת `753` לכתובות חשבון. קישור רשת של סביבת עבודה, פרופיל מובנה כגון `--network taira`, תצורת לקוח שסופקה עם `--config` או `--chain-discriminant` מפורש יכולים לבחור ערך אחר. `--zk` מפעיל את ממשק ה־ZK של Kotodama עבור החוזים והבדיקות הנבחרים; שרת העורך מקבל את אותה אפשרות.

## יצירת לקוחות בעלי טיפוסים {#generate-typed-clients}

לייצר לקוח מהארטיפקט המלא לאחר `musubi build`:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

השתמשו בכל קובץ עם ה־SDK התואם של Iroha. היצירה מאמתת את הארטיפקט וקוראת את סכמות הארגומנטים וערכי ההחזרה המאומתות שלו; מניפסט נפרד אינו מתקבל. טיפוסים נומינליים מחבילות שונות נשארים נפרדים. כל בונה שנוצר נושא את גיבוב הקוד המדויק, את נקודת הכניסה ואת הסכמות, ומחזיר טיפוס בקשה נפרד לתצוגה, לקריאה, להפעלה (`hajimari`) או לשדרוג (`kaizen`) עם מפענח תוצאות מאומת.

הבונים אינם חותמים, אינם בוחרים עמלות ואינם בוחרים כתובת פריסה. בחרו את פעולת ה־SDK התואמת ובדקו שגיבוב הקוד הפעיל של היעד תואם ללקוח שנוצר. ערכי `int`, ערכים עשרוניים וכמויות של Kotodama משתמשים בטיפוסים המספריים ללא אובדן של ה־SDKs; אל תמירו אותם למספרי נקודה צפה. תעבורת ה־JSON של TypeScript מקבלת `DataSpaceId` רק בטווח המספרים השלמים הבטוחים של JavaScript, ואילו Swift ו־Kotlin שומרות על הטווח המלא של 64 סיביות ללא סימן.

חוזה שנקודות הכניסה הציבוריות שלו יכולות להגיע ל־`crypto::private_input` זקוק למוכיח או למארח בדיקה מקומי שמספק עדים פרטיים גולמיים. בניות מדווחות על `W_PROVER_PRIVATE_INPUT` יחד עם נקודות הכניסה המושפעות, ו־Musubi מסרב לפרוס את הארטיפקט משום שמארחי הקונצנזוס בסביבת ייצור אינם יכולים לספק את העדים האלה. `--zk` לבדו אינו גורם לכך. הפיקו הוכחות מחוץ למארח הקונצנזוס ופרסו חוזה שמאמת הוכחות ציבוריות. למועדים אחרונים דטרמיניסטיים, לזרעי תקופה ציבוריים ולדוגמה מלאה של התחייבות, ראו [דטרמיניזם ואקראיות](/he/guide/tutorials/randomness.md).

## השתמשו מחדש בספריות מקור {#reuse-source-libraries}

צרו ספרייה לצד פרויקט החוזה עם ממשק ציבורי מפורש:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

המניפסט של הספרייה מכיל:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

החליפו את פונקציית ה־TODO שנוצרה ב־`arithmetic/src/lib.ko`:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

ספרייה היא `module`. היא יכולה לייצא פונקציות, קבועים, מבנים, טיפוסי מנייה וטיפוסי מנייה של שגיאות; הצהרות אחרות נשארות פרטיות. זהויות המודול והחבילה נשארות חלק מזהות הטיפוס הנומינלית. מצב מתמשך ו־hooks של מחזור חיים שייכים ליעד חוזה `seiyaku`.

חזרו לפרויקט החוזה והוסיפו את התלות המקומית:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

תלויות נתיב חייבות להישאר מתחת לשורש סביבת עבודה אחד. עבור שתי חבילות אחיות עצמאיות, `--create-workspace` כותב `Musubi.toml` אב שמפרט את שתיהן כחברות. הוא דוחה חבילות שכבר מחזיקות קישורי רשת, יומני פריסה או קריאה, או מצב פרסום, ומפרט כל `Musubi.lock` של חבר שסביבת העבודה כבר אינה קוראת, כדי שתוכלו למחוק אותו. אם סביבת עבודה כבר קיימת, ציינו את שתי החבילות ב־`members` שלה והשמיטו את `--create-workspace`.

הכינוי של התלות הופך שמות מיוצאים לזמינים לחוזה, ולכן קוד המקור שלו יכול לקרוא ל־`arithmetic::twice(3)`. קריאה לשם שאינו מיוצא נדחית. תלויות מרשם משתמשות בבורר חבילה קנוני ובדרישת גרסה, כמו ב[זרימת העבודה המקומית](#local-workflow).

ייבוא של ממשק מהודר, `import seiyaku "./interfaces/pool.to" as Pool;`, קורא את ארטיפקט ה־`.to` המלא מתוך החבילה המייבאת. Musubi כולל את הבייטים המדויקים האלה במלאי המקורות של החבילה ובהתחייבות שלה; מניפסט JSON נפרד אינו מחליף את הארטיפקט. [סיור השפה](/he/guide/tutorials/kotodama.md#typed-contract-calls-and-events) מציג קריאות בעלות טיפוס דרך ממשקים מיובאים.

## קישור רשת ופריסה {#bind-a-network-and-deploy}

השתמשו בחשבון ממומן שתצורת הלקוח שלו נמצאת מחוץ לפרויקט, ובכינוי שהוא רשאי לנהל. המבצע דורש `CanManageAccountAlias` עבור הכינוי המדויק או עבור היקף האב שלו, כמתואר ב[בנייה ופריסה של חוזה חכם](/he/cookbook/smart-contracts.md#prerequisites). קשרו את הרשת ואת הכינוי של יעד החוזה:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

החליפו את `counter::your-domain.universal` בכינוי בדומיין שבבעלותכם (`name::domain.dataspace`). הקישור רושם את זהות הרשת, את פרופיל הכתובות, את משלם העמלות, את ההפניה לתצורת הלקוח ואת כינוי היעד, והופך לברירת המחדל של סביבת העבודה. מרחבי שמות של חבילות וכינויי פריסה נבחרים באופן עצמאי.

הפריסה בונה מחדש את המקור הנעול, שומרת תוכנית עסקאות חתומה הניתנת לשחזור ומדפיסה קבלה עם כתובת החוזה לאחר שהיא מאמתת את הארטיפקט ואת הכינוי השמורים. מכיוון שהשלד מצהיר על `hajimari`, המופע החדש דוחה כל קריאה ותצוגה אחרת עד ההפעלה, ופלט הפריסה מדפיס פקודת הפעלה שאליה מוסיפים את דגלי תקרת העמלות המוצגים להלן.

לפני הקריאה ל־`increment`, העניקו למתקשר את ההרשאה `Increment` בהיקף המופע. שמרו את ה־JSON הזה כ־`increment-permission.json`, והחליפו את הכתובת בזו שמופיעה בקבלת הפריסה:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

השאירו את אובייקט ה־`payload` המקונן דחוס כפי שמוצג; ה־CLI דוחה מטען הרשאה שאינו בצורת JSON קנונית.

הבעלים הנוכחי של המופע שהוא חשבון, או חשבון שכבר מחזיק בהרשאה המדויקת הזו, יכולים להעניק אותה; בעלות של הפרלמנט אינה מקנה סמכות הענקה. השתמשו בתצורת הלקוח של המעניק ובמזהה החשבון הקנוני של המתקשר:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

לאחר מכן הפעילו את החוזה והשתמשו בו:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

ארגומנטים מסוג `int` ב־JSON הם מחרוזות עשרוניות קנוניות, ולכן `step` הוא `"1"`. `--args-file PATH` קורא את אותו אובייקט ארגומנטים בעלי שם מקובץ. כאשר המתקשר המוגדר עדיין אינו מחזיק בה, קריאת ההפעלה מכינה תחילה את ההענקה העצמית המדויקת `CanInvokeContractEntrypoint` עבור `hajimari`; תהליך הקריאה לעולם אינו מעניק `Increment`. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` פורס ומפעיל בפקודה אחת. בשלד הזה, ההענקה של `Increment` יכולה לבוא אחרי ההפעלה.

קריאות משנות מצב מחייבות הרשאת עמלה מצטברת סופית. קישור הרשת שלעיל רושם משלם עמלות אך לא מקסימום עמלות, ולכן העבירו את דגלי תקרת העמלות: הגדירו את `FEE_ASSET` למזהה הגדרת הנכס שבו נגבית העמלה ואת `MAX_FEE` לתקרה מצטברת חיובית שמכסה את הקריאה ואת כל הענקה עצמית של מחזור החיים. `musubi call` מבצע הדמיה על המצב הנוכחי לפני החתימה וגוזר את מגבלת הגז מהגז בהדמיה, עם מרווח; `--gas-limit` קובע אותה במפורש. קריאה שמעניקה תחילה את הרשאת מחזור החיים שלה אינה ניתנת להדמיה מראש ומשתמשת ב־1,500,000 יחידות גז, אלא אם ניתן `--gas-limit`.

הרשאות המתקשר והרשאות ההשפעה של החוזה עצמו נפרדות. הענקת הרשאה מוצהרת למתקשר אינה מאפשרת לחשבון החוזה לבצע פעולות בספר החשבונות; ההשפעות האלה זקוקות להרשאות שבידי החוזה עצמו.

`--prepare` שומר תוכנית פריסה או קריאה בלי לשלוח אותה ומדפיס את היומן שלה. `musubi deploy --resume JOURNAL` או `musubi call --resume JOURNAL` משחזרים בדיוק את העסקאות החתומות האלה בלי לבנות אותן מחדש או לחתום עליהן שוב.

## הגדרת Taira SoraFS {#configure-taira-sorafs-fetching}

Taira הוא הרשת המבחנת הציבורית לזרם העבודה הזה. להתחיל Taira קונפיגורציה של לקלינט עם שרשרת הקשורה והאידנטיות הרשת המוצא מההסוג המקובל, לאחר מכן הוסף את קישורים של כניסה מאושרת ספציפיות למספק למטה. Taira הגדרת מחדש יכולה לשנות את `NetworkId`; לעדכן את זה מפרופיל ההפעלה הנחתם במקום להסיק אותו מהשרשרת יציבה UUID. חומר חתימה לחשבון ומפתחות המפעיל של ספקית חייבים להישאר בקבצים של זמן ההפעלה של הבעלים בלבד.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

גלה את ספקי Taira המוקדמים מהשורש הציבורי של הרשתות הטסטים:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

קטלוג הספק מספק את זהויות הספק והנקודות הסיום המפורסמות. לקבלת אישור מפעיל התאמה מהספק הנבחר. זמן ההפעלה משתמש במפתח הזה כדי לבקש סימני זרם מוגבלים; סימנים הם לא ארגומנטים CLI או תוכן קובץ נעילה.

לא להשתמש ב- Taira סימן אישור URL כמו `url`. ההסמכים המוקדמים שהועברו SoraFS האחסון פוסק. `https://taira-validator-{1,2,3,4}.sora.org` נקודות קץ מקבלות רישום פין, בעוד קריאת הארכיון משתמשת במסמכים של ספקית המוגנת HTTPS מקור.

## זרימת עבודה מקומית {#local-workflow}

מתוך שורש החלל העבודה Iroha מעלה, ליצור או להכניס את תיק המשלוח ולהפעיל Musubi דרך Cargo:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` פותרת את גרף הרישום הסופי, עדכונים `Musubi.lock` כאשר זה מותר, וממלא את הקש המקומי הבלתי משתנה SoraFS מיקומים. `check`, `build`, `test`, ו `package` לבצע את אותם בדיקות גרף ומחסון לפני העבודה שלהם.

השתמש `--locked` כדי לדחות כל שינוי בקובץ מנעולים. השתמש ב `--offline` רק כאשר אינדיקס הרישום וכל הארכיון הנדרש כבר מוחזקים. `--frozen` משלב את שני המגבלות הללו. מקובץ מקוון נכשל; Musubi אף פעם לא כותב קובץ בלתי פתור.

מקורות של תלויות מקושרים באמצעות שכתוב קריאות מסווגות כגון `math::add()` לשמות פנימיים דטרמיניסטיים של Kotodama. קריאת תלות לשם שאינו מיוצא נדחית. ספריות מיובאות חושפות רק את הייצואים המוצהרים שלהן; היעדים המקומיים `[[contract]]` ו־`[[test]]` נשארים יעדי חבילה מפורשים.

## אימות וריפוי מקש {#cache-verification-and-repair}

פקודות המזמון הציבורי פועלות על ארכיונים בלתי משתנים, commit לרשום:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` מעביר להסגר צאצאים מהימנים שנפגמו ומביא מחדש את הארכיונים המדויקים כאשר ראיות סופיות של הספק מתירות זאת. הגיזום נכשל בכוונה באופן סגור עבור שינוי חי שאינו ריק; השתמשו ב־`--dry-run` כדי לבדוק את המועמדים שסווגו.

## ארגזות ופרסום {#packaging-and-publishing}

בדקו את קבוצת הקבצים המדויקת שתיארז לפני כתיבת הארכיון, ולאחר מכן בנו את החבילה הקנונית:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` כותב את `target/package/<namespace>-<name>-<version>.car`. קובץ ה־CAR קושר את מניפסט החבילה הקנוני, מניפסט ההפצה הסמנטי, קובץ הנעילה המדויק לאימות, עץ קוד המקור, תקציר הממשק והתחייבות הארכיון של SoraFS. ב־CLI של הגרסה הראשונה אין פקודות נפרדות `pack`, ‏`--car-out`, ‏`--sorafs-manifest-out` או `--source-plan-out`.

הפרסום הוא תהליך רשת חתום שניתן לחדש. קובץ ה־`client.toml` שנבחר חייב לכלול את הקישורים הנדרשים של `[musubi.publication]`, וכן את תצורת החשבון ורשת Taira. ארזו בדיוק חבר אחד בסביבת העבודה:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

השתמשו ב-`--detach` כדי לחזור לאחר שיומן הפעולה וגבול קליטת ה-seed נשמרו באופן עמיד. המשיכו פעולה עמידה באמצעות `publish --resume <operation-id> --config client.toml`. הנתיב המצומצם יותר `--recover <operation-id>` משחזר רק sidecars חסרי-שינוי שחסרים ביומן נקי מלפני הקליטה. אין `--dry-run` לפרסום ואין נתיב חלופי כללי להעלאה ציבורית; הריצו `package --list` ו-`package` לבדיקה מקדימה מקומית.

## שאילתות רישום וסייקל חיים {#registry-queries-and-lifecycle}

לחפש ולבדוק את הרישום הסופית עם אותו הגדרת הלקוח Taira:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

ינקינג מסרבת שחרור בלתי משתנה מתוך החלטות חדשות בזמן שמנעולים מדויקים קיימים נשארים ניתן לשחזר. קרא תחילה את התיקון הנוכחי של yank, ולאחר מכן הגיש מוטציה להשוות ולתקן:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

השתמש `unyank` עם אותו קובץ, גרסה, ושינוי בקריאה טהורה כדי להפוך את המצב הזה. תפקידי הבעלים של הקובץ ושומרן שליטה לפרסם, yank, מטאדאטה, ובאפשרויות מיקום ארכיון. ל- Global aliases יש רישום מחיר משלהם, היסטוריית ריטרג'ט, ושינויים בהשוואה והיצירה; הם לא קיצורות בבעלות החבילה.

## Iroha שטחים {#iroha-surfaces}

Musubi משתמש בהוראות ושאילתות שפורסמו לראשונה V1:

|פני השטח.|מטרה.|
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1` |לחבר חלל שמות למרחב נתונים של הבית שלו. |
|`RegisterMusubiArchiveV1` |רשום מחויבות ארכיון מקור מאושרת בלתי משתנה. |
|`AddMusubiArchiveLocationV1` |הוספת או חידוש מיקום ארכיון מוכשר SoraFS. |
|`PublishMusubiReleaseV1` |תדרוש או עדכן חבילה ותפרסם שחרור בלתי משתנה אחד. |
|`SetMusubiReleaseYankV1` |להשוות ולתקן את המצב של שחרור מדויק.|
|`InviteMusubiPackageMaintainerV1` |להתחיל את זרימת ההזמנה למפקידים במפורש. |
|`RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` |רישום או ריטג את שם כינוי גלובלי נשלט. |
|`AssertMusubiReleaseDigestV1` |מאמת את תקציר ההפצה המדויק.|
|`FindMusubiExactPackageV1` |קורא רשומת חבילה מדויקת אחת ואת הגרסאות הנוכחיות שלה. |
|`FindMusubiExactReleaseV1` |קורא תמונת מצב מדויקת אחת של הפצה.|
|`FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |פתרון או רשימה של מועמדים לשחרור סופיים. |
|`FindMusubiArchiveLocationsV1` |קראו את מקומות הארכיון הסופיים הנמכרים על ידי ספק. |
|`FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` |קרא את המטרה הנוכחית או ההיסטוריה הבלתי משתנה שלה. |

Torii חושף את משפחת נתיבי היישום תחת `/v1/musubi/*`. כלי MCP משתמשים בשמות הנוכחיים `iroha.musubi.queries.*` ו-`iroha.musubi.instructions.*`. ראו [נקודות הקצה של Torii](/he/reference/torii-endpoints.md) ואת [מדריך השאילתות](/he/reference/queries.md) למפת ה-API הרחבה יותר.
