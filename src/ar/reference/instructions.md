---
translation_locale: ar
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# تعليمات Iroha الخاصة {#iroha-special-instructions}

تعليمة Iroha الخاصة (ISI) أمر محدد النوع يغيّر حالة دفتر الأستاذ. تسرد هذه الصفحة كل التعليمات المدمجة في نموذج البيانات، لتجد الاسم الدقيق الذي تستخدمه مع حزمة SDK. للأمثلة والإرشادات، راجع [التعليمات](/ar/blockchain/instructions.md).

## التوفر {#availability}

يمكن أن توجد التعليمة في نموذج البيانات من دون أن تكون قابلة للاستخدام على كل شبكة. تستخدم الجداول أدناه هذه القيم في ظل وحدة التنفيذ الافتراضية:

| التوفر | المعنى |
| --- | --- |
| افتراضي | تقبل أي شبكة التعليمة، وفقًا [للأذونات](/ar/reference/permissions.md). |
| التكوين | لا تقبل الشبكة التعليمة إلا في كتلة التكوين. |
| بعد التفعيل | ترفض الشبكة التعليمة إلى أن تفعّل مجموعة تغييرات خاضعة للحوكمة ميزتها. |
| وحدة التنفيذ | ترفض وحدة التنفيذ الافتراضية التعليمة. ويجب أن تثبّت الشبكة وحدة تنفيذ تقبلها. |
| مغلق | يستطيع نموذج البيانات فك ترميز التعليمة، لكن لا تستطيع أي شبكة تنفيذها. |

## التعليمات الأساسية {#core-instructions}

تجمع أنواع مثل `RegisterBox` عملية واحدة على عدة أنواع من الكائنات. وكلها متاحة افتراضيًا.

