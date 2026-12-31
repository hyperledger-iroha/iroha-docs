---
translation_locale: he
translation_source: /help/configuration-issues.md
translation_source_hash: 18ffd0066b86c3c576516c95d4aac9016bf0527e4ba21aee1cba9e779847e744
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# פתרון בעיות תצורה {#troubleshooting-configuration-issues}

[`iroha` · `iroha3d` · `kagami`](/he/reference/binaries.md)

תנו קודם לדמון לבדוק את התצורה. הוא מדווח על הבעיה הראשונה ואינו מפעיל את הצומת:

```bash
iroha3d --config node/config.toml --check-config
```

מאמת את התצורה המחושבת ואת חומרי הבראשית הזמינים, ומסיים בלי לפתוח שקעי רשת. הדמון מדפיס `Ready` כשהתצורה ובלוק הבראשית תקינים, או `Pending` כשהתצורה תקינה אבל בלוק הבראשית אינו זמין מקומית. כמו בהפעלה אמיתית, זהות חסרה לתעבורה של SoraNet או להזרמה נוצרת קודם.

[בדיקת המפתחות](./overview.md#check-the-keys)

כאשר אין עבודה, השרשרת אינה מייצרת בלוקים ריקים. אם יש פעולות בתור, בדקו את העומס על המאמתים, את השעונים שלהם ואת החיבור שלהם לרשת. משך התוקף הוא הקצר מבין משך התוקף החתום ומגבלת הזמן בתור. זמן ההמתנה של הלקוח עשוי להסתיים לפני פקיעת התוקף. לפני ניסיון חוזר בדקו את מצב העסקה באמצעות ערך הגיבוב המקורי שלה.

```toml
[transaction]
time_to_live_ms = 180000
status_timeout_ms = 120000
```

## בלוק בראשית לא עדכני בהתקנת Docker Compose {#outdated-genesis-on-a-docker-compose-setup}

כשאתם משתמשים בגרסת Docker Compose של Iroha, ייתכן שאחד מהקונטיינרים של העמיתים ייכשל עם השגיאה `Error occurred while reading genesis block` או `Signed genesis policy mismatch`. בדרך כלל פירוש הדבר שהעמית, קובץ הבראשית החתום והתצורה שנוצרה הופקו בגרסאות קוד שונות של Iroha או בהרצות שונות של Kagami.

בדקו את הכשל בשלבים האלה:

1. השתמשו ב-`docker ps` כדי לבדוק את הקונטיינרים הפעילים. בהתאם לפרופיל שנוצר, תראו בדרך כלל קונטיינרים של `hyperledger/iroha:dev`. פרופיל Docker Compose של ברירת המחדל מכיל ארבעה קונטיינרים של עמיתים, אבל ייתכן שקובץ ה-`docker-compose.yml` שנוצר אצלכם יהיה שונה.

2. בדקו את היומנים וחפשו אחת מהשגיאות האלה. אם הפעלתם את Iroha במצב דמון באמצעות `docker compose up -d`, השתמשו בפקודה `docker compose logs`.

הדרך לפתור בעיה כזאת תלויה באופן השימוש ב-Iroha. אם זו הדגמה בסיסית ואינכם צריכים לשמור את נתוני העמיתים, עצרו את הקונטיינרים, מחקו את החבילה הישנה עם המצב שלה וצרו חבילה תואמת באמצעות Kagami. בנו את התמונה ואת Kagami מאותה גרסת קוד של Iroha:

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

לאחר מכן הפעילו מחדש, והשתמשו ב-`./localnet/client.toml` שנוצר מחדש.

אם עליכם לשמור את ספר החשבונות, אל תיגעו בקובצי הבראשית. החזירו את `genesis.signed.nrt`, את `genesis.expected_hash` ואת תצורת העמית המדויקים שהרשת נוצרה איתם, והפעילו שוב את העמית. אל תמחקו את תיקיית ה-`state` שלו.

במדריך [השקה Iroha 3](/he/get-started/launch-iroha.md#docker-kit) מוסבר כיצד לבנות ולהפעיל ארבעה מאמתים ב־Docker באמצעות קבצים בינאריים מאותה גרסת מקור.

מתיקיית הערכה, הריצו `python3 poc.py logs` כדי לעיין ביומני המאמתים.

כדי להפעיל מחדש את אותה רשת, הריצו `python3 poc.py down` ואז `python3 poc.py up`. שמרו את `state/` יחד עם ארבעת כרכי האחסון של Docker.

::: info

אי אפשר להחליף את בלוק הבראשית ברשת פעילה. בלוק בראשית חתום אחר יוצר רשת אחרת.

:::

## אי-התאמה במדיניות של בלוק הבראשית החתום {#signed-genesis-policy-mismatch}

השגיאה הזאת פירושה שהגדרת קונצנזוס בקובץ הצומת שונה מהערך שבבלוק הבראשית החתום. שאלו את הצומת באיזו הגדרה מדובר:

```bash
iroha3d --config node/config.toml --check-config
```

אם `nexus-amx-context.v1.bin` נמצא ליד קובץ הבראשית החתום, הדוח מציין כל שדה `nexus` ששונה. שחזרו את `network.toml` המשותף שהגיע עם הרשת. אם הדוח אינו מציין אף שדה `nexus`, בדקו את `chain`, `gov` ו-`oracle`.

## פרמטרים לא מוכרים {#unknown-parameters}

`iroha3d` דוחה מפתחות שהוא אינו מכיר. תקנו את האיות או הסירו את המפתח. כדי לראות איזה קובץ סיפק כל ערך, הוסיפו `--trace-config`.

## פורמט Multihash של מפתחות פרטיים וציבוריים {#multihash-format-of-private-and-public-keys}

אם תבדקו את [תצורת הלקוח](/he/guide/configure/client-configuration.md), תראו שהמפתחות שם נתונים ב[פורמט multi-hash](https://github.com/multiformats/multihash).

העתיקו מפתח בדיוק כפי ש-Kagami או ה-CLI הדפיסו אותו. התווים הראשונים מציינים את האלגוריתם ואת אורך המפתח, ולכן אל תסירו אותם:

| קידומת | אלגוריתם המפתח הציבורי |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

אלה הטעויות הנפוצות ביותר:

- **פענוח עצמאי של המחרוזת.** העבירו את הטקסט למנתח המפתחות של ה-SDK. הספרות ההקסדצימליות שאחרי הקידומת הן המפתח הגולמי, אבל המנתח זקוק לקידומת.
- **בלבול בין שני המפתחות.** למפתח פרטי יש קידומת שונה מזו של המפתח הציבורי של אותו אלגוריתם.
- **שימוש במפתחות שאינם שייכים זה לזה.** לקוחות וצמתים משווים את שני המפתחות כשהם טוענים את התצורה, ומסרבים לפעול אם הם אינם תואמים.

מנתח מקבל כל מפתח בנוי כהלכה. הוא אינו יכול לומר לכם שמפתח שייך לחשבון אחר. אם המפתחות נטענים אבל העסקאות נדחות, בדקו שהחשבון רשום ברשת הזאת.
