---
translation_locale: zh-hant
translation_source: /blockchain/permissions.md
translation_source_hash: 6a504fbc456ea4448be0ce746ac7ab9993e54819d42f9d1fb8855856882b41ab
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# 權限 {#permissions}

帳戶需要權限權杖，才能在區塊鏈上執行各種動作，例如鑄造或銷毀資產。

公有區塊鏈與私有區塊鏈授予使用者的權限有所不同。在公有區塊鏈中，大多數帳戶都具有相同的一組權限。在私有區塊鏈中，除非明確授予相關權限，否則會假設大多數帳戶無法執行超出其授權範圍的任何操作。

具有執行某項操作的權限，表示該帳戶擁有對應的 `Permission`。權限可以直接授予，也可以透過 [`Role`](#permission-groups-roles) 授予；角色會將一組權限歸為一組。權限以 `Grant` 指令授予。權限與角色不會到期；請使用 `Revoke` 指令將其移除。

## 權限權杖 {#permission-tokens}

權限權杖是由作用中的執行器所定義的具型別物件。有些權杖是全域的，例如 `CanManagePeers`；其他權杖則限定於特定的帳本物件，例如帳戶、資產、資產定義、網域、NFT、角色或觸發器。

權杖具有 `name` 與 `payload`。酬載承載參數。以下是各種權限權杖所使用的酬載範例：

- 授予修改特定帳戶中繼資料權限的權杖帶有 `account` 欄位：

  ```json
  {
    "account": "<AccountId>"
  }
  ```

- 授予移轉特定資產定義之資產權限的權杖帶有 `asset_definition` 欄位：

  ```json
  {
    "asset_definition": "<AssetDefinitionId>"
  }
  ```

- `CanManagePeers` 之類的全域權杖沒有欄位，因此其酬載為 `null`：

  ```json
  null
  ```

每個權杖只適用於其所指名的確切物件。針對某個資產定義的權杖不涵蓋其他定義。

### 預先設定的權限權杖 {#pre-configured-permission-tokens}

預先設定的權限權杖清單請參閱[參考](/zh-hant/reference/permissions)章節。

### 誰可以授予權限 {#who-can-grant-a-permission}

您可以在下列兩種情況下授予權限：

- 您擁有權杖所指名的物件。例如，資產定義擁有者可以讓其他帳戶鑄造該資產，而帳戶擁有者可以讓其他帳戶變更其中繼資料。
- 您已經持有相同的權杖。大多數權杖都可以這樣轉授。

有些權杖較為嚴格。例如，結算同意只能來自餘額的擁有者。權力最大的權杖，例如 `CanManagePeers`、`CanManageRoles` 與 `CanUpgradeExecutor`，只能在創世區塊中授予。[參考頁面](/zh-hant/reference/permissions.md#who-can-grant-a-token)列出了這些例外。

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

## 權限群組（角色） {#permission-groups-roles}

一組權限稱為**角色**。與權限權杖類似，角色可以使用 `Grant` 指令授予，並使用 `Revoke` 指令撤銷。

在將角色授予帳戶之前，應先註冊該角色。

當多個帳戶應取得相同的一組權限時，角色就很有用。先註冊一次角色，將權限授予該角色，然後針對個別帳戶授予或撤銷該角色。

下列規則適用於角色：

| 動作 | 簽署者需要的條件 |
| --- | --- |
| 註冊角色 | `CanManageRoles`，以及授予該角色中每項權限的權利 |
| 取消註冊角色 | `CanManageRoles` |
| 授予或撤銷角色 | 該角色本身，以及授予其中每項權限的權利 |
| 在角色中新增或移除權限 | 該角色本身，以及授予該權限的權利 |

### 註冊新角色 {#register-a-new-role}

接下來註冊一個新角色；授予此角色後，另一個帳戶即可存取 Mouse 帳戶中的[中繼資料](/zh-hant/blockchain/metadata.md)。Mouse 持有 `CanManageRoles` 並簽署該指令。`Role::new` 的第二個引數是第一個接收該角色的帳戶：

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

註冊角色之後，Mouse 可以將其授予 Alice：

```rust
client.submit(
    Grant::account_role(role_id, alice_id),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

在這兩個範例中，`client` 是以 Mouse 的帳戶設定的 Rust SDK `Client`。[Rust 指南](/zh-hant/guide/tutorials/rust.md)說明了如何建立該用戶端。

## 權限驗證器 {#permission-validators}

權限的存在，是為了只讓具有必要權限權杖的帳戶執行受保護的動作。預設執行器會在執行指令或查詢之前檢查權限。

預設權杖依帳本領域分組：

- 對等節點管理
- 網域與帳戶
- 資產、NFT 與託管
- 觸發器
- 角色與權限
- 執行器/執行階段,證明,橋樑和 SORA Nexus 模組

確切的權杖清單以原始碼為依據，請參閱[權限權杖參考](/zh-hant/reference/permissions.md)。

### 執行階段驗證器 {#runtime-validators}

權限檢查由作用中的執行器強制執行。預設執行器提供內建的權限驗證器與權杖定義，而網路可以透過升級其所使用的執行器來變更政策。

執行器會允許某項操作，或附上理由予以拒絕。如果交易中的一個指令遭到拒絕，整筆交易就會遭到拒絕，且其任何變更都不會套用。

預設執行器只接受它所知道的指令。[指令參考](/zh-hant/reference/instructions.md#availability)說明了哪些指令需要不同的執行器。

[執行器與權限政策](/zh-hant/blockchain/executor.md)說明何時只需授予權限、何時需要新的執行器，以及如何審查這類變更。

## 支援的查詢 {#supported-queries}

權限權杖與角色都可以查詢。

角色的查詢：

- [`FindRoles`](/zh-hant/reference/queries.md#accounts-and-permissions)
- [`FindRoleIds`](/zh-hant/reference/queries.md#accounts-and-permissions)
- [`FindRolesByAccountId`](/zh-hant/reference/queries.md#accounts-and-permissions)

權限權杖的查詢：

- [`FindPermissionsByAccountId`](/zh-hant/reference/queries.md#accounts-and-permissions)
