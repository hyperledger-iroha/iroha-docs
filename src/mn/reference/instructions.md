---
translation_locale: mn
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha-ийн тусгай заавар {#iroha-special-instructions}

Iroha-ийн тусгай заавар (ISI) бол бүртгэлийн төлөвийг өөрчилдөг төрөлжсөн команд юм. Энэ хуудсанд өгөгдлийн загварт суурилагдсан бүх зааврыг жагсаасан тул SDK-д ашиглах яг нэрийг нь эндээс олж болно. Жишээ, зөвлөмжийг [Заавар](/mn/blockchain/instructions.md) хуудаснаас үзнэ үү.

## Ашиглах боломж {#availability}

Заавар өгөгдлийн загварт байгаа ч бүх сүлжээнд ашиглах боломжгүй байж болно. Доорх хүснэгтүүдэд анхдагч гүйцэтгэгчтэй үеийн дараах утгуудыг хэрэглэнэ:

| Ашиглах боломж | Утга учир |
| --- | --- |
| Анхдагч | Аль ч сүлжээ зааврыг [зөвшөөрлийн](/mn/reference/permissions.md) дагуу хүлээн авна. |
| Генезис | Сүлжээ зааврыг зөвхөн генезис блокт хүлээн авна. |
| Идэвхжүүлэлт | Засаглалаар баталсан өөрчлөлтийн багц тухайн боломжийг идэвхжүүлэх хүртэл сүлжээ зааврыг татгалзана. |
| Гүйцэтгэгч | Анхдагч гүйцэтгэгч зааврыг татгалзана. Сүлжээ үүнийг хүлээн авдаг гүйцэтгэгч суулгах ёстой. |
| Хаалттай | Өгөгдлийн загвар зааврыг декодолж чадах ч ямар ч сүлжээ ажиллуулж чадахгүй. |

## Үндсэн заавар {#core-instructions}

`RegisterBox` зэрэг нэгтгэсэн төрлүүд нэг үйлдлийг хэд хэдэн төрлийн объектоор бүлэглэдэг. Эдгээр нь бүгд анхдагчаар ашиглагдах боломжтой.

| Заавар | Хувилбарууд |
| --- | --- |
| [`RegisterBox`](/mn/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/mn/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/mn/blockchain/instructions.md#mint-burn) | `Asset` тоо хэмжээ, `TriggerRepetitions` |
| [`BurnBox`](/mn/blockchain/instructions.md#mint-burn) | `Asset` тоо хэмжээ, `TriggerRepetitions` |
| [`TransferBox`](/mn/blockchain/instructions.md#transfer) | `Domain`, `AssetDefinition`, `Asset` тоо хэмжээ, `Nft` |
| [`TransferAssetBatch`](/mn/blockchain/instructions.md#transfer) | нэг зааварт хөрөнгийн хэд хэдэн шилжүүлэг |
| [`SetKeyValueBox`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger`-ийн метадата |
| [`RemoveKeyValueBox`](/mn/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`, `Account`, `AssetDefinition`, `Nft`, `Trigger`-ийн метадата |
| `SetAssetKeyValue`, `RemoveAssetKeyValue` | хөрөнгийн нэг үлдэгдлийн метадата |
| [`GrantBox`](/mn/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/mn/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/mn/blockchain/instructions.md#setparameter) | гинжний параметрийн шинэчлэл |
| [`ExecuteTrigger`](/mn/blockchain/instructions.md#executetrigger) | триггерийн гүйцэтгэл |
| [`Upgrade`](/mn/blockchain/instructions.md#other-instructions) | гүйцэтгэгчийн шинэчлэл |
| [`Log`](/mn/blockchain/instructions.md#other-instructions) | гүйцэтгэгчийн логийн бичлэг |
| [`CustomInstruction`](/mn/blockchain/instructions.md#other-instructions) | Гүйцэтгэгчийн тодорхойлсон JSON агуулга. Анхдагч гүйцэтгэгч зөвхөн олон гарын үсгийн агуулгыг хүлээн авна. |
| `Keepalive` | хугацаа нь аль хэдийн болсон засаглал эсвэл гүүрний ажлыг хэрэгжүүлэх блок гаргахыг хүсэх |

Ерөнхий `Register<Domain>` агуулгыг генезис блокт зориулан нөөцөлсөн. Генезисээс хойш домэйныг `EnsureAlias`-аар үүсгэнэ үү.

Бүртгэлийн жагсаалтад `InvalidInstruction` мөн байдаг. Энэ нь зангилаа декодолж чадаагүй зааврыг орлох тэмдэглэгээ юм. Үүнийг хэзээ ч бүү илгээ.

## Данс ба алиас {#accounts-and-aliases}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `EnsureAlias` | Домэйн, өгөгдлийн орон зайн алиас эсвэл дансны алиасыг үүсгэх, засах. | Анхдагч |
| `RenewAliasLease`, `ConfigureAliasAutoRenew` | Алиасын түрээсийг гараар эсвэл автоматаар сунгах. | Анхдагч |
| `RebindAccountAlias`, `CompareAndSetPrimaryAccountAlias` | Алиасыг өөр данс руу заах, эсвэл дансны үндсэн алиасыг сонгох. | Анхдагч |
| `SetAssetDefinitionAlias`, `SetContractAlias` | Алиасыг хөрөнгийн тодорхойлолт эсвэл гэрээтэй холбох. | Анхдагч |
| `AddSignatory`, `RemoveSignatory`, `SetAccountQuorum` | Олон гарын үсэгтэй дансны гишүүд эсвэл кворумыг өөрчлөх. | Анхдагч |
| `ReplaceAccountController` | Дансыг удирддаг түлхүүр эсвэл олон гарын үсгийн бодлогыг солих. | Анхдагч |
| `SetAccountRecoveryPolicy`, `ClearAccountRecoveryPolicy` | Дансыг сэргээж чадах хамгаалагчдыг сонгох. | Анхдагч |
| `ProposeAccountRecovery`, `ApproveAccountRecovery`, `CancelAccountRecovery`, `FinalizeAccountRecovery` | Дансны нэг сэргээлтийг явуулах. | Анхдагч |
| `SetAccountSigningKeyV1` | Гинжээс гадуурх гарын үсгийн түлхүүр суулгах эсвэл хүчингүй болгох. | Идэвхжүүлэлт |
| `RegisterIdentifierPolicy`, `ActivateIdentifierPolicy`, `ClaimIdentifier`, `RevokeIdentifier` | Данс руу заадаг имэйл хаяг зэрэг нууц танигчийг удирдах. | Анхдагч |

[Данс](/mn/blockchain/accounts.md) болон [Домэйн](/mn/blockchain/domains.md) хуудсыг үзнэ үү.

## Хөрөнгө {#assets}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | Өгөгдлийн орон зай шууд эзэмшдэг хөрөнгийн тодорхойлолтыг бүртгэх. | Анхдагч |
| `SetAssetTransferAvailability` | Нэг дансны орох, гарах шилжүүлгийг нээх эсвэл хаах. | Анхдагч |
| `SetAssetTransferBlacklist` | Нэг данснаас гарах шилжүүлгийг хориглох эсвэл зөвшөөрөх. | Анхдагч |
| `SetAssetTransferControl` | Гарах шилжүүлгийн өдөр, долоо хоног, сарын хязгаар тогтоох. | Анхдагч |
| `SetAssetHoldingLimit` | Нэг дансны эзэмшиж болох хамгийн их үлдэгдлийг тогтоох. | Анхдагч |
| `ActivateRetailDailyLimitV1`, `BindRetailIdentityV1`, `RetailMonetaryMovementV1` | Хүн бүрд өдрийн нэг хязгаартай хөрөнгө гаргах. | Анхдагч |
| `SetAssetUidPolicyV1`, `SetAssetUidPolicyReaderV1` | Нэг хүний бүх дансанд нэг бодлого хэрэглэх. | Анхдагч |
| `ActivateAssetUidEnrollmentV1`, `SetAssetUidSystemAccountV1` | Хөрөнгө эзэмшигч бүрийг ангилсан байхыг шаардах. | Анхдагч |
| `SetAssetFiV1`, `SetAssetFiLinkAttestationV1`, `SetAssetFiLinkV1`, `TransferToLinkedFiV1` | Хэтэвчийг санхүүгийн байгууллагатай холбож, мөнгийг холбосон байгууллага руу шилжүүлэх. | Анхдагч |
| `AssertAssetFiContextV1`, `AssertAssetFiTransferReceiptV1` | Байгууллагын бичлэг таарахгүй бол гүйлгээг амжилтгүй болгох. | Анхдагч |
| `InitializeAssetEscrowReadScopeV1` | Эзэн нь бүх эскроуг жагсааж чадахаар хөрөнгийг бэлтгэх. | Анхдагч |

[Хөрөнгө](/mn/blockchain/assets.md) болон [Санхүүгийн хэрэгсэл](/mn/blockchain/financial-instruments.md) хуудсыг үзнэ үү.

## Эскроу {#escrow}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| [Хөрөнгийн нэйтив эскроу](/mn/blockchain/escrow.md) | `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute`, `ResolveEscrowDispute` | Анхдагч |
| [Хөрөнгийн ерөнхий түгжээ](/mn/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock`, `ExpireAssetLock` | Анхдагч |
| [Нөхцөлт эскроу](/mn/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`, `AttestEscrowCondition`, `ExpireConditionalEscrow` | Анхдагч |
| [Гэрээний удирддаг түгжээ](/mn/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`, `DrawdownControlledAssetLockV1`, `CancelControlledAssetLockV1`, `ExpireControlledAssetLockV1` | Анхдагч, гэрээнээс |

## Санхүүгийн хэрэгсэл {#financial-instruments}

Бүлэг бүрийг [Санхүүгийн хэрэгсэл](/mn/blockchain/financial-instruments.md) хуудсанд тайлбарласан.

| Заавар | Хувилбарууд | Ашиглах боломж |
| --- | --- | --- |
| `BondInstructionBox` | `Register`, `RecordCashflow`, `FundCashflow`, `ClaimCashflow`, `CloseCashflow`, `Call`, `DeclareDefault`, `ReplacePayingAgent`, `RetireTreasuryUnits` | Анхдагч |
| `RepoInstructionBox` | `Initiate`, `Reverse`, `MarginCall` | Анхдагч |
| `SettlementInstructionBox` | `Dvp`, `Pvp`, `Atomic`, `SetFxCorridorPolicy`, `FundFxCorridorEscrow`, `RefundFxCorridorEscrow`, `SettleFxCorridor` | Анхдагч |
| [`RwaInstructionBox`](/mn/blockchain/rwas.md) | `Register`, `Transfer`, `Merge`, `Redeem`, `Freeze`, `Unfreeze`, `Hold`, `Release`, `ForceTransfer`, `SetControls`, `SetKeyValue`, `RemoveKeyValue` | Гүйцэтгэгч |
| `OfferNftV1`, `BuyNftV1`, `CancelNftOfferV1` | — | Гүйцэтгэгч |
| `DeFiInstructionBox` | `SubmitIntent`, `SettleIntent`, `RegisterVault`, `VaultRequest`, `RegisterOperator`, `OperatorHeartbeat`, `ConfigureAmmHook`, `HookExecution`, `RegisterMarginMarket`, `UpdateMarginAccount`, `RegisterRwaMarket`, `ReportRwaNav` | Гүйцэтгэгч |

## Ухаалаг гэрээ {#smart-contracts}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `RegisterSmartContractBytes`, `RegisterSmartContractCode` | Гэрээний байткод, дараа нь манифестыг нь хадгалах. | Анхдагч |
| `UploadSmartContractCodeChunk`, `FinalizeSmartContractCodeUpload`, `CancelSmartContractCodeUpload` | Том байткодыг хэрчмээр илгээж хадгалах. | Анхдагч |
| `RemoveSmartContractBytes` | Ашиглагдаагүй байткодыг устгах. | Анхдагч |
| `CommitContractDeployment` | Хадгалсан кодыг гэрээний шинэ эсвэл одоо байгаа хаягт байршуулах. | Анхдагч |
| `ActivateContractInstance`, `DeactivateContractInstance` | Кодыг гэрээний хаягтай холбох эсвэл түр зогсоох. | Анхдагч |
| `OfferContractOwnership`, `AcceptContractOwnership`, `CancelContractOwnershipOffer` | Гэрээг өөр эзэмшигчид шилжүүлэх. | Анхдагч |
| `SetContractParliamentDelegation` | Парламентад гэрээг шинэчлэх эсвэл түр зогсоох эрх олгох, эсвэл тэр эрхийг зогсоох. | Анхдагч |
| `RegisterCurrentBindingTriggerV1`, `ProposeCurrentBindingMultisigV1` | Ажиллах үедээ идэвхтэй байгаа кодыг ашигладаг триггер эсвэл олон гарын үсгийн саналын төсөл бүртгэх. | Идэвхжүүлэлт |
| `RegisterSmartContractCodeC10V1`, `RegisterTriggerC10V1` | C10 рантайм үйлчилгээнд зориулж код, триггер бүртгэх. | Идэвхжүүлэлт |

[Ухаалаг гэрээ](/mn/blockchain/smart-contracts.md) хуудсыг үзнэ үү.

## Нууцлалтай тооцоо ба солилцоо {#private-settlement-and-swaps}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| [Атомар нууцлалтай тооцоо](/mn/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`, `RotatePrivateSettlementPoolPolicyV1`, `RegisterAtomicPrivateSettlementPrepareV1`, `FinalizeAtomicPrivateSettlementV1`, `AbortAtomicPrivateSettlementV1` | Анхдагч, гэхдээ зангилааны боломж унтраалттай |
| Дүүргэлттэй тооцооны пул | `ActivatePaddedPrivateSettlementPoolV1`, `RotatePaddedPrivateSettlementPoolPolicyV1` | Идэвхжүүлэлт |
| Нууцлалтай солилцоо | `RegisterPrivateSwapPoolV1`, `UpdatePrivateSwapPoolV1`, `RegisterPricedSettlementPrepareV1`, `RecordPricedSettlementCommitV1`, `ReleaseExpiredPricedSettlementV1` | Идэвхжүүлэлт |

## Нууцлал ба тэг мэдлэгийн нотолгоо {#privacy-and-zero-knowledge-proofs}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `VerifyProof`, `PruneProofs` | Нотолгоог шалгаж, бичлэгийг нь хадгалах, эсвэл хуучин бичлэгүүдийг устгах. | Анхдагч |
| `RegisterVerifyingKey`, `UpdateVerifyingKey` | Шалгах түлхүүрүүдийг удирдах. | Генезис |
| `RegisterZkAsset`, `ScheduleConfidentialPolicyTransition`, `CancelConfidentialPolicyTransition` | Хөрөнгийг нууцлалтай эзэмших аргыг сонгох. | Генезис |
| `CreateElection`, `SubmitBallot`, `FinalizeElection` | Тэг мэдлэгийн сонгууль явуулах. | Гүйцэтгэгч |
| `PublishPedersenParams`, `SetPedersenParamsLifecycle`, `PublishPoseidonParams`, `SetPoseidonParamsLifecycle` | Нууцлалтай параметрүүдийг удирдах. | Гүйцэтгэгч |
| `SubmitPrivacyProofV1`, `SubmitPrivacyZkX509CertificateV1` | Нууцлалын протоколд нотолгоо илгээх. | Анхдагч |
| `PublishPrivacyRootV1`, `SchedulePrivacyConsensusPolicyUpdateV1`, `SchedulePrivacyProtocolLimitsUpdateV1` | Үндсүүдийг нийтлэх, бодлого эсвэл хязгаарын өөрчлөлтийг төлөвлөх. | Анхдагч |
| `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyProofManagedPoolV1`, `BootstrapPrivacyPgcAccountsV1`, `BootstrapPrivacyZkAmsRegistryV1` | Нууцлалын протоколын эхний төлөвийг үүсгэх. | Анхдагч |
| `RegisterPrivacyZkAcePolicyV1`, `RotatePrivacyZkAcePolicyV1`, `RevokePrivacyZkAcePolicyV1` | zkACE бодлогуудыг удирдах. | Анхдагч |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`, `RotatePrivacyBootleLanternIssuerPolicyV1`, `RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern гаргагчийн бодлогуудыг удирдах. | Анхдагч |
| `RegisterPrivacyVegaIssuerV1`, `RotatePrivacyVegaIssuerV1`, `RevokePrivacyVegaIssuerV1` | Vega гаргагчдыг удирдах. | Анхдагч |
| `RegisterPrivacyZkX509TrustAnchorV1`, `RotatePrivacyZkX509TrustAnchorV1`, `RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 итгэлцлийн тулах цэгийг удирдах. | Анхдагч |
| `RegisterPrivacyZkX509CertificatePolicyV1`, `RotatePrivacyZkX509CertificatePolicyV1`, `RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 гэрчилгээний бодлогуудыг удирдах. | Анхдагч |
| `RegisterPrivacyZkX509CrlV1`, `RotatePrivacyZkX509CrlV1`, `RevokePrivacyZkX509CrlV1` | zk-X.509 хүчингүй болгосон гэрчилгээний жагсаалтуудыг удирдах. | Анхдагч |
| `BootstrapPrivacyIronwoodPoolV1`, `SubmitPrivacyIronwoodProofV1`, `SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood пулыг ажиллуулах. | Идэвхжүүлэлт |
| `RegisterRamLfeProgramPolicy`, `ActivateRamLfeProgramPolicy`, `DeactivateRamLfeProgramPolicy` | [RAM-LFE](/mn/blockchain/ram-lfe.md) программуудыг удирдах. | Анхдагч |

[Нэрээ нууцалсан гүйлгээ](/mn/blockchain/anonymous-transactions.md) хуудсыг үзнэ үү.

## Пир, стейкинг, хураамж {#peers-staking-and-fees}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | Хорооны пирийг эзэмшлийн нотолгоотой нь бүртгэх. | Анхдагч |
| `RegisterConsensusKey`, `RotateConsensusKey`, `DisableConsensusKey`, `ApplyThresholdKeyLifecycleCertificateV1` | Зөвшилцлийн түлхүүрүүдийг удирдах. | Анхдагч |
| `RegisterPublicLaneCandidate`, `RegisterPublicLaneValidator`, `ActivatePublicLaneValidator`, `ExitPublicLaneValidator`, `RebindPublicLaneValidatorPeer` | Нийтийн эгнээнд баталгаажуулагчаар орох, ажиллах, гарах. | Анхдагч |
| `BondPublicLaneStake`, `SchedulePublicLaneUnbond`, `FinalizePublicLaneUnbond`, `ClaimPublicLaneRewards` | Стейк хийх, стейкээ буцааж авах, урамшуулал авах. | Анхдагч |
| `SlashPublicLaneValidator` | Баталгаажуулагчид стейк хасах шийтгэл ногдуулах. | Генезис |
| `CreateFeeSponsorProgram`, `StageFeeSponsorProgramRevision`, `ActivateFeeSponsorProgramRevision`, `PauseFeeSponsorProgram`, `BeginCloseFeeSponsorProgram`, `CloseFeeSponsorProgram` | Бусад дансны хураамжийг төлдөг программыг удирдах. | Анхдагч |
| `EnrollFeeSponsorBeneficiary`, `UnenrollFeeSponsorBeneficiary`, `FundFeeSponsorProgram`, `WithdrawFeeSponsorProgram`, `RegisterVerifiedFeeSponsorVaultAllocation` | Спонсорын программын хүртэгчид болон хөрөнгийг удирдах. | Анхдагч |

[Стейкинг](/mn/blockchain/staking.md) болон [Хувийн өгөгдлийн орон зайн хураамжийн спонсор](/mn/get-started/private-dataspace-fee-sponsor.md) хуудсыг үзнэ үү.

## Өгөгдлийн орон зай {#dataspaces}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `RegisterPrivateDataspace`, `AnchorPrivateDataspace` | Хувийн өгөгдлийн орон зайг бүртгэж, төлөвийг нь бэхлэх. | Анхдагч |
| `PublishSpaceDirectoryManifest`, `RevokeSpaceDirectoryManifest`, `ExpireSpaceDirectoryManifest` | Чадамжийн манифестуудыг удирдах. | Анхдагч |
| `RegisterAmxDataspaceV1`, `RegisterAmxParticipantV1`, `BeginAmxV1`, `PrepareAmxV1`, `SettleAmxV1`, `ExpireAmxV1`, `RelayAmxPreparedV1`, `RelayAmxHandoffV1`, `RelayGlobalAmxHandoffV1` | Нэг атомар гүйлгээгээр (AMX) хөрөнгийг өгөгдлийн орон зай хооронд шилжүүлэх. | Анхдагч |
| `RegisterDomainCommittee`, `SetDomainEndorsementPolicy`, `SubmitDomainEndorsement` | Домэйны дэмжлэгүүдийг удирдах. | Гүйцэтгэгч |

[SORA Nexus-ийн үйлчилгээ](/mn/blockchain/sora-nexus-services.md) хуудсыг үзнэ үү.

## Засаглал ба рантайм {#governance-and-runtime}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `ProposeDeployContract`, `ProposeContractLifecycleGovernance`, `ProposeContractEmergencyHold` | Хамгаалалттай гэрээний байршуулалт, амьдралын мөчлөгийн өөрчлөлт эсвэл яаралтай түр зогсоолтыг санал болгох. | Анхдагч |
| `ProposeGlobalDataTriggerPermissionGovernance` | Глобал өгөгдлийн триггерийн зөвшөөрөл олгох эсвэл хүчингүй болгохыг санал болгох. | Анхдагч |
| `ProposeRuntimeUpgradeProposal` | Рантаймын өөрчлөлтийн багц санал болгох. | Анхдагч |
| `ProposeEndorsedRuntimeUpgradeProposal` | Баталгаажуулагчдын дэмжлэгтэй рантаймын өөрчлөлтийн багц санал болгох. | Идэвхжүүлэлт |
| `ProposeSccpRouteGovernance`, `ProposeSorafsProviderGovernance`, `ProposeValidationFeePolicy`, `ProposeValidationFeePayoutLifecycle` | SCCP, SoraFS нийлүүлэгч эсвэл баталгаажуулалтын хураамжийн өөрчлөлт санал болгох. | Анхдагч |
| `CreateParliamentGovernanceAttemptV1`, `SubmitParliamentLifecycleTransitionV1` | Парламентын ажиллагааг эхлүүлж, дараагийн шатанд шилжүүлэх. | Анхдагч |
| `CastZkBallot`, `CastPlainBallot`, `UpdatePlainConviction` | Санал асуулгад санал өгөх. | Анхдагч |
| `SlashGovernanceLock`, `RestituteGovernanceLock` | Засаглалын барьцааг шийтгэл болгож хасах эсвэл буцаах. | Анхдагч |
| `RegisterCitizen`, `UnregisterCitizen` | Иргэдийн бүртгэлд орох эсвэл гарах. | Анхдагч |
| `SubmitAgendaProposal` | Хэлэлцэх асуудлын зөвлөлд саналын төсөл илгээх. | Анхдагч |
| `CreateAnonymousRuntimeUpgradeAttemptV1`, `CreateAnonymousParliamentAttemptV1`, `SubmitAnonymousParliamentTransitionV1`, `RegisterParliamentCredentialV1` | Нэргүй саналын хуудсаар Парламентын санал хураалт явуулах. | Идэвхжүүлэлт |
| `AttestRuntimeSupportV1`, `ContainRuntimeV1` | Рантаймын өөрчлөлтийг дэмждэгээ гэрчлэх, эсвэл доголдолтой өөрчлөлтийг хязгаарлах. | Анхдагч |
| `RegisterRuntimeObligationV1`, `RegisterContractRuntimeObligationV1`, `CompleteRuntimeObligationV1` | Биелүүлж дуусаагүй үүргийг дуусгах алхмуудыг рантайм өөрчлөгдөх явцад хамгаалах. | Идэвхжүүлэлт |
| `RatifyRuntimeAdoptionAnchorV1`, `RaiseRuntimeStartupFloorV1`, `RetireRuntimeDefinitionV1`, `StageRuntimeCarrierArtifactV1` | Сүлжээний рантаймын түүхийг хөтлөх. | Идэвхжүүлэлт |
| `AuthorizeChildRuntimeActionV1`, `AttestChildRuntimeSupportV1` | Охин сүлжээний рантаймыг удирдах. | Идэвхжүүлэлт |
| `ScheduleParliamentCandidateActivationV1`, `ScheduleTairaParliamentBootstrapV1`, `ScheduleTairaTimeIronwoodV1`, `ScheduleTairaKeyedStateV1`, `ScheduleTairaReadScopeV1` | Рантаймын тодорхой нэг идэвхжүүлэлтийг төлөвлөх. | Идэвхжүүлэлт |

[Засаглал](/mn/blockchain/governance.md) хуудсыг үзнэ үү.

## Гүүр {#bridges}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `SubmitBridgeProof`, `RecordBridgeReceipt` | Гүүрний нотолгоо илгээж, баримтыг нь бүртгэх. | Анхдагч |
| `InitializeSccpV1` | SORA-ийн гинж хоорондын протоколыг (SCCP) тохируулах. SCCP-ийн бусад зааварт энэ шаардлагатай. | Генезис |
| `RecordSccpMessage`, `SubmitSccpInboundMessageV1`, `SettleSccpV1`, `SubmitSccpOutboundVoidV1` | SCCP мессеж илгээх, тооцоог нь хийх. | Анхдагч |
| `AdvanceSccpLightClientV1`, `ReportSccpLightClientEquivocationV1` | SCCP хөнгөн клиентийг шинэчлэх эсвэл зөрчилтэй толгойг мэдээлэх. | Анхдагч |
| `SubmitSccpForgeryEvidenceV1`, `ProveSccpForgedMintV1` | Хуурамч SCCP мессежийг мэдээлэх. | Анхдагч |
| `AcceptSccpPausePanelSeatV1`, `EndorseSccpFastPauseV1` | SCCP маршрутыг хурдан түр зогсоох. | Анхдагч |
| `FundSccpReconciliationV1`, `ProveSccpRotationV1` | Маршрутын тулгалтыг санхүүжүүлэх эсвэл түлхүүр сольсныг нотлох. | Идэвхжүүлэлт |

## Soracloud {#soracloud}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `DeploySoracloudService`, `UpgradeSoracloudService`, `RollbackSoracloudService`, `AdvanceSoracloudRollout`, `DeploySoracloudAppInfra`, `UpgradeSoracloudAppInfra` | Үйлчилгээг байршуулах, шинэчлэх. | Анхдагч |
| `SetSoracloudServiceConfig`, `DeleteSoracloudServiceConfig`, `SetSoracloudServiceSecret`, `DeleteSoracloudServiceSecret`, `MutateSoracloudState` | Үйлчилгээний тохиргоо, нууц утга, төлөвийг удирдах. | Анхдагч |
| `RecordSoracloudRuntimeReceipt`, `ReportSoracloudServiceLeaseUsage` | Үйлчилгээний гүйцэтгэл, хэрэглээг бүртгэх. | Анхдагч |
| `AdvertiseSoracloudInrouHost`, `WithdrawSoracloudInrouHost`, `ReconcileSoracloudInrouPlacements`, `SetSoracloudInrouReplicaRuntimeState`, `ClearSoracloudInrouReplicaRuntimeState` | Inrou хост болон хуулбаруудыг удирдах. | Анхдагч |
| `DeploySoracloudAgentApartment`, `RenewSoracloudAgentLease`, `RestartSoracloudAgentApartment`, `RevokeSoracloudAgentPolicy`, `AllowSoracloudAgentAutonomyArtifact`, `RunSoracloudAgentAutonomy`, `RecordSoracloudAgentAutonomyExecution` | Агентуудыг ажиллуулах. | Анхдагч |
| `RequestSoracloudAgentWalletSpend`, `ApproveSoracloudAgentWalletSpend`, `EnqueueSoracloudAgentMessage`, `AcknowledgeSoracloudAgentMessage` | Агентын зарцуулалт, мессежийг удирдах. | Анхдагч |
| `StartSoracloudTrainingJob`, `CheckpointSoracloudTrainingJob`, `RetrySoracloudTrainingJob` | Загвар сургах ажлуудын явцыг бүртгэх. | Анхдагч |
| `RegisterSoracloudModelArtifact`, `RegisterSoracloudModelWeight`, `PromoteSoracloudModelWeight`, `RollbackSoracloudModelWeight`, `RegisterSoracloudUploadedModelBundle`, `FinalizeSoracloudUploadedModelBundle` | Загвар болон жингүүдийг удирдах. | Анхдагч |
| `JoinSoracloudHfSharedLease`, `LeaveSoracloudHfSharedLease`, `RenewSoracloudHfSharedLease` | Байршуулсан загварын түрээсийг хуваалцах. | Анхдагч |
| `RegisterSoracloudFhePolicy`, `RotateSoracloudFhePolicy`, `RevokeSoracloudFhePolicy`, `RunSoracloudFheJob`, `RecordSoracloudDecryptionRequest` | Шифрлэсэн өгөгдөл дээр тооцоолол хийх. | Анхдагч |
| `RecordSoracloudMailboxMessage`, `ApplySoracloudOrderedMailboxResult` | Дараалалтай шуудангийн хайрцаг. | Хаалттай |

## SoraFS {#sorafs}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `RegisterPinManifest`, `ApprovePinManifest`, `RetirePinManifest`, `BindManifestAlias`, `AssertSorafsPublicationV1` | Бэхэлсэн контентыг удирдах. | Анхдагч |
| `InitializeSorafsProviderAdmissionV1`, `SetProviderIngestCompletionAuthority`, `RevokeProviderIngestCompletionAuthority` | Хадгалалтын нийлүүлэгчийг тохируулах. | Анхдагч |
| `ProposeSorafsAuthorityGovernanceV1`, `CreateSorafsAuthorityParliamentAttemptV1` | SoraFS-ийн эрх бүхий дансны өөрчлөлт санал болгох. | Идэвхжүүлэлт |
| `RegisterCapacityDeclaration`, `RecordCapacityTelemetry`, `RegisterCapacityDispute`, `ResolveSorafsCapacityDispute` | Хадгалах багтаамжийг мэдүүлэх, түүнтэй маргах. | Анхдагч |
| `IssueReplicationOrder`, `CompleteReplicationOrder`, `ReviseReplicationOrderAssignments`, `ExpireReplicationOrder` | Хуулбарлах даалгавруудыг удирдах. | Анхдагч |
| `SetPricingSchedule`, `UpsertProviderCredit` | Үнэ болон нийлүүлэгчийн кредитийг тогтоох. | Анхдагч |
| `SetSorafsOrderbookPolicy`, `SubmitSorafsOrderbookOrder`, `CancelSorafsOrderbookOrder`, `MatchSorafsOrderbook`, `MaintainSorafsOrderbook`, `RecordSorafsOrderbookSettlementReceipt` | Захиалгын дэвтэрт хадгалалтыг арилжих. | Анхдагч |
| `SetSorafsReservePolicy`, `RegisterSorafsReserveAccount`, `RequestSorafsReserveMovement`, `DecideSorafsReserveMovement`, `ChargeSorafsReserveRent`, `AdvanceSorafsReserveLifecycle`, `DrawSorafsReserveCredit`, `RepaySorafsReserveCredit`, `SubmitSorafsReserveAppeal`, `DecideSorafsReserveAppeal` | Нийлүүлэгчийн нөөц, түрээсийн төлбөрийг удирдах. | Анхдагч |
| `SubmitSorafsRepairTask`, `ApplySorafsRepairTaskAction`, `SubmitSorafsRepairAppeal` | Хадгалсан өгөгдлийг засах. | Анхдагч |
| `ApplySorafsRepairV1` | Засварын тодорхойлолтуудыг сонгож, SoraFS засварыг сүлжээ бүрд нэг удаа эхлүүлэх. | Идэвхжүүлэлт |
| `SetSorafsProofOutcomeSignerPolicy`, `SubmitSorafsProofOutcome` | Хадгалалтын нотолгооны үр дүнг бүртгэх. | Анхдагч |
| `SetSorafsPopIssuerPolicy`, `CommitSorafsPopCredentialBatch`, `PublishSorafsPopRevocationList` | PoP танилтын мэдээллийг удирдах. | Анхдагч |
| `SetSorafsReputationJournalAuthorityPolicy`, `AppendSorafsPorReputationJournalEntry`, `AppendSorafsStreamTokenReputationJournalEntry` | Нийлүүлэгчийн нэр хүндийг бүртгэх. | Анхдагч |
| `SetSorafsModerationPolicy`, `SubmitSorafsModerationAppeal`, `RegisterSorafsModerationJurorEligibility`, `FinalizeSorafsModerationSortition`, `AcceptSorafsModerationJurorAssignment`, `ActivateSorafsModerationCase`, `SubmitSorafsModerationCommit`, `SubmitSorafsModerationReveal`, `RaiseSorafsModerationChallenge`, `ResolveSorafsModerationChallenge`, `ExpireSorafsModerationChallenge`, `FinalizeSorafsModerationCase` | Модерацийн хэргүүдийг явуулах. | Анхдагч |
| `MutateSorafsStreamTokenCustody`, `MutateSorafsStreamTokenAuthority`, `MutateSorafsStreamTokenGateway`, `MutateSorafsFinalPromotionAuthority`, `MutateSorafsFinalPromotionAccountCustody` | Урсгалын токен болон хувилбар гаргах эрх бүхий данснуудыг удирдах. | Анхдагч |
| `RegisterProviderOwner`, `UnregisterProviderOwner`, `MutateSorafsReleaseManifestAuthority`, `MutateSorafsTopologyAuthority` | Нийлүүлэгчийн эзэмшил, хувилбарын манифест болон топологийн эрх бүхий данснууд. | Хаалттай |

## Контент, SoraDNS, Musubi багц {#content-soradns-and-musubi-packages}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `PublishContentBundle`, `RetireContentBundle` | Контентын багцыг нийтлэх эсвэл ашиглалтаас гаргах. | Генезис, эсвэл засаглал контент нийтлэх боломжийг идэвхжүүлсний дараа |
| `PublishDirectory`, `RevokeResolver`, `UnrevokeResolver`, `AddReleaseSigner`, `RemoveReleaseSigner`, `SetDirectoryRotationPolicy` | SoraDNS-ийн нэр тодорхойлогчийн лавлахыг удирдах. | Генезис |
| `SubmitDirectoryDraft` | SoraDNS каталогийн ноорог илгээх. | Гүйцэтгэгч |
| `RegisterMusubiNamespaceBindingV1`, `RegisterMusubiArchiveV1`, `RegisterMusubiProviderBundleAttestationV1`, `AddMusubiArchiveLocationV1`, `PublishMusubiReleaseV1`, `AdvanceMusubiPinOutboxV1`, `CheckMusubiPinOutboxV1` | [Musubi](/mn/guide/tutorials/musubi.md) багц нийтлэх. | Анхдагч |
| `RetireMusubiArchiveLocationV1`, `SetMusubiReleaseYankV1`, `SetMusubiPackageMetadataV1`, `SetMusubiArtifactTakedownV1`, `SetMusubiRegistryPolicyV1`, `RecoverMusubiPackageV1`, `AssertMusubiReleaseDigestV1` | Багцууд болон багцын бүртгэлийг арчлах. | Гүйцэтгэгч |
| `InviteMusubiPackageMaintainerV1`, `AcceptMusubiPackageMaintainerV1`, `RevokeMusubiPackageMaintainerInvitationV1`, `SetMusubiPackageMaintainerRoleV1`, `RemoveMusubiPackageMaintainerV1` | Багцыг хариуцан арчлагчдыг удирдах. | Гүйцэтгэгч |
| `RegisterMusubiAliasV1`, `RetargetMusubiAliasV1` | Багцын глобал алиасуудыг удирдах. | Гүйцэтгэгч |

## Дуудлага, VPN, тоглоом, оракул, офлайн мөнгө {#calls-vpn-games-oracles-and-offline-money}

| Заавар | Зориулалт | Ашиглах боломж |
| --- | --- | --- |
| `CreateKaigi`, `JoinKaigi`, `LeaveKaigi`, `EndKaigi`, `RecordKaigiUsage` | [Kaigi](/mn/guide/tutorials/kaigi.md) дуудлага явуулах. | Анхдагч |
| `RegisterKaigiRelay`, `UnregisterKaigiRelay`, `SetKaigiRelayManifest`, `ReportKaigiRelayHealth` | Kaigi-ийн дамжуулагч зангилаануудыг удирдах. | Анхдагч |
| `SetKaigiMediaKeyV1`, `SetKaigiTariffV1`, `FundKaigiUsageV1`, `ClaimKaigiUsageV1`, `RefundKaigiUsageV1`, `PruneKaigiV1` | Гишүүн тус бүрийн медиа түлхүүр болон төлбөртэй дуудлага ашиглах. | Идэвхжүүлэлт |
| `OpenVpnLeaseEscrow`, `SettleVpnLease`, `RefundExpiredVpnLease` | [VPN](/mn/guide/security/vpn.md) түрээсийг төлөх. | Анхдагч |
| `RegisterExecutionProofProfileV1`, `VerifyExecutionProofV1` | Программын гүйцэтгэлийн нотолгоог шалгах. | Анхдагч |
| `OpenGameSessionV1`, `JoinGameSessionV1`, `StartGameSessionV1`, `CommitGameCheckpointV1`, `CommitGameInputsV1`, `RevealGameInputsV1`, `ChallengeGameSessionV1`, `AdvanceGameDeadlineV1`, `SettleGameSessionV1`, `ExpireGameSessionV1`, `ClaimGamePayoutV1`, `StakeGameItemV1` | Тоглоомын сесс явуулж, бооцооны тооцоог хийх. | Анхдагч |
| `CommitStockCheckpointV1`, `SettleStockSessionV1` | Дахин боловсруулах Stock сессийн хяналтын цэгийг тогтоож, тооцоог хийх. | Идэвхжүүлэлт |
| `InstallGamePartitionV1`, `RegisterGamePartitionPeerV1`, `SeedGameUnitV1`, `AdvanceGameUnitV1`, `ExportGameUnitV1`, `ImportGameUnitV1`, `RequestGameUnitExportV1`, `ReserveGameUnitImportV1`, `ExportReservedGameUnitV1`, `ImportReservedGameUnitV1`, `AcknowledgeGameUnitImportV1`, `CancelGameUnitExportRequestV1`, `CancelReservedGameUnitImportV1` | Тоглоомыг хэд хэдэн бүртгэлд хувааж, нэгжүүдийг тэдгээрийн хооронд шилжүүлэх. | Идэвхжүүлэлт |
| `RegisterOracleFeed`, `SubmitOracleObservation`, `AggregateOracleFeed`, `OpenOracleDispute`, `ResolveOracleDispute`, `ProposeOracleChange`, `VoteOracleChangeStage`, `RollbackOracleChange`, `SubmitDefiOracleAttestation` | Оракулын өгөгдлийн урсгалуудыг ажиллуулах. | Гүйцэтгэгч |
| `RecordTwitterBinding`, `RevokeTwitterBinding`, `ClaimTwitterFollowReward`, `SendToTwitter`, `CancelTwitterEscrow` | Нийгмийн сүлжээний хаягийг холбож, тэдгээрт урамшуулал илгээх. | Гүйцэтгэгч |
| `KagemushaWalletLedgerV1` | KAGEMUSHA офлайн мөнгийг цэнэглэх, эргүүлэн солиулах. | Анхдагч |
| `InstallKagemushaSpartanProgramsV1`, `ActivateKagemushaSpartanV1`, `UnloadKagemushaSpartanV1` | KAGEMUSHA мөнгийг Spartan нотолгоогоор эргүүлэн солиулах. | Идэвхжүүлэлт |

Зангилаанаас авдаг албан ёсны схем болон түүнийг авах командыг [Өгөгдлийн загварын схем](./data-model-schema.md) хуудаснаас үзнэ үү.

::: details Диаграмм: Үндсэн зааврын бүлгүүд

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
