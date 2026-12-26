---
translation_locale: hy
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Թույլտվության թոքեններ {#permission-tokens}

Թույլտվության թոքենը նշում է մեկ գործողություն, որը հաշիվը կարող է կատարել, և հաճախ նաև ճշգրիտ օբյեկտը, որին այն վերաբերում է։ Այս էջում թվարկված են կատարիչի տվյալների մոդելի բոլոր թոքենների տիպերը, յուրաքանչյուրին անհրաժեշտ բովանդակությունը և այն տրամադրելու իրավունք ունեցողները։ Դերերի և թույլտվությունների հայեցակարգային ուղեցույցի համար տե՛ս [Թույլտվություններ](/hy/blockchain/permissions.md)։

Թույլտվությունները ստուգում է կատարիչը։ Այս էջի կանոնները նկարագրում են լռելյայն կատարիչը։ Սեփական կատարիչ տեղադրած ցանցը կարող է կիրառել այլ կանոններ։

## Թոքենի ձևաչափ {#token-format}

Թոքենը `name` և `payload` ունեցող JSON օբյեկտ է։ Բովանդակությունը նշում է օբյեկտը, որին վերաբերում է թոքենը՝

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

Դաշտեր չունեցող թոքենի բովանդակությունը `null` է՝

```json
{ "name": "CanSetParameters", "payload": null }
```

Ստորև բերված աղյուսակներում բովանդակության սյունակի գծիկը նշանակում է `null`։ Թոքենների անուններն ու բովանդակությունը պետք է ճշգրտորեն համընկնեն։ Ցանցը մերժում է անհայտ անունով թոքենի տրամադրումը։

## Լռելյայն թոքեններ {#default-tokens}

### Հանգույցներ, պարամետրեր, դերեր և կատարիչ {#peers-parameters-roles-and-executor}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanManagePeers` | — | Գրանցել կամ գրանցումից հանել հանգույցներ։ |
| `CanSetParameters` | — | Սահմանել շղթայում պահվող կազմաձևման պարամետրերը։ |
| `CanSetHijiriParameters` | — | Թարմացնել Hijiri միջնորդավճարների քաղաքականությունը և հաշիվների ռիսկի գրառումները։ Միջնորդավճարի ոչ մի հաշվարկ չի օգտագործում այդ գրառումները։ |
| `CanManageRoles` | — | Գրանցել, գրանցումից հանել, տրամադրել կամ հետ կանչել դերեր։ |
| `CanUpgradeExecutor` | — | Թարմացնել կատարման միջավայրի կատարիչը։ |

### Դոմեններ {#domains}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanRegisterDomain` | — | Գրանցել դոմեն։ |
| `CanUnregisterDomain` | `domain` | Դոմենը հանել գրանցումից։ |
| `CanModifyDomainMetadata` | `domain` | Փոփոխել դոմենի մետատվյալները։ |

### Հաշիվներ և այլանուններ {#accounts-and-aliases}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Գրանցել հաշիվ դոմենի ներսում։ |
| `CanUnregisterAccount` | `account` | Հաշիվը հանել գրանցումից։ |
| `CanModifyAccountMetadata` | `account` | Փոփոխել հաշվի մետատվյալները։ |
| `CanReplaceAccountController` | `account` | Փոխարինել հաշվի վերահսկիչը։ |
| `CanManageAccountAlias` | `scope` | Գրանցել, կապել կամ թարմացնել հաշիվների այլանունները որոշակի շրջանակում։ |
| `CanResolveAccountAlias` | `scope` | Որոշել, թե ինչ հաշիվների են համապատասխանում այլանունները որոշակի շրջանակում։ |
| `CanDelegateAccountAliasResolution` | `scope` | Տրամադրել կամ հետ կանչել այլանունների որոշման հասանելիությունը որոշակի շրջանակում։ |

`scope`-ն ընտրում է մեկ այլանուն, մեկ դոմեն կամ մեկ տվյալների տարածքի արմատում գտնվող այլանունները։ Այս երեք տեսակներն անկախ են. դոմենի հասանելիությունը չի ներառում դրա տվյալների տարածքի հասանելիությունը։

### Ակտիվներ {#assets}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Ակտիվի սահմանումը հանել գրանցումից։ |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Փոփոխել ակտիվի սահմանման մետատվյալները։ |
| `CanManageAssetDefinitionAlias` | `scope` | Գրանցել, կապել, մաքրել կամ փոխարինել ակտիվների սահմանումների այլանունները որոշակի շրջանակում։ |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Կառավարել ակտիվի սահմանման կոնֆիդենցիալության քաղաքականությունը և ստուգիչի դերերը։ |
| `CanManageKagemushaWallet` | `asset_definition` | Ստորագրողի հաշիվը գրանցել որպես KAGEMUSHA սխեմայի պահուստ։ |
| `CanMintAssetWithDefinition` | `asset_definition` | Թողարկել որոշակի սահմանման ակտիվներ։ |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Մեկ սահմանման ակտիվ թողարկել մեկ կոնկրետ հաշվի։ |
| `CanBurnAssetWithDefinition` | `asset_definition` | Ոչնչացնել որոշակի սահմանման ակտիվներ։ |
| `CanBurnAsset` | `asset` | Ոչնչացնել ակտիվի որոշակի մնացորդ։ |
| `CanTransferAssetWithDefinition` | `asset_definition` | Փոխանցել որոշակի սահմանման ակտիվներ։ |
| `CanTransferAsset` | `asset` | Փոխանցել ակտիվի որոշակի մնացորդ։ |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Փոփոխել որոշակի սահմանման մնացորդների մետատվյալները։ |
| `CanModifyAssetMetadata` | `asset` | Փոփոխել ակտիվի որոշակի մնացորդի մետատվյալները։ |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Միացնել կամ անջատել մուտքային և ելքային փոխանցումները մեկ հաշվի և ակտիվի համար։ |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Սահմանել փոխանցումների օրական սահմանաչափ այն հաշիվների համար, որոնք այլանուն ունեն այդ դոմենում և տվյալների տարածքում։ |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Սահմանել առավելագույն մնացորդը, որը կարող է ունենալ մեկ հաշիվը։ |

Վերջին երեք թոքենների մասին տե՛ս [Ակտիվների փոխանցման վերահսկում](/hy/blockchain/financial-instruments.md#asset-transfer-controls)։

### NFT {#nfts}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Գրանցել NFT դոմենում։ |
| `CanUnregisterNft` | `nft` | NFT-ն հանել գրանցումից։ |
| `CanTransferNft` | `nft` | Փոխանցել NFT։ |
| `CanModifyNftMetadata` | `nft` | Փոփոխել NFT-ի մետատվյալները։ |

### Էսքրոու և վերջնահաշվարկ {#escrow-and-settlement}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Լուծել ակտիվի վիճարկվող էսքրոուն։ |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Գումար դուրս գրել մեկ մնացորդից մեկ կոնկրետ վերջնահաշվարկի համար։ |
| `CanPrepareAmx` | `approval` | Նախապատրաստել մեկ կոնկրետ դուրսգրում տվյալների տարածքների միջև փոխանցման համար։ |
| `CanManageFxCorridors` | — | Պատվիրակել FX միջանցքների կառավարումը։ |
| `CanSetFxCorridorPolicy` | `policy_id` | Հրապարակել մեկ FX միջանցքի քաղաքականության հաջորդ վերանայումը։ |

### Տրիգերներ {#triggers}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Գրանցել տրիգեր, որը գործարկվում է մեկ այլ հաշվի անունից։ |
| `CanRegisterGlobalDataTrigger` | `authority` | Գրանցել տվյալների տրիգեր, որը հետևում է այնպիսի օբյեկտների, որոնց սեփականատերը դրա լիազորող հաշիվը չէ։ |
| `CanExecuteTrigger` | `trigger` | Գործարկել տրիգերը։ |
| `CanUnregisterTrigger` | `trigger` | Տրիգերը հանել գրանցումից։ |
| `CanModifyTrigger` | `trigger` | Փոխել տրիգերի մնացած կրկնությունների քանակը։ |
| `CanModifyTriggerMetadata` | `trigger` | Փոփոխել տրիգերի մետատվյալները։ |

### Խելացի պայմանագրեր {#smart-contracts}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | Հեռացնել պայմանագրերի չօգտագործվող բայթկոդը և պատվիրակել կենսացիկլի հուքերը։ |
| `CanGrantSmartContractCodeManagement` | — | Տրամադրել կամ հետ կանչել `CanManageSmartContractCode`-ը։ |
| `CanUseContractPermission` | `contract`, `permission` | Օգտագործել թույլտվություն, որը հայտարարում է տեղակայված մեկ պայմանագիր։ |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Գործարկել տեղակայված մեկ պայմանագրի կենսացիկլի մեկ հուք։ |

Պայմանագրի կոդը գրանցելու համար թոքեն անհրաժեշտ չէ։ Ցանկացած գրանցված հաշիվ կարող է գրանցել ստուգված արտեֆակտ և վճարել դրա համար։

### Մատյանի տվյալների ընթերցում {#reading-ledger-data}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Կարդալ մատյանի ամբողջ վիճակը, այդ թվում՝ հաշիվների ցանկերը, մնացորդները, գործարքները և բլոկները։ |
| `CanReadAccountData` | `account` | Կարդալ մեկ հաշվի գաղտնի տվյալները։ |
| `CanReadRestrictedDataspace` | `dataspace` | Կարդալ մեկ տվյալների տարածքի ոչ հանրային տվյալները։ |
| `CanReadCertifiedOriginals` | — | Կարդալ ռեսուրսների անունների և լիազորությունների հավաստագրված ամբողջական բնօրինակները։ |
| `CanReadStateRow` | `table`, `key_hex` | Կարդալ գլոբալ վիճակի մեկ կոնկրետ տող։ |
| `CanReadStateScope` | `scope` | Կարդալ վիճակի տողերը մեկ կառավարվող շրջանակում։ |

[Հարցումներ](/hy/reference/queries.md#who-can-run-a-query) էջում նշված է, թե որ հարցումներին են անհրաժեշտ այս թոքենները։

### Կառավարում {#governance}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Առաջարկել պայմանագրի տեղակայում։ |
| `CanProposeRuntimeChangeSet` | — | Առաջարկել, որ Խորհրդարանը պլանավորի կամ չեղարկի կատարման միջավայրի փոփոխությունների փաթեթ։ |
| `CanProposeSccpRouteGovernance` | — | SCCP կառավարման առաջարկներ ներկայացնել Խորհրդարանին։ |
| `CanSubmitGovernanceBallot` | `referendum_id` | Ներկայացնել քվեաթերթիկ հանրաքվեի համար։ |
| `CanEnactGovernance` | — | Կիրարկել հաստատված հանրաքվեն։ |
| `CanManageParliament` | — | Կառավարել Խորհրդարանի պարամետրերն ու անդամությունը։ |
| `CanSlashGovernanceLock` | `referendum_id` | Տուգանային կրճատման ենթարկել հանրաքվեի համար արգելափակված կառավարման գրավները։ |
| `CanRestituteGovernanceLock` | `referendum_id` | Բողոքարկումից հետո վերադարձնել տուգանային կրճատման ենթարկված՝ արգելափակված կառավարման գրավները։ |
| `CanManageVerifyingKeys` | — | Գրանցել և փոխարինել ստուգման բանալիները։ |
| `CanManageConsensusKeys` | — | Կառավարել կոնսենսուսի բանալիները և հավանություն տվող կոմիտեները։ |
| `CanManageConfidentialParams` | — | Հրապարակել կոնֆիդենցիալության պարամետրեր և փոխել դրանց կենսացիկլի վիճակը։ |
| `CanPublishContentBundle` | — | Գենեզիսից հետո հրապարակել բովանդակության փաթեթներ։ |

### Տվյալների տարածքներ և միջնորդավճարների հովանավորներ {#dataspaces-and-fee-sponsors}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Հրապարակել հնարավորությունների մանիֆեստներ տվյալների տարածքի համար։ |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Հրապարակել, փոխարինել, հետ կանչել կամ ժամկետանց դարձնել մեկ ունիվերսալ հաշվի մանիֆեստը։ |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Կառավարել մեկ դոմենում այլանուն ունեցող հաշիվների մանիֆեստները։ |
| `CanManageFeeSponsorProgram` | `sponsor` | Կառավարել մեկ հովանավորի՝ միջնորդավճարների հովանավորման ծրագրերը։ |
| `CanEnrollFeeSponsorProgram` | `program_id` | Ընդգրկել կամ հեռացնել հովանավորման մեկ ծրագրի շահառուներին։ |

### Soracloud {#soracloud}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanManageSoracloud` | — | Կառավարել Soracloud ծառայությունները։ |
| `CanGovernSoracloudFhe` | — | Կառավարել Soracloud-ի գաղտնագրված հաշվարկների քաղաքականությունը։ |

### SoraFS {#sorafs}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Կապել կամ թարմացնել մանիֆեստի այլանունը։ |
| `CanDeclareSorafsCapacity` | — | Հայտարարել մատակարարի պահոցի տարողությունը։ |
| `CanSubmitSorafsTelemetry` | — | Ուղարկել մատակարարի տարողության տելեմետրիան։ |
| `CanFileSorafsCapacityDispute` | — | Ներկայացնել տարողության վերաբերյալ վեճ։ |
| `CanResolveSorafsCapacityDispute` | — | Գրանցել տարողության վերաբերյալ վեճի վերջնական արդյունքը։ |
| `CanIssueSorafsReplicationOrder` | — | Տալ կրկնօրինակման պատվերներ։ |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Ավարտել մեկ մատակարարի կրկնօրինակման աշխատանքը։ |
| `CanSetSorafsPricing` | — | Սահմանել սակագների ժամանակացույցերը։ |
| `CanSetSorafsReservePolicy` | — | Կառավարել պահուստի և վարձավճարի մատյանը։ |
| `CanUpsertSorafsProviderCredit` | — | Ստեղծել կամ թարմացնել մատակարարի կրեդիտային գրառումները։ |
| `CanOperateSorafsRepair` | `provider_id` | Մշակել մեկ մատակարարի վերանորոգման հայտերը։ |
| `CanManageSorafsModeration` | — | Կազմաձևել, բացել, լուծել և վերջնականացնել մոդերացիայի քվեարկությունները։ |
| `CanManageSorafsPopRegistry` | — | Ակտիվացնել կամ փոխարինել PoP թողարկողի քաղաքականությունը։ |
| `CanOperateSorafsPopIssuer` | — | Հրապարակել PoP վկայականների և հետկանչերի վիճակը։ |
| `CanManageSorafsProofOutcomePolicy` | — | Ակտիվացնել կամ փոխարինել պահպանման ապացույցների վավերացման բանալիները։ |
| `CanRecordSorafsProofOutcome` | `provider_id` | Գրանցել մեկ մատակարարի ապացույցների արդյունքները։ |
| `CanManageSorafsReputationJournalPolicy` | — | Ակտիվացնել կամ փոխարինել հեղինակության գրանցողի քաղաքականությունը։ |
| `CanRecordSorafsReputationJournal` | — | Ներկայացնել հեղինակության գրառումներ։ |
| `CanManageSorafsStreamTokenGateway` | — | Կառավարել հոսքի թոքենների դարպասի քաղաքականություններն ու օպերատորներին։ |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Շահագործել հոսքի թոքենների մեկ դարպաս։ |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Ստուգել հոսքի թոքենների մեկ դարպաս՝ որպես դիտորդ։ |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Կազմաձևել, ընդգրկել կամ հետ կանչել հոսքի թոքենների պահառությունը։ |
| `CanOperateSorafsStreamToken` | `provider_id` | Պահուստավորել, ավարտել կամ ժամկետանց դարձնել հոսքի թոքենների գործողությունները։ |
| `CanCheckSorafsStreamToken` | `provider_id` | Ստուգել հոսքի թոքենների գործողությունները՝ որպես դիտորդ։ |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Կազմաձևել, ընդգրկել կամ հետ կանչել վերջնական փուլ անցման պահառությունը։ |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Պահուստավորել, ավարտել կամ ժամկետանց դարձնել վերջնական փուլ անցման գործողությունները։ |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Ստուգել վերջնական փուլ անցման ստորագրումը՝ որպես դիտորդ։ |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Կազմաձևել, ընդգրկել կամ հետ կանչել գործարքների հաշվի պահառությունը։ |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Ստուգել գործարքների հաշվի պահառությունը՝ որպես դիտորդ։ |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Կազմաձևել, ընդգրկել կամ հետ կանչել տոպոլոգիան ստորագրողի պահառությունը։ |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Պահուստավորել, ավարտել կամ ժամկետանց դարձնել տոպոլոգիայի հաստատումը։ |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Ստուգել տոպոլոգիայի հաստատումը՝ որպես դիտորդ։ |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Կազմաձևել, ընդգրկել կամ հետ կանչել թողարկման մանիֆեստի պահառությունը։ |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Պահուստավորել, ավարտել կամ ժամկետանց դարձնել թողարկման մանիֆեստի գործողությունները։ |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Ստուգել թողարկման մանիֆեստի լիազորությունը՝ որպես դիտորդ։ |

### SoraNet և օրակուլներ {#soranet-and-oracles}

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | Ընտրել, թե ով կարող է տրամադրել VPN-ի գնի գնահատումներ։ |
| `CanIssueSoranetVpnQuote` | — | Տրամադրել VPN-ի վարձակալության գնի ստորագրված գնահատումներ։ |
| `CanIngestSoranetPrivacy` | — | Ուղարկել SoraNet-ի գաղտնիության իրադարձություններ կամ մասնաբաժիններ։ |
| `CanRegisterOracleFeed` | — | Գրանցել օրակուլի հոսքեր։ |
| `CanProposeOracleChange` | — | Առաջարկել օրակուլի հոսքի փոփոխություններ։ |
| `CanVoteOracleChangeStage` | `stage` | Քվեարկել օրակուլի փոփոխության մեկ փուլում։ |
| `CanRollbackOracleChange` | — | Հետարկել օրակուլի փոփոխությունը։ |
| `CanResolveOracleDispute` | — | Լուծել օրակուլների վերաբերյալ վեճերը։ |
| `CanManageTwitterBindings` | — | Գրանցել կամ հետ կանչել Twitter-ի կապակցումները։ |

### NEVO DPN {#nevo-dpn}

Այս թոքենները հաշիվներին տալիս են իրենց դերերը NEVO DPN պայմանագրերում։

| Թույլտվության թոքեն | Բովանդակություն | Գործողություն |
| --- | --- | --- |
| `DpnAdmin` | — | Կառավարել պայմանագրերը և DPN-ի մյուս թոքենները։ |
| `DpnUser` | — | Մասնակցել որպես հավելվածի օգտատեր։ |
| `DpnInori` | — | Կատարել Inori աշխատանքային գործընթացը։ |
| `DpnSettlement` | — | Ստորագրել վերջնահաշվարկները։ |
| `DpnEprGuard` | — | Հանդես գալ որպես EPR աղբյուրի պահապան։ |
| `CanGrantDpnUserForAccountDomain` | `domain` | `DpnUser`-ը տրամադրել մեկ դոմենում այլանուն ունեցող հաշիվներին։ |

## Ով կարող է թոքեն տրամադրել {#who-can-grant-a-token}

Գենեզիսից հետո թոքենը կարող են տրամադրել կամ հետ կանչել երկու տեսակի հաշիվներ՝

- **Թոքենում նշված օբյեկտի սեփականատերը։** Օրինակ՝ ակտիվի սահմանման սեփականատերը կարող է տրամադրել `CanMintAssetWithDefinition`, ակտիվի տիրապետողը՝ `CanTransferAsset`, իսկ դոմենի սեփականատերը՝ `CanRegisterNft`։
- **Հաշիվը, որն արդեն ունի ճիշտ նույն թոքենը։** Այն կարող է թոքենը փոխանցել ուրիշներին։

Հետևյալ թոքենները տիրապետողը չի կարող փոխանցել ուրիշներին։ Դրանք տրամադրել կամ հետ կանչել կարող է միայն նշված հաշիվը՝

| Թույլտվության թոքեն | Ով է տրամադրում |
| --- | --- |
| `CanReadAccountData` | Թոքենում նշված հաշիվը։ |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData`-ի տիրապետողը։ |
| `CanResolveAccountAlias` | Այլանվան շրջանակի սեփականատերը կամ այդ շրջանակի համար `CanDelegateAccountAliasResolution`-ի տիրապետողը։ |
| `CanManageAssetDefinitionAlias`՝ մեկ կոնկրետ այլանվան համար | Այլանվան շրջանակի սեփականատերը։ |
| `CanExecuteSettlement`, `CanPrepareAmx` | Այն մնացորդի սեփականատերը, որից դուրս է գրվում գումարը։ |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors`-ի տիրապետողը։ |
| `CanManageFeeSponsorProgram` | Հովանավորի հաշիվը։ |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement`-ի տիրապետողը։ |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers`-ի տիրապետողը։ |
| `CanGrantDpnUserForAccountDomain` և `Dpn` թոքենները | Հաշիվը, որն անմիջականորեն տիրապետում է `DpnAdmin`-ին։ |

Մեծ լիազորություններ տվող որոշ թոքեններ կարելի է տրամադրել կամ հետ կանչել միայն գենեզիսի բլոկում։ Որոշեք դրանց տիրապետողներին նախքան ցանցը գործարկելը՝

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Ակտիվացում պահանջող թոքեններ {#tokens-that-need-activation}

Լռելյայն կատարիչն այս թոքենները չի ընդունում, քանի դեռ կառավարումը չի ակտիվացրել դրանք օգտագործող հնարավորությունը՝

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger`-ը Խորհրդարանը տրամադրում է մեկ կոնկրետ հաշվի։ Դերը չի կարող պարունակել այն։

## Սեփականություն {#ownership}

Սեփականատիրոջից կախված թույլտվության թոքենները պետք է հղվեն տվյալների ընթացիկ մոդելի օգտագործած օբյեկտների կանոնիկ ID-ներին։ Օրինակ՝ հաշիվների թույլտվությունները հղվում են հաշիվների՝ դոմեն չպարունակող կանոնիկ ID-ներին, դոմենների թույլտվությունները՝ `domain.dataspace` ձևի դոմենների ID-ներին, իսկ ակտիվների թույլտվությունները՝ ակտիվի սահմանման կամ ակտիվի կանոնիկ ID-ներին։

Երբ գործարքը ձախողվում է լիազորման սխալով, ստուգեք երկու կողմն էլ՝

- գործարքն ստորագրող հաշիվն ակնկալվող կանոնիկ հաշիվն է
- թույլտվության թոքենը կամ դերը տրամադրվել է օբյեկտի հենց այն ID-ի համար, որն օգտագործված է հրահանգում
