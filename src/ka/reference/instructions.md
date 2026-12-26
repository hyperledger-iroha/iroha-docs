---
translation_locale: ka
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha-ს სპეციალური ინსტრუქციები {#iroha-special-instructions}

Iroha-ს სპეციალური ინსტრუქცია (ISI) ტიპიზებული ბრძანებაა, რომელიც რეესტრის მდგომარეობას ცვლის. ამ გვერდზე ჩამოთვლილია მონაცემთა მოდელში ჩაშენებული ყველა ინსტრუქცია, რომ SDK-ში გამოსაყენებელი ზუსტი სახელი იპოვოთ. მაგალითები და რჩევები მოცემულია გვერდზე [ინსტრუქციები](/ka/blockchain/instructions.md).

## ხელმისაწვდომობა {#availability}

ინსტრუქცია შეიძლება მონაცემთა მოდელში იყოს, მაგრამ ყველა ქსელში გამოსაყენებელი არ იყოს. ქვემოთ მოცემული ცხრილები ნაგულისხმევი შემსრულებლისთვის ამ მნიშვნელობებს იყენებს:

| ხელმისაწვდომობა | მნიშვნელობა |
| --- | --- |
| ნაგულისხმევი | ინსტრუქციას ნებისმიერი ქსელი იღებს, თუ საჭირო [უფლებები](/ka/reference/permissions.md) არსებობს. |
| გენეზისი | ქსელი ინსტრუქციას მხოლოდ გენეზისის ბლოკში იღებს. |
| აქტივაცია | ქსელი ინსტრუქციას უარყოფს, სანამ მმართველობით დამტკიცებული ცვლილებების ნაკრები მის ფუნქციას არ გაააქტიურებს. |
| შემსრულებელი | ნაგულისხმევი შემსრულებელი ინსტრუქციას უარყოფს. ქსელმა უნდა დააყენოს შემსრულებელი, რომელიც მას უშვებს. |
| დახურული | მონაცემთა მოდელს ინსტრუქციის დეკოდირება შეუძლია, მაგრამ მას ვერცერთი ქსელი ვერ შეასრულებს. |

## ძირითადი ინსტრუქციები {#core-instructions}

ისეთი კონტეინერები, როგორიცაა `RegisterBox`, ერთ ოპერაციას რამდენიმე ტიპის ობიექტისთვის აერთიანებს. ყველა მათგანი ნაგულისხმევად ხელმისაწვდომია.

| ინსტრუქცია | ვარიანტები |
| --- | --- |
| [`RegisterBox`](/ka/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/ka/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/ka/blockchain/instructions.md#mint-burn) | `Asset`-ის რაოდენობა, `TriggerRepetitions` |
| [`BurnBox`](/ka/blockchain/instructions.md#mint-burn) | `Asset`-ის რაოდენობა, `TriggerRepetitions` |
| [`TransferBox`](/ka/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, `Asset`-ის რაოდენობა, `Nft` |
| [`TransferAssetBatch`](/ka/blockchain/instructions.md#transfer) | აქტივების რამდენიმე გადარიცხვა ერთ ინსტრუქციაში |
| [`SetKeyValueBox`](/ka/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` ობიექტების მეტამონაცემები |
| [`RemoveKeyValueBox`](/ka/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger` ობიექტების მეტამონაცემები |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | აქტივის ერთი ბალანსის მეტამონაცემები |
| [`GrantBox`](/ka/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/ka/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/ka/blockchain/instructions.md#setparameter) | ჯაჭვის პარამეტრის განახლება |
| [`ExecuteTrigger`](/ka/blockchain/instructions.md#executetrigger) | ტრიგერის შესრულება |
| [`Upgrade`](/ka/blockchain/instructions.md#other-instructions) | შემსრულებლის განახლება |
| [`Log`](/ka/blockchain/instructions.md#other-instructions) | შემსრულებლის ჟურნალის ჩანაწერი |
| [`CustomInstruction`](/ka/blockchain/instructions.md#other-instructions) | JSON შიგთავსი, რომელსაც შემსრულებელი განსაზღვრავს. ნაგულისხმევი შემსრულებელი მხოლოდ მრავალხელმოწერიანი ანგარიშების შიგთავსს იღებს. |
| `Keepalive` | ითხოვს ბლოკს, რომელიც მმართველობის ან ხიდის უკვე ვადამოსულ სამუშაოს შეასრულებს |

ზოგადი შიგთავსი `Register<Domain>` გენეზისის ბლოკისთვისაა დარეზერვებული. გენეზისის შემდეგ დომენები `EnsureAlias`-ით შექმენით.

ინსტრუქციების რეგისტრში `InvalidInstruction`-იც ჩანს. ეს შემავსებელია, რომელიც აღნიშნავს ინსტრუქციას, რომლის დეკოდირებაც კვანძმა ვერ შეძლო. არასოდეს გაგზავნოთ ის.

## ანგარიშები და ფსევდონიმები {#accounts-and-aliases}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `EnsureAlias` | დომენის, მონაცემთა სივრცის ფსევდონიმის ან ანგარიშის ფსევდონიმის შექმნა ან გამოსწორება. | ნაგულისხმევი |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | ფსევდონიმის იჯარის განახლება ხელით ან ავტომატურად. | ნაგულისხმევი |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | ფსევდონიმის სხვა ანგარიშზე მიმართვა ან ანგარიშის მთავარი ფსევდონიმის არჩევა. | ნაგულისხმევი |
| `SetAssetDefinitionAlias`, `SetContractAlias` | ფსევდონიმის მიბმა აქტივის განსაზღვრებაზე ან კონტრაქტზე. | ნაგულისხმევი |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | მრავალხელმოწერიანი ანგარიშის წევრების ან კვორუმის შეცვლა. | ნაგულისხმევი |
| `ReplaceAccountController` | ანგარიშის მაკონტროლებელი გასაღების ან მრავალხელმოწერიანი პოლიტიკის ჩანაცვლება. | ნაგულისხმევი |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | მეურვეების არჩევა, რომლებსაც ანგარიშის აღდგენა შეუძლიათ. | ნაგულისხმევი |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | ანგარიშის ერთი აღდგენის ჩატარება. | ნაგულისხმევი |
| `SetAccountSigningKeyV1` | ჯაჭვის გარეთ ხელმოწერის გასაღების დაყენება ან გაუქმება. | აქტივაცია |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | ანგარიშზე მიმართული კონფიდენციალური იდენტიფიკატორების მართვა, მაგალითად ელფოსტის მისამართის. | ნაგულისხმევი |

იხილეთ [ანგარიშები](/ka/blockchain/accounts.md) და [დომენები](/ka/blockchain/domains.md).

## აქტივები {#assets}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | აქტივის იმ განსაზღვრების რეგისტრაცია, რომელსაც უშუალოდ მონაცემთა სივრცე ფლობს. | ნაგულისხმევი |
| `SetAssetTransferAvailability` | ერთი ანგარიშის შემომავალი და გამავალი გადარიცხვების ჩართვა ან გამორთვა. | ნაგულისხმევი |
| `SetAssetTransferBlacklist` | ერთი ანგარიშიდან გამავალი გადარიცხვების დაბლოკვა ან დაშვება. | ნაგულისხმევი |
| `SetAssetTransferControl` | გამავალი გადარიცხვების დღიური, კვირეული და თვიური ლიმიტების დაყენება. | ნაგულისხმევი |
| `SetAssetHoldingLimit` | ერთი ანგარიშის მაქსიმალური ბალანსის დაყენება. | ნაგულისხმევი |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | აქტივის გამოშვება ერთ ადამიანზე ერთი დღიური ლიმიტით. | ნაგულისხმევი |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | ერთი პოლიტიკის გამოყენება ერთი და იმავე ადამიანის ყველა ანგარიშზე. | ნაგულისხმევი |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | მოთხოვნა, რომ აქტივის ყოველი მფლობელი კლასიფიცირებული იყოს. | ნაგულისხმევი |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | საფულეების ფინანსურ დაწესებულებებთან დაკავშირება და თანხის დაკავშირებულ დაწესებულებაში გადატანა. | ნაგულისხმევი |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | ტრანზაქციის შეწყვეტა, თუ დაწესებულების ჩანაწერი არ ემთხვევა. | ნაგულისხმევი |
| `InitializeAssetEscrowReadScopeV1` | აქტივის მომზადება, რომ მისმა მფლობელმა მისი ყველა ესქროუს სია მიიღოს. | ნაგულისხმევი |

იხილეთ [აქტივები](/ka/blockchain/assets.md) და [ფინანსური ინსტრუმენტები](/ka/blockchain/financial-instruments.md).

## ესქროუ {#escrow}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| [აქტივების ჩაშენებული ესქროუ](/ka/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | ნაგულისხმევი |
| [აქტივების ზოგადი ჩაკეტვები](/ka/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | ნაგულისხმევი |
| [პირობითი ესქროუ](/ka/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | ნაგულისხმევი |
| [კონტრაქტის კონტროლქვეშ მყოფი ჩაკეტვები](/ka/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | ნაგულისხმევი, კონტრაქტიდან |

## ფინანსური ინსტრუმენტები {#financial-instruments}

თითოეული ჯგუფი აღწერილია გვერდზე [ფინანსური ინსტრუმენტები](/ka/blockchain/financial-instruments.md).

| ინსტრუქცია | ვარიანტები | ხელმისაწვდომობა |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | ნაგულისხმევი |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | ნაგულისხმევი |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | ნაგულისხმევი |
| [`RwaInstructionBox`](/ka/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | შემსრულებელი |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | შემსრულებელი |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | შემსრულებელი |

## სმარტ-კონტრაქტები {#smart-contracts}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | კონტრაქტის ბაიტკოდის, შემდეგ კი მისი მანიფესტის შენახვა. | ნაგულისხმევი |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | დიდი ბაიტკოდის ნაწილ-ნაწილ ატვირთვა. | ნაგულისხმევი |
| `RemoveSmartContractBytes` | გამოუყენებელი ბაიტკოდის წაშლა. | ნაგულისხმევი |
| `CommitContractDeployment` | შენახული კოდის განთავსება კონტრაქტის ახალ ან არსებულ მისამართზე. | ნაგულისხმევი |
| `ActivateContractInstance`, `DeactivateContractInstance` | კოდის მიბმა კონტრაქტის მისამართზე ან მისი შეჩერება. | ნაგულისხმევი |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | კონტრაქტის სხვა მფლობელისთვის გადაცემა. | ნაგულისხმევი |
| `SetContractParliamentDelegation` | პარლამენტისთვის კონტრაქტის განახლების ან შეჩერების ნების დართვა ან ამ ნების გაუქმება. | ნაგულისხმევი |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | ტრიგერის ან მრავალხელმოწერიანი წინადადების რეგისტრაცია, რომელიც შესრულების მომენტში აქტიურ კოდს იყენებს. | აქტივაცია |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | კოდისა და ტრიგერების რეგისტრაცია შესრულების გარემოს C10 სერვისისთვის. | აქტივაცია |

იხილეთ [სმარტ-კონტრაქტები](/ka/blockchain/smart-contracts.md).

## კონფიდენციალური ანგარიშსწორება და გაცვლები {#private-settlement-and-swaps}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| [ატომური კონფიდენციალური ანგარიშსწორება](/ka/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | ნაგულისხმევი, მაგრამ კვანძის ფუნქცია გამორთულია |
| ანგარიშსწორების პულები შევსებით (padding) | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | აქტივაცია |
| კონფიდენციალური გაცვლები | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | აქტივაცია |

## კონფიდენციალურობა და ნულოვანი ცოდნის მტკიცებულებები {#privacy-and-zero-knowledge-proofs}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | მტკიცებულების შემოწმება და მისი ჩანაწერის შენახვა ან ძველი ჩანაწერების წაშლა. | ნაგულისხმევი |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | ვერიფიკაციის გასაღებების მართვა. | გენეზისი |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | არჩევა, როგორ შეიძლება აქტივის კონფიდენციალურად ფლობა. | გენეზისი |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | არჩევნების ჩატარება ნულოვანი ცოდნის მტკიცებულებებით. | შემსრულებელი |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | კონფიდენციალური პარამეტრების მართვა. | შემსრულებელი |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | მტკიცებულების გაგზავნა კონფიდენციალურობის პროტოკოლისთვის. | ნაგულისხმევი |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | ფესვების გამოქვეყნება და პოლიტიკის ან ლიმიტების ცვლილების დაგეგმვა. | ნაგულისხმევი |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | კონფიდენციალურობის პროტოკოლის საწყისი მდგომარეობის შექმნა. | ნაგულისხმევი |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | zkACE პოლიტიკების მართვა. | ნაგულისხმევი |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern ემიტენტის პოლიტიკების მართვა. | ნაგულისხმევი |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Vega ემიტენტების მართვა. | ნაგულისხმევი |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 ნდობის საყრდენების მართვა. | ნაგულისხმევი |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 სერტიფიკატების პოლიტიკების მართვა. | ნაგულისხმევი |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | გაუქმებული zk-X.509 სერტიფიკატების სიების მართვა. | ნაგულისხმევი |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood პულის მუშაობა. | აქტივაცია |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | [RAM-LFE](/ka/blockchain/ram-lfe.md) პროგრამების მართვა. | ნაგულისხმევი |

იხილეთ [ანონიმური ტრანზაქციები](/ka/blockchain/anonymous-transactions.md).

## კვანძები, სტეიკინგი და საკომისიოები {#peers-staking-and-fees}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | კომიტეტის კვანძის რეგისტრაცია ფლობის მტკიცებულებით. | ნაგულისხმევი |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | კონსენსუსის გასაღებების მართვა. | ნაგულისხმევი |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | საჯარო ზოლში ვალიდატორად გაწევრიანება, მუშაობა და მისი დატოვება. | ნაგულისხმევი |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | სტეიკის დადება და გამოტანა, ჯილდოების მიღება. | ნაგულისხმევი |
| `SlashPublicLaneValidator` | ვალიდატორის სტეიკის ჩამოჭრა. | გენეზისი |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | იმ პროგრამის მართვა, რომელიც საკომისიოს სხვა ანგარიშების ნაცვლად იხდის. | ნაგულისხმევი |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | სპონსორობის პროგრამის ბენეფიციარებისა და თანხების მართვა. | ნაგულისხმევი |

იხილეთ [სტეიკინგი](/ka/blockchain/staking.md) და [კერძო მონაცემთა სივრცის საკომისიოს სპონსორი](/ka/get-started/private-dataspace-fee-sponsor.md).

## მონაცემთა სივრცეები {#dataspaces}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | კერძო მონაცემთა სივრცის რეგისტრაცია და მისი მდგომარეობის დამაგრება. | ნაგულისხმევი |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | შესაძლებლობების მანიფესტების მართვა. | ნაგულისხმევი |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | აქტივების გადატანა მონაცემთა სივრცეებს შორის ერთი ატომური ტრანზაქციით (AMX). | ნაგულისხმევი |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | დომენის მხარდაჭერის დადასტურებების მართვა. | შემსრულებელი |

იხილეთ [SORA Nexus-ის სერვისები](/ka/blockchain/sora-nexus-services.md).

## მმართველობა და შესრულების გარემო {#governance-and-runtime}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | დაცული კონტრაქტის განთავსების, სასიცოცხლო ციკლის ცვლილების ან საგანგებო შეჩერების შეთავაზება. | ნაგულისხმევი |
| `ProposeGlobalDataTriggerPermissionGovernance` | მონაცემთა ტრიგერის გლობალური უფლების მინიჭების ან ჩამორთმევის შეთავაზება. | ნაგულისხმევი |
| `ProposeRuntimeUpgradeProposal` | შესრულების გარემოს ცვლილებების ნაკრების შეთავაზება. | ნაგულისხმევი |
| `ProposeEndorsedRuntimeUpgradeProposal` | შესრულების გარემოს ცვლილებების ნაკრების შეთავაზება ვალიდატორების მხარდაჭერით. | აქტივაცია |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | SCCP-ის, SoraFS პროვაიდერის ან ვალიდაციის საკომისიოს ცვლილებების შეთავაზება. | ნაგულისხმევი |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | პარლამენტის პროცედურის დაწყება და შემდეგ ეტაპზე გადაყვანა. | ნაგულისხმევი |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | რეფერენდუმში ხმის მიცემა. | ნაგულისხმევი |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | მმართველობის გირაოს ჩამოჭრა ან დაბრუნება. | ნაგულისხმევი |
| `RegisterCitizen`, `UnregisterCitizen` | მოქალაქეთა სიაში ჩაწერა ან სიიდან გასვლა. | ნაგულისხმევი |
| `SubmitAgendaProposal` | დღის წესრიგის საბჭოსთვის წინადადების წარდგენა. | ნაგულისხმევი |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | პარლამენტის კენჭისყრების ჩატარება ანონიმური ბიულეტენებით. | აქტივაცია |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | შესრულების გარემოს ცვლილების მხარდაჭერის დამოწმება ან გაუმართავი ცვლილების შეზღუდვა. | ნაგულისხმევი |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | შესრულების გარემოს ცვლილებებისას იმ ნაბიჯების დაცვა, რომლებიც ღია ვალდებულებას ასრულებს. | აქტივაცია |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | ქსელის შესრულების გარემოს ისტორიის წარმოება. | აქტივაცია |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | შვილობილი ქსელის შესრულების გარემოს ადმინისტრირება. | აქტივაცია |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | შესრულების გარემოს ერთი კონკრეტული აქტივაციის დაგეგმვა. | აქტივაცია |

იხილეთ [მმართველობა](/ka/blockchain/governance.md).

## ხიდები {#bridges}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | ხიდის მტკიცებულების გაგზავნა და მისი ქვითრის ჩაწერა. | ნაგულისხმევი |
| `InitializeSccpV1` | SORA-ს ჯაჭვთაშორისი პროტოკოლის (SCCP) დაყენება. ის SCCP-ის სხვა ინსტრუქციებს სჭირდება. | გენეზისი |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | SCCP შეტყობინებების გაგზავნა და ანგარიშსწორება. | ნაგულისხმევი |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | SCCP-ის მსუბუქი კლიენტის განახლება ან ურთიერთსაწინააღმდეგო სათაურების შესახებ ინფორმაციის წარდგენა. | ნაგულისხმევი |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | გაყალბებული SCCP შეტყობინებების შესახებ ინფორმაციის წარდგენა. | ნაგულისხმევი |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | SCCP მარშრუტის სწრაფად შეჩერება. | ნაგულისხმევი |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | მარშრუტის შეჯერების დაფინანსება ან გასაღების როტაციის დამტკიცება. | აქტივაცია |

## Soracloud {#soracloud}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | სერვისების განთავსება და განახლება. | ნაგულისხმევი |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | სერვისის კონფიგურაციის, საიდუმლო მონაცემებისა და მდგომარეობის მართვა. | ნაგულისხმევი |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | სერვისის შესრულებისა და მოხმარების აღრიცხვა. | ნაგულისხმევი |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Inrou ჰოსტებისა და რეპლიკების მართვა. | ნაგულისხმევი |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | აგენტების გაშვება. | ნაგულისხმევი |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | აგენტების ხარჯებისა და შეტყობინებების მართვა. | ნაგულისხმევი |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | მოდელის გაწვრთნის ამოცანების აღრიცხვა. | ნაგულისხმევი |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | მოდელებისა და წონების მართვა. | ნაგულისხმევი |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | განთავსებული მოდელის იჯარის გაზიარება. | ნაგულისხმევი |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | გამოთვლები დაშიფრულ მონაცემებზე. | ნაგულისხმევი |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | დალაგებული საფოსტო ყუთი. | დახურული |

## SoraFS {#sorafs}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | დამაგრებული შიგთავსის მართვა. | ნაგულისხმევი |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | საცავის პროვაიდერის დაყენება. | ნაგულისხმევი |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | SoraFS-ის უფლებამოსილი ანგარიშების ცვლილებების შეთავაზება. | აქტივაცია |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | საცავის ტევადობის გამოცხადება და გასაჩივრება. | ნაგულისხმევი |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | რეპლიკაციის დავალებების მართვა. | ნაგულისხმევი |
| `SetPricingSchedule`, `UpsertProviderCredit` | ფასებისა და პროვაიდერის კრედიტის დაყენება. | ნაგულისხმევი |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | საცავით ვაჭრობა ორდერების წიგნში. | ნაგულისხმევი |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | პროვაიდერის რეზერვებისა და იჯარის საფასურის მართვა. | ნაგულისხმევი |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | შენახული მონაცემების აღდგენა. | ნაგულისხმევი |
| `ApplySorafsRepairV1` | აღდგენის განსაზღვრებების არჩევა და SoraFS-ის აღდგენის დაწყება, თითო ქსელში ერთხელ. | აქტივაცია |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | შენახვის მტკიცებულებების შედეგების აღრიცხვა. | ნაგულისხმევი |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | PoP მოწმობების მართვა. | ნაგულისხმევი |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | პროვაიდერის რეპუტაციის აღრიცხვა. | ნაგულისხმევი |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | მოდერაციის საქმეების წარმოება. | ნაგულისხმევი |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | ნაკადის ტოკენებისა და ვერსიების უფლებამოსილი ანგარიშების მართვა. | ნაგულისხმევი |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | პროვაიდერის მფლობელობა, ვერსიის მანიფესტისა და ტოპოლოგიის უფლებამოსილი ანგარიშები. | დახურული |

## შიგთავსი, SoraDNS და Musubi პაკეტები {#content-soradns-and-musubi-packages}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | შიგთავსის ნაკრების გამოქვეყნება ან ხმარებიდან ამოღება. | გენეზისი ან მოგვიანებით, როცა მმართველობა შიგთავსის გამოქვეყნებას გაააქტიურებს |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | SoraDNS რეზოლვერების დირექტორიის მართვა. | გენეზისი |
| `SubmitDirectoryDraft` | SoraDNS დირექტორიის მონახაზის წარდგენა. | შემსრულებელი |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | [Musubi](/ka/guide/tutorials/musubi.md) პაკეტის გამოქვეყნება. | ნაგულისხმევი |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | პაკეტებისა და მათი რეგისტრის მოვლა. | შემსრულებელი |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | პაკეტის მომვლელების მართვა. | შემსრულებელი |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | პაკეტების გლობალური ფსევდონიმების მართვა. | შემსრულებელი |

## ზარები, VPN, თამაშები, ორაკულები და ოფლაინ ფული {#calls-vpn-games-oracles-and-offline-money}

| ინსტრუქციები | დანიშნულება | ხელმისაწვდომობა |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | [Kaigi](/ka/guide/tutorials/kaigi.md) ზარების წარმართვა. | ნაგულისხმევი |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Kaigi რელეების მართვა. | ნაგულისხმევი |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | თითოეული წევრის ცალკე მედიაგასაღებისა და ფასიანი ზარების გამოყენება. | აქტივაცია |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | [VPN](/ka/guide/security/vpn.md) იჯარის საფასურის გადახდა. | ნაგულისხმევი |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | პროგრამის შესრულების მტკიცებულებების შემოწმება. | ნაგულისხმევი |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | თამაშის სესიის ჩატარება და მისი ფსონების ანგარიშსწორება. | ნაგულისხმევი |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Stock-ის ხელახლა შესრულების სესიის საკონტროლო წერტილის დაფიქსირება და ანგარიშსწორება. | აქტივაცია |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | თამაშის რეესტრებს შორის გაყოფა და მათ შორის ერთეულების გადატანა. | აქტივაცია |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | ორაკულების მონაცემთა ნაკადების წარმოება. | შემსრულებელი |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | სოციალური ქსელების ანგარიშების მიბმა და მათთვის ჯილდოების გაგზავნა. | შემსრულებელი |
| `KagemushaWalletLedgerV1` | KAGEMUSHA-ს ოფლაინ ფულის შევსება და გამოსყიდვა. | ნაგულისხმევი |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | KAGEMUSHA-ს ფულის გამოსყიდვა Spartan მტკიცებულებებით. | აქტივაცია |

კვანძისთვის ავტორიტეტული სქემა და მისი მიღების ბრძანება მოცემულია გვერდზე [მონაცემთა მოდელის სქემა](./data-model-schema.md).

::: details დიაგრამა: ინსტრუქციების ძირითადი ოჯახები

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
