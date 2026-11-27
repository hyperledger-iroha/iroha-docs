---
translation_locale: ur
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# استفسار شدہ لیجر حالت {#query-ledger-state}

## نتیجہ {#outcome}

Taira کے JSON وسائل پڑھیں اور ان کی پروجیکشن کریں، پھر HTTP پر، CLI سے اور SDKs سے Torii مجموعہ استفسارات کو فلٹرز، ترتیب، سرور سائیڈ پروجیکشن، مجموعی حسابات، صفحے کی حدوں اور غیر شفاف `next_cursor` تسلسل کے ساتھ استعمال کریں۔ آپ ٹرانزیکشن کی تاریخ اور Explorer فیڈز میں بھی صفحہ بہ صفحہ گزریں گے، اور فہرستوں کے لیے دستخط شدہ ٹائپ شدہ استفسارات استعمال نہیں کریں گے، کیونکہ وہ فہرستوں کو فلٹر، ترتیب یا پروجیکٹ نہیں کرتے۔

## لازمی شرائط {#prerequisites}

- `curl` ، `jq`، Node.js 24، اور موجودہ `iroha` CLI.
- Taira تک رسائی صرف پڑھنے کے لئے۔
- CLI مثالوں کے لئے، Taira یا کسی پیدا کردہ مقامی نیٹ ورک کے لئے کلائنٹ ترتیب۔
- Rust مثال کے لئے، ہدف نیٹ ورک کے طور پر ایک ہی Iroha ماخذ کی نظر ثانی پر منسلک ایک منصوبہ.
- SDK مثالوں کے لیے، اسی نظرثانی سے `@iroha/iroha-js` یا `iroha_python`۔

## قدم {#steps}

### Taira عوامی وسائل کے ذریعے صفحہ {#_1-page-through-a-public-taira-resource}

وسائل کے راستے ڈیش بورڈ اور دھواں کی جانچ پڑتال کے لئے مفید ہیں۔ JSON کے لئے پوچھیں ، ہر صفحے کو منسلک کریں ، اور جواب چیک کرنے کے بعد صرف ان شعبوں کو پروجیکٹ کریں جن کی درخواست کی ضرورت ہے۔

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

یہ HTTP سطح `limit` اور ایک غیر شفاف `next_cursor` کے ذریعے صفحہ بندی کرتی ہے؛ اسے بغیر تبدیلی کے `cursor` کے طور پر واپس بھیجیں جب تک کہ یہ `null` نہ ہو جائے۔ `total` صرف اس وقت ظاہر ہوتا ہے جب آپ `include_total=true` کی درخواست کریں، جس کے لیے پورا اسکین کرنا پڑتا ہے۔

### CLI کے ساتھ ایک مجموعہ فلٹر کریں {#_2-filter-a-collection-with-the-cli}

CLI فلٹر، پروجیکشن اور صفحے کا سائز مجموعہ کے اینڈ پوائنٹ کو بھیجتا ہے اور ایک صفحہ، `{items, next_cursor}`، پرنٹ کرتا ہے۔ `next_cursor` کے `null` ہونے تک اس کی پیروی کرنے کے لیے `--all` شامل کریں۔

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

صفحہ بندی سے پہلے فلٹرنگ ہوتی ہے۔ ہر مجموعہ صرف اپنے فیلڈز قبول کرتا ہے؛ نامعلوم فیلڈ کچھ بھی میچ نہ کرنے کے بجائے `invalid_filter` واپس کرتا ہے۔

فلٹرز SQL کی `WHERE` شق کی طرح لکھے جاتے ہیں:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

موازنے `=`، `!=`، `<`، `<=`، `>`، `>=`، `in [...]` اور `not in [...]` ہیں؛ `exists(field)`، `field is null` اور `field is not null` موجودگی کی جانچ کرتے ہیں۔ انہیں `and`، `or`، `not` اور قوسین کے ساتھ ملائیں۔ `metadata.<key>` میٹا ڈیٹا کے ایک اندراج کی نشاندہی کرتا ہے؛ راستے کے ایسے حصے کو جو شناخت کنندہ نہ ہو، جیسے `display-name`، بیک ٹکس میں بند کریں۔ اعشاریے عین ہوتے ہیں، اس لیے `10.5` اور `"10.5"` ایک ہی لفظی قدر ہیں۔ `!=` اور `not in` ان قطاروں سے بھی میل کھاتے ہیں جن میں وہ فیلڈ موجود نہ ہو۔

