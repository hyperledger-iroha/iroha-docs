---
translation_locale: ar
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# رموز الأذونات {#permission-tokens}

يسمّي رمز الإذن عملية واحدة يجوز للحساب تنفيذها، وغالبًا الكائن المحدد الذي ينطبق عليه. تسرد هذه الصفحة كل أنواع الرموز في نموذج بيانات وحدة التنفيذ، والحمولة التي يحتاج إليها كل منها، ومن يستطيع منحه. للدليل المفاهيمي عن الأدوار والأذونات، راجع [الأذونات](/ar/blockchain/permissions.md).

تفرض وحدة التنفيذ فحوص الأذونات. وتصف القواعد في هذه الصفحة وحدة التنفيذ الافتراضية. ويمكن لشبكة تثبّت وحدة تنفيذ خاصة بها أن تطبّق قواعد مختلفة.

## صيغة الرمز {#token-format}

الرمز كائن JSON له `name` و`payload`. وتسمّي الحمولة الكائن الذي ينطبق عليه الرمز:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

حمولة الرمز الذي ليست له حقول هي `null`:

```json
{ "name": "CanSetParameters", "payload": null }
```

في الجداول أدناه، تعني الشرطة في عمود الحمولة `null`. تُطابَق أسماء الرموز وحمولاتها تمامًا. وترفض الشبكة منح رمز باسم غير معروف.

## الرموز الافتراضية {#default-tokens}

### النظراء والمعلمات والأدوار ووحدة التنفيذ {#peers-parameters-roles-and-executor}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanManagePeers` | — | تسجيل النظراء أو إلغاء تسجيلهم. |
| `CanSetParameters` | — | تعيين معلمات الإعدادات على السلسلة. |
| `CanSetHijiriParameters` | — | تحديث سياسة رسوم Hijiri وسجلات مخاطر الحسابات. ولا يستخدم أي حساب للرسوم هذه السجلات. |
| `CanManageRoles` | — | تسجيل الأدوار أو إلغاء تسجيلها أو منحها أو سحبها. |
| `CanUpgradeExecutor` | — | ترقية وحدة التنفيذ في بيئة التشغيل. |

### النطاقات {#domains}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanRegisterDomain` | — | تسجيل نطاق. |
| `CanUnregisterDomain` | `domain` | إلغاء تسجيل نطاق. |
| `CanModifyDomainMetadata` | `domain` | تعديل البيانات الوصفية لنطاق. |

### الحسابات والأسماء المستعارة {#accounts-and-aliases}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | تسجيل حساب ضمن نطاق. |
| `CanUnregisterAccount` | `account` | إلغاء تسجيل حساب. |
| `CanModifyAccountMetadata` | `account` | تعديل البيانات الوصفية لحساب. |
| `CanReplaceAccountController` | `account` | استبدال المتحكّم في حساب. |
| `CanManageAccountAlias` | `scope` | تسجيل الأسماء المستعارة للحسابات أو ربطها أو تحديثها ضمن مجال معيّن. |
| `CanResolveAccountAlias` | `scope` | تحليل الأسماء المستعارة للحسابات ضمن مجال معيّن. |
| `CanDelegateAccountAliasResolution` | `scope` | منح إمكانية تحليل الأسماء المستعارة ضمن مجال معيّن أو سحبها. |

يحدد `scope` اسمًا مستعارًا واحدًا، أو نطاقًا واحدًا، أو الأسماء المستعارة في جذر مساحة بيانات واحدة. والأنواع الثلاثة مستقلة: فالوصول إلى نطاق لا يشمل الوصول إلى مساحة بياناته.

