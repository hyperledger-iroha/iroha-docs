---
translation_locale: zh-hant
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# 啟動 Iroha 3 {#launch-iroha-3}

本頁說明如何在您的電腦上啟動一個可隨時捨棄的四驗證節點 Iroha 3 網路。完成後，您會有一個執行中的帳本、一個已有資金的用戶端帳戶，以及一份可供本網站其他所有教學使用的用戶端設定檔。

`PATH` 中必須有[安裝 Iroha 3](/zh-hant/get-started/install-iroha.md) 一頁所建置的二進位檔。請在 Iroha 簽出目錄的根目錄執行命令。

執行網路的方式有兩種：

| 方式 | 適用情況 |
| --- | --- |
| [產生的檔案包](#_1-generate-a-local-multi-peer-network) | 您需要固定的連接埠、可閱讀的設定檔，以及可自行控制的指令碼 |
| [受管理的網路](#managed-network) | 您想用一個命令取得網路，且不在意其檔案存放位置 |

其他頁面使用產生的檔案包，因為其路徑與連接埠是可預測的。

## 1. 產生本機多對等節點網路 {#_1-generate-a-local-multi-peer-network}

為四個驗證節點產生設定檔與創世區塊：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

對等節點數量必須是 4、7、10，或不超過 31 的其他 `3f + 1` 值。輸出目錄必須是新目錄或空目錄。它包含：

| 路徑 | 內容 |
| --- | --- |
| `client.toml` | 已有資金的用戶端帳戶；它以 XOR（`xor#universal`）支付費用，並可註冊帳戶及部署合約 |
| `peer0.toml` 至 `peer3.toml` | 驗證節點設定檔 |
| `nodes/peerN/secrets/`、`nodes/peerN/state/` | 各驗證節點的私鑰與已儲存的帳本 |
| `genesis.json`、`genesis.signed.nrt` | 創世資訊清單與已簽署的創世區塊 |
| `genesis.expected_hash` | 用戶端與對等節點必須相符的網路 ID |
| `runtime/operator-signer.key` | 維運人員專用診斷功能的金鑰 |
| `start.sh`、`stop.sh` | 啟動與停止驗證節點的指令碼 |

::: warning
此目錄含有私鑰。請勿將其納入版本控制，也不要在其他網路上重複使用這些金鑰。
:::

若要在本機以原生方式進行冒煙測試，請直接啟動所產生的對等節點：

```bash
bash ./localnet/start.sh
```

此指令碼使用與 Kagami 一同建置的 `iroha3d`。若要使用其他二進位檔，請設定 `IROHAD_BIN`。每個驗證節點會將日誌寫入 `./localnet/peerN.log`。

預設產生的整組服務會開放：

- 對等節點的 P2P 連接埠 `1337` 到 `1340`
- Torii 的 HTTP 連接埠 `8080` 到 `8083`
- 位於 `./localnet/client.toml` 的現成用戶端設定檔

## 2. 驗證網路已啟動 {#_2-verify-that-the-network-is-up}

檢查第一個對等節點的狀態端點：

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` 是帳本高度，`peers` 是已連線的對等節點數，`queue_size` 是等待中的交易數。驗證節點不會建立空區塊，因此閒置網路的高度維持不變是正常現象。

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

等到收到 `Ready` 回應後再提交交易。 [疑難排解 →](/zh-hant/help/overview.md)

若只要讀取帳本高度，請使用：

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

您可以立即讓 CLI 使用隨附的用戶端設定檔：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

新網路已包含 `universal.universal` 網域。送出一筆交易，以確認驗證節點能就新區塊達成共識：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

該命令會等待交易套用完成，然後輸出其收據。

::: tip
進行 CLI 教學時請保持網路運作。完成後再停止網路。

[透過 CLI 操作 Iroha 3](/zh-hant/get-started/operate-iroha-via-cli.md)
:::

## 執行 Iroha 的其他方式 {#other-options}

### 受管理的網路 {#managed-network}

`kagami localnet up` 會建立金鑰與創世區塊、啟動四個驗證節點，並在四個節點都已提交一筆測試交易後結束：

```bash
kagami localnet up
kagami localnet status
```

輸出包含網路的 `account` 與 `client config`。將該路徑傳給 `iroha` 用戶端：

```bash
iroha --config '<client config path>' ledger domain list
```

之後執行 `kagami context show` 可再次輸出相同的路徑。這些檔案存放在專案之外的私有目錄中，每個 Git 儲存庫或 Musubi 工作區各有一個存放區。`down` 會停止驗證節點並保留帳本，因此下一次執行 `up` 時會從上次停止的地方繼續。`kagami localnet reset local` 會淘汰該帳本，而 `kagami localnet logs --peer 0 --follow` 會輸出驗證節點的日誌。

如果建立的網路還需要本機儲存與套件登錄庫，請加上 `--with-storage`，例如 `kagami localnet up registry --with-storage`。

### Docker Compose {#docker-compose}

在具備 Compose v2 的 Linux 上，可以用輔助指令碼搭配已發布的映像檔，準備另一個獨立的四驗證節點專案：

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

用戶端設定檔為 `$HOME/iroha-compose/localnet/client.toml`，連接埠與上述相同。如果原生網路正在執行，請先將其停止。

若要為已產生的檔案包寫入 Compose 檔案，請使用 `kagami docker`，並搭配來自相同 Iroha 修訂版的映像檔：

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

容器會掛載 `localnet/nodes/`，因此這些檔案的擁有者必須是容器使用者。輔助指令碼會替您完成此設定；若使用手動命令，則必須自行處理。

### Nexus 設定檔 {#_3-nexus-profile}

以 `kagami localnet` 建立的本機網路是單純的開發者網路。若要測試 SORA Nexus 的行為，例如其通道與權益證明驗證節點，請改為產生 Nexus 檔案包：

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

它使用的檔案名稱與上述檔案包相同，因此 `./nexus/client.toml` 就是其用戶端設定檔。它也使用相同的預設連接埠。請先停止另一個網路，或以 `--base-api-port` 與 `--base-p2p-port` 選擇其他連接埠。

原始碼樹中的 `defaults/nexus/config.toml` 是供維運人員參考的範例。它指定的金鑰檔案與創世區塊雜湊必須由您提供，因此無法直接啟動。若要為現有的 Nexus 網路準備對等節點，請使用 `kagami wizard`；詳見[連線至 SORA Nexus 資料空間](/zh-hant/get-started/sora-nexus-dataspaces.md)。

## 停止本機網路 {#_4-stop-the-local-network}

對於所產生並以原生方式執行的本機網路：

```bash
bash ./localnet/stop.sh
```

對於 Compose 專案：

```bash
cd "$HOME/iroha-compose"
docker compose down
```

兩者都會保留帳本。使用與先前相同的命令即可再次啟動網路。若要從空的帳本開始，請刪除該目錄並產生新的目錄。

**受管理的網路**

```bash
kagami localnet down
```
