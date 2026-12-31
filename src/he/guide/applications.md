---
translation_locale: he
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# בנה אפליקציה {#build-an-application}

הפעל שישה יישומים קטנים עם Node.js 24. כל אחד מתחיל עם נתוני דוגמה מקומיים ובודק את התוצאה שלו. לאחר מכן עקוב אחר המתכונים המקושרים כדי להחליף את הנתונים לדוגמה בפעולות ספר חשבונות. התחל כל תרגיל כתיבה ברשת מקומית חדשה.

[התחל רשת מקומית](/he/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">הורד את הדוגמאות</a>

## נקודות נאמנות {#loyalty-points}

הפעל את הדוגמה הראשונה בספריית ההורדות. הנפק 100 נקודות, העניק 25 ללקוח ופדה 10. המנפיק שומר על 75 והלקוח מחזיק ב-15. יתרת האספקה היא 90.

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[רשום והטביע נכס נקודות](/he/cookbook/fungible-assets.md)

השתמש בחשבון לקוח נפרד. לאחר הפרס, תן ללקוח לאשר את המימוש. השווה בין היתרות והאספקה ​​הכוללת לאחר הצריבה. בדוק מי יכול להנפיק נקודות בחשבון שני חסר הרשאת מנטה.

[הענק הרשאות בהיקף](/he/cookbook/permissions-and-roles.md)

## כרטיסים דיגיטליים {#digital-tickets}

הנפק כרטיס אחד ממוספר והעביר אותו לאורח. בדלת, בדוק את הבעלים הנוכחי ורשום את הקבלה פעם אחת. הסריקה השנייה חייבת להיכשל.

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[הרשמה והעברה של כרטיס](/he/cookbook/nfts.md)

שמור את החלטת הקבלה בפעולה אטומית אחת. בצע סריקות בשער אחד או אכיף את הכלל בחוזה עבור מספר שערים. המתן לכניסה המוקלטת לפני פתיחת השער.

[בנה ובדוק חוזה](/he/cookbook/smart-contracts.md)

## שוק {#marketplace}

שמור 12 אסימונים להזמנה. שחרר אותם למוכר לאחר המסירה או החזר אותם לקונה בביטול. נסה את שני הסניפים וודא שהנאמנות לא יכולה לשלם פעמיים.

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[פתח ובדוק נאמנות](/he/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

אחסן את הפניה להזמנה עם מזהה הנאמנות. לאחר השחרור, אמת את המצב הסופי ואת יתרת המוכר. החזר לאחר הפשרה הוא תשלום נפרד המקושר לקבלה המקורית.

[הנפק החזר](/he/blockchain/payments.md)

## אישורי משרד האוצר {#treasury-approvals}

צור שלושה חותמים עם משקלים של 1, 1 ו-2. דרוש סך של 3. שני הראשונים אינם יכולים לאשר תשלום בלבד. חזרה על חתימה אינה מוסיפה משקל.

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[רשום פוליסה ואשר הצעה](/he/cookbook/multisig.md)

מממן את האוצר, החלף את הוראת המטא-נתונים לדוגמה בהעברה ועיין ב-hash ההוראה המדויק לפני האישור. בדוק את יתרת הנמען לאחר הגעת הסף.

## קופה בארנק {#wallet-checkout}

שלב את הארנק עם סשן קופה. הצג את הכמות והיעד. דחיה חייבת להשאיר את ההזמנה ללא תשלום. לאחר האישור, אחסן את ה-hash של העסקה עם ההזמנה.

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[חבר דפדפן וארנק](/he/cookbook/wallet-connect.md)

נסה לדחות קודם. לאחר מכן שלח תשלום אחד מאושר והשווה את הקבלה שלו עם הסכום והיעד המבוקשים לפני מילוי ההזמנה.

## מוניטור תשלומים {#payment-monitor}

צפו בשני תשלומים. התנתק לאחר הראשון, הפעל מחדש כפיל ושחזר את השני מהרשומות המאוחסנות. סופר כל תשלום מוצלח פעם אחת.

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[הירשם לאירועים חיים](/he/cookbook/stream-events.md)

פתח את הזרם לפני ההגשה. הישארו את הבלוק האחרון שעובד ואת ה-hash של העסקה. לאחר החיבור מחדש, יש ליישב כל בלוק חסר והתעלם מ-hash כפולים. אשר את התוצאה לפני זיכוי הזמנה.

[בדוק את העסקה המאוחסנת](/he/cookbook/submit-and-verify-transactions.md)
