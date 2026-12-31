---
translation_locale: ja
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# クエリ {#queries}

Iroha のクエリは、台帳の状態を変更せずに読み取ります。現在のデータモデルは、大きく分けて 2 つのクエリの形を公開しています：

- **単一クエリ**：1 つのオブジェクトまたは 1 つの値を返す
- **イテラブルなクエリ**: アイテム全体をバッチで返すクエリ

クエリのエンベロープを手作業で構築せず、SDK の型付きビルダーまたは CLI を使用してください。以下の名前は、`iroha_data_model::query` が公開している現在のクエリの型です。

アプリケーションの一覧表示には、フィルタリング、ソート、フィールド選択、集計、カーソルによるページングを提供する [Torii コレクションクエリ](/ja/cookbook/query-ledger-state.md)を使用してください。署名付きの `POST /v1/query` が受け付けるのは、単一のクエリと十種類のイテラブルクエリの開始だけです。`FindPeers`、`FindAssetFiTransferReceiptV1`、`FindAssetFiContextV1`、`FindAssetEscrowsByAssetDefinitionV1` には一時カーソルモードが必要で、最初のバッチを継続なしで返します。`FindAccountIds`、`FindTriggers`、`FindActiveTriggerIds`、`FindAssetUidPoliciesV1`、`FindAssetUidEnrollmentV1`、`FindAssetFiLinkV1` は保存カーソルも受け付けます。十種類すべてで、全件一致の述語、上限付きのカウント、ゼロのオフセットが必要で、メタデータによるソートは使えません。Torii はそれ以外のイテラブルな形をすべて、HTTP 400 の `query_validation_failed` で拒否します。そのメッセージは `signed_query_shape_not_admitted` で始まり、クエリ名とコレクションエンドポイントの一覧を示します。以下のカタログにはオンチェーン実行で使われるクエリも含まれます。ここに掲載されていても、署名付きの `/v1/query` がそのクエリを受け付けるとは限りません。

## クエリを実行できるアカウント {#who-can-run-a-query}

クエリには登録済みのアカウントが署名し、そのアカウントが何を読み取れるかをエグゼキューターが検査します。各表の**アクセス**列では、既定のエグゼキューターを使用する場合のアクセス権を次の値で示します：

| アクセス | クエリを実行できるアカウント |
| --- | --- |
| 任意のアカウント | すべての登録済みアカウント |
| 対象アカウント | クエリの対象となるアカウント、そのアカウントに対する `CanReadAccountData` の保有者、または `CanReadAllLedgerData` の保有者 |
| 台帳全体 | `CanReadAllLedgerData` の保有者 |

その他の値は、必要なアカウントまたは[権限トークン](/ja/reference/permissions.md)を示します。`CanReadAllLedgerData` はジェネシスブロックでしか付与できないため、ネットワークを立ち上げる前に保有者を選んでください。

## ランタイムと設定 {#runtime-and-configuration}

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindAbiVersion` | エグゼキューターの ABI バージョンを返す | 任意のアカウント |
| `FindExecutorDataModel` | エグゼキューターのデータモデルの記述を返す | 任意のアカウント |
| `FindParameters` | エグゼキューターのオンチェーン設定パラメーターを返す | 任意のアカウント |

## アカウントと権限 {#accounts-and-permissions}

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindAccountById` | 正規のアカウント ID で 1 つのアカウントを検索する | 対象アカウント |
| `FindAccountController` | アカウントを制御する鍵またはマルチシグポリシーを返す | 対象アカウント |
| `FindAccountByAlias` | アカウントエイリアスをアカウントに解決する | `CanResolveAccountAlias` |
| `FindAccounts` | 登録済みアカウントを一覧表示する | 台帳全体 |
| `FindAccountIds` | 登録済みアカウントの ID を一覧表示する | 台帳全体 |
| `FindAccountsWithAsset` | 指定した資産定義を保有するアカウントを一覧表示する | 台帳全体 |
| `FindAliasesByAccountId` | アカウントに結び付けられたエイリアスを一覧表示する | 対象アカウント、および `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | エイリアスの復旧ポリシーを検索する | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | エイリアスの復旧リクエストを検索する | `CanResolveAccountAlias` |
| `FindRoles` | ロールを一覧表示する | 台帳全体 |
| `FindRoleIds` | ロール ID を一覧表示する | 台帳全体 |
| `FindRolesByAccountId` | アカウントに付与されたロールを一覧表示する | 対象アカウント |
| `FindPermissionsByAccountId` | アカウントに付与された権限を一覧表示する | 対象アカウント |

## ドメインとピア {#domains-and-peers}

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindDomainById` | `DomainId` で 1 つのドメインを検索する | 任意のアカウント |
| `FindDomains` | 登録済みドメインを一覧表示する | 任意のアカウント |
| `FindDomainsByAccountId` | アカウントが所有するドメインを一覧表示する | 対象アカウント |
| `FindDomainEndorsements` | ドメインのエンドースメントレコードを一覧表示する | 台帳全体 |
| `FindDomainEndorsementPolicy` | ドメインのエンドースメントポリシーを返す | 任意のアカウント |
| `FindDomainCommittee` | ドメイン委員会を返す | 任意のアカウント |
| `FindPeers` | 台帳が把握している信頼済みピアを一覧表示する | 台帳全体 |

