---
translation_locale: ja
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Taira と Minamoto で SORA Nexus 向けアプリケーションを開発する {#build-on-sora-3-taira-and-minamoto}

SORA Nexus は Iroha 3 を基盤としています。まず Taira でアプリケーションを開発・テストします。同じクライアント設定を Minamoto に移すのは、メインネット専用の鍵、手数料に使う実際の XOR、本番運用の承認がそろってからにしてください。

このガイドでは、SORA Nexus の 2 つの公開ネットワークに接続する Iroha クライアントの設定方法を説明します。

- Taira テストネット：`https://taira.sora.org`
- Minamoto メインネット：`https://minamoto.sora.org`

統合テスト、フォーセットの資金を使ったテスト用の書き込み、デプロイのリハーサルには Taira を使用してください。Minamoto は、本番環境に対応できるメインネットでの操作にのみ使用してください。どちらのネットワークも、手数料は XOR で課金されます。

- Taira は、公開フォーセットのテストネット XOR を使用します。
- Minamoto は、実際の XOR を使用します。Minamoto にフォーセットはありません。

## 開発の進め方 {#builder-path}

| 手順 | Taira テストネット | Minamoto メインネット |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| ネットワークの状態を読み取り始める | 鍵なしで `/status` に照会する | 鍵なしで `/status` に照会する |
|データスペースを選択してください|アプリが独自の管理されたデータスペースを必要としない限り、パブリック`universal`を使用してください|メインネットの承認後にのみ同じデータスペースを使用してください|
| 手数料の資産を入手する | Taira の公開フォーセットを使用する | 資金を持つ Minamoto のアカウントまたは承認済みのトレジャリーフローから XOR を受け取る |
| 書き込みをテストする | フォーセットで入手したテスト用の XOR を使用する | テスト用ツールを使用しない。書き込みは実際の XOR を消費する |
| 本番環境に移行する | 再試行ロジック、監視、署名者の扱いを維持する | 専用の鍵、資金、リリース管理を使用する |

実際の流れは次のとおりです：

1. Taira を接続先としてクライアントを開発し、公開の `universal` データスペースを使います。
2. 署名者を追加し、Taira のフォーセットで資金を入れます。
3. 失敗がどれも想定内になり、観測できるようになるまで、Taira でアプリのロジックを動かします。
4. Minamoto 専用の署名者を別に作成して実際の XOR で資金を入れ、動作を実証済みの同じ操作だけをメインネットに移します。

## クックブックに進む {#continue-with-the-cookbook}

このガイドで、ネットワークを選択し、署名者を設定し、手数料の資金を用意してください。その後、構築したいアプリケーションの動作に合ったレシピに進んでください：

| 目的 | レシピ |
| --- | --- |
| Taira を確認し、クライアントを設定する | [Taira に接続する](/ja/cookbook/connect-to-taira.md) |
| 最初の書き込みを送信し、結果を検証する | [トランザクションを送信して検証する](/ja/cookbook/submit-and-verify-transactions.md) |
| 価値を登録、ミント、移動する | [代替可能資産](/ja/cookbook/fungible-assets.md) |
| フィルターしたアプリケーションの状態を読み取る | [台帳の状態を照会する](/ja/cookbook/query-ledger-state.md) |
| コミットされた変更に反応する | [イベントをストリーミングする](/ja/cookbook/stream-events.md) |

クックブックは、各ワークフローの説明を要点に絞り、Taira での資金の入手や SORA Nexus のネットワークに関する背景が必要な箇所では、このページにリンクしています。

## 1. セットアップする内容を理解する {#_1-understand-what-you-are-setting-up}

SORA Nexus において、データスペースとは、機関やアプリケーションの状態、権限、ガバナンス、プライバシーとアクセスのポリシー、そしてアプリケーションのための環境です。レーンは、データスペースのトランザクションバッチをルーティング、配信、認証します。データスペースカタログがデータスペースを定義します。レーンカタログはレーンを別に定義します。各レーンは一つのデータスペース（その `LaneConfig.dataspace_id`）に属し、一つのデータスペースは複数のレーンを持つことができます。`LaneId` と `DataSpaceId` は別々の識別子です。グローバルチェーンはレーン `0` を直接順序付けします。その他のアクティブなパブリックレーンは順序付けられたバッチを認証し、グローバルチェーンがそれらをマージして共有状態に対して実行します。独立して署名されたデータスペースルートは、独自の署名付きジェネシス、ステート、コンセンサスインスタンス、ローカルファイナリティを持つ別個の実行境界です。カタログエントリやレーンだけではそれは作成されません。[用語集](/ja/reference/glossary.md#data-space)を参照してください。

クライアントは `client.toml` を変更するだけでは新しいパブリックデータスペースを作成しません。クライアント設定で行うのは次の二つです:

1. クライアントの接続先を適切な Torii エンドポイントに設定する
2. ネットワーク ID と署名アカウントを固定する

アカウント ID はドメインやデータスペースに紐づいておらず、`client.toml` にはどちらの設定もありません。データスペースは、使用する名前の中で選択します。ほとんどのアプリケーションでは、公開の `universal` データスペースから始めてください。ドメイン名の形式は `domain.dataspace` です。例：

```text
wonderland.universal
```

組織用の新しいデータスペースが必要な場合は、データスペース定義を計画して適用します。以下の[新しいデータスペースをプロビジョニングする](#_8-provision-a-new-dataspace)を参照してください。

## 2. 公開 Torii エンドポイントを確認する {#_2-check-the-public-torii-endpoint}

署名者を設定する前に、対象のエンドポイントが稼働していることを確認してください。

Taira の場合：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

Minamoto の場合：

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

ノードが公開するデータスペースとレーンの情報を確認します。

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

メインネットの場合は、同じコマンドを `https://minamoto.sora.org/status` に対して使用します。

## エージェント向けの Taira MCP {#taira-mcp-for-agents}

Taira は、エージェントランタイム向けに、Torii ネイティブの Model Context Protocol（MCP）ブリッジも公開しています。カスタムの Torii クライアントを先に構築することなく、エージェントでテストネットのライブデータの読み取り、スクリプトによる診断、または厳密にレビューされた書き込みのリハーサルを行う必要がある場合に使用してください。

| 設定 | 値 |
| --- | --- |
| MCP エンドポイント | `https://taira.sora.org/v1/mcp` |
| ネットワークのルート | `https://taira.sora.org` |
| 用途 | Taira テストネットの読み取りと、フォーセットの資金を使った書き込みのリハーサル |
| プロトコルバージョン | `2026-07-28`、ステートレス。エンドポイントは `POST` のみを受け付ける |
| 本番環境での対応先 | Minamoto では `https://minamoto.sora.org/v1/mcp` を使用します。リリース管理で書き込みが承認されるまでは、別の読み取り専用エントリとして保持してください。 |

署名用の鍵素材を追加する前に、ブリッジを確認します。

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

`404` は、そのデプロイ環境で MCP が有効になっていないことを意味します。

この URL を、エージェントランタイムのユーザーローカルな MCP サーバーとして設定してください。エージェントの MCP 設定、API トークン、転送された認証ヘッダー、`authority` や `private_key` の値を、このドキュメントのリポジトリやアプリケーションのリポジトリにコミットしないでください。

Taira で効果的なエージェント用プロンプトのルール：

- ツールを呼び出す前に MCP サーバーからツールの一覧を取得し、新しいワークフローを始めるたびに取得し直してください。サーバーは、ツールの変更をプッシュ通知しません。
- 未加工の `torii.*` ツールよりも、厳選された `iroha.*` ツールを優先してください。
- 読み取り専用の操作から始めてください。書き込みを提案する前に、ステータス、アカウント、資産、エイリアス、ブロック、ガバナンスの状態、トランザクションのステータスを確認します。
- 稼働中のテストネットを変更する前に、人間による明示的な指示を必須としてください。署名済みのトランザクションエンベロープには `iroha.transactions.submit_and_wait` を使用し、エージェントが送信だけで終わらず、結果を待つようにします。
- エージェントの応答では、トランザクションハッシュ、最終ステータス、サーバーの検証エラーを要約してください。

### エージェントを使った開発のワークフロー {#development-workflow-with-agents}

エージェントは、Iroha クライアント、トランザクションビルダー、診断スクリプト、テストネットのランブックを開発するときの補助として使用してください。エージェントの権限は狭く保ちます。コードの確認、Taira の状態の読み取り、変更の提案、ローカルテストの実行は許可できますが、人間が正確な操作を承認するまで、稼働中のネットワークを変更させないでください。

実用的なワークフローは次のとおりです：

1. コードを書く前に、関連するドキュメント、SDK のコード、CLI コマンド、または MCP ツールのスキーマをエージェントに確認させます。
2. 最初に、ステータスの確認、アカウントの検索、エイリアスの解決、残高の検索といった、最小限のクライアント経路をエージェントに書かせます。
3. Taira に対する読み取り専用の呼び出しが動作してから、トランザクションを構築するコードを追加します。
4. 稼働中のネットワークを使うテストは、`TAIRA_LIVE=1` を指定した場合だけ実行するなど、オプトインにしておきます。これにより、通常の単体テストの実行で、テストネットの資金を消費したり、ネットワークの可用性に左右されたりすることがなくなります。
5. トランザクションを送信する前に、ネットワークのルート、チェーン、認可主体のアカウント、命令の概要、手数料の資産、想定される状態の変化を必ずエージェントに報告させます。
6. 生成されたコードを CI やメインネットのワークフローに移す前に、秘密情報の扱い、再試行の動作、冪等性、拒否の処理をレビューします。

開発に役立つ読み取り専用の MCP ツールには、アカウントの資産の検索、エイリアスの解決、ブロックの検索、トランザクションの検索、トランザクションの一覧、パイプラインのステータスの確認があります。署名済みのペイロードを送信する前に、これらを使って動作に確信を持てるようにしてください。

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### エージェントを使ったトランザクションのワークフロー {#transaction-workflow-through-agents}

MCP ブリッジは署名済みの Iroha トランザクションを送信できますが、トランザクションの通常の要件がなくなるわけではありません。トランザクションには、引き続き正しい認可主体、権限、手数料の支払い方法の選択、ネットワーク ID、署名が必要です。

未加工の Iroha トランザクションの場合は、まず SDK または CLI でトランザクションエンベロープを構築して署名し、その後、`body_base64` としてエンコードした正規の署名済みトランザクションのバイト列だけをエージェントに渡します。エージェントは、`iroha.transactions.submit_and_wait` でエンベロープを送信するか、`iroha.transactions.submit` で送信して `iroha.transactions.wait` でポーリングできます。

エージェントのプロンプトに秘密鍵を貼り付けないでください。エージェントがトランザクションを構築する必要がある場合は、ユーザーのランタイム環境、キーチェーン、ハードウェア署名デバイス、またはバージョン管理の対象外にしたテストネット用の設定ファイルから秘密情報を読み込む、ローカルのコードを参照させます。鍵素材を Markdown、テストデータ、ログ、コミットに書き込ませないでください。

トランザクションを送信する前に、エージェントに短いトランザクションプランを作成させます：

- `network`：Taira テストネットのルートとネットワーク ID
- `authority`：署名し、手数料を支払うアカウント
- `instructions`：登録、ミント、バーン、移転、メタデータ、権限、またはコントラクト呼び出しの概要
- `fee asset`：Taira で請求される資産
- `preflight reads`：すでに実行したアカウント、資産残高、権限、エイリアス、またはブロックの確認
- `expected result`：トランザクションの確定後に見えるはずの状態
- `idempotency`：同じリクエストを再試行した場合に何が起こるか

送信後は、エージェントに最終ステータスになるまで待たせ、読み取りクエリで状態の変化を検証させます。有用な完了報告には、次の内容が含まれます：

- トランザクションハッシュ
- 最終ステータス：`Applied`、`Rejected`、または `Expired`
- 利用できる場合は、ブロックまたはエクスプローラーの詳細
- 検証のための読み取りの結果
- 拒否メッセージと、失敗の原因が権限、手数料、検証、古い状態、エンドポイントの可用性のいずれに見えるか

安全策を盛り込んだプロンプトの例：

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

署名済みエンベロープがすでに用意されている場合：

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Taira の MCP は、公開テストネットの操作面として扱ってください。Taira の鍵、テストネット XOR、フォーセットのアカウント、テスト用の署名者は使い捨てであり、Minamoto の鍵や本番リリースのワークフローとは分けておく必要があります。

## すぐに試せる簡単な例 {#toy-examples-you-can-try-now}

これらの例は、特に記載がない限り読み取り専用です。鍵を生成する前でも動作し、どちらの公開ネットワークに対しても安全に実行できます。

Taira テストネットと Minamoto メインネットの健全性を比較します：

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

Taira のすべてのレーンを、そのデータスペースと可視性とともに一覧表示します：

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

メインネットのビューが必要な場合は、同じコマンドを Minamoto に対して実行します：

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

ダッシュボード、ボット、またはデプロイの確認用に、小さな Node.js のステータスプローブを作成します：

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

書き込みを伴う最初の簡単な試みには、Taira のフォーセットへの請求が適しています。テストネット XOR を使用するものであり、決して Minamoto に向けないでください。

## 3. Taira クライアント設定を作成する {#_3-create-a-taira-client-config}

最も手早い方法は Musubi ウォレットです。鍵を作成し、Taira からネットワーク ID を読み取り、すぐに使えるクライアント設定をプロジェクトの外に保存します。

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

保存された設定を `iroha` クライアントに渡します。

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

自分で管理する設定ファイルが必要な場合は、鍵ペアを生成します。

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

鍵のディレクトリの隣に `taira.client.toml` を作成します。

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| 設定 | 意味 |
| --- | --- |
| `chain` | Taira のチェーン ID |
| `network_id` | Taira のジェネシスブロックのハッシュ。すべての署名がこの値に紐づけられる |
| `[account].profile` | Taira のアドレス形式を選択する。チェーン ID やホスト名では選択されない |
| `public_key` | `public.key` の内容 |

Taira がリセットされると、ネットワーク ID が変わります。自分の値を、ネットワークが報告する値および運用者の告知と比較してください。

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

読み取り専用のチェックを実行します：

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

書き込みのテストの前に、公開されている Taira の診断を実行します：

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

トランザクションを送信する前に、フォーセットで Taira のアカウントに資金を入れます。[Taira でテストネット XOR を入手する](#_4-get-testnet-xor-on-taira)を参照してください。

アカウントに資金が入ったら、小さなテストトランザクションを送信します。

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

このコマンドは、手数料を見積もり、署名して送信し、トランザクションが適用されるまで待ちます。Taira は共有の公開テストネットであるため、トランザクションキューが満杯のときは、遅延したり拒否されたりすることがあります。`taira doctor` がキューの飽和を報告している場合は、失敗を設定エラーとみなす前に、しばらく待ってください。DNS、TLS、`status = "fail"` の診断は、キューの問題ではありません。

## SORA Nexus アカウント ID を生成する {#generate-a-sora-nexus-account-id}

SORA Nexus のアカウント ID は、正規の I105 アドレスです。アカウントの公開鍵へのコミットメントを、対象ネットワークのプレフィックスとともにエンコードしたものであるため、鍵自体は明らかになりません。同じ公開鍵でも、Taira と Minamoto では異なる ID にエンコードされます。本番環境のユーザーは、Minamoto 用に別の鍵ペアを生成してください。

アカウントを制御する Ed25519 鍵ペアを生成するか、読み込みます：

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

公開鍵を Taira のアカウント ID に変換します：

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

Minamoto の公開鍵を、メインネットのプレフィックスを使って変換します：

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

SORA Nexus の API や CLI コマンドが正規のアカウント ID を要求する場合は、生成された ID を使ってください。例えば、残高クエリ、厳密なアカウントフィールド、エイリアスの結び付けが該当します。対応する秘密鍵をクライアント設定に保持し、`[account].profile = "taira"` または `[account].profile = "minamoto"` で同じ公開ネットワークを選択してください。

ID を生成しただけでは、資金を持つオンチェーンアカウントは作成されません。Taira では、フォーセットがテストネットでの書き込み用にアカウントを作成し、資金を入れることができます。Minamoto では、承認済みのメインネットのオンボーディングまたはトレジャリーのフローを使用してください。

### 鍵の保管とバックアップ {#key-storage-and-backup}

アカウント ID と公開鍵は共有できます。対応する秘密鍵、パスフレーズ、シード、復旧用の情報は、秘密情報として扱わなければなりません。

SORA Nexus のアカウントでは、次のプラクティスに従ってください：

- 秘密鍵は、暗号化されたパスワードマネージャー、ハードウェアで保護されたキーストア、または専用の署名サービスに保管してください。鍵をソース管理にコミットしたり、本番環境の鍵をシェルの履歴、ログ、チャット、チケット、暗号化されていないバックアップに残したりしないでください。
- 保管庫または本番環境の署名者ごとに、エントロピーの高い固有のパスフレーズを使用してください。パスフレーズは、パスワードマネージャーまたは分割カストディのプロセスで保管し、暗号化された秘密鍵と同じファイルやバックアップバンドルには入れないでください。
- Taira と Minamoto の鍵は分けておいてください。Taira の鍵は使い捨てのテストネット用の情報として、Minamoto の鍵は本番環境の資金を動かす権限として扱います。
- 秘密鍵、公開鍵、アカウント ID、アカウントプロファイルに加え、署名者の復元に必要なアカウントの復旧やカストディに関する記録をバックアップしてください。ネットワークの情報を伴わない秘密鍵は、復旧時に誤用しやすくなります。
- 本番環境の署名者については、暗号化されたオフラインのバックアップと、地理的に離れた場所にある暗号化されたバックアップを、それぞれ 1 つ以上保持してください。バックアップを当てにする前に、小さな読み取り専用の操作で復旧をテストします。
- 秘密鍵、パスフレーズ、バックアップ媒体が漏えいした可能性がある場合、または署名用ホストが侵害された可能性がある場合は、署名者をローテーションするか、交換してください。

詳細については、[暗号鍵の保管](/ja/guide/security/storing-cryptographic-keys.md)と[パスワードのセキュリティ](/ja/guide/security/password-security.md)を参照してください。

## 4. Taira でテストネット XOR を入手する {#_4-get-testnet-xor-on-taira}

Taira のフォーセットは、アカウントにテストネット XOR を送ります。アカウントが存在しない場合は作成し、トランザクション手数料も負担します。

Musubi ウォレットを使うと、1 つのコマンドですべてが完了します。

```bash
musubi wallet fund
musubi wallet balance
```

コマンドが中断された場合は、ジャーナルのパスが表示されます。そのパスを `musubi wallet fund --resume <JOURNAL>` に渡すと、2 回目のリクエストを作成せずに、同じリクエストの処理を続けられます。

`taira.client.toml` のアカウントに直接資金を入れるには、次のようにします。

1. フォーセットのポリシーを読み取ります。
2. 請求を準備して署名します。CLI が、フォーセットのプルーフオブワークのパズルを解きます。
3. 請求を送信し、結果を待ちます。

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

ポリシーには、資金の発行者と金額が示されます。請求を準備する前に、発行者を、ネットワーク運用者が公開している発行者と比較してください。コード `account_faucet_disabled` を伴う `503` は、そのデプロイ環境にフォーセットがないことを意味します。

このポリシーは未署名の探索用データです。自動処理では、応答を毎回無条件に信頼せず、期待する権限主体、資産定義、金額を固定してください。`prepare` は、指定した値と異なる準備済みトランザクションを拒否します。

ジャーナルのディレクトリは新規でなければなりません。ここに署名済みの請求が保存されるため、中断されたリクエストは、2 回目の請求を行わずに続行できます。

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

トランザクションを送信する前に、残高を確認します。

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

請求が適用されても資産がまだ表示されない場合は、書き込みを送る前に、しばらく待って読み取りを再試行してください。

フォーセットは公開サービスです。リクエストが `502` を返すかタイムアウトした場合は、鍵や設定を変更する前にしばらく待ってください。

フォーセットは、Taira テストネットの資金専用です。テストネット XOR、フォーセットのアカウント、Taira のテスト用署名者を、Minamoto のフローで使用しないでください。

## 5. Minamoto クライアント設定を作成する {#_5-create-a-minamoto-client-config}

Minamoto を利用する前に、運用担当者にメインネットのエンドポイントを確認し、TLS 証明書がホスト名と一致することを確かめてください。

Minamoto には別の鍵ペアを使用してください。Taira の鍵をメインネットで再利用しないでください。

`minamoto.client.toml` を作成します：

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

最上位の `chain` は、SORA Nexus メインネットのチェーン ID です。`[account].profile = "minamoto"` は、Minamoto の I105 チェーン識別値を選択します。エンドポイントのホスト名とチェーン ID によって暗黙的に選択されることはありません。

ネットワーク ID は、信頼できる経路でメインネットの運用者から入手してください。エンドポイントも `/v1/accounts/capabilities` でこの値を報告しますが、そのレスポンスは比較にのみ使用してください。エンドポイントは、自身が本物であることを証明できません。

Minamoto の公開鍵を、メインネットのプレフィックスを使って正規の I105 アカウント ID に変換します：

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

メインネットのオンボーディングまたはガバナンスのフローを通じてアカウントがプロビジョニングされ、資金が入るまでは、読み取り側のチェックだけを実行してください：

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

Taira のフォーセットコマンドを Minamoto に対して実行しないでください。

## 6. Minamoto アカウントに XOR を入金する {#_6-fund-a-minamoto-account-with-xor}

Minamoto の手数料は本番環境の XOR で支払います。Minamoto に公開フォーセットはありません。設定したアカウントには、承認済みのメインネットのオンボーディングまたはトレジャリーからの移転によって資金を入れるか、資金を持つ既存の Minamoto のアカウントから XOR を受け取ってください。

書き込みを送信する前に、読み取り専用のチェックで正規のアカウント ID と資金を確認してください。Minamoto の XOR は本番環境の資金として扱います。先に Taira で同じ操作をリハーサルし、本番環境専用の鍵を保持し、メインネットのトランザクションを元に戻せるとは考えないでください。

Taira の XOR で Minamoto の手数料を支払うことはできません。テストネットの残高とフォーセットへの請求は、Minamoto には引き継がれません。

## 7. 既存のデータスペース内で作業する {#_7-work-inside-an-existing-dataspace}

データスペース内の台帳オブジェクトには、完全修飾ドメイン名を使ってください。例えば、公開データスペースのプロジェクト用ドメインには、次の形式を使います。

```text
apps.universal
```

ドメインはリースされます。資金を持つアカウントは、1 年分の賃料とトランザクション手数料を支払うことで、空いている名前を取得できます。Musubi ウォレットは、賃料の見積もりとドメインの登録を 1 つの手順で行います。

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

送信せずに署名だけを行うには `--prepare` を追加し、その後、表示されたジャーナルのパスを `--submit` に渡します。

先にプランをファイルとして確認するには、ドメインを JSON インテントに記述し、`iroha` のプランナーを使用します。インテントのフィールドについては [SNS レジストラー API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) で説明しています。

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

プランは 1 分以内に適用するか、作成し直してください。プランは、そのネットワーク、認可主体、作成時の台帳の状態に紐づけられているため、Taira のプランは Minamoto では機能しません。`minamoto.client.toml` を使って、メインネット用のプランを別途生成し、承認してください。

アカウントエイリアスにも、同じデータスペースの接尾辞を使います。

```text
alice@apps.universal
alice@universal
```

厳密なアカウントフィールドでは、引き続き正規の I105 アカウント ID を使用します。エイリアスは、正規のアカウント ID に解決される、人が読めるバインディングとして扱ってください。

## 8. 新しいデータスペースを用意する {#_8-provision-a-new-dataspace}

新しいデータスペースは親ネットワークを変更するため、親ネットワークの運用者とデータスペースの所有者の両方が関わります。データスペースを小さな TOML ファイルに記述し、`iroha dataspace` コマンドで計画、適用、確認を行います。新しいデータスペースは、親ネットワークのバリデーターが実行します。

新しいデータスペースは、親ネットワーク上でコミットされるカタログ変更であり、クライアント設定ではありません。サポートされているコマンドは `iroha dataspace plan|apply|status` です。このコマンドは、親ネットワークの既存のバリデータ上に、プライベートアプリケーション用のデータスペースを一つ登録します。このランタイムには、署名済みジェネシスの名簿と一致する現行の NPoS バリデータを四つ持つ HTTPS の親ネットワークが必要で、所有者が用意した委員会、SSH やエッジでのプロビジョニング、`[monitor]` 設定は拒否されます。親ネットワークのバリデータが新しいデータスペースのレーン上のブロックを認証し、グローバルチェーンはそれらのブロックを参照によってマージして、そのトランザクションを共有状態に対して実行します。そのため、このデータスペースは独立して署名されたデータスペースルートではありません。制限付きの可視性は Torii の読み取りとゴシップを絞り込みますが、親ネットワークのすべてのバリデータとオブザーバーは引き続きそのレーンのデータを実行・保存します。制限付きは機密を意味しません。

このワークフローは、本番ネットワークでの使用を認定されていません。テストネットワークでリハーサルしてください。

### 前提条件 {#prerequisites}

| 担当者 | 必要なもの |
| --- | --- |
| 親ネットワークの運用者 | プルーフオブステークを使用し、HTTPS で Torii を提供する 4 つのバリデーター。各バリデーターに `Committee` クレデンシャルが登録されていること |
| 親ネットワークの運用者 | ネットワークとそのバリデーターを識別する信頼プロファイルファイル。信頼できる経路で送付すること |
| データスペースの所有者 | データスペースの登録に必要な `CanSetParameters` を保持し、資金を持つアカウント |
| データスペースの所有者 | 認証付きの読み取り用にバリデーターが受け入れる運用者鍵。所有者の鍵とは別のもの |

これらのコマンドには公開トラストプロファイルも必要です。ネットワークオペレーターは、署名済みジェネシス、ジェネシス公開鍵、四つのバリデータのピアレコード、そして独立に選択されたネットワーク ID、チェーン ID、アカウント判別子から、親ネットワークごとに `iroha dataspace export-profile` でこれをエクスポートします。プロファイルは信頼できるチャネルを通じてオペレーターから入手してください。エンドポイント自身のレスポンスでそのトラストルートを選ぶことはできません。バリデータの識別情報と、そのビルドおよび設定のフィンガープリントが一致している間は、その親ネットワーク上の新しいデプロイでプロファイルを再利用できます。認証付きのネットワーク読み取りには別途オペレーター資格情報も必要で、選択されたバリデータがこれを許可リストに登録している必要があります。所有者鍵とは別に管理してください。

### データスペースを記述する {#describe-the-dataspace}

`dataspaces/payments.toml` を作成します。

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` は、名前のリースとすべてのトランザクションを含む、支払総額の上限です。所有者の鍵ファイルは、自分だけが読み取れるようにする必要があります。データスペースは既定で非公開であり、その名前は 1 年間リースされます。

### 計画、適用、確認 {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` は、バリデーター、権限、資金を確認します。その後、レビュー用のプランを保存します。トランザクションは送信しません。
- `apply` は、データスペースを登録し、所有権を付与し、名前をリースします。
- `status` は、ネットワークから結果を読み取るだけで、送信は一切行いません。

これらのコマンドは、クライアント設定を受け取りません。状態は `~/.iroha-dataspaces` に保存されます。このディレクトリは残しておいてください。タイムアウトした場合は、同じコマンドをもう一度実行すると、同じ操作を続行します。

操作の識別子はネットワーク、所有者、データスペース名から導出されるため、Minamoto など別の親ネットワーク上のデータスペースには、独自の定義、トラストプロファイル、操作が必要です。Taira の操作を昇格させることはできません。計画と復旧の完全なルールについては、[デプロイ契約](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md)を参照してください。

`status` が `deployment_complete` を `true` と報告したら、操作は完了です。その後、新しいデータスペースは公開カタログにも表示されます。

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

[データスペースのデプロイ仕様](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md)では、信頼プロファイル、復旧、検証について詳しく説明しています。運用者は、すべてのレーンにマニフェストがあるかどうかも確認できます。

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## 関連ページ {#related-pages}

- [Iroha 3 のインストール](/ja/get-started/install-iroha.md)
- [CLI で Iroha 3 を操作する](/ja/get-started/operate-iroha-via-cli.md)
- [プライベートデータスペースの手数料を肩代わりする](/ja/get-started/private-dataspace-fee-sponsor.md)
- [Torii エンドポイント](/ja/reference/torii-endpoints.md)
- [ジェネシスリファレンス](/ja/reference/genesis.md)
- [SORA Nexus ホワイトペーパー](/downloads/sora-nexus-whitepaper.pdf)（PDF、英語）
