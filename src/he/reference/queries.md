---
translation_locale: he
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-supplemental-naming-link+reviewed-delta
---
# שאילתות {#queries}

דרישות Iroha קוראים את מצב הספר הגדול ללא שינוי בו. מודל הנתונים הנוכחי חושף שני צורות חיפוש רחבות:

- **שאילתות יחידניות**, המחזירות אובייקט אחד או ערך אחד
- **שאילתות איטרביליות**, המחזירות אצוות של פריטים שלמים

השתמשו בבוני SDK בעלי טיפוס או ב־CLI במקום להרכיב מעטפות שאילתה ידנית. השמות להלן הם טיפוסי השאילתה הנוכחיים מתוך `iroha_data_model::query`.

לרשימות ביישומים, השתמשו ב[שאילתות אוסף של Torii](/he/cookbook/query-ledger-state.md), המספקות סינון, מיון, בחירת שדות, צבירות ועימוד באמצעות סמן. `POST /v1/query` החתום מקבל שאילתות של פריט יחיד ועשר התחלות של שאילתות איטרביליות. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` ו־`FindAssetEscrowsByAssetDefinitionV1` מחייבות מצב סמן זמני, שמחזיר את האצווה הראשונה ללא המשך. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` ו־`FindAssetFiLinkV1` מקבלות גם סמנים שמורים. כל העשר מחייבות פרדיקט התאמה־לכול, ספירה מוגבלת, היסט אפס והיעדר מיון לפי מטא־נתונים. Torii דוחה כל צורה איטרבילית אחרת עם HTTP 400 `query_validation_failed` והודעה שמתחילה ב־`signed_query_shape_not_admitted`, נוקבת בשם השאילתה ומפרטת את נקודות הקצה של האוספים. הקטלוג שלהלן מכסה גם שאילתות שבהן משתמש הביצוע על השרשרת; הופעת שאילתה כאן אינה אומרת ש־`/v1/query` החתום מקבל אותה.

## זמן ההפעלה וההסדר {#runtime-and-configuration}

|שאילתה |מטרה.|
| --- | --- |
|`FindAbiVersion` |תחזירו את הגרסה של ABI. |
|`FindExecutorDataModel` |תחזיר את תיאור דגם הנתונים של המוציא לפועל. |
|`FindParameters` |להחזיר את פרמטרי ההסדר של המפעיל על שרשרת. |

## חשבונות ורישיון {#accounts-and-permissions}

|שאילתה |מטרה.|
| --- | --- |
|`FindAccountById` |תמצא חשבון אחד לפי חשבון קנוני ID. |
|`FindAccountByAlias` |לפתור חשבון בשם חשבון. |
|`FindAccounts` |רשימה של חשבונות רשומים. |
|`FindAccountIds` |רשימה חשבון רשום IDs. |
|`FindAccountsWithAsset` |רשימה של חשבונות שיש להם תיאור נכס מסוים. |
|`FindAliasesByAccountId` |רשימה של שם כינוי קשור לחשבון. |
|`FindAccountRecoveryPolicyByAlias` |תמצא את מדיניות השיקום של שם פרטי. |
|`FindAccountRecoveryRequestByAlias` |תמצא את בקשת השיקום עבור שם פרטי. |
|`FindRoles` |רשימת תפקידים.|
|`FindRoleIds` |תפקיד רשימה IDs. |
|`FindRolesByAccountId` |רשימה של תפקידים שניתנו לחשבון. |
|`FindPermissionsByAccountId` |רשימה של הרשויות שניתנו לחשבון. |

## דומיינים וצמתים {#domains-and-peers}

|שאילתה |מטרה.|
| --- | --- |
|`FindDomainById` |תמצא תחום אחד ב `DomainId`. |
|`FindDomains` |רשימה של תחומים רשומים. |
|`FindDomainsByAccountId` |רשימה דומנים בבעלות חשבון. |
|`FindDomainEndorsements` |רשום רישומי אישור תחום. |
|`FindDomainEndorsementPolicy` |תחזיר את מדיניות אישור הדומיין. |
|`FindDomainCommittee` |תחזיר את ועדת הדומיין.|
|`FindPeers` |רשימה של צמתים אמינים ידועים בספר. |

## נכסים, NFTs, ו RWAs {#assets-nfts-and-rwas}

|שאילתה |מטרה.|
| --- | --- |
|`FindAssets` |רשימה של סולציות נכסים. |
|`FindAssetDefinitions` |רשימה של הגדרות נכסים. |
|`FindAssetsByAccountId` |רשימה של נכסים שנחזיקו בחשבון. |
|`FindAssetById` |מצא סכום נכס אחד על ידי `AssetId`. |
|`FindAssetDefinitionById` |מצא הגדרה אחת של נכס על ידי ID. |
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | הצגת כללי המדיניות של UID עבור הגדרת נכס אחת, עם אפשרות לסנן לפי UID. רק הבעלים של הגדרת הנכס רשאי לקרוא אותם. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | הצגה לבעלים של הגדרת הנכס אם חובת הרישום באמצעות UID פעילה עבור כל המחזיקים בנכס. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | בדיקת הכשירות של מוסד פיננסי, האישור שנתן לאסמכתה אטומה והקישור הנוכחי של הארנק. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | איתור קבלה בלתי ניתנת לשינוי על העברה לפי הגדרת הנכס, המופע שלו, ארנק המקור, ערך הגיבוב של קריאת הביצוע והמיקום בתיעוד הקריאה. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | קריאת ההקשר הנוכחי של המוסד הפיננסי עבור אישור קישור מסוים או העברה מסוימת, לפי מופע הנכס הצפוי וערך UID הצפוי. |
|`FindNfts` |רשימה NFTs. |
|`FindNftsByAccountId` |רשימה NFTs בבעלות חשבון. |
|`FindRwas` |רשימה רשומה של נכסים אמיתיים. |

