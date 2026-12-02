---
translation_locale: zh-hant
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# 查詢 {#queries}

Iroha 查詢可讀取分類帳狀態而不加以變更。目前的資料模型公開兩種主要查詢形式：

- **單一查詢**：傳回一個物件或單一值
- **可迭代查詢**：回傳由完整條目組成的批次

請使用 SDK 的強型別建構器或 CLI，不要手動組裝查詢封套。下列名稱是 `iroha_data_model::query` 目前公開的查詢型別。

對於應用中的清單，請使用 [Torii 集合查詢](/zh-hant/cookbook/query-ledger-state.md)，它們提供篩選、排序、欄位選擇、聚合和游標分頁。已簽名的 `POST /v1/query` 接受單項查詢以及十種可迭代查詢的起始請求。`FindPeers`、`FindAssetFiTransferReceiptV1`、`FindAssetFiContextV1` 和 `FindAssetEscrowsByAssetDefinitionV1` 要求使用臨時游標模式，該模式只回傳第一批結果，不提供續接。`FindAccountIds`、`FindTriggers`、`FindActiveTriggerIds`、`FindAssetUidPoliciesV1`、`FindAssetUidEnrollmentV1` 和 `FindAssetFiLinkV1` 還接受儲存游標。這十種查詢都要求使用全匹配謂詞、有界計數和零偏移量，且不按中繼資料排序。對於其他任何可迭代查詢形式，Torii 都會以 HTTP 400 `query_validation_failed` 拒絕，並回傳一條以 `signed_query_shape_not_admitted` 開頭的訊息，其中會指明該查詢並列出集合端點。下方目錄還涵蓋鏈上執行所使用的查詢；某個查詢出現在此處，並不意味著已簽名的 `/v1/query` 接受它。

## 執行階段與組態 {#runtime-and-configuration}

| 查詢 | 用途 |
| --- | --- |
| `FindAbiVersion` | 傳回執行器 ABI 版本。 |
| `FindExecutorDataModel` | 傳回執行器的資料模型描述。 |
| `FindParameters` | 傳回鏈上執行器組態引數。 |

## 帳戶與許可權 {#accounts-and-permissions}

| 查詢 | 用途 |
| --- | --- |
| `FindAccountById` | 依規範帳戶 ID（不含網域）尋找單一帳戶。 |
| `FindAccountByAlias` | 將帳戶別名解析為帳戶。 |
| `FindAccounts` | 列出已註冊帳戶。 |
| `FindAccountIds` | 列出已註冊帳戶 IDs。 |
| `FindAccountsWithAsset` | 列出持有指定資產定義之資產的帳戶。 |
| `FindAliasesByAccountId` | 列出繫結至帳戶的別名。 |
| `FindAccountRecoveryPolicyByAlias` | 尋找某別名的復原政策。 |
| `FindAccountRecoveryRequestByAlias` | 尋找某別名的復原請求。 |
| `FindRoles` | 列出角色。 |
| `FindRoleIds` | 列出角色 IDs。 |
| `FindRolesByAccountId` | 列出授予某帳戶的角色。 |
| `FindPermissionsByAccountId` | 列出授予某帳戶的許可權。 |

## 網域與對等節點 {#domains-and-peers}

| 查詢 | 用途 |
| --- | --- |
| `FindDomainById` | 依 `DomainId` 尋找單一網域。 |
| `FindDomains` | 列出已註冊網域。 |
| `FindDomainsByAccountId` | 列出某帳戶擁有的網域。 |
| `FindDomainEndorsements` | 列出網域背書記錄。 |
| `FindDomainEndorsementPolicy` | 傳回網域背書政策。 |
| `FindDomainCommittee` | 傳回網域委員會。 |
| `FindPeers` | 列出分類帳已知的可信任對等節點。 |

## 資產、NFTs 與 RWAs {#assets-nfts-and-rwas}

| 查詢 | 用途 |
| --- | --- |
| `FindAssets` | 列出資產餘額。 |
| `FindAssetDefinitions` | 列出資產定義。 |
| `FindAssetsByAccountId` | 列出某帳戶持有的資產。 |
| `FindAssetById` | 依 `AssetId` 尋找單一資產餘額。 |
| `FindAssetDefinitionById` | 依 ID 尋找單一資產定義。 |
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | 列出某個資產定義的 UID 政策，可依 UID 篩選。只有該資產定義的擁有者可以讀取這些政策。 |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | 向資產定義的擁有者顯示是否已對所有持有者啟用強制 UID 登記。 |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | 讀取金融機構的資格、該機構對不透明參照提供的證明，以及錢包目前的連結。 |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | 依資產定義、資產實例、來源錢包、執行呼叫的雜湊值及移轉在執行記錄中的索引，查找不可變更的移轉收據。 |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | 指定預期的資產實例及 UID，讀取與特定連結核准或移轉相關的金融機構目前的情境資料。 |
| `FindNfts` | 列出 NFTs。 |
| `FindNftsByAccountId` | 列出某帳戶擁有的 NFTs。 |
| `FindRwas` | 列出已註冊的實體資產批次。 |