### الأصول {#assets}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | إلغاء تسجيل تعريف أصل. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | تعديل البيانات الوصفية لتعريف أصل. |
| `CanManageAssetDefinitionAlias` | `scope` | تسجيل الأسماء المستعارة لتعريفات الأصول أو ربطها أو مسحها أو استبدالها ضمن مجال معيّن. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | إدارة سياسة السرّية وأدوار المتحقِّقين لتعريف أصل. |
| `CanManageKagemushaWallet` | `asset_definition` | تسجيل حساب الموقّع بوصفه احتياطيًا لنظام KAGEMUSHA. |
| `CanMintAssetWithDefinition` | `asset_definition` | سكّ أصول لتعريف محدد. |
| `CanMintAssetToAccount` | `asset_definition`، `account` | سكّ تعريف واحد في حساب واحد محدد بعينه. |
| `CanBurnAssetWithDefinition` | `asset_definition` | حرق أصول تعريف محدد. |
| `CanBurnAsset` | `asset` | الحرق من رصيد أصل محدد. |
| `CanTransferAssetWithDefinition` | `asset_definition` | نقل أصول تعريف محدد. |
| `CanTransferAsset` | `asset` | النقل من رصيد أصل محدد. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | تعديل البيانات الوصفية لأرصدة تعريف محدد. |
| `CanModifyAssetMetadata` | `asset` | تعديل البيانات الوصفية لرصيد أصل محدد. |
| `CanSetAssetTransferAvailability` | `account`، `asset_definition` | تفعيل عمليات النقل الواردة والصادرة لحساب وأصل محددين أو تعطيلها. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`، `account_domain`، `account_dataspace` | تعيين حد يومي للنقل على الحسابات التي لها اسم مستعار في ذلك النطاق ومساحة البيانات. |
| `CanSetAssetHoldingLimit` | `account`، `asset_definition` | تعيين أكبر رصيد يجوز أن يحتفظ به حساب واحد. |

راجع [ضوابط نقل الأصول](/ar/blockchain/financial-instruments.md#asset-transfer-controls) للرموز الثلاثة الأخيرة.

### NFT {#nfts}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | تسجيل رمز NFT في نطاق. |
| `CanUnregisterNft` | `nft` | إلغاء تسجيل رمز NFT. |
| `CanTransferNft` | `nft` | نقل رمز NFT. |
| `CanModifyNftMetadata` | `nft` | تعديل البيانات الوصفية لرمز NFT. |

### الضمان والتسوية {#escrow-and-settlement}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | حل نزاع على ضمان أصل. |
| `CanExecuteSettlement` | `debited_asset`، `settlement_id`، `intent_hash` | الخصم من رصيد واحد لتسوية واحدة محددة بعينها. |
| `CanPrepareAmx` | `approval` | تجهيز خصم واحد محدد بعينه لنقل بين مساحات البيانات. |
| `CanManageFxCorridors` | — | تفويض حوكمة ممرات الدفع FX. |
| `CanSetFxCorridorPolicy` | `policy_id` | نشر النسخة التالية من سياسة ممر دفع FX واحد. |

### المحفزات {#triggers}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | تسجيل محفز يعمل باسم حساب آخر. |
| `CanRegisterGlobalDataTrigger` | `authority` | تسجيل محفز بيانات يراقب كائنات لا يملكها حساب التفويض الخاص به. |
| `CanExecuteTrigger` | `trigger` | تنفيذ محفز. |
| `CanUnregisterTrigger` | `trigger` | إلغاء تسجيل محفز. |
| `CanModifyTrigger` | `trigger` | تغيير عدد مرات التكرار المتبقية لمحفز. |
| `CanModifyTriggerMetadata` | `trigger` | تعديل البيانات الوصفية لمحفز. |

### العقود الذكية {#smart-contracts}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | إزالة البايت كود غير المستخدم للعقود وتفويض خطافات دورة الحياة. |
| `CanGrantSmartContractCodeManagement` | — | منح `CanManageSmartContractCode` أو سحبه. |
| `CanUseContractPermission` | `contract`، `permission` | استخدام إذن يصرّح به عقد واحد منشور. |
| `CanInvokeContractEntrypoint` | `contract`، `entrypoint` | تشغيل خطاف واحد من دورة الحياة لعقد واحد منشور. |

لا يحتاج تسجيل شيفرة العقد إلى أي رمز. يستطيع أي حساب مسجّل تسجيل ناتج جرى التحقق منه ودفع تكلفته.

### قراءة بيانات دفتر الأستاذ {#reading-ledger-data}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | قراءة حالة دفتر الأستاذ كلها، بما فيها قوائم الحسابات والأرصدة والمعاملات والكتل. |
| `CanReadAccountData` | `account` | قراءة البيانات الخاصة لحساب واحد. |
| `CanReadRestrictedDataspace` | `dataspace` | قراءة البيانات غير العلنية من مساحة بيانات واحدة. |
| `CanReadCertifiedOriginals` | — | قراءة النسخ الأصلية المصدَّقة الكاملة لأسماء الموارد وحسابات التفويض. |
| `CanReadStateRow` | `table`، `key_hex` | قراءة صف واحد محدد بعينه من الحالة العامة. |
| `CanReadStateScope` | `scope` | قراءة صفوف الحالة في مجال واحد خاضع للحوكمة. |

تبيّن صفحة [الاستعلامات](/ar/reference/queries.md#who-can-run-a-query) أي الاستعلامات تحتاج إلى هذه الرموز.

### الحوكمة {#governance}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | اقتراح نشر عقد. |
| `CanProposeRuntimeChangeSet` | — | اقتراح أن يجدول البرلمان مجموعة تغييرات في بيئة التشغيل أو يلغيها. |
| `CanProposeSccpRouteGovernance` | — | تقديم مقترحات حوكمة SCCP إلى البرلمان. |
| `CanSubmitGovernanceBallot` | `referendum_id` | تقديم بطاقة اقتراع في استفتاء. |
| `CanEnactGovernance` | — | إنفاذ استفتاء موافَق عليه. |
| `CanManageParliament` | — | إدارة معلمات البرلمان وعضويته. |
| `CanSlashGovernanceLock` | `referendum_id` | اقتطاع مبالغ تأمين الحوكمة المقفلة لاستفتاء. |
| `CanRestituteGovernanceLock` | `referendum_id` | إعادة مبالغ تأمين الحوكمة المقتطعة بعد التظلّم. |
| `CanManageVerifyingKeys` | — | تسجيل مفاتيح التحقق وتدويرها. |
| `CanManageConsensusKeys` | — | إدارة مفاتيح الإجماع ولجان التصديق. |
| `CanManageConfidentialParams` | — | نشر معلمات السرّية وتغيير حالة دورة حياتها. |
| `CanPublishContentBundle` | — | نشر حزم المحتوى بعد التكوين. |

### مساحات البيانات ورعاة الرسوم {#dataspaces-and-fee-sponsors}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | نشر ملفات بيان الصلاحيات لمساحة بيانات. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`، `uaid` | نشر ملف بيان حساب شامل واحد أو استبداله أو سحبه أو إنهاء صلاحيته. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`، `domain` | إدارة ملفات البيان للحسابات التي لها اسم مستعار في نطاق واحد. |
| `CanManageFeeSponsorProgram` | `sponsor` | إدارة برامج رعاية الرسوم لراعٍ واحد. |
| `CanEnrollFeeSponsorProgram` | `program_id` | إدراج المستفيدين في برنامج رعاية واحد أو إزالتهم. |

### Soracloud {#soracloud}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanManageSoracloud` | — | إدارة خدمات Soracloud. |
| `CanGovernSoracloudFhe` | — | التحكم في سياسة الحوسبة المشفّرة في Soracloud. |

