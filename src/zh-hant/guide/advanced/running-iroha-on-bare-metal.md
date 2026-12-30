---
translation_locale: zh-hant
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 在裸機上執行 Iroha {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

如果要直接在主機上執行對等節點，而不透過 Docker Compose，請使用此工作流程。Kagami 會寫入彼此相符的創世區塊、對等節點設定、用戶端設定，以及啟動與停止指令碼。

## 1. 建置二進位檔 {#_1-build-the-binaries}

在上游的 Iroha 工作區中執行：

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

這會產生：

- `target/release/iroha3d`，用於對等節點常駐程式
- `target/release/iroha`，用於 CLI
- `target/release/kagami`，用於產生金鑰、創世區塊、本機網路與網路

## 2. 產生本機網路 {#_2-generate-a-local-network}

產生一個由四個對等節點組成的 Iroha 3 本機網路：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

輸出目錄必須是新目錄或空目錄。完成後，目錄中會包含產生的 `genesis.json`、`genesis.signed.nrt`、每個對等節點各一個的 `peerN.toml` 檔案、`client.toml`、輔助指令碼，以及一份產生的 `README.md`，其中列出適用於該檔案包的確切命令。每個對等節點的金鑰與狀態位於 `nodes/peerN/`。

對等節點 `0` 在連接埠 8080 上提供 Torii，並在連接埠 1337 上提供 P2P。之後的每個對等節點依序使用下一個連接埠。使用 `--base-api-port` 與 `--base-p2p-port` 可變更這些連接埠。

::: tip

`kagami localnet up` 會建立並啟動一個由 Kagami 為您管理的四驗證節點網路。它會在各次執行之間保留帳本。使用 `kagami localnet status`、`logs` 與 `down` 來操作該網路，並使用 `kagami localnet reset <NAME>` 將其除役。

:::

## 3. 啟動對等節點 {#_3-start-peers}

對於所產生且可隨時捨棄的本機網路，請使用所產生的指令碼：

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

設定 `IROHAD_BIN` 以選擇指令碼所啟動的 `iroha3d` 二進位檔。每個對等節點會將日誌寫入 `peerN.log`。

如果需要將各對等節點納入 systemd 等處理程序管理員，則以 `iroha3d --config <file>` 逐一啟動。每個對等節點的設定檔、私鑰、儲存目錄與連接埠都應分開。

## 4. 操作網路 {#_4-operate-the-network}

使用所產生的用戶端設定檔：

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

使用以下命令停止所產生的本機網路：

```bash
bash ./localnet/stop.sh
```

## 5. 在不同主機上執行對等節點 {#_5-run-peers-on-separate-hosts}

本機網路將所有金鑰保存在同一台機器上，因此只能用於開發。若使用不同主機，請在每台主機上執行 `kagami node init`，並執行一次 `kagami network create`。任何私鑰都不會離開其所在主機。請依照[建立第一批驗證節點](/zh-hant/guide/configure/peer-management.md#create-the-first-validators)操作。

新網路首次啟動時需要一個額外的旗標：

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

不要將該旗標寫入 systemd 單元。之後每次啟動只使用：

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. 正式環境注意事項 {#_6-production-notes}

- 為正式環境產生全新的私鑰，並將其儲存在儲存庫之外。
- 為每個對等節點提供相同的 `network.toml` 與已簽署的創世區塊檔案，讓它們對驗證節點及其持有證明達成一致。
- 每次以變更過的檔案啟動之前，先執行 `iroha3d --config <file> --check-config`。
- 將共識安全記錄（狀態目錄中的 `kura-sumeragi-records`）排除在備份之外。還原的舊記錄可能會讓驗證節點重複投票。
- 只有在對等節點不應可從其他機器連線時，才將接聽位址繫結至僅限本機的介面。
- 對外公開 Torii，以及處理基本驗證、TLS 與速率限制時，請使用反向代理或防火牆。
- 不要只在單一對等節點上編輯創世區塊或驗證節點清單。這兩者在網路的整個生命週期內都是固定的。

若要以容器進行本機開發，請使用[啟動 Iroha 3](../../get-started/launch-iroha.md) 中的 Docker Compose 工作流程。
