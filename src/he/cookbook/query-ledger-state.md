---
translation_locale: he
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# שאילתות על מצב הפנקס {#query-ledger-state}

## תוצאה {#outcome}

קראו משאבי JSON של Taira והפיקו מהם את השדות הדרושים, ולאחר מכן השתמשו בשאילתות אוסף של Torii דרך HTTP, מתוך ה־CLI ומתוך ה־SDKs, עם מסננים, מיון, הטלת שדות בצד השרת, צבירות, מגבלות גודל עמוד והמשך באמצעות `next_cursor` אטום. בנוסף תעברו עמוד אחר עמוד על היסטוריית העסקאות ועל הזנות ה־Explorer, ולא תשתמשו בשאילתות חתומות בעלות טיפוס לקבלת רשימות, משום שהן אינן מסננות, ממיינות או מטילות שדות על רשימות.

## תנאים מוקדמים {#prerequisites}

- `curl`, `jq`, Node.js 24 וה־CLI העדכני של `iroha`.
- גישה לקריאה בלבד ב־Taira.
- עבור הדוגמאות של ה־CLI: תצורת לקוח עבור Taira או עבור רשת מקומית שנוצרה.
- לדוגמת Rust, פרויקט המקובע לאותה גרסת מקור של Iroha כמו רשת היעד.
- עבור הדוגמאות של ה־SDK: `@iroha/iroha-js` או `iroha_python` מאותה גרסה.

## שלבים {#steps}

### 1. עברו בין דפים של משאב ציבורי ב־Taira {#_1-page-through-a-public-taira-resource}

נתיבי משאבים שימושיים ללוחות מחוונים ולבדיקות smoke. בקשו JSON, הגבילו כל דף, ולאחר אימות התגובה הפיקו רק את השדות שהיישום צריך.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'
const seen = new Set()
let cursor = null

do {
  const url = new URL('/v1/domains', root)
  url.search = new URLSearchParams({
    sort: 'id',
    limit: '5',
    ...(cursor ? { cursor } : {}),
  })

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok)
    throw new Error(`Taira returned HTTP ${response.status}`)

  const page = await response.json()
  for (const domain of page.items) {
    if (seen.has(domain.id)) throw new Error(`duplicate ${domain.id}`)
    seen.add(domain.id)
    console.log(domain.id)
  }
  cursor = page.next_cursor
} while (cursor)
```

:::

ממשק ה־HTTP הזה מבצע עימוד באמצעות `limit` ו־`next_cursor` אטום; שלחו אותו בחזרה ללא שינוי בתור `cursor` עד שהוא `null`. `total` מופיע רק כאשר מבקשים `include_total=true`, שעלותו סריקה מלאה.

### 2. סינון אוסף באמצעות ה־CLI {#_2-filter-a-collection-with-the-cli}

ה־CLI שולח את המסנן, את הטלת השדות ואת גודל העמוד אל נקודת הקצה של האוסף ומדפיס עמוד אחד, `{items, next_cursor}`. הוסיפו `--all` כדי לעקוב אחר `next_cursor` עד שהוא `null`.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

הסינון מתבצע לפני העימוד. כל אוסף מקבל רק את השדות שלו; שדה לא מוכר מחזיר `invalid_filter` במקום להתאים לאפס שורות.

מסננים נקראים כמו פסוקית `WHERE` של SQL:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

פעולות ההשוואה הן `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` ו־`not in [...]`; `exists(field)`, `field is null` ו־`field is not null` בודקים אם השדה קיים. שלבו אותם באמצעות `and`, `or`, `not` וסוגריים. `metadata.<key>` מפנה לרשומת מטא־נתונים אחת; הקיפו בגרשים הפוכים מקטע נתיב שאינו מזהה, כגון `display-name`. מספרים עשרוניים הם מדויקים, ולכן `10.5` ו־`"10.5"` הם אותו ליטרל. `!=` ו־`not in` מתאימים גם לשורות שחסר בהן השדה.

כל פקודת `list` של אוסף, כולל `ledger asset list`, `tx list` ופקודות `explorer`, מקבלת את אותם דגלים: `--filter` (הכינוי `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` ו־`--include-total`. עם `-o jsonl`, הדגל `--all` מדפיס כל שורת נתונים בשורה נפרדת עם הגעת העמודים:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. מיינו לפי מפתח מטא־נתונים קבוע {#_3-sort-by-a-stable-metadata-key}

מפתחות המיון של אוסף מקבלים שדות מוצהרים ו־`metadata.<key>`; הוסיפו `-` לפני מפתח כדי למיין בסדר יורד. שורות ללא המפתח ממוינות ראשונות בסדר עולה, ושוויונות מוכרעים לפי זהות השורה, ולכן השתמשו במפתח שמאוכלס באופן עקבי בכל האוסף.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` הוא הטלת שדות בצד השרת: `--select id,metadata` מחזיר רק את השדות האלה, ושדה לא מוכר מחזיר `invalid_select`. כל שדה שנבחר שומר על נתיב ה־JSON שלו מהשורה המלאה, ולכן `select=id,alias_binding.status` על הגדרות נכסים מניב `{"id": …, "alias_binding": {"status": …}}`, עם `null` עבור שדה שחסר בשורה. שאילתות חתומות בעלות טיפוס מחזירות תמיד פריטים שלמים, ולכן הפיקו את השדות הדרושים מהתוצאות שלהן בצד הלקוח באמצעות `jq` או JavaScript, כפי שמוצג לעיל.

