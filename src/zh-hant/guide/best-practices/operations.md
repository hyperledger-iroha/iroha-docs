---
translation_locale: zh-hant
translation_source: /guide/best-practices/operations.md
translation_source_hash: 08b7cd72ef330f75260c2d29121e61be5cdcf44bd0121ef4f629bab2677c04ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex+reviewed-first-release-source-amendment
---

# 維運 {#operations}

維運就緒是指無須倚賴臨時設法存取驗證節點主機，就能觀察、變更、備份與復原網路。

## 可觀測性 {#observability}

- 審慎選擇遙測設定檔。預設的 `operator` 會提供 `/status`，並對以維運人員金鑰簽署的請求提供 Sumeragi 狀態路由。需要 `/metrics` 時使用 `extended`；測試執行期間若還需要開發者路由，則使用 `full`。
- 在儀表板上顯示已接受的輸送量、遭拒絕的輸送量、提交延遲、佇列深度、佇列飽和度、視圖變更、捨棄的共識訊息與儲存壓力。
- 將狀態快照、指標擷取結果、日誌與部署設定，保存在同一組事故或基準測試構件中。
- 對佇列持續增長、非預期的拒絕激增、區塊高度停滯、視圖頻繁變更與對等節點健康狀態變化發出警示。

請參閱[效能與指標](/zh-hant/guide/advanced/metrics.md)。

## 維運手冊 {#runbooks}

- 為對等節點重新啟動, Torii 降級,關鍵妥協,許可錯誤,費用贊助商耗盡,排隊和網路分割槽症狀編寫執行簿.
- 在寫入操作之前納入確切的唯讀檢查，特別是對等節點註冊、權限授予與參數變更。
- 如果緊急聯絡人與升級通報規則包含私密的維運資料，請將它們存放在文件儲存庫之外。
- 在每次事故、演練或重大升級之後檢討操作手冊。

請參閱[維運安全](/zh-hant/guide/security/operational-security.md)。

比較多個節點的數次取樣。範例使用本機網路。

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

### 共識停止 {#stalled-consensus}

`blocks` 是帳本高度，`peers` 是已連線的對等節點數，`queue_size` 是等待中的交易數。驗證節點不會建立空區塊，因此閒置網路的高度維持不變是正常現象。

若佇列中有工作而所有節點的區塊高度都停滯，請檢查法定人數並恢復連線。若仍無法提交區塊，請通知值班人員。

::: details 快速檢查 · Sumeragi

先從公開的節點快照與 Prometheus 抓取開始，再使用 CLI 取得需要維運人員認證的共識狀態。維運人員金鑰必須獲目標節點允許，且只在執行時載入。其路徑必須是絕對路徑，而且只有檔案擁有者可以讀取該檔案。以 `kagami localnet generate` 建立的本機網路已備有可直接使用的金鑰：

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -fsS -H 'Accept: application/json' "$TORII/status" | jq .
curl -fsS "$TORII/metrics" | grep -E '^sumeragi_(halted|committed_height|applied_height)'

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

:::

| 訊號 | Prometheus 範例 | 觀察重點 |
| --- | --- | --- |
| 進度 | `sumeragi_committed_height`、`sumeragi_applied_height` | 在負載下，兩者應一同上升 |
| 視圖變更 | `view_changes`、`rate(sumeragi_view_changes_total[5m])`、`rate(sumeragi_timeout_votes_total[5m])` | 數值上升表示時序、拓撲、酬載或網路有問題 |
| 共識停止 | `sumeragi_halted` | 任何值為 1 的情況都需要維運人員處理；`reason` 標籤會說明原因 |

