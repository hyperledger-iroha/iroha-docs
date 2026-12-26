---
translation_locale: ur
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# لیجر کی حالت کی کوئری کریں {#query-ledger-state}

## نتیجہ {#outcome}

ڈومینز، اکاؤنٹس، اثاثے، NFT اور ٹرانزیکشنز کو فلٹرز، ترتیب، فیلڈز کے انتخاب اور صفحہ بندی کے ساتھ پڑھیں۔ آپ یہی کوئری زبان HTTP پر، CLI میں اور Rust میں استعمال کریں گے، اور دستخط شدہ کوئری سے ایک ایک ریکارڈ پڑھیں گے۔

## پیشگی ضروریات {#prerequisites}

- `curl`، `jq`، Node.js 24، اور موجودہ `iroha` CLI۔
- Taira تک صرف پڑھنے کی رسائی۔
- CLI اور Rust کی مثالوں کے لیے Taira یا تیار کردہ [مقامی نیٹ ورک](/ur/get-started/launch-iroha.md) کی کلائنٹ کنفیگریشن۔
- Rust کی مثال کے لیے ایسا پروجیکٹ جو Iroha کے اسی سورس ریویژن پر پن ہو جو ہدف نیٹ ورک کا ہے۔

## مراحل {#steps}

### 1. Taira کے عوامی وسیلے کو صفحہ بہ صفحہ پڑھیں {#_1-page-through-a-public-taira-resource}

ہر مجموعہ یہی کنٹرولز قبول کرتا ہے:

| کنٹرول | مثال | مطلب |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | وہ سطریں جو رکھنی ہیں، SQL کی `WHERE` شق کی طرح لکھی ہوئی |
| `sort` | `-quantity,id` | ترتیب کی کلیدیں؛ `-` کا مطلب نزولی ترتیب ہے |
| `select` | `id,name` | واپس کیے جانے والے فیلڈز |
| `limit` | `50` | فی صفحہ سطریں؛ ڈیفالٹ 100 ہے، اور نوڈز ڈیفالٹ طور پر 500 تک کی اجازت دیتے ہیں |
| `cursor` | پچھلا `next_cursor` | ایک صفحے کے بعد سے جاری رکھیں |
| `include_total` | `true` | مطابقت رکھنے والی سطروں کی عین تعداد بھی واپس کریں |

صفحے میں `items` اور `next_cursor` ہوتے ہیں۔ `next_cursor` کے `null` ہونے تک صفحات پڑھیں۔ کوئی صفحہ چھوٹا یا بالکل خالی بھی ہو سکتا ہے اور پھر بھی اس میں کرسر ہو سکتا ہے۔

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

کل تعداد کے لیے مکمل اسکین کرنا پڑتا ہے، اس لیے اسے صرف اس وقت مانگیں جب آپ اسے دکھاتے ہوں۔

لمبے فلٹرز `POST` باڈی میں بہتر رہتے ہیں۔ `POST` سطروں کے گروپ بھی بنا سکتا ہے اور ہر گروپ کے مجموعے نکال سکتا ہے۔ یہ ہر مالک کے ڈومینز گنتا ہے:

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

### 2. CLI سے فلٹر اور بیچ کریں {#_2-filter-and-batch-with-the-cli}

CLI کی `list` کمانڈز یہی کنٹرولز آپشنز کی شکل میں لیتی ہیں:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

فلٹرز ان آپریٹرز کو سپورٹ کرتے ہیں: `=`، `!=`، `<`، `<=`، `>`، `>=`، `in [...]`، `exists(...)` اور `is null`، جنہیں `and`، `or` اور `not` سے ملایا جا سکتا ہے۔ اسٹرنگز ڈبل کوٹس میں لکھی جاتی ہیں۔

