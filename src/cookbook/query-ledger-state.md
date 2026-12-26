# Query Ledger State

## Outcome

Read and project Taira JSON resources, then use Torii collection queries
over HTTP, from the CLI, and from the SDKs with filters, sorting,
server-side projection, aggregates, page limits, and opaque `next_cursor`
continuation. You will also page through transaction history and Explorer
feeds, and keep listings off signed typed queries, which do not filter,
sort, or project them.

## Prerequisites

- `curl`, `jq`, Node.js 24, and the current `iroha` CLI.
- Read-only Taira access.
- For the CLI examples, a client config for Taira or a generated local
  network.
- For the Rust example, a project pinned to the same Iroha source revision
  as the target network.
- For the SDK examples, `@iroha/iroha-js` or `iroha_python` from that
  revision.

## Steps

### 1. Page through a public Taira resource

Resource routes are useful for dashboards and smoke checks. Ask for JSON,
bound every page, and project only the fields the application needs after
checking the response.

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

This HTTP surface pages with `limit` and an opaque `next_cursor`; send it
back unchanged as `cursor` until it is `null`. `total` appears only when you
request `include_total=true`, which costs a full scan.

### 2. Filter a collection with the CLI

The CLI sends the filter, projection, and page size to the collection
endpoint and prints one page, `{items, next_cursor}`. Add `--all` to follow
`next_cursor` until it is `null`.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Filtering happens before paging. Each collection accepts only its own
fields; an unknown field returns `invalid_filter` instead of matching
nothing.

Filters read like a SQL `WHERE` clause:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Comparisons are `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, and
`not in [...]`; `exists(field)`, `field is null`, and `field is not null`
test presence. Combine them with `and`, `or`, `not`, and parentheses.
`metadata.<key>` addresses one metadata entry; quote a path segment that is
not an identifier, such as `display-name`, with backticks. Decimals are
exact, so `10.5` and `"10.5"` are the same literal. `!=` and `not in` also
match rows that lack the field.

Every collection `list` command, including `ledger asset list`, `tx list`,
and the `explorer` commands, takes the same flags: `--filter` (alias
`--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all`, and
`--include-total`. With `-o jsonl`, `--all` prints one row per line as
pages arrive:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Sort by a stable metadata key

Collection sort keys accept declared fields and `metadata.<key>`; prefix a
key with `-` for descending order. Rows without the key sort first in
ascending order and ties follow row identity, so use a key populated
consistently across the collection.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` is a server-side projection: `--select id,metadata` returns only
those fields, and an unknown field returns `invalid_select`. Each selected
field keeps its JSON path from the full row, so
`select=id,alias_binding.status` on asset definitions yields
`{"id": …, "alias_binding": {"status": …}}`, with `null` for a field the
row lacks. Signed typed queries always return whole items, so project their
results client-side with `jq` or JavaScript as above.

### 4. Let the Rust iterator follow opaque cursors

`limit` sets the page size. The iterator returned by `list` requests the
next page with the server's `next_cursor` only after the current page is
consumed, and `take` bounds the logical result. Here `client` is an
`iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` returns one page with its
`next_cursor`. `iroha::collections` re-exports Torii's shared query
language, so a filter built as
`field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()`
renders and validates exactly as Torii parses it. The async
`iroha::client::Client` has the same methods; its `list` returns a stream
that you read with `TryStreamExt::try_next`.

A `next_cursor` is an opaque keyset position bound to its collection, path,
filter, sort, and aggregate. Never parse or synthesize it, and do not reuse
it with a different filter or sort; Torii rejects that with
`invalid_cursor`. `limit`, `select`, and `include_total` may change between
pages. Rows inserted or removed between pages never make a later page
repeat or skip unrelated rows.

### 5. Send a JSON query and aggregate rows

