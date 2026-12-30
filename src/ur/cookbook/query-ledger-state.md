---
translation_locale: ur
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# لیجر کی حالت کی کوئری کریں {#query-ledger-state}

## نتیجہ {#outcome}

ڈومینز، اکاؤنٹس، اثاثے، NFT اور ٹرانزیکشنز کو فلٹرز، ترتیب، فیلڈز کے انتخاب اور صفحہ بندی کے ساتھ پڑھیں۔ آپ یہی کوئری زبان HTTP پر، CLI میں اور Rust میں استعمال کریں گے، اور دستخط شدہ کوئری سے ایک ایک ریکارڈ پڑھیں گے۔

## پیشگی ضروریات {#prerequisites}

- `curl`، `jq`، Node.js 24، اور موجودہ `iroha` CLI۔
- Taira تک صرف پڑھنے کی رسائی۔
- CLI اور Rust کی مثالوں کے لیے Taira یا تیار کردہ [مقامی نیٹ ورک](/ur/get-started/launch-iroha.md) کی کلائنٹ کنفیگریشن۔
- Rust کی مثال کے لیے ایسا پروجیکٹ جو Iroha کے اسی سورس ریویژن پر پن ہو جو ہدف نیٹ ورک کا ہے۔
- SDK مثالوں کے لیے، اسی نظرثانی سے `@iroha/iroha-js` یا `iroha_python`۔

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

فنکشنز `count`، `sum`، `min`، `max`، `avg` اور `distinct_count` ہیں۔ ایک مجموعی حساب زیادہ سے زیادہ 8 `group_by` فیلڈز اور 16 میٹرکس لیتا ہے۔ مجموعی حسابات اور `include_total` مکمل مماثل مجموعے کو اسکین کرتے ہیں، اس لیے انہیں صرف ضرورت کے وقت طلب کریں۔ `total` اور `count` عین ہوتے ہیں؛ `avg` چھ اعشاری مقامات یا مجموعے کے پیمانے، جو بھی زیادہ ہو، پر صفر کی جانب گول ہوتا ہے۔

`POST …/query` یہی کنٹرولز ایک JSON آبجیکٹ کی صورت میں لیتا ہے۔ اس کا `filter` وہ JSON شکل بھی استعمال کر سکتا ہے جو پروگرام بناتے ہیں: `op` (`and`، `or`، `not`، `eq`، `ne`، `lt`، `lte`، `gt`، `gte`، `in`، `nin`، `exists` یا `is_null`) اور `args` والے نوڈز۔ JSON شکل میں اعشاریے `"10.5"` جیسی عین اسٹرنگز ہوتے ہیں۔

### 2. CLI سے فلٹر اور بیچ کریں {#_2-filter-and-batch-with-the-cli}

CLI کی `list` کمانڈز یہی کنٹرولز آپشنز کی شکل میں لیتی ہیں:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

موازنے `=`، `!=`، `<`، `<=`، `>`، `>=`، `in [...]` اور `not in [...]` ہیں؛ `exists(field)`، `field is null` اور `field is not null` موجودگی کی جانچ کرتے ہیں۔ انہیں `and`، `or`، `not` اور قوسین کے ساتھ ملائیں۔ `metadata.<key>` میٹا ڈیٹا کے ایک اندراج کی نشاندہی کرتا ہے؛ راستے کے ایسے حصے کو جو شناخت کنندہ نہ ہو، جیسے `display-name`، بیک ٹکس میں بند کریں۔ اعشاریے عین ہوتے ہیں، اس لیے `10.5` اور `"10.5"` ایک ہی لفظی قدر ہیں۔ `!=` اور `not in` ان قطاروں سے بھی میل کھاتے ہیں جن میں وہ فیلڈ موجود نہ ہو۔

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

مجموعہ کی ترتیب کی کلیدیں اعلان شدہ فیلڈز اور `metadata.<key>` قبول کرتی ہیں؛ نزولی ترتیب کے لیے کلید سے پہلے `-` لگائیں۔ صعودی ترتیب میں کلید کے بغیر قطاریں پہلے آتی ہیں اور برابری کی صورت میں قطار کی شناخت کے مطابق ترتیب ہوتی ہے، لہذا مجموعہ میں مستقل طور پر آباد کردہ کلید کا استعمال کریں۔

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

`next_cursor` ایک غیر شفاف کی سیٹ پوزیشن ہے جو اپنے مجموعے، راستے، فلٹر، ترتیب اور مجموعی حساب سے بندھی ہوتی ہے۔ اسے کبھی پارس یا خود تیار نہ کریں، اور کسی مختلف فلٹر یا ترتیب کے ساتھ دوبارہ استعمال نہ کریں؛ Torii اسے `invalid_cursor` کے ساتھ مسترد کرتا ہے۔ `limit`، `select` اور `include_total` صفحات کے درمیان بدل سکتے ہیں۔ صفحات کے درمیان شامل یا حذف کی گئی قطاریں کبھی بعد کے صفحے میں غیر متعلقہ قطاروں کو دہراتی یا چھوڑتی نہیں ہیں۔

