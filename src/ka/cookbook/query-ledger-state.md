---
translation_locale: ka
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-5+reviewed-delta
---
# საკვანძო-ბლოკჩეინის რეესტრი სახელმწიფო {#query-ledger-state}

## შედეგები {#outcome}

წაიკითხეთ და დააპროეცირეთ Taira-ს JSON რესურსები, შემდეგ გამოიყენეთ Torii-ის კოლექციების მოთხოვნები HTTP-ით, CLI-დან და SDKs-იდან ფილტრებით, დალაგებით, სერვერის მხარეს პროექციით, აგრეგატებით, გვერდის ლიმიტებით და გაუმჭვირვალე `next_cursor`-ით გაგრძელებით. ასევე გვერდებად დაათვალიერებთ ტრანზაქციების ისტორიას და Explorer-ის ნაკადებს, ხოლო ჩამონათვალებისთვის არ გამოიყენებთ ხელმოწერილ ტიპიზებულ მოთხოვნებს, რომლებიც მათ არ ფილტრავს, არ ალაგებს და არ აპროეცირებს.

## წინაპირობები {#prerequisites}

- `curl`, `jq`, Node.js 24, და მიმდინარე `iroha` CLI.
- მხოლოდ წაკითხვის საშუალებით Taira.
- CLI-ის მაგალითებისთვის: კლიენტის კონფიგურაცია Taira-სთვის ან გენერირებული ლოკალური ქსელისთვის.
- Rust მაგალითისთვის, პროექტი მიზნული ქსელის მსგავსად იგივე Iroha წყარო რევიზიონზეა ჩართული.
- SDK-ის მაგალითებისთვის — `@iroha/iroha-js` ან `iroha_python` იმავე რევიზიიდან.

## ნაბიჯები {#steps}

### 1. გვერდი საჯარო რესურსში Taira {#_1-page-through-a-public-taira-resource}

რესურსების მარშრუტები სასარგებლოა დაშბორდებისა და სიგარეტის შემოწმებისთვის. ითხოვეთ JSON, შეაერთეთ თითოეული გვერდი და გამოაქვეყნეთ მხოლოდ ის ველები, რომლებიც საჭიროა აპლიკაციის მიერ პასუხის შემოწმების შემდეგ.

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

ეს HTTP ზედაპირი გვერდებად ყოფს `limit`-ით და გაუმჭვირვალე `next_cursor`-ით; დააბრუნეთ ის უცვლელად როგორც `cursor`, სანამ არ გახდება `null`. `total` ჩნდება მხოლოდ მაშინ, როდესაც ითხოვთ `include_total=true`-ს, რაც სრულ სკანირებას მოითხოვს.

### 2. გაფილტრეთ კოლექცია CLI-ით {#_2-filter-a-collection-with-the-cli}

CLI ფილტრს, პროექციას და გვერდის ზომას კოლექციის საბოლოო წერტილს უგზავნის და ბეჭდავს ერთ გვერდს, `{items, next_cursor}`. დაამატეთ `--all`, რათა `next_cursor`-ს მიჰყვეთ, სანამ ის `null` არ გახდება.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

ფილტრაცია გვერდებად დაყოფამდე ხდება. თითოეული კოლექცია მხოლოდ საკუთარ ველებს იღებს; უცნობი ველი, იმის ნაცვლად რომ არაფერს დაემთხვეს, `invalid_filter`-ს აბრუნებს.

ფილტრები იკითხება, როგორც SQL `WHERE` პუნქტი:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

შედარებებია `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` და `not in [...]`; `exists(field)`, `field is null` და `field is not null` ველის არსებობას ამოწმებს. გააერთიანეთ ისინი `and`-ით, `or`-ით, `not`-ით და ფრჩხილებით. `metadata.<key>` მეტამონაცემების ერთ ჩანაწერს მიმართავს; გზის სეგმენტი, რომელიც იდენტიფიკატორი არ არის, მაგალითად `display-name`, ჩასვით უკუაპოსტროფებში (backtick). ათწილადები ზუსტია, ამიტომ `10.5` და `"10.5"` ერთი და იგივე ლიტერალია. `!=` და `not in` ასევე ემთხვევა მწკრივებს, რომლებსაც ეს ველი არ აქვთ.

