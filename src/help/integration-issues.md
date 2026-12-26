# Troubleshooting Integration Issues

This section offers troubleshooting tips for Iroha 3 integration. If the issue
you are experiencing is not described here,
contact us via [Telegram](https://t.me/hyperledgeriroha).

## Client cannot connect

Check that the client config points to the peer's Torii address:

```toml
torii_url = "http://127.0.0.1:8080/"
```

For CLI checks, pass the same file explicitly:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

If the peer runs in Docker or Kubernetes, use the host or service address that
is reachable from the client process. `127.0.0.1` inside a container is not
the host machine.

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

## Transactions are rejected

Most transaction failures are caused by identity or authorization mismatch:

- the client uses the `chain` or `network_id` of another network, for example after
  you generated a new localnet
- the account is not registered in genesis or by a prior transaction
- the account lacks the permission token or role that the executor requires
- the account cannot pay the transaction fee
- a domain ID is missing its dataspace qualification, such as
  `domain.dataspace`

Send a test transaction. Every CLI command that submits a transaction needs
`--fee-payer`. Use `--output-format text` while debugging so errors are easier to
read:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## Queries return empty results

Empty query results do not always mean the query failed. Check:

- the transaction that should create the object was committed
- the queried domain, asset definition, or account ID is canonical
- pagination or filters are not excluding the expected row
- the client is connected to the intended network, not another localnet

For domain checks, start with the broadest query:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## Event or block streams stop early

Block and event stream examples rely on Torii streaming endpoints. Verify the
peer is still running, then test with a timeout:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` ends the whole subscription after that time, even when events are
still arriving. `ledger blocks` needs an account with the `CanReadAllLedgerData`
permission. The generated localnet client has it.

For HTTP integrations, compare your endpoint paths with the current
[Torii endpoint reference](/reference/torii-endpoints.md).
