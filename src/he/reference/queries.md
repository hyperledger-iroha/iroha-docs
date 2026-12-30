---
translation_locale: he
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# שאילתות {#queries}

שאילתות Iroha קוראות את מצב ספר החשבונות בלי לשנות אותו. מודל הנתונים הנוכחי חושף שתי צורות כלליות של שאילתות:

- **שאילתות יחידות**, שמחזירות אובייקט אחד או ערך אחד
- **שאילתות איטרביליות**, המחזירות אצוות של פריטים שלמים

השתמשו בפונקציות הבנייה עם הטיפוסים של ה-SDK או ב-CLI, ואל תבנו מעטפות של שאילתות ידנית. השמות שלהלן הם סוגי השאילתות הנוכחיים ש-`iroha_data_model::query` חושף.

לרשימות ביישומים, השתמשו ב[שאילתות אוסף של Torii](/he/cookbook/query-ledger-state.md), המספקות סינון, מיון, בחירת שדות, צבירות ועימוד באמצעות סמן. `POST /v1/query` החתום מקבל שאילתות של פריט יחיד ועשר התחלות של שאילתות איטרביליות. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` ו־`FindAssetEscrowsByAssetDefinitionV1` מחייבות מצב סמן זמני, שמחזיר את האצווה הראשונה ללא המשך. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` ו־`FindAssetFiLinkV1` מקבלות גם סמנים שמורים. כל העשר מחייבות פרדיקט התאמה־לכול, ספירה מוגבלת, היסט אפס והיעדר מיון לפי מטא־נתונים. Torii דוחה כל צורה איטרבילית אחרת עם HTTP 400 `query_validation_failed` והודעה שמתחילה ב־`signed_query_shape_not_admitted`, נוקבת בשם השאילתה ומפרטת את נקודות הקצה של האוספים. הקטלוג שלהלן מכסה גם שאילתות שבהן משתמש הביצוע על השרשרת; הופעת שאילתה כאן אינה אומרת ש־`/v1/query` החתום מקבל אותה.

## מי יכול להריץ שאילתה {#who-can-run-a-query}

על שאילתה חותם חשבון רשום, ורכיב הביצוע בודק מה החשבון הזה רשאי לקרוא. בעמודה **גישה** שבכל טבלה מופיעים הערכים האלה, לפי רכיב הביצוע של ברירת המחדל:

| גישה | מי יכול להריץ את השאילתה |
| --- | --- |
| כל חשבון | כל חשבון רשום. |
| נושא השאילתה | החשבון שהשאילתה עוסקת בו, מחזיק ב-`CanReadAccountData` עבור אותו חשבון, או מחזיק ב-`CanReadAllLedgerData`. |
| כל ספר החשבונות | מחזיק ב-`CanReadAllLedgerData`. |

ערכים אחרים מציינים את החשבון או את [אסימון ההרשאה](/he/reference/permissions.md) הדרוש. אפשר להעניק את `CanReadAllLedgerData` רק בבלוק הבראשית, ולכן בחרו את המחזיקים בו לפני שאתם משיקים רשת.