`POST …/query` takes the same controls as a JSON object. Its `filter` can
also use the JSON form that programs build: nodes with `op` (`and`, `or`,
`not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists`, or
`is_null`) and `args`. Decimals in the JSON form are exact strings such as
`"10.5"`.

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

Only `POST` accepts `aggregate`, which groups the filtered rows and cannot
be combined with `select`. `having` filters the groups, and `sort` may use
group fields and metric aliases:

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

The functions are `count`, `sum`, `min`, `max`, `avg`, and
`distinct_count`. An aggregate takes at most 8 `group_by` fields and 16
metrics. Aggregates and `include_total` scan the complete match set, so
request them only when you need them. `total` and `count` are exact; `avg`
rounds toward zero at six decimal places or the sum's scale, whichever is
greater.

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
to 25 rows per page with a maximum of 100. A filtered page can be empty with a
continuation, and the cursor binds the complete filter and the caller's
visibility.

Membership selectors such as `domain` on accounts are filter-only and take
one string equality in the outer conjunction:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

The [endpoint reference](/reference/torii-endpoints.md#collection-queries)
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
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

For paginated application queries, also test that IDs do not repeat across
pages, the requested logical limit is never exceeded, and a rejected cursor
restarts from a documented checkpoint.

## Troubleshooting

- A singular query does not accept iterable filter, sort, pagination, or
  fetch parameters. Use the corresponding list query when those controls
  are needed.
- `limit` is the page size, not the total result: at least 1 and at most
  the node's `torii.app_api_max_list_limit` (default 500); Torii's default
  is 100. Follow `next_cursor`, `--all`, or the SDK iterator to read more.
- `invalid_cursor` means the cursor is malformed or belongs to a different
  collection, path, filter, sort, or aggregate. Restart the query; do not
  attempt to repair the opaque value.
- A selective filter can return a short or empty page with a non-null
  `next_cursor`. Keep following it until it is `null`.
- `--filter` and the HTTP `filter` parameter take Torii's text grammar, such
  as `id = "universal.universal"` or `exists(metadata.tier)`. A JSON
  predicate object is not filter text and fails as an invalid `filter`;
  only a `POST …/query` body accepts the JSON form.
- `invalid_filter` with a position such as `(column 17)` points at a syntax
  error. Use `and`, `or`, and `not` instead of `&&`, `||`, and `!`, quote
  text values, and wrap path segments such as `display-name` in backticks.
- For an unknown collection field, `details.expected` lists the accepted
  fields, and `details.hint`, when present, suggests a similar name or a
  `metadata.<key>` path. For an unknown parameter or body member,
  `invalid_query` lists the accepted names. The CLI prints these hints and
  exits with status `4` for invalid flags and Torii's `invalid_*`
  rejections.
- `query_scan_limit_exceeded` covers row, group, and distinct-value limits,
  and history scans that cannot produce a safe continuation. Narrow the
  filter, for example with `block_height` bounds on history collections.
  `query_capacity_exceeded` can mean that the read exceeded its admitted
  byte budget; use a smaller page or a more selective query.
- Rows may gain fields; ignore fields your client does not know.
- Broad unbounded queries increase peer work and client memory. Set a
  logical limit and a page size appropriate to the consumer.
- Signed `/v1/query` is not the listing API. It admits singular queries and
  a few unfiltered iterable starts, and refuses others, such as
  `FindDomains` or `FindAssetDefinitions`, with
  `signed_query_shape_not_admitted`. Collection endpoints, CLI `list`
  commands, and SDK collection readers share one filter, sort, and cursor
  grammar.

## Source and related docs

- [Torii collection query contract at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Shared query language at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [CLI collection flags at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Rust collection reads and cursor iterator at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Signed query admission at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Queries](/blockchain/queries.md)
- [Query reference](/reference/queries.md)
- [Torii collection endpoints](/reference/torii-endpoints.md#collection-queries)
- [Stream events](/cookbook/stream-events.md)
- [JavaScript and TypeScript](/guide/tutorials/javascript.md)
