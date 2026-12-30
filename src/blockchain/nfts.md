# NFTs

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

An Iroha NFT is a unique ledger object with one owner. Use NFTs when a record needs its own identity, metadata, lifecycle events, and ownership transfer semantics, but does not need a numeric balance.

Unlike a numeric [asset](/blockchain/assets.md), an NFT does not have precision, mintability, or per-account quantities. The NFT exists as one registered object, and ownership is tracked directly on that object.

## Structure

A registered `Nft` contains:

- `id`: an `NftId`
- `content`: metadata that describes the NFT
- `owned_by`: the account that owns the NFT

The `content` field is a `Metadata` map. Keep it compact: store descriptive fields, stable references, hashes, URIs, or SoraFS paths there. Store large documents, media, or high-churn application state off-chain and keep only a verifiable reference on the NFT.

## Try It on Taira

Check whether the public Taira testnet currently has NFT records:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

Check the live OpenAPI document for NFT routes exposed by the node:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

An empty `items` array is a valid response on a public testnet. It means there are no NFTs in the current page, not that NFT instructions are unavailable.

## NFT IDs

`NftId` uses this text form:

```text
name$domain
name$domain.dataspace
```

For example, `badge$docs.universal` identifies the `badge` NFT in the `docs.universal` domain. If the data space is omitted, the parser uses the `universal` data space, so `badge$docs` resolves to `badge$docs.universal`.

Use stable names for NFT IDs. The ID is the object identity used by instructions, queries, permissions, event filters, and application references.

## Lifecycle

NFT lifecycle operations use Iroha Special Instructions:

- [`Register`](/blockchain/instructions.md#un-register) creates the NFT with initial `content`. The account that signs becomes the owner.
- [`Unregister`](/blockchain/instructions.md#un-register) removes the NFT.
- [`Transfer`](/blockchain/instructions.md#transfer) changes `owned_by`.
- [`SetKeyValue` and `RemoveKeyValue`](/blockchain/instructions.md#setkeyvalue-removekeyvalue) update NFT metadata.

## Try It Locally

These examples assume you have launched a local network and have the generated client configuration from the [CLI guide](/get-started/operate-iroha-via-cli.md). Commands that submit a transaction name the fee payer with `--fee-payer authority`:

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

A generated localnet registers no application domain for its client. Set `NFT_DOMAIN` to a domain that the signing account owns, or for which it holds `CanRegisterNft`. To create one, use the declarative `app alias setup plan` and `app alias setup apply` workflow described in [Domains](/blockchain/domains.md#registration).

Register an NFT. Registration reads the initial content JSON from standard input:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

Inspect the NFT directly and then list all NFTs:

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

Add a metadata key and read the NFT again:

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

Remove the metadata key:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

Optionally transfer the NFT. Use `ledger nft get` to read the current owner from `owned_by`, and use `account list --all` to find a destination account ID.

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

Remove the example NFT after the walkthrough. The owner of the NFT's domain can remove it, even after a transfer to another account:

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## Queries and Events

Use [`FindNfts`](/reference/queries.md#assets-nfts-and-rwas) to list NFTs, [`FindNftById`](/reference/queries.md#assets-nfts-and-rwas) to read one, and [`FindNftsByAccountId`](/reference/queries.md#assets-nfts-and-rwas) to list NFTs owned by an account.

NFT registration, deletion, transfer, and metadata updates emit NFT data events. Use the `Nft` data event filter when subscribing to ledger changes or building triggers that react to NFT lifecycle events.

## Permissions

The owner of the domain controls the NFTs in it. The owner of an NFT can transfer it, but cannot change its content or remove it without a token:

| Action | Who can do it by default | Token for another account |
| --- | --- | --- |
| Register an NFT | Domain owner | `CanRegisterNft` |
| Unregister an NFT | Domain owner | `CanUnregisterNft` |
| Transfer an NFT | NFT owner or domain owner | `CanTransferNft` |
| Change NFT content | Domain owner | `CanModifyNftMetadata` |

The network's [executor](/blockchain/permissions.md#runtime-validators) enforces these rules, so a network can customize authorization by upgrading it. See [Permission Tokens](/reference/permissions.md) for the default token list.

## Selling NFTs

A plain transfer does not collect a payment. The data model also has a fixed-price sale: the seller offers an NFT at a price, and a buyer pays and receives it in one step. The default executor rejects these instructions. See [NFT Offers](/blockchain/financial-instruments.md#nft-offers).

## Choosing NFTs

Use an NFT for records where uniqueness and ownership matter:

- certificates, badges, licenses, and attestations
- membership or access records
- identity-bound or account-owned application records
- references to off-chain media, documents, or manifests

Use a numeric asset for fungible balances, and use plain [metadata](/blockchain/metadata.md) when the data is only a compact attribute of an existing ledger object.

See also:

- [Assets](/blockchain/assets.md)
- [Metadata](/blockchain/metadata.md)
- [Instructions](/blockchain/instructions.md)
- [Queries](/blockchain/queries.md)