### 5. دستخط شدہ کوئری سے ایک ریکارڈ پڑھیں {#_5-read-one-record-with-a-signed-query}

`account get` اور `ledger asset get` جیسی کمانڈز ایک ریکارڈ کے لیے دستخط شدہ کوئری بھیجتی ہیں۔ `ledger query stdin` ہر سپورٹ شدہ کوئری JSON کی شکل میں بھیجتا ہے، مثلاً نیٹ ورک کے پیرامیٹرز:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

دستخط کی وجہ سے نیٹ ورک وہ ڈیٹا بھی واپس کر سکتا ہے جسے صرف آپ کا اکاؤنٹ پڑھ سکتا ہے۔ [کوئریز کا حوالہ](/ur/reference/queries.md) میں کوئری کی اقسام درج ہیں۔

### 6. ٹرانزیکشن کی تاریخ میں صفحہ بہ صفحہ گزریں {#_6-page-through-transaction-history}

ٹرانزیکشنز (`POST /v1/transactions/query`)، اکاؤنٹ کی ٹرانزیکشنز (`/v1/accounts/{account_id}/transactions`)، اکاؤنٹ کی نقل و حرکت (`/v1/accounts/{account_id}/history`)، معاہدے کی سرگرمی (`/v1/contracts/activity`) اور معاہدے کے واقعات (`/v1/contracts/events`) تاریخی مجموعے ہیں۔ قطاریں سب سے نئی پہلے آتی ہیں اور کرسر بلاک کوآرڈینیٹس رکھتا ہے، اس لیے صفحہ بندی کے دوران کمٹ ہونے والی ٹرانزیکشنز بعد کے صفحات کو کبھی نہیں سرکاتیں۔ تاریخی مجموعے حسبِ منشا ترتیب، `include_total=true` اور مجموعی حساب کو مسترد کرتے ہیں۔ فلٹر کے اعلیٰ سطحی `and` میں `block_height` کی نچلی حد اسکین کو جلد ختم کر دیتی ہے:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

ہر صفحے کا اسکین بجٹ محدود ہوتا ہے، اس لیے ایک منتخب فلٹر `next_cursor` کے ساتھ مختصر یا خالی صفحہ واپس کر سکتا ہے؛ اس کی پیروی کرتے رہیں یہاں تک کہ وہ `null` ہو جائے۔ اگر اسکین محفوظ تسلسل جاری کرنے سے پہلے اپنا بجٹ ختم کر دے تو درخواست `query_scan_limit_exceeded` کے ساتھ ناکام ہو جاتی ہے۔

ٹرانزیکشن کی قطاروں میں `block_height` اور `block_index` ہوتے ہیں۔ فہرست والا فیلڈ اس وقت میل کھاتا ہے جب اس کا کوئی بھی عنصر میل کھائے، اس لیے `asset_definition_ids = "<DEFINITION_ID>"` ان ٹرانزیکشنز کو رکھتا ہے جن کی واضح ہدایات، بشمول ملٹی سگ تجویز کے اندر کی ہدایات، اس تعریف کا حوالہ دیتی ہیں۔ معاہدہ کالز کے اثاثہ اثرات اس فیلڈ میں شامل نہیں ہوتے۔ اکاؤنٹ کی نقل و حرکت میں `movement_index` شامل ہوتا ہے، اس لیے ایک ٹرانزیکشن کی کئی نقل و حرکتیں الگ الگ صفحہ بند ہوتی ہیں، اور ان میں فلٹرنگ کے لیے `asset_id` اور `asset_definition_id` ہوتے ہیں۔ معاہدے کے واقعات `block_height`، `output_index` اور `emission_index` کی ترتیب میں ہوتے ہیں۔

### 7. Explorer فیڈز پڑھیں {#_7-read-explorer-feeds}

Explorer فیڈز `filter`، `select`، `limit` اور `cursor` کے ساتھ `GET /v1/explorer/{collection}` اور `POST /v1/explorer/{collection}/query` استعمال کرتی ہیں۔ فیڈز `accounts`، `domains`، `asset-definitions`، `assets`، `nfts`، `rwas`، `blocks`، `transactions`، `transactions/latest`، `instructions` اور `instructions/latest` ہیں۔ یہ سرور کی ایک مقررہ ترتیب رکھتی ہیں، حسبِ منشا ترتیب، `include_total=true` اور مجموعی حساب کو مسترد کرتی ہیں، اور بطور طے شدہ ہر صفحے میں 25 قطاریں اور زیادہ سے زیادہ 100 قطاریں، یا `blocks` کے لیے 1,000 قطاریں، دیتی ہیں۔ فلٹر شدہ صفحہ تسلسل کے ساتھ خالی ہو سکتا ہے، اور کرسر مکمل فلٹر اور کال کرنے والے کی مرئیت سے بندھا ہوتا ہے۔

