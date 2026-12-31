---
translation_locale: am
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+reviewed-supplemental-naming-link
---

# የንባብ ጥያቄዎች {#queries}

የIroha የንባብ ጥያቄዎች የመዝገቡን ሁኔታ ሳይቀይሩ ያነባሉ። የአሁኑ የውሂብ ሞዴል ሁለት ዋና ዋና የንባብ ጥያቄ ዓይነቶችን ያቀርባል፦

- **ነጠላ የንባብ ጥያቄዎች** አንድ ኦብጀክት ወይም አንድ እሴት ይመልሳሉ
- **ሊደጋገሙ የሚችሉ መጠይቆች**፣ ሙሉ እቃዎችን በቡድን የሚመልሱ

የንባብ ጥያቄ መልእክት መያዣዎችን በእጅ ከመገንባት ይልቅ የውሂብ ዓይነታቸው የተወሰነላቸውን የSDK ገንቢ ተግባራት ወይም CLI ይጠቀሙ። ከታች የተዘረዘሩት ስሞች `iroha_data_model::query` በአሁኑ ጊዜ የሚያቀርባቸው የንባብ ጥያቄ ዓይነቶች ናቸው።

ለመተግበሪያ ዝርዝሮች ማጣራትን፣ መደርደርን፣ የተመረጡ መስኮችን፣ ድምር ውጤቶችን እና የጠቋሚ ገጽ አሰጣጥን የሚያቀርቡትን [የTorii ስብስብ መጠይቆች](/am/cookbook/query-ledger-state.md) ይጠቀሙ። የተፈረመው `POST /v1/query` ነጠላ መጠይቆችን እና አሥር ሊደጋገሙ የሚችሉ የመጠይቅ ጅማሬዎችን ይቀበላል። `FindPeers`፣ `FindAssetFiTransferReceiptV1`፣ `FindAssetFiContextV1` እና `FindAssetEscrowsByAssetDefinitionV1` የመጀመሪያውን ስብስብ ያለ ቀጣይ ክፍል የሚመልሰውን ጊዜያዊ የጠቋሚ ሁነታ ይፈልጋሉ። `FindAccountIds`፣ `FindTriggers`፣ `FindActiveTriggerIds`፣ `FindAssetUidPoliciesV1`፣ `FindAssetUidEnrollmentV1` እና `FindAssetFiLinkV1` የተከማቹ ጠቋሚዎችንም ይቀበላሉ። አሥሩም ሁሉንም የሚያዛምድ መስፈርት፣ የተገደበ ቆጠራ፣ ዜሮ ማካካሻ እና የሜታዳታ መደርደር አለመኖርን ይፈልጋሉ። Torii ሌላ ማንኛውንም ሊደጋገም የሚችል ቅርጽ በHTTP 400 `query_validation_failed` እና በ`signed_query_shape_not_admitted` በሚጀምር፣ መጠይቁን በሚሰይም እና የስብስብ መገናኛ ነጥቦችን በሚዘረዝር መልእክት ውድቅ ያደርጋል። ከታች ያለው ካታሎግ በሰንሰለት ላይ በሚደረግ አፈጻጸም የሚጠቀሙ መጠይቆችንም ይሸፍናል፤ አንድ መጠይቅ እዚህ መኖሩ የተፈረመው `/v1/query` ይቀበለዋል ማለት አይደለም።

## የንባብ ጥያቄ ማስኬድ የሚችለው ማን ነው? {#who-can-run-a-query}

በንባብ ጥያቄ ላይ የሚፈርመው የተመዘገበ መለያ ነው። አስፈጻሚው ያ መለያ ምን ለማንበብ ፈቃድ እንዳለው ይፈትሻል። ነባሪውን አስፈጻሚ ሲጠቀሙ በእያንዳንዱ ሰንጠረዥ ያለው **የመዳረሻ ፈቃድ** ዓምድ እነዚህን እሴቶች ይይዛል፦

