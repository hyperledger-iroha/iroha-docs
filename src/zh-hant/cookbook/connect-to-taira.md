---
translation_locale: zh-hant
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 連線至 Taira {#connect-to-taira}

## 成果 {#outcome}

確認可以連線至 Taira，從本機用戶端設定衍生規範 I105 帳戶 ID，以測試網 XOR 為簽署者注資，並送出一筆已取得費用報價的測試交易。此範例絕不會向 Minamoto 傳送寫入操作。

## 先決條件 {#prerequisites}

- `curl`、`jq`、Python 3.11 或更新版本，以及[安裝 Iroha 3](/zh-hant/get-started/install-iroha.md) 中的 `iroha` 與 `kagami` 二進位檔。
- 以 Taira 的鏈、網路 ID、端點、帳戶設定檔與專用測試網金鑰建立的 `taira.client.toml`。依照[建立 Taira 用戶端設定](/zh-hant/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)操作，且不要將該檔案及其金鑰納入版本控制。

## 步驟 {#steps}

### 1. 區分存活狀態與就緒狀態 {#_1-separate-liveness-from-readiness}

`/livez` 與 `/readyz` 是純文字探測端點，而 `/status` 會回傳 JSON。執行中的節點若尚無法參與共識，從 `/readyz` 回傳 `503` 是正常現象。

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

`/livez` 只用來判斷處理程序是否有回應。流量准入應使用 `/readyz`。它會回應 `Ready`，或回應 `503` 並以一句話說明原因。

### 2. 執行公開診斷 {#_2-run-the-public-diagnostics}

此檢查是唯讀的，且不會載入簽署者設定：

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

如果診斷工具回報確定的 DNS、TLS、鏈或端點故障，請不要繼續進行寫入。公開佇列飽和是暫時現象；請等待，並依有界的政策重試。

### 3. 衍生 Taira 帳戶 ID 而不輸出機密 {#_3-derive-the-taira-account-id-without-printing-a-secret}

只從設定中讀取公鑰，然後使用 Taira I105 設定檔進行編碼。帳戶 ID 不包含網域。

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

輸出是不含網域的規範 I105 位址。`wallet@payments.universal` 之類的名稱是別名，必須先解析，才能用於要求嚴格的帳戶欄位。

### 4. 申領測試網 XOR {#_4-claim-testnet-xor}

Taira 以 XOR（`xor#universal`）收取費用。讀取水龍頭政策、準備已簽署的申領，然後送出。如果您的帳戶不存在，水龍頭會建立帳戶，並支付該筆申領的費用。

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` 會求解水龍頭的工作量證明難題，並將已簽署的申領儲存在新目錄中。`submit` 會傳送該申領並等待結果。接著讀取餘額：

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` 之後執行 `musubi wallet fund`，可用兩個命令完成相同的工作，並使用由 Musubi 管理的金鑰。

## 驗證 {#verify}

送出一個日誌指令，保留 JSON 收據，並等待達到 Applied 的最終性。明確選擇的 `--fee-payer authority` 是您所簽署內容的一部分，而 CLI 會在簽署之前取得確切的費用報價。省略 `--no-wait` 會使送出操作等待確認；明確的狀態讀取則可證明最終的管線狀態。

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

最後一個命令只有在交易到達 `Applied` 終結狀態之後才會成功。將雜湊保存在測試佐證資料中；絕不可將私鑰或完整的用戶端設定與其一併儲存。

## 疑難排解 {#troubleshooting}

- 當 `/livez` 與 `/status` 正常運作時，`/readyz` 仍可能回傳 `503`。請等待節點就緒；重新產生金鑰不會改變其就緒狀態。
- 水龍頭回應 `404` 表示該部署沒有水龍頭。`502` 或逾時屬於公開服務故障；請稍後重試。如果 `submit` 遭到中斷，在準備另一筆申領之前，應先執行 `taira account faucet resume --journal ./taira-faucet-journal`。
- 網路 ID 錯誤表示 Taira 已重設，或設定屬於另一個網路。將 `network_id` 與維運人員公布的值比較。
- I105 前綴錯誤表示公鑰是以錯誤的設定檔編碼的。請重新執行 `iroha tools address convert --profile taira`。
- 費用報價遭拒絕，通常表示授權主體沒有 XOR，或沒有明確選擇費用支付者。
- 即使此測試成功，註冊、鑄造或命名空間管理仍可能遭到拒絕。這些操作需要另外的執行階段權限；尚未獲得 Taira 存取權時，請在產生的本機網路上演練。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的 Taira CLI 診斷與水龍頭原始碼](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [固定提交中的明確費用選擇與 CLI 送出原始碼](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Taira 帳戶與水龍頭指南](/zh-hant/get-started/sora-nexus-dataspaces.md)
- [用戶端設定](/zh-hant/guide/configure/client-configuration.md)
- [交易](/zh-hant/blockchain/transactions.md)
