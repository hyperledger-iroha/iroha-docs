---
translation_locale: ja
translation_source: /guide/advanced/metrics.md
translation_source_hash: 56ee8f65049625c1541eddcc079237aea261c5d3744205fb81deca0c55c85ff1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# パフォーマンスとメトリクス {#performance-and-metrics}

Iroha のパフォーマンスは、ワークロード、バリデーターのトポロジー、ネットワークの状態、コンセンサスの設定によって変わります。そのため、単独の TPS の数値が役立つのは、設定を固定したベンチマーク実行に結び付いている場合だけです。

容量計画では、パフォーマンスを動作範囲として扱ってください：

- ネットワークが、要求されたトランザクションレートを受け入れる
- コミットのレイテンシ（提案の実行からそのブロックのコミットまでの時間）が目標の範囲内に収まっている
- トランザクションキューが上限内に収まっている
- コンセンサスが、繰り返されるビュー変更や復旧経路に依存していない

このページを使うと、特定のノード数、ネットワークレイテンシのしきい値、目標 TPS に対して、デプロイ環境のパフォーマンスが高、中、低のどの状態にあるかを見積もることができます。

## 測定する項目 {#what-to-measure}

まず、公開されているノードのスナップショットと Prometheus のスクレイプから始め、次に CLI を使って、運用者の認証が必要なコンセンサスの状態を取得します。運用者鍵は対象ノードで許可されている必要があり、実行時にのみ読み込まれます。鍵のパスは絶対パスで指定し、ファイルは所有者だけが読み取れるようにする必要があります。`kagami localnet generate` で作成したローカルネットワークには、すぐに使える鍵が 1 つ用意されています：

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` は同じステータスをコンセンサスレーンごとに表示し、`ops sumeragi evidence list` は記録されたバリデーターの不正動作を表示します。

公開 Taira は、匿名で取得できるノードスナップショットの形式を知るのに役立ちます。運用者向けの診断は、Taira の運用者鍵がなければ利用できないように意図的に制限されています：

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

公開テストネットでの観測値を、自分のデプロイ環境の本番容量の数値として使用しないでください。

ノードが公開する内容は、ノードファイルの `telemetry_profile` によって決まります：

| プロファイル | `/status` | 署名が必要なステータス、レーン、診断情報 | `/metrics` | 署名が必要なコンセンサスパラメーター |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | なし | なし | なし | なし |
| `operator`（既定） | あり | あり | なし | なし |
| `extended` | あり | あり | あり | なし |
| `developer` | あり | あり | なし | あり |
| `full` | あり | あり | あり | あり |

```toml
telemetry_profile = "full"
```

`/status` と `/metrics` は署名を必要としないため、アクセス制御なしでインターネットに公開しないでください。生成されたローカルネットワークは `extended` を使用します。この場合、`full` を選択するまで `ops sumeragi params` は拒否されますが、`iroha ledger parameter list all` で同じオンチェーンパラメーターを読み取れます。

## パフォーマンスの区分 {#performance-bands}

次の区分は、目標スループット `Y` TPS、レイテンシの許容値 `L` ミリ秒で観測した実行に使用します。ウォームアップ、定常状態、および想定されるピーク負荷の期間を少なくとも 1 回含むように、ワークロードを十分長く実行してください。

| 区分 | 条件 | 意味 |
| --- | --- | --- |
| 高 | 受け入れたスループットが `Y` 以上で、p95 のコミットのレイテンシが `0.8 * L` 未満、キューが容量の 10% 未満を保ち、ビュー変更と復旧のカウンターが横ばいである | デプロイ環境には、要求されたワークロードに対する余裕がある |
| 中 | 受け入れたスループットが `Y` に近く、p95 のコミットのレイテンシが `L` 未満、キューが容量の 50% 未満で安定し、ビュー変更がまれである | デプロイ環境は動作しているが、バーストへの耐性は限られている |
| 低 | 受け入れたスループットが `Y` を下回る、p95 のコミットのレイテンシが `L` を超える、実行中にキューが増え続ける、またはビュー変更やバックプレッシャーのカウンターが上昇し続ける | 要求されたワークロードが、少なくとも 1 つのボトルネックを超えている |

最も重要な判断基準は、キューの増減の傾向です。送信された TPS がコミットされた TPS より大きく、キューが増え続けている場合は、短いサンプルでは正常に見えても、デプロイ環境は過負荷になっています。

## ノード数と定足数 {#node-count-and-quorum}

バリデーターを増やすと耐障害性は向上しますが、調整、署名、ネットワークのファンアウトのコストが増えます。最初のリリースの Sumeragi プロトコルでは、次の条件が必要です：

- 厳密に `n = 3f + 1` の投票委員会
- `4 <= n <= 31`。したがって、有効なサイズは 4、7、10 などになる
- `2f + 1` のコミット定足数
- オブザーバーピアはブロックを同期するが、投票や提案は行わない

| バリデーター | 障害の許容数 | コミット定足数 | 容量に関する注意 |
| --- | --- | --- | --- |
| 4 | 1 | 3 | 1 つの障害を許容するための一般的な最小構成 |
| 7 | 2 | 5 | 回復力は高いが、投票と伝播のトラフィックが増える |
| 10 | 3 | 7 | 調整コストが高くなり、ネットワークと受信側のチューニングの重要性が増す |
| 31 | 10 | 21 | 最初のリリースで最大の委員会。調整と署名のコストを慎重にベンチマークすること |

ジェネシスの生成と起動時の検証では、条件を満たさない委員会のサイズは拒否されます。リリースが受け入れられないトポロジーをベンチマークしないでください。

「X ノード」を評価するときは、投票するバリデーターとオブザーバーを分けて考えてください。通常、オブザーバーの追加は、バリデーターの追加よりコストが低くなります。ただし、オブザーバーも、ブロックのゴシップ、ブロックの同期、ディスク、ネットワーク帯域幅を消費します。

## パフォーマンスに影響を与える要因 {#factors-that-influence-performance}

### ワークロードの特性 {#workload-shape}

同じ TPS でも、各トランザクションの処理内容によって、負荷は軽くも重くもなります。次の項目を記録してください：

- トランザクションあたりの命令数
- 署名の数と署名アルゴリズム
- トランザクションのバイトサイズと、展開後のペイロードサイズ
- 読み取りと書き込みの比率
- メタデータのサイズと資産の操作
- スマートコントラクト、トリガー、IVM の実行コスト
- 同じピアに対して実行されているクエリの負荷

小さな移転トランザクションの結果から、コントラクトやメタデータを多用するワークロードを推定することはできません。

### コンセンサスの間隔 {#consensus-cadence}

有効な Sumeragi パラメーターのスナップショットには、署名済みで不変のブロック間隔と、時計のずれの上限が含まれます：

- `block_cadence_ms`
- `max_clock_drift_ms`

次のコマンドで確認します：

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

`block_cadence_ms` は署名済みジェネシスで確定し、変更できません。稼働中に調整できる設定ではありません。署名済みジェネシスの入力が異なるネットワークは、別々のベンチマークシナリオとしてのみ比較してください。ビュー変更、欠けているペイロードの取得、バックプレッシャーが現れ始めた後は、ブロック間隔を短くしても、持続可能なスループットが上がるよりも過負荷がいっそう目立つようになるのが普通です。

### 候補ブロックと受け入れの上限 {#candidate-and-ingress-bounds}

ブロックのサイズはオンチェーンパラメーターなので、すべてのバリデーターが同じ上限を適用します。上限は、トランザクションの最大数（ブロックパラメーターの `max_transactions`）と、ペイロードの最大サイズ（Sumeragi パラメーターの `max_block_bytes`）です。

タイミングの上書き設定は、各ノードにローカルなものです。測定で問題が見つからない限り、設定しないでください。それぞれの既定値は、バリデーター数に合わせて決まります：

| ノードの設定 | 制御する内容 |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | ノードがリーダーを見限るまでの待ち時間（2000 ms、バリデーターが 10 以上の場合は 3000 ms） |
| `sumeragi.view_timeout_max_ms` | 失敗が続いた場合の最長の待ち時間（30000 ms） |
| `sumeragi.build_timeout_ms` | リーダーがブロックの構築に使える時間 |
| `sumeragi.rebroadcast_interval_ms` | ノードが自身のコンセンサスの状態を再送する間隔 |
| `sumeragi.fetch_retry_ms` | 欠けているブロック本体を別のピアに要求するまでの時間 |
| `sumeragi.sync_batch`, `sumeragi.sync_retry_ms` | 追いつくための同期リクエストのサイズと再試行までの時間 |
| `sumeragi.max_observers` | ノードが追跡するオブザーバーの数（64） |

ノードは起動時にこれらの値をまとめて検査し、進行を止めるおそれのある組み合わせを拒否します。診断スナップショットをプロセスのメモリ使用量や後述の Sumeragi メトリクスと比較してから、値を 1 つずつ変更してください：

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### ネットワークの状態 {#network-conditions}

コンセンサスのパフォーマンスは、次の要因の影響を受けやすくなります：

- バリデーター間の RTT
- ジッターとパケット損失
- ブロックのペイロードに使う帯域幅。リーダーは各ペイロードを消失訂正符号化された断片（Reed-Solomon、RS16）に分割するため、バリデーターが送信するバイト数はブロックの内容より多くなります。
- リージョン間の非対称なリンク
- ピアの接続を遅らせる、NAT、ファイアウォール、またはリレーの動作

計画の目安として、レイテンシの許容値は、バリデーター間の数回の往復に、実行時間とディスクへのコミット時間を加えた値を十分に賄えるように設定してください。p95 のネットワーク RTT が、すでに目標とする p95 のコミットのレイテンシに近い場合、その目標は現実的ではありません。

### キューと受け入れの制限 {#queues-and-admission-limits}

受け入れとキューの設定は、ピアが吸収できるバースト負荷の大きさを決めます：

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- 署名数、命令数、バイト数、展開後のバイト数の最大値など、ジェネシスで設定するトランザクションの制限
- `network.p2p_queue_cap_high` や `network.p2p_queue_cap_low` などの P2P キューの上限

キューの容量を大きくすると、過負荷がしばらく表面化しないことがありますが、持続可能なスループットが上がるわけではありません。安定したキューは正常です。増え続けるキューはバックログです。

### ハードウェアとストレージ {#hardware-and-storage}

リーダーだけでなく、すべてのバリデーターを測定してください：

- 検証、署名の検証、実行中の CPU の飽和
- キュー、スナップショット、ペイロード復元用バッファーによるメモリの圧迫
- ブロックストレージとスナップショットのディスク書き込みレイテンシ
- ネットワークの送受信の飽和
- ワークロードで使用する場合は、任意のハードウェアアクセラレーションの設定

投票するバリデーターのうち最も遅いものが、ネットワークのテールレイテンシを決めることがあります。

## Prometheus のシグナル {#prometheus-signals}

メトリクス名は、リポジトリに収められている[テレメトリカタログ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv)に基づいています。系列が利用できるかどうかとサンプリングは、ビルドの機能と `telemetry_profile` にも左右されるため、ダッシュボードを作成する前に対象ノードの `/metrics` を確認してください。

Sumeragi の系列には `lane` ラベルが付きます。値は、メインチェーンの場合は `global`、レーンの場合はその番号です。

一般的なシグナルには、次のものがあります：

| シグナル | Prometheus の例 | 確認する点 |
| --- | --- | --- |
| 受け入れたスループット | `sum(rate(txs{type="accepted"}[5m]))` | 定常状態で目標 TPS 以上になる |
| 拒否 | `sum(rate(txs{type="rejected"}[5m]))` | テスト計画で説明できる |
| コミットのレイテンシ | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | p95/p99 をレイテンシの目標値と比較する |
| 適用のレイテンシ | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | コミットから永続ストレージへの保存までの時間。ディスクが遅いと長くなる |
| 進行状況 | `sumeragi_committed_height`, `sumeragi_applied_height` | 負荷がかかっている間は、両方がそろって上昇する |
| キューの深さ | `queue_size`、`sumeragi_tx_queue_depth` | ピーク負荷時にも上限内に収まる |
| キューの飽和 | `sumeragi_tx_queue_saturated` | ゼロ以外の値が続く場合は過負荷を意味する |
| ビュー変更 | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | 値の上昇は、タイミング、トポロジー、ペイロード、ネットワークのいずれかの問題を示す |
| 破棄されたメッセージ | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`, `p2p_dropped_posts`, `p2p_dropped_broadcasts` | 負荷時のレイテンシの急上昇は、多くの場合メッセージの破棄で説明できる |
| 追いつき同期と欠けている本体 | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | 一定の頻度で続く場合、ノードがブロック（`sync`）またはブロック本体（`body`）を繰り返し取り逃している |
| コンセンサスの停止 | `sumeragi_halted` | 値が 1 の場合は運用者の対応が必要。理由は `reason` ラベルに示される |
| 署名 | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | このノードが投票しているかどうかを示します。鍵がアンカーされていないバリデーターは署名しません。 |

