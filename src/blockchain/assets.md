# Assets

An Iroha asset is a numeric balance held by an account. Every concrete
balance points to an `AssetDefinition`, and the definition describes how
that asset can be named, minted, displayed, and partitioned.

## Asset Definition

An `AssetDefinition` contains:

- `id`: the canonical asset definition address
- `name`: a human-readable display name
- `description`: optional human-readable description
- `alias`: optional alias in `<name>#<domain>.<dataspace>` or
  `<name>#<dataspace>` form
- `spec`: numeric precision and constraints for balances
- `mintable`: the mintability policy
- `logo`: optional `SoraFS` URI
- `metadata`: arbitrary key-value metadata
- `balance_scope_policy`: whether balances are global or
  dataspace-restricted
- `owning_domain`: the domain that the definition belongs to, if any
- `owned_by`: the account that registered or owns the definition
- `total_quantity`: total issued quantity
- `confidential_policy`: policy for shielded asset operations

Asset definition IDs are canonical opaque addresses. When a definition is
constructed from a domain and a name, Iroha can keep that domain/name
projection for UX and queries, but the canonical text form is the generated
address.

## Asset Balance

An `Asset` contains:

- `id`: an `AssetId`, which combines the asset definition, holder account,
  and optional balance scope
- `value`: a `Quantity` balance, which cannot be negative

The holder account is canonical and domainless. The asset definition may be
projected under a dataspace-qualified domain, for example
`payments.universal`.

## Mintability

Asset definitions support these mintability modes:

| Mode         | Meaning                                                           |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Elastic supply. The asset can be minted and burned repeatedly.    |
| `Once`       | Fixed-supply token. It can be minted once and then burned.        |
| `Not`        | Fixed-supply token that can be burned but not minted again.       |
| `Limited(n)` | The policy allows new asset units to be issued in a limited number of additional operations. |

Use `Infinitely` for normal elastic assets and `Once` or `Limited(n)` for
fixed-supply or bounded-supply assets. Do not use `Not` as an initial
policy unless the asset supply is already established.

## Balance Scope

The `balance_scope_policy` controls how balances are bucketed:

- `Global`: one balance bucket per account and asset definition
- `DataspaceRestricted`: balances are partitioned by dataspace context

Dataspace-restricted balances are useful when the same asset definition is
used across multiple Nexus dataspaces but balances must remain isolated.

## Try It on Taira

These read-only calls show real asset definitions on the public Taira testnet:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Find the current Taira XOR fee asset definition:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Look for definitions that carry metadata:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

All three examples are reads. To mint, burn, or transfer assets on Taira, use a
faucet-funded account and the guarded flow in
[Connect to SORA Nexus Dataspaces](/get-started/sora-nexus-dataspaces.md).

Every `ledger asset mint`, `burn`, and `transfer` command needs a fee payer. Use
`--fee-payer authority` to pay from the signing account.

## Instructions

Assets can be registered, minted, burned, and transferred with Iroha
Special Instructions:

- [`Register` and `Unregister`](/blockchain/instructions.md#un-register)
- [`Mint` and `Burn`](/blockchain/instructions.md#mint-burn)
- [`Transfer`](/blockchain/instructions.md#transfer)
- [`SetKeyValue` and `RemoveKeyValue`](/blockchain/instructions.md#setkeyvalue-removekeyvalue)

These rules apply by default:

| Action | Who can do it | Tokens for other accounts |
| --- | --- | --- |
| Register a definition in a domain | Domain owner | None |
| Mint | Definition owner | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Burn | Holder of the balance or definition owner | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Transfer a balance | Holder of the balance | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

The definition owner can also restrict accounts: block transfers, cap the outgoing
amount for a period, or cap a balance. See
[Asset Transfer Controls](/blockchain/financial-instruments.md#asset-transfer-controls).

See also:

- [CLI guide](/get-started/operate-iroha-via-cli.md)
- [Rust tutorial](/guide/tutorials/rust.md)
- [Python tutorial](/guide/tutorials/python.md)
- [JavaScript/TypeScript tutorial](/guide/tutorials/javascript.md)
- [Data model](/blockchain/data-model.md)
- [NFTs](/blockchain/nfts.md)
- [Native Asset Escrow](/blockchain/escrow.md)
- [Financial Instruments](/blockchain/financial-instruments.md)