### SoraFS {#sorafs}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | ربط اسم مستعار لملف بيان أو تحديثه. |
| `CanDeclareSorafsCapacity` | — | الإعلان عن سعة تخزين لمزوّد. |
| `CanSubmitSorafsTelemetry` | — | إرسال قياسات السعة لمزوّد. |
| `CanFileSorafsCapacityDispute` | — | رفع نزاع على السعة. |
| `CanResolveSorafsCapacityDispute` | — | تسجيل النتيجة النهائية لنزاع على السعة. |
| `CanIssueSorafsReplicationOrder` | — | إصدار أوامر النسخ المتماثل. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | إتمام أعمال النسخ المتماثل لمزوّد واحد. |
| `CanSetSorafsPricing` | — | تعيين جداول الأسعار. |
| `CanSetSorafsReservePolicy` | — | التحكم في سجل الاحتياطيات ورسوم الإيجار. |
| `CanUpsertSorafsProviderCredit` | — | إنشاء سجلات الرصيد الائتماني للمزوّدين أو تحديثها. |
| `CanOperateSorafsRepair` | `provider_id` | تشغيل تذاكر الإصلاح لمزوّد واحد. |
| `CanManageSorafsModeration` | — | ضبط اقتراعات الإشراف على المحتوى وفتحها وحسمها وإنهاؤها. |
| `CanManageSorafsPopRegistry` | — | تفعيل سياسة جهة إصدار PoP أو تدويرها. |
| `CanOperateSorafsPopIssuer` | — | نشر حالة بيانات اعتماد PoP وحالة إبطالها. |
| `CanManageSorafsProofOutcomePolicy` | — | تفعيل مفاتيح التحقق من إثباتات التخزين أو تدويرها. |
| `CanRecordSorafsProofOutcome` | `provider_id` | تسجيل نتائج الإثباتات لمزوّد واحد. |
| `CanManageSorafsReputationJournalPolicy` | — | تفعيل سياسة مسجّل السمعة أو تدويرها. |
| `CanRecordSorafsReputationJournal` | — | إرسال مدخلات السمعة. |
| `CanManageSorafsStreamTokenGateway` | — | التحكم في سياسات بوابات رموز البث ومشغّليها. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | تشغيل بوابة واحدة لرموز البث. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | فحص بوابة واحدة لرموز البث بصفة مراقب. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | ضبط الحفظ الأمين لرموز البث أو الإدراج فيه أو إلغاؤه. |
| `CanOperateSorafsStreamToken` | `provider_id` | حجز عمليات رموز البث أو إتمامها أو إنهاء صلاحيتها. |
| `CanCheckSorafsStreamToken` | `provider_id` | فحص عمليات رموز البث بصفة مراقب. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | ضبط الحفظ الأمين للترقية النهائية أو الإدراج فيه أو إلغاؤه. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | حجز عمليات الترقية النهائية أو إتمامها أو إنهاء صلاحيتها. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | فحص توقيع الترقية النهائية بصفة مراقب. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | ضبط الحفظ الأمين لحساب المعاملات أو الإدراج فيه أو إلغاؤه. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | فحص الحفظ الأمين لحساب المعاملات بصفة مراقب. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | ضبط الحفظ الأمين لموقّع الطوبولوجيا أو الإدراج فيه أو إلغاؤه. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | حجز الموافقة على الطوبولوجيا أو إتمامها أو إنهاء صلاحيتها. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | فحص الموافقة على الطوبولوجيا بصفة مراقب. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | ضبط الحفظ الأمين لملف بيان الإصدار أو الإدراج فيه أو إلغاؤه. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | حجز عمليات ملف بيان الإصدار أو إتمامها أو إنهاء صلاحيتها. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | فحص حساب التفويض لملف بيان الإصدار بصفة مراقب. |