ہر مجموعہ `list` کمانڈ، بشمول `ledger asset list`، `tx list` اور `explorer` کمانڈز، ایک جیسے فلیگز لیتی ہے: `--filter` (متبادل نام `--where`)، `--sort`، `--select`، `--limit`، `--cursor`، `--all` اور `--include-total`۔ `-o jsonl` کے ساتھ، `--all` صفحات آتے ہی ہر سطر میں ایک قطار پرنٹ کرتا ہے:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### ایک مستحکم میٹا ڈیٹا کلید کے مطابق ترتیب دیں۔ {#_3-sort-by-a-stable-metadata-key}

مجموعہ کی ترتیب کی کلیدیں اعلان شدہ فیلڈز اور `metadata.<key>` قبول کرتی ہیں؛ نزولی ترتیب کے لیے کلید سے پہلے `-` لگائیں۔ صعودی ترتیب میں کلید کے بغیر قطاریں پہلے آتی ہیں اور برابری کی صورت میں قطار کی شناخت کے مطابق ترتیب ہوتی ہے، لہذا مجموعہ میں مستقل طور پر آباد کردہ کلید کا استعمال کریں۔

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` سرور سائیڈ پروجیکشن ہے: `--select id,metadata` صرف وہی فیلڈز واپس کرتا ہے، اور نامعلوم فیلڈ `invalid_select` واپس کرتا ہے۔ ہر منتخب فیلڈ مکمل قطار سے اپنا JSON راستہ برقرار رکھتا ہے، اس لیے اثاثوں کی تعریفوں پر `select=id,alias_binding.status` سے `{"id": …, "alias_binding": {"status": …}}` ملتا ہے، اور جس فیلڈ سے قطار خالی ہو اس کے لیے `null`۔ دستخط شدہ ٹائپ شدہ استفسارات ہمیشہ مکمل آئٹمز واپس کرتے ہیں، اس لیے ان کے نتائج کی پروجیکشن کلائنٹ کی طرف `jq` یا JavaScript سے کریں، جیسا کہ اوپر دکھایا گیا ہے۔

### Rust تکرار کرنے والے کو غیر شفاف کرسرز پر عمل کرنے دیں۔ {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` صفحے کا سائز مقرر کرتا ہے۔ `list` سے واپس آنے والا تکرار کنندہ موجودہ صفحہ استعمال ہو جانے کے بعد ہی سرور کے `next_cursor` کے ساتھ اگلے صفحے کی درخواست کرتا ہے، اور `take` منطقی نتیجے کو محدود کرتا ہے۔ یہاں `client` ایک `iroha::blocking::Client` ہے۔

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` ایک صفحہ اس کے `next_cursor` کے ساتھ واپس کرتا ہے۔ `iroha::collections` Torii کی مشترکہ استفساری زبان کو دوبارہ برآمد کرتا ہے، اس لیے `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` کی صورت میں بنایا گیا فلٹر بالکل اسی طرح رینڈر اور توثیق ہوتا ہے جس طرح Torii اسے پارس کرتا ہے۔ غیر ہم وقت `iroha::client::Client` میں یہی طریقے ہیں؛ اس کا `list` ایک اسٹریم واپس کرتا ہے جسے آپ `TryStreamExt::try_next` سے پڑھتے ہیں۔

`next_cursor` ایک غیر شفاف کی سیٹ پوزیشن ہے جو اپنے مجموعے، راستے، فلٹر، ترتیب اور مجموعی حساب سے بندھی ہوتی ہے۔ اسے کبھی پارس یا خود تیار نہ کریں، اور کسی مختلف فلٹر یا ترتیب کے ساتھ دوبارہ استعمال نہ کریں؛ Torii اسے `invalid_cursor` کے ساتھ مسترد کرتا ہے۔ `limit`، `select` اور `include_total` صفحات کے درمیان بدل سکتے ہیں۔ صفحات کے درمیان شامل یا حذف کی گئی قطاریں کبھی بعد کے صفحے میں غیر متعلقہ قطاروں کو دہراتی یا چھوڑتی نہیں ہیں۔

### 5. JSON استفسار بھیجیں اور قطاروں کا مجموعی حساب کریں {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` یہی کنٹرولز ایک JSON آبجیکٹ کی صورت میں لیتا ہے۔ اس کا `filter` وہ JSON شکل بھی استعمال کر سکتا ہے جو پروگرام بناتے ہیں: `op` (`and`، `or`، `not`، `eq`، `ne`، `lt`، `lte`، `gt`، `gte`، `in`، `nin`، `exists` یا `is_null`) اور `args` والے نوڈز۔ JSON شکل میں اعشاریے `"10.5"` جیسی عین اسٹرنگز ہوتے ہیں۔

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

