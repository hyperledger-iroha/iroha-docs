---
translation_locale: he
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# הוראות מיוחדות של Iroha {#iroha-special-instructions}

הוראה מיוחדת של Iroha (ISI) היא פקודה מסוג מוגדר שמשנה את מצב ספר החשבונות. בדף הזה מפורטות כל ההוראות המובנות במודל הנתונים, כדי שתמצאו את השם המדויק לשימוש ב-SDK. לדוגמאות ולהנחיות, ראו [הוראות](/he/blockchain/instructions.md).

## זמינות {#availability}

הוראה יכולה להופיע במודל הנתונים בלי להיות שמישה בכל רשת. בטבלאות שלהלן מופיעים הערכים האלה, לפי רכיב הביצוע של ברירת המחדל:

| זמינות | משמעות |
| --- | --- |
| ברירת מחדל | כל רשת מקבלת את ההוראה, בכפוף ל[הרשאות](/he/reference/permissions.md). |
| בראשית | הרשת מקבלת את ההוראה רק בבלוק הבראשית. |
| הפעלה | הרשת דוחה את ההוראה עד שערכת שינויים שאישר הממשל מפעילה את התכונה שלה. |
| רכיב הביצוע | רכיב הביצוע של ברירת המחדל דוחה את ההוראה. הרשת חייבת להתקין רכיב ביצוע שמקבל אותה. |
| סגור | מודל הנתונים יכול לפענח את ההוראה, אבל אף רשת אינה יכולה להריץ אותה. |

## הוראות ליבה {#core-instructions}

עטיפות כגון `RegisterBox` מקבצות פעולה אחת על כמה סוגי אובייקטים. כולן זמינות כברירת מחדל.

