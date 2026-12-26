---
translation_locale: ka
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# უფლებების ტოკენები {#permission-tokens}

უფლების ტოკენი ასახელებს ერთ ოპერაციას, რომლის შესრულებაც ანგარიშს შეუძლია, და ხშირად იმ კონკრეტულ ობიექტსაც, რომელსაც ის ეხება. ამ გვერდზე ჩამოთვლილია შემსრულებლის მონაცემთა მოდელის ტოკენების ყველა ტიპი, თითოეულისთვის საჭირო შიგთავსი და ის, ვის შეუძლია მისი მინიჭება. როლებისა და უფლებების კონცეპტუალური სახელმძღვანელოსთვის იხილეთ [უფლებები](/ka/blockchain/permissions.md).

უფლებების შემოწმებას შემსრულებელი უზრუნველყოფს. ამ გვერდის წესები ნაგულისხმევ შემსრულებელს აღწერს. ქსელს, რომელიც საკუთარ შემსრულებელს აყენებს, სხვა წესების გამოყენება შეუძლია.

## ტოკენის ფორმატი {#token-format}

ტოკენი არის JSON ობიექტი ველებით `name` და `payload`. შიგთავსი ასახელებს ობიექტს, რომელსაც ტოკენი ეხება:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

ველების გარეშე ტოკენის შიგთავსია `null`:

```json
{ "name": "CanSetParameters", "payload": null }
```

ქვემოთ მოცემულ ცხრილებში შიგთავსის სვეტში ტირე ნიშნავს `null`-ს. ტოკენების სახელები და შიგთავსი ზუსტად უნდა დაემთხვეს. ქსელი უარყოფს მინიჭებას, რომლის სახელიც უცნობია.

## ნაგულისხმევი ტოკენები {#default-tokens}

### კვანძები, პარამეტრები, როლები და შემსრულებელი {#peers-parameters-roles-and-executor}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanManagePeers` | — | კვანძების რეგისტრაცია ან რეგისტრაციის გაუქმება. |
| `CanSetParameters` | — | ჯაჭვზე არსებული კონფიგურაციის პარამეტრების დაყენება. |
| `CanSetHijiriParameters` | — | Hijiri-ს საკომისიოს პოლიტიკისა და ანგარიშების რისკის ჩანაწერების განახლება. საკომისიოს არცერთი გამოთვლა ამ ჩანაწერებს არ იყენებს. |
| `CanManageRoles` | — | როლების რეგისტრაცია, რეგისტრაციის გაუქმება, მინიჭება ან ჩამორთმევა. |
| `CanUpgradeExecutor` | — | შესრულების გარემოს შემსრულებლის განახლება. |

### დომენები {#domains}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanRegisterDomain` | — | დომენის რეგისტრაცია. |
| `CanUnregisterDomain` | `domain` | დომენის რეგისტრაციის გაუქმება. |
| `CanModifyDomainMetadata` | `domain` | დომენის მეტამონაცემების შეცვლა. |

### ანგარიშები და ფსევდონიმები {#accounts-and-aliases}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | ანგარიშის რეგისტრაცია დომენში. |
| `CanUnregisterAccount` | `account` | ანგარიშის რეგისტრაციის გაუქმება. |
| `CanModifyAccountMetadata` | `account` | ანგარიშის მეტამონაცემების შეცვლა. |
| `CanReplaceAccountController` | `account` | ანგარიშის კონტროლერის შეცვლა. |
| `CanManageAccountAlias` | `scope` | ანგარიშების ფსევდონიმების რეგისტრაცია, მიბმა ან განახლება მოქმედების არეში. |
| `CanResolveAccountAlias` | `scope` | ანგარიშის დადგენა ფსევდონიმით მოქმედების არეში. |
| `CanDelegateAccountAliasResolution` | `scope` | ანგარიშის ფსევდონიმით დადგენის წვდომის მინიჭება ან ჩამორთმევა მოქმედების არეში. |

