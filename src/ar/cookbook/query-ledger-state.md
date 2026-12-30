---
translation_locale: ar
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# الاستعلام عن حالة دفتر الأستاذ {#query-ledger-state}

## النتيجة {#outcome}

اقرأ النطاقات والحسابات والأصول ورموز NFT والمعاملات باستخدام عوامل التصفية والفرز واختيار الحقول والتقسيم إلى صفحات. ستستخدم لغة الاستعلام نفسها عبر HTTP وفي CLI وفي Rust، وستقرأ سجلات مفردة باستعلام موقّع.

## المتطلبات المسبقة {#prerequisites}

- `curl` و`jq` وNode.js 24، والإصدار الحالي من CLI `iroha`.
- وصول إلى Taira للقراءة فقط.
- لأمثلة CLI وRust، إعدادات عميل لـ Taira أو لـ [شبكة محلية](/ar/get-started/launch-iroha.md) مولّدة.
- لمثال Rust، مشروع مثبّت على نسخة مصدر Iroha نفسها التي تستخدمها الشبكة المستهدفة.
- لأمثلة SDK، `@iroha/iroha-js` أو `iroha_python` من المراجعة نفسها.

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

الدوال هي `count` و`sum` و`min` و`max` و`avg` و`distinct_count`. يقبل التجميع 8 حقول `group_by` و16 مقياسًا كحد أقصى. تمسح التجميعات و`include_total` مجموعة النتائج المطابقة بالكامل، لذا لا تطلبها إلا عند الحاجة إليها. `total` و`count` دقيقان؛ ويقرّب `avg` نحو الصفر عند ست منازل عشرية أو عند عدد المنازل العشرية للمجموع، أيهما أكبر.

يأخذ `POST …/query` عناصر التحكم نفسها في صورة كائن JSON. ويمكن لـ`filter` الخاص به أيضًا استخدام صيغة JSON التي تبنيها البرامج: عُقَد تحتوي على `op` (`and`، `or`، `not`، `eq`، `ne`، `lt`، `lte`، `gt`، `gte`، `in`، `nin`، `exists` أو `is_null`) و`args`. الأعداد العشرية في صيغة JSON سلاسل نصية دقيقة مثل `"10.5"`.

### 2. التصفية والمعالجة على دفعات باستخدام CLI {#_2-filter-and-batch-with-the-cli}

تأخذ أوامر `list` في CLI عناصر التحكم نفسها على هيئة خيارات:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

عوامل المقارنة هي `=`، `!=`، `<`، `<=`، `>`، `>=`، `in [...]` و`not in [...]`؛ وتختبر `exists(field)` و`field is null` و`field is not null` وجود الحقل. اجمع بينها باستخدام `and` و`or` و`not` والأقواس. يشير `metadata.<key>` إلى إدخال واحد من البيانات الوصفية؛ ضع مقطع المسار الذي ليس معرّفًا، مثل `display-name`، بين علامتي backtick. الأعداد العشرية دقيقة، لذا فإن `10.5` و`"10.5"` هما القيمة الحرفية نفسها. تطابق `!=` و`not in` أيضًا الصفوف التي تفتقر إلى الحقل.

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

تقبل مفاتيح الفرز للمجموعات الحقول المُعلنة و`metadata.<key>`؛ أضف البادئة `-` إلى المفتاح للترتيب التنازلي. تأتي الصفوف التي لا تحتوي على المفتاح أولًا في الترتيب التصاعدي، ويُحسم التعادل بحسب هوية الصف، لذا استخدم مفتاحًا يتم تعبئته باستمرار عبر المجموعة.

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

`next_cursor` هو موضع غامض ضمن مجموعة المفاتيح مرتبط بمجموعته ومساره وفلتره وترتيبه وتجميعه. لا تقم أبدًا بتحليله أو توليفه، ولا تُعِد استخدامه مع فلتر أو ترتيب مختلف؛ إذ يرفض Torii ذلك بالخطأ `invalid_cursor`. يمكن أن تتغير `limit` و`select` و`include_total` بين الصفحات. الصفوف التي تُدرج أو تُزال بين الصفحات لا تجعل أبدًا صفحة لاحقة تكرر صفوفًا غير ذات صلة أو تتخطاها.

### 5. قراءة سجل واحد باستعلام موقّع {#_5-read-one-record-with-a-signed-query}

ترسل أوامر مثل `account get` و`ledger asset get` استعلامًا موقّعًا عن سجل واحد. ويرسل `ledger query stdin` أي استعلام مدعوم بصيغة JSON، مثل معلمات الشبكة:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

يتيح التوقيع للشبكة أن تعيد بيانات لا يجوز إلا لحسابك قراءتها. ويسرد [مرجع الاستعلامات](/ar/reference/queries.md) أنواع الاستعلامات.

### 6. تصفّح سجل المعاملات صفحةً صفحة {#_6-page-through-transaction-history}

المعاملات (`POST /v1/transactions/query`) ومعاملات الحساب (`/v1/accounts/{account_id}/transactions`) وحركات الحساب (`/v1/accounts/{account_id}/history`) ونشاط العقود (`/v1/contracts/activity`) وأحداث العقود (`/v1/contracts/events`) هي مجموعات سجل تاريخي. تأتي الصفوف من الأحدث إلى الأقدم، ويحمل المؤشر إحداثيات الكتل، لذا فإن المعاملات التي تُثبَّت أثناء تصفحك للصفحات لا تُزيح أبدًا الصفحات اللاحقة. ترفض مجموعات السجل التاريخي الفرز المخصص و`include_total=true` والتجميع. يؤدي وضع حد أدنى على `block_height` في `and` ذي المستوى الأعلى ضمن الفلتر إلى إنهاء المسح مبكرًا:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

