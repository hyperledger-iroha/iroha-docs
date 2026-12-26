# Data Model

Iroha stores ledger state in the `World`. This page shows which objects the
ledger holds, how they refer to each other, and how readable aliases relate to
the exact identifiers. Its first-release data model uses the following canonical
identities and entities:

- domains are dataspace-qualified, for example `payments.universal`
- accounts are canonical and domainless; the account ID is derived from the
  account controller
- asset definitions have a name and can have an owning domain, but their
  canonical textual address is an opaque Base58 identifier
- assets are balances held by accounts for a specific asset definition, either
  for the whole ledger or separately for each dataspace
- NFTs are uniquely owned records with domain-qualified IDs and metadata
  content
- RWAs are generated-ID lots that represent off-chain assets with current
  owner, quantity, provenance, metadata, holds, freezes, and lifecycle
  controls

```mermaid
classDiagram

class World
class Domain {
  id: DomainId
  logo: Option<SorafsUri>
  metadata: Metadata
  owned_by: AccountId
}
class Account {
  id: AccountId
  metadata: Metadata
  label: Option<AccountAlias>
  uaid: Option<UniversalAccountId>
  opaque_ids: Vec<OpaqueAccountId>
}
class AccountController {
  key
  multisig policy
}
class AssetDefinition {
  id: AssetDefinitionId
  name
  alias: Option<AssetDefinitionAlias>
  spec
  mintable
  total_quantity
  owning_domain: Option<DomainId>
  owned_by: AccountId
  metadata
}
class Asset {
  id: AssetId
  value: Quantity
}
class Nft {
  id: NftId
  content: Metadata
  owned_by: AccountId
}
class Rwa {
  id: RwaId
  owned_by: AccountId
  quantity
  spec
  primary_reference
  status
  metadata
  parents
  controls
  is_frozen
  held_quantity
}

World *-- Domain : registers
World *-- Account : registers
World *-- AssetDefinition : registers
World *-- Asset : stores balances
World *-- Nft : registers
World *-- Rwa : registers lots
Account --> AccountController : authorized by
Domain --> Account : owned_by
AssetDefinition --> Domain : optional owning_domain
AssetDefinition --> Account : owned_by
Asset --> AssetDefinition : definition
Asset --> Account : held by
Nft --> Domain : scoped by
Nft --> Account : owned_by
Rwa --> Account : owned_by
```

## Example

In an Iroha 3 network, `wonderland.universal` is a domain inside the `universal`
dataspace. The canonical accounts in this example are controlled by their keys
or policies and encoded as domainless I105 account IDs. Readable labels such as
`alice@wonderland.universal` are separate aliases bound to those IDs. The asset
definition named `rose` belongs to `wonderland.universal`. Its canonical ID is a
Base58 address, and that address is what transactions carry.

```mermaid
classDiagram

class domain_wonderland {
  id = "wonderland.universal"
}
class account_alice {
  id = "AccountId(controller=alice_key)"
  label = "alice"
}
class account_rabbit {
  id = "AccountId(controller=rabbit_key)"
  label = "rabbit"
}
class asset_rose {
  name = "rose"
  owning_domain = "wonderland.universal"
}

domain_wonderland --> account_alice : owned_by
asset_rose --> domain_wonderland : owning_domain
account_alice --> asset_rose : holds balance
account_rabbit --> asset_rose : may receive balance
```

## Aliases

Aliases are human-facing names layered over canonical ledger identifiers.
They are useful at API, CLI, wallet, and explorer boundaries, but canonical
IDs remain the stable identifiers stored in strict ledger fields.

| Target         | Canonical target                                    | Alias literal                                          | Backing model                                                                 |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| User account   | domainless `AccountId` encoded as an I105 address   | `name@domain.dataspace` or `name@dataspace`            | `AccountAlias`; primary alias is `Account.label`, extra aliases are bindings  |
| Asset definition | canonical `AssetDefinitionId` Base58 address     | `name#domain.dataspace` or `name#dataspace`            | `AssetDefinitionAlias` bound to an asset definition                           |
| Contract       | canonical Bech32m `ContractAddress`                 | `name::domain.dataspace` or `name::dataspace`          | `ContractAlias` bound to a deployed contract address                          |
| Domain name    | `DomainId` in `domain.dataspace` form               | `domain.dataspace`                                    | SNS `domain` namespace record                                                 |
| Dataspace name | numeric `DataSpaceId` from the active Nexus catalog | dataspace alias such as `universal`, `paynet`, or `zk` | SNS `dataspace` namespace record plus the active dataspace catalog            |

Account aliases are the user-facing account names. They survive account rekeying
because the alias points at the active account ID through world-state indexes
and account rekey records. An account alias is leased from SNS, the SORA Name
Service, for a limited time. These instructions manage it:

| Instruction                        | Use it to                                                                        |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias`                      | Lease an alias and bind it to an account in one step, at a price you have agreed |
| `RenewAliasLease`                  | Extend the lease before it ends                                                  |
| `ConfigureAliasAutoRenew`          | Let the ledger renew the lease automatically                                     |
| `RebindAccountAlias`               | Point an alias that you hold at another account                                  |
| `CompareAndSetPrimaryAccountAlias` | Choose the account's primary alias, if it still has the value you expect         |

Read aliases with `FindAccountByAlias` or `FindAliasesByAccountId`.

Asset aliases name asset definitions, not individual account balances. Asset
aliases and contract aliases are direct bindings from a readable name to an
existing canonical target. Asset aliases are set with `SetAssetDefinitionAlias`;
the alias name segment must match the asset definition's `name`. Contract
aliases are set with `SetContractAlias`; the alias dataspace must match the
dataspace encoded in the contract address. Both bindings can carry
`lease_expiry_ms`; after expiry they stop resolving when the grace window of 369
hours elapses and are swept from world-state indexes.

Domains do not have a separate `DomainAlias` object. A domain identifier is
already a dataspace-qualified name such as `payments.universal`. SNS tracks
lease ownership for domain names in the `domain` namespace and for dataspace
aliases in the `dataspace` namespace. The reserved `universal` dataspace alias
must remain defined.

## Related docs

| Topic                                  | Where to go                                 |
| -------------------------------------- | ------------------------------------------- |
| Domains                                | [Domains](/blockchain/domains.md)           |
| Accounts                               | [Accounts](/blockchain/accounts.md)         |
| Assets                                 | [Assets](/blockchain/assets.md)             |
| NFTs                                   | [NFTs](/blockchain/nfts.md)                 |
| Real-world assets                      | [Real-World Assets](/blockchain/rwas.md)    |
| Metadata                               | [Metadata](/blockchain/metadata.md)         |
| Registration and transfer instructions | [Instructions](/blockchain/instructions.md) |
| Runtime permissions                    | [Permissions](/blockchain/permissions.md)   |
| Naming rules                           | [Naming rules](/reference/naming.md)        |
