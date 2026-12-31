---
translation_locale: ja
translation_source: /guide/best-practices/operations.md
translation_source_hash: 08b7cd72ef330f75260c2d29121e61be5cdcf44bd0121ef4f629bab2677c04ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+reviewed-first-release-source-amendment
---

# 運用 {#operations}

運用の準備が整っているとは、バリデーターホストへの場当たり的なアクセスに頼らずに、ネットワークを観測、変更、バックアップ、復旧できることを意味します。

## 可観測性 {#observability}

- テレメトリプロファイルは意図を持って選択してください。既定の `operator` は、`/status` と、運用者鍵で署名されたリクエストに対する Sumeragi ステータスのルートを提供します。`/metrics` が必要な場合は `extended` を、開発者向けルートも必要なテスト実行中は `full` を使用してください。
- 受け入れたスループット、拒否したスループット、コミットのレイテンシ、キューの深さ、キューの飽和、ビュー変更、破棄されたコンセンサスメッセージ、ストレージの逼迫をダッシュボードに表示してください。
- ステータスのスナップショット、収集したメトリクス、ログ、デプロイの設定は、同じインシデントまたはベンチマークのアーティファクト一式にまとめて保管してください。
- キューの継続的な増加、予期しない拒否の急増、ブロックの高さの停滞、ビュー変更の頻発、ピアの健全性の変化に対してアラートを設定してください。

[パフォーマンスとメトリクス](/ja/guide/advanced/metrics.md)を参照してください。

## ランブック {#runbooks}

- ネットワークピアの再起動、Torii の劣化、鍵の漏洩、権限ミス、手数料スポンサーの枯渇、停止したキュー、ネットワーク分断の症状についてのランブックを作成してください。
- 特にピアの登録、権限の付与、パラメーターの変更では、書き込み操作の前に行う読み取り専用の確認を正確に記載してください。
- 緊急連絡先とエスカレーションのルールに非公開の運用データが含まれる場合は、ドキュメントのリポジトリの外で管理してください。
- インシデント、リハーサル、大規模なアップグレードのたびに、ランブックを見直してください。

[運用セキュリティ](/ja/guide/security/operational-security.md)を参照してください。

複数のピアで数回測定し、比較します。例ではローカルネットワークを使います。

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

### コンセンサスの停止 {#stalled-consensus}

`blocks` は台帳の高さ、`peers` は接続中のピアの数、`queue_size` は待機中のトランザクションの数です。バリデーターは空のブロックを作成しないため、アイドル状態のネットワークで高さが変わらないのは正常です。

キューに処理待ちの項目があり、全ピアで高さが止まっていれば、定足数を確認して通信を復旧します。コミットが再開しない場合は当番の担当者に連絡します。

::: details 簡単な確認 · Sumeragi

まず、公開されているノードのスナップショットと Prometheus のスクレイプから始め、次に CLI を使って、運用者の認証が必要なコンセンサスの状態を取得します。運用者鍵は対象ノードで許可されている必要があり、実行時にのみ読み込まれます。鍵のパスは絶対パスで指定し、ファイルは所有者だけが読み取れるようにする必要があります。`kagami localnet generate` で作成したローカルネットワークには、すぐに使える鍵が 1 つ用意されています：

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -fsS -H 'Accept: application/json' "$TORII/status" | jq .
curl -fsS "$TORII/metrics" | grep -E '^sumeragi_(halted|committed_height|applied_height)'

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

:::

| シグナル | Prometheus の例 | 確認する点 |
| --- | --- | --- |
| 進行状況 | `sumeragi_committed_height`, `sumeragi_applied_height` | 負荷がかかっている間は、両方がそろって上昇する |
| ビュー変更 | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | 値の上昇は、タイミング、トポロジー、ペイロード、ネットワークのいずれかの問題を示す |
| コンセンサスの停止 | `sumeragi_halted` | 値が 1 の場合は運用者の対応が必要。理由は `reason` ラベルに示される |

