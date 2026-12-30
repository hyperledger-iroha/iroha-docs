---
translation_locale: he
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

`iroha3d` הוא הדמון הרגיל של עמית Iroha 3. חבילת Cargo נקראת `irohad`, ולכן הפעילו את הקובץ הבינארי מעותק קוד המקור כך:

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

בדף הזה מפורטות האפשרויות שמפעילים משתמשים בהן כדי להפעיל צומת, לבדוק אותו ולשחזר אותו.

ברשת הבדיקות הציבורית Taira, תמונת הגרסה משתמשת ב-`iroha3d_taira`. הוא מקבל אותו CLI, אבל אוכף בנוסף את הפרופיל הקנוני של Taira לשרשרת, למאמת, לאחסון ולחותם של זמן הריצה. כך מאמתים תצורה של Taira בלי לפתוח את פרטי האימות של זמן הריצה:

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

השתמשו בגרסת פרופיל Taira הקנוני שהמפעיל הכין לפריסה; התבנית שבמאגר עדיין מכילה מצייני מקום לפריסה. אל תחליפו אותה בהגדרות כלליות של SORA Nexus או בהגדרות SoraFS לסביבת ייצור בעת בדיקה מול Taira.

## `--config` {#arg-config}

- **סוג:** נתיב הקובץ
- **שם חלופי:** `-c`

הנתיב של קובץ [תצורת העמית](/he/reference/peer-config/index.md).

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **סוג:** נתיב הקובץ

מניפסט JSON אופציונלי של בלוק הבראשית, שמשמש לאימות הקונצנזוס.

## `--check-config` {#arg-check-config}

מאמת את התצורה המחושבת ואת חומרי הבראשית הזמינים, ומסיים בלי לפתוח שקעי רשת. הדמון מדפיס `Ready` כשהתצורה ובלוק הבראשית תקינים, או `Pending` כשהתצורה תקינה אבל בלוק הבראשית אינו זמין מקומית. כמו בהפעלה אמיתית, זהות חסרה לתעבורה של SoraNet או להזרמה נוצרת קודם.

הוסיפו `--json` כדי להדפיס את ערכי התאימות של הבנייה והתצורה כאובייקט JSON אחד.

## `--check-storage` {#arg-check-storage}

- **סוג:** דגל
- **מתנגש עם:** `--check-config`

קורא את מאגר הבלוקים של צומת עצור בלי לשנות אותו, מדפיס את הבלוק השמור החדש ביותר כאובייקט JSON אחד, ומסיים בשגיאה כשאי אפשר לקרוא בלוק. הבדיקה מסרבת לקרוא מאגר שנמצא בבעלות צומת פעיל.

## `--check-replay` {#arg-check-replay}

- **סוג:** דגל
- **מתנגש עם:** `--check-config`, `--check-storage`

מעתיק את המאגר של צומת עצור לתיקייה זמנית, משחזר שם את תמונת המצב החדשה ביותר ומריץ מחדש כל בלוק מאוחר יותר. הפקודה מדפיסה את התוצאה כאובייקט JSON אחד, ומסיימת בשגיאה כשבלוק אינו משחזר את התוצאה שלו שאושרה בתעודה. הריצו אותה עם בנייה חדשה של `iroha3d` לפני שאתם משדרגים צומת.

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **סוג:** דגל

מצהיר שמפתחות הקונצנזוס של הצומת הזה מעולם לא חתמו עבור השרשרת הזאת. Sumeragi שומר רשומת בטיחות לכל מפתח, ואינו חותם על דבר עד שהוא יודע שהרשומה לא אבדה. העבירו את הדגל הזה פעם אחת, בהפעלה הראשונה של מפתח חדש. לעולם אל תעבירו אותו אחרי אובדן נתונים.

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **סוג:** דגל
- **מתנגש עם:** `--sumeragi-assert-fresh-key` ואפשרויות הבדיקה

מניח בצד את רשומות הבטיחות ששוחזרו, כדי שהצומת יבדוק את ההיסטוריה שלו מול מאמתים אחרים לפני שהוא חותם. העבירו את הדגל הזה פעם אחת אחרי שחזור או שכפול של תמונת דיסק שמכילה את הרשומות, או כשאינכם בטוחים. שחזרו לכל היותר `f` מאמתים של ועדה של `3f + 1` בכל פעם.

## נקודות ביקורת של סביבת הריצה {#runtime-checkpoints}

חבילת נקודת ביקורת מאפשרת לצומת חדש להתחיל ממצב עדכני במקום להריץ את כל השרשרת.

