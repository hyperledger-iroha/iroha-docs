---
translation_locale: mn
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Лавлах хүсэлт {#queries}

Iroha-ийн лавлах хүсэлт бүртгэлийн төлөвийг өөрчлөлгүйгээр уншина. Одоогийн өгөгдлийн загвар лавлах хүсэлтийн хоёр үндсэн хэлбэртэй:

- **нэг утгат лавлах хүсэлт**: нэг объект эсвэл нэг утга буцаана
- **давталтын асуулгууд**, тэдгээр нь бүтэн элементүүдийн багцыг буцаана

Лавлах хүсэлтийн бүрхүүлийг гараар бүрдүүлэхийн оронд SDK-ийн төрөлжүүлсэн бүтээгч эсвэл CLI-г ашиглана уу. Доорх нэрс нь `iroha_data_model::query`-д байгаа лавлах хүсэлтийн одоогийн төрлүүд юм.

Аппликейшний жагсаалтад шүүлтүүр, эрэмбэлэлт, сонгосон талбар, агрегат болон курсороор хуудаслалт олгодог [Torii-ийн цуглуулгын асуулгууд](/mn/cookbook/query-ledger-state.md)-ыг ашиглана. Гарын үсэгтэй `POST /v1/query` нь ганц утгат асуулгууд болон давталтын асуулгын арван эхлэлийг хүлээн авна. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` болон `FindAssetEscrowsByAssetDefinitionV1` нь түр курсорын горимыг шаарддаг бөгөөд энэ горим эхний багцыг үргэлжлэлгүйгээр буцаана. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` болон `FindAssetFiLinkV1` нь хадгалагдсан курсорыг мөн хүлээн авна. Арвуулаа бүгдийг таарах предикат, хязгаартай тооллого, тэг шилжилт болон метаөгөгдлөөр эрэмбэлэхгүй байхыг шаардана. Torii бусад бүх давталтын хэлбэрийг HTTP 400 `query_validation_failed` болон `signed_query_shape_not_admitted`-ээр эхэлж, асуулгын нэрийг заасан, цуглуулгын төгсгөлийн цэгүүдийг жагсаасан мессежээр татгалзана. Доорх каталог блокчэйн дээрх гүйцэтгэлд ашигладаг асуулгуудыг мөн хамардаг; энд асуулга байгаа нь гарын үсэгтэй `/v1/query` түүнийг хүлээн авна гэсэн үг биш.

## Лавлах хүсэлтийг хэн ажиллуулж болох вэ {#who-can-run-a-query}

Лавлах хүсэлтэд бүртгэлтэй данс гарын үсэг зурах ба гүйцэтгэгч тэр данс юуг уншиж болохыг шалгана. Хүснэгт бүрийн **Хандалт** баганад анхдагч гүйцэтгэгчтэй үеийн дараах утгуудыг хэрэглэнэ:

| Хандалт | Лавлах хүсэлтийг ажиллуулж чадах данс |
| --- | --- |
| Аль ч данс | Бүртгэлтэй бүх данс. |
| Холбогдох данс | Лавлах хүсэлтэд дурдсан данс, тэр дансны `CanReadAccountData`-тай данс, эсвэл `CanReadAllLedgerData`-тай данс. |
| Бүртгэл даяар | `CanReadAllLedgerData`-тай данс. |

Бусад утга нь шаардлагатай данс эсвэл [зөвшөөрлийн токеныг](/mn/reference/permissions.md) нэрлэнэ. `CanReadAllLedgerData`-г зөвхөн генезис блокт олгож болох тул сүлжээ эхлүүлэхээс өмнө түүнийг эзэмших дансдыг сонгоно уу.

## Рантайм ба тохиргоо {#runtime-and-configuration}

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindAbiVersion` | Гүйцэтгэгчийн ABI хувилбарыг буцаах. | Аль ч данс |
| `FindExecutorDataModel` | Гүйцэтгэгчийн өгөгдлийн загварын тодорхойлолтыг буцаах. | Аль ч данс |
| `FindParameters` | Гүйцэтгэгчийн гинжин дэх тохиргооны параметрүүдийг буцаах. | Аль ч данс |

## Данс ба зөвшөөрөл {#accounts-and-permissions}

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindAccountById` | Дансны каноник ID-аар нэг данс олох. | Холбогдох данс |
| `FindAccountController` | Дансыг удирддаг түлхүүр эсвэл олон гарын үсгийн бодлогыг буцаах. | Холбогдох данс |
| `FindAccountByAlias` | Дансны алиасаар дансыг тодорхойлох. | `CanResolveAccountAlias` |
| `FindAccounts` | Бүртгэлтэй дансдыг жагсаах. | Бүртгэл даяар |
| `FindAccountIds` | Бүртгэлтэй дансдын ID-г жагсаах. | Бүртгэл даяар |
| `FindAccountsWithAsset` | Өгсөн хөрөнгийн тодорхойлолтыг эзэмшдэг дансдыг жагсаах. | Бүртгэл даяар |
| `FindAliasesByAccountId` | Данстай холбосон алиасуудыг жагсаах. | Холбогдох данс, мөн `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Алиасын сэргээлтийн бодлогыг олох. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Алиасын сэргээлтийн хүсэлтийг олох. | `CanResolveAccountAlias` |
| `FindRoles` | Үүргүүдийг жагсаах. | Бүртгэл даяар |
| `FindRoleIds` | Үүргүүдийн ID-г жагсаах. | Бүртгэл даяар |
| `FindRolesByAccountId` | Дансанд олгосон үүргүүдийг жагсаах. | Холбогдох данс |
| `FindPermissionsByAccountId` | Дансанд олгосон зөвшөөрлүүдийг жагсаах. | Холбогдох данс |

## Домэйн ба пир {#domains-and-peers}

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindDomainById` | `DomainId`-аар нэг домэйн олох. | Аль ч данс |
| `FindDomains` | Бүртгэлтэй домэйнуудыг жагсаах. | Аль ч данс |
| `FindDomainsByAccountId` | Дансны эзэмшдэг домэйнуудыг жагсаах. | Холбогдох данс |
| `FindDomainEndorsements` | Домэйны дэмжлэгийн бичлэгүүдийг жагсаах. | Бүртгэл даяар |
| `FindDomainEndorsementPolicy` | Домэйны дэмжлэгийн бодлогыг буцаах. | Аль ч данс |
| `FindDomainCommittee` | Домэйны хороог буцаах. | Аль ч данс |
| `FindPeers` | Бүртгэлд танигдсан итгэмжлэгдсэн пирүүдийг жагсаах. | Бүртгэл даяар |

## Хөрөнгө, NFT, RWA {#assets-nfts-and-rwas}

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindAssets` | Хөрөнгийн үлдэгдлүүдийг жагсаах. | Бүртгэл даяар |
| `FindAssetDefinitions` | Хөрөнгийн тодорхойлолтуудыг жагсаах. | Бүртгэл даяар |
| `FindAssetsByAccountId` | Дансны эзэмшдэг хөрөнгийг жагсаах. | Холбогдох данс |
| `FindAssetById` | `AssetId`-аар хөрөнгийн нэг үлдэгдлийг олох. | Холбогдох данс (эзэмшигч) |
| `FindAssetDefinitionById` | ID-аар хөрөнгийн нэг тодорхойлолтыг олох. | Аль ч данс |
| `FindAssetDefinitionDirectHome` | Хөрөнгийн тодорхойлолтыг шууд эзэмшдэг өгөгдлийн орон зайг олох. | Аль ч данс |
| `FindNfts` | NFT-г жагсаах. | Бүртгэл даяар |
| `FindNftById` | ID-аар нэг NFT олох. | Бүртгэл даяар |
| `FindNftsByAccountId` | Дансны эзэмшдэг NFT-г жагсаах. | Холбогдох данс |
| `FindNftSaleOfferById` | NFT борлуулах нэг саналыг олох. | Бүртгэл даяар |
| `FindRwas` | Бүртгэлтэй бодит ертөнцийн хөрөнгийн лотуудыг жагсаах. | Бүртгэл даяар |

Эдгээр лавлах хүсэлт нь хөрөнгийн эзэмшигч тодорхойлолтод хавсаргаж болох хүний болон байгууллагын бичлэгүүдийг уншина:

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Хөрөнгийн хүн тус бүрд үйлчлэх бодлогуудыг жагсаах эсвэл нэгийг нь сонгох. | Тодорхойлолтын эзэмшигч |
| `FindAssetUidEnrollmentV1` | Хөрөнгө эзэмшигч бүрийг элссэн байхыг шаарддаг эсэхийг харуулах. | Тодорхойлолтын эзэмшигч |
| `FindAssetFiContextV1` | Хөрөнгийн санхүүгийн байгууллагын контекстыг буцаах. | Тодорхойлолтын эзэмшигч |
| `FindAssetFiLinkV1` | Тухайн хөрөнгөөр хэтэвч холбогдсон байгууллагыг буцаах. | Тодорхойлолтын эзэмшигч эсвэл хэтэвч |
| `FindAssetFiTransferReceiptV1` | Байгууллагын шилжүүлгийн нэг баримтыг олох. | Тодорхойлолтын эзэмшигч эсвэл хэтэвч |

## Санхүүгийн хэрэгсэл {#financial-instruments}

Эдгээр бичлэгийг үүсгэдэг зааврыг [Санхүүгийн хэрэгсэл](/mn/blockchain/financial-instruments.md) хуудаснаас үзнэ үү.

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindBonds` | Бондуудыг жагсаах. | Бүртгэл даяар |
| `FindBondById` | Нэг бонд олох. | Бүртгэл даяар |
| `FindRepoAgreements` | Репо хэлцлүүдийг жагсаах. | Бүртгэл даяар |
| `FindSettlementReceiptById` | Дууссан нэг тооцооны баримтыг олох. | Холбогдох данс (тооцооны ID-д орсон данс) |
| `FindFxCorridorPolicyRegistry` | FX төлбөрийн чиглэлийн бүх бодлогыг буцаах. | Бүртгэл даяар |
| `FindFxCorridorPolicyById` | FX төлбөрийн чиглэлийн нэг бодлогыг олох. | Бүртгэл даяар |

## Эскроу ба нотолгооны бичлэг {#escrow-and-proof-records}

Эскроугийн лавлах хүсэлтүүд нь [хөрөнгийн нэйтив эскроугийн ISI](/mn/blockchain/escrow.md)-ээр үүсгэсэн бичлэгүүдийг шалгана. Үүнд худалдааны талбарын эскроу, хөрөнгийн ерөнхий түгжээ, нөхцөлт эскроу орно.

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindAssetEscrows` | Хөрөнгийн эскроугийн бичлэгүүдийг жагсаах. | Бүртгэл даяар |
| `FindAssetEscrowById` | ID-аар хөрөнгийн нэг эскроуг олох. | Бүртгэл даяар |
| `FindAssetEscrowsBySeller` | Хөрөнгийн эскроуг худалдагчаар жагсаах. | Холбогдох данс (худалдагч) |
| `FindAssetEscrowsByBuyer` | Хөрөнгийн эскроуг худалдан авагчаар жагсаах. | Холбогдох данс (худалдан авагч) |
| `FindAssetEscrowsByStatus` | Хөрөнгийн эскроуг статусаар жагсаах. | Бүртгэл даяар |
| `FindAssetEscrowsByAssetDefinitionV1` | Хөрөнгийн нэг тодорхойлолтын бүх эскроуг жагсаах. | Тодорхойлолтын эзэмшигч |
| `FindProofRecordById` | ID-аар нотолгооны нэг бичлэгийг олох. | Бүртгэл даяар |
| `FindProofRecords` | Нотолгооны бичлэгүүдийг жагсаах. | Бүртгэл даяар |
| `FindProofRecordsByBackend` | Нотолгооны нэг хэрэгжүүлэлтийн бичлэгүүдийг жагсаах. | Бүртгэл даяар |
| `FindProofRecordsByStatus` | Нотолгооны бичлэгүүдийг статусаар жагсаах. | Бүртгэл даяар |
| `FindExecutionProofVerificationById` | Шалгагдсан гүйцэтгэлийн нэг нотолгооны баримтыг олох. | Аль ч данс |

## SORA Nexus, Мэдээллийн бэлэн байдал, ба Сав баглаа боодлууд {#nexus-data-availability-and-packages}

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Хураамжийн спонсорын программуудыг жагсаах. | Бүртгэл даяар |
| `FindFeeSponsorProgramIds` | Хураамжийн спонсорын программуудын ID-г жагсаах. | Бүртгэл даяар |
| `FindFeeSponsorProgramById` | Хураамжийн спонсорын нэг программыг олох. | Холбогдох данс (спонсор) |
| `FindFeeSponsorProgramsBySponsor` | Нэг спонсорын программуудыг жагсаах. | Холбогдох данс (спонсор) |
| `FindDataspaceNameOwnerById` | Өгөгдлийн орон зайн нэрийн эзэмшигчийг тодорхойлох. | Аль ч данс |
| `FindDaPinIntentByTicket` | Өгөгдлийн хүртээмжийн бэхлэх зорилгыг тасалбараар олох. | Бүртгэл даяар |
| `FindDaPinIntentByManifest` | Бэхлэх зорилгыг манифестын заагчаар олох. | Бүртгэл даяар |
| `FindDaPinIntentByAlias` | Бэхлэх зорилгыг алиасаар олох. | Бүртгэл даяар |
| `FindDaPinIntentByLaneEpochSequence` | Бэхлэх зорилгыг эгнээ, эпох, дарааллын дугаараар олох. | Бүртгэл даяар |
| `FindMusubiExactPackageV1` | Яг нэг багцын бичлэг болон түүний одоогийн хувилбаруудыг унших. | Аль ч данс |
| `FindMusubiExactReleaseV1` | Яг нэг хувилбарын агшны хуулбарыг унших. | Аль ч данс |
| `FindMusubiProviderBundleAttestationV1` | Нэг нийлүүлэгчийн архивын багцын гэрчлэлийг унших. | Аль ч данс |
| `FindMusubiResolverIndexV1` | Эцэслэгдсэн резолверийн индексийг хуудаслан унших. | Аль ч данс |
| `FindMusubiVersionsV1` | Нэг багцын эцэслэгдсэн хувилбаруудыг хуудаслан унших. | Аль ч данс |
| `FindMusubiMaintainersV1` | Зөвшөөрсөн арчлагчид болон хүлээгдэж буй урилгуудыг хуудаслан унших. | Аль ч данс |
| `FindMusubiArchiveLocationsV1` | Нэг архивын эцэслэгдсэн SoraFS байршлуудыг хуудаслан унших. | Аль ч данс |
| `FindMusubiArchiveRetentionV1` | Архив хадгалах хугацааны бичлэгүүдийг хуудаслан унших. | Аль ч данс |
| `FindMusubiAliasV1` | Глобал алиасын одоо заадаг объект, хувилбарыг унших. | Аль ч данс |
| `FindMusubiAliasHistoryV1` | Глобал алиасын заах объектыг сольсон, өөрчлөгдөшгүй түүхийг хуудаслан унших. | Аль ч данс |
| `FindMusubiOrderedPrefixV1` | Эрэмбэлэгдсэн нэг бүтцийн угтварт хамаарах багцуудыг хуудаслан унших. | Аль ч данс |

## Оракул ба нийгмийн сүлжээний холболт {#oracles-and-social-bindings}

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindOracleFeeds` | Оракулын өгөгдлийн урсгалуудыг жагсаах. | Аль ч данс |
| `FindOracleFeedById` | Оракулын нэг өгөгдлийн урсгалыг олох. | Аль ч данс |
| `FindOracleHistoryByFeedId` | Урсгалын хадгалагдсан түүхийг жагсаах. | Бүртгэл даяар |
| `FindOracleProviderStatsByFeedId` | Урсгалын нийлүүлэгчдийн статистикийг жагсаах. | Бүртгэл даяар |
| `FindOracleProviderStatsByKey` | Нэг урсгал дахь нэг нийлүүлэгчийн статистикийг олох. | Бүртгэл даяар |
| `FindOracleDisputes` | Оракулын маргаануудыг жагсаах. | Бүртгэл даяар |
| `FindOracleDisputesByFeedId` | Нэг урсгалын маргаануудыг жагсаах. | Бүртгэл даяар |
| `FindOracleDisputeById` | Нэг маргааныг олох. | Бүртгэл даяар |
| `FindOracleChanges` | Урсгалын санал болгосон өөрчлөлтүүдийг жагсаах. | Бүртгэл даяар |
| `FindOracleChangeById` | Урсгалын санал болгосон нэг өөрчлөлтийг олох. | Бүртгэл даяар |
| `FindDefiOracleAttestationsByKey` | Тухайн домэйн, сэдвийн DeFi оракулын гэрчлэлүүдийг жагсаах. | Бүртгэл даяар |
| `FindLatestDefiOracleAttestation` | Тухайн домэйн, сэдвийн хамгийн сүүлийн DeFi оракулын гэрчлэлийг олох. | Бүртгэл даяар |
| `FindTwitterBindingByHash` | Twitter холболтыг хэшээр тодорхойлох. | Бүртгэл даяар |
| `FindTwitterBindingsByUaid` | Бүх нийтийн дансны Twitter холболтуудыг жагсаах. | Бүртгэл даяар |

## Триггер, гэрээ, гүйлгээ, блок {#triggers-contracts-transactions-and-blocks}

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindActiveTriggerIds` | Идэвхтэй триггерүүдийн ID-г жагсаах. | Бүртгэл даяар |
| `FindTriggers` | Триггерүүдийг жагсаах. | Бүртгэл даяар |
| `FindTriggerById` | ID-аар нэг триггер олох. | Бүртгэл даяар |
| `FindContractManifestByArtifactId` | Ухаалаг гэрээний манифестыг өгөгдлийн орон зай, кодын хэшээр олох. | Аль ч данс |
| `FindGameSessionById` | Тоглоомын нэг сессийг олох. | Аль ч данс |
| `FindReplayGameSessionById` | Дахин боловсруулах тоглоомын нэг сессийг гарын үсэгтэй оролтуудтай нь олох. | Аль ч данс |
| `FindTransactions` | Эцэслэн баталсан гүйлгээнүүдийг жагсаах. | Бүртгэл даяар; шүүлтүүр яг нэг эрх бүхий дансыг сонгосон бол холбогдох данс |
| `FindBlocks` | Блокуудыг жагсаах. | Бүртгэл даяар |
| `FindBlockHeaders` | Блокийн толгойнуудыг жагсаах. | Бүртгэл даяар |

## SoraFS {#sorafs}

SoraFS-ийн лавлах хүсэлтүүд бүртгэлд байгаа хадгалалтын бичлэгүүдийг уншина.

| Лавлах хүсэлт | Зориулалт | Хандалт |
| --- | --- | --- |
| `FindSorafsProviderOwner` | SoraFS нийлүүлэгчийн эзэмшигчийг тодорхойлох. | Аль ч данс |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Бэхлэлтийн нэг манифестыг унших эсвэл бүгдийг хуудаслан унших. | Аль ч данс |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Хадгалалтын захиалгын дэвтрийн бодлого, тоолууруудыг унших. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Арилжааны захиалгуудыг унших. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Арилжааны захиалгын цуцлалтыг унших. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Арилжаануудыг унших. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Тооцооны баримтуудыг унших. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Тооцооны сувгуудыг унших. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Захиалгын дэвтрийн үйл явдлыг хуудаслан унших. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Нөөц, түрээсийн төлбөрийн бодлогыг унших. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Нийлүүлэгчийн нөөцийн дансдыг унших. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Нөөцийн хөдөлгөөнийг унших. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Нөөцтэй холбоотой давж заалдах гомдлуудыг унших. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Нөөцийн үйл явдлыг хуудаслан унших. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Засварын даалгавруудыг унших. | Аль ч данс |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Засварын тоолуур, үйл явдлыг унших. | Аль ч данс |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Хадгалалтын нотолгооны үр дүнг унших. | Аль ч данс |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | PoP гаргагчийн бодлого, бүртгэлийн тоолуурыг унших. | Аль ч данс |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | PoP танилтын мэдээллийн коммитментуудыг унших. | Аль ч данс |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | PoP-ийг хүчингүй болгосон бичлэгүүдийг унших. | Аль ч данс |
| `FindSorafsPopAuditDigestBySequence` | PoP аудитын нэг бичлэгийг унших. | Аль ч данс |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Иргэний барьцааны коммитментуудыг унших. | Бүртгэл даяар |
| `FindSorafsReputationJournalAuthorityPolicy` | Нэр хүнд бүртгэгчийн бодлогыг унших. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` эсвэл `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Нэр хүндийн бичлэгүүдийг унших. | Аль ч данс |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Модерацийн бодлого, тоолуурыг унших. | Аль ч данс |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Нэг гомдол эсвэл хэргийг унших. | Аль ч данс |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Жюрийн гишүүний коммитмент эсвэл илчилсэн саналыг унших. | Аль ч данс |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Эсэргүүцэл эсвэл үр дүнг унших. | Аль ч данс |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Ирээгүйн торгууль болон үйл явдлуудыг унших. | Аль ч данс |
| `FindSorafsModerationJurorEligibility` | Жюрийн гишүүний шаардлага хангасан эсэхийг унших. | Жюрийн гишүүн, эсвэл `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Модерацийн бүрэн агшны хуулбарыг унших. | `CanManageSorafsModeration` |

## Шүүлт ба хуудаслалт {#filtering-and-pagination}

Шүүх, эрэмбэлэх, талбар сонгох болон жагсаалтын курсорыг дагахын тулд цуглуулгын SDK бүтээгчид эсвэл CLI-ийн `list` командуудыг ашиглана. Гарын үсэгтэй давталтын асуулгууд бүтэн элементүүдийг буцаана: тэдгээрийн сонгогч өгөгдөлгүй нэг бүтэцтэй бөгөөд хэзээ ч проекц хийхгүй. JSON зохиох дугтуй `ids_projection`, `lane_id` болон `dsid`-г оруулаад үл мэдэгдэх параметрүүдийг татгалзана. Хадгалагдсан курсор зөвхөн эхний хүсэлтэд үйлчилсэн Torii процесс дотор амьдардаг тул курсор үлдэхгүй болтол үргэлжлэл бүрийг тэр инстанц руу илгээнэ; дахин эхлүүлсэн эсвэл нөөц рүү шилжсэний дараа асуулгыг шинээр эхлүүлнэ.

| Параметр | Утга учир |
| --- | --- |
| `limit`, `offset` | Нийт хэдэн мөр буцаах, эхнээс нь хэдийг алгасах. |
| `fetch_size` | Нэг багцад хэдэн мөр буцаах. Анхдагч утга 100, дээд хэмжээ 10,000. |
| `sort_by_metadata_key`, `order` | Мөрүүдийг метадатагийн түлхүүрээр өсөх эсвэл буурах дарааллаар эрэмбэлэх. |

Мөр үлдсэн бол хариунд курсор ирнэ. Дараагийн багцыг уншихын тулд курсорыг Torii-ийн мөн төгсгөлийн цэг рүү, мөн данс гарын үсэг зурж илгээнэ үү.
