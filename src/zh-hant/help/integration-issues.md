---
translation_locale: zh-hant
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 整合問題疑難排解 {#troubleshooting-integration-issues}

本節提供 Iroha 3 整合的疑難排解提示。如果此處未說明您遇到的問題，請透過 [Telegram](https://t.me/hyperledgeriroha) 與我們聯絡。

## 用戶端無法連線 {#client-cannot-connect}

檢查用戶端設定是否指向對等節點的 Torii 位址：

```toml
torii_url = "http://127.0.0.1:8080/"
```

進行 CLI 檢查時，請明確傳入同一個檔案：

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

如果對等節點在 Docker 或 Kubernetes 中執行，請使用用戶端處理程序可以連線的主機位址或服務位址。容器內的 `127.0.0.1` 並不是主機電腦。

進行公開的 Taira 測試時，先以未簽署的端點探測開始：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

如果這些命令因 `502`、TLS、DNS 或逾時錯誤而失敗，請先修正網路連線，或等待公開測試網端點恢復，再對帳戶金鑰或交易酬載進行偵錯。

## 交易遭到拒絕 {#transactions-are-rejected}

大多數交易失敗是由身分或授權不相符所造成：

- 用戶端使用了另一個網路的 `chain` 或 `network_id`，例如在您產生新的本機網路之後
- 帳戶未在創世區塊中註冊，也未由先前的交易註冊
- 帳戶缺少執行器所需的權限權杖或角色
- 帳戶無法支付交易費用
- 網域 ID 缺少資料空間限定，例如 `domain.dataspace`

送出測試交易。每個送出交易的 CLI 命令都需要 `--fee-payer`。偵錯時請使用 `--output-format text`，讓錯誤更容易閱讀：

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## 查詢回傳空結果 {#queries-return-empty-results}

空的查詢結果不一定表示查詢失敗。請檢查：

- 應建立該物件的交易是否已提交
- 所查詢的網域、資產定義或帳戶 ID 是否為規範形式
- 分頁或篩選條件是否沒有排除預期的列
- 用戶端是否連線至預期的網路，而不是另一個本機網路

檢查網域時，請從範圍最廣的查詢開始：

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## 事件或區塊串流提前停止 {#event-or-block-streams-stop-early}

區塊與事件串流範例依賴 Torii 串流端點。請確認對等節點仍在執行，然後以逾時設定進行測試：

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` 會在該時間過後結束整個訂閱，即使事件仍在陸續到達也一樣。`ledger blocks` 需要具有 `CanReadAllLedgerData` 權限的帳戶。產生的本機網路用戶端具有此權限。

對於 HTTP 整合，請將您的端點路徑與目前的 [Torii 端點參考](/zh-hant/reference/torii-endpoints.md)比較。
