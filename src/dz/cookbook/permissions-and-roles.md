---
translation_locale: dz
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: gpt-6.3-astra+human-reviewed+claude-opus-5-5
---

# གནང་བ་དང་འགན་ཁུར {#permissions-and-roles}

## གྲུབ་འབྲས {#outcome}

རྩིས་ཐོ་གཉིས་པ་ཅིག་ལུ་ཁྱོད་ཀྱི་རྩིས་ཐོའི་མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོ་ནི་རྐྱངམ་ཅིག་བཅུག། ཁྱོད་ཀྱིས་ཁྱབ་ཚད་ངེས་བཟུང་གི་གནང་བ་གཅིག་ཐད་ཀར་སྤྲོད་ དབང་ཆ་སྤྲོད་མི་ལྟར་བྲིས་ཡོདཔ་བདེན་ཁུངས་བཀལ་ཏེ་གནང་བ་ཕྱིར་ལེན་འབད་ནི་ཨིན། དེ་ལས་གནང་བ་དེ་ར་ལོག་ལག་ལེན་འཐབ་བཏུབ་པའི་འགན་ཁུར་ཅིག་ནང་བཙུགས་ནི་ཨིན།

## སྔོན་དགོས {#prerequisites}

- [Iroha འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལས་བཟོ་མི་ `./localnet/client.toml` ཡོད་པའི་ས་གནས་ཡོངས་འབྲེལ་དང་ `iroha` དང་ `kagami` བཱའི་ན་རི་ཚུ།
- `jq`.
- འགན་ཁུར་གྱི་རིམ་པ་ཚུ་ལུ་ `CanManageRoles` འཆང་མི་མིང་རྟགས་བཀོད་མི་ཅིག་དགོ། འགོ་ཐོག་སྡེབ་ཚན་ནང་གནང་བ་འདི་སྤྲོདཔ་ཨིན། བཟོ་ཡོད་མི་ས་གནས་ཡོངས་འབྲེལ་ནང་གནང་བ་འདི་སྤྲོད་ཡོདཔ་མེན། [འགོ་ཐོག་སྡེབ་ཚན་གྱི་རིམ་སྒྲིག](/dz/guide/configure/genesis.md) བལྟ།

ཁྱོད་ཀྱིས་མཉམ་སྤྱོད་འབད་མི་རྩིས་ཐོ་དེ་ཡོངས་འབྲེལ་གྱི་ཞབས་ཏོག་ལེན་མིའི་རྩིས་ཐོ་ཨིན། དབང་ཆ་ལེན་མིའི་རྩིས་ཐོ་བཟོ་སྟེ་དེ་ལུ་འཐུས་ཀྱི་དོན་ལུ་ XOR དག་པ་ཅིག་གཏང་། སྤོ་སོར་འབདཝ་ད་རྩིས་ཐོ་དེ་ཡང་ཐོ་བཀོད་འབདཝ་ཨིན།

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

## རིམ་པ་ཚུ {#steps}

### 1. རྩིས་ཐོ་གཅིག་ལུ་ཁྱབ་ཚད་བཟུང་བའི་གནང་བ་སྤྲོད་ནི {#_1-grant-a-permission-scoped-to-one-account}

གནང་བའི་ཊོ་ཀེན་ཚུ་རིགས་ངེས་ཅན་གྱི་ JSON དངོས་པོ་ཨིན། `payload` ནང་རྩིས་ཐོ་དེ་ I105 ID སྦེ་བཞག། དམ་དྲག་ཅན་གྱི་ས་སྒོ་འདི་ནང་མིང་གཞན་མི་ཆོག།

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

རྩིས་ཐོ་གིས་རང་གི་མེ་ཊ་ཌེ་ཊ་ཚད་འཛིན་འབདཝ་ལས་ བདག་སྐྱོང་པ་ག་ཡང་མ་དགོ་པར་གནང་བ་འདི་རྩིས་ཐོ་གཞན་ལུ་སྤྲོད་ཚུགས།

### 2. སྤྲོད་ཡོད་མི་གནང་བ་ལག་ལེན་འཐབ་ནི {#_2-exercise-the-delegated-permission}

འབྲི་ནི་ལུ་ངོ་ཚབ་ཀྱི་མིང་རྟགས་བཀོད་མི་དང་འཐུས་ཀྱི་ལྷག་ལུས་ལག་ལེན་འཐབ། JSON གནས་གོང་ཚུ་ཚད་ལྡན་ནང་འཇུག་ལས་ལྷགཔ་ཨིན།

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. གནང་བ་འགན་ཁུར་ཅིག་ནང་བཙུགས་ནི {#_3-put-the-permission-in-a-role}

འགན་ཁུར་དེ་མིང་བཏགས་ཡོད་པའི་གནང་བའི་ཚོགས་ཅིག་ཨིན། རྩིས་ཐོ་ལེ་ཤ་ལུ་འཛུལ་སྤྱོད་གཅིག་པ་དགོཔ་ད་འགན་ཁུར་ལག་ལེན་འཐབ། མིང་རྟགས་བཀོད་མི་ལུ་ `CanManageRoles` དགོ། `ledger role register` གིས་འགན་ཁུར་སྟོངམ་ཅིག་བཟོ་སྟེ་མིང་རྟགས་བཀོད་མི་ལུ་སྤྲོདཔ་ཨིན། ཤུལ་གྱི་བརྡ་བཀོད་ཚུ་གིས་གནང་བ་བཙུགས་ཏེ་འགན་ཁུར་དེ་དབང་ཆ་ལེན་མི་ལུ་སྤྲོདཔ་ཨིན།

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rust ཞབས་ཏོག་ལེན་མི་ཚུ་ལུ་ཡང་དཔེ་གཞི་གཅིག་པ་ཡོད། ནཱ་ལུ་ `client` དེ་ `registrar_account` སྦེ་མིང་རྟགས་བཀོད་མི་ `iroha::blocking::Client` ཅིག་ཨིན། CLI བྱ་རིམ་ནང་བཟུམ་སྦེ་རྩིས་ཐོ་དེ་འགན་ཁུར་གྱི་ཇོ་བདག་དང་པ་ལུ་འགྱུརཝ་ཨིན། རྩིས་ཐོའི་འགྱུར་ཅན་གསུམ་ཆ་ར་ཧེ་མ་ལས་དབྱེ་དཔྱད་འབད་ཚར་མི་ `AccountId` གནས་གོང་ཨིན།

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

### 4. འཛུལ་སྤྱོད་ཕྱིར་ལེན་འབད་ནི {#_4-revoke-the-access}

གནང་བ་དང་འགན་ཁུར་ཚུ་དུས་མི་ཡོལ། འཛུལ་སྤྱོད་མ་དགོཔ་ད་དེ་ཚུ་ཕྱིར་ལེན་འབད།

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

འགན་ཁུར་མ་བཟོ་བ་ཅིན་བརྡ་བཀོད་གཉིས་པ་གཡོག་མ་བཀོལ།

## བདེན་དཔྱད་འབད་ནི {#verify}

རིམ་པ་ 2 པའི་ཤུལ་ལས་ གནང་བ་དང་དབང་ཆ་ལེན་མི་གིས་བྲིས་མི་གནས་གོང་ཏག་ཏག་ལྷག།

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

གནང་བའི་ཐོ་ནང་ `TARGET_ACCOUNT` ལུ་ཁྱབ་ཚད་བཟུང་བའི་ `CanModifyAccountMetadata` ཚུད་དགོཔ་དང་ མེ་ཊ་ཌེ་ཊ་ལྷགཔ་ད་ `"delegated"` ལོག་ཐོབ་དགོ།

རིམ་པ་ 3 པའི་ཤུལ་ལས་འགན་ཁུར་སྤྲོད་ལེན་གྱི་ཕྱོགས་གཉིས་ཆ་ར་ལྷག།

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

རིམ་པ་ 4 པའི་ཤུལ་ལས་རིམ་པ་ 2 པ་ནང་བཟུམ་སྦེ་ལོག་བྲིས། ཡོངས་འབྲེལ་གྱིས་དེ་ངོས་ལེན་མ་འབད་བར་བཀག་དགོ།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- `Can't register role` ཟེར་མི་འདི་མིང་རྟགས་བཀོད་མི་ལུ་ `CanManageRoles` མེདཔ་ཨིན། ཁྱབ་ཚད་བཟུང་མི་གནང་བའི་ཚབ་ལུ་ཁྱབ་ཚད་རྒྱ་ཆེ་མི་ཅིག་མ་བཙུགས། ཡོངས་འབྲེལ་བཀོལ་སྤྱོད་པ་ལུ་གནང་བ་སྤྲོད་གནང་ཟེར་ཞུ།
- གནང་བ་སྤྲོད་སྐབས་གནང་བ་དེ་གི་མིང་བཀོད་པའི་འཛོལ་བ་འཐོན་པ་ཅིན་ མིང་རྟགས་བཀོད་མི་གིས་དེ་གི་ནང་དོན་གནད་སྡུད་ནང་གི་དངོས་པོ་ཚད་འཛིན་མི་འབདཝ་ཨིན། དམིགས་ཡུལ་རྩིས་ཐོ་ཡང་ན་གནང་བ་དེ་ཧེ་མ་ལས་འཆང་མི་རྩིས་ཐོ་གིས་རྐྱངམ་ཅིག་གཞན་ལུ་སྤྲོད་ཚུགས།
- ནང་དོན་གནད་སྡུད་དབྱེ་དཔྱད་ཀྱི་འཛོལ་བ་འཐོན་མི་མང་ཤོས་རང་ `account` དེ་ `payload` གི་ཟུར་ཁར་བཙུགས་མི་ I105 ID གི་ཚབ་ལུ་མིང་གཞན་བྱིན་མི་ ཡང་ན་ JSON གནས་གོང་ལུ་འདྲེན་རྟགས་ཚར་གཉིས་བཀོད་མི་ལས་ཨིན།
- འཐུས་ངོས་ལེན་མ་འབད་མི་དེ་རིམ་པ་དེ་ཕུལ་མི་མིང་རྟགས་བཀོད་མི་ལུ་ཕོགཔ་ཨིན། འཛིན་སྐྱོང་པ་དང་དབང་ཆ་ལེན་མི་ལུ་སོ་སོ་སྦེ་དངུལ་བཙུགས།
- རྩིས་ཐོ་གཞན་ཅིག་གི་འགན་ཁུར་ཡང་ན་གནང་བ་ལྷག་ནི་ལུ་ རྩིས་ཐོ་དེ་གི་དོན་ལུ་ `CanReadAccountData` ཡང་ན་ `CanReadAllLedgerData` དགོ།
- གཙང་སྦྲ་བཟོ་ནི་ལུ་ `account role revoke` དང་ དེ་ལས་ `ledger role permission revoke` དེ་ལས་ མཐའ་མཇུག་ལུ་ `ledger role unregister` གཡོག་བཀོལ། དེ་ཚུ་རེ་རེ་ འབྲི་ནིའི་ཚོང་འབྲེལ་ སོ་སོ་ཨིནམ་ལས་ `--fee-payer authority` ཚུད་དགོ།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་འགན་ཁུར་གྱི་མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་གནང་བའི་མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ནང་ཚུད་གནང་བའི་གནད་སྡུད་དཔེ་གཞི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [གནང་བ་དང་འགན་ཁུར](/dz/blockchain/permissions.md)
- [གནང་བའི་ཊོ་ཀེན་གྱི་གཞི་བསྟུན](/dz/reference/permissions.md)
- [མེ་ཊ་ཌེ་ཊ](./metadata.md)
