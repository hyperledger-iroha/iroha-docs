---
translation_locale: ja
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# トラブルシューティング {#troubleshooting}

同じネットワークの URL とクライアント設定を使い、`<…>` の部分を実際の値に置き換えてください。

[支払いは届きましたか?](/ja/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3 の起動](/ja/get-started/launch-iroha.md) · [ランブック](/ja/guide/best-practices/operations.md#runbooks) · [サポートを受ける](./index.md#community)

<DiagnosticGuide />

## トランザクションが進まない {#transaction-stuck}

送信処理がハッシュを返した後にタイムアウトした場合は、別のトランザクションを作成する前にそのハッシュを照会してください。確認せずに再送信すると、手数料見積もり済みで署名済みの新しいペイロードが作成されます。

::: details 簡単な確認 · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

最後のコマンドが成功するのは、トランザクションが終端状態の `Applied` に達した後だけです。ハッシュはテストの証拠として保管してください。秘密鍵やクライアント設定全体を一緒に保存しないでください。

:::

HTTP の `202` またはキュー待ちのステータスが証明するのは、受け入れられたことだけです。Applied、Rejected、Expired のいずれかになるか、上限として定めたタイムアウトに達するまで、型付きのステータスをポーリングし続けてください。

[トランザクションを送信して検証する](/ja/cookbook/submit-and-verify-transactions.md#verify)

## トランザクションが拒否される {#transaction-rejected}

`Rejected` は実行に失敗したことを示します。命令、権限、手数料の支払い方法、または命令が依存する状態を変更する前に、拒否理由を確認してください。

::: details 簡単な確認 · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

手数料の見積もりは、署名の前に拒否されることがあります。`--fee-payer authority`、認可主体の XOR 残高、ネットワーク ID を確認してください。

:::

**確認する**

表示された原因を解消します。新たに送信する許可がある場合は、新しいハッシュで状態が `Applied` になったことを確認します。

[トランザクションが拒否される](./integration-issues.md#transactions-are-rejected)

## 残高が変わらない {#balance-unchanged}

ネットワーク、受取人、資産を確認します。`Applied` の後で残高を想定額と照合します。ここでは XOR の残高を取得します。

::: details 簡単な確認 · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

Applied の直後にエクスプローラーが `404` を返す場合、接続先のノードが 1 ブロック遅れている可能性があります。読み取りを再試行してください。トランザクションを再送信しないでください。

[クエリが空の結果を返す](./integration-issues.md#queries-return-empty-results)

## SDK から接続できない {#sdk-connection}

アプリの実行環境から確認します。URL を修正し、`Ready` を待って SDK で再度読み取ります。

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

ピアを Docker または Kubernetes で実行している場合は、クライアントのプロセスから到達できるホストまたはサービスのアドレスを使用してください。コンテナ内の `127.0.0.1` は、ホストマシンではありません。

[クライアントが接続できない](./integration-issues.md#client-cannot-connect)

## Taira のフォーセットで入金できない {#faucet-failed}

フォーセットがコード `account_faucet_disabled` を伴う `503` を返した場合、このデプロイ環境にフォーセットはありません。`502` やタイムアウトの場合は、サービスが回復するまで待ってください。`submit` が中断された場合は、別の請求を準備する前に `taira account faucet resume --journal ./taira-faucet-journal` を実行し、既存の請求を続行してください。

::: details 簡単な確認 · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

ポリシーには発行者、資産、数量が記載されています。`prepare` と `submit` の実行後に、請求した数量が残高に反映されたことを確認してください。

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[テストネットの XOR を請求する](/ja/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## イベントやブロックのストリームが途中で止まる {#event-stream}

`stream_error` イベントは、サーバーが遅延、またはストリームを終了させる別の状態を検出したことを示します。Torii はそのイベントを 1 回送信し、ストリームを閉じます。

::: details 簡単な確認 · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

イベントストリームを要求し、エラーレスポンス用のフォールバックとして JSON を指定します。curl のバッファリングは無効にしてください。コマンドは 15 秒後に終了します。動きの少ない時間帯にハートビートのコメントだけを受信するのは正常です。

:::

`Last-Event-ID` を送信しないでください。Torii の SSE エンドポイントは、リアルタイムのファンアウトストリームであってリプレイログではないため、リプレイのリクエストを拒否します。

新しいストリームを開き、台帳の現在の状態を照会して欠落を補います。次のイベントを同じオブジェクトの直接の読み取り結果と照合してください。

[イベントをストリーミングする](/ja/cookbook/stream-events.md#verify)

## ノードがブロックを生成しない {#no-blocks}

`blocks` は台帳の高さ、`peers` は接続中のピアの数、`queue_size` は待機中のトランザクションの数です。バリデーターは空のブロックを作成しないため、アイドル状態のネットワークで高さが変わらないのは正常です。

::: details 簡単な確認 · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

キューに処理待ちの項目があり、全ピアで高さが止まっていれば、定足数を確認して通信を復旧します。コミットが再開しない場合は当番の担当者に連絡します。

[コンセンサスの停止](/ja/guide/best-practices/operations.md#stalled-consensus) · [キューの飽和](/ja/guide/best-practices/operations.md#queue-saturation) · [新しいネットワークでブロックが作成されない](./deployment-issues.md#new-network-creates-no-blocks)

## 鍵を確認する {#check-the-keys}

`iroha3d --config <file> --check-config` は、`public_key` と対応していない秘密鍵を報告します。

::: details 簡単な確認 · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

解決済みの設定と利用可能なジェネシス関連データを検証し、ネットワークソケットをバインドせずに終了します。デーモンは、設定とジェネシスが有効な場合は `Ready` を、設定は有効でもジェネシスブロックがローカルにない場合は `Pending` を出力します。実際の起動時と同じく、SoraNet のトランスポート用アイデンティティやストリーミング用アイデンティティがない場合は、最初に作成します。

:::

- [`public_key`](/ja/reference/peer-config/params.md#param-public-key) と、ノードの `secrets/validator.key` にある鍵
- [`trusted_peers`](/ja/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ja/reference/peer-config/params.md#param-trusted-peers-pop)。すべてのバリデーターの所有証明を含んでいる必要があります。

[設定に関する問題のトラブルシューティング](./configuration-issues.md)
