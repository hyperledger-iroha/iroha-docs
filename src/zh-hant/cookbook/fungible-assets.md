---
translation_locale: zh-hant
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# 同質化資產 {#fungible-assets}

## 成果 {#outcome}

建立您自己的代幣。先檢視 Taira 上的實際資產定義，然後在產生的本機網路上註冊、鑄造、移轉與銷毀資產，並檢查餘額。此範例使用不含前綴的規範 Base58 資產定義 ID、帶有網域限定的別名、不含網域的 I105 帳戶 ID，以及明確的費用支付方式。

## 先決條件 {#prerequisites}

- `curl`、`jq`、Node.js 24，以及目前版本的 `iroha`、`kagami` 與 `musubi` 二進位檔。
- 唯讀的 Taira 存取。
- 若要依照寫入步驟操作，需要依照[啟動 Iroha](/zh-hant/get-started/launch-iroha.md) 產生的本機網路、`./localnet/client.toml`，以及位於 `http://127.0.0.1:8080` 的 Torii。

## 步驟 {#steps}

### 1. 不使用簽署者檢視 Taira 定義 {#_1-inspect-taira-definitions-without-a-signer}

資產定義包含不透明的 Base58 ID、顯示名稱、可鑄造性政策、數量尺度、可選別名、所有者、可選的所屬域名或資料空間、餘額政策，以及總數量。具體餘額還包括其持有人帳戶和可選的資料空間範圍。

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

使用 `node taira-assets.mjs` 執行 JavaScript 形式。公開資產 ID 是單純的 Base58 值；`cookbook_credit#docs.universal` 之類的易讀值則是別名，會解析為其中一個 ID。

### 2. 準備本機授權主體與目的地帳戶 {#_2-prepare-the-local-authority-and-destination}

每個資產定義都屬於其建立者所擁有的網域。為本機用戶端帳戶取得一個網域：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

從用戶端的公鑰衍生其帳戶 ID，然後建立用來接收資產的第二個帳戶。過程中不會印出任何私鑰。

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

如果您已經在此網路上執行過其他範例，可略過 `musubi`、`kagami` 與 `account register` 命令，只設定變數。

### 3. 註冊數值資產定義 {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` 之類的別名，讓使用者可以使用易讀的名稱，而不必使用 Base58 ID。網域擁有者可以授予自己管理該網域中資產別名的權限：

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI 只接受[規範 JSON](/zh-hant/blockchain/metadata.md#json-input-for-the-cli) 形式的 `payload`，且不含空格。

註冊該定義。小數位數 `2` 允許兩位小數；省略 `--mint-once` 則會保留預設的 `Infinitely` 政策。

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

該 ID 是用於私有網路的範例。Taira 上的定義需要自己的 ID，以及您的帳戶在該網路上租用的網域。在 Rust 中，`AssetDefinitionId::derive_from_components(domain, name)` 會從您的網域與資產名稱衍生出有效的 ID。

### 4. 鑄造、移轉與銷毀 {#_4-mint-transfer-and-burn}

所有寫入命令都會明確選取授權主體作為費用支付方。CLI 會在簽署之前為確切的交易取得報價，並預設等待結果。

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

銷毀之後，預期來源餘額為 `64.50`、目的地餘額為 `25.50`，總數量為 `90.00`。

::: warning 權限邊界

在 Taira 上，每次寫入都要使用 `--fee-payer authority`；CLI 會在簽署前給出以 Taira 費用資產計價的確切費用報價。註冊需要擁有定義的 `--domain`，別名還需要 `CanManageAssetDefinitionAlias`。鑄造需要擁有該定義，或持有 `CanMintAssetWithDefinition` 或 `CanMintAssetToAccount`；轉移和銷毀需要擁有對來源餘額的權限。由水龍頭注資的帳戶不會自動成為發行人。

:::

## 驗證 {#verify}

先讀取兩個具體餘額，再讀取定義。這些操作後的狀態查詢才是成功的判斷標準；單憑送出收據並不足夠。最後一個命令會列出所有持有者：

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

應用程式的斷言應以定點十進位數比較數值，而不要使用二進位浮點數值；除了帳戶之外，也應驗證定義 ID。

## 疑難排解 {#troubleshooting}

- 包含 `#` 的 ID 是別名或具體餘額常值，不是規範的資產定義 ID。請將不帶前後綴的 Base58 值與 `--definition` 搭配使用，或以 `--definition-alias` 傳入已繫結的別名。
- `Scale` 錯誤表示數量的小數位數超過定義所允許的位數。
- `Mintability` 拒絕表示 `Once`、`Not` 或 `Limited(n)` 政策的鑄造次數已用盡，或不允許鑄造。不要改寫歷史記錄；請使用定義查詢所回傳的政策。
- 預設情況下，若移轉至未註冊的帳戶 ID，會建立該帳戶。網路可以關閉此行為，因此步驟 2 會先註冊目的帳戶。
- `Can't register asset definition` 表示簽署者並不擁有 `--domain` 中的網域。與 `CanManageAssetDefinitionAlias` 有關的錯誤，表示缺少別名的授權。
- 費用拒絕發生在指令執行之前。選擇支付者並檢查其 XOR 餘額。
- 如果先前執行時留下的固定本機定義已經存在，請啟動新產生的本機網路，或以其現有狀態繼續。絕不要以格式錯誤的隨機字串取代 Base58 ID。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的資產生命週期整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [固定提交中的 Rust 資產建構範例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [資產](/zh-hant/blockchain/assets.md)
- [指令](/zh-hant/blockchain/instructions.md)
- [權限權杖](/zh-hant/reference/permissions.md)
- [JavaScript 與 TypeScript](/zh-hant/guide/tutorials/javascript.md)