## סביבת ריצה ותצורה {#runtime-and-configuration}

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindAbiVersion` | החזרת גרסת ה-ABI של רכיב הביצוע. | כל חשבון |
| `FindExecutorDataModel` | החזרת התיאור של מודל הנתונים של רכיב הביצוע. | כל חשבון |
| `FindParameters` | החזרת פרמטרי התצורה של רכיב הביצוע שבשרשרת. | כל חשבון |

## חשבונות והרשאות {#accounts-and-permissions}

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindAccountById` | איתור חשבון אחד לפי מזהה חשבון קנוני. | נושא השאילתה |
| `FindAccountController` | החזרת המפתח או המדיניות מרובת החתימות ששולטים בחשבון. | נושא השאילתה |
| `FindAccountByAlias` | פענוח של כינוי חשבון לחשבון. | `CanResolveAccountAlias` |
| `FindAccounts` | רשימת החשבונות הרשומים. | כל ספר החשבונות |
| `FindAccountIds` | רשימת מזהי החשבונות הרשומים. | כל ספר החשבונות |
| `FindAccountsWithAsset` | רשימת החשבונות שמחזיקים בהגדרת נכס נתונה. | כל ספר החשבונות |
| `FindAliasesByAccountId` | רשימת הכינויים שמקושרים לחשבון. | נושא השאילתה, וגם `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | איתור מדיניות השחזור של כינוי. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | איתור בקשת השחזור של כינוי. | `CanResolveAccountAlias` |
| `FindRoles` | רשימת התפקידים. | כל ספר החשבונות |
| `FindRoleIds` | רשימת מזהי התפקידים. | כל ספר החשבונות |
| `FindRolesByAccountId` | רשימת התפקידים שהוענקו לחשבון. | נושא השאילתה |
| `FindPermissionsByAccountId` | רשימת ההרשאות שהוענקו לחשבון. | נושא השאילתה |

## דומיינים ועמיתים {#domains-and-peers}

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindDomainById` | איתור דומיין אחד לפי `DomainId`. | כל חשבון |
| `FindDomains` | רשימת הדומיינים הרשומים. | כל חשבון |
| `FindDomainsByAccountId` | רשימת הדומיינים שבבעלות חשבון. | נושא השאילתה |
| `FindDomainEndorsements` | רשימת הרשומות של הבעות התמיכה בדומיינים. | כל ספר החשבונות |
| `FindDomainEndorsementPolicy` | החזרת המדיניות של הבעות התמיכה בדומיין. | כל חשבון |
| `FindDomainCommittee` | החזרת ועדת הדומיין. | כל חשבון |
| `FindPeers` | רשימת העמיתים המהימנים שספר החשבונות מכיר. | כל ספר החשבונות |

## נכסים, NFT ו-RWA {#assets-nfts-and-rwas}

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindAssets` | רשימת יתרות הנכסים. | כל ספר החשבונות |
| `FindAssetDefinitions` | רשימת הגדרות הנכסים. | כל ספר החשבונות |
| `FindAssetsByAccountId` | רשימת הנכסים שחשבון מחזיק. | נושא השאילתה |
| `FindAssetById` | איתור יתרת נכס אחת לפי `AssetId`. | נושא השאילתה (המחזיק) |
| `FindAssetDefinitionById` | איתור הגדרת נכס אחת לפי מזהה. | כל חשבון |
| `FindAssetDefinitionDirectHome` | איתור מרחב הנתונים שהגדרת נכס נמצאת בבעלותו הישירה. | כל חשבון |
| `FindNfts` | רשימת ה-NFT. | כל ספר החשבונות |
| `FindNftById` | איתור NFT אחד לפי מזהה. | כל ספר החשבונות |
| `FindNftsByAccountId` | רשימת ה-NFT שבבעלות חשבון. | נושא השאילתה |
| `FindNftSaleOfferById` | איתור הצעת מכירה אחת של NFT. | כל ספר החשבונות |
| `FindRwas` | רשימת המנות הרשומות של נכסים מהעולם האמיתי. | כל ספר החשבונות |

השאילתות האלה קוראות רשומות של זהות ושל מוסדות שבעל נכס יכול לצרף להגדרה:

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | רשימת סוגי המדיניות לכל אדם בנכס, או בחירת מדיניות אחת. | בעל ההגדרה |
| `FindAssetUidEnrollmentV1` | הצגה אם נכס דורש שכל מחזיק בו יהיה רשום. | בעל ההגדרה |
| `FindAssetFiContextV1` | החזרת ההקשר של המוסד הפיננסי של נכס. | בעל ההגדרה |
| `FindAssetFiLinkV1` | החזרת המוסד שארנק מקושר אליו עבור נכס. | בעל ההגדרה או הארנק |
| `FindAssetFiTransferReceiptV1` | איתור קבלה אחת של העברה בין מוסדות. | בעל ההגדרה או הארנק |

## מכשירים פיננסיים {#financial-instruments}

להוראות שיוצרות את הרשומות האלה, ראו [מכשירים פיננסיים](/he/blockchain/financial-instruments.md).

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindBonds` | רשימת איגרות החוב. | כל ספר החשבונות |
| `FindBondById` | איתור איגרת חוב אחת. | כל ספר החשבונות |
| `FindRepoAgreements` | רשימת הסכמי הרכישה החוזרת. | כל ספר החשבונות |
| `FindSettlementReceiptById` | איתור הקבלה של סליקה אחת שהושלמה. | נושא השאילתה (החשבון שבמזהה הסליקה) |
| `FindFxCorridorPolicyRegistry` | החזרת המדיניות של כל מסדרונות FX. | כל ספר החשבונות |
| `FindFxCorridorPolicyById` | איתור המדיניות של מסדרון FX אחד. | כל ספר החשבונות |