კოლექციის ყოველი `list` ბრძანება, მათ შორის `ledger asset list`, `tx list` და `explorer` ბრძანებები, ერთსა და იმავე დროშებს იღებს: `--filter` (ალიასი `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` და `--include-total`. `-o jsonl`-ით `--all` გვერდების მოსვლისთანავე თითო მწკრივს თითო ხაზზე ბეჭდავს:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. დალაგება სტაბილური მეტამონაცემების გასაღების მიხედვით {#_3-sort-by-a-stable-metadata-key}

კოლექციის დალაგების გასაღებები იღებს გამოცხადებულ ველებს და `metadata.<key>`-ს; კლებადი რიგისთვის გასაღებს წინ დაურთეთ `-`. გასაღების არმქონე მწკრივები ზრდადი რიგით პირველები ლაგდება, ხოლო თანაბარ მნიშვნელობებს მწკრივის იდენტობა განსაზღვრავს, ამიტომ გამოიყენეთ გასაღები, რომელიც მთელ კოლექციაში თანმიმდევრულადაა შევსებული.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` სერვერის მხარეს პროექციაა: `--select id,metadata` მხოლოდ ამ ველებს აბრუნებს, ხოლო უცნობი ველი `invalid_select`-ს აბრუნებს. თითოეული არჩეული ველი სრული მწკრივიდან თავის JSON გზას ინარჩუნებს, ამიტომ `select=id,alias_binding.status` აქტივების განსაზღვრებებზე იძლევა `{"id": …, "alias_binding": {"status": …}}`-ს, ხოლო მწკრივში არარსებული ველისთვის — `null`-ს. ხელმოწერილი ტიპიზებული მოთხოვნები ყოველთვის მთლიან ელემენტებს აბრუნებს, ამიტომ მათი შედეგები კლიენტის მხარეს დააპროეცირეთ `jq`-ით ან JavaScript-ით, როგორც ზემოთ.

### 4. მოდით Rust იტერატორს გაუმჭვირვალე კურსორების დაცვა. {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` გვერდის ზომას ადგენს. `list`-ის მიერ დაბრუნებული იტერატორი შემდეგ გვერდს სერვერის `next_cursor`-ით მხოლოდ მიმდინარე გვერდის ამოწურვის შემდეგ ითხოვს, ხოლო `take` ლოგიკურ შედეგს ზღუდავს. აქ `client` არის `iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` აბრუნებს ერთ გვერდს თავისი `next_cursor`-ით. `iroha::collections` ხელახლა აექსპორტებს Torii-ის საერთო მოთხოვნების ენას, ამიტომ ფილტრი, რომელიც აგებულია როგორც `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()`, ზუსტად ისე ფორმირდება და მოწმდება, როგორც მას Torii აანალიზებს. ასინქრონულ `iroha::client::Client`-ს იგივე მეთოდები აქვს; მისი `list` აბრუნებს ნაკადს, რომელსაც `TryStreamExt::try_next`-ით კითხულობთ.

`next_cursor` არის გაუმჭვირვალე keyset-პოზიცია, რომელიც მიბმულია თავის კოლექციას, გზას, ფილტრს, დალაგებასა და აგრეგატს. არასოდეს გააანალიზოთ ან თავად შექმნათ ის და ნუ გამოიყენებთ მას სხვა ფილტრით ან დალაგებით; Torii ამას `invalid_cursor`-ით უარყოფს. `limit`, `select` და `include_total` შეიძლება გვერდებს შორის შეიცვალოს. გვერდებს შორის ჩამატებული ან წაშლილი მწკრივები არასოდეს იწვევს შემდგომ გვერდზე უკავშირო მწკრივების გამეორებას ან გამოტოვებას.

### 5. JSON მოთხოვნის გაგზავნა და მწკრივების აგრეგირება {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` იმავე პარამეტრებს JSON ობიექტის სახით იღებს. მის `filter`-ს ასევე შეუძლია გამოიყენოს JSON ფორმა, რომელსაც პროგრამები აგებს: კვანძები `op`-ით (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` ან `is_null`) და `args`-ით. JSON ფორმაში ათწილადები ზუსტი სტრიქონებია, მაგალითად `"10.5"`.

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

მხოლოდ `POST` იღებს `aggregate`-ს, რომელიც გაფილტრულ მწკრივებს აჯგუფებს და `select`-თან ერთად ვერ გამოიყენება. `having` ჯგუფებს ფილტრავს, ხოლო `sort`-ს შეუძლია ჯგუფის ველებისა და მეტრიკების ალიასების გამოყენება:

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

ფუნქციებია `count`, `sum`, `min`, `max`, `avg` და `distinct_count`. აგრეგატი იღებს მაქსიმუმ 8 `group_by` ველს და 16 მეტრიკას. აგრეგატები და `include_total` დამთხვევების სრულ სიმრავლეს ასკანირებს, ამიტომ მოითხოვეთ ისინი მხოლოდ საჭიროებისას. `total` და `count` ზუსტია; `avg` ნულისკენ ამრგვალებს ექვს ათწილად ნიშნამდე ან ჯამის მასშტაბამდე, რომელიც მათგან მეტია.

### 6. ტრანზაქციების ისტორიის გვერდებად დათვალიერება {#_6-page-through-transaction-history}

ტრანზაქციები (`POST /v1/transactions/query`), ანგარიშის ტრანზაქციები (`/v1/accounts/{account_id}/transactions`), ანგარიშის მოძრაობები (`/v1/accounts/{account_id}/history`), ხელშეკრულებების აქტივობა (`/v1/contracts/activity`) და ხელშეკრულებების მოვლენები (`/v1/contracts/events`) ისტორიის კოლექციებია. მწკრივები უახლესიდან იწყება და კურსორი ბლოკის კოორდინატებს ინახავს, ამიტომ გვერდების დათვალიერებისას დადასტურებული ტრანზაქციები შემდგომ გვერდებს არასოდეს წაანაცვლებს. ისტორიის კოლექციები უარყოფს მორგებულ დალაგებას, `include_total=true`-ს და აგრეგაციას. ფილტრის ზედა დონის `and`-ში `block_height`-ის ქვედა ზღვარი სკანირებას ადრე ასრულებს:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

თითოეულ გვერდს სკანირების შეზღუდული ბიუჯეტი აქვს, ამიტომ შერჩევითმა ფილტრმა შეიძლება მოკლე ან ცარიელი გვერდი დააბრუნოს `next_cursor`-თან ერთად; მიჰყევით მას, სანამ `null` არ გახდება. თუ სკანირება ბიუჯეტს ამოწურავს მანამ, სანამ უსაფრთხო გაგრძელებას გასცემს, მოთხოვნა `query_scan_limit_exceeded`-ით ჩავარდება.

ტრანზაქციების მწკრივები შეიცავს `block_height`-სა და `block_index`-ს. სიის ტიპის ველი ემთხვევა, როცა რომელიმე ელემენტი ემთხვევა, ამიტომ `asset_definition_ids = "<DEFINITION_ID>"` ტოვებს ტრანზაქციებს, რომელთა ცხადი ინსტრუქციები, მათ შორის multisig-წინადადების შიგნით არსებული ინსტრუქციები, ამ განსაზღვრებას მიმართავს. ხელშეკრულებების გამოძახებების აქტივებზე ეფექტები ამ ველში არ აისახება. ანგარიშის მოძრაობები ამატებს `movement_index`-ს, ამიტომ ერთი ტრანზაქციის რამდენიმე მოძრაობა დამოუკიდებლად იყოფა გვერდებად, და ფილტრაციისთვის შეიცავს `asset_id`-სა და `asset_definition_id`-ს. ხელშეკრულებების მოვლენები დალაგებულია `block_height`-ის, `output_index`-ისა და `emission_index`-ის მიხედვით.

### 7. Explorer-ის ნაკადების წაკითხვა {#_7-read-explorer-feeds}

Explorer-ის ნაკადები იყენებს `GET /v1/explorer/{collection}`-სა და `POST /v1/explorer/{collection}/query`-ს `filter`-ით, `select`-ით, `limit`-ითა და `cursor`-ით. ნაკადებია `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` და `instructions/latest`. ისინი სერვერის ფიქსირებულ რიგს ინარჩუნებს, უარყოფს მორგებულ დალაგებას, `include_total=true`-ს და აგრეგაციას, ხოლო ნაგულისხმევად გვერდზე 25 მწკრივს აბრუნებს, მაქსიმუმ 100-ს. გაფილტრული გვერდი შეიძლება ცარიელი იყოს გაგრძელებით, ხოლო კურსორი აკავშირებს სრულ ფილტრს და გამომძახებლის ხილვადობას.

წევრობის სელექტორები, მაგალითად `domain` ანგარიშებზე, მხოლოდ ფილტრისთვისაა და გარე კონიუნქციაში სტრიქონის ერთ ტოლობას იღებს:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[ბოლო წერტილების ცნობარი](/ka/reference/torii-endpoints.md#collection-queries) თითოეული ნაკადის წევრობის სელექტორებს ჩამოთვლის.

### 8. ნებართვების, გამოწერებისა და მანიფესტების წაკითხვა SDK-დან {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

ეფექტური ნებართვების მწკრივები შეიცავს `name`-სა და `payload`-ს, როლებიდან მემკვიდრეობით მიღებული მინიჭებების ჩათვლით. გამოწერის გეგმები შეიცავს `id`-ს, `provider`-ს, `billing`-სა და `pricing`-ს; გამოწერები ბრტყელი მწკრივებია `id`-ით, `owned_by`-ით, პატარა ასოებით ჩაწერილი `status`-ით, მდგომარეობის ველებით, `invoice`-ითა და `plan`-ით. UAID მანიფესტების ჩანაწერები `items`-შია და გზაში მითითებული UAID-ით შემოიფარგლება. JavaScript, Python, Swift, Kotlin და C# SDKs კოლექციებისთვის ერთსა და იმავე მოთხოვნის პარამეტრებს, გვერდსა და კურსორის იტერატორს გვთავაზობს.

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

## შემოწმება {#verify}

ზუსტი დომენის ფილტრი უნდა დაბრუნდეს მხოლოდ `universal.universal`. შეამოწმეთ შედეგი, ნაცვლად იმისა, რომ დათვალოთ წარმატებული CLI გასვლა მარტო:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

გვერდებად დაყოფილი აპლიკაციის მოთხოვნებისთვის ასევე შეამოწმეთ, რომ ID-ები გვერდებს შორის არ მეორდება, მოთხოვნილი ლოგიკური ლიმიტი არასოდეს გადაიჭარბება და უარყოფილი კურსორის შემთხვევაში მოთხოვნა დოკუმენტირებული საკონტროლო წერტილიდან თავიდან იწყება.

## პრობლემების აღმოფხვრა {#troubleshooting}

- ცალკეული მოთხოვნა არ იღებს განმეორებადი ფილტრების, დალაგების, გვერდების ან ჩამოტვირთვის პარამეტრებს. გამოიყენეთ შესაბამისი სიის მოთხოვნა, როდესაც ეს კონტროლები საჭიროა.
- `limit` გვერდის ზომაა და არა მთლიანი შედეგი: მინიმუმ 1 და მაქსიმუმ კვანძის `torii.app_api_max_list_limit` (ნაგულისხმევად 500); Torii-ის ნაგულისხმევი მნიშვნელობაა 100. მეტის წასაკითხად მიჰყევით `next_cursor`-ს, `--all`-ს ან SDK-ის იტერატორს.
- `invalid_cursor` ნიშნავს, რომ კურსორი არასწორად არის ფორმირებული ან სხვა კოლექციას, გზას, ფილტრს, დალაგებას ან აგრეგატს ეკუთვნის. თავიდან დაიწყეთ მოთხოვნა; ნუ ეცდებით გაუმჭვირვალე მნიშვნელობის შეკეთებას.
- შერჩევითმა ფილტრმა შეიძლება დააბრუნოს მოკლე ან ცარიელი გვერდი არაცარიელი `next_cursor`-ით. მიჰყევით მას, სანამ ის `null` არ გახდება.
- `--filter` და HTTP-ის `filter` პარამეტრი Torii-ის ტექსტურ გრამატიკას იღებს, მაგალითად `id = "universal.universal"` ან `exists(metadata.tier)`. JSON-ის პრედიკატის ობიექტი ფილტრის ტექსტი არ არის და არასწორი `filter`-ის სახით ჩავარდება; JSON ფორმას მხოლოდ `POST …/query`-ის სხეული იღებს.
- `invalid_filter` პოზიციით, მაგალითად `(column 17)`, სინტაქსურ შეცდომაზე მიუთითებს. `&&`-ის, `||`-ისა და `!`-ის ნაცვლად გამოიყენეთ `and`, `or` და `not`, ტექსტური მნიშვნელობები ჩასვით ბრჭყალებში, ხოლო გზის სეგმენტები, მაგალითად `display-name`, — უკუაპოსტროფებში.
- უცნობი კოლექციის ველისთვის `details.expected` მისაღებ ველებს ჩამოთვლის, ხოლო `details.hint`, თუ არსებობს, გვთავაზობს მსგავს სახელს ან `metadata.<key>` გზას. უცნობი პარამეტრისთვის ან სხეულის წევრისთვის `invalid_query` მისაღებ სახელებს ჩამოთვლის. CLI ამ მინიშნებებს ბეჭდავს და არასწორი დროშებისა და Torii-ის `invalid_*` უარყოფებისას `4` სტატუსით სრულდება.
- `query_scan_limit_exceeded` მოიცავს მწკრივების, ჯგუფებისა და განსხვავებული მნიშვნელობების ლიმიტებს, ასევე ისტორიის სკანირებებს, რომლებიც უსაფრთხო გაგრძელებას ვერ ქმნის. შეავიწროვეთ ფილტრი, მაგალითად ისტორიის კოლექციებზე `block_height`-ის საზღვრებით. `query_capacity_exceeded` შეიძლება ნიშნავდეს, რომ წაკითხვამ დაშვებულ ბაიტების ბიუჯეტს გადააჭარბა; გამოიყენეთ უფრო პატარა გვერდი ან უფრო შერჩევითი მოთხოვნა.
- მწკრივებს შეიძლება ახალი ველები დაემატოს; უგულებელყავით ველები, რომლებიც თქვენმა კლიენტმა არ იცის.
- ფართო, შეუზღუდავი მოთხოვნები ზრდის ქსელის კვანძების დატვირთვას და კლიენტის მეხსიერების მოხმარებას. დააყენეთ მომხმარებელი კოდისთვის შესაფერისი ლოგიკური ლიმიტი და გვერდის ზომა.
- ხელმოწერილი `/v1/query` ჩამონათვალის API არ არის. ის უშვებს ერთეულოვან მოთხოვნებს და იტერირებადი მოთხოვნების რამდენიმე ფილტრის გარეშე დაწყებას, ხოლო სხვებს, მაგალითად `FindDomains`-ს ან `FindAssetDefinitions`-ს, `signed_query_shape_not_admitted`-ით უარყოფს. კოლექციების საბოლოო წერტილები, CLI-ის `list` ბრძანებები და SDK-ის კოლექციების წამკითხველები ფილტრის, დალაგებისა და კურსორის ერთსა და იმავე გრამატიკას იყენებენ.

## წყარო და შესაბამისი დოკუმენტები {#source-and-related-docs}

- [Torii-ის კოლექციების მოთხოვნების კონტრაქტი დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [მოთხოვნების საერთო ენა დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [CLI-ის კოლექციების დროშები დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Rust-ის კოლექციების წაკითხვა და კურსორის იტერატორი დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [ხელმოწერილი მოთხოვნების დაშვება დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [კითხვები](/ka/blockchain/queries.md)
- [შეკითხვის რეფერენცია](/ka/reference/queries.md)
- [Torii-ის კოლექციების ბოლო წერტილები](/ka/reference/torii-endpoints.md#collection-queries)
- [მოვლენების ნაკადი](/ka/cookbook/stream-events.md)
- [JavaScript და TypeScript](/ka/guide/tutorials/javascript.md)