リビジョン [`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3) からビルドしたノードでは、ゲージ `torii_websocket_connections_active` はプロトコルの切り替えに成功してから切断するまでの WebSocket 接続数を示します。`/v1/blocks/stream` には `stream="blocks"` を、`/v1/events/ws` には `stream="events"` を指定します。このガイドの基準となるリビジョン `ccca3ef0fa` では、このゲージは利用できません。

現在のリーダーのように `/v1/sumeragi/status` にしかない値は、JSON スナップショットとして取得し、Prometheus のスクレイプと同じ実行のアーティファクトに保存してください。

ソースツリーには、これらの系列に対応する Grafana ダッシュボード [`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json) と Prometheus アラート [`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml) が含まれています。アラートの対象は、コンセンサスの停止、コミットの停滞、ブロックの適用を待っているノード、アンカーされていない鍵です。

Prometheus を使わずに手早く確認するには、`iroha_monitor` を使います。1 つ以上のノードの状況をターミナルに表示します：

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## 見積もりのワークフロー {#estimation-workflow}

1. シナリオを定義します：
   - バリデーター数とオブザーバー数
   - コンセンサスモード
   - 目標 TPS
   - p95 と p99 のコミットのレイテンシの許容値
   - トランザクションの構成比
   - 想定されるネットワークの RTT、ジッター、帯域幅
2. 有効な設定を記録します：

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. 目標 TPS でワークロードを実行します。
4. 実行の開始時、中間、終了時に、ステータスとメトリクスを取得します。
5. パフォーマンス区分の表を使って、実行結果を分類します。
6. 区分が「中」または「低」の場合は、要因を一度に 1 つずつ変更して繰り返します。

## ベンチマークレポートのテンプレート {#benchmark-report-template}

パフォーマンスの数値は、再現するために十分な情報を添えられる場合にのみ公開してください：

- Iroha のコミット、リリース、フィーチャーフラグ
- バリデーター数とオブザーバー数
- コンセンサスモードと、署名済みのブロック間隔
- 厳密な `3f + 1` の委員会、定足数、オブザーバーの名簿
- オンチェーンのブロック上限、`sumeragi` のタイミングの上書き設定、`network` と `queue` の上限値
- テレメトリプロファイル
- ハードウェア、ストレージ、OS の詳細
- ネットワークの RTT、ジッター、損失、帯域幅の前提条件
- トランザクションの構成比とペイロードサイズ
- 投入した TPS と実行時間
- 受け入れまたは拒否された TPS
- p50/p95/p99 のコミットのレイテンシ
- キューの深さと飽和
- ビュー変更、破棄されたメッセージ、追いつくための同期リクエスト
- バリデーターごとの CPU、メモリ、ディスク、ネットワークの使用率

これらの詳細がない場合、TPS の数値は参考程度の事例として扱ってください。

## 関連ページ {#related-pages}

- [Izanami によるカオステスト](./chaos-testing.md)
- [Torii エンドポイント](../../reference/torii-endpoints.md)
- [CLI で Iroha 3 を操作する](../../get-started/operate-iroha-via-cli.md)
- [ピア設定のリファレンス](../../reference/peer-config/params.md)
