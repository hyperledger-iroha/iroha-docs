---
translation_locale: zh-hans
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# 权限 {#permissions}

账户需要权限令牌才能在区块链上执行各种操作，例如铸造或销毁资产。

公有链和私有链在授予用户的权限方面有所不同。在公有链中，大多数账户拥有相同的一组权限。在私有链中，除非明确授予相关权限，否则默认大多数账户都不能执行超出其已获授权范围的任何操作。

拥有执行某项操作的权限，意味着账户具有相应的 `Permission`。权限可以直接授予，也可以通过 [`Role`](#permission-groups-roles) 授予，角色将一组权限组合在一起。权限使用 `Grant` 指令授予。权限和角色不会过期；使用 `Revoke` 指令将其移除。

## 权限令牌 {#permission-tokens}

权限令牌是由活动执行器定义的带类型的对象。有些令牌是全局的，例如 `CanManagePeers`；其他令牌则限定于特定的账本对象，例如账户、资产、资产定义、域、NFT、角色或触发器。

令牌包含 `name` 和 `payload`。载荷携带参数。以下是各种权限令牌所用载荷的一些示例：

- 授予修改特定账户元数据权限的令牌带有 `account` 字段：

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- 授予转移特定资产定义的资产权限的令牌带有 `asset_definition` 字段：

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- `CanManagePeers` 等全局令牌没有字段，因此其载荷为 `null`：

  ```json
  null
  ```

每个令牌只适用于其指定的确切对象。针对某个资产定义的令牌不涵盖另一个资产定义。

### 预配置的权限令牌 {#pre-configured-permission-tokens}

你可以在[参考](/zh-hans/reference/permissions)章节中找到预先配置的权限令牌列表。

### 谁可以授予权限 {#who-can-grant-a-permission}

在以下两种情况下，你可以授予权限：

- 你拥有令牌所指定的对象。例如，资产定义的所有者可以允许另一个账户铸造该资产，账户的所有者可以允许另一个账户更改其元数据。
- 你已经持有相同的令牌。大多数令牌都可以这样转授。

有些令牌更为严格。例如，结算同意只能由余额的所有者给出。权力最大的令牌，如 `CanManagePeers`、`CanManageRoles` 和 `CanUpgradeExecutor`，只能在创世区块中授予。[参考](/zh-hans/reference/permissions.md#who-can-grant-a-token)列出了这些例外。

资产定义的所有者可以授权薪资账户仅向一位收款人发行资产。请测试向另一位收款人发行时是否会被拒绝，并检查角色是否授予了更广泛的权限。如果连所有者也必须获得批准，执行器策略就必须覆盖所有发行路径。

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

## 权限组（角色） {#permission-groups-roles}

一组权限称为**角色**。与权限令牌类似，角色可以使用 `Grant` 指令授予，并使用 `Revoke` 指令撤销。

在向账户授予角色之前，应先注册该角色。

当多个账户应获得同一组权限时，角色很有用。只需注册一次角色并向该角色授予权限，然后即可为各个账户授予或撤销该角色。

以下规则适用于角色：

| 操作 | 签名者需要什么 |
| --- | --- |
| 注册角色 | `CanManageRoles`，以及授予该角色中每个权限的权利 |
| 注销角色 | `CanManageRoles` |
| 授予或撤销角色 | 该角色本身，以及授予其中每个权限的权利 |
| 在角色中添加或移除权限 | 该角色本身，以及授予该权限的权利 |

### 注册新角色 {#register-a-new-role}

下面注册一个新角色。授予该角色后，另一个账户就可以访问 Mouse 账户中的[元数据](/zh-hans/blockchain/metadata.md)。Mouse 持有 `CanManageRoles` 并签署该指令。`Role::new` 的第二个参数是第一个获得该角色的账户：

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

### 授予角色 {#grant-a-role}

注册角色后，Mouse 可以将其授予 Alice：

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

在这两个示例中，`client` 是使用 Mouse 的账户配置的 Rust SDK `Client`。[Rust 指南](/zh-hans/guide/tutorials/rust.md)介绍了如何创建它。

## 权限验证器 {#permission-validators}

权限的作用是确保只有具有所需权限令牌的账户才能执行受保护的操作。默认执行器在运行指令或查询之前检查权限。

默认令牌按账本领域分组：

- 对等节点管理
- 域和账户
- 资产、NFT 和托管
- 触发器
- 角色和权限
- 执行器/运行时,证明,桥梁和 SORA Nexus 模块

确切的令牌列表以源代码为依据，参见[权限令牌参考](/zh-hans/reference/permissions.md)。

### 运行时验证器 {#runtime-validators}

权限检查由活动执行器强制执行。默认执行器提供内置的权限验证器和令牌定义，网络可以通过升级其使用的执行器来更改策略。

执行器要么允许某个操作，要么拒绝该操作并给出原因。如果交易中有一条指令被拒绝，整笔交易都会被拒绝，其中的任何更改都不会应用。

默认执行器只允许它所认识的指令。[指令参考](/zh-hans/reference/instructions.md#availability)说明了哪些指令需要不同的执行器。

[执行器与权限策略](/zh-hans/blockchain/executor.md)说明何时只需授予权限、何时需要新的执行器，以及如何审查这类更改。

## 支持的查询 {#supported-queries}

可以查询权限令牌和角色。

针对角色的查询：

- [`FindRoles`](/zh-hans/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/zh-hans/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/zh-hans/reference/queries.md#accounts-and-permissions)

针对权限令牌的查询：

- [`FindPermissionsByAccountId`](/zh-hans/reference/queries.md#accounts-and-permissions)
