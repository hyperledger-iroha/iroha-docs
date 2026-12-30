---
translation_locale: zh-hant
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 透過 CLI 操作 Iroha 3 {#operate-iroha-3-via-cli}

`iroha` 二進位檔是 Iroha 3 的命令列用戶端。您可以用它查詢帳本狀態、送出交易，以及檢查維運人員端點。

## 1. 先決條件 {#_1-prerequisites}

先啟動本機網路：

- [啟動 Iroha 3](./launch-iroha.md)

以下範例假設 `iroha` 已在 `PATH` 中，並使用在[啟動 Iroha 3](./launch-iroha.md) 中建立的本機網路所產生的用戶端設定檔：

```bash
./localnet/client.toml
```

## 2. CLI 基本設定 {#_2-basic-cli-setup}

顯示最上層的說明：

```bash
iroha --help
```

每個群組與命令都有各自的說明，例如 `iroha ledger asset --help`。CLI 分為下列頂層命令群組：

| 群組 | 用途 |
| --- | --- |
| `account` | 帳戶及其中繼資料、角色、權限與歷史記錄 |
| `ledger` | 網域、資產、NFT、角色、參數、多重簽章帳戶、區塊與事件 |
| `tx` | 交易狀態、批次與交易輔助工具 |
| `explorer` | 支援篩選與分頁的瀏覽器資料來源 |
| `trigger` | 註冊、檢查及執行觸發器 |
| `contract` | 合約程式碼、別名、呼叫、檢視函式與本機偵錯 |
| `app` | 應用程式 API 輔助工具，例如別名設定與治理 |
| `dataspace` | 規劃、套用及檢查資料空間定義 |
| `ops` | 維運人員診斷 |
| `taira` | Taira 測試網：診斷、水龍頭與開通流程 |
| `tools` | 位址轉換、金鑰輔助工具與其他開發者公用程式 |
| `offline`、`soracloud`、`sccp` | 離線編碼器與報告、SoraCloud 應用服務，以及 SORA 跨鏈移轉與證明 |

全域選項應放在群組名稱之前：

| 選項 | 效果 |
| --- | --- |
| `--config <PATH>` | 選擇用戶端設定檔 |
| `--fee-payer authority` | 由簽署帳戶支付交易費用；每筆送出的交易都需要明確指定費用支付者 |
| `--output-format text` 或 `json` | 選擇輸出格式；預設在終端機中為文字，在管道中為 JSON |
| `--machine` | 嚴格的自動化模式：輸出 JSON，且不使用備援設定 |

若要改由贊助者付款，請使用 `--fee-payer sponsor`，並加上贊助者的 `--fee-program` 與 `--fee-program-revision`。

## 3. 試用公開的 Taira 測試網 {#_3-try-the-public-taira-testnet}

在執行本機對等節點或建立簽署者之前，您可以先試用唯讀的 Taira 檢查。這些命令使用公開的 Torii JSON 路由，不會花費測試網 XOR。

檢查 Taira 狀態：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

列出未經驗證的讀取者可見的網域：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

列出幾個資產定義及其目前的供應量：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

如果您有目前版本的 `iroha` 二進位檔，請執行 Taira 診斷輔助工具：

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

只有在準備好測試需簽署的命令時，才建立 `taira.client.toml`。設定檔的內容請參閱[連線至 SORA Nexus 資料空間](/zh-hant/get-started/sora-nexus-dataspaces.md)，水龍頭的用法請參閱[在 Taira 上取得測試網 XOR](/zh-hant/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)。在水龍頭為帳戶提供資金之前，請勿對 Taira 執行寫入命令。

看到餘額之後，送出一筆小額交易：

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. 基本帳本命令 {#_4-basic-ledger-commands}

列出所有網域：

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

列表命令共用相同的選項：`--filter`、`--sort`、`--select`、`--limit` 與 `--cursor`。例如，只以兩個欄位顯示資產定義：

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

讀取用戶端帳戶的 XOR 餘額：

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

送出一筆簡單的 ping 交易：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

送出交易的命令會取得費用報價、簽署、送出，並等待交易套用完成。收據中包含交易的 `hash`。可用它再次查詢該交易：

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

讀取最近的區塊，或訂閱區塊事件：

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` 會將每個事件輸出為以 Base64 編碼的 Norito。若要以 JSON 讀取事件，請使用[事件串流路由](/zh-hant/cookbook/stream-events.md)。

### 建立網域 {#create-a-domain}

網域是租用的名稱，因此 `ledger domain` 沒有 `register` 命令。Musubi 錢包會取得一年租金的報價、支付租金，並將網域註冊到您的帳戶：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` 會將簽署者以名稱 `local` 複製到 Musubi 的私有錢包存放區。若未指定 `--wallet`，兩個命令都會使用名為 `default` 的錢包。

`iroha` 用戶端也可以從您事先審閱的 JSON 意圖執行相同的操作。[SNS 註冊服務 API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) 說明了該意圖。請在一分鐘內套用計畫，否則需重新建立：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

該意圖會固定資料空間 ID、規範擁有者帳戶、租期，以及目前的報價保護值。請勿從其他網路手動複製保護值。

## 5. 維運人員命令 {#_5-operator-commands}

共識維運命令需要驗證節點所接受的金鑰。請勿將該金鑰放入 `client.toml`，而應明確傳入僅限擁有者存取的檔案。路徑必須是絕對路徑。產生的本機網路包含這樣一個金鑰：

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

不具權威性的佇列、管線、選舉與通道診斷：

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

共識通道，以及此節點在各通道中的狀態：

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

驗證節點不當行為的已記錄佐證：

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

部分維運命令（例如 `ops sumeragi params`）還需要節點使用 `developer` 或 `full` [遙測設定檔](/zh-hant/reference/torii-endpoints.md#telemetry-profiles)。產生的本機網路使用 `extended`。若要在沒有維運人員金鑰的情況下讀取鏈上參數，請使用：

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. 後續步驟 {#_6-where-to-go-next}

- [實作範例](/zh-hant/cookbook/)
- [SDK 教學](/zh-hant/guide/tutorials/)
- [Torii 端點](/zh-hant/reference/torii-endpoints.md)
- [使用 Iroha 二進位檔](/zh-hant/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

若要將完整的命令參考寫入 Markdown 檔案，請執行：

```bash
iroha tools markdown-help > ./iroha-cli.md
```
