---
translation_locale: ar
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# الاستعلامات {#queries}

تقرأ استعلامات Iroha حالة دفتر الأستاذ من دون تغييرها. ويعرض نموذج البيانات الحالي شكلين عامين للاستعلام:

- **الاستعلامات المفردة**، التي تُرجع كائنًا واحدًا أو قيمة واحدة
- **الاستعلامات التكرارية**, والتي تقوم بإرجاع دفعات من العناصر الكاملة

استخدم دوال البناء محددة الأنواع في SDK أو استخدم CLI بدلًا من بناء مغلّفات الاستعلام يدويًا. والأسماء أدناه هي أنواع الاستعلام الحالية التي يعرضها `iroha_data_model::query`.

لعمليات عرض القوائم في التطبيقات، استخدم [استعلامات مجموعات Torii](/ar/cookbook/query-ledger-state.md)، التي توفر التصفية والفرز واختيار الحقول والتجميعات والتقسيم إلى صفحات بالمؤشر. يقبل `POST /v1/query` الموقّع الاستعلامات المفردة وعشر بدايات لاستعلامات تكرارية. تتطلب `FindPeers` و`FindAssetFiTransferReceiptV1` و`FindAssetFiContextV1` و`FindAssetEscrowsByAssetDefinitionV1` وضع المؤشر المؤقت، الذي يعيد الدفعة الأولى دون استمرار. وتقبل `FindAccountIds` و`FindTriggers` و`FindActiveTriggerIds` و`FindAssetUidPoliciesV1` و`FindAssetUidEnrollmentV1` و`FindAssetFiLinkV1` أيضًا المؤشرات المخزنة. تتطلب الاستعلامات العشرة جميعها شرط مطابقة الكل، والعدّ المحدود، وإزاحة صفرية، وعدم الفرز حسب البيانات الوصفية. يرفض Torii كل شكل تكراري آخر بالرمز HTTP 400 `query_validation_failed` ورسالة تبدأ بـ `signed_query_shape_not_admitted` وتسمّي الاستعلام وتسرد نقاط نهاية المجموعات. يغطي الكتالوج أدناه أيضًا الاستعلامات التي يستخدمها التنفيذ على السلسلة؛ ووجود استعلام هنا لا يعني أن `/v1/query` الموقّع يقبله.

## من يستطيع تشغيل الاستعلام {#who-can-run-a-query}

يوقّع الاستعلامَ حساب مسجّل، وتتحقق وحدة التنفيذ مما يجوز لذلك الحساب قراءته. يستخدم عمود **الوصول** في كل جدول هذه القيم في ظل وحدة التنفيذ الافتراضية:

| الوصول | من يستطيع تشغيل الاستعلام |
| --- | --- |
| أي حساب | كل حساب مسجّل. |
| صاحب الشأن | الحساب الذي يدور حوله الاستعلام، أو حامل `CanReadAccountData` لذلك الحساب، أو حامل `CanReadAllLedgerData`. |
| دفتر الأستاذ كله | حامل `CanReadAllLedgerData`. |

تسمّي القيم الأخرى الحساب المطلوب أو [رمز الإذن](/ar/reference/permissions.md) المطلوب. لا يمكن منح `CanReadAllLedgerData` إلا في كتلة التكوين، ولذلك اختر حامليه قبل إطلاق الشبكة.

