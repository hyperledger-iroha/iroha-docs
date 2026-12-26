---
translation_locale: ja
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 統合に関する問題のトラブルシューティング {#troubleshooting-integration-issues}

このセクションでは、Iroha 3 の統合に関するトラブルシューティングのヒントを紹介します。発生している問題がここに記載されていない場合は、[Telegram](https://t.me/hyperledgeriroha) でお問い合わせください。

## クライアントが接続できない {#client-cannot-connect}

クライアント設定が、ピアの Torii アドレスを指していることを確認します：

```toml
torii_url = "http://127.0.0.1:8080/"
```

CLI で確認する場合は、同じファイルを明示的に渡します：

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

ピアを Docker または Kubernetes で実行している場合は、クライアントのプロセスから到達できるホストまたはサービスのアドレスを使用してください。コンテナ内の `127.0.0.1` は、ホストマシンではありません。

公開 Taira のテストでは、まず署名なしのエンドポイントプローブを実行してください：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

これらのコマンドが `502`、TLS、DNS、またはタイムアウトのエラーで失敗する場合は、アカウント鍵やトランザクションペイロードをデバッグする前に、ネットワークの到達可能性を修正するか、公開テストネットのエンドポイントが復旧するのを待ってください。

## トランザクションが拒否される {#transactions-are-rejected}

トランザクションの失敗の多くは、ID または認可の不一致が原因です：

- クライアントが別のネットワークの `chain` または `network_id` を使用している（新しいローカルネットワークを生成した後など）
- アカウントが、ジェネシスでも以前のトランザクションでも登録されていない
- エグゼキューターが必要とする権限トークンまたはロールがアカウントにない
- アカウントがトランザクション手数料を支払えない
- ドメイン ID に、`domain.dataspace` のようなデータスペースの修飾がない

テスト用のトランザクションを送信してください。トランザクションを送信する CLI コマンドでは、必ず `--fee-payer` が必要です。デバッグ中は、エラーを読みやすくするために `--output-format text` を使用してください：

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## クエリが空の結果を返す {#queries-return-empty-results}

クエリの結果が空でも、クエリが失敗したとは限りません。次の点を確認してください：

- オブジェクトを作成するはずのトランザクションがコミットされている
- 照会したドメイン ID、資産定義 ID、またはアカウント ID が正規のものである
- ページネーションやフィルターによって、想定した行が除外されていない
- クライアントが、別のローカルネットワークではなく、意図したネットワークに接続している

ドメインを確認する場合は、最も範囲の広いクエリから始めます：

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## イベントやブロックのストリームが途中で止まる {#event-or-block-streams-stop-early}

ブロックとイベントストリームの例は、Torii のストリーミング API エンドポイントを使用します。ピアが引き続き稼働していることを確認してから、タイムアウトを指定してテストします:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

`--timeout` は、イベントがまだ届いている場合でも、指定した時間が経過すると購読全体を終了します。`ledger blocks` には、`CanReadAllLedgerData` 権限を持つアカウントが必要です。生成されたローカルネットワークのクライアントはこの権限を持っています。

HTTP 連携では、エンドポイントのパスを現在の [Torii エンドポイントリファレンス](/ja/reference/torii-endpoints.md)と比較してください。
