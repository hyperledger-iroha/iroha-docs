# Iroha Special Instructions

[`iroha` · `iroha3d` · `kagami`](/reference/binaries.md)

When we spoke about [how Iroha operates](/blockchain/iroha-explained), we said that Iroha Special Instructions (ISIs) change the world state. Smart contracts change it through the same instructions. If you've read the language-specific guides in this tutorial, you've already seen a couple of instructions: `Register<Account>` and `Mint<Quantity, Asset>`.

This page explains the instructions that most applications use. The [instruction reference](/reference/instructions.md) lists every instruction and says which ones a network accepts by default.

| Instruction                                               | Descriptions                                     |
| --------------------------------------------------------- | ------------------------------------------------ |
| [Register/Unregister](#un-register)                       | Give an ID to a new entity on the blockchain.    |
| [Mint/Burn](#mint-burn)                                   | Mint/burn numeric assets or trigger repetitions. |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | Update blockchain object metadata.               |
| [SetParameter](#setparameter)                             | Set a chain-wide parameter.                      |
| [Grant/Revoke](#grant-revoke)                             | Give or remove permissions and roles.            |
| [Transfer](#transfer)                                     | Transfer ownership or asset value.               |
| [Native escrow and asset locks](#native-escrow-and-asset-locks) | Lock numeric assets in protocol custody.     |
| [Financial instructions](#financial-instructions)         | Settle trades, run bonds and repos, set limits.  |
| [Atomic private settlement](#atomic-private-settlement)   | Govern confidential pools and atomic bundles.    |
| [ExecuteTrigger](#executetrigger)                         | Execute triggers.                                |
| [Log/Custom/Upgrade](#other-instructions)                 | Log, extend, or upgrade runtime behavior.        |

Let's start with a summary of Iroha Special Instructions; what objects each instruction can be called for and what instructions are available for each object.

## Summary

For each instruction, there is a list of objects on which this instruction can be run on. For example, transfer variants cover ownable ledger objects and numeric assets, while minting covers numeric assets and trigger repetitions.

Some instructions require a destination to be specified. For example, if you transfer assets, you always need to specify to which account you are transferring them. On the other hand, when you are registering something, all you need is the object that you want to register.

| Instruction                                               | Objects                                                                                                 | Destination          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias)                               | ordinary domain, data space-alias, and account-alias setup                                                 |                      |
| [Register/Unregister](#un-register)                       | accounts, asset definitions, NFTs, roles, triggers, peers; domain removal                                |                      |
| [Mint/Burn](#mint-burn)                                   | numeric assets, trigger repetitions                                                                     | accounts or triggers |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | objects that have [metadata](./metadata.md): domains, accounts, asset definitions, NFTs, RWAs, triggers |                      |
| [SetParameter](#setparameter)                             | chain parameters                                                                                        |                      |
| [Grant/Revoke](#grant-revoke)                             | [roles, permission tokens](/blockchain/permissions.md)                                                  | accounts or roles    |
| [Transfer](#transfer)                                     | domains, asset definitions, numeric assets, NFTs                                                        | accounts             |
| [Native escrow and asset locks](#native-escrow-and-asset-locks) | numeric asset escrows, asset locks, conditional escrows                                             | buyers, destinations, or dispute splits |
| [Financial instructions](#financial-instructions)         | settlement legs, bonds, repo agreements, asset transfer controls                                        | accounts             |
| [Atomic private settlement](#atomic-private-settlement)   | route-scoped confidential pools, policy rotations, finalized bundles, and abort markers                 |                      |
| [ExecuteTrigger](#executetrigger)                         | triggers                                                                                                |                      |
| [Log/Custom/Upgrade](#other-instructions)                 | logs, executor-specific payloads, executor upgrades                                                     |                      |

There is also another way of looking at ISI, in terms of the ledger object they touch:

| Target           | Instructions                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| Account          | register/unregister accounts, receive assets, update account metadata, grant/revoke permissions and roles    |
| Domain           | ensure domain setup, unregister domains, transfer domain ownership, update domain metadata                    |
| Asset definition | register/unregister definitions, transfer ownership, update metadata                                         |
| Asset            | mint/burn numeric quantity, transfer numeric quantity                                                        |
| Escrow           | open, accept, mark payment sent, release, cancel, dispute, resolve, attest, draw down, or expire native custody records |
| NFT              | register/unregister NFTs, transfer ownership, update metadata                                                |
| RWA              | register lots, transfer quantity, hold/release, freeze/unfreeze, redeem, merge, update metadata and controls |
| Trigger          | register/unregister, mint/burn trigger repetitions, execute trigger, update trigger metadata                 |
| World            | register/unregister peers and roles, set parameters, upgrade the executor                                    |

## CLI Examples

The examples on this page use the `iroha` binary and the client configuration of a [local network](/get-started/launch-iroha.md):

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

Every command that submits a transaction needs `--fee-payer`. The value `authority` means that the signing account pays the fee. Replace the placeholders below with values from your network:

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

To run the examples on the public Taira testnet, use a Taira client configuration and claim testnet XOR first. See [Get Testnet XOR on Taira](/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

## EnsureAlias

`EnsureAlias` creates domains and their Sora Name Service (SNS) leases. It declaratively binds the exact data space, owner, lease term, and quote guard, then creates or repairs all required state atomically. Use the authenticated `POST /v1/aliases/setup/plan` endpoint or the matching CLI workflow:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

The intent and plan are secret-free, but the apply step signs and submits an ordinary transaction with the configured account. A plan is bound to its network, authority, live-state anchor, and deadline; never reuse one on another network.

## (Un)Register

Registering and unregistering are the instructions used to give an ID to a new entity on the blockchain.

Everything that can be registered is both `Registrable` and `Identifiable`, but not everything that's `Identifiable` is `Registrable`. Most things are registered directly, but in some cases the representation in the blockchain has considerably more data. For security and performance reasons, we use builders for such data structures (e.g. `NewAccount`), and peer registration has a dedicated proof-of-possession instruction. As a rule, everything that can be registered can also be unregistered, but that is not a hard and fast rule.

You can register accounts, asset definitions, NFTs, peers, roles, and triggers. Domain setup uses `EnsureAlias`; the raw `Register::Domain` payload is reserved for genesis/bootstrap. Peer registration uses `RegisterPeerWithPop`, which carries a proof of possession for the peer key. Check our [naming conventions](/reference/naming.md) to learn about the restrictions put on entity names.

RWA lots are created through the dedicated `RegisterRwa` instruction. There is no `UnregisterRwa` instruction; use `RedeemRwa` to retire represented quantity. The default executor rejects RWA instructions, so a network must install an executor that admits them. See [Real-World Assets](/blockchain/rwas.md).

::: info

Any registered account can register another account. Iroha can also create an account when it first receives an asset. The network's account admission policy decides whether it does, how many accounts one transaction can create, and what fee applies. See [Accounts](/blockchain/accounts.md).

:::

::: info

To add a peer that was not part of the original trusted peer set, register it.

:::

Use a language-specific guide to register blockchain objects:

| Language              | Guide                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI                   | Use the [Iroha CLI](/get-started/operate-iroha-via-cli.md) to set up domains and register accounts and assets. |
| Rust                  | Use the [Rust tutorial](/guide/tutorials/rust.md).                                                      |
| Kotlin/Java           | Use the [Kotlin/Java tutorial](/guide/tutorials/kotlin-java.md).                                        |
| Python                | Use the [Python tutorial](/guide/tutorials/python.md).                                                  |
| JavaScript/TypeScript | Use the [JavaScript/TypeScript tutorial](/guide/tutorials/javascript.md).                               |

Plan and apply ordinary domain setup, then unregister the domain when it is no longer needed:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

Register and unregister accounts. To unregister `BOB`, the signer needs `CanUnregisterAccount` for that account, which `BOB` can grant; see [Registration and permissions](/blockchain/accounts.md#registration-and-permissions):

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

Register and unregister asset definitions. Only the owner of the domain can register a definition in it:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

Register and unregister NFTs. NFT registration reads its content JSON from standard input:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

Register and unregister roles:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

Register and unregister triggers. Trigger registration needs either compiled IVM bytecode or a serialized instruction list. This example builds a `Log` instruction with the CLI and pipes it into trigger registration. The trigger fires every hour, 24 times:

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

Register and unregister peers. The signer needs `CanManagePeers`, which only genesis can grant; a generated local network does not include it. Generate the BLS key and PoP with `kagami` if you do not already have them:

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## Mint/Burn

Minting and burning can refer to numeric assets and triggers with a limited number of repetitions. The asset definition sets how often its asset can be minted: without a limit, once, a fixed number of times, or not at all.

The owner of the asset definition can mint to any account, and so can an account that holds a [mint permission](/reference/permissions.md). The account that holds the balance, the definition owner, or an account with a burn permission can burn it. Asset quantities are non-negative, so you can never have `$-1.0` of an asset or burn a negative amount and get a mint.

Use a language-specific guide to mint blockchain assets:

- [CLI](/get-started/operate-iroha-via-cli.md)
- [Rust](/guide/tutorials/rust.md)
- [Kotlin/Java](/guide/tutorials/kotlin-java.md)
- [Python](/guide/tutorials/python.md)
- [JavaScript/TypeScript](/guide/tutorials/javascript.md)

Here are examples of burning assets:

- [CLI](/get-started/operate-iroha-via-cli.md)
- [Rust](/guide/tutorials/rust.md)

Mint and burn numeric assets:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

Mint and burn trigger repetitions:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## Transfer

Transfers move ownership or value between accounts. Generic transfer variants cover domains, asset definitions, numeric assets, and NFTs. RWA quantity movement uses the dedicated `TransferRwa` and `ForceTransferRwa` instructions described in [Real-World Assets](/blockchain/rwas.md).

An account can transfer its own balances. To move a balance that another account holds, it needs a [transfer permission](/reference/permissions.md). Refer to an example on how to transfer assets with [CLI](/get-started/operate-iroha-via-cli.md) or [Rust](/guide/tutorials/rust.md).

Transfer numeric assets:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

Transfer domain, asset-definition, and NFT ownership:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## Native Escrow and Asset Locks

Native escrow instructions lock numeric assets in ledger-managed protocol custody. They are used for marketplace-style settlement, generic asset locks, and conditional payments.

Marketplace escrow uses `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, and `ResolveEscrowDispute`. Generic asset locks use `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, and `ExpireAssetLock`. Conditional escrow uses `OpenConditionalEscrow`, `AttestEscrowCondition`, and `ExpireConditionalEscrow`.

The CLI has no typed commands for these ISIs. Use typed SDK builders or serialized instruction payloads, and see [Native Asset Escrow](/blockchain/escrow.md) for lifecycle details, permissions, queries, events, and Rust examples.

## Financial Instructions

Iroha has native instructions for common financial workflows:

- `DvpIsi`, `PvpIsi`, and `SettleAtomic` exchange several balances in one step: either every leg moves or none does.
- `RepoIsi` and its companions open, check, and close repurchase agreements.
- `RegisterBond` and its companions issue a bond and pay its coupons and redemption.
- `SetAssetTransferAvailability`, `SetAssetTransferControl`, and `SetAssetHoldingLimit` let an asset issuer pause an account's transfers, cap its outgoing amount per day, week, or month, or cap its balance.

See [Financial Instruments](/blockchain/financial-instruments.md) for the lifecycle and authorization of each one.

## Atomic Private Settlement

The governed atomic-private-settlement instruction family is separate from transparent Native AMX. `ActivatePrivateSettlementPoolV1` establishes one route-scoped confidential pool from a redacted governance projection and canonical origin commitments. `RegisterAtomicPrivateSettlementPrepareV1` locks the state that a prepared bundle uses, before the committees vote to commit it. `FinalizeAtomicPrivateSettlementV1` applies one complete committee-certified bundle atomically, while `AbortAtomicPrivateSettlementV1` publishes only the sponsor-authorized public terminal marker.

`RotatePrivateSettlementPoolPolicyV1` is restricted to privacy governance. It requires the exact current governance digest, preserves the route, pool, asset-binding commitment, state frontier, replay sets, and finalized receipts, advances the public revision by one, and uses a newer auditor key epoch. The rotation activates at its inclusion height and cannot share that height with a receipt for the same route/pool. Public revision lineage keeps receipts finalized before rotation valid after restart, and an exact replay of such a receipt is rejected without changing state. A rotation is refused while a prepared bundle is registered on the pool. Operators must retain old decryption keys for stored capsules or govern and test capsule rewrapping before destroying them.

The path does nothing until governance activates a settlement pool in each data space, and it is not qualified for production. See [Run Atomic Private Cross-Data Space Settlement](/get-started/atomic-private-settlement) for configuration, authority, audit, recovery, and release requirements.

## Grant/Revoke

Grant and revoke instructions are used for account [permissions and roles](permissions.md).

`Grant` gives an account either a single permission, or a group of permissions (a "role"). The grant stays in force until a `Revoke` instruction removes it, or until the object that the permission names is unregistered. Grant permissions carefully.

Grant and revoke a role on an account:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

Grant and revoke permission tokens. Permission commands read a permission object from standard input:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

Grant and revoke permissions on a role:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue`

These instructions update object [metadata](/blockchain/metadata.md). Use `SetKeyValue` to insert or replace a metadata entry and `RemoveKeyValue` to delete one.

Metadata `set` commands read the JSON value from standard input:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

The same pattern is available for accounts, asset definitions, NFTs, RWAs, and triggers:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter`

`SetParameter` changes chain-wide parameters exposed by the active data model and executor.

Set a parameter by passing a single parameter JSON object on standard input. The object names the parameter group and one parameter in it. This example limits a block to 512 transactions:

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger`

This instruction is used to execute [triggers](./triggers.md).

Only a by-call trigger, which has an `ExecuteTrigger` filter, can be executed this way. You can pass a JSON object as arguments:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## Other instructions

Iroha also exposes lower-level instructions for runtime and executor integration:

- `Log`: emit a log entry during execution
- `CustomInstruction`: carry executor-specific JSON payloads. The default executor accepts only its own multisig payloads.
- `Upgrade`: install an [executor](/blockchain/permissions.md#runtime-validators) compiled to IVM bytecode. The account needs `CanUpgradeExecutor`.

Submit a `Log` instruction with the ping helper:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

Submit a custom instruction for an executor that you installed as a serialized `InstructionBox`. The payload shape is executor-specific, so generate the instruction with the matching SDK or executor tooling:

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

Upgrade the executor from a compiled IVM bytecode file:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