## بيئة التشغيل والإعدادات {#runtime-and-configuration}

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindAbiVersion` | إرجاع إصدار ABI لوحدة التنفيذ. | أي حساب |
| `FindExecutorDataModel` | إرجاع وصف نموذج بيانات وحدة التنفيذ. | أي حساب |
| `FindParameters` | إرجاع معلمات إعدادات وحدة التنفيذ على السلسلة. | أي حساب |

## الحسابات والأذونات {#accounts-and-permissions}

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindAccountById` | البحث عن حساب واحد بمعرّف الحساب المعياري. | صاحب الشأن |
| `FindAccountController` | إرجاع المفتاح أو سياسة التوقيعات المتعددة التي تتحكم في حساب. | صاحب الشأن |
| `FindAccountByAlias` | تحليل اسم مستعار إلى حسابه. | `CanResolveAccountAlias` |
| `FindAccounts` | سرد الحسابات المسجّلة. | دفتر الأستاذ كله |
| `FindAccountIds` | سرد معرّفات الحسابات المسجّلة. | دفتر الأستاذ كله |
| `FindAccountsWithAsset` | سرد الحسابات التي تحوز تعريف أصل معيّنًا. | دفتر الأستاذ كله |
| `FindAliasesByAccountId` | سرد الأسماء المستعارة المرتبطة بحساب. | صاحب الشأن، مع `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | البحث عن سياسة الاستعادة لاسم مستعار. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | البحث عن طلب الاستعادة لاسم مستعار. | `CanResolveAccountAlias` |
| `FindRoles` | سرد الأدوار. | دفتر الأستاذ كله |
| `FindRoleIds` | سرد معرّفات الأدوار. | دفتر الأستاذ كله |
| `FindRolesByAccountId` | سرد الأدوار الممنوحة لحساب. | صاحب الشأن |
| `FindPermissionsByAccountId` | سرد الأذونات الممنوحة لحساب. | صاحب الشأن |

## النطاقات والنظراء {#domains-and-peers}

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindDomainById` | البحث عن نطاق واحد بواسطة `DomainId`. | أي حساب |
| `FindDomains` | سرد النطاقات المسجّلة. | أي حساب |
| `FindDomainsByAccountId` | سرد النطاقات التي يملكها حساب. | صاحب الشأن |
| `FindDomainEndorsements` | سرد سجلات التصديق على النطاقات. | دفتر الأستاذ كله |
| `FindDomainEndorsementPolicy` | إرجاع سياسة التصديق على النطاق. | أي حساب |
| `FindDomainCommittee` | إرجاع لجنة النطاق. | أي حساب |
| `FindPeers` | سرد النظراء الموثوقين المعروفين لدفتر الأستاذ. | دفتر الأستاذ كله |

## الأصول ورموز NFT وأصول RWA {#assets-nfts-and-rwas}

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindAssets` | سرد أرصدة الأصول. | دفتر الأستاذ كله |
| `FindAssetDefinitions` | سرد تعريفات الأصول. | دفتر الأستاذ كله |
| `FindAssetsByAccountId` | سرد الأصول التي يحوزها حساب. | صاحب الشأن |
| `FindAssetById` | البحث عن رصيد أصل واحد بواسطة `AssetId`. | صاحب الشأن (الحائز) |
| `FindAssetDefinitionById` | البحث عن تعريف أصل واحد بمعرّفه. | أي حساب |
| `FindAssetDefinitionDirectHome` | البحث عن مساحة البيانات التي تملك تعريف أصل مباشرةً. | أي حساب |
| `FindNfts` | سرد رموز NFT. | دفتر الأستاذ كله |
| `FindNftById` | البحث عن رمز NFT واحد بمعرّفه. | دفتر الأستاذ كله |
| `FindNftsByAccountId` | سرد رموز NFT التي يملكها حساب. | صاحب الشأن |
| `FindNftSaleOfferById` | البحث عن عرض بيع NFT واحد. | دفتر الأستاذ كله |
| `FindRwas` | سرد الوحدات المسجّلة من أصول العالم الحقيقي. | دفتر الأستاذ كله |

تقرأ هذه الاستعلامات سجلات الهوية والمؤسسات التي يستطيع مالك الأصل إرفاقها بتعريف:

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | سرد سياسات الأصل الخاصة بكل شخص، أو اختيار واحدة منها. | مالك التعريف |
| `FindAssetUidEnrollmentV1` | بيان هل يشترط الأصل إدراج كل حائز. | مالك التعريف |
| `FindAssetFiContextV1` | إرجاع سياق المؤسسة المالية لأصل. | مالك التعريف |
| `FindAssetFiLinkV1` | إرجاع المؤسسة التي ترتبط بها محفظة لأصل معيّن. | مالك التعريف أو المحفظة |
| `FindAssetFiTransferReceiptV1` | البحث عن إيصال نقل واحد لمؤسسة. | مالك التعريف أو المحفظة |

## الأدوات المالية {#financial-instruments}

راجع [الأدوات المالية](/ar/blockchain/financial-instruments.md) للاطلاع على التعليمات التي تنشئ هذه السجلات.

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindBonds` | سرد السندات. | دفتر الأستاذ كله |
| `FindBondById` | البحث عن سند واحد. | دفتر الأستاذ كله |
| `FindRepoAgreements` | سرد اتفاقيات إعادة الشراء. | دفتر الأستاذ كله |
| `FindSettlementReceiptById` | البحث عن إيصال تسوية مكتملة واحدة. | صاحب الشأن (الحساب الوارد في معرّف التسوية) |
| `FindFxCorridorPolicyRegistry` | إرجاع كل سياسات ممرات الدفع FX. | دفتر الأستاذ كله |
| `FindFxCorridorPolicyById` | البحث عن سياسة ممر دفع FX واحد. | دفتر الأستاذ كله |