`scope` ირჩევს ერთ ფსევდონიმს, ერთ დომენს ან ერთი მონაცემთა სივრცის ძირში არსებულ ფსევდონიმებს. ეს სამი სახე დამოუკიდებელია: დომენზე წვდომა მის მონაცემთა სივრცეზე წვდომას არ მოიცავს.

### აქტივები {#assets}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | აქტივის განსაზღვრების რეგისტრაციის გაუქმება. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | აქტივის განსაზღვრების მეტამონაცემების შეცვლა. |
| `CanManageAssetDefinitionAlias` | `scope` | აქტივის განსაზღვრებების ფსევდონიმების რეგისტრაცია, მიბმა, მოხსნა ან შეცვლა მოქმედების არეში. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | აქტივის განსაზღვრების კონფიდენციალურობის პოლიტიკისა და ვერიფიკატორის როლების მართვა. |
| `CanManageKagemushaWallet` | `asset_definition` | ხელმომწერის ანგარიშის რეგისტრაცია KAGEMUSHA სქემის რეზერვად. |
| `CanMintAssetWithDefinition` | `asset_definition` | კონკრეტული განსაზღვრების აქტივების გამოშვება. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | ერთი განსაზღვრების აქტივის გამოშვება ზუსტად ერთ ანგარიშზე. |
| `CanBurnAssetWithDefinition` | `asset_definition` | კონკრეტული განსაზღვრების აქტივების განადგურება. |
| `CanBurnAsset` | `asset` | აქტივის კონკრეტული ბალანსის განადგურება. |
| `CanTransferAssetWithDefinition` | `asset_definition` | კონკრეტული განსაზღვრების აქტივების გადარიცხვა. |
| `CanTransferAsset` | `asset` | აქტივის კონკრეტული ბალანსის გადარიცხვა. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | კონკრეტული განსაზღვრების ბალანსების მეტამონაცემების შეცვლა. |
| `CanModifyAssetMetadata` | `asset` | აქტივის კონკრეტული ბალანსის მეტამონაცემების შეცვლა. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | შემომავალი და გამავალი გადარიცხვების ჩართვა ან გამორთვა ერთი ანგარიშისა და აქტივისთვის. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | გადარიცხვების დღიური ლიმიტის დაყენება ანგარიშებისთვის, რომლებსაც ამ დომენსა და მონაცემთა სივრცეში ფსევდონიმი აქვთ. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | იმ უდიდესი ბალანსის დაყენება, რომელიც ერთ ანგარიშს შეიძლება ჰქონდეს. |

