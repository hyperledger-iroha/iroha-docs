---
translation_locale: ja
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# CLI で Iroha 3 を操作する {#operate-iroha-3-via-cli}

`iroha` バイナリは、Iroha 3 のコマンドラインクライアントです。台帳の状態の照会、トランザクションの送信、運用者向けエンドポイントの調査に使用します。

## 1. 前提条件 {#_1-prerequisites}

先にローカルネットワークを起動します：

- [Iroha 3 の起動](./launch-iroha.md)

以下の例では、`iroha` が `PATH` にあることを前提とし、[Iroha 3 の起動](./launch-iroha.md)で作成したローカルネットワークの、生成済みクライアント設定を使用します。

```bash
./localnet/client.toml
```

## 2. CLI の基本設定 {#_2-basic-cli-setup}

最上位のヘルプを表示します：

```bash
iroha --help
```

各グループと各コマンドには、`iroha ledger asset --help` のように個別のヘルプがあります。CLI は、次の最上位のコマンドグループで構成されています。

| グループ | 用途 |
| --- | --- |
| `account` | アカウントと、そのメタデータ、ロール、権限、履歴 |
| `ledger` | ドメイン、資産、NFT、ロール、パラメーター、マルチシグアカウント、ブロック、イベント |
| `tx` | トランザクションのステータス、バッチ、トランザクション用ヘルパー |
| `explorer` | フィルターとページングを備えたエクスプローラーのフィード |
| `trigger` | トリガーの登録、確認、実行 |
| `contract` | コントラクトのコード、エイリアス、呼び出し、ビュー、ローカルデバッグ |
| `app` | エイリアスの設定やガバナンスなど、アプリ API のヘルパー |
| `dataspace` | データスペース定義の計画、適用、確認 |
| `ops` | 運用者向けの診断 |
| `taira` | Taira テストネット：診断、フォーセット、オンボーディング |
| `tools` | アドレス変換、鍵のヘルパー、その他の開発者向けユーティリティ |
| `offline`、`soracloud`、`sccp` | オフラインのエンコーダーとレポート、SoraCloud アプリサービス、SORA のクロスチェーン移転と証明 |

グローバルオプションは、グループ名の前に指定します。

| オプション | 効果 |
| --- | --- |
| `--config <PATH>` | クライアント設定を選択する |
| `--fee-payer authority` | 署名するアカウントがトランザクション手数料を支払う。送信するすべてのトランザクションで、手数料の支払者を明示する必要がある |
| `--output-format text` または `json` | 出力形式を選択する。既定値は、ターミナルではテキスト、パイプでは JSON |
| `--machine` | 厳格な自動化モード：JSON 出力を使用し、設定のフォールバックは行わない |

代わりにスポンサーに支払ってもらうには、`--fee-payer sponsor` を、スポンサーの `--fee-program` および `--fee-program-revision` とともに使用します。

## 3. 公開 Taira テストネットを試す {#_3-try-the-public-taira-testnet}

ローカルピアの実行や署名者の作成の前に、読み取り専用の Taira のチェックを試すことができます。これらのコマンドは Torii の公開 JSON ルートを使用し、テストネット XOR を消費しません。

Taira のステータスを確認します：

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

認証されていない読み手に見えるドメインを一覧表示します：

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

いくつかの資産定義と、その現在の供給量を一覧表示します：

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

現在の `iroha` バイナリがある場合は、Taira の診断ヘルパーを実行します：

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml` は、署名付きコマンドをテストする準備ができてから作成してください。設定については [SORA Nexus データスペースへの接続](/ja/get-started/sora-nexus-dataspaces.md)を、フォーセットについては [Taira でテストネット XOR を入手する](/ja/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira)を参照してください。フォーセットがアカウントに資金を送るまで、Taira に対して書き込みコマンドを実行しないでください。

残高が表示されたら、小さなトランザクションを送信します。

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. 基本的な台帳コマンド {#_4-basic-ledger-commands}

すべてのドメインを一覧表示します：

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

一覧コマンドには、`--filter`、`--sort`、`--select`、`--limit`、`--cursor` という共通のオプションがあります。たとえば、資産定義を 2 つのフィールドだけで表示するには、次のようにします。

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

クライアントアカウントの XOR 残高を読み取ります。

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

簡単な ping トランザクションを送信します：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

トランザクションを送信するコマンドは、手数料を見積もり、署名して送信し、トランザクションが適用されるまで待ちます。レシートには、トランザクションの `hash` が含まれます。これを使って、トランザクションをもう一度検索できます。

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

最近のブロックを読み取るか、ブロックイベントを購読します：

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` は、各イベントを Base64 でエンコードされた Norito として出力します。イベントを JSON で読み取るには、[イベントストリームのルート](/ja/cookbook/stream-events.md)を使用します。

### ドメインを作成する {#create-a-domain}

ドメインはリースされる名前であるため、`ledger domain` に `register` コマンドはありません。Musubi ウォレットは、1 年分の賃料を見積もって支払い、ドメインを自分のアカウントに登録します。

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` は、署名者を `local` という名前で Musubi の非公開ウォレットストアにコピーします。`--wallet` を指定しない場合、どちらのコマンドも `default` という名前のウォレットを使用します。

`iroha` クライアントでも、事前に確認できる JSON インテントから同じことができます。インテントについては [SNS レジストラー API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) で説明しています。プランは 1 分以内に適用するか、作成し直してください。

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

インテントは、データスペース ID、正規の所有者アカウント、リース期間、現在の見積もりガードを固定します。別のネットワークのガード値を手作業でコピーしないでください。

## 5. 運用者向けコマンド {#_5-operator-commands}

コンセンサスの運用者コマンドには、バリデーターが受け入れる鍵が必要です。この鍵は `client.toml` に入れず、所有者だけが読み取れるファイルを明示的に渡してください。パスは絶対パスでなければなりません。生成されたローカルネットワークには、このような鍵が含まれています。

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

キュー、パイプライン、選出、レーンの診断（正式な情報源ではなく参考情報）：

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

コンセンサスレーンと、それぞれにおけるこのノードの状態：

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

記録された、バリデーターの不正行為の証拠：

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

`ops sumeragi params` など一部の運用者コマンドには、`developer` または `full` の[テレメトリプロファイル](/ja/reference/torii-endpoints.md#telemetry-profiles)を使用するノードも必要です。生成されたローカルネットワークは `extended` を使用します。運用者鍵を使わずにオンチェーンパラメーターを読み取るには、次のコマンドを使用します。

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. 次のステップ {#_6-where-to-go-next}

- [クックブック](/ja/cookbook/)
- [SDK チュートリアル](/ja/guide/tutorials/)
- [Torii エンドポイント](/ja/reference/torii-endpoints.md)
- [Iroha バイナリの使用](/ja/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

コマンドの完全なリファレンスを Markdown ファイルに書き出すには、次を実行します。

```bash
iroha tools markdown-help > ./iroha-cli.md
```
