# Query Ledger State

## Outcome

Read domains, accounts, assets, NFTs, and transactions with filters, sorting,
field selection, and paging. You will use the same query language over HTTP, in
the CLI, and in Rust, and read single records with a signed query.

## Prerequisites

- `curl`, `jq`, Node.js 24, and the current `iroha` CLI.
- Read-only Taira access.
- For the CLI and Rust examples, a client config for Taira or a generated
  [local network](/get-started/launch-iroha.md).
- For the Rust example, a project pinned to the same Iroha source revision
  as the target network.

## Steps

### 1. Page through a public Taira resource

Every collection accepts the same controls:

| Control | Example | Meaning |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | rows to keep, written like a SQL `WHERE` clause |
| `sort` | `-quantity,id` | sort keys; `-` means descending |
| `select` | `id,name` | fields to return |
| `limit` | `50` | rows per page; the default is 100 and nodes allow up to 500 by default |
| `cursor` | the previous `next_cursor` | continue after a page |
| `include_total` | `true` | also return the exact number of matching rows |

A page contains `items` and `next_cursor`. Read pages until `next_cursor` is
`null`. A page can be short, or even empty, and still have a cursor.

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

A total costs a full scan, so ask for it only when you show it.

Long filters fit better in a `POST` body. `POST` can also group rows and compute
totals per group. This counts the domains of each owner:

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

### 2. Filter and batch with the CLI

The CLI `list` commands take the same controls as options:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Filters support `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)`, and
`is null`, combined with `and`, `or`, and `not`. Strings use double quotes.

`--all` follows every cursor. With `-o jsonl`, it prints one row per line as the
pages arrive:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Filter by metadata and select fields

`metadata.<key>` addresses one metadata entry. Filter on it, sort by it, or
return it. Put a key that is not a plain identifier in backticks:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

### 4. Page from Rust

The Rust client builds the same query from typed parts. `list_page` reads one
page, and `list` returns an iterator that fetches further pages when it needs
them:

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

### 5. Read one record with a signed query

Commands such as `account get` and `ledger asset get` send a signed query for one
record. `ledger query stdin` sends any supported query as JSON, for example the
network parameters:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

The signature lets the network return data that only your account may read. The
[query reference](/reference/queries.md) lists the query types.

## Verify

The exact domain filter should return only `universal.universal`. Verify
the result rather than counting a successful CLI exit alone:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

For paginated application queries, also test that IDs do not repeat across
pages and that your code stops when `next_cursor` is `null`.

## Troubleshooting

- `400 invalid_query` lists the accepted parameter names. Each control may
  appear only once.
- `400 invalid_filter` gives the column of a syntax error, or the closest field
  name when a field is unknown. In a shell, put the whole filter in single
  quotes.
- `400 invalid_cursor` means that the filter, sort, or path changed between
  pages. Start again from the first page. `limit` and `select` may change.
- `signed_query_shape_not_admitted` means that a signed query asked for a
  listing. Use a collection command instead. Signed queries accept single-record
  types and a few complete ID lists.
- `query_scan_limit_exceeded` means that the query reads too many rows. Add an
  `id` filter or remove `include_total`.
- A public node returns only public data to an unsigned request. A missing row
  can be a visibility rule, not an absent object.

## Source and related docs

- [Collection query specification at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [Signed query JSON at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Rust collection query example at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Queries](/blockchain/queries.md)
- [Query reference](/reference/queries.md)
- [JavaScript and TypeScript](/guide/tutorials/javascript.md)