### SoraNet وأوراكل البيانات {#soranet-and-oracles}

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | اختيار من يجوز له إصدار تقديرات أسعار VPN. |
| `CanIssueSoranetVpnQuote` | — | إصدار تقديرات موقّعة لأسعار إيجار VPN. |
| `CanIngestSoranetPrivacy` | — | إرسال أحداث الخصوصية أو أجزائها السرّية في SoraNet. |
| `CanRegisterOracleFeed` | — | تسجيل موجزات أوراكل البيانات. |
| `CanProposeOracleChange` | — | اقتراح تغييرات في موجزات أوراكل البيانات. |
| `CanVoteOracleChangeStage` | `stage` | التصويت في مرحلة واحدة من تغيير في أوراكل البيانات. |
| `CanRollbackOracleChange` | — | التراجع عن تغيير في أوراكل البيانات. |
| `CanResolveOracleDispute` | — | حل نزاعات أوراكل البيانات. |
| `CanManageTwitterBindings` | — | تسجيل روابط حسابات Twitter أو سحبها. |

### NEVO DPN {#nevo-dpn}

تمنح هذه الرموز الحسابات أدوارها في عقود NEVO DPN.

| رمز الإذن | الحمولة | العملية |
| --- | --- | --- |
| `DpnAdmin` | — | إدارة العقود وإدارة رموز DPN الأخرى. |
| `DpnUser` | — | المشاركة بصفة مستخدم للتطبيق. |
| `DpnInori` | — | تشغيل سير عمل Inori. |
| `DpnSettlement` | — | توقيع التسويات. |
| `DpnEprGuard` | — | أداء دور حارس مصدر EPR. |
| `CanGrantDpnUserForAccountDomain` | `domain` | منح `DpnUser` للحسابات التي لها اسم مستعار في نطاق واحد. |

