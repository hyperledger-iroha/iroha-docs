---
translation_locale: ja
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/ja/reference/binaries.md)

`iroha3d` は、Iroha 3 の標準のピアデーモンです。Cargo パッケージの名前は `irohad` なので、ソースのチェックアウトからバイナリを起動するには、次のコマンドを使用します：

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

このページでは、運用者がノードの起動、確認、復旧に使用するオプションを一覧で示します。

公開 Taira テストネットでは、リリースイメージは `iroha3d_taira` を使用します。同じ CLI を受け付けますが、Taira の正規のチェーン、バリデーター、ストレージ、ランタイム署名者のプロファイルを追加で強制します。ランタイムの認証情報を開かずに Taira の設定を検証するには、次のようにします：

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

標準的な Taira プロファイルのオペレーターがレンダリングした形式を使用してください。チェックインされたテンプレートにはまだデプロイメントのプレースホルダーが含まれています。Taira に対してテストする際に、汎用の SORA Nexus や本番の SoraFS 設定を置き換えないでください。

## `--config` {#arg-config}

- **型：** ファイルパス
- **エイリアス：** `-c`

[ピア設定](/ja/reference/peer-config/index.md)のパスです。

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **型：** ファイルパス

コンセンサスの検証に使用する、任意のジェネシスマニフェスト JSON です。

## `--check-config` {#arg-check-config}

解決済みの設定と利用可能なジェネシス関連データを検証し、ネットワークソケットをバインドせずに終了します。デーモンは、設定とジェネシスが有効な場合は `Ready` を、設定は有効でもジェネシスブロックがローカルにない場合は `Pending` を出力します。実際の起動時と同じく、SoraNet のトランスポート用アイデンティティやストリーミング用アイデンティティがない場合は、最初に作成します。

`--json` を追加すると、ビルドと設定の互換性に関する値を 1 つの JSON オブジェクトとして出力します。

## `--check-storage` {#arg-check-storage}

- **型：** フラグ
- **併用不可：** `--check-config`

停止中のノードのブロックストアを変更せずに読み取り、保存されている最新のブロックを 1 つの JSON オブジェクトとして出力します。読み取れないブロックがある場合は、エラーで終了します。実行中のノードが所有するストアの確認は拒否します。

## `--check-replay` {#arg-check-replay}

- **型：** フラグ
- **併用不可：** `--check-config`、`--check-storage`

停止中のノードのストアを一時ディレクトリにコピーし、そこで最新のスナップショットを復元して、それ以降のすべてのブロックを再実行します。コマンドは結果を 1 つの JSON オブジェクトとして出力し、認証済みの結果を再現しないブロックがある場合はエラーで終了します。ノードをアップグレードする前に、新しい `iroha3d` ビルドで実行してください。

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **型：** フラグ

このノードのコンセンサス鍵が、このチェーンに対して一度も署名していないことを宣言します。Sumeragi は鍵ごとに安全性レコードを保持し、そのレコードが失われていないと確認できるまで何にも署名しません。このフラグは、新しい鍵で初めて起動するときに 1 回だけ指定してください。データを失った後は、絶対に指定しないでください。

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **型：** フラグ
- **併用不可：** `--sumeragi-assert-fresh-key` および確認用オプション

復元された安全性レコードを脇に置き、ノードが署名する前に、他のバリデーターと履歴を照合するようにします。レコードを含むディスクイメージを復元または複製した後や、確信が持てない場合に、このフラグを 1 回指定してください。`3f + 1` の委員会では、一度に復元するバリデーターを最大 `f` 個にしてください。

## ランタイムチェックポイント {#runtime-checkpoints}

チェックポイントパッケージを使うと、新しいノードは、チェーン全体を実行する代わりに最近の状態から開始できます。