## רשומות נאמנות והוכחות {#escrow-and-proof-records}

שאילתות הנאמנות בודקות את הרשומות שנוצרו באמצעות [ISI לנאמנות מובנית לנכסים](/he/blockchain/escrow.md), כולל נאמנויות של זירות מסחר, נעילות נכסים כלליות ונאמנויות מותנות.

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindAssetEscrows` | רשימת הרשומות של נאמנויות נכסים. | כל ספר החשבונות |
| `FindAssetEscrowById` | איתור נאמנות נכס אחת לפי מזהה. | כל ספר החשבונות |
| `FindAssetEscrowsBySeller` | רשימת נאמנויות הנכסים לפי מוכר. | נושא השאילתה (המוכר) |
| `FindAssetEscrowsByBuyer` | רשימת נאמנויות הנכסים לפי קונה. | נושא השאילתה (הקונה) |
| `FindAssetEscrowsByStatus` | רשימת נאמנויות הנכסים לפי סטטוס. | כל ספר החשבונות |
| `FindAssetEscrowsByAssetDefinitionV1` | רשימת כל הנאמנויות של הגדרת נכס אחת. | בעל ההגדרה |
| `FindProofRecordById` | איתור רשומת הוכחה אחת לפי מזהה. | כל ספר החשבונות |
| `FindProofRecords` | רשימת רשומות ההוכחה. | כל ספר החשבונות |
| `FindProofRecordsByBackend` | רשימת רשומות ההוכחה של מנוע הוכחה. | כל ספר החשבונות |
| `FindProofRecordsByStatus` | רשימת רשומות ההוכחה לפי סטטוס. | כל ספר החשבונות |
| `FindExecutionProofVerificationById` | איתור הקבלה של הוכחת הרצה אחת שאומתה. | כל חשבון |

## SORA Nexus, זמינות הנתונים וארכיבים {#nexus-data-availability-and-packages}

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | רשימת תוכניות מימון העמלות. | כל ספר החשבונות |
| `FindFeeSponsorProgramIds` | רשימת המזהים של תוכניות מימון העמלות. | כל ספר החשבונות |
| `FindFeeSponsorProgramById` | איתור תוכנית אחת למימון עמלות. | נושא השאילתה (המממן) |
| `FindFeeSponsorProgramsBySponsor` | רשימת התוכניות של מממן אחד. | נושא השאילתה (המממן) |
| `FindDataspaceNameOwnerById` | איתור הבעלים של שם מרחב נתונים. | כל חשבון |
| `FindDaPinIntentByTicket` | איתור כוונת נעיצה של זמינות נתונים לפי כרטיס. | כל ספר החשבונות |
| `FindDaPinIntentByManifest` | איתור כוונת נעיצה לפי הפניה למניפסט. | כל ספר החשבונות |
| `FindDaPinIntentByAlias` | איתור כוונת נעיצה לפי כינוי. | כל ספר החשבונות |
| `FindDaPinIntentByLaneEpochSequence` | איתור כוונת נעיצה לפי נתיב, תקופה ומספר סידורי. | כל ספר החשבונות |
| `FindMusubiExactPackageV1` | קריאת רשומה מדויקת אחת של חבילה ושל המהדורות הנוכחיות שלה. | כל חשבון |
| `FindMusubiExactReleaseV1` | קריאת תמונת מצב מדויקת אחת של גרסה. | כל חשבון |
| `FindMusubiProviderBundleAttestationV1` | קריאת ההצהרה של ספק אחד על חבילת ארכיון. | כל חשבון |
| `FindMusubiResolverIndexV1` | קריאה בעימוד של אינדקס הפותר הסופי. | כל חשבון |
| `FindMusubiVersionsV1` | קריאה בעימוד של הגרסאות הסופיות של חבילה אחת. | כל חשבון |
| `FindMusubiMaintainersV1` | קריאה בעימוד של מתחזקים שאישרו ושל הזמנות ממתינות. | כל חשבון |
| `FindMusubiArchiveLocationsV1` | קריאה בעימוד של המיקומים הסופיים ב-SoraFS של ארכיון אחד. | כל חשבון |
| `FindMusubiArchiveRetentionV1` | קריאה בעימוד של רשומות שמירת הארכיון. | כל חשבון |
| `FindMusubiAliasV1` | קריאת היעד והמהדורה הנוכחיים של כינוי גלובלי. | כל חשבון |
| `FindMusubiAliasHistoryV1` | קריאה בעימוד של היסטוריית שינויי היעד של כינוי גלובלי, שאינה ניתנת לשינוי. | כל חשבון |
| `FindMusubiOrderedPrefixV1` | קריאה בעימוד של חבילות תחת קידומת מבנית מסודרת אחת. | כל חשבון |

## אורקלים וקישורים לרשתות חברתיות {#oracles-and-social-bindings}

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindOracleFeeds` | רשימת מקורות הנתונים של אורקלים. | כל חשבון |
| `FindOracleFeedById` | איתור מקור נתונים אחד של אורקל. | כל חשבון |
| `FindOracleHistoryByFeedId` | רשימת ההיסטוריה השמורה של מקור נתונים. | כל ספר החשבונות |
| `FindOracleProviderStatsByFeedId` | רשימת הסטטיסטיקה של הספקים עבור מקור נתונים. | כל ספר החשבונות |
| `FindOracleProviderStatsByKey` | איתור הסטטיסטיקה של ספק אחד עבור מקור נתונים אחד. | כל ספר החשבונות |
| `FindOracleDisputes` | רשימת המחלוקות על אורקלים. | כל ספר החשבונות |
| `FindOracleDisputesByFeedId` | רשימת המחלוקות על מקור נתונים. | כל ספר החשבונות |
| `FindOracleDisputeById` | איתור מחלוקת אחת. | כל ספר החשבונות |
| `FindOracleChanges` | רשימת השינויים המוצעים במקורות נתונים. | כל ספר החשבונות |
| `FindOracleChangeById` | איתור שינוי מוצע אחד במקור נתונים. | כל ספר החשבונות |
| `FindDefiOracleAttestationsByKey` | רשימת הצהרות האורקל של DeFi עבור דומיין ונושא. | כל ספר החשבונות |
| `FindLatestDefiOracleAttestation` | איתור הצהרת האורקל האחרונה של DeFi עבור דומיין ונושא. | כל ספר החשבונות |
| `FindTwitterBindingByHash` | איתור קישור ל-Twitter לפי ערך גיבוב. | כל ספר החשבונות |
| `FindTwitterBindingsByUaid` | רשימת הקישורים ל-Twitter של חשבון אוניברסלי. | כל ספר החשבונות |

