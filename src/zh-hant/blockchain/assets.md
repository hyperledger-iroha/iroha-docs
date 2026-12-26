---
translation_locale: zh-hant
translation_source: /blockchain/assets.md
translation_source_hash: 2ed64cf36a3d8b4ba0fbe7523de6954ab76aac2f30f2632842430af44583defe
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 資產 {#assets}

Iroha 資產是帳戶所持有的數值餘額。每筆具體餘額都指向一個 `AssetDefinition`，而該定義說明資產如何命名、鑄造、顯示與劃分。

## 資產定義 {#asset-definition}

`AssetDefinition` 包含：

- `id`：規範的資產定義位址
- `name`：易讀的顯示名稱
- `description`：選用的易讀說明
- `alias`：選用的別名，格式為 `<name>#<domain>.<dataspace>` 或 `<name>#<dataspace>`
- `spec`：餘額的數值精確度與限制
- `mintable`：可鑄造性政策
- `logo`：選用的 `SoraFS` URI
- `metadata`：任意的鍵值中繼資料
- `balance_scope_policy`：餘額是全域的，還是限定於資料空間
- `owning_domain`：定義所屬的網域（如果有）
- `owned_by`：註冊或擁有該定義的帳戶
- `total_quantity`：已發行的總數量
- `confidential_policy`：適用於遮蔽資產操作的政策

資產定義 ID 是規範的不透明位址。以網域和名稱建構定義時，Iroha 可以保留該網域／名稱投影，供 UX 與查詢使用，但規範的文字形式是所產生的位址。

## 資產餘額 {#asset-balance}

`Asset` 包含：

- `id`：`AssetId`，由資產定義、持有者帳戶與選用的餘額範圍組成
- `value`：`Quantity` 餘額，不能為負數

持有者帳戶是規範的，且不含網域。資產定義可以投影於以資料空間限定的網域之下，例如 `payments.universal`。

## 可鑄造性 {#mintability}

資產定義支援以下可鑄造性模式：

| 模式 | 意義 |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | 彈性供應量。資產可以反覆鑄造與銷毀。 |
| `Once` | 固定供應量的代幣。可以鑄造一次，之後可以銷毀。 |
| `Not` | 固定供應量的代幣，可以銷毀，但不能再次鑄造。 |
| `Limited(n)` | 此政策允許在有限次數的額外操作中發行新的資產單位。 |

一般的彈性資產請使用 `Infinitely`；供應量固定或有上限的資產請使用 `Once` 或 `Limited(n)`。除非資產供應量已經確立，否則請勿將 `Not` 作為初始政策。

## 餘額範圍 {#balance-scope}

`balance_scope_policy` 控制餘額如何分組：

- `Global`：每個帳戶與資產定義的組合各有一個餘額分組
- `DataspaceRestricted`：依資料空間情境劃分餘額

當同一個資產定義用於多個 Nexus 資料空間，但餘額必須保持隔離時，限定於資料空間的餘額就很有用。

## 在 Taira 上試用 {#try-it-on-taira}

以下唯讀呼叫會顯示公開 Taira 測試網上真實的資產定義：

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

尋找目前的 Taira XOR 費用資產定義：

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

尋找帶有中繼資料的定義：

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

這三個範例都是讀取操作。若要在 Taira 上鑄造、銷毀或移轉資產，請使用由水龍頭提供資金的帳戶，並依照[連線至 SORA Nexus 資料空間](/zh-hant/get-started/sora-nexus-dataspaces.md)中設有防護條件的流程操作。

每個 `ledger asset mint`、`burn` 與 `transfer` 命令都需要費用支付者。使用 `--fee-payer authority` 由簽署帳戶付款。

## 指令 {#instructions}

您可以使用 Iroha 特殊指令來註冊、鑄造、銷毀與移轉資產：

- [`Register` 與 `Unregister`](/zh-hant/blockchain/instructions.md#un-register)
- [`Mint` 與 `Burn`](/zh-hant/blockchain/instructions.md#mint-burn)
- [`Transfer`](/zh-hant/blockchain/instructions.md#transfer)
- [`SetKeyValue` 與 `RemoveKeyValue`](/zh-hant/blockchain/instructions.md#setkeyvalue-removekeyvalue)

預設適用下列規則：

| 操作 | 可執行者 | 供其他帳戶使用的權杖 |
| --- | --- | --- |
| 在網域中註冊定義 | 網域擁有者 | 無 |
| 鑄造 | 定義擁有者 | `CanMintAssetWithDefinition`、`CanMintAssetToAccount` |
| 銷毀 | 餘額持有者或定義擁有者 | `CanBurnAsset`、`CanBurnAssetWithDefinition` |
| 移轉餘額 | 餘額持有者 | `CanTransferAsset`、`CanTransferAssetWithDefinition` |

定義擁有者也可以限制帳戶：封鎖移轉、限制一段期間內的轉出金額，或限制餘額上限。請參閱[資產移轉控制](/zh-hant/blockchain/financial-instruments.md#asset-transfer-controls)。

另請參閱：

- [CLI 指南](/zh-hant/get-started/operate-iroha-via-cli.md)
- [Rust 教學](/zh-hant/guide/tutorials/rust.md)
- [Python 教學](/zh-hant/guide/tutorials/python.md)
- [JavaScript/TypeScript 教學](/zh-hant/guide/tutorials/javascript.md)
- [資料模型](/zh-hant/blockchain/data-model.md)
- [NFT](/zh-hant/blockchain/nfts.md)
- [原生資產託管](/zh-hant/blockchain/escrow.md)
- [金融工具](/zh-hant/blockchain/financial-instruments.md)