- `--receive-runtime-checkpoint-from <URL>` は、別のノードの Torii アドレスからパッケージをダウンロードして検証し、コピー上で次のブロックをリプレイします。
- `--runtime-checkpoint-output <NEW_DIRECTORY>` は、パッケージを格納する新しい非公開ディレクトリを指定します。
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` は、相手のノードが API トークンを要求する場合に、そのトークンを渡します。
- `--check-replay --export-runtime-checkpoint <HEIGHT>` は、このノードが保持しているチェックポイントからパッケージを作成します。

これらのコマンドはノードを起動しません。

## `--trace-config` {#arg-trace-config}

- **型：** フラグ
- **環境変数：** `TRACE_CONFIG`

設定の各レイヤーを読み取って解析する間、トレースログを有効にします。

## `--config-blake3` {#arg-config-blake3}

- **型：** 64 桁の 16 進数の BLAKE3 ダイジェスト
- **必須の引数：** `--config`

設定ファイルのバイト列が、指定したダイジェストと一致することを必須にします。完全性を検証するファイルは 1 つに統合されている必要があり、`extends` を含めることはできません。

## `--terminal-colors` {#arg-terminal-colors}

- **型：** ブール値（`--terminal-colors=true` または `--terminal-colors=false` として渡す）
- **既定値：** ターミナルの機能の検出結果
- **環境変数：** `TERMINAL_COLORS`

ANSI による色付きの出力を制御します。

## `--language` {#arg-language}

- **型：** 文字列

デーモンのメッセージに使用するシステム言語を上書きします。

## `--sora` {#arg-sora}

- **型：** フラグ
- **環境変数：** `IROHA_SORA_PROFILE`

SoraFS、SoraNet ハンドシェイク、マルチレーンコンセンサスで使用される SORA Nexus プロファイルを有効にします。明示的に設定した SORA Nexus トポロジーは維持されます。Taira ランチャーは、常にこのフラグを付けて呼び出されます。

## FastPQ の上書き設定 {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` と `--fastpq-poseidon-mode <MODE>` は、`cpu` または `gpu` だけを受け付けます。残りのオプションは、テレメトリのラベルを上書きします：

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

例：

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## オフラインでのエクスポートとリハーサル {#offline-exports-and-rehearsals}

これらのオプションは、ネットワークの運用者と監査人向けです。どのオプションもノードを起動しません。表に特記がない限り、停止中のノードのストアのコピーを対象とする `--check-replay` と一緒に実行します。

| オプション | 結果 |
| --- | --- |
| `--export-taira-history` | 新しい非公開ディレクトリに格納された、Taira のリプレイインデックスと元のブロック |
| `--attest-runtime-floor <HEIGHT>` | 保持しているチェックポイントに関する 1 件の署名済みステートメント。独立した操作であり、`--check-replay` とは一緒に実行できません。 |
| `--rehearse-sorafs-repair`、`--repair-execution-time-ms` | 署名済みの SoraFS 修復トランザクションを一時的な状態で実行する |
| `--rehearse-taira-activation`、`--rehearse-taira-sponsor-stage`、`--rehearse-taira-keyed-state` | 予定されている Taira の変更を、使い捨ての鍵を使って一時的な状態で実行する |
| `--recover-stock-row`、`--stock-row-output` | 1 つの Stock セッションの公開証明 |
| `--runtime-addition-review-request`、`--runtime-addition-review-output` | SoraFS の認可主体のアップグレードに関する検査パッケージ |
| `--world-payout-export-request`、`--world-payout-export-output` | 既存の手数料レコードと、それを裏付ける状態証明およびファイナリティ証明 |
| `--ironwood-context-export-request`、`--ironwood-context-export-output` | Ironwood の元の状態レコード（運用者専用） |
| `--fee-evidence-anchor-range`、`--fee-evidence-anchor`、`--fee-evidence-anchor-sha256`、`--fee-evidence-output` | 認証済みの手数料レコードから作成したトラストアンカーまたは証明 |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | `--check-config` と併用し、ジェネシス後にアカウントが SoraCloud サービスをデプロイできることを確認する |

リハーサルによる変更は破棄されます。ブロックへの署名も、公開も行いません。

## 生成されたヘルプ {#generated-help}

固定された `iroha3d` ビルドの完全なヘルプを次に示します：

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

自分のチェックアウトのヘルプを確認するには、次のコマンドを実行します：

```shell
iroha3d --help
```
