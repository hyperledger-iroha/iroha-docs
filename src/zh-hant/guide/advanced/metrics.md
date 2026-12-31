---
translation_locale: zh-hant
translation_source: /guide/advanced/metrics.md
translation_source_hash: 56ee8f65049625c1541eddcc079237aea261c5d3744205fb81deca0c55c85ff1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 效能與指標 {#performance-and-metrics}

Iroha 的效能取決於工作負載、驗證節點拓撲、網路狀況與共識設定。因此，單一的 TPS 數字只有在與採用固定設定的基準測試執行相關聯時才有用。

進行容量規劃時，請將效能視為一組運作範圍：

- 網路接受所要求的交易速率
- 提交延遲（從執行提案到提交其區塊的時間）維持在目標預算之內
- 交易佇列維持有界
- 共識不依賴反覆的視圖變更或復原路徑

使用本頁，針對指定的節點數量、網路延遲門檻與目標 TPS，估算部署處於高、中或低效能狀態。

## 量測內容 {#what-to-measure}

先從公開的節點快照與 Prometheus 抓取開始，再使用 CLI 取得需要維運人員認證的共識狀態。維運人員金鑰必須獲目標節點允許，且只在執行時載入。其路徑必須是絕對路徑，而且只有檔案擁有者可以讀取該檔案。以 `kagami localnet generate` 建立的本機網路已備有可直接使用的金鑰：

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` 會顯示每個共識通道的相同狀態，而 `ops sumeragi evidence list` 會顯示已記錄的驗證節點不當行為。

公開的 Taira 有助於了解匿名節點快照的形式。如果沒有 Taira 維運人員金鑰，則會刻意不提供其維運人員診斷資訊：

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

請勿將公開測試網的觀察結果，當作您自己部署的正式環境容量數值。

節點顯示的內容取決於其節點檔案中的 `telemetry_profile`：

| 設定檔 | `/status` | 已簽署的狀態、通道與診斷 | `/metrics` | 已簽署的共識參數 |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | 否 | 否 | 否 | 否 |
| `operator`（預設） | 是 | 是 | 否 | 否 |
| `extended` | 是 | 是 | 是 | 否 |
| `developer` | 是 | 是 | 否 | 是 |
| `full` | 是 | 是 | 是 | 是 |

```toml
telemetry_profile = "full"
```

`/status` 與 `/metrics` 不需要簽章，因此若沒有存取控制，不要將其公開到網際網路。產生的本機網路使用 `extended`。在這種網路中，除非您選用 `full`，否則 `ops sumeragi params` 會遭到拒絕，但 `iroha ledger parameter list all` 可以讀取相同的鏈上參數。

## 效能等級 {#performance-bands}

在目標輸送量為 `Y` TPS、延遲預算為 `L` 毫秒時，請使用以下等級評估觀察到的執行。工作負載的執行時間應足夠長，以涵蓋暖機、穩定狀態，以及至少一段預期的尖峰負載期間。

| 等級 | 條件 | 意義 |
| --- | --- | --- |
| 高 | 已接受的輸送量達到或超過 `Y`，p95 提交延遲低於 `0.8 * L`，佇列維持在容量的 10% 以下，且視圖變更／復原計數器保持平穩 | 部署仍有餘裕處理所要求的工作負載 |
| 中 | 已接受的輸送量接近 `Y`，p95 提交延遲低於 `L`，佇列穩定維持在容量的 50% 以下，且很少發生視圖變更 | 部署可以運作，但承受突發負載的能力有限 |
| 低 | 已接受的輸送量低於 `Y`，p95 提交延遲超過 `L`，佇列在執行期間持續增長，或視圖變更／背壓計數器持續上升 | 所要求的工作負載至少超出一項瓶頸 |

關鍵規則是佇列的變化方向。如果送出的 TPS 大於提交的 TPS，且佇列持續增長，那麼即使短時間的取樣看起來正常，部署仍處於過載狀態。

## 節點數量與法定人數 {#node-count-and-quorum}

增加驗證節點可以提升容錯能力，但也會增加協調、簽章與網路扇出的成本。首個發行版本的 Sumeragi 協定要求：

- 精確符合 `n = 3f + 1` 的投票委員會
- `4 <= n <= 31`，因此有效的規模為 4、7、10，依此類推
- 提交所需的法定人數為 `2f + 1`
- 觀察者對等節點會同步區塊，但不投票也不提案

| 驗證節點 | 可容忍的故障數 | 提交法定人數 | 容量備註 |
| --- | --- | --- | --- |
| 4 | 1 | 3 | 容許一個故障時常用的最小規模 |
| 7 | 2 | 5 | 韌性更高，但投票與傳播流量也更多 |
| 10 | 3 | 7 | 協調成本更高；網路與輸入流量的調校更為重要 |
| 31 | 10 | 21 | 首個發行版本的最大委員會；請仔細對協調與簽章成本進行基準測試 |

創世區塊產生與啟動驗證會拒絕不符規定的委員會規模；請勿對此發行版本無法准入的拓撲進行基準測試。

評估「X 個節點」時，請將參與投票的驗證節點與觀察者分開計算。增加觀察者的成本通常低於增加驗證節點，但觀察者仍會耗用區塊散播、區塊同步、磁碟與網路頻寬。

## 影響效能的因素 {#factors-that-influence-performance}

### 工作負載型態 {#workload-shape}

相同的 TPS 可能成本低廉，也可能成本高昂，取決於每筆交易所執行的工作。請記錄：

- 每筆交易的指令數量
- 簽章數量與簽署演算法
- 交易位元組大小與解壓縮後的酬載大小
- 讀寫比例
- 中繼資料大小與資產操作
- 智慧合約、觸發器與 IVM 的執行成本
- 對相同對等節點執行的查詢負載

小型移轉交易並不能代表大量使用合約或大量使用中繼資料的工作負載。

### 共識節奏 {#consensus-cadence}

實際生效的 Sumeragi 參數快照包含已簽署且不可變的區塊節奏，以及時鐘偏移上限：

- `block_cadence_ms`
- `max_clock_drift_ms`

使用以下命令檢查：

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

`block_cadence_ms` 由已簽署的創世區塊確定，無法變更；它不是可即時調整的選項。若網路的已簽署創世區塊輸入不同，只能作為個別的基準測試情境來比較。一旦出現視圖變更、缺少酬載的擷取或背壓，縮短區塊節奏通常只會讓過載更加明顯，而不會提高可持續的輸送量。

### 候選區塊與入口上限 {#candidate-and-ingress-bounds}

區塊大小屬於鏈上參數，因此每個驗證節點都套用相同的限制：交易數量上限（區塊參數中的 `max_transactions`）與酬載大小上限（Sumeragi 參數中的 `max_block_bytes`）。

時序覆寫值只在各節點本機生效。除非測量結果顯示有問題，否則不要設定。每個項目都會採用適合驗證節點數量的預設值：

| 節點設定 | 控制的項目 |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | 節點放棄某個領導者之前的等待時間（2000 ms；驗證節點達 10 個以上時為 3000 ms） |
| `sumeragi.view_timeout_max_ms` | 連續失敗後的最長等待時間（30000 ms） |
| `sumeragi.build_timeout_ms` | 領導者建構區塊可用的時間 |
| `sumeragi.rebroadcast_interval_ms` | 節點重新傳送其共識狀態的頻率 |
| `sumeragi.fetch_retry_ms` | 向另一個對等節點請求缺少的區塊本體之前的時間 |
| `sumeragi.sync_batch`、`sumeragi.sync_retry_ms` | 追趕進度請求的大小與重試時間 |
| `sumeragi.max_observers` | 節點所追蹤的觀察者數量（64） |

節點會在啟動時一併檢查這些值，並拒絕可能使進度停滯的組合。每次只變更一個值，且變更之前先將診斷快照與處理程序記憶體及下列 Sumeragi 指標加以比較：

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### 網路狀況 {#network-conditions}

共識效能容易受到下列因素影響：

- 驗證節點之間的 RTT
- 抖動與封包遺失
- 區塊酬載所需的頻寬。領導者會將每個酬載分割成以抹除碼編碼的片段（Reed-Solomon，RS16），因此驗證節點傳送的位元組數會多於區塊本身的內容
- 區域之間不對稱的連線
- 延遲對等節點連線的 NAT、防火牆或中繼行為

規劃時的原則是：延遲預算應足以涵蓋驗證節點之間的數次往返，再加上執行與磁碟提交的時間。如果 p95 網路 RTT 已接近期望的 p95 提交延遲，該目標就不切實際。

### 佇列與准入上限 {#queues-and-admission-limits}

准入與佇列設定決定對等節點能夠吸收多少突發壓力：

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- 創世區塊的交易限制，例如簽章數、指令數、位元組數與解壓縮後位元組數的上限
- P2P 佇列上限，例如 `network.p2p_queue_cap_high` 與 `network.p2p_queue_cap_low`

較高的佇列容量可以暫時掩蓋過載，但不會提高可持續的輸送量。穩定的佇列是健康的；持續增長的佇列則代表積壓。

### 硬體與儲存 {#hardware-and-storage}

請測量每一個驗證節點，而不只是領導者：

- 驗證、簽章驗證與執行期間的 CPU 飽和情況
- 佇列、快照與酬載復原緩衝區造成的記憶體壓力
- 區塊儲存與快照的磁碟寫入延遲
- 網路傳送／接收的飽和情況
- 工作負載使用時，選用的硬體加速設定

最慢的投票驗證節點可能會決定整個網路的尾端延遲。

## Prometheus 訊號 {#prometheus-signals}

指標名稱取自儲存庫中的[遙測目錄](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv)。各序列是否可用以及如何取樣，仍取決於建置功能與 `telemetry_profile`，因此建立儀表板之前，應先檢視目標節點上的 `/metrics`。

Sumeragi 序列帶有 `lane` 標籤。主鏈的標籤值為 `global`，通道的標籤值則為其編號。

常用的訊號包括：

| 訊號 | Prometheus 範例 | 觀察重點 |
| --- | --- | --- |
| 已接受的輸送量 | `sum(rate(txs{type="accepted"}[5m]))` | 在穩定狀態下應達到或超過目標 TPS |
| 拒絕 | `sum(rate(txs{type="rejected"}[5m]))` | 應能以測試計畫解釋 |
| 提交延遲 | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | 將 p95/p99 與延遲預算比較 |
| 套用延遲 | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | 從提交到寫入持久儲存空間的時間；磁碟緩慢會使其升高 |
| 進度 | `sumeragi_committed_height`、`sumeragi_applied_height` | 在負載下，兩者應一同上升 |
| 佇列深度 | `queue_size`、`sumeragi_tx_queue_depth` | 在尖峰負載期間應維持有界 |
| 佇列飽和 | `sumeragi_tx_queue_saturated` | 持續為非零值表示過載 |
| 視圖變更 | `view_changes`、`rate(sumeragi_view_changes_total[5m])`、`rate(sumeragi_timeout_votes_total[5m])` | 數值上升表示時序、拓撲、酬載或網路有問題 |
| 捨棄的訊息 | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`、`p2p_dropped_posts`、`p2p_dropped_broadcasts` | 負載期間的捨棄通常就是延遲突增的原因 |
| 追趕進度與缺少的區塊本體 | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | 速率持續不降，表示節點一直缺少區塊（`sync`）或區塊本體（`body`） |
| 共識停止 | `sumeragi_halted` | 任何值為 1 的情況都需要維運人員處理；`reason` 標籤會說明原因 |
| 簽署 | `sumeragi_signer_present`、`sumeragi_abstaining`、`sumeragi_unanchored` | 顯示此節點是否投票。金鑰未錨定的驗證節點不會簽署 |

在以 [`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3) 建置的節點上，`torii_websocket_connections_active` 會統計目前的 WebSocket 連線數。每條連線從協定升級成功時開始計入，直到連線中斷。查詢 `/v1/blocks/stream` 時請選用 `stream="blocks"`，查詢 `/v1/events/ws` 時請選用 `stream="events"`。本指南採用的版本 `ccca3ef0fa` 未提供此指標。

如果某個值只存在於 `/v1/sumeragi/status`，例如目前的領導者，則將 JSON 快照與 Prometheus 抓取結果一併保存在同一次執行的產出檔案中。

原始碼樹包含適用於這些序列的 Grafana 儀表板 [`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json)，以及 Prometheus 警示 [`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml)。這些警示涵蓋共識停止、提交停滯、節點等待套用區塊，以及金鑰未錨定。

若要在沒有 Prometheus 的情況下快速查看，`iroha_monitor` 可在終端機中顯示一個或多個節點的檢視畫面：

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## 估算工作流程 {#estimation-workflow}

1. 定義情境：
   - 驗證節點數量與觀察者數量
   - 共識模式
   - 目標 TPS
   - p95 與 p99 提交延遲預算
   - 交易組合
   - 預期的網路 RTT、抖動與頻寬
2. 記錄實際生效的設定：

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. 以目標 TPS 執行工作負載。
4. 在執行的開始、中段與結束時擷取狀態與指標。
5. 使用效能等級表格為該次執行分類。
6. 如果等級為中或低，請一次變更一個因素，然後重複測試。

## 基準測試報告範本 {#benchmark-report-template}

只有在提供足以重現的背景資訊時，才發布效能數字：

- Iroha Git 提交、發行版本與功能旗標
- 驗證節點與觀察者的數量
- 共識模式與已簽署的區塊節奏
- 精確的 `3f + 1` 委員會、法定人數與觀察者名冊
- 鏈上區塊限制、`sumeragi` 時序覆寫值，以及 `network` 與 `queue` 的界限
- 遙測設定檔
- 硬體、儲存與作業系統（OS）的詳細資料
- 網路 RTT、抖動、遺失與頻寬的假設
- 交易組合與酬載大小
- 所施加的 TPS 與執行時間長度
- 已接受／遭拒絕的 TPS
- p50/p95/p99 提交延遲
- 佇列深度與飽和情況
- 視圖變更、捨棄的訊息，以及追趕進度的請求
- 每個驗證節點的 CPU、記憶體、磁碟與網路使用率

如果沒有這些詳細資料，TPS 數字只能視為個案經驗。

## 相關頁面 {#related-pages}

- [使用 Izanami 進行混沌測試](./chaos-testing.md)
- [Torii 端點](../../reference/torii-endpoints.md)
- [透過 CLI 操作 Iroha 3](../../get-started/operate-iroha-via-cli.md)
- [對等節點設定參考](../../reference/peer-config/params.md)
