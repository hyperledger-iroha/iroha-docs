---
translation_locale: ja
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# クエリ {#queries}

Iroha は、ブロックチェーンの台帳状態を変更せずに読み取るクエリです。現在のデータモデルでは、2つの大まかなクエリ形態が公開されています。

- 1つのオブジェクトまたは1つの値を返す単一のクエリ
- **イテラブルなクエリ**: アイテム全体をバッチで返すクエリ

クエリデータコンテナを手動で構築するのではなく、SDK 型のビルダーまたは CLI を使用してください。以下の名前は、`iroha_data_model::query`によって現在公開されているクエリタイプです。

アプリケーションの一覧表示には、フィルタリング、ソート、フィールド選択、集計、カーソルによるページングを提供する [Torii コレクションクエリ](/ja/cookbook/query-ledger-state.md)を使用してください。署名付きの `POST /v1/query` が受け付けるのは、単一のクエリと十種類のイテラブルクエリの開始だけです。`FindPeers`、`FindAssetFiTransferReceiptV1`、`FindAssetFiContextV1`、`FindAssetEscrowsByAssetDefinitionV1` には一時カーソルモードが必要で、最初のバッチを継続なしで返します。`FindAccountIds`、`FindTriggers`、`FindActiveTriggerIds`、`FindAssetUidPoliciesV1`、`FindAssetUidEnrollmentV1`、`FindAssetFiLinkV1` は保存カーソルも受け付けます。十種類すべてで、全件一致の述語、上限付きのカウント、ゼロのオフセットが必要で、メタデータによるソートは使えません。Torii はそれ以外のイテラブルな形をすべて、HTTP 400 の `query_validation_failed` で拒否します。そのメッセージは `signed_query_shape_not_admitted` で始まり、クエリ名とコレクションエンドポイントの一覧を示します。以下のカタログにはオンチェーン実行で使われるクエリも含まれます。ここに掲載されていても、署名付きの `/v1/query` がそのクエリを受け付けるとは限りません。

## ソフトウェアのランタイムと構成 {#runtime-and-configuration}

|クエリ|目的|
| --- | --- |
| `FindAbiVersion` |実行者 ABI のバージョンを返してください。|
| `FindExecutorDataModel` |実行者データモデルの説明を返してください。|
| `FindParameters` |チェーン上の実行者構成パラメータを返します。|

## アカウントと権限 {#accounts-and-permissions}

|クエリ|目的|
| --- | --- |
| `FindAccountById` |正式なアカウントIDで1つのアカウントを見つける。|
| `FindAccountByAlias` |アカウントの別名をアカウントに解決する。|
| `FindAccounts` |登録されたアカウントを一覧表示する。|
| `FindAccountIds` |登録されているアカウントIDを一覧表示してください。|
| `FindAccountsWithAsset` |指定された資産定義を保有しているアカウントを一覧表示します。|
| `FindAliasesByAccountId` |アカウントに紐付けられた別名を一覧表示します。|
| `FindAccountRecoveryPolicyByAlias` |エイリアスの回復ポリシーを探してください。|
| `FindAccountRecoveryRequestByAlias` |エイリアスの回復リクエストを探してください。|
| `FindRoles` |役割をリストする。|
| `FindRoleIds` |役割IDを一覧表示する。|
| `FindRolesByAccountId` |アカウントに付与された役割を一覧表示します。|
| `FindPermissionsByAccountId` |アカウントに付与された権限を一覧表示します。|

## ドメインとネットワークピア {#domains-and-peers}

|クエリ|目的|
| --- | --- |
| `FindDomainById` |`DomainId`で1つのドメインを探してください。|
| `FindDomains` |登録されたドメインを一覧表示します。|
| `FindDomainsByAccountId` |アカウントが所有するドメインを一覧表示する。|
| `FindDomainEndorsements` |ドメイン承認記録を一覧表示します。|
| `FindDomainEndorsementPolicy` |ドメイン承認ポリシーを返してください。|
| `FindDomainCommittee` |ドメイン委員会を返却する。|
| `FindPeers` |ブロックチェーン台帳で知られている信頼できるネットワークピアを一覧表示します。|

## 資産、NFTs、および RWAs {#assets-nfts-and-rwas}

|クエリ|目的|
| --- | --- |
| `FindAssets` |資産残高を一覧表示します。|
| `FindAssetDefinitions` |資産定義の一覧を表示します。|
| `FindAssetsByAccountId` |アカウントが保有する資産を一覧表示する。|
| `FindAssetById` |`AssetId`によって1つの資産残高を見つける。|
| `FindAssetDefinitionById` |IDで資産の定義を1つ見つける。|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | 資産定義に対応する UID ポリシーを一覧表示する。特定の UID で絞り込むこともできる。閲覧できるのは資産定義の所有者のみ。 |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | すべての保有者を対象とする UID の必須登録が有効かどうかを資産定義の所有者に示す。 |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | 金融機関の適格性、不透明な参照値に対するその金融機関の証明、およびウォレットの現在の紐付けを確認する。 |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | 資産定義、その世代、送金元ウォレット、実行呼び出しのハッシュ、および呼び出し記録内のインデックスを指定して、変更不能な送金受領書を検索する。 |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | 想定する資産の世代と UID を指定して、特定の紐付けの承認または送金に対応する金融機関の現在のコンテキストを読み取る。 |
| `FindNfts` |リスト NFTs。|
| `FindNftsByAccountId` |アカウントが所有するリスト NFTs。|
| `FindRwas` |登録された実物資産ロットを一覧表示します。|

