---
translation_locale: he
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: google-translate+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# בלוק הבראשית {#genesis}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

בלוק הבראשית מגדיר את המצב ההתחלתי של השרשרת. המקור לעריכה הוא מניפסט JSON, וצומת Iroha 3 קורא קובץ Norito חתום. הגיבוב של הבלוק שבקובץ החתום הזה הוא מזהה הרשת, ולכן שתי רשתות עם קובצי בראשית שונים הן רשתות שונות, גם אם הן משתמשות באותו מזהה שרשרת.

::: details תבנית המקור של בראשית המוגדרת כברירת מחדל (defaults/genesis.template.json)

<<< @/snippets/genesis.json

:::

## קבצים {#files}

מאגר הקוד הראשי כולל תבנית מקור לא שלמה ב-`defaults/genesis.template.json`. אי אפשר לאמת קובץ `.template.json`, לחתום עליו או להשתמש בו בצומת. רשתות ש-Kagami יוצר כותבות לתיקיית הפלט מניפסט שלם ואת הקובץ החתום:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

גם `kagami localnet generate` וגם `kagami network create` כותבות את הקבצים האלה:

| קובץ | תוכן | מי צריך אותו |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | מניפסט לעריכה | מי שיוצר את הרשת |
| `genesis.signed.nrt` | בלוק הבראשית החתום | כל צומת |
| `genesis.expected_hash` | מזהה הרשת, בשורה אחת | כל צומת וכל לקוח |
| `genesis.public_key` | המפתח שמאמת את חתימת הבראשית | כל צומת, דרך `[genesis]` |
| `nexus-amx-context.v1.bin` | הגדרות SORA Nexus שהחתימה מכסה | כל צומת, להודעות שגיאה קריאות |
| `genesis.private_key` | מפתח החתימה, ב-`secrets/` עבור `network create` | רק היוצר; שמרו אותו מנותק מהרשת |

קובץ `README.md` שנוצר בתיקייה הזאת מתעד את הקבצים המדויקים ואת פקודות ההפעלה של הפרופיל שנבחר.

## תצורת העמית {#peer-configuration}

העמיתים מצביעים על קובץ הבראשית החתום בסעיף `[genesis]`. ברשת שנוצרה באמצעות `kagami network create`, הסעיף הזה נמצא ב-`network.toml` המשותף:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

השתמשו ב-`expected_hash = "hash:..."` כדי לכתוב את הערך בקובץ עצמו. צומת עם קובץ בראשית שגוי מסרב להתחיל.

כל העמיתים ברשת חייבים להסכים על קובץ הבראשית החתום, על הגיבוב הצפוי שלו ועל המפתח הציבורי של הבראשית.

## מה בלוק הבראשית קובע {#what-genesis-fixes}

בלוק הבראשית רץ פעם אחת, כבלוק 1. הוא מכיל:

- את מזהה השרשרת ואת מצב הקונצנזוס, `permissioned` או `npos`
- את המאמתים הראשונים, עם הוכחת החזקה לכל מפתח
- את קצב הבלוקים, שאי אפשר לשנות מאוחר יותר
- את החשבונות, הנכסים וההרשאות הראשונים ואת הפרמטרים הראשונים בשרשרת
- התחייבות להגדרות הקונצנזוס שבסעיפים `nexus`, `gov` ו-`oracle` בתצורה של כל צומת

רשימת המאמתים חייבת להכיל בדיוק `3f + 1` עמיתים, מ-4 עד 31. ראו [תצורה וניהול](/he/guide/configure/overview.md) כדי להבין איך צומת בודק את הקובץ שלו מול בלוק הבראשית החתום.

## חתימה על בלוק הבראשית {#signing-genesis}

אם אתם עורכים מניפסט ידנית, אמתו אותו וחתמו עליו לפני שאתם מפעילים עמיתים:

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` נוקבת בקובץ הצומת של מאמת אחד, שרק הבעלים שלו יכול לקרוא. העבירו אותה כדי שהחתימה תכסה את ההגדרות שהצמתים שלכם משתמשים בהן. אסור שהקובץ ישתמש ב-`extends`. כתבו לתיקייה חדשה, מפני ש-Kagami מסרב להחליף `genesis.expected_hash` שמכיל מזהה אחר. העתיקו את שלושת קובצי הפלט לכל צומת, ומסרו את `genesis.expected_hash` ללקוחות. כל חתימה נושאת זמן יצירה, ולכן חתימה חוזרת על אותו מניפסט יוצרת מזהה רשת חדש.

`GENESIS_PRIVATE_KEY_FILE` חייב להיות קובץ רגיל בבעלותכם, במצב `0600` ועם קישור יחיד, שמכיל multihash קנוני אחד של מפתח פרטי ותו שורה חדשה בסופו. Kagami דוחה קישורים סמליים ולעולם אינו מקבל מפתח פרטי גולמי של בלוק הבראשית בשורת הפקודה.

בשני מצבי הקונצנזוס, המניפסט חייב לפרט את המאמתים עם הוכחת החזקה לכל מפתח. `kagami localnet generate` ו-`kagami network create` מטפלות בפרטים האלה אוטומטית.

## אישור סופי מחדש של בלוק הבראשית {#recommitting-genesis}

עמית מאשר סופית את בלוק הבראשית רק כשהאחסון שלו ריק. כדי לבדוק בלוק בראשית חדש, עצרו את העמיתים וצרו רשת מקומית חדשה בתיקייה חדשה. אל תמחקו רק את תיקיית המצב: מאמת שנוצר אוטומטית יכול להצהיר שהמפתח שלו חדש פעם אחת בלבד, ואחרי כן הוא מסרב להתחיל עם היסטוריה ריקה.

אי אפשר להחליף את בלוק הבראשית ברשת פעילה. בלוק בראשית חתום אחר הוא רשת אחרת, והצמתים שלה דוחים את הבלוקים והחיבורים של הרשת הישנה.
