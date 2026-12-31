---
translation_locale: he
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# תשאול מצב ספר החשבונות {#query-ledger-state}

## תוצאה {#outcome}

קראו דומיינים, חשבונות, נכסים, NFT ועסקאות עם מסננים, מיון, בחירת שדות ועימוד. תשתמשו באותה שפת שאילתות דרך HTTP, ב-CLI וב-Rust, ותקראו רשומות בודדות בשאילתה חתומה.

## דרישות מוקדמות {#prerequisites}

- `curl`, `jq`, Node.js 24 וה-CLI הנוכחי `iroha`.
- גישה לקריאה בלבד ל-Taira.
- לדוגמאות של ה-CLI ושל Rust, תצורת לקוח ל-Taira או ל[רשת מקומית](/he/get-started/launch-iroha.md) שנוצרה בכלי.
- לדוגמה ב-Rust, פרויקט שמקובע לאותה גרסת קוד של Iroha כמו רשת היעד.
- עבור הדוגמאות של ה־SDK: `@iroha/iroha-js` או `iroha_python` מאותה גרסה.

## שלבים {#steps}

### 1. מעבר בין עמודים של משאב ציבורי ב-Taira {#_1-page-through-a-public-taira-resource}

כל אוסף מקבל את אותן בקרות:

| בקרה | דוגמה | משמעות |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | השורות שיש להשאיר, בכתיבה כמו פסוקית `WHERE` של SQL |
| `sort` | `-quantity,id` | מפתחות מיון; `-` פירושו סדר יורד |
| `select` | `id,name` | השדות שיש להחזיר |
| `limit` | `50` | מספר השורות בעמוד; ברירת המחדל היא 100, וצמתים מתירים עד 500 כברירת מחדל |
| `cursor` | ה-`next_cursor` הקודם | המשך אחרי עמוד |
| `include_total` | `true` | החזרה גם של המספר המדויק של השורות התואמות |

עמוד מכיל `items` ו-`next_cursor`. קראו עמודים עד ש-`next_cursor` הוא `null`. עמוד יכול להיות קצר, ואפילו ריק, ועדיין לכלול סמן.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'select=id,owned_by' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'

async function* domains() {
  let cursor = null
  do {
    const url = new URL('/v1/domains', root)
    url.search = new URLSearchParams({
      sort: 'id',
      select: 'id',
      limit: '50',
      ...(cursor ? { cursor } : {}),
    })

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok)
      throw new Error(`Taira returned HTTP ${response.status}`)

    const page = await response.json()
    yield* page.items
    cursor = page.next_cursor
  } while (cursor)
}

for await (const domain of domains()) console.log(domain.id)
```

:::

ספירה כוללת מחייבת סריקה מלאה, ולכן בקשו אותה רק כשאתם מציגים אותה.

מסננים ארוכים מתאימים יותר לגוף של `POST`. בקשת `POST` יכולה גם לקבץ שורות ולחשב סכומים לכל קבוצה. הדוגמה הזאת סופרת את הדומיינים של כל בעלים:

```bash
curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "aggregate": {
      "group_by": ["owned_by"],
      "metrics": [{"alias": "domains", "fn": "count"}]
    },
    "sort": ["-domains"],
    "limit": 5
  }' \
  https://taira.sora.org/v1/domains/query | jq '.items'