[ノード数と定足数](/ja/guide/advanced/metrics.md#node-count-and-quorum) · [測定する項目](/ja/guide/advanced/metrics.md#what-to-measure)

### Torii の応答が遅い、または応答がない {#torii-degraded}

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/readyz` は、コンセンサスへの受け入れが可能なときに `Ready` を返します。コンセンサスドライバーが存在しないか停止している間、ノードが緊急時の Fast モードで動作している場合、または有効化された ISO 20022 ブリッジが監査レコードを永続化できない場合は、`503` を返します。トラフィックの制御には `/readyz` を、再起動の判断には `/livez` を使用してください。

**確認する**

準備ができていないノードを振り分け先から外します。外部からの読み取りのみが失敗する場合はプロキシを確認します。`Ready` が返り、読み取りが成功してからトラフィックを戻します。

### キューの飽和 {#queue-saturation}

最も重要な判断基準は、キューの増減の傾向です。送信された TPS がコミットされた TPS より大きく、キューが増え続けている場合は、短いサンプルでは正常に見えても、デプロイ環境は過負荷になっています。

::: details 簡単な確認 · /metrics

```bash
curl -fsS --max-time 10 http://127.0.0.1:8080/metrics | grep -E '^(queue_size|sumeragi_tx_queue_(depth|saturated))'
```

| プロファイル | `/status` | 署名が必要なステータス、レーン、診断情報 | `/metrics` | 署名が必要なコンセンサスパラメーター |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | なし | なし | なし | なし |
| `operator`（既定） | あり | あり | なし | なし |
| `extended` | あり | あり | あり | なし |
| `developer` | あり | あり | なし | あり |
| `full` | あり | あり | あり | あり |

:::

| シグナル | Prometheus の例 | 確認する点 |
| --- | --- | --- |
| キューの深さ | `queue_size`、`sumeragi_tx_queue_depth` | ピーク負荷時にも上限内に収まる |
| キューの飽和 | `sumeragi_tx_queue_saturated` | ゼロ以外の値が続く場合は過負荷を意味する |

**確認する**

送信と再試行の頻度を下げます。キューが減り、飽和状態が解消してブロックの高さが増え始めたら、徐々に戻します。

### バリデーターの復旧 {#validator-recovery}

ストレージが正常なら設定の誤りを直し、通常どおり再起動します。データを失った場合は、次の復元手順に従います。

```bash
iroha3d --config node/config.toml --check-config
```

解決済みの設定と利用可能なジェネシス関連データを検証し、ネットワークソケットをバインドせずに終了します。デーモンは、設定とジェネシスが有効な場合は `Ready` を、設定は有効でもジェネシスブロックがローカルにない場合は `Pending` を出力します。実際の起動時と同じく、SoraNet のトランスポート用アイデンティティやストリーミング用アイデンティティがない場合は、最初に作成します。

::: warning `--sumeragi-assert-fresh-key`
データを失ったバリデーターには、このフラグを絶対に使用しないでください。そのようなバリデーターは、稼働中のピアがその鍵を改めて記録するまで、何にも署名しません。`kagami localnet generate` で作成したバンドルでは、空のファイル `nodes/peerN/state/sumeragi-reanchor` を作成すると、バリデーターを一度だけこの方法で起動できます。
:::

**確認する**

他のバリデーターに着手する前に、ノードが他のピアに追いつき、投票を再開したことを確認します。

| シグナル | Prometheus の例 | 確認する点 |
| --- | --- | --- |
| 進行状況 | `sumeragi_committed_height`, `sumeragi_applied_height` | 負荷がかかっている間は、両方がそろって上昇する |
| 署名 | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | このノードが投票しているかどうかを示します。鍵がアンカーされていないバリデーターは署名しません。 |

### バックアップからの復元 {#restore-backup}

元のバリデーターを停止します。復元したコピーをオフラインで検査します。いずれかの検査でエラーが出たら、停止したまま当番の担当者に連絡します。

復元の検証は、本番以外のホストで行ってください。ノードを停止した状態で `iroha3d --config <file> --check-storage` を実行してブロックを読み取れることを確認し、`--check-replay` でブロックを再実行して、結果を認証済みの結果と比較します。

```bash
iroha3d --config node/config.toml --check-storage && \
  iroha3d --config node/config.toml --check-replay
```

バリデーターのデータを復元または複製した後は、`--sumeragi-storage-restored` を付けて 1 回起動してください。同時に復元するバリデーターは `f` 個までにしてください。

**確認する**

他のバリデーターに着手する前に、ノードが他のピアに追いつき、投票を再開したことを確認します。

[`--sumeragi-storage-restored`](/ja/reference/iroha3d-cli.md#arg-sumeragi-storage-restored)

## バックアップと復旧 {#backups-and-recovery}

- デプロイで求められる復旧時点に応じて、ピアのストレージをバックアップしてください。コピーの一貫性を保つため、先にノードを停止します。
- `<data_dir>/state/kura-sumeragi-records` は、すべてのバックアップとディスクイメージから除外してください。これはバリデーターの署名の安全性レコードであり、古いコピーでは二重投票を防げません。
- バリデーターホストが利用できない場合でも、署名済みジェネシス、リリースのメタデータ、ピア設定、鍵のカストディ記録を復旧できるようにしておいてください。
- 復旧手順が、他のピアから同期するのか、バックアップから復元するのか、障害が発生したピアを新しい ID のピアに置き換えるのかを文書化してください。
- 本番環境のインシデントの最中に、復元手順を初めて試すことは決してしないでください。

[バックアップからの復元](#restore-backup)

## 変更管理 {#change-management}

- オンチェーンの設定変更は、レビュー、事前の読み取り、認可、変更後の検証が必要なトランザクションとして扱ってください。
- ノードの設定を変更するには、ノードのファイルを編集し、`--check-config` で検査してから、ノードを再起動してください。設定を変更するリモートインターフェースはありません。
- バリデーターは 1 つずつ再起動し、そのバリデーターが追いつくまで待ってから次を再起動してください。
- ピアのバイナリのアップグレードは、互換性の計画とロールバックの判断時点を決めたうえで展開してください。
- ピアのリリースをインストールする前に、そのリリースがネットワークの認証済みランタイム選択を実装し、起動チェックポイントより後の履歴を処理できることを確認してください。プロトコル定義の変更には、適格性を検証したうえでガバナンスに基づく選択の遷移が必要です。有効化後の復旧には、互換性のないバイナリへのダウングレードではなく、是正のための遷移を用います。
- 移行計画で必要な場合を除き、ピアのトポロジー、コンセンサス設定、アプリケーションのワークロードを同じメンテナンス期間に変更しないでください。
- 運用上の変更については、トランザクションハッシュとブロックの高さを記録してください。

[ホットリロード](/ja/guide/advanced/hot-reload.md)と[互換性マトリックス](/ja/reference/compatibility-matrix.md)を参照してください。

## キャパシティの見直し {#capacity-reviews}

- バリデーター数、ハードウェア、ネットワーク上の配置、ワークロードの構成、コンセンサスパラメーターが変わったときは、負荷の確認をやり直してください。
- 最良条件での短いスループットのサンプルに頼らず、ウォームアップ、定常状態、想定されるピーク負荷を測定してください。
- 受け入れたスループットを、コミットされたスループットおよびキューの深さと比較してください。送信された TPS がコミットされた TPS を上回り、キューが増え続ける場合、ネットワークは持続可能な範囲を超えています。
