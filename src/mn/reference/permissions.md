---
translation_locale: mn
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Зөвшөөрлийн токен {#permission-tokens}

Зөвшөөрлийн токен нь дансны хийж болох нэг үйлдлийг, ихэвчлэн мөн түүний хамаарах яг тодорхой объектыг нэрлэнэ. Энэ хуудсанд гүйцэтгэгчийн өгөгдлийн загвар дахь бүх төрлийн токен, тус бүрд шаардлагатай агуулга, хэн олгож болохыг жагсаав. Үүрэг, зөвшөөрлийн үндсэн ойлголтыг [Зөвшөөрөл](/mn/blockchain/permissions.md) хуудаснаас үзнэ үү.

Зөвшөөрлийн шалгалтыг гүйцэтгэгч хэрэгжүүлнэ. Энэ хуудасны дүрмүүд анхдагч гүйцэтгэгчийг тайлбарлана. Өөрийн гүйцэтгэгч суулгасан сүлжээ өөр дүрэм хэрэглэж болно.

## Токены формат {#token-format}

Токен бол `name`, `payload` бүхий JSON объект юм. Агуулга нь токен хамаарах объектыг нэрлэнэ:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

Талбаргүй токены агуулга `null` байна:

```json
{ "name": "CanSetParameters", "payload": null }
```

Доорх хүснэгтүүдийн агуулгын баганад зураас нь `null` гэсэн утгатай. Токены нэр, агуулгыг яг таг тулгана. Сүлжээ танигдаагүй нэртэй олголтоос татгалзана.

## Анхдагч токенууд {#default-tokens}

### Пир, параметр, үүрэг, гүйцэтгэгч {#peers-parameters-roles-and-executor}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanManagePeers` | — | Пирийг бүртгэх эсвэл бүртгэлээс хасах. |
| `CanSetParameters` | — | Гинжин дэх тохиргооны параметрийг тогтоох. |
| `CanSetHijiriParameters` | — | Hijiri хураамжийн бодлого болон дансны эрсдэлийн бичлэгийг шинэчлэх. Эдгээр бичлэгийг хураамжийн ямар ч тооцоололд ашигладаггүй. |
| `CanManageRoles` | — | Үүргийг бүртгэх, бүртгэлээс хасах, олгох эсвэл хүчингүй болгох. |
| `CanUpgradeExecutor` | — | Рантаймын гүйцэтгэгчийг шинэчлэх. |

### Домэйн {#domains}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanRegisterDomain` | — | Домэйн бүртгэх. |
| `CanUnregisterDomain` | `domain` | Домэйныг бүртгэлээс хасах. |
| `CanModifyDomainMetadata` | `domain` | Домэйны метадатаг өөрчлөх. |

### Данс ба алиас {#accounts-and-aliases}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Домэйн дотор данс бүртгэх. |
| `CanUnregisterAccount` | `account` | Дансыг бүртгэлээс хасах. |
| `CanModifyAccountMetadata` | `account` | Дансны метадатаг өөрчлөх. |
| `CanReplaceAccountController` | `account` | Дансны хянагчийг солих. |
| `CanManageAccountAlias` | `scope` | Тухайн хүрээнд дансны алиас бүртгэх, холбох эсвэл шинэчлэх. |
| `CanResolveAccountAlias` | `scope` | Тухайн хүрээнд дансны алиасыг тодорхойлох. |
| `CanDelegateAccountAliasResolution` | `scope` | Тухайн хүрээнд алиас тодорхойлох эрхийг олгох эсвэл хүчингүй болгох. |

`scope` нь нэг алиас, нэг домэйн эсвэл нэг өгөгдлийн орон зайн үндсэн түвшний алиасуудыг сонгоно. Гурван төрөл бие даасан: домэйнд хандах эрх нь түүний өгөгдлийн орон зайд хандах эрхийг агуулахгүй.

### Хөрөнгө {#assets}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Хөрөнгийн тодорхойлолтыг бүртгэлээс хасах. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Хөрөнгийн тодорхойлолтын метадатаг өөрчлөх. |
| `CanManageAssetDefinitionAlias` | `scope` | Тухайн хүрээнд хөрөнгийн тодорхойлолтын алиасыг бүртгэх, холбох, арилгах эсвэл солих. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Хөрөнгийн тодорхойлолтын нууцлалтай байдлын бодлого, шалгагчийн үүргийг удирдах. |
| `CanManageKagemushaWallet` | `asset_definition` | Гарын үсэг зурагчийн дансыг KAGEMUSHA тогтолцооны нөөц болгон бүртгэх. |
| `CanMintAssetWithDefinition` | `asset_definition` | Заасан тодорхойлолтын хөрөнгийг шинээр гаргах. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Нэг тодорхойлолтын хөрөнгийг яг нэг дансанд шинээр гаргах. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Заасан тодорхойлолтын хөрөнгийг эргэлтээс устгах. |
| `CanBurnAsset` | `asset` | Хөрөнгийн заасан үлдэгдлийг эргэлтээс устгах. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Заасан тодорхойлолтын хөрөнгийг шилжүүлэх. |
| `CanTransferAsset` | `asset` | Хөрөнгийн заасан үлдэгдлийг шилжүүлэх. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Заасан тодорхойлолтын үлдэгдлүүдийн метадатаг өөрчлөх. |
| `CanModifyAssetMetadata` | `asset` | Хөрөнгийн заасан үлдэгдлийн метадатаг өөрчлөх. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Нэг данс, хөрөнгийн орох, гарах шилжүүлгийг нээх эсвэл хаах. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Тухайн домэйн, өгөгдлийн орон зайд алиастай дансдад шилжүүлгийн өдрийн хязгаар тогтоох. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Нэг дансны эзэмшиж болох хамгийн их үлдэгдлийг тогтоох. |

Сүүлийн гурван токеныг [Хөрөнгийн шилжүүлгийн хяналт](/mn/blockchain/financial-instruments.md#asset-transfer-controls) хэсгээс үзнэ үү.

### NFT {#nfts}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Домэйнд NFT бүртгэх. |
| `CanUnregisterNft` | `nft` | NFT-г бүртгэлээс хасах. |
| `CanTransferNft` | `nft` | NFT шилжүүлэх. |
| `CanModifyNftMetadata` | `nft` | NFT-ийн метадатаг өөрчлөх. |

### Эскроу ба тооцоо {#escrow-and-settlement}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Маргаантай хөрөнгийн эскроуг шийдвэрлэх. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Яг нэг тооцоонд зориулж нэг үлдэгдлээс хасах. |
| `CanPrepareAmx` | `approval` | Өгөгдлийн орон зай хоорондын шилжүүлэгт зориулж яг нэг хасалтыг бэлтгэх. |
| `CanManageFxCorridors` | — | FX төлбөрийн чиглэлийн засаглалыг бусдад шилжүүлэх. |
| `CanSetFxCorridorPolicy` | `policy_id` | FX төлбөрийн нэг чиглэлийн бодлогын дараагийн хувилбарыг нийтлэх. |

### Триггер {#triggers}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Өөр дансны нэрээр ажилладаг триггер бүртгэх. |
| `CanRegisterGlobalDataTrigger` | `authority` | Эрх бүхий данс нь эзэмшдэггүй объектуудыг ажигладаг өгөгдлийн триггер бүртгэх. |
| `CanExecuteTrigger` | `trigger` | Триггерийг ажиллуулах. |
| `CanUnregisterTrigger` | `trigger` | Триггерийг бүртгэлээс хасах. |
| `CanModifyTrigger` | `trigger` | Триггерийн үлдсэн давталтын тоог өөрчлөх. |
| `CanModifyTriggerMetadata` | `trigger` | Триггерийн метадатаг өөрчлөх. |

### Ухаалаг гэрээ {#smart-contracts}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Ашиглагдаагүй гэрээний байткодыг устгах, амьдралын мөчлөгийн дэгээний эрхийг шилжүүлэх. |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode`-ийг олгох эсвэл хүчингүй болгох. |
| `CanUseContractPermission` | `contract`, `permission` | Байршуулсан нэг гэрээний зарласан зөвшөөрлийг ашиглах. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Байршуулсан нэг гэрээний амьдралын мөчлөгийн нэг дэгээг ажиллуулах. |

Гэрээний код бүртгэхэд токен шаардлагагүй. Бүртгэлтэй аль ч данс шалгагдсан артефактыг бүртгэж, төлбөрийг нь төлж болно.

### Бүртгэлийн өгөгдлийг унших {#reading-ledger-data}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Дансны жагсаалт, үлдэгдэл, гүйлгээ, блок зэрэг бүртгэлийн бүх төлөвийг унших. |
| `CanReadAccountData` | `account` | Нэг дансны нууц өгөгдлийг унших. |
| `CanReadRestrictedDataspace` | `dataspace` | Нэг өгөгдлийн орон зайн нийтэд нээлттэй бус өгөгдлийг унших. |
| `CanReadCertifiedOriginals` | — | Гэрчилгээжсэн ресурсын нэр болон эрх бүхий дансны эх бичлэгүүдийг бүрэн эхээр нь унших. |
| `CanReadStateRow` | `table`, `key_hex` | Глобал төлөвийн яг нэг мөрийг унших. |
| `CanReadStateScope` | `scope` | Засаглалаар тогтоосон нэг хүрээн дэх төлөвийн мөрүүдийг унших. |

Аль лавлах хүсэлтэд эдгээр токен хэрэгтэйг [Лавлах хүсэлт](/mn/reference/queries.md#who-can-run-a-query) хуудсанд жагсаасан.

### Засаглал {#governance}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Гэрээний байршуулалт санал болгох. |
| `CanProposeRuntimeChangeSet` | — | Рантаймын өөрчлөлтийн багцыг төлөвлөх эсвэл цуцлахыг Парламентад санал болгох. |
| `CanProposeSccpRouteGovernance` | — | SCCP засаглалын саналын төслийг Парламентад илгээх. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Санал асуулгад саналын хуудас илгээх. |
| `CanEnactGovernance` | — | Батлагдсан санал асуулгын шийдвэрийг хүчин төгөлдөр болгох. |
| `CanManageParliament` | — | Парламентын параметр, гишүүнчлэлийг удирдах. |
| `CanSlashGovernanceLock` | `referendum_id` | Санал асуулгын засаглалын барьцааны түгжээг шийтгэл болгож хасах. |
| `CanRestituteGovernanceLock` | `referendum_id` | Шийтгэлээр хассан засаглалын барьцааны түгжээг давж заалдсаны дараа буцаах. |
| `CanManageVerifyingKeys` | — | Шалгах түлхүүрүүдийг бүртгэх, солих. |
| `CanManageConsensusKeys` | — | Зөвшилцлийн түлхүүр болон дэмжлэгийн хороодыг удирдах. |
| `CanManageConfidentialParams` | — | Нууцлалтай параметрүүдийг нийтлэх, тэдгээрийн амьдралын мөчлөгийн төлөвийг өөрчлөх. |
| `CanPublishContentBundle` | — | Генезисийн дараа контентын багц нийтлэх. |

### Өгөгдлийн орон зай ба хураамжийн спонсор {#dataspaces-and-fee-sponsors}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Өгөгдлийн орон зайн чадамжийн манифест нийтлэх. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Бүх нийтийн нэг дансны манифестыг нийтлэх, солих, хүчингүй болгох эсвэл хугацааг нь дуусгах. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Нэг домэйнд алиастай дансдын манифестыг удирдах. |
| `CanManageFeeSponsorProgram` | `sponsor` | Нэг спонсорын хураамжийн спонсорын программуудыг удирдах. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Спонсорын нэг программд хүртэгчийг элсүүлэх эсвэл хасах. |

### Soracloud {#soracloud}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanManageSoracloud` | — | Soracloud үйлчилгээг удирдах. |
| `CanGovernSoracloudFhe` | — | Soracloud-ийн шифрлэсэн тооцооллын бодлогыг удирдах. |

### SoraFS {#sorafs}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Манифестын алиасыг холбох эсвэл шинэчлэх. |
| `CanDeclareSorafsCapacity` | — | Нийлүүлэгчийн хадгалах багтаамжийг мэдүүлэх. |
| `CanSubmitSorafsTelemetry` | — | Нийлүүлэгчийн багтаамжийн телеметр илгээх. |
| `CanFileSorafsCapacityDispute` | — | Багтаамжийн маргаан үүсгэх. |
| `CanResolveSorafsCapacityDispute` | — | Багтаамжийн маргааны эцсийн шийдвэрийг бүртгэх. |
| `CanIssueSorafsReplicationOrder` | — | Хуулбарлах даалгавар гаргах. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Нэг нийлүүлэгчийн хуулбарлах ажлыг дуусгах. |
| `CanSetSorafsPricing` | — | Үнийн хуваарь тогтоох. |
| `CanSetSorafsReservePolicy` | — | Нөөц болон түрээсийн төлбөрийн бүртгэлийг удирдах. |
| `CanUpsertSorafsProviderCredit` | — | Нийлүүлэгчийн кредитийн бичлэгийг үүсгэх эсвэл шинэчлэх. |
| `CanOperateSorafsRepair` | `provider_id` | Нэг нийлүүлэгчийн засварын даалгавруудыг гүйцэтгэх. |
| `CanManageSorafsModeration` | — | Модерацийн санал хураалтыг тохируулах, нээх, шийдвэрлэх, эцэслэх. |
| `CanManageSorafsPopRegistry` | — | PoP гаргагчийн бодлогыг идэвхжүүлэх эсвэл солих. |
| `CanOperateSorafsPopIssuer` | — | PoP танилтын мэдээлэл болон хүчингүй болголтын төлөвийг нийтлэх. |
| `CanManageSorafsProofOutcomePolicy` | — | Хадгалалтын нотолгоог шалгах түлхүүрүүдийг идэвхжүүлэх эсвэл солих. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Нэг нийлүүлэгчийн нотолгооны үр дүнг бүртгэх. |
| `CanManageSorafsReputationJournalPolicy` | — | Нэр хүнд бүртгэгчийн бодлогыг идэвхжүүлэх эсвэл солих. |
| `CanRecordSorafsReputationJournal` | — | Нэр хүндийн бичлэг илгээх. |
| `CanManageSorafsStreamTokenGateway` | — | Урсгалын токены гарцын бодлого, операторуудыг удирдах. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Урсгалын токены нэг гарцыг ажиллуулах. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Урсгалын токены нэг гарцыг ажиглагчаар шалгах. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Урсгалын токены түлхүүрийн хадгалалтыг тохируулах, элсүүлэх эсвэл хүчингүй болгох. |
| `CanOperateSorafsStreamToken` | `provider_id` | Урсгалын токены үйлдлийг нөөцлөх, гүйцээх эсвэл хугацааг нь дуусгах. |
| `CanCheckSorafsStreamToken` | `provider_id` | Урсгалын токены үйлдлийг ажиглагчаар шалгах. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Ашиглалтад эцэслэн оруулах түлхүүрийн хадгалалтыг тохируулах, элсүүлэх эсвэл хүчингүй болгох. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Ашиглалтад эцэслэн оруулах үйлдлийг нөөцлөх, гүйцээх эсвэл хугацааг нь дуусгах. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Ашиглалтад эцэслэн оруулахад гарын үсэг зурах явцыг ажиглагчаар шалгах. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Гүйлгээний дансны түлхүүрийн хадгалалтыг тохируулах, элсүүлэх эсвэл хүчингүй болгох. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Гүйлгээний дансны түлхүүрийн хадгалалтыг ажиглагчаар шалгах. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Топологийн гарын үсэг зурагчийн түлхүүрийн хадгалалтыг тохируулах, элсүүлэх эсвэл хүчингүй болгох. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Топологийн зөвшөөрлийг нөөцлөх, гүйцээх эсвэл хугацааг нь дуусгах. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Топологийн зөвшөөрлийг ажиглагчаар шалгах. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Хувилбарын манифестын түлхүүрийн хадгалалтыг тохируулах, элсүүлэх эсвэл хүчингүй болгох. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Хувилбарын манифестын үйлдлийг нөөцлөх, гүйцээх эсвэл хугацааг нь дуусгах. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Хувилбарын манифестын эрх бүхий дансыг ажиглагчаар шалгах. |

### SoraNet ба оракул {#soranet-and-oracles}

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | VPN-ийн урьдчилсан тооцооллыг хэн гаргаж болохыг сонгох. |
| `CanIssueSoranetVpnQuote` | — | VPN түрээсийн гарын үсэгтэй урьдчилсан тооцоолол гаргах. |
| `CanIngestSoranetPrivacy` | — | SoraNet-ийн нууцлалын үйл явдал эсвэл хуваасан хэсгүүдийг илгээх. |
| `CanRegisterOracleFeed` | — | Оракулын өгөгдлийн урсгал бүртгэх. |
| `CanProposeOracleChange` | — | Оракулын өгөгдлийн урсгалын өөрчлөлт санал болгох. |
| `CanVoteOracleChangeStage` | `stage` | Оракулын өөрчлөлтийн нэг үе шатанд санал өгөх. |
| `CanRollbackOracleChange` | — | Оракулын өөрчлөлтийг буцаах. |
| `CanResolveOracleDispute` | — | Оракулын маргааныг шийдвэрлэх. |
| `CanManageTwitterBindings` | — | Twitter холболтыг бүртгэх эсвэл хүчингүй болгох. |

### NEVO DPN {#nevo-dpn}

Эдгээр токен дансдад NEVO DPN гэрээн дэх үүргийг нь олгоно.

| Зөвшөөрлийн токен | Агуулга | Үйлдэл |
| --- | --- | --- |
| `DpnAdmin` | — | Гэрээнүүдийг удирдах, DPN-ийн бусад токеныг хариуцах. |
| `DpnUser` | — | Аппликейшний хэрэглэгчээр оролцох. |
| `DpnInori` | — | Inori ажлын урсгалыг явуулах. |
| `DpnSettlement` | — | Тооцоонд гарын үсэг зурах. |
| `DpnEprGuard` | — | EPR эх сурвалжийн хамгаалагчаар ажиллах. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Нэг домэйнд алиастай дансдад `DpnUser` олгох. |

## Токеныг хэн олгож болох вэ {#who-can-grant-a-token}

Генезисийн дараа хоёр төрлийн данс токен олгох эсвэл хүчингүй болгож болно:

- **Токенд нэрлэсэн объектын эзэмшигч.** Жишээлбэл, хөрөнгийн тодорхойлолтын эзэмшигч `CanMintAssetWithDefinition`, хөрөнгө эзэмшигч `CanTransferAsset`, домэйны эзэмшигч `CanRegisterNft` олгож болно.
- **Яг ижил токеныг аль хэдийн эзэмшдэг данс.** Тэр данс токеныг цааш дамжуулан олгож болно.

Эзэмшигч нь дараах токенуудыг цааш дамжуулан олгож чадахгүй. Зөвхөн заасан данс тэдгээрийг олгох эсвэл хүчингүй болгож болно:

| Зөвшөөрлийн токен | Хэн олгох |
| --- | --- |
| `CanReadAccountData` | Токенд нэрлэсэн данс. |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData`-тай данс. |
| `CanResolveAccountAlias` | Алиасын хүрээний эзэмшигч, эсвэл тэр хүрээнд `CanDelegateAccountAliasResolution`-той данс. |
| Яг нэг алиасын `CanManageAssetDefinitionAlias` | Алиасын хүрээний эзэмшигч. |
| `CanExecuteSettlement`, `CanPrepareAmx` | Хасалт хийгдэх үлдэгдлийн эзэмшигч. |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors`-той данс. |
| `CanManageFeeSponsorProgram` | Спонсорын данс. |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement`-тэй данс. |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers`-тэй данс. |
| `CanGrantDpnUserForAccountDomain` болон `Dpn` токенууд | `DpnAdmin`-ийг шууд эзэмшдэг данс. |

Зарим хүчтэй токеныг зөвхөн генезис блокт олгох эсвэл хүчингүй болгож болно. Сүлжээ эхлүүлэхээс өмнө тэдгээрийг эзэмших дансдыг төлөвлөнө үү:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Идэвхжүүлэх шаардлагатай токенууд {#tokens-that-need-activation}

Засаглал эдгээр токеныг ашигладаг боломжийг идэвхжүүлэх хүртэл анхдагч гүйцэтгэгч тэдгээрийг хүлээн авахгүй:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger`-ийг Парламент яг нэг дансанд олгоно. Үүрэг түүнийг агуулж болохгүй.

## Эзэмшил {#ownership}

Эзэмшигчээс хамаардаг зөвшөөрлийн токен одоогийн өгөгдлийн загварын ашигладаг каноник объектын ID-г заах ёстой. Жишээ нь дансны зөвшөөрөл домэйнгүй каноник дансны ID-г, домэйны зөвшөөрөл `domain.dataspace` домэйны ID-г, хөрөнгийн зөвшөөрөл хөрөнгийн тодорхойлолтын эсвэл хөрөнгийн каноник ID-г заана.

Гүйлгээ эрхийн алдаагаар амжилтгүй болбол хоёр талыг шалгана уу:

- гүйлгээнд гарын үсэг зурж буй данс нь хүлээж буй каноник данс мөн эсэх
- зөвшөөрлийн токен эсвэл үүргийг зааварт ашигласан яг тэр объектын ID-д олгосон эсэх
