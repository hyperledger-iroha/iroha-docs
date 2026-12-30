---
translation_locale: zh-hant
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# 送出並驗證交易 {#submit-and-verify-transactions}

## 成果 {#outcome}

預檢 Taira 交易、接受確切的費用報價、簽署並送出交易、等待達到 Applied 最終性，然後依雜湊驗證已提交的交易。

<FlowScene name="feeQuote">

1. 用戶端將未簽署的交易傳送至 Torii，並要求費用報價。
2. Torii 回傳確切的費用。
3. 用戶端將報價加入交易並簽署。
4. 用戶端送出已簽署的交易一次。
5. 驗證節點將其提交至區塊。
6. 用戶端持續查詢狀態，直到讀到 `Applied`。

</FlowScene>

## 先決條件 {#prerequisites}

- 已注資的 `taira.client.toml`，以及由[連線至 Taira](./connect-to-taira.md) 產生的 `TAIRA_ACCOUNT_ID`。
- 目前的 `iroha` CLI 與 `jq`。
- 可隨時捨棄的 Taira 簽署者。不要在 Minamoto 上重複使用其金鑰或這些寫入命令。

## 步驟 {#steps}

### 1. 預先檢查端點、授權主體與費用餘額 {#_1-preflight-the-endpoint-authority-and-fee-balance}

先讀取佇列快照，再證明可以看到授權主體的費用餘額。

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

如果帳戶不存在或沒有費用餘額，請停止。當授權主體無法付款時，即使指令有效，也無法通過費用准入。

### 2. 取得報價、簽署並只送出一次 {#_2-quote-sign-and-submit-once}

CLI 會傳送確切的未簽署酬載以取得費用報價，將已接受的支付意圖繫結至交易，然後簽署並送出。JSON 模式會一併回傳交易雜湊、已簽署的交易與已接受的報價。

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

在此範例中不要使用 `--no-wait`。此命令會等待確認，然後才寫入成功的收據。

### 3. 等待管線的終結狀態 {#_3-wait-for-terminal-pipeline-state}

使用具型別的狀態輔助工具，而不要從 HTTP 已接受或已進入佇列來推斷成功。使用 `--wait` 時，命令會查詢整個網路，並且只有在交易成為 Applied 時才會成功。

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` 與 `Expired` 是終結的失敗狀態，不是可以重試的成功狀態。在變更或重新建構交易之前，請先記錄其原因。

### 4. 讀取已儲存的交易 {#_4-read-the-stored-transaction}

管線狀態回答的是處理是否已完成。交易查詢則驗證已准入的交易是否以相同的雜湊儲存。

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

區塊瀏覽器是同一筆交易的第二個唯讀檢視。它以大寫字母加上總和檢查碼寫出雜湊，格式為 `hash:<HEX>#<CHECKSUM>`。

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

若要傳送您自己的指令，請將指令的 JSON 陣列以管線傳入 `tx stdin`。任何 CLI 寫入命令只要加上 `--emit-instructions`，就會印出其指令而不送出；`--stdin-instructions` 則會將以管線傳入的指令放在命令自身的指令之前。下列範例會在一筆原子交易中傳送兩個指令：

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

對於會變更狀態的指令，最後應查詢已變更的物件。[中繼資料](./metadata.md)、[同質化資產](./fungible-assets.md)與 [NFT](./nfts.md) 範例都包含這些操作後的狀態讀取。

## 驗證 {#verify}

檢查三筆記錄是否都對應同一個雜湊，以及區塊瀏覽器回報的是 `Committed` 而不是 `Rejected`：

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

保留送出收據與最終狀態作為測試佐證。它們包含公開的交易資料，而不包含簽署金鑰。

## 疑難排解 {#troubleshooting}

- HTTP `202` 或已排入佇列的狀態只能證明已准入。請繼續輪詢具型別的狀態，直到出現 Applied、Rejected、Expired，或達到有界的逾時。
- 如果送出操作在回傳雜湊之後逾時，請先查詢該雜湊，再建構另一筆交易。盲目重新送出會產生一份重新報價並重新簽署的酬載。
- 對於絕不可重複傳送的付款，請使用 `tx prepare --journal <DIR> < instructions.json` 簽署，然後使用 `tx submit --journal <DIR>` 傳送。中斷之後，`tx resume` 會追蹤同一筆已簽署的交易，絕不會傳送新的交易。
- 費用報價可能在簽署之前就遭到拒絕。請檢查 `--fee-payer authority`、授權主體的 XOR 餘額，以及網路 ID。
- `Rejected` 通常表示指令驗證、權限、費用或過時狀態的問題。它是已提交的執行失敗記錄，不應重新歸類為傳輸重試。
- 在交易成為 Applied 之後，區塊瀏覽器立即回應 `404`，可能表示您所連線的節點落後一個區塊。重試讀取；不要重新送出交易。
- 如果某個特權指令在所產生的本機網路上可行，但 Taira 予以拒絕，請取得確切的 Taira 權限或受治理的命名空間指派。本機結果不會授予公開網路的授權。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的交易送出與費用報價實作](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [固定提交中的交易確認實作與測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [交易](/zh-hant/blockchain/transactions.md)
- [CLI 指南](/zh-hant/get-started/operate-iroha-via-cli.md)
- [Torii 端點](/zh-hant/reference/torii-endpoints.md)
