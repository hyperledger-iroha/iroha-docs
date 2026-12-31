# Permissions and Roles

## Outcome

Let a second account update the metadata of your account, and nothing else.
You will grant one scoped permission directly, prove the delegated write, and
revoke it. Then you will put the same permission in a reusable role.

## Prerequisites

- A generated local network from [Launch Iroha](/get-started/launch-iroha.md),
  with `./localnet/client.toml`, and the `iroha` and `kagami` binaries.
- `jq`.
- For the role steps, a signer that holds `CanManageRoles`. Genesis grants this
  permission; a generated local network does not include the grant. See
  [Genesis configuration](/guide/configure/genesis.md).

The account that you share is the network's client account. Create the delegate
and send it some XOR for fees. The transfer also registers the account:

```bash
CONFIG=./localnet/client.toml
TARGET_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")"
TARGET_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$TARGET_KEY")"

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir ./localnet/permission-accounts --names delegate
DELEGATE_CONFIG=./localnet/permission-accounts/delegate.toml
DELEGATE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$DELEGATE_CONFIG")"
DELEGATE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$DELEGATE_KEY")"

iroha --config "$CONFIG" --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$TARGET_ACCOUNT" --to "$DELEGATE_ACCOUNT" --quantity 100
```

## Steps

### 1. Grant a permission scoped to one account

Permission tokens are typed JSON objects. Keep the account inside `payload`
as an I105 ID; an alias is not valid in this strict field.

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

An account controls its own metadata, so it can give this permission to another
account without any administrator.

### 2. Exercise the delegated permission

Use the delegate's signer and fee balance for the write. JSON values are
read from standard input.

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. Put the permission in a role

A role is a named set of permissions. Use one when several accounts need the same
access. The signer needs `CanManageRoles`. `ledger role register` creates an
empty role and assigns it to the signer; the next commands add the permission and
assign the role to the delegate:

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

The same model is available to Rust clients. Here `client` is an
`iroha::blocking::Client` that signs as `registrar_account`, which becomes the
role's initial owner just as it does in the CLI flow. All three account variables
are already parsed `AccountId` values:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_executor_data_model::permission::account::CanModifyAccountMetadata;

let role_id: RoleId = "cookbook_metadata_editors".parse()?;
let role = Role::new(role_id.clone(), registrar_account).add_permission(
    CanModifyAccountMetadata {
        account: target_account.clone(),
    },
);

client.submit_all::<InstructionBox>(
    [
        Register::role(role).into(),
        Grant::account_role(role_id, delegate_account).into(),
    ],
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

### 4. Revoke the access

Permissions and roles do not expire. Revoke them when the access is no longer
needed:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Skip the second command if you did not create the role.

## Verify

After step 2, read the permission and the exact value written by the delegate:

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

The permission list must contain `CanModifyAccountMetadata` scoped to
`TARGET_ACCOUNT`, and the metadata read must return `"delegated"`.

After step 3, read both sides of the assignment:

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

After step 4, repeat the write from step 2. The network must reject it.

## Troubleshooting

- `Can't register role` means that the signer lacks `CanManageRoles`. Do not
  replace the scoped permission with a wider one; ask the network operator for
  the grant.
- An error that names a permission while you grant it means that the signer does
  not control the object in its payload. Only the target account, or an account
  that already holds the permission, can pass it on.
- A payload parsing error usually means `account` was placed beside
  `payload`, an alias was supplied instead of an I105 ID, or the JSON value
  was quoted twice.
- A fee rejection belongs to the signer submitting that step. Fund the
  manager and the delegate independently.
- Reading the roles or permissions of another account needs `CanReadAccountData`
  for that account or `CanReadAllLedgerData`.
- To clean up, run `account role revoke`, then
  `ledger role permission revoke`, and finally `ledger role unregister`;
  each is a separate write and must include `--fee-payer authority`.

## Source and related docs

- [Role integration tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [Permission integration tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [Built-in permission data model at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [Permissions and roles](/blockchain/permissions.md)
- [Permission token reference](/reference/permissions.md)
- [Metadata](./metadata.md)
