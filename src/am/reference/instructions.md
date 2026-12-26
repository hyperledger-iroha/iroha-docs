---
translation_locale: am
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# የIroha ልዩ ትእዛዞች {#iroha-special-instructions}

የIroha ልዩ ትእዛዝ (ISI) የመዝገቡን ሁኔታ የሚቀይር፣ የውሂብ ዓይነቱ የተወሰነለት ትእዛዝ ነው። ይህ ገጽ ከSDK ጋር የሚጠቀሙበትን ትክክለኛ ስም እንዲያገኙ በውሂብ ሞዴሉ ውስጥ የተገነቡትን ትእዛዞች በሙሉ ይዘረዝራል። ለምሳሌዎችና ለመመሪያ [ትእዛዞች](/am/blockchain/instructions.md) ይመልከቱ።

## ተገኝነት {#availability}

ትእዛዝ በውሂብ ሞዴሉ ውስጥ ቢኖርም ሁሉም መረቦች ሊጠቀሙበት ይችላሉ ማለት አይደለም። ከታች ያሉት ሰንጠረዦች ነባሪውን አስፈጻሚ መሠረት አድርገው እነዚህን እሴቶች ይጠቀማሉ፦

| ተገኝነት | ትርጉም |
| --- | --- |
| ነባሪ | አስፈላጊዎቹ [ፈቃዶች](/am/reference/permissions.md) ካሉ ማንኛውም መረብ ትእዛዙን ይቀበላል። |
| ጀነሲስ | መረቡ ትእዛዙን የሚቀበለው በጀነሲስ ብሎክ ውስጥ ብቻ ነው። |
| ማንቃት | በአስተዳደር ሂደት የጸደቀ የለውጦች ስብስብ የትእዛዙን ባህሪ እስኪያነቃ መረቡ ትእዛዙን ውድቅ ያደርጋል። |
| አስፈጻሚ | ነባሪው አስፈጻሚ ትእዛዙን ውድቅ ያደርጋል። መረቡ ትእዛዙን የሚቀበል አስፈጻሚ መጫን አለበት። |
| ዝግ | የውሂብ ሞዴሉ ትእዛዙን ከኮድ መፍታት ይችላል፣ ምንም መረብ ግን ሊያስኬደው አይችልም። |

## መሠረታዊ ትእዛዞች {#core-instructions}

እንደ `RegisterBox` ያሉ መያዣዎች በተለያዩ የአካል ዓይነቶች ላይ የሚፈጸመውን አንድ ዓይነት ክዋኔ በአንድ ላይ ይሰበስባሉ። እነዚህ በሙሉ በነባሪ ይገኛሉ።

