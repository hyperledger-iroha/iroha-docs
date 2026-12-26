---
translation_locale: ur
translation_source: /reference/instructions.md
translation_source_hash: eb48d6ec6a37b06814bcc2cb37b2326a8442773f9ca1b29e31ef228556b55cc4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Iroha کی خصوصی انسٹرکشنز {#iroha-special-instructions}

Iroha کی خصوصی انسٹرکشن (ISI) ایک ٹائپ شدہ کمانڈ ہے جو لیجر کی حالت بدلتی ہے۔ یہ صفحہ ڈیٹا ماڈل میں شامل ہر بلٹ اِن انسٹرکشن کی فہرست دیتا ہے، تاکہ آپ SDK کے ساتھ استعمال کے لیے درست نام تلاش کر سکیں۔ مثالوں اور رہنمائی کے لیے [انسٹرکشنز](/ur/blockchain/instructions.md) دیکھیں۔

## دستیابی {#availability}

کوئی انسٹرکشن ڈیٹا ماڈل میں موجود ہو سکتی ہے، چاہے وہ ہر نیٹ ورک پر قابلِ استعمال نہ ہو۔ نیچے کی جدولیں ڈیفالٹ ایگزیکیوٹر کے تحت یہ قدریں استعمال کرتی ہیں:

| دستیابی | مطلب |
| --- | --- |
| ڈیفالٹ | ہر نیٹ ورک یہ انسٹرکشن قبول کرتا ہے، بشرطیکہ [اجازتیں](/ur/reference/permissions.md) موجود ہوں۔ |
| جینیسس | نیٹ ورک یہ انسٹرکشن صرف جینیسس بلاک میں قبول کرتا ہے۔ |
| فعال سازی | نیٹ ورک اس انسٹرکشن کو اس وقت تک رد کرتا ہے جب تک گورننس کے تحت تبدیلیوں کا کوئی سیٹ اس کا فیچر فعال نہ کر دے۔ |
| ایگزیکیوٹر | ڈیفالٹ ایگزیکیوٹر اس انسٹرکشن کو رد کرتا ہے۔ نیٹ ورک کو ایسا ایگزیکیوٹر انسٹال کرنا ہوگا جو اسے قبول کرے۔ |
| بند | ڈیٹا ماڈل اس انسٹرکشن کو ڈیکوڈ کر سکتا ہے، مگر کوئی نیٹ ورک اسے چلا نہیں سکتا۔ |

## بنیادی انسٹرکشنز {#core-instructions}

`RegisterBox` جیسے باکس کئی آبجیکٹ ٹائپس پر ہونے والے ایک ہی آپریشن کو یکجا کرتے ہیں۔ یہ سب ڈیفالٹ طور پر دستیاب ہیں۔

| انسٹرکشن | اقسام |
| --- | --- |
| [`RegisterBox`](/ur/blockchain/instructions.md#un-register) | `Peer` (`RegisterPeerWithPop`), `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`UnregisterBox`](/ur/blockchain/instructions.md#un-register) | `Peer`, `Domain`, `Account`, `AssetDefinition`, `Nft`, `Role`, `Trigger` |
| [`MintBox`](/ur/blockchain/instructions.md#mint-burn) | `Asset` کی مقدار، `TriggerRepetitions` |
| [`BurnBox`](/ur/blockchain/instructions.md#mint-burn) | `Asset` کی مقدار، `TriggerRepetitions` |
| [`TransferBox`](/ur/blockchain/instructions.md#transfer) | `Domain`، `AssetDefinition`، `Asset` کی مقدار، `Nft` |
| [`TransferAssetBatch`](/ur/blockchain/instructions.md#transfer) | ایک انسٹرکشن میں اثاثوں کی کئی منتقلیاں |
| [`SetKeyValueBox`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`، `Account`، `AssetDefinition`، `Nft`، `Trigger` کا میٹا ڈیٹا |
| [`RemoveKeyValueBox`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) | `Domain`، `Account`، `AssetDefinition`، `Nft`، `Trigger` کا میٹا ڈیٹا |
| `SetAssetKeyValue`، `RemoveAssetKeyValue` | ایک اثاثہ بیلنس کا میٹا ڈیٹا |
| [`GrantBox`](/ur/blockchain/instructions.md#grant-revoke) | `Permission` (`Grant<Permission, Account>`), `Role` (`Grant<RoleId, Account>`), `RolePermission` (`Grant<Permission, Role>`) |
| [`RevokeBox`](/ur/blockchain/instructions.md#grant-revoke) | `Permission` (`Revoke<Permission, Account>`), `Role` (`Revoke<RoleId, Account>`), `RolePermission` (`Revoke<Permission, Role>`) |
| [`SetParameter`](/ur/blockchain/instructions.md#setparameter) | چین پیرامیٹر کی اپ ڈیٹ |
| [`ExecuteTrigger`](/ur/blockchain/instructions.md#executetrigger) | ٹرگر پر عمل درآمد |
| [`Upgrade`](/ur/blockchain/instructions.md#other-instructions) | ایگزیکیوٹر کا اپ گریڈ |
| [`Log`](/ur/blockchain/instructions.md#other-instructions) | ایگزیکیوٹر کے لاگ کا اندراج |
| [`CustomInstruction`](/ur/blockchain/instructions.md#other-instructions) | ایگزیکیوٹر کا متعین کردہ JSON پے لوڈ۔ ڈیفالٹ ایگزیکیوٹر صرف ملٹی سگ پے لوڈز قبول کرتا ہے۔ |
| `Keepalive` | ایسا بلاک طلب کرتا ہے جو گورننس یا برج کا وہ کام لاگو کرے جس کا وقت آ چکا ہے |

عمومی `Register<Domain>` پے لوڈ جینیسس بلاک کے لیے مخصوص ہے۔ جینیسس کے بعد `EnsureAlias` سے ڈومینز بنائیں۔

رجسٹری میں `InvalidInstruction` بھی نظر آتا ہے۔ یہ ایسی انسٹرکشن کی جگہ رکھا گیا نشان ہے جسے نوڈ ڈیکوڈ نہیں کر سکا۔ اسے کبھی جمع نہ کرائیں۔

## اکاؤنٹس اور عرفی نام {#accounts-and-aliases}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `EnsureAlias` | ڈومین، ڈیٹا اسپیس کا عرفی نام یا اکاؤنٹ کا عرفی نام بنانا یا درست کرنا۔ | ڈیفالٹ |
| `RenewAliasLease`، `ConfigureAliasAutoRenew` | عرفی نام کی لیز کی دستی یا خودکار تجدید کرنا۔ | ڈیفالٹ |
| `RebindAccountAlias`، `CompareAndSetPrimaryAccountAlias` | عرفی نام کو کسی دوسرے اکاؤنٹ سے جوڑنا، یا اکاؤنٹ کا مرکزی عرفی نام چننا۔ | ڈیفالٹ |
| `SetAssetDefinitionAlias`، `SetContractAlias` | عرفی نام کو اثاثے کی تعریف یا کنٹریکٹ سے منسلک کرنا۔ | ڈیفالٹ |
| `AddSignatory`، `RemoveSignatory`، `SetAccountQuorum` | ملٹی سگ اکاؤنٹ کے ارکان یا کورم تبدیل کرنا۔ | ڈیفالٹ |
| `ReplaceAccountController` | اکاؤنٹ کو کنٹرول کرنے والی کلید یا ملٹی سگ پالیسی بدلنا۔ | ڈیفالٹ |
| `SetAccountRecoveryPolicy`، `ClearAccountRecoveryPolicy` | وہ محافظ چننا جو اکاؤنٹ بحال کر سکتے ہیں۔ | ڈیفالٹ |
| `ProposeAccountRecovery`، `ApproveAccountRecovery`، `CancelAccountRecovery`، `FinalizeAccountRecovery` | ایک اکاؤنٹ کی بحالی کا عمل چلانا۔ | ڈیفالٹ |
| `SetAccountSigningKeyV1` | آف چین دستخطی کلید نصب کرنا یا واپس لینا۔ | فعال سازی |
| `RegisterIdentifierPolicy`، `ActivateIdentifierPolicy`، `ClaimIdentifier`، `RevokeIdentifier` | اکاؤنٹ کی طرف اشارہ کرنے والے نجی آئیڈینٹیفائرز، جیسے ای میل ایڈریس، کا انتظام کرنا۔ | ڈیفالٹ |

[اکاؤنٹس](/ur/blockchain/accounts.md) اور [ڈومینز](/ur/blockchain/domains.md) دیکھیں۔

## اثاثے {#assets}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `RegisterDataspaceAssetDefinition` | ایسے اثاثے کی تعریف رجسٹر کرنا جو براہِ راست کسی ڈیٹا اسپیس کی ملکیت ہو۔ | ڈیفالٹ |
| `SetAssetTransferAvailability` | ایک اکاؤنٹ کے لیے آنے اور جانے والی منتقلیاں فعال یا غیر فعال کرنا۔ | ڈیفالٹ |
| `SetAssetTransferBlacklist` | ایک اکاؤنٹ سے باہر جانے والی منتقلیاں روکنا یا ان کی اجازت دینا۔ | ڈیفالٹ |
| `SetAssetTransferControl` | باہر جانے والی منتقلیوں کی یومیہ، ہفتہ وار اور ماہانہ حدیں مقرر کرنا۔ | ڈیفالٹ |
| `SetAssetHoldingLimit` | وہ سب سے بڑا بیلنس مقرر کرنا جو ایک اکاؤنٹ رکھ سکتا ہے۔ | ڈیفالٹ |
| `ActivateRetailDailyLimitV1`، `BindRetailIdentityV1`، `RetailMonetaryMovementV1` | ایسا اثاثہ جاری کرنا جس میں ہر شخص کے لیے ایک یومیہ حد ہو۔ | ڈیفالٹ |
| `SetAssetUidPolicyV1`، `SetAssetUidPolicyReaderV1` | ایک ہی شخص کے تمام اکاؤنٹس پر ایک پالیسی لاگو کرنا۔ | ڈیفالٹ |
| `ActivateAssetUidEnrollmentV1`، `SetAssetUidSystemAccountV1` | لازم کرنا کہ اثاثہ رکھنے والے ہر اکاؤنٹ کی درجہ بندی کی گئی ہو۔ | ڈیفالٹ |
| `SetAssetFiV1`، `SetAssetFiLinkAttestationV1`، `SetAssetFiLinkV1`، `TransferToLinkedFiV1` | والیٹس کو مالیاتی اداروں سے جوڑنا اور رقم منسلک ادارے کو منتقل کرنا۔ | ڈیفالٹ |
| `AssertAssetFiContextV1`، `AssertAssetFiTransferReceiptV1` | اگر ادارے کا ریکارڈ میل نہ کھائے تو ٹرانزیکشن کو ناکام کرنا۔ | ڈیفالٹ |
| `InitializeAssetEscrowReadScopeV1` | اثاثے کو تیار کرنا تاکہ اس کا مالک اس کے تمام ایسکرو کی فہرست دیکھ سکے۔ | ڈیفالٹ |

[اثاثے](/ur/blockchain/assets.md) اور [مالیاتی انسٹرومنٹس](/ur/blockchain/financial-instruments.md) دیکھیں۔

## ایسکرو {#escrow}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| [اثاثوں کا بلٹ اِن ایسکرو](/ur/blockchain/escrow.md) | `OpenAssetEscrow`، `AcceptAssetEscrow`، `MarkEscrowPaymentSent`، `ReleaseAssetEscrow`، `CancelAssetEscrow`، `OpenEscrowDispute`، `ResolveEscrowDispute` | ڈیفالٹ |
| [اثاثوں کے عام لاکس](/ur/blockchain/escrow.md#generic-asset-locks) | `OpenAssetLock`، `DrawdownAssetLock`، `CancelAssetLock`، `ExpireAssetLock` | ڈیفالٹ |
| [مشروط ایسکرو](/ur/blockchain/escrow.md#conditional-escrow) | `OpenConditionalEscrow`، `AttestEscrowCondition`، `ExpireConditionalEscrow` | ڈیفالٹ |
| [کنٹریکٹ کے زیرِ کنٹرول لاکس](/ur/blockchain/escrow.md#contract-controlled-locks) | `OpenControlledAssetLockV1`، `DrawdownControlledAssetLockV1`، `CancelControlledAssetLockV1`، `ExpireControlledAssetLockV1` | ڈیفالٹ، کنٹریکٹ کے اندر سے |

## مالیاتی انسٹرومنٹس {#financial-instruments}

[مالیاتی انسٹرومنٹس](/ur/blockchain/financial-instruments.md) کا صفحہ ہر گروپ کی وضاحت کرتا ہے۔

| انسٹرکشن | ویریئنٹس | دستیابی |
| --- | --- | --- |
| `BondInstructionBox` | `Register`، `RecordCashflow`، `FundCashflow`، `ClaimCashflow`، `CloseCashflow`، `Call`، `DeclareDefault`، `ReplacePayingAgent`، `RetireTreasuryUnits` | ڈیفالٹ |
| `RepoInstructionBox` | `Initiate`، `Reverse`، `MarginCall` | ڈیفالٹ |
| `SettlementInstructionBox` | `Dvp`، `Pvp`، `Atomic`، `SetFxCorridorPolicy`، `FundFxCorridorEscrow`، `RefundFxCorridorEscrow`، `SettleFxCorridor` | ڈیفالٹ |
| [`RwaInstructionBox`](/ur/blockchain/rwas.md) | `Register`، `Transfer`، `Merge`، `Redeem`، `Freeze`، `Unfreeze`، `Hold`، `Release`، `ForceTransfer`، `SetControls`، `SetKeyValue`، `RemoveKeyValue` | ایگزیکیوٹر |
| `OfferNftV1`، `BuyNftV1`، `CancelNftOfferV1` | — | ایگزیکیوٹر |
| `DeFiInstructionBox` | `SubmitIntent`، `SettleIntent`، `RegisterVault`، `VaultRequest`، `RegisterOperator`، `OperatorHeartbeat`، `ConfigureAmmHook`، `HookExecution`، `RegisterMarginMarket`، `UpdateMarginAccount`، `RegisterRwaMarket`، `ReportRwaNav` | ایگزیکیوٹر |

## اسمارٹ کنٹریکٹس {#smart-contracts}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `RegisterSmartContractBytes`، `RegisterSmartContractCode` | پہلے کنٹریکٹ کا بائٹ کوڈ، پھر اس کا مینی فیسٹ محفوظ کرنا۔ | ڈیفالٹ |
| `UploadSmartContractCodeChunk`، `FinalizeSmartContractCodeUpload`، `CancelSmartContractCodeUpload` | بڑا بائٹ کوڈ چنکس میں اپ لوڈ کرنا۔ | ڈیفالٹ |
| `RemoveSmartContractBytes` | غیر استعمال شدہ بائٹ کوڈ ہٹانا۔ | ڈیفالٹ |
| `CommitContractDeployment` | محفوظ کوڈ کو نئے یا موجودہ کنٹریکٹ ایڈریس پر ڈیپلائے کرنا۔ | ڈیفالٹ |
| `ActivateContractInstance`، `DeactivateContractInstance` | کوڈ کو کنٹریکٹ ایڈریس سے منسلک کرنا، یا اسے معطل کرنا۔ | ڈیفالٹ |
| `OfferContractOwnership`، `AcceptContractOwnership`، `CancelContractOwnershipOffer` | کنٹریکٹ کسی دوسرے مالک کو منتقل کرنا۔ | ڈیفالٹ |
| `SetContractParliamentDelegation` | پارلیمنٹ کو کنٹریکٹ اپ گریڈ یا معطل کرنے کی اجازت دینا، یا یہ اجازت ختم کرنا۔ | ڈیفالٹ |
| `RegisterCurrentBindingTriggerV1`، `ProposeCurrentBindingMultisigV1` | ایسا ٹرگر یا ایسی ملٹی سگ تجویز رجسٹر کرنا جو وہی کوڈ استعمال کرے جو چلنے کے وقت فعال ہو۔ | فعال سازی |
| `RegisterSmartContractCodeC10V1`، `RegisterTriggerC10V1` | C10 رن ٹائم سروس کے لیے کوڈ اور ٹرگرز رجسٹر کرنا۔ | فعال سازی |

[اسمارٹ کنٹریکٹس](/ur/blockchain/smart-contracts.md) دیکھیں۔

## نجی تصفیہ اور سواپس {#private-settlement-and-swaps}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| [اٹامک نجی تصفیہ](/ur/blockchain/instructions.md#atomic-private-settlement) | `ActivatePrivateSettlementPoolV1`، `RotatePrivateSettlementPoolPolicyV1`، `RegisterAtomicPrivateSettlementPrepareV1`، `FinalizeAtomicPrivateSettlementV1`، `AbortAtomicPrivateSettlementV1` | ڈیفالٹ، مگر نوڈ کا فیچر بند ہے |
| پیڈنگ والے تصفیہ پولز | `ActivatePaddedPrivateSettlementPoolV1`، `RotatePaddedPrivateSettlementPoolPolicyV1` | فعال سازی |
| نجی سواپس | `RegisterPrivateSwapPoolV1`، `UpdatePrivateSwapPoolV1`، `RegisterPricedSettlementPrepareV1`، `RecordPricedSettlementCommitV1`، `ReleaseExpiredPricedSettlementV1` | فعال سازی |

## رازداری اور زیرو نالج ثبوت {#privacy-and-zero-knowledge-proofs}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `VerifyProof`، `PruneProofs` | ثبوت کی تصدیق کر کے اس کا ریکارڈ رکھنا، یا پرانے ریکارڈ ہٹانا۔ | ڈیفالٹ |
| `RegisterVerifyingKey`، `UpdateVerifyingKey` | تصدیقی کلیدوں کا انتظام کرنا۔ | جینیسس |
| `RegisterZkAsset`، `ScheduleConfidentialPolicyTransition`، `CancelConfidentialPolicyTransition` | طے کرنا کہ اثاثہ رازدارانہ طور پر کیسے رکھا جا سکتا ہے۔ | جینیسس |
| `CreateElection`، `SubmitBallot`، `FinalizeElection` | زیرو نالج انتخاب چلانا۔ | ایگزیکیوٹر |
| `PublishPedersenParams`، `SetPedersenParamsLifecycle`، `PublishPoseidonParams`، `SetPoseidonParamsLifecycle` | رازدارانہ پیرامیٹرز کا انتظام کرنا۔ | ایگزیکیوٹر |
| `SubmitPrivacyProofV1`، `SubmitPrivacyZkX509CertificateV1` | کسی رازداری پروٹوکول کو ثبوت جمع کرانا۔ | ڈیفالٹ |
| `PublishPrivacyRootV1`، `SchedulePrivacyConsensusPolicyUpdateV1`، `SchedulePrivacyProtocolLimitsUpdateV1` | روٹ ہیش شائع کرنا اور پالیسی یا حدود کی تبدیلیاں شیڈول کرنا۔ | ڈیفالٹ |
| `BootstrapPrivacyOrchardPoolV1`، `BootstrapPrivacyProofManagedPoolV1`، `BootstrapPrivacyPgcAccountsV1`، `BootstrapPrivacyZkAmsRegistryV1` | رازداری پروٹوکول کی ابتدائی حالت بنانا۔ | ڈیفالٹ |
| `RegisterPrivacyZkAcePolicyV1`، `RotatePrivacyZkAcePolicyV1`، `RevokePrivacyZkAcePolicyV1` | zkACE پالیسیوں کا انتظام کرنا۔ | ڈیفالٹ |
| `RegisterPrivacyBootleLanternIssuerPolicyV1`، `RotatePrivacyBootleLanternIssuerPolicyV1`، `RevokePrivacyBootleLanternIssuerPolicyV1` | Bootle–Lantern جاری کنندہ کی پالیسیوں کا انتظام کرنا۔ | ڈیفالٹ |
| `RegisterPrivacyVegaIssuerV1`، `RotatePrivacyVegaIssuerV1`، `RevokePrivacyVegaIssuerV1` | Vega جاری کنندگان کا انتظام کرنا۔ | ڈیفالٹ |
| `RegisterPrivacyZkX509TrustAnchorV1`، `RotatePrivacyZkX509TrustAnchorV1`، `RevokePrivacyZkX509TrustAnchorV1` | zk-X.509 ٹرسٹ اینکرز کا انتظام کرنا۔ | ڈیفالٹ |
| `RegisterPrivacyZkX509CertificatePolicyV1`، `RotatePrivacyZkX509CertificatePolicyV1`، `RevokePrivacyZkX509CertificatePolicyV1` | zk-X.509 سرٹیفکیٹ پالیسیوں کا انتظام کرنا۔ | ڈیفالٹ |
| `RegisterPrivacyZkX509CrlV1`، `RotatePrivacyZkX509CrlV1`، `RevokePrivacyZkX509CrlV1` | zk-X.509 منسوخی کی فہرستوں کا انتظام کرنا۔ | ڈیفالٹ |
| `BootstrapPrivacyIronwoodPoolV1`، `SubmitPrivacyIronwoodProofV1`، `SchedulePrivacyIronwoodLimitsUpdateV1` | Ironwood پول چلانا۔ | فعال سازی |
| `RegisterRamLfeProgramPolicy`، `ActivateRamLfeProgramPolicy`، `DeactivateRamLfeProgramPolicy` | [RAM-LFE](/ur/blockchain/ram-lfe.md) پروگراموں کا انتظام کرنا۔ | ڈیفالٹ |

[گمنام ٹرانزیکشنز](/ur/blockchain/anonymous-transactions.md) دیکھیں۔

## پیئرز، اسٹیکنگ اور فیس {#peers-staking-and-fees}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `RegisterCommitteePeerWithPop` | کلید کی ملکیت کے ثبوت کے ساتھ کمیٹی کا پیئر رجسٹر کرنا۔ | ڈیفالٹ |
| `RegisterConsensusKey`، `RotateConsensusKey`، `DisableConsensusKey`، `ApplyThresholdKeyLifecycleCertificateV1` | اتفاقِ رائے کی کلیدوں کا انتظام کرنا۔ | ڈیفالٹ |
| `RegisterPublicLaneCandidate`، `RegisterPublicLaneValidator`، `ActivatePublicLaneValidator`، `ExitPublicLaneValidator`، `RebindPublicLaneValidatorPeer` | عوامی لین میں ویلیڈیٹر کے طور پر شامل ہونا، کام کرنا اور اسے چھوڑنا۔ | ڈیفالٹ |
| `BondPublicLaneStake`، `SchedulePublicLaneUnbond`، `FinalizePublicLaneUnbond`، `ClaimPublicLaneRewards` | اسٹیک کرنا، اسٹیک واپس نکالنا اور انعامات وصول کرنا۔ | ڈیفالٹ |
| `SlashPublicLaneValidator` | ویلیڈیٹر پر سلیشنگ لاگو کرنا (اسٹیک ضبط کرنا)۔ | جینیسس |
| `CreateFeeSponsorProgram`، `StageFeeSponsorProgramRevision`، `ActivateFeeSponsorProgramRevision`، `PauseFeeSponsorProgram`، `BeginCloseFeeSponsorProgram`، `CloseFeeSponsorProgram` | دوسرے اکاؤنٹس کی فیس ادا کرنے والے پروگرام کا انتظام کرنا۔ | ڈیفالٹ |
| `EnrollFeeSponsorBeneficiary`، `UnenrollFeeSponsorBeneficiary`، `FundFeeSponsorProgram`، `WithdrawFeeSponsorProgram`، `RegisterVerifiedFeeSponsorVaultAllocation` | اسپانسر پروگرام سے فائدہ اٹھانے والوں اور اس کے فنڈز کا انتظام کرنا۔ | ڈیفالٹ |

[اسٹیکنگ](/ur/blockchain/staking.md) اور [نجی ڈیٹا اسپیس کا فیس اسپانسر](/ur/get-started/private-dataspace-fee-sponsor.md) دیکھیں۔

## ڈیٹا اسپیسز {#dataspaces}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `RegisterPrivateDataspace`، `AnchorPrivateDataspace` | نجی ڈیٹا اسپیس رجسٹر کرنا اور اس کی حالت کو اینکر کرنا۔ | ڈیفالٹ |
| `PublishSpaceDirectoryManifest`، `RevokeSpaceDirectoryManifest`، `ExpireSpaceDirectoryManifest` | صلاحیت کے مینی فیسٹس کا انتظام کرنا۔ | ڈیفالٹ |
| `RegisterAmxDataspaceV1`، `RegisterAmxParticipantV1`، `BeginAmxV1`، `PrepareAmxV1`، `SettleAmxV1`، `ExpireAmxV1`، `RelayAmxPreparedV1`، `RelayAmxHandoffV1`، `RelayGlobalAmxHandoffV1` | ایک اٹامک ٹرانزیکشن (AMX) میں ڈیٹا اسپیسز کے درمیان اثاثے منتقل کرنا۔ | ڈیفالٹ |
| `RegisterDomainCommittee`، `SetDomainEndorsementPolicy`، `SubmitDomainEndorsement` | ڈومین کی تائیدات کا انتظام کرنا۔ | ایگزیکیوٹر |

[SORA Nexus کی سروسز](/ur/blockchain/sora-nexus-services.md) دیکھیں۔

## گورننس اور رن ٹائم {#governance-and-runtime}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `ProposeDeployContract`، `ProposeContractLifecycleGovernance`، `ProposeContractEmergencyHold` | محفوظ کنٹریکٹ کی ڈیپلائمنٹ، لائف سائیکل کی تبدیلی یا ہنگامی روک تجویز کرنا۔ | ڈیفالٹ |
| `ProposeGlobalDataTriggerPermissionGovernance` | ڈیٹا ٹرگر کی عالمی اجازت دینے یا واپس لینے کی تجویز پیش کرنا۔ | ڈیفالٹ |
| `ProposeRuntimeUpgradeProposal` | رن ٹائم کی تبدیلیوں کا سیٹ تجویز کرنا۔ | ڈیفالٹ |
| `ProposeEndorsedRuntimeUpgradeProposal` | ویلیڈیٹرز کی تائیدات کے ساتھ رن ٹائم کی تبدیلیوں کا سیٹ تجویز کرنا۔ | فعال سازی |
| `ProposeSccpRouteGovernance`، `ProposeSorafsProviderGovernance`، `ProposeValidationFeePolicy`، `ProposeValidationFeePayoutLifecycle` | SCCP، SoraFS فراہم کنندہ یا توثیقی فیس کی تبدیلیاں تجویز کرنا۔ | ڈیفالٹ |
| `CreateParliamentGovernanceAttemptV1`، `SubmitParliamentLifecycleTransitionV1` | پارلیمنٹ کی کارروائی شروع کرنا اور اسے آگے بڑھانا۔ | ڈیفالٹ |
| `CastZkBallot`، `CastPlainBallot`، `UpdatePlainConviction` | ریفرنڈم میں ووٹ دینا۔ | ڈیفالٹ |
| `SlashGovernanceLock`، `RestituteGovernanceLock` | گورننس بانڈ ضبط کرنا یا واپس کرنا۔ | ڈیفالٹ |
| `RegisterCitizen`، `UnregisterCitizen` | شہریوں کی رجسٹری میں شامل ہونا یا اسے چھوڑنا۔ | ڈیفالٹ |
| `SubmitAgendaProposal` | ایجنڈا کونسل کو تجویز جمع کرانا۔ | ڈیفالٹ |
| `CreateAnonymousRuntimeUpgradeAttemptV1`، `CreateAnonymousParliamentAttemptV1`، `SubmitAnonymousParliamentTransitionV1`، `RegisterParliamentCredentialV1` | گمنام بیلٹس کے ساتھ پارلیمنٹ کی ووٹنگ کرانا۔ | فعال سازی |
| `AttestRuntimeSupportV1`، `ContainRuntimeV1` | رن ٹائم کی تبدیلی کی معاونت کا تصدیق نامہ دینا، یا خراب تبدیلی کو محدود کرنا۔ | ڈیفالٹ |
| `RegisterRuntimeObligationV1`، `RegisterContractRuntimeObligationV1`، `CompleteRuntimeObligationV1` | ان مراحل کو رن ٹائم کی تبدیلیوں کے دوران محفوظ رکھنا جو کسی کھلی ذمہ داری کو پورا کرتے ہیں۔ | فعال سازی |
| `RatifyRuntimeAdoptionAnchorV1`، `RaiseRuntimeStartupFloorV1`، `RetireRuntimeDefinitionV1`، `StageRuntimeCarrierArtifactV1` | نیٹ ورک کے رن ٹائم کی تاریخ برقرار رکھنا۔ | فعال سازی |
| `AuthorizeChildRuntimeActionV1`، `AttestChildRuntimeSupportV1` | ذیلی نیٹ ورک کے رن ٹائم کا انتظام کرنا۔ | فعال سازی |
| `ScheduleParliamentCandidateActivationV1`، `ScheduleTairaParliamentBootstrapV1`، `ScheduleTairaTimeIronwoodV1`، `ScheduleTairaKeyedStateV1`، `ScheduleTairaReadScopeV1` | رن ٹائم کی ایک مخصوص فعال سازی شیڈول کرنا۔ | فعال سازی |

[گورننس](/ur/blockchain/governance.md) دیکھیں۔

## برجز {#bridges}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `SubmitBridgeProof`، `RecordBridgeReceipt` | برج کا ثبوت جمع کرانا اور اس کی رسید درج کرنا۔ | ڈیفالٹ |
| `InitializeSccpV1` | SORA Cross-Chain Protocol (SCCP) سیٹ اپ کرنا۔ SCCP کی دوسری انسٹرکشنز کو اس کی ضرورت ہوتی ہے۔ | جینیسس |
| `RecordSccpMessage`، `SubmitSccpInboundMessageV1`، `SettleSccpV1`، `SubmitSccpOutboundVoidV1` | SCCP پیغامات بھیجنا اور ان کا تصفیہ کرنا۔ | ڈیفالٹ |
| `AdvanceSccpLightClientV1`، `ReportSccpLightClientEquivocationV1` | SCCP لائٹ کلائنٹ کو اپ ڈیٹ کرنا، یا متضاد ہیڈرز کی اطلاع دینا۔ | ڈیفالٹ |
| `SubmitSccpForgeryEvidenceV1`، `ProveSccpForgedMintV1` | جعلی SCCP پیغامات کی اطلاع دینا۔ | ڈیفالٹ |
| `AcceptSccpPausePanelSeatV1`، `EndorseSccpFastPauseV1` | SCCP روٹ کو تیزی سے عارضی طور پر روکنا۔ | ڈیفالٹ |
| `FundSccpReconciliationV1`، `ProveSccpRotationV1` | روٹ کی مطابقت کاری کے لیے رقم فراہم کرنا، یا کلید کی تبدیلی ثابت کرنا۔ | فعال سازی |

## Soracloud {#soracloud}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `DeploySoracloudService`، `UpgradeSoracloudService`، `RollbackSoracloudService`، `AdvanceSoracloudRollout`، `DeploySoracloudAppInfra`، `UpgradeSoracloudAppInfra` | سروسز ڈیپلائے اور اپ ڈیٹ کرنا۔ | ڈیفالٹ |
| `SetSoracloudServiceConfig`، `DeleteSoracloudServiceConfig`، `SetSoracloudServiceSecret`، `DeleteSoracloudServiceSecret`، `MutateSoracloudState` | سروس کی کنفیگریشن، خفیہ قدروں اور حالت کا انتظام کرنا۔ | ڈیفالٹ |
| `RecordSoracloudRuntimeReceipt`، `ReportSoracloudServiceLeaseUsage` | سروس کا عمل درآمد اور استعمال درج کرنا۔ | ڈیفالٹ |
| `AdvertiseSoracloudInrouHost`، `WithdrawSoracloudInrouHost`، `ReconcileSoracloudInrouPlacements`، `SetSoracloudInrouReplicaRuntimeState`، `ClearSoracloudInrouReplicaRuntimeState` | Inrou ہوسٹس اور ریپلیکاز کا انتظام کرنا۔ | ڈیفالٹ |
| `DeploySoracloudAgentApartment`، `RenewSoracloudAgentLease`، `RestartSoracloudAgentApartment`، `RevokeSoracloudAgentPolicy`، `AllowSoracloudAgentAutonomyArtifact`، `RunSoracloudAgentAutonomy`، `RecordSoracloudAgentAutonomyExecution` | ایجنٹس چلانا۔ | ڈیفالٹ |
| `RequestSoracloudAgentWalletSpend`، `ApproveSoracloudAgentWalletSpend`، `EnqueueSoracloudAgentMessage`، `AcknowledgeSoracloudAgentMessage` | ایجنٹ کے اخراجات اور پیغامات کا انتظام کرنا۔ | ڈیفالٹ |
| `StartSoracloudTrainingJob`، `CheckpointSoracloudTrainingJob`، `RetrySoracloudTrainingJob` | ٹریننگ جابز پر نظر رکھنا۔ | ڈیفالٹ |
| `RegisterSoracloudModelArtifact`، `RegisterSoracloudModelWeight`، `PromoteSoracloudModelWeight`، `RollbackSoracloudModelWeight`، `RegisterSoracloudUploadedModelBundle`، `FinalizeSoracloudUploadedModelBundle` | ماڈلز اور ویٹس کا انتظام کرنا۔ | ڈیفالٹ |
| `JoinSoracloudHfSharedLease`، `LeaveSoracloudHfSharedLease`، `RenewSoracloudHfSharedLease` | ہوسٹ کیے گئے ماڈل کی لیز میں شراکت کرنا۔ | ڈیفالٹ |
| `RegisterSoracloudFhePolicy`، `RotateSoracloudFhePolicy`، `RevokeSoracloudFhePolicy`، `RunSoracloudFheJob`، `RecordSoracloudDecryptionRequest` | انکرپٹ شدہ ڈیٹا پر حساب کرنا۔ | ڈیفالٹ |
| `RecordSoracloudMailboxMessage`، `ApplySoracloudOrderedMailboxResult` | ترتیب وار میل باکس۔ | بند |

## SoraFS {#sorafs}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `RegisterPinManifest`، `ApprovePinManifest`، `RetirePinManifest`، `BindManifestAlias`، `AssertSorafsPublicationV1` | پن شدہ مواد کا انتظام کرنا۔ | ڈیفالٹ |
| `InitializeSorafsProviderAdmissionV1`، `SetProviderIngestCompletionAuthority`، `RevokeProviderIngestCompletionAuthority` | اسٹوریج فراہم کنندہ سیٹ اپ کرنا۔ | ڈیفالٹ |
| `ProposeSorafsAuthorityGovernanceV1`، `CreateSorafsAuthorityParliamentAttemptV1` | SoraFS کے مجاز اکاؤنٹس میں تبدیلیاں تجویز کرنا۔ | فعال سازی |
| `RegisterCapacityDeclaration`، `RecordCapacityTelemetry`، `RegisterCapacityDispute`، `ResolveSorafsCapacityDispute` | اسٹوریج کی گنجائش ظاہر کرنا اور اس پر تنازعہ اٹھانا۔ | ڈیفالٹ |
| `IssueReplicationOrder`، `CompleteReplicationOrder`، `ReviseReplicationOrderAssignments`، `ExpireReplicationOrder` | ریپلیکیشن آرڈرز کا انتظام کرنا۔ | ڈیفالٹ |
| `SetPricingSchedule`، `UpsertProviderCredit` | قیمتیں اور فراہم کنندہ کا کریڈٹ مقرر کرنا۔ | ڈیفالٹ |
| `SetSorafsOrderbookPolicy`، `SubmitSorafsOrderbookOrder`، `CancelSorafsOrderbookOrder`، `MatchSorafsOrderbook`، `MaintainSorafsOrderbook`، `RecordSorafsOrderbookSettlementReceipt` | آرڈر بک میں اسٹوریج کی خرید و فروخت کرنا۔ | ڈیفالٹ |
| `SetSorafsReservePolicy`، `RegisterSorafsReserveAccount`، `RequestSorafsReserveMovement`، `DecideSorafsReserveMovement`، `ChargeSorafsReserveRent`، `AdvanceSorafsReserveLifecycle`، `DrawSorafsReserveCredit`، `RepaySorafsReserveCredit`، `SubmitSorafsReserveAppeal`، `DecideSorafsReserveAppeal` | فراہم کنندگان کے ریزرو اور کرائے کا انتظام کرنا۔ | ڈیفالٹ |
| `SubmitSorafsRepairTask`، `ApplySorafsRepairTaskAction`، `SubmitSorafsRepairAppeal` | محفوظ ڈیٹا کی مرمت کرنا۔ | ڈیفالٹ |
| `ApplySorafsRepairV1` | مرمت کی تعریفیں منتخب کر کے SoraFS کی مرمت شروع کرنا، ہر نیٹ ورک پر ایک بار۔ | فعال سازی |
| `SetSorafsProofOutcomeSignerPolicy`، `SubmitSorafsProofOutcome` | اسٹوریج کے ثبوتوں کے نتائج درج کرنا۔ | ڈیفالٹ |
| `SetSorafsPopIssuerPolicy`، `CommitSorafsPopCredentialBatch`، `PublishSorafsPopRevocationList` | PoP اسناد کا انتظام کرنا۔ | ڈیفالٹ |
| `SetSorafsReputationJournalAuthorityPolicy`، `AppendSorafsPorReputationJournalEntry`، `AppendSorafsStreamTokenReputationJournalEntry` | فراہم کنندہ کی ساکھ درج کرنا۔ | ڈیفالٹ |
| `SetSorafsModerationPolicy`، `SubmitSorafsModerationAppeal`، `RegisterSorafsModerationJurorEligibility`، `FinalizeSorafsModerationSortition`، `AcceptSorafsModerationJurorAssignment`، `ActivateSorafsModerationCase`، `SubmitSorafsModerationCommit`، `SubmitSorafsModerationReveal`، `RaiseSorafsModerationChallenge`، `ResolveSorafsModerationChallenge`، `ExpireSorafsModerationChallenge`، `FinalizeSorafsModerationCase` | ماڈریشن کے کیس چلانا۔ | ڈیفالٹ |
| `MutateSorafsStreamTokenCustody`، `MutateSorafsStreamTokenAuthority`، `MutateSorafsStreamTokenGateway`، `MutateSorafsFinalPromotionAuthority`، `MutateSorafsFinalPromotionAccountCustody` | اسٹریم ٹوکن اور ریلیز کے مجاز اکاؤنٹس کا انتظام کرنا۔ | ڈیفالٹ |
| `RegisterProviderOwner`، `UnregisterProviderOwner`، `MutateSorafsReleaseManifestAuthority`، `MutateSorafsTopologyAuthority` | فراہم کنندہ کی ملکیت، اور ریلیز مینی فیسٹ اور ٹوپولوجی کے مجاز اکاؤنٹس۔ | بند |

## مواد، SoraDNS اور Musubi پیکجز {#content-soradns-and-musubi-packages}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `PublishContentBundle`، `RetireContentBundle` | مواد کا بنڈل شائع کرنا یا واپس ہٹانا۔ | جینیسس، یا بعد میں جب گورننس مواد کی اشاعت فعال کر دے |
| `PublishDirectory`، `RevokeResolver`، `UnrevokeResolver`، `AddReleaseSigner`، `RemoveReleaseSigner`، `SetDirectoryRotationPolicy` | SoraDNS ریزولور ڈائریکٹری کا انتظام کرنا۔ | جینیسس |
| `SubmitDirectoryDraft` | SoraDNS ڈائریکٹری کا مسودہ جمع کرانا۔ | ایگزیکیوٹر |
| `RegisterMusubiNamespaceBindingV1`، `RegisterMusubiArchiveV1`، `RegisterMusubiProviderBundleAttestationV1`، `AddMusubiArchiveLocationV1`، `PublishMusubiReleaseV1`، `AdvanceMusubiPinOutboxV1`، `CheckMusubiPinOutboxV1` | [Musubi](/ur/guide/tutorials/musubi.md) پیکج شائع کرنا۔ | ڈیفالٹ |
| `RetireMusubiArchiveLocationV1`، `SetMusubiReleaseYankV1`، `SetMusubiPackageMetadataV1`، `SetMusubiArtifactTakedownV1`، `SetMusubiRegistryPolicyV1`، `RecoverMusubiPackageV1`، `AssertMusubiReleaseDigestV1` | پیکجز اور رجسٹری کی دیکھ بھال کرنا۔ | ایگزیکیوٹر |
| `InviteMusubiPackageMaintainerV1`، `AcceptMusubiPackageMaintainerV1`، `RevokeMusubiPackageMaintainerInvitationV1`، `SetMusubiPackageMaintainerRoleV1`، `RemoveMusubiPackageMaintainerV1` | پیکج کے منتظمین کا انتظام کرنا۔ | ایگزیکیوٹر |
| `RegisterMusubiAliasV1`، `RetargetMusubiAliasV1` | پیکجز کے عالمی عرفی ناموں کا انتظام کرنا۔ | ایگزیکیوٹر |

## کالز، VPN، گیمز، اوریکلز اور آف لائن رقم {#calls-vpn-games-oracles-and-offline-money}

| انسٹرکشنز | مقصد | دستیابی |
| --- | --- | --- |
| `CreateKaigi`، `JoinKaigi`، `LeaveKaigi`، `EndKaigi`، `RecordKaigiUsage` | [Kaigi](/ur/guide/tutorials/kaigi.md) کالز چلانا۔ | ڈیفالٹ |
| `RegisterKaigiRelay`، `UnregisterKaigiRelay`، `SetKaigiRelayManifest`، `ReportKaigiRelayHealth` | Kaigi ریلے کا انتظام کرنا۔ | ڈیفالٹ |
| `SetKaigiMediaKeyV1`، `SetKaigiTariffV1`، `FundKaigiUsageV1`، `ClaimKaigiUsageV1`، `RefundKaigiUsageV1`، `PruneKaigiV1` | ہر رکن کے لیے الگ میڈیا کلیدیں اور بامعاوضہ کالز استعمال کرنا۔ | فعال سازی |
| `OpenVpnLeaseEscrow`، `SettleVpnLease`، `RefundExpiredVpnLease` | [VPN](/ur/guide/security/vpn.md) لیز کی ادائیگی کرنا۔ | ڈیفالٹ |
| `RegisterExecutionProofProfileV1`، `VerifyExecutionProofV1` | پروگرام کے عمل درآمد کے ثبوتوں کی تصدیق کرنا۔ | ڈیفالٹ |
| `OpenGameSessionV1`، `JoinGameSessionV1`، `StartGameSessionV1`، `CommitGameCheckpointV1`، `CommitGameInputsV1`، `RevealGameInputsV1`، `ChallengeGameSessionV1`، `AdvanceGameDeadlineV1`، `SettleGameSessionV1`، `ExpireGameSessionV1`، `ClaimGamePayoutV1`، `StakeGameItemV1` | گیم سیشن چلانا اور اس پر لگائی گئی رقوم کا تصفیہ کرنا۔ | ڈیفالٹ |
| `CommitStockCheckpointV1`، `SettleStockSessionV1` | Stock ری پلے سیشن کا چیک پوائنٹ بنانا اور تصفیہ کرنا۔ | فعال سازی |
| `InstallGamePartitionV1`، `RegisterGamePartitionPeerV1`، `SeedGameUnitV1`، `AdvanceGameUnitV1`، `ExportGameUnitV1`، `ImportGameUnitV1`، `RequestGameUnitExportV1`، `ReserveGameUnitImportV1`، `ExportReservedGameUnitV1`، `ImportReservedGameUnitV1`، `AcknowledgeGameUnitImportV1`، `CancelGameUnitExportRequestV1`، `CancelReservedGameUnitImportV1` | گیم کو کئی لیجرز میں تقسیم کرنا اور ان کے درمیان یونٹس منتقل کرنا۔ | فعال سازی |
| `RegisterOracleFeed`، `SubmitOracleObservation`، `AggregateOracleFeed`، `OpenOracleDispute`، `ResolveOracleDispute`، `ProposeOracleChange`، `VoteOracleChangeStage`، `RollbackOracleChange`، `SubmitDefiOracleAttestation` | اوریکل فیڈز چلانا۔ | ایگزیکیوٹر |
| `RecordTwitterBinding`، `RevokeTwitterBinding`، `ClaimTwitterFollowReward`، `SendToTwitter`، `CancelTwitterEscrow` | سوشل اکاؤنٹس کو منسلک کرنا اور انہیں انعامات بھیجنا۔ | ایگزیکیوٹر |
| `KagemushaWalletLedgerV1` | KAGEMUSHA آف لائن رقم لوڈ کرنا اور بھنانا۔ | ڈیفالٹ |
| `InstallKagemushaSpartanProgramsV1`، `ActivateKagemushaSpartanV1`، `UnloadKagemushaSpartanV1` | Spartan ثبوتوں کے ساتھ KAGEMUSHA رقم بھنانا۔ | فعال سازی |

نوڈ کے مستند اسکیما اور اسے حاصل کرنے والی کمانڈ کے لیے [ڈیٹا ماڈل اسکیما](./data-model-schema.md) دیکھیں۔

::: details خاکہ: بنیادی انسٹرکشن فیملیز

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
