---
translation_locale: he
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# אסימוני הרשאה {#permission-tokens}

אסימון הרשאה מציין פעולה אחת שחשבון רשאי לבצע, ולעיתים קרובות גם את האובייקט המדויק שהיא חלה עליו. בדף הזה מפורטים כל סוגי האסימונים שבמודל הנתונים של רכיב הביצוע, המטען שכל אחד מהם דורש ומי יכול להעניק אותו. למדריך המושגי לתפקידים ולהרשאות, ראו [הרשאות](/he/blockchain/permissions.md).

רכיב הביצוע אוכף את בדיקות ההרשאה. הכללים בדף הזה מתארים את רכיב הביצוע של ברירת המחדל. רשת שמתקינה רכיב ביצוע משלה יכולה להחיל כללים אחרים.

## פורמט האסימון {#token-format}

אסימון הוא אובייקט JSON עם `name` ו-`payload`. המטען מציין את האובייקט שהאסימון חל עליו:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

לאסימון ללא שדות יש המטען `null`:

```json
{ "name": "CanSetParameters", "payload": null }
```

בטבלאות שלהלן, קו מפריד בעמודת המטען פירושו `null`. שמות האסימונים והמטענים מושווים במדויק. הרשת דוחה הענקה עם שם לא מוכר.

## אסימוני ברירת המחדל {#default-tokens}

### עמיתים, פרמטרים, תפקידים ורכיב הביצוע {#peers-parameters-roles-and-executor}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanManagePeers` | — | רישום עמיתים או ביטול הרישום שלהם. |
| `CanSetParameters` | — | קביעת פרמטרי תצורה בשרשרת. |
| `CanSetHijiriParameters` | — | עדכון מדיניות העמלות ורשומות הסיכון של חשבונות ב-Hijiri. שום חישוב עמלה אינו משתמש ברשומות האלה. |
| `CanManageRoles` | — | רישום תפקידים, ביטול הרישום שלהם, הענקתם או שלילתם. |
| `CanUpgradeExecutor` | — | שדרוג רכיב הביצוע של סביבת הריצה. |

### דומיינים {#domains}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanRegisterDomain` | — | רישום דומיין. |
| `CanUnregisterDomain` | `domain` | ביטול הרישום של דומיין. |
| `CanModifyDomainMetadata` | `domain` | שינוי המטא-נתונים של דומיין. |

### חשבונות וכינויים {#accounts-and-aliases}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | רישום חשבון בתוך דומיין. |
| `CanUnregisterAccount` | `account` | ביטול הרישום של חשבון. |
| `CanModifyAccountMetadata` | `account` | שינוי המטא-נתונים של חשבון. |
| `CanReplaceAccountController` | `account` | החלפת הבקר של חשבון. |
| `CanManageAccountAlias` | `scope` | רישום, קישור או עדכון של כינויי חשבון בתחום. |
| `CanResolveAccountAlias` | `scope` | פענוח כינויי חשבון בתחום. |
| `CanDelegateAccountAliasResolution` | `scope` | הענקה או שלילה של גישה לפענוח כינויים בתחום. |

`scope` בוחר כינוי אחד, דומיין אחד או את הכינויים בשורש של מרחב נתונים אחד. שלושת הסוגים אינם תלויים זה בזה: גישה לדומיין אינה כוללת גישה למרחב הנתונים שלו.

### נכסים {#assets}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | ביטול הרישום של הגדרת נכס. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | שינוי המטא-נתונים של הגדרת נכס. |
| `CanManageAssetDefinitionAlias` | `scope` | רישום, קישור, ניקוי או החלפה של כינויי הגדרות נכסים בתחום. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | ניהול מדיניות החיסיון ותפקידי מאמת ההוכחות של הגדרת נכס. |
| `CanManageKagemushaWallet` | `asset_definition` | רישום החשבון של החותם כרזרבה של סכמת KAGEMUSHA. |
| `CanMintAssetWithDefinition` | `asset_definition` | הנפקת נכסים של הגדרה מסוימת. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | הנפקה של הגדרה אחת לחשבון מדויק אחד. |
| `CanBurnAssetWithDefinition` | `asset_definition` | שריפת נכסים של הגדרה מסוימת. |
| `CanBurnAsset` | `asset` | שריפה מיתרת נכס מסוימת. |
| `CanTransferAssetWithDefinition` | `asset_definition` | העברת נכסים של הגדרה מסוימת. |
| `CanTransferAsset` | `asset` | העברה מיתרת נכס מסוימת. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | שינוי המטא-נתונים ביתרות של הגדרה מסוימת. |
| `CanModifyAssetMetadata` | `asset` | שינוי המטא-נתונים ביתרת נכס מסוימת. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | הפעלה או השבתה של העברות נכנסות ויוצאות עבור חשבון אחד ונכס אחד. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | קביעת מגבלת העברה יומית לחשבונות שיש להם כינוי בדומיין ובמרחב הנתונים האלה. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | קביעת היתרה הגדולה ביותר שחשבון אחד רשאי להחזיק. |

