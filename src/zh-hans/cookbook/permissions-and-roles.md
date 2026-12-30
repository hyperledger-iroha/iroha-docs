---
translation_locale: zh-hans
translation_source: /cookbook/permissions-and-roles.md
translation_source_hash: 9008fda63969030764f8c3b4cb217396613ecb9d444f1bed78ea037c77b85a08
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 权限与角色 {#permissions-and-roles}

## 结果 {#outcome}

允许第二个账户更新你账户的元数据，除此之外不授予任何权限。你将直接授予一个限定范围的权限，证实受托账户可以写入，然后撤销该权限。随后，你将把同一权限放入一个可重复使用的角色中。

## 前提条件 {#prerequisites}

- 按照[启动 Iroha](/zh-hans/get-started/launch-iroha.md) 生成的本地网络（包含 `./localnet/client.toml`），以及 `iroha` 和 `kagami` 二进制文件。
- `jq`.
- 对于角色步骤，需要持有 `CanManageRoles` 的签名者。创世区块授予此权限；生成的本地网络不包含该授权。参见[创世区块配置](/zh-hans/guide/configure/genesis.md)。

你共享的账户是该网络的客户端账户。创建受托账户，并向其发送一些 XOR 用于支付费用。该转移还会注册此账户：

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

## 步骤 {#steps}

### 1. 授予限定于一个账户的权限 {#_1-grant-a-permission-scoped-to-one-account}

权限令牌是带类型的 JSON 对象。将账户作为 I105 ID 放在 `payload` 内；别名在这个要求严格的字段中无效。

```bash
jq -cn --arg account "$TARGET_ACCOUNT" \
  '{name:"CanModifyAccountMetadata",payload:{account:$account}}' \
  > can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account permission grant --id "$DELEGATE_ACCOUNT" < can-edit-target.json
```

账户控制自己的元数据，因此无需任何管理员即可将此权限授予另一个账户。

### 2. 使用委托的权限 {#_2-exercise-the-delegated-permission}

使用受托账户的签名者和费用余额执行写入。JSON 值从标准输入读取。

```bash
printf '"delegated"' |
  iroha --config "$DELEGATE_CONFIG" --fee-payer authority \
    account meta set \
    --id "$TARGET_ACCOUNT" \
    --key cookbook_access
```

### 3. 将权限放入角色 {#_3-put-the-permission-in-a-role}

角色是一组命名的权限。如果多个账户需要相同的访问权限，使用角色。签名者需要 `CanManageRoles`。`ledger role register` 创建一个空角色并将其分配给签名者；接下来的命令添加权限，并将角色分配给受托账户：

```bash
ROLE_ID=cookbook_metadata_editors

iroha --config "$CONFIG" --fee-payer authority \
  ledger role register --id "$ROLE_ID"

iroha --config "$CONFIG" --fee-payer authority \
  ledger role permission grant --id "$ROLE_ID" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role grant --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

Rust 客户端也可以使用相同的模型。此处的 `client` 是以 `registrar_account` 身份签名的 `iroha::blocking::Client`，与 CLI 流程一样，该账户会成为角色的初始所有者。三个账户变量都是已解析的 `AccountId` 值：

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

### 4. 撤销访问权限 {#_4-revoke-the-access}

权限和角色不会过期。不再需要访问权限时，将其撤销：

```bash
iroha --config "$CONFIG" --fee-payer authority \
  account permission revoke --id "$DELEGATE_ACCOUNT" < can-edit-target.json

iroha --config "$CONFIG" --fee-payer authority \
  account role revoke --id "$DELEGATE_ACCOUNT" --role "$ROLE_ID"
```

如果没有创建角色，跳过第二条命令。

## 验证 {#verify}

完成第 2 步后，读取权限以及受托账户写入的确切值：

```bash
iroha --config "$CONFIG" account permission list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" account meta get \
  --id "$TARGET_ACCOUNT" \
  --key cookbook_access
```

权限列表必须包含限定于 `TARGET_ACCOUNT` 的 `CanModifyAccountMetadata`，并且元数据读取必须返回 `"delegated"`。

完成第 3 步后，读取分配关系的两端：

```bash
iroha --config "$CONFIG" account role list --id "$DELEGATE_ACCOUNT"

iroha --config "$CONFIG" --machine account permission list \
  --id "$DELEGATE_ACCOUNT" --all \
  | jq -e --arg account "$TARGET_ACCOUNT" \
    '.items | any(.name == "CanModifyAccountMetadata"
      and .payload.account == $account)'
```

完成第 4 步后，重复第 2 步中的写入。网络必须拒绝该写入。

## 故障排除 {#troubleshooting}

- `Can't register role` 表示签名者缺少 `CanManageRoles`。不要用范围更大的权限替换限定范围的权限；向网络运维人员申请该授权。
- 如果在授予权限时出现指明该权限的错误，表示签名者不控制其载荷中的对象。只有目标账户或已持有该权限的账户才能转授该权限。
- 载荷解析错误通常表示将 `account` 放在了与 `payload` 并列的位置、提供了别名而不是 I105 ID，或对 JSON 值加了两次引号。
- 费用被拒绝由提交该步骤的签名者负责。分别为管理账户和受托账户注资。
- 读取另一个账户的角色或权限，需要针对该账户的 `CanReadAccountData`，或 `CanReadAllLedgerData`。
- 若要清理，请先运行 `account role revoke`，然后运行 `ledger role permission revoke`，最后运行 `ledger role unregister`；每一个都是单独的写入，且必须包含 `--fee-payer authority`。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的角色集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/roles.rs)
- [固定提交版本中的权限集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/permissions.rs)
- [固定提交版本中的内置权限数据模型](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs)
- [权限与角色](/zh-hans/blockchain/permissions.md)
- [权限令牌参考](/zh-hans/reference/permissions.md)
- [元数据](./metadata.md)