## 資産、NFT、RWA {#assets-nfts-and-rwas}

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindAssets` | 資産残高を一覧表示する | 台帳全体 |
| `FindAssetDefinitions` | 資産定義を一覧表示する | 台帳全体 |
| `FindAssetsByAccountId` | アカウントが保有する資産を一覧表示する | 対象アカウント |
| `FindAssetById` | `AssetId` で 1 つの資産残高を検索する | 対象アカウント（保有者） |
| `FindAssetDefinitionById` | ID で 1 つの資産定義を検索する | 任意のアカウント |
| `FindAssetDefinitionDirectHome` | 資産定義を直接所有するデータスペースを検索する | 任意のアカウント |
| `FindNfts` | NFT を一覧表示する | 台帳全体 |
| `FindNftById` | ID で 1 つの NFT を検索する | 台帳全体 |
| `FindNftsByAccountId` | アカウントが所有する NFT を一覧表示する | 対象アカウント |
| `FindNftSaleOfferById` | 1 件の NFT 売却オファーを検索する | 台帳全体 |
| `FindRwas` | 登録済みの現実資産のロットを一覧表示する | 台帳全体 |

次のクエリは、資産の所有者が定義に付加できる、個人の識別と金融機関に関するレコードを読み取ります：

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | 資産の個人単位のポリシーを一覧表示する、または 1 つ選択する | 定義の所有者 |
| `FindAssetUidEnrollmentV1` | 資産がすべての保有者に登録を義務付けているかどうかを示す | 定義の所有者 |
| `FindAssetFiContextV1` | 資産の金融機関コンテキストを返す | 定義の所有者 |
| `FindAssetFiLinkV1` | 資産について、ウォレットが関連付けられている金融機関を返す | 定義の所有者またはウォレット |
| `FindAssetFiTransferReceiptV1` | 1 件の金融機関移転レシートを検索する | 定義の所有者またはウォレット |

## 金融商品 {#financial-instruments}

これらのレコードを作成する命令については、[金融商品](/ja/blockchain/financial-instruments.md)を参照してください。

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindBonds` | 債券を一覧表示する | 台帳全体 |
| `FindBondById` | 1 つの債券を検索する | 台帳全体 |
| `FindRepoAgreements` | レポ契約を一覧表示する | 台帳全体 |
| `FindSettlementReceiptById` | 完了した 1 件の決済のレシートを検索する | 対象アカウント（決済 ID に含まれるアカウント） |
| `FindFxCorridorPolicyRegistry` | すべての FX コリドー（通貨間の決済経路）ポリシーを返す | 台帳全体 |
| `FindFxCorridorPolicyById` | 1 つの FX コリドーポリシーを検索する | 台帳全体 |

## エスクローと証明のレコード {#escrow-and-proof-records}

