# Troubleshooting

Use your own network URL and client config together. Replace the values in `<…>`.

[Did my payment arrive?](/get-started/using-iroha.md#did-my-payment-arrive) · [Launch Iroha 3](/get-started/launch-iroha.md) · [Runbooks](/guide/best-practices/operations.md#runbooks) · [Receive support](./index.md#community)

<DiagnosticGuide />

## My transaction is stuck {#transaction-stuck}

If submission times out after returning a hash, query that hash before
building another transaction. Blind resubmission creates a new quoted and
signed payload.

::: details Quick checks · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

This command succeeds only after the transaction reaches the
`Applied` terminal state. Save the hash for support. Never store the
private key or the complete client config with it.

:::

HTTP `202` or a queued status proves only admission. Continue polling the
typed status until Applied, Rejected, Expired, or the bounded timeout.

[Submit and Verify Transactions](/cookbook/submit-and-verify-transactions.md#verify)

## Transactions are rejected {#transaction-rejected}

`Rejected` means execution failed. Read the reason before changing the
instruction, permissions, fee payment or state it depends on.

::: details Quick checks · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

A fee quote can be rejected before signing. Check
`--fee-payer authority`, the authority's XOR balance, and the network ID.

:::

**Verify**

Fix the reported cause. For an authorized new attempt, verify `Applied` under its new hash.

[Transactions are rejected](./integration-issues.md#transactions-are-rejected)

## My balance has not changed {#balance-unchanged}

Check the network, recipient and asset. After `Applied`, compare the balance with the expected amount. This example reads XOR.

::: details Quick checks · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

If the explorer returns `404` just after Applied, its node may be a
block behind. Retry the read. Do not submit another transfer.

[Queries return empty results](./integration-issues.md#queries-return-empty-results)

## The SDK cannot connect {#sdk-connection}

Run these checks from the app host. Correct the URL, wait for `Ready` and repeat the SDK read.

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

If the peer runs in Docker or Kubernetes, use the host or service address that
is reachable from the client process. `127.0.0.1` inside a container is not
the host machine.

[Client cannot connect](./integration-issues.md#client-cannot-connect)

## The Taira faucet failed {#faucet-failed}

A faucet `503` with the code `account_faucet_disabled` means this deployment has
no faucet. For `502` or a timeout, wait for the service to recover. If `submit` was interrupted, continue the
existing claim with `taira account faucet resume --journal ./taira-faucet-journal`
before preparing another one.

::: details Quick checks · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

The policy identifies the issuer, asset and amount. After `prepare` and
`submit`, check that the balance reflects the claim.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[Claim testnet XOR](/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## Event or block streams stop early {#event-stream}

Torii sends `stream_error` once and closes the stream if the client falls
behind or another terminal condition occurs.

::: details Quick checks · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

The probe stops after 15 seconds. Heartbeat comments alone are normal
on a quiet network.

:::

Torii rejects SSE requests containing `Last-Event-ID`.

Open a new stream and query the current ledger state to cover the gap.
Compare the next event with a direct read of the same object.

[Stream Events](/cookbook/stream-events.md#verify)

## My node produces no blocks {#no-blocks}

`blocks` is the ledger height, `peers` counts the connected peers, and
`queue_size` counts the transactions that are waiting. Validators do not create
empty blocks, so a height that stays the same on an idle network is normal.

::: details Quick checks · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

If work is queued but all heights stall, check quorum and restore connectivity. Escalate if commits do not resume.

[Halted consensus](/guide/best-practices/operations.md#stalled-consensus) · [Queue saturation](/guide/best-practices/operations.md#queue-saturation) · [New network creates no blocks](./deployment-issues.md#new-network-creates-no-blocks)

## Check the keys

`iroha3d --config <file> --check-config` reports a private key that does not match
`public_key`.

::: details Quick checks · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

Validate the resolved configuration and available genesis material, then exit
without binding network sockets. The daemon prints `Ready` when the
configuration and genesis are valid, or `Pending` when the configuration is
valid but the genesis block is not available locally. As on a real start, a
missing SoraNet transport or streaming identity is created first.

:::

- [`public_key`](/reference/peer-config/params.md#param-public-key) and the key in
  the node's `secrets/validator.key`
- [`trusted_peers`](/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/reference/peer-config/params.md#param-trusted-peers-pop),
  which must contain a proof of possession for every validator

[Troubleshooting Configuration Issues](./configuration-issues.md)
