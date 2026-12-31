---
translation_locale: zh-hant
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 使用 Iroha 二進位檔 {#working-with-iroha-binaries}

本頁說明各個 Iroha 程式的用途，以及如何建置與執行這些程式。

Iroha 3 的維運工作流程以四個主要二進位檔為核心：

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad)：執行對等節點常駐程式
- `iroha3d_taira`：規範的 Taira 驗證節點啟動程式
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli)：CLI 與維運命令
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami)：金鑰、創世區塊、本機網路與設定檔

儲存庫也包含用於特定工作的工具：

| 二進位檔 | 用途 |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | 管理 [Kotodama 套件](/zh-hant/guide/tutorials/musubi.md) |
| `koto` | 編譯與測試 Kotodama 合約，並提供編輯器語言支援 |
| `iroha_monitor` | 在終端機中監看多個對等節點 |
| `izanami` | 對由測試對等節點組成的網路執行[混沌測試](/zh-hant/guide/advanced/chaos-testing.md) |

## 從原始碼建置 {#build-from-source}

在上游工作區的根目錄中執行：

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

接著即可在 `target/release/` 中取得發行版二進位檔。

從同一個簽出目錄建置 `kagami` 與 `iroha3d`。`kagami localnet up` 會執行與其位於同一目錄的 `iroha3d` 二進位檔，並拒絕來自不同原始碼的二進位檔。

若要檢視命令介面：

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## 直接從儲存庫執行 {#run-directly-from-the-repository}

如果您不想進行任何全域安裝，請使用 `cargo run`：

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker 映像檔 {#docker-image}

上游工作區使用 `kagami localnet generate` 與 `kagami docker` 產生與簽出程式碼相符的 Docker Compose 檔案。映像檔必須以與 Kagami 相同的 Git 修訂版建置。建置一個帶有本機標籤的映像檔：

```bash
docker build -t hyperledger/iroha:dev .
```

在容器中執行 CLI：

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

在容器中執行 Kagami：

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

若要啟動對等節點，請先產生本機網路與 Compose 檔案：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` 中的檔案包含私鑰。在容器中執行常駐程式的使用者 ID 必須擁有各節點目錄。在 Linux 上，`scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` 會準備一個具有正確擁有權的專案。

請參閱 [啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md#docker-kit)，使用同一版本的執行檔，在 Docker 中建置並啟動四個驗證節點。

如果不需要容器，`kagami localnet up` 可直接啟動並管理一個四驗證節點網路。

## 我應該使用哪個二進位檔？ {#which-binary-should-i-use}

- 在公開 Taira 驗證節點發行版本之外啟動或維運對等節點時，請使用 `iroha3d`。
- `iroha3d_taira --sora` 僅用於規範的 Taira 驗證節點部署；它會強制套用 Taira 的鏈、儲存與執行階段簽署者設定檔。它只能在 Unix 系統上執行。
- 需要查詢帳本、送出交易或檢視維運人員端點時，請使用 `iroha`。
- 需要金鑰、創世資訊清單、設定檔檔案包或本機網路檔案時，請使用 `kagami`。