```

הפונקציות הן `count`, `sum`, `min`, `max`, `avg` ו־`distinct_count`. צבירה מקבלת לכל היותר 8 שדות `group_by` ו־16 מדדים. צבירות ו־`include_total` סורקות את כל קבוצת ההתאמות, ולכן בקשו אותן רק כשאתם צריכים אותן. `total` ו־`count` מדויקים; `avg` מעגל כלפי אפס לשש ספרות אחרי הנקודה העשרונית או למספר הספרות העשרוניות של הסכום, הגדול מביניהם.

`POST …/query` מקבל את אותם פקדים כאובייקט JSON. ה־`filter` שלו יכול להשתמש גם בצורת ה־JSON שתוכניות בונות: צמתים עם `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` או `is_null`) ו־`args`. מספרים עשרוניים בצורת ה־JSON הם מחרוזות מדויקות, כגון `"10.5"`.

### 2. סינון ועבודה באצוות עם ה-CLI {#_2-filter-and-batch-with-the-cli}

פקודות ה-`list` של ה-CLI מקבלות את אותן בקרות כאפשרויות:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

פעולות ההשוואה הן `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` ו־`not in [...]`; `exists(field)`, `field is null` ו־`field is not null` בודקים אם השדה קיים. שלבו אותם באמצעות `and`, `or`, `not` וסוגריים. `metadata.<key>` מפנה לרשומת מטא־נתונים אחת; הקיפו בגרשים הפוכים מקטע נתיב שאינו מזהה, כגון `display-name`. מספרים עשרוניים הם מדויקים, ולכן `10.5` ו־`"10.5"` הם אותו ליטרל. `!=` ו־`not in` מתאימים גם לשורות שחסר בהן השדה.

`--all` עוקב אחרי כל סמן. עם `-o jsonl` הוא מדפיס שורה אחת לכל רשומה ככל שהעמודים מגיעים:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. סינון לפי מטא-נתונים ובחירת שדות {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` פונה לרשומת מטא-נתונים אחת. סננו לפיה, מיינו לפיה או החזירו אותה. מפתח שאינו מזהה פשוט, הקיפו בגרשיים הפוכים:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

מפתחות המיון של אוסף מקבלים שדות מוצהרים ו־`metadata.<key>`; הוסיפו `-` לפני מפתח כדי למיין בסדר יורד. שורות ללא המפתח ממוינות ראשונות בסדר עולה, ושוויונות מוכרעים לפי זהות השורה, ולכן השתמשו במפתח שמאוכלס באופן עקבי בכל האוסף.

### 4. עימוד מ-Rust {#_4-page-from-rust}

לקוח Rust בונה את אותה שאילתה מחלקים עם טיפוסים. `list_page` קוראת עמוד אחד, ו-`list` מחזירה איטרטור שמביא עמודים נוספים כשהוא זקוק להם:

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;

// Asset definitions owned by this account, by id, 25 per page
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;
let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);
let first_page = client.list_page(&Collection::AssetDefinitions, &query)?;
println!(
    "{} definitions on the first page; more pages: {}",
    first_page.items.len(),
    first_page.has_more()
);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

`next_cursor` הוא מיקום אטום בעימוד מבוסס מפתחות, הקשור לאוסף, לנתיב, למסנן, למיון ולצבירה שלו. לעולם אל תנתחו אותו או תייצרו אותו באופן מלאכותי, ואל תשתמשו בו שוב עם מסנן או מיון אחרים; Torii דוחה זאת עם `invalid_cursor`. `limit`, `select` ו־`include_total` יכולים להשתנות בין עמודים. שורות שנוספו או הוסרו בין עמודים לעולם אינן גורמות לעמוד מאוחר יותר לחזור על שורות שאינן קשורות או לדלג עליהן.

### 5. קריאת רשומה אחת בשאילתה חתומה {#_5-read-one-record-with-a-signed-query}

פקודות כגון `account get` ו-`ledger asset get` שולחות שאילתה חתומה לרשומה אחת. `ledger query stdin` שולחת כל שאילתה נתמכת כ-JSON, למשל את פרמטרי הרשת:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

החתימה מאפשרת לרשת להחזיר נתונים שרק החשבון שלכם רשאי לקרוא. [חומר העזר לשאילתות](/he/reference/queries.md) מפרט את סוגי השאילתות.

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

