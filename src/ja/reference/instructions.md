---
translation_locale: ja
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha 特殊命令 {#iroha-special-instructions}

Iroha 特殊命令（ISI）は、台帳の状態を変更する型付きのコマンドです。このページでは、データモデルに組み込まれているすべての命令を一覧で示します。SDK で使用する正確な名前を調べるときに利用してください。例とガイダンスについては、[命令](/ja/blockchain/instructions.md)を参照してください。

## 利用可否 {#availability}

データモデルに含まれる命令でも、すべてのネットワークで使用できるとは限りません。以下の表では、既定のエグゼキューターを使用する場合の利用可否を次の値で示します：

| 利用可否 | 意味 |
| --- | --- |
| 既定 | どのネットワークも命令を受け付けます。ただし、[権限](/ja/reference/permissions.md)の確認が適用されます。 |
| ジェネシス | ネットワークは、ジェネシスブロック内でのみ命令を受け付けます。 |
| 有効化 | ガバナンスで承認された変更セットが機能を有効化するまで、ネットワークは命令を拒否します。 |
| エグゼキューター | 既定のエグゼキューターは命令を拒否します。ネットワークは、その命令を許可するエグゼキューターをインストールする必要があります。 |
| 利用不可 | データモデルは命令をデコードできますが、実行できるネットワークはありません。 |

## 基本命令 {#core-instructions}

`RegisterBox` などのボックス型は、複数のオブジェクト型に対する 1 つの操作をまとめたものです。これらはすべて既定で利用できます。

| 命令 | バリアント |
| --- | --- |
| [`RegisterBox`](/ja/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/ja/blockchain/instructions.md#un-register) | `Peer`、`Domain`、`Account`、`AssetDefinition`、`Nft`、`Role`、`Trigger` |
| [`MintBox`](/ja/blockchain/instructions.md#mint-burn) | `Asset` の数量、`TriggerRepetitions` |
| [`BurnBox`](/ja/blockchain/instructions.md#mint-burn) | `Asset` の数量、`TriggerRepetitions` |
| [`TransferBox`](/ja/blockchain/instructions.md#transfer) | `Domain`、`AssetDefinition`、`Asset` の数量、`Nft` |
| [`TransferAssetBatch`](/ja/blockchain/instructions.md#transfer) | 1 つの命令にまとめた複数の資産移転 |
| [`SetKeyValueBox`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`、`Account`、`AssetDefinition`、`Nft`、`Trigger` のメタデータ |
| [`RemoveKeyValueBox`](/ja/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`、`Account`、`AssetDefinition`、`Nft`、`Trigger` のメタデータ |
| `SetAssetKeyValue`、`RemoveAssetKeyValue` | 1 つの資産残高のメタデータ |
| [`GrantBox`](/ja/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/ja/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/ja/blockchain/instructions.md#setparameter) | チェーンパラメーターの更新 |
| [`ExecuteTrigger`](/ja/blockchain/instructions.md#executetrigger) | トリガーの実行 |
| [`Upgrade`](/ja/blockchain/instructions.md#other-instructions) | エグゼキューターのアップグレード |
| [`Log`](/ja/blockchain/instructions.md#other-instructions) | エグゼキューターのログエントリ |
| [`CustomInstruction`](/ja/blockchain/instructions.md#other-instructions) | エグゼキューターが定義する JSON ペイロード。既定のエグゼキューターは、マルチシグのペイロードだけを受け付けます。 |
| `Keepalive` | 期限を迎えたガバナンスまたはブリッジの処理を適用するブロックを要求する |

汎用の `Register<Domain>` ペイロードは、ジェネシスブロック専用です。ジェネシス以降は、`EnsureAlias` でドメインを作成してください。

`InvalidInstruction` もレジストリに表示されます。これは、ノードがデコードできなかった命令を表すプレースホルダーです。絶対に送信しないでください。

## アカウントとエイリアス {#accounts-and-aliases}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `EnsureAlias` | ドメイン、データスペースエイリアス、アカウントエイリアスを作成または修復する | 既定 |
| `RenewAliasLease`、`ConfigureAliasAutoRenew` | エイリアスのリースを手動または自動で更新する | 既定 |
| `RebindAccountAlias`、`CompareAndSetPrimaryAccountAlias` | エイリアスの指す先を別のアカウントに変更する、またはアカウントのメインエイリアスを選択する | 既定 |
| `SetAssetDefinitionAlias`、`SetContractAlias` | エイリアスを資産定義またはコントラクトに結び付ける | 既定 |
| `AddSignatory`、`RemoveSignatory`、`SetAccountQuorum` | マルチシグアカウントのメンバーまたは定足数を変更する | 既定 |
| `ReplaceAccountController` | アカウントを制御する鍵またはマルチシグポリシーを置き換える | 既定 |
| `SetAccountRecoveryPolicy`、`ClearAccountRecoveryPolicy` | アカウントを復旧できるガーディアンを選択する | 既定 |
| `ProposeAccountRecovery`、`ApproveAccountRecovery`、`CancelAccountRecovery`、`FinalizeAccountRecovery` | 1 件のアカウント復旧を実施する | 既定 |
| `SetAccountSigningKeyV1` | オフチェーンの署名鍵を設定する、または取り消す | 有効化 |
| `RegisterIdentifierPolicy`、`ActivateIdentifierPolicy`、`ClaimIdentifier`、`RevokeIdentifier` | アカウントを指すメールアドレスなどの非公開識別子を管理する | 既定 |

[アカウント](/ja/blockchain/accounts.md)と[ドメイン](/ja/blockchain/domains.md)を参照してください。

## 資産 {#assets}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | データスペースが直接所有する資産定義を登録する | 既定 |
| `SetAssetTransferAvailability` | 1 つのアカウントの受け取りと送り出しの移転を有効または無効にする | 既定 |
| `SetAssetTransferBlacklist` | 1 つのアカウントからの移転をブロックまたは許可する | 既定 |
| `SetAssetTransferControl` | 送り出しの日次、週次、月次の上限を設定する | 既定 |
| `SetAssetHoldingLimit` | 1 つのアカウントが保有できる残高の上限を設定する | 既定 |
| `ActivateRetailDailyLimitV1`、`BindRetailIdentityV1`、`RetailMonetaryMovementV1` | 1 人ごとに 1 つの日次上限を設けた資産を発行する | 既定 |
| `SetAssetUidPolicyV1`、`SetAssetUidPolicyReaderV1` | 同じ人のすべてのアカウントに 1 つのポリシーを適用する | 既定 |
| `ActivateAssetUidEnrollmentV1`、`SetAssetUidSystemAccountV1` | 資産のすべての保有者に分類を義務付ける | 既定 |
| `SetAssetFiV1`、`SetAssetFiLinkAttestationV1`、`SetAssetFiLinkV1`、`TransferToLinkedFiV1` | ウォレットを金融機関に関連付け、関連付けた金融機関に資金を移す | 既定 |
| `AssertAssetFiContextV1`、`AssertAssetFiTransferReceiptV1` | 金融機関のレコードが一致しない場合にトランザクションを失敗させる | 既定 |
| `InitializeAssetEscrowReadScopeV1` | 所有者がすべてのエスクローを一覧表示できるように資産を準備する | 既定 |

[資産](/ja/blockchain/assets.md)と[金融商品](/ja/blockchain/financial-instruments.md)を参照してください。

## エスクロー {#escrow}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| [ネイティブ資産エスクロー](/ja/blockchain/escrow.md) | `OpenAssetEscrow`、`AcceptAssetEscrow`、`MarkEscrowPaymentSent`、`ReleaseAssetEscrow`、`CancelAssetEscrow`、`OpenEscrowDispute`、`ResolveEscrowDispute` | 既定 |
| [汎用資産ロック](/ja/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`、`DrawdownAssetLock`、`CancelAssetLock`、`ExpireAssetLock` | 既定 |
| [条件付きエスクロー](/ja/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`、`AttestEscrowCondition`、`ExpireConditionalEscrow` | 既定 |
| [コントラクト制御のロック](/ja/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`、`DrawdownControlledAssetLockV1`、`CancelControlledAssetLockV1`、`ExpireControlledAssetLockV1` | 既定（コントラクトから） |

## 金融商品 {#financial-instruments}

各ファミリーについては、[金融商品](/ja/blockchain/financial-instruments.md)で説明しています。

| 命令 | バリアント | 利用可否 |
| --- | --- | --- |
| `BondInstructionBox` | `Register`、`RecordCashflow`、`FundCashflow`、`ClaimCashflow`、`CloseCashflow`、`Call`、`DeclareDefault`、`ReplacePayingAgent`、`RetireTreasuryUnits` | 既定 |
| `RepoInstructionBox` | `Initiate`、`Reverse`、`MarginCall` | 既定 |
| `SettlementInstructionBox` | `Dvp`、`Pvp`、`Atomic`、`SetFxCorridorPolicy`、`FundFxCorridorEscrow`、`RefundFxCorridorEscrow`、`SettleFxCorridor` | 既定 |
| [`RwaInstructionBox`](/ja/blockchain/rwas.md) | `Register`、`Transfer`、`Merge`、`Redeem`、`Freeze`、`Unfreeze`、`Hold`、`Release`、`ForceTransfer`、`SetControls`、`SetKeyValue`、`RemoveKeyValue` | エグゼキューター |
| `OfferNftV1`、`BuyNftV1`、`CancelNftOfferV1` | — | エグゼキューター |
| `DeFiInstructionBox` | `SubmitIntent`、`SettleIntent`、`RegisterVault`、`VaultRequest`、`RegisterOperator`、`OperatorHeartbeat`、`ConfigureAmmHook`、`HookExecution`、`RegisterMarginMarket`、`UpdateMarginAccount`、`RegisterRwaMarket`、`ReportRwaNav` | エグゼキューター |

## スマートコントラクト {#smart-contracts}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `RegisterSmartContractBytes`、`RegisterSmartContractCode` | コントラクトのバイトコードを保存し、続いてそのマニフェストを保存する | 既定 |
| `UploadSmartContractCodeChunk`、`FinalizeSmartContractCodeUpload`、`CancelSmartContractCodeUpload` | 大きなバイトコードをチャンクに分けてアップロードする | 既定 |
| `RemoveSmartContractBytes` | 未使用のバイトコードを削除する | 既定 |
| `CommitContractDeployment` | 保存済みのコードを、新規または既存のコントラクトアドレスにデプロイする | 既定 |
| `ActivateContractInstance`、`DeactivateContractInstance` | コードをコントラクトアドレスに結び付ける、または停止する | 既定 |
| `OfferContractOwnership`、`AcceptContractOwnership`、`CancelContractOwnershipOffer` | コントラクトを別の所有者に移す | 既定 |
| `SetContractParliamentDelegation` | 議会によるコントラクトのアップグレードまたは停止を許可する、またはその許可を取りやめる | 既定 |
| `RegisterCurrentBindingTriggerV1`、`ProposeCurrentBindingMultisigV1` | 実行時点で有効なコードを使用するトリガーまたはマルチシグ提案を登録する | 有効化 |
| `RegisterSmartContractCodeC10V1`、`RegisterTriggerC10V1` | C10 ランタイムサービス用のコードとトリガーを登録する | 有効化 |

[スマートコントラクト](/ja/blockchain/smart-contracts.md)を参照してください。

## プライベート決済とスワップ {#private-settlement-and-swaps}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| [アトミックなプライベート決済](/ja/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`、`RotatePrivateSettlementPoolPolicyV1`、`RegisterAtomicPrivateSettlementPrepareV1`、`FinalizeAtomicPrivateSettlementV1`、`AbortAtomicPrivateSettlementV1` | 既定（ただし、ノードの機能は無効） |
| パディング付き決済プール | `ActivatePaddedPrivateSettlementPoolV1`、`RotatePaddedPrivateSettlementPoolPolicyV1` | 有効化 |
| プライベートスワップ | `RegisterPrivateSwapPoolV1`、`UpdatePrivateSwapPoolV1`、`RegisterPricedSettlementPrepareV1`、`RecordPricedSettlementCommitV1`、`ReleaseExpiredPricedSettlementV1` | 有効化 |

## プライバシーとゼロ知識証明 {#privacy-and-zero-knowledge-proofs}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `VerifyProof`、`PruneProofs` | 証明を検証してそのレコードを保持する、または古いレコードを削除する | 既定 |
| `RegisterVerifyingKey`、`UpdateVerifyingKey` | 検証鍵を管理する | ジェネシス |
| `RegisterZkAsset`、`ScheduleConfidentialPolicyTransition`、`CancelConfidentialPolicyTransition` | 資産を秘匿状態で保有する方法を選択する | ジェネシス |
| `CreateElection`、`SubmitBallot`、`FinalizeElection` | ゼロ知識選挙を実施する | エグゼキューター |
| `PublishPedersenParams`、`SetPedersenParamsLifecycle`、`PublishPoseidonParams`、`SetPoseidonParamsLifecycle` | 秘匿パラメーターを管理する | エグゼキューター |
| `SubmitPrivacyProofV1`、`SubmitPrivacyZkX509CertificateV1` | プライバシープロトコルに証明を提出する | 既定 |
| `PublishPrivacyRootV1`、`SchedulePrivacyConsensusPolicyUpdateV1`、`SchedulePrivacyProtocolLimitsUpdateV1` | ルート値を公開し、ポリシーまたは制限の変更をスケジュールする | 既定 |
| `BootstrapPrivacyOrchardPoolV1`、`BootstrapPrivacyProofManagedPoolV1`、`BootstrapPrivacyPgcAccountsV1`、`BootstrapPrivacyZkAmsRegistryV1` | プライバシープロトコルの初期状態を作成する | 既定 |
| `RegisterPrivacyZkAcePolicyV1`、`RotatePrivacyZkAcePolicyV1`、`RevokePrivacyZkAcePolicyV1` | zkACE ポリシーを管理する | 既定 |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`、`RotatePrivacyBootleLanternIssuerPolicyV1`、`RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern の発行者ポリシーを管理する | 既定 |
| `RegisterPrivacyVegaIssuerV1`、`RotatePrivacyVegaIssuerV1`、`RevokePrivacyVegaIssuerV1` | Vega の発行者を管理する | 既定 |
| `RegisterPrivacyZkX509TrustAnchorV1`、`RotatePrivacyZkX509TrustAnchorV1`、`RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 のトラストアンカーを管理する | 既定 |
| `RegisterPrivacyZkX509CertificatePolicyV1`、`RotatePrivacyZkX509CertificatePolicyV1`、`RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 の証明書ポリシーを管理する | 既定 |
| `RegisterPrivacyZkX509CrlV1`、`RotatePrivacyZkX509CrlV1`、`RevokePrivacyZkX509CrlV1` | zk-X.509 の失効リストを管理する | 既定 |
| `BootstrapPrivacyIronwoodPoolV1`、`SubmitPrivacyIronwoodProofV1`、`SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood プールを運用する | 有効化 |
| `RegisterRamLfeProgramPolicy`、`ActivateRamLfeProgramPolicy`、`DeactivateRamLfeProgramPolicy` | [RAM-LFE](/ja/blockchain/ram-lfe.md) プログラムを管理する | 既定 |

[匿名トランザクション](/ja/blockchain/anonymous-transactions.md)を参照してください。

## ピア、ステーキング、手数料 {#peers-staking-and-fees}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | 所有証明を付けて委員会のピアを登録する | 既定 |
| `RegisterConsensusKey`、`RotateConsensusKey`、`DisableConsensusKey`、`ApplyThresholdKeyLifecycleCertificateV1` | コンセンサス鍵を管理する | 既定 |
| `RegisterPublicLaneCandidate`、`RegisterPublicLaneValidator`、`ActivatePublicLaneValidator`、`ExitPublicLaneValidator`、`RebindPublicLaneValidatorPeer` | バリデーターとして公開レーンに参加し、運用し、離脱する | 既定 |
| `BondPublicLaneStake`、`SchedulePublicLaneUnbond`、`FinalizePublicLaneUnbond`、`ClaimPublicLaneRewards` | ステークを預け入れ、解除し、報酬を受け取る | 既定 |
| `SlashPublicLaneValidator` | バリデーターにスラッシングを科す | ジェネシス |
| `CreateFeeSponsorProgram`、`StageFeeSponsorProgramRevision`、`ActivateFeeSponsorProgramRevision`、`PauseFeeSponsorProgram`、`BeginCloseFeeSponsorProgram`、`CloseFeeSponsorProgram` | 他のアカウントの手数料を支払うプログラムを管理する | 既定 |
| `EnrollFeeSponsorBeneficiary`、`UnenrollFeeSponsorBeneficiary`、`FundFeeSponsorProgram`、`WithdrawFeeSponsorProgram`、`RegisterVerifiedFeeSponsorVaultAllocation` | スポンサープログラムの受益者と資金を管理する | 既定 |

[ステーキング](/ja/blockchain/staking.md)と[プライベートデータスペースの手数料スポンサー](/ja/get-started/private-dataspace-fee-sponsor.md)を参照してください。

## データスペース {#dataspaces}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `RegisterPrivateDataspace`、`AnchorPrivateDataspace` | プライベートデータスペースを登録し、その状態をアンカーする | 既定 |
| `PublishSpaceDirectoryManifest`、`RevokeSpaceDirectoryManifest`、`ExpireSpaceDirectoryManifest` | ケイパビリティマニフェストを管理する | 既定 |
| `RegisterAmxDataspaceV1`、`RegisterAmxParticipantV1`、`BeginAmxV1`、`PrepareAmxV1`、`SettleAmxV1`、`ExpireAmxV1`、`RelayAmxPreparedV1`、`RelayAmxHandoffV1`、`RelayGlobalAmxHandoffV1` | 1 つのアトミックトランザクション（AMX）でデータスペース間の資産を移動する | 既定 |
| `RegisterDomainCommittee`、`SetDomainEndorsementPolicy`、`SubmitDomainEndorsement` | ドメインのエンドースメントを管理する | エグゼキューター |

[SORA Nexus サービス](/ja/blockchain/sora-nexus-services.md)を参照してください。

## ガバナンスとランタイム {#governance-and-runtime}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `ProposeDeployContract`、`ProposeContractLifecycleGovernance`、`ProposeContractEmergencyHold` | 保護対象コントラクトのデプロイ、ライフサイクルの変更、緊急停止を提案する | 既定 |
| `ProposeGlobalDataTriggerPermissionGovernance` | グローバルデータトリガー権限の付与または取り消しを提案する | 既定 |
| `ProposeRuntimeUpgradeProposal` | ランタイムの変更セットを提案する | 既定 |
| `ProposeEndorsedRuntimeUpgradeProposal` | バリデーターのエンドースメントを付けてランタイムの変更セットを提案する | 有効化 |
| `ProposeSccpRouteGovernance`、`ProposeSorafsProviderGovernance`、`ProposeValidationFeePolicy`、`ProposeValidationFeePayoutLifecycle` | SCCP、SoraFS プロバイダー、検証手数料に関する変更を提案する | 既定 |
| `CreateParliamentGovernanceAttemptV1`、`SubmitParliamentLifecycleTransitionV1` | 議会の手続きを開始し、次の段階へ進める | 既定 |
| `CastZkBallot`、`CastPlainBallot`、`UpdatePlainConviction` | レファレンダムで投票する | 既定 |
| `SlashGovernanceLock`、`RestituteGovernanceLock` | ガバナンスのデポジットをスラッシングする、または返還する | 既定 |
| `RegisterCitizen`、`UnregisterCitizen` | 市民レジストリに参加する、または離脱する | 既定 |
| `SubmitAgendaProposal` | 議題評議会に提案を提出する | 既定 |
| `CreateAnonymousRuntimeUpgradeAttemptV1`、`CreateAnonymousParliamentAttemptV1`、`SubmitAnonymousParliamentTransitionV1`、`RegisterParliamentCredentialV1` | 匿名投票による議会の採決を実施する | 有効化 |
| `AttestRuntimeSupportV1`、`ContainRuntimeV1` | ランタイムの変更をサポートしていることを証明する、または不具合のある変更を制限する | 既定 |
| `RegisterRuntimeObligationV1`、`RegisterContractRuntimeObligationV1`、`CompleteRuntimeObligationV1` | 未完了の義務を完了させる手順を、ランタイムの変更をまたいで保護する | 有効化 |
| `RatifyRuntimeAdoptionAnchorV1`、`RaiseRuntimeStartupFloorV1`、`RetireRuntimeDefinitionV1`、`StageRuntimeCarrierArtifactV1` | ネットワークのランタイム履歴を維持する | 有効化 |
| `AuthorizeChildRuntimeActionV1`、`AttestChildRuntimeSupportV1` | 子ネットワークのランタイムを管理する | 有効化 |
| `ScheduleParliamentCandidateActivationV1`、`ScheduleTairaParliamentBootstrapV1`、`ScheduleTairaTimeIronwoodV1`、`ScheduleTairaKeyedStateV1`、`ScheduleTairaReadScopeV1` | 特定のランタイム有効化を 1 件スケジュールする | 有効化 |

[ガバナンス](/ja/blockchain/governance.md)を参照してください。

## ブリッジ {#bridges}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `SubmitBridgeProof`、`RecordBridgeReceipt` | ブリッジの証明を提出し、そのレシートを記録する | 既定 |
| `InitializeSccpV1` | SORA クロスチェーンプロトコル（SCCP）をセットアップします。他の SCCP 命令を使うには、この命令が必要です。 | ジェネシス |
| `RecordSccpMessage`、`SubmitSccpInboundMessageV1`、`SettleSccpV1`、`SubmitSccpOutboundVoidV1` | SCCP メッセージを送信し、決済する | 既定 |
| `AdvanceSccpLightClientV1`、`ReportSccpLightClientEquivocationV1` | SCCP ライトクライアントを更新する、または矛盾するヘッダーを報告する | 既定 |
| `SubmitSccpForgeryEvidenceV1`、`ProveSccpForgedMintV1` | 偽造された SCCP メッセージを報告する | 既定 |
| `AcceptSccpPausePanelSeatV1`、`EndorseSccpFastPauseV1` | SCCP ルートをすばやく一時停止する | 既定 |
| `FundSccpReconciliationV1`、`ProveSccpRotationV1` | ルートの照合に資金を拠出する、または鍵のローテーションを証明する | 有効化 |

## Soracloud {#soracloud}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `DeploySoracloudService`、`UpgradeSoracloudService`、`RollbackSoracloudService`、`AdvanceSoracloudRollout`、`DeploySoracloudAppInfra`、`UpgradeSoracloudAppInfra` | サービスをデプロイし、更新する | 既定 |
| `SetSoracloudServiceConfig`、`DeleteSoracloudServiceConfig`、`SetSoracloudServiceSecret`、`DeleteSoracloudServiceSecret`、`MutateSoracloudState` | サービスの設定、シークレット、状態を管理する | 既定 |
| `RecordSoracloudRuntimeReceipt`、`ReportSoracloudServiceLeaseUsage` | サービスの実行と使用量を記録する | 既定 |
| `AdvertiseSoracloudInrouHost`、`WithdrawSoracloudInrouHost`、`ReconcileSoracloudInrouPlacements`、`SetSoracloudInrouReplicaRuntimeState`、`ClearSoracloudInrouReplicaRuntimeState` | Inrou のホストとレプリカを管理する | 既定 |
| `DeploySoracloudAgentApartment`、`RenewSoracloudAgentLease`、`RestartSoracloudAgentApartment`、`RevokeSoracloudAgentPolicy`、`AllowSoracloudAgentAutonomyArtifact`、`RunSoracloudAgentAutonomy`、`RecordSoracloudAgentAutonomyExecution` | エージェントを実行する | 既定 |
| `RequestSoracloudAgentWalletSpend`、`ApproveSoracloudAgentWalletSpend`、`EnqueueSoracloudAgentMessage`、`AcknowledgeSoracloudAgentMessage` | エージェントの支出とメッセージを管理する | 既定 |
| `StartSoracloudTrainingJob`、`CheckpointSoracloudTrainingJob`、`RetrySoracloudTrainingJob` | 学習ジョブを追跡する | 既定 |
| `RegisterSoracloudModelArtifact`、`RegisterSoracloudModelWeight`、`PromoteSoracloudModelWeight`、`RollbackSoracloudModelWeight`、`RegisterSoracloudUploadedModelBundle`、`FinalizeSoracloudUploadedModelBundle` | モデルと重みを管理する | 既定 |
| `JoinSoracloudHfSharedLease`、`LeaveSoracloudHfSharedLease`、`RenewSoracloudHfSharedLease` | ホスティングされたモデルのリースを共有する | 既定 |
| `RegisterSoracloudFhePolicy`、`RotateSoracloudFhePolicy`、`RevokeSoracloudFhePolicy`、`RunSoracloudFheJob`、`RecordSoracloudDecryptionRequest` | 暗号化されたデータに対して計算する | 既定 |
| `RecordSoracloudMailboxMessage`、`ApplySoracloudOrderedMailboxResult` | 順序付きメールボックス | 利用不可 |

## SoraFS {#sorafs}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `RegisterPinManifest`、`ApprovePinManifest`、`RetirePinManifest`、`BindManifestAlias`、`AssertSorafsPublicationV1` | ピン留めされたコンテンツを管理する | 既定 |
| `InitializeSorafsProviderAdmissionV1`、`SetProviderIngestCompletionAuthority`、`RevokeProviderIngestCompletionAuthority` | ストレージプロバイダーをセットアップする | 既定 |
| `ProposeSorafsAuthorityGovernanceV1`、`CreateSorafsAuthorityParliamentAttemptV1` | SoraFS の認可主体の変更を提案する | 有効化 |
| `RegisterCapacityDeclaration`、`RecordCapacityTelemetry`、`RegisterCapacityDispute`、`ResolveSorafsCapacityDispute` | ストレージ容量を申告し、それに異議を申し立てる | 既定 |
| `IssueReplicationOrder`、`CompleteReplicationOrder`、`ReviseReplicationOrderAssignments`、`ExpireReplicationOrder` | レプリケーションオーダーを管理する | 既定 |
| `SetPricingSchedule`、`UpsertProviderCredit` | 価格とプロバイダーのクレジットを設定する | 既定 |
| `SetSorafsOrderbookPolicy`、`SubmitSorafsOrderbookOrder`、`CancelSorafsOrderbookOrder`、`MatchSorafsOrderbook`、`MaintainSorafsOrderbook`、`RecordSorafsOrderbookSettlementReceipt` | オーダーブックでストレージを売買する | 既定 |
| `SetSorafsReservePolicy`、`RegisterSorafsReserveAccount`、`RequestSorafsReserveMovement`、`DecideSorafsReserveMovement`、`ChargeSorafsReserveRent`、`AdvanceSorafsReserveLifecycle`、`DrawSorafsReserveCredit`、`RepaySorafsReserveCredit`、`SubmitSorafsReserveAppeal`、`DecideSorafsReserveAppeal` | プロバイダーの準備金と賃料を管理する | 既定 |
| `SubmitSorafsRepairTask`、`ApplySorafsRepairTaskAction`、`SubmitSorafsRepairAppeal` | 保存済みデータを修復する | 既定 |
| `ApplySorafsRepairV1` | 修復の定義を選択し、SoraFS の修復を開始する（ネットワークごとに 1 回） | 有効化 |
| `SetSorafsProofOutcomeSignerPolicy`、`SubmitSorafsProofOutcome` | ストレージ証明の結果を記録する | 既定 |
| `SetSorafsPopIssuerPolicy`、`CommitSorafsPopCredentialBatch`、`PublishSorafsPopRevocationList` | PoP クレデンシャルを管理する | 既定 |
| `SetSorafsReputationJournalAuthorityPolicy`、`AppendSorafsPorReputationJournalEntry`、`AppendSorafsStreamTokenReputationJournalEntry` | プロバイダーの評判を記録する | 既定 |
| `SetSorafsModerationPolicy`、`SubmitSorafsModerationAppeal`、`RegisterSorafsModerationJurorEligibility`、`FinalizeSorafsModerationSortition`、`AcceptSorafsModerationJurorAssignment`、`ActivateSorafsModerationCase`、`SubmitSorafsModerationCommit`、`SubmitSorafsModerationReveal`、`RaiseSorafsModerationChallenge`、`ResolveSorafsModerationChallenge`、`ExpireSorafsModerationChallenge`、`FinalizeSorafsModerationCase` | モデレーション案件を処理する | 既定 |
| `MutateSorafsStreamTokenCustody`、`MutateSorafsStreamTokenAuthority`、`MutateSorafsStreamTokenGateway`、`MutateSorafsFinalPromotionAuthority`、`MutateSorafsFinalPromotionAccountCustody` | ストリームトークンとリリースの認可主体を管理する | 既定 |
| `RegisterProviderOwner`、`UnregisterProviderOwner`、`MutateSorafsReleaseManifestAuthority`、`MutateSorafsTopologyAuthority` | プロバイダーの所有権、およびリリースマニフェストとトポロジーの認可主体 | 利用不可 |

## コンテンツ、SoraDNS、Musubi パッケージ {#content-soradns-and-musubi-packages}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `PublishContentBundle`、`RetireContentBundle` | コンテンツバンドルを公開する、または廃止する | ジェネシス、またはガバナンスがコンテンツの公開を有効化した後 |
| `PublishDirectory`、`RevokeResolver`、`UnrevokeResolver`、`AddReleaseSigner`、`RemoveReleaseSigner`、`SetDirectoryRotationPolicy` | SoraDNS のリゾルバーディレクトリを管理する | ジェネシス |
| `SubmitDirectoryDraft` | SoraDNS ディレクトリのドラフトを提出する | エグゼキューター |
| `RegisterMusubiNamespaceBindingV1`、`RegisterMusubiArchiveV1`、`RegisterMusubiProviderBundleAttestationV1`、`AddMusubiArchiveLocationV1`、`PublishMusubiReleaseV1`、`AdvanceMusubiPinOutboxV1`、`CheckMusubiPinOutboxV1` | [Musubi](/ja/guide/tutorials/musubi.md) パッケージを公開する | 既定 |
| `RetireMusubiArchiveLocationV1`、`SetMusubiReleaseYankV1`、`SetMusubiPackageMetadataV1`、`SetMusubiArtifactTakedownV1`、`SetMusubiRegistryPolicyV1`、`RecoverMusubiPackageV1`、`AssertMusubiReleaseDigestV1` | パッケージとレジストリを保守する | エグゼキューター |
| `InviteMusubiPackageMaintainerV1`、`AcceptMusubiPackageMaintainerV1`、`RevokeMusubiPackageMaintainerInvitationV1`、`SetMusubiPackageMaintainerRoleV1`、`RemoveMusubiPackageMaintainerV1` | パッケージのメンテナーを管理する | エグゼキューター |
| `RegisterMusubiAliasV1`、`RetargetMusubiAliasV1` | グローバルなパッケージエイリアスを管理する | エグゼキューター |

## 通話、VPN、ゲーム、オラクル、オフラインマネー {#calls-vpn-games-oracles-and-offline-money}

| 命令 | 目的 | 利用可否 |
| --- | --- | --- |
| `CreateKaigi`、`JoinKaigi`、`LeaveKaigi`、`EndKaigi`、`RecordKaigiUsage` | [Kaigi](/ja/guide/tutorials/kaigi.md) の通話を実施する | 既定 |
| `RegisterKaigiRelay`、`UnregisterKaigiRelay`、`SetKaigiRelayManifest`、`ReportKaigiRelayHealth` | Kaigi のリレーを管理する | 既定 |
| `SetKaigiMediaKeyV1`、`SetKaigiTariffV1`、`FundKaigiUsageV1`、`ClaimKaigiUsageV1`、`RefundKaigiUsageV1`、`PruneKaigiV1` | メンバーごとのメディア鍵と有料通話を使用する | 有効化 |
| `OpenVpnLeaseEscrow`、`SettleVpnLease`、`RefundExpiredVpnLease` | [VPN](/ja/guide/security/vpn.md) のリース料を支払う | 既定 |
| `RegisterExecutionProofProfileV1`、`VerifyExecutionProofV1` | プログラム実行の証明を検証する | 既定 |
| `OpenGameSessionV1`、`JoinGameSessionV1`、`StartGameSessionV1`、`CommitGameCheckpointV1`、`CommitGameInputsV1`、`RevealGameInputsV1`、`ChallengeGameSessionV1`、`AdvanceGameDeadlineV1`、`SettleGameSessionV1`、`ExpireGameSessionV1`、`ClaimGamePayoutV1`、`StakeGameItemV1` | ゲームセッションを実行し、そのステークを精算する | 既定 |
| `CommitStockCheckpointV1`、`SettleStockSessionV1` | Stock リプレイセッションのチェックポイントを記録し、精算する | 有効化 |
| `InstallGamePartitionV1`、`RegisterGamePartitionPeerV1`、`SeedGameUnitV1`、`AdvanceGameUnitV1`、`ExportGameUnitV1`、`ImportGameUnitV1`、`RequestGameUnitExportV1`、`ReserveGameUnitImportV1`、`ExportReservedGameUnitV1`、`ImportReservedGameUnitV1`、`AcknowledgeGameUnitImportV1`、`CancelGameUnitExportRequestV1`、`CancelReservedGameUnitImportV1` | ゲームを複数の台帳に分割し、台帳間でユニットを移動する | 有効化 |
| `RegisterOracleFeed`、`SubmitOracleObservation`、`AggregateOracleFeed`、`OpenOracleDispute`、`ResolveOracleDispute`、`ProposeOracleChange`、`VoteOracleChangeStage`、`RollbackOracleChange`、`SubmitDefiOracleAttestation` | オラクルフィードを運用する | エグゼキューター |
| `RecordTwitterBinding`、`RevokeTwitterBinding`、`ClaimTwitterFollowReward`、`SendToTwitter`、`CancelTwitterEscrow` | ソーシャルアカウントを結び付け、報酬を送る | エグゼキューター |
| `KagemushaWalletLedgerV1` | KAGEMUSHA のオフラインマネーをチャージし、償還する | 既定 |
| `InstallKagemushaSpartanProgramsV1`、`ActivateKagemushaSpartanV1`、`UnloadKagemushaSpartanV1` | Spartan 証明を使って KAGEMUSHA のマネーを償還する | 有効化 |

ノードが正とするスキーマと、それを取得するコマンドについては、[データモデルスキーマ](./data-model-schema.md)を参照してください。

::: details 図：中核となる命令ファミリー

```mermaid
classDiagram
direction LR

class InstructionBox {
    RegisterBox
    UnregisterBox
    MintBox
    BurnBox
    TransferBox
    SetKeyValueBox
    RemoveKeyValueBox
    GrantBox
    RevokeBox
    SetParameter
    ExecuteTrigger
    Upgrade
    Log
    CustomInstruction
    NativeEscrowInstructions
}

class RegisterBox {
    Peer
    Domain
    Account
    AssetDefinition
    Nft
    Role
    Trigger
}

class TransferBox {
    Domain
    AssetDefinition
    Asset
    Nft
}

class MetadataBoxes {
    Domain
    Account
    AssetDefinition
    Nft
    Trigger
}

class NativeEscrowInstructions {
    OpenAssetEscrow
    OpenAssetLock
    OpenConditionalEscrow
    ResolveEscrowDispute
}

InstructionBox --> RegisterBox
InstructionBox --> TransferBox
InstructionBox --> MetadataBoxes
InstructionBox --> NativeEscrowInstructions
```

:::
