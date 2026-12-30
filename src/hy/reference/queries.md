---
translation_locale: hy
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# Հարցումներ {#queries}

Iroha հարցումները կարդում են գլխավոր գրքի վիճակը ՝ առանց դրա մուտացիայի: Ներկայիս տվյալների մոդելը բացահայտում է երկու լայն հարցման ձեւեր.

- singular հարցումներ, որոնք վերադարձնում են մեկ օբյեկտ կամ մի արժեք
- **իտերացվող հարցումներ**, որոնք վերադարձնում են ամբողջական տարրերի խմբաքանակներ

Օգտագործեք SDK տիպված շինարարներ կամ CLI ՝ ձեռքով հարցման փաթեթները կառուցելու փոխարեն: Ստորեւ բերված անունները ներկայիս հարցման տեսակներն են, որոնք բացահայտվել են `iroha_data_model::query`- ի կողմից:

Հավելվածների ցուցակների համար օգտագործեք [Torii-ի հավաքածուների հարցումները](/hy/cookbook/query-ledger-state.md), որոնք ապահովում են ֆիլտրում, դասավորում, ընտրված դաշտեր, ագրեգատներ և կուրսորային էջավորում։ Ստորագրված `POST /v1/query`-ն ընդունում է եզակի հարցումներ և իտերացվող հարցումների տասը մեկնարկ։ `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` և `FindAssetEscrowsByAssetDefinitionV1` հարցումները պահանջում են ժամանակավոր կուրսորի ռեժիմ, որը վերադարձնում է առաջին խմբաքանակը՝ առանց շարունակության։ `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` և `FindAssetFiLinkV1` հարցումներն ընդունում են նաև պահպանվող կուրսորներ։ Բոլոր տասն էլ պահանջում են ամեն ինչի հետ համընկնող պրեդիկատ, սահմանափակ հաշվարկ, զրոյական շեղում և չեն թույլատրում դասավորում ըստ մետատվյալների։ Torii-ն մերժում է իտերացվող մնացած բոլոր ձևերը HTTP 400 `query_validation_failed` պատասխանով և հաղորդագրությամբ, որը սկսվում է `signed_query_shape_not_admitted`-ով, նշում է հարցումը և թվարկում հավաքածուների վերջնակետերը։ Ստորև բերված կատալոգը ներառում է նաև շղթայում կատարման ընթացքում օգտագործվող հարցումները․ հարցման առկայությունն այստեղ չի նշանակում, որ ստորագրված `/v1/query`-ն այն ընդունում է։

## Գործընթացային ժամկետը եւ կարգավորումը {#runtime-and-configuration}

|Հարցում |Նպատակ |
| --- | --- |
|`FindAbiVersion` |Վերադարձնել կատարող ABI տարբերակը: |
|`FindExecutorDataModel` |Վերադարձ կատարողի տվյալների մոդելի նկարագրությունը: |
|`FindParameters` |Վերադարձ առնել շղթայի վրա կատարողի կարգավորման պարամետրերը: |

## հաշիվներ եւ թույլտվություններ {#accounts-and-permissions}

|Հարցում |Նպատակ |
| --- | --- |
|`FindAccountById` |Գտեք մեկ հաշիվ քանոնիկ հաշիվով ID. |
|`FindAccountByAlias` |Բացահայտեք հաշիվ, որը կոչվում է հաշիվ:|
|`FindAccounts` |Ցուցադրել գրանցված հաշիվները: |
|`FindAccountIds` |Գրանցված հաշիվ IDs. |
|`FindAccountsWithAsset` |Ցուցադրել հաշիվները, որոնք պարունակում են տվյալ ակտիվի սահմանումը: |
|`FindAliasesByAccountId` |Հաշիվի հետ կապված կեղծանունների ցանկ: |
|`FindAccountRecoveryPolicyByAlias` |Գտեք կեղծանունի համար վերականգնման քաղաքականությունը: |
|`FindAccountRecoveryRequestByAlias` |Գտիր ապատեղեկատվության պահանջը: |
|`FindRoles` |Թողարկեք դերերը: |
|`FindRoleIds` |Ցուցակի դերը IDs. |
|`FindRolesByAccountId` |Հաշվի համար տրված դերակատարությունների ցուցակը: |
|`FindPermissionsByAccountId` |Հաշիվի համար տրված թույլտվությունների ցանկը: |

## Դոմեյններ եւ հանգույցներ {#domains-and-peers}