- `--receive-runtime-checkpoint-from <URL>` מוריד חבילה מכתובת Torii של צומת אחר, מאמת אותה ומריץ מחדש את הבלוק הבא על עותק.
- `--runtime-checkpoint-output <NEW_DIRECTORY>` בוחר תיקייה פרטית חדשה עבור החבילה.
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` מספק את אסימון ה-API כשהצומת האחר דורש אותו.
- `--check-replay --export-runtime-checkpoint <HEIGHT>` יוצר חבילה מנקודת ביקורת שהצומת הזה שמר.

הפקודות האלה אינן מפעילות את הצומת.

## `--trace-config` {#arg-trace-config}

- **סוג:** דגל
- **משתנה סביבה:** `TRACE_CONFIG`

מפעיל יומני trace בזמן שהשכבות של התצורה נקראות ומנותחות.

## `--config-blake3` {#arg-config-blake3}

- **סוג:** תקציר BLAKE3 הקסדצימלי של 64 ספרות
- **דורש:** `--config`

דורש שהבתים של קובץ התצורה יתאימו לתקציר שסופק. קובץ שהשלמות שלו נבדקת כך חייב להיות שטוח; הוא אינו יכול להכיל `extends`.

## `--terminal-colors` {#arg-terminal-colors}

- **סוג:** ערך בוליאני, שמועבר כ-`--terminal-colors=true` או כ-`--terminal-colors=false`
- **ברירת מחדל:** זיהוי היכולות של המסוף
- **משתנה סביבה:** `TERMINAL_COLORS`

קובע אם הפלט צבוע באמצעות ANSI.

## `--language` {#arg-language}

- **סוג:** מחרוזת

מחליף את שפת המערכת שבה הדמון מציג הודעות.

## `--sora` {#arg-sora}

- **סוג:** דגל
- **משתנה סביבה:** `IROHA_SORA_PROFILE`

מפעיל את הפרופיל של SORA Nexus שמשמש את SoraFS, את לחיצת היד של SoraNet ואת הקונצנזוס מרובה הנתיבים. טופולוגיית SORA Nexus שהגדרתם במפורש נשמרת. תוכנת ההפעלה של Taira מורצת תמיד עם הדגל הזה.

## דריסת הגדרות FastPQ {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` ו-`--fastpq-poseidon-mode <MODE>` מקבלים רק `cpu` או `gpu`. שאר האפשרויות מחליפות תוויות טלמטריה:

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

לדוגמה:

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## ייצוא לא מקוון והרצות ניסיון {#offline-exports-and-rehearsals}

האפשרויות האלה מיועדות למפעילי רשת ולמבקרים. אף אחת מהן אינה מפעילה את הצומת. הן רצות עם `--check-replay`, שפועל על עותק של המאגר של צומת עצור, אלא אם צוין אחרת בטבלה.

| אפשרות | תוצאה |
| --- | --- |
| `--export-taira-history` | אינדקס ההרצה החוזרת של Taira והבלוקים המקוריים, בתיקייה פרטית חדשה |
| `--attest-runtime-floor <HEIGHT>` | הצהרה חתומה אחת על נקודת ביקורת שמורה; זו פעולה נפרדת שאינה יכולה לרוץ עם `--check-replay` |
| `--rehearse-sorafs-repair`, `--repair-execution-time-ms` | מריץ עסקת תיקון חתומה של SoraFS על המצב הזמני |
| `--rehearse-taira-activation`, `--rehearse-taira-sponsor-stage`, `--rehearse-taira-keyed-state` | מריץ שינויים מתוזמנים של Taira על המצב הזמני, עם מפתחות לשימוש חד-פעמי |
| `--recover-stock-row`, `--stock-row-output` | ההוכחה הציבורית של סבב Stock אחד |
| `--runtime-addition-review-request`, `--runtime-addition-review-output` | חבילת בדיקה לשדרוג של סמכות ב-SoraFS |
| `--world-payout-export-request`, `--world-payout-export-output` | רשומת עמלה קיימת, עם הוכחות המצב והסופיות שתומכות בה |
| `--ironwood-context-export-request`, `--ironwood-context-export-output` | רשומות המצב המקוריות של Ironwood, למפעיל בלבד |
| `--fee-evidence-anchor-range`, `--fee-evidence-anchor`, `--fee-evidence-anchor-sha256`, `--fee-evidence-output` | עוגן אמון או הוכחה שנוצרו מרשומות עמלה מאושרות בתעודה |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | יחד עם `--check-config`, בודק שהחשבון יכול לפרוס שירותי SoraCloud אחרי בלוק הבראשית |

הרצת ניסיון מבטלת את השינויים שלה. היא אינה חותמת על בלוק ואינה מפרסמת דבר.

## עזרה שנוצרה אוטומטית {#generated-help}

זהו טקסט העזרה המלא של הבנייה המקובעת של `iroha3d`:

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

כדי לראות את העזרה של עותק קוד המקור שלכם, הריצו:

```shell
iroha3d --help
```
