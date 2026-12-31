---
translation_locale: zh-hant
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 在 Docker 容器中熱重新載入 Iroha {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

熱重新載入僅限用於本機偵錯。對於一般的本機開發，建議重新建置映像檔，或以全新的 Kagami 檔案包重新啟動所產生的 Docker Compose 整組服務。

請參閱 [啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md#docker-kit)，使用同一版本的執行檔，在 Docker 中建置並啟動四個驗證節點。

## 替換對等節點二進位檔 {#replace-the-peer-binary}

從上游工作區建置 Linux 常駐程式二進位檔。建置目標必須與映像檔的 CPU 類型及 C 程式庫相符，例如：

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

將其複製到執行中的對等節點容器，然後重新啟動該容器：

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

所有對等節點都必須執行相同的 Iroha 修訂版。協定或執行政策不同的對等節點會拒絕互相連線。

使用 `docker ps` 確認容器名稱。在所產生的整組服務中，對等節點容器由 `./docker-compose.yml` 定義。

## 在可捨棄的網路中重新提交創世區塊 {#recommit-genesis-in-a-disposable-network}

對等節點只有在其儲存空間為空時才會提交創世區塊。對於可隨時捨棄的 Docker 網路，請停止整組容器，刪除舊的檔案包及其狀態，產生新的檔案包，然後重新啟動：

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

這會刪除舊網路的帳本。如範例所示，將 Compose 檔案放在檔案包目錄之外。`kagami docker` 僅支援 BLS-normal 驗證節點，這也是 `localnet generate` 的預設值。

如果網路的狀態必須保留，請勿替換其創世區塊。

## 使用自訂設定 {#use-custom-configuration}

對等節點設定採用 TOML 格式。產生的檔案包為每個對等節點提供一個檔案，即 `peer0.toml` 到 `peer3.toml`。Compose 檔案會內嵌每個設定檔及其雜湊值，並從 `./localnet/nodes/` 掛載對等節點的金鑰與狀態。

若要變更設定，請編輯 `./localnet` 中的對等節點檔案，加上 `--force` 再次執行 `kagami docker`，然後重新啟動整組容器。不要編輯容器內的副本。產生的檔案必須放在一起：如果設定與已簽署的創世區塊不符，節點會拒絕該設定。