|Հարցում |Նպատակ |
| --- | --- |
|`FindDomainById` |Գտեք մեկ տիրույթ `DomainId`. |
|`FindDomains` |Ցուցադրել գրանցված տիրույթները: |
|`FindDomainsByAccountId` |Ցուցադրել հաշիվի սեփականատերերի տիրույթները: |
|`FindDomainEndorsements` |Դոմեյնների հավատարմագրերի ցանկը: |
|`FindDomainEndorsementPolicy` |Վերադարձ տիրույթի հաստատման քաղաքականությունը: |
|`FindDomainCommittee` |Վերադարձ տիրույթի հանձնաժողովը: |
|`FindPeers` |Հաշվապահական գրքում հայտնի վստահելի հանգույցների ցանկ։ |

## Ակտիվներ, NFTs և RWAs {#assets-nfts-and-rwas}

|Հարցում |Նպատակ |
| --- | --- |
|`FindAssets` |Նշեք ակտիվների հաշվեկշիռները: |
|`FindAssetDefinitions` |Նշեք ակտիվների սահմանումները: |
|`FindAssetsByAccountId` |Հաշվեի կողմից պահվող ակտիվների ցուցակում: |
|`FindAssetById` |Գտեք մեկ ակտիվի մնացորդը `AssetId`: |
|`FindAssetDefinitionById` |Գտեք ID կողմից ակտիվի մեկ սահմանումը: |
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Ցուցադրել մեկ ակտիվի սահմանման UID քաղաքականությունները՝ ցանկության դեպքում զտելով ըստ UID-ի։ Դրանք կարող է կարդալ միայն ակտիվի սահմանման սեփականատերը։ |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Ակտիվի սահմանման սեփականատիրոջը ցույց տալ՝ արդյոք բոլոր տիրապետողների համար գործում է UID-ի պարտադիր գրանցումը։ |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Կարդալ ֆինանսական հաստատության իրավասության տվյալները, անթափանց հղման վերաբերյալ այդ հաստատության հավաստումը և դրամապանակի ընթացիկ կապը։ |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Գտնել փոխանցման անփոփոխ անդորրագիրը՝ ըստ ակտիվի սահմանման, ակտիվի կոնկրետ օրինակի, ուղարկող դրամապանակի, կատարման կանչի հեշի և արձանագրության մեջ փոխանցման դիրքի։ |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Օգտագործելով ակտիվի ակնկալվող օրինակը և UID-ը՝ կարդալ ֆինանսական հաստատության ընթացիկ համատեքստը կոնկրետ կապի հաստատման կամ փոխանցման համար։ |
|`FindNfts` |Ցուցակ NFTs. |
|`FindNftsByAccountId` |NFTs ցուցակ, որը պատկանում է հաշվին: |
|`FindRwas` |Ցուցակում գրանցված իրական աշխարհի ակտիվների տեղերը: |

## Գանձման եւ ապացույցների փաստաթղթերը {#escrow-and-proof-records}

Էսկրոուի հարցումները ստուգում են [ակտիվների բնիկ էսկրոուի ISIs](/hy/blockchain/escrow.md)-ի կողմից ստեղծված գրառումները, ներառյալ շուկայական էսկրոուները, ակտիվների ընդհանուր արգելափակումները և պայմանական էսկրոուները։

|Հարցում |Նպատակ |
| --- | --- |
|`FindAssetEscrows` |Գրանցեք ակտիվների գրառումները: |
|`FindAssetEscrowById` |Գտեք ID մինչեւ մեկ ակտիվի պահապան: |
|`FindAssetEscrowsBySeller` |Հաշվարկեք վաճառողի կողմից ստացված ակտիվները: |
|`FindAssetEscrowsByBuyer` |Գնորդի կողմից գրավված ակտիվների ցուցակը: |
|`FindAssetEscrowsByStatus` |Հաշվարկային ակտիվների ցուցակը ըստ վիճակի: |
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Կարդալ ակտիվի մեկ օրինակի համար սկզբնարժեքավորված էսկրոուի տիրույթը և դրա բոլոր գրառումները, նույնիսկ երբ գրառումների քանակը զրո է։ |
|`FindProofRecordById` |Գտեք մեկ ապացույցի արձանագրություն ID: |
|`FindProofRecords` |Ցուցադրեք ապացույցների փաստաթղթերը: |
|`FindProofRecordsByBackend` |Ցուցադրեք ապացույցների փաստաթղթերը ապացույցի հետագա վերջի համար: |
|`FindProofRecordsByStatus` |Թողարկեք ապացույցների փաստաթղթերը ըստ վիճակի: |

## SORA Nexus, Տվյալների մատչելիությունը եւ փաթեթները {#nexus-data-availability-and-packages}

