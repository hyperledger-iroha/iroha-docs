---
translation_locale: zh-hant
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: google-translate+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# 創世區塊 {#genesis}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

創世區塊定義初始的鏈狀態。可編輯的來源是 JSON 資訊清單，而 Iroha 3 節點使用的是已簽署的 Norito 檔案。該已簽署檔案的區塊雜湊就是網路 ID，因此具有不同創世檔案的兩個網路，即使使用相同的鏈 ID，仍是不同的網路。

::: details 預設創世來源範本（defaults/genesis.template.json）

<<< @/snippets/genesis.json

:::

## 檔案 {#files}

上游儲存庫在 `defaults/genesis.template.json` 提供一份不完整的來源範本。`.template.json` 檔案無法驗證、簽署，也無法供節點使用。由 Kagami 產生的網路，會將完整的資訊清單與已簽署的檔案寫入輸出目錄：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

`kagami localnet generate` 與 `kagami network create` 都會寫入下列檔案：

| 檔案 | 內容 | 誰需要它 |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | 可編輯的資訊清單 | 建立網路的人 |
| `genesis.signed.nrt` | 已簽署的創世區塊 | 每個節點 |
| `genesis.expected_hash` | 網路 ID，單獨一行 | 每個節點與每個用戶端 |
| `genesis.public_key` | 驗證創世簽章的金鑰 | 每個節點，透過 `[genesis]` |
| `nexus-amx-context.v1.bin` | 簽章所涵蓋的 SORA Nexus 設定 | 每個節點，用於提供易讀的錯誤訊息 |
| `genesis.private_key` | 簽署金鑰；使用 `network create` 時位於 `secrets/` | 只有建立者需要；請離線保存 |

該目錄中產生的 `README.md` 會記錄所選設定檔的確切檔案與啟動命令。

## 對等節點設定 {#peer-configuration}

對等節點在 `[genesis]` 區段中指向已簽署的創世檔案。對於以 `kagami network create` 建立的網路，此區段位於共用的 `network.toml` 中：

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

使用 `expected_hash = "hash:..."` 可將值直接寫入設定檔本身。創世檔案錯誤的節點會拒絕啟動。

網路中的所有對等節點，都必須對已簽署的創世檔案、其預期雜湊與創世公鑰達成一致。

## 創世區塊所固定的內容 {#what-genesis-fixes}

創世區塊只執行一次，即區塊 1。其中包含：

- 鏈 ID 與共識模式，即 `permissioned` 或 `npos`
- 最初的驗證節點，以及每把金鑰的持有證明
- 區塊節奏，之後無法變更
- 最初的帳戶、資產、權限與鏈上參數
- 對每個節點的 `nexus`、`gov` 與 `oracle` 設定中共識設定的承諾

驗證節點清單必須恰好包含 `3f + 1` 個對等節點，數量介於 4 至 31 之間。節點如何依據已簽署的創世區塊檢查自己的檔案，請參閱[設定與管理](/zh-hant/guide/configure/overview.md)。

## 簽署創世區塊 {#signing-genesis}

如果您手動編輯資訊清單，請在啟動對等節點之前加以驗證並簽署：

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` 指定某個驗證節點僅限擁有者存取的節點檔案。請傳入此選項，讓簽章涵蓋您的節點所使用的設定。該檔案不得使用 `extends`。請寫入新的目錄，因為 Kagami 會拒絕取代內含不同 ID 的 `genesis.expected_hash`。將全部三個輸出檔案複製到每個節點，並將 `genesis.expected_hash` 提供給用戶端。每個簽章都帶有建立時間，因此再次簽署同一份資訊清單會產生新的網路 ID。

`GENESIS_PRIVATE_KEY_FILE` 必須是由擁有者持有、模式為 `0600` 且只有單一連結的一般檔案，其中包含一個規範的私鑰 multihash 與結尾的換行字元。Kagami 會拒絕符號連結，且絕不接受在命令列上傳入原始的創世私鑰。

在兩種共識模式中，資訊清單都必須列出驗證節點，以及每把金鑰的持有證明。`kagami localnet generate` 與 `kagami network create` 會自動處理這些細節。

## 重新提交創世區塊 {#recommitting-genesis}

對等節點只有在其儲存空間為空時才會提交創世區塊。若要測試新的創世區塊，請停止對等節點，並在全新的目錄中產生新的本機網路。請勿只刪除狀態目錄：產生的驗證節點只能聲明一次其金鑰是全新的，在那之後，如果歷史為空，它就會拒絕啟動。

您無法替換執行中網路的創世區塊。不同的已簽署創世區塊就是不同的網路，其節點會拒絕舊網路的區塊與連線。