エスクロークエリは、[ネイティブ資産エスクローの ISI](/ja/blockchain/escrow.md) が作成したレコードを調べます。対象には、マーケットプレイスのエスクロー、汎用資産ロック、条件付きエスクローが含まれます。

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindAssetEscrows` | 資産エスクローのレコードを一覧表示する | 台帳全体 |
| `FindAssetEscrowById` | ID で 1 つの資産エスクローを検索する | 台帳全体 |
| `FindAssetEscrowsBySeller` | 売り手別に資産エスクローを一覧表示する | 対象アカウント（売り手） |
| `FindAssetEscrowsByBuyer` | 買い手別に資産エスクローを一覧表示する | 対象アカウント（買い手） |
| `FindAssetEscrowsByStatus` | ステータス別に資産エスクローを一覧表示する | 台帳全体 |
| `FindAssetEscrowsByAssetDefinitionV1` | 1 つの資産定義のすべてのエスクローを一覧表示する | 定義の所有者 |
| `FindProofRecordById` | ID で 1 件の証明レコードを検索する | 台帳全体 |
| `FindProofRecords` | 証明レコードを一覧表示する | 台帳全体 |
| `FindProofRecordsByBackend` | 証明バックエンドの証明レコードを一覧表示する | 台帳全体 |
| `FindProofRecordsByStatus` | ステータス別に証明レコードを一覧表示する | 台帳全体 |
| `FindExecutionProofVerificationById` | 検証済みの 1 件の実行証明のレシートを検索する | 任意のアカウント |

## SORA Nexus、データの利用可能性、及びパッケージ {#nexus-data-availability-and-packages}

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | 手数料スポンサープログラムを一覧表示する | 台帳全体 |
| `FindFeeSponsorProgramIds` | 手数料スポンサープログラムの ID を一覧表示する | 台帳全体 |
| `FindFeeSponsorProgramById` | 1 つの手数料スポンサープログラムを検索する | 対象アカウント（スポンサー） |
| `FindFeeSponsorProgramsBySponsor` | 1 つのスポンサーのプログラムを一覧表示する | 対象アカウント（スポンサー） |
| `FindDataspaceNameOwnerById` | データスペース名の所有者を解決する | 任意のアカウント |
| `FindDaPinIntentByTicket` | チケットでデータ可用性のピンインテントを検索する | 台帳全体 |
| `FindDaPinIntentByManifest` | マニフェスト参照でピンインテントを検索する | 台帳全体 |
| `FindDaPinIntentByAlias` | エイリアスでピンインテントを検索する | 台帳全体 |
| `FindDaPinIntentByLaneEpochSequence` | レーン、エポック、シーケンスでピンインテントを検索する | 台帳全体 |
| `FindMusubiExactPackageV1` | 特定の 1 つのパッケージレコードと、その現在のリビジョンを読み取る | 任意のアカウント |
| `FindMusubiExactReleaseV1` | 特定の 1 つのリリースのスナップショットを読み取る | 任意のアカウント |
| `FindMusubiProviderBundleAttestationV1` | 1 つのプロバイダーのアーカイブバンドルのアテステーションを読み取る | 任意のアカウント |
| `FindMusubiResolverIndexV1` | 確定済みのリゾルバーインデックスをページ単位で取得する | 任意のアカウント |
| `FindMusubiVersionsV1` | 1 つのパッケージの確定済みバージョンをページ単位で取得する | 任意のアカウント |
| `FindMusubiMaintainersV1` | 承諾済みのメンテナーと保留中の招待をページ単位で取得する | 任意のアカウント |
| `FindMusubiArchiveLocationsV1` | 1 つのアーカイブの確定済み SoraFS ロケーションをページ単位で取得する | 任意のアカウント |
| `FindMusubiArchiveRetentionV1` | アーカイブ保持レコードをページ単位で取得する | 任意のアカウント |
| `FindMusubiAliasV1` | グローバルエイリアスの現在の参照先とリビジョンを読み取る | 任意のアカウント |
| `FindMusubiAliasHistoryV1` | グローバルエイリアスの参照先変更の不変の履歴をページ単位で取得する | 任意のアカウント |
| `FindMusubiOrderedPrefixV1` | 順序付けされた 1 つの構造プレフィックスに属するパッケージをページ単位で取得する | 任意のアカウント |

## オラクルとソーシャルアカウントの結び付け {#oracles-and-social-bindings}

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindOracleFeeds` | オラクルフィードを一覧表示する | 任意のアカウント |
| `FindOracleFeedById` | 1 つのオラクルフィードを検索する | 任意のアカウント |
| `FindOracleHistoryByFeedId` | フィードの保持されている履歴を一覧表示する | 台帳全体 |
| `FindOracleProviderStatsByFeedId` | フィードのプロバイダー統計を一覧表示する | 台帳全体 |
| `FindOracleProviderStatsByKey` | 1 つのフィードに対する 1 つのプロバイダーの統計を検索する | 台帳全体 |
| `FindOracleDisputes` | オラクルの紛争を一覧表示する | 台帳全体 |
| `FindOracleDisputesByFeedId` | フィードの紛争を一覧表示する | 台帳全体 |
| `FindOracleDisputeById` | 1 件の紛争を検索する | 台帳全体 |
| `FindOracleChanges` | 提案されたフィードの変更を一覧表示する | 台帳全体 |
| `FindOracleChangeById` | 提案された 1 件のフィードの変更を検索する | 台帳全体 |
| `FindDefiOracleAttestationsByKey` | ドメインとサブジェクトを指定して、DeFi オラクルのアテステーションを一覧表示する | 台帳全体 |
| `FindLatestDefiOracleAttestation` | ドメインとサブジェクトを指定して、最新の DeFi オラクルのアテステーションを検索する | 台帳全体 |
| `FindTwitterBindingByHash` | ハッシュで Twitter との結び付けを解決する | 台帳全体 |
| `FindTwitterBindingsByUaid` | ユニバーサルアカウントの Twitter との結び付けを一覧表示する | 台帳全体 |