## سجلات الضمان والإثبات {#escrow-and-proof-records}

تفحص استعلامات الضمان السجلات التي تنشئها [تعليمات ISI للضمان المدمج للأصول](/ar/blockchain/escrow.md)، بما فيها ضمانات السوق وأقفال الأصول العامة والضمانات المشروطة.

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindAssetEscrows` | سرد سجلات ضمان الأصول. | دفتر الأستاذ كله |
| `FindAssetEscrowById` | البحث عن ضمان أصل واحد بمعرّفه. | دفتر الأستاذ كله |
| `FindAssetEscrowsBySeller` | سرد ضمانات الأصول بحسب البائع. | صاحب الشأن (البائع) |
| `FindAssetEscrowsByBuyer` | سرد ضمانات الأصول بحسب المشتري. | صاحب الشأن (المشتري) |
| `FindAssetEscrowsByStatus` | سرد ضمانات الأصول بحسب الحالة. | دفتر الأستاذ كله |
| `FindAssetEscrowsByAssetDefinitionV1` | سرد كل ضمانات تعريف أصل واحد. | مالك التعريف |
| `FindProofRecordById` | البحث عن سجل إثبات واحد بمعرّفه. | دفتر الأستاذ كله |
| `FindProofRecords` | سرد سجلات الإثباتات. | دفتر الأستاذ كله |
| `FindProofRecordsByBackend` | سرد سجلات الإثباتات لنظام إثبات خلفي. | دفتر الأستاذ كله |
| `FindProofRecordsByStatus` | سرد سجلات الإثباتات بحسب الحالة. | دفتر الأستاذ كله |
| `FindExecutionProofVerificationById` | البحث عن إيصال إثبات تنفيذ واحد جرى التحقق منه. | أي حساب |

## SORA Nexus، توفر البيانات، والحزم {#nexus-data-availability-and-packages}

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | سرد برامج رعاية الرسوم. | دفتر الأستاذ كله |
| `FindFeeSponsorProgramIds` | سرد معرّفات برامج رعاية الرسوم. | دفتر الأستاذ كله |
| `FindFeeSponsorProgramById` | البحث عن برنامج رعاية رسوم واحد. | صاحب الشأن (الراعي) |
| `FindFeeSponsorProgramsBySponsor` | سرد برامج راعٍ واحد. | صاحب الشأن (الراعي) |
| `FindDataspaceNameOwnerById` | تحديد مالك اسم مساحة بيانات. | أي حساب |
| `FindDaPinIntentByTicket` | البحث عن قصد تثبيت لتوافر البيانات بواسطة التذكرة. | دفتر الأستاذ كله |
| `FindDaPinIntentByManifest` | البحث عن قصد تثبيت بواسطة مرجع ملف البيان. | دفتر الأستاذ كله |
| `FindDaPinIntentByAlias` | البحث عن قصد تثبيت بواسطة الاسم المستعار. | دفتر الأستاذ كله |
| `FindDaPinIntentByLaneEpochSequence` | البحث عن قصد تثبيت بواسطة المسار والحقبة والرقم التسلسلي. | دفتر الأستاذ كله |
| `FindMusubiExactPackageV1` | قراءة سجل حزمة واحدة محددة بعينها ونسخها الحالية. | أي حساب |
| `FindMusubiExactReleaseV1` | قراءة لقطة إصدار واحد محدد بعينه. | أي حساب |
| `FindMusubiProviderBundleAttestationV1` | قراءة إفادة مزوّد واحد عن حزمة أرشيف. | أي حساب |
| `FindMusubiResolverIndexV1` | تصفّح الفهرس النهائي لمحلّل الحزم على صفحات. | أي حساب |
| `FindMusubiVersionsV1` | تصفّح الإصدارات النهائية لحزمة واحدة على صفحات. | أي حساب |
| `FindMusubiMaintainersV1` | تصفّح القائمين المقبولين على الصيانة والدعوات المعلّقة على صفحات. | أي حساب |
| `FindMusubiArchiveLocationsV1` | تصفّح مواقع SoraFS النهائية لأرشيف واحد على صفحات. | أي حساب |
| `FindMusubiArchiveRetentionV1` | تصفّح سجلات الاحتفاظ بالأرشيفات على صفحات. | أي حساب |
| `FindMusubiAliasV1` | قراءة الهدف الحالي لاسم مستعار عام ورقم نسخته. | أي حساب |
| `FindMusubiAliasHistoryV1` | تصفّح السجل غير القابل للتغيير لإعادة توجيه اسم مستعار عام على صفحات. | أي حساب |
| `FindMusubiOrderedPrefixV1` | تصفّح الحزم تحت بادئة بنيوية مرتّبة واحدة على صفحات. | أي حساب |

## أوراكل البيانات وروابط حسابات التواصل الاجتماعي {#oracles-and-social-bindings}

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindOracleFeeds` | سرد موجزات أوراكل البيانات. | أي حساب |
| `FindOracleFeedById` | البحث عن موجز واحد من أوراكل البيانات. | أي حساب |
| `FindOracleHistoryByFeedId` | سرد السجل التاريخي المحتفظ به لموجز. | دفتر الأستاذ كله |
| `FindOracleProviderStatsByFeedId` | سرد إحصاءات المزوّدين لموجز. | دفتر الأستاذ كله |
| `FindOracleProviderStatsByKey` | البحث عن إحصاءات مزوّد واحد لموجز واحد. | دفتر الأستاذ كله |
| `FindOracleDisputes` | سرد نزاعات أوراكل البيانات. | دفتر الأستاذ كله |
| `FindOracleDisputesByFeedId` | سرد نزاعات موجز. | دفتر الأستاذ كله |
| `FindOracleDisputeById` | البحث عن نزاع واحد. | دفتر الأستاذ كله |
| `FindOracleChanges` | سرد التغييرات المقترحة في الموجزات. | دفتر الأستاذ كله |
| `FindOracleChangeById` | البحث عن تغيير واحد مقترح في موجز. | دفتر الأستاذ كله |
| `FindDefiOracleAttestationsByKey` | سرد إفادات أوراكل DeFi لنطاق وموضوع. | دفتر الأستاذ كله |
| `FindLatestDefiOracleAttestation` | البحث عن أحدث إفادة من أوراكل DeFi لنطاق وموضوع. | دفتر الأستاذ كله |
| `FindTwitterBindingByHash` | تحديد رابط حساب Twitter بقيمة التجزئة. | دفتر الأستاذ كله |
| `FindTwitterBindingsByUaid` | سرد روابط حسابات Twitter لحساب شامل. | دفتر الأستاذ كله |

