---
translation_locale: ja
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# 権限トークン {#permission-tokens}

権限トークンは、アカウントが実行できる 1 つの操作を示し、多くの場合、その操作の対象となる特定のオブジェクトも示します。このページでは、エグゼキューターのデータモデルに含まれるすべてのトークン型、それぞれに必要なペイロード、付与できる主体を一覧で示します。ロールと権限の概念については、[権限](/ja/blockchain/permissions.md)を参照してください。

権限の検査はエグゼキューターが行います。このページのルールは、既定のエグゼキューターについて説明したものです。独自のエグゼキューターをインストールしたネットワークでは、異なるルールが適用されることがあります。

## トークンの形式 {#token-format}

トークンは、`name` と `payload` を持つ JSON オブジェクトです。ペイロードは、トークンの適用対象となるオブジェクトを示します：

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

フィールドのないトークンのペイロードは `null` です：

```json
{ "name": "CanSetParameters", "payload": null }
```

以下の表では、ペイロード列のダッシュは `null` を意味します。トークン名とペイロードは完全一致で照合されます。ネットワークは、不明な名前を指定した付与を拒否します。

## 既定のトークン {#default-tokens}

### ピア、パラメーター、ロール、エグゼキューター {#peers-parameters-roles-and-executor}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanManagePeers` | — | ピアを登録または登録解除する |
| `CanSetParameters` | — | オンチェーンの設定パラメーターを設定する |
| `CanSetHijiriParameters` | — | Hijiri の手数料ポリシーとアカウントのリスクレコードを更新します。手数料の計算にこれらのレコードは使用されません。 |
| `CanManageRoles` | — | ロールを登録、登録解除、付与、または取り消す |
| `CanUpgradeExecutor` | — | ランタイムエグゼキューターをアップグレードする |

### ドメイン {#domains}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanRegisterDomain` | — | ドメインを登録する |
| `CanUnregisterDomain` | `domain` | ドメインを登録解除する |
| `CanModifyDomainMetadata` | `domain` | ドメインのメタデータを変更する |

### アカウントとエイリアス {#accounts-and-aliases}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | ドメイン内にアカウントを登録する |
| `CanUnregisterAccount` | `account` | アカウントを登録解除する |
| `CanModifyAccountMetadata` | `account` | アカウントのメタデータを変更する |
| `CanReplaceAccountController` | `account` | アカウントのコントローラーを置き換える |
| `CanManageAccountAlias` | `scope` | スコープ内のアカウントエイリアスを登録、結び付け、または更新する |
| `CanResolveAccountAlias` | `scope` | スコープ内のアカウントエイリアスを解決する |
| `CanDelegateAccountAliasResolution` | `scope` | スコープ内でエイリアスを解決するアクセス権を付与または取り消す |

`scope` は、1 つのエイリアス、1 つのドメイン、または 1 つのデータスペースのルートにあるエイリアスを選択します。この 3 種類は互いに独立しており、ドメインへのアクセス権には、そのデータスペースへのアクセス権は含まれません。

### 資産 {#assets}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | 資産定義を登録解除する |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | 資産定義のメタデータを変更する |
| `CanManageAssetDefinitionAlias` | `scope` | スコープ内の資産定義エイリアスを登録、結び付け、消去、または置き換える |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | 資産定義の秘匿ポリシーと検証者の役割を管理する |
| `CanManageKagemushaWallet` | `asset_definition` | 署名者のアカウントを KAGEMUSHA スキームの準備金として登録する |
| `CanMintAssetWithDefinition` | `asset_definition` | 特定の定義の資産をミントする |
| `CanMintAssetToAccount` | `asset_definition`、`account` | 1 つの定義の資産を、指定された 1 つのアカウントにミントする |
| `CanBurnAssetWithDefinition` | `asset_definition` | 特定の定義の資産をバーンする |
| `CanBurnAsset` | `asset` | 特定の資産残高をバーンする |
| `CanTransferAssetWithDefinition` | `asset_definition` | 特定の定義の資産を移転する |
| `CanTransferAsset` | `asset` | 特定の資産残高を移転する |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | 特定の定義の残高のメタデータを変更する |
| `CanModifyAssetMetadata` | `asset` | 特定の資産残高のメタデータを変更する |
| `CanSetAssetTransferAvailability` | `account`、`asset_definition` | 1 つのアカウントと資産について、受け取りと送り出しの移転を有効または無効にする |
| `CanSetAssetTransferDailyLimit` | `asset_definition`、`account_domain`、`account_dataspace` | 指定されたドメインとデータスペースにエイリアスを持つアカウントに、移転の日次上限を設定する |
| `CanSetAssetHoldingLimit` | `account`、`asset_definition` | 1 つのアカウントが保有できる残高の上限を設定する |