לשלושת האסימונים האחרונים, ראו [בקרות על העברת נכסים](/he/blockchain/financial-instruments.md#asset-transfer-controls).

### NFT {#nfts}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | רישום NFT בדומיין. |
| `CanUnregisterNft` | `nft` | ביטול הרישום של NFT. |
| `CanTransferNft` | `nft` | העברת NFT. |
| `CanModifyNftMetadata` | `nft` | שינוי המטא-נתונים של NFT. |

### נאמנות וסליקה {#escrow-and-settlement}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | הכרעה במחלוקת על נאמנות נכסים. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | חיוב יתרה אחת עבור סליקה מדויקת אחת. |
| `CanPrepareAmx` | `approval` | הכנת חיוב מדויק אחד להעברה בין מרחבי נתונים. |
| `CanManageFxCorridors` | — | האצלת הממשל של מסדרונות FX. |
| `CanSetFxCorridorPolicy` | `policy_id` | פרסום המהדורה הבאה של מדיניות מסדרון FX אחת. |

### טריגרים {#triggers}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | רישום טריגר שרץ בשם חשבון אחר. |
| `CanRegisterGlobalDataTrigger` | `authority` | רישום טריגר נתונים שעוקב אחרי אובייקטים שאינם בבעלות החשבון החותם שלו. |
| `CanExecuteTrigger` | `trigger` | הרצת טריגר. |
| `CanUnregisterTrigger` | `trigger` | ביטול הרישום של טריגר. |
| `CanModifyTrigger` | `trigger` | שינוי מספר החזרות שנותרו לטריגר. |
| `CanModifyTriggerMetadata` | `trigger` | שינוי המטא-נתונים של טריגר. |

### חוזים חכמים {#smart-contracts}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | הסרת בייטקוד חוזה שאינו בשימוש והאצלה של hooks במחזור החיים. |
| `CanGrantSmartContractCodeManagement` | — | הענקה או שלילה של `CanManageSmartContractCode`. |
| `CanUseContractPermission` | `contract`, `permission` | שימוש בהרשאה שחוזה פרוס אחד מצהיר עליה. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | הרצת hook אחד במחזור החיים של חוזה פרוס אחד. |

רישום קוד חוזה אינו דורש אסימון. כל חשבון רשום יכול לרשום תוצר מאומת ולשלם עליו.

### קריאת נתוני ספר החשבונות {#reading-ledger-data}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | קריאת כל מצב ספר החשבונות, כולל רשימות חשבונות, יתרות, עסקאות ובלוקים. |
| `CanReadAccountData` | `account` | קריאת הנתונים הפרטיים של חשבון אחד. |
| `CanReadRestrictedDataspace` | `dataspace` | קריאת נתונים לא ציבוריים ממרחב נתונים אחד. |
| `CanReadCertifiedOriginals` | — | קריאת מסמכי המקור המלאים, המאושרים בתעודה, של שמות משאבים ושל סמכויות. |
| `CanReadStateRow` | `table`, `key_hex` | קריאת שורה מדויקת אחת במצב הגלובלי. |
| `CanReadStateScope` | `scope` | קריאת שורות המצב בתחום אחד שקבע הממשל. |

ב[שאילתות](/he/reference/queries.md#who-can-run-a-query) מפורט אילו שאילתות דורשות את האסימונים האלה.

### ממשל {#governance}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | הצעת פריסה של חוזה. |
| `CanProposeRuntimeChangeSet` | — | הצעה שהפרלמנט יתזמן או יבטל ערכת שינויים לסביבת הריצה. |
| `CanProposeSccpRouteGovernance` | — | הגשת הצעות ממשל של SCCP לפרלמנט. |
| `CanSubmitGovernanceBallot` | `referendum_id` | שליחת קול במשאל. |
| `CanEnactGovernance` | — | הכנסה לתוקף של משאל שאושר. |
| `CanManageParliament` | — | ניהול הפרמטרים והחברות של הפרלמנט. |
| `CanSlashGovernanceLock` | `referendum_id` | הטלת קנס על נעילות ערבון ממשל במשאל. |
| `CanRestituteGovernanceLock` | `referendum_id` | החזרת נעילות ערבון ממשל שנקנסו, אחרי ערעור. |
| `CanManageVerifyingKeys` | — | רישום והחלפה של מפתחות אימות. |
| `CanManageConsensusKeys` | — | ניהול מפתחות הקונצנזוס וועדות הבעת התמיכה. |
| `CanManageConfidentialParams` | — | פרסום פרמטרים חסויים ושינוי המצב שלהם במחזור החיים. |
| `CanPublishContentBundle` | — | פרסום חבילות תוכן אחרי בלוק הבראשית. |

### מרחבי נתונים ומממני עמלות {#dataspaces-and-fee-sponsors}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | פרסום מניפסטים של יכולות עבור מרחב נתונים. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | פרסום, החלפה, שלילה או הפקעת תוקף של המניפסט של חשבון אוניברסלי אחד. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | ניהול מניפסטים לחשבונות שיש להם כינוי בדומיין אחד. |
| `CanManageFeeSponsorProgram` | `sponsor` | ניהול תוכניות מימון העמלות של מממן אחד. |
| `CanEnrollFeeSponsorProgram` | `program_id` | צירוף מוטבים לתוכנית מימון אחת או הסרתם ממנה. |

### Soracloud {#soracloud}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanManageSoracloud` | — | ניהול שירותי Soracloud. |
| `CanGovernSoracloudFhe` | — | ממשל של מדיניות החישוב המוצפן ב-Soracloud. |

### SoraFS {#sorafs}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | קישור או עדכון של כינוי מניפסט. |
| `CanDeclareSorafsCapacity` | — | הצהרה על קיבולת אחסון של ספק. |
| `CanSubmitSorafsTelemetry` | — | שליחת טלמטריית קיבולת של ספק. |
| `CanFileSorafsCapacityDispute` | — | הגשת מחלוקת על קיבולת. |
| `CanResolveSorafsCapacityDispute` | — | רישום התוצאה הסופית של מחלוקת על קיבולת. |
| `CanIssueSorafsReplicationOrder` | — | הוצאת הזמנות שכפול. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | השלמת עבודת השכפול של ספק אחד. |
| `CanSetSorafsPricing` | — | קביעת לוחות מחירים. |
| `CanSetSorafsReservePolicy` | — | ממשל של ספר הרזרבות ודמי החכירה. |
| `CanUpsertSorafsProviderCredit` | — | יצירה או עדכון של רשומות אשראי של ספקים. |
| `CanOperateSorafsRepair` | `provider_id` | טיפול בפניות תיקון של ספק אחד. |
| `CanManageSorafsModeration` | — | הגדרה, פתיחה, הכרעה וסיום של הצבעות פיקוח על תוכן. |
| `CanManageSorafsPopRegistry` | — | הפעלה או החלפה של מדיניות מנפיק ה-PoP. |
| `CanOperateSorafsPopIssuer` | — | פרסום מצב האישורים והשלילות של PoP. |
| `CanManageSorafsProofOutcomePolicy` | — | הפעלה או החלפה של מפתחות האימות להוכחות אחסון. |
| `CanRecordSorafsProofOutcome` | `provider_id` | רישום תוצאות הוכחה של ספק אחד. |
| `CanManageSorafsReputationJournalPolicy` | — | הפעלה או החלפה של המדיניות לרישום המוניטין. |
| `CanRecordSorafsReputationJournal` | — | שליחת רשומות מוניטין. |
| `CanManageSorafsStreamTokenGateway` | — | ממשל של המדיניות והמפעילים של שערי אסימוני ההזרמה. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | הפעלת שער אחד של אסימוני הזרמה. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | בדיקת שער אחד של אסימוני הזרמה כמשקיף. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | הגדרה, צירוף או שלילה של משמורת על אסימוני הזרמה. |
| `CanOperateSorafsStreamToken` | `provider_id` | שריון, השלמה או הפקעת תוקף של פעולות באסימוני הזרמה. |
| `CanCheckSorafsStreamToken` | `provider_id` | בדיקת פעולות באסימוני הזרמה כמשקיף. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | הגדרה, צירוף או שלילה של משמורת על הקידום הסופי. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | שריון, השלמה או הפקעת תוקף של פעולות קידום סופי. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | בדיקת החתימה על הקידום הסופי כמשקיף. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | הגדרה, צירוף או שלילה של משמורת על חשבון העסקאות. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | בדיקת המשמורת על חשבון העסקאות כמשקיף. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | הגדרה, צירוף או שלילה של משמורת על חותם הטופולוגיה. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | שריון, השלמה או הפקעת תוקף של אישור טופולוגיה. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | בדיקת אישור הטופולוגיה כמשקיף. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | הגדרה, צירוף או שלילה של משמורת על מניפסט הגרסה. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | שריון, השלמה או הפקעת תוקף של פעולות במניפסט הגרסה. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | בדיקת הסמכות על מניפסט הגרסה כמשקיף. |

### SoraNet ואורקלים {#soranet-and-oracles}

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | בחירה מי רשאי להנפיק הצעות מחיר ל-VPN. |
| `CanIssueSoranetVpnQuote` | — | הנפקת הצעות מחיר חתומות לחכירת VPN. |
| `CanIngestSoranetPrivacy` | — | שליחת אירועי פרטיות או חלקי פרטיות של SoraNet. |
| `CanRegisterOracleFeed` | — | רישום מקורות נתונים של אורקל. |
| `CanProposeOracleChange` | — | הצעת שינויים במקורות נתונים של אורקל. |
| `CanVoteOracleChangeStage` | `stage` | הצבעה בשלב אחד של שינוי באורקל. |
| `CanRollbackOracleChange` | — | ביטול של שינוי באורקל וחזרה למצב הקודם. |
| `CanResolveOracleDispute` | — | הכרעה במחלוקות על אורקל. |
| `CanManageTwitterBindings` | — | רישום או שלילה של קישורים ל-Twitter. |

### NEVO DPN {#nevo-dpn}

האסימונים האלה נותנים לחשבונות את התפקידים שלהם בחוזי NEVO DPN.

| אסימון הרשאה | מטען | פעולה |
| --- | --- | --- |
| `DpnAdmin` | — | ניהול החוזים ושאר אסימוני DPN. |
| `DpnUser` | — | השתתפות כמשתמש ביישום. |
| `DpnInori` | — | הרצת תהליך העבודה של Inori. |
| `DpnSettlement` | — | חתימה על סליקות. |
| `DpnEprGuard` | — | פעולה כשומר המקור של EPR. |
| `CanGrantDpnUserForAccountDomain` | `domain` | הענקת `DpnUser` לחשבונות שיש להם כינוי בדומיין אחד. |

## מי יכול להעניק אסימון {#who-can-grant-a-token}

אחרי בלוק הבראשית, שני סוגי חשבונות יכולים להעניק או לשלול אסימון:

- **הבעלים של האובייקט שהאסימון נוקב בו.** לדוגמה, בעלים של הגדרת נכס יכול להעניק `CanMintAssetWithDefinition`, מחזיק בנכס יכול להעניק `CanTransferAsset`, ובעלים של דומיין יכול להעניק `CanRegisterNft`.
- **חשבון שכבר מחזיק באותו אסימון בדיוק.** הוא יכול להעביר את האסימון הלאה.

מחזיק אינו יכול להעביר הלאה את האסימונים האלה. רק החשבון המצוין יכול להעניק או לשלול אותם:

| אסימון הרשאה | מי מעניק אותו |
| --- | --- |
| `CanReadAccountData` | החשבון שהאסימון נוקב בו. |
| `CanReadCertifiedOriginals` | מחזיק ב-`CanReadAllLedgerData`. |
| `CanResolveAccountAlias` | הבעלים של תחום הכינויים, או מחזיק ב-`CanDelegateAccountAliasResolution` עבורו. |
| `CanManageAssetDefinitionAlias` עבור כינוי מדויק אחד | הבעלים של תחום הכינויים. |
| `CanExecuteSettlement`, `CanPrepareAmx` | הבעלים של היתרה המחויבת. |
| `CanSetFxCorridorPolicy` | מחזיק ב-`CanManageFxCorridors`. |
| `CanManageFeeSponsorProgram` | חשבון המממן. |
| `CanManageSmartContractCode` | מחזיק ב-`CanGrantSmartContractCodeManagement`. |
| `CanIssueSoranetVpnQuote` | מחזיק ב-`CanManageSoranetVpnQuoteIssuers`. |
| `CanGrantDpnUserForAccountDomain` ואסימוני `Dpn` | חשבון שמחזיק ישירות ב-`DpnAdmin`. |

כמה אסימונים רבי-עוצמה אפשר להעניק או לשלול רק בבלוק הבראשית. תכננו מי יחזיק בהם לפני שאתם משיקים רשת:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## אסימונים שדורשים הפעלה {#tokens-that-need-activation}

רכיב הביצוע של ברירת המחדל אינו מקבל את האסימונים האלה עד שהממשל מפעיל את התכונה שמשתמשת בהם:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

הפרלמנט מעניק את `CanRegisterGlobalDataTrigger` לחשבון מדויק אחד. תפקיד אינו יכול לכלול אותו.

## בעלות {#ownership}

אסימוני הרשאה שתלויים בבעלים חייבים להפנות למזהי האובייקטים הקנוניים שמודל הנתונים הנוכחי משתמש בהם. למשל, הרשאות על חשבונות מפנות למזהי חשבון קנוניים בלי דומיין, הרשאות על דומיינים מפנות למזהי דומיין בצורת `domain.dataspace`, והרשאות על נכסים מפנות למזהים קנוניים של הגדרת נכס או של נכס.

כשעסקה נכשלת בשגיאת הרשאה, בדקו את שני הצדדים:

- שהחשבון שחותם על העסקה הוא החשבון הקנוני הצפוי
- שאסימון ההרשאה או התפקיד הוענקו עבור מזהה האובייקט המדויק שמופיע בהוראה