| ትእዛዝ | ዓይነቶች |
| --- | --- |
| [`RegisterBox`](/am/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/am/blockchain/instructions.md#un-register) |`Peer`፣ `Domain`፣ `Account`፣ `AssetDefinition`፣ `Nft`፣ `Role`፣ `Trigger`|
| [`MintBox`](/am/blockchain/instructions.md#mint-burn) | የ`Asset` መጠን፣ `TriggerRepetitions` |
| [`BurnBox`](/am/blockchain/instructions.md#mint-burn) | የ`Asset` መጠን፣ `TriggerRepetitions` |
| [`TransferBox`](/am/blockchain/instructions.md#transfer) | `Domain`፣ `AssetDefinition`፣ የ`Asset` መጠን፣ `Nft` |
| [`TransferAssetBatch`](/am/blockchain/instructions.md#transfer) | በአንድ ትእዛዝ በርካታ የንብረት ማስተላለፊያ ክዋኔዎች |
| [`SetKeyValueBox`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) | የ`Domain`፣ `Account`፣ `AssetDefinition`፣ `Nft`፣ `Trigger` ሜታዳታ |
| [`RemoveKeyValueBox`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) | የ`Domain`፣ `Account`፣ `AssetDefinition`፣ `Nft`፣ `Trigger` ሜታዳታ |
| `SetAssetKeyValue`፣ `RemoveAssetKeyValue` | የአንድ ንብረት ቀሪ ሒሳብ ሜታዳታ |
| [`GrantBox`](/am/blockchain/instructions.md#grant-revoke) |`Permission` (`Grant<Permission, Account>`)፣ `Role` (`Grant<RoleId, Account>`)፣ `RolePermission` (`Grant<Permission, Role>`)|
| [`RevokeBox`](/am/blockchain/instructions.md#grant-revoke) |`Permission` (`Revoke<Permission, Account>`)፣ `Role` (`Revoke<RoleId, Account>`)፣ `RolePermission` (`Revoke<Permission, Role>`)|
| [`SetParameter`](/am/blockchain/instructions.md#setparameter) | የሰንሰለቱን ግቤት ማዘመን |
| [`ExecuteTrigger`](/am/blockchain/instructions.md#executetrigger) | ቀስቅሴ ማስፈጸም |
| [`Upgrade`](/am/blockchain/instructions.md#other-instructions) | አስፈጻሚውን ማሻሻል |
| [`Log`](/am/blockchain/instructions.md#other-instructions) | የአስፈጻሚው የክንውን መዝገብ ግቤት |
| [`CustomInstruction`](/am/blockchain/instructions.md#other-instructions) | አስፈጻሚው የሚወስነው የJSON ይዘት። ነባሪው አስፈጻሚ የባለብዙ ፊርማ ይዘቶችን ብቻ ይቀበላል። |
| `Keepalive` | የመፈጸሚያ ጊዜው የደረሰን የአስተዳደር ወይም የድልድይ ሥራ የሚተገብር ብሎክ ይጠይቃል |

አጠቃላዩ የ`Register<Domain>` ይዘት ለጀነሲስ ብሎክ ብቻ የተያዘ ነው። ከጀነሲስ በኋላ ጎራዎችን በ`EnsureAlias` ይፍጠሩ።

`InvalidInstruction` በምዝገባ ዝርዝሩ ውስጥም ይታያል። ኖዱ ከኮድ መፍታት ያልቻለውን ትእዛዝ የሚወክል ቦታ ያዥ ነው። ፈጽሞ አያስገቡት።

## መለያዎችና ተለዋጭ ስሞች {#accounts-and-aliases}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `EnsureAlias` | ጎራ፣ የውሂብ ቦታ ተለዋጭ ስም ወይም የመለያ ተለዋጭ ስም መፍጠር ወይም ማስተካከል። | ነባሪ |
| `RenewAliasLease`፣ `ConfigureAliasAutoRenew` | የተለዋጭ ስም ኪራይን በእጅ ወይም በራስ ሰር ማደስ። | ነባሪ |
| `RebindAccountAlias`፣ `CompareAndSetPrimaryAccountAlias` | ተለዋጭ ስም ወደ ሌላ መለያ እንዲጠቁም ማድረግ ወይም የመለያውን ዋና ተለዋጭ ስም መምረጥ። | ነባሪ |
| `SetAssetDefinitionAlias`፣ `SetContractAlias` | ተለዋጭ ስምን ከንብረት ዓይነት መግለጫ ወይም ከውል ጋር ማያያዝ። | ነባሪ |
| `AddSignatory`፣ `RemoveSignatory`፣ `SetAccountQuorum` | የባለብዙ ፊርማ መለያ አባላትን ወይም ምልአተ ጉባኤን መቀየር። | ነባሪ |
| `ReplaceAccountController` | መለያን የሚቆጣጠረውን ቁልፍ ወይም ባለብዙ ፊርማ ፖሊሲ መተካት። | ነባሪ |
| `SetAccountRecoveryPolicy`፣ `ClearAccountRecoveryPolicy` | መለያን መልሰው ማግኘት የሚችሉ አደራ ጠባቂዎችን መምረጥ። | ነባሪ |
| `ProposeAccountRecovery`፣ `ApproveAccountRecovery`፣ `CancelAccountRecovery`፣ `FinalizeAccountRecovery` | መለያን መልሶ የማግኘት ሂደት አንድ ጊዜ ማካሄድ። | ነባሪ |
| `SetAccountSigningKeyV1` | ከሰንሰለት ውጭ የሚያገለግል መፈረሚያ ቁልፍ መጫን ወይም መሻር። | ማንቃት |
| `RegisterIdentifierPolicy`፣ `ActivateIdentifierPolicy`፣ `ClaimIdentifier`፣ `RevokeIdentifier` | እንደ ኢሜይል አድራሻ ያሉ ወደ መለያ የሚጠቁሙ የግል መታወቂያዎችን ማስተዳደር። | ነባሪ |

[መለያዎች](/am/blockchain/accounts.md) እና [ጎራዎች](/am/blockchain/domains.md) ይመልከቱ።

## ንብረቶች {#assets}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | የውሂብ ቦታው በቀጥታ ባለቤት የሆነበትን የንብረት ዓይነት መግለጫ መመዝገብ። | ነባሪ |
| `SetAssetTransferAvailability` | ለአንድ መለያ ንብረት ወደ ውስጥና ወደ ውጭ ማስተላለፍን ማንቃት ወይም ማሰናከል። | ነባሪ |
| `SetAssetTransferBlacklist` | ከአንድ መለያ ንብረት ማስተላለፍን ማገድ ወይም መፍቀድ። | ነባሪ |
| `SetAssetTransferControl` | ወደ ውጭ ለሚተላለፈው መጠን የቀን፣ የሳምንትና የወር ገደቦች መወሰን። | ነባሪ |
| `SetAssetHoldingLimit` | አንድ መለያ ሊይዘው የሚችለውን ከፍተኛ ቀሪ ሒሳብ መወሰን። | ነባሪ |
| `ActivateRetailDailyLimitV1`፣ `BindRetailIdentityV1`፣ `RetailMonetaryMovementV1` | ለእያንዳንዱ ሰው አንድ የቀን ገደብ ያለው ንብረት ማውጣት። | ነባሪ |
| `SetAssetUidPolicyV1`፣ `SetAssetUidPolicyReaderV1` | በአንድ ሰው መለያዎች በሙሉ ላይ አንድ ፖሊሲ መተግበር። | ነባሪ |
| `ActivateAssetUidEnrollmentV1`፣ `SetAssetUidSystemAccountV1` | ንብረቱን የያዘ ሁሉ በምድብ እንዲመደብ ግዴታ መጣል። | ነባሪ |
| `SetAssetFiV1`፣ `SetAssetFiLinkAttestationV1`፣ `SetAssetFiLinkV1`፣ `TransferToLinkedFiV1` | የኪስ ቦርሳዎችን ከፋይናንስ ተቋማት ጋር ማገናኘትና ገንዘብ ወደ ተገናኘው ተቋም ማስተላለፍ። | ነባሪ |
| `AssertAssetFiContextV1`፣ `AssertAssetFiTransferReceiptV1` | የተቋሙ ግቤት ካልተዛመደ ግብይቱን ማክሸፍ። | ነባሪ |
| `InitializeAssetEscrowReadScopeV1` | ባለቤቱ ሁሉንም የንብረቱን ኤስክሮዎች መዘርዘር እንዲችል ንብረቱን ማዘጋጀት። | ነባሪ |

[ንብረቶች](/am/blockchain/assets.md) እና [የፋይናንስ መሣሪያዎች](/am/blockchain/financial-instruments.md) ይመልከቱ።

## ኤስክሮ {#escrow}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| [አብሮገነብ የንብረት ኤስክሮ](/am/blockchain/escrow.md) | `OpenAssetEscrow`፣ `AcceptAssetEscrow`፣ `MarkEscrowPaymentSent`፣ `ReleaseAssetEscrow`፣ `CancelAssetEscrow`፣ `OpenEscrowDispute`፣ `ResolveEscrowDispute` | ነባሪ |
| [አጠቃላይ የንብረት መቆለፊያዎች](/am/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`፣ `DrawdownAssetLock`፣ `CancelAssetLock`፣ `ExpireAssetLock` | ነባሪ |
| [በቅድመ ሁኔታ የሚሠራ ኤስክሮ](/am/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`፣ `AttestEscrowCondition`፣ `ExpireConditionalEscrow` | ነባሪ |
| [በውል የሚተዳደሩ መቆለፊያዎች](/am/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`፣ `DrawdownControlledAssetLockV1`፣ `CancelControlledAssetLockV1`፣ `ExpireControlledAssetLockV1` | ነባሪ፣ ከውል ሲጠራ |

## የፋይናንስ መሣሪያዎች {#financial-instruments}

[የፋይናንስ መሣሪያዎች](/am/blockchain/financial-instruments.md) እያንዳንዱን ምድብ ያብራራል።

| ትእዛዝ | ዓይነቶች | ተገኝነት |
| --- | --- | --- |
| `BondInstructionBox` | `Register`፣ `RecordCashflow`፣ `FundCashflow`፣ `ClaimCashflow`፣ `CloseCashflow`፣ `Call`፣ `DeclareDefault`፣ `ReplacePayingAgent`፣ `RetireTreasuryUnits` | ነባሪ |
| `RepoInstructionBox` | `Initiate`፣ `Reverse`፣ `MarginCall` | ነባሪ |
| `SettlementInstructionBox` | `Dvp`፣ `Pvp`፣ `Atomic`፣ `SetFxCorridorPolicy`፣ `FundFxCorridorEscrow`፣ `RefundFxCorridorEscrow`፣ `SettleFxCorridor` | ነባሪ |
| [`RwaInstructionBox`](/am/blockchain/rwas.md) | `Register`፣ `Transfer`፣ `Merge`፣ `Redeem`፣ `Freeze`፣ `Unfreeze`፣ `Hold`፣ `Release`፣ `ForceTransfer`፣ `SetControls`፣ `SetKeyValue`፣ `RemoveKeyValue` | አስፈጻሚ |
| `OfferNftV1`፣ `BuyNftV1`፣ `CancelNftOfferV1` | — | አስፈጻሚ |
| `DeFiInstructionBox` | `SubmitIntent`፣ `SettleIntent`፣ `RegisterVault`፣ `VaultRequest`፣ `RegisterOperator`፣ `OperatorHeartbeat`፣ `ConfigureAmmHook`፣ `HookExecution`፣ `RegisterMarginMarket`፣ `UpdateMarginAccount`፣ `RegisterRwaMarket`፣ `ReportRwaNav` | አስፈጻሚ |

## ስማርት ውሎች {#smart-contracts}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `RegisterSmartContractBytes`፣ `RegisterSmartContractCode` | የውሉን ባይትኮድ፣ ከዚያም ገላጭ ፋይሉን ማከማቸት። | ነባሪ |
| `UploadSmartContractCodeChunk`፣ `FinalizeSmartContractCodeUpload`፣ `CancelSmartContractCodeUpload` | ትልቅ ባይትኮድን በትናንሽ ክፍሎች ከፋፍሎ መስቀል። | ነባሪ |
| `RemoveSmartContractBytes` | ጥቅም ላይ ያልዋለ ባይትኮድን ማስወገድ። | ነባሪ |
| `CommitContractDeployment` | የተከማቸ ኮድን በአዲስ ወይም በነባር የውል አድራሻ ላይ ማሰማራት። | ነባሪ |
| `ActivateContractInstance`፣ `DeactivateContractInstance` | ኮድን ከውል አድራሻ ጋር ማያያዝ ወይም ለጊዜው ማገድ። | ነባሪ |
| `OfferContractOwnership`፣ `AcceptContractOwnership`፣ `CancelContractOwnershipOffer` | የውል ባለቤትነትን ለሌላ ማስተላለፍ። | ነባሪ |
| `SetContractParliamentDelegation` | ፓርላማው ውልን እንዲያሻሽል ወይም ለጊዜው እንዲያግድ መፍቀድ ወይም ፈቃዱን መሻር። | ነባሪ |
| `RegisterCurrentBindingTriggerV1`፣ `ProposeCurrentBindingMultisigV1` | በሚፈጸምበት ጊዜ በሥራ ላይ ያለውን ኮድ የሚጠቀም ቀስቅሴ ወይም ባለብዙ ፊርማ የውሳኔ ሐሳብ መመዝገብ። | ማንቃት |
| `RegisterSmartContractCodeC10V1`፣ `RegisterTriggerC10V1` | ለC10 ራንታይም አገልግሎት ኮድና ቀስቅሴዎችን መመዝገብ። | ማንቃት |

[ስማርት ውሎች](/am/blockchain/smart-contracts.md) ይመልከቱ።

## በግል ሒሳብ ማወራረድና ንብረት መለዋወጥ {#private-settlement-and-swaps}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| [የግል ሒሳብን በአንድ የማይከፋፈል ክዋኔ ማወራረድ](/am/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`፣ `RotatePrivateSettlementPoolPolicyV1`፣ `RegisterAtomicPrivateSettlementPrepareV1`፣ `FinalizeAtomicPrivateSettlementV1`፣ `AbortAtomicPrivateSettlementV1` | ነባሪ፣ ግን ባህሪው በኖዱ ላይ አልነቃም |
| መሙያ ውሂብ የተጨመረባቸው የሒሳብ ማወራረጃ ስብስቦች | `ActivatePaddedPrivateSettlementPoolV1`፣ `RotatePaddedPrivateSettlementPoolPolicyV1` | ማንቃት |
| የግል የንብረት ልውውጦች | `RegisterPrivateSwapPoolV1`፣ `UpdatePrivateSwapPoolV1`፣ `RegisterPricedSettlementPrepareV1`፣ `RecordPricedSettlementCommitV1`፣ `ReleaseExpiredPricedSettlementV1` | ማንቃት |

## ግላዊነትና የዜሮ ዕውቀት ማስረጃዎች {#privacy-and-zero-knowledge-proofs}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `VerifyProof`፣ `PruneProofs` | ማስረጃን ማረጋገጥና ግቤቱን ማቆየት ወይም የቆዩ ግቤቶችን ማስወገድ። | ነባሪ |
| `RegisterVerifyingKey`፣ `UpdateVerifyingKey` | የማረጋገጫ ቁልፎችን ማስተዳደር። | ጀነሲስ |
| `RegisterZkAsset`፣ `ScheduleConfidentialPolicyTransition`፣ `CancelConfidentialPolicyTransition` | ንብረትን በሚስጥር የሚይዙበትን ዘዴ መምረጥ። | ጀነሲስ |
| `CreateElection`፣ `SubmitBallot`፣ `FinalizeElection` | የዜሮ ዕውቀት ማስረጃ የሚጠቀም ምርጫ ማካሄድ። | አስፈጻሚ |
| `PublishPedersenParams`፣ `SetPedersenParamsLifecycle`፣ `PublishPoseidonParams`፣ `SetPoseidonParamsLifecycle` | ሚስጥራዊ ግቤቶችን ማስተዳደር። | አስፈጻሚ |
| `SubmitPrivacyProofV1`፣ `SubmitPrivacyZkX509CertificateV1` | ለግላዊነት ጥበቃ ፕሮቶኮል ማስረጃ ማቅረብ። | ነባሪ |
| `PublishPrivacyRootV1`፣ `SchedulePrivacyConsensusPolicyUpdateV1`፣ `SchedulePrivacyProtocolLimitsUpdateV1` | ሥሮችን ይፋ ማድረግና ፖሊሲ ወይም ገደቦች የሚቀየሩበትን ጊዜ መወሰን። | ነባሪ |
| `BootstrapPrivacyOrchardPoolV1`፣ `BootstrapPrivacyProofManagedPoolV1`፣ `BootstrapPrivacyPgcAccountsV1`፣ `BootstrapPrivacyZkAmsRegistryV1` | የግላዊነት ጥበቃ ፕሮቶኮልን መነሻ ሁኔታ መፍጠር። | ነባሪ |
| `RegisterPrivacyZkAcePolicyV1`፣ `RotatePrivacyZkAcePolicyV1`፣ `RevokePrivacyZkAcePolicyV1` | የzkACE ፖሊሲዎችን ማስተዳደር። | ነባሪ |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`፣ `RotatePrivacyBootleLanternIssuerPolicyV1`፣ `RevokePrivacyBootleLanternIssuerPolicyV1` | የBootle–Lantern አውጪዎችን ፖሊሲዎች ማስተዳደር። | ነባሪ |
| `RegisterPrivacyVegaIssuerV1`፣ `RotatePrivacyVegaIssuerV1`፣ `RevokePrivacyVegaIssuerV1` | የVega አውጪዎችን ማስተዳደር። | ነባሪ |
| `RegisterPrivacyZkX509TrustAnchorV1`፣ `RotatePrivacyZkX509TrustAnchorV1`፣ `RevokePrivacyZkX509TrustAnchorV1` | የzk-X.509 የእምነት መሠረቶችን ማስተዳደር። | ነባሪ |
| `RegisterPrivacyZkX509CertificatePolicyV1`፣ `RotatePrivacyZkX509CertificatePolicyV1`፣ `RevokePrivacyZkX509CertificatePolicyV1` | የzk-X.509 የምስክር ወረቀት ፖሊሲዎችን ማስተዳደር። | ነባሪ |
| `RegisterPrivacyZkX509CrlV1`፣ `RotatePrivacyZkX509CrlV1`፣ `RevokePrivacyZkX509CrlV1` | የተሻሩ የzk-X.509 የምስክር ወረቀቶችን ዝርዝሮች ማስተዳደር። | ነባሪ |
| `BootstrapPrivacyIronwoodPoolV1`፣ `SubmitPrivacyIronwoodProofV1`፣ `SchedulePrivacyIronwoodLimitsUpdateV1` | የIronwood ስብስብን ማስኬድ። | ማንቃት |
| `RegisterRamLfeProgramPolicy`፣ `ActivateRamLfeProgramPolicy`፣ `DeactivateRamLfeProgramPolicy` | የ[RAM-LFE](/am/blockchain/ram-lfe.md) ፕሮግራሞችን ማስተዳደር። | ነባሪ |

[ማንነትን የሚሰውሩ ግብይቶች](/am/blockchain/anonymous-transactions.md) ይመልከቱ።

## አቻዎች፣ ስቴኪንግና የአገልግሎት ክፍያዎች {#peers-staking-and-fees}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | የኮሚቴ አቻን ከቁልፍ ይዞታ ማስረጃ ጋር መመዝገብ። | ነባሪ |
| `RegisterConsensusKey`፣ `RotateConsensusKey`፣ `DisableConsensusKey`፣ `ApplyThresholdKeyLifecycleCertificateV1` | የስምምነት ቁልፎችን ማስተዳደር። | ነባሪ |
| `RegisterPublicLaneCandidate`፣ `RegisterPublicLaneValidator`፣ `ActivatePublicLaneValidator`፣ `ExitPublicLaneValidator`፣ `RebindPublicLaneValidatorPeer` | እንደ አረጋጋጭ ይፋዊ መስመርን መቀላቀል፣ ማስኬድና ከመስመሩ መውጣት። | ነባሪ |
| `BondPublicLaneStake`፣ `SchedulePublicLaneUnbond`፣ `FinalizePublicLaneUnbond`፣ `ClaimPublicLaneRewards` | ንብረትን በዋስትና ማስያዝ፣ ከዋስትና ማስለቀቅና ሽልማት መቀበል። | ነባሪ |
| `SlashPublicLaneValidator` | ከአረጋጋጭ ዋስትና ላይ በቅጣት መቀነስ። | ጀነሲስ |
| `CreateFeeSponsorProgram`፣ `StageFeeSponsorProgramRevision`፣ `ActivateFeeSponsorProgramRevision`፣ `PauseFeeSponsorProgram`፣ `BeginCloseFeeSponsorProgram`፣ `CloseFeeSponsorProgram` | የሌሎችን መለያዎች የአገልግሎት ክፍያ የሚሸፍን ፕሮግራም ማስተዳደር። | ነባሪ |
| `EnrollFeeSponsorBeneficiary`፣ `UnenrollFeeSponsorBeneficiary`፣ `FundFeeSponsorProgram`፣ `WithdrawFeeSponsorProgram`፣ `RegisterVerifiedFeeSponsorVaultAllocation` | የአገልግሎት ክፍያ መሸፈኛ ፕሮግራሙን ተጠቃሚዎችና ገንዘብ ማስተዳደር። | ነባሪ |

[ስቴኪንግ](/am/blockchain/staking.md) እና [በግል የውሂብ ቦታ የአገልግሎት ክፍያውን የሚሸፍን መለያ](/am/get-started/private-dataspace-fee-sponsor.md) ይመልከቱ።

## የውሂብ ቦታዎች {#dataspaces}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `RegisterPrivateDataspace`፣ `AnchorPrivateDataspace` | የግል የውሂብ ቦታን መመዝገብና ሁኔታውን በመዝገቡ ላይ ማስፈር። | ነባሪ |
| `PublishSpaceDirectoryManifest`፣ `RevokeSpaceDirectoryManifest`፣ `ExpireSpaceDirectoryManifest` | የችሎታ ገላጭ ፋይሎችን ማስተዳደር። | ነባሪ |
| `RegisterAmxDataspaceV1`፣ `RegisterAmxParticipantV1`፣ `BeginAmxV1`፣ `PrepareAmxV1`፣ `SettleAmxV1`፣ `ExpireAmxV1`፣ `RelayAmxPreparedV1`፣ `RelayAmxHandoffV1`፣ `RelayGlobalAmxHandoffV1` | ንብረቶችን በውሂብ ቦታዎች መካከል በአንድ የማይከፋፈል ግብይት (AMX) ማስተላለፍ። | ነባሪ |
| `RegisterDomainCommittee`፣ `SetDomainEndorsementPolicy`፣ `SubmitDomainEndorsement` | ለጎራዎች የሚሰጡ የድጋፍ ማረጋገጫዎችን ማስተዳደር። | አስፈጻሚ |

[የSORA Nexus አገልግሎቶች](/am/blockchain/sora-nexus-services.md) ይመልከቱ።

## አስተዳደርና ራንታይም {#governance-and-runtime}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `ProposeDeployContract`፣ `ProposeContractLifecycleGovernance`፣ `ProposeContractEmergencyHold` | ጥበቃ ያለውን ውል ለማሰማራት፣ የውሉን የሕይወት ዑደት ለመቀየር ወይም በአስቸኳይ ለማገድ የውሳኔ ሐሳብ ማቅረብ። | ነባሪ |
| `ProposeGlobalDataTriggerPermissionGovernance` | በመላው መረብ የሚሠራ የውሂብ ቀስቅሴ ፈቃድ ለመስጠት ወይም ለመሻር የውሳኔ ሐሳብ ማቅረብ። | ነባሪ |
| `ProposeRuntimeUpgradeProposal` | የራንታይም ለውጦች ስብስብን እንደ ውሳኔ ሐሳብ ማቅረብ። | ነባሪ |
| `ProposeEndorsedRuntimeUpgradeProposal` | የአረጋጋጮች የድጋፍ ማረጋገጫ ያለውን የራንታይም ለውጦች ስብስብ እንደ ውሳኔ ሐሳብ ማቅረብ። | ማንቃት |
| `ProposeSccpRouteGovernance`፣ `ProposeSorafsProviderGovernance`፣ `ProposeValidationFeePolicy`፣ `ProposeValidationFeePayoutLifecycle` | በSCCP፣ በSoraFS አቅራቢ ወይም በማረጋገጫ አገልግሎት ክፍያ ላይ ለውጥ ለማድረግ የውሳኔ ሐሳብ ማቅረብ። | ነባሪ |
| `CreateParliamentGovernanceAttemptV1`፣ `SubmitParliamentLifecycleTransitionV1` | የፓርላማ ሂደትን ማስጀመርና ወደ ቀጣዩ ደረጃ ማሸጋገር። | ነባሪ |
| `CastZkBallot`፣ `CastPlainBallot`፣ `UpdatePlainConviction` | በሕዝበ ውሳኔ ድምፅ መስጠት። | ነባሪ |
| `SlashGovernanceLock`፣ `RestituteGovernanceLock` | ለአስተዳደር ከተያዘው ዋስትና ላይ በቅጣት መቀነስ ወይም ዋስትናውን መመለስ። | ነባሪ |
| `RegisterCitizen`፣ `UnregisterCitizen` | በዜጎች መዝገብ መመዝገብ ወይም ከመዝገቡ መውጣት። | ነባሪ |
| `SubmitAgendaProposal` | ለአጀንዳ ምክር ቤቱ የውሳኔ ሐሳብ ማቅረብ። | ነባሪ |
| `CreateAnonymousRuntimeUpgradeAttemptV1`፣ `CreateAnonymousParliamentAttemptV1`፣ `SubmitAnonymousParliamentTransitionV1`፣ `RegisterParliamentCredentialV1` | የመራጮችን ማንነት በሚሰውሩ የድምፅ መስጫዎች የፓርላማ ድምፅ አሰጣጥን ማካሄድ። | ማንቃት |
| `AttestRuntimeSupportV1`፣ `ContainRuntimeV1` | የራንታይም ለውጥ እንደሚደገፍ ምስክርነት መስጠት ወይም ችግር ያለበትን ራንታይም መገደብ። | ነባሪ |
| `RegisterRuntimeObligationV1`፣ `RegisterContractRuntimeObligationV1`፣ `CompleteRuntimeObligationV1` | ራንታይም ሲቀየርም በሂደት ላይ ያለን ግዴታ ለማጠናቀቅ የሚያስፈልጉትን ደረጃዎች መጠበቅ። | ማንቃት |
| `RatifyRuntimeAdoptionAnchorV1`፣ `RaiseRuntimeStartupFloorV1`፣ `RetireRuntimeDefinitionV1`፣ `StageRuntimeCarrierArtifactV1` | የመረቡን የራንታይም ታሪክ ይዞ ማቆየት። | ማንቃት |
| `AuthorizeChildRuntimeActionV1`፣ `AttestChildRuntimeSupportV1` | የንዑስ መረብን ራንታይም ማስተዳደር። | ማንቃት |
| `ScheduleParliamentCandidateActivationV1`፣ `ScheduleTairaParliamentBootstrapV1`፣ `ScheduleTairaTimeIronwoodV1`፣ `ScheduleTairaKeyedStateV1`፣ `ScheduleTairaReadScopeV1` | አንድ የተወሰነ የራንታይም ባህሪ የሚነቃበትን ጊዜ መወሰን። | ማንቃት |

[አስተዳደር](/am/blockchain/governance.md) ይመልከቱ።

## ድልድዮች {#bridges}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `SubmitBridgeProof`፣ `RecordBridgeReceipt` | የድልድይ ማስረጃ ማቅረብና ደረሰኙን መመዝገብ። | ነባሪ |
| `InitializeSccpV1` | SORA Cross-Chain Protocol (SCCP) ማዋቀር። ሌሎቹ የSCCP ትእዛዞች እንዲሠሩ ይህ ቅድመ ሁኔታ ነው። | ጀነሲስ |
| `RecordSccpMessage`፣ `SubmitSccpInboundMessageV1`፣ `SettleSccpV1`፣ `SubmitSccpOutboundVoidV1` | የSCCP መልእክቶችን መላክና ሒሳባቸውን ማወራረድ። | ነባሪ |
| `AdvanceSccpLightClientV1`፣ `ReportSccpLightClientEquivocationV1` | ቀላል የSCCP ደንበኛን ማዘመን ወይም የሚጋጩ ራስጌዎችን ማሳወቅ። | ነባሪ |
| `SubmitSccpForgeryEvidenceV1`፣ `ProveSccpForgedMintV1` | የተጭበረበሩ የSCCP መልእክቶችን ማሳወቅ። | ነባሪ |
| `AcceptSccpPausePanelSeatV1`፣ `EndorseSccpFastPauseV1` | የSCCP መስመርን በፍጥነት ለጊዜው ማቆም። | ነባሪ |
| `FundSccpReconciliationV1`፣ `ProveSccpRotationV1` | የመስመሩን ሒሳብ ለማመሳከር ገንዘብ መመደብ ወይም ቁልፎች በአዲስ መተካታቸውን በማስረጃ ማረጋገጥ። | ማንቃት |

## Soracloud {#soracloud}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `DeploySoracloudService`፣ `UpgradeSoracloudService`፣ `RollbackSoracloudService`፣ `AdvanceSoracloudRollout`፣ `DeploySoracloudAppInfra`፣ `UpgradeSoracloudAppInfra` | አገልግሎቶችን ማሰማራትና ማዘመን። | ነባሪ |
| `SetSoracloudServiceConfig`፣ `DeleteSoracloudServiceConfig`፣ `SetSoracloudServiceSecret`፣ `DeleteSoracloudServiceSecret`፣ `MutateSoracloudState` | የአገልግሎቱን ውቅር፣ ሚስጥራዊ እሴቶችና ሁኔታ ማስተዳደር። | ነባሪ |
| `RecordSoracloudRuntimeReceipt`፣ `ReportSoracloudServiceLeaseUsage` | የአገልግሎቱን አፈጻጸምና አጠቃቀም መመዝገብ። | ነባሪ |
| `AdvertiseSoracloudInrouHost`፣ `WithdrawSoracloudInrouHost`፣ `ReconcileSoracloudInrouPlacements`፣ `SetSoracloudInrouReplicaRuntimeState`፣ `ClearSoracloudInrouReplicaRuntimeState` | የInrou አስተናጋጅ ኮምፒውተሮችንና ቅጂዎችን ማስተዳደር። | ነባሪ |
| `DeploySoracloudAgentApartment`፣ `RenewSoracloudAgentLease`፣ `RestartSoracloudAgentApartment`፣ `RevokeSoracloudAgentPolicy`፣ `AllowSoracloudAgentAutonomyArtifact`፣ `RunSoracloudAgentAutonomy`፣ `RecordSoracloudAgentAutonomyExecution` | ወኪል ፕሮግራሞችን ማስኬድ። | ነባሪ |
| `RequestSoracloudAgentWalletSpend`፣ `ApproveSoracloudAgentWalletSpend`፣ `EnqueueSoracloudAgentMessage`፣ `AcknowledgeSoracloudAgentMessage` | የወኪል ፕሮግራሞችን ወጪና መልእክቶች ማስተዳደር። | ነባሪ |
| `StartSoracloudTrainingJob`፣ `CheckpointSoracloudTrainingJob`፣ `RetrySoracloudTrainingJob` | የሥልጠና ሥራዎችን መከታተል። | ነባሪ |
| `RegisterSoracloudModelArtifact`፣ `RegisterSoracloudModelWeight`፣ `PromoteSoracloudModelWeight`፣ `RollbackSoracloudModelWeight`፣ `RegisterSoracloudUploadedModelBundle`፣ `FinalizeSoracloudUploadedModelBundle` | ሞዴሎችንና ክብደቶቻቸውን ማስተዳደር። | ነባሪ |
| `JoinSoracloudHfSharedLease`፣ `LeaveSoracloudHfSharedLease`፣ `RenewSoracloudHfSharedLease` | የሚስተናገድ ሞዴልን የኪራይ ውል መጋራት። | ነባሪ |
| `RegisterSoracloudFhePolicy`፣ `RotateSoracloudFhePolicy`፣ `RevokeSoracloudFhePolicy`፣ `RunSoracloudFheJob`፣ `RecordSoracloudDecryptionRequest` | በተመሰጠረ ውሂብ ላይ ስሌት ማካሄድ። | ነባሪ |
| `RecordSoracloudMailboxMessage`፣ `ApplySoracloudOrderedMailboxResult` | መልእክቶችን በቅደም ተከተል የሚይዝ የፖስታ ሳጥን። | ዝግ |

## SoraFS {#sorafs}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `RegisterPinManifest`፣ `ApprovePinManifest`፣ `RetirePinManifest`፣ `BindManifestAlias`፣ `AssertSorafsPublicationV1` | እንዲቆይ የተመረጠን ይዘት ማስተዳደር። | ነባሪ |
| `InitializeSorafsProviderAdmissionV1`፣ `SetProviderIngestCompletionAuthority`፣ `RevokeProviderIngestCompletionAuthority` | የማከማቻ አቅራቢን ማዋቀር። | ነባሪ |
| `ProposeSorafsAuthorityGovernanceV1`፣ `CreateSorafsAuthorityParliamentAttemptV1` | ለSoraFS ኃላፊነት ያለባቸውን መለያዎች ለመቀየር የውሳኔ ሐሳብ ማቅረብ። | ማንቃት |
| `RegisterCapacityDeclaration`፣ `RecordCapacityTelemetry`፣ `RegisterCapacityDispute`፣ `ResolveSorafsCapacityDispute` | የማከማቻ አቅምን መግለጽና በተገለጸው አቅም ላይ ክርክር ማንሳት። | ነባሪ |
| `IssueReplicationOrder`፣ `CompleteReplicationOrder`፣ `ReviseReplicationOrderAssignments`፣ `ExpireReplicationOrder` | ቅጂዎችን የማዘጋጀት ትእዛዞችን ማስተዳደር። | ነባሪ |
| `SetPricingSchedule`፣ `UpsertProviderCredit` | ዋጋዎችንና የአቅራቢውን ክሬዲት መወሰን። | ነባሪ |
| `SetSorafsOrderbookPolicy`፣ `SubmitSorafsOrderbookOrder`፣ `CancelSorafsOrderbookOrder`፣ `MatchSorafsOrderbook`፣ `MaintainSorafsOrderbook`፣ `RecordSorafsOrderbookSettlementReceipt` | በግዢና ሽያጭ ትእዛዞች መዝገብ በኩል የማከማቻ ቦታ መገበያየት። | ነባሪ |
| `SetSorafsReservePolicy`፣ `RegisterSorafsReserveAccount`፣ `RequestSorafsReserveMovement`፣ `DecideSorafsReserveMovement`፣ `ChargeSorafsReserveRent`፣ `AdvanceSorafsReserveLifecycle`፣ `DrawSorafsReserveCredit`፣ `RepaySorafsReserveCredit`፣ `SubmitSorafsReserveAppeal`፣ `DecideSorafsReserveAppeal` | የአቅራቢውን መጠባበቂያ ንብረትና ኪራይ ማስተዳደር። | ነባሪ |
| `SubmitSorafsRepairTask`፣ `ApplySorafsRepairTaskAction`፣ `SubmitSorafsRepairAppeal` | የተከማቸ ውሂብን መጠገን። | ነባሪ |
| `ApplySorafsRepairV1` | የጥገና መግለጫዎችን መምረጥና የSoraFS ጥገናን ማስጀመር፣ በእያንዳንዱ መረብ አንድ ጊዜ። | ማንቃት |
| `SetSorafsProofOutcomeSignerPolicy`፣ `SubmitSorafsProofOutcome` | የማከማቻ ማስረጃ ውጤቶችን መመዝገብ። | ነባሪ |
| `SetSorafsPopIssuerPolicy`፣ `CommitSorafsPopCredentialBatch`፣ `PublishSorafsPopRevocationList` | የPoP ማረጋገጫ መረጃን ማስተዳደር። | ነባሪ |
| `SetSorafsReputationJournalAuthorityPolicy`፣ `AppendSorafsPorReputationJournalEntry`፣ `AppendSorafsStreamTokenReputationJournalEntry` | የአቅራቢውን የታማኝነት ደረጃ መመዝገብ። | ነባሪ |
| `SetSorafsModerationPolicy`፣ `SubmitSorafsModerationAppeal`፣ `RegisterSorafsModerationJurorEligibility`፣ `FinalizeSorafsModerationSortition`፣ `AcceptSorafsModerationJurorAssignment`፣ `ActivateSorafsModerationCase`፣ `SubmitSorafsModerationCommit`፣ `SubmitSorafsModerationReveal`፣ `RaiseSorafsModerationChallenge`፣ `ResolveSorafsModerationChallenge`፣ `ExpireSorafsModerationChallenge`፣ `FinalizeSorafsModerationCase` | የይዘት ቁጥጥር ጉዳዮችን ማስኬድ። | ነባሪ |
| `MutateSorafsStreamTokenCustody`፣ `MutateSorafsStreamTokenAuthority`፣ `MutateSorafsStreamTokenGateway`፣ `MutateSorafsFinalPromotionAuthority`፣ `MutateSorafsFinalPromotionAccountCustody` | ለዥረት ቶከኖችና ለልቀት ኃላፊነት ያለባቸውን መለያዎች ማስተዳደር። | ነባሪ |
| `RegisterProviderOwner`፣ `UnregisterProviderOwner`፣ `MutateSorafsReleaseManifestAuthority`፣ `MutateSorafsTopologyAuthority` | የአቅራቢ ባለቤትነት፣ ለልቀት ገላጭ ፋይልና ለመረብ አወቃቀር ኃላፊነት ያለባቸው መለያዎች። | ዝግ |

## ይዘት፣ SoraDNS እና የMusubi ጥቅሎች {#content-soradns-and-musubi-packages}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `PublishContentBundle`፣ `RetireContentBundle` | የይዘት ጥቅልን ማተም ወይም ከአገልግሎት ማውጣት። | በጀነሲስ ወይም አስተዳደሩ የይዘት ሕትመትን ካነቃ በኋላ |
| `PublishDirectory`፣ `RevokeResolver`፣ `UnrevokeResolver`፣ `AddReleaseSigner`፣ `RemoveReleaseSigner`፣ `SetDirectoryRotationPolicy` | የSoraDNS ስም ፈቺዎችን ማውጫ ማስተዳደር። | ጀነሲስ |
| `SubmitDirectoryDraft` | የSoraDNS ማውጫ ረቂቅ ማቅረብ። | አስፈጻሚ |
| `RegisterMusubiNamespaceBindingV1`፣ `RegisterMusubiArchiveV1`፣ `RegisterMusubiProviderBundleAttestationV1`፣ `AddMusubiArchiveLocationV1`፣ `PublishMusubiReleaseV1`፣ `AdvanceMusubiPinOutboxV1`፣ `CheckMusubiPinOutboxV1` | የ[Musubi](/am/guide/tutorials/musubi.md) ጥቅል ማተም። | ነባሪ |
| `RetireMusubiArchiveLocationV1`፣ `SetMusubiReleaseYankV1`፣ `SetMusubiPackageMetadataV1`፣ `SetMusubiArtifactTakedownV1`፣ `SetMusubiRegistryPolicyV1`፣ `RecoverMusubiPackageV1`፣ `AssertMusubiReleaseDigestV1` | ጥቅሎችንና የምዝገባ ዝርዝሩን መንከባከብ። | አስፈጻሚ |
| `InviteMusubiPackageMaintainerV1`፣ `AcceptMusubiPackageMaintainerV1`፣ `RevokeMusubiPackageMaintainerInvitationV1`፣ `SetMusubiPackageMaintainerRoleV1`፣ `RemoveMusubiPackageMaintainerV1` | ጥቅሎችን የሚንከባከቡ አባላትን ማስተዳደር። | አስፈጻሚ |
| `RegisterMusubiAliasV1`፣ `RetargetMusubiAliasV1` | በመላው መረብ የሚሠሩ የጥቅል ተለዋጭ ስሞችን ማስተዳደር። | አስፈጻሚ |

## ጥሪዎች፣ VPN፣ ጨዋታዎች፣ ኦራክሎችና ከመረብ ውጭ የሚውል ገንዘብ {#calls-vpn-games-oracles-and-offline-money}

| ትእዛዞች | ዓላማ | ተገኝነት |
| --- | --- | --- |
| `CreateKaigi`፣ `JoinKaigi`፣ `LeaveKaigi`፣ `EndKaigi`፣ `RecordKaigiUsage` | የ[Kaigi](/am/guide/tutorials/kaigi.md) ጥሪዎችን ማካሄድ። | ነባሪ |
| `RegisterKaigiRelay`፣ `UnregisterKaigiRelay`፣ `SetKaigiRelayManifest`፣ `ReportKaigiRelayHealth` | የKaigi ጥሪዎችን ተቀብለው የሚያስተላልፉ ኖዶችን ማስተዳደር። | ነባሪ |
| `SetKaigiMediaKeyV1`፣ `SetKaigiTariffV1`፣ `FundKaigiUsageV1`፣ `ClaimKaigiUsageV1`፣ `RefundKaigiUsageV1`፣ `PruneKaigiV1` | ለየአባሉ የተለዩ የሚዲያ ቁልፎችንና የሚከፈልባቸውን ጥሪዎች መጠቀም። | ማንቃት |
| `OpenVpnLeaseEscrow`፣ `SettleVpnLease`፣ `RefundExpiredVpnLease` | የ[VPN](/am/guide/security/vpn.md) ኪራይ መክፈል። | ነባሪ |
| `RegisterExecutionProofProfileV1`፣ `VerifyExecutionProofV1` | የፕሮግራም አፈጻጸም ማስረጃዎችን ማረጋገጥ። | ነባሪ |
| `OpenGameSessionV1`፣ `JoinGameSessionV1`፣ `StartGameSessionV1`፣ `CommitGameCheckpointV1`፣ `CommitGameInputsV1`፣ `RevealGameInputsV1`፣ `ChallengeGameSessionV1`፣ `AdvanceGameDeadlineV1`፣ `SettleGameSessionV1`፣ `ExpireGameSessionV1`፣ `ClaimGamePayoutV1`፣ `StakeGameItemV1` | የጨዋታ ክፍለ ጊዜ ማስኬድና በዋስትና የተያዘውን ንብረት ሒሳብ ማወራረድ። | ነባሪ |
| `CommitStockCheckpointV1`፣ `SettleStockSessionV1` | የStock ክፍለ ጊዜን እንደገና ሲያስኬዱ የፍተሻ ነጥብ መመዝገብና ሒሳብ ማወራረድ። | ማንቃት |
| `InstallGamePartitionV1`፣ `RegisterGamePartitionPeerV1`፣ `SeedGameUnitV1`፣ `AdvanceGameUnitV1`፣ `ExportGameUnitV1`፣ `ImportGameUnitV1`፣ `RequestGameUnitExportV1`፣ `ReserveGameUnitImportV1`፣ `ExportReservedGameUnitV1`፣ `ImportReservedGameUnitV1`፣ `AcknowledgeGameUnitImportV1`፣ `CancelGameUnitExportRequestV1`፣ `CancelReservedGameUnitImportV1` | ጨዋታን በብዙ መዛግብት መካከል መከፋፈልና የጨዋታ ዩኒቶችን ከአንዱ ወደ ሌላው ማስተላለፍ። | ማንቃት |
| `RegisterOracleFeed`፣ `SubmitOracleObservation`፣ `AggregateOracleFeed`፣ `OpenOracleDispute`፣ `ResolveOracleDispute`፣ `ProposeOracleChange`፣ `VoteOracleChangeStage`፣ `RollbackOracleChange`፣ `SubmitDefiOracleAttestation` | የኦራክል ውሂብ ዥረቶችን ማስኬድ። | አስፈጻሚ |
| `RecordTwitterBinding`፣ `RevokeTwitterBinding`፣ `ClaimTwitterFollowReward`፣ `SendToTwitter`፣ `CancelTwitterEscrow` | የማኅበራዊ ሚዲያ መለያዎችን ማያያዝና ሽልማት መላክላቸው። | አስፈጻሚ |
| `KagemushaWalletLedgerV1` | ከመረብ ውጭ የሚውል የKAGEMUSHA ገንዘብ መጫንና ዋጋውን መልሶ መቀበል። | ነባሪ |
| `InstallKagemushaSpartanProgramsV1`፣ `ActivateKagemushaSpartanV1`፣ `UnloadKagemushaSpartanV1` | የSpartan ማስረጃዎችን ተጠቅሞ የKAGEMUSHA ገንዘብን ዋጋ መልሶ መቀበል። | ማንቃት |

ኖዱ እንደ ዋና ማጣቀሻ የሚጠቀምበትን የውሂብ መዋቅር መግለጫና መግለጫውን የሚያስቀምጥ ትእዛዝ ለማየት [የውሂብ ሞዴሉ መዋቅር መግለጫ](./data-model-schema.md) ይመልከቱ።

::: details ሥዕላዊ መግለጫ፦ የመሠረታዊ ትእዛዞች ምድቦች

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
