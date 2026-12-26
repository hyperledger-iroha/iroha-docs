---
translation_locale: ja
translation_source: /blockchain/sora-nexus-services.md
translation_source_hash: 2cdf014266f7ca65fa9e3828a8789fea7bc55c12dbd8e5f0c16c347e55c63bd3
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# SORA Nexus サービス {#sora-nexus-services}

SORA Nexus は、Iroha 3 の周囲に、アプリ向けのサービスプレーンを追加します。これらのサービスは、独立した台帳ではありません。Iroha のワールドステート、Norito マニフェスト、ガバナンスのレコード、Torii のルートファミリーを基盤としています。

利用できるかどうかは、ノードのビルドとネットワークプロファイルによって異なります。対象ノードで生成されたアプリ API のルートを調べるには、[`/openapi.json`](/ja/reference/torii-endpoints.md#app-and-sora-route-families) を使ってください。公開されているローカルの SoraFS CID ルートと well-known ルートは、この生成されたドキュメントの対象外です。デプロイ環境を確認するときは、これらのルートを直接確認してください。

## コンポーネント一覧 {#component-map}

| コンポーネント | 役割 | 主なインターフェース |
| --- | --- | --- |
| [Soracloud](#soracloud) | アプリケーションのデプロイ、ホスト型サービス、サービスのライフサイクル制御 | `/v1/soracloud/*`、`/api/*`、`iroha soracloud ...` |
| [Inrou](#inrou) | 稼働中の HTTP プレーンを必要とする、Soracloud サービスリビジョン向けのホスト型 HTTP ランタイム | Soracloud のランタイム設定、ホストの機能通知、レプリカのランタイム状態 |
| [SoraNet](#soranet) | ピン留めされた公開 SoraFS コンテンツの 3 ホップでの読み取りと、出口リレーを 1 つ使う有料 VPN | `iroha app sorafs private-read`、`/v1/vpn/*` |
| [データ可用性（DA）](#data-availability-da) | Nexus のレーン、SoraFS のマニフェスト、証明フローが参照するペイロードのコミットメントとピンインテント | `/v1/da/*`、`iroha app da`、`FindDaPinIntent*`、`[nexus.da]` |
| [SoraFS](#sorafs) | マニフェスト、CAR ペイロード、ピン留めされたコンテンツ、ゲートウェイからの取得、取得可能性の証明のための、コンテンツアドレス指定ストレージ | `/v1/sorafs/*`、`/sorafs/*`、`sorafs_cli`、`FindSorafsProviderOwner` |
| [SoraDNS](#soradns) | SORA でホストされるサービスとコンテンツのための、決定論的な命名とリゾルバーのアテステーション | `/v1/soradns/*`、`/soradns/*`、リゾルバーディレクトリのイベント |
| [コンテンツホスティング](#content-hosting) | 台帳に保存され、Torii が配信する小さな静的バンドル | `/v1/content/*`、`iroha app content` |
| [Kaigi](#kaigi) | 通話の台帳記録：メンバーシップ、利用量、支払い | `/v1/kaigi/*`、`iroha app kaigi` |
| [Taikai](#taikai) | DA を通じて公開される、ライブ配信の署名済みセグメント | `iroha app taikai`、`/v1/da/ingest` |
| [Aitai](#aitai) | 独立した台帳ではなく、ネイティブエスクローのレコードに基づく、アプリレベルでの法定通貨と資産の決済 | `OpenAssetEscrow`、`FindAssetEscrow*`、`EscrowEventFilter`、Kotodama の `escrow_*` 組み込み関数 |

```mermaid
flowchart LR
    app["Application or user"] --> dns["SoraDNS name resolution"]
    app --> aitai["Aitai escrow app"]
    dns --> route["Soracloud route"]
    dns --> content["SoraFS content gateway"]
    route --> ivm["Deterministic IVM service"]
    route --> inrou["Inrou hosted HTTP service"]
    aitai --> escrow["Native escrow records"]
    content --> da["DA pin intents and commitments"]
    da --> storage["SoraFS providers"]
    app --> net["SoraNet (Rust)"]
    net --> pinned["Pinned public SoraFS content"]
    ledger["Iroha world state and governance"] --> dns
    ledger --> route
    ledger --> content
    ledger --> da
    escrow --> ledger
```

## 一般的な流れ {#common-flows}

### ホスト型の分割アプリケーション {#hosted-split-application}

複数のプレーンを組み合わせる典型的なアプリでは、次のように、すべての構成要素を一緒に使います：

<FlowScene name="hostedApp">

1. ブラウザーが、SoraDNS で登録された公開ホスト（例：`<app>.sora`）を開きます。
2. 静的なフロントエンドのアセットは、パッケージ化されてピン留めされている SoraFS から取得されます。
3. Soracloud が、`/api/v1/search` を Inrou の HTTP サービスにルーティングします。
4. Soracloud が、`/api/auth` と `/api/v1/user` を決定論的な IVM ハンドラーにルーティングします。

</FlowScene>

| パス | 対応するプレーン | 理由 |
| ----------------- | --------------------- | ------------------------------------------------- |
| `/` | SoraFS の静的コンテンツ | 再現可能なコンテンツのルート値とゲートウェイでのキャッシュ |
| `/assets/*` | SoraFS の静的コンテンツ | コンテンツアドレス指定のアセットとマニフェストの証明 |
| `/api/auth*` | Soracloud の IVM | リプレイに対して安全な認証とウォレットチャレンジの状態 |
| `/api/v1/user*` | Soracloud の IVM | ガバナンスに関わる状態の変更 |
| `/api/v1/search*` | Soracloud Inrou | 独自のキャッシュまたはインデックスを持つ、稼働中の HTTP サービス |

### コンテンツの公開 {#content-publication}

SoraFS での公開では、名前をコンテンツに向ける前に、保存とファイナリティを確立します：

<FlowScene name="sorafsPublish">

1. 公開者が、コンテンツとそのマニフェストをパッケージ化します。
2. 公開者が有料のピンを登録し、台帳がプロバイダーを割り当てます。
3. 公開者が、割り当てられたプロバイダーにチャンクをアップロードします。
4. 各プロバイダーが、完全なペイロードを検証し、完了を記録します。
5. 公開者がコンテンツを読み戻し、すべてのダイジェストを確認します。

</FlowScene>

完全な手順は次のとおりです：

1. ペイロードを、決定論的な CAR、チャンクプラン、Norito マニフェストにパッケージ化します。
2. 有料のピンを登録し、確定したプロバイダーの割り当てを、設定されたネットワークの、独立に信頼されたチェックポイントに照らして検証します。
3. 認証済みのソースチャンクを、割り当てられたプロバイダーにアップロードします。各プロバイダーは、完全なペイロードを検証し、それぞれのネイティブの完了を送信します。
4. 割り当てられたすべてのプロバイダーについて、完了が確定したことを検証します。その後、パッケージ化された各アセットを読み戻し、ダイジェストと長さを確認します。
5. 対象のプロファイルで必要とされる追加の DA の証拠を記録し、検証済みのコンテンツを、SoraDNS の名前または Soracloud の静的フロントエンドのルートに結び付けます。

## Aitai {#aitai}

Aitai は、マーケットプレイス形式の決済のための SORA アプリの決済経路です。買い手と売り手がオフチェーンの支払いを調整し、Iroha がオンチェーンの資産のカストディを制御します。数値資産のカストディのフローを新しく作る場合は、コントラクトが所有するエスクローアカウントではなく、ネイティブエスクローの命令ファミリーを使ってください。

ネイティブエスクローは、カストディを台帳の中に保ちます。売り手が `OpenAssetEscrow` でオファーを開設し、買い手が `AcceptAssetEscrow` で受諾し、`MarkEscrowPaymentSent` でオフチェーンの支払いを送信済みとして記録します。売り手は、`ReleaseAssetEscrow` で解放するか、支払いが記録される前に取り消します。買い手と売り手の意見が一致しない場合は、どちらの当事者も紛争を開始でき、`CanResolveEscrowDispute` を持つ解決者が、ロックされた金額を分配できます。

ライフサイクル全体、汎用の資産ロック、匿名エスクロー、クエリ、イベント、Rust の例については、[ネイティブ資産エスクロー](/ja/blockchain/escrow.md)を参照してください。

| Aitai のインターフェース | 用途 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `OpenAssetEscrow`、`AcceptAssetEscrow`、`MarkEscrowPaymentSent`、`ReleaseAssetEscrow`、`CancelAssetEscrow` | 透明な数値資産のオファー。XOR 建ての決済フローも含みます。 |
| `OpenAnonymousAssetEscrow`、`AcceptAnonymousAssetEscrow`、`MarkAnonymousEscrowPaymentSent`、`ReleaseAnonymousAssetEscrow`、`CancelAnonymousAssetEscrow` | シールドされたオファーでは、資金の拠出とクローズ時の移動に証明の添付データを使います。 |
| `OpenEscrowDispute`、`ResolveEscrowDispute`、`OpenAnonymousEscrowDispute`、`ResolveAnonymousEscrowDispute` | 紛争の開始と、裁定形式の解決。 |
| `FindAssetEscrowById`、`FindAssetEscrowsBySeller`、`FindAssetEscrowsByBuyer`、`FindAssetEscrowsByStatus` | アプリのステータスページ、照合ジョブ、サポートツール。 |
| `EscrowEventFilter` | エスクロー ID、売り手、買い手、ステータス、またはイベントの種類による、透明なエスクローのライブ購読。 |
| Kotodama の `escrow_open_offer`、`escrow_accept`、`escrow_mark_payment_sent`、`escrow_release`、`escrow_cancel`、`escrow_open_dispute`、`escrow_resolve_dispute` | V1 のエスクローシステムコールに基づく、Kotodama のコントラクト呼び出し。 |

公開の Taira または Minamoto で使う場合は、オフチェーンの支払い手段と、サポートや裁定のワークフローを、アプリケーションのポリシーとして扱ってください。Iroha は、カストディの状態、ライフサイクルイベント、証拠のハッシュ、最終的な資産の移動を記録します。法定通貨の決済を単独で検証することはありません。

## 対象ノードを確認する {#check-a-target-node}

このページの例を使う前に、対象のノードにそのルートファミリーが存在することを確認してください：

```bash
export TORII_URL=https://taira.sora.org

curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(test("^/v1/(soracloud|sorafs|soradns|content|kaigi|connect|vpn|da)/"))'

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" | jq .
```

`/openapi.json` は、正規の OpenAPI エンドポイントです。実際に利用できるルートは、ビルドのフィーチャーとネットワークの設定によって異なります。このドキュメントには、公開されているローカルの SoraFS CID ルートと well-known ルートは列挙されません。これらのエンドポイントは、以下の説明に従って直接確認してください。

### Taira の読み取り専用スモークチェック {#taira-read-only-smoke-checks}

公開 Taira エンドポイントは読み取り側の確認に役立ちますが、認可されたアカウントを運用していて、公開テストネットの状態を変更する意図がある場合を除き、状態を変更する例には使用しないでください。

```bash
export TORII_URL=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TORII_URL/status" \
  | jq '{version: .build.version, peers, blocks, lanes: (.teu_lane_commit | length)}'

curl -fsS "$TORII_URL/v1/vpn/profile" \
  | jq '{available, relay_endpoint, supported_exit_classes}'

curl -fsS "$TORII_URL/v1/sorafs/storage/peers?limit=4" \
  | jq '{gateway_base_url, pin_torii_urls}'

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/soracloud/status" \
  | jq '.control_plane | {service_count, services: [.services[] | {service_name, current_version}]}'
```

Taira は、OpenAPI のパスマップに記載されていない、デプロイ環境固有のコントロールプレーンのルートを公開していることがあります。`/openapi.json` は、そこに含まれるルートについての、生成された仕様として扱ってください。そのうえで、デプロイ環境固有のルートと公開されているローカルの SoraFS ルートは、利用可能であると文書に記載する前に直接確認してください。

## Soracloud {#soracloud}

Soracloud は、SORA アプリケーションのコントロールプレーンです。デプロイバンドル、サービスリビジョン、ルーティング、ロールアウトの状態、信頼できる設定エントリ、暗号化されたサービスの秘密情報、モデルレジストリのレコード、ランタイムのレシートを追跡します。

Soracloud は、次の 2 つの実行プレーンを使います：

| 実行プレーン | ランタイム | 用途 |
| ---------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `DeterministicService` | `Ivm` | 認証、ボールトの状態、認証済みの読み取り、順序付きメールボックスのハンドラー、ガバナンスに関わる変更 |
| `HttpService` | `Inrou` | 稼働中の HTTP API と、キャッシュまたはインデックスを利用するサービス |

コントロールプレーンが、正式な情報源です。デプロイ、アップグレード、ロールバック、設定、秘密情報、モデル、ステータスのコマンドは、Torii を通じて送信し、コミット済みのワールドステートを読み取ります。CLI のローカルにある別の複製には依存しません。公開ルーティングは最長プレフィックスに基づくため、1 つの登録済みホストで、ホスト型の HTTP ルートと決定論的な API ルートにトラフィックを分割できます。

Soracloud は、エージェント、モデル、トレーニングジョブ、Hugging Face のリースの台帳レコードも保持します（`iroha soracloud agent`、`model`、`hf`）。これらのコマンドは、レコード、アーティファクト、リースを管理します。Soracloud は、アップロードされたモデルや、リースした Hugging Face のモデルで推論を実行しません。

### 分割アプリのひな型を生成する {#scaffold-a-split-app}

分割アプリのテンプレートは、静的フロントエンドに加えて、ホスト型のライブ API を 1 つと、決定論的なボールト／API サービスを 1 つ作成します：

```bash
iroha soracloud app init \
  --template split-app \
  --app-name solswap_indexer \
  --app-version 0.1.0 \
  --public-host solswap-indexer.sora \
  --output-dir ./apps/solswap-indexer

iroha soracloud app plan \
  --manifest ./apps/solswap-indexer/app_manifest.json

iroha soracloud app doctor \
  --manifest ./apps/solswap-indexer/app_manifest.json
```

`plan` は、ルートの分割、下位サービスのマニフェスト、ワークスペースのスクリプトのパス、想定されるフロントエンドの公開モードを表示します。`doctor` は、Torii を使う前に、ローカルのリリース仕様を検証します。

### アプリの状態をデプロイして調べる {#deploy-and-inspect-app-state}

リリースを再試行するときは、毎回、同じ 1 つの将来の SoraFS 保持エポックを再利用してください。分割アプリのテンプレートには Inrou サービスが含まれるため、オンラインで変更を行う前に、選択したオフラインのプロバイダーストアで、そのアーティファクト自体の適格性を確認します：

```bash
export SORACLOUD_TORII_URL=https://<soracloud-enabled-torii>
export SORAFS_RETENTION_EPOCH=<future-unix-seconds>

iroha soracloud app preseed \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-target <validator-account,peer-id,absolute-store-path> \
  --inrou-preseed-max-capacity-bytes <bytes> \
  --inrou-preseed-helper /absolute/path/to/sorafs-node \
  --inrou-preseed-helper-sha256 <lowercase-sha256> \
  --receipt-out /absolute/path/to/solswap-inrou-preseed.json

iroha soracloud app release \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --sorafs-retention-epoch "$SORAFS_RETENTION_EPOCH" \
  --inrou-preseed-receipt /absolute/path/to/solswap-inrou-preseed.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud app status \
  --manifest ./apps/solswap-indexer/app_manifest.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

`--inrou-preseed-target` は、デプロイポリシーで必要とされるプロバイダーストアごとに繰り返し指定します。`release` は、マニフェストをビルドして同期し、アプリの診断（doctor）を実行し、正規のアプリインフラストラクチャの変更を 1 件送信し、信頼できるステータスと照合し、宣言された稼働中のターゲットを検証します。Inrou のアーティファクトを含むアプリには、事前配置のレシート、または `--inrou-host-receipt` で渡す、予定されたホストごとに 1 つの署名済みバリデーターレシートが必要です。

すでにデプロイ済みのサービスには、サービス単位のコマンドを使います：

```bash
iroha soracloud service status \
  --service-name solswap_indexer_live \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service rollback \
  --service-name solswap_indexer_live \
  --target-version 0.1.0 \
  --torii-url "$SORACLOUD_TORII_URL"
```

### 設定とシークレット {#config-and-secret-material}

Soracloud の設定と秘密情報のエントリは、正式なデプロイ状態の一部です。必要な設定または秘密情報のバインディングが欠けている場合や、有効なマニフェストと矛盾している場合、デプロイ、アップグレード、ロールバックは安全側に倒して拒否されます（フェイルクローズ）。

```bash
iroha soracloud service config-set \
  --service-name solswap_indexer_live \
  --config-name indexer/public_config \
  --value-file ./config/public-config.json \
  --torii-url "$SORACLOUD_TORII_URL"

iroha soracloud service secret-set \
  --service-name solswap_indexer_live \
  --secret-name indexer/api_key \
  --secret-file ./secrets/api-key.envelope.json \
  --torii-url "$SORACLOUD_TORII_URL"
```

プロファイルで必要な認証情報フラグについては、CLI のヘルプで正確な名前を確認してください：

```bash
iroha soracloud service config-set --help
iroha soracloud service secret-set --help
```

## Inrou {#inrou}

Inrou は、Soracloud が使うホスト型 HTTP ランタイムです。Soracloud ランタイムを組み込んだ Iroha ノードは、受け入れられた Soracloud の状態をローカルの実体化プランに反映し、割り当てられたホスト型サービスのレプリカをループバックサービスとして起動し、レプリカのランタイム状態を信頼できるモデルに報告します。ホスティングは既定で無効です。運用者は、ゲスト仮想マシンを実行できるホストで `[soracloud_runtime.inrou] enabled = true` を設定して有効にします。

Inrou は、検索 API やキャッシュを利用するハンドラーなど、稼働中の HTTP インターフェースを必要とするワークロードに使ってください。レプリカはリクエストに応答しますが、外部へのネットワーク接続を開けないため、他のサイトからデータを収集することはできません。`text/event-stream` レスポンスが機能するのは、リクエストを受け取ったノードでレプリカが実行されている場合だけです。どのノードを経由しても動作する必要があるアプリでは、代わりにポーリングを使ってください。

### ランタイムの要件 {#runtime-requirements}

- コンテナマニフェストのランタイムは、`Inrou` でなければなりません。
- サービスマニフェストの実行プレーンは、`HttpService` でなければなりません。
- `HttpService + Inrou` には、`/` にマウントされた `PersistentRootLeaseVolume` がちょうど 1 つ必要です。
- サービスには、最大 32 個のデータボリュームを追加できます。それぞれ `/var/lib/soracloud/volumes/<volume_name>` にマウントされ、名前は最大 15 バイトです。
- 各ボリュームは 1 つのレプリカに属します。レプリカ同士がディスクを共有することはないため、すべてのレプリカが必要とする状態は、決定論的サービスに保持してください。
- サービスには 1 ～ 4 個のレプリカがあり、レプリカごとに専用のホストが必要です。
- 本番環境のホスティングノードは、プロキシとしてのみ動作するのではなく、実際の Inrou の容量を通知することを推奨します。

### マニフェストの抜粋 {#manifest-fragment}

以下の例は、2 つのマニフェストの形式を示しています。これは断片であり、完全なデプロイバンドルではありません。`guest_images` には、少なくとも 1 つの命令セットが必要です。`published_artifact` は、公開ステップでイメージのマニフェストダイジェストとコンテンツ ID が設定されるまで、`null` のままです。

```jsonc
// container_manifest.json
{
  "schema_version": 1,
  "runtime": { "runtime": "Inrou", "value": null },
  "bundle_path": "/bundles/solswap-indexer.inrou",
  "entrypoint": "/app/bin/launch-indexer.sh",
  "args": [],
  "env": {
    "RUST_LOG": "info",
  },
  "inrou": {
    "schema_version": 1,
    "guest_images": {
      "x86_64": {
        "kernel_image_path": "/inrou/x86_64/vmlinux",
        "rootfs_image_path": "/inrou/x86_64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
      "aarch64": {
        "kernel_image_path": "/inrou/aarch64/vmlinux",
        "rootfs_image_path": "/inrou/aarch64/rootfs.ext4",
        "initrd_image_path": null,
        "published_artifact": null,
      },
    },
  },
  "lifecycle": {
    "start_grace_secs": 60,
    "stop_grace_secs": 30,
    "healthcheck_path": "/api/indexer/v1/health",
  },
}
```

```jsonc
// service_manifest.json
{
  "schema_version": 1,
  "service_name": "solswap_indexer_live",
  "service_version": "0.1.0",
  "execution_plane": { "execution_plane": "HttpService", "value": null },
  "replicas": 2,
  "route": {
    "host": "solswap-indexer.sora",
    "path_prefix": "/api/v1/search",
    "service_port": 8080,
    "visibility": { "visibility": "Public", "value": null },
    "tls_mode": { "tls": "Required", "value": null },
  },
  "lease_volumes": [
    {
      "volume_name": "root_disk",
      "kind": {
        "lease_volume": "PersistentRootLeaseVolume",
        "value": null,
      },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/",
      "max_total_bytes": 8589934592,
    },
    {
      "volume_name": "index_state",
      "kind": { "lease_volume": "ServiceLeaseVolume", "value": null },
      "storage_class": { "storage_class": "Warm", "value": null },
      "mount_path": "/var/lib/soracloud/volumes/index_state",
      "max_total_bytes": 1073741824,
    },
  ],
}
```

実行時には、マウントされた各リースボリュームが、ボリューム名から導出された環境変数を通じて公開されます：

```text
SORACLOUD_LEASE_VOLUME_ROOT_DISK_DIR
SORACLOUD_LEASE_VOLUME_ROOT_DISK_MOUNT_PATH
SORACLOUD_LEASE_VOLUME_INDEX_STATE_DIR
SORACLOUD_LEASE_VOLUME_INDEX_STATE_MOUNT_PATH
```

## SoraNet {#soranet}

SoraNet は、クライアントとサービスの間に立つリレーのネットワークです。用途は、公開 SoraFS コンテンツのプライベート読み取りと、有料 VPN の 2 つです。どちらも実装済みですが、まだ開放されていません。クライアントとリレーは、QUIC トランスポートがリリース向けに認定されるまで接続を開くことを拒否します。直接接続へのフォールバックもありません。

### プライベート読み取り {#private-reads}

プライベート読み取りでは、ピン留めされた公開 SoraFS オブジェクトを、入口、中間、出口の各リレーを経由して取得します。入口リレーには誰が読み取っているかが見え、出口リレーには何が読み取られているかが見えます。両方を見られるリレーはありません。ただし、3 つのリレーが結託した場合や、両端のタイミングと通信量を比較する観察者がいる場合は、読み取った人とコンテンツを結び付けられます。SoraNet は、トラフィック分析に対する保証を提供しません。

台帳は、カスタムパラメーター `soranet_directory_v1` で、現在のリレーディレクトリにコミットします。クライアントは、確定したブロックにおけるそのパラメーターの証明に照らしてディレクトリを確認し、その後、ガードと呼ばれる少数の入口リレーを 30 日間使い続けます。既定では 2 つのガードを使います。

CLI での手順は 3 つです：

| コマンド | 動作 |
| --- | --- |
| `iroha app sorafs private-read evidence` | ディレクトリとそのファイナリティ証明を収集する |
| `iroha app sorafs private-read update` | その証拠を検証し、ローカルのディレクトリアーカイブを更新する |
| `iroha app sorafs private-read fetch` | リレーを経由して 1 つのオブジェクトを読み取る |

`fetch` は、信頼済みのマニフェストダイジェストとチャンクプランを受け取ります。マニフェストと、チャンクのグループごとに新しいサーキットを使い、すべてのリレーと認証付きのハイブリッドハンドシェイクを行い、返されたバイト列を検証します。オブジェクトのサイズは最大 64 MiB です。Rust アプリケーションでは、`sorafs_orchestrator` クレートを使えます。

CLI または SDK から SoraFS ゲートウェイを直接呼び出す場合、`soranet-strict` ポリシーと `upload-pq-only` ポリシーは、ネットワークにアクセスする前に拒否されます。`RoutePlan` は、候補となるリレーを示すだけです。

### 有料 VPN {#paid-vpn}

有料 VPN は、クライアントの IP トラフィックを、1 つのリレーを経由して公開インターネットに運びます。このリレーが出口です。その運用者は、すべての接続先を見ることができ、それをクライアントのネットワークアドレスや支払いと結び付けられます。そのため、この VPN がトラフィックを隠せるのは、出口より手前のネットワークに対してだけです。

1. クライアントが、`GET /v1/vpn/profile` で公開条件を読み取り、`POST /v1/vpn/quotes` で価格を問い合わせます。
2. 支払者が、`OpenVpnLeaseEscrow` でリース用の XOR をロックします。
3. `POST /v1/vpn/sessions` が、リレー用のチケットを返します。
4. クライアントが、利用分のバウチャーに署名します。
5. 運用者が `SettleVpnLease` を送信し、利用された金額を回収して残りを返します。運用者が猶予期間（既定では 15 分）内に決済しない場合は、誰でも `RefundExpiredVpnLease` を送信して、料金の全額を支払者に返せます。

台帳には、誰がどの運用者に、いつ、いくら支払ったか、および合計バイト数と合計サービス時間が記録されます。自分のバリデーターネットワークを保護する VPN については、[仮想プライベートネットワーク](/ja/guide/security/vpn.md)を参照してください。

### リレーインセンティブの検証者名簿 {#relay-incentive-verifier-roster}

リレーのインセンティブの取り込みは、安全側に倒して拒否する方式（フェイルクローズ）です。`incentives.enable` が true の場合、`incentives.trusted_verifier_ids` には、正規のアカウント ID が 1 つ以上含まれていなければなりません。インセンティブが無効な間も、名簿が 64 エントリを超えることはできません。ランタイムは、名簿を決定論的な順序付き集合として保存し、リレーの起動時に、構成が無効な名簿を拒否します。

各 `RelayBandwidthProofV1` は、固定されたフレームと割り当ての予算内でデコードされ、フレーム全体を使い切らなければなりません。リレーがパフォーマンスのアキュムレーターをロックまたは変更する前に、証明の検証者アカウントが設定済みの名簿に存在し、`RelayBandwidthProofV1::verify_signature()` が成功する必要があります。そのため、信頼されていない署名者の証明や、署名が無効な証明、改ざんされた証明は、測定値に寄与せず、インセンティブのスナップショットを生成することもできません。

## データ可用性（DA） {#data-availability-da}

DA は、大きすぎる、プライバシー上の配慮が必要すぎる、またはサービス固有すぎるためにワールドステートに直接置けないペイロードについて、可用性の証拠を扱うレイヤーです。決定論的なコミットメントと取得の義務を記録し、どのバイト列の提供が保証されていて、どのポリシーが適用されるのかについて、バリデーター、ゲートウェイ、クライアントが合意できるようにします。

DA は、Kura や SoraFS を置き換えるものではありません：

- Kura は、確定したブロックのストリームと、コンセンサスの復旧用データを保存します。
- SoraFS は、コンテンツアドレスで指定されるバイト列、CAR ペイロード、マニフェストを保存し、配信します。
- DA は、コミットメント、証明ポリシー、証明の開示値、ピンインテントを記録します。これらにより、バイト列のスケジュール、監査、台帳の状態との関連付けが可能になります。

アプリケーションまたは Nexus のレーンで、オフチェーンのデータを引き続き取得できるという、台帳で確認できる保証が必要な場合は、DA を使ってください。一般的な例として、決済フローのためのレーンペイロードのコミットメント、公開済みコンテンツのための SoraFS のピンインテント、後で検証するために保持しなければならない証明バンドル、完全なペイロードではなくダイジェストを公開状態とするアプリケーションのアーティファクトなどがあります。

### ライフサイクル {#lifecycle}

| 段階 | 動作 |
| --- | --- |
| インテント | 作成者が、レーン、エポック、シーケンスに対する取り込みリクエストに署名します。ノードは署名済みレシートを返します。レシートには、作成者に承認を求めるピンの範囲が正確に記載されています。 |
| コミットメント | 作成者がその範囲に署名します。その後、ブロックにコミットメントレコードとピンインテントが含まれ、すべてのバリデーターが両方を確認します。 |
| 保存 | SoraFS プロバイダーがペイロードを保存し、それぞれの完了レコードを送信します。 |
| クエリ | クライアントが、`FindDaPinIntentByTicket`、`FindDaPinIntentByManifest`、`FindDaPinIntentByAlias`、`FindDaPinIntentByLaneEpochSequence` のいずれかでピンインテントを検索します。 |

DA の取り込みは、ネットワークがカスタムパラメーター `iroha:da_ingest_admission_policy_v1` を設定するまで閉じられています。このパラメーターには、各レーンで公開できるアカウントと、公開できるエポックを列挙します。設定するのは `CanSetParameters` を持つアカウントです。提供されているネットワークテンプレートには、これを設定しているものはありません。例外は [Taikai](#taikai) ストリームで、自身の受け入れに必要な費用を自ら支払います。

DA を利用する典型的な公開フローは次のとおりです：

1. SoraFS の CAR ファイルや Nexus のレーンペイロードなど、ペイロードを WSV の外で構築するか、受け取ります。
2. `iroha app da submit` または `POST /v1/da/ingest` で送信します。最初のリクエストでは、ステータスが `pending_pin_authorization` のレシートが返されます。
3. レシートを確認し、返されたピンの範囲に署名し、その署名を付けて同じリクエストをもう一度送信します。`iroha app da submit` は、両方のリクエストを実行します。
4. コミットメントとピンインテントを含むブロックを待ちます。
5. ペイロードに依存するエイリアス、決済の証明、ゲートウェイのルートを本番に切り替える前に、結果として得られたピンインテントまたはコミットメントを照会します。

### アルゴリズムのモデル {#algorithmic-model}

DA は、ペイロードを、署名済みで、リプレイから保護され、ブロックでインデックス付けされたコミットメントに変換します。重要なアルゴリズムは決定論的であるため、バリデーターとゲートウェイは、同じバイト列から同じダイジェストを再計算できます。

1. **送信されたペイロードを正規化する**：Torii は、ネットワーク ID、`(lane_id, epoch, sequence)`、ペイロードのバイト列、圧縮メタデータ、チャンクサイズ、消失訂正プロファイル、保持ポリシー、所有者アカウント、送信者の署名を含む取り込みリクエストを受け付けます。ノードは、要求に応じて gzip、deflate、Zstandard のペイロードを展開し、正規のバイト長が `total_size` と等しいことを検証します。ペイロードは最大 64 MiB です。
2. **レーンとチャンクのパラメーターを検証する**：レーンは、Nexus のレーンカタログに存在する必要があります。`chunk_size` は 1 KiB から 2 MiB までの 2 のべき乗でなければならず、ペイロードのソースチャンクは最大 1,024 個です。消失訂正プロファイルは、1 ～ 64 個のデータシャード、2 ～ 64 個のパリティシャード、最大 64 個の行パリティストライプを持ちます。すべてのレーンは、BLAKE3 チャンクツリーに対する取得可能性の証明である `sorafs_por_blake3` 証明方式を使います。
3. **ネットワークポリシーを適用する**：ノードは、ブロブのクラスごとに設定されたレプリケーションと保持の基準を強制します。公開メタデータは、平文のままでなければなりません。ガバナンス専用のメタデータは、マニフェストに書き込まれる前に、ノードに設定されたガバナンスメタデータ鍵で暗号化されます。
4. **チャンクに分割してコミットメントを作成する**：正規のペイロードは、`chunk_size` から導出された固定サイズのプロファイルでチャンクに分割されます。Torii は、ペイロードのダイジェスト、取得可能性の証明のツリーのルート値、チャンクごとのコミットメントを計算します。データチャンクには、そのバイト列に対する BLAKE3 コミットメントが付きます。
5. **消失訂正のコミットメントを追加する**：チャンクは、`data_shards` 個ずつのストライプにまとめられます。最後のストライプで欠けているセルは、パリティの計算のためにゼロで埋められます。RS(16) パリティは、行／グローバルのパリティシャードを作成します。任意の `row_parity_stripes` は、行列全体にわたって列方向のストライプパリティを追加します。パリティシャードのコミットメントは、リトルエンディアンの `u16` シンボルの BLAKE3 ダイジェストです。
6. **マニフェストを構築する**：`DaManifestV1` は、レーン、エポック、ブロブのクラス、コーデック、ペイロードのダイジェスト、チャンクのルート値、チャンクサイズ、消失訂正プロファイル、保持ポリシー、賃料の見積もり、チャンクのコミットメント、任意の IPA コミットメント、メタデータ、発行時刻を記録します。ストレージチケットは決定論的です。ノードは、まず空のチケットを持つマニフェストのテンプレートをハッシュし、次に、そのフィンガープリントを最終的な `storage_ticket` として書き戻します。
7. **リプレイの競合を拒否する**：リプレイキーは `(lane_id, epoch, sequence, manifest_fingerprint)` です。フィンガープリントが同じ重複は、冪等に処理されます。古いシーケンス、またはシーケンスが同じでフィンガープリントが異なるものは、拒否されます。
8. **署名済みのアーティファクトを出力する**：Torii は PDP コミットメントを計算し、`DaIngestReceipt` に署名します。作成者がピンの範囲に署名すると、Torii は `DaCommitmentRecord` とピンインテントを構築し、両方をブロックへの取り込み待ちのキューに入れます。レシートカーソルは、`(lane_id, epoch)` ごとに単調に進みます。

ブロックが運ぶのは、コミットメントレコードです。レコードは、次のものを結び付けます：

- レーン、エポック、シーケンス
- 呼び出し元のブロブ ID と、正規のマニフェストハッシュ
- レーンの証明方式
- チャンクのルート値
- PDP／証明のダイジェスト（存在する場合）
- 保持クラスとストレージチケット
- Torii の DA 受領確認の署名

ブロックに DA レコードを埋め込む前に、ブロックの組み立て処理がバンドルを検証します：

- `(lane_id, epoch, sequence)` は、バンドル内で一意でなければなりません。
- マニフェストハッシュとストレージチケットは、ゼロ以外で、バンドル内で一意でなければなりません。
- コミットメントの証明方式は、設定されたレーンポリシーと一致していなければなりません。
- レコードは、正規の順序で並んでいる必要があります。
- ピンインテントは、レーン、マニフェストハッシュ、ストレージチケット、所有者アカウント、エイリアスの衝突に関するルールに従って、正規化、並べ替え、フィルタリングされます。

ブロックヘッダーには、DA の証明ポリシー、コミットメント、ピンインテントのハッシュが保存されます。コミットメントのハッシュは、バージョン、レコード数、マークルルートを対象とします。リーフは、正規の Norito でエンコードされた `DaCommitmentRecord` 値のハッシュです。親ノードは、左右の子を別のドメインタグの下でハッシュし、奇数個目のリーフは、変更されずに次の層へ繰り上げられます。

### 証明の検証 {#proof-verification}

`/v1/da/commitments/prove` は、ブロック内の 1 つのコミットメントの証明を生成できます。証明には、コミットメント、ブロックの高さ、バンドル内のインデックス、バンドルハッシュ、バンドル長、マークルルート、兄弟パスが含まれます。検証では、次の点を確認します：

1. 証明のバンドルハッシュが、ブロックヘッダーの DA コミットメントハッシュと一致する。
2. 証明のブロックの高さが、参照先のブロックヘッダーと一致する。
3. インデックスが範囲内にあり、兄弟パスが、このインデックスとバンドル長で必要とされる形になっている。
4. 証明ポリシーがブロックヘッダーのハッシュと一致し、レーンポリシーがコミットメントを受け入れる。
5. コミットメントのリーフから兄弟パスを畳み込むと、渡されたルート値が再構築される。
6. バージョン、バンドル長、ルート値を合わせてハッシュした結果が、ブロックヘッダーの DA コミットメントハッシュになる。

これが証明するのは、特定の可用性コミットメントが特定のブロックペイロードに含まれていたことです。すべてのレプリカがオンラインであることは証明しません。実際に取得できるかどうかは、SoraFS プロバイダーからの取得と、取得可能性の証明の確認によって別途確かめます。

### コンセンサスとの連携 {#consensus-interaction}

コンセンサスには、ブロックに対する独自のデータ可用性ルールがあり、これはこのページの DA レコードとは別のものです。バリデーターは、完全なブロック本体を保持してからでなければ、ブロックに投票しません。証明書に署名したノードは、その本体を受け取れなかったすべてのノードに提供します。これを無効にする設定はありません。[データ可用性とペイロードの復元](/ja/blockchain/consensus.md#data-availability-and-payload-recovery)を参照してください。

### 運用者向けの注意事項 {#operator-notes}

ルートを調べるには、まずノードの OpenAPI ドキュメントを確認します：

```bash
curl -fsS "$TORII_URL/openapi.json" \
  | jq '.paths | keys[] | select(startswith("/v1/da/"))'
```

現在の DA のクエリ名については[クエリリファレンス](/ja/reference/queries.md#nexus-data-availability-and-packages)を参照してください。アプリケーションレベルの `[nexus.da]` の取り込み、サンプリング、監査、復旧の上限と、ローカルの Sumeragi のブロックとキューの制限については、[ピア設定のテンプレート](/ja/reference/peer-config/)を参照してください。

## SoraFS {#sorafs}

SoraFS は、分散型のコンテンツアドレス指定ストレージ基盤です。バイト列を、決定論的なチャンク、CAR アーカイブ、Norito マニフェストにパッケージ化します。マニフェストは、コンテンツのルート値、チャンク分割プロファイル、ピンのポリシー、ガバナンスのアテステーションを結び付けます。ストレージ提供者は、容量とコンテンツの可用性を通知し、ゲートウェイは、コンテンツを配信する前にマニフェストとチャンクのコミットメントを検証します。

SoraFS の典型的な用途には、アプリケーションの静的アセット、ドキュメントのビルド、ゾーンバンドル、モデルまたはアーティファクトへの参照、ガバナンスの証拠バンドルがあります。Iroha のデータモデルは、SoraFS ゲートウェイのイベントと、プロバイダーの所有者を解決するための [`FindSorafsProviderOwner`](/ja/reference/queries.md#nexus-data-availability-and-packages) クエリを公開しています。

### Taira テストネットプロファイル {#taira-testnet-profile}

Taira は、正規の公開 SoraFS テストネットです。チェックインされているバリデータープロファイルは、チェーン `fc56984b-2be7-431d-840e-21514d1883f0` と、チェーン識別値 `369` を使います。`NetworkId` は署名済みジェネシスから導出されるため、Taira がリセットされると、チェーンのラベルが同じでも変わることがあります。チェーンの UUID から導出することは決してしないでください。エンドポイントが返す値を読み取ってください：

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/capabilities \
  | jq '{network_id, network_prefix}'
```

何かに署名する前に、信頼できるデプロイプロファイルの値と比較してください。Taira で有効な SoraFS の設定は次のとおりです：

- ゲートウェイのベース URL：`https://taira.sora.org`
- ピン用の Torii URL：`https://taira-validator-1.sora.org` から `https://taira-validator-4.sora.org`
- 検出される機能：`torii_gateway`、`chunk_range_fetch`、`potr_mldsa`
- 分離されたコンテンツのオリジン：`https://{cid}.sorafs.taira.sora.org/{path}`
- 公開ピンのポリシー：許可は不要だが手数料が必要で、`require_council_signatures = false` を使用

```toml
[sorafs.storage]
enabled = false
max_capacity_bytes = 2684354560

[sorafs.discovery]
discovery_enabled = true
known_capabilities = ["torii_gateway", "chunk_range_fetch", "potr_mldsa"]

[sorafs.discovery.admission]
enabled = true

[sorafs.discovery.publish]
gateway_base_url = "https://taira.sora.org"
pin_torii_urls = [
  "https://taira-validator-1.sora.org",
  "https://taira-validator-2.sora.org",
  "https://taira-validator-3.sora.org",
  "https://taira-validator-4.sora.org",
]

[sorafs.gateway]
require_manifest_envelope = true
enforce_admission = true
enforce_capabilities = true

[sorafs.gateway.untrusted_hosting]
enabled = true
path_gateway_redirect = true
redirect_html_only = true

[sorafs.gateway.untrusted_hosting.cid_host_suffixes]
live = "sorafs.sora.org"
taira = "sorafs.taira.sora.org"

[sorafs.repair]
enabled = false
claim_ttl_secs = 900
heartbeat_interval_secs = 60
max_attempts = 3
worker_concurrency = 4

[sorafs.gc]
enabled = false
interval_secs = 900
max_deletions_per_run = 500
retention_grace_secs = 86400

[gov.sorafs_pin_policy]
require_council_signatures = false
```

最上位にある 3 つのゲートウェイの値と、`[sorafs.repair]` および `[sorafs.gc]` テーブルは、継承された既定値です。抜粋に含まれるその他の値は、すべて Taira のチェックイン済みプロファイルで明示されています。処理されるリクエストは、すべてマニフェストエンベロープを含み、プロバイダーの受け入れ審査に合格し、通知済みの機能を使う必要があります。

Taira のバリデーターでは、組み込みの SoraFS ストレージ、修復、ガベージコレクションが無効になっています。設定された容量は、引き続きバリデーターのディスク予算の確認に含まれますが、バリデーターがストレージ提供者であることを意味するものではありません。テストの前に、`GET /v1/sorafs/storage/peers?limit=4` を使って、現在設定されているゲートウェイとピンの宛先を読み取ってください。

Taira のスキーマ設定は、CID ホストサフィックスのキーとして `live` と `taira` の両方を受け付けます。公開テストネットのマニフェスト、オリジンの確認、ブラウザーテストでは、オリジンが Taira に結び付いていることが見てわかるように、`sorafs.taira.sora.org` を使ってください。`live` キーが受け付けられることを、テストネットのコンテンツを本番環境のように見えるオリジンで公開する推奨と解釈しないでください。その他のデプロイ環境では、独自のネットワーク識別情報、ガバナンス鍵、ピンエンドポイント、容量と修復のポリシーを使う必要があります。

### ローカル CID とサイトの公開ゲートウェイ {#public-local-cid-and-site-gateways}

SoraFS が有効なすべての Torii ノードは、任意のアプリ API がビルドに含まれていない場合でも、次の匿名の公開ルートを提供します：

| メソッドとエンドポイント | 用途 |
| ---------------------------------- | -------------------------------------------------------------------- |
| `GET /.well-known/sorafs/manifest` | 正規のリクエストホストによって選択されたマニフェストを返す |
| `GET /v1/sorafs/cid/{cid}` | 1 つの CID について、サイズが制限されたローカルのマニフェストメタデータとファイルエントリを返す |
| `GET /sorafs/cid/{cid}` | ローカルのコンテンツアドレス指定サイト 1 つのルートドキュメントを配信する |
| `GET /sorafs/cid/{cid}/{*path}` | その CID の下にある、正規化されたパス 1 つ、またはサイズが制限されたバイト範囲 1 つを配信する |

これらのルートは、`x-sorafs-stream-token` と `x-sorafs-token-id` を決して受け付けません。どちらかのヘッダーがあると、不正なリクエストになります。ノードの正式なローカルストアにすでに存在する正規のマニフェストが、公開読み取りのためのケイパビリティになります。キャッシュミスが起きても、リモートのプロバイダーからの取り込みが認可されるわけではありません。保護されたプロバイダーの CAR ルートとチャンクルートは、引き続き、認証が必要な別のプロトコルインターフェースです。

Torii は、バイト列を読み取る前に、ローカルのマニフェストの正規エンコーディング、意味的な制約、ダイジェスト、ルート CID を検証します。次に、正式なローカルのプロバイダー識別情報、ガバナンスによる受け入れ、マニフェスト、CID、プロバイダーに対するガバナンス管理下のコンプライアンスと公開停止の検査を要求します。ゲートウェイのレート制限と禁止のポリシーでは、実際のクライアントアドレスを使います。転送されたアドレスは、設定済みの信頼できるプロキシを経由した場合にのみ採用します。ポリシー、コンプライアンス、公開停止、識別情報、受け入れのいずれかの状態が欠けている場合は、安全側に倒して拒否します（フェイルクローズ）。

1 つのリクエストは、最初から最後まで公開ゲートウェイの許可枠を 1 つ占有します。プロセス全体の上限は同時読み取り 64 件で、超過したリクエストには `503 Service Unavailable` と `Retry-After: 1` を返します。マニフェストのレスポンスは最大 16 MiB です。ファイルの一覧は既定で 50 エントリ、最大で 500 エントリを返します。ファイル全体または単一のバイト範囲は最大 8 MiB です。クエリの解析方法は、ビルドによって異なります。出荷される `app_api` ビルドは、デコードされた符号なし 32 ビットの `limit` を受け付け、その他のクエリキーを無視し、`limit` が繰り返された場合は最後の値を採用し、値を `1..=500` の範囲に収めます。`app_api` を含まない最小機能のビルドは、正規の `limit=1..500` の組を 1 つだけ受け付け、未知のもの、繰り返されたもの、パーセントエンコードされたもの、正規でない形式を拒否します。どのビルドでも同じ動作にするには、`limit=<1..500>` の組をちょうど 1 つ送信してください。どちらのビルドでも、CID、ホスト、パス、範囲ヘッダーは、正規の形式で、値は 1 つだけでなければなりません。アクティブな HTML、CSS、JavaScript、SVG、XML、PDF、Wasm のコンテンツは、CID から導出された設定済みの分離オリジンからのみ配信されます（またはそこにリダイレクトされます）。これにより、共有のパスゲートウェイのオリジンで、信頼できないコンテンツが実行されるのを防ぎます。

### モデレーションへの異議申し立て {#moderation-challenges}

SoraFS のモデレーションチャレンジの経済的条件は、コンセンサスの状態です。有効なポリシーは、ガバナンスの投票用資産と、エスクローおよびスラッシングに使うガバナンスアカウントを指定します。どのチャレンジにも、その資産がちょうど 150 単位必要です。チャレンジを提起すると、ボンドがアトミックにエスクローへ移されます。案件は、重複したチャレンジ識別子、同じアカウントによる 2 回目のチャレンジ、再利用された証拠のダイジェストを拒否します。このとき、残高もチャレンジのカウンターも変更されません。案件が開始されると、そのポリシーの完全なスナップショットが、資金の拠出と決済の正式な基準になります。その後にガバナンス設定や有効なポリシーが改訂されても、その案件の資産、カストディアカウント、ボンド、スラッシュ、猶予期間は変わりません。

チャレンジの提出期限と、チャレンジの解決期限は別のものです。ガバナンスは、提出の締め切り後、ちょうど 24 時間以内に、保留中のチャレンジを受理または却下します。保留中のチャレンジが投票の開示をブロックするのは、この解決期限までだけです：

- 受理されたチャレンジは、案件を停止し、ボンドの全額を返金します。
- 却下されたチャレンジでは、案件が続行されます。ボンドの 25% がスラッシュの受取先に送られ（投票用資産の精度で切り捨て）、残りが返金されます。
- 未解決のチャレンジは、猶予期間の後に期限切れになります。案件は止められずに続行し（フェイルオープン）、ボンドの全額が返金されます。

`ExpireSorafsModerationChallenge` は誰でも実行でき、すでに期限切れになったチャレンジに対しては冪等です。案件の確定処理も、最後の安全策として同じ期限切れの決済を実行します。そのため、期限切れ処理を担当するキーパーが不在でも、資金がロックされたままになったり、開示がブロックされたままになったりすることはありません。各決済はアトミックです。返金またはスラッシュのいずれかのレグが失敗すると、決済全体がロールバックされます。

保留中のすべてのチャレンジは、それぞれに対応する資産とエスクローの残高が負う債務の合計に加算されます。通常の移転、バーン、一括での移動、その他のプロトコルのカストディからの解放（重複する SCCP ルートを含む）は、この合計の準備金の全額が常に残るように行われなければなりません。その元本を使えるのは、チャレンジの型付きの返金とスラッシュの決済だけです。現在または過去のモデレーションの状態が、カストディの検証または決済のために必要とする限り、アカウントと資産定義は、有効なポリシーがローテーションされた後も保持されます。

### 公開して完了を検証する {#publish-and-verify-completion}

有料で自動承認されるピンには、`sorafs.gateway.require_manifest_envelope = false` が明示的に設定されたゲートウェイで、デプロイの例を使ってください。支払い、受け入れ、ケイパビリティ、コンプライアンス、ファイナリティの検査は、引き続き適用されます。

既定の `require_manifest_envelope = true` では、`ApprovePinManifest` の成功によって正確なダイジェストが記録されたエンベロープが必要です。ネイティブの承認では、設定された有効な評議会の名簿と定足数を検証します。ローカルでのコンテンツの検証は、評議会の承認の代わりにはなりません。

`sorafs_manifest_builder` の `--manifest-signatures-out=PATH` には、`--council-signing-key-file=PATH` で指定する、所有者専用のランタイムシードファイル（32 バイトの生の Ed25519 データ）が必要です。これは、未署名のマニフェストに対する埋め込み署名とは別に、最終的な正規のマニフェストダイジェストに署名します。ゲートウェイへのリクエストで使うため、承認された JSON のバイト列を正確に保持してください。認証付きのソフトウェアカストディには HSM は不要です。生成された署名だけでは、承認されたことにはなりません。

オーケストレータークレートからパブリッシャーをビルドし、対象のネットワーク用のクライアント設定を使用してください：

```bash
cargo build -p sorafs_orchestrator --features cli-orchestrator --bin sorafs_cli

sorafs_cli deploy \
  --payload=./dist \
  --name=site \
  --client-config=./secrets/publisher.toml \
  --finality-checkpoint=./trust/checkpoint.to \
  --provider-url=https://provider-a.example.org/ \
  --provider-url=https://provider-b.example.org/ \
  --provider-url=https://provider-c.example.org/ \
  --gateway-base-url=https://gateway.example.org/ \
  --out-dir=artifacts/site \
  --summary-out=artifacts/site.deploy.receipt.json
```

チェックポイントは、独立に認証された経路で入手した、正規の `SumeragiFinalityCheckpoint` です。ジェネシスから導出されたその `network_id` は、クライアントの設定と一致する必要があります。信頼できない公開用エンドポイントが返したチェックポイントは、トラストアンカーにはなりません。チェックポイントは、公開アサーションより前にコミットされたブロックを指し、その経過が 256 バリデーターエポック以内でなければなりません。`/v1/sorafs/publish/proof` は、アサーションに署名したアカウントにだけ証明を返すため、公開者に台帳全体の読み取り権限は必要ありません。ただし、ネットワークが求めるピンの権限と手数料の残高は必要です。コンパクトなチェックポイントは、署名済みジェネシス、選択された最初の名簿、認証済みの先端、最大 2 つの先行する決定を保持します。検証では、埋め込まれた Commit 証明書と、設定された `chain` を確認します。

`deploy` は、割り当てと完了について、チャレンジ付きのネイティブアサーションを検証し、サイズを制限したソースチャンクをステージングし、割り当てられたすべてのネイティブの完了を待ち、パッケージ化されたすべてのゲートウェイアセットのダイジェストと長さを検証します。割り当ての証明、完了の証明、検証済みの後継チェックポイントは、出力ディレクトリに保持されます。トランザクションの送信、HTTP の成功、マニフェストのクエリだけでは、公開が完了したことにはなりません。公開の期限は、既定で 10 分です。`--client-deadline-secs` には、60 ～ 86,400 秒を指定できます。生成されたマニフェストは、別の有効期限を選ばない限り、作成から 48 時間で期限切れになります。その後にオフラインで保存しても、有効期限は更新されません。より低レベルの `car pack`、`manifest build`、`manifest submit` コマンドは、アーティファクトの生成や登録の送信を行いますが、この完全な検証は行いません。

`--name=site` を指定すると、出力ディレクトリに `site.car`、`site.plan.json`、`site.manifest.to` が作成されます。証明ファイルは `publication.assigned.proof.to` と `publication.completed.proof.to` で、それぞれ対応する `.assertion.to` ファイルの隣に置かれます。`deploy` はチャンクをステージングする間にソースディレクトリを再度読み取るため、コマンドが終了するまでソースディレクトリを変更しないでください。

オフラインの `sorafs_cli manifest build` には `--pin-retention-epoch=UNIX_SECS` が必要で、`iroha app sorafs toolkit pack` には `--retention-epoch=UNIX_SECS` が必要です。確定登録の予定時刻に取り込みの SLA 全体を加えた時刻より後になる、正の絶対 Unix 時刻を有効期限として指定してください。これらのコマンドは時計を読み取らないため、出力は決定論的に保たれます。

### プロバイダーのブートストラップと復旧 {#provider-bootstrap-and-recovery}

最初の受け入れは、署名済みジェネシスが `InitializeSorafsProviderAdmissionV1` を通じて認証します。この命令は、ネットワークに依存しないプロバイダーの情報を、実際のネットワークに結び付けます。以降の受け入れ、更新、取り消しには、ネイティブの議会ガバナンスを使います。ローカルの通知や運用者の設定によって、受け入れが認められることはありません。プロバイダーには、ガバナンスで管理される容量、資金の入った準備金、現在の所有者と完了ポリシー、割り当てを完了する権限も必要です。

標準のデーモンは、認証付きのソフトウェアカストディに対応しています。選択するには、`sorafs.storage.provider_ingest_runtime.native_completion_credential` に、設定済みの公開バインディングおよびネイティブのプロバイダー所有者と一致する、所有者専用の秘密鍵ファイルを絶対パスで指定します。バリデーターのコンセンサスと、`proof_outcome`、`repair`、`reserve`、`orderbook` のトランザクションの役割には、それぞれ別の認証情報を使ってください。これらのバインディングは `software_credential` を受け付けます。ファイルシステムのチェックポイントは、プロセスのクラッシュに対する永続性と、同時書き込みの排他を提供します。復旧では、引き続き、確定した台帳のリプレイを認証します。ソフトウェアのファイルは、ハードウェアによるロールバック防止の保証を提供しません。

公開者のアップロードには `/v1/sorafs/publish/source` を使います。通常の取り込みが完全な CAR とコミットメントを検証するまで、アップロードは配信用インデックスの外にステージングされたままです。任意の `native_source_origins` を設定すると、割り当てられたピアが、`/v1/sorafs/provider/source` を通じて、検証済みのチャンクを 1 つずつ取得できます。修復には、別の `sorafs.repair.source` 設定と `/v1/sorafs/repair/source` を使います。後者には、現在有効な、認可された修復リースが必要です。どちらのソース経路も、ペイロードの読み取りの前後に、現在の受け入れ、権限、ネイティブの割り当てまたはリースとの完全な一致、確定済みの祖先関係を強制します。本番環境のオリジンでは HTTPS を使います。平文の HTTP は、ローカルネットワーク用に明示された数値のループバックアドレスに限られます。

任意の `[sorafs.repair.recovery]` 設定を使うと、台帳が修復の失敗またはエスカレーションを認証した時点で、`iroha3d` が、列挙された元のレプリカの代替を発注できます。`CanIssueSorafsReplicationOrder` を持つ別のアカウントを使ってください。非公開のジャーナルが損なわれていない限り、この発行者がレプリカごとに送信を試みる回数は 1 回までです。結果が不確かな場合は、手動で確認してください。発注しても、取り込みの成功が確認されたことにはなりません。

自動的に代替するには、修復レポートとその台帳への送信の両方が、元のレプリカの完了より後の秒に行われていなければなりません。それより前、または同じ秒のレポートは、手動で確認してください。発行者は、予備のプロバイダーと、完了済みのコピーが残っている 1 つ以上のプロバイダーについて、現在の認証済みの受け入れを確認します。復旧中、受信側は、メタデータまたは検証済みのチャンクを提供したすべてのピア（フォールバック先のピアを含む）の認可を再確認します。

再起動時、欠落または破損したペイロードは、認証済みのマニフェストメタデータを保持しますが、取得と証明には利用できないままです。ネイティブの修復が隔離を解除するのは、ペイロードのコミットメントを再構築して検証した後だけです。ガベージコレクションは、確定した保持の権限に従います。最近アクセスされたという揮発性の情報によって、保持が認められることはありません。ストリームトークンを受け付けるゲートウェイは、受け入れたすべてのリクエストを記録しなければなりません。そのためには、さらに、設定済みのアトミックなクォータ、シーケンサー、レピュテーションのランタイムプロバイダーが必要です。ネイティブのソフトウェア署名者だけでは、これらの要件は満たされません。

### パック、ビルド、送信 {#pack-build-and-submit}

次の変更操作の例では、Taira のピンエンドポイント、レプリケーションの下限、ガバナンスポリシーを使います。`TAIRA_NETWORK_ID` には、[Taira テストネットプロファイル](#taira-testnet-profile)で確認した識別情報を設定してください。残高のあるテストネットアカウントと、所有者だけが読める使い捨ての鍵ファイルを使ってください。Taira は、評議会の署名なしで誰でも行えるピンを受け入れますが、ガバナンスで定められた手数料は請求されます。

```bash
sorafs_cli car pack \
  --input=./dist \
  --car-out=artifacts/site.car \
  --plan-out=artifacts/site.chunk-plan.json \
  --summary-out=artifacts/site.car-summary.json

: "${TAIRA_AUTHORITY:?set a funded Taira I105 account}"
: "${TAIRA_NETWORK_ID:?set the verified Taira network ID}"
export TAIRA_PIN_TORII_URL=https://taira-validator-1.sora.org
export TAIRA_PRIVATE_KEY_FILE="${TAIRA_PRIVATE_KEY_FILE:-./secrets/taira-authority.ed25519}"
export TAIRA_RETENTION_EPOCH=$(( $(date -u +%s) + 172800 ))

sorafs_cli manifest build \
  --summary=artifacts/site.car-summary.json \
  --manifest-out=artifacts/site.manifest.to \
  --manifest-json-out=artifacts/site.manifest.json \
  --pin-min-replicas=1 \
  --pin-storage-class=warm \
  --pin-retention-epoch="$TAIRA_RETENTION_EPOCH"

sorafs_cli manifest submit \
  --manifest=artifacts/site.manifest.to \
  --chunk-plan=artifacts/site.chunk-plan.json \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --network-id="$TAIRA_NETWORK_ID" \
  --authority="$TAIRA_AUTHORITY" \
  --private-key-file="$TAIRA_PRIVATE_KEY_FILE" \
  --summary-out=artifacts/site.manifest.submit.json \
  --response-out=artifacts/site.manifest.submit.body
```

保持エポックは、24 時間の取り込み期間より後でなければなりません。そうでない場合、台帳はピンを拒否します。この例では、コンテンツを 2 日間保持します。

`manifest submit` には `/v1/sorafs/pin/register` が必要です。対象のノードがこれをルーティングしない場合、コマンドは失敗します。

### 検証と取得 {#verify-and-fetch}

Torii は、認証済みの台帳の状態と現在のプロバイダーの通知を使って、`/routing/v1/providers/{cid}` と `/routing/v1/peers/{peer_id}` をオンラインで解決します。レスポンスには `Cache-Control: no-store` が付きます。毎回、新しいルートをリクエストしてください。

保護された取得に使う値の組は、プロバイダーごとに固有です。プロバイダー ID と公開されているベース URL は Taira のプロバイダーカタログから、ゲートウェイ鍵とストリームトークンはそのプロバイダーの受け入れ手続きを通じて取得してください。これらの値は、バリデーターのストレージ設定ではありません。リポジトリにチェックインされている Taira バリデーターでは組み込みストレージが無効になっているため、プロバイダーの URL の代わりにバリデーターのピン URL を使用しないでください。

```bash
sorafs_cli proof verify \
  --manifest=artifacts/site/site.manifest.to \
  --car=artifacts/site/site.car \
  --payload=./dist \
  --chunk-plan=artifacts/site/site.plan.json \
  --summary-out=artifacts/site.verify.json

sorafs_cli fetch \
  --plan=artifacts/site/site.plan.json \
  --manifest-id=<manifest-digest-hex> \
  --provider name=primary,provider-id=<provider-id-hex>,gateway-key=<gateway-public-key-hex>,base-url=https://gateway.example.org/,stream-token="$(cat provider.token)" \
  --output=artifacts/site.fetch.tar \
  --json-out=artifacts/site.fetch.json
```

アーカイブに複数のファイルが含まれる場合、`proof verify` には、元のソースディレクトリを指定した `--payload` が必要です。

### 取得可能性の証明の確認 {#proof-of-retrievability-checks}

運用者は、取得可能性の証明の結果を確認、エクスポート、報告できます。チャレンジは、ネットワークの証明パイプラインがスケジュールします。CLI は、その結果を表示します。

```bash
sorafs_cli por status \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --manifest=<manifest-digest-hex> \
  --status=failed \
  --limit=20

sorafs_cli por report \
  --torii-url="$TAIRA_PIN_TORII_URL" \
  --week=<YYYY-Www> \
  --format=json
```

## SoraDNS {#soradns}

SoraDNS は、SORA のサービスとコンテンツのための決定論的な命名レイヤーです。名前を正規化し、リゾルバーディレクトリの更新を Iroha に固定し、署名済みのゾーンバンドルまたはリゾルバーバンドルを SoraFS を通じて配布します。リゾルバーとゲートウェイは、検出用メタデータを信頼する前に、リゾルバーのアテステーションドキュメントを検証します。

ブラウザーからのアクセスのために、SoraDNS は、登録済みの FQDN からゲートウェイのホストを導出します。登録済みのバニティホストは、引き続きアプリケーションの正規のオリジンです。一方、デプロイ済みのゲートウェイプロファイルは、そのオリジンに対するブラウザー用と Torii のフォールバック用のルートを公開します。

### ホスト名の形式 {#host-forms}

| 形式 | 例 | 用途 |
| ---------------------- | ---------------------------------------------- | --------------------------------------------------------- |
| バニティオリジン | `https://<fqdn>/<path>` | マニフェストとリリースノートに記録する、アプリの正規の URL |
| Taira のブラウザーゲートウェイ | `https://<fqdn>.mon.taira.sora.net/<path>` | 有効なエイリアスのための公開ブラウザーゲートウェイ |
| Torii のフォールバックパス | `https://taira.sora.org/soradns/<fqdn>/<path>` | 有効なエイリアスのための、Torii のデバッグ用およびフォールバック用のルート |
| 正規のハッシュゲートウェイ | `<base32(blake3(name))>.gw.sora.id` | 決定論的なゲートウェイの識別情報と GAR の検証 |

`/soradns/<alias>/...` のフォールバックは、推奨される公開 URL ではありません。ツール、アプリのマニフェスト、フロントエンドの設定では、バニティホスト自体を優先してください。Taira でエイリアスが有効でない場合、アプリケーションのルーティングが始まる前に、ブラウザーゲートウェイまたはフォールバックパスが `404` を返したり、TLS で失敗したりすることがあります。

### ゲートウェイのホスト名を導出する {#derive-gateway-hosts}

```ts
import {
  deriveSoradnsGatewayHosts,
  hostPatternsCoverDerivedHosts,
} from '@iroha/iroha-js'

const derived = deriveSoradnsGatewayHosts('docs.sora')
console.log(derived.canonicalHost)
console.log(derived.prettyHost)

const taira = deriveSoradnsGatewayHosts('solswap-indexer.sora', {
  prettySuffix: 'mon.taira.sora.net',
})
console.log(taira.prettyHost)

const patterns = [
  derived.canonicalHost,
  derived.canonicalWildcard,
  derived.prettyHost,
]
console.log(hostPatternsCoverDerivedHosts(patterns, derived))
```

GAR ペイロードは、正規のハッシュホスト、正規のワイルドカード、選択した読みやすいホストを対象に含める必要があります。

### リゾルバーディレクトリのスナップショットを取得する {#fetch-a-resolver-directory-snapshot}

```bash
curl -i "$TORII_URL/v1/soradns/directory/latest"

soradns-resolver directory fetch \
  --record-url "$TORII_URL/v1/soradns/directory/latest" \
  --directory-url https://gateway.example.org/soradns/directory.json \
  --builder-public-key <directory-builder-public-key> \
  --expected-root <directory-merkle-root> \
  --output ./state/soradns-directory

soradns-resolver rad verify \
  ./state/soradns-directory/rad/<resolver-id>.norito
```

ビルダーの鍵と想定されるルート値が、トラストアンカーになります。これらは、確認対象のノードからではなく、公開されたガバナンスの決定から取得してください。

リゾルバーのアテステーションドキュメントが欠落している、期限切れである、署名されていない、または最新のディレクトリのマークルルートに固定されていない場合、ゲートウェイはそのリゾルバーを拒否する必要があります。リゾルバーディレクトリがまだ公開されていないネットワークでは、ルートが有効でも、`/v1/soradns/directory/latest` が `404` を返すことがあります。

組み込みのエグゼキューターでは、ディレクトリの公開、リリース署名者の管理、リゾルバーの取り消しを行う命令は、ジェネシスでのみ実行できます。後からディレクトリを変更する必要があるネットワークでは、これらの命令を受け入れるエグゼキューターをインストールする必要があります。

### パブリック DNS の委任 {#public-dns-delegation}

SoraDNS によるホストの導出は、通常のインターネット DNS の委任を置き換えるものではありません。公開 DNS 名を SoraDNS ゲートウェイに向ける場合は、次のようにします：

- サブドメインの場合は、選択した読みやすいホストへの CNAME を公開します
- Apex 名の場合は、ALIAS/ANAME を使うか、ゲートウェイのエニーキャスト IP への A/AAAA レコードを使います
- GAR チェックのため、正規ハッシュホストを SoraDNS ゲートウェイドメイン配下に維持します

## コンテンツホスティング {#content-hosting}

コンテンツホスティングは、小さな静的バンドルを台帳に保存し、そのファイルを Torii が配信します。すべてのノードが保持する、小さなページやドキュメント一式に使ってください。それより大きいものには [SoraFS](#sorafs) を使ってください。バンドルは tar アーカイブで、既定では最大 1 MiB、128 ファイルです。その ID は、アーカイブの BLAKE2b ハッシュです。

```bash
iroha app content pack --root ./dist --bundle-out site.tar --manifest-out site.json
iroha app content publish --root ./dist
curl -fsS "$TORII_URL/v1/content/<bundle-id>/index.html"
```

レスポンスには `ETag` が含まれ、バイト範囲に対応しています。マニフェストでは、キャッシュルールと、読み取れる対象を設定します。対象は、すべての人、特定のロールの保有者、または 1 つの UAID に対応するアカウントです。

組み込みのエグゼキューターでは、ガバナンスが追加機能 `iroha.permission.content_publish.v1` を有効化するまで、`PublishContentBundle` はジェネシスでのみ実行できます。有効化した後も、アカウントには `CanPublishContentBundle` の直接の付与が必要です。[ガバナンスとランタイムアップグレード](/ja/blockchain/governance.md)を参照してください。

## Kaigi {#kaigi}

Kaigi は、通話のうち台帳に関わる部分を管理します。具体的には、誰がホストか、誰が参加できるか、誰がメンバーか、どれだけサービスが使われたかです。台帳、バリデーター、Torii は音声や映像を運ばないため、アプリケーションが独自のメディアトランスポートを用意します。SoraNet リレーを経由する暗号化メディアルートは、[SoraNet](#soranet) と同じ理由で、まだ開放されていません。

```bash
iroha app kaigi create --domain <domain-id> --call-name daily-sync \
  --host <host-account>
iroha app kaigi invite --help
iroha app kaigi join --help
iroha app kaigi end --help
```

通話では、2 つのルームポリシーのどちらかを使います。既定の認証付きルームでは、メンバーごとにホストからの招待が必要です。公開ルームでは、参加者は自身の署名で参加します。通話の同時参加メンバーは最大 4,096 人で、継続時間は最長 24 時間です。

通話にはプライバシーモードもあります。`Transparent` には証明が不要です。`ZkRosterV1` では、操作ごとにゼロ知識証明が必要です。どちらのモードも、誰がいつトランザクションに署名したかは隠しません。

ガバナンスが追加機能 `iroha.kaigi.sessions.v1` を有効化すると、メンバーは通話の料金を支払えるようになります：

1. ホストが、`SetKaigiTariffV1` で 1 分あたりの単一の価格と請求期間を設定します。通話中に価格を変更することはできません。
2. メンバーが、`FundKaigiUsageV1` で資金を入金します。メンバーが失う可能性のある金額は、最大でもこの入金額です。
3. 通話中、メンバーは、受けたサービスに対するバウチャーに署名します。
4. ホストが、最新のバウチャーを `ClaimKaigiUsageV1` で送信します。
5. 残りは、`RefundKaigiUsageV1` でメンバーに戻ります。

この追加機能がなくても、ホストは `RecordKaigiUsage` で利用量を記録できますが、資金は移動しません。クライアントを構築するには、[JavaScript アプリに Kaigi の認可を組み込む](/ja/guide/tutorials/kaigi.md)を参照してください。

## Taikai {#taikai}

Taikai は、視聴者が確認できる署名済みのメディアセグメントとして、ライブ配信を公開します。ストリームは誰でも開けます。公開者は、手数料を伴う通常のトランザクションで料金を支払い、そのトランザクションのハッシュがストリームを識別します。

1. `iroha app taikai open-stream` が、開始トランザクションを送信します。
2. エンコーダーが、映像または音声の短い断片である CMAF フラグメントをディレクトリに書き込みます。
3. `iroha app taikai ingest watch` が、各フラグメントを CAR アーカイブと署名済みエンベロープにまとめ、`/v1/da/ingest` を通じて送信します。
4. 視聴者は、セグメントを再生する前に、公開者の署名、マニフェスト、アーカイブを確認します。

```bash
iroha app taikai open-stream --event-id global-keynote --stream-id stage-a

iroha app taikai ingest watch \
  --source-dir ./fragments \
  --event-id global-keynote \
  --stream-id stage-a \
  --rendition-id 1080p \
  --track-kind video \
  --codec av1-main \
  --bitrate-kbps 8000 \
  --resolution 1920x1080 \
  --stream-transaction-hash <opening-transaction-hash> \
  --publish-da \
  --operator-public-key <node-receipt-public-key>
```

`iroha app taikai bundle` は、単一のセグメントをまとめます。`published` レシートは、受信したノードがセグメントを保存したことを確認するものです。他のプロバイダーがコピーを保持していることは証明しません。形式は、[セグメントエンベロープの仕様](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/taikai_segment_envelope.md)で定義されています。

## FHE と UAID {#fhe-and-uaid}

ユニバーサルアカウント ID（UAID）は、1 つのアカウントを、その識別子のクレームと、各データスペースでの権利に結び付けます。完全準同型暗号（FHE）を使うと、サービスは暗号化された値に対して計算できます。このリリースは UAID を実装しています。FHE は提供していません。利用可能な BFV 暗号化プロファイルが安全ではないため、Taira テストネットを除くすべてのネットワークは、FHE の状態、ポリシー、ジョブを拒否します。Taira は、公開されたテスト鍵を使う場合にだけ、これらを受け入れます。Taira の FHE は誰でも復号できるため、合成データでのみ使ってください。

### ユニバーサルアカウント ID {#universal-account-ids}

アカウントは、値を台帳に書き込まずに、電話番号やメールアドレスをクレームできます。ポリシーの所有者が正規化した値をノードに送り、ノードが `OpaqueAccountId` を導出してレシートに署名し、`ClaimIdentifier` がそのレシートを対象アカウントの UAID に結び付けます。値は、所有者とノードの両方に見えます。手順と信頼モデルについては、[RAM-LFE](/ja/blockchain/ram-lfe.md) を参照してください。

UAID は、このフローにおける識別情報と機能のアンカーです。データモデルでは、`UniversalAccountId` はハッシュに基づき、`uaid:<hash>` として、64 桁の小文字の 16 進数で表示されます。パーサーが受け付けるのは、この形式だけです。`Account` と `NewAccount` には、任意の `uaid` フィールドと `opaque_ids` フィールドがあります。ランタイムでの登録では、UAID とアカウントの 1 対 1 のインデックスが強制され、重複または衝突する不透明な識別子と、UAID のない不透明な識別子が拒否されます。UAID とアカウントの結び付きが変わるたびに、ランタイムは、その UAID に対するスペースディレクトリのデータスペースの結び付きを再構築します。

スペースディレクトリのマニフェストは、UAID に機能を割り当てます。`AssetPermissionManifest` は、UAID、データスペース、有効化エポックと任意の有効期限エポック、および、データスペース、プログラム、メソッド、資産、AMX のロールでスコープを限定した、順序付きの許可／拒否エントリを指定します。評価では拒否が優先されます。最初に一致した拒否エントリがあればリクエストは拒否され、なければ、最後に一致した許可の候補が、数量の上限と照合されます。これらのマニフェストの公開、期限切れ処理、取り消しには、`iroha app space-directory manifest` を使います。署名者には、次の権限のいずれかが必要です：

| 権限 | 範囲 |
| --- | --- |
| `CanPublishSpaceDirectoryManifest` | 1 つのデータスペース内のすべてのマニフェスト |
| `CanPublishSpaceDirectoryManifestForUaid` | 1 つのデータスペース内の 1 つの UAID |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | 1 つのデータスペース内で、1 つのエイリアスドメインに結び付けられたアカウント |

### 暗号化されたサービス状態 {#encrypted-service-state}

Soracloud のサービス状態には、平文の値と、クライアントが送信前に暗号化した値を保存できます。以下のスキーマは、FHE ワークロードを記述します。ローカルで構築して検証でき、上記の制限の範囲内で Taira で使えます：

| スキーマ | 制御する内容 |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `FheCiphertext` を指定した `SoraStateBindingV1` | ある状態キープレフィックスの下の値が、FHE 暗号文であることを宣言します。 |
| `FheParamSetV1` | 方式、バックエンド、法のチェーン、多項式の次数、スロット数、セキュリティ目標、ライフサイクル、パラメーターのダイジェストを指定します。 |
| `FheExecutionPolicyV1` | 暗号文のサイズ、平文のサイズ、入出力の数、乗算の深さ、ローテーション、ブートストラップ、丸めモードを制限します。 |
| `FheGovernanceBundleV1` | 受け入れ時の検証のために、1 つのパラメーターセットを 1 つの実行ポリシーと組み合わせます。 |
| `FheJobSpecV1` | 暗号文の状態キーとコミットメントに対する、決定論的な `Add`、`Multiply`、`RotateLeft`、または `Bootstrap` の処理を記述します。 |
| `CiphertextQuerySpecV1` | 暗号文だけの状態を、サービス、バインディング、キープレフィックス、結果の上限、メタデータのレベル、任意の包含証明を指定して照会します。 |
| `DecryptionRequestV1` | 復号の認可主体のポリシーに基づいて、1 つの暗号文コミットメントの開示を要求します。 |

`FheJobSpecV1::validate_for_execution` は、受け入れの前に、ジョブ、実行ポリシー、パラメーターセットが互いに一致することを確認します。また、操作ごとのルールも強制します。加算と乗算には 2 つ以上の入力が必要で、ローテーションとブートストラップにはちょうど 1 つの入力が必要です。要求された深さ、ローテーション数、ブートストラップ数、入力数、ペイロードのバイト数、決定論的な出力サイズは、ポリシーの上限内に収まっていなければなりません。暗号文クエリの結果が平文の行を返すことは許されません。

UAID は、暗号文でも FHE ポリシーそのものでもありません。サービスまたはデータスペースのフローを認可する、アカウント、不透明な識別子のクレーム、スペースディレクトリのバインディングを見つけるための、安定したアカウントの機能アンカーです。暗号化されたペイロードの受け入れと実行は、FHE スキーマが、パラメーターセット、実行ポリシー、暗号文コミットメント、復号の認可主体のポリシーを通じて別途管理します。

関連する Torii のインターフェースには、次のものがあります：

- `/v1/identifier-policies`
- `/v1/identifiers/resolve`
- `/v1/accounts/{account_id}/identifiers/claim-receipt`
- `/v1/identifiers/receipts/{receipt_hash}`
- `/v1/accounts/{uaid}/portfolio`
- `/v1/space-directory/uaids/{uaid}`
- `/v1/space-directory/uaids/{uaid}/manifests`
- `/v1/soracloud/fhe/job/run`
- `/v1/soracloud/ciphertext/query`
- `/v1/soracloud/decrypt/request`

公開メタデータの境界は、スキーマに明示されています。UAID のバインディング、不透明な識別子のレコード、マニフェストのライフサイクル、状態キーのダイジェスト、暗号文のサイズ、暗号文コミットメント、ポリシー名、パラメーターセットのバージョン、ジョブの操作、出力の状態キー、開示リクエストのメタデータは、公開される場合があります。識別子の平文、復号された状態、モデルの入力と出力、FHE の秘密鍵は、これらの公開クエリレコードには含まれません。

## 運用チェックリスト {#operational-checklist}

- 生成されたサービスファミリーは、対象の Torii ノードの `/openapi.json` で確認し、公開されているローカルの SoraFS CID ルートと well-known ルートは直接確認する。
- Soracloud のデプロイマニフェスト、SoraFS マニフェスト、SoraDNS リゾルバーディレクトリのレコード、SoraNet リレーディレクトリのレコード、DA のピンインテントまたは可用性コミットメントは、ガバナンスに関わるアーティファクトとして扱う。
- 1 つのネットワーク内のすべてのバリデーターで、同じ SORA Nexus プロファイルを一貫して使う。
- Inrou のルートボリュームとデータボリュームは、場当たり的なノードローカルのパスに頼らず、マニフェストに記述する。
- コンテンツのエイリアスを本番に切り替える前に、SoraFS の証明を検証する。
- Sumeragi のブロック本体の状態と欠落したペイロードの復元、SoraFS ゲートウェイの拒否、SoraDNS の RAD の鮮度、Soracloud のロールアウトの健全性を監視する。
- 公開テストネットを使う場合は、Taira プロファイルを使い、[SORA Nexus データスペースへの接続](/ja/get-started/sora-nexus-dataspaces.md)から始める。

関連項目：

- [Torii エンドポイント](/ja/reference/torii-endpoints.md)
- [データイベントフィルター](/ja/blockchain/filters.md#data-event-filters)
- [クエリリファレンス](/ja/reference/queries.md#nexus-data-availability-and-packages)
- [固定されたコミットにおける Taira バリデーターの正規の設定](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/configs/soranexus/taira/config.toml)