## المحفزات والعقود والمعاملات والكتل {#triggers-contracts-transactions-and-blocks}

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindActiveTriggerIds` | سرد معرّفات المحفزات النشطة. | دفتر الأستاذ كله |
| `FindTriggers` | سرد المحفزات. | دفتر الأستاذ كله |
| `FindTriggerById` | البحث عن محفز واحد بمعرّفه. | دفتر الأستاذ كله |
| `FindContractManifestByArtifactId` | البحث عن ملف بيان عقد ذكي بواسطة مساحة البيانات وتجزئة الشيفرة. | أي حساب |
| `FindGameSessionById` | البحث عن جلسة لعب واحدة. | أي حساب |
| `FindReplayGameSessionById` | البحث عن جلسة لعب واحدة من نوع إعادة التنفيذ مع مدخلاتها الموقّعة. | أي حساب |
| `FindTransactions` | سرد المعاملات المعتمدة. | دفتر الأستاذ كله، أو صاحب الشأن عندما يحدد عامل التصفية حساب تفويض واحدًا بعينه |
| `FindBlocks` | سرد الكتل. | دفتر الأستاذ كله |
| `FindBlockHeaders` | سرد ترويسات الكتل. | دفتر الأستاذ كله |

## SoraFS {#sorafs}

تقرأ استعلامات SoraFS سجلات التخزين التي يحتفظ بها دفتر الأستاذ.

| الاستعلام | الغرض | الوصول |
| --- | --- | --- |
| `FindSorafsProviderOwner` | تحديد مالك مزوّد SoraFS. | أي حساب |
| `FindSorafsPinManifest`، `FindSorafsPinManifests` | قراءة ملف بيان تثبيت واحد أو تصفّح الملفات على صفحات. | أي حساب |
| `FindSorafsOrderbookPolicy`، `FindSorafsOrderbookStatus` | قراءة سياسة سجل طلبات التخزين وعدّاداته. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`، `FindSorafsOrderbookOrders` | قراءة الطلبات. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | قراءة إلغاء طلب. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`، `FindSorafsOrderbookTrades` | قراءة الصفقات. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`، `FindSorafsOrderbookReceipts` | قراءة إيصالات التسوية. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`، `FindSorafsOrderbookChannels` | قراءة قنوات التسوية. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | تصفّح أحداث سجل الطلبات على صفحات. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | قراءة سياسة الاحتياطيات ورسوم الإيجار. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`، `FindSorafsReserveProviders` | قراءة حسابات احتياطيات المزوّدين. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`، `FindSorafsReserveMovements` | قراءة حركات الاحتياطيات. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`، `FindSorafsReserveAppeals` | قراءة تظلّمات الاحتياطيات. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | تصفّح أحداث الاحتياطيات على صفحات. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`، `FindSorafsRepairTasks` | قراءة مهام الإصلاح. | أي حساب |
| `FindSorafsRepairStatus`، `FindSorafsRepairEvents` | قراءة عدّادات الإصلاح وأحداثه. | أي حساب |
| `FindSorafsProofOutcome`، `FindSorafsProofOutcomeEvents` | قراءة نتائج إثباتات التخزين. | أي حساب |
| `FindSorafsPopIssuerPolicy`، `FindSorafsPopRegistryStatus` | قراءة سياسة جهة إصدار PoP وعدّادات السجل. | أي حساب |
| `FindSorafsPopCredentialCommitmentByDigest`، `FindSorafsPopCommitmentRootByVersion` | قراءة الالتزامات التشفيرية لبيانات اعتماد PoP. | أي حساب |
| `FindSorafsPopRevocationPublicationByVersion`، `FindSorafsPopRevocationByNonceCommitment` | قراءة عمليات إبطال PoP. | أي حساب |
| `FindSorafsPopAuditDigestBySequence` | قراءة مدخل واحد من سجل مراجعة PoP. | أي حساب |
| `FindSorafsCitizenBondBySerialCommitment`، `FindSorafsCitizenBondSnapshot` | قراءة الالتزامات التشفيرية لمبالغ تأمين المواطنين. | دفتر الأستاذ كله |
| `FindSorafsReputationJournalAuthorityPolicy` | قراءة سياسة مسجّل السمعة. | `CanManageSorafsReputationJournalPolicy` أو `CanRecordSorafsReputationJournal` أو `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`، `FindSorafsReputationJournalEvents` | قراءة مدخلات السمعة. | أي حساب |
| `FindSorafsModerationPolicy`، `FindSorafsModerationStatus` | قراءة سياسة الإشراف على المحتوى وعدّاداته. | أي حساب |
| `FindSorafsModerationAppeal`، `FindSorafsModerationCase` | قراءة تظلّم واحد أو قضية واحدة. | أي حساب |
| `FindSorafsModerationCommit`، `FindSorafsModerationReveal` | قراءة الالتزام التشفيري لمحلّف أو كشفه عنه. | أي حساب |
| `FindSorafsModerationChallenge`، `FindSorafsModerationOutcome` | قراءة طعن أو نتيجة. | أي حساب |
| `FindSorafsModerationNoShow`، `FindSorafsModerationEvents` | قراءة عقوبات التغيّب والأحداث. | أي حساب |
| `FindSorafsModerationJurorEligibility` | قراءة أهلية محلّف. | المحلّف، أو `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | قراءة لقطة كاملة للإشراف على المحتوى. | `CanManageSorafsModeration` |