صرف `POST` `aggregate` قبول کرتا ہے، جو فلٹر شدہ قطاروں کو گروپ کرتا ہے اور `select` کے ساتھ ملایا نہیں جا سکتا۔ `having` گروپس کو فلٹر کرتا ہے، اور `sort` گروپ فیلڈز اور میٹرک کے متبادل ناموں کو استعمال کر سکتا ہے:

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

فنکشنز `count`، `sum`، `min`، `max`، `avg` اور `distinct_count` ہیں۔ ایک مجموعی حساب زیادہ سے زیادہ 8 `group_by` فیلڈز اور 16 میٹرکس لیتا ہے۔ مجموعی حسابات اور `include_total` مکمل مماثل مجموعے کو اسکین کرتے ہیں، اس لیے انہیں صرف ضرورت کے وقت طلب کریں۔ `total` اور `count` عین ہوتے ہیں؛ `avg` چھ اعشاری مقامات یا مجموعے کے پیمانے، جو بھی زیادہ ہو، پر صفر کی جانب گول ہوتا ہے۔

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

Explorer فیڈز `filter`، `select`، `limit` اور `cursor` کے ساتھ `GET /v1/explorer/{collection}` اور `POST /v1/explorer/{collection}/query` استعمال کرتی ہیں۔ فیڈز `accounts`، `domains`، `asset-definitions`، `assets`، `nfts`، `rwas`، `blocks`، `transactions`، `transactions/latest`، `instructions` اور `instructions/latest` ہیں۔ یہ سرور کی ایک مقررہ ترتیب رکھتی ہیں، حسبِ منشا ترتیب، `include_total=true` اور مجموعی حساب کو مسترد کرتی ہیں، اور بطور طے شدہ ہر صفحے میں 25 قطاریں اور زیادہ سے زیادہ 100 قطاریں دیتی ہیں۔ فلٹر شدہ صفحہ تسلسل کے ساتھ خالی ہو سکتا ہے، اور کرسر مکمل فلٹر اور کال کرنے والے کی مرئیت سے بندھا ہوتا ہے۔