[節點數量與法定人數](/zh-hant/guide/advanced/metrics.md#node-count-and-quorum) · [量測內容](/zh-hant/guide/advanced/metrics.md#what-to-measure)

### Torii 回應緩慢或無法使用 {#torii-degraded}

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

共識准入可用時，`/readyz` 會回傳 `Ready`。當共識驅動程式不存在或已停止、節點以緊急 Fast 模式執行，或已啟用的 ISO 20022 橋接服務無法持久保存其稽核記錄時，則會回傳 `503`。請使用 `/readyz` 控管流量，並使用 `/livez` 決定是否重新啟動。

**驗證**

暫停將流量送往尚未就緒的節點。若僅外部讀取失敗，請檢查代理伺服器。收到 `Ready` 並成功讀取後再恢復流量。

### 佇列飽和 {#queue-saturation}

關鍵規則是佇列的變化方向。如果送出的 TPS 大於提交的 TPS，且佇列持續增長，那麼即使短時間的取樣看起來正常，部署仍處於過載狀態。

::: details 快速檢查 · /metrics

```bash
curl -fsS --max-time 10 http://127.0.0.1:8080/metrics | grep -E '^(queue_size|sumeragi_tx_queue_(depth|saturated))'
```

| 設定檔 | `/status` | 已簽署的狀態、通道與診斷 | `/metrics` | 已簽署的共識參數 |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | 否 | 否 | 否 | 否 |
| `operator`（預設） | 是 | 是 | 否 | 否 |
| `extended` | 是 | 是 | 是 | 否 |
| `developer` | 是 | 是 | 否 | 是 |
| `full` | 是 | 是 | 是 | 是 |

:::

| 訊號 | Prometheus 範例 | 觀察重點 |
| --- | --- | --- |
| 佇列深度 | `queue_size`、`sumeragi_tx_queue_depth` | 在尖峰負載期間應維持有界 |
| 佇列飽和 | `sumeragi_tx_queue_saturated` | 持續為非零值表示過載 |

**驗證**

降低提交和重試頻率。等到佇列縮短、飽和狀態解除且區塊高度增加後，再逐步恢復。

### 復原驗證節點 {#validator-recovery}

若儲存資料完整，請修正設定錯誤並正常重新啟動。若資料遺失，請按照下方的還原程序操作。

```bash
iroha3d --config node/config.toml --check-config
```

驗證解析後的設定與可用的創世資料，然後在不繫結網路通訊端的情況下結束。當設定與創世區塊皆有效時，常駐程式會印出 `Ready`；當設定有效但本機沒有創世區塊時，則印出 `Pending`。與實際啟動時相同，如果缺少 SoraNet 傳輸身分或串流身分，會先建立該身分。

::: warning `--sumeragi-assert-fresh-key`
切勿對已遺失資料的驗證節點使用此旗標。在執行中的對等節點重新記錄其金鑰之前，這類驗證節點不會簽署任何內容。在由 `kagami localnet generate` 產生的檔案包中，請建立空檔案 `nodes/peerN/state/sumeragi-reanchor`，以便用這種方式啟動驗證節點一次。
:::

**驗證**

處理另一個驗證節點前，請確認此節點已追上其他節點並恢復投票。

| 訊號 | Prometheus 範例 | 觀察重點 |
| --- | --- | --- |
| 進度 | `sumeragi_committed_height`、`sumeragi_applied_height` | 在負載下，兩者應一同上升 |
| 簽署 | `sumeragi_signer_present`、`sumeragi_abstaining`、`sumeragi_unanchored` | 顯示此節點是否投票。金鑰未錨定的驗證節點不會簽署 |

### 從備份還原 {#restore-backup}

停止原驗證節點。離線檢查還原的副本。任一檢查發生錯誤時，保持停機並通知值班人員。

在非正式環境的主機上驗證還原結果。在節點停止的狀態下，執行 `iroha3d --config <file> --check-storage` 以確認區塊可以讀取，並執行 `--check-replay` 以重新執行這些區塊，並將結果與已認證的結果比較。

```bash
iroha3d --config node/config.toml --check-storage && \
  iroha3d --config node/config.toml --check-replay
```

還原或複製驗證節點的資料之後，以 `--sumeragi-storage-restored` 啟動一次。同一時間最多還原 `f` 個驗證節點。

**驗證**

處理另一個驗證節點前，請確認此節點已追上其他節點並恢復投票。

[`--sumeragi-storage-restored`](/zh-hant/reference/iroha3d-cli.md#arg-sumeragi-storage-restored)

## 備份與復原 {#backups-and-recovery}

- 依照部署所要求的復原點備份對等節點儲存空間。先停止節點，以確保副本一致。
- 將 `<data_dir>/state/kura-sumeragi-records` 排除在所有備份與磁碟映像之外。這些是驗證節點的簽署安全記錄，舊的副本無法防止驗證節點重複投票。
- 確保即使驗證節點主機無法使用，仍可復原已簽署的創世區塊、發行中繼資料、對等節點設定與金鑰保管記錄。
- 記載復原程序是從其他對等節點同步、從備份還原，還是以新的身分取代故障的對等節點。
- 絕不要等到正式環境發生事故時，才第一次測試還原程序。

[從備份還原](#restore-backup)

## 變更管理 {#change-management}

- 將鏈上設定變更視為交易：它們需要經過審查、預檢讀取與授權，並在變更之後加以驗證。
- 變更節點設定時，先編輯節點的檔案，以 `--check-config` 檢查，再重新啟動節點。沒有可變更這些設定的遠端介面。
- 一次只重新啟動一個驗證節點，並等到它追上進度之後，再重新啟動下一個。
- 推出對等節點二進位檔升級時，應備有相容性計畫與決定是否回復的時間點。
- 安裝對等節點軟體版本前，請確認該版本實作了網路已驗證的執行期選擇，以及其啟動檢查點以上的歷史所需內容。協定定義的變更必須經由已通過資格驗證且由治理控制的選擇轉換；啟用之後，復原應使用修正性的轉換，而不是降級至不相容的二進位程式。
- 除非遷移計畫有此需要，否則應避免在同一維護時段內變更對等節點拓撲、共識設定與應用程式工作負載。
- 記錄維運變更的交易雜湊與區塊高度。

請參閱[熱重新載入](/zh-hant/guide/advanced/hot-reload.md)與[相容性矩陣](/zh-hant/reference/compatibility-matrix.md)。

## 容量審查 {#capacity-reviews}

- 當驗證節點數量、硬體、網路位置、工作負載組合或共識參數變更時，重新執行負載檢查。
- 測量暖機、穩定狀態與預期的尖峰負載，而不要倚賴短時間的最佳情況輸送量取樣。
- 將已接受的輸送量與已提交的輸送量及佇列深度比較。如果送出的 TPS 超過已提交的 TPS，且佇列持續增長，表示網路已超出可持續的負載範圍。