| التعليمة | الأنواع |
| --- | --- |
| [`RegisterBox`](/ar/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/ar/blockchain/instructions.md#un-register) | `Peer`، `Domain`، `Account`، `AssetDefinition`، `Nft`، `Role`، `Trigger` |
| [`MintBox`](/ar/blockchain/instructions.md#mint-burn) | كمية `Asset`، و`TriggerRepetitions` |
| [`BurnBox`](/ar/blockchain/instructions.md#mint-burn) | كمية `Asset`، و`TriggerRepetitions` |
| [`TransferBox`](/ar/blockchain/instructions.md#transfer) | `Domain`، و`AssetDefinition`، وكمية `Asset`، و`Nft` |
| [`TransferAssetBatch`](/ar/blockchain/instructions.md#transfer) | عدة عمليات نقل أصول في تعليمة واحدة |
| [`SetKeyValueBox`](/ar/blockchain/instructions.md#setkeyvalue-removekeyvalue) | البيانات الوصفية لـ `Domain`، `Account`، `AssetDefinition`، `Nft`، `Trigger` |
| [`RemoveKeyValueBox`](/ar/blockchain/instructions.md#setkeyvalue-removekeyvalue) | البيانات الوصفية لـ `Domain`، `Account`، `AssetDefinition`، `Nft`، `Trigger` |
| `SetAssetKeyValue`، `RemoveAssetKeyValue` | البيانات الوصفية لرصيد أصل واحد |
| [`GrantBox`](/ar/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/ar/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/ar/blockchain/instructions.md#setparameter) | تحديث معلمة للسلسلة |
| [`ExecuteTrigger`](/ar/blockchain/instructions.md#executetrigger) | تنفيذ محفز |
| [`Upgrade`](/ar/blockchain/instructions.md#other-instructions) | ترقية وحدة التنفيذ |
| [`Log`](/ar/blockchain/instructions.md#other-instructions) | إدخال في سجل تشغيل وحدة التنفيذ |
| [`CustomInstruction`](/ar/blockchain/instructions.md#other-instructions) | حمولة JSON تحددها وحدة التنفيذ. ولا تقبل وحدة التنفيذ الافتراضية إلا حمولات التوقيعات المتعددة. |
| `Keepalive` | طلب كتلة تطبّق أعمال الحوكمة أو الجسر التي حان موعدها |

حمولة `Register<Domain>` العامة محجوزة لكتلة التكوين. وبعد التكوين، أنشئ النطاقات باستخدام `EnsureAlias`.

تظهر `InvalidInstruction` أيضًا في السجل. وهي عنصر نائب يمثّل تعليمة لم تستطع العقدة فك ترميزها. لا ترسلها أبدًا.

## الحسابات والأسماء المستعارة {#accounts-and-aliases}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `EnsureAlias` | إنشاء نطاق أو اسم مستعار لمساحة بيانات أو لحساب، أو إصلاحه. | افتراضي |
| `RenewAliasLease`، `ConfigureAliasAutoRenew` | تجديد إيجار اسم مستعار يدويًا أو تلقائيًا. | افتراضي |
| `RebindAccountAlias`، `CompareAndSetPrimaryAccountAlias` | توجيه اسم مستعار إلى حساب آخر، أو اختيار الاسم المستعار الرئيسي لحساب. | افتراضي |
| `SetAssetDefinitionAlias`، `SetContractAlias` | ربط اسم مستعار بتعريف أصل أو بعقد. | افتراضي |
| `AddSignatory`، `RemoveSignatory`، `SetAccountQuorum` | تغيير أعضاء حساب متعدد التوقيعات أو نصابه. | افتراضي |
| `ReplaceAccountController` | استبدال المفتاح أو سياسة التوقيعات المتعددة التي تتحكم في حساب. | افتراضي |
| `SetAccountRecoveryPolicy`، `ClearAccountRecoveryPolicy` | اختيار الأوصياء الذين يستطيعون استعادة حساب. | افتراضي |
| `ProposeAccountRecovery`، `ApproveAccountRecovery`، `CancelAccountRecovery`، `FinalizeAccountRecovery` | تنفيذ عملية استعادة حساب واحدة. | افتراضي |
| `SetAccountSigningKeyV1` | تثبيت مفتاح توقيع خارج السلسلة أو إبطاله. | بعد التفعيل |
| `RegisterIdentifierPolicy`، `ActivateIdentifierPolicy`، `ClaimIdentifier`، `RevokeIdentifier` | إدارة معرّفات خاصة تشير إلى حساب، مثل عنوان بريد إلكتروني. | افتراضي |

راجع [الحسابات](/ar/blockchain/accounts.md) و[النطاقات](/ar/blockchain/domains.md).

## الأصول {#assets}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | تسجيل تعريف أصل تملكه مساحة بيانات مباشرةً. | افتراضي |
| `SetAssetTransferAvailability` | تفعيل عمليات النقل الواردة والصادرة لحساب واحد أو تعطيلها. | افتراضي |
| `SetAssetTransferBlacklist` | حظر عمليات النقل الصادرة من حساب واحد أو السماح بها. | افتراضي |
| `SetAssetTransferControl` | تعيين حدود يومية وأسبوعية وشهرية للنقل الصادر. | افتراضي |
| `SetAssetHoldingLimit` | تعيين أكبر رصيد يجوز أن يحتفظ به حساب واحد. | افتراضي |
| `ActivateRetailDailyLimitV1`، `BindRetailIdentityV1`، `RetailMonetaryMovementV1` | إصدار أصل بحد يومي واحد لكل شخص. | افتراضي |
| `SetAssetUidPolicyV1`، `SetAssetUidPolicyReaderV1` | تطبيق سياسة واحدة على جميع حسابات الشخص نفسه. | افتراضي |
| `ActivateAssetUidEnrollmentV1`، `SetAssetUidSystemAccountV1` | اشتراط تصنيف كل حائز للأصل. | افتراضي |
| `SetAssetFiV1`، `SetAssetFiLinkAttestationV1`، `SetAssetFiLinkV1`، `TransferToLinkedFiV1` | ربط المحافظ بالمؤسسات المالية ونقل الأموال إلى المؤسسة المرتبطة. | افتراضي |
| `AssertAssetFiContextV1`، `AssertAssetFiTransferReceiptV1` | إفشال المعاملة ما لم يتطابق سجل المؤسسة. | افتراضي |
| `InitializeAssetEscrowReadScopeV1` | تهيئة أصل ليتمكن مالكه من سرد كل عمليات الضمان الخاصة به. | افتراضي |

راجع [الأصول](/ar/blockchain/assets.md) و[الأدوات المالية](/ar/blockchain/financial-instruments.md).

## الضمان {#escrow}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| [الضمان المدمج للأصول](/ar/blockchain/escrow.md) | `OpenAssetEscrow`، `AcceptAssetEscrow`، `MarkEscrowPaymentSent`، `ReleaseAssetEscrow`، `CancelAssetEscrow`، `OpenEscrowDispute`، `ResolveEscrowDispute` | افتراضي |
| [أقفال الأصول العامة](/ar/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`، `DrawdownAssetLock`، `CancelAssetLock`، `ExpireAssetLock` | افتراضي |
| [الضمان المشروط](/ar/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`، `AttestEscrowCondition`، `ExpireConditionalEscrow` | افتراضي |
| [أقفال يتحكم فيها عقد](/ar/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`، `DrawdownControlledAssetLockV1`، `CancelControlledAssetLockV1`، `ExpireControlledAssetLockV1` | افتراضي، من داخل عقد |

## الأدوات المالية {#financial-instruments}

تشرح صفحة [الأدوات المالية](/ar/blockchain/financial-instruments.md) كل مجموعة.

| التعليمة | المتغيرات | التوفر |
| --- | --- | --- |
| `BondInstructionBox` | `Register`، `RecordCashflow`، `FundCashflow`، `ClaimCashflow`، `CloseCashflow`، `Call`، `DeclareDefault`، `ReplacePayingAgent`، `RetireTreasuryUnits` | افتراضي |
| `RepoInstructionBox` | `Initiate`، `Reverse`، `MarginCall` | افتراضي |
| `SettlementInstructionBox` | `Dvp`، `Pvp`، `Atomic`، `SetFxCorridorPolicy`، `FundFxCorridorEscrow`، `RefundFxCorridorEscrow`، `SettleFxCorridor` | افتراضي |
| [`RwaInstructionBox`](/ar/blockchain/rwas.md) | `Register`، `Transfer`، `Merge`، `Redeem`، `Freeze`، `Unfreeze`، `Hold`، `Release`، `ForceTransfer`، `SetControls`، `SetKeyValue`، `RemoveKeyValue` | وحدة التنفيذ |
| `OfferNftV1`، `BuyNftV1`، `CancelNftOfferV1` | — | وحدة التنفيذ |
| `DeFiInstructionBox` | `SubmitIntent`، `SettleIntent`، `RegisterVault`، `VaultRequest`، `RegisterOperator`، `OperatorHeartbeat`، `ConfigureAmmHook`، `HookExecution`، `RegisterMarginMarket`، `UpdateMarginAccount`، `RegisterRwaMarket`، `ReportRwaNav` | وحدة التنفيذ |

## العقود الذكية {#smart-contracts}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `RegisterSmartContractBytes`، `RegisterSmartContractCode` | تخزين البايت كود للعقد، ثم ملف بيانه. | افتراضي |
| `UploadSmartContractCodeChunk`، `FinalizeSmartContractCodeUpload`، `CancelSmartContractCodeUpload` | رفع بايت كود كبير على قطع. | افتراضي |
| `RemoveSmartContractBytes` | إزالة البايت كود غير المستخدم. | افتراضي |
| `CommitContractDeployment` | نشر الشيفرة المخزّنة على عنوان عقد جديد أو موجود. | افتراضي |
| `ActivateContractInstance`، `DeactivateContractInstance` | ربط الشيفرة بعنوان عقد، أو تعليقها. | افتراضي |
| `OfferContractOwnership`، `AcceptContractOwnership`، `CancelContractOwnershipOffer` | نقل عقد إلى مالك آخر. | افتراضي |
| `SetContractParliamentDelegation` | السماح للبرلمان بترقية عقد أو تعليقه، أو إنهاء هذا السماح. | افتراضي |
| `RegisterCurrentBindingTriggerV1`، `ProposeCurrentBindingMultisigV1` | تسجيل محفز أو مقترح متعدد التوقيعات يستخدم الشيفرة النشطة وقت تنفيذه. | بعد التفعيل |
| `RegisterSmartContractCodeC10V1`، `RegisterTriggerC10V1` | تسجيل شيفرة ومحفزات لخدمة بيئة التشغيل C10. | بعد التفعيل |

راجع [العقود الذكية](/ar/blockchain/smart-contracts.md).

## التسوية الخاصة والمبادلات {#private-settlement-and-swaps}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| [التسوية الخاصة الذرية](/ar/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`، `RotatePrivateSettlementPoolPolicyV1`، `RegisterAtomicPrivateSettlementPrepareV1`، `FinalizeAtomicPrivateSettlementV1`، `AbortAtomicPrivateSettlementV1` | افتراضي، لكن ميزة العقدة معطّلة |
| مجمّعات التسوية المحشوّة | `ActivatePaddedPrivateSettlementPoolV1`، `RotatePaddedPrivateSettlementPoolPolicyV1` | بعد التفعيل |
| المبادلات الخاصة | `RegisterPrivateSwapPoolV1`، `UpdatePrivateSwapPoolV1`، `RegisterPricedSettlementPrepareV1`، `RecordPricedSettlementCommitV1`، `ReleaseExpiredPricedSettlementV1` | بعد التفعيل |

## الخصوصية وإثباتات المعرفة الصفرية {#privacy-and-zero-knowledge-proofs}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `VerifyProof`، `PruneProofs` | التحقق من إثبات وحفظ سجله، أو إزالة السجلات القديمة. | افتراضي |
| `RegisterVerifyingKey`، `UpdateVerifyingKey` | إدارة مفاتيح التحقق. | التكوين |
| `RegisterZkAsset`، `ScheduleConfidentialPolicyTransition`، `CancelConfidentialPolicyTransition` | اختيار كيفية الاحتفاظ بالأصل سرّيًا. | التكوين |
| `CreateElection`، `SubmitBallot`، `FinalizeElection` | إجراء انتخابات بالمعرفة الصفرية. | وحدة التنفيذ |
| `PublishPedersenParams`، `SetPedersenParamsLifecycle`، `PublishPoseidonParams`، `SetPoseidonParamsLifecycle` | إدارة معلمات السرّية. | وحدة التنفيذ |
| `SubmitPrivacyProofV1`، `SubmitPrivacyZkX509CertificateV1` | إرسال إثبات إلى بروتوكول خصوصية. | افتراضي |
| `PublishPrivacyRootV1`، `SchedulePrivacyConsensusPolicyUpdateV1`، `SchedulePrivacyProtocolLimitsUpdateV1` | نشر الجذور وجدولة تغييرات السياسة أو الحدود. | افتراضي |
| `BootstrapPrivacyOrchardPoolV1`، `BootstrapPrivacyProofManagedPoolV1`، `BootstrapPrivacyPgcAccountsV1`، `BootstrapPrivacyZkAmsRegistryV1` | إنشاء الحالة الأولية لبروتوكول خصوصية. | افتراضي |
| `RegisterPrivacyZkAcePolicyV1`، `RotatePrivacyZkAcePolicyV1`، `RevokePrivacyZkAcePolicyV1` | إدارة سياسات zkACE. | افتراضي |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`، `RotatePrivacyBootleLanternIssuerPolicyV1`، `RevokePrivacyBootleLanternIssuerPolicyV1` | إدارة سياسات جهات إصدار Bootle–Lantern. | افتراضي |
| `RegisterPrivacyVegaIssuerV1`، `RotatePrivacyVegaIssuerV1`، `RevokePrivacyVegaIssuerV1` | إدارة جهات إصدار Vega. | افتراضي |
| `RegisterPrivacyZkX509TrustAnchorV1`، `RotatePrivacyZkX509TrustAnchorV1`، `RevokePrivacyZkX509TrustAnchorV1` | إدارة مراسي الثقة لـ zk-X.509. | افتراضي |
| `RegisterPrivacyZkX509CertificatePolicyV1`، `RotatePrivacyZkX509CertificatePolicyV1`، `RevokePrivacyZkX509CertificatePolicyV1` | إدارة سياسات شهادات zk-X.509. | افتراضي |
| `RegisterPrivacyZkX509CrlV1`، `RotatePrivacyZkX509CrlV1`، `RevokePrivacyZkX509CrlV1` | إدارة قوائم إبطال zk-X.509. | افتراضي |
| `BootstrapPrivacyIronwoodPoolV1`، `SubmitPrivacyIronwoodProofV1`، `SchedulePrivacyIronwoodLimitsUpdateV1` | تشغيل مجمّع Ironwood. | بعد التفعيل |
| `RegisterRamLfeProgramPolicy`، `ActivateRamLfeProgramPolicy`، `DeactivateRamLfeProgramPolicy` | إدارة برامج [RAM-LFE](/ar/blockchain/ram-lfe.md). | افتراضي |

راجع [المعاملات المجهولة الهوية](/ar/blockchain/anonymous-transactions.md).

## النظراء ورهن الحصص والرسوم {#peers-staking-and-fees}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | تسجيل نظير في اللجنة مع إثبات حيازة. | افتراضي |
| `RegisterConsensusKey`، `RotateConsensusKey`، `DisableConsensusKey`، `ApplyThresholdKeyLifecycleCertificateV1` | إدارة مفاتيح الإجماع. | افتراضي |
| `RegisterPublicLaneCandidate`، `RegisterPublicLaneValidator`، `ActivatePublicLaneValidator`، `ExitPublicLaneValidator`، `RebindPublicLaneValidatorPeer` | الانضمام إلى مسار عام بوصفك مدققًا، والعمل فيه، ومغادرته. | افتراضي |
| `BondPublicLaneStake`، `SchedulePublicLaneUnbond`، `FinalizePublicLaneUnbond`، `ClaimPublicLaneRewards` | رهن الحصص وفك رهنها وتحصيل المكافآت. | افتراضي |
| `SlashPublicLaneValidator` | اقتطاع حصة مدقق. | التكوين |
| `CreateFeeSponsorProgram`، `StageFeeSponsorProgramRevision`، `ActivateFeeSponsorProgramRevision`، `PauseFeeSponsorProgram`، `BeginCloseFeeSponsorProgram`، `CloseFeeSponsorProgram` | إدارة برنامج يدفع الرسوم عن حسابات أخرى. | افتراضي |
| `EnrollFeeSponsorBeneficiary`، `UnenrollFeeSponsorBeneficiary`، `FundFeeSponsorProgram`، `WithdrawFeeSponsorProgram`، `RegisterVerifiedFeeSponsorVaultAllocation` | إدارة المستفيدين من برنامج الرعاية وأمواله. | افتراضي |

راجع [رهن الحصص](/ar/blockchain/staking.md) و[راعي الرسوم في مساحة البيانات الخاصة](/ar/get-started/private-dataspace-fee-sponsor.md).

## مساحات البيانات {#dataspaces}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `RegisterPrivateDataspace`، `AnchorPrivateDataspace` | تسجيل مساحة بيانات خاصة وتثبيت حالتها. | افتراضي |
| `PublishSpaceDirectoryManifest`، `RevokeSpaceDirectoryManifest`، `ExpireSpaceDirectoryManifest` | إدارة ملفات بيان الصلاحيات. | افتراضي |
| `RegisterAmxDataspaceV1`، `RegisterAmxParticipantV1`، `BeginAmxV1`، `PrepareAmxV1`، `SettleAmxV1`، `ExpireAmxV1`، `RelayAmxPreparedV1`، `RelayAmxHandoffV1`، `RelayGlobalAmxHandoffV1` | نقل الأصول بين مساحات البيانات في معاملة ذرية واحدة (AMX). | افتراضي |
| `RegisterDomainCommittee`، `SetDomainEndorsementPolicy`، `SubmitDomainEndorsement` | إدارة التصديقات على النطاقات. | وحدة التنفيذ |

راجع [خدمات SORA Nexus](/ar/blockchain/sora-nexus-services.md).

## الحوكمة وبيئة التشغيل {#governance-and-runtime}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `ProposeDeployContract`، `ProposeContractLifecycleGovernance`، `ProposeContractEmergencyHold` | اقتراح نشر عقد محمي، أو تغيير في دورة حياته، أو إيقاف طارئ. | افتراضي |
| `ProposeGlobalDataTriggerPermissionGovernance` | اقتراح منح إذن المحفز العام للبيانات أو سحبه. | افتراضي |
| `ProposeRuntimeUpgradeProposal` | اقتراح مجموعة تغييرات في بيئة التشغيل. | افتراضي |
| `ProposeEndorsedRuntimeUpgradeProposal` | اقتراح مجموعة تغييرات في بيئة التشغيل مع تصديقات المدققين. | بعد التفعيل |
| `ProposeSccpRouteGovernance`، `ProposeSorafsProviderGovernance`، `ProposeValidationFeePolicy`، `ProposeValidationFeePayoutLifecycle` | اقتراح تغييرات في SCCP أو مزوّدي SoraFS أو رسوم التدقيق. | افتراضي |
| `CreateParliamentGovernanceAttemptV1`، `SubmitParliamentLifecycleTransitionV1` | بدء إجراء في البرلمان ودفعه إلى مرحلته التالية. | افتراضي |
| `CastZkBallot`، `CastPlainBallot`، `UpdatePlainConviction` | التصويت في استفتاء. | افتراضي |
| `SlashGovernanceLock`، `RestituteGovernanceLock` | اقتطاع مبلغ تأمين الحوكمة أو إعادته. | افتراضي |
| `RegisterCitizen`، `UnregisterCitizen` | الانضمام إلى سجل المواطنين أو مغادرته. | افتراضي |
| `SubmitAgendaProposal` | تقديم مقترح إلى مجلس جدول الأعمال. | افتراضي |
| `CreateAnonymousRuntimeUpgradeAttemptV1`، `CreateAnonymousParliamentAttemptV1`، `SubmitAnonymousParliamentTransitionV1`، `RegisterParliamentCredentialV1` | إجراء تصويتات البرلمان ببطاقات اقتراع مجهولة الهوية. | بعد التفعيل |
| `AttestRuntimeSupportV1`، `ContainRuntimeV1` | الإفادة بدعم تغيير في بيئة التشغيل، أو تقييد تغيير معيب. | افتراضي |
| `RegisterRuntimeObligationV1`، `RegisterContractRuntimeObligationV1`، `CompleteRuntimeObligationV1` | حماية الخطوات التي تُنهي تعهدًا مفتوحًا عبر تغييرات بيئة التشغيل. | بعد التفعيل |
| `RatifyRuntimeAdoptionAnchorV1`، `RaiseRuntimeStartupFloorV1`، `RetireRuntimeDefinitionV1`، `StageRuntimeCarrierArtifactV1` | صيانة تاريخ بيئة التشغيل للشبكة. | بعد التفعيل |
| `AuthorizeChildRuntimeActionV1`، `AttestChildRuntimeSupportV1` | إدارة بيئة التشغيل لشبكة فرعية. | بعد التفعيل |
| `ScheduleParliamentCandidateActivationV1`، `ScheduleTairaParliamentBootstrapV1`، `ScheduleTairaTimeIronwoodV1`، `ScheduleTairaKeyedStateV1`، `ScheduleTairaReadScopeV1` | جدولة تفعيل محدد واحد في بيئة التشغيل. | بعد التفعيل |

راجع [الحوكمة](/ar/blockchain/governance.md).

## الجسور {#bridges}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `SubmitBridgeProof`، `RecordBridgeReceipt` | إرسال إثبات جسر وتسجيل إيصاله. | افتراضي |
| `InitializeSccpV1` | إعداد SORA Cross-Chain Protocol (SCCP). وتحتاج إليه تعليمات SCCP الأخرى. | التكوين |
| `RecordSccpMessage`، `SubmitSccpInboundMessageV1`، `SettleSccpV1`، `SubmitSccpOutboundVoidV1` | إرسال رسائل SCCP وتسويتها. | افتراضي |
| `AdvanceSccpLightClientV1`، `ReportSccpLightClientEquivocationV1` | تحديث عميل خفيف لـ SCCP، أو الإبلاغ عن ترويسات متعارضة. | افتراضي |
| `SubmitSccpForgeryEvidenceV1`، `ProveSccpForgedMintV1` | الإبلاغ عن رسائل SCCP مزوّرة. | افتراضي |
| `AcceptSccpPausePanelSeatV1`، `EndorseSccpFastPauseV1` | إيقاف مسار SCCP مؤقتًا وبسرعة. | افتراضي |
| `FundSccpReconciliationV1`، `ProveSccpRotationV1` | تمويل مطابقة أرصدة مسار، أو إثبات تدوير مفاتيح. | بعد التفعيل |

## Soracloud {#soracloud}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `DeploySoracloudService`، `UpgradeSoracloudService`، `RollbackSoracloudService`، `AdvanceSoracloudRollout`، `DeploySoracloudAppInfra`، `UpgradeSoracloudAppInfra` | نشر الخدمات وتحديثها. | افتراضي |
| `SetSoracloudServiceConfig`، `DeleteSoracloudServiceConfig`، `SetSoracloudServiceSecret`، `DeleteSoracloudServiceSecret`، `MutateSoracloudState` | إدارة إعدادات الخدمة وأسرارها وحالتها. | افتراضي |
| `RecordSoracloudRuntimeReceipt`، `ReportSoracloudServiceLeaseUsage` | تسجيل تنفيذ الخدمة واستخدامها. | افتراضي |
| `AdvertiseSoracloudInrouHost`، `WithdrawSoracloudInrouHost`، `ReconcileSoracloudInrouPlacements`، `SetSoracloudInrouReplicaRuntimeState`، `ClearSoracloudInrouReplicaRuntimeState` | إدارة أجهزة Inrou المضيفة ونسخها المتماثلة. | افتراضي |
| `DeploySoracloudAgentApartment`، `RenewSoracloudAgentLease`، `RestartSoracloudAgentApartment`، `RevokeSoracloudAgentPolicy`، `AllowSoracloudAgentAutonomyArtifact`، `RunSoracloudAgentAutonomy`، `RecordSoracloudAgentAutonomyExecution` | تشغيل الوكلاء. | افتراضي |
| `RequestSoracloudAgentWalletSpend`، `ApproveSoracloudAgentWalletSpend`، `EnqueueSoracloudAgentMessage`، `AcknowledgeSoracloudAgentMessage` | إدارة إنفاق الوكلاء ورسائلهم. | افتراضي |
| `StartSoracloudTrainingJob`، `CheckpointSoracloudTrainingJob`، `RetrySoracloudTrainingJob` | تتبّع مهام التدريب. | افتراضي |
| `RegisterSoracloudModelArtifact`، `RegisterSoracloudModelWeight`، `PromoteSoracloudModelWeight`، `RollbackSoracloudModelWeight`، `RegisterSoracloudUploadedModelBundle`، `FinalizeSoracloudUploadedModelBundle` | إدارة النماذج وأوزانها. | افتراضي |
| `JoinSoracloudHfSharedLease`، `LeaveSoracloudHfSharedLease`، `RenewSoracloudHfSharedLease` | المشاركة في إيجار نموذج مستضاف. | افتراضي |
| `RegisterSoracloudFhePolicy`، `RotateSoracloudFhePolicy`، `RevokeSoracloudFhePolicy`، `RunSoracloudFheJob`، `RecordSoracloudDecryptionRequest` | إجراء الحسابات على بيانات مشفّرة. | افتراضي |
| `RecordSoracloudMailboxMessage`، `ApplySoracloudOrderedMailboxResult` | صندوق بريد مرتّب. | مغلق |

## SoraFS {#sorafs}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `RegisterPinManifest`، `ApprovePinManifest`، `RetirePinManifest`، `BindManifestAlias`، `AssertSorafsPublicationV1` | إدارة المحتوى المثبَّت. | افتراضي |
| `InitializeSorafsProviderAdmissionV1`، `SetProviderIngestCompletionAuthority`، `RevokeProviderIngestCompletionAuthority` | إعداد مزوّد تخزين. | افتراضي |
| `ProposeSorafsAuthorityGovernanceV1`، `CreateSorafsAuthorityParliamentAttemptV1` | اقتراح تغييرات في حسابات التفويض الخاصة بـ SoraFS. | بعد التفعيل |
| `RegisterCapacityDeclaration`، `RecordCapacityTelemetry`، `RegisterCapacityDispute`، `ResolveSorafsCapacityDispute` | الإعلان عن سعة التخزين والاعتراض عليها. | افتراضي |
| `IssueReplicationOrder`، `CompleteReplicationOrder`، `ReviseReplicationOrderAssignments`، `ExpireReplicationOrder` | إدارة أوامر النسخ المتماثل. | افتراضي |
| `SetPricingSchedule`، `UpsertProviderCredit` | تعيين الأسعار ورصيد المزوّد الائتماني. | افتراضي |
| `SetSorafsOrderbookPolicy`، `SubmitSorafsOrderbookOrder`، `CancelSorafsOrderbookOrder`، `MatchSorafsOrderbook`، `MaintainSorafsOrderbook`، `RecordSorafsOrderbookSettlementReceipt` | تداول سعة التخزين في سجل الطلبات. | افتراضي |
| `SetSorafsReservePolicy`، `RegisterSorafsReserveAccount`، `RequestSorafsReserveMovement`، `DecideSorafsReserveMovement`، `ChargeSorafsReserveRent`، `AdvanceSorafsReserveLifecycle`، `DrawSorafsReserveCredit`، `RepaySorafsReserveCredit`، `SubmitSorafsReserveAppeal`، `DecideSorafsReserveAppeal` | إدارة احتياطيات المزوّدين ورسوم الإيجار. | افتراضي |
| `SubmitSorafsRepairTask`، `ApplySorafsRepairTaskAction`، `SubmitSorafsRepairAppeal` | إصلاح البيانات المخزّنة. | افتراضي |
| `ApplySorafsRepairV1` | اختيار تعريفات الإصلاح وبدء إصلاح SoraFS، مرة واحدة لكل شبكة. | بعد التفعيل |
| `SetSorafsProofOutcomeSignerPolicy`، `SubmitSorafsProofOutcome` | تسجيل نتائج إثباتات التخزين. | افتراضي |
| `SetSorafsPopIssuerPolicy`، `CommitSorafsPopCredentialBatch`، `PublishSorafsPopRevocationList` | إدارة بيانات اعتماد PoP. | افتراضي |
| `SetSorafsReputationJournalAuthorityPolicy`، `AppendSorafsPorReputationJournalEntry`، `AppendSorafsStreamTokenReputationJournalEntry` | تسجيل سمعة المزوّدين. | افتراضي |
| `SetSorafsModerationPolicy`، `SubmitSorafsModerationAppeal`، `RegisterSorafsModerationJurorEligibility`، `FinalizeSorafsModerationSortition`، `AcceptSorafsModerationJurorAssignment`، `ActivateSorafsModerationCase`، `SubmitSorafsModerationCommit`، `SubmitSorafsModerationReveal`، `RaiseSorafsModerationChallenge`، `ResolveSorafsModerationChallenge`، `ExpireSorafsModerationChallenge`، `FinalizeSorafsModerationCase` | إدارة قضايا الإشراف على المحتوى. | افتراضي |
| `MutateSorafsStreamTokenCustody`، `MutateSorafsStreamTokenAuthority`، `MutateSorafsStreamTokenGateway`، `MutateSorafsFinalPromotionAuthority`، `MutateSorafsFinalPromotionAccountCustody` | إدارة حسابات التفويض لرموز البث وللإصدارات. | افتراضي |
| `RegisterProviderOwner`، `UnregisterProviderOwner`، `MutateSorafsReleaseManifestAuthority`، `MutateSorafsTopologyAuthority` | ملكية المزوّدين، وحسابات التفويض لملفات بيان الإصدارات وللطوبولوجيا. | مغلق |

## المحتوى وSoraDNS وحزم Musubi {#content-soradns-and-musubi-packages}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `PublishContentBundle`، `RetireContentBundle` | نشر حزمة محتوى أو سحبها من الخدمة. | التكوين، أو لاحقًا بعد أن تفعّل الحوكمة نشر المحتوى |
| `PublishDirectory`، `RevokeResolver`، `UnrevokeResolver`، `AddReleaseSigner`، `RemoveReleaseSigner`، `SetDirectoryRotationPolicy` | إدارة دليل محلّلات الأسماء في SoraDNS. | التكوين |
| `SubmitDirectoryDraft` | إرسال مسودة دليل SoraDNS. | وحدة التنفيذ |
| `RegisterMusubiNamespaceBindingV1`، `RegisterMusubiArchiveV1`، `RegisterMusubiProviderBundleAttestationV1`، `AddMusubiArchiveLocationV1`، `PublishMusubiReleaseV1`، `AdvanceMusubiPinOutboxV1`، `CheckMusubiPinOutboxV1` | نشر حزمة [Musubi](/ar/guide/tutorials/musubi.md). | افتراضي |
| `RetireMusubiArchiveLocationV1`، `SetMusubiReleaseYankV1`، `SetMusubiPackageMetadataV1`، `SetMusubiArtifactTakedownV1`، `SetMusubiRegistryPolicyV1`، `RecoverMusubiPackageV1`، `AssertMusubiReleaseDigestV1` | صيانة الحزم والسجل. | وحدة التنفيذ |
| `InviteMusubiPackageMaintainerV1`، `AcceptMusubiPackageMaintainerV1`، `RevokeMusubiPackageMaintainerInvitationV1`، `SetMusubiPackageMaintainerRoleV1`، `RemoveMusubiPackageMaintainerV1` | إدارة القائمين على صيانة الحزم. | وحدة التنفيذ |
| `RegisterMusubiAliasV1`، `RetargetMusubiAliasV1` | إدارة الأسماء المستعارة العامة للحزم. | وحدة التنفيذ |

## المكالمات وVPN والألعاب وأوراكل البيانات والأموال دون اتصال {#calls-vpn-games-oracles-and-offline-money}

| التعليمات | الغرض | التوفر |
| --- | --- | --- |
| `CreateKaigi`، `JoinKaigi`، `LeaveKaigi`، `EndKaigi`، `RecordKaigiUsage` | إجراء مكالمات [Kaigi](/ar/guide/tutorials/kaigi.md). | افتراضي |
| `RegisterKaigiRelay`، `UnregisterKaigiRelay`، `SetKaigiRelayManifest`، `ReportKaigiRelayHealth` | إدارة عقد ترحيل Kaigi. | افتراضي |
| `SetKaigiMediaKeyV1`، `SetKaigiTariffV1`، `FundKaigiUsageV1`، `ClaimKaigiUsageV1`، `RefundKaigiUsageV1`، `PruneKaigiV1` | استخدام مفاتيح وسائط لكل عضو ومكالمات مدفوعة. | بعد التفعيل |
| `OpenVpnLeaseEscrow`، `SettleVpnLease`، `RefundExpiredVpnLease` | دفع ثمن إيجار [VPN](/ar/guide/security/vpn.md). | افتراضي |
| `RegisterExecutionProofProfileV1`، `VerifyExecutionProofV1` | التحقق من إثباتات تنفيذ البرامج. | افتراضي |
| `OpenGameSessionV1`، `JoinGameSessionV1`، `StartGameSessionV1`، `CommitGameCheckpointV1`، `CommitGameInputsV1`، `RevealGameInputsV1`، `ChallengeGameSessionV1`، `AdvanceGameDeadlineV1`، `SettleGameSessionV1`، `ExpireGameSessionV1`، `ClaimGamePayoutV1`، `StakeGameItemV1` | تشغيل جلسة لعب وتسوية رهاناتها. | افتراضي |
| `CommitStockCheckpointV1`، `SettleStockSessionV1` | تسجيل نقطة تحقق لجلسة إعادة تنفيذ Stock وتسوية الجلسة. | بعد التفعيل |
| `InstallGamePartitionV1`، `RegisterGamePartitionPeerV1`، `SeedGameUnitV1`، `AdvanceGameUnitV1`، `ExportGameUnitV1`، `ImportGameUnitV1`، `RequestGameUnitExportV1`، `ReserveGameUnitImportV1`، `ExportReservedGameUnitV1`، `ImportReservedGameUnitV1`، `AcknowledgeGameUnitImportV1`، `CancelGameUnitExportRequestV1`، `CancelReservedGameUnitImportV1` | تقسيم لعبة على عدة دفاتر أستاذ ونقل الوحدات بينها. | بعد التفعيل |
| `RegisterOracleFeed`، `SubmitOracleObservation`، `AggregateOracleFeed`، `OpenOracleDispute`، `ResolveOracleDispute`، `ProposeOracleChange`، `VoteOracleChangeStage`، `RollbackOracleChange`، `SubmitDefiOracleAttestation` | تشغيل موجزات أوراكل البيانات. | وحدة التنفيذ |
| `RecordTwitterBinding`، `RevokeTwitterBinding`، `ClaimTwitterFollowReward`، `SendToTwitter`، `CancelTwitterEscrow` | ربط حسابات التواصل الاجتماعي وإرسال المكافآت إليها. | وحدة التنفيذ |
| `KagemushaWalletLedgerV1` | تحميل أموال KAGEMUSHA المستخدمة دون اتصال واستردادها. | افتراضي |
| `InstallKagemushaSpartanProgramsV1`، `ActivateKagemushaSpartanV1`، `UnloadKagemushaSpartanV1` | استرداد أموال KAGEMUSHA بإثباتات Spartan. | بعد التفعيل |

للاطلاع على المخطط المعتمد من العقدة وعلى أمر يلتقطه، راجع [مخطط نموذج البيانات](./data-model-schema.md).

::: details مخطط: عائلات التعليمات الأساسية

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
