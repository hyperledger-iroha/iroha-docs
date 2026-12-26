---
translation_locale: kk
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Тізілім күйін сұрау {#query-ledger-state}

## Нәтиже {#outcome}

Домендерді, аккаунттарды, активтерді, NFT нысандарын және транзакцияларды сүзгілермен, сұрыптаумен, өрістерді таңдаумен және беттеумен оқыңыз. Дәл сол сұрау тілін HTTP арқылы, CLI құралында және Rust тілінде пайдаланасыз, сондай-ақ жеке жазбаларды қол қойылған сұраумен оқисыз.

## Алғышарттар {#prerequisites}

- `curl`, `jq`, Node.js 24 және ағымдағы `iroha` CLI.
- Taira желісіне тек оқу үшін қол жеткізу.
- CLI және Rust мысалдары үшін: Taira желісіне немесе жасалған [жергілікті желіге](/kk/get-started/launch-iroha.md) арналған клиент конфигурациясы.
- Rust мысалы үшін нысаналы желімен бірдей Iroha бастапқы код ревизиясына бекітілген жоба.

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

### 2. CLI арқылы сүзу және топтамамен алу {#_2-filter-and-batch-with-the-cli}

CLI құралының `list` пәрмендері дәл сол параметрлерді опция ретінде қабылдайды:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Сүзгілер `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` және `is null` операторларын қолдайды, оларды `and`, `or` және `not` арқылы біріктіруге болады. Жолдар қос тырнақшаға алынады.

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

### 5. Бір жазбаны қол қойылған сұраумен оқу {#_5-read-one-record-with-a-signed-query}

`account get` және `ledger asset get` сияқты пәрмендер бір жазбаға қол қойылған сұрау жібереді. `ledger query stdin` кез келген қолдау көрсетілетін сұрауды JSON түрінде жібереді, мысалы желі параметрлерін:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Қолтаңба желіге тек сіздің аккаунтыңыз оқи алатын деректерді қайтаруға мүмкіндік береді. Сұрау түрлерінің тізімі [сұраулар анықтамасында](/kk/reference/queries.md) берілген.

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
- `signed_query_shape_not_admitted` қол қойылған сұраудың тізім сұрағанын білдіреді. Оның орнына жинақ пәрменін пайдаланыңыз. Қол қойылған сұраулар бір жазбалы түрлерді және бірнеше толық ID тізімін қабылдайды.
- `query_scan_limit_exceeded` сұраудың тым көп жол оқитынын білдіреді. `id` сүзгісін қосыңыз немесе `include_total` параметрін алып тастаңыз.
- Жалпыға ашық түйін қол қойылмаған сұранысқа тек жалпыға ашық деректерді қайтарады. Жолдың болмауы нысанның жоқтығынан емес, көріну ережесінен болуы мүмкін.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі жинақ сұрауының спецификациясы](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [Бекітілген коммиттегі қол қойылған сұраудың JSON пішімі](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Бекітілген коммиттегі Rust жинақ сұрауының мысалы](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Сұраулар](/kk/blockchain/queries.md)
- [Сұраулар анықтамасы](/kk/reference/queries.md)
- [JavaScript және TypeScript](/kk/guide/tutorials/javascript.md)
