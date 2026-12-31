---
translation_locale: zh-hant
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 使用 Taira 和 Minamoto 在 SORA Nexus 上開發 {#build-on-sora-3-taira-and-minamoto}

SORA Nexus 以 Iroha 3 為基礎。請先在 Taira 上開發和測試應用程式。只有在備妥主網專用金鑰、可用於支付手續費的真實 XOR，並取得正式環境的執行許可後，才將同一套用戶端設定移至 Minamoto。

本指南說明如何為 SORA Nexus 的兩個公開網路設定 Iroha 用戶端。

- Taira 測試網，位於 `https://taira.sora.org`
- Minamoto 主網，位於 `https://minamoto.sora.org`

整合測試、由水龍頭提供資金的測試寫入，以及部署演練請使用 Taira。Minamoto 僅限用於已可投入正式環境的主網活動。兩個網路都以 XOR 收取費用：

- Taira 使用從公開水龍頭取得的測試網 XOR。
- Minamoto 使用真實的 XOR。Minamoto 沒有水龍頭。

## 開發者路徑 {#builder-path}

| 步驟 | Taira 測試網 | Minamoto 主網 |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| 開始讀取網路狀態 | 無需金鑰即可查詢 `/status` | 無需金鑰即可查詢 `/status` |
|選擇一個資料空間|使用公開的 `universal`，除非您的應用程式需要自己的受治理資料空間|僅在主網核准後使用相同的資料空間|
| 取得費用資產 | 使用公開的 Taira 水龍頭 | 從已有資金的 Minamoto 帳戶或經核准的國庫流程接收 XOR |
| 測試寫入 | 使用由水龍頭提供的測試 XOR | 請勿使用測試工具；寫入會花費真實的 XOR |
| 推進到正式環境 | 保留重試邏輯、監控與簽署者處理方式 | 使用各自獨立的金鑰、資金與發布控管 |

實際流程如下：

1. 針對 Taira 開發用戶端，並使用公用的 `universal` 資料空間。
2. 加入簽署者，並透過 Taira 水龍頭為其存入資金。
3. 在 Taira 上反覆測試您的應用程式邏輯，直到各種失敗情況都在預期之內且可以觀察。
4. 建立獨立的 Minamoto 簽署者，為其存入真實的 XOR，並且只將同一批已驗證可行的操作移至主網。

## 繼續閱讀實作範例 {#continue-with-the-cookbook}

使用本指南來選擇網路、設定簽署者，並準備支付費用的資金。然後繼續閱讀符合您想建置之應用程式行為的範例：

| 目標 | 範例 |
| --- | --- |
| 檢查 Taira 並設定用戶端 | [連線至 Taira](/zh-hant/cookbook/connect-to-taira.md) |
| 送出第一筆寫入並驗證其結果 | [送出並驗證交易](/zh-hant/cookbook/submit-and-verify-transactions.md) |
| 註冊、鑄造與移轉價值 | [同質化資產](/zh-hant/cookbook/fungible-assets.md) |
| 讀取經過篩選的應用程式狀態 | [查詢帳本狀態](/zh-hant/cookbook/query-ledger-state.md) |
| 對已提交的變更做出反應 | [串流事件](/zh-hant/cookbook/stream-events.md) |

實作範例讓每個工作流程各自聚焦，並在需要 Taira 資金或 SORA Nexus 網路背景資訊時連結回本頁。

## 1. 了解您要設定的內容 {#_1-understand-what-you-are-setting-up}

在 SORA Nexus 中，資料空間是承載機構或應用的狀態、權限、治理、隱私與存取策略以及應用程式的環境。通道為資料空間路由、分發和認證交易批次。資料空間目錄定義資料空間。通道目錄則單獨定義通道：每個通道屬於一個資料空間（即其 `LaneConfig.dataspace_id`），而一個資料空間可以擁有多個通道。`LaneId` 和 `DataSpaceId` 是不同的識別碼。全域鏈直接對通道 `0` 進行排序；其他活躍的公共通道認證有序批次，由全域鏈合併這些批次並針對共享狀態執行。獨立簽名的資料空間根擁有自己的已簽名創世、狀態、共識實例和本地最終性，是一個單獨的執行邊界；僅有目錄條目或通道並不會建立這樣的根。請參閱[詞彙表](/zh-hant/reference/glossary.md#data-space)。

用戶端不會僅因修改 `client.toml` 就建立新的公開資料空間。用戶端設定執行兩項工作：

1. 讓用戶端指向正確的 Torii 端點
2. 固定網路 ID 與簽署帳戶

帳戶 ID 不會綁定網域或資料空間，`client.toml` 也沒有兩者的設定。您是透過所使用的名稱來選擇資料空間。對大多數應用程式而言，請從公開的 `universal` 資料空間開始。網域名稱的格式為 `domain.dataspace`，例如：

```text
wonderland.universal
```

如果您需要新的組織資料空間，請規劃並套用資料空間定義。請參閱下方的[佈建新的資料空間](#_8-provision-a-new-dataspace)。

## 2. 檢查公開的 Torii 端點 {#_2-check-the-public-torii-endpoint}

在設定簽署者之前，請先確認目標端點可以使用。

Taira：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Minamoto：

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

檢查節點提供的資料空間與通道檢視：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

若為主網，請以 `https://minamoto.sora.org/status` 執行相同的命令。

## 供代理程式使用的 Taira MCP {#taira-mcp-for-agents}

Taira 還提供 Torii 原生的 Model Context Protocol（MCP）橋接服務，供代理程式執行環境使用。當代理程式需要即時讀取測試網、執行指令碼化診斷，或進行經過嚴格審查的寫入演練，而又不想先建置自訂的 Torii 用戶端時，請使用此服務。

| 設定 | 值 |
| --- | --- |
| MCP 端點 | `https://taira.sora.org/v1/mcp` |
| 網路根位址 | `https://taira.sora.org` |
| 預定用途 | Taira 測試網讀取，以及由水龍頭提供資金的寫入演練 |
| 協定版本 | `2026-07-28`，無狀態；端點只接受 `POST` |
| 正式環境的對應項目 | Minamoto 使用 `https://minamoto.sora.org/v1/mcp`。在您的發布管控核准寫入之前，請將其保留為獨立的唯讀項目 |

在加入簽署資料之前先檢查橋接服務：

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

`404` 表示該部署未啟用 MCP。

在代理程式執行環境中，將此 URL 設定為使用者本機的 MCP 伺服器。請勿將代理程式的 MCP 設定、API 權杖、轉送的身分驗證標頭、`authority` 或 `private_key` 的值提交到本文件儲存庫或應用程式儲存庫。

適合搭配 Taira 使用的代理程式提示規則：

- 在呼叫工具之前，先從 MCP 伺服器列出工具，並在每個新的工作流程之前再次列出。伺服器不會主動推送工具變更。
- 優先使用經過整理的 `iroha.*` 工具，而不是原始的 `torii.*` 工具。
- 從唯讀操作開始：在提議寫入之前，先檢查狀態、帳戶、資產、別名、區塊、治理狀態與交易狀態。
- 在對實際測試網進行任何變更之前，必須取得人員的明確指示。對於預先簽署的交易封套，請使用 `iroha.transactions.submit_and_wait`，讓代理程式等待結果，而不是只負責送出。
- 在代理程式的回應中摘要列出交易雜湊、最終狀態與伺服器驗證錯誤。

### 使用代理程式的開發工作流程 {#development-workflow-with-agents}

將代理程式作為開發輔助工具，用於 Iroha 用戶端、交易建構器、診斷指令碼與測試網操作手冊。代理程式的權限範圍應盡量縮小：它可以檢查程式碼、讀取 Taira 狀態、提議變更與執行本機測試，但在人員核准確切的操作之前，不應變更實際網路。

實用的工作流程如下：

1. 在代理程式撰寫程式碼之前，先要求它檢查相關文件、SDK 程式碼、CLI 命令或 MCP 工具結構描述。
2. 讓代理程式先撰寫最精簡的用戶端路徑：狀態檢查、帳戶查閱、別名解析或餘額查閱。
3. 只有在唯讀呼叫可於 Taira 上正常運作之後，才加入建構交易的程式碼。
4. 實際網路測試應採明確選用的方式，例如以 `TAIRA_LIVE=1` 控制，讓一般的單元測試絕不會花費測試網資金，也不會依賴網路可用性。
5. 要求代理程式在送出任何交易之前，回報網路根位址、鏈、授權主體帳戶、指令摘要、費用資產與預期的狀態變更。
6. 在將產生的程式碼推進到 CI 或主網工作流程之前，審查其機密資訊處理、重試行為、冪等性與拒絕處理。

適合開發使用的唯讀 MCP 工具包括帳戶資產查閱、別名解析、區塊查閱、交易查閱、交易清單與管線狀態檢查。在送出任何已簽署的酬載之前，先使用這些工具確認一切正常。

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### 透過代理程式進行的交易工作流程 {#transaction-workflow-through-agents}

MCP 橋接服務可以送出已簽署的 Iroha 交易，但不會免除一般的交易要求。交易仍需要正確的授權主體、權限、費用支付者式、網路 ID 與簽章。

對於原始 Iroha 交易，請先以 SDK 或 CLI 建構並簽署交易封套，然後只將以 `body_base64` 編碼的規範已簽署交易位元組交給代理程式。代理程式可以使用 `iroha.transactions.submit_and_wait` 送出封套，或使用 `iroha.transactions.submit` 送出，再以 `iroha.transactions.wait` 輪詢。

請勿將私鑰貼入代理程式提示。如果代理程式需要建構交易，請讓它使用本機程式碼，由該程式碼從使用者的執行環境、鑰匙圈、硬體簽署裝置或已設為忽略的測試網設定檔載入機密資訊。代理程式絕不應將金鑰內容寫入 Markdown、測試資料、日誌或 Git 提交。

在送出交易之前，讓代理程式產生一份簡短的交易計畫：

- `network`：Taira 測試網根與網路 ID
- `authority`：簽署交易並支付費用的帳戶
- `instructions`：註冊、鑄造、銷毀、移轉、中繼資料、權限或合約呼叫的摘要
- `fee asset`：將在 Taira 上扣款的資產
- `preflight reads`：已執行的帳戶、資產餘額、權限、別名或區塊檢查
- `expected result`：確認之後應可看到的狀態
- `idempotency`：重試相同請求時會發生什麼情況

送出之後，讓代理程式等待終結狀態，然後以讀取查詢驗證狀態變更。實用的完成報告包括：

- 交易雜湊
- 終結狀態：`Applied`、`Rejected` 或 `Expired`
- 區塊或區塊瀏覽器的詳細資料（如有提供）
- 用於驗證的讀取結果
- 拒絕訊息，以及失敗原因看起來是否與權限、費用、驗證、過時狀態或端點可用性有關

設有防護條件的提示範例：

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

已備妥簽署過的封套時：

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

請將 Taira MCP 視為公開測試網的控制介面。Taira 金鑰、測試網 XOR、水龍頭帳戶與測試簽署者都是可捨棄的，必須與 Minamoto 金鑰及正式環境的發布工作流程分開。

## 現在就能試用的簡單範例 {#toy-examples-you-can-try-now}

除非另有註明，這些範例都是唯讀的。您無需先產生金鑰即可執行，而且在兩個公開網路上執行都是安全的。

比較 Taira 測試網與 Minamoto 主網的健康狀態：

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

列出 Taira 的每個通道及其資料空間與可見性：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

需要查看主網時，請對 Minamoto 執行相同的命令：

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

建置一個小型的 Node.js 狀態探測程式，供儀表板、機器人或部署檢查使用：

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

第一個寫入操作的簡單範例，應該是從 Taira 水龍頭領取代幣。它使用測試網 XOR，絕不應指向 Minamoto。

## 3. 建立 Taira 用戶端設定 {#_3-create-a-taira-client-config}

最快的方式是使用 Musubi 錢包。它會建立金鑰、從 Taira 讀取網路 ID，並在您的專案之外儲存可直接使用的用戶端設定檔：

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

將儲存的設定檔傳給 `iroha` 用戶端：

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

如果您想要自行管理設定檔，請產生金鑰對：

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

在金鑰目錄旁建立 `taira.client.toml`：

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| 設定 | 意義 |
| --- | --- |
| `chain` | Taira 鏈 ID |
| `network_id` | Taira 創世區塊的雜湊；每個簽章都會與其繫結 |
| `[account].profile` | 選擇 Taira 位址格式；鏈 ID 與主機名稱都不會決定此格式 |
| `public_key` | `public.key` 的內容 |

重設 Taira 會改變網路 ID。請將您的值與網路回報的值，以及維運人員公告的值進行比較：

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

執行唯讀檢查：

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

在測試寫入之前，執行公開的 Taira 診斷：

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

在傳送交易之前，請先透過水龍頭為 Taira 帳戶取得資金。請參閱[在 Taira 上取得測試網 XOR](#_4-get-testnet-xor-on-taira)。

帳戶取得資金後，送出一筆小額測試交易：

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

該命令會取得費用報價、簽署、送出，並等待交易套用完成。Taira 是共用的公開測試網，因此交易佇列已滿時，交易可能延遲或遭到拒絕。如果 `taira doctor` 回報佇列飽和，請先等待，再判斷失敗是否為設定錯誤。DNS、TLS 與 `status = "fail"` 診斷結果並非佇列所造成。

## 產生 SORA Nexus 帳戶 ID {#generate-a-sora-nexus-account-id}

SORA Nexus 帳戶 ID 是規範的 I105 位址。它編碼了對帳戶公鑰的承諾以及目標網路前綴，因此不會透露公鑰。同一把公鑰在 Taira 與 Minamoto 上會編碼成不同的 ID，而正式環境的使用者應為 Minamoto 產生另一組金鑰對。

產生或載入將用來控制帳戶的 Ed25519 金鑰對：

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

將公鑰轉換為 Taira 帳戶 ID：

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

使用主網前綴轉換 Minamoto 公鑰：

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

凡是 SORA Nexus API 或 CLI 命令要求規範帳戶 ID 的地方，都應使用產生的帳戶 ID，例如餘額查詢、嚴格帳戶欄位或別名綁定。請將對應的私鑰保存在用戶端設定中，並透過 `[account].profile = "taira"` 或 `[account].profile = "minamoto"` 選擇相同的公用網路。

僅產生 ID，並不會建立已有資金的鏈上帳戶。在 Taira 上，水龍頭可以建立帳戶並存入資金，供測試網寫入使用。在 Minamoto 上，請使用經核准的主網開通流程或國庫流程。

### 金鑰儲存與備份 {#key-storage-and-backup}

帳戶 ID 與公鑰可以分享。對應的私鑰、通行片語、種子與復原資料則必須視為機密。

對於 SORA Nexus 帳戶，請採用以下做法：

- 將私鑰儲存在加密的密碼管理工具、以硬體保護的金鑰儲存區或專用的簽署服務中。請勿將金鑰提交至版本控制系統，也不要將正式環境金鑰留在 shell 歷史記錄、日誌、聊天、工單或未加密的備份中。
- 為每個保存庫或正式環境簽署者使用獨一無二的高熵通行片語。將通行片語儲存在密碼管理工具或分割保管流程中，不要與加密的私鑰放在同一個檔案或備份包內。
- 將 Taira 與 Minamoto 金鑰分開。Taira 金鑰應視為可隨時捨棄的測試網資料，Minamoto 金鑰則應視為正式環境資金的控制權。
- 備份私鑰、公鑰、帳戶 ID、帳戶設定檔，以及還原簽署者所需的任何帳戶復原或保管說明。缺少網路背景資訊的私鑰，在復原期間很容易遭到誤用。
- 正式環境簽署者應至少保留一份加密的離線備份，以及一份存放於不同地理位置的加密備份。在依賴備份之前，先以小型的唯讀操作測試復原。
- 如果私鑰、通行片語、備份媒體或簽署主機可能已經外洩，請輪替或更換簽署者。

如需詳細資訊，請參閱[儲存密碼學金鑰](/zh-hant/guide/security/storing-cryptographic-keys.md)與[密碼安全性](/zh-hant/guide/security/password-security.md)。

## 4. 在 Taira 上取得測試網 XOR {#_4-get-testnet-xor-on-taira}

Taira 水龍頭會將測試網 XOR 傳送到您的帳戶。如果帳戶不存在，它會建立該帳戶，並支付交易費用。

使用 Musubi 錢包時，一個命令即可完成所有步驟：

```bash
musubi wallet fund
musubi wallet balance
```

如果命令遭到中斷，它會輸出日誌檔路徑。將該路徑傳給 `musubi wallet fund --resume <JOURNAL>`，即可繼續追蹤同一個請求，而不會發出第二個請求。

若要直接為 `taira.client.toml` 中的帳戶提供資金：

1. 讀取水龍頭政策。
2. 準備並簽署領取請求。CLI 會求解水龍頭的工作量證明謎題。
3. 送出領取請求並等待結果。

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

該政策會說明由誰發放資金以及發放多少。在準備領取請求之前，請將發放者與網路維運人員公布的發放者進行比較。代碼為 `account_faucet_disabled` 的 `503` 表示該部署沒有水龍頭。

該政策是未簽署的探索資料。自動化程序應固定預期的授權主體、資產定義與金額，而非信任每次回應。`prepare` 會拒絕與您傳入值不符的預備交易。

日誌目錄必須是新目錄。它會保存已簽署的領取請求，因此中斷的請求可以繼續進行，無須再次領取：

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

在傳送交易之前先確認餘額：

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

若領取申請已套用，但資產尚不可見，請先等待並重試讀取，再傳送寫入。

水龍頭是公開服務。如果請求回傳 `502` 或逾時，請先等待，再考慮變更金鑰或設定。

水龍頭只提供 Taira 測試網資金。請勿在 Minamoto 流程中使用測試網 XOR、水龍頭帳戶或 Taira 測試簽署者。

## 5. 建立 Minamoto 用戶端設定 {#_5-create-a-minamoto-client-config}

使用 Minamoto 前，請向營運方確認主網服務端點，並驗證 TLS 憑證與主機名稱相符。

Minamoto 請使用獨立的金鑰對。請勿在主網重複使用 Taira 金鑰。

建立 `minamoto.client.toml`：

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

頂層的 `chain` 是 SORA Nexus 主網鏈 ID。`[account].profile = "minamoto"` 會選擇 Minamoto I105 鏈判別值；端點主機名稱與鏈 ID 不會隱含地決定此值。

請透過您信任的管道，向主網維運人員取得網路 ID。端點也會在 `/v1/accounts/capabilities` 回報該 ID，但該回應只能用於比對：端點無法證明自己的身分。

使用主網前綴，將 Minamoto 公鑰轉換為其規範的 I105 帳戶 ID：

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

在帳戶透過主網開通或治理流程完成佈建並存入資金之前，只執行讀取端的檢查：

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

請勿對 Minamoto 執行 Taira 水龍頭命令。

## 6. 為 Minamoto 帳戶存入 XOR {#_6-fund-a-minamoto-account-with-xor}

Minamoto 費用以正式環境的 XOR 支付，而且 Minamoto 沒有公開水龍頭。請透過經核准的主網開通流程或國庫移轉，為所設定的帳戶存入資金，或從已有資金的現有 Minamoto 帳戶接收 XOR。

在送出寫入之前，先以唯讀檢查確認規範帳戶 ID 與資金。請將 Minamoto XOR 視為正式環境資金：先在 Taira 上演練相同的操作，使用各自獨立的正式環境金鑰，並且不要假設主網交易可以重設。

Taira XOR 無法用來支付 Minamoto 費用。測試網餘額與從水龍頭領取的代幣，都不會轉移到 Minamoto。

## 7. 在既有資料空間中工作 {#_7-work-inside-an-existing-dataspace}

對於位於資料空間內的帳本物件，請使用完整限定網域名稱。例如，公用資料空間中的專案網域應使用：

```text
apps.universal
```

網域是租用的。已有資金的帳戶只要支付一年的租金與交易費用，就能取得尚無人使用的名稱。Musubi 錢包會在一個步驟中取得租金報價並註冊網域：

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

加上 `--prepare` 可只簽署而不送出，之後再將輸出的日誌檔路徑傳給 `--submit`。

若要先以檔案形式審閱計畫，請在 JSON 意圖中描述網域，並使用 `iroha` 規劃工具。[SNS 註冊服務 API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) 說明了意圖的各個欄位：

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

請在一分鐘內套用計畫，否則需重新建立。計畫會與其網路、授權主體，以及建立時的帳本狀態繫結，因此 Taira 計畫無法用於 Minamoto。請以 `minamoto.client.toml` 另行產生並核准主網計畫。

帳戶別名使用相同的資料空間後綴：

```text
alice@apps.universal
alice@universal
```

嚴格帳戶欄位仍使用規範的 I105 帳戶 ID。請將別名視為可解析為規範帳戶 ID 的易讀繫結。

## 8. 佈建新的資料空間 {#_8-provision-a-new-dataspace}

新的資料空間會改變父網路，因此父網路維運人員與資料空間擁有者都必須參與。您可以在一個小型 TOML 檔案中描述資料空間，再由 `iroha dataspace` 命令進行規劃、套用與檢查。新的資料空間由父網路的驗證節點執行。

新的資料空間是在其父網路上提交的目錄變更，而不是用戶端設定。受支援的命令是 `iroha dataspace plan|apply|status`。它會在父網路現有的驗證者上，為私有應用註冊一個資料空間。該執行階段要求父網路使用 HTTPS，並擁有四個與已簽名創世名冊相符的目前 NPoS 驗證者；它會拒絕由所有者提供的委員會、SSH 或邊緣佈建以及 `[monitor]` 設定。父網路的驗證者為新資料空間的通道認證區塊；全域鏈透過引用合併這些區塊，並針對共享狀態執行其中的交易，因此該資料空間並不是獨立簽名的資料空間根。受限可見性會過濾 Torii 讀取和對等節點間的訊息傳播，但每個父網路驗證者和觀察者仍會執行並儲存該通道的資料：受限並不意味著機密。

此工作流程尚不具備用於正式網路的資格。請在測試網路上演練。

### 先決條件 {#prerequisites}

| 角色 | 需求 |
| --- | --- |
| 父網路維運人員 | 四個使用權益證明並透過 HTTPS 提供 Torii 的驗證節點，且每個驗證節點都已註冊 `Committee` 認證資訊 |
| 父網路維運人員 | 用於識別網路及其驗證節點的信任設定檔，並透過您信任的管道傳送給您 |
| 資料空間擁有者 | 一個已有資金且持有 `CanSetParameters` 的帳戶，這是註冊資料空間的必要條件 |
| 資料空間擁有者 | 一把驗證節點可接受、用於已驗證讀取的維運人員金鑰；這不是擁有者金鑰 |

這些命令還需要一個公共信任設定檔。網路運營方使用 `iroha dataspace export-profile` 為每個父網路匯出該檔案，其依據是已簽名創世、創世公鑰、四個驗證者的對等節點記錄，以及獨立選定的網路 ID、鏈 ID 和帳戶判別符。請透過可信管道從運營方取得該檔案：端點自身的回應不能選擇其信任根。只要驗證者身份及其建置和設定指紋仍然相符，就可以在該父網路上的新部署中重複使用此設定檔。經過認證的網路讀取還需要一個單獨的運營方憑據，所選驗證者必須將其列入允許清單；請將它與所有者金鑰分開保管。

### 描述資料空間 {#describe-the-dataspace}

建立 `dataspaces/payments.toml`：

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` 限制您支付的所有款項：名稱租金與全部交易的費用。擁有者金鑰檔案必須只有您本人可以讀取。資料空間預設為私有，其名稱的租期為一年。

### 規劃、套用與檢查 {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` 會檢查驗證節點、您的權限與您的資金，然後儲存計畫供您審閱。它不會傳送交易。
- `apply` 會註冊資料空間、授予其擁有權，並租用其名稱。
- `status` 會從網路讀取結果，絕不會送出交易。

這些命令不使用用戶端設定檔。它們將狀態保存在 `~/.iroha-dataspaces` 中。請保留該目錄：逾時之後，再次執行相同的命令即可繼續同一項操作。

操作身份由網路、所有者和資料空間名稱派生，因此另一個父網路（例如 Minamoto）上的資料空間需要自己的定義、信任設定檔和操作；Taira 操作不能被推廣。完整的規劃與恢復規則請參閱[部署契約](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md)。

當 `status` 將 `deployment_complete` 回報為 `true` 時，操作即告完成。此後，新的資料空間也會出現在公開目錄中：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

[資料空間部署規格](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md)詳細說明了信任設定檔、復原與驗證。維運人員還可以檢查每個通道是否都有其資訊清單：

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## 相關頁面 {#related-pages}

- [安裝 Iroha 3](/zh-hant/get-started/install-iroha.md)
- [透過 CLI 操作 Iroha 3](/zh-hant/get-started/operate-iroha-via-cli.md)
- [為私有資料空間贊助費用](/zh-hant/get-started/private-dataspace-fee-sponsor.md)
- [Torii 端點](/zh-hant/reference/torii-endpoints.md)
- [創世區塊參考](/zh-hant/reference/genesis.md)
- [SORA Nexus 白皮書](/downloads/sora-nexus-whitepaper.pdf)（PDF，英文）
