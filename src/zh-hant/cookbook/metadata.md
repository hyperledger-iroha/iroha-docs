---
translation_locale: zh-hant
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 中繼資料 {#metadata}

## 成果 {#outcome}

讀取 Taira 上的中繼資料，使用明確支付費用的交易設定並驗證一個帳戶中繼資料值，然後再移除該值。中繼資料是一個由 JSON 值組成的小型映射，儲存在帳戶、網域、資產定義、NFT 或觸發器上。

## 先決條件 {#prerequisites}

- `curl`、`jq`、Python 3.11 或更新版本，以及目前的 `iroha` CLI。
- 來自[連線至 Taira](./connect-to-taira.md) 且已注資的 `taira.client.toml`。
- 對目標帳戶中繼資料的授權。此範例以所設定的授權主體本身為目標；若要使用其他帳戶，需要確切的權限。

## 步驟 {#steps}

### 1. 不使用簽署者讀取中繼資料 {#_1-read-metadata-without-a-signer}

中繼資料是經過檢查的 `Name` 至 JSON 對映。空的對映與空的篩選輸出都是有效的結果。

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

中繼資料適用於小型的描述欄位或索引欄位。大型酬載請放在帳本之外，並改為儲存摘要、URI 或 SoraFS 參照。

### 2. 衍生目標帳戶 {#_2-derive-the-target-account}

只從 Taira 設定讀取公鑰，並將其轉換為不含網域的規範 I105 形式。

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. 設定一個 JSON 值 {#_3-set-one-json-value}

從標準輸入讀取的 JSON 會成為該帳戶的 `cookbook_profile` 值。它必須是[規範 JSON](/zh-hant/blockchain/metadata.md#json-input-for-the-cli)：鍵經過排序、沒有空格，且結尾沒有換行。全域的 `--metadata <PATH>` 選項則不同：它會將映射附加到交易本身，而不是帳戶。

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI 會在簽署前給出以 Taira 費用資產計價的確切費用報價，然後提交，並在返回前等待 Applied 最終性。

::: warning 權限邊界

網路的執行器決定誰可以變更各個物件。更新另一個帳戶通常需要 `CanModifyAccountMetadata`；網域、資產定義、NFT 與觸發器各有針對特定目標的中繼資料權限。若要在本機演練，請使用 `./localnet/client.toml` 與該帳戶的規範 I105 ID 執行相同的命令。

:::

### 4. 移除鍵 {#_4-remove-the-key}

先讀取已提交的值，再送出獨立的移除交易。

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

若為 Python 應用程式，對應的具型別建構器是 `Instruction.set_account_key_value` 與 `Instruction.remove_account_key_value`；請使用 [Python 教學](/zh-hant/guide/tutorials/python.md#shared-setup)中會等待結果的輔助函式送出。

## 驗證 {#verify}

設定交易之後，`meta get` 必須回傳含有 `version: 1` 的物件。移除之後，直接查詢不得再回傳任何值：

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

另外進行的帳戶讀取，可以區分缺少中繼資料鍵與網路或帳戶故障。正式環境的程式碼在設定之後，還應驗證完整的 JSON 值。

## 疑難排解 {#troubleshooting}

- 標準輸入必須包含一個有效的 JSON 值。字串需要 JSON 引號；物件與陣列的格式必須正確。
- 中繼資料鍵是 `Name` 值，剖析後區分大小寫。請維持一組穩定的鍵名稱，而不要在每次結構描述變更時建立帶版本的鍵。
- `--metadata` 是交易中繼資料，不會設定帳本物件的中繼資料。若要設定後者，請使用該實體的 `meta set` 子命令。
- 如果寫入之後立即讀到舊值，可能表示讀取請求到達的節點落後一個區塊。重新送出之前，先重試查詢。
- 權限拒絕會指出目標物件與授權邊界。請在本機演練，或申請確切的權杖；不要為了避開存取控制，而將私人的應用程式資料移至公開的中繼資料欄位。
- 絕不要在中繼資料中儲存私鑰、原始的個人識別資訊、存取權杖或大型文件。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的中繼資料查詢整合測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [固定提交中的 Python SDK 交易建構器](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [中繼資料](/zh-hant/blockchain/metadata.md)
- [中繼資料與帳本儲存方式的選擇](/zh-hant/guide/configure/metadata-and-store-assets.md)
- [指令參考](/zh-hant/reference/instructions.md)
- [權限權杖](/zh-hant/reference/permissions.md)