| መዳረሻ ፈቃድ | የንባብ ጥያቄውን ማስኬድ የሚችለው |
| --- | --- |
| ማንኛውም መለያ | ማንኛውም የተመዘገበ መለያ። |
| ጥያቄው የሚመለከተው መለያ | የንባብ ጥያቄው የሚመለከተው መለያ፣ ለዚያ መለያ `CanReadAccountData` የያዘ መለያ ወይም `CanReadAllLedgerData` የያዘ መለያ። |
| ለመላው መዝገብ | `CanReadAllLedgerData` የያዘ መለያ። |

ሌሎች እሴቶች የሚያስፈልገውን መለያ ወይም [የፈቃድ ቶከን](/am/reference/permissions.md) በስም ይለያሉ። `CanReadAllLedgerData` መስጠት የሚቻለው በጀነሲስ ብሎክ ውስጥ ብቻ ስለሆነ አውታረ መረቡን ከማስጀመርዎ በፊት ቶከኑን የሚይዙ መለያዎችን ይምረጡ።

## ራንታይምና ውቅር {#runtime-and-configuration}

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindAbiVersion` | የአስፈጻሚውን ABI ስሪት መመለስ። | ማንኛውም መለያ |
| `FindExecutorDataModel` | የአስፈጻሚውን የውሂብ ሞዴል መግለጫ መመለስ። | ማንኛውም መለያ |
| `FindParameters` | በሰንሰለቱ ላይ ያሉትን የአስፈጻሚውን የውቅር ግቤቶች መመለስ። | ማንኛውም መለያ |

## መለያዎችና ፈቃዶች {#accounts-and-permissions}

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindAccountById` | በመደበኛ የመለያ ID አንድ መለያ መፈለግ። | ጥያቄው የሚመለከተው መለያ |
| `FindAccountController` | መለያን የሚቆጣጠረውን ቁልፍ ወይም ባለብዙ ፊርማ ፖሊሲ መመለስ። | ጥያቄው የሚመለከተው መለያ |
| `FindAccountByAlias` | ተለዋጭ ስም የሚጠቁምበትን መለያ መለየት። | `CanResolveAccountAlias` |
| `FindAccounts` | የተመዘገቡ መለያዎችን መዘርዘር። | ለመላው መዝገብ |
| `FindAccountIds` | የተመዘገቡ መለያዎችን ID መዘርዘር። | ለመላው መዝገብ |
| `FindAccountsWithAsset` | በተጠቀሰው የንብረት ዓይነት መግለጫ ሥር ንብረት የያዙ መለያዎችን መዘርዘር። | ለመላው መዝገብ |
| `FindAliasesByAccountId` | ከመለያ ጋር የተገናኙ ተለዋጭ ስሞችን መዘርዘር። | ጥያቄው የሚመለከተው መለያ እና `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | የተለዋጭ ስሙን መለያ መልሶ የማግኘት ፖሊሲ መፈለግ። | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | የተለዋጭ ስሙን መለያ መልሶ የማግኘት ጥያቄ መፈለግ። | `CanResolveAccountAlias` |
| `FindRoles` | ሚናዎችን መዘርዘር። | ለመላው መዝገብ |
| `FindRoleIds` | የሚና ID መዘርዘር። | ለመላው መዝገብ |
| `FindRolesByAccountId` | ለመለያ የተሰጡ ሚናዎችን መዘርዘር። | ጥያቄው የሚመለከተው መለያ |
| `FindPermissionsByAccountId` | ለመለያ የተሰጡ ፈቃዶችን መዘርዘር። | ጥያቄው የሚመለከተው መለያ |

## ጎራዎችና አቻዎች {#domains-and-peers}

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindDomainById` | በ`DomainId` አንድ ጎራ መፈለግ። | ማንኛውም መለያ |
| `FindDomains` | የተመዘገቡ ጎራዎችን መዘርዘር። | ማንኛውም መለያ |
| `FindDomainsByAccountId` | አንድ መለያ ባለቤት የሆነባቸውን ጎራዎች መዘርዘር። | ጥያቄው የሚመለከተው መለያ |
| `FindDomainEndorsements` | የጎራ ድጋፍ ማረጋገጫ መዝገቦችን መዘርዘር። | ለመላው መዝገብ |
| `FindDomainEndorsementPolicy` | የጎራ ድጋፍ ማረጋገጫ ፖሊሲን መመለስ። | ማንኛውም መለያ |
| `FindDomainCommittee` | የጎራውን ኮሚቴ መመለስ። | ማንኛውም መለያ |
| `FindPeers` | በመዝገቡ የሚታወቁ የታመኑ አቻዎችን መዘርዘር። | ለመላው መዝገብ |

