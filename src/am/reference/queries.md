---
translation_locale: am
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# መጠይቆች {#queries}

Iroha መጠይቆች የብሎክቼይን መዝገብ ሁኔታን ሳይቀይሩ ያነባሉ። አሁን ያለው የውሂብ ሞዴል ሁለት ዋና ዋና የመጠይቅ ዓይነቶችን ያቀርባል -

- ነጠላ ጥያቄዎች፣ አንድ እቃ ወይም አንድ ዋጋ የሚመልሱ
- **ሊደጋገሙ የሚችሉ መጠይቆች**፣ ሙሉ እቃዎችን በቡድን የሚመልሱ

የመጠይቅ ውሂብ መያዣዎችን በእጅ ከመገንባት ይልቅ SDK የተተየቡ ግንበኞችን ወይም CLI ን ይጠቀሙ። ከታች ያሉት ስሞች በ`iroha_data_model::query` የተጋለጡ ወቅታዊ የመጠይቅ ዓይነቶች ናቸው።

ለመተግበሪያ ዝርዝሮች ማጣራትን፣ መደርደርን፣ የተመረጡ መስኮችን፣ ድምር ውጤቶችን እና የጠቋሚ ገጽ አሰጣጥን የሚያቀርቡትን [የTorii ስብስብ መጠይቆች](/am/cookbook/query-ledger-state.md) ይጠቀሙ። የተፈረመው `POST /v1/query` ነጠላ መጠይቆችን እና አሥር ሊደጋገሙ የሚችሉ የመጠይቅ ጅማሬዎችን ይቀበላል። `FindPeers`፣ `FindAssetFiTransferReceiptV1`፣ `FindAssetFiContextV1` እና `FindAssetEscrowsByAssetDefinitionV1` የመጀመሪያውን ስብስብ ያለ ቀጣይ ክፍል የሚመልሰውን ጊዜያዊ የጠቋሚ ሁነታ ይፈልጋሉ። `FindAccountIds`፣ `FindTriggers`፣ `FindActiveTriggerIds`፣ `FindAssetUidPoliciesV1`፣ `FindAssetUidEnrollmentV1` እና `FindAssetFiLinkV1` የተከማቹ ጠቋሚዎችንም ይቀበላሉ። አሥሩም ሁሉንም የሚያዛምድ መስፈርት፣ የተገደበ ቆጠራ፣ ዜሮ ማካካሻ እና የሜታዳታ መደርደር አለመኖርን ይፈልጋሉ። Torii ሌላ ማንኛውንም ሊደጋገም የሚችል ቅርጽ በHTTP 400 `query_validation_failed` እና በ`signed_query_shape_not_admitted` በሚጀምር፣ መጠይቁን በሚሰይም እና የስብስብ መገናኛ ነጥቦችን በሚዘረዝር መልእክት ውድቅ ያደርጋል። ከታች ያለው ካታሎግ በሰንሰለት ላይ በሚደረግ አፈጻጸም የሚጠቀሙ መጠይቆችንም ይሸፍናል፤ አንድ መጠይቅ እዚህ መኖሩ የተፈረመው `/v1/query` ይቀበለዋል ማለት አይደለም።

## የሶፍትዌር ማስፈጸሚያ አካባቢ እና ውቅር {#runtime-and-configuration}

|መጠይቅ|ዓላማ|
| --- | --- |
|`FindAbiVersion`|አስፈፃሚውን ABI ስሪት ይመልሱ።|
|`FindExecutorDataModel`|የአስፈፃሚውን የውሂብ-ሞዴል መግለጫ ይመልሱ።|
|`FindParameters`|በሰንሰለት አስፈፃሚ ውቅር መለኪያዎችን ይመልሱ።|

## መለያዎች እና ፈቃዶች {#accounts-and-permissions}

