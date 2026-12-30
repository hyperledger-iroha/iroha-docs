---
translation_locale: ja
translation_source: /guide/advanced/chaos-testing.md
translation_source_hash: 456f768fa98afb0c0ac8d40089c9a7bcf7297f8b1b9870de2fc4f570edac89fd
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Izanami によるカオステスト {#chaos-testing-with-izanami}

Izanami は、上流の Iroha ワークスペースに含まれるカオステストツールです。使い捨てのローカル Iroha クラスターを起動し、設定可能なワークロードを送信し、選択したピアに障害を注入します。これにより、運用者は、制御された障害のもとでネットワークが進行し続けるかどうかを確認できます。

Izanami は、本番環境に移行する前の回復力の確認、リグレッションの再現、コンセンサスのチューニングに使ってください。本番ネットワークに向けないでください。このツールは、自身が起動したピアを自由に操作する設計になっています。これには、ピアの再起動、ストレージの消去、信頼済みピアの一時的な分断、ローカルの CPU またはディスクへの負荷が含まれます。

## 前提条件 {#prerequisites}

Izanami は、このドキュメントのリポジトリからではなく、[Iroha のソースリポジトリ](https://github.com/hyperledger-iroha/iroha)から実行してください：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

このバイナリには、ネットワークに接続するピアの作成と操作を明示的に許可する必要があります。TUI を使わない実行では毎回 `--allow-net` を渡すか、TUI で `allow_net` を有効にしてください。

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

対話形式で実行を設定する場合：

```bash
cargo run -p izanami -- --tui --allow-net
```

Izanami は、実行ごとの設定をユーザー設定ディレクトリに保存します。TUI は保存済みの設定から始まり、渡したフラグがそれらを上書きします。`--tui` を付けない実行では、フラグとその既定値だけが使われます。実行を開始する前に、表示された設定を確認してください。

## ベースラインの実行 {#baseline-run}

深刻な障害を追加する前に、再現可能なベースラインを 1 つ実行することから始めてください：

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --target-blocks 100 \
  --progress-interval 15s \
  --progress-timeout 120s \
  --latency-p95-threshold 2s \
  --tps 15 \
  --max-inflight 32 \
  --submitters 1 \
  --seed 42
```

`--peers` には、有効なバリデーターグループである `3f + 1` 個のピア、つまり 4、7、10 と続き、最大で 31 までの数を指定する必要があります。`--faulty` は `f` を超えられないため、4 ピアでの実行では、障害のあるピアは 1 つまでです。

この実行が成功するのは、クラスターが要求されたブロック目標に到達し、タイムアウト内で進行を続け、任意で指定した p95 ブロック間隔のしきい値を下回っている場合だけです。

コマンド、シード、Iroha のコミット、ピア数、障害のあるピアの数、ワークロードプロファイル、目標 TPS、レイテンシのしきい値を、ログとともに記録してください。これらの値がないと、他の運用者は同じ障害パターンを再現できません。

## ワークロードプロファイル {#workload-profiles}

Izanami には、2 つのワークロードプロファイルがあります：

| プロファイル | 用途 | 備考 |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | 長時間のソーク実行と、再現可能なパフォーマンスの確認 | 安全に実行できるレシピを優先する |
| `chaos` | 失敗経路の網羅 | 意図的に不正な内容にしたレシピを含む |

最初に stable プロファイルを使います：

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

ベースラインを十分に把握したら、chaos プロファイルに切り替えます：

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

stable の実行では、明示的に許可しない限り、コントラクトのデプロイレシピは無効です：

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

上流のワークスペースに組み込まれた SORA Nexus の既定値を実行で使う場合は、`--nexus` を指定します。これらの既定値では、NPoS コンセンサスも選択されます。

ピアの診断情報のコピーを残すには、`--diagnostic-dir <DIR>` を渡します。Izanami は、実行が終わるとクラスターを削除します。

## 障害の制御 {#fault-controls}

`--faulty` がゼロより大きい場合は、少なくとも 1 つの障害シナリオを有効にする必要があります。障害の切り替えは既定で有効で、ブール値のフラグは `=false` で無効にできます。Izanami は、障害と障害の間に 5 ～ 20 秒待機します。範囲は `--fault-interval-min` と `--fault-interval-max` で変更できます。

| 障害 | CLI フラグ | 検証する内容 |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| クラッシュと再起動 | `--fault-enable-crash-restart` | ピアプロセスの停止と復旧 |
| ストレージの消去と再起動 | `--fault-enable-wipe-storage` | ローカルの状態が欠落した場合の復旧 |
| 無効なトランザクションの大量送信 | `--fault-enable-spam-invalid-transactions` | 受け入れと拒否の経路 |
| ネットワーク遅延 | `--fault-enable-network-latency` | ピア間のゴシップの遅延 |
| ネットワーク分断 | `--fault-enable-network-partition` | 信頼済みピアの一時的な孤立 |
| CPU 負荷 | `--fault-enable-cpu-stress` | ローカルでの検証とスケジューリングの負荷 |
| ディスクの飽和 | `--fault-enable-disk-saturation` | ローカルストレージの負荷 |

ネットワーク分断だけを実行する場合：

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --fault-window-start 60s \
  --fault-window-end 180s \
  --tps 15 \
  --submitters 1 \
  --max-inflight 32 \
  --fault-enable-crash-restart=false \
  --fault-enable-wipe-storage=false \
  --fault-enable-spam-invalid-transactions=false \
  --fault-enable-network-latency=false \
  --fault-enable-network-partition=true \
  --fault-enable-cpu-stress=false \
  --fault-enable-disk-saturation=false \
  --seed 42
```

`--fault-window-start` と `--fault-window-end` を使って、障害の注入の前後に、制御された定常状態の期間を設けてください。これにより、起動時のノイズと障害の影響を区別しやすくなります。

## シナリオの種類 {#scenario-shapes}

上流の [Izanami シナリオカタログ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md)は、ブロックチェーンでよく見られる通信障害のパターンを、CLI プロファイルに対応付けています。同じフラグでそれらを再現できます：

| シナリオ | 典型的な構成 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 対象を絞った負荷 | `--faulty 0`、高い `--tps`、送信者は 1 つ、大きい `--max-inflight` |
| 一時的な障害 | 制限された障害の時間枠内でのみ、クラッシュ／再起動を有効にする |
| 停止と復旧 | ピア数で許される最大の `--faulty` 値を、クラッシュ／再起動と組み合わせて使う |
| リーダーの孤立 | 障害のあるピアをちょうど 1 つにし、ネットワーク分断の障害だけを使う。Izanami は Sumeragi のリーダーのテレメトリに追従する |

Izanami はネットワークパケットを破棄できないため、パケット損失のシナリオは再現しません。

全体を実行するには、ソースツリーのマトリックススクリプトを使います：

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

変数は一度に 1 つだけ変更してください。同じ実行でピア数、ワークロードプロファイル、障害の時間枠、TPS を変更すると、結果の解釈が難しくなります。

## 監視する項目 {#what-to-watch}

実行中は、パフォーマンスの検証と同じシグナルを監視してください：

- 稼働中のすべてのピアでのブロックの高さの進行
- 送信、受け入れ、拒否、タイムアウトの各トランザクション
- キューの深さ、キューの飽和、エンドポイントのバックプレッシャー
- ビュー変更とタイムアウト票
- 欠けているブロックやブロック本体のリクエスト
- ピアを実行しているホストの CPU、メモリ、ディスク、ネットワークの飽和

最後に出力される `izanami::summary` のログ行に、実行結果が示されます。Izanami 自体の動作をさらに詳しく確認するには、`--log-filter` または `RUST_LOG` でログレベルを上げてください：

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

タイミング設定を変更する前に、p95 のブロック間隔を `sumeragi_commit_latency_ms`、ビュー変更のカウンター、キューの混雑度と比較してください。[パフォーマンスとメトリクス](./metrics.md#prometheus-signals)を参照してください。

## 結果の解釈 {#interpreting-results}

選択したすべてのピアがブロックをコミットし続け、バックログが際限なく増えず、設定した時間枠の終了後に障害による新たな復旧処理が発生しなくなれば、その実行は正常とみなします。

次の場合は、実行を失敗とみなします：

- ブロックの進行が `--progress-timeout` より長く停止する
- ピアの高さがばらつき、再び収束しない
- p95 レイテンシが `--latency-p95-threshold` を超える
- 障害の時間枠が終わった後、実行の残りの間、キューが増え続ける
- 拒否またはタイムアウトしたトランザクションを、選択したワークロードでは説明できない
- ピアの再起動、ストレージの消去、または分断からの復旧に、手動での後始末が必要になる

失敗した場合は、同じシードを使い、障害の種類を 1 つ減らして再実行してください。これにより、ワークロードとタイミングの再現性を保ちながら、失敗の原因の範囲を絞り込めます。

## 関連ページ {#related-pages}

- [パフォーマンスとメトリクス](./metrics.md)
- [ベアメタルで Iroha を実行する](./running-iroha-on-bare-metal.md)
- [Torii エンドポイント](../../reference/torii-endpoints.md)
