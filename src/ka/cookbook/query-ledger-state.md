---
translation_locale: ka
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# რეესტრის მდგომარეობის მოთხოვნა {#query-ledger-state}

## შედეგი {#outcome}

წაიკითხეთ დომენები, ანგარიშები, აქტივები, NFT და ტრანზაქციები ფილტრებით, დალაგებით, ველების შერჩევითა და გვერდებად დაყოფით. მოთხოვნების ერთსა და იმავე ენას გამოიყენებთ HTTP-ით, CLI-ში და Rust-ში, ცალკეულ ჩანაწერებს კი ხელმოწერილი მოთხოვნით წაიკითხავთ.

## წინაპირობები {#prerequisites}

- `curl`, `jq`, Node.js 24 და `iroha` CLI-ს მიმდინარე ვერსია.
- Taira-ზე მხოლოდ წაკითხვის წვდომა.
- CLI და Rust მაგალითებისთვის: კლიენტის კონფიგურაცია Taira-სთვის ან გენერირებული [ლოკალური ქსელისთვის](/ka/get-started/launch-iroha.md).
- Rust-ის მაგალითისთვის — პროექტი, რომელიც Iroha-ს საწყისი კოდის იმავე რევიზიაზეა დაფიქსირებული, რომელსაც სამიზნე ქსელი იყენებს.
- SDK-ის მაგალითებისთვის — `@iroha/iroha-js` ან `iroha_python` იმავე რევიზიიდან.

## ნაბიჯები {#steps}

### 1. Taira-ს საჯარო რესურსის გვერდებად წაკითხვა {#_1-page-through-a-public-taira-resource}

ყველა კოლექცია ერთსა და იმავე პარამეტრებს იღებს:

| პარამეტრი | მაგალითი | მნიშვნელობა |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | დასატოვებელი ჩანაწერები, დაწერილი SQL `WHERE` პირობის მსგავსად |
| `sort` | `-quantity,id` | დალაგების გასაღებები; `-` კლებადობას ნიშნავს |
| `select` | `id,name` | დასაბრუნებელი ველები |
| `limit` | `50` | ჩანაწერები ერთ გვერდზე; ნაგულისხმევია 100, კვანძები კი ნაგულისხმევად 500-მდე უშვებს |
| `cursor` | წინა `next_cursor` | გვერდის შემდეგ გაგრძელება |
| `include_total` | `true` | შესაბამისი ჩანაწერების ზუსტი რაოდენობის დაბრუნებაც |

გვერდი შეიცავს ველებს `items` და `next_cursor`. კითხულობდით გვერდებს, სანამ `next_cursor` `null` არ გახდება. გვერდი შეიძლება არასრული ან სულაც ცარიელი იყოს და კურსორი მაინც ჰქონდეს.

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

ჯამური რაოდენობა სრულ სკანირებას მოითხოვს, ამიტომ მხოლოდ მაშინ ითხოვეთ, როცა მას აჩვენებთ.

გრძელი ფილტრები უმჯობესია `POST`-ის ტანში მოათავსოთ. `POST`-ს ჩანაწერების დაჯგუფება და თითოეული ჯგუფის ჯამების გამოთვლაც შეუძლია. ეს მაგალითი თითოეული მფლობელის დომენებს ითვლის:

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

ფუნქციებია `count`, `sum`, `min`, `max`, `avg` და `distinct_count`. აგრეგატი იღებს მაქსიმუმ 8 `group_by` ველს და 16 მეტრიკას. აგრეგატები და `include_total` დამთხვევების სრულ სიმრავლეს ასკანირებს, ამიტომ მოითხოვეთ ისინი მხოლოდ საჭიროებისას. `total` და `count` ზუსტია; `avg` ნულისკენ ამრგვალებს ექვს ათწილად ნიშნამდე ან ჯამის მასშტაბამდე, რომელიც მათგან მეტია.