## טריגרים, חוזים, עסקאות ובלוקים {#triggers-contracts-transactions-and-blocks}

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindActiveTriggerIds` | רשימת המזהים של הטריגרים הפעילים. | כל ספר החשבונות |
| `FindTriggers` | רשימת הטריגרים. | כל ספר החשבונות |
| `FindTriggerById` | איתור טריגר אחד לפי מזהה. | כל ספר החשבונות |
| `FindContractManifestByArtifactId` | איתור מניפסט של חוזה חכם לפי מרחב נתונים וגיבוב הקוד. | כל חשבון |
| `FindGameSessionById` | איתור סבב משחק אחד. | כל חשבון |
| `FindReplayGameSessionById` | איתור סבב משחק אחד בהרצה חוזרת, עם הקלט החתום שלו. | כל חשבון |
| `FindTransactions` | רשימת העסקאות שאושרו סופית. | כל ספר החשבונות, או נושא השאילתה כשהמסנן בוחר חשבון חותם מדויק אחד |
| `FindBlocks` | רשימת הבלוקים. | כל ספר החשבונות |
| `FindBlockHeaders` | רשימת כותרות הבלוקים. | כל ספר החשבונות |

## SoraFS {#sorafs}

שאילתות SoraFS קוראות רשומות אחסון שספר החשבונות מחזיק.

| שאילתה | מטרה | גישה |
| --- | --- | --- |
| `FindSorafsProviderOwner` | איתור הבעלים של ספק SoraFS. | כל חשבון |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | קריאת מניפסט נעיצה אחד או קריאה בעימוד של כולם. | כל חשבון |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | קריאת המדיניות והמונים של ספר ההצעות לאחסון. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | קריאת הצעות. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | קריאת הביטול של הצעה. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | קריאת עסקאות מסחר. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | קריאת קבלות סליקה. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | קריאת ערוצי סליקה. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | קריאה בעימוד של אירועי ספר ההצעות. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | קריאת מדיניות הרזרבה ודמי החכירה. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | קריאת חשבונות הרזרבה של ספקים. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | קריאת תנועות ברזרבה. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | קריאת ערעורים על הרזרבה. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | קריאה בעימוד של אירועי הרזרבה. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | קריאת משימות תיקון. | כל חשבון |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | קריאת המונים והאירועים של התיקון. | כל חשבון |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | קריאת תוצאות של הוכחות אחסון. | כל חשבון |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | קריאת מדיניות המנפיק של PoP ומוני המרשם. | כל חשבון |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | קריאת התחייבויות של אישורי PoP. | כל חשבון |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | קריאת שלילות של PoP. | כל חשבון |
| `FindSorafsPopAuditDigestBySequence` | קריאת רשומת ביקורת אחת של PoP. | כל חשבון |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | קריאת התחייבויות של ערבונות אזרחים. | כל ספר החשבונות |
| `FindSorafsReputationJournalAuthorityPolicy` | קריאת המדיניות לרישום המוניטין. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` או `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | קריאת רשומות מוניטין. | כל חשבון |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | קריאת המדיניות והמונים של הפיקוח על תוכן. | כל חשבון |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | קריאת ערעור אחד או תיק אחד. | כל חשבון |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | קריאת ההתחייבות או החשיפה של מושבע. | כל חשבון |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | קריאת השגה או תוצאה. | כל חשבון |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | קריאת קנסות על אי-הופעה ואירועים. | כל חשבון |
| `FindSorafsModerationJurorEligibility` | קריאת הכשירות של מושבע. | המושבע, או `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | קריאת תמונת מצב מלאה של הפיקוח על תוכן. | `CanManageSorafsModeration` |

