---
translation_locale: ar
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# الاستعلام عن حالة دفتر الأستاذ {#query-ledger-state}

## النتيجة {#outcome}

اقرأ النطاقات والحسابات والأصول ورموز NFT والمعاملات باستخدام عوامل التصفية والفرز واختيار الحقول والتقسيم إلى صفحات. ستستخدم لغة الاستعلام نفسها عبر HTTP وفي CLI وفي Rust، وستقرأ سجلات مفردة باستعلام موقّع.

## المتطلبات المسبقة {#prerequisites}

- `curl` و`jq` وNode.js 24، والإصدار الحالي من CLI `iroha`.
- وصول إلى Taira للقراءة فقط.
- لأمثلة CLI وRust، إعدادات عميل لـ Taira أو لـ [شبكة محلية](/ar/get-started/launch-iroha.md) مولّدة.
- لمثال Rust، مشروع مثبّت على نسخة مصدر Iroha نفسها التي تستخدمها الشبكة المستهدفة.

## الخطوات {#steps}

### 1. تصفّح صفحات مورد عام على Taira {#_1-page-through-a-public-taira-resource}

تقبل كل مجموعة عناصر التحكم نفسها:

| عنصر التحكم | مثال | المعنى |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | الصفوف التي تبقى، مكتوبة مثل عبارة `WHERE` في SQL |
| `sort` | `-quantity,id` | مفاتيح الفرز؛ وتعني `-` الترتيب التنازلي |
| `select` | `id,name` | الحقول المطلوب إعادتها |
| `limit` | `50` | عدد الصفوف في الصفحة؛ القيمة الافتراضية 100 وتسمح العقد بما يصل إلى 500 افتراضيًا |
| `cursor` | قيمة `next_cursor` السابقة | المتابعة بعد صفحة |
| `include_total` | `true` | إعادة العدد الدقيق للصفوف المطابقة أيضًا |

تحتوي الصفحة على `items` و`next_cursor`. اقرأ الصفحات إلى أن تصبح قيمة `next_cursor` هي `null`. وقد تكون الصفحة قصيرة أو حتى فارغة ويبقى لها مؤشر.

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

يكلّف العدد الإجمالي فحصًا كاملًا، لذا لا تطلبه إلا عندما تعرضه.

عوامل التصفية الطويلة أنسب لمتن طلب `POST`. ويستطيع `POST` أيضًا تجميع الصفوف وحساب المجاميع لكل مجموعة. ويعدّ هذا المثال نطاقات كل مالك:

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

### 2. التصفية والمعالجة على دفعات باستخدام CLI {#_2-filter-and-batch-with-the-cli}

تأخذ أوامر `list` في CLI عناصر التحكم نفسها على هيئة خيارات:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

تدعم عوامل التصفية `=`، `!=`، `<`، `<=`، `>`، `>=`، `in [...]`، `exists(...)`، `is null`، ويمكن الجمع بينها باستخدام `and` و`or` و`not`. وتستخدم السلاسل النصية علامات تنصيص مزدوجة.

يتبع `--all` كل مؤشر. ومع `-o jsonl` يطبع صفًا واحدًا في كل سطر مع وصول الصفحات:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. التصفية حسب البيانات الوصفية واختيار الحقول {#_3-filter-by-metadata-and-select-fields}

يشير `metadata.<key>` إلى إدخال واحد في البيانات الوصفية. صفِّ به أو افرز حسبه أو اطلب إعادته. وضع المفتاح الذي ليس معرّفًا بسيطًا بين علامتي تنصيص مائلتين:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

### 4. قراءة الصفحات من Rust {#_4-page-from-rust}

يبني عميل Rust الاستعلام نفسه من أجزاء محددة الأنواع. وتقرأ `list_page` صفحة واحدة، وتعيد `list` مكرّرًا يجلب مزيدًا من الصفحات عند الحاجة إليها:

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

### 5. قراءة سجل واحد باستعلام موقّع {#_5-read-one-record-with-a-signed-query}

ترسل أوامر مثل `account get` و`ledger asset get` استعلامًا موقّعًا عن سجل واحد. ويرسل `ledger query stdin` أي استعلام مدعوم بصيغة JSON، مثل معلمات الشبكة:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

يتيح التوقيع للشبكة أن تعيد بيانات لا يجوز إلا لحسابك قراءتها. ويسرد [مرجع الاستعلامات](/ar/reference/queries.md) أنواع الاستعلامات.

## التحقق {#verify}

ينبغي أن يعيد عامل التصفية الدقيق للنطاق `universal.universal` فقط. تحقق من النتيجة ولا تكتفِ بخروج CLI بنجاح:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

لاستعلامات التطبيق المقسّمة إلى صفحات، اختبر أيضًا أن المعرّفات لا تتكرر بين الصفحات وأن شيفرتك تتوقف عندما تكون قيمة `next_cursor` هي `null`.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يسرد `400 invalid_query` أسماء المعلمات المقبولة. ولا يجوز أن يظهر كل عنصر تحكم إلا مرة واحدة.
- يعطي `400 invalid_filter` عمود الخطأ النحوي، أو أقرب اسم حقل عندما يكون الحقل غير معروف. وفي الصدفة، ضع عامل التصفية بأكمله بين علامتي تنصيص مفردتين.
- يعني `400 invalid_cursor` أن عامل التصفية أو الفرز أو المسار تغيّر بين الصفحات. ابدأ من جديد من الصفحة الأولى. ويجوز أن يتغير `limit` و`select`.
- يعني `signed_query_shape_not_admitted` أن استعلامًا موقّعًا طلب قائمة. استخدم أمر مجموعة بدلًا منه. ولا تقبل الاستعلامات الموقّعة إلا أنواع السجل الواحد وبضع قوائم معرّفات كاملة.
- يعني `query_scan_limit_exceeded` أن الاستعلام يقرأ عددًا كبيرًا جدًا من الصفوف. أضف عامل تصفية على `id` أو أزل `include_total`.
- لا تعيد العقدة العامة إلا البيانات العلنية لطلب غير موقّع. وقد يكون غياب صف ناتجًا عن قاعدة رؤية، لا عن غياب الكائن.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [مواصفة استعلام المجموعات عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [صيغة JSON للاستعلامات الموقّعة عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [مثال Rust لاستعلام المجموعات عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [الاستعلامات](/ar/blockchain/queries.md)
- [مرجع الاستعلامات](/ar/reference/queries.md)
- [JavaScript وTypeScript](/ar/guide/tutorials/javascript.md)