|መጠይቅ|ዓላማ|
| --- | --- |
|`FindAccountById`|አንድ መለያ በአንድ ፕሮቶኮል-መደበኛ መለያ መታወቂያ ያግኙ።|
|`FindAccountByAlias`|የመለያ ተለዋጭ ስም ወደ መለያ ይፍቱ።|
|`FindAccounts`|የተመዘገቡ መለያዎችን ይዘርዝሩ ።|
|`FindAccountIds`|የተመዘገቡ መለያ መታወቂያዎችን ይዘርዝሩ።|
|`FindAccountsWithAsset`|የተሰጠውን የንብረት ፍቺ የያዙ መለያዎችን ይዘርዝሩ።|
|`FindAliasesByAccountId`|ከመለያ ጋር የተሳሰሩ ተለዋጭ ስሞችን ይዘርዝሩ።|
|`FindAccountRecoveryPolicyByAlias`|ለተለዋጭ ስም የመልሶ ማግኛ ፖሊሲን ያግኙ።|
|`FindAccountRecoveryRequestByAlias`|ለተለዋጭ ስም የመልሶ ማግኛ ጥያቄን ያግኙ።|
|`FindRoles`|ሚናዎችን ይዘርዝሩ።|
|`FindRoleIds`|የሚና መታወቂያዎችን ይዘርዝሩ።|
|`FindRolesByAccountId`|ለመለያ የተሰጡ ሚናዎችን ይዘርዝሩ።|
|`FindPermissionsByAccountId`|ለመለያ የተሰጡ ፈቃዶችን ይዘርዝሩ።|

## ጎራዎች እና የአውታረ መረብ እኩዮች {#domains-and-peers}

|መጠይቅ|ዓላማ|
| --- | --- |
|`FindDomainById`|አንድ ጎራ በ `DomainId` ያግኙ።|
|`FindDomains`|የተመዘገቡ ጎራዎችን ይዘርዝሩ።|
|`FindDomainsByAccountId`|በመለያ ባለቤትነት የተያዙትን ጎራዎች ይዘርዝሩ።|
|`FindDomainEndorsements`|የጎራ ድጋፍ መዝገቦችን ይዘርዝሩ።|
|`FindDomainEndorsementPolicy`|የጎራ ድጋፍ ፖሊሲውን ይመልሱ።|
|`FindDomainCommittee`|የጎራ ኮሚቴውን ይመልሱ።|
|`FindPeers`|በብሎክቼይን መዝገብ የሚታወቁ የታመኑ የአውታረ መረብ እኩዮችን ይዘርዝሩ።|

## ንብረቶች፣ NFTs፣ እና RWAs {#assets-nfts-and-rwas}

|መጠይቅ|ዓላማ|
| --- | --- |
|`FindAssets`|የንብረት ቀሪ ሂሳቦችን ይዘርዝሩ።|
|`FindAssetDefinitions`|የንብረት ትርጓሜዎችን ይዘርዝሩ።|
|`FindAssetsByAccountId`|በመለያ የተያዙ ንብረቶችን ይዘርዝሩ።|
|`FindAssetById`|አንድ የንብረት ቀሪ ሂሳብ በ `AssetId` ያግኙ።|
|`FindAssetDefinitionById`|አንድ ያግኙ የንብረት ፍቺ በመታወቂያ.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | ለአንድ የንብረት ፍቺ የሚሠሩትን የ UID ፖሊሲዎች ይዘርዝሩ። ከፈለጉ በ UID ማጣራት ይችላሉ። ፖሊሲዎቹን ማንበብ የሚችለው የንብረት ፍቺው ባለቤት ብቻ ነው። |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | ለሁሉም የንብረቱ ይዞታ ባለቤቶች የግዴታ UID ምዝገባ ሥራ ላይ መዋሉን ወይም አለመዋሉን ለንብረት ፍቺው ባለቤት ያሳዩ። |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | የፋይናንስ ተቋሙን ብቁነት፣ ይዘቱን ለማይገልጽ ማጣቀሻ የሰጠውን ማረጋገጫ እና የኪስ ቦርሳውን ወቅታዊ ትስስር ያንብቡ። |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | የንብረቱን ፍቺ፣ የንብረቱን ተናጥል ቅጂ፣ ላኪውን የኪስ ቦርሳ፣ የአፈጻጸም ጥሪውን ሃሽ እና በአፈጻጸም መዝገቡ ውስጥ ያለውን የዝውውሩን ተራ ቁጥር በመጠቀም የማይለወጠውን የዝውውር ደረሰኝ ያግኙ። |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | የሚጠበቀውን የንብረቱን ተናጥል ቅጂ እና UID በመጥቀስ፣ ለተወሰነ የትስስር ማጽደቅ ወይም ዝውውር የሚሠራውን የፋይናንስ ተቋሙን ወቅታዊ አውድ ያንብቡ። |
|`FindNfts`|ዝርዝር NFTs።|
|`FindNftsByAccountId`|በመለያ ባለቤትነት የተያዘው NFTs ይዘረዝሩ።|
|`FindRwas`|የተመዘገቡ የገሃዱ ዓለም የንብረት ዕጣዎችን ይዘርዝሩ።|