הזנות Explorer משתמשות ב־`GET /v1/explorer/{collection}` וב־`POST /v1/explorer/{collection}/query` עם `filter`, `select`, `limit` ו־`cursor`. ההזנות הן `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` ו־`instructions/latest`. הן שומרות על סדר קבוע שנקבע בשרת, דוחות מיון מותאם, `include_total=true` וצבירה, ומחזירות כברירת מחדל 25 שורות לעמוד, עם מקסימום של 100, או 1,000 עבור `blocks`. עמוד מסונן יכול להיות ריק ועדיין לכלול המשך, והסמן קושר את המסנן המלא ואת הנראות של המתקשר.

בוררי חברות כגון `domain` בחשבונות מיועדים לסינון בלבד, ומקבלים שוויון מחרוזת אחד בצירוף החיצוני:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[מדריך נקודות הקצה](/he/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) מפרט את בוררי החברות של כל הזנה.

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

המסנן המדויק של הדומיין צריך להחזיר רק את `universal.universal`. אמתו את התוצאה, ואל תסתפקו ביציאה מוצלחת של ה-CLI:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

בשאילתות יישום עם עימוד, בדקו גם שמזהים אינם חוזרים בין עמודים ושהקוד שלכם נעצר כש-`next_cursor` הוא `null`.

## פתרון בעיות {#troubleshooting}

- `400 invalid_query` מפרטת את שמות הפרמטרים המותרים. כל בקרה יכולה להופיע פעם אחת בלבד.
- `400 invalid_filter` נותנת את העמודה של שגיאת התחביר, או את שם השדה הקרוב ביותר כששדה אינו מוכר. ב-shell, הקיפו את כל המסנן בגרשיים בודדים.
- `400 invalid_cursor` פירושה שהמסנן, המיון או הנתיב השתנו בין עמודים. התחילו שוב מן העמוד הראשון. `limit` ו-`select` רשאים להשתנות.
- `--filter` ופרמטר ה־HTTP `filter` מקבלים את דקדוק הטקסט של Torii, כגון `id = "universal.universal"` או `exists(metadata.tier)`. אובייקט פרדיקט ב־JSON אינו טקסט מסנן ונכשל כ־`filter` לא תקין; רק גוף של `POST …/query` מקבל את צורת ה־JSON.
- `signed_query_shape_not_admitted` פירושה ששאילתה חתומה ביקשה רשימה. השתמשו במקום זאת בפקודה של אוסף. שאילתות חתומות מקבלות סוגים של רשומה יחידה וכמה רשימות מלאות של מזהים.
- `query_scan_limit_exceeded` מכסה מגבלות של שורות, קבוצות וערכים ייחודיים, וכן סריקות היסטוריה שאינן יכולות להפיק המשך בטוח. צמצמו את המסנן, למשל באמצעות גבולות `block_height` באוספי היסטוריה. `query_capacity_exceeded` יכול לציין שהקריאה חרגה מתקציב הבייטים שאושר לה; השתמשו בעמוד קטן יותר או בשאילתה סלקטיבית יותר.
- לשורות עשויים להתווסף שדות; התעלמו משדות שהלקוח שלכם אינו מכיר.
- צומת ציבורי מחזיר רק נתונים ציבוריים לבקשה לא חתומה. שורה חסרה יכולה לנבוע מכלל נראות, ולא מאובייקט שאינו קיים.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [המפרט של שאילתות אוסף בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [ה-JSON של שאילתות חתומות בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [שפת השאילתות המשותפת ב־commit המקובע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [דגלי האוספים של ה־CLI ב־commit המקובע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [קריאות אוספים ואיטרטור הסמנים ב־Rust ב־commit המקובע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [דוגמת Rust לשאילתת אוסף בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [שאילתות](/he/blockchain/queries.md)
- [חומר עזר לשאילתות](/he/reference/queries.md)
- [נקודות הקצה של אוספים ב־Torii](/he/reference/torii-endpoints.md#collection-queries)
- [אירועי זרם](/he/cookbook/stream-events.md)
- [JavaScript ו-TypeScript](/he/guide/tutorials/javascript.md)
