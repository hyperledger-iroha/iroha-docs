---
translation_locale: he
translation_source: /get-started/explore.md
translation_source_hash: 5bd2a84b2c92ede793b818a5c673c2c15a99201f2070f3dee7c28a63efe9b85c
translation_status: machine-validated
translation_engine: google-translate
---

# חקור את Taira {#explore-taira}

בדוק את רשת הבדיקה הציבורית מהדפדפן שלך. התחל עם הדוגמה הלא מקוונת או בקש תמונת מצב מ-Taira. אתה לא צריך ארנק, אסימונים או התקנה.

## קרא בלוק {#read-a-block}

הגובה סופר בלוקים. התור סופר עסקאות הממתינות לכניסה לחסימה. רשת סרק יכולה להישאר באותו גובה.

`peers` — מספר הצמתים האחרים המחוברים לצומת זה.

<TairaExplorer />

## קרא קבלה {#read-a-receipt}

התאימו את ה-hash על הקבלה ל-hash מהארנק שלכם. מספר החסימה אומר לך היכן נרשמה העסקה. חסימה יכולה להכיל עסקאות שנדחו, אז בדוק גם את התוצאה הבודדת.

- `authority` — החשבון שאישר את העסקה.
- `status` — התוצאה רשומה בבלוק. השווה את שתי העסקאות בבלוק לדוגמה. רק אחת מהן הצליחה.

הבדיקה שולחת רק גיבוב עסקה ציבורי ל-Taira. לעולם אל תזין מפתח פרטי. אם חסרה קבלה, אמת את הרשת ובדוק שוב את אותו ה-hash מאוחר יותר.

## נסה זאת בעצמך {#try-it-yourself}

[תרגל תשלום בארנק](/he/get-started/using-iroha.md)

[קרא נתונים ציבוריים עם קוד](/he/cookbook/query-ledger-state.md)

[צור וממן חשבון בדיקה](/he/cookbook/connect-to-taira.md)
