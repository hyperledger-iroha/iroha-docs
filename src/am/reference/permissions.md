---
translation_locale: am
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የፈቃድ ቶከኖች {#permission-tokens}

የፈቃድ ቶከን አንድ መለያ ሊፈጽመው የሚችለውን አንድ ክዋኔ፣ ብዙውን ጊዜም ክዋኔው የሚፈጸምበትን አካል በትክክል ይለያል። ይህ ገጽ በአስፈጻሚው የውሂብ ሞዴል ውስጥ ያሉትን የቶከን ዓይነቶች በሙሉ፣ እያንዳንዱ የሚፈልገውን ይዘትና ማን ሊሰጠው እንደሚችል ይዘረዝራል። ስለ ሚናዎችና ፈቃዶች መሠረታዊ ጽንሰ ሐሳቦች ለማወቅ [ፈቃዶች](/am/blockchain/permissions.md) የሚለውን መመሪያ ይመልከቱ።

አስፈጻሚው የፈቃድ ፍተሻዎችን ተግባራዊ ያደርጋል። በዚህ ገጽ ያሉት ደንቦች የነባሪውን አስፈጻሚ አሠራር ይገልጻሉ። የራሱን አስፈጻሚ የሚጭን አውታረ መረብ የተለዩ ደንቦችን ሊተገብር ይችላል።

## የቶከን ቅርጸት {#token-format}

ቶከን `name` እና `payload` ያሉት የJSON ኦብጀክት ነው። ይዘቱ ቶከኑ የሚያገለግልበትን አካል በስም ይለያል፦

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

መስኮች የሌሉት ቶከን ይዘት `null` ነው፦

```json
{ "name": "CanSetParameters", "payload": null }
```

ከዚህ በታች ባሉት ሰንጠረዦች የይዘት ዓምድ ውስጥ ሰረዝ ካለ `null` ማለት ነው። የቶከን ስሞችና ይዘቶች በትክክል መዛመድ አለባቸው። ስሙ የማይታወቅ ቶከን ለመስጠት የሚቀርብ ጥያቄን አውታረ መረቡ ውድቅ ያደርጋል።

## ነባሪ ቶከኖች {#default-tokens}

### አቻዎች፣ ግቤቶች፣ ሚናዎችና አስፈጻሚ {#peers-parameters-roles-and-executor}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanManagePeers` | — | አቻዎችን መመዝገብ ወይም ከምዝገባ ማስወገድ። |
| `CanSetParameters` | — | በሰንሰለቱ ላይ ያሉ የውቅር ግቤቶችን ማቀናበር። |
| `CanSetHijiriParameters` | — | የHijiri የአገልግሎት ክፍያ ፖሊሲንና የመለያ ስጋት መዝገቦችን ማዘመን። እነዚህ መዝገቦች ለማንኛውም የአገልግሎት ክፍያ ስሌት አያገለግሉም። |
| `CanManageRoles` | — | ሚናዎችን መመዝገብ፣ ከምዝገባ ማስወገድ፣ መስጠት ወይም መሻር። |
| `CanUpgradeExecutor` | — | የራንታይም አስፈጻሚውን ማሻሻል። |

### ጎራዎች {#domains}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanRegisterDomain` | — | ጎራ መመዝገብ። |
| `CanUnregisterDomain` | `domain` | ጎራን ከምዝገባ ማስወገድ። |
| `CanModifyDomainMetadata` | `domain` | የጎራ ሜታዳታን መቀየር። |

### መለያዎችና ተለዋጭ ስሞች {#accounts-and-aliases}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | በአንድ ጎራ ውስጥ መለያ መመዝገብ። |
| `CanUnregisterAccount` | `account` | መለያን ከምዝገባ ማስወገድ። |
| `CanModifyAccountMetadata` | `account` | የመለያ ሜታዳታን መቀየር። |
| `CanReplaceAccountController` | `account` | የመለያ ተቆጣጣሪን መተካት። |
| `CanManageAccountAlias` | `scope` | በአንድ ወሰን ውስጥ ተለዋጭ ስሞችን መመዝገብ፣ ከመለያዎች ጋር ማገናኘት ወይም ማዘመን። |
| `CanResolveAccountAlias` | `scope` | በአንድ ወሰን ውስጥ ተለዋጭ ስሞች የሚጠቁሙባቸውን መለያዎች መለየት። |
| `CanDelegateAccountAliasResolution` | `scope` | በአንድ ወሰን ውስጥ ተለዋጭ ስሞች የሚጠቁሙባቸውን መለያዎች የመለየት ፈቃድ መስጠት ወይም መሻር። |

`scope` አንድ ተለዋጭ ስም፣ አንድ ጎራ ወይም በአንድ የውሂብ ቦታ ሥር በቀጥታ ያሉ ተለዋጭ ስሞችን ይመርጣል። ሦስቱ ዓይነቶች እርስ በርሳቸው ጥገኛ አይደሉም። የጎራ መዳረሻ ፈቃድ ጎራው ላለበት የውሂብ ቦታ የመዳረሻ ፈቃድ አይሰጥም።

### ንብረቶች {#assets}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | የንብረት ዓይነት መግለጫን ከምዝገባ ማስወገድ። |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | የንብረት ዓይነት መግለጫ ሜታዳታን መቀየር። |
| `CanManageAssetDefinitionAlias` | `scope` | በአንድ ወሰን ውስጥ የንብረት ዓይነት መግለጫ ተለዋጭ ስሞችን መመዝገብ፣ ማገናኘት፣ ማጽዳት ወይም መተካት። |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | የንብረት ዓይነት መግለጫውን ሚስጥራዊ ፖሊሲና የማስረጃ ፈታሾችን ሚናዎች ማስተዳደር። |
| `CanManageKagemushaWallet` | `asset_definition` | የፈራሚውን መለያ ለKAGEMUSHA ሥርዓት መጠባበቂያነት መመዝገብ። |
| `CanMintAssetWithDefinition` | `asset_definition` | በተወሰነ የንብረት ዓይነት መግለጫ መሠረት አዲስ ዩኒቶችን መፍጠር። |
| `CanMintAssetToAccount` | `asset_definition`፣ `account` | በአንድ የንብረት ዓይነት መግለጫ መሠረት በተጠቀሰው አንድ መለያ ውስጥ አዲስ ዩኒቶችን መፍጠር። |
| `CanBurnAssetWithDefinition` | `asset_definition` | በተወሰነ የንብረት ዓይነት መግለጫ የተገለጹ ዩኒቶችን ከስርጭት በቋሚነት ማስወጣት። |
| `CanBurnAsset` | `asset` | በተወሰነ የንብረት ቀሪ ሒሳብ ውስጥ ያሉ ዩኒቶችን ከስርጭት በቋሚነት ማስወጣት። |
| `CanTransferAssetWithDefinition` | `asset_definition` | በተወሰነ የንብረት ዓይነት መግለጫ የተገለጹ ንብረቶችን ማስተላለፍ። |
| `CanTransferAsset` | `asset` | የተወሰነ የንብረት ቀሪ ሒሳብ ማስተላለፍ። |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | በተወሰነ የንብረት ዓይነት መግለጫ ሥር ያሉ ቀሪ ሒሳቦችን ሜታዳታ መቀየር። |
| `CanModifyAssetMetadata` | `asset` | የአንድን የተወሰነ የንብረት ቀሪ ሒሳብ ሜታዳታ መቀየር። |
| `CanSetAssetTransferAvailability` | `account`፣ `asset_definition` | አንድን ንብረት ወደ አንድ መለያና ከዚያው መለያ ማስተላለፍን መፍቀድ ወይም ማገድ። |
| `CanSetAssetTransferDailyLimit` | `asset_definition`፣ `account_domain`፣ `account_dataspace` | በዚያ ጎራና የውሂብ ቦታ ተለዋጭ ስም ላላቸው መለያዎች ዕለታዊ የማስተላለፍ ገደብ መወሰን። |
| `CanSetAssetHoldingLimit` | `account`፣ `asset_definition` | አንድ መለያ ሊይዘው የሚችለውን ከፍተኛ ቀሪ ሒሳብ መወሰን። |

ስለ መጨረሻዎቹ ሦስት ቶከኖች [የንብረት ዝውውር መቆጣጠሪያዎችን](/am/blockchain/financial-instruments.md#asset-transfer-controls) ይመልከቱ።

### NFT {#nfts}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | በአንድ ጎራ ውስጥ NFT መመዝገብ። |
| `CanUnregisterNft` | `nft` | NFT ከምዝገባ ማስወገድ። |
| `CanTransferNft` | `nft` | NFT ማስተላለፍ። |
| `CanModifyNftMetadata` | `nft` | የNFT ሜታዳታን መቀየር። |

### ኤስክሮና ሒሳብ ማወራረድ {#escrow-and-settlement}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | በንብረት ኤስክሮ ላይ የተነሳ ክርክርን መፍታት። |
| `CanExecuteSettlement` | `debited_asset`፣ `settlement_id`፣ `intent_hash` | ለተጠቀሰው አንድ የሒሳብ ማወራረጃ ክዋኔ ከአንድ ቀሪ ሒሳብ ላይ መቀነስ። |
| `CanPrepareAmx` | `approval` | በውሂብ ቦታዎች መካከል ለሚደረግ ማስተላለፍ ከሒሳብ ላይ የሚቀነሰውን አንድ የተወሰነ መጠን ማዘጋጀት። |
| `CanManageFxCorridors` | — | በሁለት ምንዛሬዎች መካከል ያሉ የFX ክፍያ መስመሮችን የማስተዳደር ሥልጣን ለሌላ መስጠት። |
| `CanSetFxCorridorPolicy` | `policy_id` | በሁለት ምንዛሬዎች መካከል ላለ አንድ የFX ክፍያ መስመር የሚውለውን ፖሊሲ ቀጣይ ክለሳ ይፋ ማድረግ። |

### ቀስቅሴዎች {#triggers}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | በሌላ መለያ ስም የሚሠራ ቀስቅሴ መመዝገብ። |
| `CanRegisterGlobalDataTrigger` | `authority` | ኃላፊነት ያለበት መለያ ባለቤት ያልሆነባቸውን አካላት የሚከታተል የውሂብ ቀስቅሴ መመዝገብ። |
| `CanExecuteTrigger` | `trigger` | ቀስቅሴ ማስኬድ። |
| `CanUnregisterTrigger` | `trigger` | ቀስቅሴን ከምዝገባ ማስወገድ። |
| `CanModifyTrigger` | `trigger` | ቀስቅሴው ስንት ጊዜ ተደግሞ መሥራት እንደቀረው መቀየር። |
| `CanModifyTriggerMetadata` | `trigger` | የቀስቅሴ ሜታዳታን መቀየር። |

### ስማርት ውሎች {#smart-contracts}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | ጥቅም ላይ ያልዋለ የውል ባይትኮድ ማስወገድና በውሉ የሕይወት ዑደት ደረጃዎች የሚጠሩ ተግባራትን እንዲያስኬድ ሌላ መለያ መወከል። |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode` መስጠት ወይም መሻር። |
| `CanUseContractPermission` | `contract`፣ `permission` | አንድ የተሰማራ ውል ያወጀውን ፈቃድ መጠቀም። |
| `CanInvokeContractEntrypoint` | `contract`፣ `entrypoint` | በአንድ የተሰማራ ውል የሕይወት ዑደት ውስጥ የሚጠራ አንድ ተግባር ማስኬድ። |

የውል ኮድ ለመመዝገብ ቶከን አያስፈልግም። ማንኛውም የተመዘገበ መለያ የተረጋገጠ የግንባታ ውጤት መመዝገብና ክፍያውን መፈጸም ይችላል።

### የመዝገቡን ውሂብ ማንበብ {#reading-ledger-data}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | የመለያ ዝርዝሮችን፣ ቀሪ ሒሳቦችን፣ ግብይቶችንና ብሎኮችን ጨምሮ የመዝገቡን ሁኔታ በሙሉ ማንበብ። |
| `CanReadAccountData` | `account` | የአንድ መለያ የግል ውሂብ ማንበብ። |
| `CanReadRestrictedDataspace` | `dataspace` | ከአንድ የውሂብ ቦታ ለሕዝብ ክፍት ያልሆነ ውሂብ ማንበብ። |
| `CanReadCertifiedOriginals` | — | የሀብት ስሙንና ኃላፊነት ያለበትን መለያ የሚመለከቱ የተረጋገጡ ዋና ሰነዶችን ሙሉ ይዘት ማንበብ። |
| `CanReadStateRow` | `table`፣ `key_hex` | ከአጠቃላይ ሁኔታው የተጠቀሰውን አንድ ረድፍ ማንበብ። |
| `CanReadStateScope` | `scope` | በአስተዳደር ሥር ባለ አንድ ወሰን ውስጥ የሁኔታ ረድፎችን ማንበብ። |

እነዚህ ቶከኖች የሚያስፈልጓቸው የንባብ ጥያቄዎች በ[ንባብ ጥያቄዎች](/am/reference/queries.md#who-can-run-a-query) ገጽ ላይ ተዘርዝረዋል።

### አስተዳደር {#governance}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | ውል ለማሰማራት የውሳኔ ሐሳብ ማቅረብ። |
| `CanProposeRuntimeChangeSet` | — | ፓርላማው ለራንታይም ለውጦች ስብስብ ጊዜ እንዲመድብ ወይም ስብስቡን እንዲሰርዝ የውሳኔ ሐሳብ ማቅረብ። |
| `CanProposeSccpRouteGovernance` | — | የSCCP አስተዳደር የውሳኔ ሐሳቦችን ለፓርላማው ማቅረብ። |
| `CanSubmitGovernanceBallot` | `referendum_id` | ለሕዝበ ውሳኔ የድምፅ መስጫ ማቅረብ። |
| `CanEnactGovernance` | — | የጸደቀ ሕዝበ ውሳኔን በሥራ ላይ ማዋል። |
| `CanManageParliament` | — | የፓርላማውን ግቤቶችና አባልነት ማስተዳደር። |
| `CanSlashGovernanceLock` | `referendum_id` | ለሕዝበ ውሳኔ ተቆልፎ ከተያዘው የአስተዳደር ዋስትና ላይ በቅጣት መቀነስ። |
| `CanRestituteGovernanceLock` | `referendum_id` | ከይግባኝ በኋላ ተቆልፎ ከተያዘው የአስተዳደር ዋስትና ላይ በቅጣት የተቀነሰውን መመለስ። |
| `CanManageVerifyingKeys` | — | የማረጋገጫ ቁልፎችን መመዝገብና በአዲስ መተካት። |
| `CanManageConsensusKeys` | — | የስምምነት ቁልፎችንና የድጋፍ ማረጋገጫ ኮሚቴዎችን ማስተዳደር። |
| `CanManageConfidentialParams` | — | ሚስጥራዊ ግቤቶችን ማተምና በሕይወት ዑደታቸው ውስጥ ያሉበትን ሁኔታ መቀየር። |
| `CanPublishContentBundle` | — | ከጀነሲስ በኋላ የይዘት ጥቅሎችን ማተም። |

### የውሂብ ቦታዎችና የአገልግሎት ክፍያውን የሚሸፍኑ መለያዎች {#dataspaces-and-fee-sponsors}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | ለአንድ የውሂብ ቦታ የችሎታ ገላጭ ፋይሎችን ማተም። |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`፣ `uaid` | የአንድ ሁለንተናዊ መለያ ገላጭ ፋይልን ማተም፣ መተካት፣ መሻር ወይም የአገልግሎት ጊዜውን ማብቃት። |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`፣ `domain` | በአንድ ጎራ ውስጥ ተለዋጭ ስም ያላቸውን መለያዎች ገላጭ ፋይሎች ማስተዳደር። |
| `CanManageFeeSponsorProgram` | `sponsor` | አንድ መለያ የአገልግሎት ክፍያን የሚሸፍንባቸውን ፕሮግራሞች ማስተዳደር። |
| `CanEnrollFeeSponsorProgram` | `program_id` | ክፍያ በሚሸፍን አንድ ፕሮግራም ውስጥ ተጠቃሚዎችን መመዝገብ ወይም ከፕሮግራሙ ማስወገድ። |

### Soracloud {#soracloud}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanManageSoracloud` | — | የSoracloud አገልግሎቶችን ማስተዳደር። |
| `CanGovernSoracloudFhe` | — | በተመሰጠረ ውሂብ ላይ ለሚካሄድ ስሌት የሚውለውን የSoracloud ፖሊሲ ማስተዳደር። |

### SoraFS {#sorafs}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | ተለዋጭ ስምን ከገላጭ ፋይል ጋር ማገናኘት ወይም ማዘመን። |
| `CanDeclareSorafsCapacity` | — | የአቅራቢን የማከማቻ አቅም ማወጅ። |
| `CanSubmitSorafsTelemetry` | — | የአቅራቢን የአቅም ቴሌሜትሪ ማቅረብ። |
| `CanFileSorafsCapacityDispute` | — | የአቅም ክርክር ማቅረብ። |
| `CanResolveSorafsCapacityDispute` | — | የአቅም ክርክርን የመጨረሻ ውጤት መመዝገብ። |
| `CanIssueSorafsReplicationOrder` | — | ቅጂዎችን የማባዛት ትእዛዝ መስጠት። |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | የአንድ አቅራቢ ቅጂዎችን የማባዛት ሥራ ማጠናቀቅ። |
| `CanSetSorafsPricing` | — | የዋጋ ተመን ሰንጠረዦችን ማቀናበር። |
| `CanSetSorafsReservePolicy` | — | የመጠባበቂያና የኪራይ መዝገቡን ማስተዳደር። |
| `CanUpsertSorafsProviderCredit` | — | የአቅራቢ ክሬዲት መዝገቦችን መፍጠር ወይም ማዘመን። |
| `CanOperateSorafsRepair` | `provider_id` | የአንድ አቅራቢ የጥገና ትኬቶችን ማስተናገድ። |
| `CanManageSorafsModeration` | — | የይዘት ቁጥጥር ድምፅ መስጫዎችን ማዋቀር፣ መክፈት፣ ውጤታቸውን መወሰንና ማጠናቀቅ። |
| `CanManageSorafsPopRegistry` | — | የPoP ሰጪውን ፖሊሲ ማንቃት ወይም በአዲስ መተካት። |
| `CanOperateSorafsPopIssuer` | — | የPoP ማረጋገጫንና የመሻር ሁኔታውን ይፋ ማድረግ። |
| `CanManageSorafsProofOutcomePolicy` | — | የማከማቻ ማስረጃዎችን የሚያረጋግጡ ቁልፎችን ማንቃት ወይም በአዲስ መተካት። |
| `CanRecordSorafsProofOutcome` | `provider_id` | የአንድ አቅራቢ የማስረጃ ውጤቶችን መመዝገብ። |
| `CanManageSorafsReputationJournalPolicy` | — | የመልካም ስም መዝጋቢውን ፖሊሲ ማንቃት ወይም በአዲስ መተካት። |
| `CanRecordSorafsReputationJournal` | — | የመልካም ስም ግቤቶችን ማቅረብ። |
| `CanManageSorafsStreamTokenGateway` | — | የዥረት ቶከን መግቢያ በር ፖሊሲዎችንና ኦፕሬተሮችን ማስተዳደር። |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | አንድ የዥረት ቶከን መግቢያ በር ማስኬድ። |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | እንደ ታዛቢ አንድ የዥረት ቶከን መግቢያ በር መፈተሽ። |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | የዥረት ቶከን ቁልፍ ጥበቃን ማዋቀር፣ መመዝገብ ወይም መሻር። |
| `CanOperateSorafsStreamToken` | `provider_id` | የዥረት ቶከን ክዋኔዎችን ቀድሞ መያዝ፣ ማጠናቀቅ ወይም ጊዜያቸውን ማብቃት። |
| `CanCheckSorafsStreamToken` | `provider_id` | እንደ ታዛቢ የዥረት ቶከን ክዋኔዎችን መፈተሽ። |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | ለመጨረሻው ደረጃ ሽግግር የሚውለውን የቁልፍ ጥበቃ ማዋቀር፣ መመዝገብ ወይም መሻር። |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | ወደ መጨረሻው ደረጃ የማሸጋገር ክዋኔዎችን ቀድሞ መያዝ፣ ማጠናቀቅ ወይም ጊዜያቸውን ማብቃት። |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | እንደ ታዛቢ ወደ መጨረሻው ደረጃ የማሸጋገር ፊርማን መፈተሽ። |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | የግብይት መለያውን ቁልፍ ጥበቃ ማዋቀር፣ መመዝገብ ወይም መሻር። |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | እንደ ታዛቢ የግብይት መለያውን ቁልፍ ጥበቃ መፈተሽ። |
| `CanManageSorafsTopologyCustody` | `deployment_id` | የቶፖሎጂ ፈራሚውን ቁልፍ ጥበቃ ማዋቀር፣ መመዝገብ ወይም መሻር። |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | የቶፖሎጂ ማጽደቂያን ቀድሞ መያዝ፣ ማጠናቀቅ ወይም ጊዜውን ማብቃት። |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | እንደ ታዛቢ የቶፖሎጂ ማጽደቂያን መፈተሽ። |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | የልቀት ገላጭ ፋይል ቁልፍ ጥበቃን ማዋቀር፣ መመዝገብ ወይም መሻር። |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | የልቀት ገላጭ ፋይል ክዋኔዎችን ቀድሞ መያዝ፣ ማጠናቀቅ ወይም ጊዜያቸውን ማብቃት። |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | እንደ ታዛቢ ለልቀት ገላጭ ፋይሉ ኃላፊነት ያለበትን መለያ መፈተሽ። |

### SoraNet እና ኦራክሎች {#soranet-and-oracles}

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | የVPN ክፍያ ግምት ማቅረብ የሚችለውን መምረጥ። |
| `CanIssueSoranetVpnQuote` | — | የተፈረሙ የVPN ኪራይ ክፍያ ግምቶችን ማቅረብ። |
| `CanIngestSoranetPrivacy` | — | የSoraNet ግላዊነት ክስተቶችን ወይም ድርሻዎችን ማቅረብ። |
| `CanRegisterOracleFeed` | — | የኦራክል ውሂብ ፍሰቶችን መመዝገብ። |
| `CanProposeOracleChange` | — | የኦራክል ውሂብ ፍሰትን ለመቀየር የውሳኔ ሐሳብ ማቅረብ። |
| `CanVoteOracleChangeStage` | `stage` | በአንድ የኦራክል ለውጥ ደረጃ ላይ ድምፅ መስጠት። |
| `CanRollbackOracleChange` | — | በኦራክል ላይ የተደረገ ለውጥን መቀልበስ። |
| `CanResolveOracleDispute` | — | የኦራክል ክርክሮችን መፍታት። |
| `CanManageTwitterBindings` | — | የTwitter ትስስሮችን መመዝገብ ወይም መሻር። |

### NEVO DPN {#nevo-dpn}

እነዚህ ቶከኖች ለመለያዎች በNEVO DPN ውሎች ውስጥ የሚኖራቸውን ሚና ይሰጣሉ።

| የፈቃድ ቶከን | ይዘት | ክዋኔ |
| --- | --- | --- |
| `DpnAdmin` | — | ውሎቹንና ሌሎቹን የDPN ቶከኖች ማስተዳደር። |
| `DpnUser` | — | እንደ መተግበሪያ ተጠቃሚ መሳተፍ። |
| `DpnInori` | — | የInori የሥራ ሂደትን ማስኬድ። |
| `DpnSettlement` | — | በሒሳብ ማወራረጃዎች ላይ መፈረም። |
| `DpnEprGuard` | — | የEPR ምንጭ ጠባቂ ሆኖ ማገልገል። |
| `CanGrantDpnUserForAccountDomain` | `domain` | በአንድ ጎራ ውስጥ ተለዋጭ ስም ላላቸው መለያዎች `DpnUser` መስጠት። |

## ቶከን መስጠት የሚችለው ማን ነው? {#who-can-grant-a-token}

ከጀነሲስ በኋላ ሁለት ዓይነት መለያዎች ቶከን መስጠት ወይም መሻር ይችላሉ፦

- **ቶከኑ በስም የሚለየው አካል ባለቤት።** ለምሳሌ የንብረት ዓይነት መግለጫ ባለቤት `CanMintAssetWithDefinition`፣ ንብረት የያዘ መለያ `CanTransferAsset`፣ የጎራ ባለቤት ደግሞ `CanRegisterNft` መስጠት ይችላል።
- **ቀድሞውኑ ያንኑ ቶከን የያዘ መለያ።** ቶከኑን ለሌላ መለያ አሳልፎ መስጠት ይችላል።

ተቀባዩ የሚከተሉትን ቶከኖች ለሌላ አሳልፎ መስጠት አይችልም። ሊሰጣቸው ወይም ሊሽራቸው የሚችለው በሰንጠረዡ የተጠቀሰው መለያ ብቻ ነው፦

| የፈቃድ ቶከን | የሚሰጠው መለያ |
| --- | --- |
| `CanReadAccountData` | ቶከኑ በስም የሚለየው መለያ። |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` የያዘ መለያ። |
| `CanResolveAccountAlias` | የተለዋጭ ስሙ ወሰን ባለቤት ወይም ለዚያ ወሰን `CanDelegateAccountAliasResolution` የያዘ መለያ። |
| ለአንድ የተወሰነ ተለዋጭ ስም `CanManageAssetDefinitionAlias` | የተለዋጭ ስሙ ወሰን ባለቤት። |
| `CanExecuteSettlement`፣ `CanPrepareAmx` | ዩኒቶች የሚቀነሱበት ቀሪ ሒሳብ ባለቤት። |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` የያዘ መለያ። |
| `CanManageFeeSponsorProgram` | የአገልግሎት ክፍያውን የሚሸፍን መለያ። |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` የያዘ መለያ። |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` የያዘ መለያ። |
| `CanGrantDpnUserForAccountDomain` እና የ`Dpn` ቶከኖች | `DpnAdmin` በቀጥታ የያዘ መለያ። |

ሰፊ ሥልጣን የሚሰጡ አንዳንድ ቶከኖችን መስጠት ወይም መሻር የሚቻለው በጀነሲስ ብሎክ ውስጥ ብቻ ነው። አውታረ መረቡን ከማስጀመርዎ በፊት ማን እንደሚይዛቸው ያቅዱ፦

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## ማንቃት የሚያስፈልጋቸው ቶከኖች {#tokens-that-need-activation}

አስተዳደሩ እነዚህን ቶከኖች የሚጠቀመውን ባህሪ እስኪያነቃ ድረስ ነባሪው አስፈጻሚ ቶከኖቹን አይቀበልም፦

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

ፓርላማው `CanRegisterGlobalDataTrigger` ለአንድ የተወሰነ መለያ ይሰጣል። ሚና ይህን ቶከን ሊይዝ አይችልም።

## ባለቤትነት {#ownership}

በባለቤትነት ላይ የተመሠረቱ የፈቃድ ቶከኖች የአሁኑ የውሂብ ሞዴል የሚጠቀምባቸውን መደበኛ የኦብጀክት ID መጥቀስ አለባቸው። ለምሳሌ የመለያ ፈቃዶች ጎራ የሌላቸውን መደበኛ የመለያ ID፣ የጎራ ፈቃዶች በ`domain.dataspace` ቅርጽ የተጻፉ የጎራ ID፣ የንብረት ፈቃዶች ደግሞ መደበኛ የንብረት ዓይነት መግለጫ ወይም የንብረት ID ይጠቅሳሉ።

ግብይቱ በፈቃድ ማረጋገጫ ስህተት ምክንያት ሳይሳካ ሲቀር ሁለቱንም ነጥቦች ያረጋግጡ፦

- ግብይቱን የሚፈርመው መለያ የሚጠበቀው መደበኛ መለያ መሆኑን
- የፈቃድ ቶከኑ ወይም ሚናው የተሰጠው በትእዛዙ ውስጥ ለተጠቀሰው ትክክለኛ የኦብጀክት ID መሆኑን
