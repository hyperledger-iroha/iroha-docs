# Accounts and Aliases

## Outcome

Work safely with domainless canonical I105 account IDs and separately bound human-readable aliases such as `treasury@payments.universal`. You will inspect Taira accounts, derive your own canonical ID, and resolve aliases. On a local network you will also register a second account and give yours an alias.

## Prerequisites

- `curl`, `jq`, Python 3.11 or later, and the current `iroha` CLI.
- A `taira.client.toml` from [Connect to Taira](./connect-to-taira.md) when inspecting your own account.
- An account provisioned through the Taira faucet or the network's governed onboarding path before expecting an account-specific read to succeed.
- For the write steps, the local network from [Launch Iroha](/get-started/launch-iroha.md) and the `kagami` and `musubi` binaries.

## Steps

### 1. Inspect canonical accounts on Taira

The public account list always returns canonical I105 IDs. Aliases are optional. Ask for them with `select`:

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

An ID from `.id` is valid for strict account fields. Do not append a domain to it. An alias is a user-facing lookup key, not another canonical identity.

### 2. Derive and normalize your Taira I105 ID

Read only the public key from the local configuration. The same public key is encoded differently for different public-network profiles, so select `taira` explicitly.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

The normalized value should be identical to `TAIRA_ACCOUNT_ID`. The ID is a commitment to the public key: it identifies the account but does not reveal the key.

### 3. Read the account and its assets

After the account is provisioned, query it directly and list a bounded asset page. URL-encode the I105 value before using it in a path.

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

`next_cursor` is `null` on the last page. Otherwise pass it back as `cursor`.

### 4. Look up aliases bound to the account

The reverse resolver accepts one exact canonical account ID. Public data space rows can be read without request-signature headers; restricted data spaces require an authorized signed request.

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

`total: 0` is valid: an account does not need an alias. When a binding exists, resolve its exact fully qualified alias and compare the returned account ID:

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. Register an account on a local network

Kagami can create client configs with new keys. This makes one for `alice` in `./localnet/clients/alice.toml`. The output directory must be new or empty, so use another `--out-dir` when you create more configs later:

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` is the address prefix of a generated local network. Registering an ID whose private key was discarded creates an unusable account, so keep `alice.toml` with your other local keys.

### 6. Bind an alias on a local network

An alias is a leased name, like a domain. First acquire a domain to hold it:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Then describe the alias `treasury@docs.universal` for the client account. The quote guard caps the rent and names the price policy that you accept:

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` is the ID of the account-alias price policy. Plan the change, look at the quoted rent, and apply the plan within a minute:

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

The resolved `account_id` is the value of `OWNER`.

::: warning Permission boundary

The Taira faucet can provision its claimant account, but that does not grant general account-registration or alias-management authority. Registering another account can require `CanRegisterAccount`. An alias also needs an active lease and authority over its domain or data space.

:::

## Verify

Prove that the config public key, I105 encoding, and alias binding all converge on one canonical account ID:

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

Store canonical account IDs. Use canonical IDs for signatures, permissions, and transaction instructions. Resolve an alias at the application boundary. Retain the canonical account ID used for the operation.

## Troubleshooting

- A parse or prefix error usually means an address was encoded for a different network profile. Normalize with `--profile taira` and reject mismatches.
- An account `404` means that the account does not exist yet. Complete the faucet claim before sending a write.
- `total: 0` from the reverse resolver means no visible alias is bound; it is not an account lookup failure.
- `401` or `403` from an alias route indicates a restricted data space or insufficient exact resolve permission. Do not use broad prefix search as a fallback.
- A readable `name@domain.dataspace` value is not accepted everywhere a canonical I105 ID is required. Resolve it first.
- If local account registration succeeds but Taira rejects it, the difference is authorization. Obtain `CanRegisterAccount`; do not change the account ID to bypass validation.

## Source and related docs

- [Canonical account address implementation at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- [Account endpoint Torii smoke tests](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) and [alias route tests](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs) at the pinned commit
- [Accounts](/blockchain/accounts.md)
- [Data-model aliases](/blockchain/data-model.md#aliases)
- [Naming conventions](/reference/naming.md)
- [Permission tokens](/reference/permissions.md)