## 託管與證明記錄 {#escrow-and-proof-records}

託管查詢會檢查[原生資產託管 ISIs](/zh-hant/blockchain/escrow.md)所建立的記錄，包括市集託管、通用資產鎖定及條件式託管。

| 查詢 | 用途 |
| --- | --- |
| `FindAssetEscrows` | 列出資產託管記錄。 |
| `FindAssetEscrowById` | 依 ID 尋找單一資產託管。 |
| `FindAssetEscrowsBySeller` | 依賣方列出資產託管。 |
| `FindAssetEscrowsByBuyer` | 依買方列出資產託管。 |
| `FindAssetEscrowsByStatus` | 依狀態列出資產託管。 |
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | 讀取單一資產實例已初始化的託管範圍及其中所有記錄，即使記錄數為零亦然。 |
| `FindProofRecordById` | 依 ID 尋找單一證明記錄。 |
| `FindProofRecords` | 列出證明記錄。 |
| `FindProofRecordsByBackend` | 列出某證明後端的證明記錄。 |
| `FindProofRecordsByStatus` | 依狀態列出證明記錄。 |

## SORA Nexus、資料可用性與套件 {#nexus-data-availability-and-packages}

| 查詢 | 用途 |
| --- | --- |
| `FindRepoAgreements` | 列出儲存在鏈上的附買回與附賣回協議。 |
| `FindTwitterBindingByHash` | 依雜湊解析 Twitter 繫結。 |
| `FindDaPinIntentByTicket` | 依票證尋找資料可用性釘選意圖。 |
| `FindDaPinIntentByManifest` | 依資訊清單參照尋找釘選意圖。 |
| `FindDaPinIntentByAlias` | 依別名尋找釘選意圖。 |
| `FindDaPinIntentByLaneEpochSequence` | 依通道、時期及序號尋找釘選意圖。 |
| `FindSorafsProviderOwner` | 解析 SoraFS 提供者的擁有者。 |
| `FindDataspaceNameOwnerById` | 解析資料空間別名目前有效的 SNS 擁有者。 |
|`FindMusubiExactPackageV1`|閱讀一個精確的包裝記錄及其當前修訂.|
|`FindMusubiExactReleaseV1`|閱讀一個準確的釋放快照.|
|`FindMusubiProviderBundleAttestationV1`|閱讀一個供應商的檔案包證書.|
|`FindMusubiResolverIndexV1`|頁面已完成的解決器索引.|
|`FindMusubiVersionsV1`|頁面為一個包完成版本. |
|`FindMusubiMaintainersV1`|頁面接受了維護人員和等待的邀請.|
|`FindMusubiArchiveLocationsV1`|頁面最終確定了一個檔案的 SoraFS 位置.|
|`FindMusubiArchiveRetentionV1`|頁面檔案儲存記錄.|
|`FindMusubiAliasV1`|閱讀當前目標和全球名的修改.|
|`FindMusubiAliasHistoryV1`|頁面是全球名的不可改變的重定目標歷史.|
|`FindMusubiOrderedPrefixV1`|在一個順序結構前下列頁面包. |

## 觸發器、合約、交易與區塊 {#triggers-contracts-transactions-and-blocks}

| 查詢 | 用途 |
| --- | --- |
| `FindActiveTriggerIds` | 列出作用中的觸發器 IDs。 |
| `FindTriggers` | 列出觸發器。 |
| `FindTriggerById` | 依 ID 尋找單一觸發器。 |
| `FindContractManifestByArtifactId` | 依資料空間產物 ID 尋找智慧合約資訊清單。 |
| `FindTransactions` | 列出已完成共識提交的交易。 |
| `FindBlocks` | 列出區塊。 |
| `FindBlockHeaders` | 列出區塊標頭。 |

## 篩選與分頁 {#filtering-and-pagination}

使用集合 SDK 建構器或 CLI `list` 命令來篩選、排序、選擇欄位並跟隨清單游標。已簽名的可迭代查詢回傳完整條目：其選擇器只有一種不含資料的佈局，並且從不進行投影。JSON 編寫封裝會拒絕未知參數，包括 `ids_projection`、`lane_id` 和 `dsid`。儲存游標僅存在於處理首個請求的 Torii 程序中，因此請將每個續接請求傳送到同一實例，直到不再回傳游標；重啟或故障轉移之後，請重新開始查詢。
