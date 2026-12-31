---
translation_locale: zh-hant
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: claude-opus-5-6+codex
---

# 疑難排解 {#troubleshooting}

請使用同一網路的 URL 與用戶端設定，並替換 `<…>` 中的值。

[我的付款到了嗎？](/zh-hant/get-started/using-iroha.md#did-my-payment-arrive) · [啟動 Iroha 3](/zh-hant/get-started/launch-iroha.md) · [維運手冊](/zh-hant/guide/best-practices/operations.md#runbooks) · [取得支援](./index.md#community)

<DiagnosticGuide />

## 交易卡住了 {#transaction-stuck}

如果送出操作在回傳雜湊之後逾時，請先查詢該雜湊，再建構另一筆交易。盲目重新送出會產生一份重新報價並重新簽署的酬載。

::: details 快速檢查 · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

最後一個命令只有在交易到達 `Applied` 終結狀態之後才會成功。將雜湊保存在測試佐證資料中；絕不可將私鑰或完整的用戶端設定與其一併儲存。

:::

HTTP `202` 或已排入佇列的狀態只能證明已准入。請繼續輪詢具型別的狀態，直到出現 Applied、Rejected、Expired，或達到有界的逾時。

[送出並驗證交易](/zh-hant/cookbook/submit-and-verify-transactions.md#verify)

## 交易遭到拒絕 {#transaction-rejected}

`Rejected` 表示執行失敗。變更指令、權限、手續費支付方式或指令所依賴的狀態前，請先查看拒絕原因。

::: details 快速檢查 · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

費用報價可能在簽署之前就遭到拒絕。請檢查 `--fee-payer authority`、授權主體的 XOR 餘額，以及網路 ID。

:::

**驗證**

排除指出的問題。若獲准重新提交，請用新的雜湊值確認狀態已達 `Applied`。

[交易遭到拒絕](./integration-issues.md#transactions-are-rejected)

## 餘額沒有變化 {#balance-unchanged}

確認網路、收款人與資產。`Applied` 之後，將餘額與預期金額比對。此例查詢 XOR 餘額。

::: details 快速檢查 · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

在交易成為 Applied 之後，區塊瀏覽器立即回應 `404`，可能表示您所連線的節點落後一個區塊。重試讀取；不要重新送出交易。

[查詢回傳空結果](./integration-issues.md#queries-return-empty-results)

## SDK 連線失敗 {#sdk-connection}

在執行應用程式的主機上檢查。修正 URL，等到收到 `Ready` 後再透過 SDK 讀取一次。

::: details 快速檢查 · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` 只用來判斷處理程序是否有回應。流量准入應使用 `/readyz`。它會回應 `Ready`，或回應 `503` 並附上未說明原因的 `service_unavailable` 錯誤。如果收到 `503`，請查看 `/status` 與節點日誌。

:::

如果對等節點在 Docker 或 Kubernetes 中執行，請使用用戶端處理程序可以連線的主機位址或服務位址。容器內的 `127.0.0.1` 並不是主機電腦。

[用戶端無法連線](./integration-issues.md#client-cannot-connect)

## 無法從 Taira 水龍頭領取測試幣 {#faucet-failed}

水龍頭回應代碼為 `account_faucet_disabled` 的 `503`，表示該部署沒有水龍頭。若為 `502` 或逾時，請等待服務恢復。如果 `submit` 遭到中斷，在準備另一筆申領之前，應先以 `taira account faucet resume --journal ./taira-faucet-journal` 繼續現有的申領。

::: details 快速檢查 · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

政策會列出發行者、資產與數量。執行 `prepare` 和 `submit` 後，請確認領取的數量已反映在餘額中。

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[申領測試網 XOR](/zh-hant/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## 事件或區塊串流提前停止 {#event-stream}

`stream_error` 事件表示伺服器偵測到落後或其他終結串流的狀況。Torii 只會傳送該事件一次，然後關閉串流。

::: details 快速檢查 · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

要求取得事件串流，並以 JSON 作為錯誤回應的備援格式。停用 curl 緩衝。命令會在 15 秒後結束；在沒有活動的期間只收到心跳註解，屬於正常情況。

:::

不要傳送 `Last-Event-ID`。Torii 的 SSE 端點是即時分送的串流，而不是可重放的日誌，並會拒絕重放請求。

開啟新串流，查詢帳本目前的狀態以補足中斷期間的空缺。將下一個事件與直接讀取同一物件的結果比對。

[串流事件](/zh-hant/cookbook/stream-events.md#verify)

## 節點沒有產生區塊 {#no-blocks}

`blocks` 是帳本高度，`peers` 是已連線的對等節點數，`queue_size` 是等待中的交易數。驗證節點不會建立空區塊，因此閒置網路的高度維持不變是正常現象。

::: details 快速檢查 · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

若佇列中有工作而所有節點的區塊高度都停滯，請檢查法定人數並恢復連線。若仍無法提交區塊，請通知值班人員。

[共識停止](/zh-hant/guide/best-practices/operations.md#stalled-consensus) · [佇列飽和](/zh-hant/guide/best-practices/operations.md#queue-saturation) · [新網路未產生區塊](./deployment-issues.md#new-network-creates-no-blocks)

## 檢查金鑰 {#check-the-keys}

`iroha3d --config <file> --check-config` 會回報與 `public_key` 不相符的私鑰。

::: details 快速檢查 · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

驗證解析後的設定與可用的創世資料，然後在不繫結網路通訊端的情況下結束。當設定與創世區塊皆有效時，常駐程式會印出 `Ready`；當設定有效但本機沒有創世區塊時，則印出 `Pending`。與實際啟動時相同，如果缺少 SoraNet 傳輸身分或串流身分，會先建立該身分。

:::

- [`public_key`](/zh-hant/reference/peer-config/params.md#param-public-key) 與節點 `secrets/validator.key` 中的金鑰
- [`trusted_peers`](/zh-hant/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/zh-hant/reference/peer-config/params.md#param-trusted-peers-pop)，其中必須包含每個驗證節點的持有證明

[設定問題疑難排解](./configuration-issues.md)