رکنیت کے سلیکٹرز، جیسے اکاؤنٹس پر `domain`، صرف فلٹر کے لیے ہیں اور بیرونی عطفی شرط میں ایک اسٹرنگ مساوات لیتے ہیں:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[اینڈ پوائنٹ کا حوالہ](/ur/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) ہر فیڈ کے رکنیت سلیکٹرز درج کرتا ہے۔

### 8. SDK سے اجازتیں، رکنیتیں اور مینی فیسٹ پڑھیں {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

مؤثر اجازت کی قطاروں میں `name` اور `payload` ہوتے ہیں، جن میں رولز سے وراثت میں ملنے والی اجازتیں بھی شامل ہیں۔ رکنیت کے منصوبوں میں `id`، `provider`، `billing` اور `pricing` ہوتے ہیں؛ رکنیتیں سادہ قطاریں ہیں جن میں `id`، `owned_by`، چھوٹے حروف والا `status`، حالت کے فیلڈز، `invoice` اور `plan` ہوتے ہیں۔ UAID مینی فیسٹ ریکارڈز `items` میں ہوتے ہیں، جن کا دائرہ راستے میں موجود UAID طے کرتا ہے۔ JavaScript، Python، Swift، Kotlin اور C# SDKs مجموعوں کے لیے یکساں استفساری کنٹرولز، صفحہ اور کرسر ایٹریٹر فراہم کرتے ہیں۔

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
- `--filter` اور HTTP `filter` پیرامیٹر Torii کی متنی گرامر لیتے ہیں، جیسے `id = "universal.universal"` یا `exists(metadata.tier)`۔ JSON شرطیہ آبجیکٹ فلٹر متن نہیں ہے اور غلط `filter` کے طور پر ناکام ہوتا ہے؛ صرف `POST …/query` کا باڈی JSON شکل قبول کرتا ہے۔
- `signed_query_shape_not_admitted` کا مطلب ہے کہ دستخط شدہ کوئری نے فہرست مانگی۔ اس کے بجائے مجموعے کی کمانڈ استعمال کریں۔ دستخط شدہ کوئریز ایک ریکارڈ والی اقسام اور آئی ڈیز کی چند مکمل فہرستیں قبول کرتی ہیں۔
- `query_scan_limit_exceeded` قطار، گروپ اور منفرد قدر کی حدوں، اور ان تاریخی اسکینز کا احاطہ کرتا ہے جو محفوظ تسلسل پیدا نہیں کر سکتے۔ فلٹر کو محدود کریں، مثلاً تاریخی مجموعوں پر `block_height` کی حدوں کے ساتھ۔ `query_capacity_exceeded` کا مطلب ہو سکتا ہے کہ پڑھائی نے اپنے منظور شدہ بائٹ بجٹ سے تجاوز کیا؛ چھوٹا صفحہ یا زیادہ منتخب استفسار استعمال کریں۔
- قطاروں میں نئے فیلڈز شامل ہو سکتے ہیں؛ جو فیلڈز آپ کا کلائنٹ نہیں جانتا انہیں نظر انداز کریں۔
- عوامی نوڈ بغیر دستخط کی درخواست پر صرف عوامی ڈیٹا واپس کرتا ہے۔ سطر کا نہ ملنا مرئیت کے اصول کی وجہ سے ہو سکتا ہے، ضروری نہیں کہ آبجیکٹ موجود نہ ہو۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر مجموعوں کی کوئری کی تصریح](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [پن شدہ کمٹ پر دستخط شدہ کوئری کا JSON](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [مقررہ کمٹ پر مشترکہ استفساری زبان](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [مقررہ کمٹ پر CLI مجموعہ فلیگز](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [مقررہ commit پر Rust مجموعہ پڑھائی اور کرسر تکرار کنندہ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [پن شدہ کمٹ پر Rust میں مجموعے کی کوئری کی مثال](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [کوئریز](/ur/blockchain/queries.md)
- [کوئریز کا حوالہ](/ur/reference/queries.md)
- [Torii مجموعہ اینڈ پوائنٹس](/ur/reference/torii-endpoints.md#collection-queries)
- [سٹریم واقعات](/ur/cookbook/stream-events.md)
- [JavaScript اور TypeScript](/ur/guide/tutorials/javascript.md)
