---
translation_locale: zh-hant
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## 成果 {#outcome}

檢視 Taira 的 NFT 狀態，然後在已產生的本機網路上註冊、更新、移轉並查詢一個唯一的 NFT。此工作流程使用完整限定的 `name$domain.dataspace` NFT ID 與規範的 I105 擁有者 ID。

## 先決條件 {#prerequisites}

- `curl`、`jq`，以及目前版本的 `iroha`、`kagami` 與 `musubi` 二進位檔。
- 唯讀的 Taira 存取。
- 若要進行寫入，需要依照[啟動 Iroha](/zh-hant/get-started/launch-iroha.md) 產生的本機網路、`./localnet/client.toml`，以及位於 `http://127.0.0.1:8080` 的 Torii。

## 步驟 {#steps}

### 1. 檢視公開的 Taira 集合 {#_1-inspect-the-public-taira-collection}

空頁面是成功的讀取結果：它表示所請求的頁面中沒有可見的 NFT。

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT 是唯一的記錄，而不是數值餘額。它們具有一個 ID、一個擁有者，以及一個由 JSON 值組成的精簡映射。集合將該映射稱為 `metadata`；NFT 記錄與 `iroha` CLI 則稱之為 `content`。

### 2. 準備本機擁有者 ID {#_2-prepare-local-owner-ids}

NFT 屬於某個網域，而網域的擁有者可以在其中註冊 NFT。為本機用戶端帳戶取得一個網域：

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

在不洩漏私鑰的情況下衍生用戶端的帳戶 ID，然後建立用來接收 NFT 的第二個帳戶：

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

如果您已經在此網路上執行過其他範例，可略過 `musubi`、`kagami` 與 `account register` 命令，只設定變數。

`$` 分隔符號是 NFT 文字形式的一部分。應保留完整的 `docs.universal` 網域與資料空間後綴。

### 3. 註冊含有初始內容的 NFT {#_3-register-the-nft-with-initial-content}

CLI 會從標準輸入讀取初始 JSON 物件。目前的授權主體會成為擁有者。

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. 更新內容映射 {#_4-update-the-content-map}

中繼資料值為 JSON。設定某個鍵會插入或取代該項目，而不會取代整筆 NFT 記錄。

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. 移轉擁有權 {#_5-transfer-ownership}

提供兩個規範的 I105 帳戶 ID。別名必須先解析，才能用作 `--from` 或 `--to`。

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning 權限邊界

使用 `taira.client.toml` 以及您的帳戶在 Taira 上租用的網域時，相同的命令也能在該網路上執行。若帳戶不擁有該網域或 NFT，則需要確切的權限：`CanRegisterNft`、`CanTransferNft`、`CanUnregisterNft` 或 `CanModifyNftMetadata`。

:::

### 6. 在合約中使用 NFT {#_6-use-nfts-in-a-contract}

對於由合約擁有的工作流程，Kotodama 提供具型別的 NFT 主機呼叫。此範例會註冊一個 NFT、移轉它、更新其內容，然後將其移除：

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

這兩個固定的帳戶 ID 是測試值，並不是 CLI 操作說明中的 `CURRENT_OWNER` 與 `NEW_OWNER`。若為應用程式合約，應將帳戶作為引數傳入，然後透過[智慧合約](./smart-contracts.md)編譯、測試、部署並呼叫合約。合約以自己的帳本帳戶執行動作，因此該帳戶需要對網域與 NFT 具有管理權限。

## 驗證 {#verify}

直接讀取該 NFT，並斷言其擁有者已變更，而內容仍附於其上：

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

若要尋找某個帳戶擁有的所有 NFT，請篩選集合：

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## 疑難排解 {#troubleshooting}

- NFT ID 一律應寫成完整的 `name$domain.dataspace` 形式。在 shell 中，應以單引號括住，以免 `$` 被展開。
- 重複註冊相同的 NFT ID 會遭到拒絕。請使用全新的本機網路，或為不同的記錄選擇穩定的新 ID。
- 中繼資料輸入必須是標準輸入上的有效 JSON。沒有 JSON 引號的 shell 字串不是中繼資料值。
- 由目前所有者以外的帳戶簽署的轉移，需要擁有該 NFT 的域名或具備確切的 `CanTransferNft` 授權；更改 `--from` 不會改變簽署者。
- 轉移只會變更 `owned_by`。後設資料更新和取消註冊仍由域名所有者，或持有該 NFT 的 `CanModifyNftMetadata` 或 `CanUnregisterNft` 的帳戶負責；新所有者可以再將其轉移出去。
- Taira 可能回傳空的 NFT 集合。不要將 `items: []` 視為 NFT 指令無法使用的證明。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的 NFT 整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [固定提交中的 Kotodama NFT 主機呼叫測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [固定提交中確切的 Kotodama NFT 生命週期測試資料](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [固定提交中的 Kotodama 文件範例測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/zh-hant/blockchain/nfts.md)
- [中繼資料](/zh-hant/blockchain/metadata.md)
- [指令](/zh-hant/blockchain/instructions.md)
- [權限權杖](/zh-hant/reference/permissions.md)