## من يستطيع منح الرمز {#who-can-grant-a-token}

بعد التكوين، يستطيع نوعان من الحسابات منح الرمز أو سحبه:

- **مالك الكائن الذي يسمّيه الرمز.** على سبيل المثال، يستطيع مالك تعريف الأصل منح `CanMintAssetWithDefinition`، ويستطيع حائز الأصل منح `CanTransferAsset`، ويستطيع مالك النطاق منح `CanRegisterNft`.
- **حساب يملك مسبقًا الرمز نفسه تمامًا.** ويمكنه تمرير الرمز إلى غيره.

لا يستطيع حامل الرمز تمرير الرموز التالية إلى غيره. ولا يستطيع منحها أو سحبها إلا الحساب المبيّن:

| رمز الإذن | من يمنحه |
| --- | --- |
| `CanReadAccountData` | الحساب الذي يسمّيه الرمز. |
| `CanReadCertifiedOriginals` | حامل `CanReadAllLedgerData`. |
| `CanResolveAccountAlias` | مالك مجال الأسماء المستعارة، أو حامل `CanDelegateAccountAliasResolution` لذلك المجال. |
| `CanManageAssetDefinitionAlias` لاسم مستعار واحد محدد بعينه | مالك مجال الأسماء المستعارة. |
| `CanExecuteSettlement`، `CanPrepareAmx` | مالك الرصيد المخصوم منه. |
| `CanSetFxCorridorPolicy` | حامل `CanManageFxCorridors`. |
| `CanManageFeeSponsorProgram` | حساب الراعي. |
| `CanManageSmartContractCode` | حامل `CanGrantSmartContractCodeManagement`. |
| `CanIssueSoranetVpnQuote` | حامل `CanManageSoranetVpnQuoteIssuers`. |
| `CanGrantDpnUserForAccountDomain` ورموز `Dpn` | حساب يحمل `DpnAdmin` مباشرةً. |

لا يمكن منح بعض الرموز ذات الصلاحيات الواسعة أو سحبها إلا في كتلة التكوين. خطّط لحامليها قبل إطلاق الشبكة:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## الرموز التي تحتاج إلى تفعيل {#tokens-that-need-activation}

لا تقبل وحدة التنفيذ الافتراضية هذه الرموز حتى تفعّل الحوكمة الميزة التي تستخدمها:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

يمنح البرلمان `CanRegisterGlobalDataTrigger` لحساب واحد محدد بعينه. ولا يمكن لدور أن يحمله.

## الملكية {#ownership}

يجب أن تشير رموز الأذونات المرتبطة بالمالك إلى المعرّفات المعيارية للكائنات المستخدمة في نموذج البيانات الحالي. فمثلًا، تشير أذونات الحسابات إلى معرّفات حسابات معيارية بلا نطاق، وتشير أذونات النطاقات إلى معرّفات نطاقات بالصيغة `domain.dataspace`، وتشير أذونات الأصول إلى معرّفات معيارية لتعريفات الأصول أو للأصول.

عندما تفشل معاملة بخطأ في التصريح، تحقق من الجانبين:

- أن الحساب الذي يوقّع المعاملة هو الحساب المعياري المتوقع
- أن رمز الإذن أو الدور مُنح لمعرّف الكائن نفسه المستخدم في التعليمة
