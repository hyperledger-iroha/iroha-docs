# Troubleshooting Integration Issues

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

[My transaction is stuck](./overview.md#transaction-stuck) · [My balance has not changed](./overview.md#balance-unchanged) · [The Taira faucet failed](./overview.md#faucet-failed)

## Client cannot connect

Check that the client config points to the peer's Torii address:

```toml
torii_url = "http://127.0.0.1:8080/"
```

For CLI checks, pass the same file explicitly:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

If the peer runs in Docker or Kubernetes, use the host or service address that
is reachable from the client process. `127.0.0.1` inside a container is not
the host machine.

::: details Quick checks · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

Use `/livez` only to decide whether the process answers. Use `/readyz` for
traffic admission. It answers `Ready`, or `503` with a `service_unavailable`
error that gives no reason. If you get `503`, read `/status` and the peer log.

:::

For public Taira tests, start with an unsigned endpoint probe:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

If these commands fail with `502`, TLS, DNS, or timeout errors, fix network
reachability or wait for the public testnet endpoint before debugging account
keys or transaction payloads.

**Verify**

Run these checks from the app host. Correct the URL, wait for `Ready` and repeat the SDK read.

## Transactions are rejected

Most transaction failures are caused by identity or authorization mismatch:

- the client uses the `chain` or `network_id` of another network, for example after
  you generated a new localnet
- the account is not registered in genesis or by a prior transaction
- the account lacks the permission token or role that the executor requires
- the account cannot pay the transaction fee
- a domain ID is missing its data space qualification, such as
  `domain.dataspace`

[Transactions are rejected](./overview.md#transaction-rejected)

## Queries return empty results

Empty query results do not always mean the query failed. Check:

- the transaction that should create the object was committed
- the queried domain, asset definition, or account ID is canonical
- pagination or filters are not excluding the expected row
- the client is connected to the intended network, not another localnet

For domain checks, start with the broadest query:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[My balance has not changed](./overview.md#balance-unchanged)

## Event or block streams stop early

Block and event stream examples rely on Torii streaming endpoints. Verify the
peer is still running, then test with a timeout:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` ends the whole subscription after that time, even when events are
still arriving. `ledger blocks` needs an account with the `CanReadAllLedgerData`
permission. The generated localnet client has it.

[Event or block streams stop early](./overview.md#event-stream)

For HTTP integrations, compare your endpoint paths with the current
[Torii endpoint reference](/reference/torii-endpoints.md).
