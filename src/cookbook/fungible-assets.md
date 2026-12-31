# Fungible Assets

## Outcome

Create your own token. Inspect live Taira asset definitions, then register,
mint, transfer, and burn an asset on a generated local network, and check the
balances. The recipe uses canonical unprefixed Base58 asset-definition IDs,
domain-qualified aliases, domainless I105 account IDs, and explicit fee
payment.

## Prerequisites

- `curl`, `jq`, Node.js 24, and the current `iroha`, `kagami`, and `musubi`
  binaries.
- Read-only Taira access.
- For the write walkthrough, a generated local network from
  [Launch Iroha](/get-started/launch-iroha.md), with
  `./localnet/client.toml` and Torii on `http://127.0.0.1:8080`.

## Steps

### 1. Inspect Taira definitions without a signer

Asset definitions carry an opaque Base58 ID, display name, mintability policy, numeric scale, optional alias, owner, optional owning domain or data space, balance policy, and total quantity. The concrete balance also includes its holder account and optional data space scope.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

Run the JavaScript form with `node taira-assets.mjs`. Public asset IDs are
bare Base58 values; a readable value such as
`cookbook_credit#docs.universal` is an alias that resolves to one of
those IDs.

### 2. Prepare the local authority and destination

Every asset definition belongs to a domain that its creator owns. Acquire a
domain for the local client account:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Derive the client's account ID from its public key, then create a second account
that receives the asset. No private key is printed.

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

If you already ran another recipe on this network, skip the `musubi`, `kagami`,
and `account register` commands and set only the variables.

### 3. Register a numeric definition

An alias such as `cookbook_credit#docs.universal` lets people use a readable name
instead of the Base58 ID. The owner of a domain can grant itself the permission
to manage asset aliases in that domain:

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

The CLI accepts the `payload` only as [canonical JSON](/blockchain/metadata.md#json-input-for-the-cli),
without spaces.

Register the definition. Scale `2` permits two fractional digits; omitting
`--mint-once` keeps the default `Infinitely` policy.

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

The ID is an example for a private network. A definition on Taira needs an ID of
its own and a domain that your account leases there. In Rust,
`AssetDefinitionId::derive_from_components(domain, name)` derives a valid ID from
your domain and asset name.

### 4. Mint, transfer, and burn

All write commands select the authority as fee payer explicitly. The CLI
quotes the exact transaction before signing and waits by default.

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

After the burn, expect source balance `64.50`, destination balance `25.50`,
and total quantity `90.00`.

::: warning Permission boundary

On Taira, use `--fee-payer authority` for every write; the CLI quotes the exact fee, in Taira's fee asset, before signing. Registration requires owning the definition's `--domain`, and an alias also needs `CanManageAssetDefinitionAlias`. Minting requires owning the definition or holding `CanMintAssetWithDefinition` or `CanMintAssetToAccount`; transfer and burn require authority over the source balance. A faucet-funded account is not automatically an issuer.

:::

## Verify

Read both concrete balances and then the definition. These post-state
queries are the success criterion; a submission receipt by itself is not. The
last command lists every holder:

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

Application assertions should compare numeric values as fixed-point
decimals, not binary floating-point values, and should verify the
definition ID as well as the account.

## Troubleshooting

- An ID containing `#` is an alias or concrete balance literal, not a
  canonical asset-definition ID. Use the bare Base58 value with
  `--definition`, or pass a bound alias with `--definition-alias`.
- `Scale` errors mean a quantity has more fractional digits than the
  definition permits.
- `Mintability` rejection means the `Once`, `Not`, or `Limited(n)` policy
  has exhausted or disallowed minting. Do not rewrite history; use the
  policy returned by the definition query.
- By default, a transfer to an account ID that is not registered creates the
  account. A network can turn this off, so step 2 registers the destination
  first.
- `Can't register asset definition` means that the signer does not own the
  domain in `--domain`. An error about `CanManageAssetDefinitionAlias` means that
  the alias grant is missing.
- A fee rejection occurs before the instruction runs. Select the payer and check
  its XOR balance.
- If the fixed local definition already exists from an earlier run, launch
  a fresh generated localnet or continue with its existing state. Never
  substitute a malformed random string for the Base58 ID.

## Source and related docs

- [Asset lifecycle integration tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [Rust asset construction examples at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Assets](/blockchain/assets.md)
- [Instructions](/blockchain/instructions.md)
- [Permission tokens](/reference/permissions.md)
- [JavaScript and TypeScript](/guide/tutorials/javascript.md)