### 4. תנו לאיטרטור של Rust לעקוב אחר סמנים אטומים {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` קובע את גודל העמוד. האיטרטור ש־`list` מחזיר מבקש את העמוד הבא עם ה־`next_cursor` של השרת רק לאחר שהעמוד הנוכחי נצרך, ו־`take` מגביל את התוצאה הלוגית. כאן `client` הוא `iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` מחזיר עמוד אחד עם ה־`next_cursor` שלו. `iroha::collections` מייצא מחדש את שפת השאילתות המשותפת של Torii, ולכן מסנן שנבנה כ־`field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` מוצג ומאומת בדיוק כפי ש־Torii מנתח אותו. ל־`iroha::client::Client` האסינכרוני יש אותן מתודות; ה־`list` שלו מחזיר זרם שקוראים באמצעות `TryStreamExt::try_next`.

`next_cursor` הוא מיקום אטום בעימוד מבוסס מפתחות, הקשור לאוסף, לנתיב, למסנן, למיון ולצבירה שלו. לעולם אל תנתחו אותו או תייצרו אותו באופן מלאכותי, ואל תשתמשו בו שוב עם מסנן או מיון אחרים; Torii דוחה זאת עם `invalid_cursor`. `limit`, `select` ו־`include_total` יכולים להשתנות בין עמודים. שורות שנוספו או הוסרו בין עמודים לעולם אינן גורמות לעמוד מאוחר יותר לחזור על שורות שאינן קשורות או לדלג עליהן.

### 5. שלחו שאילתת JSON וצברו שורות {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` מקבל את אותם פקדים כאובייקט JSON. ה־`filter` שלו יכול להשתמש גם בצורת ה־JSON שתוכניות בונות: צמתים עם `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` או `is_null`) ו־`args`. מספרים עשרוניים בצורת ה־JSON הם מחרוזות מדויקות, כגון `"10.5"`.

```bash
curl -fsS https://taira.sora.org/v1/assets/definitions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": {"op": "eq", "args": ["owned_by", "<I105_ACCOUNT>"]},
        "sort": ["-id"],
        "select": ["id", "alias_binding.alias"],
        "limit": 20
      }' \
  | jq '{items, next_cursor}'
```

רק `POST` מקבל `aggregate`, שמקבץ את השורות המסוננות לקבוצות ואי אפשר לשלב אותו עם `select`. `having` מסנן את הקבוצות, ו־`sort` יכול להשתמש בשדות קבוצה ובכינויי מדדים:

```bash
curl -fsS "https://taira.sora.org/v1/assets/${DEFINITION_ID:?Set DEFINITION_ID to a Base58 asset definition ID}/holders/query" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": "quantity > 0",
        "aggregate": {
          "group_by": ["scope"],
          "metrics": [
            {"alias": "holders", "fn": "count"},
            {"alias": "supply", "fn": "sum", "field": "quantity"}
          ],
          "having": "holders >= 10"
        },
        "sort": ["-supply"]
      }' \
  | jq '.items'
```

הפונקציות הן `count`, `sum`, `min`, `max`, `avg` ו־`distinct_count`. צבירה מקבלת לכל היותר 8 שדות `group_by` ו־16 מדדים. צבירות ו־`include_total` סורקות את כל קבוצת ההתאמות, ולכן בקשו אותן רק כשאתם צריכים אותן. `total` ו־`count` מדויקים; `avg` מעגל כלפי אפס לשש ספרות אחרי הנקודה העשרונית או למספר הספרות העשרוניות של הסכום, הגדול מביניהם.

### 6. עברו על היסטוריית העסקאות עמוד אחר עמוד {#_6-page-through-transaction-history}

