# Executor and Permission Policy

The executor decides what every account may do. It checks each instruction in a
transaction, and each query, before the ledger runs it. One rejected instruction
rejects the whole transaction.

This page shows how a protected operation works, how to choose between a grant and a
new executor, and what to review before you replace the executor. For the permission
model itself, read [Permissions](/blockchain/permissions.md) first.

## How a Protected Operation Works

Suppose that Bob wants to change the metadata of Alice's account:

1. Bob signs a transaction with a `SetKeyValue` instruction for Alice's account.
2. The executor sees that Bob does not own the account. It looks for the permission
   `CanModifyAccountMetadata` with Alice's account in its payload.
3. Bob does not have it, neither directly nor through a role. The executor rejects the
   transaction, and nothing changes.
4. Alice signs a `Grant` instruction that gives Bob this permission. She can do this
   because she owns the object that the permission names.
5. Bob sends his transaction again. The executor finds the permission and allows it.
6. Alice can take the permission back with `Revoke` at any time.

No step changed the executor. Alice changed only who has a permission. The recipe
[Permissions and Roles](/cookbook/permissions-and-roles.md) runs these steps with the
CLI and with Rust.

## Choose the Smallest Change

Start at the top of this table and stop at the first row that meets your need:

| You want to | Use | Who decides |
| --- | --- | --- |
| Let one account do one more thing | `Grant` with a permission token | The owner of the object, or a holder of the token |
| Give several accounts the same access | A [role](/blockchain/permissions.md#permission-groups-roles) | A holder of `CanManageRoles` |
| Require several people for an action | A [multisig account](/cookbook/multisig.md) that holds the permission | The members, by quorum |
| Add your own rule to your own application | A [contract](#let-a-contract-manage-access) with its own permission | The owner of the contract |
| Set a limit on an asset | An [asset policy](/blockchain/assets.md) | The owner of the asset definition |
| Change what the whole network allows | [A new executor](#replace-the-executor) | A holder of `CanUpgradeExecutor` |

A grant is enough when the rule already exists and only the list of accounts changes. A
contract is enough when the rule is new, but applies only to calls of that contract.
You need a new executor only when the network must refuse or allow instructions in a
different way for everybody.

## Let a Contract Manage Access

A contract can define its own permissions and grant them. In this example, everybody can
join a club, but only members can enter:

<<< @/public/examples/contracts/club.ko{kotodama}

Two accounts act here, and each needs its own right:

- **The caller.** `authorize(Member)` makes the network check that the caller holds the
  contract's `Member` permission. The function does not run without it.
- **The contract.** Changes to the ledger are made by the contract's own account, not by
  the caller. To grant `Member`, this account must hold `Member` itself. The owner of the
  contract grants it once after the deployment.

`Member` is valid only for this contract. It gives no access to assets, accounts or other
contracts, so a mistake in the contract cannot weaken the rules of the network. See
[Smart Contracts](/blockchain/smart-contracts.md) for the grant itself.

## Replace the Executor

A network starts with the built-in executor. It is part of `iroha3d` and checks every
instruction against the [permission tokens](/reference/permissions.md). In genesis,
`"executor": null` selects it.

An executor of your own is a program for the Iroha Virtual Machine (IVM). It can be in
genesis, or an account with `CanUpgradeExecutor` can install it later with the `Upgrade`
instruction.

::: danger Your program replaces the built-in permission checks

After an upgrade, the node asks only your program whether an instruction is allowed. The
built-in checks of `CanTransferAsset`, `CanModifyAccountMetadata` and most other tokens no
longer run. A program that always answers "yes" lets every account do almost everything,
including moving the assets of others.

The file `defaults/executor.to` in the Iroha repository is such a program. It exists for
tests. Never install it on a network that holds value.

:::

A few rules are part of the node and stay active with every executor:

- the ownership rules of escrows and asset locks
- the authorization of contract deployments and contract permissions
- the privacy checks of account aliases and of protected queries. Your program can
  refuse more queries, but it cannot allow a query that the node refuses

### What the Program Receives

The node runs one program for three purposes: to check an instruction, to check a query,
and to install the program itself.

| Purpose | Input | Expected result |
| --- | --- | --- |
| Check an instruction | The signer, the latest block header, the instruction | Allowed, or refused with a reason |
| Check a query | The signer, the latest block header, the query | Allowed, or refused with a reason |
| Installation | The signer, the current block header | An optional new data model, or refused |

The program has no access to the ledger. It cannot read balances, roles or the permissions
of an account. Therefore, it cannot check permission tokens as the built-in executor does.
It fits rules that depend only on the signer and on the content of the instruction, such
as "only these accounts can register assets".

The program must also stay inside the on-chain
[executor limits](/reference/genesis.md): `fuel`, `memory` and `execution_depth`. A
program that uses too much fuel refuses the instruction with `TooComplex`.

::: info Current state of the tools

Iroha has no compiler or SDK for complete executors yet. Kotodama builds contracts, not
executors. You have to produce the IVM bytecode and its Norito input and output yourself.
Most networks should therefore keep the built-in executor and use contracts for their own
rules.

:::

### Install It

Inspect the current permissions, parameters and instructions first:

```bash
iroha --config ./localnet/client.toml ops executor data-model
```

Then install the new program with an account that holds `CanUpgradeExecutor`:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./executor.to
```

This command does not wait for the result. It ends without an error even if the network
refuses the upgrade. Check the result with the hash that it prints:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
iroha --config ./localnet/client.toml tx get --hash '<HASH>'
```

`tx status` shows `Applied` after a successful upgrade, and `Rejected` after a refused one.
`tx get` also prints the reason.

The upgrade is one transaction. If the installation fails, the old executor stays
active. The network refuses the upgrade in these cases:

- The signer does not hold `CanUpgradeExecutor`. This permission can be granted only in
  genesis, so decide who gets it before you create the network.
- An escrow, an asset lock or a similar obligation is still open. It must end under the
  rules that its parties accepted.
- The bytecode is invalid, uses too many resources, or refuses its own installation.

### Risks

| Risk | What to do |
| --- | --- |
| The new program allows too much | Test every instruction type with an account that has no rights |
| The new program refuses too much, including the next `Upgrade` | Test a second upgrade on a test network. If nobody can upgrade, you cannot repair the rules on-chain |
| Applications stop because an instruction or token has changed | Compare the data model before and after, and tell the application teams |
| One stolen key changes the rules of the network | Give `CanUpgradeExecutor` only to a multisig account |
| Validators disagree about a result | The program must give the same answer on every node. Never depend on local time or randomness |

There is no instruction that returns to the built-in executor. Treat the upgrade as a
change that you cannot undo.

## Review a Policy Change

Use the same review for a new role, a contract permission and a new executor:

1. **Write the rule in one sentence.** Name the account, the operation and the object.
2. **Choose the smallest change** from the table above.
3. **Let another person review it.** The reviewer gets the source, not only the bytecode,
   builds it again, and compares the hashes.
4. **Test both sides on a [local network](/get-started/launch-iroha.md).** Show that the
   intended account succeeds and that another account is refused. Test old operations too.
5. **Approve it with several signers.** Record the hash that they approved.
6. **Read the result on-chain** after the change, and repeat the test from step 4 with an
   account that must be refused.
7. **Watch the events.** Subscribe to
   [executor, role and permission events](/blockchain/filters.md), so that nobody can
   change the policy without being noticed.

## Related Pages

- [Permissions](/blockchain/permissions.md) — tokens, roles and who can grant them
- [Permission reference](/reference/permissions.md) — every token and its payload
- [Instruction reference](/reference/instructions.md#availability) — which instructions the
  built-in executor allows
- [Governance](/blockchain/governance.md) — how a network approves changes
- [Permissions and Roles](/cookbook/permissions-and-roles.md) — a recipe with commands