`POST …/query` იმავე პარამეტრებს JSON ობიექტის სახით იღებს. მის `filter`-ს ასევე შეუძლია გამოიყენოს JSON ფორმა, რომელსაც პროგრამები აგებს: კვანძები `op`-ით (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` ან `is_null`) და `args`-ით. JSON ფორმაში ათწილადები ზუსტი სტრიქონებია, მაგალითად `"10.5"`.

### 2. ფილტრაცია და პაკეტური წაკითხვა CLI-ით {#_2-filter-and-batch-with-the-cli}

CLI-ს `list` ბრძანებები იმავე მართვის საშუალებებს ბრძანების სტრიქონის პარამეტრების სახით იღებს:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

შედარებებია `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` და `not in [...]`; `exists(field)`, `field is null` და `field is not null` ველის არსებობას ამოწმებს. გააერთიანეთ ისინი `and`-ით, `or`-ით, `not`-ით და ფრჩხილებით. `metadata.<key>` მეტამონაცემების ერთ ჩანაწერს მიმართავს; გზის სეგმენტი, რომელიც იდენტიფიკატორი არ არის, მაგალითად `display-name`, ჩასვით უკუაპოსტროფებში (backtick). ათწილადები ზუსტია, ამიტომ `10.5` და `"10.5"` ერთი და იგივე ლიტერალია. `!=` და `not in` ასევე ემთხვევა მწკრივებს, რომლებსაც ეს ველი არ აქვთ.

`--all` ყველა კურსორს მიჰყვება. `-o jsonl`-ით ის გვერდების მოსვლისთანავე თითო ხაზზე თითო ჩანაწერს ბეჭდავს:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. მეტამონაცემებით ფილტრაცია და ველების შერჩევა {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` მეტამონაცემების ერთ ჩანაწერს მიმართავს. მისით შეგიძლიათ გაფილტვრა, დალაგება ან მისი დაბრუნება. თუ გასაღები უბრალო იდენტიფიკატორი არ არის, შებრუნებულ ბრჭყალებში (backtick) ჩასვით:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

კოლექციის დალაგების გასაღებები იღებს გამოცხადებულ ველებს და `metadata.<key>`-ს; კლებადი რიგისთვის გასაღებს წინ დაურთეთ `-`. გასაღების არმქონე მწკრივები ზრდადი რიგით პირველები ლაგდება, ხოლო თანაბარ მნიშვნელობებს მწკრივის იდენტობა განსაზღვრავს, ამიტომ გამოიყენეთ გასაღები, რომელიც მთელ კოლექციაში თანმიმდევრულადაა შევსებული.

### 4. გვერდების წაკითხვა Rust-ით {#_4-page-from-rust}

Rust კლიენტი იმავე მოთხოვნას ტიპიზებული ნაწილებისგან აგებს. `list_page` ერთ გვერდს კითხულობს, `list` კი აბრუნებს იტერატორს, რომელსაც შემდეგი გვერდები საჭიროებისამებრ მოაქვს:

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

`next_cursor` არის გაუმჭვირვალე keyset-პოზიცია, რომელიც მიბმულია თავის კოლექციას, გზას, ფილტრს, დალაგებასა და აგრეგატს. არასოდეს გააანალიზოთ ან თავად შექმნათ ის და ნუ გამოიყენებთ მას სხვა ფილტრით ან დალაგებით; Torii ამას `invalid_cursor`-ით უარყოფს. `limit`, `select` და `include_total` შეიძლება გვერდებს შორის შეიცვალოს. გვერდებს შორის ჩამატებული ან წაშლილი მწკრივები არასოდეს იწვევს შემდგომ გვერდზე უკავშირო მწკრივების გამეორებას ან გამოტოვებას.

### 5. ერთი ჩანაწერის წაკითხვა ხელმოწერილი მოთხოვნით {#_5-read-one-record-with-a-signed-query}

ისეთი ბრძანებები, როგორიცაა `account get` და `ledger asset get`, ერთ ჩანაწერზე ხელმოწერილ მოთხოვნას აგზავნის. `ledger query stdin` ნებისმიერ მხარდაჭერილ მოთხოვნას JSON-ის სახით აგზავნის, მაგალითად ქსელის პარამეტრებისას:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

ხელმოწერა ქსელს საშუალებას აძლევს დააბრუნოს მონაცემები, რომელთა წაკითხვაც მხოლოდ თქვენს ანგარიშს შეუძლია. მოთხოვნების ტიპები ჩამოთვლილია გვერდზე [მოთხოვნების ცნობარი](/ka/reference/queries.md).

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

Explorer-ის ნაკადები იყენებს `GET /v1/explorer/{collection}`-სა და `POST /v1/explorer/{collection}/query`-ს `filter`-ით, `select`-ით, `limit`-ითა და `cursor`-ით. ნაკადებია `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` და `instructions/latest`. ისინი სერვერის ფიქსირებულ რიგს ინარჩუნებს, უარყოფს მორგებულ დალაგებას, `include_total=true`-ს და აგრეგაციას, ხოლო ნაგულისხმევად გვერდზე 25 მწკრივს აბრუნებს, მაქსიმუმ 100-ს, `blocks`-ისთვის კი — 1,000-ს. გაფილტრული გვერდი შეიძლება ცარიელი იყოს გაგრძელებით, ხოლო კურსორი აკავშირებს სრულ ფილტრს და გამომძახებლის ხილვადობას.

წევრობის სელექტორები, მაგალითად `domain` ანგარიშებზე, მხოლოდ ფილტრისთვისაა და გარე კონიუნქციაში სტრიქონის ერთ ტოლობას იღებს:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

[ბოლო წერტილების ცნობარი](/ka/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) თითოეული ნაკადის წევრობის სელექტორებს ჩამოთვლის.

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

დომენის ზუსტმა ფილტრმა მხოლოდ `universal.universal` უნდა დააბრუნოს. შეამოწმეთ თავად შედეგი და ნუ დასჯერდებით CLI-ს წარმატებით დასრულებას:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

აპლიკაციის გვერდებად დაყოფილ მოთხოვნებში ისიც შეამოწმეთ, რომ ID-ები გვერდებს შორის არ მეორდება და თქვენი კოდი ჩერდება, როცა `next_cursor` არის `null`.

## პრობლემების აღმოფხვრა {#troubleshooting}

- `400 invalid_query` მისაღები პარამეტრების სახელებს ჩამოთვლის. თითოეული პარამეტრი მხოლოდ ერთხელ შეიძლება იყოს მითითებული.
- `400 invalid_filter` უთითებს სინტაქსური შეცდომის პოზიციას ან, თუ ველი უცნობია, მასთან ყველაზე ახლოს მყოფ ველის სახელს. გარსში (shell) მთელი ფილტრი ერთმაგ ბრჭყალებში ჩასვით.
- `400 invalid_cursor` ნიშნავს, რომ გვერდებს შორის ფილტრი, დალაგება ან მისამართის გზა შეიცვალა. თავიდან, პირველი გვერდიდან დაიწყეთ. `limit` და `select` შეიძლება შეიცვალოს.
- `--filter` და HTTP-ის `filter` პარამეტრი Torii-ის ტექსტურ გრამატიკას იღებს, მაგალითად `id = "universal.universal"` ან `exists(metadata.tier)`. JSON-ის პრედიკატის ობიექტი ფილტრის ტექსტი არ არის და არასწორი `filter`-ის სახით ჩავარდება; JSON ფორმას მხოლოდ `POST …/query`-ის სხეული იღებს.
- `signed_query_shape_not_admitted` ნიშნავს, რომ ხელმოწერილმა მოთხოვნამ სია მოითხოვა. ამის ნაცვლად კოლექციის ბრძანება გამოიყენეთ. ხელმოწერილი მოთხოვნები იღებს ერთი ჩანაწერის ტიპებსა და ID-ების რამდენიმე სრულ სიას.
- `query_scan_limit_exceeded` მოიცავს მწკრივების, ჯგუფებისა და განსხვავებული მნიშვნელობების ლიმიტებს, ასევე ისტორიის სკანირებებს, რომლებიც უსაფრთხო გაგრძელებას ვერ ქმნის. შეავიწროვეთ ფილტრი, მაგალითად ისტორიის კოლექციებზე `block_height`-ის საზღვრებით. `query_capacity_exceeded` შეიძლება ნიშნავდეს, რომ წაკითხვამ დაშვებულ ბაიტების ბიუჯეტს გადააჭარბა; გამოიყენეთ უფრო პატარა გვერდი ან უფრო შერჩევითი მოთხოვნა.
- მწკრივებს შეიძლება ახალი ველები დაემატოს; უგულებელყავით ველები, რომლებიც თქვენმა კლიენტმა არ იცის.
- საჯარო კვანძი ხელმოუწერელ მოთხოვნაზე მხოლოდ საჯარო მონაცემებს აბრუნებს. თუ ჩანაწერი არ ჩანს, მიზეზი შეიძლება ხილვადობის წესი იყოს და არა ობიექტის არარსებობა.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [კოლექციების მოთხოვნის სპეციფიკაცია დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [ხელმოწერილი მოთხოვნის JSON დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [მოთხოვნების საერთო ენა დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [CLI-ის კოლექციების დროშები დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Rust-ის კოლექციების წაკითხვა და კურსორის იტერატორი დამაგრებული წყარო კოდის რევიზიისას](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [კოლექციების მოთხოვნის Rust მაგალითი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [მოთხოვნები](/ka/blockchain/queries.md)
- [მოთხოვნების ცნობარი](/ka/reference/queries.md)
- [Torii-ის კოლექციების ბოლო წერტილები](/ka/reference/torii-endpoints.md#collection-queries)
- [მოვლენების ნაკადი](/ka/cookbook/stream-events.md)
- [JavaScript და TypeScript](/ka/guide/tutorials/javascript.md)
