---
translation_locale: zh-hant
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex
---

# 整合問題疑難排解 {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/zh-hant/reference/binaries.md)

[交易卡住了](./overview.md#transaction-stuck) · [餘額沒有變化](./overview.md#balance-unchanged) · [無法從 Taira 水龍頭領取測試幣](./overview.md#faucet-failed)

## 用戶端無法連線 {#client-cannot-connect}

檢查用戶端設定是否指向對等節點的 Torii 位址：

```toml
torii_url = "http://127.0.0.1:8080/"
```

進行 CLI 檢查時，請明確傳入同一個檔案：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

如果對等節點在 Docker 或 Kubernetes 中執行，請使用用戶端處理程序可以連線的主機位址或服務位址。容器內的 `127.0.0.1` 並不是主機電腦。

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

進行公開的 Taira 測試時，先以未簽署的端點探測開始：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

如果這些命令因 `502`、TLS、DNS 或逾時錯誤而失敗，請先修正網路連線，或等待公開測試網端點恢復，再對帳戶金鑰或交易酬載進行偵錯。

**驗證**

在執行應用程式的主機上檢查。修正 URL，等到收到 `Ready` 後再透過 SDK 讀取一次。

## 交易遭到拒絕 {#transactions-are-rejected}

大多數交易失敗是由身分或授權不相符所造成：

- 用戶端使用了另一個網路的 `chain` 或 `network_id`，例如在您產生新的本機網路之後
- 帳戶未在創世區塊中註冊，也未由先前的交易註冊
- 帳戶缺少執行器所需的權限權杖或角色
- 帳戶無法支付交易費用
- 網域 ID 缺少資料空間限定名稱，例如 `domain.dataspace`

[交易遭到拒絕](./overview.md#transaction-rejected)

## 查詢回傳空結果 {#queries-return-empty-results}

空的查詢結果不一定表示查詢失敗。請檢查：

- 應建立該物件的交易是否已提交
- 所查詢的網域、資產定義或帳戶 ID 是否為規範形式
- 分頁或篩選條件是否沒有排除預期的列
- 用戶端是否連線至預期的網路，而不是另一個本機網路

檢查網域時，請從範圍最廣的查詢開始：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[餘額沒有變化](./overview.md#balance-unchanged)

## 事件或區塊串流提前停止 {#event-or-block-streams-stop-early}

區塊與事件串流範例依賴 Torii 串流端點。請確認對等節點仍在執行，然後以逾時設定進行測試：

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` 會在該時間過後結束整個訂閱，即使事件仍在陸續到達也一樣。`ledger blocks` 需要具有 `CanReadAllLedgerData` 權限的帳戶。產生的本機網路用戶端具有此權限。

[事件或區塊串流提前停止](./overview.md#event-stream)

對於 HTTP 整合，請將您的端點路徑與目前的 [Torii 端點參考](/zh-hant/reference/torii-endpoints.md)比較。