## Escrow እና የማረጋገጫ መዝገቦች {#escrow-and-proof-records}

የ Escrow መጠይቆች በ[ቤተኛ የንብረት ማስያዣ ISIs](/am/blockchain/escrow.md) የተፈጠሩ መዝገቦችን ይመረምራሉ፣ የገበያ ቦታ ማስያዣዎችን፣ አጠቃላይ የንብረት መቆለፊያዎችን እና ሁኔታዊ escrows ጨምሮ።

|መጠይቅ|ዓላማ|
| --- | --- |
|`FindAssetEscrows`|የንብረት ማስያዣ መዝገቦችን ይዘርዝሩ።|
|`FindAssetEscrowById`|አንዱን ያግኙ የንብረት ማስያዣ በመታወቂያ.|
|`FindAssetEscrowsBySeller`|የንብረት ማስያዣዎችን በሻጭ ይዘርዝሩ።|
|`FindAssetEscrowsByBuyer`|የንብረት ማስያዣዎችን በገዢ ይዘርዝሩ።|
|`FindAssetEscrowsByStatus`|የንብረት ማስያዣዎችን በሁኔታ ይዘርዝሩ።|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | የመዝገቦቹ ብዛት ዜሮ ቢሆንም ለአንድ የንብረት ተናጥል ቅጂ የተጀመረውን የማስያዣ ወሰን እና በውስጡ ያሉትን መዝገቦች በሙሉ ያንብቡ። |
|`FindProofRecordById`|አንድ የማረጋገጫ መዝገብ በ መታወቂያ.|
|`FindProofRecords`|የማረጋገጫ መዝገቦችን ይዘርዝሩ።|
|`FindProofRecordsByBackend`|ለማረጋገጫ ጀርባ የማረጋገጫ መዝገቦችን ይዘርዝሩ።|
|`FindProofRecordsByStatus`|የማረጋገጫ መዝገቦችን በሁኔታ ይዘርዝሩ።|

## SORA Nexus፣ የውሂብ ተገኝነት እና ጥቅሎች {#nexus-data-availability-and-packages}

