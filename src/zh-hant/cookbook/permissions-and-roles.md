---
translation_locale: zh-hant
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 權限與角色 {#permissions-and-roles}

## 成果 {#outcome}

讓第二個帳戶只能更新您帳戶的中繼資料，而不能執行其他操作。您將直接授予一項限定範圍的權限、證明受委派的寫入可行，然後撤銷該權限。接著，您會將同一項權限放入可重複使用的角色。

## 先決條件 {#prerequisites}

- [啟動 Iroha](/zh-hant/get-started/launch-iroha.md) 中產生的本機網路（包含 `./localnet/client.toml`），以及 `iroha` 與 `kagami` 二進位檔。
- `jq`.
- 角色步驟需要持有 `CanManageRoles` 的簽署者。此權限由創世區塊授予；產生的本機網路不包含該項授權。請參閱[創世區塊設定](/zh-hant/guide/configure/genesis.md)。

您所共用的帳戶是該網路的用戶端帳戶。建立受委派者，並傳送一些 XOR 供其支付費用。該筆移轉也會註冊該帳戶：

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

## 步驟 {#steps}

### 1. 授予僅限單一帳戶的權限 {#_1-grant-a-permission-scoped-to-one-account}

權限權杖是具型別的 JSON 物件。請將帳戶以 I105 ID 的形式放在 `payload` 內；在這個要求嚴格的欄位中，別名無效。

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

帳戶控制自己的中繼資料，因此不需要任何管理員，就能將此權限授予另一個帳戶。

### 2. 使用受委派的權限 {#_2-exercise-the-delegated-permission}

寫入時請使用受委派者的簽署者與費用餘額。JSON 值會從標準輸入讀取。

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. 將權限放入角色 {#_3-put-the-permission-in-a-role}

角色是一組具名的權限。當多個帳戶需要相同的存取權時，應使用角色。簽署者需要 `CanManageRoles`。`ledger role register` 會建立一個空角色，並將其指派給簽署者；接下來的命令會加入權限，並將角色指派給受委派者：

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rust 用戶端也可以使用相同的模型。其中 `client` 是以 `registrar_account` 身分簽署的 `iroha::blocking::Client`；該帳戶會成為角色的初始擁有者，與 CLI 流程相同。全部三個帳戶變數都是已剖析的 `AccountId` 值：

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

### 4. 撤銷存取權 {#_4-revoke-the-access}

權限與角色不會到期。不再需要存取權時，應將其撤銷：

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

如果您沒有建立角色，請略過第二個命令。

## 驗證 {#verify}

在步驟 2 之後，讀取該權限以及由受委派者寫入的確切值：

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

權限清單必須包含範圍限定於 `TARGET_ACCOUNT` 的 `CanModifyAccountMetadata`，而中繼資料讀取必須回傳 `"delegated"`。

在步驟 3 之後，讀取指派關係的兩端：

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

在步驟 4 之後，重複步驟 2 的寫入。網路必須予以拒絕。

## 疑難排解 {#troubleshooting}

- `Can't register role` 表示簽署者缺少 `CanManageRoles`。不要以範圍更廣的權限取代限定範圍的權限；請向網路維運人員要求授權。
- 如果在授予權限時出現指明該權限的錯誤，表示簽署者並未控制權限酬載中的物件。只有目標帳戶，或已持有該權限的帳戶，才能將其轉授他人。
- 酬載剖析錯誤通常表示 `account` 放在 `payload` 旁邊而不是其內、提供了別名而不是 I105 ID，或 JSON 值加了兩層引號。
- 費用拒絕應由送出該步驟的簽署者負責處理。請分別為管理者與受委派者注資。
- 讀取另一個帳戶的角色或權限時，需要該帳戶的 `CanReadAccountData`，或 `CanReadAllLedgerData`。
- 若要清理，請先執行 `account role revoke`，然後執行 `ledger role permission revoke`，最後執行 `ledger role unregister`；每一個都是單獨的寫入，且必須包含 `--fee-payer authority`。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的角色整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [固定提交中的權限整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [固定提交中的內建權限資料模型](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [權限與角色](/zh-hant/blockchain/permissions.md)
- [權限權杖參考](/zh-hant/reference/permissions.md)
- [中繼資料](./metadata.md)
