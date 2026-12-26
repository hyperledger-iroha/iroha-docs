---
translation_locale: he
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# תצורה וניהול {#configuration-and-management}

לתצורת Iroha יש שלוש שכבות סמכותיות:

- **בלוק הבראשית החתום**, שקובע את זהות השרשרת, את המאמתים הראשונים ואת הגדרות הקונצנזוס שכל העמיתים חייבים לחלוק
- **תצורה מקומית של עמיתים ולקוחות**, ששמורה בקובצי TOML ונקראת בהפעלת התהליך
- **תצורה בשרשרת**, שעסקאות משנות באמצעות [`SetParameter`](/he/blockchain/instructions.md#setparameter)

השתמשו בתצורה מקומית לזהות הצומת, לכתובות, ליומנים, לאחסון ולמפתחות החתימה של הלקוח. השתמשו בתצורה בשרשרת לערכים שהרשת חייבת להסכים עליהם ולשחזר בהרצה חוזרת באופן דטרמיניסטי.

ההתנהגות בסביבת ייצור חייבת לנבוע משכבות התצורה האלה. `iroha3d` אינו קורא ערכי תצורה ממשתני סביבה כשמעבירים `--config`. תוכניות לקוח כן מקבלות כמה [ערכים דורסים ממשתני סביבה](/he/guide/configure/client-configuration.md#environment-overrides).

## מה כותבים בקובץ צומת {#what-goes-in-a-node-file}

קובץ צומת צריך רק את הערכים ששונים בין הצמתים. `kagami node init` כותבת קובץ שלם:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

- `extends` טוען קודם קובץ TOML אחר. הערכים בקובץ הנוכחי גוברים.
- `data_dir` היא תיקיית הצומת. מפתחות פרטיים נקראים מ-`<data_dir>/secrets/`, ומצב ספר החשבונות נשמר תחת `<data_dir>/state/`.
- `network.toml` הוא אותו קובץ בכל צומת. `kagami network create` כותבת אותו עם מזהה השרשרת, רשימת המאמתים, הגדרות הבראשית וכל הגדרה שבלוק הבראשית החתום קובע.

לכל השאר יש ברירת מחדל. מפתחות לא מוכרים נדחים, ולכן הגדרה עם שגיאת כתיב עוצרת את הצומת ואין מתעלמים ממנה.

<FlowScene name="configLayers">

1. הצומת מתחיל מברירות המחדל שמובנות ב-`iroha3d`.
2. `network.toml` מוסיף את הערכים שמשותפים לכל הצמתים.
3. `config.toml` מוסיף את הערכים של הצומת הזה וגובר על שניהם.
4. הצומת משווה את התוצאה לבלוק הבראשית החתום.
5. אם הם תואמים, הצומת מתחיל. אם לא, הוא מסרב ומציין מה ההבדל.

</FlowScene>

## הגדרות שנקבעות בבלוק הבראשית {#settings-fixed-by-genesis}

בלוק הבראשית החתום קובע את `chain` ואת הגדרות הקונצנזוס בסעיפים `nexus`, `gov` ו-`oracle`. אם הקובץ של צומת מגדיר אחת מהן לערך אחר, הצומת מסרב להתחיל. גם קצב הבלוקים ומצב הקונצנזוס מגיעים מבלוק הבראשית; לאף אחד מהם אין הגדרה בצומת.

בדקו קובץ לפני שאתם מפעילים את הצומת:

```bash
iroha3d --config node/config.toml --check-config
```

כש-`nexus-amx-context.v1.bin` נמצא ליד קובץ הבראשית החתום, הדוח נוקב בכל שדה `nexus` ששונה ומציג את שני הערכים:

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## שינוי הגדרות {#changing-settings}

| מה לשנות | מה לעשות |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| כתובות, אחסון, רישום ביומן, תורים | ערכו את קובץ הצומת, הריצו `--check-config` והפעילו מחדש את הצומת הזה |
| פרמטרים בשרשרת | שלחו [`SetParameter`](/he/blockchain/instructions.md#setparameter) מחשבון עם `CanSetParameters` |
| מזהה השרשרת, מאמתי הבראשית, קצב הבלוקים | צרו רשת חדשה עם בלוק בראשית חתום חדש |

אלה הדפים העיקריים שמהם כדאי להתחיל בהגדרת התצורה:

- [בלוק הבראשית](/he/guide/configure/genesis.md)
- [תצורת הלקוח](/he/guide/configure/client-configuration.md)
- [מפתחות לפריסת רשת](/he/guide/configure/keys-for-network-deployment.md)
- [ניהול עמיתים](/he/guide/configure/peer-management.md)
- [הרצה ישירות על החומרה](/he/guide/advanced/running-iroha-on-bare-metal.md)
- [חומר עזר על תצורת העמית](/he/reference/peer-config/index.md)
