---
translation_locale: zh-hant
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# SORA Nexus 服務 {#sora-nexus-services}

SORA Nexus 在 Iroha 3 周圍加入面向應用程式的服務平面。這些服務並不是獨立的帳本，而是以 Iroha 世界狀態、Norito 資訊清單、治理記錄與 Torii 路由系列為錨點。

可用性取決於節點的建置版本與網路設定檔。請使用 [`/openapi.json`](/zh-hant/reference/torii-endpoints.md#app-and-sora-route-families)，在目標節點上探索自動產生的應用程式 API 路由。公開的本機 SoraFS CID 路由與 well-known 路由掛載於該份自動產生的文件之外，因此在檢查部署時，請直接探測這些路由。

## 元件總覽 {#component-map}

| 元件 | 角色 | 主要介面 |
| --- | --- | --- |
| [Soracloud](#soracloud) | 應用程式部署、代管服務與服務生命週期控制。 | `/v1/soracloud/*`、`/api/*`、`iroha soracloud ...` |
| [Inrou](#inrou) | 為需要即時 HTTP 平面的 Soracloud 服務修訂版提供的代管 HTTP 執行階段。 | Soracloud 執行階段設定、主機能力公告、複本執行階段狀態 |
| [SoraNet](#soranet) | 以三個中繼躍點讀取已釘選的公開 SoraFS 內容，以及使用單一出口中繼的付費 VPN。 | `iroha app sorafs private-read`、`/v1/vpn/*` |
| [資料可用性（DA）](#data-availability-da) | 供 Nexus 通道、SoraFS 資訊清單與證明流程參照之酬載的承諾與釘選意圖。 | `/v1/da/*`、`iroha app da`、`FindDaPinIntent*`、`[nexus.da]` |
| [SoraFS](#sorafs) | 以內容定址的儲存，用於資訊清單、CAR 酬載、已釘選的內容、閘道擷取與可擷取性證明。 | `/v1/sorafs/*`、`/sorafs/*`、`sorafs_cli`、`FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | 為 SORA 代管的服務與內容提供確定性命名與解析器鑑證。 | `/v1/soradns/*`、`/soradns/*`、解析器目錄事件 |
| [內容代管](#content-hosting) | 儲存在帳本上並由 Torii 提供的小型靜態檔案包。 | `/v1/content/*`、`iroha app content` |
| [Kaigi](#kaigi) | 通話的帳本記錄：成員資格、用量與付款。 | `/v1/kaigi/*`、`iroha app kaigi` |
| [Taikai](#taikai) | 透過 DA 發布的直播節目已簽署片段。 | `iroha app taikai`、`/v1/da/ingest` |
| [Aitai](#aitai) | 應用程式層級的法幣與資產結算，以原生託管記錄為基礎，而不是使用獨立的帳本。 | `OpenAssetEscrow`、`FindAssetEscrow*`、`EscrowEventFilter`、Kotodama `escrow_*` 內建函式 |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## 常見流程 {#common-flows}

### 代管的分離式應用程式 {#hosted-split-application}

典型的混合平面應用程式會同時使用所有元件：

<FlowScene name="hostedApp">

1. 瀏覽器開啟透過 SoraDNS 註冊的公開主機，例如 `<app>.sora`。
2. 靜態前端資產來自 SoraFS，這些資產先前已在該處封裝並釘選。
3. Soracloud 將 `/api/v1/search` 路由至 Inrou HTTP 服務。
4. Soracloud 將 `/api/auth` 與 `/api/v1/user` 路由至確定性的 IVM 處理常式。

</FlowScene>

| 路徑 | 背後的平面 | 原因 |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | SoraFS 靜態內容 | 可重現的內容根與閘道快取 |
| `/assets/*` | SoraFS 靜態內容 | 以內容定址的資產與資訊清單證明 |
| `/api/auth*` | Soracloud IVM | 可防範重放的身分驗證與錢包挑戰狀態 |
| `/api/v1/user*` | Soracloud IVM | 對治理敏感的狀態變更 |
| `/api/v1/search*` | Soracloud Inrou | 擁有自身快取或索引的即時 HTTP 服務 |

### 內容發布 {#content-publication}

SoraFS 發布程序會先確立儲存與最終性，之後才讓名稱指向該內容：

<FlowScene name="sorafsPublish">

1. 發布者封裝內容及其資訊清單。
2. 發布者註冊付費釘選，由帳本指派提供者。
3. 發布者將區段上傳至獲指派的提供者。
4. 每個提供者驗證完整的酬載，並記錄其完成狀態。
5. 發布者讀回內容，並檢查每個摘要。

</FlowScene>

完整程序如下：

1. 將酬載封裝為確定性的 CAR、區段計畫與 Norito 資訊清單。
2. 註冊付費釘選，並依所設定網路之獨立受信任的檢查點，驗證其已最終確認的提供者指派。
3. 將經過身分驗證的來源區段上傳至獲指派的提供者。每個提供者都會驗證完整的酬載，並送出自己的原生完成記錄。
4. 驗證每個獲指派提供者的完成記錄都已最終確認，然後讀回每個已封裝的資產，並檢查其摘要與長度。
5. 記錄目標設定檔所要求的任何額外 DA 佐證資料，並將已驗證的內容繫結至 SoraDNS 名稱或 Soracloud 靜態前端路由。

## Aitai {#aitai}

Aitai 是 SORA 的應用程式走廊，用於市集式結算：買賣雙方協調鏈外付款，而 Iroha 則控管鏈上資產的保管。對於新的數值資產保管流程，它應使用原生託管指令系列，而不是由合約擁有的託管帳戶。

原生託管將保管維持在帳本之中。賣方以 `OpenAssetEscrow` 開立要約，買方以 `AcceptAssetEscrow` 接受，並以 `MarkEscrowPaymentSent` 標記鏈外付款，而賣方則以 `ReleaseAssetEscrow` 釋放，或在標記付款之前取消。如果買賣雙方意見不一，任一方都可以提出爭議，並由具有 `CanResolveEscrowDispute` 的解決者分配已鎖定的金額。

如需完整的生命週期、通用資產鎖定、匿名託管、查詢、事件與 Rust 範例，請參閱[原生資產託管](/zh-hant/blockchain/escrow.md)。

| Aitai 介面 | 用途 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`、`AcceptAssetEscrow`、`MarkEscrowPaymentSent`、`ReleaseAssetEscrow`、`CancelAssetEscrow` | 透明的數值資產要約，包括以 XOR 計價的結算流程。 |
| `OpenAnonymousAssetEscrow`、`AcceptAnonymousAssetEscrow`、`MarkAnonymousEscrowPaymentSent`、`ReleaseAnonymousAssetEscrow`、`CancelAnonymousAssetEscrow` | 遮蔽要約，其出資與結清的資金移動使用證明附件。 |
| `OpenEscrowDispute`、`ResolveEscrowDispute`、`OpenAnonymousEscrowDispute`、`ResolveAnonymousEscrowDispute` | 提出爭議，以及仲裁式的解決程序。 |
| `FindAssetEscrowById`、`FindAssetEscrowsBySeller`、`FindAssetEscrowsByBuyer`、`FindAssetEscrowsByStatus` | 應用程式狀態頁面、對帳工作與支援工具。 |
| `EscrowEventFilter` | 依託管 ID、賣方、買方、狀態或事件類型，即時訂閱透明託管。 |
| Kotodama `escrow_open_offer`、`escrow_accept`、`escrow_mark_payment_sent`、`escrow_release`、`escrow_cancel`、`escrow_open_dispute`、`escrow_resolve_dispute` | 以 V1 託管系統呼叫為基礎的 Kotodama 合約呼叫。 |

在公開的 Taira 或 Minamoto 上使用時，請將鏈外付款管道以及任何支援或仲裁工作流程視為應用程式政策。Iroha 會記錄保管狀態、生命週期事件、佐證雜湊與最終的資產移動；它本身不會驗證法幣結算。

## 檢查目標節點 {#check-a-target-node}

在使用本頁的範例之前，請確認目標節點上存在該路由系列：

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` 是規範的 OpenAPI 端點。確切的路由可用性取決於建置功能與網路設定。該文件不會列出公開的本機 SoraFS CID 路由與 well-known 路由；請依下文說明直接檢查這些端點。

### Taira 唯讀冒煙測試 {#taira-read-only-smoke-checks}

公開的 Taira 端點適合用於讀取端的檢查。但除非您操作的是已獲授權的帳戶，並且確實打算變更公開測試網的狀態，否則請勿將其用於會變更狀態的範例。

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

Taira 可能會公開特定於部署的控制平面路由，而這些路由未列於 OpenAPI 路徑對應表中。請將 `/openapi.json` 視為其所含路由的自動產生規格，並在將特定於部署的路由與公開的本機 SoraFS 路由記載為可用之前，先直接加以確認。

## Soracloud {#soracloud}

Soracloud 是 SORA 應用程式的控制平面。它追蹤部署檔案包、服務修訂版、路由、推出狀態、正式的設定項目、加密的服務機密、模型登錄記錄與執行階段收據。

Soracloud 使用兩個執行平面：

| 執行平面 | 執行階段 | 用途 |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | 身分驗證、保存庫狀態、經認證的讀取、有序信箱處理常式、對治理敏感的變更 |
| `HttpService` | `Inrou` | 即時 HTTP API，以及以快取或索引為基礎的服務 |

控制平面具有權威性。部署、升級、回復、設定、機密、模型與狀態命令都會透過 Torii 送出，並讀取已提交的世界狀態；它們不依賴另一份 CLI 本機鏡像。公開路由以最長前綴比對為基礎，因此單一已註冊的主機可以將流量分配至代管 HTTP 路由與確定性 API 路由。

Soracloud 也會保存代理程式、模型、訓練工作與 Hugging Face 租約的帳本記錄（`iroha soracloud agent`、`model` 與 `hf`）。這些命令用於管理記錄、構件與租約。Soracloud 不會對已上傳的模型或租用的 Hugging Face 模型執行推論。

### 產生分離式應用程式的骨架 {#scaffold-a-split-app}

分離式應用程式範本會建立一個靜態前端，以及一個代管的即時 API 與一個確定性的保存庫／API 服務：

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` 會列印路由的分配方式、從屬服務的資訊清單、工作區指令碼路徑，以及預期的前端發布模式。`doctor` 則會在您動用 Torii 之前，驗證本機的發布契約。

### 部署與檢查應用程式狀態 {#deploy-and-inspect-app-state}

同一個發行版本的每次重試，都應重複使用同一個未來的 SoraFS 保留紀元。由於分離式應用程式範本包含 Inrou 服務，在進行線上變更之前，請先在所選的離線提供者儲存區中，對其確切的構件進行資格驗證：

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

針對部署政策所要求的每個提供者儲存區，重複使用 `--inrou-preseed-target`。`release` 會建置並同步資訊清單、執行應用程式診斷程式（doctor）、送出一筆規範的應用程式基礎設施變更、核對正式狀態，並驗證所宣告的上線目標。含有 Inrou 構件的應用程式需要預先植入收據，或針對每個規劃的主機各提供一份已簽署的驗證節點收據，並以 `--inrou-host-receipt` 傳入。

對於已部署的服務，請使用以服務為範圍的命令：

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### 設定與機密資料 {#config-and-secret-material}

Soracloud 的設定項目與機密項目是正式部署狀態的一部分。如果必要的設定或機密繫結缺漏，或與作用中的資訊清單不一致，部署、升級與回復一律會遭到拒絕。

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

請使用 CLI 說明，查詢您的設定檔所要求的確切認證資訊旗標：

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou {#inrou}

Inrou 是 Soracloud 使用的代管 HTTP 執行階段。內嵌 Soracloud 執行階段的 Iroha 節點，會將已准入的 Soracloud 狀態投影為本機具體化計畫，將獲指派的代管服務複本以回送（loopback）服務的形式啟動，並將複本的執行階段狀態回報至正式模型。代管功能預設為關閉。維運人員需在能夠執行客體虛擬機器的主機上，以 `[soracloud_runtime.inrou] enabled = true` 將其開啟。

Inrou 適用於需要即時 HTTP 介面的工作負載，例如搜尋 API 與以快取為基礎的處理常式。複本會回應請求，但無法開啟對外的網路連線，因此無法從其他網站收集資料。`text/event-stream` 回應只有在複本於接收請求的節點上執行時才能運作。必須能透過任何節點運作的應用程式，應改用輪詢。

### 執行階段需求 {#runtime-requirements}

- 容器資訊清單的執行階段必須為 `Inrou`。
- 服務資訊清單的執行平面必須為 `HttpService`。
- `HttpService + Inrou` 要求恰好有一個掛載於 `/` 的 `PersistentRootLeaseVolume`。
- 一項服務最多可以新增 32 個資料磁碟區。每個磁碟區都掛載於 `/var/lib/soracloud/volumes/<volume_name>`，其名稱最多 15 個位元組。
- 每個磁碟區都屬於單一複本。複本之間不共用磁碟，因此請將所有複本都需要的狀態保存在確定性服務中。
- 一項服務有一至四個複本，且每個複本都需要自己的主機。
- 正式環境的代管節點應公告真實的 Inrou 容量，而不是只以代理伺服器的形式運作。

### 資訊清單片段 {#manifest-fragment}

下列範例展示這兩份資訊清單的形式。它只是片段，而不是完整的部署檔案包。`guest_images` 至少需要一個指令集。在發布步驟填入映像檔的資訊清單摘要與內容 ID 之前，`published_artifact` 會保持為 `null`。

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

在執行期間，每個已掛載的租用磁碟區都會透過衍生自磁碟區名稱的環境變數公開：

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

SoraNet 是由位於用戶端與服務之間的中繼所組成的網路。它有兩種用途：對公開 SoraFS 內容進行隱私讀取，以及付費 VPN。兩者都已實作，但尚未開放。在 QUIC 傳輸通過發行資格驗證之前，用戶端與中繼都會拒絕開啟連線，而且不會退而使用直接連線。

### 隱私讀取 {#private-reads}

隱私讀取會透過入口、中間與出口三個中繼，擷取已釘選的公開 SoraFS 物件。入口中繼能看到是誰在讀取，出口中繼則能看到讀取了什麼。沒有任何單一中繼能同時看到兩者。然而，如果三個中繼互相合作，或觀察者比較兩端的時間與流量，仍然可以將讀取者與內容關聯起來。SoraNet 不保證能抵禦流量分析。

帳本會在自訂參數 `soranet_directory_v1` 中，記錄目前中繼目錄的密碼學繫結值。用戶端會依據該參數在某個已最終確認區塊上的證明來檢查目錄，然後將一小組入口中繼（稱為守衛）保留 30 天。預設使用兩個守衛。

CLI 有三個步驟：

| 命令 | 作用 |
| --- | --- |
| `iroha app sorafs private-read evidence` | 收集目錄及其最終性證明 |
| `iroha app sorafs private-read update` | 驗證該佐證資料，並更新本機目錄封存 |
| `iroha app sorafs private-read fetch` | 透過中繼讀取一個物件 |

`fetch` 接受受信任的資訊清單摘要與區段計畫。它會為資訊清單與每一組區段使用全新的迴路，與每個中繼執行經過身分驗證的混合交握，並驗證取回的位元組。一個物件最大可達 64 MiB。Rust 應用程式可以使用 `sorafs_orchestrator` crate。

從 CLI 或 SDK 直接呼叫 SoraFS 閘道時，會在存取網路之前拒絕 `soranet-strict` 與 `upload-pq-only` 政策。`RoutePlan` 只會識別候選中繼。

### 付費 VPN {#paid-vpn}

付費 VPN 透過一個中繼，將用戶端的 IP 流量傳送至公開的網際網路。該中繼就是出口。其維運人員能看到每個目的地，並能將其與用戶端的網路位址及付款關聯起來，因此這個 VPN 只能對出口之前的網路隱藏流量。

1. 用戶端從 `GET /v1/vpn/profile` 讀取公開條款，並以 `POST /v1/vpn/quotes` 請求價格。
2. 付款方使用 `OpenVpnLeaseEscrow` 鎖定租約所需的 XOR。
3. `POST /v1/vpn/sessions` 會回傳供中繼使用的票券。
4. 用戶端為其用量簽署憑單。
5. 維運人員送出 `SettleVpnLease`，以收取已使用的金額並退還其餘款項。如果維運人員未在寬限時間（預設為 15 分鐘）內結算，任何人都可以送出 `RefundExpiredVpnLease`，將全部費用退還給付款方。

帳本會顯示誰在何時向哪位維運人員支付了多少，以及總位元組數與服務時間。若要了解用來保護您自己的驗證節點網路的 VPN，請參閱[虛擬私人網路](/zh-hant/guide/security/vpn.md)。

### 中繼激勵驗證方名冊 {#relay-incentive-verifier-roster}

中繼獎勵的擷入在條件不符時一律拒絕。當 `incentives.enable` 為 true 時，`incentives.trusted_verifier_ids` 必須包含至少一個規範帳戶 ID。即使獎勵處於停用狀態，該名冊也絕不得超過 64 個項目。執行階段會將其儲存為確定性的有序集合，並在中繼啟動期間拒絕規模無效的名冊。

每個 `RelayBandwidthProofV1` 都會在固定的訊框與配置額度內解碼，且必須耗用完整的訊框。在中繼鎖定或變更其效能累計值之前，證明中的驗證者帳戶必須存在於所設定的名冊中，而且 `RelayBandwidthProofV1::verify_signature()` 必須成功。因此，不受信任的簽署者，或簽章無效或遭竄改的證明，都不會提供任何測量值，也無法產生獎勵快照。

## 資料可用性（DA） {#data-availability-da}

DA 是可用性佐證層，用於因過大、隱私敏感度過高或過於專屬特定服務，而不適合直接放入世界狀態的酬載。它會記錄確定性的承諾與擷取責任，讓驗證節點、閘道與用戶端能夠對保證提供哪些位元組，以及適用哪項政策達成一致。

DA 並不取代 Kura 或 SoraFS：

- Kura 儲存已最終確認的區塊串流與共識復原資料。
- SoraFS 儲存並提供以內容定址的位元組、CAR 酬載與資訊清單。
- DA 記錄承諾、證明政策、證明的開啟值與釘選意圖，讓這些位元組能夠排程、接受稽核，並連結回帳本狀態。

當應用程式或 Nexus 通道需要在帳本上可見的保證，確保鏈外資料仍可擷取時，請使用 DA。常見的例子包括：結算流程的通道酬載承諾、已發布內容的 SoraFS 釘選意圖、必須保留以供日後驗證的證明檔案包，以及公開狀態應為摘要而非完整酬載的應用程式構件。

### 生命週期 {#lifecycle}

| 階段 | 發生的情況 |
| --- | --- |
| 意圖 | 產生者針對某個通道、紀元與序號簽署擷入請求。節點會回傳已簽署的收據，其中包含要求產生者核准的確切釘選範圍。 |
| 承諾 | 產生者簽署該範圍。隨後會有一個區塊納入承諾記錄與釘選意圖，並由每個驗證節點檢查兩者。 |
| 儲存 | SoraFS 提供者儲存酬載，並送出各自的完成記錄。 |
| 查詢 | 用戶端以 `FindDaPinIntentByTicket`、`FindDaPinIntentByManifest`、`FindDaPinIntentByAlias` 或 `FindDaPinIntentByLaneEpochSequence` 查閱釘選意圖。 |

在網路設定自訂參數 `iroha:da_ingest_admission_policy_v1` 之前，DA 擷入會保持關閉。該參數列出可以在每個通道上發布的帳戶，以及可以發布的紀元。具有 `CanSetParameters` 的帳戶可以設定此參數。隨附的網路範本都未設定。[Taikai](#taikai) 串流則屬例外：它會為自己的准入付費。

典型的以 DA 為基礎的發布流程如下：

1. 在 WSV 之外建構或接收酬載，例如 SoraFS CAR 檔案或 Nexus 通道酬載。
2. 使用 `iroha app da submit` 或 `POST /v1/da/ingest` 傳送。第一次請求會回傳狀態為 `pending_pin_authorization` 的收據。
3. 檢查收據、簽署回傳的釘選範圍，然後附上該簽章再次傳送相同的請求。`iroha app da submit` 會執行這兩次請求。
4. 等待包含該承諾與釘選意圖的區塊。
5. 在正式啟用依賴該酬載的別名、結算證明或閘道路由之前，先查詢所產生的釘選意圖或承諾。

### 演算法模型 {#algorithmic-model}

DA 會將酬載轉換為已簽署、可防範重放並依區塊索引的承諾。其中的重要演算法都具有確定性，因此驗證節點與閘道能夠從相同的位元組重新計算出相同的摘要。

1. **將送出的酬載規範化**。Torii 接受的擷入請求包含網路 ID、`(lane_id, epoch, sequence)`、酬載位元組、壓縮中繼資料、區段大小、抹除碼設定檔、保留政策、擁有者帳戶與送出者簽章。節點會依要求解壓縮 gzip、deflate 或 Zstandard 酬載，然後驗證規範位元組長度等於 `total_size`。酬載最大為 64 MiB。
2. **驗證通道與區段參數**。該通道必須存在於 Nexus 通道目錄中。`chunk_size` 必須是 1 KiB 至 2 MiB 之間的 2 的次方，而且酬載最多可以有 1,024 個來源區段。抹除碼設定檔具有 1 至 64 個資料分片、2 至 64 個同位分片，以及最多 64 個列同位條帶。每個通道都使用 `sorafs_por_blake3` 證明方案，這是針對 BLAKE3 區段樹的可擷取性證明。
3. **套用網路政策**。節點會針對該 blob 類別，強制執行所設定的複寫與保留基準。公開中繼資料必須維持明文；僅供治理使用的中繼資料，在寫入資訊清單之前，會以節點所設定的治理中繼資料金鑰加密。
4. **分割區段並產生承諾**。規範酬載會以衍生自 `chunk_size` 的固定大小設定檔分割為區段。Torii 會計算酬載摘要、可擷取性證明的樹根，以及每個區段的承諾。資料區段帶有針對其位元組計算的 BLAKE3 承諾。
5. **加入抹除碼承諾**。區段會依 `data_shards` 組成條帶。最後一個條帶中缺少的儲存格，會在計算同位時以零填補。RS(16) 同位運算會產生列同位分片與全域同位分片；選用的 `row_parity_stripes` 則會在整個矩陣中加入欄式條帶同位。同位分片的承諾，是小端序 `u16` 符號的 BLAKE3 摘要。
6. **建構資訊清單**。`DaManifestV1` 會記錄通道、紀元、blob 類別、編解碼器、酬載摘要、區段根、區段大小、抹除碼設定檔、保留政策、租金報價、區段承諾、選用的 IPA 承諾、中繼資料與簽發時間。儲存票券具有確定性：節點會先對票券欄位為空的資訊清單範本計算雜湊，然後將該指紋寫回，作為最終的 `storage_ticket`。
7. **拒絕重放衝突**。重放鍵為 `(lane_id, epoch, sequence, manifest_fingerprint)`。指紋相同的重複項目具有冪等性。過時的序號，或序號相同但指紋不同的項目，都會遭到拒絕。
8. **發出已簽署的構件**。Torii 會計算 PDP 承諾並簽署 `DaIngestReceipt`。產生者簽署釘選範圍後，Torii 會建構 `DaCommitmentRecord` 與釘選意圖，並將兩者排入佇列以納入區塊。收據游標會依每個 `(lane_id, epoch)` 單調遞增。

區塊所帶有的是承諾記錄。一筆記錄會繫結：

- 通道、紀元與序號
- 呼叫者的 blob ID 與規範的資訊清單雜湊
- 通道證明方案
- 區段根
- PDP／證明摘要（如果存在）
- 保留類別與儲存票券
- Torii DA 確認簽章

在區塊嵌入 DA 記錄之前，區塊組裝路徑會驗證該組合：

- `(lane_id, epoch, sequence)` 在組合內必須是唯一的。
- 資訊清單雜湊與儲存票券必須為非零值，且在組合內不得重複。
- 承諾的證明方案必須符合所設定的通道政策。
- 記錄必須依規範順序排列。
- 釘選意圖會依通道、資訊清單雜湊、儲存票券、擁有者帳戶與別名衝突規則進行規範化、排序與篩選。

區塊標頭會儲存 DA 證明政策、承諾與釘選意圖的雜湊。承諾雜湊涵蓋版本、記錄數量與 Merkle 根。葉節點是以規範 Norito 編碼的 `DaCommitmentRecord` 值的雜湊。父節點會以不同的域分隔標籤對左右子節點計算雜湊，而奇數個葉節點中多出的那一個，則會原封不動地提升至下一層。

### 證明驗證 {#proof-verification}

`/v1/da/commitments/prove` 可以為區塊中的一個承諾產生證明。該證明包含承諾、區塊高度、在組合中的索引、組合雜湊、組合長度、Merkle 根與同層節點路徑。驗證時會檢查：

1. 證明中的組合雜湊與區塊標頭的 DA 承諾雜湊相符。
2. 證明中的區塊高度與所參照的區塊標頭相符。
3. 索引位於範圍內，且同層節點路徑的形狀符合該索引與組合長度的要求。
4. 證明政策與區塊標頭中的雜湊相符，且通道政策接受該承諾。
5. 從承諾葉節點開始，沿同層節點路徑逐層折疊計算，可重建出所提供的根。
6. 版本、組合長度與根一起計算所得的雜湊，等於區塊標頭中的 DA 承諾雜湊。

這證明某個特定的可用性承諾已納入某個特定的區塊酬載，但不能證明每個複本都在線上。即時的可擷取性需另外透過 SoraFS 提供者擷取與可擷取性證明檢查來確認。

### 與共識的互動 {#consensus-interaction}

共識對區塊有自己的資料可用性規則，與本頁所述的 DA 記錄各自獨立。驗證節點只有在持有完整的區塊本體之後才會對區塊投票，而簽署憑證的節點會將該本體提供給任何缺少它的節點。沒有任何設定可以關閉此機制。請參閱[資料可用性與酬載復原](/zh-hant/blockchain/consensus.md#data-availability-and-payload-recovery)。

### 維運人員注意事項 {#operator-notes}

若要探索路由，請從節點的 OpenAPI 文件開始：

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

目前的 DA 查詢名稱請參閱[查詢參考](/zh-hant/reference/queries.md#nexus-data-availability-and-packages)；應用程式層級的 `[nexus.da]` 擷入、取樣、稽核與復原界限，以及本機的 Sumeragi 區塊與佇列限制，請參閱[對等節點設定範本](/zh-hant/reference/peer-config/)。

## SoraFS {#sorafs}

SoraFS 是去中心化、以內容定址的儲存網路。它會將位元組封裝為確定性的區段、CAR 封存檔，以及繫結內容根、區段分割設定檔、釘選政策與治理鑑證的 Norito 資訊清單。儲存提供者會公告容量與內容可用性，而閘道則在提供內容之前，驗證資訊清單與區段承諾。

SoraFS 的典型用途包括靜態應用程式資產、文件建置成果、區域（zone）檔案包、模型或構件的參照，以及治理佐證檔案包。Iroha 資料模型提供 SoraFS 閘道事件，以及用於解析提供者擁有權的 [`FindSorafsProviderOwner`](/zh-hant/reference/queries.md#nexus-data-availability-and-packages) 查詢。

### Taira 測試網設定檔 {#taira-testnet-profile}

Taira 是規範的公開 SoraFS 測試網。其簽入的驗證節點設定檔使用鏈 `fc56984b-2be7-431d-840e-21514d1883f0` 與鏈判別值 `369`。`NetworkId` 衍生自已簽署的創世區塊，因此重設 Taira 可能會使其改變，而鏈標籤則保持不變。切勿從鏈 UUID 衍生該值。請讀取端點所提供的值：

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

在簽署任何內容之前，請將其與受信任的部署設定檔中的值進行比較。Taira 實際生效的 SoraFS 設定為：

- 閘道基底 URL：`https://taira.sora.org`
- 釘選用的 Torii URL：`https://taira-validator-1.sora.org` 到 `https://taira-validator-4.sora.org`
- 探索能力：`torii_gateway`、`chunk_range_fetch` 與 `potr_mldsa`
- 隔離的內容來源：`https://{cid}.sorafs.taira.sora.org/{path}`
- 公開釘選政策：免許可並以費用管制，且 `require_council_signatures = false`

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

三個頂層閘道值以及 `[sorafs.repair]` 與 `[sorafs.gc]` 表格都是繼承而來的預設值；摘錄中的其他所有值則在 Taira 簽入的設定檔中明確指定。每個受服務的請求都必須攜帶資訊清單封套、通過提供者准入，並使用已公告的能力。

Taira 驗證節點已停用內嵌的 SoraFS 儲存、修復與垃圾回收功能。為其設定的容量仍屬於驗證節點磁碟預算檢查的一部分；這並不表示該驗證節點是儲存提供者。測試之前，請使用 `GET /v1/sorafs/storage/peers?limit=4` 讀取目前設定的閘道與釘選目的地。

Taira 的結構描述設定同時接受 `live` 與 `taira` CID 主機後綴鍵。公開測試網的資訊清單、來源檢查與瀏覽器測試應使用 `sorafs.taira.sora.org`，使其來源明顯與 Taira 繫結；請勿因為系統接受 `live` 鍵，就將其視為建議在看似正式環境的來源下發布測試網內容。其他部署必須使用自己的網路身分、治理金鑰、釘選端點，以及容量／修復政策。

### 公開本機 CID 與網站閘道 {#public-local-cid-and-site-gateways}

即使未建置選用的應用程式 API，每個啟用 SoraFS 的 Torii 節點仍會掛載以下匿名的公開路由：

| 方法與端點 | 用途 |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | 回傳由規範請求主機所選定的資訊清單 |
| `GET /v1/sorafs/cid/{cid}` | 回傳單一 CID 的有界本機資訊清單中繼資料與檔案項目 |
| `GET /sorafs/cid/{cid}` | 提供單一本機以內容定址之網站的根文件 |
| `GET /sorafs/cid/{cid}/{*path}` | 提供該 CID 之下的單一正規化路徑，或單一有界的位元組範圍 |

這些路由絕不接受 `x-sorafs-stream-token` 或 `x-sorafs-token-id`。只要出現其中任一標頭，就屬於錯誤的請求。節點具權威性的本機儲存區中已存在的規範資訊清單，即為公開讀取的能力依據；快取未命中並不授權從遠端提供者載入內容。受保護的提供者 CAR 與區段路由，仍是另外需要身分驗證的協定介面。

在讀取位元組之前，Torii 會驗證本機資訊清單的規範編碼、語意限制、摘要與根 CID。接著，它會要求具備權威性的本機提供者身分、治理准入，以及針對資訊清單、CID 與提供者的受治理合規檢查與下架檢查。閘道的速率與封鎖政策使用實際的用戶端位址，並且只透過已設定的受信任代理伺服器採納轉送的位址。如果缺少政策、合規、下架、身分或准入狀態，則一律拒絕。

每個請求都會持有一個端對端的公開閘道許可；整個處理程序的上限為 64 個並行讀取，超出的請求會回傳 `503 Service Unavailable` 與 `Retry-After: 1`。資訊清單回應的上限為 16 MiB，檔案清單預設為 50 個項目，最多回傳 500 個，而完整檔案或單一位元組範圍的上限為 8 MiB。查詢剖析取決於建置版本。隨附發行的 `app_api` 建置版本接受解碼後的無號 32 位元 `limit`、忽略其他查詢鍵、在 `limit` 重複出現時採用最後一個，並將數值限制在 `1..=500` 之內。不含 `app_api` 的最小功能建置版本，則只接受一個規範的 `limit=1..500` 配對，並拒絕未知、重複、百分比編碼或不符規範的形式。若要取得可跨建置版本通用的行為，請恰好傳送一個 `limit=<1..500>` 配對。在兩種建置版本中，CID、主機、路徑與範圍標頭都維持規範且為單一值。HTML、CSS、JavaScript、SVG、XML、PDF 或 Wasm 等主動式內容，只會從所設定、衍生自 CID 的隔離來源提供（或重新導向至該來源），以防止共用的路徑閘道來源執行不受信任的內容。

### 內容審核質疑 {#moderation-challenges}

SoraFS 內容審核中質疑的經濟機制屬於共識狀態。作用中的政策會指明治理投票資產，以及用於託管與罰沒的治理帳戶。每項質疑都需要恰好 150 單位的該資產；提出質疑時，會以原子方式將押金移入託管。如果質疑識別碼重複、同一帳戶提出第二項質疑，或重複使用佐證摘要，案件會加以拒絕，且不會變更餘額或質疑計數器。案件一經開啟，其完整的政策快照即為出資與結算的依據。之後的治理設定修訂版或作用中政策修訂版，都無法變更該案件的資產、保管帳戶、押金、罰沒或寬限期。

質疑的提出期限與裁決期限各不相同。提出期限截止後，治理程序恰好有 24 小時可以接受或駁回待處理的質疑。待處理的質疑只會在該裁決期限之前阻擋選票揭示：

- 接受的質疑會停止案件，並退還全部押金；
- 駁回的質疑會讓案件繼續進行，將押金的 25% 傳送至罰沒接收帳戶（依投票資產的精確度向下捨入），並退還其餘部分；以及
- 未裁決的質疑會在寬限期之後到期，採取放行原則（fail open），並退還全部押金。

對於已經到期的質疑，`ExpireSorafsModerationChallenge` 是免許可且冪等的。案件的最終確認也會執行相同的到期結算作為後備，因此即使維護程式（keeper）缺席，也不會讓資金一直遭到鎖定，或讓揭示持續受阻。每次結算都是原子的：如果任何退款分支或罰沒分支失敗，整個結算都會回復。

每項待處理的質疑，都會計入其確切資產與託管組合餘額的負債總額。一般移轉、銷毀、批次移動與其他協定保管的釋放（包括重疊的 SCCP 路由），都必須讓該合併準備金維持足額支應。只有該質疑具型別的退款與罰沒結算，才能動用其本金。只要目前或歷史的審核狀態仍需要帳戶與資產定義來驗證或結算保管，即使在作用中政策輪替之後，它們也會繼續保留。

### 發布並驗證完成狀態 {#publish-and-verify-completion}

對於付費且自動核准的釘選，請使用部署範例，並搭配明確設定 `sorafs.gateway.require_manifest_envelope = false` 的閘道。付款、准入、能力、合規與最終性檢查仍然適用。

預設的 `require_manifest_envelope = true` 要求提供封套，且其確切摘要必須已由成功的 `ApprovePinManifest` 記錄。原生核准會驗證所設定的作用中理事會名冊與法定人數。本機內容驗證並不能取代理事會核准。

`sorafs_manifest_builder` 中的 `--manifest-signatures-out=PATH`，需要透過 `--council-signing-key-file=PATH` 提供只有擁有者可以讀取的執行期間種子檔案（32 個原始 Ed25519 位元組）。它會簽署最終的規範資訊清單摘要，並與未簽署資訊清單上的內嵌簽章分開。請為閘道請求保留完全相同的已核准 JSON 位元組。經過身分驗證的軟體保管不需要 HSM；但僅有所產生的簽章，並不代表已獲核准。

從協調器 crate 建置發布工具，並使用目標網路的用戶端設定：

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

檢查點是透過另行驗證身分的管道取得的規範 `SumeragiFinalityCheckpoint`。其衍生自創世區塊的 `network_id` 必須與用戶端設定相符。由不受信任的發布端點回傳的檢查點並不是信任錨點。檢查點必須指名在發布聲明之前提交的區塊，而且最多只能落後 256 個驗證節點紀元。`/v1/sorafs/publish/proof` 只會將證明回傳給簽署該聲明的帳戶，因此發布者不需要全帳本的讀取權限，但需要網路所要求的釘選權限與費用餘額。精簡檢查點會保留已簽署的創世區塊、選定的初始名冊、已認證的頂端區塊，以及最多兩個前置決定；驗證時會檢查內嵌的 Commit 憑證與所設定的 `chain`。

`deploy` 會驗證以挑戰值產生的指派與完成原生聲明、暫存有大小上限的來源區段、等待所有獲指派的原生完成記錄，並驗證每個已封裝之閘道資產的摘要與長度。它會在輸出目錄中保留指派證明、完成證明與已驗證的後續檢查點。僅有已送出的交易、HTTP 成功回應或資訊清單查詢，並不能確立發布已經完成。發布的期限預設為十分鐘；`--client-deadline-secs` 接受 60 至 86,400 秒。除非您選擇其他到期時間，否則所產生的資訊清單會在建立 48 小時後到期。之後的離線儲存不會更新該到期時間。較低階的 `car pack`、`manifest build` 與 `manifest submit` 命令會產生構件或送出註冊，但不會執行這項完整驗證。

使用 `--name=site` 時，輸出目錄包含 `site.car`、`site.plan.json` 與 `site.manifest.to`。證明檔案為 `publication.assigned.proof.to` 與 `publication.completed.proof.to`，各自位於對應的 `.assertion.to` 檔案旁。在命令完成之前，請勿變更來源目錄，因為 `deploy` 在暫存區段時會再次讀取該目錄。

離線的 `sorafs_cli manifest build` 需要 `--pin-retention-epoch=UNIX_SECS`；`iroha app sorafs toolkit pack` 則需要 `--retention-epoch=UNIX_SECS`。請提供一個正數的絕對 Unix 到期時間，且必須晚於預計完成最終確認的註冊時間再加上完整的擷入 SLA。這些命令不會讀取時鐘，因此能保持輸出的確定性。

### 提供者啟動與復原 {#provider-bootstrap-and-recovery}

初始准入由已簽署的創世區塊透過 `InitializeSorafsProviderAdmissionV1` 驗證，該指令會將與網路無關的提供者資料繫結至實際的網路。後續的准入、續期與撤銷則使用原生的議會治理。本機公告或維運人員設定並不授予准入。提供者還需要受治理的容量、已備妥資金的準備金、目前的擁有者與完成政策，以及完成指派的權限。

標準的常駐程式支援經過身分驗證的軟體保管。請以 `sorafs.storage.provider_ingest_runtime.native_completion_credential` 選用此方式，其值為只有擁有者可以讀取之私鑰檔案的絕對路徑，且必須與所設定的公開繫結及原生提供者擁有者相符。驗證節點共識，以及 `proof_outcome`、`repair`、`reserve` 與 `orderbook` 交易角色，應各自使用獨立的認證資訊；它們的繫結接受 `software_credential`。檔案系統檢查點可在處理程序當機時保持持久性，並排除並行寫入者。復原時仍會驗證已最終確認之帳本重放的真實性；軟體檔案不提供硬體防回復封印。

發布者的上傳使用 `/v1/sorafs/publish/source`，並會一直暫存於提供服務的索引之外，直到一般擷入程序驗證完整的 CAR 與承諾為止。選用的 `native_source_origins` 可讓獲指派的對等節點透過 `/v1/sorafs/provider/source`，每次擷取一個已驗證的區段。修復則使用獨立的 `sorafs.repair.source` 設定與 `/v1/sorafs/repair/source`，後者需要目前有效且已獲授權的修復租約。這兩條來源路徑在讀取酬載之前與之後，都會強制檢查目前的准入、權限、確切的原生指派或租約，以及已最終確認的祖先關係。正式環境的來源使用 HTTPS；明文 HTTP 僅限本機網路中明確指定的數字回送位址。

選用的 `[sorafs.repair.recovery]` 設定，可讓 `iroha3d` 在帳本認證修復失敗或升級處理之後，為清單中列出的原始複本發出替代複本的工單。請使用具有 `CanIssueSorafsReplicationOrder` 的獨立帳戶。在其私有日誌保持完整的情況下，此簽發者對每個複本最多只會嘗試送出一次。結果不確定時，請人工審查。發出工單並不表示已確認擷入成功。

若要自動替換，修復報告及其帳本送出時間，都必須晚於原始複本完成時的那一秒。更早或同一秒的報告，請人工審查。簽發者會檢查備用提供者目前經認證的准入，以及至少一個仍持有完整複本的提供者。復原期間，接收者會針對每個曾提供中繼資料或已驗證區段的對等節點（包括備援對等節點）重新檢查授權。

重新啟動時，缺失或損毀的酬載會保留已驗證真實性的資訊清單中繼資料，但仍無法用於擷取與證明。原生修復只有在重建並驗證酬載承諾之後，才會解除隔離。垃圾回收遵循已最終確認的保留授權依據；易變的近期存取記錄並不構成保留授權。接受串流權杖的閘道必須記錄其准入的每個請求。為此，閘道還需要已設定的原子配額、定序器與信譽執行階段提供者。僅有原生軟體簽署者，並不能滿足這些要求。

### 打包、建置與送出 {#pack-build-and-submit}

下列變更範例使用 Taira 的釘選端點、最低複寫數與治理政策。將 `TAIRA_NETWORK_ID` 設為您在 [Taira 測試網設定檔](#taira-testnet-profile)中檢查過的身分。使用有資金的測試網帳戶，以及只有擁有者可以讀取的拋棄式金鑰檔案。Taira 接受沒有理事會簽章的免許可釘選，但仍會收取受治理的費用。

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

保留紀元必須超過 24 小時的擷入時段，否則帳本會拒絕釘選。此範例將內容保留兩天。

`manifest submit` 需要 `/v1/sorafs/pin/register`。如果目標節點沒有提供此路由，命令就會失敗。

### 驗證與擷取 {#verify-and-fetch}

Torii 會使用經認證的帳本狀態與目前的提供者公告，在線上解析 `/routing/v1/providers/{cid}` 與 `/routing/v1/peers/{peer_id}`。回應帶有 `Cache-Control: no-store`。每次都請重新請求路由。

受保護的擷取元組因提供者而異。請從 Taira 的提供者目錄取得其提供者 ID 與所公告的基底 URL，並透過該提供者的准入流程取得閘道金鑰與串流權杖。這些值並不是驗證節點的儲存設定。簽入的 Taira 驗證節點已停用內嵌儲存，因此請勿以驗證節點的釘選 URL 取代提供者 URL。

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

當封存包含一個以上的檔案時，`proof verify` 需要以 `--payload` 指定原始的來源目錄。

### 可擷取性證明檢查 {#proof-of-retrievability-checks}

維運人員可以檢查、匯出與回報可擷取性證明的結果。挑戰由網路的證明管線排程；CLI 則呈現其結果。

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

SoraDNS 是供 SORA 服務與內容使用的確定性命名層。它會將名稱正規化、將解析器目錄的更新錨定於 Iroha，並透過 SoraFS 散布已簽署的區域（zone）檔案包或解析器檔案包。解析器與閘道在信任探索中繼資料之前，會先驗證解析器鑑證文件。

對於瀏覽器存取，SoraDNS 會從已註冊的 FQDN 衍生閘道主機。已註冊的自訂主機仍是規範的應用程式來源，而已部署的閘道設定檔則會為該來源公開瀏覽器路由與 Torii 備援路由。

### 主機名稱形式 {#host-forms}

| 形式 | 範例 | 用途 |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| 自訂來源 | `https://<fqdn>/<path>` | 記錄於資訊清單與發行說明中的規範應用程式 URL |
| Taira 瀏覽器閘道 | `https://<fqdn>.mon.taira.sora.net/<path>` | 作用中別名的公開瀏覽器閘道 |
| Torii 備援路徑 | `https://taira.sora.org/soradns/<fqdn>/<path>` | 作用中別名的 Torii 偵錯與備援路由 |
| 規範雜湊閘道 | `<base32(blake3(name))>.gw.sora.id` | 確定性的閘道身分與 GAR 驗證 |

`/soradns/<alias>/...` 備援路徑並不是建議使用的公開 URL。工具、應用程式資訊清單與前端設定應優先使用自訂主機本身。如果別名在 Taira 上未啟用，瀏覽器閘道或備援路徑可能會回傳 `404`，或在應用程式路由開始之前就發生 TLS 失敗。

### 衍生閘道主機 {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

GAR 酬載應涵蓋規範雜湊主機、規範萬用字元，以及所選的易讀主機。

### 擷取解析器目錄快照 {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

建置者金鑰與預期的根是您的信任錨點。請從已發布的治理決定中取得，而不是從您要檢查的節點取得。

如果解析器的鑑證文件缺失、已到期、未簽署，或未錨定於最新的目錄 Merkle 根，閘道應拒絕該解析器。在尚未發布任何解析器目錄的網路上，即使該路由已啟用，`/v1/soradns/directory/latest` 仍可能回傳 `404`。

使用內建執行器時，發布目錄、管理發行簽署者與撤銷解析器的指令只能在創世區塊中執行。需要在之後變更目錄的網路，必須安裝會接受這些指令的執行器。

### 公開 DNS 委派 {#public-dns-delegation}

SoraDNS 的主機衍生並不能取代一般的網際網路 DNS 委派。如果公開的 DNS 名稱應指向 SoraDNS 閘道：

- 對於子網域，請發布指向所選易讀主機的 CNAME
- 對於頂點（apex）名稱，請使用 ALIAS/ANAME，或指向閘道任播 IP 的 A/AAAA 記錄
- 將規範雜湊主機保留在 SoraDNS 閘道網域之下，供 GAR 檢查使用

## 內容代管 {#content-hosting}

內容代管會將小型靜態檔案包儲存在帳本上，並由 Torii 提供其中的檔案。適用於每個節點都應持有的小型頁面或文件集。任何更大的內容請使用 [SoraFS](#sorafs)。檔案包是 tar 封存檔，預設最大 1 MiB 且最多 128 個檔案，其 ID 則是該封存檔的 BLAKE2b 雜湊。

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

回應帶有 `ETag` 並支援位元組範圍。資訊清單會設定快取規則以及誰可以讀取：所有人、某個角色的持有者，或某個 UAID 背後的帳戶。

使用內建執行器時，在治理程序啟用新增項目 `iroha.permission.content_publish.v1` 之前，`PublishContentBundle` 只能在創世區塊中執行。啟用之後，帳戶還需要直接獲授予 `CanPublishContentBundle`。請參閱[治理與執行階段升級](/zh-hant/blockchain/governance.md)。

## Kaigi {#kaigi}

Kaigi 負責保存通話的帳本端資訊：由誰主持、誰可以加入、誰是成員，以及使用了多少服務。帳本、驗證節點與 Torii 都不傳輸音訊或視訊，因此應用程式需自備媒體傳輸。透過 SoraNet 中繼的加密媒體路由，因與 [SoraNet](#soranet) 相同的原因而尚未開放。

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

通話使用兩種房間政策之一。需驗證身分的房間為預設，每個成員都需要主持人的邀請。在公開房間中，參與者以自己的簽章加入。一場通話同時最多有 4,096 名成員，且最長持續 24 小時。

通話還有隱私模式。`Transparent` 不需要證明。`ZkRosterV1` 要求每個動作都附上零知識證明。這兩種模式都不會隱藏是誰在何時簽署了交易。

治理程序啟用新增項目 `iroha.kaigi.sessions.v1` 之後，成員就可以為通話付費：

1. 主持人使用 `SetKaigiTariffV1` 設定單一的每分鐘價格與請款時段。通話期間無法變更價格。
2. 成員使用 `FundKaigiUsageV1` 存入資金。存款就是該成員可能損失的上限。
3. 在通話期間，成員為其所獲得的服務簽署憑單。
4. 主持人以 `ClaimKaigiUsageV1` 送出最新的憑單。
5. 其餘款項以 `RefundKaigiUsageV1` 退還給成員。

如果沒有這個新增項目，主持人可以使用 `RecordKaigiUsage` 記錄用量，但不會移動任何資金。若要建置用戶端，請參閱[在 JavaScript 應用程式中整合 Kaigi 授權](/zh-hant/guide/tutorials/kaigi.md)。

## Taikai {#taikai}

Taikai 以已簽署的媒體片段發布直播節目，供觀眾檢查。任何人都可以開啟串流。發布者以一般的付費交易支付費用，而該交易的雜湊即用來識別串流。

1. `iroha app taikai open-stream` 送出開啟交易。
2. 編碼器將 CMAF 片段（即短小的視訊或音訊片段）寫入目錄。
3. `iroha app taikai ingest watch` 將每個片段封裝為 CAR 封存檔與已簽署的封套，然後透過 `/v1/da/ingest` 傳送。
4. 觀眾在播放片段之前，會檢查發布者的簽章、資訊清單與封存檔。

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` 會封裝單一片段。`published` 收據可確認接收的節點已儲存該片段，但不能證明其他提供者持有副本。[片段封套規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md)定義了各種格式。

## FHE 與 UAID {#fhe-and-uaid}

通用帳戶 ID（UAID）會將一個帳戶連結至其識別碼宣告，以及其在每個資料空間中的權利。完全同態加密（FHE）讓服務能夠對加密的值進行運算。此發行版本已實作 UAID，但不提供 FHE：可用的 BFV 加密設定檔並不安全，因此除了 Taira 測試網以外，每個網路都會拒絕 FHE 狀態、政策與工作。Taira 只有在使用公開的測試金鑰時才會接受。由於任何人都能解密，因此 Taira FHE 只能用於合成資料。

### 通用帳戶 ID {#universal-account-ids}

帳戶可以宣告電話號碼或電子郵件地址，而不必將該值寫入帳本。政策擁有者將正規化後的值傳送至節點，節點衍生 `OpaqueAccountId` 並簽署收據，再由 `ClaimIdentifier` 將該收據與目標帳戶的 UAID 繫結。擁有者與節點都會看到該值。步驟與信任模型請參閱 [RAM-LFE](/zh-hant/blockchain/ram-lfe.md)。

UAID 是圍繞該流程的身分與權能錨點。在資料模型中，`UniversalAccountId` 以雜湊為基礎，顯示為 `uaid:<hash>`，其中包含 64 個小寫十六進位數字。剖析器只接受此形式。`Account` 與 `NewAccount` 包含選用的 `uaid` 與 `opaque_ids` 欄位。執行階段註冊會強制執行 UAID 與帳戶之間的一對一索引，拒絕重複或衝突的不透明識別碼，並拒絕沒有 UAID 的不透明識別碼。每當 UAID 的帳戶繫結變更時，執行階段都會為該 UAID 重建空間目錄的資料空間繫結。

空間目錄資訊清單會將權能附加至 UAID。`AssetPermissionManifest` 會指明 UAID、資料空間、啟用紀元與選用的到期紀元，以及依資料空間、程式、方法、資產與 AMX 角色限定範圍的有序允許／拒絕項目。評估採取拒絕優先：第一個相符的拒絕項目會拒絕請求；否則，會以最後一個相符的允許候選項目檢查任何金額限制。使用 `iroha app space-directory manifest` 發布、使其到期與撤銷這些資訊清單。簽署者需要下列其中一項權限：

| 權限 | 範圍 |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | 單一資料空間中的所有資訊清單 |
| `CanPublishSpaceDirectoryManifestForUaid` | 單一資料空間中的單一 UAID |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | 單一資料空間中繫結至某個別名網域的帳戶 |

### 加密的服務狀態 {#encrypted-service-state}

Soracloud 服務狀態接受明文值，以及用戶端在送出之前已加密的值。以下結構描述用於說明 FHE 工作負載。您可以在本機建構並驗證這些內容，並在上述限制範圍內於 Taira 上使用：

| 結構描述 | 控制的內容 |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SoraStateBindingV1` 搭配 `FheCiphertext` | 宣告某個狀態鍵前綴之下的值為 FHE 密文。 |
| `FheParamSetV1` | 指明方案、後端、模數鏈、多項式次數、槽位數、安全性目標、生命週期與參數摘要。 |
| `FheExecutionPolicyV1` | 限制密文大小、明文大小、輸入／輸出數量、乘法深度、旋轉次數、自舉（bootstrap）次數與捨入模式。 |
| `FheGovernanceBundleV1` | 將一組參數集與一項執行政策配對，供准入驗證使用。 |
| `FheJobSpecV1` | 描述對密文狀態鍵與承諾執行的確定性 `Add`、`Multiply`、`RotateLeft` 或 `Bootstrap` 工作。 |
| `CiphertextQuerySpecV1` | 依服務、繫結、鍵前綴、結果上限、中繼資料層級與選用的納入證明，查詢僅含密文的狀態。 |
| `DecryptionRequestV1` | 依解密授權政策，請求揭露單一密文承諾。 |

`FheJobSpecV1::validate_for_execution` 會在准入之前，檢查工作、執行政策與參數集是否一致。它也會強制執行各項操作專屬的規則：加法與乘法至少需要兩個輸入，旋轉與自舉則恰好需要一個輸入，而所請求的深度、旋轉次數、自舉次數、輸入數量、酬載位元組數與確定性的輸出大小，都必須維持在政策界限之內。密文查詢結果不得回傳明文資料列。

UAID 並不是密文，也不是 FHE 政策本身。它是穩定的帳戶權能錨點，用來尋找授權某個服務或資料空間流程的帳戶、不透明識別碼宣告與空間目錄繫結。FHE 結構描述則透過參數集、執行政策、密文承諾與解密授權政策，另行規範加密酬載的准入與執行。

相關的 Torii 介面包括：

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

結構描述中明確界定了公開中繼資料的範圍：UAID 繫結、不透明識別碼記錄、資訊清單生命週期、狀態鍵摘要、密文大小、密文承諾、政策名稱、參數集版本、工作操作、輸出狀態鍵，以及揭露請求中繼資料，都可能是可見的。識別碼明文、解密後的狀態、模型輸入與輸出，以及 FHE 機密金鑰，則不在這些公開查詢記錄之中。

## 維運檢查清單 {#operational-checklist}

- 在目標 Torii 節點上，使用 `/openapi.json` 確認自動產生的服務系列，並直接探測公開的本機 SoraFS CID 路由與 well-known 路由。
- 將 Soracloud 部署資訊清單、SoraFS 資訊清單、SoraDNS 解析器目錄記錄、SoraNet 中繼目錄記錄，以及 DA 釘選意圖或可用性承諾，視為對治理敏感的構件。
- 在同一個網路中，所有驗證節點都應一致使用相同的 SORA Nexus 設定檔。
- 將 Inrou 根磁碟區與資料磁碟區保存在資訊清單中，而不要依賴臨時的節點本機路徑。
- 在正式啟用內容別名之前，先使用 SoraFS 證明驗證。
- 監控 Sumeragi 本體狀態與缺少酬載的復原情況、SoraFS 閘道拒絕、SoraDNS RAD 新鮮度，以及 Soracloud 推出的健康狀況。
- 若要使用公開測試網，請採用 Taira 設定檔，並從[連線至 SORA Nexus 資料空間](/zh-hant/get-started/sora-nexus-dataspaces.md)開始。

另請參閱：

- [Torii 端點](/zh-hant/reference/torii-endpoints.md)
- [資料事件篩選器](/zh-hant/blockchain/filters.md#data-event-filters)
- [查詢參考](/zh-hant/reference/queries.md#nexus-data-availability-and-packages)
- [固定提交中的規範 Taira 驗證節點設定](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
