---
translation_locale: zh-hant
translation_source: /get-started/atomic-private-settlement.md
translation_source_hash: 9202bd60de6f2281a4456914306b234cebfce31601a6c5f543ea273d9a278d01
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 執行跨資料空間的原子隱私結算 {#run-atomic-private-cross-dataspace-settlement}

`AtomicPrivateSettlementV1` 會協調 2 到 255 個 SORA Nexus 資料空間，每個資料空間各有一個機密結算分支，並以一筆全域狀態交易完成所有結算分支。組合若遭拒絕、到期或中止，則不會套用任何結算分支。透明的 Native AMX DvP/PvP 仍是另一條獨立的協定路徑。

本頁說明此協定會將哪些內容保密、如何設定所需的鏈上政策與節點限制，並帶您追蹤一個結算組合從證明到收據的完整過程。

::: warning 尚不具備正式環境資格
每個節點都已編譯內建此協定，沒有節點層級的開關。在治理程序為各資料空間啟用結算池之前，此協定不會有任何作用。它尚未通過獨立的密碼學審查，也不具備正式環境資格。請勿用於真實的 CBDC 價值。
:::

## 協定所隱藏的內容 {#what-the-protocol-hides}

每個結算分支都使用固定為兩個輸入、三個輸出的隱私票據證明。委員會的驗證節點會驗證該證明與不透明的狀態轉換；它們不會收到明文的當事方、資產、金額、備註或業務結果。經授權的本機稽核者會解密經過填補的稽核膠囊、檢查其中內容，並簽署一份限定用途的核准。預設政策只需要受治理的稽核者集合提供一份核准。

公開的承載交易與收據會刻意揭露：

- 網路識別碼與組合識別碼
- 參與的資料空間路由與參與者數量
- 時間與到期高度
- 穩定的不透明結算池識別碼、根、作廢符、承諾，以及固定的密文槽位
- 委員會的授權主體，以及精確的 3-of-4 可用性憑證、Prepare 憑證與 Commit 憑證
- 各結算池稽核政策的摘要，以及對應的金鑰紀元與啟用高度
- 贊助者、公開網路費用、對償還條款的承諾，以及終結狀態

這提供的是內容機密性，而不是流量匿名性。時間、參與者數量、資料空間身分與穩定結算池的活動仍然是公開的。如果某個資料空間只承載一種 CBDC，即使沒有公布任何明確的資產識別碼，也可能從路由推斷出該資產。

各方可以讀取的內容：

| 讀取者 | 可見內容 |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| 任何能讀取帳本的人 | 上述公開清單 |
| 某結算分支委員會的四個驗證節點 | 該結算分支的證明、加密膠囊、不透明的狀態變更，以及稽核核准 |
| 該結算分支政策中指名的稽核者 | 該結算分支解密後的當事方、資產、金額與備註，不含其他結算分支 |
| 建立組合的錢包 | 證明其所控制的每個結算分支所需的一切內容 |

### 由一般帳戶出資時會公開 {#funding-from-ordinary-accounts-is-public}

組合的本金可以取自一般帳戶餘額，而不使用隱私票據。每位付款方都會簽署託管鎖定，而註冊交易與完成交易會帶有完整的撥付計畫。在此模式下，付款本身是公開的：每筆移轉的付款方、接收者、資產、金額與時間都會記錄在帳本上。即使組合之後中止，註冊時也已經公開這些資訊。只有資產與資料空間及結算池之間的對應關係，以及池內的費用、償還與找零數值，仍會保密。

每個組合還受到另外兩項限制：

- 在完成結算之前，贊助者隨時可以中止，即使 Commit 憑證已經存在也一樣。請勿接受可能與交易對手串通的贊助者。
- 結算池無法將價值移出至一般帳戶餘額。結算池的供應量在治理程序啟用該池時即已設定。

## 部署要求 {#deployment-requirements}

結算組合之前，維運人員需要備妥以下所有項目：

1. 每個參與的資料空間都恰好有四個驗證節點，並各自具有不同的 BLS 共識金鑰與持有證明
2. 每條參與路由各有一筆已提交的通道記錄，並依組合指定的高度解析
3. 每個資料空間各有一個受治理的機密結算池，並以 `ActivatePrivateSettlementPoolV1` 啟用
4. 結算池所使用的隱私票據證明實作，且已獲提交至鏈上的隱私政策許可
5. 至少一份受治理的本機 `PrivateSettlementAuditPolicyV1`，其中包含各自獨立的稽核者簽署金鑰與混合加密金鑰、金鑰紀元、有效高度範圍、膠囊填補類別，以及核准門檻
6. 足以涵蓋受治理保留期的私密附屬資料儲存空間
7. 一個中立的贊助者帳戶，負責送出註冊交易與完成交易，並支付其網路費用

稽核者也可以營運驗證節點，但共識金鑰、稽核者簽署金鑰與稽核者加密金鑰必須各自獨立。已停用的解密金鑰應在法規要求的保留期內持續保留，或在停用之前，先對膠囊重新包覆進行治理與測試。

四個驗證節點的授權依據錨定於狀態，而不是由用戶端提供。在資訊清單的 `authority_context_height`，每個驗證節點都會從共識狀態解析出完全相符且有順序的通道／資料空間名冊，以及作用中的通道世代，要求解析出的高度相符，並驗證四個 BLS 金鑰與持有證明。上傳、Prepare 與最終收據准入都使用同一個歷史授權依據。

啟用或輪替結算池需要 `CanEnactGovernance` 權限。兩者都不能在創世區塊中執行，因為路由是依前一個區塊解析的。

## 設定鏈上政策 {#set-the-chain-policy}

准入限制屬於鏈上狀態，而不是節點設定。這些限制存放在自訂參數 `private_settlement_policy_v1` 中。如果該參數不存在，每個節點都會使用下列內建的 V1 限制：

| 限制 | 內建值 | 意義 |
| -------------------------- | -------------- | ----------------------------------------------------- |
| `max_participants` | 255 | 單一組合的結算分支數上限 |
| `max_expiry_blocks` | 7,200 | 從組合的情境高度到其到期高度的最大跨度 |
| `audit_timeout_blocks` | 1,200 | 稽核核准可用的區塊數 |
| `prepare_timeout_blocks` | 1,200 | Prepare 可用的區塊數 |
| `commit_timeout_blocks` | 1,200 | Commit 可用的區塊數 |
| `capsule_padding_classes` | `0b1111` | 允許的膠囊大小：4、16、64 與 256 KiB |
| `max_proof_bytes` | 8 MiB | 證明的大小上限 |
| `max_capsule_bytes` | 1 MiB | 編碼後完整稽核膠囊的大小上限 |
| `max_carrier_bytes` | 4 MiB | 由贊助者簽署的完整交易的大小上限 |
| `sidecar_retention_blocks` | 1,000,000 | 驗證節點保留加密資料的區塊數 |
| `min_auditor_approvals` | 1 | 稽核政策可使用的最低核准門檻 |

治理程序透過 `SetParameter` 變更限制。在排定的高度之前，目前的限制持續有效，而該高度必須晚於目前限制所允許的最後到期高度。已註冊的組合仍可依照開始時的限制完成結算或中止。

`max_capsule_bytes` 限制整個 `PrivateSettlementAuditCapsuleV1` 的規範 Norito 編碼大小：包括 AAD、nonce、密文、向量框架、稽核者身分，以及每一列已包覆的 DEK。它並不是只針對密文的限制。`max_carrier_bytes` 限制由贊助者簽署的完整規範交易，而不只是已認證的組合。一般的網路交易限制仍作為獨立的上限適用。

每份稽核政策都固定使用一個填補類別。錢包會將該政策下的每個膠囊填補到相同大小，因此膠囊大小不會隨金額或備註而改變。如果結算分支的稽核資料超出該類別的容量，該結算分支會在錢包預留任何票據之前遭到拒絕。

## 設定節點容量 {#set-node-capacity}

`[nexus.atomic_private_settlement]` 只包含本機儲存與請求限制。這些設定不會改變鏈所接受的內容：

```toml
[nexus.atomic_private_settlement]
sidecar_max_records = 256
sidecar_max_total_bytes = 3221225472
sidecar_max_unbound_records_per_sponsor = 32
sidecar_max_unbound_bytes_per_sponsor = 402653184
max_inflight_requests = 32
max_inflight_requests_per_account = 8
```

以下是預設值，並非效能建議。兩個針對單一贊助者的值，限定一個贊助者在 Prepare 憑證產生之前可以持有的記錄。`max_inflight_requests` 會分別套用於贊助者請求、驗證節點與稽核者請求，以及公開狀態讀取。達到限制的節點會回應 `503 private_settlement_overloaded`；若是單一帳戶過於忙碌，則回應 `429 private_settlement_account_busy`，並附上 `Retry-After: 1`。這兩種回應都不代表組合的任何結果。

## 結算工作流程 {#settlement-workflow}

<FlowScene name="privateSettlement">

1. 錢包將每個結算分支的證明與加密後的詳細資料，傳送給該結算分支的四個驗證節點。
2. 稽核者解密該結算分支的詳細資料，加以檢查並核准。
3. 每個委員會認證 Prepare。贊助者註冊組合，全域鏈隨即將其鎖定。
4. 每個委員會在帳本上看到鎖定後，認證 Commit。
5. 一筆全域交易會套用所有結算分支，否則一個都不套用。

</FlowScene>

用戶端會在本機建構證明與加密膠囊。私密的見證資料必須留在原生錢包或原生工作程式中；不得將其序列化至應用程式日誌、Python 物件、HTTP 請求或持久保存的協調記錄。

膠囊以及每位稽核者 DEK 包覆的已驗證資料，都包含錨定於狀態且完全相符的委員會摘要與 `authority_context_height`，以及網路、路由／世代、組合、結算分支、政策、金鑰紀元與明文承諾。已包覆的金鑰無法移到不同的名冊或不同的歷史授權情境中使用。

接著，協調器會對每個規範結算分支依序執行以下步驟：

1. 將暫定的加密資料傳送給全部四個驗證節點，把它們的份額合併為一份精確的 3-of-4 可用性憑證，然後上傳已認證的結算分支。
2. 由經授權的稽核者擷取並解密其膠囊、重新計算公開繫結、套用本機政策，然後送出核准。
3. 向四個驗證節點請求 Prepare 票。每個驗證節點在投票之前，都會獨立驗證變更並將其持久預備。將規範的 3-of-4 Prepare 憑證持久保存在每個已預備變更並做出回應的驗證節點上。
4. 在每個結算分支都取得 Prepare 憑證之後，建立不可變且完整的 Prepare 屏障。贊助者以 `RegisterAtomicPrivateSettlementPrepareV1` 將其送至全域帳本。這筆交易會鎖定組合的每個作廢符、輸出與接收者，直到組合完成結算、中止或到期為止。請等待該交易套用完成。
5. 請求並持久保存規範的 3-of-4 Commit 憑證。驗證節點只有在自己的帳本狀態已持有所註冊的鎖定之後，才會投票。
6. 由贊助者簽署並送出一筆交易，其中恰好包含一個帶有完整已認證組合的 `FinalizeAtomicPrivateSettlementV1` 指令。所有結算分支都會在該交易中套用，否則一個都不套用。在完成結算之前，贊助者也可以改為送出 `AbortAtomicPrivateSettlementV1`。
7. 查詢公開的組合狀態與收據，直到達成全域最終性。在本機附屬資料的狀態與該筆不可變的全域終結記錄核對一致之前，應將其視為暫定狀態。

註冊與完成是兩筆一般交易，因此贊助者需分別支付網路費用。可以指定一個結算分支以隱私方式償還贊助者，但只有在組合完成結算時才會償還。

如果協調器重新啟動，它會從委員會成員讀回持久保存的 Prepare 與 Commit 憑證。它絕不會用未經驗證的本機快取重建憑證。

Rust 用戶端透過多個方法提供此流程，包括 `certify_and_upload_private_settlement_legs_v1`、`prepare_private_settlement_bundle_v1`、`register_private_settlement_prepare_and_wait_v1`、`commit_private_settlement_bundle_v1` 與 `submit_private_settlement_bundle_v1`。可安全重新啟動的協調流程則使用 `recover_or_prepare_private_settlement_bundle_v1` 與 `recover_or_commit_private_settlement_bundle_v1`。委員會與稽核者呼叫需要明確的角色認證資訊；它們不會重複使用一般帳戶的簽署者。

`AccountClient::private_settlement` 會對已準備好的結算分支執行相同的步驟，並維護持久的操作日誌，因此重新啟動的處理程序會繼續處理同一個組合。[`iroha_private_settlement`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_private_settlement/README.md) crate 在其前端加入原生證明、加密票據儲存與復原功能。其 `OneCallPrivateSettlementOperation` 只有在依照固定的創世區塊驗證完成結算的區塊之後，才會傳回結算結果。

## 安全地輪替稽核者政策 {#rotate-an-auditor-policy-safely}

使用經隱私治理授權的 `RotatePrivateSettlementPoolPolicyV1` 指令。它必須指明完全相符的目前治理摘要，維持相同的路由、結算池與資產繫結承諾，將治理修訂版遞增一，使用嚴格更新的金鑰紀元以及不同的政策摘要與治理摘要，並在包含該輪替的區塊啟用。只要仍有任何已註冊的組合使用該結算池，輪替就會遭到拒絕。結算池的前緣、根、作廢符、輸出、重放集合與已完成的收據都會保留。在輪替的啟用高度，不得納入涉及同一路由與結算池的收據；該指令會拒絕這種邊界情況。

公開的結算池投影會保留已被取代之政策修訂版的完整沿革。因此，在輪替之前完成的收據於重新啟動後仍然有效，重放完全相同的收據也仍具有冪等性。該沿革並不會授權尚未完成的工作：任何跨越啟用界線的舊政策組合，都會在全域狀態變更之前一律遭到拒絕。請保留開啟已儲存膠囊所需的每一把舊解密金鑰，或在銷毀金鑰之前，完成受治理且經過測試的膠囊重新包覆。

## Torii 路由系列 {#torii-route-family}

這些路由使用規範的 Norito 請求與回應物件。需要驗證身分的回應與受限制的回應，會採用私有的 `no-store` 快取行為。

| 操作 | 方法與路徑 | 主體 |
| ------------------ | -------------------------------------------------------------------------- | --------------------------- |
| 讀取結算池情境 | `POST /v1/nexus/private-settlements/context/{height}` | 規範帳戶簽章 |
| 上傳結算分支 | `POST /v1/nexus/private-settlements/legs` | 規範帳戶簽章 |
| 可用性份額 | `POST /v1/nexus/private-settlements/legs/availability-shares` | 規範帳戶簽章 |
| Prepare 票 | `POST /v1/nexus/private-settlements/phases/prepare-votes` | 規範帳戶簽章 |
| Commit 票 | `POST /v1/nexus/private-settlements/phases/commit-votes` | 規範帳戶簽章 |
| 持久保存階段 QC | `POST /v1/nexus/private-settlements/phases/certificates` | 規範帳戶簽章 |
| 復原階段 QC | `GET /v1/nexus/private-settlements/legs/{payload_digest}/phase-certificates` | 資訊清單中的贊助者 |
| 結算分支狀態 | `GET /v1/nexus/private-settlements/legs/{payload_digest}/status` | 規範帳戶簽章 |
| 委員會證明 | `GET /v1/nexus/private-settlements/legs/{payload_digest}/committee-proof` | 名冊中完全相符的驗證節點 |
| 保留的證明 | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-proof` | 名冊中完全相符的驗證節點 |
| 稽核膠囊 | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-capsule` | 受治理的稽核者 |
| 保留的膠囊 | `POST /v1/nexus/private-settlements/legs/{payload_digest}/retained-capsule` | 受治理的稽核者 |
| 稽核者核准 | `POST /v1/nexus/private-settlements/legs/{payload_digest}/audit-approvals` | 受治理的稽核者 |
| 送出交易 | `POST /v1/nexus/private-settlements/bundles` | 資訊清單中的贊助者 |
| 組合狀態 | `GET /v1/nexus/private-settlements/bundles/{bundle_id}` | 公開 |
| 收據或中止 | `GET /v1/nexus/private-settlements/bundles/{bundle_id}/receipt` | 公開 |

公開的狀態與收據 API 只會揭露文件所列的公開欄位。特別是，一般的結算分支狀態不會透露核准數量或受治理的稽核者門檻。受限制的讀取會刻意將資料不存在、未獲授權與保留期已過的情況，合併為同一類「無法使用」回應。送出路由只接受恰好一個由贊助者直接簽署的註冊、完成或中止指令。其 `202` 回應只包含組合 ID、觀察到的准入高度與承載交易雜湊；它不表示已排入佇列的中止操作已最終確認。各 SDK 要求兩個識別碼都必須是規範且帶有校驗和的 Norito `Hash` JSON 常值，並要求高度是精確的無號 64 位元整數；欄位若有缺漏、多餘、型別錯誤、不符規範、校驗和無效、為負數、為負零、為小數或溢位，一律拒絕。若要取得具權威性的終結狀態，請使用組合狀態或收據。當此節點沒有終結記錄時，收據路由會以狀態碼 200 回應 `Pending`；這並不表示該組合存在。狀態碼同樣必須完全相符：這個承載交易准入路由要求 `202`，而其他所有隱私結算 V1 的成功回應都要求 `200`。用戶端會將其他成功的 `2xx` 狀態碼視為契約偏移而拒絕，且不會透過用戶端錯誤輸出非預期的回應本文。只有當伺服器的拒絕代碼符合 `[A-Za-z0-9_.:-]{1,128}` 時，用戶端才會將其揭露，並會捨棄回應剖析器或驗證的原因資訊，以防本文內容或攻擊者選定的 JSON 欄位名稱透過會記錄原因的日誌再次出現。

## 失敗與復原 {#failure-and-recovery}

稽核者核准缺漏或過時、驗證節點票數少於三票、根或紀元錯誤、作廢符重複、證明或膠囊遭替換、結算分支順序不符規範、組合已到期，以及償還條款不一致，全都會在全域狀態變更之前失敗。Commit 憑證絕不會變更私密狀態。

驗證節點會先對附屬檔案、已預備的變更與階段憑證執行 fsync，然後才加以確認。重新啟動時，它們會從規範的持久記錄重建預留，再與不可變的全域收據、中止標記或到期狀態核對。受監管的核對程式也會在同步觀察到的權威高度執行終結記錄的保留期清理，即使沒有需要核對的終結候選項目也一樣；清理若發生錯誤，則一律拒絕繼續。只有具權威性的全域終結記錄才能釋放已預備的鎖定。重放完全相同的已完成收據具有冪等性；互相衝突的重放則會以確定性的方式失敗。

預留的識別依據包含完整路由。作廢符使用 `(route, pool_id, nullifier)`，輸出則使用 `(route, pool_id, commitment)`。其他路由上相同的不透明值彼此獨立；完全相同路由上的衝突在重新啟動後仍會保持鎖定。組合不會預留結算池的最新狀態。結算分支會針對最多 1,024 個紀元以前的保留根進行證明，而驗證節點會在組合完成結算時，將其輸出附加到目前的樹，因此其他組合可以在此期間於同一個結算池中結算。

維運警示應只使用不透明的組合、路由、階段、摘要、高度與原因類別欄位。切勿將解密後的膠囊、帳戶或資產識別碼、金額、備註、檢視金鑰資料、證明的見證資料或剖析器酬載，放入日誌、事件、指標標籤或追蹤範圍（span）。

## 按價格結算 {#settle-at-a-price}

含價格的結算會依照某個流動性提供者報價簿中的匯率兌換兩種貨幣。每種貨幣都留在自己的資料空間中。公開陳述會指明流動性池、方向，以及此次兌換跨越的價格區間數。它不會列出兩邊的金額，也不會列出提供者的儲備。

這是位於 `/v1/nexus/private-swaps/` 下的另一組指令與路由。在治理程序啟用 `iroha.private_swap.v1` 執行階段擴充，或網路的已簽署創世區塊選用它之前，它不會生效。它尚不具備正式環境資格。

## 處理真實價值之前的資格驗證 {#qualification-before-real-value}

儲存庫中的測試並不能使其成為具備正式環境資格的 CBDC 結算系統。針對您打算部署的確切建置版本與設定，至少應收集以下資料：

- 針對證明、膠囊、政策、金鑰輪替、償還與重放的對抗性案例
- 針對您計畫使用的每種參與者數量，以真正的四驗證節點委員會進行測試，並涵蓋驗證節點與協調器重新啟動、訊息遺失及網路分割
- 涵蓋 Torii、對等節點流量、區塊、儲存、快照、事件、日誌與遙測的洩漏分析
- 在預定硬體上實測的延遲與資源用量
- 對證明關係、稽核膠囊與償還繫結，以及跨資料空間狀態機的獨立審查

[協定規格](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_settlement.md)與[威脅模型](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_settlement_threat_model.md)說明了各項假設與尚未完成的發布要求。