## トリガー、コントラクト、トランザクション、ブロック {#triggers-contracts-transactions-and-blocks}

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindActiveTriggerIds` | アクティブなトリガーの ID を一覧表示する | 台帳全体 |
| `FindTriggers` | トリガーを一覧表示する | 台帳全体 |
| `FindTriggerById` | ID で 1 つのトリガーを検索する | 台帳全体 |
| `FindContractManifestByArtifactId` | データスペースとコードハッシュでスマートコントラクトのマニフェストを検索する | 任意のアカウント |
| `FindGameSessionById` | 1 つのゲームセッションを検索する | 任意のアカウント |
| `FindReplayGameSessionById` | 1 つのリプレイゲームセッションを、署名済みの入力とともに検索する | 任意のアカウント |
| `FindTransactions` | コミット済みトランザクションを一覧表示する | 台帳全体。フィルターで特定の認可主体を 1 つ選択する場合は対象アカウント |
| `FindBlocks` | ブロックを一覧表示する | 台帳全体 |
| `FindBlockHeaders` | ブロックヘッダーを一覧表示する | 台帳全体 |

## SoraFS {#sorafs}

SoraFS のクエリは、台帳が保持するストレージレコードを読み取ります。

| クエリ | 目的 | アクセス |
| --- | --- | --- |
| `FindSorafsProviderOwner` | SoraFS プロバイダーの所有者を解決する | 任意のアカウント |
| `FindSorafsPinManifest`、`FindSorafsPinManifests` | 1 つのピンマニフェストを読み取る、またはページ単位で取得する | 任意のアカウント |
| `FindSorafsOrderbookPolicy`、`FindSorafsOrderbookStatus` | ストレージオーダーブックのポリシーとカウンターを読み取る | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`、`FindSorafsOrderbookOrders` | 注文を読み取る | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | 注文の取り消しを読み取る | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`、`FindSorafsOrderbookTrades` | 約定を読み取る | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`、`FindSorafsOrderbookReceipts` | 決済のレシートを読み取る | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`、`FindSorafsOrderbookChannels` | 決済チャネルを読み取る | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | オーダーブックのイベントをページ単位で取得する | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | 準備金と賃料のポリシーを読み取る | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`、`FindSorafsReserveProviders` | プロバイダーの準備金アカウントを読み取る | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`、`FindSorafsReserveMovements` | 準備金の移動を読み取る | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`、`FindSorafsReserveAppeals` | 準備金に関する異議申し立てを読み取る | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | 準備金のイベントをページ単位で取得する | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`、`FindSorafsRepairTasks` | 修復タスクを読み取る | 任意のアカウント |
| `FindSorafsRepairStatus`、`FindSorafsRepairEvents` | 修復のカウンターとイベントを読み取る | 任意のアカウント |
| `FindSorafsProofOutcome`、`FindSorafsProofOutcomeEvents` | ストレージ証明の結果を読み取る | 任意のアカウント |
| `FindSorafsPopIssuerPolicy`、`FindSorafsPopRegistryStatus` | PoP 発行者ポリシーとレジストリのカウンターを読み取る | 任意のアカウント |
| `FindSorafsPopCredentialCommitmentByDigest`、`FindSorafsPopCommitmentRootByVersion` | PoP クレデンシャルのコミットメントを読み取る | 任意のアカウント |
| `FindSorafsPopRevocationPublicationByVersion`、`FindSorafsPopRevocationByNonceCommitment` | PoP の失効を読み取る | 任意のアカウント |
| `FindSorafsPopAuditDigestBySequence` | 1 件の PoP 監査エントリを読み取る | 任意のアカウント |
| `FindSorafsCitizenBondBySerialCommitment`、`FindSorafsCitizenBondSnapshot` | 市民デポジットのコミットメントを読み取る | 台帳全体 |
| `FindSorafsReputationJournalAuthorityPolicy` | 評判の記録者ポリシーを読み取る | `CanManageSorafsReputationJournalPolicy`、`CanRecordSorafsReputationJournal`、`CanResolveSorafsCapacityDispute` のいずれか |
| `FindSorafsReputationJournalEventBySourceId`、`FindSorafsReputationJournalEvents` | 評判のエントリを読み取る | 任意のアカウント |
| `FindSorafsModerationPolicy`、`FindSorafsModerationStatus` | モデレーションのポリシーとカウンターを読み取る | 任意のアカウント |
| `FindSorafsModerationAppeal`、`FindSorafsModerationCase` | 1 件の異議申し立てまたは案件を読み取る | 任意のアカウント |
| `FindSorafsModerationCommit`、`FindSorafsModerationReveal` | 陪審員のコミットメントまたは開示を読み取る | 任意のアカウント |
| `FindSorafsModerationChallenge`、`FindSorafsModerationOutcome` | 1 件のチャレンジまたは結果を読み取る | 任意のアカウント |
| `FindSorafsModerationNoShow`、`FindSorafsModerationEvents` | 不参加のペナルティとイベントを読み取る | 任意のアカウント |
| `FindSorafsModerationJurorEligibility` | 陪審員の適格性を読み取る | その陪審員、または `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | モデレーションの完全なスナップショットを読み取る | `CanManageSorafsModeration` |

## フィルターとページネーション {#filtering-and-pagination}

フィルタリング、ソート、フィールド選択、一覧カーソルの追跡には、コレクション用の SDK ビルダーか CLI の `list` コマンドを使用してください。署名付きのイテラブルクエリはアイテム全体を返します。そのセレクターはデータを持たない単一のレイアウトで、投影は行いません。JSON 作成用エンベロープは、`ids_projection`、`lane_id`、`dsid` を含む不明なパラメーターを拒否します。保存カーソルは最初のリクエストを処理した Torii プロセス内にのみ存在するため、カーソルがなくなるまで、各継続を同じインスタンスに送信してください。再起動やフェイルオーバーの後は、クエリを最初からやり直してください。

| パラメーター | 意味 |
| --- | --- |
| `limit`、`offset` | 合計で返す行数と、最初にスキップする行数。 |
| `fetch_size` | 1 回のバッチで返す行数。既定値は 100、最大値は 10,000 です。 |
| `sort_by_metadata_key`、`order` | メタデータのキーで行を昇順または降順に並べ替えます。 |

まだ行が残っている場合、レスポンスにはカーソルが含まれます。次のバッチを読み取るには、同じアカウントで署名し、カーソルを同じ Torii エンドポイントに送信してください。
