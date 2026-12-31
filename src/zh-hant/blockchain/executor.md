---
translation_locale: zh-hant
translation_source: /blockchain/executor.md
translation_source_hash: e7bcad33772d6aa1efdb225a6a09b69c5affed858f621e28ca5d9b6a6b433c3e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 執行器與權限政策 {#executor-and-permission-policy}

執行器決定每個帳戶可以做什麼。交易中的每個指令以及每個查詢，都要先經過執行器檢查，帳本才會執行。只要有一個指令遭到拒絕，整筆交易就會遭到拒絕。

本頁說明受保護的操作如何進行、如何在授予權限與使用新執行器之間做出選擇，以及替換執行器之前需要審查什麼。關於權限模型本身，請先閱讀[權限](/zh-hant/blockchain/permissions.md)。

## 受保護的操作如何進行 {#how-a-protected-operation-works}

假設 Bob 想要變更 Alice 帳戶的中繼資料：

1. Bob 簽署一筆交易，其中包含針對 Alice 帳戶的 `SetKeyValue` 指令。
2. 執行器發現 Bob 不是該帳戶的擁有者。接著，它會尋找權限 `CanModifyAccountMetadata`，且該權限的酬載必須指名 Alice 的帳戶。
3. Bob 既沒有直接取得此權限，也沒有透過角色取得此權限。執行器拒絕該交易，不會發生任何變更。
4. Alice 簽署一個 `Grant` 指令，將此權限授予 Bob。她可以這麼做，因為她擁有該權限所指名的物件。
5. Bob 再次傳送他的交易。執行器找到該權限，並允許該交易。
6. Alice 可以隨時使用 `Revoke` 收回此權限。

以上步驟都沒有變更執行器。Alice 變更的只是誰擁有權限。實作範例[權限與角色](/zh-hant/cookbook/permissions-and-roles.md)使用 CLI 與 Rust 執行這些步驟。

## 選擇最小的變更 {#choose-the-smallest-change}

請從此表格的頂端開始，在第一個符合您需求的資料列停下：

| 您想要 | 使用 | 由誰決定 |
| --- | --- | --- |
| 讓一個帳戶多做一件事 | 帶有權限權杖的 `Grant` | 物件的擁有者，或該權杖的持有者 |
| 為數個帳戶提供相同的存取權 | [角色](/zh-hant/blockchain/permissions.md#permission-groups-roles) | `CanManageRoles` 的持有者 |
| 要求某項動作由多人核准 | 持有該權限的[多重簽章帳戶](/zh-hant/cookbook/multisig.md) | 帳戶成員，須達到法定人數 |
| 為自己的應用程式加入自己的規則 | 具有自訂權限的[合約](#let-a-contract-manage-access) | 合約的擁有者 |
| 對資產設定限制 | [資產政策](/zh-hant/blockchain/assets.md) | 資產定義的擁有者 |
| 變更整個網路允許的操作 | [新的執行器](#replace-the-executor) | `CanUpgradeExecutor` 的持有者 |

如果規則已經存在，只有帳戶名單有所變更，授予權限就已足夠。如果規則是新的，但只適用於對某個合約的呼叫，使用合約就已足夠。只有當網路必須對所有人改變拒絕或允許指令的方式時，才需要新的執行器。

## 讓合約管理存取權 {#let-a-contract-manage-access}

合約可以定義自己的權限並授予這些權限。在此範例中，任何人都可以加入俱樂部，但只有會員可以進入：

<<< @/public/examples/contracts/club.ko{kotodama}

這裡有兩個帳戶執行動作，它們各自需要自己的權利：

- **呼叫者。** `authorize(Member)` 會讓網路檢查呼叫者是否持有該合約的 `Member` 權限。沒有此權限，函式就不會執行。
- **合約。** 對帳本的變更由合約自己的帳戶進行，而不是由呼叫者進行。若要授予 `Member`，該帳戶本身必須持有 `Member`。合約的擁有者在部署之後將其授予該帳戶一次。

`Member` 只對此合約有效。它不提供對資產、帳戶或其他合約的存取權，因此合約中的錯誤無法削弱網路的規則。如何進行此授予，請參閱[智慧合約](/zh-hant/blockchain/smart-contracts.md)。

## 替換執行器 {#replace-the-executor}

網路啟動時使用內建執行器。它是 `iroha3d` 的一部分，並依據[權限權杖](/zh-hant/reference/permissions.md)檢查每個指令。在創世區塊中，`"executor": null` 表示選用內建執行器。

您自己的執行器是為 Iroha 虛擬機器（IVM）撰寫的程式。它可以包含在創世區塊中，也可以由持有 `CanUpgradeExecutor` 的帳戶稍後使用 `Upgrade` 指令安裝。

::: danger 您的程式會取代內建的權限檢查

升級之後，節點只會詢問您的程式某個指令是否獲得允許。針對 `CanTransferAsset`、`CanModifyAccountMetadata` 與大多數其他權杖的內建檢查不再執行。如果程式一律回答「是」，每個帳戶就幾乎可以做任何事，包括移轉他人的資產。

Iroha 儲存庫中的檔案 `defaults/executor.to` 就是這樣的程式。它僅供測試使用。切勿將它安裝在承載價值的網路上。

:::

有少數規則屬於節點本身，無論使用哪個執行器都會保持有效：

- 託管與資產鎖定的擁有權規則
- 合約部署與合約權限的授權檢查
- 帳戶別名與受保護查詢的隱私檢查。您的程式可以拒絕更多查詢，但不能放行節點拒絕的查詢

### 程式會收到什麼 {#what-the-program-receives}

節點執行同一個程式，但有三種用途：檢查指令、檢查查詢，以及安裝該程式本身。

| 用途 | 輸入 | 預期結果 |
| --- | --- | --- |
| 檢查指令 | 簽署者、最新的區塊標頭、指令 | 允許，或附上理由予以拒絕 |
| 檢查查詢 | 簽署者、最新的區塊標頭、查詢 | 允許，或附上理由予以拒絕 |
| 安裝 | 簽署者、目前的區塊標頭 | 新的資料模型（選用），或拒絕 |

該程式無法存取帳本。它不能讀取餘額、角色或帳戶的權限。因此，它無法像內建執行器那樣檢查權限權杖。它適合只取決於簽署者與指令內容的規則，例如「只有這些帳戶可以註冊資產」。

該程式也必須遵守鏈上的[執行器限制](/zh-hant/reference/genesis.md)：`fuel`、`memory` 與 `execution_depth`。使用過多燃料的程式會以 `TooComplex` 拒絕指令。

::: info 工具的現況

Iroha 目前還沒有用於完整執行器的編譯器或 SDK。Kotodama 建置的是合約，而不是執行器。您必須自行產生 IVM 位元組碼及其 Norito 輸入與輸出。因此，大多數網路應保留內建執行器，並使用合約實作自己的規則。

:::

### 安裝執行器 {#install-it}

請先檢視目前的權限、參數與指令：

```bash
iroha --config ./localnet/client.toml ops executor data-model
```

接著使用持有 `CanUpgradeExecutor` 的帳戶安裝新程式：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./executor.to
```

此命令不會等待結果。即使網路拒絕升級，它也會正常結束，不會顯示錯誤。請使用它印出的雜湊檢查結果：

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
iroha --config ./localnet/client.toml tx get --hash '<HASH>'
```

升級成功後，`tx status` 會顯示 `Applied`；升級遭到拒絕後，則顯示 `Rejected`。`tx get` 還會印出原因。

升級是單一交易。如果安裝失敗，舊執行器會保持有效。在下列情況下，網路會拒絕升級：

- 簽署者未持有 `CanUpgradeExecutor`。此權限只能在創世區塊中授予，因此請在建立網路之前決定由誰取得此權限。
- 仍有尚未了結的託管、資產鎖定或類似義務。它們必須依照各方已接受的規則結束。
- 位元組碼無效、使用過多資源，或拒絕自身的安裝。

### 風險 {#risks}

| 風險 | 因應措施 |
| --- | --- |
| 新程式允許的操作過多 | 使用沒有任何權利的帳戶測試每一種指令 |
| 新程式拒絕的操作過多，包括下一次 `Upgrade` | 在測試網路上測試第二次升級。如果沒有人能夠升級，您就無法在鏈上修復規則 |
| 指令或權杖有所變更，導致應用程式停止運作 | 比較變更前後的資料模型，並通知應用程式團隊 |
| 一把遭竊的金鑰就能變更網路的規則 | 僅將 `CanUpgradeExecutor` 授予多重簽章帳戶 |
| 驗證節點得出的結果不一致 | 程式必須在每個節點上給出相同的答案。絕不要依賴本機時間或隨機性 |

沒有任何指令可以恢復為內建執行器。請將升級視為無法復原的變更。

## 審查政策變更 {#review-a-policy-change}

對於新角色、合約權限與新執行器，請使用相同的審查流程：

1. **用一句話寫出規則。** 指明帳戶、操作與物件。
2. 從上方的表格中**選擇最小的變更**。
3. **讓另一個人進行審查。** 審查者應取得原始碼，而不只是位元組碼，然後重新建置並比較雜湊。
4. **在[本機網路](/zh-hant/get-started/launch-iroha.md)上測試正反兩種情況。** 證明預期的帳戶能夠成功，而另一個帳戶會遭到拒絕。也請測試原有的操作。
5. **由多位簽署者核准。** 記錄他們所核准的雜湊。
6. 變更之後，**在鏈上讀取結果**，並使用必須遭到拒絕的帳戶重複步驟 4 的測試。
7. **監看事件。** 訂閱[執行器、角色與權限事件](/zh-hant/blockchain/filters.md)，讓任何人都無法在不被察覺的情況下變更政策。

## 相關頁面 {#related-pages}

- [權限](/zh-hant/blockchain/permissions.md) — 權杖、角色，以及誰可以授予它們
- [權限權杖參考](/zh-hant/reference/permissions.md) — 每個權杖及其酬載
- [指令參考](/zh-hant/reference/instructions.md#availability) — 內建執行器允許哪些指令
- [治理](/zh-hant/blockchain/governance.md) — 網路如何核准變更
- [權限與角色](/zh-hant/cookbook/permissions-and-roles.md) — 附有命令的實作範例
