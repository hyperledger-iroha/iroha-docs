# Permissions

Accounts need permission tokens for various actions on a blockchain, e.g. to mint or burn assets.

There is a difference between a public and a private blockchain in terms of permissions granted to users. In a public blockchain, most accounts have the same set of permissions. In a private blockchain, most accounts are assumed not to be able to do anything outside the authority granted to them unless explicitly granted the relevant permission.

Having a permission to do something means that the account has the corresponding `Permission`. Permissions can be granted directly or through a [`Role`](#permission-groups-roles), which groups a set of permissions. Permissions are granted with the `Grant` instruction. Permissions and roles do not expire; remove them with the `Revoke` instruction.

## Permission Tokens

Permission tokens are typed objects defined by the active executor. Some tokens are global, such as `CanManagePeers`, and others are scoped to a specific ledger object, such as an account, asset, asset definition, domain, NFT, role, or trigger.

A token has a `name` and a `payload`. The payload carries the parameters. Here are some examples of payloads used for various permission tokens:

- A token that grants permission to modify metadata for a specific account carries an `account` field:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- A token that grants permission to transfer assets for a specific asset definition carries an `asset_definition` field:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- A global token such as `CanManagePeers` has no fields, so its payload is `null`:

  ```json
  null
  ```

Each token applies only to the exact object it names. A token for one asset definition does not cover another definition.

### Pre-configured Permission Tokens

You can find the list of pre-configured permission tokens in the [Reference](/reference/permissions) chapter.

### Who Can Grant a Permission

You can grant a permission in two cases:

- You own the object the token names. For example, an asset-definition owner can let another account mint that asset, and an account owner can let another account change its metadata.
- You already hold the same token. Most tokens can be passed on this way.

Some tokens are stricter. A settlement consent, for example, can come only from the owner of the balance. The most powerful tokens, such as `CanManagePeers`, `CanManageRoles`, and `CanUpgradeExecutor`, can be granted only in the genesis block. The [reference](/reference/permissions.md#who-can-grant-a-token) lists these exceptions.

The definition owner can authorize payroll to mint for one recipient. Test that a second recipient is rejected and check for broader grants through roles. A rule requiring even the owner to obtain approval needs an executor policy covering every mint path.

```rust
use iroha_data_model::isi::Grant;
use iroha_executor_data_model::permission::asset::CanMintAssetToAccount;

let grant = Grant::account_permission(
    CanMintAssetToAccount {
        asset_definition: points_id,
        account: beneficiary_id,
    },
    payroll_id,
);
```

## Permission Groups (Roles)

A set of permissions is called a **role**. Similarly to permission tokens, roles can be granted using the `Grant` instruction and revoked using the `Revoke` instruction.

Before granting a role to an account, the role should be registered first.

Roles are useful when several accounts should receive the same permission set. Register the role once, grant permissions to the role, and then grant or revoke the role for individual accounts.

These rules apply to roles:

| Action | What the signer needs |
| --- | --- |
| Register a role | `CanManageRoles`, and the right to grant every permission in the role |
| Unregister a role | `CanManageRoles` |
| Grant or revoke a role | The role itself, and the right to grant every permission in it |
| Add or remove a permission in a role | The role itself, and the right to grant that permission |

### Register a new role

Let's register a new role that, when granted, will allow another account access to the [metadata](/blockchain/metadata.md) in Mouse's account. Mouse holds `CanManageRoles` and signs the instruction. The second argument of `Role::new` is the first account to receive the role:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
client.submit(
    Register::role(role),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### Grant a role

After the role is registered, Mouse can grant it to Alice:

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

In both samples, `client` is a Rust SDK `Client` configured with Mouse's account. The [Rust guide](/guide/tutorials/rust.md) shows how to create one.

## Permission Validators

Permissions exist so that only accounts with the required permission token can perform a protected action. The default executor checks permissions before it runs an instruction or a query.

The default tokens are grouped by ledger area:

- peer management
- domains and accounts
- assets, NFTs, and escrows
- triggers
- roles and permissions
- executor/runtime, proofs, bridges, and SORA Nexus modules

The exact token list is source-backed in the [Permission Tokens reference](/reference/permissions.md).

### Runtime Validators

Permission checks are enforced by the active executor. The default executor provides the built-in permission validators and token definitions, and a network can change policy by upgrading the executor it uses.

The executor either allows an operation or denies it with a reason. If one instruction in a transaction is denied, the whole transaction is rejected and none of its changes apply.

The default executor admits only the instructions it knows. The [instruction reference](/reference/instructions.md#availability) shows which instructions need a different executor.

[Executor and Permission Policy](/blockchain/executor.md) explains when a grant is enough,
when you need a new executor, and how to review the change.

## Supported Queries

Permission tokens and roles can be queried.

Queries for roles:

- [`FindRoles`](/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/reference/queries.md#accounts-and-permissions)

Queries for permission tokens:

- [`FindPermissionsByAccountId`](/reference/queries.md#accounts-and-permissions)