|መጠይቅ|ዓላማ|
| --- | --- |
|`FindRepoAgreements`|በሰንሰለት ላይ የተከማቹ የዳግም ግዥ እና የተገላቢጦሽ ዳግም ግዥ ስምምነቶችን ይዘርዝሩ።|
|`FindTwitterBindingByHash`|የትዊተር ማሰሪያን በምስጠራ ሃሽ ይፍቱ።|
|`FindDaPinIntentByTicket`|በቲኬት የውሂብ ተገኝነት ፒን ዓላማ ያግኙ።|
|`FindDaPinIntentByManifest`|በቴክኒካል አንጸባራቂ ማጣቀሻ የፒን ዓላማን ያግኙ።|
|`FindDaPinIntentByAlias`|በተለዋጭ ስም የፒን ዓላማን ያግኙ።|
|`FindDaPinIntentByLaneEpochSequence`|በማስፈጸሚያ መስመር፣ ዘመን እና ቅደም ተከተል የፒን ዓላማን ያግኙ።|
|`FindSorafsProviderOwner`|የ SoraFS አቅራቢውን ባለቤት ይፍቱ።|
|`FindDataspaceNameOwnerById`|የውሂብ ቦታ ተለዋጭ ስም ንቁ የSNS ባለቤትን ይፍቱ።|
|`FindMusubiExactPackageV1`|አንድ ትክክለኛ የጥቅል መዝገብ እና የአሁኑን ክለሳዎች ያንብቡ።|
|`FindMusubiExactReleaseV1`|አንድ ትክክለኛ የመልቀቂያ ቅጽበታዊ ገጽ እይታን ያንብቡ።|
|`FindMusubiProviderBundleAttestationV1`|የአንድ አቅራቢን ማህደር-ጥቅል ማረጋገጫ ያንብቡ።|
|`FindMusubiResolverIndexV1`|የተጠናቀቀውን የመፍትሄ መረጃ ጠቋሚ ገጽ ያድርጉ።|
|`FindMusubiVersionsV1`|ለአንድ ጥቅል ገጽ የተጠናቀቁ ስሪቶች።|
|`FindMusubiMaintainersV1`|ገጽ ተቀብሏል ጠባቂዎች እና በመጠባበቅ ላይ ያሉ ግብዣዎች።|
|`FindMusubiArchiveLocationsV1`|ገጽ ተጠናቅቋል SoraFS ቦታዎች ለአንድ ማህደር.|
|`FindMusubiArchiveRetentionV1`|የገጽ ማህደር-ማቆያ መዝገቦች.|
|`FindMusubiAliasV1`|የአሁኑን ኢላማ እና የአለምአቀፍ ተለዋጭ ስም ክለሳ ያንብቡ።|
|`FindMusubiAliasHistoryV1`|የአለምአቀፍ ተለዋጭ ስም የማይለወጥ ዳግም ኢላማ ታሪክን ገጽ ገጽ።|
|`FindMusubiOrderedPrefixV1`|በአንድ የታዘዘ መዋቅራዊ ቅድመ ቅጥያ ስር የገጽ ጥቅሎች።|

## ቀስቅሴዎች፣ ኮንትራቶች፣ ግብይቶች እና ብሎኮች {#triggers-contracts-transactions-and-blocks}

|መጠይቅ|ዓላማ|
| --- | --- |
|`FindActiveTriggerIds`|ንቁ ቀስቅሴ መታወቂያዎችን ይዘርዝሩ።|
|`FindTriggers`|ቀስቅሴዎችን ይዘርዝሩ።|
|`FindTriggerById`|አንዱን ያግኙ ቀስቅሴ በመታወቂያ.|
|`FindContractManifestByArtifactId`|የስማርት-ኮንትራት ቴክኒካል ማኒፌስትን በውሂብ ቦታ አርቲፋክት መታወቂያው ያግኙ።|
|`FindTransactions`|የተጠናቀቁ ግብይቶችን ይዘርዝሩ።|
|`FindBlocks`|ብሎኮችን ይዘርዝሩ።|
|`FindBlockHeaders`|የብሎክ ራስጌዎችን ይዘርዝሩ።|

## ማጣራት እና አምልኮ {#filtering-and-pagination}

ለማጣራት፣ ለመደርደር፣ መስኮችን ለመምረጥ እና የዝርዝር ጠቋሚዎችን ለመከተል የስብስብ SDK ገንቢዎችን ወይም የCLI `list` ትዕዛዞችን ይጠቀሙ። የተፈረሙ ሊደጋገሙ የሚችሉ መጠይቆች ሙሉ እቃዎችን ይመልሳሉ፦ መራጫቸው አንድ ውሂብ-አልባ አቀማመጥ አለው፤ ፈጽሞም መስኮችን አይመርጥም። የJSON የማዘጋጃ ኤንቨሎፕ `ids_projection`፣ `lane_id` እና `dsid`ን ጨምሮ ያልታወቁ መለኪያዎችን ውድቅ ያደርጋል። የተከማቸ ጠቋሚ የሚኖረው የመጀመሪያውን ጥያቄ ባገለገለው የTorii ሂደት ውስጥ ብቻ ነው፤ ስለዚህ ምንም ጠቋሚ እስኪቀር ድረስ እያንዳንዱን ቀጣይ ጥያቄ ወደዚያው ኢንስታንስ ይላኩ፤ ከዳግም ማስጀመር ወይም ከመጠባበቂያ ሽግግር በኋላ መጠይቁን እንደገና ይጀምሩ።
