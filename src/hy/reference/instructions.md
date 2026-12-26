---
translation_locale: hy
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha-ի հատուկ հրահանգներ {#iroha-special-instructions}

Iroha-ի հատուկ հրահանգը (ISI) տիպավորված հրաման է, որը փոխում է մատյանի վիճակը։ Այս էջը թվարկում է տվյալների մոդելում ներկառուցված բոլոր հրահանգները, որպեսզի գտնեք SDK-ի հետ օգտագործվող ճշգրիտ անունը։ Օրինակների և ցուցումների համար տե՛ս [Հրահանգներ](/hy/blockchain/instructions.md)։

## Հասանելիություն {#availability}

Հրահանգը կարող է լինել տվյալների մոդելում, բայց կիրառելի չլինել բոլոր ցանցերում։ Ստորև բերված աղյուսակներն օգտագործում են հետևյալ արժեքները՝ լռելյայն կատարիչի համար՝

| Հասանելիություն | Նշանակություն |
| --- | --- |
| Լռելյայն | Հրահանգն ընդունում է ցանկացած ցանց՝ [թույլտվությունների](/hy/reference/permissions.md) առկայության դեպքում։ |
| Գենեզիս | Ցանցը հրահանգն ընդունում է միայն գենեզիսի բլոկում։ |
| Ակտիվացում | Ցանցը մերժում է հրահանգը, մինչև կառավարմամբ հաստատված փոփոխությունների փաթեթն ակտիվացնի դրա հնարավորությունը։ |
| Կատարիչ | Լռելյայն կատարիչը մերժում է հրահանգը։ Ցանցը պետք է տեղադրի այն ընդունող կատարիչ։ |
| Փակ | Տվյալների մոդելը կարող է ապակոդավորել հրահանգը, բայց ոչ մի ցանց չի կարող կատարել այն։ |

## Հիմնական հրահանգներ {#core-instructions}

`RegisterBox`-ի նման box տիպերը մեկ գործողությունը խմբավորում են օբյեկտների մի քանի տիպի համար։ Դրանք բոլորը լռելյայն հասանելի են։

| Հրահանգ | Տարբերակներ |
| --- | --- |
| [`RegisterBox`](/hy/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/hy/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/hy/blockchain/instructions.md#mint-burn) | `Asset`-ի քանակ, `TriggerRepetitions` |
| [`BurnBox`](/hy/blockchain/instructions.md#mint-burn) | `Asset`-ի քանակ, `TriggerRepetitions` |
| [`TransferBox`](/hy/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, `Asset`-ի քանակ, `Nft` |
| [`TransferAssetBatch`](/hy/blockchain/instructions.md#transfer) | ակտիվների մի քանի փոխանցում մեկ հրահանգում |
| [`SetKeyValueBox`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` օբյեկտների մետատվյալներ |
| [`RemoveKeyValueBox`](/hy/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` օբյեկտների մետատվյալներ |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | ակտիվի մեկ մնացորդի մետատվյալներ |
| [`GrantBox`](/hy/blockchain/instructions.md#grant-revoke) |`Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/hy/blockchain/instructions.md#grant-revoke) |`Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/hy/blockchain/instructions.md#setparameter) | շղթայի պարամետրի թարմացում |
| [`ExecuteTrigger`](/hy/blockchain/instructions.md#executetrigger) | տրիգերի կատարում |
| [`Upgrade`](/hy/blockchain/instructions.md#other-instructions) | կատարիչի թարմացում |
| [`Log`](/hy/blockchain/instructions.md#other-instructions) | կատարիչի լոգի գրառում |
| [`CustomInstruction`](/hy/blockchain/instructions.md#other-instructions) | կատարիչի սահմանած JSON բովանդակություն։ Լռելյայն կատարիչն ընդունում է միայն բազմաստորագրային բովանդակությունները։ |
| `Keepalive` | խնդրում է բլոկ, որը կիրառում է կառավարման կամ կամրջի՝ արդեն ժամկետը հասած աշխատանքը |

Ընդհանուր `Register<Domain>` բովանդակությունը վերապահված է գենեզիսի բլոկի համար։ Գենեզիսից հետո դոմենները ստեղծեք `EnsureAlias`-ով։

Ռեեստրում կա նաև `InvalidInstruction`։ Դա տեղապահ է այն հրահանգի համար, որը հանգույցը չի կարողացել ապակոդավորել։ Երբեք մի ուղարկեք այն։

## Հաշիվներ և այլանուններ {#accounts-and-aliases}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `EnsureAlias` | Ստեղծել կամ վերականգնել դոմեն, տվյալների տարածքի այլանուն կամ հաշվի այլանուն։ | Լռելյայն |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Երկարաձգել այլանվան վարձակալությունը ձեռքով կամ ավտոմատ։ | Լռելյայն |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Այլանունը կապել այլ հաշվի հետ կամ ընտրել հաշվի հիմնական այլանունը։ | Լռելյայն |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Այլանունը կապել ակտիվի սահմանման կամ պայմանագրի հետ։ | Լռելյայն |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Փոխել բազմաստորագրային հաշվի անդամներին կամ քվորումը։ | Լռելյայն |
| `ReplaceAccountController` | Փոխարինել հաշիվը վերահսկող բանալին կամ բազմաստորագրային քաղաքականությունը։ | Լռելյայն |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Ընտրել հաշիվը վերականգնելու իրավունք ունեցող պահապաններին։ | Լռելյայն |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Իրականացնել հաշվի մեկ վերականգնում։ | Լռելյայն |
| `SetAccountSigningKeyV1` | Տեղադրել կամ հետ կանչել արտաշղթայական ստորագրման բանալի։ | Ակտիվացում |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Կառավարել հաշվի հետ կապված գաղտնի նույնացուցիչները, օրինակ՝ էլ. փոստի հասցեն։ | Լռելյայն |

Տե՛ս [Հաշիվներ](/hy/blockchain/accounts.md) և [Դոմեններ](/hy/blockchain/domains.md)։

## Ակտիվներ {#assets}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Գրանցել ակտիվի սահմանում, որն ուղղակիորեն պատկանում է տվյալների տարածքին։ | Լռելյայն |
| `SetAssetTransferAvailability` | Միացնել կամ անջատել մեկ հաշվի մուտքային և ելքային փոխանցումները։ | Լռելյայն |
| `SetAssetTransferBlacklist` | Արգելափակել կամ թույլատրել մեկ հաշվի ելքային փոխանցումները։ | Լռելյայն |
| `SetAssetTransferControl` | Սահմանել ելքային փոխանցումների օրական, շաբաթական և ամսական սահմանաչափեր։ | Լռելյայն |
| `SetAssetHoldingLimit` | Սահմանել առավելագույն մնացորդը, որը կարող է ունենալ մեկ հաշիվը։ | Լռելյայն |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Թողարկել ակտիվ՝ մեկ անձի համար մեկ օրական սահմանաչափով։ | Լռելյայն |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Մեկ քաղաքականություն կիրառել նույն անձի բոլոր հաշիվների նկատմամբ։ | Լռելյայն |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Պահանջել, որ ակտիվի բոլոր տիրապետողները դասակարգված լինեն։ | Լռելյայն |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Դրամապանակները կապել ֆինանսական հաստատությունների հետ և միջոցները փոխանցել կապված հաստատությանը։ | Լռելյայն |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Ձախողել գործարքը, եթե հաստատության գրառումը չի համընկնում։ | Լռելյայն |
| `InitializeAssetEscrowReadScopeV1` | Պատրաստել ակտիվը, որպեսզի դրա սեփականատերը կարողանա ցուցակագրել դրա բոլոր էսքրոուները։ | Լռելյայն |

Տե՛ս [Ակտիվներ](/hy/blockchain/assets.md) և [Ֆինանսական ինստրումենտներ](/hy/blockchain/financial-instruments.md)։

## Էսքրոու {#escrow}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| [Ակտիվների ներկառուցված էսքրոու](/hy/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Լռելյայն |
| [Ակտիվների ընդհանուր արգելափակումներ](/hy/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Լռելյայն |
| [Պայմանական էսքրոու](/hy/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Լռելյայն |
| [Պայմանագրով կառավարվող արգելափակումներ](/hy/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Լռելյայն՝ պայմանագրից |

## Ֆինանսական գործիքներ {#financial-instruments}

Յուրաքանչյուր ընտանիքը բացատրված է [Ֆինանսական գործիքներ](/hy/blockchain/financial-instruments.md) էջում։

| Հրահանգ | Տարբերակներ | Հասանելիություն |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Լռելյայն |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Լռելյայն |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Լռելյայն |
| [`RwaInstructionBox`](/hy/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Կատարիչ |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Կատարիչ |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Կատարիչ |

## Խելացի պայմանագրեր {#smart-contracts}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Պահել պայմանագրի բայթկոդը, ապա՝ դրա մանիֆեստը։ | Լռելյայն |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Մեծ բայթկոդը վերբեռնել մաս առ մաս։ | Լռելյայն |
| `RemoveSmartContractBytes` | Հեռացնել չօգտագործվող բայթկոդը։ | Լռելյայն |
| `CommitContractDeployment` | Պահված կոդը տեղակայել պայմանագրի նոր կամ գոյություն ունեցող հասցեում։ | Լռելյայն |
| `ActivateContractInstance`, `DeactivateContractInstance` | Կոդը կապել պայմանագրի հասցեի հետ կամ կասեցնել այն։ | Լռելյայն |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Պայմանագիրը փոխանցել այլ սեփականատիրոջ։ | Լռելյայն |
| `SetContractParliamentDelegation` | Խորհրդարանին թույլ տալ թարմացնել կամ կասեցնել պայմանագիրը կամ դադարեցնել այդ թույլտվությունը։ | Լռելյայն |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Գրանցել տրիգեր կամ բազմաստորագրային առաջարկ, որն օգտագործում է իր կատարման պահին գործող կոդը։ | Ակտիվացում |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | Գրանցել կոդ և տրիգերներ C10 կատարման միջավայրի ծառայության համար։ | Ակտիվացում |

Տե՛ս [Խելացի պայմանագրեր](/hy/blockchain/smart-contracts.md)։

## Գաղտնի վերջնահաշվարկ և փոխանակումներ {#private-settlement-and-swaps}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| [Ատոմար գաղտնի վերջնահաշվարկ](/hy/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Լռելյայն, բայց հանգույցի հնարավորությունն անջատված է |
| Լրացմամբ վերջնահաշվարկի պուլեր | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Ակտիվացում |
| Գաղտնի փոխանակումներ | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Ակտիվացում |

## Գաղտնիություն և զրոյական գիտելիքի ապացույցներ {#privacy-and-zero-knowledge-proofs}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Ստուգել ապացույցը և պահել դրա գրառումը կամ հեռացնել հին գրառումները։ | Լռելյայն |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Կառավարել ստուգման բանալիները։ | Գենեզիս |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Ընտրել, թե ինչպես կարելի է ակտիվը պահել կոնֆիդենցիալ կերպով։ | Գենեզիս |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Անցկացնել զրոյական գիտելիքի ապացույցներով ընտրություն։ | Կատարիչ |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Կառավարել կոնֆիդենցիալ պարամետրերը։ | Կատարիչ |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Ապացույց ուղարկել գաղտնիության արձանագրությանը։ | Լռելյայն |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Հրապարակել արմատները և պլանավորել քաղաքականության կամ սահմանաչափերի փոփոխությունները։ | Լռելյայն |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Ստեղծել գաղտնիության արձանագրության սկզբնական վիճակը։ | Լռելյայն |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | Կառավարել zkACE քաղաքականությունները։ | Լռելյայն |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Կառավարել Bootle–Lantern թողարկողների քաղաքականությունները։ | Լռելյայն |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Կառավարել Vega թողարկողներին։ | Լռելյայն |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | Կառավարել zk-X.509 վստահության խարիսխները։ | Լռելյայն |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | Կառավարել zk-X.509 հավաստագրերի քաղաքականությունները։ | Լռելյայն |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | Կառավարել zk-X.509 հետկանչի ցանկերը։ | Լռելյայն |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Ապահովել Ironwood պուլի աշխատանքը։ | Ակտիվացում |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | Կառավարել [RAM-LFE](/hy/blockchain/ram-lfe.md) ծրագրերը։ | Լռելյայն |

Տե՛ս [Անանուն գործարքներ](/hy/blockchain/anonymous-transactions.md)։

## Ցանցի հանգույցներ, սթեյքինգ և միջնորդավճարներ {#peers-staking-and-fees}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Գրանցել կոմիտեի հանգույց՝ տիրապետման ապացույցով։ | Լռելյայն |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Կառավարել կոնսենսուսի բանալիները։ | Լռելյայն |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Որպես վալիդատոր միանալ հանրային գոտուն, աշխատել դրանում և դուրս գալ դրանից։ | Լռելյայն |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Դնել և հանել սթեյքը, ստանալ պարգևները։ | Լռելյայն |
| `SlashPublicLaneValidator` | Տուգանքով կրճատել վալիդատորի սթեյքը։ | Գենեզիս |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Կառավարել այլ հաշիվների փոխարեն միջնորդավճարներ վճարող ծրագիրը։ | Լռելյայն |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Կառավարել հովանավորի ծրագրի շահառուներին և միջոցները։ | Լռելյայն |

Տե՛ս [Սթեյքինգ](/hy/blockchain/staking.md) և [Տվյալների մասնավոր տարածքի միջնորդավճարների հովանավորում](/hy/get-started/private-dataspace-fee-sponsor.md)։

## Տվյալների տարածքներ {#dataspaces}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Գրանցել տվյալների մասնավոր տարածք և խարսխել դրա վիճակը։ | Լռելյայն |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Կառավարել լիազորությունների մանիֆեստները։ | Լռելյայն |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Ակտիվները տեղափոխել տվյալների տարածքների միջև մեկ ատոմար գործարքով (AMX)։ | Լռելյայն |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Կառավարել դոմենների հավանությունները։ | Կատարիչ |

Տե՛ս [SORA Nexus ծառայություններ](/hy/blockchain/sora-nexus-services.md)։

## Կառավարում և կատարման միջավայր {#governance-and-runtime}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Առաջարկել պայմանագրի պաշտպանված տեղակայում, կենսացիկլի փոփոխություն կամ արտակարգ կասեցում։ | Լռելյայն |
| `ProposeGlobalDataTriggerPermissionGovernance` | Առաջարկել տվյալների գլոբալ տրիգերի թույլտվության տրամադրում կամ հետկանչ։ | Լռելյայն |
| `ProposeRuntimeUpgradeProposal` | Առաջարկել կատարման միջավայրի փոփոխությունների փաթեթ։ | Լռելյայն |
| `ProposeEndorsedRuntimeUpgradeProposal` | Առաջարկել կատարման միջավայրի փոփոխությունների փաթեթ՝ վալիդատորների հավանություններով։ | Ակտիվացում |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | Առաջարկել SCCP-ի, SoraFS մատակարարի կամ վավերացման միջնորդավճարի փոփոխություններ։ | Լռելյայն |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Սկսել Խորհրդարանի ընթացակարգ և առաջ տանել այն։ | Լռելյայն |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Քվեարկել հանրաքվեում։ | Լռելյայն |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Տուգանքով կրճատել կամ վերադարձնել կառավարման գրավը։ | Լռելյայն |
| `RegisterCitizen`, `UnregisterCitizen` | Մտնել քաղաքացիների ռեեստր կամ դուրս գալ դրանից։ | Լռելյայն |
| `SubmitAgendaProposal` | Առաջարկ ներկայացնել Օրակարգի խորհրդին։ | Լռելյայն |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Անցկացնել Խորհրդարանի քվեարկություններ՝ անանուն քվեաթերթիկներով։ | Ակտիվացում |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Հավաստել կատարման միջավայրի փոփոխության աջակցությունը կամ սահմանափակել անսարք փոփոխությունը։ | Լռելյայն |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Կատարման միջավայրի փոփոխությունների ընթացքում պաշտպանել բաց պարտավորությունն ավարտող քայլերը։ | Ակտիվացում |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Վարել ցանցի կատարման միջավայրի պատմությունը։ | Ակտիվացում |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Կառավարել դուստր ցանցի կատարման միջավայրը։ | Ակտիվացում |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Պլանավորել կատարման միջավայրի մեկ կոնկրետ ակտիվացում։ | Ակտիվացում |

Տե՛ս [Կառավարում](/hy/blockchain/governance.md)։

## Կամուրջներ {#bridges}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Ուղարկել կամրջի ապացույց և գրանցել դրա անդորրագիրը։ | Լռելյայն |
| `InitializeSccpV1` | Կարգավորել SORA-ի միջշղթայական արձանագրությունը (SCCP)։ Այն անհրաժեշտ է SCCP-ի մյուս հրահանգներին։ | Գենեզիս |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | Ուղարկել SCCP հաղորդագրություններ և կատարել դրանց վերջնահաշվարկը։ | Լռելյայն |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | Թարմացնել SCCP թեթև կլիենտը կամ հաղորդել հակասող վերնագրերի մասին։ | Լռելյայն |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Հաղորդել SCCP-ի կեղծված հաղորդագրությունների մասին։ | Լռելյայն |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | Արագ դադարեցնել SCCP երթուղու աշխատանքը։ | Լռելյայն |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Ֆինանսավորել երթուղու համադրումը կամ ապացուցել բանալու փոխարինումը։ | Ակտիվացում |

## Soracloud {#soracloud}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Տեղակայել և թարմացնել ծառայություններ։ | Լռելյայն |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Կառավարել ծառայության կազմաձևումը, գաղտնիքները և վիճակը։ | Լռելյայն |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Գրանցել ծառայության կատարումը և օգտագործումը։ | Լռելյայն |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Կառավարել Inrou սերվերները և կրկնօրինակները։ | Լռելյայն |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Գործարկել գործակալներ։ | Լռելյայն |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Կառավարել գործակալների ծախսերը և հաղորդագրությունները։ | Լռելյայն |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Հետևել ուսուցման առաջադրանքներին։ | Լռելյայն |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Կառավարել մոդելները և դրանց կշիռները։ | Լռելյայն |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Համատեղ օգտագործել տեղադրված մոդելի վարձակալությունը։ | Լռելյայն |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Հաշվարկներ կատարել գաղտնագրված տվյալների վրա։ | Լռելյայն |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Կարգավորված փոստարկղ։ | Փակ |

## SoraFS {#sorafs}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Կառավարել ամրացված բովանդակությունը։ | Լռելյայն |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Կարգավորել պահոցի մատակարարին։ | Լռելյայն |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | Առաջարկել SoraFS-ի լիազորող հաշիվների փոփոխություններ։ | Ակտիվացում |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Հայտարարագրել և վիճարկել պահոցի տարողությունը։ | Լռելյայն |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Կառավարել կրկնօրինակման պատվերները։ | Լռելյայն |
| `SetPricingSchedule`, `UpsertProviderCredit` | Սահմանել գները և մատակարարի կրեդիտը։ | Լռելյայն |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Առևտուր անել պահոցի տարողությամբ պատվերների ցուցակի միջոցով։ | Լռելյայն |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Կառավարել մատակարարների պահուստները և վարձավճարը։ | Լռելյայն |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Վերականգնել պահված տվյալները։ | Լռելյայն |
| `ApplySorafsRepairV1` | Ընտրել վերականգնման սահմանումները և սկսել SoraFS-ի վերականգնումը՝ մեկ անգամ յուրաքանչյուր ցանցի համար։ | Ակտիվացում |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Գրանցել պահպանման ապացույցների արդյունքները։ | Լռելյայն |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | Կառավարել PoP վկայականները։ | Լռելյայն |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Գրանցել մատակարարի հեղինակության տվյալները։ | Լռելյայն |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Վարել մոդերացիայի գործերը։ | Լռելյայն |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Կառավարել հոսքի թոքենների և թողարկումների լիազորող հաշիվները։ | Լռելյայն |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Մատակարարի սեփականություն, թողարկման մանիֆեստի և տոպոլոգիայի լիազորող հաշիվներ։ | Փակ |

## Բովանդակություն, SoraDNS և Musubi փաթեթներ {#content-soradns-and-musubi-packages}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Հրապարակել բովանդակության փաթեթ կամ դուրս բերել այն գործածությունից։ | Գենեզիս կամ ավելի ուշ, երբ կառավարումն ակտիվացնի բովանդակության հրապարակումը |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | Կառավարել SoraDNS ռեզոլվերների գրացուցակը։ | Գենեզիս |
| `SubmitDirectoryDraft` | Ուղարկել SoraDNS գրացուցակի սևագիր։ | Կատարիչ |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | Հրապարակել [Musubi](/hy/guide/tutorials/musubi.md) փաթեթ։ | Լռելյայն |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Սպասարկել փաթեթները և ռեեստրը։ | Կատարիչ |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Կառավարել փաթեթները սպասարկողների կազմը։ | Կատարիչ |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Կառավարել փաթեթների գլոբալ այլանունները։ | Կատարիչ |

## Զանգեր, VPN, խաղեր, օրակուլներ և անցանց փող {#calls-vpn-games-oracles-and-offline-money}

| Հրահանգներ | Նպատակ | Հասանելիություն |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | Անցկացնել [Kaigi](/hy/guide/tutorials/kaigi.md) զանգեր։ | Լռելյայն |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Կառավարել Kaigi վերահաղորդիչները։ | Լռելյայն |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Օգտագործել մեդիայի առանձին բանալիներ յուրաքանչյուր անդամի համար և վճարովի զանգեր։ | Ակտիվացում |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | Վճարել [VPN](/hy/guide/security/vpn.md)-ի վարձակալության համար։ | Լռելյայն |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Ստուգել ծրագրի կատարման ապացույցները։ | Լռելյայն |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Անցկացնել խաղային աշխատաշրջան և կատարել դրա խաղադրույքների վերջնահաշվարկը։ | Լռելյայն |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Գրանցել Stock վերարտադրման աշխատաշրջանի հսկիչ կետերը և կատարել դրա վերջնահաշվարկը։ | Ակտիվացում |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Խաղը բաժանել մի քանի մատյանի միջև և միավորները տեղափոխել դրանց միջև։ | Ակտիվացում |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Վարել օրակուլների տվյալների հոսքերը։ | Կատարիչ |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Կապել սոցիալական ցանցերի հաշիվները և պարգևներ ուղարկել դրանց։ | Կատարիչ |
| `KagemushaWalletLedgerV1` | Լիցքավորել KAGEMUSHA անցանց փողը և հետ փոխարկել այն։ | Լռելյայն |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | Հետ փոխարկել KAGEMUSHA փողը Spartan ապացույցներով։ | Ակտիվացում |

Հանգույցի համար որոշիչ սխեման և այն ստանալու հրամանը տե՛ս [Տվյալների մոդելի սխեմա](./data-model-schema.md) էջում։

::: details Դիագրամ՝ հիմնական հրահանգների ընտանիքներ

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
