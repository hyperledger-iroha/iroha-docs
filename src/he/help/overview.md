---
translation_locale: he
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# פתרון בעיות {#troubleshooting}

המדור הזה נועד לעזור אם אתם נתקלים בבעיות בעבודה עם Iroha. אם משהו משתבש, קודם [בדקו את המפתחות](#check-the-keys). אם זה לא עוזר, עיינו בהוראות לפתרון בעיות של כל שלב:

- [בעיות התקנה](./installation-issues.md)
- [בעיות תצורה](./configuration-issues.md)
- [בעיות פריסה](./deployment-issues.md)
- [בעיות שילוב](./integration-issues.md)

אם הבעיה שלכם אינה מתוארת כאן, פנו אלינו דרך [Telegram](https://t.me/hyperledgeriroha).

## בדיקת המפתחות {#check-the-keys}

רוב הבעיות נובעות ממפתחות שאינם תואמים. לכן אנחנו ממליצים לפעול לפי הכלל הזה: **אם משהו משתבש, בדקו קודם את המפתחות**.

הנה הסבר קצר: אי אפשר להבחין בין הודעות השגיאה שמופיעות כשמפתחות העמיתים אינם תואמים למפתחות שבמערך העמיתים המהימנים, מפני שהדבר היה חושף את המפתח הציבורי של העמיתים. לפני שאתם חוקרים כשלים ברמה גבוהה יותר, השוו את הערכים האלה בכל עמית:

- [`public_key`](/he/reference/peer-config/params.md#param-public-key) והמפתח שב-`secrets/validator.key` של הצומת
- [`trusted_peers`](/he/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/he/reference/peer-config/params.md#param-trusted-peers-pop), שחייב להכיל הוכחת החזקה לכל מאמת

`iroha3d --config <file> --check-config` מדווח על מפתח פרטי שאינו תואם ל-`public_key`.

אם יש ספק, [צרו זוג מפתחות חדש](/he/guide/security/generating-cryptographic-keys.md).
