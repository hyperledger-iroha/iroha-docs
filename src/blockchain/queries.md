# Queries

Event subscribers and filters can follow changes in blockchain state. Use a
query when you need a direct view of the current state.

Queries are small instruction-like objects. Send one to an Iroha peer to
receive details from its current world state view.

There are two ways to read:

| Way                   | Use it for                                                         | How it works                                                         |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Collection routes     | Lists in applications, dashboards, and scripts                     | JSON over `/v1/...` routes, with filters, sorting, and a page cursor |
| Signed ledger queries | One exact object, or a typed result in Rust or in a smart contract | A typed query such as `FindAccountById`, signed by an account        |

Both read the state of one peer after its latest applied block. A query never
changes the ledger and costs no fee.

A network may expose other information. Queryable world-state information is
the only kind guaranteed to be available on every Iroha network.

For each deployment of Iroha, there might be other available information.
For example, the availability of telemetry data is up to the network
administrators. It's entirely their decision whether or not they want to
allocate processing power to track the work instead of using it to do the
actual work. By contrast, some functions are always required, e.g. having
access to your account balance.

A collection route can [filter](#filters), [sort](#sorting), and
[page](#pagination) its results on the peer in one request.

What a query returns depends on the account that signs it. Every registered
account can read its own data. Some queries list the whole ledger and need the
`CanReadAllLedgerData` permission. The [query reference](/reference/queries.md)
shows the access rule of each query.

## Try It on Taira

Taira exposes read-only query helpers over JSON for common resources. Use them
to practice pagination and response handling before wiring an SDK:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/accounts?limit=3" \
  | jq '{ids: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/domains?limit=3" \
  | jq '{domains: [.items[].id], next_cursor}'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=3" \
  | jq '{assets: [.items[] | {id, name, total_quantity}], next_cursor}'
```

For app diagnostics, keep these smoke checks separate from signed transaction
tests. A read-only query failure usually points to endpoint availability,
network reachability, or route compatibility before it points to signer setup.

## Create a query

To read a list, describe it with a `ListQuery` and name the collection. This
example reads the asset definitions that the client's account owns:

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;

let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

To read one object, or to get a typed Rust value, send a ledger query. A
_singular_ query returns one value and an _iterable_ query returns many:

```rust
let parameters = client.client().query_single(FindParameters)?;

for trigger in client.client().query(FindActiveTriggerIds).execute()? {
    println!("{}", trigger?);
}
```

For application listings, use [Torii collection queries](/cookbook/query-ledger-state.md), which provide filtering, sorting, selected fields, aggregates, and cursor paging. Signed `POST /v1/query` admits singular queries and ten iterable starts. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1`, and `FindAssetEscrowsByAssetDefinitionV1` require ephemeral cursor mode, which returns the first batch without a continuation. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1`, and `FindAssetFiLinkV1` also admit stored cursors. All ten require the match-all predicate, bounded counting, a zero offset, and no metadata sorting. Torii refuses every other iterable shape with HTTP 400 `query_validation_failed` and a message that starts with `signed_query_shape_not_admitted`, names the query, and lists the collection endpoints. The catalog below also covers queries used by on-chain execution; a query's presence here does not mean signed `/v1/query` admits it.

The other SDKs offer the same collection reads; see the
[language guides](/guide/tutorials/index.md). On the command line, use the
`list` and `get` subcommands, for example `iroha ledger asset list`.

## Pagination

A collection route returns one page at a time. `limit` sets the page size. If
there are more rows, the response contains `next_cursor`. Send it back
unchanged, with the same filter and sort order, to get the next page. Stop only
when `next_cursor` is absent: a page can be short, or even empty, while more
rows follow. In Rust, `client.list(...)` follows the cursor for you, and
`client.list_page(...)` returns a single page.

The response has no total unless you ask for `include_total`. Counting reads
every matching row, so avoid it for large collections.

A signed iterable query returns its result in batches, 100 items each by
default. The iterator requests the next batch when it needs it. Use
`with_fetch_size` to change the batch size, up to 10,000. Signed iterable
queries do not accept a filter, a sort order, or an offset.

## Filters

When you create a query, you can use a filter to only return the results
that match the specified filter.

A collection filter compares fields and combines the comparisons with `and`,
`or`, and `not`. The text form reads like a SQL `WHERE` clause, and works in the
`filter` parameter of a route and in the CLI's `--filter` option:

```bash
curl -fsS -G "$TAIRA_ROOT/v1/assets/definitions" \
  --data-urlencode 'filter=name = "XOR"' \
  --data-urlencode 'limit=5' | jq '.items'
```

| Text                                 | Rust                                     | Matches                        |
| ------------------------------------ | ---------------------------------------- | ------------------------------ |
| `a = 1`, `a != 1`                    | `field("a").eq(1)`, `.ne(1)`             | Equal, not equal               |
| `a < 1`, `a <= 1`, `a > 1`, `a >= 1` | `.lt(1)`, `.lte(1)`, `.gt(1)`, `.gte(1)` | Smaller or larger values       |
| `a in [1, 2]`, `a not in [1, 2]`     | `.is_in([1, 2])`, `.not_in([1, 2])`      | One of several values, or none |
| `a is null`, `a is not null`         | `.is_null()`, `.is_not_null()`           | Absent or present values       |
| `exists(a)`                          | `.exists()`                              | Objects that have the field    |

Use `metadata.<key>` to filter by a [metadata](/blockchain/metadata.md) value.

## Sorting

A collection route sorts by the fields it supports. Add several keys to break
ties, and put `-` in front of a key for descending order, for example
`sort=-quantity,id`. History collections, such as transactions, always return
the newest row first and do not accept a sort order.

## Reference

Check the [list of existing queries](/reference/queries.md) for detailed information about them.