עסקאות (`POST /v1/transactions/query`), עסקאות חשבון (`/v1/accounts/{account_id}/transactions`), תנועות חשבון (`/v1/accounts/{account_id}/history`), פעילות חוזים (`/v1/contracts/activity`) ואירועי חוזים (`/v1/contracts/events`) הם אוספי היסטוריה. השורות מגיעות מהחדשה לישנה והסמן מחזיק קואורדינטות של בלוקים, ולכן עסקאות שנרשמות בזמן שאתם עוברים בין העמודים לעולם אינן מזיזות עמודים מאוחרים יותר. אוספי היסטוריה דוחים מיון מותאם, `include_total=true` וצבירה. גבול תחתון על `block_height` ב־`and` ברמה העליונה של המסנן מסיים את הסריקה מוקדם:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

לכל עמוד יש תקציב סריקה מוגבל, ולכן מסנן סלקטיבי יכול להחזיר עמוד קצר או ריק יחד עם `next_cursor`; המשיכו לעקוב אחריו עד שהוא `null`. אם הסריקה ממצה את התקציב שלה לפני שהיא יכולה להנפיק המשך בטוח, הבקשה נכשלת עם `query_scan_limit_exceeded`.

שורות עסקה נושאות `block_height` ו־`block_index`. שדה רשימה מתאים כאשר אחד מרכיביו מתאים, ולכן `asset_definition_ids = "<DEFINITION_ID>"` משאיר עסקאות שההוראות המפורשות שלהן, כולל הוראות בתוך הצעת ריבוי חתימות, מפנות להגדרה הזו. השפעות של קריאות חוזה על נכסים אינן מופיעות בשדה זה. תנועות חשבון מוסיפות `movement_index`, כך שכמה תנועות של עסקה אחת מתחלקות לעמודים באופן עצמאי, והן נושאות `asset_id` ו־`asset_definition_id` לצורך סינון. אירועי חוזים ממוינים לפי `block_height`, `output_index` ו־`emission_index`.

### 7. קראו הזנות Explorer {#_7-read-explorer-feeds}

הזנות Explorer משתמשות ב־`GET /v1/explorer/{collection}` וב־`POST /v1/explorer/{collection}/query` עם `filter`, `select`, `limit` ו־`cursor`. ההזנות הן `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` ו־`instructions/latest`. הן שומרות על סדר קבוע שנקבע בשרת, דוחות מיון מותאם, `include_total=true` וצבירה, ומחזירות כברירת מחדל 25 שורות לעמוד, עם מקסימום של 100. עמוד מסונן יכול להיות ריק ועדיין לכלול המשך, והסמן קושר את המסנן המלא ואת הנראות של המתקשר.

