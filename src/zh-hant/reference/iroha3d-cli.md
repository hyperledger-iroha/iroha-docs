---
translation_locale: zh-hant
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

`iroha3d` 是標準的 Iroha 3 對等節點常駐程式。其 Cargo 套件名稱為 `irohad`，因此請在簽出的原始碼中以下列方式叫用此二進位檔：

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

本頁列出維運人員用來啟動、檢查與復原節點的選項。

對於公開的 Taira 測試網，發行映像檔使用 `iroha3d_taira`。它接受相同的 CLI，但會額外強制執行規範的 Taira 鏈、驗證節點、儲存與執行階段簽署者設定檔。若要在不開啟執行階段認證資訊的情況下驗證 Taira 設定，請執行：

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

請使用操作員完成具體設定的標準 Taira 設定檔；儲存庫中的範本仍含有部署預留值。針對 Taira 進行測試時，不要替換成通用的 SORA Nexus 或生產環境的 SoraFS 設定。

## `--config` {#arg-config}

- **型別**：檔案路徑
- **別名**：`-c`

[對等節點設定](/zh-hant/reference/peer-config/index.md)的路徑。

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **型別**：檔案路徑

用於共識驗證的選用創世資訊清單 JSON。

## `--check-config` {#arg-check-config}

驗證解析後的設定與可用的創世資料，然後在不繫結網路通訊端的情況下結束。當設定與創世區塊皆有效時，常駐程式會印出 `Ready`；當設定有效但本機沒有創世區塊時，則印出 `Pending`。與實際啟動時相同，如果缺少 SoraNet 傳輸身分或串流身分，會先建立該身分。

加上 `--json`，即可將建置版本與設定的相容性值印成單一 JSON 物件。

## `--check-storage` {#arg-check-storage}

- **型別**：旗標
- **不得併用**：`--check-config`

在不變更內容的情況下讀取已停止節點的區塊儲存，將最新的已儲存區塊印成單一 JSON 物件，並在無法讀取某個區塊時以錯誤結束。如果儲存區由執行中的節點持有，此檢查會拒絕執行。

## `--check-replay` {#arg-check-replay}

- **型別**：旗標
- **不得併用**：`--check-config`、`--check-storage`

將已停止節點的儲存區複製到暫存目錄，在其中還原最新的快照，並重新執行其後的每個區塊。此命令會將結果印成單一 JSON 物件，並在某個區塊無法重現其已認證的結果時以錯誤結束。升級節點之前，請以新的 `iroha3d` 建置版本執行此命令。

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **型別**：旗標

聲明此節點的共識金鑰從未為此鏈簽署過。Sumeragi 會為每把金鑰保存一份安全記錄，在確定該記錄沒有遺失之前，不會簽署任何內容。僅在新金鑰首次啟動時傳入此旗標一次。資料遺失之後，切勿傳入此旗標。

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **型別**：旗標
- **不得併用**：`--sumeragi-assert-fresh-key` 與各檢查選項

將還原的安全記錄擱置一旁，讓節點在簽署之前先與其他驗證節點核對自己的歷史。在還原或複製包含這些記錄的磁碟映像之後，或在您不確定時，請傳入此旗標一次。對於 `3f + 1` 的委員會，每次最多還原 `f` 個驗證節點。

## 執行階段檢查點 {#runtime-checkpoints}

檢查點套件讓新節點從近期的狀態啟動，而不必執行整條鏈。

- `--receive-runtime-checkpoint-from <URL>` 會從另一個節點的 Torii 位址下載套件、加以驗證，並在副本上重放下一個區塊。
- `--runtime-checkpoint-output <NEW_DIRECTORY>` 選擇用於存放套件的新私有目錄。
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` 會在另一個節點要求 API 權杖時提供該權杖。
- `--check-replay --export-runtime-checkpoint <HEIGHT>` 會從此節點保留的檢查點建立套件。

這些命令不會啟動節點。

## `--trace-config` {#arg-trace-config}

- **型別**：旗標
- **環境變數**：`TRACE_CONFIG`

在讀取與剖析各設定層時啟用追蹤日誌。

## `--config-blake3` {#arg-config-blake3}

- **型別**：64 位數的十六進位 BLAKE3 摘要
- **需要**：`--config`

要求設定檔的位元組與所提供的摘要相符。繫結完整性的檔案必須是扁平化的，不能包含 `extends`。

## `--terminal-colors` {#arg-terminal-colors}

- **型別**：布林值，以 `--terminal-colors=true` 或 `--terminal-colors=false` 傳入
- **預設**：偵測終端機能力
- **環境變數**：`TERMINAL_COLORS`

控制帶有 ANSI 色彩的輸出。

## `--language` {#arg-language}

- **型別**：字串

覆寫常駐程式訊息所使用的系統語言。

## `--sora` {#arg-sora}

- **型別**：旗標
- **環境變數**：`IROHA_SORA_PROFILE`

啟用供 SoraFS、SoraNet 交握與多通道共識使用的 SORA Nexus 設定檔。您明確設定的 SORA Nexus 拓撲會予以保留。Taira 啟動程式一律會以此旗標叫用。

## FastPQ 覆寫設定 {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` 與 `--fastpq-poseidon-mode <MODE>` 只接受 `cpu` 或 `gpu`。其餘選項會覆寫遙測標籤：

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

例如：

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## 離線匯出與演練 {#offline-exports-and-rehearsals}

這些選項供網路維運人員與稽核者使用。它們都不會啟動節點。除非表格另有說明，否則這些選項須搭配 `--check-replay` 執行，後者會在已停止節點之儲存區的副本上運作。

| 選項 | 結果 |
| --- | --- |
| `--export-taira-history` | Taira 重放索引與原始區塊，存放於新的私有目錄 |
| `--attest-runtime-floor <HEIGHT>` | 一份關於所保留檢查點的已簽署聲明；這是獨立的動作，無法與 `--check-replay` 一起執行 |
| `--rehearse-sorafs-repair`、`--repair-execution-time-ms` | 在暫時狀態上執行已簽署的 SoraFS 修復交易 |
| `--rehearse-taira-activation`、`--rehearse-taira-sponsor-stage`、`--rehearse-taira-keyed-state` | 使用用後即棄的金鑰，在暫時狀態上執行已排定的 Taira 變更 |
| `--recover-stock-row`、`--stock-row-output` | 單一 Stock 工作階段的公開證明 |
| `--runtime-addition-review-request`、`--runtime-addition-review-output` | 用於 SoraFS 授權主體升級的檢查套件 |
| `--world-payout-export-request`、`--world-payout-export-output` | 現有的費用記錄，以及佐證該記錄的狀態證明與最終性證明 |
| `--ironwood-context-export-request`、`--ironwood-context-export-output` | 原始的 Ironwood 狀態記錄，僅供維運人員使用 |
| `--fee-evidence-anchor-range`、`--fee-evidence-anchor`、`--fee-evidence-anchor-sha256`、`--fee-evidence-output` | 由已認證的費用記錄產生的信任錨點或證明 |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | 搭配 `--check-config` 使用時，檢查該帳戶在創世之後能否部署 SoraCloud 服務 |

演練會捨棄其變更。它不會簽署任何區塊，也不會發布任何內容。

## 產生的說明 {#generated-help}

以下是固定版本 `iroha3d` 建置的完整說明：

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

若要檢視您自己的簽出目錄所對應的說明，請執行：

```shell
iroha3d --help
```