| הוראה | וריאנטים |
| --- | --- |
| [`RegisterBox`](/he/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/he/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/he/blockchain/instructions.md#mint-burn) | כמות של `Asset`, `TriggerRepetitions` |
| [`BurnBox`](/he/blockchain/instructions.md#mint-burn) | כמות של `Asset`, `TriggerRepetitions` |
| [`TransferBox`](/he/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, כמות של `Asset`, `Nft` |
| [`TransferAssetBatch`](/he/blockchain/instructions.md#transfer) | כמה העברות נכסים בהוראה אחת |
| [`SetKeyValueBox`](/he/blockchain/instructions.md#setkeyvalue-removekeyvalue) | מטא-נתונים של `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| [`RemoveKeyValueBox`](/he/blockchain/instructions.md#setkeyvalue-removekeyvalue) | מטא-נתונים של `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | מטא-נתונים של יתרת נכס אחת |
| [`GrantBox`](/he/blockchain/instructions.md#grant-revoke) |`Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/he/blockchain/instructions.md#grant-revoke) |`Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/he/blockchain/instructions.md#setparameter) | עדכון פרמטר של השרשרת |
| [`ExecuteTrigger`](/he/blockchain/instructions.md#executetrigger) | הפעלת טריגר |
| [`Upgrade`](/he/blockchain/instructions.md#other-instructions) | שדרוג רכיב הביצוע |
| [`Log`](/he/blockchain/instructions.md#other-instructions) | רשומה ביומן של רכיב הביצוע |
| [`CustomInstruction`](/he/blockchain/instructions.md#other-instructions) | מטען JSON שרכיב הביצוע מגדיר. רכיב הביצוע של ברירת המחדל מקבל רק את המטענים של חתימות מרובות. |
| `Keepalive` | מבקשת בלוק שיחיל עבודת ממשל או גשר שמועדה כבר הגיע |

המטען הגנרי `Register<Domain>` שמור לבלוק הבראשית. אחרי בלוק הבראשית, צרו דומיינים באמצעות `EnsureAlias`.

גם `InvalidInstruction` מופיעה במרשם. היא ממלאת מקום של הוראה שהצומת לא הצליח לפענח. לעולם אל תשלחו אותה.

## חשבונות וכינויים {#accounts-and-aliases}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `EnsureAlias` | יצירה או תיקון של דומיין, כינוי של מרחב נתונים או כינוי של חשבון. | ברירת מחדל |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | חידוש ידני או אוטומטי של חכירת כינוי. | ברירת מחדל |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | הפניית כינוי לחשבון אחר, או בחירת הכינוי הראשי של חשבון. | ברירת מחדל |
| `SetAssetDefinitionAlias`, `SetContractAlias` | קישור כינוי להגדרת נכס או לחוזה. | ברירת מחדל |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | שינוי החברים או הקוורום של חשבון מרובה חתימות. | ברירת מחדל |
| `ReplaceAccountController` | החלפת המפתח או המדיניות מרובת החתימות ששולטים בחשבון. | ברירת מחדל |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | בחירת האפוטרופוסים שיכולים לשחזר חשבון. | ברירת מחדל |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | ביצוע תהליך שחזור אחד של חשבון. | ברירת מחדל |
| `SetAccountSigningKeyV1` | התקנה או שלילה של מפתח חתימה מחוץ לשרשרת. | הפעלה |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | ניהול מזהים פרטיים שמצביעים על חשבון, כגון כתובת דוא"ל. | ברירת מחדל |

ראו [חשבונות](/he/blockchain/accounts.md) ו[דומיינים](/he/blockchain/domains.md).

## נכסים {#assets}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | רישום הגדרת נכס שנמצאת בבעלות ישירה של מרחב נתונים. | ברירת מחדל |
| `SetAssetTransferAvailability` | הפעלה או השבתה של העברות נכנסות ויוצאות בחשבון אחד. | ברירת מחדל |
| `SetAssetTransferBlacklist` | חסימה או התרה של העברות יוצאות מחשבון אחד. | ברירת מחדל |
| `SetAssetTransferControl` | קביעת מגבלות יומיות, שבועיות וחודשיות להעברות יוצאות. | ברירת מחדל |
| `SetAssetHoldingLimit` | קביעת היתרה הגדולה ביותר שחשבון אחד רשאי להחזיק. | ברירת מחדל |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | הנפקת נכס עם מגבלה יומית אחת לכל אדם. | ברירת מחדל |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | החלת מדיניות אחת על כל החשבונות של אותו אדם. | ברירת מחדל |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | דרישה שכל מחזיק בנכס יסווג. | ברירת מחדל |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | קישור ארנקים למוסדות פיננסיים והעברת כספים למוסד המקושר. | ברירת מחדל |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | הכשלת העסקה אלא אם רשומת המוסד תואמת. | ברירת מחדל |
| `InitializeAssetEscrowReadScopeV1` | הכנת נכס כך שבעליו יוכל להציג את כל הנאמנויות שלו. | ברירת מחדל |

ראו [נכסים](/he/blockchain/assets.md) ו[מכשירים פיננסיים](/he/blockchain/financial-instruments.md).

## נאמנות {#escrow}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| [נאמנות מובנית לנכסים](/he/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | ברירת מחדל |
| [נעילות נכסים כלליות](/he/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | ברירת מחדל |
| [נאמנות מותנית](/he/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | ברירת מחדל |
| [נעילות בשליטת חוזה](/he/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | ברירת מחדל, מתוך חוזה |

## מכשירים פיננסיים {#financial-instruments}

הדף [מכשירים פיננסיים](/he/blockchain/financial-instruments.md) מסביר כל משפחה.

| הוראה | גרסאות | זמינות |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | ברירת מחדל |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | ברירת מחדל |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | ברירת מחדל |
| [`RwaInstructionBox`](/he/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | רכיב הביצוע |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | רכיב הביצוע |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | רכיב הביצוע |

## חוזים חכמים {#smart-contracts}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | שמירת הבייטקוד של חוזה, ואחריו המניפסט שלו. | ברירת מחדל |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | העלאת בייטקוד גדול במקטעים. | ברירת מחדל |
| `RemoveSmartContractBytes` | הסרת בייטקוד שאינו בשימוש. | ברירת מחדל |
| `CommitContractDeployment` | פריסת קוד שמור בכתובת חוזה חדשה או קיימת. | ברירת מחדל |
| `ActivateContractInstance`, `DeactivateContractInstance` | קישור קוד לכתובת חוזה, או השעייתו. | ברירת מחדל |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | העברת חוזה לבעלים אחר. | ברירת מחדל |
| `SetContractParliamentDelegation` | מתן אפשרות לפרלמנט לשדרג או להשעות חוזה, או ביטול האפשרות הזאת. | ברירת מחדל |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | רישום טריגר או הצעה מרובת חתימות שמשתמשים בקוד הפעיל בזמן הריצה שלהם. | הפעלה |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | רישום קוד וטריגרים עבור שירות סביבת הריצה C10. | הפעלה |

ראו [חוזים חכמים](/he/blockchain/smart-contracts.md).

## סליקה והחלפות פרטיות {#private-settlement-and-swaps}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| [סליקה פרטית אטומית](/he/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | ברירת מחדל, אבל התכונה כבויה בצומת |
| מאגרי סליקה מרופדים | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | הפעלה |
| החלפות פרטיות | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | הפעלה |

## פרטיות והוכחות באפס ידיעה {#privacy-and-zero-knowledge-proofs}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | אימות הוכחה ושמירת הרשומה שלה, או הסרת רשומות ישנות. | ברירת מחדל |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | ניהול מפתחות אימות. | בראשית |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | בחירת האופן שבו אפשר להחזיק נכס באופן חסוי. | בראשית |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | קיום בחירות באפס ידיעה. | רכיב הביצוע |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | ניהול פרמטרים חסויים. | רכיב הביצוע |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | שליחת הוכחה לפרוטוקול פרטיות. | ברירת מחדל |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | פרסום שורשים ותזמון שינויים במדיניות או במגבלות. | ברירת מחדל |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | יצירת המצב ההתחלתי של פרוטוקול פרטיות. | ברירת מחדל |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | ניהול מדיניות zkACE. | ברירת מחדל |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | ניהול מדיניות של מנפיקי Bootle–Lantern. | ברירת מחדל |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | ניהול מנפיקי Vega. | ברירת מחדל |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | ניהול עוגני אמון של zk-X.509. | ברירת מחדל |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | ניהול מדיניות תעודות של zk-X.509. | ברירת מחדל |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | ניהול רשימות שלילה של zk-X.509. | ברירת מחדל |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | הפעלת מאגר Ironwood. | הפעלה |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | ניהול תוכניות [RAM-LFE](/he/blockchain/ram-lfe.md). | ברירת מחדל |

ראו [עסקאות אנונימיות](/he/blockchain/anonymous-transactions.md).

## עמיתים, סטייקינג ועמלות {#peers-staking-and-fees}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | רישום עמית בוועדה עם הוכחת החזקה. | ברירת מחדל |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | ניהול מפתחות קונצנזוס. | ברירת מחדל |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | הצטרפות לנתיב ציבורי כמאמת, פעילות בו ועזיבתו. | ברירת מחדל |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | הפקדת סטייק, שחרורו ומימוש תגמולים. | ברירת מחדל |
| `SlashPublicLaneValidator` | הטלת קנס על הסטייק של מאמת. | בראשית |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | ניהול תוכנית שמשלמת עמלות עבור חשבונות אחרים. | ברירת מחדל |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | ניהול המוטבים והכספים של תוכנית מימון. | ברירת מחדל |

ראו [סטייקינג](/he/blockchain/staking.md) ו[מממן העמלות של מרחב נתונים פרטי](/he/get-started/private-dataspace-fee-sponsor.md).

## מרחבי נתונים {#dataspaces}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | רישום מרחב נתונים פרטי ועיגון המצב שלו. | ברירת מחדל |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | ניהול מניפסטים של יכולות. | ברירת מחדל |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | העברת נכסים בין מרחבי נתונים בעסקה אטומית אחת (AMX). | ברירת מחדל |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | ניהול הבעות תמיכה בדומיינים. | רכיב הביצוע |

ראו [שירותי SORA Nexus](/he/blockchain/sora-nexus-services.md).

## ממשל וסביבת ריצה {#governance-and-runtime}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | הצעה לפריסת חוזה מוגן, לשינוי במחזור החיים שלו או להשהיית חירום. | ברירת מחדל |
| `ProposeGlobalDataTriggerPermissionGovernance` | הצעה להענקה או לשלילה של הרשאה לטריגר נתונים גלובלי. | ברירת מחדל |
| `ProposeRuntimeUpgradeProposal` | הצעת ערכת שינויים לסביבת הריצה. | ברירת מחדל |
| `ProposeEndorsedRuntimeUpgradeProposal` | הצעת ערכת שינויים לסביבת הריצה עם הבעות תמיכה של מאמתים. | הפעלה |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | הצעת שינויים ב-SCCP, בספקי SoraFS או בעמלת האימות. | ברירת מחדל |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | פתיחת הליך בפרלמנט וקידומו. | ברירת מחדל |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | הצבעה במשאל. | ברירת מחדל |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | הטלת קנס על ערבון ממשל או החזרתו. | ברירת מחדל |
| `RegisterCitizen`, `UnregisterCitizen` | הצטרפות למרשם האזרחים או עזיבתו. | ברירת מחדל |
| `SubmitAgendaProposal` | הגשת הצעה למועצת סדר היום. | ברירת מחדל |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | קיום הצבעות בפרלמנט עם קולות אנונימיים. | הפעלה |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | הצהרה על תמיכה בשינוי של סביבת הריצה, או הגבלת שינוי פגום. | ברירת מחדל |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | הגנה על השלבים שמסיימים חובה פתוחה לאורך שינויים בסביבת הריצה. | הפעלה |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | תחזוקת ההיסטוריה של סביבת הריצה ברשת. | הפעלה |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | ניהול סביבת הריצה של רשת בת. | הפעלה |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | תזמון הפעלה מסוימת אחת בסביבת הריצה. | הפעלה |

ראו [ממשל](/he/blockchain/governance.md).

## גשרים {#bridges}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | שליחת הוכחת גשר ורישום הקבלה שלה. | ברירת מחדל |
| `InitializeSccpV1` | הקמת פרוטוקול SORA בין שרשראות (SCCP). שאר הוראות SCCP זקוקות לה. | בראשית |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | שליחה וסליקה של הודעות SCCP. | ברירת מחדל |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | עדכון לקוח קל של SCCP, או דיווח על כותרות סותרות. | ברירת מחדל |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | דיווח על הודעות SCCP מזויפות. | ברירת מחדל |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | השהיה מהירה של מסלול SCCP. | ברירת מחדל |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | הפקדת כספים להתאמת מסלול, או הוכחה של החלפת מפתחות. | הפעלה |

## Soracloud {#soracloud}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | פריסה ועדכון של שירותים. | ברירת מחדל |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | ניהול התצורה, הסודות והמצב של שירותים. | ברירת מחדל |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | רישום של הרצת שירותים ושל השימוש בהם. | ברירת מחדל |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | ניהול מחשבים מארחים ועותקים של Inrou. | ברירת מחדל |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | הרצת סוכנים. | ברירת מחדל |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | ניהול ההוצאות וההודעות של סוכנים. | ברירת מחדל |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | מעקב אחרי משימות אימון של מודלים. | ברירת מחדל |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | ניהול מודלים ומשקלים. | ברירת מחדל |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | שיתוף החכירה של מודל מתארח. | ברירת מחדל |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | חישוב על נתונים מוצפנים. | ברירת מחדל |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | תיבת הודעות מסודרת. | סגור |

## SoraFS {#sorafs}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | ניהול תוכן נעוץ. | ברירת מחדל |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | הקמת ספק אחסון. | ברירת מחדל |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | הצעת שינויים בסמכויות של SoraFS. | הפעלה |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | הצהרה על קיבולת אחסון ומחלוקות לגביה. | ברירת מחדל |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | ניהול הזמנות שכפול. | ברירת מחדל |
| `SetPricingSchedule`, `UpsertProviderCredit` | קביעת מחירים ואשראי לספקים. | ברירת מחדל |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | מסחר באחסון בספר ההצעות. | ברירת מחדל |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | ניהול הרזרבות ודמי החכירה של ספקים. | ברירת מחדל |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | תיקון נתונים מאוחסנים. | ברירת מחדל |
| `ApplySorafsRepairV1` | בחירת הגדרות התיקון והתחלת התיקון ב-SoraFS, פעם אחת בכל רשת. | הפעלה |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | רישום תוצאות של הוכחות אחסון. | ברירת מחדל |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | ניהול אישורי PoP. | ברירת מחדל |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | רישום המוניטין של ספקים. | ברירת מחדל |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | ניהול תיקי פיקוח על תוכן. | ברירת מחדל |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | ניהול הסמכויות של אסימוני הזרמה ושל גרסאות. | ברירת מחדל |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | בעלות על ספקים, וסמכויות של מניפסט הגרסה ושל הטופולוגיה. | סגור |

## תוכן, SoraDNS וחבילות Musubi {#content-soradns-and-musubi-packages}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | פרסום חבילת תוכן או הוצאתה משימוש. | בראשית, או מאוחר יותר לאחר שהממשל מפעיל פרסום תוכן |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | ניהול מדריך הפותרים של SoraDNS. | בראשית |
| `SubmitDirectoryDraft` | שליחת טיוטה של מדריך SoraDNS. | רכיב הביצוע |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | פרסום חבילת [Musubi](/he/guide/tutorials/musubi.md). | ברירת מחדל |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | תחזוקת החבילות והמרשם. | רכיב הביצוע |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | ניהול מתחזקי חבילות. | רכיב הביצוע |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | ניהול כינויים גלובליים של חבילות. | רכיב הביצוע |

## מפגשים, VPN, משחקים, אורקלים וכסף לא מקוון {#calls-vpn-games-oracles-and-offline-money}

| הוראות | מטרה | זמינות |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | ניהול שיחות [Kaigi](/he/guide/tutorials/kaigi.md). | ברירת מחדל |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | ניהול ממסרי Kaigi. | ברירת מחדל |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | שימוש במפתחות מדיה לכל משתתף ובמפגשים בתשלום. | הפעלה |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | תשלום על חכירת [VPN](/he/guide/security/vpn.md). | ברירת מחדל |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | אימות הוכחות של הרצת תוכניות. | ברירת מחדל |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | ניהול סבב משחק וסליקת הסכומים שהופקדו בו. | ברירת מחדל |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | נקודת ביקורת וסליקה של סבב Stock שמורץ מחדש. | הפעלה |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | חלוקת משחק בין ספרי חשבונות והעברת יחידות ביניהם. | הפעלה |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | הפעלת מקורות נתונים של אורקל. | רכיב הביצוע |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | קישור חשבונות ברשתות חברתיות ושליחת תגמולים אליהם. | רכיב הביצוע |
| `KagemushaWalletLedgerV1` | טעינה ופדיון של כסף לא מקוון ב-KAGEMUSHA. | ברירת מחדל |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | פדיון כסף של KAGEMUSHA באמצעות הוכחות Spartan. | הפעלה |

לסכמה המוסמכת שהצומת מספק ולפקודה ששומרת אותה, ראו [סכמת מודל הנתונים](./data-model-schema.md).

::: details תרשים: משפחות ההוראות המרכזיות

```mermaid
classDiagram
direction LR

class InstructionBox {
    RegisterBox
    UnregisterBox
    MintBox
    BurnBox
    TransferBox
    SetKeyValueBox
    RemoveKeyValueBox
    GrantBox
    RevokeBox
    SetParameter
    ExecuteTrigger
    Upgrade
    Log
    CustomInstruction
    NativeEscrowInstructions
}

class RegisterBox {
    Peer
    Domain
    Account
    AssetDefinition
    Nft
    Role
    Trigger
}

class TransferBox {
    Domain
    AssetDefinition
    Asset
    Nft
}

class MetadataBoxes {
    Domain
    Account
    AssetDefinition
    Nft
    Trigger
}

class NativeEscrowInstructions {
    OpenAssetEscrow
    OpenAssetLock
    OpenConditionalEscrow
    ResolveEscrowDispute
}

InstructionBox --> RegisterBox
InstructionBox --> TransferBox
InstructionBox --> MetadataBoxes
InstructionBox --> NativeEscrowInstructions
```

:::