## ንብረቶች፣ NFT እና RWA {#assets-nfts-and-rwas}

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindAssets` | የንብረት ቀሪ ሒሳቦችን መዘርዘር። | ለመላው መዝገብ |
| `FindAssetDefinitions` | የንብረት ዓይነት መግለጫዎችን መዘርዘር። | ለመላው መዝገብ |
| `FindAssetsByAccountId` | በአንድ መለያ የተያዙ ንብረቶችን መዘርዘር። | ጥያቄው የሚመለከተው መለያ |
| `FindAssetById` | በ`AssetId` አንድ የንብረት ቀሪ ሒሳብ መፈለግ። | ጥያቄው የሚመለከተው መለያ (ንብረቱን የያዘው) |
| `FindAssetDefinitionById` | በID አንድ የንብረት ዓይነት መግለጫ መፈለግ። | ማንኛውም መለያ |
| `FindAssetDefinitionDirectHome` | የንብረት ዓይነት መግለጫው ቀጥተኛ ባለቤት የሆነውን የውሂብ ቦታ መፈለግ። | ማንኛውም መለያ |
| `FindNfts` | NFT መዘርዘር። | ለመላው መዝገብ |
| `FindNftById` | በID አንድ NFT መፈለግ። | ለመላው መዝገብ |
| `FindNftsByAccountId` | አንድ መለያ ባለቤት የሆነባቸውን NFT መዘርዘር። | ጥያቄው የሚመለከተው መለያ |
| `FindNftSaleOfferById` | አንድ የNFT ሽያጭ አቅርቦት መፈለግ። | ለመላው መዝገብ |
| `FindRwas` | በአንድ ላይ እንዲያዙ የተመዘገቡ የገሃዱ ዓለም ንብረት መጠኖችን መዘርዘር። | ለመላው መዝገብ |

እነዚህ የንባብ ጥያቄዎች የንብረት ባለቤት ከንብረት ዓይነት መግለጫ ጋር ሊያያዛቸው የሚችላቸውን የማንነትና የተቋም መዝገቦች ያነባሉ፦

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | ለእያንዳንዱ ሰው የሚተገበሩ የንብረቱን ፖሊሲዎች መዘርዘር ወይም አንዱን መምረጥ። | የመግለጫው ባለቤት |
| `FindAssetUidEnrollmentV1` | ንብረቱን ለያዙ ሁሉ ምዝገባ ግዴታ መሆን አለመሆኑን ማሳየት። | የመግለጫው ባለቤት |
| `FindAssetFiContextV1` | ከንብረቱ ጋር የተያያዘውን የፋይናንስ ተቋም አውድ መመለስ። | የመግለጫው ባለቤት |
| `FindAssetFiLinkV1` | ለአንድ ንብረት የኪስ ቦርሳው የተገናኘበትን ተቋም መመለስ። | የመግለጫው ባለቤት ወይም የኪስ ቦርሳው |
| `FindAssetFiTransferReceiptV1` | አንድ የተቋም የማስተላለፊያ ደረሰኝ መፈለግ። | የመግለጫው ባለቤት ወይም የኪስ ቦርሳው |

## የፋይናንስ መሣሪያዎች {#financial-instruments}

እነዚህን መዝገቦች የሚፈጥሩትን ትእዛዞች ለማየት [የፋይናንስ መሣሪያዎችን](/am/blockchain/financial-instruments.md) ይመልከቱ።

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindBonds` | የብድር ሰነዶችን መዘርዘር። | ለመላው መዝገብ |
| `FindBondById` | አንድ የብድር ሰነድ መፈለግ። | ለመላው መዝገብ |
| `FindRepoAgreements` | መልሶ የመግዛት ስምምነቶችን መዘርዘር። | ለመላው መዝገብ |
| `FindSettlementReceiptById` | የተጠናቀቀ አንድ የሒሳብ ማወራረጃ ክዋኔ ደረሰኝ መፈለግ። | ጥያቄው የሚመለከተው መለያ (በሒሳብ ማወራረጃው ID ውስጥ የተጠቀሰው) |
| `FindFxCorridorPolicyRegistry` | በሁለት ምንዛሬዎች መካከል ያሉ የFX ክፍያ መስመሮችን ፖሊሲዎች በሙሉ መመለስ። | ለመላው መዝገብ |
| `FindFxCorridorPolicyById` | በሁለት ምንዛሬዎች መካከል ላለ የFX ክፍያ መስመር አንድ ፖሊሲ መፈለግ። | ለመላው መዝገብ |

