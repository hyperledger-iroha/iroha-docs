---
translation_locale: zh-hant
translation_source: /guide/best-practices/network-deployment.md
translation_source_hash: 580adfdf88155afca4bf11522f21ad785ff4053e8f0c853b6898b707246c8e11
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 網路部署 {#network-deployment}

將 Iroha 網路視為一個互相協調的系統。所有驗證節點都必須使用相同的已簽署創世區塊與相同的共用 `network.toml`。如果設定中的共識選項與已簽署的創世區塊不同，節點會拒絕啟動。

## 環境區隔 {#environment-separation}

- 為本機開發、共用測試網、預備環境與正式環境分別維護設定檔案包。
- 為每個並非用後即棄的環境產生全新的金鑰。不要在正式環境中重複使用本機網路或 Taira 的金鑰資料。
- 將對等節點設定、用戶端設定、已簽署的創世區塊、指令碼與部署說明放在一起，作為有版本編號的發行構件。
- 將私鑰存放在儲存庫與部署範本之外。

請參閱[網路部署金鑰](/zh-hant/guide/configure/keys-for-network-deployment.md)。

## 創世區塊與拓撲 {#genesis-and-topology}

- 在每台驗證節點主機上執行 `kagami node init`，並只收集所印出的驗證節點資料行。`kagami network create` 會檢查其持有證明，並寫入所有節點共用的檔案。私鑰絕不會離開其所在主機。
- 使用 `3f + 1` 個驗證節點。至少需要四個，可容忍一個故障的驗證節點。
- 在上線之前選定驗證節點與共識設定。在許可制網路中，驗證節點由創世區塊固定。
- 規劃容量時，將驗證節點與觀察者分開計算。觀察者不投票也不提案，但仍會耗用儲存空間、區塊同步資源與網路頻寬。
- 不要計畫在運作中的網路上更換創世區塊。不同的已簽署創世區塊會形成不同的網路。

請依照[四個驗證節點的啟動指南](/zh-hant/get-started/launch-iroha.md)，用 Docker 啟動網路，並測試停止一個驗證節點後的復原流程。

請參閱[創世區塊](/zh-hant/reference/genesis.md)、[對等節點管理](/zh-hant/guide/configure/peer-management.md)與[效能與指標](/zh-hant/guide/advanced/metrics.md#node-count-and-quorum)。

## Torii 與網路存取 {#torii-and-network-access}

- 當 Torii 公開到主機或私有網路之外時，請將它置於反向代理或防火牆之後。
- 部署有需要時，在網路邊緣終止 TLS，並套用基本驗證、速率限制與請求大小控制。CLI 與 Rust 用戶端會傳送 `client.toml` 中 `[basic_auth]` 的基本驗證認證資訊。
- 只公開該環境所需的端點。維運與遙測路由的限制應比公開的唯讀路由更嚴格。`/status` 與 `/metrics` 不需要簽章，因此應在網路邊緣限制其存取。
- 當對等節點不應直接接受遠端流量時，將接聽位址繫結至主機本機介面。

請參閱 [Torii 端點](/zh-hant/reference/torii-endpoints.md)與[虛擬私人網路](/zh-hant/guide/security/vpn.md)。

## 共識與容量 {#consensus-and-capacity}

- 選擇區塊節奏之前，先測量部署環境。已簽署的創世區塊會固定此節奏，因此應在驗證節點數量與網路延遲相同的網路上測試。
- 除非測量結果顯示預設的 `sumeragi.view_timeout_base_ms` 過短，否則應維持不變。此設定只在各節點本機生效，不會改變區塊節奏。
- 觀察佇列的變化趨勢，而不要只看輸送量的短時間取樣。如果佇列在負載穩定時持續增長，表示網路已過載。
- 為每次基準測試記錄實際生效的 Sumeragi 參數、遙測設定檔、驗證節點數量、網路 RTT、工作負載形態與硬體細節。
- 一次只變更一項有界的佇列限制或酬載復原限制，並保留變更前後的延遲、流量、記憶體與背壓資料。

請參閱[效能與指標](/zh-hant/guide/advanced/metrics.md)。

## 裸機與處理程序管理 {#bare-metal-and-process-management}

- 將每個對等節點的 `config.toml`、資料目錄與連接埠分開。資料目錄在 `secrets/` 中存放節點的金鑰，在 `state/` 中存放其帳本。
- 每次以變更過的二進位檔或設定啟動之前，先執行 `iroha3d --config <file> --check-config`。
- 使用 systemd 等處理程序管理工具，並明確設定重新啟動、日誌記錄與資源政策。
- 將測試拓撲轉移至受管主機時，請保留 Kagami 本機網路檔案包中產生的 README 與啟動命令。

請參閱[在裸機上執行 Iroha](/zh-hant/guide/advanced/running-iroha-on-bare-metal.md)。