لكل صفحة ميزانية مسح محدودة، لذا يمكن للفلتر الانتقائي أن يُعيد صفحة قصيرة أو فارغة مع `next_cursor`؛ استمر في تتبعه حتى يصبح `null`. إذا استنفد المسح ميزانيته قبل أن يتمكن من إصدار استمرار آمن، يفشل الطلب بالخطأ `query_scan_limit_exceeded`.

تحمل صفوف المعاملات `block_height` و`block_index`. يطابق حقل القائمة عندما يطابق أي عنصر فيه، لذا يُبقي `asset_definition_ids = "<DEFINITION_ID>"` المعاملات التي تشير تعليماتها الصريحة إلى ذلك التعريف، بما في ذلك التعليمات داخل اقتراح متعدد التوقيعات. لا تظهر آثار استدعاءات العقود على الأصول في هذا الحقل. تضيف حركات الحساب `movement_index`، بحيث تُقسَّم عدة حركات لمعاملة واحدة إلى صفحات بشكل مستقل، وتحمل `asset_id` و`asset_definition_id` لأغراض الفلترة. تُرتَّب أحداث العقود حسب `block_height` و`output_index` و`emission_index`.

### 7. اقرأ موجزات Explorer {#_7-read-explorer-feeds}

تستخدم موجزات Explorer `GET /v1/explorer/{collection}` و`POST /v1/explorer/{collection}/query` مع `filter` و`select` و`limit` و`cursor`. الموجزات هي `accounts`، `domains`، `asset-definitions`، `assets`، `nfts`، `rwas`، `blocks`، `transactions`، `transactions/latest`، `instructions` و`instructions/latest`. تحافظ على ترتيب ثابت يحدده الخادم، وترفض الفرز المخصص و`include_total=true` والتجميع، وتعرض افتراضيًا 25 صفًا في كل صفحة بحد أقصى 100، أو 1,000 لموجز `blocks`. يمكن أن تكون الصفحة المفلترة فارغة مع وجود استمرار، ويربط المؤشر الفلتر الكامل ونطاق رؤية المستدعي.

محددات العضوية مثل `domain` على الحسابات مخصصة للفلترة فقط، وتقبل مساواة نصية واحدة في العطف الخارجي:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

يسرد [مرجع نقاط النهاية](/ar/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) محددات العضوية لكل موجز.

### 8. اقرأ الأذونات والاشتراكات والبيانات الفنية من SDK {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

تحتوي صفوف الأذونات الفعلية على `name` و`payload`، بما في ذلك المنح الموروثة من الأدوار. تحتوي خطط الاشتراك على `id` و`provider` و`billing` و`pricing`؛ أما الاشتراكات فهي صفوف مسطحة تحتوي على `id` و`owned_by` و`status` بأحرف صغيرة وحقول الحالة و`invoice` و`plan`. توجد سجلات البيانات الفنية لـ UAID في `items`، ويحدد UAID الموجود في المسار نطاقها. توفر SDKs الخاصة بـ JavaScript وPython وSwift وKotlin وC# عناصر التحكم نفسها في الاستعلام والصفحة ومُكرِّر المؤشر للمجموعات.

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
- يأخذ `--filter` ومعلمة HTTP `filter` قواعد الصياغة النصية في Torii، مثل `id = "universal.universal"` أو `exists(metadata.tier)`. كائن شرط JSON ليس نص فلتر ويفشل بوصفه `filter` غير صالح؛ ولا يقبل صيغة JSON إلا متن طلب `POST …/query`.
- يعني `signed_query_shape_not_admitted` أن استعلامًا موقّعًا طلب قائمة. استخدم أمر مجموعة بدلًا منه. ولا تقبل الاستعلامات الموقّعة إلا أنواع السجل الواحد وبضع قوائم معرّفات كاملة.
- يغطي `query_scan_limit_exceeded` حدود الصفوف والفئات والقيم المتمايزة، وعمليات مسح السجل التاريخي التي لا يمكنها إنتاج استمرار آمن. ضيّق الفلتر، على سبيل المثال بوضع حدود `block_height` على مجموعات السجل التاريخي. قد يعني `query_capacity_exceeded` أن القراءة تجاوزت ميزانية البايتات المسموح بها؛ استخدم صفحة أصغر أو استعلامًا أكثر انتقائية.
- قد تكتسب الصفوف حقولًا جديدة؛ تجاهل الحقول التي لا يعرفها عميلك.
- لا تعيد العقدة العامة إلا البيانات العلنية لطلب غير موقّع. وقد يكون غياب صف ناتجًا عن قاعدة رؤية، لا عن غياب الكائن.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [مواصفة استعلام المجموعات عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [صيغة JSON للاستعلامات الموقّعة عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [لغة الاستعلام المشتركة عند نسخة الشيفرة المصدرية المثبّتة](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [خيارات المجموعات في CLI عند نسخة الشيفرة المصدرية المثبّتة](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [قراءات المجموعات ومُكرِّر المؤشر في Rust في نسخة الشيفرة المصدرية المثبتة](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [مثال Rust لاستعلام المجموعات عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [الاستعلامات](/ar/blockchain/queries.md)
- [مرجع الاستعلامات](/ar/reference/queries.md)
- [نقاط نهاية المجموعات في Torii](/ar/reference/torii-endpoints.md#collection-queries)
- [أحداث التدفق](/ar/cookbook/stream-events.md)
- [JavaScript وTypeScript](/ar/guide/tutorials/javascript.md)