ბოლო სამი ტოკენისთვის იხილეთ [აქტივების გადარიცხვის კონტროლი](/ka/blockchain/financial-instruments.md#asset-transfer-controls).

### NFT {#nfts}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | NFT-ის რეგისტრაცია დომენში. |
| `CanUnregisterNft` | `nft` | NFT-ის რეგისტრაციის გაუქმება. |
| `CanTransferNft` | `nft` | NFT-ის გადაცემა. |
| `CanModifyNftMetadata` | `nft` | NFT-ის მეტამონაცემების შეცვლა. |

### ესქროუ და ანგარიშსწორება {#escrow-and-settlement}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | აქტივის სადავო ესქროუს შესახებ დავის გადაწყვეტა. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | ერთი ბალანსიდან თანხის ჩამოწერა ზუსტად ერთი ანგარიშსწორებისთვის. |
| `CanPrepareAmx` | `approval` | ზუსტად ერთი ჩამოწერის მომზადება მონაცემთა სივრცეებს შორის გადარიცხვისთვის. |
| `CanManageFxCorridors` | — | სავალუტო (FX) კორიდორების მმართველობის დელეგირება. |
| `CanSetFxCorridorPolicy` | `policy_id` | ერთი სავალუტო (FX) კორიდორის პოლიტიკის მომდევნო რევიზიის გამოქვეყნება. |

### ტრიგერები {#triggers}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | სხვა ანგარიშის სახელით შესრულებული ტრიგერის რეგისტრაცია. |
| `CanRegisterGlobalDataTrigger` | `authority` | მონაცემთა ტრიგერის რეგისტრაცია, რომელიც აკვირდება ობიექტებს, რომლებსაც მისი უფლებამოსილი ანგარიში არ ფლობს. |
| `CanExecuteTrigger` | `trigger` | ტრიგერის შესრულება. |
| `CanUnregisterTrigger` | `trigger` | ტრიგერის რეგისტრაციის გაუქმება. |
| `CanModifyTrigger` | `trigger` | ტრიგერის დარჩენილი გამეორებების რაოდენობის შეცვლა. |
| `CanModifyTriggerMetadata` | `trigger` | ტრიგერის მეტამონაცემების შეცვლა. |

### სმარტ-კონტრაქტები {#smart-contracts}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | კონტრაქტის გამოუყენებელი ბაიტკოდის წაშლა და სასიცოცხლო ციკლის ჰუკების დელეგირება. |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode`-ის მინიჭება ან ჩამორთმევა. |
| `CanUseContractPermission` | `contract`, `permission` | ერთი განთავსებული კონტრაქტის მიერ გამოცხადებული უფლების გამოყენება. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | ერთი განთავსებული კონტრაქტის სასიცოცხლო ციკლის ერთი ჰუკის გაშვება. |

კონტრაქტის კოდის რეგისტრაციას ტოკენი არ სჭირდება. ნებისმიერ რეგისტრირებულ ანგარიშს შეუძლია შემოწმებული არტეფაქტის რეგისტრაცია და მისი საფასურის გადახდა.

### რეესტრის მონაცემების წაკითხვა {#reading-ledger-data}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | რეესტრის მთელი მდგომარეობის წაკითხვა, მათ შორის ანგარიშების სიების, ბალანსების, ტრანზაქციებისა და ბლოკების. |
| `CanReadAccountData` | `account` | ერთი ანგარიშის არასაჯარო მონაცემების წაკითხვა. |
| `CanReadRestrictedDataspace` | `dataspace` | ერთი მონაცემთა სივრცის არასაჯარო მონაცემების წაკითხვა. |
| `CanReadCertifiedOriginals` | — | რესურსების სახელებისა და უფლებამოსილების სერტიფიცირებული ორიგინალების სრულად წაკითხვა. |
| `CanReadStateRow` | `table`, `key_hex` | გლობალური მდგომარეობის ზუსტად ერთი სტრიქონის წაკითხვა. |
| `CanReadStateScope` | `scope` | მდგომარეობის სტრიქონების წაკითხვა მმართველობის კონტროლქვეშ მყოფ ერთ არეში. |

გვერდზე [მოთხოვნები](/ka/reference/queries.md#who-can-run-a-query) ჩამოთვლილია, რომელ მოთხოვნებს სჭირდება ეს ტოკენები.

### მმართველობა {#governance}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | კონტრაქტის განთავსების შეთავაზება. |
| `CanProposeRuntimeChangeSet` | — | პარლამენტისთვის შესრულების გარემოს ცვლილებათა ნაკრების დაგეგმვის ან გაუქმების შეთავაზება. |
| `CanProposeSccpRouteGovernance` | — | SCCP-ის მმართველობის წინადადებების გაგზავნა პარლამენტში. |
| `CanSubmitGovernanceBallot` | `referendum_id` | რეფერენდუმზე ბიულეტენის გაგზავნა. |
| `CanEnactGovernance` | — | დამტკიცებული რეფერენდუმის ამოქმედება. |
| `CanManageParliament` | — | პარლამენტის პარამეტრებისა და წევრობის მართვა. |
| `CanSlashGovernanceLock` | `referendum_id` | რეფერენდუმზე ჩაკეტილი მმართველობის გირაოს ჩამოჭრა. |
| `CanRestituteGovernanceLock` | `referendum_id` | მმართველობის ჩამოჭრილი ჩაკეტილი გირაოს დაბრუნება გასაჩივრების შემდეგ. |
| `CanManageVerifyingKeys` | — | ვერიფიკაციის გასაღებების რეგისტრაცია და როტაცია. |
| `CanManageConsensusKeys` | — | კონსენსუსის გასაღებებისა და დამადასტურებელი კომიტეტების მართვა. |
| `CanManageConfidentialParams` | — | კონფიდენციალური პარამეტრების გამოქვეყნება და მათი სასიცოცხლო ციკლის მდგომარეობის შეცვლა. |
| `CanPublishContentBundle` | — | შიგთავსის ნაკრებების გამოქვეყნება გენეზისის შემდეგ. |

### მონაცემთა სივრცეები და საკომისიოს სპონსორები {#dataspaces-and-fee-sponsors}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | მონაცემთა სივრცის შესაძლებლობების მანიფესტების გამოქვეყნება. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | ერთი უნივერსალური ანგარიშის მანიფესტის გამოქვეყნება, შეცვლა, გაუქმება ან ვადაგასულად გამოცხადება. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | მანიფესტების მართვა ანგარიშებისთვის, რომლებსაც ერთ დომენში ფსევდონიმი აქვთ. |
| `CanManageFeeSponsorProgram` | `sponsor` | ერთი სპონსორის საკომისიოს სპონსორობის პროგრამების მართვა. |
| `CanEnrollFeeSponsorProgram` | `program_id` | ერთ სპონსორობის პროგრამაში ბენეფიციარების ჩარიცხვა ან იქიდან ამორიცხვა. |

### Soracloud {#soracloud}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanManageSoracloud` | — | Soracloud სერვისების მართვა. |
| `CanGovernSoracloudFhe` | — | Soracloud-ის დაშიფრული გამოთვლების პოლიტიკის მართვა. |

### SoraFS {#sorafs}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | მანიფესტის ფსევდონიმის მიბმა ან განახლება. |
| `CanDeclareSorafsCapacity` | — | პროვაიდერის საცავის ტევადობის გამოცხადება. |
| `CanSubmitSorafsTelemetry` | — | პროვაიდერის ტევადობის ტელემეტრიის გაგზავნა. |
| `CanFileSorafsCapacityDispute` | — | ტევადობის შესახებ დავის დაწყება. |
| `CanResolveSorafsCapacityDispute` | — | ტევადობის შესახებ დავის საბოლოო შედეგის ჩაწერა. |
| `CanIssueSorafsReplicationOrder` | — | რეპლიკაციის დავალებების გაცემა. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | ერთი პროვაიდერის რეპლიკაციის სამუშაოს დასრულება. |
| `CanSetSorafsPricing` | — | სატარიფო განაკვეთების დაყენება. |
| `CanSetSorafsReservePolicy` | — | რეზერვისა და იჯარის საფასურის რეესტრის მართვა. |
| `CanUpsertSorafsProviderCredit` | — | პროვაიდერის კრედიტის ჩანაწერების შექმნა ან განახლება. |
| `CanOperateSorafsRepair` | `provider_id` | ერთი პროვაიდერის აღდგენის დავალებების შესრულება. |
| `CanManageSorafsModeration` | — | მოდერაციის კენჭისყრების კონფიგურაცია, გახსნა, გადაწყვეტა და საბოლოოდ დადასტურება. |
| `CanManageSorafsPopRegistry` | — | PoP გამცემის პოლიტიკის გააქტიურება ან როტაცია. |
| `CanOperateSorafsPopIssuer` | — | PoP მოწმობებისა და მათი გაუქმების მდგომარეობის გამოქვეყნება. |
| `CanManageSorafsProofOutcomePolicy` | — | საცავის მტკიცებულებების ვალიდაციის გასაღებების გააქტიურება ან როტაცია. |
| `CanRecordSorafsProofOutcome` | `provider_id` | ერთი პროვაიდერის მტკიცებულებების შედეგების ჩაწერა. |
| `CanManageSorafsReputationJournalPolicy` | — | რეპუტაციის ჩამწერის პოლიტიკის გააქტიურება ან როტაცია. |
| `CanRecordSorafsReputationJournal` | — | რეპუტაციის ჩანაწერების გაგზავნა. |
| `CanManageSorafsStreamTokenGateway` | — | ნაკადის ტოკენების კარიბჭის პოლიტიკებისა და ოპერატორების მართვა. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | ნაკადის ტოკენების ერთი კარიბჭის ოპერირება. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | ნაკადის ტოკენების ერთი კარიბჭის შემოწმება დამკვირვებლის სტატუსით. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | ნაკადის ტოკენების პასუხისმგებელი შენახვის კონფიგურაცია, რეგისტრაცია ან გაუქმება. |
| `CanOperateSorafsStreamToken` | `provider_id` | ნაკადის ტოკენების ოპერაციების დარეზერვება, დასრულება ან ვადაგასულად გამოცხადება. |
| `CanCheckSorafsStreamToken` | `provider_id` | ნაკადის ტოკენების ოპერაციების შემოწმება დამკვირვებლის სტატუსით. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | საბოლოო ეტაპზე გადაყვანის პასუხისმგებელი შენახვის კონფიგურაცია, რეგისტრაცია ან გაუქმება. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | საბოლოო ეტაპზე გადაყვანის ოპერაციების დარეზერვება, დასრულება ან ვადაგასულად გამოცხადება. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | საბოლოო ეტაპზე გადაყვანის ხელმოწერის შემოწმება დამკვირვებლის სტატუსით. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | ტრანზაქციების ანგარიშის პასუხისმგებელი შენახვის კონფიგურაცია, რეგისტრაცია ან გაუქმება. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | ტრანზაქციების ანგარიშის პასუხისმგებელი შენახვის შემოწმება დამკვირვებლის სტატუსით. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | ტოპოლოგიის ხელმომწერის პასუხისმგებელი შენახვის კონფიგურაცია, რეგისტრაცია ან გაუქმება. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | ტოპოლოგიის დამტკიცების დარეზერვება, დასრულება ან ვადაგასულად გამოცხადება. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | ტოპოლოგიის დამტკიცების შემოწმება დამკვირვებლის სტატუსით. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | ვერსიის მანიფესტის პასუხისმგებელი შენახვის კონფიგურაცია, რეგისტრაცია ან გაუქმება. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | ვერსიის მანიფესტის ოპერაციების დარეზერვება, დასრულება ან ვადაგასულად გამოცხადება. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | ვერსიის მანიფესტის უფლებამოსილების შემოწმება დამკვირვებლის სტატუსით. |

### SoraNet და ორაკულები {#soranet-and-oracles}

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | იმის განსაზღვრა, ვის შეუძლია VPN-ის ფასის შეფასებების გაცემა. |
| `CanIssueSoranetVpnQuote` | — | VPN-ის იჯარის ფასის ხელმოწერილი შეფასებების გაცემა. |
| `CanIngestSoranetPrivacy` | — | SoraNet-ის კონფიდენციალურობის მოვლენების ან წილების გაგზავნა. |
| `CanRegisterOracleFeed` | — | ორაკულის მონაცემთა არხების რეგისტრაცია. |
| `CanProposeOracleChange` | — | ორაკულის მონაცემთა არხების ცვლილებების შეთავაზება. |
| `CanVoteOracleChangeStage` | `stage` | ხმის მიცემა ორაკულის ცვლილების ერთ ეტაპზე. |
| `CanRollbackOracleChange` | — | ორაკულის ცვლილების უკან დაბრუნება. |
| `CanResolveOracleDispute` | — | ორაკულის შესახებ დავების გადაწყვეტა. |
| `CanManageTwitterBindings` | — | Twitter-ის მიბმების ჩაწერა ან გაუქმება. |

### NEVO DPN {#nevo-dpn}

ეს ტოკენები ანგარიშებს NEVO DPN კონტრაქტებში როლებს ანიჭებს.

| უფლების ტოკენი | შიგთავსი | ოპერაცია |
| --- | --- | --- |
| `DpnAdmin` | — | კონტრაქტების ადმინისტრირება და DPN-ის სხვა ტოკენების მართვა. |
| `DpnUser` | — | მონაწილეობა აპლიკაციის მომხმარებლის სტატუსით. |
| `DpnInori` | — | Inori სამუშაო პროცესის გაშვება. |
| `DpnSettlement` | — | ანგარიშსწორებების ხელმოწერა. |
| `DpnEprGuard` | — | EPR წყაროს დამცველის ფუნქციის შესრულება. |
| `CanGrantDpnUserForAccountDomain` | `domain` | `DpnUser`-ის მინიჭება ანგარიშებისთვის, რომლებსაც ერთ დომენში ფსევდონიმი აქვთ. |

## ვის შეუძლია ტოკენის მინიჭება {#who-can-grant-a-token}

გენეზისის შემდეგ ტოკენის მინიჭება ან ჩამორთმევა ორი სახის ანგარიშს შეუძლია:

- **ტოკენში დასახელებული ობიექტის მფლობელს.** მაგალითად, აქტივის განსაზღვრების მფლობელს შეუძლია `CanMintAssetWithDefinition`-ის მინიჭება, აქტივის მფლობელს — `CanTransferAsset`-ის, დომენის მფლობელს კი — `CanRegisterNft`-ის.
- **ანგარიშს, რომელსაც უკვე აქვს ზუსტად იგივე ტოკენი.** მას შეუძლია ტოკენი სხვას გადასცეს.

ამ ტოკენების გადაცემა მათ მფლობელს არ შეუძლია. მათი მინიჭება ან ჩამორთმევა მხოლოდ ნაჩვენებ ანგარიშს შეუძლია:

| უფლების ტოკენი | ვინ ანიჭებს მას |
| --- | --- |
| `CanReadAccountData` | ტოკენში დასახელებული ანგარიში. |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData`-ს მფლობელი. |
| `CanResolveAccountAlias` | ფსევდონიმის არის მფლობელი ან ამ არისთვის `CanDelegateAccountAliasResolution`-ის მფლობელი. |
| `CanManageAssetDefinitionAlias` ზუსტად ერთი ფსევდონიმისთვის | ფსევდონიმის არის მფლობელი. |
| `CanExecuteSettlement`, `CanPrepareAmx` | იმ ბალანსის მფლობელი, საიდანაც თანხა ჩამოიწერება. |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors`-ის მფლობელი. |
| `CanManageFeeSponsorProgram` | სპონსორის ანგარიში. |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement`-ის მფლობელი. |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers`-ის მფლობელი. |
| `CanGrantDpnUserForAccountDomain` და `Dpn` ტოკენები | ანგარიში, რომელსაც `DpnAdmin` უშუალოდ აქვს. |

ფართო უფლებების მქონე ზოგიერთი ტოკენის მინიჭება ან ჩამორთმევა მხოლოდ გენეზისის ბლოკში შეიძლება. მათი მფლობელები ქსელის გაშვებამდე დაგეგმეთ:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## ტოკენები, რომლებსაც გააქტიურება სჭირდება {#tokens-that-need-activation}

ნაგულისხმევი შემსრულებელი ამ ტოკენებს არ იღებს, სანამ მმართველობა არ გაააქტიურებს ფუნქციას, რომელიც მათ იყენებს:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger`-ს პარლამენტი ზუსტად ერთ ანგარიშს ანიჭებს. როლი მას ვერ შეიცავს.

## მფლობელობა {#ownership}

უფლების ტოკენები, რომლებიც მფლობელზეა დამოკიდებული, ობიექტების იმ კანონიკურ ID-ებზე უნდა მიუთითებდეს, რომლებსაც მონაცემთა მიმდინარე მოდელი იყენებს. მაგალითად, ანგარიშის უფლებები ანგარიშების კანონიკურ უდომენო ID-ებზე მიუთითებს, დომენის უფლებები — `domain.dataspace` ფორმის დომენის ID-ებზე, აქტივის უფლებები კი — აქტივის განსაზღვრების ან აქტივის კანონიკურ ID-ებზე.

როცა ტრანზაქცია ავტორიზაციის შეცდომით სრულდება, ორივე მხარე შეამოწმეთ:

- ანგარიში, რომელიც ტრანზაქციას ხელს აწერს, მოსალოდნელი კანონიკური ანგარიშია
- უფლების ტოკენი ან როლი ობიექტის ზუსტად იმ ID-ისთვისაა მინიჭებული, რომელიც ინსტრუქციაშია გამოყენებული
