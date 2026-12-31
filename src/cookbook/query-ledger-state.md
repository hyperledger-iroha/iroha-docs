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
- For the SDK examples, `@iroha/iroha-js` or `iroha_python` from that
  revision.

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

The functions are `count`, `sum`, `min`, `max`, `avg`, and
`distinct_count`. An aggregate takes at most 8 `group_by` fields and 16
metrics. Aggregates and `include_total` scan the complete match set, so
request them only when you need them. `total` and `count` are exact; `avg`
rounds toward zero at six decimal places or the sum's scale, whichever is
greater.

`POST …/query` takes the same controls as a JSON object. Its `filter` can
also use the JSON form that programs build: nodes with `op` (`and`, `or`,
`not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists`, or
`is_null`) and `args`. Decimals in the JSON form are exact strings such as
`"10.5"`.

### 2. Filter and batch with the CLI

The CLI `list` commands take the same controls as options:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Comparisons are `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, and
`not in [...]`; `exists(field)`, `field is null`, and `field is not null`
test presence. Combine them with `and`, `or`, `not`, and parentheses.
`metadata.<key>` addresses one metadata entry; quote a path segment that is
not an identifier, such as `display-name`, with backticks. Decimals are
exact, so `10.5` and `"10.5"` are the same literal. `!=` and `not in` also
match rows that lack the field.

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

Collection sort keys accept declared fields and `metadata.<key>`; prefix a
key with `-` for descending order. Rows without the key sort first in
ascending order and ties follow row identity, so use a key populated
consistently across the collection.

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

A `next_cursor` is an opaque keyset position bound to its collection, path,
filter, sort, and aggregate. Never parse or synthesize it, and do not reuse
it with a different filter or sort; Torii rejects that with
`invalid_cursor`. `limit`, `select`, and `include_total` may change between
pages. Rows inserted or removed between pages never make a later page
repeat or skip unrelated rows.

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

### 6. Page through transaction history

Transactions (`POST /v1/transactions/query`), account transactions
(`/v1/accounts/{account_id}/transactions`), account movements
(`/v1/accounts/{account_id}/history`), contract activity
(`/v1/contracts/activity`), and contract events (`/v1/contracts/events`)
are history collections. Rows come newest first and the cursor holds block
coordinates, so transactions committed while you page never shift later
pages. History collections reject custom sorting, `include_total=true`, and
aggregation. A lower bound on `block_height` in the filter's top-level
`and` ends the scan early:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

Each page has a bounded scan budget, so a selective filter can return a
short or empty page together with a `next_cursor`; keep following it until
it is `null`. If the scan exhausts its budget before it can issue a safe
continuation, the request fails with `query_scan_limit_exceeded`.

Transaction rows carry `block_height` and `block_index`. A list field
matches when any element does, so `asset_definition_ids = "<DEFINITION_ID>"`
keeps transactions whose explicit instructions, including instructions
inside a multisig proposal, reference that definition. Asset effects of
contract calls are absent from this field. Account movements add
`movement_index`, so several movements of one transaction page
independently, and carry `asset_id` and `asset_definition_id` for
filtering. Contract events are ordered by `block_height`, `output_index`,
and `emission_index`.

### 7. Read Explorer feeds

Explorer feeds use `GET /v1/explorer/{collection}` and
`POST /v1/explorer/{collection}/query` with `filter`, `select`, `limit`,
and `cursor`. The feeds are `accounts`, `domains`, `asset-definitions`,
`assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`,
`instructions`, and `instructions/latest`. They keep a fixed server order,
reject custom sorting, `include_total=true`, and aggregation, and default
to 25 rows per page with a maximum of 100, or 1,000 for `blocks`. A filtered
page can be empty with a continuation, and the cursor binds the complete
filter and the caller's visibility.

Membership selectors such as `domain` on accounts are filter-only and take
one string equality in the outer conjunction:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

The [endpoint reference](/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors)
lists the membership selectors of each feed.

### 8. Read permissions, subscriptions, and manifests from an SDK

Effective permission rows contain `name` and `payload`, including grants
inherited from roles. Subscription plans contain `id`, `provider`,
`billing`, and `pricing`; subscriptions are flat rows with `id`,
`owned_by`, a lower-case `status`, state fields, `invoice`, and `plan`.
UAID manifest records are in `items`, scoped by the UAID in the path. The
JavaScript, Python, Swift, Kotlin, and C# SDKs expose the same query
controls, page, and cursor iterator for collections.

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
- `--filter` and the HTTP `filter` parameter take Torii's text grammar, such
  as `id = "universal.universal"` or `exists(metadata.tier)`. A JSON
  predicate object is not filter text and fails as an invalid `filter`;
  only a `POST …/query` body accepts the JSON form.
- `signed_query_shape_not_admitted` means that a signed query asked for a
  listing. Use a collection command instead. Signed queries accept single-record
  types and a few complete ID lists.
- `query_scan_limit_exceeded` covers row, group, and distinct-value limits,
  and history scans that cannot produce a safe continuation. Narrow the
  filter, for example with `block_height` bounds on history collections.
  `query_capacity_exceeded` can mean that the read exceeded its admitted
  byte budget; use a smaller page or a more selective query.
- Rows may gain fields; ignore fields your client does not know.
- A public node returns only public data to an unsigned request. A missing row
  can be a visibility rule, not an absent object.

## Source and related docs

- [Collection query specification at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [Signed query JSON at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Shared query language at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [CLI collection flags at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Rust collection reads and cursor iterator at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Rust collection query example at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Queries](/blockchain/queries.md)
- [Query reference](/reference/queries.md)
- [Torii collection endpoints](/reference/torii-endpoints.md#collection-queries)
- [Stream events](/cookbook/stream-events.md)
- [JavaScript and TypeScript](/guide/tutorials/javascript.md)
