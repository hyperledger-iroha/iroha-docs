---
translation_locale: ka
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# რეესტრის მდგომარეობის მოთხოვნა {#query-ledger-state}

## შედეგი {#outcome}

წაიკითხეთ დომენები, ანგარიშები, აქტივები, NFT და ტრანზაქციები ფილტრებით, დალაგებით, ველების შერჩევითა და გვერდებად დაყოფით. მოთხოვნების ერთსა და იმავე ენას გამოიყენებთ HTTP-ით, CLI-ში და Rust-ში, ცალკეულ ჩანაწერებს კი ხელმოწერილი მოთხოვნით წაიკითხავთ.

## წინაპირობები {#prerequisites}

- `curl`, `jq`, Node.js 24 და `iroha` CLI-ს მიმდინარე ვერსია.
- Taira-ზე მხოლოდ წაკითხვის წვდომა.
- CLI და Rust მაგალითებისთვის: კლიენტის კონფიგურაცია Taira-სთვის ან გენერირებული [ლოკალური ქსელისთვის](/ka/get-started/launch-iroha.md).
- Rust-ის მაგალითისთვის — პროექტი, რომელიც Iroha-ს საწყისი კოდის იმავე რევიზიაზეა დაფიქსირებული, რომელსაც სამიზნე ქსელი იყენებს.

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

### 2. ფილტრაცია და პაკეტური წაკითხვა CLI-ით {#_2-filter-and-batch-with-the-cli}

CLI-ს `list` ბრძანებები იმავე მართვის საშუალებებს ბრძანების სტრიქონის პარამეტრების სახით იღებს:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

ფილტრებს აქვს ოპერატორები `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` და `is null`, რომლებიც `and`, `or` და `not`-ით ერთიანდება. სტრიქონული მნიშვნელობები ორმაგ ბრჭყალებში იწერება.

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

### 5. ერთი ჩანაწერის წაკითხვა ხელმოწერილი მოთხოვნით {#_5-read-one-record-with-a-signed-query}

ისეთი ბრძანებები, როგორიცაა `account get` და `ledger asset get`, ერთ ჩანაწერზე ხელმოწერილ მოთხოვნას აგზავნის. `ledger query stdin` ნებისმიერ მხარდაჭერილ მოთხოვნას JSON-ის სახით აგზავნის, მაგალითად ქსელის პარამეტრებისას:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

ხელმოწერა ქსელს საშუალებას აძლევს დააბრუნოს მონაცემები, რომელთა წაკითხვაც მხოლოდ თქვენს ანგარიშს შეუძლია. მოთხოვნების ტიპები ჩამოთვლილია გვერდზე [მოთხოვნების ცნობარი](/ka/reference/queries.md).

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
- `signed_query_shape_not_admitted` ნიშნავს, რომ ხელმოწერილმა მოთხოვნამ სია მოითხოვა. ამის ნაცვლად კოლექციის ბრძანება გამოიყენეთ. ხელმოწერილი მოთხოვნები იღებს ერთი ჩანაწერის ტიპებსა და ID-ების რამდენიმე სრულ სიას.
- `query_scan_limit_exceeded` ნიშნავს, რომ მოთხოვნა ზედმეტად ბევრ ჩანაწერს კითხულობს. დაამატეთ ფილტრი `id`-ზე ან მოაცილეთ `include_total`.
- საჯარო კვანძი ხელმოუწერელ მოთხოვნაზე მხოლოდ საჯარო მონაცემებს აბრუნებს. თუ ჩანაწერი არ ჩანს, მიზეზი შეიძლება ხილვადობის წესი იყოს და არა ობიექტის არარსებობა.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [კოლექციების მოთხოვნის სპეციფიკაცია დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [ხელმოწერილი მოთხოვნის JSON დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [კოლექციების მოთხოვნის Rust მაგალითი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [მოთხოვნები](/ka/blockchain/queries.md)
- [მოთხოვნების ცნობარი](/ka/reference/queries.md)
- [JavaScript და TypeScript](/ka/guide/tutorials/javascript.md)
