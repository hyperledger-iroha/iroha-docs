---
translation_locale: zh-hant
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 權限權杖 {#permission-tokens}

權限權杖指明帳戶可以執行的一項操作，通常也指明該操作所適用的確切物件。本頁列出執行器資料模型中的每種權杖型別、各自所需的酬載，以及可以授予權杖的帳戶。如需角色與權限的概念指南，請參閱[權限](/zh-hant/blockchain/permissions.md)。

執行器會強制執行權限檢查。本頁的規則說明預設執行器的行為。自行安裝執行器的網路可以套用不同的規則。

## 權杖格式 {#token-format}

權杖是具有 `name` 與 `payload` 的 JSON 物件。酬載指明權杖所適用的物件：

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

沒有欄位的權杖，其酬載為 `null`：

```json
{ "name": "CanSetParameters", "payload": null }
```

在下列各表中，酬載欄中的短橫線表示 `null`。權杖名稱與酬載必須完全相符。網路會拒絕名稱未知的授予。

## 預設權杖 {#default-tokens}

### 對等節點、參數、角色與執行器 {#peers-parameters-roles-and-executor}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanManagePeers` | — | 註冊或取消註冊對等節點。 |
| `CanSetParameters` | — | 設定鏈上設定參數。 |
| `CanSetHijiriParameters` | — | 更新 Hijiri 費用政策與帳戶風險記錄。沒有任何費用計算會使用這些記錄。 |
| `CanManageRoles` | — | 註冊、取消註冊、授予或撤銷角色。 |
| `CanUpgradeExecutor` | — | 升級執行階段的執行器。 |

### 網域 {#domains}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanRegisterDomain` | — | 註冊網域。 |
| `CanUnregisterDomain` | `domain` | 取消註冊網域。 |
| `CanModifyDomainMetadata` | `domain` | 修改網域中繼資料。 |

### 帳戶與別名 {#accounts-and-aliases}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | 在網域中註冊帳戶。 |
| `CanUnregisterAccount` | `account` | 取消註冊帳戶。 |
| `CanModifyAccountMetadata` | `account` | 修改帳戶中繼資料。 |
| `CanReplaceAccountController` | `account` | 更換帳戶的控制者。 |
| `CanManageAccountAlias` | `scope` | 註冊、繫結或更新範圍內的帳戶別名。 |
| `CanResolveAccountAlias` | `scope` | 解析範圍內的帳戶別名。 |
| `CanDelegateAccountAliasResolution` | `scope` | 授予或撤銷範圍內的別名解析存取權。 |

`scope` 會選取單一別名、單一網域，或單一資料空間根層級的別名。這三種範圍互相獨立：網域的存取權並不包含其資料空間的存取權。

### 資產 {#assets}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | 取消註冊資產定義。 |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | 修改資產定義的中繼資料。 |
| `CanManageAssetDefinitionAlias` | `scope` | 註冊、繫結、清除或替換範圍內的資產定義別名。 |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | 管理資產定義的機密政策與驗證器角色。 |
| `CanManageKagemushaWallet` | `asset_definition` | 將簽署者的帳戶註冊為 KAGEMUSHA 方案儲備帳戶。 |
| `CanMintAssetWithDefinition` | `asset_definition` | 鑄造特定定義的資產。 |
| `CanMintAssetToAccount` | `asset_definition`、`account` | 將單一定義的資產鑄造至一個確切的帳戶。 |
| `CanBurnAssetWithDefinition` | `asset_definition` | 銷毀特定定義的資產。 |
| `CanBurnAsset` | `asset` | 銷毀特定的資產餘額。 |
| `CanTransferAssetWithDefinition` | `asset_definition` | 移轉特定定義的資產。 |
| `CanTransferAsset` | `asset` | 移轉特定的資產餘額。 |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | 修改特定定義之各筆餘額的中繼資料。 |
| `CanModifyAssetMetadata` | `asset` | 修改特定資產餘額的中繼資料。 |
| `CanSetAssetTransferAvailability` | `account`、`asset_definition` | 針對單一帳戶與資產，啟用或停用轉入與轉出。 |
| `CanSetAssetTransferDailyLimit` | `asset_definition`、`account_domain`、`account_dataspace` | 對在該網域與資料空間中具有別名的帳戶設定每日移轉限額。 |
| `CanSetAssetHoldingLimit` | `account`、`asset_definition` | 設定單一帳戶可持有的最大餘額。 |

最後三種權杖請參閱[資產移轉控制](/zh-hant/blockchain/financial-instruments.md#asset-transfer-controls)。

### NFT {#nfts}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | 在網域中註冊 NFT。 |
| `CanUnregisterNft` | `nft` | 取消註冊 NFT。 |
| `CanTransferNft` | `nft` | 移轉 NFT。 |
| `CanModifyNftMetadata` | `nft` | 修改 NFT 中繼資料。 |

### 託管與結算 {#escrow-and-settlement}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | 解決有爭議的資產託管。 |
| `CanExecuteSettlement` | `debited_asset`、`settlement_id`、`intent_hash` | 針對一筆確切的結算，從單一餘額扣款。 |
| `CanPrepareAmx` | `approval` | 為跨資料空間移轉準備一筆確切的扣款。 |
| `CanManageFxCorridors` | — | 委派 FX 走廊的治理。 |
| `CanSetFxCorridorPolicy` | `policy_id` | 發布單一 FX 走廊政策的下一個修訂版。 |

### 觸發器 {#triggers}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | 註冊以其他帳戶身分執行的觸發器。 |
| `CanRegisterGlobalDataTrigger` | `authority` | 註冊資料觸發器，用於監看不屬於其授權主體的物件。 |
| `CanExecuteTrigger` | `trigger` | 執行觸發器。 |
| `CanUnregisterTrigger` | `trigger` | 取消註冊觸發器。 |
| `CanModifyTrigger` | `trigger` | 變更觸發器剩餘的執行次數。 |
| `CanModifyTriggerMetadata` | `trigger` | 修改觸發器中繼資料。 |

### 智慧合約 {#smart-contracts}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | 移除未使用的合約位元組碼，並委派生命週期掛鉤。 |
| `CanGrantSmartContractCodeManagement` | — | 授予或撤銷 `CanManageSmartContractCode`。 |
| `CanUseContractPermission` | `contract`、`permission` | 使用單一已部署合約所宣告的權限。 |
| `CanInvokeContractEntrypoint` | `contract`、`entrypoint` | 執行單一已部署合約的一個生命週期掛鉤。 |

註冊合約程式碼不需要權杖。任何已註冊的帳戶都可以註冊經過驗證的構件，並支付其費用。

### 讀取帳本資料 {#reading-ledger-data}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | 讀取所有帳本狀態，包括帳戶清單、餘額、交易與區塊。 |
| `CanReadAccountData` | `account` | 讀取單一帳戶的私有資料。 |
| `CanReadRestrictedDataspace` | `dataspace` | 讀取單一資料空間的非公開資料。 |
| `CanReadCertifiedOriginals` | — | 讀取完整的已認證資源名稱原件與授權主體原件。 |
| `CanReadStateRow` | `table`、`key_hex` | 讀取全域狀態中一個確切的資料列。 |
| `CanReadStateScope` | `scope` | 讀取單一受治理範圍內的狀態資料列。 |

[查詢](/zh-hant/reference/queries.md#who-can-run-a-query)列出哪些查詢需要這些權杖。

### 治理 {#governance}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | 提議合約部署。 |
| `CanProposeRuntimeChangeSet` | — | 提議由議會排定或取消執行階段變更集。 |
| `CanProposeSccpRouteGovernance` | — | 向議會送出 SCCP 治理提案。 |
| `CanSubmitGovernanceBallot` | `referendum_id` | 向公投送出選票。 |
| `CanEnactGovernance` | — | 施行已核准的公投。 |
| `CanManageParliament` | — | 管理議會參數與成員資格。 |
| `CanSlashGovernanceLock` | `referendum_id` | 罰沒公投的治理保證金鎖定。 |
| `CanRestituteGovernanceLock` | `referendum_id` | 在申訴後歸還遭罰沒的治理保證金鎖定。 |
| `CanManageVerifyingKeys` | — | 註冊與輪替驗證金鑰。 |
| `CanManageConsensusKeys` | — | 管理共識金鑰與背書委員會。 |
| `CanManageConfidentialParams` | — | 發布機密參數並變更其生命週期狀態。 |
| `CanPublishContentBundle` | — | 在創世之後發布內容檔案包。 |

### 資料空間與費用贊助者 {#dataspaces-and-fee-sponsors}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | 發布資料空間的權能資訊清單。 |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`、`uaid` | 發布、替換或撤銷單一通用帳戶的資訊清單，或使其到期。 |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`、`domain` | 管理在單一網域中具有別名之帳戶的資訊清單。 |
| `CanManageFeeSponsorProgram` | `sponsor` | 管理單一贊助者的費用贊助方案。 |
| `CanEnrollFeeSponsorProgram` | `program_id` | 將受益人加入單一贊助方案，或將其移除。 |

### Soracloud {#soracloud}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanManageSoracloud` | — | 管理 Soracloud 服務。 |
| `CanGovernSoracloudFhe` | — | 治理 Soracloud 加密運算政策。 |

### SoraFS {#sorafs}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | 繫結或更新資訊清單別名。 |
| `CanDeclareSorafsCapacity` | — | 為提供者宣告儲存容量。 |
| `CanSubmitSorafsTelemetry` | — | 為提供者送出容量遙測資料。 |
| `CanFileSorafsCapacityDispute` | — | 提出容量爭議。 |
| `CanResolveSorafsCapacityDispute` | — | 記錄容量爭議的最終結果。 |
| `CanIssueSorafsReplicationOrder` | — | 發出複寫工單。 |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | 完成單一提供者的複寫工作。 |
| `CanSetSorafsPricing` | — | 設定價格表。 |
| `CanSetSorafsReservePolicy` | — | 治理儲備與租金帳本。 |
| `CanUpsertSorafsProviderCredit` | — | 建立或更新提供者信用額度記錄。 |
| `CanOperateSorafsRepair` | `provider_id` | 處理單一提供者的修復工單。 |
| `CanManageSorafsModeration` | — | 設定、開啟、裁決及最終確認內容審核投票。 |
| `CanManageSorafsPopRegistry` | — | 啟用或輪替 PoP 發行者政策。 |
| `CanOperateSorafsPopIssuer` | — | 發布 PoP 認證資訊與撤銷狀態。 |
| `CanManageSorafsProofOutcomePolicy` | — | 啟用或輪替儲存證明的驗證金鑰。 |
| `CanRecordSorafsProofOutcome` | `provider_id` | 記錄單一提供者的證明結果。 |
| `CanManageSorafsReputationJournalPolicy` | — | 啟用或輪替信譽記錄者政策。 |
| `CanRecordSorafsReputationJournal` | — | 送出信譽項目。 |
| `CanManageSorafsStreamTokenGateway` | — | 治理串流權杖閘道的政策與維運人員。 |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | 運作單一串流權杖閘道。 |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | 以觀察者身分檢查單一串流權杖閘道。 |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | 設定、註冊或撤銷串流權杖保管。 |
| `CanOperateSorafsStreamToken` | `provider_id` | 預留或完成串流權杖操作，或使其到期。 |
| `CanCheckSorafsStreamToken` | `provider_id` | 以觀察者身分檢查串流權杖操作。 |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | 設定、註冊或撤銷最終晉升保管。 |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | 預留或完成最終晉升操作，或使其到期。 |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | 以觀察者身分檢查最終晉升簽署。 |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | 設定、註冊或撤銷交易帳戶保管。 |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | 以觀察者身分檢查交易帳戶保管。 |
| `CanManageSorafsTopologyCustody` | `deployment_id` | 設定、註冊或撤銷拓撲簽署者保管。 |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | 預留或完成拓撲核准，或使其到期。 |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | 以觀察者身分檢查拓撲核准。 |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | 設定、註冊或撤銷發行資訊清單保管。 |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | 預留或完成發行資訊清單操作，或使其到期。 |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | 以觀察者身分檢查發行資訊清單的授權主體。 |

### SoraNet 與預言機 {#soranet-and-oracles}

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | 選擇誰可以發出 VPN 報價。 |
| `CanIssueSoranetVpnQuote` | — | 發出已簽署的 VPN 租約報價。 |
| `CanIngestSoranetPrivacy` | — | 送出 SoraNet 隱私事件或份額。 |
| `CanRegisterOracleFeed` | — | 註冊預言機資料饋送。 |
| `CanProposeOracleChange` | — | 提議預言機資料饋送的變更。 |
| `CanVoteOracleChangeStage` | `stage` | 在預言機變更的單一階段中投票。 |
| `CanRollbackOracleChange` | — | 將預言機變更回復至先前狀態。 |
| `CanResolveOracleDispute` | — | 解決預言機爭議。 |
| `CanManageTwitterBindings` | — | 記錄或撤銷 Twitter 繫結。 |

### NEVO DPN {#nevo-dpn}

這些權杖賦予帳戶在 NEVO DPN 合約中的角色。

| 權限權杖 | 酬載 | 操作 |
| --- | --- | --- |
| `DpnAdmin` | — | 管理合約及其他 DPN 權杖。 |
| `DpnUser` | — | 以應用程式使用者身分參與。 |
| `DpnInori` | — | 執行 Inori 工作流程。 |
| `DpnSettlement` | — | 簽署結算。 |
| `DpnEprGuard` | — | 擔任 EPR 來源守衛。 |
| `CanGrantDpnUserForAccountDomain` | `domain` | 將 `DpnUser` 授予在單一網域中具有別名的帳戶。 |

## 誰可以授予權杖 {#who-can-grant-a-token}

創世之後，有兩種帳戶可以授予或撤銷權杖：

- **權杖所指明物件的擁有者**：例如，資產定義擁有者可以授予 `CanMintAssetWithDefinition`，資產持有者可以授予 `CanTransferAsset`，而網域擁有者可以授予 `CanRegisterNft`。
- **已持有完全相同權杖的帳戶**：該帳戶可以轉授此權杖。

持有者無法轉授下列權杖。只有表中所列的帳戶可以授予或撤銷它們：

| 權限權杖 | 授予者 |
| --- | --- |
| `CanReadAccountData` | 權杖所指明的帳戶。 |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` 的持有者。 |
| `CanResolveAccountAlias` | 別名範圍的擁有者，或持有該範圍之 `CanDelegateAccountAliasResolution` 的帳戶。 |
| 針對一個確切別名的 `CanManageAssetDefinitionAlias` | 別名範圍的擁有者。 |
| `CanExecuteSettlement`、`CanPrepareAmx` | 被扣款餘額的擁有者。 |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` 的持有者。 |
| `CanManageFeeSponsorProgram` | 贊助者帳戶。 |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` 的持有者。 |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` 的持有者。 |
| `CanGrantDpnUserForAccountDomain` 與各 `Dpn` 權杖 | 直接持有 `DpnAdmin` 的帳戶。 |

部分權力較大的權杖只能在創世區塊中授予或撤銷。請在啟動網路之前規劃其持有者：

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## 需要啟用的權杖 {#tokens-that-need-activation}

在治理程序啟用使用下列權杖的功能之前，預設執行器不接受這些權杖：

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` 由議會授予一個確切的帳戶。角色無法包含此權杖。

## 擁有權 {#ownership}

與擁有者相關的權限權杖，必須參照目前資料模型所使用的規範物件 ID。例如，帳戶權限參照不含網域的規範帳戶 ID，網域權限參照 `domain.dataspace` 網域 ID，而資產權限則參照規範的資產定義 ID 或資產 ID。

當交易因授權錯誤而失敗時，請驗證兩方面：

- 簽署交易的帳戶是否為預期的規範帳戶
- 權限權杖或角色是否針對指令中所使用的確切物件 ID 授予
