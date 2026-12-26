---
translation_locale: he
translation_source: /reference/naming.md
translation_source_hash: 1a648111770bb75b100a4935c879ed8eb3cfa794fcdf535743d5886d33895dfb
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# מוסכמות למתן שמות {#naming-conventions}

חשבונות, דומיינים, נכסים ואובייקטים אחרים משתמשים באותם כללים לשמות. בדף הזה מפורטים התווים ששם יכול להכיל, ומוסבר איך שמות מצטרפים לכינויים ולמזהים.

## כללים לשם {#rules-for-a-name}

שם חייב:

- להכיל לפחות בית 1 ולכל היותר 255 בתים של UTF-8
- לא להכיל רווחים, תווי בקרה או תווים שמשנים את כיוון הטקסט
- לא להכיל אף אחד מהתווים השמורים `@`, `#` ו-`$`
- להיות כבר בצורה המורכבת של Unicode, NFC. Iroha דוחה `e` שאחריו סימן הטעמה מצטרף, ומקבל את התו היחיד `é`. הוא אינו ממיר את הטקסט עבורכם.

השמות רגישים לאותיות גדולות וקטנות.

לתוויות של דומיינים ושל מרחבי נתונים יש כללים מחמירים יותר, מפני שהן כפופות לכללים של שמות מארחים באינטרנט. כל תווית מכילה 1–63 תווים, משתמשת באותיות קטנות, וכוללת רק אותיות ASCII, ספרות ומקפים. המירו תחילה שם בין-לאומי לצורת `xn--` שלו.

## מפרידים {#separators}

מפרידים מחברים שמות למזהה ארוך יותר:

| מפריד | משמש עבור | צורה | דוגמה |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | דומיין במרחב נתונים | `domain.dataspace` | `wonderland.universal` |
| `@` | כינוי של חשבון | `name@dataspace` או `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | כינוי של הגדרת נכס | `name#dataspace` או `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | יתרה של נכס אחד בחשבון | `definition#account`, בתוספת `#dataspace:<id>` ליתרה במרחב נתונים | ראו [נכסים](/he/blockchain/assets.md) |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | מנה של נכס מהעולם האמיתי | `hash$domain.dataspace` | ראו [RWA](/he/blockchain/rwas.md) |
| `::` | כינוי של חוזה | `name::dataspace` או `name::domain.dataspace` | `router::dex.universal` |

כינוי הוא תווית קריאה שמצביעה על אובייקט. התווית יכולה לעבור לאובייקט אחר, אבל המזהה הקנוני אינו יכול להשתנות:

- מזהה חשבון הוא [כתובת I105](./i105.md), לא שם.
- מזהה של הגדרת נכס הוא מחרוזת Base58.

שמרו את המזהה הקנוני כשתשלום או הרשאה תלויים בו, ופענחו כינוי מחדש בכל פעם שאתם מקבלים אותו מאדם.

## ניסוי ב-Taira {#try-it-on-taira}

פענחו כינוי ציבורי של נכס למזהה הקנוני של הגדרת הנכס:

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

השוו את התוצאה לרשימת הגדרות הנכסים:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

הפקודה הראשונה מחזירה שגיאה אם אין ב-Taira נכס עם הכינוי הזה. בחרו כינוי מהרשימה השנייה ונסו שוב.
