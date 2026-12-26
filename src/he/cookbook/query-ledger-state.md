---
translation_locale: he
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# תשאול מצב ספר החשבונות {#query-ledger-state}

## התוצאה {#outcome}

קראו דומיינים, חשבונות, נכסים, NFT ועסקאות עם מסננים, מיון, בחירת שדות ועימוד. תשתמשו באותה שפת שאילתות דרך HTTP, ב-CLI וב-Rust, ותקראו רשומות בודדות בשאילתה חתומה.

## דרישות מוקדמות {#prerequisites}

- `curl`, `jq`, Node.js 24 וה-CLI הנוכחי `iroha`.
- גישה לקריאה בלבד ל-Taira.
- לדוגמאות של ה-CLI ושל Rust, תצורת לקוח ל-Taira או ל[רשת מקומית](/he/get-started/launch-iroha.md) שנוצרה בכלי.
- לדוגמה ב-Rust, פרויקט שמקובע לאותה גרסת קוד של Iroha כמו רשת היעד.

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

### 2. סינון ועבודה באצוות עם ה-CLI {#_2-filter-and-batch-with-the-cli}

פקודות ה-`list` של ה-CLI מקבלות את אותן בקרות כאפשרויות:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

מסננים תומכים ב-`=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` ו-`is null`, בשילוב עם `and`, `or` ו-`not`. מחרוזות נכתבות במירכאות כפולות.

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

### 5. קריאת רשומה אחת בשאילתה חתומה {#_5-read-one-record-with-a-signed-query}

פקודות כגון `account get` ו-`ledger asset get` שולחות שאילתה חתומה לרשומה אחת. `ledger query stdin` שולחת כל שאילתה נתמכת כ-JSON, למשל את פרמטרי הרשת:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

החתימה מאפשרת לרשת להחזיר נתונים שרק החשבון שלכם רשאי לקרוא. [חומר העזר לשאילתות](/he/reference/queries.md) מפרט את סוגי השאילתות.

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
- `signed_query_shape_not_admitted` פירושה ששאילתה חתומה ביקשה רשימה. השתמשו במקום זאת בפקודה של אוסף. שאילתות חתומות מקבלות סוגים של רשומה יחידה וכמה רשימות מלאות של מזהים.
- `query_scan_limit_exceeded` פירושה שהשאילתה קוראת יותר מדי שורות. הוסיפו מסנן `id` או הסירו את `include_total`.
- צומת ציבורי מחזיר רק נתונים ציבוריים לבקשה לא חתומה. שורה חסרה יכולה לנבוע מכלל נראות, ולא מאובייקט שאינו קיים.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [המפרט של שאילתות אוסף בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [ה-JSON של שאילתות חתומות בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [דוגמת Rust לשאילתת אוסף בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [שאילתות](/he/blockchain/queries.md)
- [חומר עזר לשאילתות](/he/reference/queries.md)
- [JavaScript ו-TypeScript](/he/guide/tutorials/javascript.md)
