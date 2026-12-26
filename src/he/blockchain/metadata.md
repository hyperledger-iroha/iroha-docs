---
translation_locale: he
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# מטא-נתונים {#metadata}

מטא-נתונים הם מפת מפתח-ערך מבוקרת שמצורפת לאובייקטים של ספר החשבונות. המפתחות הם ערכי `Name`, והערכים הם מטעני JSON (`Json`).

האובייקטים האלה יכולים לשאת מטא-נתונים:

- דומיינים
- חשבונות
- יתרות של נכסים
- הגדרות נכסים
- NFT
- RWA
- טריגרים
- עסקאות

השתמשו במטא-נתונים לשדות תיאור או אינדוקס קטנים ששייכים למצב ספר החשבונות. מטענים גדולים יש לאחסן מחוץ ל-WSV ולהפנות אליהם באמצעות תקציר, URI או נתיב SoraFS.

להנחיות לבחירה בין מטא-נתונים, נכסים, NFT, RWA ואחסון מחוץ לשרשרת, ראו [מטא-נתונים ובחירת האחסון בספר החשבונות](/he/guide/configure/metadata-and-store-assets.md).

## ניסוי ב-Taira {#try-it-on-taira}

מטא-נתונים גלויים בקריאות רגילות של משאבים. הפקודה הזאת מציגה את הגדרות הנכסים ב-Taira שיש להן כעת מטא-נתונים:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

השתמשו באותו דפוס לדומיינים ולחשבונות:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

התייחסו לפלט ריק כאל תוצאה תקינה. פירושו שהעמוד הנוכחי של אובייקטי Taira אינו נושא מטא-נתונים, לא שנקודת הקצה נכשלה.

## עדכון מטא-נתונים {#updating-metadata}

משנים מטא-נתונים באמצעות ההוראות המיוחדות של Iroha:

- [`SetKeyValue`](/he/blockchain/instructions.md#setkeyvalue-removekeyvalue) מוסיפה או מחליפה מפתח
- [`RemoveKeyValue`](/he/blockchain/instructions.md#setkeyvalue-removekeyvalue) מסירה מפתח

שתיהן פועלות על דומיינים, חשבונות, הגדרות נכסים, NFT, RWA וטריגרים. ליתרת נכס יש זוג הוראות משלה, `SetAssetKeyValue` ו-`RemoveAssetKeyValue`. המטא-נתונים של עסקה הם חלק מהעסקה החתומה, ואי אפשר לשנות אותם אחר כך.

ערכי מטא-נתונים בעסקה יכולים להיות מקוננים עד עומק של 8 רמות כברירת מחדל. הפרמטר בשרשרת `max_metadata_depth` קובע את המגבלה. חלק ממפתחות החשבון שמורים לספר החשבונות עצמו, כגון המפתח ששומר את בקרות העברת הנכסים, וכתיבה אליהם נדחית.

לחשבון החותם ששולח את העסקה חייבת להיות ההרשאה שרכיב האימות הפעיל של סביבת הריצה דורש. להרשאות ברירת המחדל, ראו [אסימוני הרשאה](/he/reference/permissions.md).

## קלט JSON ל-CLI {#json-input-for-the-cli}

`meta set` קוראת את הערך מהקלט הסטנדרטי ומקבלת אותו רק כ-JSON קנוני:

- מפתחות האובייקט מסודרים בסדר אלפביתי
- אין רווחים או מעברי שורה בין החלקים
- אין מעבר שורה אחרי הערך

אחרת הפקודה נעצרת עם `Json payload is valid but not in canonical lexical form`. השתמשו ב-`printf` במקום ב-`echo`, מפני ש-`echo` מוסיפה מעבר שורה. `jq -cSj .` ממירה את רוב קובצי JSON הקיימים:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

אותו כלל חל על ה-`payload` של הרשאה. ב-JSON שמסביבו מותרים רווחים ומעברי שורה.

## אירועים {#events}

כשמטא-נתונים משתנים, נפלטים אירועי נתונים. מטען האירוע הגנרי הוא `MetadataChanged<Id>`:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

האירוע הוא `MetadataInserted` כשמוסיפים מפתח או מחליפים אותו, ו-`MetadataRemoved` כשמוחקים אותו.

השתמשו ב[מסנני אירועי נתונים](/he/blockchain/filters.md#data-event-filters) כדי להירשם רק לאירועי מטא-נתונים של סוג הישות או של מזהה האובייקט שחשובים לשילוב שלכם.

## שאילתות {#queries}

מטא-נתונים מוחזרים כחלק מהאובייקט שעליו רצה השאילתה. לדוגמה, השתמשו ב-[`FindAccountById`](/he/reference/queries.md#accounts-and-permissions), ב-[`FindDomainById`](/he/reference/queries.md#domains-and-peers) או ב-[`FindAssetDefinitionById`](/he/reference/queries.md#assets-nfts-and-rwas). השתמשו ב-[`FindNfts`](/he/reference/queries.md#assets-nfts-and-rwas) או ב-[`FindNftsByAccountId`](/he/reference/queries.md#assets-nfts-and-rwas) עבור NFT, וב-[`FindRwas`](/he/reference/queries.md#assets-nfts-and-rwas) עבור מנות RWA. לאחר מכן קראו את שדה המטא-נתונים של האובייקט. תגובות של שאילתות NFT חושפות את מפת `content` של ה-NFT כמטא-נתונים של הרשומה.

מפתחות של מטא-נתונים הם חלק ממצב ספר החשבונות. לכן שמרו על יציבותם, והימנעו מקידוד של שינויי גרסה תכופים של היישום בשם המפתח כשערך JSON יכול לשאת את הגרסה הזאת במפורש.
