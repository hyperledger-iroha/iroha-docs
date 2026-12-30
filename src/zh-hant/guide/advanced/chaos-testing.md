---
translation_locale: zh-hant
translation_source: /guide/advanced/chaos-testing.md
translation_source_hash: 456f768fa98afb0c0ac8d40089c9a7bcf7297f8b1b9870de2fc4f570edac89fd
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 使用 Izanami 進行混沌測試 {#chaos-testing-with-izanami}

Izanami 是上游 Iroha 工作區中的混沌測試工具。它會啟動可隨時捨棄的本機 Iroha 叢集、送出可設定的工作負載，並將故障注入選定的對等節點，讓維運人員可以檢查網路在受控的故障下是否持續取得進展。

請將 Izanami 用於正式環境之前的韌性檢查、迴歸問題重現與共識調校。請勿將其指向正式環境網路：此工具的設計是由它掌控自己所啟動的對等節點，包括重新啟動對等節點、清除儲存、暫時分割受信任的對等節點，以及對本機 CPU 或磁碟施加壓力。

## 先決條件 {#prerequisites}

請從 [Iroha 原始碼儲存庫](https://github.com/hyperledger-iroha/iroha)執行 Izanami，而不是從本文件儲存庫執行：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

必須明確允許此二進位檔建立與操控連網的對等節點。每次以非 TUI 方式執行時，請傳入 `--allow-net`，或在 TUI 中啟用 `allow_net`。

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

若要以互動方式設定執行：

```bash
cargo run -p izanami -- --tui --allow-net
```

Izanami 會將每次執行的設定儲存在使用者設定目錄中。TUI 會從已儲存的設定開始，而您傳入的旗標會覆寫這些設定。未使用 `--tui` 的執行只採用旗標及其預設值。開始執行之前，請檢閱所顯示的設定。

## 基準執行 {#baseline-run}

在加入嚴重故障之前，請先從一個可重現的基準開始：

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --target-blocks 100 \
  --progress-interval 15s \
  --progress-timeout 120s \
  --latency-p95-threshold 2s \
  --tps 15 \
  --max-inflight 32 \
  --submitters 1 \
  --seed 42
```

`--peers` 必須是由 `3f + 1` 個對等節點組成的有效驗證節點群組：4、7、10，依此類推，最多 31。`--faulty` 不能超過 `f`，因此四個對等節點的執行允許一個故障的對等節點。

只有當叢集達到所要求的區塊目標、在逾時限制之內持續取得進展，並維持在選用的 p95 區塊間隔門檻以下時，這次執行才算成功。

請將命令、種子、Iroha Git 提交、對等節點數量、故障對等節點數量、工作負載設定檔、目標 TPS 與延遲門檻，連同日誌一併記錄。如果沒有這些值，其他維運人員就無法重現相同的故障模式。

## 工作負載設定檔 {#workload-profiles}

Izanami 有兩種工作負載設定檔：

| 設定檔 | 用途 | 備註 |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | 長時間穩定性測試（soak）與可重現的效能檢查 | 優先採用可安全執行的操作方案 |
| `chaos` | 失敗路徑的涵蓋範圍 | 包含刻意設為無效的操作方案 |

請先使用 stable 設定檔：

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

在已充分了解基準之後，再切換到 chaos 設定檔：

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

除非明確允許，否則 stable 執行會停用合約部署操作方案：

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

當執行應採用上游工作區內嵌的 SORA Nexus 預設值時，請使用 `--nexus`。這些預設值也會選用 NPoS 共識。

傳入 `--diagnostic-dir <DIR>`，即可保留一份對等節點的診斷資訊。執行結束時，Izanami 會刪除該叢集。

## 故障控制 {#fault-controls}

當 `--faulty` 大於零時，必須至少啟用一種故障情境。故障開關預設為啟用，而布林旗標可以使用 `=false` 停用。Izanami 在兩次故障之間會等待 5 至 20 秒；可以使用 `--fault-interval-min` 與 `--fault-interval-max` 變更此範圍。

| 故障 | CLI 旗標 | 測試的項目 |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| 當機與重新啟動 | `--fault-enable-crash-restart` | 對等節點處理程序中斷與復原 |
| 清除儲存並重新啟動 | `--fault-enable-wipe-storage` | 從缺少本機狀態的情況復原 |
| 大量無效交易 | `--fault-enable-spam-invalid-transactions` | 准入與拒絕路徑 |
| 網路延遲 | `--fault-enable-network-latency` | 對等節點之間緩慢的訊息散播（gossip） |
| 網路分割 | `--fault-enable-network-partition` | 暫時隔離受信任的對等節點 |
| CPU 壓力 | `--fault-enable-cpu-stress` | 本機驗證與排程壓力 |
| 磁碟飽和 | `--fault-enable-disk-saturation` | 本機儲存壓力 |

若要只測試網路分割：

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --fault-window-start 60s \
  --fault-window-end 180s \
  --tps 15 \
  --submitters 1 \
  --max-inflight 32 \
  --fault-enable-crash-restart=false \
  --fault-enable-wipe-storage=false \
  --fault-enable-spam-invalid-transactions=false \
  --fault-enable-network-latency=false \
  --fault-enable-network-partition=true \
  --fault-enable-cpu-stress=false \
  --fault-enable-disk-saturation=false \
  --seed 42
```

使用 `--fault-window-start` 與 `--fault-window-end`，在注入故障之前與之後保留受控的穩定狀態期間。這樣更容易區分啟動時的雜訊與故障造成的影響。

## 情境型態 {#scenario-shapes}

上游的 [Izanami 情境目錄](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md)將常見的區塊鏈通訊故障形態對應至 CLI 設定檔。您可以使用相同的旗標模擬這些情境：

| 情境 | 典型形態 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 針對性負載 | `--faulty 0`、較高的 `--tps`、單一送出者、較高的 `--max-inflight` |
| 暫時性故障 | 只在有界的故障時間區間內啟用當機／重新啟動 |
| 停止與復原 | 使用對等節點數量所允許的最大 `--faulty` 值，並搭配當機／重新啟動 |
| 領導者隔離 | 恰好使用一個故障的對等節點，且只啟用網路分割故障；Izanami 會追蹤 Sumeragi 領導者遙測 |

Izanami 無法丟棄網路封包，因此不會重現封包遺失的情境。

若要執行整組測試，請使用原始碼樹中的矩陣指令碼：

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

一次只變更一個變數。如果在同一次執行中同時變更對等節點數量、工作負載設定檔、故障時間區間與 TPS，結果就會難以解讀。

## 觀察重點 {#what-to-watch}

執行期間，請觀察與效能驗證相同的訊號：

- 每個執行中對等節點的區塊高度進展
- 已送出、已接受、遭拒絕與逾時的交易
- 佇列深度、佇列飽和與端點背壓
- 視圖變更與逾時票
- 對缺少的區塊與區塊本體的請求
- 執行對等節點之主機的 CPU、記憶體、磁碟與網路飽和情況

最後一行 `izanami::summary` 日誌會回報本次執行的結果。若要查看 Izanami 本身的更多活動，請使用 `--log-filter` 或 `RUST_LOG` 提高日誌層級：

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

變更時序設定之前，先將區塊間隔的 p95 值與 `sumeragi_commit_latency_ms`、視圖變更計數器及佇列壓力加以比較。請參閱[效能與指標](./metrics.md#prometheus-signals)。

## 解讀結果 {#interpreting-results}

如果所有選定的對等節點都持續提交區塊、積壓量不會無限制增長，而且在所設定的時間區間結束之後，故障不再引發新的復原活動，即可將該次執行視為健康。

出現下列情況時，請將該次執行視為失敗：

- 區塊進展停滯的時間超過 `--progress-timeout`
- 對等節點的高度出現分歧，且沒有重新趨於一致
- p95 延遲超過 `--latency-p95-threshold`
- 故障時間區間結束後，佇列在剩餘的執行期間持續增長
- 所選的工作負載無法解釋遭拒絕或逾時的交易
- 對等節點重新啟動、儲存清除或網路分割的復原需要人工清理

失敗之後，請以相同的種子重新執行，並減少一種故障類型。這樣既能讓工作負載與時序保持可重現，又能縮小失敗的可能範圍。

## 相關頁面 {#related-pages}

- [效能與指標](./metrics.md)
- [在裸機上執行 Iroha](./running-iroha-on-bare-metal.md)
- [Torii 端點](../../reference/torii-endpoints.md)
