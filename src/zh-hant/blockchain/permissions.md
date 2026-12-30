---
translation_locale: zh-hant
translation_source: /blockchain/permissions.md
translation_source_hash: 4060f4595b52a4d95c14f4e0749e6d52d396421a4c56c61a9e6e9b2001aaec75
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---

# 許可證 {#permissions}

對於區塊鏈上的各種操作,例如錢或燒燬資產,帳戶需要許可令牌.

公共區塊鏈和私人區塊鏈在使用者獲得的許可方面存在差異.在公共區塊鏈中,大多數帳戶都有相同的許可權.在私人區塊鏈中,大多數帳戶被認為不能做任何事情.在授予他們許可權之外,除非明確授予相關許可.

擁有執行某項操作的許可權，表示帳戶具有對應的 `Permission`。許可權可以直接授予，也可以透過將一組許可權彙整在一起的 [`Role`](#permission-groups-roles) 授予。許可權使用 `Grant` instruction 授予。Permissions 和 roles 不會過期；請使用 `Revoke` instruction 移除它們。

## 許可證程式碼 {#permission-tokens}

許可令牌是由主動執行者定義的型別物件.有些令牌是全球性的,例如 `CanManagePeers`,而其他則是針對特定賬本物件,如帳戶,資產,資產定義,域名, NFT,角色或觸發器等.

以下是用於各種許可權令牌的引數的一些例子:

- 允許修改特定帳戶的後設資料的代幣具有 `account` 欄位:

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- 一個為特定資產定義授權轉移資產的代幣具有 `asset_definition` 欄位:

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- 像 `CanManagePeers`這樣的全球代幣沒有領域:

  ```json
  {}
  ```

### 預先配置的許可權令牌 {#pre-configured-permission-tokens}

在 [Reference](/zh-hant/reference/permissions)章中可以找到預先配置的許可權代幣列表.

## 許可類別 (角色) {#permission-groups-roles}

一組許可權被稱為角色.類似於許可權代幣,可以使用 `Grant` 指令授予角色,並使用 `Revoke` 指令撤銷角色.

在賦予帳戶角色之前,該角色應首先被註冊.

當多個帳戶獲得相同的許可權集時,角色是有用的. 一次註冊該角色,授予該角色的許可權,然後授予或撤銷單個帳戶的角色.

### 登記一個新角色 {#register-a-new-role}

讓我們註冊一個新的角色, 當授予時,將允許另一個帳戶訪問 [後設資料](/zh-hant/blockchain/metadata.md) 在 Mouse 的帳戶:

```rust
let role_id = RoleId::from_str("ACCESS_TO_MOUSE_METADATA")?;
let role = iroha_data_model::role::Role::new(role_id.clone(), mouse_id.clone())
    .add_permission(CanModifyAccountMetadata {
        account: mouse_id.clone(),
    });
let register_role = Register::role(role);
```

### 給一個角色 {#grant-a-role}

在這個角色被註冊後,Mouse 可以授予 Alice:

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

## 許可證驗證器 {#permission-validators}

權限的存在是為了確保只有持有所需權限權杖的帳戶才能執行受保護的操作。預設執行器會在交易與指令執行以及查詢驗證期間檢查權限。

預設驗證器表面按賬本區分組合:

- 對等節點管理
- 域名和帳戶
- 資產, NFTs,以及託管
- 觸發器
- 角色和許可權
- 執行器/執行階段,證明,橋樑和 SORA Nexus 模組

準確的代幣列表在 [Permission Tokens引用](/zh-hant/reference/permissions.md)中得到源支援.

### 執行階段驗證器 {#runtime-validators}

允許檢查由主動執行器執行.預設執行器提供內建的許可權驗證器和代幣定義,網路可以透過升級使用的執行器來改變政策.

執行器要麼允許某項操作，要麼以 `ValidationFail` 原因拒絕它。遭拒絕的指令會使其所屬交易遭到拒絕，遭拒絕的查詢則會將錯誤傳回給呼叫方。

資產定義的擁有者可以授權薪資帳戶僅向一位收款人發行資產。請測試向另一位收款人發行時是否會遭拒，並檢查角色是否授予更廣泛的權限。若連擁有者也必須取得核准，執行器的政策就必須涵蓋所有發行途徑。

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

## 支援的查詢 {#supported-queries}

可以查詢許可證和角色.

角色的查詢:

- [`FindRoles`](/zh-hant/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/zh-hant/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/zh-hant/reference/queries.md#accounts-and-permissions)

許可權令牌的查詢:

- [`FindPermissionsByAccountId`](/zh-hant/reference/queries.md#accounts-and-permissions)
