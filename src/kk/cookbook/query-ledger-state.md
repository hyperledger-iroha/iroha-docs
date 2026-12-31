---
translation_locale: kk
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Тізілім күйін сұрау {#query-ledger-state}

## Нәтиже {#outcome}

Домендерді, аккаунттарды, активтерді, NFT нысандарын және транзакцияларды сүзгілермен, сұрыптаумен, өрістерді таңдаумен және беттеумен оқыңыз. Дәл сол сұрау тілін HTTP арқылы, CLI құралында және Rust тілінде пайдаланасыз, сондай-ақ жеке жазбаларды қол қойылған сұраумен оқисыз.

## Алғышарттар {#prerequisites}

- `curl`, `jq`, Node.js 24 және ағымдағы `iroha` CLI.
- Taira желісіне тек оқу үшін қол жеткізу.
- CLI және Rust мысалдары үшін: Taira желісіне немесе жасалған [жергілікті желіге](/kk/get-started/launch-iroha.md) арналған клиент конфигурациясы.
- Rust мысалы үшін нысаналы желімен бірдей Iroha бастапқы код ревизиясына бекітілген жоба.
- SDK мысалдары үшін сол нұсқадағы `@iroha/iroha-js` немесе `iroha_python`.

## Қадамдар {#steps}

### 1. Жалпыға ашық Taira ресурсын беттеп оқу {#_1-page-through-a-public-taira-resource}

Әрбір жинақ бірдей басқару параметрлерін қабылдайды:

| Параметр | Мысал | Мағынасы |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | сақталатын жолдар, SQL тіліндегі `WHERE` шарты сияқты жазылады |
| `sort` | `-quantity,id` | сұрыптау кілттері; `-` кему ретін білдіреді |
| `select` | `id,name` | қайтарылатын өрістер |
| `limit` | `50` | бір беттегі жолдар саны; әдепкі мәні — 100, ал түйіндер әдепкі бойынша 500-ге дейін рұқсат етеді |
| `cursor` | алдыңғы `next_cursor` | беттен кейін жалғастыру |
| `include_total` | `true` | сәйкес келетін жолдардың нақты санын да қайтару |

Бетте `items` және `next_cursor` болады. `next_cursor` мәні `null` болғанша беттерді оқыңыз. Бет қысқа, тіпті бос болса да, курсоры болуы мүмкін.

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

Жалпы санды есептеу толық қарап шығуды қажет етеді, сондықтан оны тек көрсететін болсаңыз ғана сұраңыз.

Ұзын сүзгілерді `POST` денесінде жіберген ыңғайлы. `POST` жолдарды топтап, әр топ бойынша қосындыларды да есептей алады. Мына сұрау әр иенің домендерін санайды:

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

Функциялар: `count`, `sum`, `min`, `max`, `avg` және `distinct_count`. Агрегат ең көбі 8 `group_by` өрісін және 16 метриканы қабылдайды. Агрегаттар мен `include_total` сәйкес келетін жиынның барлығын сканерлейді, сондықтан оларды тек қажет кезде сұраңыз. `total` және `count` дәл болады; `avg` нөлге қарай алты ондық таңбаға дейін немесе қосындының масштабына дейін (қайсысы үлкен болса) дөңгелектенеді.

`POST …/query` дәл сол басқару параметрлерін JSON нысаны ретінде қабылдайды. Оның `filter` параметрі бағдарламалар құратын JSON пішінін де пайдалана алады: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` немесе `is_null`) және `args` бар түйіндер. JSON пішініндегі ондық сандар `"10.5"` сияқты дәл жолдық мәндер ретінде беріледі.

### 2. CLI арқылы сүзу және топтамамен алу {#_2-filter-and-batch-with-the-cli}

CLI құралының `list` пәрмендері дәл сол параметрлерді опция ретінде қабылдайды:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Салыстыру операторлары: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` және `not in [...]`; `exists(field)`, `field is null` және `field is not null` өрістің бар-жоғын тексереді. Оларды `and`, `or`, `not` және жақшалар арқылы біріктіріңіз. `metadata.<key>` бір метадеректер жазбасына сілтейді; `display-name` сияқты идентификатор емес жол сегментін кері тырнақшаларға алыңыз. Ондық сандар дәл болады, сондықтан `10.5` пен `"10.5"` — бірдей литерал. `!=` және `not in` өрісі жоқ жолдарға да сәйкес келеді.

`--all` барлық курсор бойынша өтеді. `-o jsonl` берілсе, ол беттер келген сайын әр жазбаны бөлек жолға шығарады:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Метадеректер бойынша сүзу және өрістерді таңдау {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` бір метадерек жазбасын көрсетеді. Ол бойынша сүзуге, сұрыптауға немесе оны нәтижеде қайтаруға болады. Қарапайым идентификатор болып табылмайтын кілтті кері апострофтарға алыңыз:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

Жинақты сұрыптау кілттері жарияланған өрістерді және `metadata.<key>` пішімін қабылдайды; кему ретімен сұрыптау үшін кілттің алдына `-` қойыңыз. Кілті жоқ жолдар өсу ретінде бірінші тұрады, ал тең мәндер жолдың сәйкестігі бойынша реттеледі, сондықтан бүкіл жинақта біркелкі толтырылған кілтті пайдаланыңыз.

### 4. Rust тілінен беттеп оқу {#_4-page-from-rust}

Rust клиенті дәл сол сұрауды типтелген бөліктерден құрастырады. `list_page` бір бетті оқиды, ал `list` қажет болғанда келесі беттерді алатын итератор қайтарады:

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

`next_cursor` — өз жинағына, жолына, сүзгісіне, сұрыптауына және агрегатына байланған кілттер жиынындағы мөлдір емес позиция. Оны ешқашан талдамаңыз немесе қолдан жасамаңыз және басқа сүзгімен не сұрыптаумен қайта пайдаланбаңыз; Torii мұны `invalid_cursor` арқылы қабылдамайды. `limit`, `select` және `include_total` беттер арасында өзгеруі мүмкін. Беттер арасында қосылған немесе жойылған жолдар келесі бетте байланыссыз жолдардың қайталануына немесе өткізіп алынуына ешқашан әкелмейді.

### 5. Бір жазбаны қол қойылған сұраумен оқу {#_5-read-one-record-with-a-signed-query}

`account get` және `ledger asset get` сияқты пәрмендер бір жазбаға қол қойылған сұрау жібереді. `ledger query stdin` кез келген қолдау көрсетілетін сұрауды JSON түрінде жібереді, мысалы желі параметрлерін:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Қолтаңба желіге тек сіздің аккаунтыңыз оқи алатын деректерді қайтаруға мүмкіндік береді. Сұрау түрлерінің тізімі [сұраулар анықтамасында](/kk/reference/queries.md) берілген.

### 6. Транзакциялар тарихын беттер бойынша қарау {#_6-page-through-transaction-history}

Транзакциялар (`POST /v1/transactions/query`), есептік жазба транзакциялары (`/v1/accounts/{account_id}/transactions`), есептік жазба қозғалыстары (`/v1/accounts/{account_id}/history`), келісімшарт белсенділігі (`/v1/contracts/activity`) және келісімшарт оқиғалары (`/v1/contracts/events`) — тарих жинақтары. Жолдар ең жаңасынан бастап беріледі, ал курсор блок координаттарын сақтайды, сондықтан беттерді қарап отырғанда бекітілген транзакциялар кейінгі беттерді ешқашан ығыстырмайды. Тарих жинақтары таңдамалы сұрыптауды, `include_total=true` және агрегаттауды қабылдамайды. Сүзгінің жоғарғы деңгейдегі `and` өрнегіндегі `block_height` үшін төменгі шек сканерлеуді ерте аяқтайды:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Әрбір беттің сканерлеу бюджеті шектеулі, сондықтан іріктеуші сүзгі `next_cursor` мәнімен бірге қысқа немесе бос бетті қайтаруы мүмкін; ол `null` болғанша оны бақылауды жалғастырыңыз. Егер сканерлеу қауіпсіз жалғасуды бере алмай тұрып бюджетін таусса, сұрау `query_scan_limit_exceeded` қатесімен сәтсіз аяқталады.

Транзакция жолдарында `block_height` және `block_index` бар. Тізім өрісі оның кез келген элементі сәйкес келгенде сәйкес келеді, сондықтан `asset_definition_ids = "<DEFINITION_ID>"` анық нұсқаулары, соның ішінде мультиқолтаңба ұсынысының ішіндегі нұсқаулары сол анықтамаға сілтейтін транзакцияларды қалдырады. Келісімшарт шақыруларының активтерге әсерлері бұл өріске кірмейді. Есептік жазба қозғалыстары `movement_index` қосады, сондықтан бір транзакцияның бірнеше қозғалысы беттерге тәуелсіз бөлінеді, және сүзу үшін `asset_id` пен `asset_definition_id` өрістерін қамтиды. Келісімшарт оқиғалары `block_height`, `output_index` және `emission_index` бойынша реттеледі.

### 7. Блокчейн шолушысының арналарын оқу {#_7-read-explorer-feeds}

Шолушы арналары `filter`, `select`, `limit` және `cursor` параметрлерімен `GET /v1/explorer/{collection}` және `POST /v1/explorer/{collection}/query` маршруттарын пайдаланады. Арналар: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` және `instructions/latest`. Олар сервердің тұрақты ретін сақтайды, таңдамалы сұрыптауды, `include_total=true` және агрегаттауды қабылдамайды, ал әдепкі бойынша бетке 25 жол береді, ең көбі — 100, ал `blocks` үшін — 1,000. Сүзгіден өткен бет жалғасуымен бірге бос болуы мүмкін, ал курсор толық сүзгіні және шақырушының көріну аясын байланыстырады.

Есептік жазбалардағы `domain` сияқты мүшелік селекторлары тек сүзгіде қолданылады және сыртқы конъюнкцияда бір жолдық теңдікті қабылдайды:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Соңғы нүктелер анықтамалығында](/kk/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) әр арнаның мүшелік селекторлары келтірілген.

### 8. SDK арқылы рұқсаттарды, жазылымдарды және манифесттерді оқу {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

Нақты қолданыстағы рұқсат жолдарында `name` және `payload` бар, соның ішінде рөлдерден мұраға қалған рұқсаттар да. Жазылым жоспарларында `id`, `provider`, `billing` және `pricing` бар; жазылымдар — `id`, `owned_by`, кіші әріппен жазылған `status`, күй өрістері, `invoice` және `plan` бар жалпақ жолдар. UAID манифест жазбалары `items` ішінде орналасқан және маршрут жолындағы UAID бойынша шектеледі. JavaScript, Python, Swift, Kotlin және C# SDKs жинақтар үшін бірдей сұрау параметрлерін, бетті және курсор итераторын ұсынады.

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

## Тексеру {#verify}

Домен бойынша дәл сүзгі тек `universal.universal` қайтаруы керек. CLI құралының сәтті шығу кодына ғана сүйенбей, нәтижені тексеріңіз:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

Қолданбаның беттелетін сұраулары үшін ID мәндерінің беттер арасында қайталанбайтынын және `next_cursor` мәні `null` болғанда кодыңыздың тоқтайтынын да сынаңыз.

## Ақауларды жою {#troubleshooting}

- `400 invalid_query` қабылданатын параметр атауларын тізіп береді. Әр параметр тек бір рет кездесе алады.
- `400 invalid_filter` синтаксис қатесінің бағанын, ал өріс белгісіз болса, ең жақын өріс атауын көрсетеді. Қабықшада бүкіл сүзгіні бірлік тырнақшаға алыңыз.
- `400 invalid_cursor` сүзгінің, сұрыптаудың немесе жолдың беттер арасында өзгергенін білдіреді. Бірінші беттен қайта бастаңыз. `limit` пен `select` өзгере алады.
- `--filter` және HTTP `filter` параметрі Torii мәтіндік грамматикасын қабылдайды, мысалы, `id = "universal.universal"` немесе `exists(metadata.tier)`. JSON предикат нысаны сүзгі мәтіні емес және жарамсыз `filter` ретінде сәтсіз аяқталады; JSON пішінін тек `POST …/query` денесі қабылдайды.
- `signed_query_shape_not_admitted` қол қойылған сұраудың тізім сұрағанын білдіреді. Оның орнына жинақ пәрменін пайдаланыңыз. Қол қойылған сұраулар бір жазбалы түрлерді және бірнеше толық ID тізімін қабылдайды.
- `query_scan_limit_exceeded` жол, топ және бірегей мән шектеулерін, сондай-ақ қауіпсіз жалғасу бере алмайтын тарих сканерлеулерін қамтиды. Сүзгіні тарылтыңыз, мысалы, тарих жинақтарында `block_height` шектерін қолданыңыз. `query_capacity_exceeded` оқу рұқсат етілген байт бюджетінен асып кеткенін білдіруі мүмкін; кішірек бетті немесе іріктеушірек сұрауды пайдаланыңыз.
- Жолдарға жаңа өрістер қосылуы мүмкін; клиентіңіз білмейтін өрістерді елемеңіз.
- Жалпыға ашық түйін қол қойылмаған сұранысқа тек жалпыға ашық деректерді қайтарады. Жолдың болмауы нысанның жоқтығынан емес, көріну ережесінен болуы мүмкін.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі жинақ сұрауының спецификациясы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [Бекітілген коммиттегі қол қойылған сұраудың JSON пішімі](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Бекітілген бастапқы код нұсқасындағы ортақ сұрау тілі](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Бекітілген бастапқы код нұсқасындағы CLI жинақ жалаушалары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Бекітілген бастапқы код нұсқасындағы Rust жинақтарын оқу және курсор итераторы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Бекітілген коммиттегі Rust жинақ сұрауының мысалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Сұраулар](/kk/blockchain/queries.md)
- [Сұраулар анықтамасы](/kk/reference/queries.md)
- [Torii жинақ соңғы нүктелері](/kk/reference/torii-endpoints.md#collection-queries)
- [Оқиғалар ағыны](/kk/cookbook/stream-events.md)
- [JavaScript және TypeScript](/kk/guide/tutorials/javascript.md)