בוררי חברות כגון `domain` בחשבונות מיועדים לסינון בלבד, ומקבלים שוויון מחרוזת אחד בצירוף החיצוני:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[מדריך נקודות הקצה](/he/reference/torii-endpoints.md#collection-queries) מפרט את בוררי החברות של כל הזנה.

### 8. קראו הרשאות, מינויים ומניפסטים מתוך SDK {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

שורות ההרשאות האפקטיביות מכילות `name` ו־`payload`, כולל הענקות שעברו בירושה מתפקידים. תוכניות מינוי מכילות `id`, `provider`, `billing` ו־`pricing`; מינויים הם שורות שטוחות עם `id`, `owned_by`, `status` באותיות קטנות, שדות מצב, `invoice` ו־`plan`. רשומות המניפסט של UAID נמצאות ב־`items`, וה־UAID שבנתיב קובע את היקפן. ה־SDKs של JavaScript, Python, Swift, Kotlin ו־C# חושפים את אותם פקדי שאילתה, את העמוד ואת איטרטור הסמנים עבור אוספים.

::: code-group

```js [JavaScript]
import { ToriiClient } from '@iroha/iroha-js/torii'

const client = new ToriiClient('https://taira.sora.org')
const permissions = await client.accountPermissions('<I105_ACCOUNT>').list({
  filter: 'name = "CanRegisterDomain"',
  includeTotal: true,
})
const subscriptions = await client.subscriptions.list({
  filter: 'status = "active"',
})
const manifests = await client.uaidManifests('<UAID>').list({
  filter: 'dataspace_id = 11 and status = "Active"',
})
const blocks = await client.explorerBlocks.list({ limit: 5 })
console.log(permissions.total, blocks.items.map((block) => block.height))
```

```python [Python]
from iroha_python import ToriiClient

with ToriiClient("https://taira.sora.org", chain_discriminant=369) as client:
    permissions = client.accounts.permissions("<I105_ACCOUNT>").list(include_total=True)
    plans = client.subscription_plans.list(limit=10)
    manifests = client.uaid_manifests("<UAID>").list(filter="dataspace_id = 11")
    history = client.accounts.history("<I105_ACCOUNT>")
    for row in history.iter(filter="result_ok = true", limit=50):
        print(row["block_height"], row["movement_index"])
```

:::

## אימות {#verify}

מסנן הדומיין המדויק אמור להחזיר רק `universal.universal`. אמתו את התוצאה עצמה, ולא רק את הצלחת סיום פקודת ה־CLI:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

עבור שאילתות יישום עם עימוד, בדקו גם שמזהים אינם חוזרים על פני עמודים, שהמגבלה הלוגית המבוקשת לעולם אינה נחרגת, ושסמן שנדחה מתחיל מחדש מנקודת ביקורת מתועדת.

## פתרון בעיות {#troubleshooting}

- שאילתה על פריט יחיד אינה מקבלת פרמטרים של סינון, מיון, עימוד או שליפה המיועדים לרשימות. השתמשו בשאילתת הרשימה המקבילה כשאפשרויות אלה נדרשות.
- `limit` הוא גודל העמוד, לא התוצאה הכוללת: לפחות 1 ולכל היותר `torii.app_api_max_list_limit` של הצומת (ברירת מחדל 500); ברירת המחדל של Torii היא 100. עקבו אחר `next_cursor`, השתמשו ב־`--all` או באיטרטור של ה־SDK כדי לקרוא עוד.
- `invalid_cursor` פירושו שהסמן פגום או שייך לאוסף, לנתיב, למסנן, למיון או לצבירה אחרים. הפעילו מחדש את השאילתה; אל תנסו לתקן את הערך האטום.
- מסנן סלקטיבי עשוי להחזיר עמוד קצר או ריק עם `next_cursor` שאינו null. המשיכו לעקוב אחריו עד שהוא `null`.
- `--filter` ופרמטר ה־HTTP `filter` מקבלים את דקדוק הטקסט של Torii, כגון `id = "universal.universal"` או `exists(metadata.tier)`. אובייקט פרדיקט ב־JSON אינו טקסט מסנן ונכשל כ־`filter` לא תקין; רק גוף של `POST …/query` מקבל את צורת ה־JSON.
- `invalid_filter` עם מיקום כגון `(column 17)` מצביע על שגיאת תחביר. השתמשו ב־`and`, `or` ו־`not` במקום `&&`, `||` ו־`!`, הקיפו ערכי טקסט במירכאות, ועטפו מקטעי נתיב כגון `display-name` בגרשים הפוכים.
- עבור שדה אוסף לא מוכר, `details.expected` מפרט את השדות המותרים, ו־`details.hint`, כשהוא קיים, מציע שם דומה או נתיב `metadata.<key>`. עבור פרמטר או חבר גוף לא מוכרים, `invalid_query` מפרט את השמות המותרים. ה־CLI מדפיס את הרמזים האלה ויוצא עם קוד יציאה `4` עבור דגלים לא תקינים ועבור דחיות `invalid_*` של Torii.
- `query_scan_limit_exceeded` מכסה מגבלות של שורות, קבוצות וערכים ייחודיים, וכן סריקות היסטוריה שאינן יכולות להפיק המשך בטוח. צמצמו את המסנן, למשל באמצעות גבולות `block_height` באוספי היסטוריה. `query_capacity_exceeded` יכול לציין שהקריאה חרגה מתקציב הבייטים שאושר לה; השתמשו בעמוד קטן יותר או בשאילתה סלקטיבית יותר.
- לשורות עשויים להתווסף שדות; התעלמו משדות שהלקוח שלכם אינו מכיר.
- שאילתות רחבות ללא הגבלה מגדילות את עבודת הצמתים ואת צריכת הזיכרון של הלקוח. קבעו מגבלה לוגית וגודל עמוד שמתאימים לצרכן.
- `/v1/query` החתום אינו ה־API לרשימות. הוא מקבל שאילתות של פריט יחיד ומספר קטן של שאילתות איטרביליות ללא מסנן, ודוחה אחרות, כגון `FindDomains` או `FindAssetDefinitions`, עם `signed_query_shape_not_admitted`. נקודות הקצה של האוספים, פקודות `list` של ה־CLI וקוראי האוספים של ה־SDK חולקים דקדוק אחד למסננים, למיון ולסמנים.

## מקור ותיעוד קשור {#source-and-related-docs}

- [חוזה שאילתות האוספים של Torii ב־commit המקובע](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [שפת השאילתות המשותפת ב־commit המקובע](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [דגלי האוספים של ה־CLI ב־commit המקובע](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [קריאות אוספים ואיטרטור הסמנים ב־Rust ב־commit המקובע](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [קבלת שאילתות חתומות ב־commit המקובע](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [שאילתות](/he/blockchain/queries.md)
- [מדריך השאילתות](/he/reference/queries.md)
- [נקודות הקצה של אוספים ב־Torii](/he/reference/torii-endpoints.md#collection-queries)
- [אירועי זרם](/he/cookbook/stream-events.md)
- [JavaScript ו TypeScript ](/he/guide/tutorials/javascript.md)
