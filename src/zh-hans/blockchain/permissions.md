---
translation_locale: zh-hans
translation_source: /blockchain/permissions.md
translation_source_hash: 4060f4595b52a4d95c14f4e0749e6d52d396421a4c56c61a9e6e9b2001aaec75
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# 许可证 {#permissions}

对于区块链上的各种操作,例如钱或烧毁资产,账户需要许可令牌.

公共区块链和私人区块链在用户获得的许可方面存在差异.在公共区块链中,大多数账户都有相同的权限.在私人区块链中,大多数账户被认为不能做任何事情.在授予他们权限之外,除非明确授予相关许可.

拥有执行某项操作的权限，表示账户具有对应的 `Permission`。权限可以直接授予，也可以通过将一组权限汇总在一起的 [`Role`](#permission-groups-roles) 授予。权限使用 `Grant` instruction 授予。Permissions 和 roles 不会过期；请使用 `Revoke` instruction 移除它们。

## 许可证代码 {#permission-tokens}

许可令牌是由主动执行者定义的类型对象.有些令牌是全球性的,例如 `CanManagePeers`,而其他则是针对特定账本对象,如帐户,资产,资产定义,域名, NFT,角色或触发器等.

以下是用于各种权限令牌的参数的一些例子:

- 允许修改特定账户的元数据的代币具有 `account` 字段:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- 一个为特定资产定义授权转移资产的代币具有 `asset_definition` 字段:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- 像 `CanManagePeers`这样的全球代币没有领域:

  ```json
  {}
  ```

### 预先配置的权限令牌 {#pre-configured-permission-tokens}

在 [Reference](/zh-hans/reference/permissions)章中可以找到预先配置的权限代币列表.

## 许可类别 (角色) {#permission-groups-roles}

一组权限被称为角色.类似于权限代币,可以使用 `Grant` 指令授予角色,并使用 `Revoke` 指令撤销角色.

在赋予账户角色之前,该角色应首先被注册.

当多个账户获得相同的权限集时,角色是有用的. 一次注册该角色,授予该角色的权限,然后授予或撤销单个帐户的角色.

### 登记一个新角色 {#register-a-new-role}

让我们注册一个新的角色, 当授予时,将允许另一个帐户访问 [元数据](/zh-hans/blockchain/metadata.md) 在 Mouse 的账户:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
let register_role = Register::role(role);
```

### 给一个角色 {#grant-a-role}

在这个角色被注册后,Mouse 可以授予 Alice:

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```

## 许可证验证器 {#permission-validators}

权限的存在是为了确保只有持有所需权限令牌的账户才能执行受保护的操作。默认执行器会在交易和指令执行以及查询验证期间检查权限。

默认验证器表面按账本区分组合:

- 对等节点管理
- 域名和账户
- 资产, NFTs,以及托管
- 触发器
- 角色和权限
- 执行器/运行时,证明,桥梁和 SORA Nexus 模块

准确的代币列表在 [Permission Tokens引用](/zh-hans/reference/permissions.md)中得到源支持.

### 运行时验证器 {#runtime-validators}

允许检查由主动执行器执行.默认执行器提供内置的权限验证器和代币定义,网络可以通过升级使用的执行器来改变政策.

执行器要么允许某项操作，要么以 `ValidationFail` 原因拒绝它。被拒绝的指令会使其所在交易被拒绝，被拒绝的查询则会将错误返回给调用方。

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

## 支持的查询 {#supported-queries}

可以查询许可证和角色.

角色的查询:

- [`FindRoles`](/zh-hans/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/zh-hans/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/zh-hans/reference/queries.md#accounts-and-permissions)

权限令牌的查询:

- [`FindPermissionsByAccountId`](/zh-hans/reference/queries.md#accounts-and-permissions)
