---
translation_locale: zh-hant
translation_source: /reference/queries.md
translation_source_hash: c64a3f84f65e952ae5b98088a9e850fd4ff48853f0eabcd32e167178015fc0d7
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 查詢 {#queries}

Iroha 查詢會讀取帳本狀態，而不會變更它。目前的資料模型提供兩種主要的查詢形式：

- **單一查詢**，回傳一個物件或一個值
- **可迭代查詢**，回傳串流或集合；在查詢型別支援的情況下，可以與篩選、排序、投影及分頁結合使用

請使用 SDK 具型別的建構器或 CLI，而不要手動建構查詢封套。以下名稱是 `iroha_data_model::query` 目前提供的查詢型別。

## 誰可以執行查詢 {#who-can-run-a-query}

查詢由已註冊的帳戶簽署，執行器會檢查該帳戶可以讀取哪些內容。各表中的**存取權**欄使用下列值，表示在預設執行器下的存取權：

| 存取權 | 誰可以執行查詢 |
| --- | --- |
| 任何帳戶 | 所有已註冊的帳戶。 |
| 查詢對象 | 查詢所涉及的帳戶、持有該帳戶之 `CanReadAccountData` 的帳戶，或 `CanReadAllLedgerData` 的持有者。 |
| 全帳本 | `CanReadAllLedgerData` 的持有者。 |

其他值指明所需的帳戶或[權限權杖](/zh-hant/reference/permissions.md)。`CanReadAllLedgerData` 只能在創世區塊中授予，因此請在啟動網路之前選定其持有者。

## 執行階段與設定 {#runtime-and-configuration}

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindAbiVersion` | 回傳執行器的 ABI 版本。 | 任何帳戶 |
| `FindExecutorDataModel` | 回傳執行器資料模型的描述。 | 任何帳戶 |
| `FindParameters` | 回傳鏈上的執行器設定參數。 | 任何帳戶 |

## 帳戶與權限 {#accounts-and-permissions}

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindAccountById` | 依規範帳戶 ID 尋找單一帳戶。 | 查詢對象 |
| `FindAccountController` | 回傳控制帳戶的金鑰或多重簽章政策。 | 查詢對象 |
| `FindAccountByAlias` | 將帳戶別名解析為帳戶。 | `CanResolveAccountAlias` |
| `FindAccounts` | 列出已註冊的帳戶。 | 全帳本 |
| `FindAccountIds` | 列出已註冊的帳戶 ID。 | 全帳本 |
| `FindAccountsWithAsset` | 列出持有指定資產定義的帳戶。 | 全帳本 |
| `FindAliasesByAccountId` | 列出繫結至帳戶的別名。 | 查詢對象，以及 `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | 尋找別名的復原政策。 | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | 尋找別名的復原請求。 | `CanResolveAccountAlias` |
| `FindRoles` | 列出角色。 | 全帳本 |
| `FindRoleIds` | 列出角色 ID。 | 全帳本 |
| `FindRolesByAccountId` | 列出授予帳戶的角色。 | 查詢對象 |
| `FindPermissionsByAccountId` | 列出授予帳戶的權限。 | 查詢對象 |

## 網域與對等節點 {#domains-and-peers}

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindDomainById` | 依 `DomainId` 尋找單一網域。 | 任何帳戶 |
| `FindDomains` | 列出已註冊的網域。 | 任何帳戶 |
| `FindDomainsByAccountId` | 列出帳戶擁有的網域。 | 查詢對象 |
| `FindDomainEndorsements` | 列出網域背書記錄。 | 全帳本 |
| `FindDomainEndorsementPolicy` | 回傳網域背書政策。 | 任何帳戶 |
| `FindDomainCommittee` | 回傳網域委員會。 | 任何帳戶 |
| `FindPeers` | 列出帳本已知的受信任對等節點。 | 全帳本 |

## 資產、NFT 與 RWA {#assets-nfts-and-rwas}

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindAssets` | 列出資產餘額。 | 全帳本 |
| `FindAssetDefinitions` | 列出資產定義。 | 全帳本 |
| `FindAssetsByAccountId` | 列出帳戶持有的資產。 | 查詢對象 |
| `FindAssetById` | 依 `AssetId` 尋找單一資產餘額。 | 查詢對象（持有者） |
| `FindAssetDefinitionById` | 依 ID 尋找單一資產定義。 | 任何帳戶 |
| `FindAssetDefinitionDirectHome` | 尋找直接擁有資產定義的資料空間。 | 任何帳戶 |
| `FindNfts` | 列出 NFT。 | 全帳本 |
| `FindNftById` | 依 ID 尋找單一 NFT。 | 全帳本 |
| `FindNftsByAccountId` | 列出帳戶擁有的 NFT。 | 查詢對象 |
| `FindNftSaleOfferById` | 尋找單一 NFT 出售要約。 | 全帳本 |
| `FindRwas` | 列出已註冊的真實世界資產批次。 | 全帳本 |

這些查詢讀取資產擁有者可附加至定義的身分記錄與機構記錄：

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | 列出資產針對個人的各項政策，或選取其中一項。 | 定義擁有者 |
| `FindAssetUidEnrollmentV1` | 顯示資產是否要求每位持有者都完成加入程序。 | 定義擁有者 |
| `FindAssetFiContextV1` | 回傳資產的金融機構情境。 | 定義擁有者 |
| `FindAssetFiLinkV1` | 回傳錢包針對某資產所連結的機構。 | 定義擁有者或該錢包 |
| `FindAssetFiTransferReceiptV1` | 尋找單一機構移轉收據。 | 定義擁有者或該錢包 |

## 金融工具 {#financial-instruments}

建立這些記錄的指令，請參閱[金融工具](/zh-hant/blockchain/financial-instruments.md)。

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindBonds` | 列出債券。 | 全帳本 |
| `FindBondById` | 尋找單一債券。 | 全帳本 |
| `FindRepoAgreements` | 列出附買回協議。 | 全帳本 |
| `FindSettlementReceiptById` | 尋找單一已完成結算的收據。 | 查詢對象（結算 ID 中的帳戶） |
| `FindFxCorridorPolicyRegistry` | 回傳所有 FX 走廊政策。 | 全帳本 |
| `FindFxCorridorPolicyById` | 尋找單一 FX 走廊政策。 | 全帳本 |

## 託管與證明記錄 {#escrow-and-proof-records}

託管查詢檢視由[原生資產託管 ISI](/zh-hant/blockchain/escrow.md) 建立的記錄，包括市集託管、通用資產鎖定與條件式託管。

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindAssetEscrows` | 列出資產託管記錄。 | 全帳本 |
| `FindAssetEscrowById` | 依 ID 尋找單一資產託管。 | 全帳本 |
| `FindAssetEscrowsBySeller` | 依賣方列出資產託管。 | 查詢對象（賣方） |
| `FindAssetEscrowsByBuyer` | 依買方列出資產託管。 | 查詢對象（買方） |
| `FindAssetEscrowsByStatus` | 依狀態列出資產託管。 | 全帳本 |
| `FindAssetEscrowsByAssetDefinitionV1` | 列出單一資產定義的所有託管。 | 定義擁有者 |
| `FindProofRecordById` | 依 ID 尋找單一證明記錄。 | 全帳本 |
| `FindProofRecords` | 列出證明記錄。 | 全帳本 |
| `FindProofRecordsByBackend` | 列出某個證明後端的證明記錄。 | 全帳本 |
| `FindProofRecordsByStatus` | 依狀態列出證明記錄。 | 全帳本 |
| `FindExecutionProofVerificationById` | 尋找單一已驗證執行證明的收據。 | 任何帳戶 |

## Nexus、資料可用性與套件 {#nexus-data-availability-and-packages}

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | 列出費用贊助方案。 | 全帳本 |
| `FindFeeSponsorProgramIds` | 列出費用贊助方案 ID。 | 全帳本 |
| `FindFeeSponsorProgramById` | 尋找單一費用贊助方案。 | 查詢對象（贊助者） |
| `FindFeeSponsorProgramsBySponsor` | 列出單一贊助者的方案。 | 查詢對象（贊助者） |
| `FindDataspaceNameOwnerById` | 解析資料空間名稱的擁有者。 | 任何帳戶 |
| `FindDaPinIntentByTicket` | 依票證尋找資料可用性釘選意圖。 | 全帳本 |
| `FindDaPinIntentByManifest` | 依資訊清單參照尋找釘選意圖。 | 全帳本 |
| `FindDaPinIntentByAlias` | 依別名尋找釘選意圖。 | 全帳本 |
| `FindDaPinIntentByLaneEpochSequence` | 依通道、紀元與序號尋找釘選意圖。 | 全帳本 |
| `FindMusubiExactPackageV1` | 讀取單一確切的套件記錄及其目前的修訂版。 | 任何帳戶 |
| `FindMusubiExactReleaseV1` | 讀取單一確切的發行版本快照。 | 任何帳戶 |
| `FindMusubiProviderBundleAttestationV1` | 讀取單一提供者的封存檔案包鑑證。 | 任何帳戶 |
| `FindMusubiResolverIndexV1` | 分頁讀取已最終確認的解析器索引。 | 任何帳戶 |
| `FindMusubiVersionsV1` | 分頁讀取單一套件已最終確認的版本。 | 任何帳戶 |
| `FindMusubiMaintainersV1` | 分頁讀取已接受的維護者與待處理的邀請。 | 任何帳戶 |
| `FindMusubiArchiveLocationsV1` | 分頁讀取單一封存已最終確認的 SoraFS 位置。 | 任何帳戶 |
| `FindMusubiArchiveRetentionV1` | 分頁讀取封存保留記錄。 | 任何帳戶 |
| `FindMusubiAliasV1` | 讀取全域別名目前的目標與修訂版。 | 任何帳戶 |
| `FindMusubiAliasHistoryV1` | 分頁讀取全域別名不可變的目標變更歷史。 | 任何帳戶 |
| `FindMusubiOrderedPrefixV1` | 分頁讀取單一有序結構前綴之下的套件。 | 任何帳戶 |

## 預言機與社群繫結 {#oracles-and-social-bindings}

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindOracleFeeds` | 列出預言機資料饋送。 | 任何帳戶 |
| `FindOracleFeedById` | 尋找單一預言機資料饋送。 | 任何帳戶 |
| `FindOracleHistoryByFeedId` | 列出資料饋送所保留的歷史。 | 全帳本 |
| `FindOracleProviderStatsByFeedId` | 列出資料饋送的提供者統計資料。 | 全帳本 |
| `FindOracleProviderStatsByKey` | 尋找單一提供者對單一資料饋送的統計資料。 | 全帳本 |
| `FindOracleDisputes` | 列出預言機爭議。 | 全帳本 |
| `FindOracleDisputesByFeedId` | 列出資料饋送的爭議。 | 全帳本 |
| `FindOracleDisputeById` | 尋找單一爭議。 | 全帳本 |
| `FindOracleChanges` | 列出提議的資料饋送變更。 | 全帳本 |
| `FindOracleChangeById` | 尋找單一提議的資料饋送變更。 | 全帳本 |
| `FindDefiOracleAttestationsByKey` | 列出某個網域與主體的 DeFi 預言機鑑證。 | 全帳本 |
| `FindLatestDefiOracleAttestation` | 尋找某個網域與主體的最新 DeFi 預言機鑑證。 | 全帳本 |
| `FindTwitterBindingByHash` | 依雜湊解析 Twitter 繫結。 | 全帳本 |
| `FindTwitterBindingsByUaid` | 列出通用帳戶的 Twitter 繫結。 | 全帳本 |

## 觸發器、合約、交易與區塊 {#triggers-contracts-transactions-and-blocks}

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindActiveTriggerIds` | 列出作用中觸發器的 ID。 | 全帳本 |
| `FindTriggers` | 列出觸發器。 | 全帳本 |
| `FindTriggerById` | 依 ID 尋找單一觸發器。 | 全帳本 |
| `FindContractManifestByArtifactId` | 依資料空間與程式碼雜湊尋找智慧合約資訊清單。 | 任何帳戶 |
| `FindGameSessionById` | 尋找單一遊戲工作階段。 | 任何帳戶 |
| `FindReplayGameSessionById` | 尋找單一重放遊戲工作階段及其已簽署的輸入。 | 任何帳戶 |
| `FindTransactions` | 列出已提交的交易。 | 全帳本；若篩選條件選取一個確切的授權主體，則為查詢對象 |
| `FindBlocks` | 列出區塊。 | 全帳本 |
| `FindBlockHeaders` | 列出區塊標頭。 | 全帳本 |

## SoraFS {#sorafs}

SoraFS 查詢讀取帳本所保存的儲存記錄。

| 查詢 | 用途 | 存取權 |
| --- | --- | --- |
| `FindSorafsProviderOwner` | 解析 SoraFS 提供者的擁有者。 | 任何帳戶 |
| `FindSorafsPinManifest`、`FindSorafsPinManifests` | 讀取單一釘選資訊清單，或分頁讀取多份清單。 | 任何帳戶 |
| `FindSorafsOrderbookPolicy`、`FindSorafsOrderbookStatus` | 讀取儲存訂單簿的政策與計數器。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`、`FindSorafsOrderbookOrders` | 讀取訂單。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | 讀取訂單的取消記錄。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`、`FindSorafsOrderbookTrades` | 讀取成交記錄。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`、`FindSorafsOrderbookReceipts` | 讀取結算收據。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`、`FindSorafsOrderbookChannels` | 讀取結算頻道。 | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | 分頁讀取訂單簿事件。 | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | 讀取儲備與租金政策。 | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`、`FindSorafsReserveProviders` | 讀取提供者儲備帳戶。 | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`、`FindSorafsReserveMovements` | 讀取儲備異動。 | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`、`FindSorafsReserveAppeals` | 讀取儲備申訴。 | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | 分頁讀取儲備事件。 | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`、`FindSorafsRepairTasks` | 讀取修復工作。 | 任何帳戶 |
| `FindSorafsRepairStatus`、`FindSorafsRepairEvents` | 讀取修復計數器與事件。 | 任何帳戶 |
| `FindSorafsProofOutcome`、`FindSorafsProofOutcomeEvents` | 讀取儲存證明的結果。 | 任何帳戶 |
| `FindSorafsPopIssuerPolicy`、`FindSorafsPopRegistryStatus` | 讀取 PoP 發行者政策與登錄庫計數器。 | 任何帳戶 |
| `FindSorafsPopCredentialCommitmentByDigest`、`FindSorafsPopCommitmentRootByVersion` | 讀取 PoP 認證資訊的承諾。 | 任何帳戶 |
| `FindSorafsPopRevocationPublicationByVersion`、`FindSorafsPopRevocationByNonceCommitment` | 讀取 PoP 撤銷記錄。 | 任何帳戶 |
| `FindSorafsPopAuditDigestBySequence` | 讀取單一 PoP 稽核項目。 | 任何帳戶 |
| `FindSorafsCitizenBondBySerialCommitment`、`FindSorafsCitizenBondSnapshot` | 讀取公民保證金的承諾。 | 全帳本 |
| `FindSorafsReputationJournalAuthorityPolicy` | 讀取信譽記錄者政策。 | `CanManageSorafsReputationJournalPolicy`、`CanRecordSorafsReputationJournal` 或 `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`、`FindSorafsReputationJournalEvents` | 讀取信譽項目。 | 任何帳戶 |
| `FindSorafsModerationPolicy`、`FindSorafsModerationStatus` | 讀取內容審核的政策與計數器。 | 任何帳戶 |
| `FindSorafsModerationAppeal`、`FindSorafsModerationCase` | 讀取單一申訴或案件。 | 任何帳戶 |
| `FindSorafsModerationCommit`、`FindSorafsModerationReveal` | 讀取陪審員的承諾值或揭露內容。 | 任何帳戶 |
| `FindSorafsModerationChallenge`、`FindSorafsModerationOutcome` | 讀取質疑或結果。 | 任何帳戶 |
| `FindSorafsModerationNoShow`、`FindSorafsModerationEvents` | 讀取缺席懲罰與事件。 | 任何帳戶 |
| `FindSorafsModerationJurorEligibility` | 讀取陪審員的資格。 | 該陪審員，或 `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | 讀取完整的內容審核快照。 | `CanManageSorafsModeration` |

## 篩選與分頁 {#filtering-and-pagination}

可迭代查詢可以提供述詞與選取器支援。請使用 SDK 中該查詢專屬的具型別篩選條件，使篩選輸入與查詢輸出型別相符。對於大型結果集，請使用游標與數量限制等查詢參數，而不要一次擷取所有列。

| 參數 | 意義 |
| --- | --- |
| `limit`、`offset` | 總共要回傳的資料列數，以及要先略過的資料列數。 |
| `fetch_size` | 單一批次要回傳的資料列數。預設值為 100，上限為 10,000。 |
| `sort_by_metadata_key`、`order` | 依中繼資料鍵將資料列遞增或遞減排序。 |

若仍有其餘資料列，回應會帶有游標。將該游標傳送至同一個 Torii 端點，並由同一個帳戶簽署，即可讀取下一個批次。
