---
translation_locale: mn
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Асуултууд {#queries}

Iroha нь блокчэйн бүртгэлийн төлөвийг өөрчлөлтгүйгээр унших асуултуудыг гүйцэтгэдэг. Одоогийн өгөгдлийн загвар нь хоёр өргөн асуултын хэлбэрийг ил гаргаж байна:

- нэг объект эсвэл нэг утга буцаадаг ганц асуулт
- **давталтын асуулгууд**, тэдгээр нь бүтэн элементүүдийн багцыг буцаана

Асуулгын өгөгдлийн савыг гараар бүтээхийн оронд SDK төрөлтэй баригч буюу CLI-г ашиглаарай. Доорх нэрс нь `iroha_data_model::query`-оор ил гаргасан одоогийн асуулгын төрлүүд юм.

Аппликейшний жагсаалтад шүүлтүүр, эрэмбэлэлт, сонгосон талбар, агрегат болон курсороор хуудаслалт олгодог [Torii-ийн цуглуулгын асуулгууд](/mn/cookbook/query-ledger-state.md)-ыг ашиглана. Гарын үсэгтэй `POST /v1/query` нь ганц утгат асуулгууд болон давталтын асуулгын арван эхлэлийг хүлээн авна. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` болон `FindAssetEscrowsByAssetDefinitionV1` нь түр курсорын горимыг шаарддаг бөгөөд энэ горим эхний багцыг үргэлжлэлгүйгээр буцаана. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` болон `FindAssetFiLinkV1` нь хадгалагдсан курсорыг мөн хүлээн авна. Арвуулаа бүгдийг таарах предикат, хязгаартай тооллого, тэг шилжилт болон метаөгөгдлөөр эрэмбэлэхгүй байхыг шаардана. Torii бусад бүх давталтын хэлбэрийг HTTP 400 `query_validation_failed` болон `signed_query_shape_not_admitted`-ээр эхэлж, асуулгын нэрийг заасан, цуглуулгын төгсгөлийн цэгүүдийг жагсаасан мессежээр татгалзана. Доорх каталог блокчэйн дээрх гүйцэтгэлд ашигладаг асуулгуудыг мөн хамардаг; энд асуулга байгаа нь гарын үсэгтэй `/v1/query` түүнийг хүлээн авна гэсэн үг биш.

## програм хангамжийн гүйцэтгэх орчин ба тохиргоо {#runtime-and-configuration}

|Асуулт|Зорилго|
| --- | --- |
| `FindAbiVersion` |Гүйцэтгэгч ABI хувилбарыг буцаа.|
| `FindExecutorDataModel` |Гүйцэтгэгчийн өгөгдлийн загварын тайлбарыг буцаа.|
| `FindParameters` |Гинжит сүлжээнд гүйцэтгэгчийн тохиргооны параметрүүдийг буцаана.|

## Данс болон Зөвшөөрлүүд {#accounts-and-permissions}

|Асуулт|Зорилго|
| --- | --- |
| `FindAccountById` |Нэг протокол-стандарт дансны ID-р нэг дансыг олоорой.|
| `FindAccountByAlias` |Дансны хаяг нэрийг дансанд холбох.|
| `FindAccounts` |Бүртгэлтэй дансуудыг жагсаа.|
| `FindAccountIds` |Бүртгэлтэй дансны ID-үүдийг жагсаана уу.|
| `FindAccountsWithAsset` |Өгөгдсөн хөрөнгийн тодорхойлолттой дансуудыг жагсаана уу.|
| `FindAliasesByAccountId` |Дансанд холбогдсон нэрийн орлуулагчуудыг жагсаа.|
| `FindAccountRecoveryPolicyByAlias` |Нэрийн хаягт сэргээх бодлогыг олж мэдээрэй.|
| `FindAccountRecoveryRequestByAlias` |Нэрийн хаягт сэргээх хүсэлтийг олоорой.|
| `FindRoles` |Үүргүүдийг жагсаах.|
| `FindRoleIds` |Үүргийн ID-үүдийг жагсаах.|
| `FindRolesByAccountId` |Дансанд олгосон үүргүүдийг жагсаах.|
| `FindPermissionsByAccountId` |Дансанд олгосон эрхийн жагсаалтыг харуулаарай.|

## Домайн ба сүлжээний хөршүүд {#domains-and-peers}

|Асуулт|Зорилго|
| --- | --- |
| `FindDomainById` | `DomainId` -аар нэг домайн олно уу.|
| `FindDomains` |Бүртгэлтэй домэйнуудыг жагсаах.|
| `FindDomainsByAccountId` |Нэг дансанд харъяалагддаг домэйнуудыг жагсаана уу.|
| `FindDomainEndorsements` |Домэйн баталгаажуулалтын бүртгэлийг жагсаах.|
| `FindDomainEndorsementPolicy` |Салбарын дэмжих бодлогыг буцаана уу.|
| `FindDomainCommittee` |Салбарын хороо руу буцаах.|
| `FindPeers` |Блокчэйн бүртгэлд мэдэгдсэн найдвартай сүлжээний хамтрагчдын жагсаалтыг гарга.|

## Активууд, NFTs, ба RWAs {#assets-nfts-and-rwas}

|Асуулт|Зорилго|
| --- | --- |
| `FindAssets` |Хөрөнгийн үлдэгдлийг жагсаах.|
| `FindAssetDefinitions` |Хөрөнгийн тодорхойлолтыг жагсаах.|
| `FindAssetsByAccountId` |Дансанд хадгалагдаж буй хөрөнгийг жагсаа.|
| `FindAssetById` | `AssetId` дугаараар нэг хөрөнгийн үлдэгдлийг олно уу.|
| `FindAssetDefinitionById` |ID-аар нэг хөрөнгийн тодорхойлолтыг олно уу.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Нэг хөрөнгийн тодорхойлолтод хамаарах UID бодлогуудыг жагсаана. Хүсвэл UID утгаар шүүнэ. Эдгээр бодлогыг зөвхөн тухайн тодорхойлолтын эзэмшигч унших эрхтэй. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Хөрөнгө баригч бүрийг UID бүртгэлд заавал хамруулах горим идэвхтэй эсэхийг хөрөнгийн тодорхойлолтын эзэмшигчид харуулна. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Санхүүгийн байгууллага шаардлага хангаж буй эсэх, агуулга нь ил харагддаггүй лавлагаанд тус байгууллагаас өгсөн баталгаа болон хэтэвчийн одоогийн холбоосыг уншина. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Хөрөнгийн тодорхойлолт, тухайн хөрөнгийн тодорхой хувилбар, илгээгч хэтэвч, гүйцэтгэлийн дуудлагын хэш болон гүйцэтгэлийн тэмдэглэл дэх шилжүүлгийн индексээр өөрчлөгдөшгүй шилжүүлгийн баримтыг олно. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Хөрөнгийн хүлээгдэж буй хувилбар болон UID утгыг зааж, тодорхой холбоосыг зөвшөөрөх эсвэл шилжүүлэг хийхэд хамаарах санхүүгийн байгууллагын одоогийн нөхцөл мэдээллийг уншина. |
| `FindNfts` |Жагсаалт NFTs.|
| `FindNftsByAccountId` |Нэг аккаунт эзэмшдэг NFTs жагсаалт.|
| `FindRwas` |Бүртгэгдсэн бодит хөрөнгийн багцыг жагсаа.|

## Эскроу ба Баталгаажуулалтын Баримт {#escrow-and-proof-records}

Эскроугийн асуулгууд нь [уугуул хөрөнгийн эскроугийн ISIs](/mn/blockchain/escrow.md)-ийн үүсгэсэн бичлэгүүдийг шалгадаг бөгөөд үүнд зах зээлийн эскроу, ерөнхий хөрөнгийн түгжээ болон нөхцөлт эскроу орно.

|Асуулт|Зорилго|
| --- | --- |
| `FindAssetEscrows` |Хөрөнгийн итгэмжлэлийн бүртгэлийг жагсаах.|
| `FindAssetEscrowById` |Нэг хөрөнгийн эскроуг ID-ээр олно уу.|
| `FindAssetEscrowsBySeller` |Борлуулагчийн даатгуулсан хөрөнгийг жагсаах.|
| `FindAssetEscrowsByBuyer` |Худалдан авагчаар хөрөнгийн хадгаламжийг жагсаах.|
| `FindAssetEscrowsByStatus` |Хөрөнгө зуучлалын процессын статусын дагуу жагсаах.|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Нэг хөрөнгийн тухайн хувилбарт үүсгэсэн эскроугийн хамрах хүрээ болон түүний бүх бичлэгийг, бичлэгийн тоо тэг байсан ч уншина. |
| `FindProofRecordById` |Нэг баримтын бичлэгийг ID-аар олно уу.|
| `FindProofRecords` |Баримт нотлох бичгүүдийг жагсаа.|
| `FindProofRecordsByBackend` |Нотолгооны арын процессын нотолгооны бүртгэлийг жагсаана уу.|
| `FindProofRecordsByStatus` |Баримт бичгийн бүртгэлийг төлөвөөр жагсаана уу.|

## SORA Nexus, Мэдээллийн бэлэн байдал, ба Сав баглаа боодлууд {#nexus-data-availability-and-packages}

|Асуулт|Зорилго|
| --- | --- |
| `FindRepoAgreements` | Сүлжээнд хадгалагдсан репо болон урвуу репогийн гэрээнүүдийг жагсаана. |
| `FindTwitterBindingByHash` |Криптографийн хэшээр Twitter-ийг холбохыг шийднэ үү.|
| `FindDaPinIntentByTicket` |Тасалбарын дагуу өгөгдөл бэлэн байх төлөвийн зоригоо ол.|
| `FindDaPinIntentByManifest` |Техникийн томьёоны лавлагаагаар пин зорилгыг олно уу.|
| `FindDaPinIntentByAlias` |Дэвсгэрийн зорилыг нэрийн хаягаар ол.|
| `FindDaPinIntentByLaneEpochSequence` |Гүйцэтгэх зам, үе ба дарааллаар пин зорилгыг ол.|
| `FindSorafsProviderOwner` |SoraFS үйлчилгээ үзүүлэгчийн эзэмшигчийг шийдвэрлэ.|
| `FindDataspaceNameOwnerById` | Өгөгдлийн орон зайн өөр нэрийн идэвхтэй SNS эзэмшигчийг тодорхойлно. |
| `FindMusubiExactPackageV1` |Нэг тодорхой багцын бүртгэл ба түүний одоогийн шинэчлэлтүүдийг уншина уу.|
| `FindMusubiExactReleaseV1` |Нэг яг тодорхой нийтлэлийн агшныг уншина уу.|
| `FindMusubiProviderBundleAttestationV1` |Нэг үйлчилгээ үзүүлэгчийн архивын багц баталгааны мэдэгдлийг уншина уу.|
| `FindMusubiResolverIndexV1` |Төгс болсон шийдвэрлагчийн индексийг хуудсаар дамжуулах.|
| `FindMusubiVersionsV1` |Нэг багцад зориулсан хуудасны эцсийн хувилбарууд.|
| `FindMusubiMaintainersV1` |Хуудас хүлээн зөвшөөрөгдсөн удирдагчид болон хүлээгдэж буй урилгуудыг харуулна.|
| `FindMusubiArchiveLocationsV1` |Нэг архивын SoraFS байршлуудыг хуудас баталгаажуулсан.|
| `FindMusubiArchiveRetentionV1` |Хуудасны архив хадгалах тэмдэглэлүүд.|
| `FindMusubiAliasV1` |Дэлхийн алиасын одоогийн чиглэл ба засварыг уншина уу.|
| `FindMusubiAliasHistoryV1` |Дэлхийн алиасын өөрчлөгддөггүй дахин чиглүүлэх түүхийг хуудсанд үзэх.|
| `FindMusubiOrderedPrefixV1` |Нэг дараалсан бүтэц бүхий өмнөд хуудасны багцууд.|

## Триггерүүд, Гэрээнүүд, Гүйлгээ ба Блокууд {#triggers-contracts-transactions-and-blocks}

|Асуулт|Зорилго|
| --- | --- |
| `FindActiveTriggerIds` |Идэвхтэй триггерийн ID-үүдийг жагсаана уу.|
| `FindTriggers` |Шалгуур үзүүлэгчдийг жагсаах.|
| `FindTriggerById` |Нэг триггерыг ID-аар олох.|
| `FindContractManifestByArtifactId` | Ухаалаг гэрээний манифестийг өгөгдлийн орон зайн артефактын ID-аар нь олно. |
| `FindTransactions` |Төгсгөл болсон гүйлгээг жагсаах.|
| `FindBlocks` |Блокуудыг жагсаа.|
| `FindBlockHeaders` |Блокын гарчгуудыг жагсаана уу.|

## Шүүлтүүр ба Хуудаслах {#filtering-and-pagination}

Шүүх, эрэмбэлэх, талбар сонгох болон жагсаалтын курсорыг дагахын тулд цуглуулгын SDK бүтээгчид эсвэл CLI-ийн `list` командуудыг ашиглана. Гарын үсэгтэй давталтын асуулгууд бүтэн элементүүдийг буцаана: тэдгээрийн сонгогч өгөгдөлгүй нэг бүтэцтэй бөгөөд хэзээ ч проекц хийхгүй. JSON зохиох дугтуй `ids_projection`, `lane_id` болон `dsid`-г оруулаад үл мэдэгдэх параметрүүдийг татгалзана. Хадгалагдсан курсор зөвхөн эхний хүсэлтэд үйлчилсэн Torii процесс дотор амьдардаг тул курсор үлдэхгүй болтол үргэлжлэл бүрийг тэр инстанц руу илгээнэ; дахин эхлүүлсэн эсвэл нөөц рүү шилжсэний дараа асуулгыг шинээр эхлүүлнэ.
