---
translation_locale: zh-hant
translation_source: /help/configuration-issues.md
translation_source_hash: 18ffd0066b86c3c576516c95d4aac9016bf0527e4ba21aee1cba9e779847e744
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# 設定問題疑難排解 {#troubleshooting-configuration-issues}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

先讓常駐程式檢查設定。它會回報第一個問題，且不會啟動節點：

```bash
iroha3d --config node/config.toml --check-config
```

驗證解析後的設定與可用的創世資料，然後在不繫結網路通訊端的情況下結束。當設定與創世區塊皆有效時，常駐程式會印出 `Ready`；當設定有效但本機沒有創世區塊時，則印出 `Pending`。與實際啟動時相同，如果缺少 SoraNet 傳輸身分或串流身分，會先建立該身分。

[檢查金鑰](./overview.md#check-the-keys)

閒置的鏈不會產生空區塊。若有工作正在排隊，請檢查驗證節點的負載、時鐘和網路連線。交易的實際有效期限取簽章指定的有效期限與佇列上限中較短者。用戶端可能在交易到期前就已逾時。重試前請先查詢原交易的雜湊值。

```toml
[transaction]
time_to_live_ms = 180000
status_timeout_ms = 120000
```

## Docker Compose 環境中的創世區塊已過期 {#outdated-genesis-on-a-docker-compose-setup}

使用 Docker Compose 版本的 Iroha 時，您可能會遇到其中一個對等節點容器失敗，並出現 `Error occurred while reading genesis block` 或 `Signed genesis policy mismatch` 錯誤的問題。這通常表示對等節點、已簽署的創世檔案與產生的設定，是由不同的 Iroha 修訂版或不同次的 Kagami 執行所產生。

依照下列步驟檢查故障：

1. 使用 `docker ps` 檢查目前的容器。視產生的設定檔而定，您通常會看到 `hyperledger/iroha:dev` 容器。預設的 Docker Compose 設定檔包含四個對等節點容器，但您所產生的 `docker-compose.yml` 可能有所不同。

2. 檢查日誌，並尋找下列其中一個錯誤。如果您以 `docker compose up -d` 在常駐模式下啟動 Iroha，請使用 `docker compose logs` 命令。

這類問題的疑難排解方式取決於 Iroha 的用途。如果這只是基本示範，而且您不需要保留對等節點資料，請停止整個堆疊，刪除舊的檔案包及其狀態，並使用 Kagami 產生相符的檔案包。請從相同的 Iroha 修訂版建置映像檔與 Kagami：

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

然後重新啟動，並使用重新產生的 `./localnet/client.toml`。

如果您需要保留帳本，請勿更動創世檔案。放回建立網路時所用的確切 `genesis.signed.nrt`、`genesis.expected_hash` 與對等節點設定，然後再次啟動對等節點。請勿刪除其 `state` 目錄。

請參閱 [啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md#docker-kit)，使用同一版本的執行檔，在 Docker 中建置並啟動四個驗證節點。

在套件目錄中執行 `python3 poc.py logs`，即可查看驗證節點的日誌。

依序執行 `python3 poc.py down` 和 `python3 poc.py up` 以重新啟動同一個網路。請將 `state/` 與其四個 Docker 儲存卷一併保留。

::: info

您無法在運作中的網路上更換創世區塊。不同的已簽署創世區塊會建立不同的網路。

:::

## 已簽署創世政策不相符 {#signed-genesis-policy-mismatch}

此錯誤表示節點檔案中的某項共識設定與已簽署創世區塊中的值不同。請向節點查詢是哪一項：

```bash
iroha3d --config node/config.toml --check-config
```

如果 `nexus-amx-context.v1.bin` 位於已簽署的創世檔案旁，報告會指明每個不同的 `nexus` 欄位。請還原隨網路提供的共用 `network.toml`。如果報告未指明任何 `nexus` 欄位，請檢查 `chain`、`gov` 與 `oracle`。

## 未知的參數 {#unknown-parameters}

`iroha3d` 會拒絕它不認識的鍵。請修正拼字或移除該鍵。若要查看每個值由哪個檔案提供，請加上 `--trace-config`。

## 私鑰與公鑰的 Multihash 格式 {#multihash-format-of-private-and-public-keys}

如果查看[用戶端設定](/zh-hant/guide/configure/client-configuration.md)，您會發現其中的金鑰以 [multi-hash 格式](https://github.com/multiformats/multihash)表示。

請完全依照 Kagami 或 CLI 印出的內容複製金鑰。開頭的字元指明演算法與金鑰長度，因此請勿移除：

| 前綴 | 公鑰演算法 |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

最常見的錯誤如下：

- **自行解碼字串**：請將文字傳給 SDK 的金鑰剖析器。前綴之後的十六進位數字是原始金鑰，但剖析器需要前綴。
- **混淆兩把金鑰**：私鑰的前綴與相同演算法之公鑰的前綴不同。
- **使用不屬於同一對的金鑰**：用戶端與節點會在載入設定時比較兩把金鑰，若不相符則拒絕啟動。

剖析器接受任何格式正確的金鑰。它無法告訴您某把金鑰屬於其他帳戶。如果金鑰可以載入，但交易遭到拒絕，請檢查該帳戶是否已在此網路上註冊。
