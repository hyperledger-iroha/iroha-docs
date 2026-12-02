---
translation_locale: kk
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Блокчейн регистрінің күйін сұрау {#query-ledger-state}

## Нәтиже {#outcome}

Taira JSON ресурстарын оқып, проекциялаңыз, содан кейін сүзгілер, сұрыптау, сервер жағындағы проекция, агрегаттар, бет шектеулері және мөлдір емес `next_cursor` жалғасуы бар Torii жинақ сұрауларын HTTP арқылы, CLI-ден және SDKs арқылы пайдаланыңыз. Сондай-ақ транзакциялар тарихы мен блокчейн шолушысының арналарын беттер бойынша қарап шығасыз және тізімдер үшін қол қойылған типтелген сұрауларды қолданбайсыз, себебі олар тізімдерді сүзбейді, сұрыптамайды және проекцияламайды.

## Алдын ала шарттар {#prerequisites}

- `curl`, `jq`, Node.js 24, және ағымдағы `iroha` CLI.
- Тек оқу үшін Taira қолжетімділік.
- CLI мысалдары үшін Taira немесе жасалған жергілікті желіге арналған клиент конфигурациясы.
- Rust мысалы үшін, жобаны мақсатты желімен бірдей Iroha бастапқы нұсқасына бекітілген.
- SDK мысалдары үшін сол нұсқадағы `@iroha/iroha-js` немесе `iroha_python`.

## Қадамдар {#steps}

### 1. Қоғамдық Taira ресурсты парақтап өтіңіз {#_1-page-through-a-public-taira-resource}

Ресурс жолдары бақылау тақталары мен жылдам тексерулер үшін пайдалы. JSON сұраңыз, әр бетті байлаңыз және қосымшаның жауапты тексергеннен кейін қажет ететін өрістерді ғана жобалаңыз.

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

Бұл HTTP беті `limit` және мөлдір емес `next_cursor` арқылы беттерге бөлінеді; ол `null` болғанша оны өзгертпестен `cursor` ретінде кері жіберіңіз. `total` тек `include_total=true` сұрағанда ғана пайда болады, ал бұл толық сканерлеуді қажет етеді.

### 2. Жинақты CLI арқылы сүзу {#_2-filter-a-collection-with-the-cli}

CLI сүзгіні, проекцияны және бет өлшемін жинақтың соңғы нүктесіне жіберіп, бір бетті, `{items, next_cursor}`, басып шығарады. `next_cursor` мәні `null` болғанша оны бақылау үшін `--all` қосыңыз.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Сүзу беттерге бөлуден бұрын орындалады. Әр жинақ тек өз өрістерін қабылдайды; белгісіз өріс ештеңеге сәйкес келмеудің орнына `invalid_filter` қайтарады.

Сүзгілер SQL `WHERE` тармағы сияқты оқылады:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Салыстыру операторлары: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` және `not in [...]`; `exists(field)`, `field is null` және `field is not null` өрістің бар-жоғын тексереді. Оларды `and`, `or`, `not` және жақшалар арқылы біріктіріңіз. `metadata.<key>` бір метадеректер жазбасына сілтейді; `display-name` сияқты идентификатор емес жол сегментін кері тырнақшаларға алыңыз. Ондық сандар дәл болады, сондықтан `10.5` пен `"10.5"` — бірдей литерал. `!=` және `not in` өрісі жоқ жолдарға да сәйкес келеді.

Жинақтың әрбір `list` командасы, соның ішінде `ledger asset list`, `tx list` және `explorer` командалары, бірдей жалаушаларды қабылдайды: `--filter` (бүркеншік аты `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` және `--include-total`. `-o jsonl` көрсетілгенде `--all` беттер келген сайын әр жолға бір жазбадан шығарады:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Тұрақты метадеректер кілті бойынша сұрыптау {#_3-sort-by-a-stable-metadata-key}

Жинақты сұрыптау кілттері жарияланған өрістерді және `metadata.<key>` пішімін қабылдайды; кему ретімен сұрыптау үшін кілттің алдына `-` қойыңыз. Кілті жоқ жолдар өсу ретінде бірінші тұрады, ал тең мәндер жолдың сәйкестігі бойынша реттеледі, сондықтан бүкіл жинақта біркелкі толтырылған кілтті пайдаланыңыз.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` — сервер жағындағы проекция: `--select id,metadata` тек сол өрістерді қайтарады, ал белгісіз өріс `invalid_select` қайтарады. Таңдалған әрбір өріс толық жолдағы өзінің JSON орналасу жолын сақтайды, сондықтан актив анықтамаларына қолданылған `select=id,alias_binding.status` `{"id": …, "alias_binding": {"status": …}}` береді, ал жолда жоқ өріс үшін `null` қайтарылады. Қол қойылған типтелген сұраулар әрқашан толық элементтерді қайтарады, сондықтан олардың нәтижелерін жоғарыдағыдай `jq` немесе JavaScript арқылы клиент жағында проекциялаңыз.

### 4. Rust итераторының мөлдір емес курсорларды орындауына рұқсат ету {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` бет өлшемін орнатады. `list` қайтарған итератор келесі бетті сервердің `next_cursor` мәнімен тек ағымдағы бет толық өңделгеннен кейін сұрайды, ал `take` логикалық нәтижені шектейді. Мұнда `client` — `iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` бір бетті оның `next_cursor` мәнімен қайтарады. `iroha::collections` Torii ортақ сұрау тілін қайта экспорттайды, сондықтан `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()` түрінде құрылған сүзгі Torii оны қалай талдаса, дәл солай көрсетіледі және тексеріледі. Асинхронды `iroha::client::Client` бірдей әдістерге ие; оның `list` әдісі `TryStreamExt::try_next` арқылы оқылатын ағынды қайтарады.

`next_cursor` — өз жинағына, жолына, сүзгісіне, сұрыптауына және агрегатына байланған кілттер жиынындағы мөлдір емес позиция. Оны ешқашан талдамаңыз немесе қолдан жасамаңыз және басқа сүзгімен не сұрыптаумен қайта пайдаланбаңыз; Torii мұны `invalid_cursor` арқылы қабылдамайды. `limit`, `select` және `include_total` беттер арасында өзгеруі мүмкін. Беттер арасында қосылған немесе жойылған жолдар келесі бетте байланыссыз жолдардың қайталануына немесе өткізіп алынуына ешқашан әкелмейді.

### 5. JSON сұрауын жіберіп, жолдарды агрегаттаңыз {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` дәл сол басқару параметрлерін JSON нысаны ретінде қабылдайды. Оның `filter` параметрі бағдарламалар құратын JSON пішінін де пайдалана алады: `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` немесе `is_null`) және `args` бар түйіндер. JSON пішініндегі ондық сандар `"10.5"` сияқты дәл жолдық мәндер ретінде беріледі.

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

`aggregate` параметрін тек `POST` қабылдайды; ол сүзгіден өткен жолдарды топтайды және оны `select` параметрімен біріктіруге болмайды. `having` топтарды сүзеді, ал `sort` топ өрістерін және метрика бүркеншік аттарын пайдалана алады:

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

Функциялар: `count`, `sum`, `min`, `max`, `avg` және `distinct_count`. Агрегат ең көбі 8 `group_by` өрісін және 16 метриканы қабылдайды. Агрегаттар мен `include_total` сәйкес келетін жиынның барлығын сканерлейді, сондықтан оларды тек қажет кезде сұраңыз. `total` және `count` дәл болады; `avg` нөлге қарай алты ондық таңбаға дейін немесе қосындының масштабына дейін (қайсысы үлкен болса) дөңгелектенеді.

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

Шолушы арналары `filter`, `select`, `limit` және `cursor` параметрлерімен `GET /v1/explorer/{collection}` және `POST /v1/explorer/{collection}/query` маршруттарын пайдаланады. Арналар: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` және `instructions/latest`. Олар сервердің тұрақты ретін сақтайды, таңдамалы сұрыптауды, `include_total=true` және агрегаттауды қабылдамайды, ал әдепкі бойынша бетке 25 жол береді, ең көбі — 100. Сүзгіден өткен бет жалғасуымен бірге бос болуы мүмкін, ал курсор толық сүзгіні және шақырушының көріну аясын байланыстырады.

Есептік жазбалардағы `domain` сияқты мүшелік селекторлары тек сүзгіде қолданылады және сыртқы конъюнкцияда бір жолдық теңдікті қабылдайды:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[Соңғы нүктелер анықтамалығында](/kk/reference/torii-endpoints.md#collection-queries) әр арнаның мүшелік селекторлары келтірілген.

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

## Растау {#verify}

Нақты домен сүзгісі тек `universal.universal` қайтаруы керек. Тек CLI сәтті шығуды санаудың орнына нәтиженi тексеріңіз:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Беттерге бөлінген қолданба сұраулары үшін ID-лердің беттер арасында қайталанбайтынын, сұралған логикалық шектен ешқашан аспайтынын және қабылданбаған курсордан кейін сұрау құжатталған бақылау нүктесінен қайта басталатынын да тексеріңіз.

## Ақауларды жою {#troubleshooting}

- Бірегей сұраныс итермелі сүзгі, сұрыптау, парақтау немесе алу параметрлерін қабылдамайды. Бұл басқару элементтері қажет болғанда сәйкес тізім сұранысын қолданыңыз.
- `limit` — жалпы нәтиже емес, бет өлшемі: кемінде 1 және ең көбі түйіннің `torii.app_api_max_list_limit` мәні (әдепкі бойынша 500); Torii-дің әдепкі мәні — 100. Көбірек оқу үшін `next_cursor`, `--all` немесе SDK итераторын пайдаланыңыз.
- `invalid_cursor` курсордың дұрыс құрылмағанын немесе басқа жинаққа, жолға, сүзгіге, сұрыптауға не агрегатқа тиесілі екенін білдіреді. Сұрауды қайта бастаңыз; мөлдір емес мәнді түзетуге тырыспаңыз.
- Іріктеуші сүзгі бос емес `next_cursor` мәнімен қысқа немесе бос бетті қайтаруы мүмкін. Ол `null` болғанша оны бақылауды жалғастырыңыз.
- `--filter` және HTTP `filter` параметрі Torii мәтіндік грамматикасын қабылдайды, мысалы, `id = "universal.universal"` немесе `exists(metadata.tier)`. JSON предикат нысаны сүзгі мәтіні емес және жарамсыз `filter` ретінде сәтсіз аяқталады; JSON пішінін тек `POST …/query` денесі қабылдайды.
- `(column 17)` сияқты позициясы бар `invalid_filter` синтаксистік қатені көрсетеді. `&&`, `||` және `!` орнына `and`, `or` және `not` пайдаланыңыз, мәтіндік мәндерді тырнақшаға алыңыз және `display-name` сияқты жол сегменттерін кері тырнақшаларға алыңыз.
- Белгісіз жинақ өрісі үшін `details.expected` қабылданатын өрістерді тізіп береді, ал `details.hint` бар болса, ұқсас атауды немесе `metadata.<key>` жолын ұсынады. Белгісіз параметр немесе сұрау денесінің мүшесі үшін `invalid_query` қабылданатын атауларды тізіп береді. CLI осы кеңестерді шығарады және жарамсыз жалаушалар мен Torii-дің `invalid_*` бас тартулары кезінде `4` күй кодымен аяқталады.
- `query_scan_limit_exceeded` жол, топ және бірегей мән шектеулерін, сондай-ақ қауіпсіз жалғасу бере алмайтын тарих сканерлеулерін қамтиды. Сүзгіні тарылтыңыз, мысалы, тарих жинақтарында `block_height` шектерін қолданыңыз. `query_capacity_exceeded` оқу рұқсат етілген байт бюджетінен асып кеткенін білдіруі мүмкін; кішірек бетті немесе іріктеушірек сұрауды пайдаланыңыз.
- Жолдарға жаңа өрістер қосылуы мүмкін; клиентіңіз білмейтін өрістерді елемеңіз.
- Кең, шектелмеген сұраулар желі түйіндерінің жұмысын және клиент жадының жұмсалуын арттырады. Тұтынушыға сәйкес логикалық шекті және бет өлшемін орнатыңыз.
- Қол қойылған `/v1/query` — тізімдеу API-і емес. Ол дара сұрауларды және сүзгісіз итерацияланатын сұраулардың бірнеше бастамасын қабылдайды, ал басқаларын, мысалы, `FindDomains` немесе `FindAssetDefinitions` сұрауларын, `signed_query_shape_not_admitted` арқылы қабылдамайды. Жинақтардың соңғы нүктелері, CLI `list` командалары және SDK жинақ оқырмандары бір сүзгі, сұрыптау және курсор грамматикасын ортақ пайдаланады.

## Дереккөз және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген бастапқы код нұсқасындағы Torii жинақ сұрауларының келісімшарты](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Бекітілген бастапқы код нұсқасындағы ортақ сұрау тілі](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Бекітілген бастапқы код нұсқасындағы CLI жинақ жалаушалары](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Бекітілген бастапқы код нұсқасындағы Rust жинақтарын оқу және курсор итераторы](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Бекітілген бастапқы код нұсқасындағы қол қойылған сұрауларды қабылдау](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Сұраулар](/kk/blockchain/queries.md)
- [Сұрау сілтемесі](/kk/reference/queries.md)
- [Torii жинақ соңғы нүктелері](/kk/reference/torii-endpoints.md#collection-queries)
- [Оқиғалар ағыны](/kk/cookbook/stream-events.md)
- [JavaScript және TypeScript](/kk/guide/tutorials/javascript.md)