## التصفية والتقسيم إلى صفحات {#filtering-and-pagination}

استخدم منشئات SDK للمجموعات أو أوامر `list` في CLI للتصفية والفرز واختيار الحقول وتتبع مؤشرات القوائم. تعيد الاستعلامات التكرارية الموقّعة عناصر كاملة: لمحدِّدها تخطيط واحد خالٍ من البيانات ولا يجري أي إسقاط أبدًا. ترفض حاوية تأليف JSON المعلمات غير المعروفة، بما في ذلك `ids_projection` و`lane_id` و`dsid`. لا يوجد المؤشر المخزن إلا في عملية Torii التي خدمت الطلب الأول، لذا أرسل كل استمرار إلى النسخة نفسها حتى لا يتبقى مؤشر؛ وبعد إعادة التشغيل أو التحويل عند الفشل، ابدأ الاستعلام من جديد.

| المعلمة | المعنى |
| --- | --- |
| `limit`، `offset` | العدد الإجمالي للصفوف المطلوب إرجاعها، وعدد الصفوف التي يجب تخطيها أولًا. |
| `fetch_size` | عدد الصفوف المطلوب إرجاعها في دفعة واحدة. القيمة الافتراضية 100 والحد الأقصى 10,000. |
| `sort_by_metadata_key`، `order` | ترتيب الصفوف بحسب مفتاح من البيانات الوصفية، تصاعديًا أو تنازليًا. |

عندما تبقى صفوف أخرى، تحمل الاستجابة مؤشرًا. أرسل المؤشر إلى نقطة نهاية Torii نفسها، موقّعًا من الحساب نفسه، لقراءة الدفعة التالية.