## የኤስክሮና የማስረጃ መዝገቦች {#escrow-and-proof-records}

የኤስክሮ የንባብ ጥያቄዎች [በአብሮገነብ የንብረት ኤስክሮ ISI](/am/blockchain/escrow.md) የተፈጠሩ መዝገቦችን ይፈትሻሉ። እነዚህም የገበያ ቦታ ኤስክሮዎችን፣ አጠቃላይ የንብረት መቆለፊያዎችንና በቅድመ ሁኔታ የተገደቡ ኤስክሮዎችን ያካትታሉ።

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindAssetEscrows` | የንብረት ኤስክሮ መዝገቦችን መዘርዘር። | ለመላው መዝገብ |
| `FindAssetEscrowById` | በID አንድ የንብረት ኤስክሮ መፈለግ። | ለመላው መዝገብ |
| `FindAssetEscrowsBySeller` | የንብረት ኤስክሮዎችን በሻጭ መዘርዘር። | ጥያቄው የሚመለከተው መለያ (ሻጩ) |
| `FindAssetEscrowsByBuyer` | የንብረት ኤስክሮዎችን በገዢ መዘርዘር። | ጥያቄው የሚመለከተው መለያ (ገዢው) |
| `FindAssetEscrowsByStatus` | የንብረት ኤስክሮዎችን በሁኔታ መዘርዘር። | ለመላው መዝገብ |
| `FindAssetEscrowsByAssetDefinitionV1` | የአንድ የንብረት ዓይነት መግለጫ ኤስክሮዎችን በሙሉ መዘርዘር። | የመግለጫው ባለቤት |
| `FindProofRecordById` | በID አንድ የማስረጃ መዝገብ መፈለግ። | ለመላው መዝገብ |
| `FindProofRecords` | የማስረጃ መዝገቦችን መዘርዘር። | ለመላው መዝገብ |
| `FindProofRecordsByBackend` | ከአንድ የማስረጃ የውስጥ ሥርዓት ጋር የተያያዙ የማስረጃ መዝገቦችን መዘርዘር። | ለመላው መዝገብ |
| `FindProofRecordsByStatus` | የማስረጃ መዝገቦችን በሁኔታ መዘርዘር። | ለመላው መዝገብ |
| `FindExecutionProofVerificationById` | የተረጋገጠ አንድ የአፈጻጸም ማስረጃ ደረሰኝ መፈለግ። | ማንኛውም መለያ |

## SORA Nexus፣ የውሂብ ተገኝነት እና ጥቅሎች {#nexus-data-availability-and-packages}

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | የአገልግሎት ክፍያውን የሚሸፍኑ መለያዎችን ፕሮግራሞች መዘርዘር። | ለመላው መዝገብ |
| `FindFeeSponsorProgramIds` | የአገልግሎት ክፍያውን የሚሸፍኑ መለያዎች የፕሮግራም ID መዘርዘር። | ለመላው መዝገብ |
| `FindFeeSponsorProgramById` | አንድ መለያ የአገልግሎት ክፍያን የሚሸፍንበትን አንድ ፕሮግራም መፈለግ። | ጥያቄው የሚመለከተው መለያ (ክፍያውን የሚሸፍነው) |
| `FindFeeSponsorProgramsBySponsor` | አንድ መለያ ክፍያ የሚሸፍንባቸውን ፕሮግራሞች መዘርዘር። | ጥያቄው የሚመለከተው መለያ (ክፍያውን የሚሸፍነው) |
| `FindDataspaceNameOwnerById` | የውሂብ ቦታ ስም ባለቤትን መለየት። | ማንኛውም መለያ |
| `FindDaPinIntentByTicket` | የውሂብ ተገኝነትን ለማረጋገጥ ውሂቡን የማቆየት ዕቅድን በትኬት መፈለግ። | ለመላው መዝገብ |
| `FindDaPinIntentByManifest` | ውሂብን የማቆየት ዕቅድን በገላጭ ፋይል ማጣቀሻ መፈለግ። | ለመላው መዝገብ |
| `FindDaPinIntentByAlias` | ውሂብን የማቆየት ዕቅድን በተለዋጭ ስም መፈለግ። | ለመላው መዝገብ |
| `FindDaPinIntentByLaneEpochSequence` | ውሂብን የማቆየት ዕቅድን በመስመር፣ በዘመንና በቅደም ተከተል መፈለግ። | ለመላው መዝገብ |
| `FindMusubiExactPackageV1` | የተጠቀሰውን አንድ ጥቅል መዝገብና ወቅታዊ ክለሳዎቹን ማንበብ። | ማንኛውም መለያ |
| `FindMusubiExactReleaseV1` | ለተጠቀሰው አንድ ልቀት የተዘጋጀውን የአንድ ጊዜ ሁኔታ ቅጂ ማንበብ። | ማንኛውም መለያ |
| `FindMusubiProviderBundleAttestationV1` | አንድ አቅራቢ ለማህደር ጥቅል የሰጠውን ምስክርነት ማንበብ። | ማንኛውም መለያ |
| `FindMusubiResolverIndexV1` | የመጨረሻ ውሳኔ ያገኘውን የስም መፍቻ ጠቋሚ በገጽ ከፋፍሎ ማንበብ። | ማንኛውም መለያ |
| `FindMusubiVersionsV1` | የአንድ ጥቅል የመጨረሻ ውሳኔ ያገኙ ስሪቶችን በገጽ ከፋፍሎ ማንበብ። | ማንኛውም መለያ |
| `FindMusubiMaintainersV1` | ተቀባይነት ያገኙ የጥገና ኃላፊዎችንና ምላሽ የሚጠብቁ ግብዣዎችን በገጽ ከፋፍሎ ማንበብ። | ማንኛውም መለያ |
| `FindMusubiArchiveLocationsV1` | ለአንድ ማህደር የመጨረሻ ውሳኔ ያገኙ የSoraFS መገኛዎችን በገጽ ከፋፍሎ ማንበብ። | ማንኛውም መለያ |
| `FindMusubiArchiveRetentionV1` | የማህደር ውሂብን የማቆየት መዝገቦችን በገጽ ከፋፍሎ ማንበብ። | ማንኛውም መለያ |
| `FindMusubiAliasV1` | አጠቃላይ ተለዋጭ ስም አሁን የሚጠቁምበትን ነገርና ወቅታዊ ክለሳውን ማንበብ። | ማንኛውም መለያ |
| `FindMusubiAliasHistoryV1` | አጠቃላይ ተለዋጭ ስም የሚጠቁምበት ነገር ሲቀየር የተመዘገበውን የማይለወጥ ታሪክ በገጽ ከፋፍሎ ማንበብ። | ማንኛውም መለያ |
| `FindMusubiOrderedPrefixV1` | ቅደም ተከተሉ በተወሰነ አንድ መዋቅራዊ ቅድመ ቅጥያ ሥር ያሉ ጥቅሎችን በገጽ ከፋፍሎ ማንበብ። | ማንኛውም መለያ |

## ኦራክሎችና የማኅበራዊ ሚዲያ ትስስሮች {#oracles-and-social-bindings}

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindOracleFeeds` | የኦራክል ውሂብ ፍሰቶችን መዘርዘር። | ማንኛውም መለያ |
| `FindOracleFeedById` | አንድ የኦራክል ውሂብ ፍሰት መፈለግ። | ማንኛውም መለያ |
| `FindOracleHistoryByFeedId` | የአንድ የውሂብ ፍሰት ተጠብቆ የቆየ ታሪክ መዘርዘር። | ለመላው መዝገብ |
| `FindOracleProviderStatsByFeedId` | የአንድ የውሂብ ፍሰት አቅራቢዎችን ስታቲስቲክስ መዘርዘር። | ለመላው መዝገብ |
| `FindOracleProviderStatsByKey` | ለአንድ የውሂብ ፍሰት የአንድ አቅራቢ ስታቲስቲክስ መፈለግ። | ለመላው መዝገብ |
| `FindOracleDisputes` | የኦራክል ክርክሮችን መዘርዘር። | ለመላው መዝገብ |
| `FindOracleDisputesByFeedId` | በአንድ የውሂብ ፍሰት ላይ የተነሱ ክርክሮችን መዘርዘር። | ለመላው መዝገብ |
| `FindOracleDisputeById` | አንድ ክርክር መፈለግ። | ለመላው መዝገብ |
| `FindOracleChanges` | ለውሂብ ፍሰቶች የቀረቡ የለውጥ ሐሳቦችን መዘርዘር። | ለመላው መዝገብ |
| `FindOracleChangeById` | ለውሂብ ፍሰት የቀረበ አንድ የለውጥ ሐሳብ መፈለግ። | ለመላው መዝገብ |
| `FindDefiOracleAttestationsByKey` | ለአንድ ጎራና ጉዳዩ ለሚመለከተው አካል የተሰጡ የDeFi ኦራክል ምስክርነቶችን መዘርዘር። | ለመላው መዝገብ |
| `FindLatestDefiOracleAttestation` | ለአንድ ጎራና ጉዳዩ ለሚመለከተው አካል ከሁሉ በኋላ የተሰጠውን የDeFi ኦራክል ምስክርነት መፈለግ። | ለመላው መዝገብ |
| `FindTwitterBindingByHash` | የTwitter ትስስርን በሃሽ መለየት። | ለመላው መዝገብ |
| `FindTwitterBindingsByUaid` | የአንድ ሁለንተናዊ መለያ የTwitter ትስስሮችን መዘርዘር። | ለመላው መዝገብ |