## סינון ועימוד {#filtering-and-pagination}

השתמשו בבוני האוספים של ה־SDK או בפקודות `list` של ה־CLI כדי לסנן, למיין, לבחור שדות ולעקוב אחר סמני רשימות. שאילתות איטרביליות חתומות מחזירות פריטים שלמים: לבורר שלהן יש פריסה אחת ללא נתונים, והוא לעולם אינו מטיל שדות. מעטפת הכתיבה של JSON דוחה פרמטרים לא מוכרים, כולל `ids_projection`, `lane_id` ו־`dsid`. סמן שמור קיים רק בתהליך Torii ששירת את הבקשה הראשונה, ולכן שלחו כל המשך לאותו מופע עד שלא נותר סמן; לאחר הפעלה מחדש או מעבר לגיבוי, התחילו את השאילתה מחדש.

| פרמטר | משמעות |
| --- | --- |
| `limit`, `offset` | כמה שורות להחזיר בסך הכול, ועל כמה לדלג בהתחלה. |
| `fetch_size` | כמה שורות להחזיר באצווה אחת. ברירת המחדל היא 100 והמרבי הוא 10,000. |
| `sort_by_metadata_key`, `order` | מיון השורות לפי מפתח מטא-נתונים, בסדר עולה או יורד. |

כשנותרות עוד שורות, התגובה נושאת סמן. שלחו את הסמן לאותה נקודת קצה של Torii, בחתימת אותו חשבון, כדי לקרוא את האצווה הבאה.
