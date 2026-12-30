# Metadata

Metadata is a checked key-value map attached to ledger objects. Keys are
`Name` values and values are JSON (`Json`) payloads.

The following objects can carry metadata:

- domains
- accounts
- asset balances
- asset definitions
- NFTs
- RWAs
- triggers
- transactions

Use metadata for small descriptive or indexing fields that belong in ledger
state. Large payloads should be stored outside the WSV and referenced by a
digest, URI, or SoraFS path.

For guidance on choosing metadata, assets, NFTs, RWAs, or off-chain
storage, see
[Metadata and Ledger Storage Choices](/guide/configure/metadata-and-store-assets.md).

## Try It on Taira

Metadata is visible through normal resource reads. This command lists Taira
asset definitions that currently have metadata:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Use the same pattern for domains and accounts:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

Treat empty output as a valid result. It means the current page of Taira
objects does not carry metadata, not that the endpoint failed.

## Updating Metadata

Metadata is changed with Iroha Special Instructions:

- [`SetKeyValue`](/blockchain/instructions.md#setkeyvalue-removekeyvalue)
  inserts or replaces a key
- [`RemoveKeyValue`](/blockchain/instructions.md#setkeyvalue-removekeyvalue)
  removes a key

Both work on domains, accounts, asset definitions, NFTs, RWAs, and triggers. An
asset balance has its own pair, `SetAssetKeyValue` and `RemoveAssetKeyValue`.
Transaction metadata is part of the signed transaction and cannot be changed
later.

Metadata values can be nested up to 8 levels deep in a transaction by default.
The on-chain parameter `max_metadata_depth` sets the limit. Some account keys
are reserved for the ledger itself, such as the one that stores asset transfer
controls, and a write to them is rejected.

The authority submitting the transaction must have the permission required
by the active runtime validator. For the default permission surface, see
[Permission Tokens](/reference/permissions.md).

Use a funded test account and a fresh key. A write overwrites the old value. Check read rights separately from permission to modify metadata. Run each example independently and pass signing keys only at runtime.

```bash
printf '{"tier":2}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
    account meta set --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" account meta get --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  account meta remove --id "$ACCOUNT_ID" --key demoProfile
```

```js
import {
  buildSetAccountKeyValueInstruction, field, quoteAndSignTransaction,
} from "@iroha/iroha-js"

async function demoMetadata(torii, networkId, authority, privateKey) {
  const key = "demoProfile"
  const canonicalAuth = { accountId: authority, privateKey }

  async function submit(instruction) {
    const signed = await quoteAndSignTransaction(torii, {
      networkId, authority, privateKey, instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
    }, { canonicalAuth })
    await torii.submitTransactionAndWait(signed.signedTransaction)
  }

  await submit(buildSetAccountKeyValueInstruction({
    accountId: authority, key, value: { tier: 2 },
  }))
  const page = await torii.accounts.list(
    { filter: field("id").eq(authority), limit: 1 }, { canonicalAuth },
  )
  const row = page.items.find(item => item.id === authority)
  const value = row?.metadata?.[key]
  if (!value || typeof value !== "object" || Array.isArray(value) || value.tier !== 2) {
    throw new Error("Check the metadata read")
  }
  await submit({ RemoveKeyValue: { Account: { object: authority, key } } })
}
```

```python
from iroha_python import TransactionDraft

def demo_metadata(client, config, private_key):
    key = "demoProfile"

    def submit(draft):
        envelope, _ = draft.quote_and_sign(client, private_key)
        client.submit_transaction_envelope_and_wait(envelope)

    submit(TransactionDraft(config).set_account_key_value(key, {"tier": 2}))
    row = client.find_account(config.authority)
    if row is None or (row.get("metadata") or {}).get(key) != {"tier": 2}:
        raise ValueError("Check the metadata read")
    submit(TransactionDraft(config).remove_account_key_value(key))
```

Registered signers can read their own metadata with `FindAccountById`. `CanReadAccountData` permits reading all metadata keys and values for one specific account. `CanReadAllLedgerData` covers every account. A custom executor can further restrict these reads. Under the default executor, moving fields from your account to another requires `CanModifyAccountMetadata` for the destination.

This Rust example moves two fields between distinct accounts in one transaction. The earlier read is separate and the destination values can be overwritten. Check the expected values during execution if concurrent writes are possible. This example uses [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415).

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

fn move_demo_metadata(
    client: &iroha::blocking::Client,
    source: AccountId,
    destination: AccountId,
) -> eyre::Result<()> {
    eyre::ensure!(source != destination, "choose two different accounts");
    let fee = || FeePaymentIntent::authority(Vec::new(), None);
    let label: Name = "demoLabel".parse()?;
    let active: Name = "demoActive".parse()?;
    client.submit_all(
        [
            SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
            SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
        ],
        fee(),
    )?;

    let account = client
        .client()
        .query_single(FindAccountById::new(source.clone()))?;
    let mut changes = Vec::<InstructionBox>::new();
    for key in [label, active] {
        let value = account
            .metadata()
            .get(&key)
            .cloned()
            .ok_or_else(|| eyre::eyre!("missing source key"))?;
        changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
        changes.push(RemoveKeyValue::account(source.clone(), key).into());
    }
    client.submit_all(changes, fee())?;
    Ok(())
}
```

## JSON Input for the CLI

`meta set` reads the value from standard input and accepts it only as canonical
JSON:

- object keys are in alphabetical order
- there are no spaces or line breaks between the parts
- there is no line break after the value

Otherwise the command stops with
`Json payload is valid but not in canonical lexical form`. Use `printf` instead
of `echo`, because `echo` adds a line break. `jq -cSj .` converts most existing
JSON files:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

The same rule applies to the `payload` of a permission. The JSON around it can
have spaces and line breaks.

## Events

Data events are emitted when metadata changes. The generic event payload is
`MetadataChanged<Id>`:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

The event is `MetadataInserted` when a key is added or replaced, and
`MetadataRemoved` when it is deleted.

Use [data event filters](/blockchain/filters.md#data-event-filters) to
subscribe only to metadata events for the entity type or object ID that
matters to an integration.

## Queries

Metadata is returned as part of the queried object. For example, use
[`FindAccountById`](/reference/queries.md#accounts-and-permissions),
[`FindDomainById`](/reference/queries.md#domains-and-peers), or
[`FindAssetDefinitionById`](/reference/queries.md#assets-nfts-and-rwas).
Use [`FindNfts`](/reference/queries.md#assets-nfts-and-rwas) or
[`FindNftsByAccountId`](/reference/queries.md#assets-nfts-and-rwas) for
NFTs, and [`FindRwas`](/reference/queries.md#assets-nfts-and-rwas) for RWA
lots. Then read the object's metadata field. NFT query responses expose the
NFT `content` map as the record metadata.

Metadata keys are part of the ledger state, so keep them stable and avoid
encoding application-specific version churn into the key name when a JSON
value can carry that version explicitly.