## エスクローおよび証明記録 {#escrow-and-proof-records}

エスクローの照会は、マーケットプレイスのエスクロー、一般的な資産ロック、条件付きエスクローを含む、[ネイティブ資産エスクロー ISIs](/ja/blockchain/escrow.md) によって作成された記録を調査します。

|クエリ|目的|
| --- | --- |
| `FindAssetEscrows` |資産エスクロー記録を一覧表示します。|
| `FindAssetEscrowById` |IDで1つの資産エスクローを見つける。|
| `FindAssetEscrowsBySeller` |売り手ごとに資産エスクローを一覧表示する。|
| `FindAssetEscrowsByBuyer` |買い手ごとに資産エスクローを一覧表示する。|
| `FindAssetEscrowsByStatus` |ステータス別に資産エスクローを一覧表示する。|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | 資産の特定の世代について、初期化されたエスクローの範囲とそこに含まれるすべての記録を読み取る。記録件数がゼロの場合も対象となる。 |
| `FindProofRecordById` |IDで1つの証明記録を見つける。|
| `FindProofRecords` |証明記録を一覧表示します。|
| `FindProofRecordsByBackend` |プルーフバックエンドのプルーフ記録を一覧表示する。|
| `FindProofRecordsByStatus` |ステータスごとに証明書の記録を一覧表示します。|

## SORA Nexus、データの利用可能性、及びパッケージ {#nexus-data-availability-and-packages}

|クエリ|目的|
| --- | --- |
| `FindRepoAgreements` |チェーン上に保存されているレポ契約とリバースレポ契約を一覧表示します。|
| `FindTwitterBindingByHash` |暗号ハッシュによってTwitterの連携を解決する。|
| `FindDaPinIntentByTicket` |チケットでデータ利用可能ピンの意図を見つける。|
| `FindDaPinIntentByManifest` |技術マニフェストの参照によってピンの意図を検索する。|
| `FindDaPinIntentByAlias` |エイリアスでピン意図を見つける。|
| `FindDaPinIntentByLaneEpochSequence` |実行レーン、エポック、およびシーケンスによってピンの意図を見つけます。|
| `FindSorafsProviderOwner` |SoraFS プロバイダーの所有者を特定する。|
| `FindDataspaceNameOwnerById` |データスペースエイリアスの現在有効な SNS 所有者を解決する。|
| `FindMusubiExactPackageV1` |1つの正確なパッケージ記録とその現在の改訂版を読み取ります。|
| `FindMusubiExactReleaseV1` |正確なリリーススナップショットを1つ読み取ります。|
| `FindMusubiProviderBundleAttestationV1` |あるプロバイダのアーカイブバンドル証明を読む。|
| `FindMusubiResolverIndexV1` |最終化されたリゾルバーインデックスのページ。|
| `FindMusubiVersionsV1` |1つのパッケージの最終版ページ。|
| `FindMusubiMaintainersV1` |ページは承認されたメンテナーと保留中の招待を表示します。|
| `FindMusubiArchiveLocationsV1` |1つのアーカイブのために SoraFS の場所でページが確定されました。|
| `FindMusubiArchiveRetentionV1` |ページアーカイブ保持記録。|
| `FindMusubiAliasV1` |グローバルエイリアスの現在のターゲットとリビジョンを読み取ります。|
| `FindMusubiAliasHistoryV1` |グローバルエイリアスの不変の再ターゲット履歴をページングする。|
| `FindMusubiOrderedPrefixV1` |1つの順序付けられた構造プレフィックスの下でページをパッケージ化します。|

## トリガー、契約、トランザクション、およびブロック {#triggers-contracts-transactions-and-blocks}

|クエリ|目的|
| --- | --- |
| `FindActiveTriggerIds` |アクティブなトリガーIDを一覧表示します。|
| `FindTriggers` |トリガーをリストする。|
| `FindTriggerById` |IDでトリガーを1つ見つける。|
| `FindContractManifestByArtifactId` |データスペースのアーティファクト ID によってスマートコントラクトの技術マニフェストを見つける。|
| `FindTransactions` |確定した取引を一覧表示します。|
| `FindBlocks` |ブロックを一覧表示します。|
| `FindBlockHeaders` |ブロックヘッダーを一覧表示する。|

## フィルタリングとページネーション {#filtering-and-pagination}

フィルタリング、ソート、フィールド選択、一覧カーソルの追跡には、コレクション用の SDK ビルダーか CLI の `list` コマンドを使用してください。署名付きのイテラブルクエリはアイテム全体を返します。そのセレクターはデータを持たない単一のレイアウトで、投影は行いません。JSON 作成用エンベロープは、`ids_projection`、`lane_id`、`dsid` を含む不明なパラメーターを拒否します。保存カーソルは最初のリクエストを処理した Torii プロセス内にのみ存在するため、カーソルがなくなるまで、各継続を同じインスタンスに送信してください。再起動やフェイルオーバーの後は、クエリを最初からやり直してください。