## ቀስቅሴዎች፣ ውሎች፣ ግብይቶችና ብሎኮች {#triggers-contracts-transactions-and-blocks}

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindActiveTriggerIds` | የነቁ ቀስቅሴዎችን ID መዘርዘር። | ለመላው መዝገብ |
| `FindTriggers` | ቀስቅሴዎችን መዘርዘር። | ለመላው መዝገብ |
| `FindTriggerById` | በID አንድ ቀስቅሴ መፈለግ። | ለመላው መዝገብ |
| `FindContractManifestByArtifactId` | የስማርት ውል ገላጭ ፋይልን በውሂብ ቦታና በኮድ ሃሽ መፈለግ። | ማንኛውም መለያ |
| `FindGameSessionById` | አንድ የጨዋታ ክፍለ ጊዜ መፈለግ። | ማንኛውም መለያ |
| `FindReplayGameSessionById` | እንደገና ለማስኬድ የሚያገለግል አንድ የጨዋታ ክፍለ ጊዜ ከተፈረሙ ግብዓቶቹ ጋር መፈለግ። | ማንኛውም መለያ |
| `FindTransactions` | የጸደቁ ግብይቶችን መዘርዘር። | ለመላው መዝገብ፣ ወይም ማጣሪያው ኃላፊነት ያለበትን አንድ የተወሰነ መለያ ሲመርጥ ጥያቄው የሚመለከተው መለያ |
| `FindBlocks` | ብሎኮችን መዘርዘር። | ለመላው መዝገብ |
| `FindBlockHeaders` | የብሎክ ራስጌዎችን መዘርዘር። | ለመላው መዝገብ |

## SoraFS {#sorafs}

የSoraFS የንባብ ጥያቄዎች በመዝገቡ የተያዙ የማከማቻ ግቤቶችን ያነባሉ።

| የንባብ ጥያቄ | ዓላማ | መዳረሻ ፈቃድ |
| --- | --- | --- |
| `FindSorafsProviderOwner` | የSoraFS አቅራቢ ባለቤትን መለየት። | ማንኛውም መለያ |
| `FindSorafsPinManifest`፣ `FindSorafsPinManifests` | አንድ ውሂብ ማቆያ ገላጭ ፋይል ማንበብ ወይም ፋይሎቹን በገጽ ከፋፍሎ ማንበብ። | ማንኛውም መለያ |
| `FindSorafsOrderbookPolicy`፣ `FindSorafsOrderbookStatus` | የማከማቻ ትእዛዝ መዝገቡን ፖሊሲና ቆጣሪዎች ማንበብ። | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`፣ `FindSorafsOrderbookOrders` | ትእዛዞችን ማንበብ። | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | አንድ ትእዛዝ የተሰረዘበትን መረጃ ማንበብ። | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`፣ `FindSorafsOrderbookTrades` | የግዥና ሽያጭ ግብይቶችን ማንበብ። | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`፣ `FindSorafsOrderbookReceipts` | የሒሳብ ማወራረጃ ደረሰኞችን ማንበብ። | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`፣ `FindSorafsOrderbookChannels` | የሒሳብ ማወራረጃ ቻናሎችን ማንበብ። | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | የትእዛዝ መዝገቡን ክስተቶች በገጽ ከፋፍሎ ማንበብ። | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | የመጠባበቂያና የኪራይ ፖሊሲን ማንበብ። | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`፣ `FindSorafsReserveProviders` | የአቅራቢዎችን መጠባበቂያ መለያዎች ማንበብ። | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`፣ `FindSorafsReserveMovements` | የመጠባበቂያ ንብረት ዝውውሮችን ማንበብ። | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`፣ `FindSorafsReserveAppeals` | የመጠባበቂያ ንብረት ይግባኞችን ማንበብ። | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | የመጠባበቂያ ንብረት ክስተቶችን በገጽ ከፋፍሎ ማንበብ። | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`፣ `FindSorafsRepairTasks` | የጥገና ሥራዎችን ማንበብ። | ማንኛውም መለያ |
| `FindSorafsRepairStatus`፣ `FindSorafsRepairEvents` | የጥገና ቆጣሪዎችንና ክስተቶችን ማንበብ። | ማንኛውም መለያ |
| `FindSorafsProofOutcome`፣ `FindSorafsProofOutcomeEvents` | የማከማቻ ማስረጃ ውጤቶችን ማንበብ። | ማንኛውም መለያ |
| `FindSorafsPopIssuerPolicy`፣ `FindSorafsPopRegistryStatus` | የPoP ሰጪውን ፖሊሲና የምዝገባ ሥርዓቱን ቆጣሪዎች ማንበብ። | ማንኛውም መለያ |
| `FindSorafsPopCredentialCommitmentByDigest`፣ `FindSorafsPopCommitmentRootByVersion` | የPoP ማረጋገጫዎችን የምስጠራ ማሰሪያ እሴቶች ማንበብ። | ማንኛውም መለያ |
| `FindSorafsPopRevocationPublicationByVersion`፣ `FindSorafsPopRevocationByNonceCommitment` | የPoP መሻር መዝገቦችን ማንበብ። | ማንኛውም መለያ |
| `FindSorafsPopAuditDigestBySequence` | አንድ የPoP ኦዲት ግቤት ማንበብ። | ማንኛውም መለያ |
| `FindSorafsCitizenBondBySerialCommitment`፣ `FindSorafsCitizenBondSnapshot` | የዜጎች ዋስትና የምስጠራ ማሰሪያ እሴቶችን ማንበብ። | ለመላው መዝገብ |
| `FindSorafsReputationJournalAuthorityPolicy` | የመልካም ስም መዝጋቢውን ፖሊሲ ማንበብ። | `CanManageSorafsReputationJournalPolicy`፣ `CanRecordSorafsReputationJournal` ወይም `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`፣ `FindSorafsReputationJournalEvents` | የመልካም ስም ግቤቶችን ማንበብ። | ማንኛውም መለያ |
| `FindSorafsModerationPolicy`፣ `FindSorafsModerationStatus` | የይዘት ቁጥጥር ፖሊሲንና ቆጣሪዎችን ማንበብ። | ማንኛውም መለያ |
| `FindSorafsModerationAppeal`፣ `FindSorafsModerationCase` | አንድ ይግባኝ ወይም ጉዳይ ማንበብ። | ማንኛውም መለያ |
| `FindSorafsModerationCommit`፣ `FindSorafsModerationReveal` | የዳኞች ቡድን አባል ያቀረበውን የምስጠራ ማሰሪያ እሴት ወይም በኋላ ይፋ ያደረገውን እሴት ማንበብ። | ማንኛውም መለያ |
| `FindSorafsModerationChallenge`፣ `FindSorafsModerationOutcome` | ተቃውሞ ወይም ውጤት ማንበብ። | ማንኛውም መለያ |
| `FindSorafsModerationNoShow`፣ `FindSorafsModerationEvents` | ባለመቅረት የተጣሉ ቅጣቶችንና ክስተቶችን ማንበብ። | ማንኛውም መለያ |
| `FindSorafsModerationJurorEligibility` | የዳኞች ቡድን አባል የብቃት መስፈርት ማሟላቱን ማንበብ። | አባሉ ራሱ ወይም `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | የይዘት ቁጥጥሩን ሙሉ የአንድ ጊዜ ሁኔታ ቅጂ ማንበብ። | `CanManageSorafsModeration` |

