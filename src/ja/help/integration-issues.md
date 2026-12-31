---
translation_locale: ja
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# 統合に関する問題のトラブルシューティング {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

[トランザクションが進まない](./overview.md#transaction-stuck) · [残高が変わらない](./overview.md#balance-unchanged) · [Taira のフォーセットで入金できない](./overview.md#faucet-failed)

## クライアントが接続できない {#client-cannot-connect}

クライアント設定が、ピアの Torii アドレスを指していることを確認します：

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI で確認する場合は、同じファイルを明示的に渡します：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

ピアを Docker または Kubernetes で実行している場合は、クライアントのプロセスから到達できるホストまたはサービスのアドレスを使用してください。コンテナ内の `127.0.0.1` は、ホストマシンではありません。

::: details 簡単な確認 · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` は、プロセスが応答するかどうかの判断にのみ使用してください。トラフィックの受け入れ判断には `/readyz` を使用します。応答は、`Ready`、または理由を示さない `service_unavailable` エラーを伴う `503` です。`503` が返された場合は、`/status` とピアのログを確認してください。

:::

公開 Taira のテストでは、まず署名なしのエンドポイントプローブを実行してください：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

これらのコマンドが `502`、TLS、DNS、またはタイムアウトのエラーで失敗する場合は、アカウント鍵やトランザクションペイロードをデバッグする前に、ネットワークの到達可能性を修正するか、公開テストネットのエンドポイントが復旧するのを待ってください。

**確認する**

アプリの実行環境から確認します。URL を修正し、`Ready` を待って SDK で再度読み取ります。

## トランザクションが拒否される {#transactions-are-rejected}

トランザクションの失敗の多くは、ID または認可の不一致が原因です：

- クライアントが別のネットワークの `chain` または `network_id` を使用している（新しいローカルネットワークを生成した後など）
- アカウントが、ジェネシスでも以前のトランザクションでも登録されていない
- エグゼキューターが必要とする権限トークンまたはロールがアカウントにない
- アカウントがトランザクション手数料を支払えない
- ドメイン ID に、`domain.dataspace` のようなデータスペースによる修飾がない

[トランザクションが拒否される](./overview.md#transaction-rejected)

## クエリが空の結果を返す {#queries-return-empty-results}

クエリの結果が空でも、クエリが失敗したとは限りません。次の点を確認してください：

- オブジェクトを作成するはずのトランザクションがコミットされている
- 照会したドメイン ID、資産定義 ID、またはアカウント ID が正規のものである
- ページネーションやフィルターによって、想定した行が除外されていない
- クライアントが、別のローカルネットワークではなく、意図したネットワークに接続している

ドメインを確認する場合は、最も範囲の広いクエリから始めます：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[残高が変わらない](./overview.md#balance-unchanged)

## イベントやブロックのストリームが途中で止まる {#event-or-block-streams-stop-early}

ブロックとイベントストリームの例は、Torii のストリーミングエンドポイントを使用します。ピアが引き続き稼働していることを確認してから、タイムアウトを指定してテストします:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` は、イベントがまだ届いている場合でも、指定した時間が経過すると購読全体を終了します。`ledger blocks` には、`CanReadAllLedgerData` 権限を持つアカウントが必要です。生成されたローカルネットワークのクライアントはこの権限を持っています。

[イベントやブロックのストリームが途中で止まる](./overview.md#event-stream)

HTTP 連携では、エンドポイントのパスを現在の [Torii エンドポイントリファレンス](/ja/reference/torii-endpoints.md)と比較してください。