`--all` ہر کرسر کے ساتھ آگے بڑھتا ہے۔ `-o jsonl` کے ساتھ یہ صفحات آتے ہی فی سطر ایک ریکارڈ دکھاتا ہے:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. میٹا ڈیٹا سے فلٹر کریں اور فیلڈز منتخب کریں {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` میٹا ڈیٹا کے ایک اندراج کی نشاندہی کرتا ہے۔ اس پر فلٹر کریں، اس سے ترتیب دیں، یا اسے واپس مانگیں۔ جو کلید سادہ آئیڈینٹیفائر نہ ہو، اسے بیک ٹکس میں رکھیں:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

### 4. Rust سے صفحہ بندی کریں {#_4-page-from-rust}

Rust کلائنٹ یہی کوئری ٹائپ شدہ حصوں سے بناتا ہے۔ `list_page` ایک صفحہ پڑھتا ہے، اور `list` ایک اِٹریٹر واپس کرتا ہے جو ضرورت پڑنے پر مزید صفحات حاصل کرتا ہے:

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

### 5. دستخط شدہ کوئری سے ایک ریکارڈ پڑھیں {#_5-read-one-record-with-a-signed-query}

`account get` اور `ledger asset get` جیسی کمانڈز ایک ریکارڈ کے لیے دستخط شدہ کوئری بھیجتی ہیں۔ `ledger query stdin` ہر سپورٹ شدہ کوئری JSON کی شکل میں بھیجتا ہے، مثلاً نیٹ ورک کے پیرامیٹرز:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

دستخط کی وجہ سے نیٹ ورک وہ ڈیٹا بھی واپس کر سکتا ہے جسے صرف آپ کا اکاؤنٹ پڑھ سکتا ہے۔ [کوئریز کا حوالہ](/ur/reference/queries.md) میں کوئری کی اقسام درج ہیں۔

## تصدیق کریں {#verify}

ڈومین کے عین فلٹر کو صرف `universal.universal` واپس کرنا چاہیے۔ صرف CLI کے کامیابی سے ختم ہونے کو کافی نہ سمجھیں، بلکہ نتیجے کی تصدیق کریں:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

صفحہ بند ایپلیکیشن کوئریز کے لیے یہ بھی آزمائیں کہ آئی ڈیز مختلف صفحات پر نہیں دہرائی جاتیں، اور `next_cursor` کے `null` ہونے پر آپ کا کوڈ رک جاتا ہے۔

## مسائل کا حل {#troubleshooting}

- `400 invalid_query` قبول کیے جانے والے پیرامیٹرز کے نام درج کرتا ہے۔ ہر کنٹرول صرف ایک بار آ سکتا ہے۔
- `400 invalid_filter` نحوی غلطی کا کالم بتاتا ہے، یا فیلڈ نامعلوم ہو تو قریب ترین فیلڈ کا نام۔ شیل میں پورا فلٹر سنگل کوٹس میں رکھیں۔
- `400 invalid_cursor` کا مطلب ہے کہ صفحات کے درمیان فلٹر، ترتیب یا پاتھ بدل گیا۔ پہلے صفحے سے دوبارہ شروع کریں۔ `limit` اور `select` بدل سکتے ہیں۔
- `signed_query_shape_not_admitted` کا مطلب ہے کہ دستخط شدہ کوئری نے فہرست مانگی۔ اس کے بجائے مجموعے کی کمانڈ استعمال کریں۔ دستخط شدہ کوئریز ایک ریکارڈ والی اقسام اور آئی ڈیز کی چند مکمل فہرستیں قبول کرتی ہیں۔
- `query_scan_limit_exceeded` کا مطلب ہے کہ کوئری بہت زیادہ سطریں پڑھتی ہے۔ `id` فلٹر شامل کریں یا `include_total` ہٹا دیں۔
- عوامی نوڈ بغیر دستخط کی درخواست پر صرف عوامی ڈیٹا واپس کرتا ہے۔ سطر کا نہ ملنا مرئیت کے اصول کی وجہ سے ہو سکتا ہے، ضروری نہیں کہ آبجیکٹ موجود نہ ہو۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر مجموعوں کی کوئری کی تصریح](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [پن شدہ کمٹ پر دستخط شدہ کوئری کا JSON](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [پن شدہ کمٹ پر Rust میں مجموعے کی کوئری کی مثال](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [کوئریز](/ur/blockchain/queries.md)
- [کوئریز کا حوالہ](/ur/reference/queries.md)
- [JavaScript اور TypeScript](/ur/guide/tutorials/javascript.md)