|Հարցում |Նպատակ |
| --- | --- |
|`FindRepoAgreements` |Թվարկեք շղթայում պահվող ռեպո և հակադարձ ռեպո համաձայնագրերը։ |
|`FindTwitterBindingByHash` |Հաշշի միջոցով լուծեք Twitter- ի կապը: |
|`FindDaPinIntentByTicket` |Գտեք տվյալների մատչելիության փոստի մտադրությունը տոմսով: |
|`FindDaPinIntentByManifest` |Գտեք փայտի մտադրությունը բացատրական հղումով:|
|`FindDaPinIntentByAlias` |Գտեք մետաղադրույքի մտադրություն կեղծ անունով:|
|`FindDaPinIntentByLaneEpochSequence` |Գտեք գոտի, ժամանակաշրջանի եւ հաջորդականության համաձայն փաթեթավորման նպատակ: |
|`FindSorafsProviderOwner` |Բացահայտել SoraFS մատակարարի սեփականատիրոջը: |
|`FindDataspaceNameOwnerById` |Որոշել տվյալների տարածքի այլանվան ակտիվ SNS սեփականատիրոջը։ |
|`FindMusubiExactPackageV1` |Կարդացեք մեկ ճշգրիտ փաթեթային արձանագրությունը եւ դրա ներկայիս վերանայմանները: |
|`FindMusubiExactReleaseV1` |Կարդացեք մեկ ճշգրիտ արձանագրություն: |
|`FindMusubiProviderBundleAttestationV1` |Կարդացեք մեկ մատակարարի արխիվային փաթեթավորման վկայականը: |
|`FindMusubiResolverIndexV1` |Հրապարակեք վերջնական լուծման ինդեքսը: |
|`FindMusubiVersionsV1` |էջը վերջնականացված տարբերակներ մեկ փաթեթ. |
|`FindMusubiMaintainersV1` |Էջը ընդունել է պահապանների եւ սպասարկվող հրավիրումների: |
|`FindMusubiArchiveLocationsV1` |Էջը վերջնականացրել է SoraFS վայրերը մեկ արխիվի համար: |
|`FindMusubiArchiveRetentionV1` |Կայքի արխիվային պահեստավորման փաստաթղթերը: |
|`FindMusubiAliasV1` |Կարդացեք գլոբալ alias- ի ներկայիս թիրախը եւ վերանայման մասին: |
|`FindMusubiAliasHistoryV1` |Գլոբալ alias- ի անփոխարինելի վերանայման պատմությունը: |
|`FindMusubiOrderedPrefixV1` |Էջի փաթեթները մեկ կարգավորված կառուցվածքային նախադրյալի ներքո: |

## Գործարկիչներ, պայմանագրեր, գործարքներ եւ բլոկներ {#triggers-contracts-transactions-and-blocks}

|Հարցում |Նպատակ |
| --- | --- |
|`FindActiveTriggerIds` |Բացրեք ակտիվ գործարկիչը IDs. |
|`FindTriggers` |Թողարկիչները. |
|`FindTriggerById` |Գտեք մեկ գործարկիչ մինչեւ ID. |
|`FindContractManifestByArtifactId` |Գտնել խելացի պայմանագրի մանիֆեստն իր տվյալների տարածքի արտեֆակտի ID-ով։ |
|`FindTransactions` |Վավերացված գործարքների ցուցակը: |
|`FindBlocks` |Ցուցակի բլոկներ: |
|`FindBlockHeaders` |Ցուցադրեք բլոկի գլխավորությունները: |

## Ֆիլտրումը եւ էջերը {#filtering-and-pagination}

Ֆիլտրելու, դասավորելու, դաշտեր ընտրելու և ցուցակների կուրսորներին հետևելու համար օգտագործեք հավաքածուների SDK կառուցիչները կամ CLI-ի `list` հրամանները։ Ստորագրված իտերացվող հարցումները վերադարձնում են ամբողջական տարրեր․ դրանց սելեկտորն ունի մեկ առանց տվյալների կառուցվածք և երբեք չի պրոյեկտում։ JSON կազմման ծրարը մերժում է անհայտ պարամետրերը, այդ թվում՝ `ids_projection`, `lane_id` և `dsid`։ Պահպանված կուրսորը գոյություն ունի միայն Torii-ի այն գործընթացում, որը սպասարկել է առաջին հարցումը, ուստի յուրաքանչյուր շարունակություն ուղարկեք նույն օրինակին, մինչև կուրսոր չմնա․ վերագործարկումից կամ պահուստային օրինակին անցնելուց հետո հարցումը սկսեք նորից։