## רשומות נאמנות והוכחה {#escrow-and-proof-records}

שאילתות נאמנות בודקות את הרשומות שנוצרו על ידי [ה־ISIs של נאמנות מובנית לנכסים](/he/blockchain/escrow.md), ובהן נאמנויות של זירת מסחר, נעילות נכסים כלליות ונאמנויות מותנות.

|שאילתה |מטרה.|
| --- | --- |
|`FindAssetEscrows` |מציג רשומות נאמנות לנכסים. |
|`FindAssetEscrowById` |מוצא נאמנות נכסים אחת לפי ID. |
|`FindAssetEscrowsBySeller` |מציג נאמנויות נכסים לפי מוכר. |
|`FindAssetEscrowsByBuyer` |מציג נאמנויות נכסים לפי קונה. |
|`FindAssetEscrowsByStatus` |מציג נאמנויות נכסים לפי מצב. |
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | קריאת תחום הנאמנות שאותחל עבור מופע מסוים של הנכס וכל הרשומות שבו, גם כאשר מספר הרשומות הוא אפס. |
|`FindProofRecordById` |מוצא רשומת הוכחה אחת לפי ID. |
|`FindProofRecords` |מציג רשומות הוכחה.|
|`FindProofRecordsByBackend` |מציג רשומות הוכחה עבור מנגנון הוכחה. |
|`FindProofRecordsByStatus` |מציג רשומות הוכחה לפי מצב. |

## SORA Nexus, זמינות הנתונים וארכיבים {#nexus-data-availability-and-packages}

|שאילתה |מטרה.|
| --- | --- |
|`FindRepoAgreements` |הצגת הסכמי ריפו וריפו הפוך השמורים על השרשרת. |
| `FindTwitterBindingByHash` | איתור קישור Twitter לפי גיבוב. |
|`FindDaPinIntentByTicket` |תמצאו כוונה של קישור זמינות נתונים לפי כרטיס.|
|`FindDaPinIntentByManifest` |תמצאו כוונה של סימן על ידי התייחסות מפורשת. |
|`FindDaPinIntentByAlias` |תמצאי כוונה של סימן תחת השם.|
|`FindDaPinIntentByLaneEpochSequence` |תמצאו כוונה של סינור לפי שדה, תקופה וסדר. |
|`FindSorafsProviderOwner` |לפתור את הבעלים של ספק SoraFS. |
|`FindDataspaceNameOwnerById` |איתור הבעלים הפעיל ב־SNS של כינוי מרחב נתונים. |
|`FindMusubiExactPackageV1` |קראו רישום מסגר מדויק אחד ושינויים הנוכחיים בו. |
|`FindMusubiExactReleaseV1` |קורא תמונת מצב מדויקת אחת של הפצה.|
|`FindMusubiProviderBundleAttestationV1` |קראו את תעודת האריכיון של ספקית אחת. |
|`FindMusubiResolverIndexV1` |דף האינדקס של הגורם הסופי. |
|`FindMusubiVersionsV1` |דף גרסאות סופיות עבור חבילת אחת. |
|`FindMusubiMaintainersV1` |דף קיבל מחזיקים וזמנות ממתינות. |
|`FindMusubiArchiveLocationsV1` |דף סיים את מקומות SoraFS לארכיון אחד. |
|`FindMusubiArchiveRetentionV1` |דף רשומות אחסון ארכיון. |
|`FindMusubiAliasV1` |קראו את המטרה הנוכחית וההפכה של שם גלובלי. |
|`FindMusubiAliasHistoryV1` |תפרסם את ההיסטוריה הבלתי משתנה של התכלית העולמית. |
|`FindMusubiOrderedPrefixV1` |חבילות עמודים תחת תצוגה מבוצעת אחת. |

## גורמים, חוזים, עסקאות ובלוקים {#triggers-contracts-transactions-and-blocks}

|שאילתה |מטרה.|
| --- | --- |
|`FindActiveTriggerIds` |מציג IDs של טריגרים פעילים. |
|`FindTriggers` |מציג טריגרים. |
|`FindTriggerById` |מוצא טריגר אחד לפי ID. |
| `FindContractManifestByArtifactId` | חיפוש מניפסט של חוזה חכם לפי מזהה התוצר שלו במרחב הנתונים. |
|`FindTransactions` |רשימה של עסקאות commit. |
|`FindBlocks` |בלוקים של רשימה.|
|`FindBlockHeaders` |רשימה כותרות בלוק. |

## סינון ושידור עמודים {#filtering-and-pagination}

השתמשו בבוני האוספים של ה־SDK או בפקודות `list` של ה־CLI כדי לסנן, למיין, לבחור שדות ולעקוב אחר סמני רשימות. שאילתות איטרביליות חתומות מחזירות פריטים שלמים: לבורר שלהן יש פריסה אחת ללא נתונים, והוא לעולם אינו מטיל שדות. מעטפת הכתיבה של JSON דוחה פרמטרים לא מוכרים, כולל `ids_projection`, `lane_id` ו־`dsid`. סמן שמור קיים רק בתהליך Torii ששירת את הבקשה הראשונה, ולכן שלחו כל המשך לאותו מופע עד שלא נותר סמן; לאחר הפעלה מחדש או מעבר לגיבוי, התחילו את השאילתה מחדש.
