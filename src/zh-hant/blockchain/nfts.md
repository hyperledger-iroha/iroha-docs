---
translation_locale: zh-hant
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

Iroha NFT 是具有單一擁有者的唯一帳本物件。當記錄需要自己的身分、中繼資料、生命週期事件與擁有權移轉語意，但不需要數值餘額時，請使用 NFT。

與數值型[資產](/zh-hant/blockchain/assets.md)不同，NFT 沒有精確度、可鑄造性或每個帳戶的數量。NFT 以單一已註冊物件的形式存在，擁有權直接記錄於該物件上。

## 結構 {#structure}

已註冊的 `Nft` 包含：

- `id`：`NftId`
- `content`：描述該 NFT 的中繼資料
- `owned_by`：擁有該 NFT 的帳戶

`content` 欄位是一個 `Metadata` 對應表。請保持精簡：在其中儲存描述性欄位、穩定的參照、雜湊、URI 或 SoraFS 路徑。大型文件、媒體或頻繁變動的應用程式狀態應儲存在鏈外，只在 NFT 上保留可驗證的參照。

## 在 Taira 上試用 {#try-it-on-taira}

檢查公開的 Taira 測試網目前是否有 NFT 記錄：

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

檢查即時 OpenAPI 文件中，節點所公開的 NFT 路由：

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

在公開測試網上，空的 `items` 陣列是有效的回應。這表示目前這一頁沒有任何 NFT，而不是無法使用 NFT 指令。

## NFT ID {#nft-ids}

`NftId` 使用以下文字形式：

```text
name$domain
name$domain.dataspace
```

例如，`badge$docs.universal` 識別 `docs.universal` 網域中的 `badge` NFT。如果省略資料空間，剖析器會使用 `universal` 資料空間，因此 `badge$docs` 會解析為 `badge$docs.universal`。

請為 NFT ID 使用穩定的名稱。此 ID 是指令、查詢、權限、事件篩選器與應用程式參照所使用的物件身分。

## 生命週期 {#lifecycle}

NFT 生命週期操作使用 Iroha 特殊指令：

- [`Register`](/zh-hant/blockchain/instructions.md#un-register) 會以初始 `content` 建立 NFT。簽署的帳戶成為擁有者。
- [`Unregister`](/zh-hant/blockchain/instructions.md#un-register) 移除 NFT。
- [`Transfer`](/zh-hant/blockchain/instructions.md#transfer) 變更 `owned_by`。
- [`SetKeyValue` 與 `RemoveKeyValue`](/zh-hant/blockchain/instructions.md#setkeyvalue-removekeyvalue) 更新 NFT 中繼資料。

## 在本機試用 {#try-it-locally}

這些範例假設您已啟動本機網路，並擁有依照 [CLI 指南](/zh-hant/get-started/operate-iroha-via-cli.md)產生的用戶端設定。會送出交易的命令以 `--fee-payer authority` 指名費用支付者：

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

產生的本機網路不會為其用戶端註冊應用程式網域。請將 `NFT_DOMAIN` 設為簽署帳戶擁有的網域，或該帳戶具有 `CanRegisterNft` 權限的網域。若要建立網域，請使用[網域](/zh-hant/blockchain/domains.md#registration)所述的宣告式 `app alias setup plan` 與 `app alias setup apply` 流程。

註冊 NFT。註冊時會從標準輸入讀取初始內容 JSON：

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

直接檢視 NFT，然後列出所有 NFT：

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

新增中繼資料鍵，然後再次讀取 NFT：

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

移除該中繼資料鍵：

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

您也可以選擇轉移 NFT。使用 `ledger nft get` 從 `owned_by` 讀取目前擁有者，並使用 `account list --all` 尋找目的帳戶 ID。

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

完成演練後，移除範例 NFT。NFT 所在網域的擁有者可以將其移除，即使它已移轉至其他帳戶也一樣：

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## 查詢與事件 {#queries-and-events}

使用 [`FindNfts`](/zh-hant/reference/queries.md#assets-nfts-and-rwas) 列出 NFT，使用 [`FindNftById`](/zh-hant/reference/queries.md#assets-nfts-and-rwas) 讀取單一項目，並使用 [`FindNftsByAccountId`](/zh-hant/reference/queries.md#assets-nfts-and-rwas) 列出某個帳戶所擁有的 NFT。

NFT 的註冊、刪除、移轉與中繼資料更新都會發出 NFT 資料事件。訂閱帳本變更，或建置會對 NFT 生命週期事件做出反應的觸發器時，請使用 `Nft` 資料事件篩選器。

## 權限 {#permissions}

網域擁有者控制網域中的 NFT。NFT 的擁有者可以移轉它，但若沒有權杖，則無法變更其內容或將其移除：

| 動作 | 預設可執行者 | 其他帳戶所需的權杖 |
| --- | --- | --- |
| 註冊 NFT | 網域擁有者 | `CanRegisterNft` |
| 取消註冊 NFT | 網域擁有者 | `CanUnregisterNft` |
| 移轉 NFT | NFT 擁有者或網域擁有者 | `CanTransferNft` |
| 變更 NFT 內容 | 網域擁有者 | `CanModifyNftMetadata` |

這些規則由網路的[執行器](/zh-hant/blockchain/permissions.md#runtime-validators)強制執行，因此網路可以透過升級執行器來自訂授權。預設權杖清單請參閱[權限權杖](/zh-hant/reference/permissions.md)。

## 出售 NFT {#selling-nfts}

單純的移轉不會收取款項。資料模型也提供固定價格出售：賣方以某個價格提供 NFT，買方則在一個步驟中付款並取得它。預設執行器會拒絕這些指令。請參閱 [NFT 出售要約](/zh-hant/blockchain/financial-instruments.md#nft-offers)。

## 選用 NFT {#choosing-nfts}

對於重視唯一性與擁有權的記錄，請使用 NFT：

- 憑證、徽章、授權許可與鑑證
- 會員資格或存取記錄
- 與身分繫結或由帳戶擁有的應用程式記錄
- 對鏈外媒體、文件或資訊清單的參照

同質化餘額請使用數值資產；如果資料只是現有帳本物件的精簡屬性，則使用一般的[中繼資料](/zh-hant/blockchain/metadata.md)。

另請參閱：

- [資產](/zh-hant/blockchain/assets.md)
- [中繼資料](/zh-hant/blockchain/metadata.md)
- [指令](/zh-hant/blockchain/instructions.md)
- [查詢](/zh-hant/blockchain/queries.md)
