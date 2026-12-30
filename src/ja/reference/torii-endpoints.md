---
translation_locale: ja
translation_source: /reference/torii-endpoints.md
translation_source_hash: df7f684fe52e56fc145883bb687cf91cf4d654a9143eb45b57ae05bb2f23ef3d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Torii エンドポイント {#torii-endpoints}

Torii は Iroha 3 の HTTP、SSE、WebSocket ゲートウェイです。台帳向け APIs とオペレーター向けエンドポイントの両方を提供します。

現在のプロトコルの規則は次の通りです：

- 標準の二進形式は Norito です
- 両方の表現を提供するエンドポイントは、リクエストに `Accept` ヘッダーがない場合、またはゼロでない品質値を持つ `*/*` か `application/*` の範囲だけが指定されている場合に JSON で応答します。Norito を受け取るには `Accept: application/x-norito` を送信してください
- メトリクスは Prometheus 形式で公開されます

形式の詳細、コンテンツ交渉、レイアウトフラグ、スキーマの暗号ハッシュ、および Norito RPC のガイダンスについては、[Norito 参照](/ja/reference/norito.md) を参照してください。

## 一般的な エンドポイント {#common-endpoints}

| エンドポイント                         |フォーマット|目的|
| -------------------------------- | -------------- | ---------------------------------------------------------------- |
| `POST /v1/pipeline/transactions` | Norito         |署名済みのトランザクションを送信する|
|`POST /v1/query`| Norito         |署名済みの問い合わせを提出する|
| `GET /v1/events/ws`              | WebSocket      |イベントストリームを購読する|
| `GET /v1/events/sse`             | SSE            |SSE のイベントストリームを購読する|
| `GET /v1/blocks/stream`          | WebSocket      |確定ブロックをストリームする|
| `GET /v1/peers`                  | JSON           |オンラインのネットワークピア ID。運用担当者のリクエスト署名が必要|
| `GET /livez`                     |テキスト|プロセスのみの生存性；プロトコルの準備が整っていることを意味するわけではありません|
| `GET /readyz` | テキスト | 合意形成への参加受け入れとビーコンの保管が利用可能になると準備完了。緊急用 Fast 起動中、または設定済みの ISO 20022 ブリッジが監査記録を永続化できない場合は `503` |
| `GET /health` | テキスト | Torii の稼働確認。`Healthy` を返す |
|`GET /v1/api/version`|テキスト|正規の署名済みブロックのワイヤ形式バージョン。ジェネシス前は `503`|
| `GET /status` | Norito または JSON | 概要レベルの診断ステータス |
| `GET /metrics` | Prometheus | Prometheus のスクレイプ用エンドポイント |
|`GET /v1/schema`| JSON           |有効にすると、ノードによって提供されるデータモデルスキーマのデータスナップショット|
| `GET /openapi.json`              | JSON           | リポジトリに登録済みの OpenAPI 契約。このビルドのカタログルートに絞り込まれています|
| `GET /v1/parameters`             |JSON|ノードパラメータデータスナップショット|
| `GET /v1/node/capabilities`      | JSON           |ノードの機能とデータモデルのメタデータ|
|`GET /v1/time/now`| JSON           |ノードローカルシステムクロックデータスナップショット|
| `GET /v1/time/status`            | JSON           |時間同期ステータス。運用担当者のリクエスト署名が必要|
| `GET /v1/configuration`          | JSON           | ノードの設定 ([オペレーター署名](#operator-request-protocol))                  |

SSE リクエストの場合、ネイティブストリームと型付きフォールバックを宣伝してください：

```http
Accept: text/event-stream, application/json
```

Torii は最初にリクエストレイヤーで JSON または Norito の表現を交渉し、その後ネイティブの `text/event-stream` レスポンスを検証します。そのため `text/event-stream` のみを送信すると `406` で拒否されます。[ストリームイベントのレシピ](/ja/cookbook/stream-events.md) は完全なヘッダーを使用します。

`/openapi.json` は、OpenAPI プロジェクションの対象としてマークされたカタログ経路について、リポジトリに登録済みの契約です。`/livez`、`/health`、`/readyz` を含みます。対象ノードが提供する文書から経路のクライアントを生成し、検査用の経路を直接確認してください。利用できる機能は、ビルド機能とランタイム設定によって決まります。[Torii API コンソール](/ja/reference/torii-api-console.md)で稼働中の文書を読み込み、JSON の経路を試し、curl リクエストをコピーして、現在のスキーマからクライアントコードを生成できます。

カタログ対応の OpenAPI 操作には、すべて`x-iroha-route-auth`オブジェクトが含まれています。カタログ対応の MCP ツールは、`_meta["iroha/routeAuth"]`と同じ契約を公開します。両方のプロジェクションには、`schemaVersion`、`stableRouteId`、`authentication`、および`admission`が含まれています。バージョン `1` を正確な契約として扱うこと：認証または承認ラベルの解釈方法を推測するのではなく、サポートされていない `schemaVersion` を拒否する。ルートメタデータはリクエストの境界を記述するものであり、その境界で必要な認証情報の代わりにはならない。

## ライブ Taira ルートを試す {#try-live-taira-routes}

パブリック Taira テストネットは、アプリケーションクライアントが読み取り専用の探索に使用するのと同じ Torii JSON の表面を公開します。これらのコマンドはキーを必要としません:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA_ROOT/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA_ROOT/openapi.json" \
  | jq -r '.paths | keys[]' \
  | grep '^/v1/' \
  | head -n 20

curl -fsS -H 'Accept: application/json' \
  "$TAIRA_ROOT/v1/node/capabilities" \
  | jq '{abi_version, data_model_version, query: .query.aggregate.supported_resources}'
```

現在のワールド状態に対してリソースの読み取りを試してください:

```bash
curl -fsS "$TAIRA_ROOT/v1/domains?limit=5" \
  | jq -r '.items[].id'

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=5" \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

公開テストネットの経路が `502` を返す、タイムアウトする、またはキューの飽和を報告する場合は、エンドポイントの可用性の問題として扱ってください。クライアントコードの調査に進む前に、時間を置いて再試行します。

## コンセンサスとソフトウェアランタイム エンドポイント {#consensus-and-runtime-endpoints}

以下のすべての Sumeragi 経路には、運用担当者のリクエスト署名が必要です。状態、診断、ストリーム、レーン、鍵、パラメーターの経路には、テレメトリを有効にしたビルドも必要です。ランタイムのアップグレード、リリース、封じ込めの経路にも、運用担当者のリクエスト署名が必要です。`GET /v1/runtime/abi/active` と `GET /v1/runtime/metrics` には正規のアカウントリクエスト署名が必要で、`GET /v1/runtime/abi/hash` は公開されています。

| エンドポイント                                  |フォーマット|目的|
| ----------------------------------------- | -------------- | ------------------------------------------------------- |
| `GET /v1/sumeragi/status`                 | Norito または JSON |権威あるリデューサー所有のコンセンサス状態|
|`GET /v1/sumeragi/diagnostics`| JSON           |非権威的なソフトウェア処理ワークフロー、キュー、および実行レーンの診断|
| `GET /v1/sumeragi/status/sse`             |SSE|継続的な権威による合意状況のストリーム|
| `GET /v1/sumeragi/lanes` | Norito または JSON | グローバルチェーンのコミット済みレーンと、このノードのレーンインスタンスの状態 |
| `GET /v1/sumeragi/consensus-keys`         | JSON           |アクティブコンセンサスキー|
| `GET /v1/sumeragi/bls-keys`               | JSON           |アクティブ BLS コンセンサスキー|
| `GET /v1/sumeragi/params`                 |JSON|現在のオンチェーン Sumeragi パラメータ|
| `GET /v1/sumeragi/evidence`               | JSON           |証拠記録（必要に応じてクエリ文字列でフィルタリング可能）|
| `GET /v1/sumeragi/evidence/count`         | JSON           |証拠記録件数|
| `GET /v1/runtime/abi/active`              |JSON|アクティブソフトウェアランタイム ABI ディスクリプタ|
| `GET /v1/runtime/abi/hash`                |JSON|アクティブソフトウェアランタイム ABI 暗号ハッシュ|
| `GET /v1/runtime/metrics`                 | JSON           |ソフトウェア実行時メトリクスデータのスナップショット|
| `GET /v1/runtime/upgrades` | JSON | コミット済みのランタイム選択、アテステーションを行う委員会、記録された変更セット |
|`POST /v1/runtime/upgrades/propose`| JSON           |ランタイムの変更セットをスケジュールする SORA Parliament の提案を作成する|
| `POST /v1/runtime/upgrades/attest/{id}` | JSON | スケジュール済みの変更セットに対する、このノードのアテステーションに署名する |
| `GET /v1/runtime/release` | JSON | このノードのリリースダイジェストと、コミット済みおよびスケジュール済みのランタイム選択を実行しているかどうか |
| `GET /v1/runtime/containments` | JSON | 記録されたランタイム定義の緊急封じ込め |
| `POST /v1/runtime/upgrades/cancel/{id}`   | JSON           |スケジュール済みの変更セットを取り下げる SORA Parliament の提案を作成する|

提案、取り消し、アテステーションの経路は、オペレーターが署名して送信するための命令を返すだけで、それ自体がガバナンスを実施するわけではありません。スケジュール済みの変更セットが有効高さで有効になるのは、現在の委員会のすべてのメンバーがアテステーションを行い、コミット済みの時刻で予告期間が経過している場合だけです。そうでない場合は失効し、適用されることはありません。緊急封じ込めは、その承認がコミットされた次のブロックで発効します。封じ込めでは、範囲を狭く限定した完了処理を残しながら、受け付けを停止できます。

## アプリと SORA Nexus の経路群 {#app-and-sora-route-families}

アプリ向け機能セットで Torii をビルドすると、エクスプローラー、SORA Nexus のサービス、ブリッジ処理、証明、ストレージ向けの JSON 経路群が追加で公開されます。すべてのネットワークプロファイルで、これらの経路群がすべて有効になるわけではありません。

`/openapi.json` は、含まれる操作については権威がありますが、プロセスがマウントするすべてのルートについてではありません。生成された SDKs にのみ公開されるカタログルートや、まったく投影されないカタログルートは、マウントされていてもこのドキュメントには含まれません。固定されたコミットでは、Kaigi の通話ルート、`/v1/app-api/*`、`/v1/kagemusha/{scheme}/wallets/*` 配下の KAGEMUSHA ウォレット読み取り、そして公開 SoraFS の `/sorafs/cid/*` と `/.well-known/sorafs/manifest` ルートがこれに該当します。これらのルートは直接プローブしてください。

|ルートファミリー|目的|
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `/v1/accounts/*`, `/v1/domains/*`, `/v1/assets/*`                         | JSON リーダー、クエリヘルパー、オンボーディングヘルパー、ポートフォリオまたは保有者ビュー|
| `/v1/nfts/*`, `/v1/rwas/*`, `/v1/confidential/*`                          | NFT、実世界資産、および機密資産のビュー|
| `/v1/aliases/*`, `/v1/assets/aliases/*`, `/v1/sns/*`, `/v1/identifiers/*` |名前、別名、識別子の解決|
| `/v1/explorer/*`                                                          |エクスプローラー指向のアカウント、資産、ブロック、トランザクション、命令、指標、ストリームビュー|
| `/v1/transactions/*`, `/v1/pipeline/*`, `/v1/iso20022/*`                  |取引履歴、ソフトウェア処理ワークフローの回復または状態、および ISO 20022 ヘルパー|
| `/v1/contracts/*` |コントラクトコード、デプロイ、バンドル、コール、ビュー、イベント、アクティビティ、ロールアップ、ステートルート|
| `/v1/multisig/*`, `/v1/controls/*`                                        |マルチシグ提案、承認、および送金制御ヘルパー|
| `/v1/bridge/*`, `/v1/ledger/*`, `/v1/proofs/*`                            |最終性、状態証明、ブロック証明、証明保持、および証明クエリルート|
|`/v1/da/*`|データ可用性の取り込み、技術マニフェスト、証明ポリシー、暗号コミットメント値、およびピン意図|
| `/v1/zk/*` | ZK ルート、証明検証、投票集計、検証鍵、証明記録、添付データ |
| `/v1/gov/*`, `/v1/ministry/*`                                             |ガバナンス提案、投票用紙、理事会の状態、保護された名前空間、議題提案、制定、最終化|
| `/v1/nexus/*`, `/v1/sccp/*` | SORA Nexus のデータスペース、レーン、クロスチェーン証明の補助機能 |
| `/v1/musubi/*`                                                            |Musubi パッケージレジストリの読み取りとインストラクションビルダー|
| `/v1/subscriptions/*`                                                     |サブスクリプションプラン、サブスクリプションのライフサイクル、使用状況、課金ヘルパー|
| `/v1/sorafs/*`, `/sorafs/*`, `/.well-known/sorafs/*`                      | SoraFS プロバイダの発見、容量証明、ピン留め、ストレージ取得、そして公開コンテンツの提供                          |
| `/v1/soracloud/*`, `/v1/soradns/*`, `/api/*` | SoraCloud サービスのライフサイクル、プライベート計算とモデルの処理、公開の探索機能、ホストされたアプリへのルーティング |
| `/v1/connect/*`, `/v1/vpn/*`                                              |Iroha セッションを接続, WebSocket トランスポート, VPN セッション、プロファイル、およびプロトコル結果レコード|
| `/v1/app-api/*`, `/v1/api/*`, `/v1/content/*`                             |アプリ API のバインディングとバンドル/CID に基づくコンテンツルーティング|
| `/v1/operator/*`, `/v1/mcp`                                               |オペレーター認証およびネイティブ MCP JSON-RPC ブリッジ|
| `/v1/kagemusha/*`, `/v1/repo/*`, `/v1/space-directory/*`, `/v1/ram-lfe/*` | KAGEMUSHA の登録とウォレットのファイナリティ読み取り、レポ取引契約、データスペースのマニフェスト、[RAM-LFE の補助機能](/ja/blockchain/ram-lfe.md#torii-routes) |
| `/v1/kaigi/*`, `/v1/webhooks/*`, `/v1/notify/*`, `/v1/telemetry/*`        |コラボレーション、ウェブフック、プッシュ通知、ライブテレメトリー統合|

## コレクションクエリ {#collection-queries}

これらのコレクションは、一つのクエリ言語とページエンベロープを共有します。両方のメソッドがある場合、`GET` と `POST …/query` のクエリの意味は同じで、`aggregate` を受け付けるのは `POST` だけです。レポ契約では、`POST` には正規のアカウント署名が必要ですが、`GET` では署名なしの読み取りが許可されます:

| コレクション | 一覧 | クエリ |
| --- | --- | --- |
| ドメイン | `GET /v1/domains` | `POST /v1/domains/query` |
| アカウント | `GET /v1/accounts` | `POST /v1/accounts/query` |
| 資産定義 | `GET /v1/assets/definitions` | `POST /v1/assets/definitions/query` |
|NFTs|`GET /v1/nfts`|`POST /v1/nfts/query`|
| RWA ロット | `GET /v1/rwas` | `POST /v1/rwas/query` |
| アカウント残高 | `GET /v1/accounts/{account_id}/assets` | `POST /v1/accounts/{account_id}/assets/query` |
|資産保有者|`GET /v1/assets/{definition_id}/holders`|`POST /v1/assets/{definition_id}/holders/query`|
| 資産の移動 | `GET /v1/assets/{definition_id}/movements` | `POST /v1/assets/{definition_id}/movements/query` |
| トランザクション | — | `POST /v1/transactions/query` |
| アカウントのトランザクション | `GET /v1/accounts/{account_id}/transactions` | `POST /v1/accounts/{account_id}/transactions/query` |
| レポ契約 | `GET /v1/repo/agreements` | `POST /v1/repo/agreements/query` |
| アカウントの権限 | `GET /v1/accounts/{account_id}/permissions` | `POST /v1/accounts/{account_id}/permissions/query` |
| サブスクリプションプラン | `GET /v1/subscriptions/plans` | `POST /v1/subscriptions/plans/query` |
|サブスクリプション|`GET /v1/subscriptions`|`POST /v1/subscriptions/query`|
| UAID マニフェスト | `GET /v1/space-directory/uaids/{uaid}/manifests` | `POST /v1/space-directory/uaids/{uaid}/manifests/query` |
| アカウントの入出金履歴 | `GET /v1/accounts/{account_id}/history` | `POST /v1/accounts/{account_id}/history/query` |
| コントラクトのアクティビティ | `GET /v1/contracts/activity` | `POST /v1/contracts/activity/query` |
| コントラクトのイベント | `GET /v1/contracts/events` | `POST /v1/contracts/events/query` |
| 債券 | `GET /v1/bonds` | — |
| 債券の受給権 | `GET /v1/bonds/{bond_id}/entitlements` | — |

リクエストは `filter`（例: `owned_by = "<I105_ACCOUNT>" and quantity >= 10.5`）、`sort`（`-quantity,id`、最大 8 キー）、`select`（最大 64 フィールド）、`limit`、`cursor`、`include_total` を受け付けます。ページには `items`、必須の `next_cursor`（空でないトークンまたは `null`）、そして要求した場合にのみ `total` が含まれます。不明なパラメーターや本文メンバーは `invalid_query` で拒否されます。

権限の行には、直接の付与とロールから継承した付与を含め、`name` と `payload` が含まれます。サブスクリプションプランには `id`、`provider`、`billing`、`pricing` が含まれます。サブスクリプションは、`id`、`owned_by`、小文字の `status`、状態フィールド、`invoice`、`plan` を持つフラットな行です。UAID マニフェストのレコードは `items` に含まれ、UAID がパスとカーソルのスコープを決めます。

トランザクション、アカウントのトランザクション、アカウントの入出金履歴、資産の移動、コントラクトのアクティビティ、コントラクトのイベントは履歴コレクションです。行は新しい順に返され、任意のソート、`include_total=true`、集計は拒否されます。各ページのスキャン予算には上限があるため、継続を伴ったまま短いページや空のページになることがあります。`next_cursor` が `null` になるまでたどってください。

Explorer フィードは、同じ `filter`、`select`、`limit`、`cursor` の制御とページエンベロープで、`GET /v1/explorer/{collection}` と `POST /v1/explorer/{collection}/query` を使用します。フィードは `accounts`、`domains`、`asset-definitions`、`assets`、`nfts`、`rwas`、`blocks`、`transactions`、`transactions/latest`、`instructions`、`instructions/latest` です。デフォルトの上限は 25、最大は 100 です。サーバー側の固定順序を保つため、任意のソート、`include_total=true`、集計は拒否されます。合成メンバーシップフィルターは、外側の論理積の中で一つの文字列の等値条件を受け付けます。アカウントでは `domain` と `with_asset`、NFTs と RWAs では `domain`、トランザクションでは `asset_id`、命令では `account` または `asset_id` です。

例については[ブロックチェーン台帳の状態を照会する](/ja/cookbook/query-ledger-state.md)を、各コレクションのフィールドについては[コレクションクエリ契約](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)を参照してください。

## アカウント認証、可視性、エクスプローラーカーソル {#account-authentication-visibility-and-explorer-cursors}

### アプリアカウント要求プロトコル {#app-account-request-protocol}

アプリ向けルートは、認証ヘッダーをまったく使わない場合、1つの直接単一キー証明、または1つのマルチシグ証人を受け入れます。すべての認証ヘッダーは、最大で1回だけ表示される必要があります。

直接証明のために、4つのヘッダーをすべて一緒に送ってください：

- `X-Iroha-Account`：正確な標準小文字の`0x`アカウントアドレスの16進数、または有効な標準 ASCII アカウントのエイリアス。I105 テキストは HTTP フィールドの値として安全ではありません。そのアカウントには標準の16進表記を使用してください。
- `X-Iroha-Signature`: 厳格なパディング付きBase64署名ペイロード。
- `X-Iroha-Timestamp-Ms`：設定されたスキューウィンドウ内の、標準的な符号なし10進数のミリ秒単位Unixタイムスタンプ。
- `X-Iroha-Nonce`：リプレイウィンドウ内で一意の、1から256の印刷可能な ASCII バイト（`0x21`から`0x7e`まで）。

登録されたシングルキーコントローラーは、これらの正確なバイトに署名します：

```text
iroha.app.request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

標準的なクエリ構築は、生のクエリを `application/x-www-form-urlencoded`（`+` はスペースを意味します）として解析し、そのペアをパーセントデコードし、`(key, value)` によってソートし、再びフォームエンコードします。このプロトコルは、最大64組のデコード済みペアと64個の生クエリテキスト KiB を認めます。送信されたままの本文バイトを暗号化ハッシュして下さい。固定32バイトのネットワークIDと大文字のメソッドの間に区切りを挿入しないでください。

V1 検証者は、解析する前に、メソッドトークンを32バイトに、パーセントエンコードされたリクエストパスを64 KiB に、直接アカウントIDを36 KiB に制限します。アカウントのエイリアスには、3つの名前セグメントとそれらの区切り記号というより厳しい構造上の制限があります。制限を超えると、署名の検証やソースサイズの割り当ての前に認証が失敗します。

マルチシグコントローラーは、代わりに `X-Iroha-Witness` を厳密にパディングされた Base64 標準形式の Norito として送信し、`X-Iroha-Signature`、`X-Iroha-Timestamp-Ms`、および `X-Iroha-Nonce` を省略する必要があります。`X-Iroha-Account` はこの形式では任意です。存在する場合、それは証人 `subject_account` と等しくなければなりません。`CanonicalRequestWitnessV1`には、`schema_version`、`subject_account`、`timestamp_ms`、`nonce`、本文の暗号化ダイジェスト値を通じた正確なネットワーク要求バイトの Iroha `Hash`（新鮮さフィールドを含まない）、および最大で64個のメンバー署名が含まれます。各メンバーは、その同じペイロードの署名配列を除いた正準 Norito エンコーディングに署名します。検証されたメンバーは、アカウントの現在のマルチシグポリシーを満たす必要があります。エンコードされた証人は1 MiB に制限されます。

認証ヘッダーを一切提供しない場合は、匿名アクセスが選択されます。部分的、混合、重複、不正、期限切れ、またはリプレイされた証明を提供すると認証に失敗し、決して匿名表示にフォールバックしません。

### オペレーター要求プロトコル {#operator-request-protocol}

オペレーター認証済みとしてマークされたルートには、4つすべてのシングルトンヘッダーが必要です:

- `x-iroha-operator-public-key`：正規の Iroha マルチハッシュ公開鍵。
- `x-iroha-operator-timestamp-ms`: ミリ秒単位の標準的な符号なし10進Unixタイムスタンプ。
- `x-iroha-operator-nonce`: リプレイウィンドウ内でそのキーに対して一意の、1から256の印字可能な ASCII バイト。
- `x-iroha-operator-signature`: 厳格なパディング付きBase64署名ペイロード。

ヘッダーの値には前後の空白を含めてはいけません。演算子キーは以下の通りです:

```text
iroha.operator.http-request.network.v1\0 || <genesis-derived network_id[32]> ||
<UPPERCASE_METHOD>\n
<exact request path>\n
<canonical query>\n
<lowercase hex SHA-256 of the raw body>\n
<canonical timestamp_ms>\n
<nonce>
```

パス、クエリ、ボディ、タイムスタンプ、および暗号的ノンス値のルールは、アプリプロトコルで使用されるのと同じ標準的なルールです。キーは`[torii.operator_signatures]`によっても承認される必要があります：`allowed_public_keys`にリストするか、ノードキーを使用する際に`allow_node_key`を明示的に有効にしてください。リプレイキャッシュの飽和は `503 Service Unavailable` で閉鎖に失敗しました。

正確なリクエスト署名は常に必須です。`[torii.operator_auth].enabled = true` の場合、各通常のオペレータールートも有効な `x-iroha-operator-session` を必要とします。`require_mtls = true` の場合、追加で信頼されたイングレスからの `x-forwarded-client-cert` が必要です。どちらの要素もリクエスト署名に代わるものではありません。

WebAuthn 登録およびログインには、これら4つの JSON エンドポイントを使用します:

|方法および エンドポイント|目的|
| --------------------------------------------- | ---------------------------------------- |
| `POST /v1/operator/auth/registration/options` | WebAuthn 資格登録を開始する|
| `POST /v1/operator/auth/registration/verify` |資格情報を確認して保存する|
| `POST /v1/operator/auth/login/options`        | WebAuthn 認証を開始|
| `POST /v1/operator/auth/login/verify`         |主張を確認し、セッションを発行してください|

`torii.operator_auth.tokens` を専用のブートストラップ値で構成します。クレデンシャルが存在する前に、最初の登録を開始するために `x-iroha-operator-token` として 1 つ送信します。そのトークンは通常のオペレーター経路を認可することはなく、リスナー `x-api-token` の値はこのフローで再利用されることはありません。資格情報が存在する場合、別の資格情報を登録するには認証済みセッションが必要です。ログイン確認は、すべての新しい正確なネットワークオペレーター要求署名と一緒に送信するためのセッショントークンを返します。資格情報は `<torii.data_dir>/operator_auth/operator_webauthn.json` の下で保持されます。

ISO 20022 のルートは、2つの独立したチェックを適用します。リクエストはまずこのオペレーターの許可リストおよび署名プロトコルを通過する必要があります；その後、ISO ハンドラーは、以下に記載された正確な参加者または監査役割を持つ同じキーを必要とします。

### ブロックチェーン台帳の可視性とエクスプローラーカーソル {#ledger-visibility-and-explorer-cursors}

アプリ向けの台帳読み取りは、上記の任意のアプリアカウント認証境界を使います。未署名のリクエストに返されるのは、公開として設定されたデータスペースだけです。有効な署名付きリクエストでは、呼び出し元の現在の UAID に結び付けられたデータスペースと、正確な `CanReadRestrictedDataspace { dataspace }` 権限で指定された各制限付きデータスペースが追加されます。アカウントに `CanReadAllLedgerData` がある場合は、すべての経路が対象になります。

呼び出し元の認可プリンシパルに一致するルートを使用してください：

|方法および エンドポイント|認証と可視性|
| ------------------------------------- | --------------------------------------------------------------- |
| `POST /v1/transactions/query` | 正規アカウントの署名は任意。呼び出し元のデータスペース可視性を適用 |
| `GET /v1/triggers/completed`          |オペレーター要求署名; ノードローカルの完了レコードを読み取る|

同じ可視性オブジェクトで、アカウント、ドメイン、資産定義、資産、NFT、RWA、保有者、Explorer の読み取りを絞り込みます。存在しないオブジェクトと、呼び出し元から見える経路の外にあるオブジェクトは、意図的に区別できないようにしています。コミット済みのトランザクションと命令の履歴は、そのトランザクションに記録されたすべての経路レッグが見える場合だけ表示します。したがって、複数のデータスペースにまたがるトランザクションでは、参加者のレッグが一つでも呼び出し元の範囲外なら、トランザクション全体を非表示にします。ルーティングコンテキストが欠落している、古い、または不正な場合は、グローバルな読み取り権限を持つ者だけが参照できます。

六つの世界対応のExplorerコレクションは、不透明な標準的base64urlキーセットカーソルを使用します。デフォルトのページ制限は25で、最大は100であり、1ページで最大512の候補キーを検査します。各カーソルは、そのコレクション、フィルター、標準的な最後のキー、および呼び出し元の可視ルートセットの暗号ダイジェスト値に結び付けられているため、別のクエリで再利用したり、呼び出し元の可視性が変化した後に再生することはできません。

ブロック、トランザクション、最新トランザクション、命令、最新命令の履歴カーソルは、さらにコミット済みスナップショットの高さとブロックハッシュを固定します。レスポンスは共有のページエンベロープを使用します。つまり、`items` と、スキャンが完了すると `null` になる必須の `next_cursor` です。スナップショットの座標は不透明なカーソルの内部に保持されます。別の経路やフィルターセット用のカーソル、変更された可視性ダイジェスト、またはノードがもう検証できないスナップショットは、フェイルクローズで拒否されます。ブロッキングワーカーの実行中も、履歴スキャンは Torii のクエリ受け付け許可の範囲内にとどまります。

Explorer の SSE ストリームは、絞り込み済みの要約を出力し、台帳の権限が変わると可視性を再計算します。受け付け時に保持していたアクセス権を失うとフィードは閉じられ、後から取得したデータスペースの付与が取り消されると、それ以降の出力が絞り込まれます。`GET /v1/events/sse` などのイベントストリームは、ストリームが観測したいずれかのデータスペースのスコープを読み手が失った時点で終了します。ネイティブの `GET /v1/blocks/stream` 経路はこれとは異なり、完全な署名済みブロックを出力します。ハンドシェイク時に `CanReadAllLedgerData` を要求し、その後この権限が取り消された場合は接続を閉じます。データスペースに範囲を限定したエクスプローラーには、このネイティブストリームを使わないでください。

## ISO 20022 ブリッジ {#iso-20022-bridge}

Torii は、すべてのビルドで `/v1/iso20022/*` の下に ISO 20022 ブリッジをマウントします。ただし、送信を処理するのは `torii.iso_bridge.enabled` が設定されている場合だけです。ブリッジは意図的に次の範囲に限定されています：これは汎用の ISO 20022 クリアリングゲートウェイではなく、選択された支払いメッセージを署名付き Iroha 転送に変換し、それらの台帳上の状態を追跡するためにサポートされているサブセットです。

提出を受け入れる前に、耐久性のあるローカル`torii.iso_bridge.store_dir`を構成してください。構成フィールドは、ノードが読み取り専用または診断用途で起動できるようにするためのみ任意です。すべての認証済みの ISO 提出にはディレクトリが必要であり、永続性がない場合やリプレイ・トゥームストーンまたはリッチレコードの書き込みに失敗した場合は、再試行可能な `503 Service Unavailable` を返します。

### Torii ISO 20022 エンドポイント {#torii-iso-20022-endpoints}

|方法および エンドポイント|目的|
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `POST /v1/iso20022/pacs008`                  |FI から FI への顧客クレジット振替を提出し、対応する Iroha 資産振替を作成してください|
| `POST /v1/iso20022/pacs009`                  |PvP または有価証券関連の資金調達に使用される FI から FI へのクレジット振替を提出してください|
| `POST /v1/iso20022/pacs002`                  |取引相手所有の支払状況報告書を提出してください；金融取引の清算には最終取引の証拠が必要です|
| `POST /v1/iso20022/pacs004`                  |取引先所有の支払い返却を提出する|
| `POST /v1/iso20022/camt056`                  |発行者所有の支払いキャンセルリクエストを提出する|
| `POST /v1/iso20022/sese023`                  |有価証券の金融取引決済指示を提出する|
| `POST /v1/iso20022/sese024`                  |カウンターパーティー所有の有価証券金融取引決済状況メッセージを提出する|
| `POST /v1/iso20022/sese025`                  |相手方保有有価証券の金融取引決済確認を提出する|
| `POST /v1/iso20022/colr012`                  |担保の代替メッセージを送信する|
|`GET /v1/iso20022/messages/{msg_id}`|1つのメッセージに関する標準的なブリッジ記録を読み取る|
|`GET /v1/iso20022/audit/messages`|改ざん防止メッセージ監査技術マニフェストを読む|
| `GET /v1/iso20022/messages/{msg_id}/pacs002` |現在の支払い状況を `pacs.002` XML として表示する|
| `GET /v1/iso20022/messages/{msg_id}/pacs004` |現在の支払い返却を `pacs.004` XML としてレンダリングする|
| `GET /v1/iso20022/messages/{msg_id}/camt029` |現在のキャンセル解決策を `camt.029` XML としてレンダリングする|
| `GET /v1/iso20022/messages/{msg_id}/sese024` |現在の金融取引清算状況を `sese.024` XML として表示する|
| `GET /v1/iso20022/messages/{msg_id}/sese025` |現在の金融取引清算確認を `sese.025` XML として表示してください|

`pacs.008` の提出には、メッセージID、銀行間の金融取引決済金額、通貨、金融取引決済日、債務者および債権者 IBANs、および債務者および債権者 BICs を提供する必要があります。参照データが設定されている場合、ブリッジは、生成された取引がソフトウェアの処理ワークフローに入る前に、BIC、IBAN、および ISO の4217通貨クロスウォークも確認します。

`pacs.009` の送信では、ビジネスメッセージ ID、メッセージ定義 ID、作成時刻、銀行間決済額、通貨、決済日、指図側機関と被指図側機関の BICs、債務者と債権者の IBANs を指定する必要があります。メッセージに `Purp` が含まれる場合、現在ブリッジが受け付けるのは証券目的の資金提供、つまり `Purp=SECU` だけです。

`pacs.008`および`pacs.009`の送信 エンドポイントは、XML ISO データコンテナまたはブリッジテストで使用されるフラットフィールド形式を受け入れます。オプションの `SplmtryData` フィールドは、対象の Iroha ブロックチェーン台帳、送信元および受信先のアカウントIDまたはアドレス、資産定義IDを固定することができます。レスポンスは `202 Accepted` であり、`message_id`、`transaction_hash`、`status`、`pacs002_code`、および解決された台帳/アカウント/資産のコンテキストが含まれます。

### 参加者の認可とライフサイクル管理 {#participant-authorization-and-lifecycle-ownership}

有効になっているすべてのブリッジには参加者カタログがあります。各参加者エントリには、ユニークな参加者ID、1つ以上のオペレーター公開鍵、1つ以上の金融識別子、許可されたプロファイルセット、および`originator`、`counterparty`のいずれか、または両方の役割があります。オペレーターキーと金融識別子は、複数の参加者に属することはできません。`audit_admin_keys` を別々に設定してください。監査管理キーは、参加者の変更キーでもあることはできません。

すべての ISO ルートには、新しいオペレーターの署名が必要です。初回の`pacs.008`、`pacs.009`、`sese.023`、または`colr.012`の提出の場合、認証されたオペレーターは、アプリケーションヘッダー`From`の金融身元で特定された参加者に属している必要があります。`To` のアイデンティティは、`counterparty` の役割を持つ設定された参加者に解決される必要があり、選択されたプロファイルは両当事者に許可されている必要があります。耐久性のある入場記録は、発信者、相手方、入場参加者およびオペレーターキー、元のプロファイルおよび埋め込み署名ポリシーを記録します。

ライフサイクル認可は、呼び出し元が選択した値ではなく、その不変の記録から派生します。

|ライフサイクルメッセージ|必要な参加者|
| ---------------------------------------------- | -------------------------------------------------- |
| `pacs.002`, `pacs.004`, `sese.024`, `sese.025` | 元の相手方と `counterparty` 役割 |
| `camt.056`                                     | 元の発信者と一緒に `originator` 役割     |

オリジナルのプロファイルおよび署名ポリシーはライフサイクル全体にわたって固定されているため、呼び出し元は更新のためにより弱いプロファイルを選択することはできません。`pacs.002` コードは次のものを表します金融取引の決済（`ACSC`、`ACCP`、`SETT`、または`SETTLED`）は、Torii が取引証拠を確定したときにのみ元の記録を決済済みに変更します。

いずれの元の当事者も、自分のメッセージ記録および生成された送信箱文書を読むことができます。監査 エンドポイントは、認証された参加者が発信者または相手方であるレコードのみを返します。別途構成された監査管理者は、グローバルな読み取り専用の監査ビューを受け取り、メッセージを送信したり変更したりすることはできません。未知の参加者や無関係なメッセージ識別子は開示されません。

### 耐久性のあるリプレイIDおよび署名済みアウトボックス文書 {#durable-replay-identity-and-signed-outbox-documents}

リプレイ耐久削除マーカーは厳格な受付境界です。Torii は、読み取れない、サイズが大きすぎる、破損している、名前が間違っている、競合している、または明示的に互換性のない耐久削除マーカーに対して起動を中止します。また、明示的に互換性のないスキーマバージョンを持つリッチレコード、現在の構成に存在しない参加者、プロファイル、または署名ポリシー、あるいは欠落しているか不一致のライブ耐久削除マーカーに対しても中止します。

その他の豊富な記録の損傷は異なる方法で処理されます: 読めないファイルやサイズが大きすぎるファイル、無効な JSON、無効な現在のスキーマの記録、正規化されていないファイル名、そして再生IDの競合はログに記録されるか、スキップされます。読み取れないか無効な現在のバージョンの監査インデックスは、保持された記録から再生成されます。明示的に互換性のない監査インデックスのバージョンのみが起動を中止します。起動ログを監視し、すべての破損したリッチレコードファイルがノードのサービス提供を妨げると仮定するのではなく、再生成された監査技術マニフェストを照合してください。

各保持されたリッチレコードは、変更不可能な参加者プロビナンスを保持します。別の耐久性のある削除マーカーは、リッチレコードの詳細が整理された後でも、メッセージID、ペイロードの暗号ハッシュ、ビジネスメッセージID、および完全な重複排除のための UETR を保持します。TTL

Torii はライフサイクルメッセージに署名または処理する前にリプレイアドミッションを保持します。未期限切れのリプレイ識別子を決して削除しません。設定された容量が 保護された記録または未期限のリプレイIDによって完全に占有されている場合、送信はライフサイクルや会計状態を変更することなく再試行可能な `503 Service Unavailable` を受け取ります。

生成されたすべての `pacs.002`、`pacs.004`、`camt.029`、`sese.024`、または `sese.025` ドキュメントは、これらのレスポンスヘッダーとともに `application/xml` として返されます:

|ヘッダー|意味|
| ------------------------------ | ----------------------------------------------------- |
| `X-Iroha-Iso-Signature-Domain` |常に `iroha.iso20022.outbound.v2`|
| `X-Iroha-Iso-Signer`           |設定されたブリッジ暗号署名者の正規公開鍵|
| `X-Iroha-Iso-Signature`        |ドメイン分離された XML バイトに対する Base64 署名|

署名を UTF-8 バイトシーケンス `iroha.iso20022.outbound.v2`、1つのゼロバイト、および正確なレスポンスボディに対して検証してください。検証前に XML を再フォーマットしたり正規化したりしないでください。

### 追加のパーサーおよびマッピングサポート {#additional-parser-and-mapping-support}

IVM ISO ヘルパーは、データコンテナの検証、金融取引決済のマッピング、または下流の照合のために、次のメッセージファミリーも検証および具現化します。それらには独立した Torii ルートはありません。

|家族にメッセージ|現在のサポート|
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
|`head.001`|ビジネスアプリケーションヘッダーの検証、ISO データコンテナ用、`BizMsgIdr`、`MsgDefIdr`、作成時間、およびオプションの送信者/受信者 BIC フィールドを含む|
| `pacs.007`, `pacs.028`, `pacs.029` |支払いの取り消し、ステータスの照会、調査の解決/ステータス解析|
| `pain.001`, `pain.002`             |顧客の支払い開始および支払い状況レポートの検証|
| `camt.052`, `camt.053`, `camt.054` |口座報告書、明細書、および通知の検証|

## Kaigi セッション {#kaigi-sessions}

Kaigi は、SORA Nexus 上で有料のリアルタイムオーディオ/ビデオルームを提供します。アプリケーションがすべての会議状態をオフチェーンに保持する代わりに、ブロックチェーン台帳によるセッション作成、参加者リストの変更、リレー技術マニフェスト、暗号化通信、および使用計測を必要とする場合に使用してください。

ブロックチェーン台帳のライフサイクルとの相互作用は次の通りです：

- `CreateKaigi`：ドメインの下で通話を作成し、そのポリシー、スケジュール、メタデータ、およびオプションのリレーテクニカルマニフェストを保存します。
- `JoinKaigi`：通話名簿を更新してください。`zk-roster-v1`モードでは、公開通話ビューは参加者のアカウントIDの代わりに暗号化コミットメント値とヌリファイアのカウントを表示します。
- `LeaveKaigi`：参加者を削除します。`zk-roster-v1` モードでは、参加者が退出を証明し、それによって名簿上のコミットメントが削除され、ヌリファイアが記録されます。
- `RecordKaigiUsage`: メーター付期間とトランザクション実行コストの合計を追加します。
- `EndKaigi`: セッションを終了し、最終のタイムスタンプを記録する。

Torii は、次のアプリ向けの読み取りを公開します:

|ルート|認証|目的|
| ----------------------------------- | --------------------------------------- | ------------------------------------------ |
|`/v1/kaigi/calls/{call_id}`|公開|現在の通話記録|
| `/v1/kaigi/calls/{call_id}/participation` | 標準的な正確なネットワークアカウントのリクエスト | 署名した呼び出し元自身の参加状況 |
| `/v1/kaigi/calls/{call_id}/signals` |標準的な正確なネットワークアカウントのリクエスト|ページ分割された最終化済みのシグナルメタデータ|
| `/v1/kaigi/calls/{call_id}/events`  |標準的な正確なネットワークアカウントのリクエスト|コールライフサイクルストリーム|
| `/v1/kaigi/relays`                  |許可リストに載っているオペレーターのリクエスト|リレーの要約|
| `/v1/kaigi/relays/{relay_id}`       |許可リストに載っているオペレーターのリクエスト|1つのリレーの登録および健康の詳細|
| `/v1/kaigi/relays/health`           |許可リストに載っているオペレーターのリクエスト|リレーの総合状態|
| `/v1/kaigi/relays/events`           |標準的な正確なネットワークアカウントのリクエスト|リレー登録および健康イベントストリーム|

アプリ API を有効にする必要があります。4 つの通話ルートは `/openapi.json` に含まれていません。通話記録、参加、シグナルのルートは生成された SDKs にのみ公開され、通話イベントストリームは投影されません。

リレーの概要とヘルスのルートは、読み取り専用であってもオペレーター向けの操作面です。署名されていない `curl` リクエストは有効な可用性プローブではありません。セッション状態は、`KaigiRosterSummary`、`KaigiRelayManifestUpdated`、`KaigiRelayHealthUpdated`、`KaigiUsageSummary` などの Kaigi ドメインイベントを通じても反映されます。

### CLI スモークテスト {#cli-smoke-test}

UI を接続する前に、Torii のエンドポイントが Kaigi のトランザクションを受け付けることを確認するには、`iroha app kaigi` CLI から始めます。クイックスタートのコマンドは、設定されたエンドポイントでルームを作成し、通話の識別子と参加用メタデータを表示します。

```bash
iroha app kaigi quickstart \
  --domain kaigi.universal \
  --summary-out kaigi-summary.json
```

スクリプト化されたフローの場合、ルームのライフサイクルを明示的に管理してください:

```bash
iroha app kaigi create \
  --domain kaigi.universal \
  --call-name daily \
  --host <i105-account-id> \
  --privacy-mode transparent \
  --room-policy authenticated

iroha app kaigi join \
  --domain kaigi.universal \
  --call-name daily \
  --participant <i105-account-id>

iroha app kaigi leave \
  --domain kaigi.universal \
  --call-name daily \
  --participant <i105-account-id>

iroha app kaigi record-usage \
  --domain kaigi.universal \
  --call-name daily \
  --duration-ms 120000 \
  --billed-gas 1500

iroha app kaigi end --domain kaigi.universal --call-name daily
```

ビューアチケットなしでリレーが公開する可能性のある部屋には`--room-policy public`を使用し、出口でビューア認証が必要な場合は`--room-policy authenticated`を使用します。`--privacy-mode zk-roster-v1`は、次の場合にのみ使用してください。ネットワークには Kaigi の名簿と使用検証キーが設定されている必要があります。そうでない場合、決定的検証中に参加、離脱、およびプライベート使用記録が失敗します。

### JavaScript 統合 {#javascript-integration}

現在の [Iroha JavaScript デモ](https://github.com/soramitsu/iroha-demo-javascript) 透明で認証された1対1のミーティングプロファイルを実装します。プロトコルの内容を公開しません `zk-roster-v1` プルーフフロー。そのレンダラーは作成します WebRTC 提供と応答、一方で特権付きブリッジはローカルを使用する [`@iroha/iroha-js`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/javascript/iroha_js) 見積もりにチェックアウトし、署名して、提出し、最終結果を待つ Kaigi 取引。

正確なルート認証、招待フォーマット、ブリッジ境界、現在のデモテストコマンドについては、[JavaScript アプリに Kaigi を埋め込む](/ja/guide/tutorials/kaigi.md) を参照してください。

## 状況と指標 {#status-and-metrics}

ステータスおよびメトリクス エンドポイントは、ダッシュボードに最初に接続するものです:

- `/status` はトップレベルのネットワークピア、ブロック、キュー、およびコンセンサスのフィールドを公開します
- `/metrics` は Prometheus のカウンター、ゲージ、ヒストグラムを公開します

SORA Nexus のルーティングは必須です。状態の出力には、設定されたデータスペースとレーンが含まれます。報告されるトポロジーは、それぞれのカタログとコミット済みのルーティング状態で決まります。

## JSON 対 Norito {#json-vs-norito}

`/status` や `/v1/sumeragi/status` のように両方の表現を提供するエンドポイントは、リクエストに `Accept` ヘッダーがない場合、またはゼロでない品質値を持つ `*/*` か `application/*` の範囲だけが指定されている場合に JSON で応答します。Norito は明示的に要求してください:

```http
Accept: application/x-norito
```

一つの表現しか生成しないエンドポイントは、その表現を除外する `Accept` 値を `406` で拒否します。エンドポイントが型付きの Norito を直接受け付ける場合は、リクエストのコンテンツタイプとして `application/x-norito` を使用してください。転送の詳細は [Norito](/ja/reference/norito.md#torii-and-norito-rpc) を参照してください。

## テレメトリープロファイル {#telemetry-profiles}

エンドポイントの可視性は、ノード設定の最上位にある `telemetry_profile` で決まります。現在の設定には、次の五つのプロファイルレベルがあります。

|プロフィール| `/status` | `/metrics` |開発者ルート|
| ----------- | --------- | ---------- | ---------------- |
| `disabled` |いいえ|いいえ|いいえ|
|`operator`|はい|いいえ|いいえ|
| `extended` |はい|はい|いいえ|
| `developer` |はい|いいえ|はい|
|`full`|はい|はい|はい|

## CLI ショートカット {#cli-shortcuts}

この `iroha` CLI はすでにこれらの多くの エンドポイントをラップしています:

```bash
export IROHA_OPERATOR_KEY_FILE=/run/secrets/iroha/operator.key

iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  ops sumeragi params
iroha --config ./localnet/client.toml --operator-private-key-file "$IROHA_OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence count
```

## 上流参照 {#upstream-references}

- [README API とオブザーバビリティの概要](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/README.md)
- [ISO 20022ブリッジ実装](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii/src/iso20022_bridge.rs)
- [パフォーマンスと指標](/ja/guide/advanced/metrics.md)
