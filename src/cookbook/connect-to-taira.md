# Connect to Taira

## Outcome

Confirm that Taira is reachable, derive the canonical I105 account ID from
a local client configuration, fund the signer with testnet XOR, and submit
one fee-quoted test transaction. This recipe never sends a write to
Minamoto.

## Prerequisites

- `curl`, `jq`, and the `iroha` and `kagami` binaries
  from [Install Iroha 3](/get-started/install-iroha.md).
- A `taira.client.toml` created with the Taira chain, network ID, endpoint,
  account profile, and a dedicated testnet key. Follow
  [Create a Taira Client Config](/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)
  and keep the file and its key out of source control.

## Steps

### 1. Separate liveness from readiness

`/livez` and `/readyz` are plain-text probes, and `/status` returns JSON. A
running node can legitimately return `503` from `/readyz` when it cannot take
part in consensus yet.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -H 'Accept: text/plain, application/json' \
  -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

Use `/livez` only to decide whether the process answers. Use `/readyz` for
traffic admission. Its `503` is a `service_unavailable` error envelope with
no blocker details, so run the diagnostics below before treating it as an
outage.

### 2. Run the public diagnostics

This check is read-only and does not load the signer config:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

Do not continue to a write when the doctor reports a hard DNS, TLS, chain,
or endpoint failure. A saturated public queue is transient; wait and retry
with a bounded policy.

### 3. Derive the Taira account ID without printing a secret

Read only the public key from the config, then encode it with the Taira
I105 profile. An account ID does not contain a domain.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

The output is a domainless canonical I105 address. Names such as
`wallet@payments.universal` are aliases and must be resolved before they
are used in strict account fields.

### 4. Claim testnet XOR

Taira charges fees in XOR (`xor#universal`). Read the faucet policy, prepare a
signed claim, and submit it. The faucet creates your account if it does not
exist and pays the fees of the claim.

The faucet policy names the current fee asset definition. Keep its Base58
ID instead of copying an ID from another network or an old run. The policy
is unsigned discovery data, so automation should pin the issuer, asset
definition, and amount it expects instead of trusting each response.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` solves the faucet's proof-of-work puzzle and saves the signed claim in
a new directory. `submit` sends it and waits for the result. Then read the
balance:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` followed by `musubi wallet fund` does the same work in two
commands, with a key that Musubi manages.

## Verify

Submit a log instruction, keep the JSON receipt, and wait for Applied
finality. The explicit `--fee-payer authority` choice is part of what you sign,
and the CLI obtains an exact fee quote before it signs. Omitting `--no-wait`
makes the submission wait for confirmation; the explicit status read proves the
final pipeline state.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

The final command succeeds only after the transaction reaches the
`Applied` terminal state. Keep the hash in test evidence; never store the
private key or the complete client config with it.

## Troubleshooting

- `/livez`, `/health`, and `/readyz` return `406` when asked only for JSON
  because they answer in `text/plain`. Send the `Accept` headers shown
  above.
- `/readyz` may return `503` while `/livez` and `/status` work. Wait for the
  node; regenerating keys will not change its readiness.
- A faucet `502` or timeout during `submit` leaves the claim's outcome
  unknown: run `taira account faucet resume` with the same config and
  journal instead of preparing another claim. A stale proof-of-work anchor
  fails `prepare`; prepare again in a new journal directory.
- A network ID error means that Taira was reset or the config is for another
  network. Compare `network_id` with the value the operator publishes.
- An I105 prefix error means the public key was encoded with the wrong
  profile. Re-run `iroha tools address convert --profile taira`.
- A fee-quote rejection usually means the authority is not funded or the
  configured `network_id` is not Taira's. A missing `--fee-payer`, or a fee
  key such as `gas_asset_id` in `--metadata`, fails locally before the
  quote.
- Registration, minting, or namespace management can still be rejected
  after this test succeeds. Those operations require separate runtime
  permissions; rehearse them on the generated local network when Taira
  access has not been granted.

## Source and related docs

- [Taira CLI diagnostics and canary source](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira.rs)
  and [faucet commands](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/taira_onboarding.rs)
  at the pinned commit
- [Explicit fee selection and CLI submission source at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Taira account and faucet guide](/get-started/sora-nexus-dataspaces.md)
- [Client configuration](/guide/configure/client-configuration.md)
- [Transactions](/blockchain/transactions.md)
