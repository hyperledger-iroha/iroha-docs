---
translation_locale: zh-hant
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 網域 {#domains}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

網域是註冊於 `World` 中的具名命名空間。網域會以其父資料空間限定，因此規範識別碼為：

```text
domain.dataspace
```

例如，`payments.universal` 表示 `universal` 資料空間內的 `payments` 網域。

在同一個資料空間內，兩家銀行可以各自擁有不同的網域，各分行也可以這麼做。聯合獎勵計畫可以指定一個帳戶管理共用網域。請分別解析每個別名。僅憑本機名稱相同，無法確認它們是否指向同一個帳戶。

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## 結構 {#structure}

已註冊的 `Domain` 包含：

- `id`：以資料空間限定名稱的 `DomainId`
- `logo`：選用的 `SoraFS` URI，指向網域標誌
- `metadata`：任意的鍵值中繼資料
- `owned_by`：擁有該網域的帳戶，通常是註冊該網域的帳戶

用來實際建立網域的啟動程序酬載是 `NewDomain`。它帶有 `id`、選用的 `logo` 與初始 `metadata`。執行階段會依授權主體填入 `owned_by`。一般用戶端不會直接送出此酬載。

## 註冊 {#registration}

一般的網域建立使用宣告式的別名設定流程。這會將 SNS 租約、擁有者權能、報價保護值與網域資料列，放在同一筆原子 `EnsureAlias` 交易中。`Register::Domain` 只能在創世區塊中使用，而 `ledger domain` 命令沒有 `register` 子命令。

使用 SDK 或開通服務建立不含機密資訊的 `AliasSetupPlanRequestV1` 意圖，然後讓 CLI 依即時狀態進行規劃，並送出該份確切的計畫：

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

該意圖會指明 `payments.universal`、其數字形式的資料空間、規範 I105 擁有者、取得租約的期間，以及目前的政策與付款報價保護值。規劃端點為 `POST /v1/aliases/setup/plan`；其回傳的計畫會與網路、授權主體、狀態及期限繫結。移除網域仍使用 [`Unregister`](/zh-hant/blockchain/instructions.md#un-register)。

網域擁有者可以移除網域、將其移轉給其他帳戶，並在其中註冊資產定義與 NFT。其他帳戶需要[權限權杖](/zh-hant/reference/permissions.md)，例如 `CanUnregisterDomain`。擁有者或持有 `CanModifyDomainMetadata` 的帳戶，可以使用 [`SetKeyValue` 與 `RemoveKeyValue`](/zh-hant/blockchain/instructions.md#setkeyvalue-removekeyvalue) 更新網域中繼資料。

## 在 Taira 上試用 {#try-it-on-taira}

列出公開 Taira 測試網上目前可見的網域：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

將公開通道目錄對應回資料空間別名：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

應用程式需要確認網域是否存在時，請使用第一個命令。通道目錄可用來檢視與某個資料空間關聯的通道，包括每個通道的公開或受限可見性，以及相對於核心通道的同步狀態。

網域設定是需要付費的寫入操作。在 Taira 上嘗試之前，請依照[在 Taira 上取得測試網 XOR](/zh-hant/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) 的說明，透過水龍頭為簽署者取得資金：

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

在測試網上重複執行時，請為每次執行使用唯一的網域名稱來建立意圖，並使用 Taira 目前的政策與費用資產報價保護值。請勿重複使用為本機網路或 Minamoto 產生的計畫。

## 與其他實體的關係 {#relationship-to-other-entities}

網域會將帳本物件分組，並為網域範圍的資料提供命名空間。資產定義可以屬於某個網域，NFT 與 RWA 識別碼包含網域，而查詢可以列出網域，或尋找屬於某個網域範圍的物件。帳戶識別碼不包含網域，但帳戶可以擁有網域，並持有其定義位於網域之下的資產。

另請參閱：

- [世界狀態](/zh-hant/blockchain/world.md)
- [資產](/zh-hant/blockchain/assets.md)
- [中繼資料](/zh-hant/blockchain/metadata.md)
- [命名慣例](/zh-hant/reference/naming.md)
