---
translation_locale: hy
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Հարցումներ {#queries}

Iroha-ի հարցումները կարդում են մատյանի վիճակը՝ առանց այն փոխելու։ Տվյալների ընթացիկ մոդելը տրամադրում է հարցումների երկու ընդհանուր ձև՝

- **եզակի հարցումներ**, որոնք վերադարձնում են մեկ օբյեկտ կամ մեկ արժեք
- **իտերացվող հարցումներ**, որոնք վերադարձնում են ամբողջական տարրերի խմբաքանակներ

Հարցումների ծրարները ձեռքով կազմելու փոխարեն օգտագործեք SDK-ի տիպավորված կառուցիչները կամ CLI-ն։ Ստորև բերված անունները հարցումների ընթացիկ տեսակներն են, որոնք տրամադրում է `iroha_data_model::query`-ը։

Հավելվածների ցուցակների համար օգտագործեք [Torii-ի հավաքածուների հարցումները](/hy/cookbook/query-ledger-state.md), որոնք ապահովում են ֆիլտրում, դասավորում, ընտրված դաշտեր, ագրեգատներ և կուրսորային էջավորում։ Ստորագրված `POST /v1/query`-ն ընդունում է եզակի հարցումներ և իտերացվող հարցումների տասը մեկնարկ։ `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` և `FindAssetEscrowsByAssetDefinitionV1` հարցումները պահանջում են ժամանակավոր կուրսորի ռեժիմ, որը վերադարձնում է առաջին խմբաքանակը՝ առանց շարունակության։ `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` և `FindAssetFiLinkV1` հարցումներն ընդունում են նաև պահպանվող կուրսորներ։ Բոլոր տասն էլ պահանջում են ամեն ինչի հետ համընկնող պրեդիկատ, սահմանափակ հաշվարկ, զրոյական շեղում և չեն թույլատրում դասավորում ըստ մետատվյալների։ Torii-ն մերժում է իտերացվող մնացած բոլոր ձևերը HTTP 400 `query_validation_failed` պատասխանով և հաղորդագրությամբ, որը սկսվում է `signed_query_shape_not_admitted`-ով, նշում է հարցումը և թվարկում հավաքածուների վերջնակետերը։ Ստորև բերված կատալոգը ներառում է նաև շղթայում կատարման ընթացքում օգտագործվող հարցումները․ հարցման առկայությունն այստեղ չի նշանակում, որ ստորագրված `/v1/query`-ն այն ընդունում է։

## Ով կարող է կատարել հարցում {#who-can-run-a-query}

Հարցումը ստորագրում է գրանցված հաշիվը, իսկ կատարիչը ստուգում է, թե ինչ կարող է կարդալ այդ հաշիվը։ Լռելյայն կատարիչի դեպքում յուրաքանչյուր աղյուսակի **Հասանելիություն** սյունակում օգտագործվում են հետևյալ արժեքները՝

| Հասանելիություն | Ով կարող է կատարել հարցումը |
| --- | --- |
| Ցանկացած հաշիվ | Յուրաքանչյուր գրանցված հաշիվ։ |
| Սուբյեկտ | Հաշիվը, որին վերաբերում է հարցումը, այդ հաշվի համար `CanReadAccountData`-ի տիրապետողը կամ `CanReadAllLedgerData`-ի տիրապետողը։ |
| Ամբողջ մատյան | `CanReadAllLedgerData`-ի տիրապետողը։ |

Մյուս արժեքները նշում են անհրաժեշտ հաշիվը կամ [թույլտվության թոքենը](/hy/reference/permissions.md)։ `CanReadAllLedgerData`-ն կարելի է տրամադրել միայն գենեզիսի բլոկում, ուստի դրա տիրապետողներին ընտրեք նախքան ցանցը գործարկելը։

## Կատարման միջավայր և կազմաձևում {#runtime-and-configuration}

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindAbiVersion` | Վերադարձնել կատարիչի ABI-ի տարբերակը։ | Ցանկացած հաշիվ |
| `FindExecutorDataModel` | Վերադարձնել կատարիչի տվյալների մոդելի նկարագրությունը։ | Ցանկացած հաշիվ |
| `FindParameters` | Վերադարձնել կատարիչի՝ շղթայում պահվող կազմաձևման պարամետրերը։ | Ցանկացած հաշիվ |

## Հաշիվներ և թույլտվություններ {#accounts-and-permissions}

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindAccountById` | Գտնել մեկ հաշիվ՝ ըստ հաշվի կանոնիկ ID-ի։ | Սուբյեկտ |
| `FindAccountController` | Վերադարձնել հաշիվը վերահսկող բանալին կամ բազմաստորագրային քաղաքականությունը։ | Սուբյեկտ |
| `FindAccountByAlias` | Հաշվի այլանվամբ որոշել հաշիվը։ | `CanResolveAccountAlias` |
| `FindAccounts` | Թվարկել գրանցված հաշիվները։ | Ամբողջ մատյան |
| `FindAccountIds` | Թվարկել գրանցված հաշիվների ID-ները։ | Ամբողջ մատյան |
| `FindAccountsWithAsset` | Թվարկել տվյալ սահմանման ակտիվ ունեցող հաշիվները։ | Ամբողջ մատյան |
| `FindAliasesByAccountId` | Թվարկել հաշվին կապված այլանունները։ | Սուբյեկտ և `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Այլանվամբ գտնել վերականգնման քաղաքականությունը։ | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Այլանվամբ գտնել վերականգնման հայտը։ | `CanResolveAccountAlias` |
| `FindRoles` | Թվարկել դերերը։ | Ամբողջ մատյան |
| `FindRoleIds` | Թվարկել դերերի ID-ները։ | Ամբողջ մատյան |
| `FindRolesByAccountId` | Թվարկել հաշվին տրամադրված դերերը։ | Սուբյեկտ |
| `FindPermissionsByAccountId` | Թվարկել հաշվին տրամադրված թույլտվությունները։ | Սուբյեկտ |

## Դոմեններ և հանգույցներ {#domains-and-peers}

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindDomainById` | Գտնել մեկ դոմեն՝ ըստ `DomainId`-ի։ | Ցանկացած հաշիվ |
| `FindDomains` | Թվարկել գրանցված դոմենները։ | Ցանկացած հաշիվ |
| `FindDomainsByAccountId` | Թվարկել հաշվին պատկանող դոմենները։ | Սուբյեկտ |
| `FindDomainEndorsements` | Թվարկել դոմենների հավանությունների գրառումները։ | Ամբողջ մատյան |
| `FindDomainEndorsementPolicy` | Վերադարձնել դոմենի հավանությունների քաղաքականությունը։ | Ցանկացած հաշիվ |
| `FindDomainCommittee` | Վերադարձնել դոմենի կոմիտեն։ | Ցանկացած հաշիվ |
| `FindPeers` | Թվարկել մատյանին հայտնի վստահելի հանգույցները։ | Ամբողջ մատյան |

## Ակտիվներ, NFT-ներ և RWA-ներ {#assets-nfts-and-rwas}

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindAssets` | Թվարկել ակտիվների մնացորդները։ | Ամբողջ մատյան |
| `FindAssetDefinitions` | Թվարկել ակտիվների սահմանումները։ | Ամբողջ մատյան |
| `FindAssetsByAccountId` | Թվարկել հաշվին պատկանող ակտիվները։ | Սուբյեկտ |
| `FindAssetById` | Գտնել ակտիվի մեկ մնացորդ՝ ըստ `AssetId`-ի։ | Սուբյեկտ (տիրապետողը) |
| `FindAssetDefinitionById` | Գտնել ակտիվի մեկ սահմանում՝ ըստ ID-ի։ | Ցանկացած հաշիվ |
| `FindAssetDefinitionDirectHome` | Գտնել տվյալների տարածքը, որին անմիջականորեն պատկանում է ակտիվի սահմանումը։ | Ցանկացած հաշիվ |
| `FindNfts` | Թվարկել NFT-ները։ | Ամբողջ մատյան |
| `FindNftById` | Գտնել մեկ NFT՝ ըստ ID-ի։ | Ամբողջ մատյան |
| `FindNftsByAccountId` | Թվարկել հաշվին պատկանող NFT-ները։ | Սուբյեկտ |
| `FindNftSaleOfferById` | Գտնել NFT-ի վաճառքի մեկ առաջարկ։ | Ամբողջ մատյան |
| `FindRwas` | Թվարկել իրական աշխարհի ակտիվների գրանցված լոտերը։ | Ամբողջ մատյան |

Այս հարցումները կարդում են ինքնության և հաստատությունների գրառումներ, որոնք ակտիվի սեփականատերը կարող է կցել սահմանմանը՝

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Թվարկել ակտիվի՝ առանձին անձանց համար սահմանված քաղաքականությունները կամ ընտրել դրանցից մեկը։ | Սահմանման սեփականատեր |
| `FindAssetUidEnrollmentV1` | Ցույց տալ, թե արդյոք ակտիվը պահանջում է բոլոր տիրապետողների ընդգրկումը։ | Սահմանման սեփականատեր |
| `FindAssetFiContextV1` | Վերադարձնել ակտիվի՝ ֆինանսական հաստատության համատեքստը։ | Սահմանման սեփականատեր |
| `FindAssetFiLinkV1` | Վերադարձնել հաստատությունը, որին դրամապանակը կապված է տվյալ ակտիվի համար։ | Սահմանման սեփականատերը կամ դրամապանակը |
| `FindAssetFiTransferReceiptV1` | Գտնել հաստատության փոխանցման մեկ անդորրագիր։ | Սահմանման սեփականատերը կամ դրամապանակը |

## Ֆինանսական գործիքներ {#financial-instruments}

Այս գրառումները ստեղծող հրահանգների մասին տե՛ս [Ֆինանսական գործիքներ](/hy/blockchain/financial-instruments.md)։

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindBonds` | Թվարկել պարտատոմսերը։ | Ամբողջ մատյան |
| `FindBondById` | Գտնել մեկ պարտատոմս։ | Ամբողջ մատյան |
| `FindRepoAgreements` | Թվարկել հետգնման համաձայնագրերը։ | Ամբողջ մատյան |
| `FindSettlementReceiptById` | Գտնել մեկ ավարտված վերջնահաշվարկի անդորրագիրը։ | Սուբյեկտ (վերջնահաշվարկի ID-ում նշված հաշիվը) |
| `FindFxCorridorPolicyRegistry` | Վերադարձնել FX միջանցքների բոլոր քաղաքականությունները։ | Ամբողջ մատյան |
| `FindFxCorridorPolicyById` | Գտնել մեկ FX միջանցքի քաղաքականություն։ | Ամբողջ մատյան |

## Էսքրոուի և ապացույցների գրառումներ {#escrow-and-proof-records}

Էսքրոուի հարցումները ցույց են տալիս [ակտիվների ներկառուցված էսքրոուի ISI-ներով](/hy/blockchain/escrow.md) ստեղծված գրառումները, այդ թվում՝ առևտրային հարթակի էսքրոուները, ակտիվների ընդհանուր արգելափակումները և պայմանական էսքրոուները։

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindAssetEscrows` | Թվարկել ակտիվների էսքրոուի գրառումները։ | Ամբողջ մատյան |
| `FindAssetEscrowById` | Գտնել ակտիվի մեկ էսքրոու՝ ըստ ID-ի։ | Ամբողջ մատյան |
| `FindAssetEscrowsBySeller` | Թվարկել ակտիվների էսքրոուները՝ ըստ վաճառողի։ | Սուբյեկտ (վաճառողը) |
| `FindAssetEscrowsByBuyer` | Թվարկել ակտիվների էսքրոուները՝ ըստ գնորդի։ | Սուբյեկտ (գնորդը) |
| `FindAssetEscrowsByStatus` | Թվարկել ակտիվների էսքրոուները՝ ըստ կարգավիճակի։ | Ամբողջ մատյան |
| `FindAssetEscrowsByAssetDefinitionV1` | Թվարկել ակտիվի մեկ սահմանման բոլոր էսքրոուները։ | Սահմանման սեփականատեր |
| `FindProofRecordById` | Գտնել ապացույցի մեկ գրառում՝ ըստ ID-ի։ | Ամբողջ մատյան |
| `FindProofRecords` | Թվարկել ապացույցների գրառումները։ | Ամբողջ մատյան |
| `FindProofRecordsByBackend` | Թվարկել ապացույցների գրառումները մեկ ապացուցման համակարգի համար։ | Ամբողջ մատյան |
| `FindProofRecordsByStatus` | Թվարկել ապացույցների գրառումները՝ ըստ կարգավիճակի։ | Ամբողջ մատյան |
| `FindExecutionProofVerificationById` | Գտնել կատարման մեկ ստուգված ապացույցի անդորրագիրը։ | Ցանկացած հաշիվ |

## SORA Nexus, Տվյալների մատչելիությունը եւ փաթեթները {#nexus-data-availability-and-packages}

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Թվարկել միջնորդավճարների հովանավորման ծրագրերը։ | Ամբողջ մատյան |
| `FindFeeSponsorProgramIds` | Թվարկել միջնորդավճարների հովանավորման ծրագրերի ID-ները։ | Ամբողջ մատյան |
| `FindFeeSponsorProgramById` | Գտնել միջնորդավճարների հովանավորման մեկ ծրագիր։ | Սուբյեկտ (հովանավորը) |
| `FindFeeSponsorProgramsBySponsor` | Թվարկել մեկ հովանավորի ծրագրերը։ | Սուբյեկտ (հովանավորը) |
| `FindDataspaceNameOwnerById` | Որոշել տվյալների տարածքի անվան սեփականատիրոջը։ | Ցանկացած հաշիվ |
| `FindDaPinIntentByTicket` | Գտնել տվյալների հասանելիության ամրացման մտադրությունը՝ ըստ տոմսի։ | Ամբողջ մատյան |
| `FindDaPinIntentByManifest` | Գտնել ամրացման մտադրությունը՝ ըստ մանիֆեստի հղման։ | Ամբողջ մատյան |
| `FindDaPinIntentByAlias` | Գտնել ամրացման մտադրությունը՝ ըստ այլանվան։ | Ամբողջ մատյան |
| `FindDaPinIntentByLaneEpochSequence` | Գտնել ամրացման մտադրությունը՝ ըստ գոտու, էպոխայի և հերթական համարի։ | Ամբողջ մատյան |
| `FindMusubiExactPackageV1` | Կարդալ մեկ կոնկրետ փաթեթի գրառումը և դրա ընթացիկ վերանայումները։ | Ցանկացած հաշիվ |
| `FindMusubiExactReleaseV1` | Կարդալ մեկ կոնկրետ թողարկման վիճակի պատկերը։ | Ցանկացած հաշիվ |
| `FindMusubiProviderBundleAttestationV1` | Կարդալ մեկ մատակարարի հավաստումը արխիվի փաթեթի վերաբերյալ։ | Ցանկացած հաշիվ |
| `FindMusubiResolverIndexV1` | Էջերով կարդալ կախվածությունների որոշման վերջնականացված ինդեքսը։ | Ցանկացած հաշիվ |
| `FindMusubiVersionsV1` | Էջերով կարդալ մեկ փաթեթի վերջնականացված տարբերակները։ | Ցանկացած հաշիվ |
| `FindMusubiMaintainersV1` | Էջերով կարդալ ընդունված սպասարկողներին և սպասող հրավերները։ | Ցանկացած հաշիվ |
| `FindMusubiArchiveLocationsV1` | Էջերով կարդալ մեկ արխիվի վերջնականացված SoraFS տեղակայությունները։ | Ցանկացած հաշիվ |
| `FindMusubiArchiveRetentionV1` | Էջերով կարդալ արխիվների պահպանման գրառումները։ | Ցանկացած հաշիվ |
| `FindMusubiAliasV1` | Կարդալ գլոբալ այլանվան ընթացիկ թիրախը և վերանայումը։ | Ցանկացած հաշիվ |
| `FindMusubiAliasHistoryV1` | Էջերով կարդալ գլոբալ այլանվան թիրախի փոփոխությունների անփոփոխելի պատմությունը։ | Ցանկացած հաշիվ |
| `FindMusubiOrderedPrefixV1` | Էջերով կարդալ մեկ կարգավորված կառուցվածքային նախածանցի փաթեթները։ | Ցանկացած հաշիվ |

## Օրակուլներ և սոցիալական կապակցումներ {#oracles-and-social-bindings}

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindOracleFeeds` | Թվարկել օրակուլների հոսքերը։ | Ցանկացած հաշիվ |
| `FindOracleFeedById` | Գտնել օրակուլի մեկ հոսք։ | Ցանկացած հաշիվ |
| `FindOracleHistoryByFeedId` | Թվարկել հոսքի պահպանված պատմությունը։ | Ամբողջ մատյան |
| `FindOracleProviderStatsByFeedId` | Թվարկել հոսքի մատակարարների վիճակագրությունը։ | Ամբողջ մատյան |
| `FindOracleProviderStatsByKey` | Գտնել մեկ հոսքի մեկ մատակարարի վիճակագրությունը։ | Ամբողջ մատյան |
| `FindOracleDisputes` | Թվարկել օրակուլների վերաբերյալ վեճերը։ | Ամբողջ մատյան |
| `FindOracleDisputesByFeedId` | Թվարկել հոսքի վերաբերյալ վեճերը։ | Ամբողջ մատյան |
| `FindOracleDisputeById` | Գտնել մեկ վեճ։ | Ամբողջ մատյան |
| `FindOracleChanges` | Թվարկել հոսքերի առաջարկված փոփոխությունները։ | Ամբողջ մատյան |
| `FindOracleChangeById` | Գտնել հոսքի մեկ առաջարկված փոփոխություն։ | Ամբողջ մատյան |
| `FindDefiOracleAttestationsByKey` | Թվարկել DeFi օրակուլի հավաստումները դոմենի և սուբյեկտի համար։ | Ամբողջ մատյան |
| `FindLatestDefiOracleAttestation` | Գտնել DeFi օրակուլի վերջին հավաստումը դոմենի և սուբյեկտի համար։ | Ամբողջ մատյան |
| `FindTwitterBindingByHash` | Հեշով որոշել Twitter-ի կապակցումը։ | Ամբողջ մատյան |
| `FindTwitterBindingsByUaid` | Թվարկել ունիվերսալ հաշվի Twitter կապակցումները։ | Ամբողջ մատյան |

## Տրիգերներ, պայմանագրեր, գործարքներ և բլոկներ {#triggers-contracts-transactions-and-blocks}

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindActiveTriggerIds` | Թվարկել ակտիվ տրիգերների ID-ները։ | Ամբողջ մատյան |
| `FindTriggers` | Թվարկել տրիգերները։ | Ամբողջ մատյան |
| `FindTriggerById` | Գտնել մեկ տրիգեր՝ ըստ ID-ի։ | Ամբողջ մատյան |
| `FindContractManifestByArtifactId` | Գտնել խելացի պայմանագրի մանիֆեստը՝ ըստ տվյալների տարածքի և կոդի հեշի։ | Ցանկացած հաշիվ |
| `FindGameSessionById` | Գտնել մեկ խաղային աշխատաշրջան։ | Ցանկացած հաշիվ |
| `FindReplayGameSessionById` | Գտնել վերարտադրման մեկ խաղային աշխատաշրջան՝ իր ստորագրված մուտքային տվյալներով։ | Ցանկացած հաշիվ |
| `FindTransactions` | Թվարկել ամրագրված գործարքները։ | Ամբողջ մատյան, կամ Սուբյեկտ, երբ ֆիլտրն ընտրում է մեկ կոնկրետ լիազորող հաշիվ |
| `FindBlocks` | Թվարկել բլոկները։ | Ամբողջ մատյան |
| `FindBlockHeaders` | Թվարկել բլոկների վերնագրերը։ | Ամբողջ մատյան |

## SoraFS {#sorafs}

SoraFS հարցումները կարդում են մատյանում պահվող՝ պահոցի գրառումները։

| Հարցում | Նշանակություն | Հասանելիություն |
| --- | --- | --- |
| `FindSorafsProviderOwner` | Որոշել SoraFS մատակարարի սեփականատիրոջը։ | Ցանկացած հաշիվ |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Կարդալ ամրացման մեկ մանիֆեստ կամ էջերով դիտել բոլորը։ | Ցանկացած հաշիվ |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Կարդալ պահոցի պատվերների ցուցակի քաղաքականությունը և հաշվիչները։ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Կարդալ պատվերները։ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Կարդալ պատվերի չեղարկումը։ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Կարդալ առևտրային գործարքները։ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Կարդալ վերջնահաշվարկների անդորրագրերը։ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Կարդալ վերջնահաշվարկների ալիքները։ | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Էջերով կարդալ պատվերների ցուցակի իրադարձությունները։ | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Կարդալ պահուստի և վարձավճարի քաղաքականությունը։ | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Կարդալ մատակարարների պահուստային հաշիվները։ | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Կարդալ պահուստի շարժերը։ | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Կարդալ պահուստի վերաբերյալ բողոքարկումները։ | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Էջերով կարդալ պահուստի իրադարձությունները։ | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Կարդալ վերանորոգման առաջադրանքները։ | Ցանկացած հաշիվ |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Կարդալ վերանորոգման հաշվիչներն ու իրադարձությունները։ | Ցանկացած հաշիվ |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Կարդալ պահպանման ապացույցների արդյունքները։ | Ցանկացած հաշիվ |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | Կարդալ PoP թողարկողի քաղաքականությունը և ռեեստրի հաշվիչները։ | Ցանկացած հաշիվ |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | Կարդալ PoP վկայականների հանձնառությունները։ | Ցանկացած հաշիվ |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | Կարդալ PoP հետկանչերը։ | Ցանկացած հաշիվ |
| `FindSorafsPopAuditDigestBySequence` | Կարդալ PoP աուդիտի մեկ գրառում։ | Ցանկացած հաշիվ |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Կարդալ քաղաքացիների գրավների հանձնառությունները։ | Ամբողջ մատյան |
| `FindSorafsReputationJournalAuthorityPolicy` | Կարդալ հեղինակության գրանցողի քաղաքականությունը։ | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` կամ `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Կարդալ հեղինակության գրառումները։ | Ցանկացած հաշիվ |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Կարդալ մոդերացիայի քաղաքականությունը և հաշվիչները։ | Ցանկացած հաշիվ |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Կարդալ մեկ բողոքարկում կամ գործ։ | Ցանկացած հաշիվ |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Կարդալ ժյուրիի անդամի հանձնառությունը կամ բացահայտումը։ | Ցանկացած հաշիվ |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Կարդալ առարկությունը կամ արդյունքը։ | Ցանկացած հաշիվ |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | Կարդալ չներկայանալու տույժերն ու իրադարձությունները։ | Ցանկացած հաշիվ |
| `FindSorafsModerationJurorEligibility` | Կարդալ, թե արդյոք ժյուրիի անդամն իրավասու է։ | Ժյուրիի անդամը կամ `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Կարդալ մոդերացիայի վիճակի ամբողջական պատկերը։ | `CanManageSorafsModeration` |

## Ֆիլտրում և էջավորում {#filtering-and-pagination}

Ֆիլտրելու, դասավորելու, դաշտեր ընտրելու և ցուցակների կուրսորներին հետևելու համար օգտագործեք հավաքածուների SDK կառուցիչները կամ CLI-ի `list` հրամանները։ Ստորագրված իտերացվող հարցումները վերադարձնում են ամբողջական տարրեր․ դրանց սելեկտորն ունի մեկ առանց տվյալների կառուցվածք և երբեք չի պրոյեկտում։ JSON կազմման ծրարը մերժում է անհայտ պարամետրերը, այդ թվում՝ `ids_projection`, `lane_id` և `dsid`։ Պահպանված կուրսորը գոյություն ունի միայն Torii-ի այն գործընթացում, որը սպասարկել է առաջին հարցումը, ուստի յուրաքանչյուր շարունակություն ուղարկեք նույն օրինակին, մինչև կուրսոր չմնա․ վերագործարկումից կամ պահուստային օրինակին անցնելուց հետո հարցումը սկսեք նորից։

| Պարամետր | Նշանակություն |
| --- | --- |
| `limit`, `offset` | Ընդհանուր քանի տող վերադարձնել և սկզբից քանիսը բաց թողնել։ |
| `fetch_size` | Քանի տող վերադարձնել մեկ խմբաքանակում։ Լռելյայն արժեքը 100 է, առավելագույնը՝ 10,000։ |
| `sort_by_metadata_key`, `order` | Տեսակավորել տողերն ըստ մետատվյալների բանալու՝ աճման կամ նվազման կարգով։ |

Եթե դեռ տողեր են մնում, պատասխանը պարունակում է կուրսոր։ Հաջորդ խմբաքանակը կարդալու համար կուրսորն ուղարկեք Torii-ի նույն վերջնակետին՝ նույն հաշվի ստորագրությամբ։