## ማጣራትና ውጤቶችን በገጽ መከፋፈል {#filtering-and-pagination}

ለማጣራት፣ ለመደርደር፣ መስኮችን ለመምረጥ እና የዝርዝር ጠቋሚዎችን ለመከተል የስብስብ SDK ገንቢዎችን ወይም የCLI `list` ትዕዛዞችን ይጠቀሙ። የተፈረሙ ሊደጋገሙ የሚችሉ መጠይቆች ሙሉ እቃዎችን ይመልሳሉ፦ መራጫቸው አንድ ውሂብ-አልባ አቀማመጥ አለው፤ ፈጽሞም መስኮችን አይመርጥም። የJSON የማዘጋጃ ኤንቨሎፕ `ids_projection`፣ `lane_id` እና `dsid`ን ጨምሮ ያልታወቁ መለኪያዎችን ውድቅ ያደርጋል። የተከማቸ ጠቋሚ የሚኖረው የመጀመሪያውን ጥያቄ ባገለገለው የTorii ሂደት ውስጥ ብቻ ነው፤ ስለዚህ ምንም ጠቋሚ እስኪቀር ድረስ እያንዳንዱን ቀጣይ ጥያቄ ወደዚያው ኢንስታንስ ይላኩ፤ ከዳግም ማስጀመር ወይም ከመጠባበቂያ ሽግግር በኋላ መጠይቁን እንደገና ይጀምሩ።

| ግቤት | ትርጉም |
| --- | --- |
| `limit`፣ `offset` | በአጠቃላይ ስንት ረድፎች እንደሚመለሱና መጀመሪያ ስንት ረድፎች እንደሚዘለሉ። |
| `fetch_size` | በአንድ ጥቅል ስንት ረድፎች እንደሚመለሱ። ነባሪው 100፣ ከፍተኛው ደግሞ 10,000 ነው። |
| `sort_by_metadata_key`፣ `order` | ረድፎችን በሜታዳታ ቁልፍ ከትንሽ ወደ ትልቅ ወይም ከትልቅ ወደ ትንሽ መደርደር። |

ተጨማሪ ረድፎች ሲቀሩ ምላሹ የመቀጠያ ጠቋሚ ይይዛል። ቀጣዩን ጥቅል ለማንበብ በዚያው መለያ በጠቋሚው ላይ ፈርመው ወደዚያው የTorii ግንኙነት ነጥብ ይላኩት።