رکنیت کے سلیکٹرز، جیسے اکاؤنٹس پر `domain`، صرف فلٹر کے لیے ہیں اور بیرونی عطفی شرط میں ایک اسٹرنگ مساوات لیتے ہیں:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[اینڈ پوائنٹ کا حوالہ](/ur/reference/torii-endpoints.md#collection-queries) ہر فیڈ کے رکنیت سلیکٹرز درج کرتا ہے۔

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

عین مطابق ڈومین فلٹر کو صرف `universal.universal` واپس کرنا چاہئے۔ نتیجہ کی تصدیق کریں اس کے بجائے صرف کامیاب CLI آؤٹ پٹ گننے کے بجائے:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

صفحہ بند ایپلی کیشن استفسارات کے لئے یہ بھی ٹیسٹ کریں کہ IDs صفحات میں دہرائے نہیں جاتے، مطلوبہ منطقی حد کبھی تجاوز نہیں کی جاتی، اور مسترد شدہ کرسر ایک دستاویزی چیک پوائنٹ سے دوبارہ شروع ہوتا ہے۔

## خرابی کا سراغ لگانا {#troubleshooting}

- ایک واحد استفسار متكرر فلٹر ، ترتیب ، صفحہ بندی ، یا حصول پیرامیٹرز کو قبول نہیں کرتا ہے۔ جب ان کنٹرولز کی ضرورت ہو تو اس سے متعلق فہرست استفسار کا استعمال کریں۔
- `limit` صفحے کا سائز ہے، کل نتیجہ نہیں: کم از کم 1 اور زیادہ سے زیادہ نوڈ کا `torii.app_api_max_list_limit` (ڈیفالٹ 500)؛ Torii کا ڈیفالٹ 100 ہے۔ مزید پڑھنے کے لیے `next_cursor`، `--all` یا SDK تکرار کنندہ کی پیروی کریں۔
- `invalid_cursor` کا مطلب ہے کہ کرسر غلط ساخت کا ہے یا کسی مختلف مجموعے، راستے، فلٹر، ترتیب یا مجموعی حساب سے تعلق رکھتا ہے۔ استفسار دوبارہ شروع کریں؛ غیر شفاف قدر کی مرمت کی کوشش نہ کریں۔
- ایک انتخابی فلٹر ایسا مختصر یا خالی صفحہ واپس کر سکتا ہے جس کا `next_cursor` null نہ ہو۔ جب تک یہ `null` نہ ہو جائے، اس کی پیروی جاری رکھیں۔
- `--filter` اور HTTP `filter` پیرامیٹر Torii کی متنی گرامر لیتے ہیں، جیسے `id = "universal.universal"` یا `exists(metadata.tier)`۔ JSON شرطیہ آبجیکٹ فلٹر متن نہیں ہے اور غلط `filter` کے طور پر ناکام ہوتا ہے؛ صرف `POST …/query` کا باڈی JSON شکل قبول کرتا ہے۔
- `(column 17)` جیسی پوزیشن کے ساتھ `invalid_filter` نحوی غلطی کی نشاندہی کرتا ہے۔ `&&`، `||` اور `!` کے بجائے `and`، `or` اور `not` استعمال کریں، متنی اقدار کو واوین میں رکھیں، اور `display-name` جیسے راستے کے حصوں کو بیک ٹکس میں بند کریں۔
- نامعلوم مجموعہ فیلڈ کے لیے `details.expected` قبول شدہ فیلڈز درج کرتا ہے، اور `details.hint`، جب موجود ہو، ملتا جلتا نام یا `metadata.<key>` راستہ تجویز کرتا ہے۔ نامعلوم پیرامیٹر یا باڈی رکن کے لیے `invalid_query` قبول شدہ نام درج کرتا ہے۔ CLI یہ اشارے پرنٹ کرتا ہے اور غلط فلیگز اور Torii کی `invalid_*` تردیدوں پر اسٹیٹس `4` کے ساتھ ختم ہوتا ہے۔
- `query_scan_limit_exceeded` قطار، گروپ اور منفرد قدر کی حدوں، اور ان تاریخی اسکینز کا احاطہ کرتا ہے جو محفوظ تسلسل پیدا نہیں کر سکتے۔ فلٹر کو محدود کریں، مثلاً تاریخی مجموعوں پر `block_height` کی حدوں کے ساتھ۔ `query_capacity_exceeded` کا مطلب ہو سکتا ہے کہ پڑھائی نے اپنے منظور شدہ بائٹ بجٹ سے تجاوز کیا؛ چھوٹا صفحہ یا زیادہ منتخب استفسار استعمال کریں۔
- قطاروں میں نئے فیلڈز شامل ہو سکتے ہیں؛ جو فیلڈز آپ کا کلائنٹ نہیں جانتا انہیں نظر انداز کریں۔
- وسیع لامحدود استفسارات نیٹ ورک نوڈ کے کام اور کلائنٹ میموری کو بڑھاتے ہیں۔ صارف کے لئے مناسب منطقی حد اور صفحے کا سائز مقرر کریں۔
- دستخط شدہ `/v1/query` فہرست سازی کا API نہیں ہے۔ یہ واحد استفسارات اور چند غیر فلٹر شدہ تکرار پذیر آغاز قبول کرتا ہے، اور دوسروں، جیسے `FindDomains` یا `FindAssetDefinitions`، کو `signed_query_shape_not_admitted` کے ساتھ مسترد کرتا ہے۔ مجموعہ اینڈ پوائنٹس، CLI `list` کمانڈز اور SDK مجموعہ ریڈرز ایک ہی فلٹر، ترتیب اور کرسر گرامر استعمال کرتے ہیں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [مقررہ commit پر Torii مجموعہ استفسار معاہدہ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [مقررہ کمٹ پر مشترکہ استفساری زبان](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [مقررہ کمٹ پر CLI مجموعہ فلیگز](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [مقررہ commit پر Rust مجموعہ پڑھائی اور کرسر تکرار کنندہ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [مقررہ commit پر دستخط شدہ استفسار کا داخلہ](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [استفسارات](/ur/blockchain/queries.md)
- [استفسار کا حوالہ](/ur/reference/queries.md)
- [Torii مجموعہ اینڈ پوائنٹس](/ur/reference/torii-endpoints.md#collection-queries)
- [سٹریم واقعات](/ur/cookbook/stream-events.md)
- [JavaScript اور TypeScript](/ur/guide/tutorials/javascript.md)
