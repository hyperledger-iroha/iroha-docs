---
translation_locale: zh-hant
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 設定與管理 {#configuration-and-management}

Iroha 設定有三個具決定效力的層：

- **已簽署的創世區塊**，用來固定鏈身分、最初的驗證節點，以及每個對等節點都必須共用的共識設定
- **本機對等節點與用戶端設定**，儲存在 TOML 檔案中，並於處理程序啟動時讀取
- **鏈上設定**，由交易透過 [`SetParameter`](/zh-hant/blockchain/instructions.md#setparameter) 變更

節點身分、位址、日誌記錄、儲存與用戶端簽署金鑰，請使用本機設定。必須由網路達成一致，並以確定性方式重放的值，請使用鏈上設定。

正式環境的行為必須來自這些設定層。當您傳入 `--config` 時，`iroha3d` 不會從環境變數讀取設定值。用戶端程式則接受少數[環境變數覆寫](/zh-hant/guide/configure/client-configuration.md#environment-overrides)。

## 節點檔案的內容 {#what-goes-in-a-node-file}

節點檔案只需要各節點之間不同的值。`kagami node init` 會寫入一份完整的檔案：

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

- `extends` 會先載入另一個 TOML 檔案。目前檔案中的值優先。
- `data_dir` 是節點的目錄。私鑰從 `<data_dir>/secrets/` 讀取，而帳本狀態則儲存在 `<data_dir>/state/` 之下。
- `network.toml` 在每個節點上都是相同的檔案。`kagami network create` 會寫入此檔案，其中包含鏈 ID、驗證節點名冊、創世區塊設定，以及由已簽署的創世區塊固定的每項設定。

其他所有項目都有預設值。未知的鍵會遭到拒絕，因此拼錯的設定會使節點停止，而不會遭到忽略。

<FlowScene name="configLayers">

1. 節點從 `iroha3d` 內建的預設值開始。
2. `network.toml` 加入每個節點共用的值。
3. `config.toml` 加入此節點的值，並優先於前兩者。
4. 節點將結果與已簽署的創世區塊進行比較。
5. 如果兩者一致，節點就會啟動。如果不一致，節點會拒絕啟動並指明差異。

</FlowScene>

## 由創世區塊固定的設定 {#settings-fixed-by-genesis}

已簽署的創世區塊會固定 `chain`，以及 `nexus`、`gov` 與 `oracle` 區段中的共識設定。如果節點的檔案將其中任何一項設為不同的值，節點就會拒絕啟動。區塊節奏與共識模式也來自創世區塊；兩者都沒有對應的節點設定。

在啟動節點之前檢查檔案：

```bash
iroha3d --config node/config.toml --check-config
```

當 `nexus-amx-context.v1.bin` 位於已簽署的創世檔案旁時，報告會指明每個不同的 `nexus` 欄位，並顯示兩個值：

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## 變更設定 {#changing-settings}

| 要變更的項目 | 做法 |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 位址、儲存、日誌、佇列 | 編輯節點檔案、執行 `--check-config`，然後重新啟動該節點 |
| 鏈上參數 | 以具有 `CanSetParameters` 的帳戶送出 [`SetParameter`](/zh-hant/blockchain/instructions.md#setparameter) |
| 鏈 ID、創世驗證節點、區塊節奏 | 以新的已簽署創世區塊建立新網路 |

設定的主要入門頁面如下：

- [創世區塊](/zh-hant/guide/configure/genesis.md)
- [用戶端設定](/zh-hant/guide/configure/client-configuration.md)
- [網路部署金鑰](/zh-hant/guide/configure/keys-for-network-deployment.md)
- [對等節點管理](/zh-hant/guide/configure/peer-management.md)
- [在裸機上執行](/zh-hant/guide/advanced/running-iroha-on-bare-metal.md)
- [對等節點設定參考](/zh-hant/reference/peer-config/index.md)