最後の 3 つのトークンについては、[資産移転の制御](/ja/blockchain/financial-instruments.md#asset-transfer-controls)を参照してください。

### NFT {#nfts}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | ドメイン内に NFT を登録する |
| `CanUnregisterNft` | `nft` | NFT を登録解除する |
| `CanTransferNft` | `nft` | NFT を移転する |
| `CanModifyNftMetadata` | `nft` | NFT のメタデータを変更する |

### エスクローと決済 {#escrow-and-settlement}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | 紛争中の資産エスクローを解決する |
| `CanExecuteSettlement` | `debited_asset`、`settlement_id`、`intent_hash` | 特定の 1 件の決済のために、1 つの残高から引き落とす |
| `CanPrepareAmx` | `approval` | データスペース間の移転のために、特定の 1 件の引き落としを準備する |
| `CanManageFxCorridors` | — | FX コリドー（通貨間の決済経路）のガバナンスを委任する |
| `CanSetFxCorridorPolicy` | `policy_id` | 1 つの FX コリドーポリシーの次のリビジョンを公開する |

### トリガー {#triggers}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | 別のアカウントとして実行されるトリガーを登録する |
| `CanRegisterGlobalDataTrigger` | `authority` | 認可主体が所有していないオブジェクトを監視するデータトリガーを登録する |
| `CanExecuteTrigger` | `trigger` | トリガーを実行する |
| `CanUnregisterTrigger` | `trigger` | トリガーを登録解除する |
| `CanModifyTrigger` | `trigger` | トリガーの残り実行回数を変更する |
| `CanModifyTriggerMetadata` | `trigger` | トリガーのメタデータを変更する |

### スマートコントラクト {#smart-contracts}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | 未使用のコントラクトのバイトコードを削除し、ライフサイクルフックを委任する |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode` を付与または取り消す |
| `CanUseContractPermission` | `contract`、`permission` | デプロイ済みの 1 つのコントラクトが宣言する権限を使用する |
| `CanInvokeContractEntrypoint` | `contract`、`entrypoint` | デプロイ済みの 1 つのコントラクトのライフサイクルフックを 1 つ実行する |

コントラクトコードの登録にトークンは必要ありません。登録済みのアカウントであれば、検証済みのアーティファクトを登録し、その料金を支払えます。

### 台帳データの読み取り {#reading-ledger-data}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | アカウント一覧、残高、トランザクション、ブロックを含む、台帳のすべての状態を読み取る |
| `CanReadAccountData` | `account` | 1 つのアカウントの非公開データを読み取る |
| `CanReadRestrictedDataspace` | `dataspace` | 1 つのデータスペースの非公開データを読み取る |
| `CanReadCertifiedOriginals` | — | リソース名と認可主体に関する認証済みの原本全体を読み取る |
| `CanReadStateRow` | `table`、`key_hex` | グローバルな状態の特定の 1 行を読み取る |
| `CanReadStateScope` | `scope` | ガバナンス管理下の 1 つのスコープに含まれる状態の行を読み取る |

これらのトークンが必要なクエリの一覧は、[クエリ](/ja/reference/queries.md#who-can-run-a-query)を参照してください。

### ガバナンス {#governance}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | コントラクトのデプロイを提案する |
| `CanProposeRuntimeChangeSet` | — | 議会がランタイムの変更セットをスケジュールするか取り消すことを提案する |
| `CanProposeSccpRouteGovernance` | — | SCCP のガバナンス提案を議会に提出する |
| `CanSubmitGovernanceBallot` | `referendum_id` | レファレンダムに投票を提出する |
| `CanEnactGovernance` | — | 承認されたレファレンダムを発効させる |
| `CanManageParliament` | — | 議会のパラメーターとメンバーを管理する |
| `CanSlashGovernanceLock` | `referendum_id` | レファレンダムのガバナンスデポジットのロックをスラッシングする |
| `CanRestituteGovernanceLock` | `referendum_id` | 異議申し立ての後、スラッシングされたガバナンスデポジットのロックを返還する |
| `CanManageVerifyingKeys` | — | 検証鍵を登録し、ローテーションする |
| `CanManageConsensusKeys` | — | コンセンサス鍵とエンドースメント委員会を管理する |
| `CanManageConfidentialParams` | — | 秘匿パラメーターを公開し、そのライフサイクルの状態を変更する |
| `CanPublishContentBundle` | — | ジェネシス以降にコンテンツバンドルを公開する |

### データスペースと手数料スポンサー {#dataspaces-and-fee-sponsors}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | データスペースのケイパビリティマニフェストを公開する |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`、`uaid` | 1 つのユニバーサルアカウントのマニフェストを公開、置換、取り消し、または失効させる |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`、`domain` | 1 つのドメインにエイリアスを持つアカウントのマニフェストを管理する |
| `CanManageFeeSponsorProgram` | `sponsor` | 1 つのスポンサーの手数料スポンサープログラムを管理する |
| `CanEnrollFeeSponsorProgram` | `program_id` | 1 つのスポンサープログラムの受益者を登録または削除する |

### Soracloud {#soracloud}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanManageSoracloud` | — | Soracloud サービスを管理する |
| `CanGovernSoracloudFhe` | — | Soracloud の暗号化計算ポリシーを統制する |

### SoraFS {#sorafs}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | マニフェストのエイリアスを結び付ける、または更新する |
| `CanDeclareSorafsCapacity` | — | プロバイダーのストレージ容量を申告する |
| `CanSubmitSorafsTelemetry` | — | プロバイダーの容量テレメトリを送信する |
| `CanFileSorafsCapacityDispute` | — | 容量に関する異議を申し立てる |
| `CanResolveSorafsCapacityDispute` | — | 容量に関する紛争の最終結果を記録する |
| `CanIssueSorafsReplicationOrder` | — | レプリケーションオーダーを発行する |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | 1 つのプロバイダーのレプリケーション作業を完了する |
| `CanSetSorafsPricing` | — | 料金表を設定する |
| `CanSetSorafsReservePolicy` | — | 準備金と賃料の台帳を統制する |
| `CanUpsertSorafsProviderCredit` | — | プロバイダーのクレジットレコードを作成または更新する |
| `CanOperateSorafsRepair` | `provider_id` | 1 つのプロバイダーの修復チケットを処理する |
| `CanManageSorafsModeration` | — | モデレーション投票を設定、開始、解決、確定する |
| `CanManageSorafsPopRegistry` | — | PoP 発行者ポリシーを有効化またはローテーションする |
| `CanOperateSorafsPopIssuer` | — | PoP のクレデンシャルと失効の状態を公開する |
| `CanManageSorafsProofOutcomePolicy` | — | ストレージ証明の検証鍵を有効化またはローテーションする |
| `CanRecordSorafsProofOutcome` | `provider_id` | 1 つのプロバイダーの証明結果を記録する |
| `CanManageSorafsReputationJournalPolicy` | — | 評判の記録者ポリシーを有効化またはローテーションする |
| `CanRecordSorafsReputationJournal` | — | 評判のエントリを送信する |
| `CanManageSorafsStreamTokenGateway` | — | ストリームトークンゲートウェイのポリシーと運用者を統制する |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | 1 つのストリームトークンゲートウェイを運用する |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | オブザーバーとして 1 つのストリームトークンゲートウェイを確認する |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | ストリームトークンのカストディを設定、登録、または取り消す |
| `CanOperateSorafsStreamToken` | `provider_id` | ストリームトークンの操作を予約、完了、または失効させる |
| `CanCheckSorafsStreamToken` | `provider_id` | オブザーバーとしてストリームトークンの操作を確認する |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | 最終プロモーションのカストディを設定、登録、または取り消す |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | 最終プロモーションの操作を予約、完了、または失効させる |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | オブザーバーとして最終プロモーションの署名を確認する |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | トランザクションアカウントのカストディを設定、登録、または取り消す |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | オブザーバーとしてトランザクションアカウントのカストディを確認する |
| `CanManageSorafsTopologyCustody` | `deployment_id` | トポロジー署名者のカストディを設定、登録、または取り消す |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | トポロジーの承認を予約、完了、または失効させる |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | オブザーバーとしてトポロジーの承認を確認する |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | リリースマニフェストのカストディを設定、登録、または取り消す |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | リリースマニフェストの操作を予約、完了、または失効させる |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | オブザーバーとしてリリースマニフェストの認可主体を確認する |

### SoraNet とオラクル {#soranet-and-oracles}

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | VPN の見積もりを発行できるアカウントを選択する |
| `CanIssueSoranetVpnQuote` | — | 署名済みの VPN リースの見積もりを発行する |
| `CanIngestSoranetPrivacy` | — | SoraNet のプライバシーイベントまたはシェアを送信する |
| `CanRegisterOracleFeed` | — | オラクルフィードを登録する |
| `CanProposeOracleChange` | — | オラクルフィードの変更を提案する |
| `CanVoteOracleChangeStage` | `stage` | オラクル変更の 1 つの段階で投票する |
| `CanRollbackOracleChange` | — | オラクルの変更をロールバックする |
| `CanResolveOracleDispute` | — | オラクルの紛争を解決する |
| `CanManageTwitterBindings` | — | Twitter との結び付けを記録または取り消す |

### NEVO DPN {#nevo-dpn}

これらのトークンは、NEVO DPN コントラクトにおける役割をアカウントに与えます。

| 権限トークン | ペイロード | 操作 |
| --- | --- | --- |
| `DpnAdmin` | — | コントラクトを管理し、他の DPN トークンを管理する |
| `DpnUser` | — | アプリケーションのユーザーとして参加する |
| `DpnInori` | — | Inori ワークフローを実行する |
| `DpnSettlement` | — | 決済に署名する |
| `DpnEprGuard` | — | EPR ソースガードとして動作する |
| `CanGrantDpnUserForAccountDomain` | `domain` | 1 つのドメインにエイリアスを持つアカウントに `DpnUser` を付与する |

## トークンを付与できるアカウント {#who-can-grant-a-token}

ジェネシス以降は、次の 2 種類のアカウントがトークンを付与または取り消せます：

- **トークンが示すオブジェクトの所有者。** たとえば、資産定義の所有者は `CanMintAssetWithDefinition` を、資産の保有者は `CanTransferAsset` を、ドメインの所有者は `CanRegisterNft` を付与できます。
- **まったく同じトークンをすでに保有しているアカウント。** そのトークンを他のアカウントに渡せます。

次のトークンは、保有者が他のアカウントに渡すことはできません。付与または取り消しができるのは、表に示すアカウントだけです：

| 権限トークン | 付与するアカウント |
| --- | --- |
| `CanReadAccountData` | トークンが示すアカウント |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` の保有者 |
| `CanResolveAccountAlias` | エイリアスのスコープの所有者、またはそのスコープに対する `CanDelegateAccountAliasResolution` の保有者 |
| 特定の 1 つのエイリアスに対する `CanManageAssetDefinitionAlias` | エイリアスのスコープの所有者 |
| `CanExecuteSettlement`、`CanPrepareAmx` | 引き落とし元の残高の所有者 |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` の保有者 |
| `CanManageFeeSponsorProgram` | スポンサーアカウント |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` の保有者 |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` の保有者 |
| `CanGrantDpnUserForAccountDomain` と `Dpn` で始まるトークン | `DpnAdmin` を直接保有するアカウント |

強力なトークンの中には、ジェネシスブロックでしか付与または取り消しができないものがあります。ネットワークを立ち上げる前に、その保有者を計画してください：

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## 有効化が必要なトークン {#tokens-that-need-activation}

既定のエグゼキューターは、次のトークンを使用する機能がガバナンスによって有効化されるまで、これらを受け付けません：

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` は、議会が特定の 1 つのアカウントに付与します。ロールに含めることはできません。

## 所有権 {#ownership}

所有者に関わる権限トークンは、現在のデータモデルで使用される正規のオブジェクト ID を参照する必要があります。たとえば、アカウントの権限はドメインを含まない正規のアカウント ID を、ドメインの権限は `domain.dataspace` 形式のドメイン ID を、資産の権限は正規の資産定義 ID または資産 ID を参照します。

トランザクションが認可エラーで失敗した場合は、次の両方を検証してください：

- トランザクションに署名するアカウントが、想定した正規のアカウントである
- 権限トークンまたはロールが、命令で使用した正確なオブジェクト ID に対して付与されている
