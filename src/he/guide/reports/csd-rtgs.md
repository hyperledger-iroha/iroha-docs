---
translation_locale: he
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# סליקה בין CSD ל-RTGS {#csd-and-rtgs-settlement}

מסלקת ניירות ערך מרכזית (CSD) רושמת מי הבעלים של נייר ערך. מערכת סליקה ברוטו בזמן אמת (RTGS) מעבירה את הכסף שמשלם עליו. אם שתי המערכות פועלות בזמנים שונים, אחד הצדדים נוטל סיכון: הוא עלול למסור את נייר הערך ולא לקבל את הכסף, או לשלם ולא לקבל את נייר הערך.

Iroha מסירה את הסיכון הזה בכך שהיא מעבירה את שני הצדדים בצעד אחד. הגישה נוסתה בהוכחת היתכנות עם בנק הפיתוח האסייתי ועם Fujitsu, שקישרה בין מערכות CSD ו-RTGS. הדף הזה מתאר איך לבנות קישור כזה עם Iroha 3.

## מידול שתי המערכות {#model-the-two-systems}

| תפקיד בשוק | בספר החשבונות |
| --- | --- |
| נייר ערך | הגדרת נכס שהמסלקה היא הבעלים שלה. השתמשו ב[איגרת חוב](/he/blockchain/financial-instruments.md#bonds) אם ספר החשבונות צריך גם לשלם קופונים. |
| כסף | הגדרת נכס שהבנק המרכזי או סוכן מטעמו הוא הבעלים שלה |
| משתתף | חשבון שמחזיק בשני הנכסים |
| מזהה, כגון ISIN | מטא-נתונים בהגדרת הנכס של נייר הערך |
| כללים שקובעים מי רשאי להחזיק או לשלוח | [הרשאות](/he/blockchain/permissions.md) ו[בקרות העברה](/he/blockchain/financial-instruments.md#asset-transfer-controls) |

## סליקת עסקת מסחר {#settle-a-trade}

מסירה כנגד תשלום (DvP) משתמשת בהוראה אחת, `DvpIsi`, עם שני חלקים:

<FlowScene name="settlement">

1. הקונה והמוכר מסכימים על התנאים. שניהם מחשבים מהם את אותו גיבוב.
2. הקונה מעניק `CanExecuteSettlement` עבור הגיבוב הזה.
3. המוכר חותם על הסליקה ושולח אותה.
4. נייר הערך והמזומן מחליפים בעלים באותו צעד. אם חלק אחד נכשל, אף אחד מהם אינו זז.

</FlowScene>

ראו [סליקה](/he/blockchain/financial-instruments.md#settlement) לדוגמה מלאה ב-Rust. משורת הפקודה, המוכר מבצע את הסליקה כך:

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

מזהה הסליקה מחבר את האסמכתה שלכם ואת חשבון הבעלים באמצעות `$`. הסליקה יכולה להצליח רק פעם אחת, ולכן שליחה חוזרת אינה יכולה לסלוק את עסקת המסחר פעמיים. שתי האפשרויות האחרונות כותבות תצוגה מקדימה `sese.023` של הסליקה עבור מערכות שמשתמשות בהודעות ISO 20022. הן אינן משנות את מה שספר החשבונות עושה.

כדי להחליף בין שני מטבעות, השתמשו בתשלום כנגד תשלום (PvP) באמצעות `iroha app settlement pvp`.

## הפרדה בין שתי המערכות {#keep-the-two-systems-apart}

לעיתים קרובות מסלקה ובנק מרכזי אינם יכולים לחלוק ספר חשבונות אחד. תנו לכל אחד מהם [מרחב נתונים](/he/blockchain/lanes-and-dataspaces.md) משלו ב־SORA Nexus, עם כללים ויתרות משלו. סליקה עדיין יכולה לכלול את שניהם:

- [סליקה פרטית אטומית](/he/get-started/atomic-private-settlement.md) סולקת חלקים שנמצאים במרחבי נתונים פרטיים שונים ושומרת על פרטיות הסכומים.
- [נתיבים ומרחבי נתונים](/he/blockchain/lanes-and-dataspaces.md) מסביר איך עסקה אחת יכולה לשנות כמה מרחבי נתונים יחד.

## חיבור מערכות קיימות {#connect-existing-systems}

ל-Torii יש גשר ISO 20022 עם פרופיל `securities-csd`. הוא מקבל את הודעות ניירות הערך האלה:

| הודעה | מטרה |
| --- | --- |
| `sese.023` | הוראת סליקה |
| `sese.024` | סטטוס הסליקה |
| `sese.025` | אישור הסליקה |
| `colr.012` | החלפת בטוחה |

הגשר בודק כל הודעה מול נתוני ייחוס שהמפעיל מספק, כגון המכשיר הפיננסי, זירת המסחר וחשבונות הסליקה. הוא רושם את ההודעה ואת הסטטוס שלה, אבל אינו מתחבר בעצמו לרשת CSD או RTGS. מפעיל חייב להפעיל את החיבור הזה. ראו [גשר ISO 20022](/he/reference/torii-endpoints.md#iso-20022-bridge).

## לפני העלייה לאוויר {#before-you-go-live}

- בדקו חלק תשלום שנכשל, וודאו שנייר הערך לא זז.
- בדקו הסכמה חסרה וסכום ששונה. שניהם חייבים להכשיל את הסליקה.
- בצעו התאמה של שני הנכסים מול הרשומות של ה-CSD ושל מערכת ה-RTGS.
- החליטו מי רשאי לחסום חשבון, ובדקו את הבקרה הזאת.
- השלימו את [המוכנות לשחרור גרסה](/he/guide/best-practices/release-readiness.md).
