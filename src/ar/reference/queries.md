---
translation_locale: ar
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# استفسارات {#queries}

Iroha الاستعلامات تقرأ حالة دفتر الأستاذ البلوكتشين دون تعديلها. نموذج البيانات الحالي يكشف عن نوعين عامين من الاستعلامات:

- استعلامات مفردة، التي تُرجع كائنًا واحدًا أو قيمة واحدة
- **الاستعلامات التكرارية**, والتي تقوم بإرجاع دفعات من العناصر الكاملة

استخدم البناة من نوع SDK أو CLI بدلاً من بناء حاويات بيانات الاستعلام يدويًا. الأسماء أدناه هي أنواع الاستعلام الحالية المتاحة من قبل `iroha_data_model::query`.

لعمليات عرض القوائم في التطبيقات، استخدم [استعلامات مجموعات Torii](/ar/cookbook/query-ledger-state.md)، التي توفر التصفية والفرز واختيار الحقول والتجميعات والتقسيم إلى صفحات بالمؤشر. يقبل `POST /v1/query` الموقّع الاستعلامات المفردة وعشر بدايات لاستعلامات تكرارية. تتطلب `FindPeers` و`FindAssetFiTransferReceiptV1` و`FindAssetFiContextV1` و`FindAssetEscrowsByAssetDefinitionV1` وضع المؤشر المؤقت، الذي يعيد الدفعة الأولى دون استمرار. وتقبل `FindAccountIds` و`FindTriggers` و`FindActiveTriggerIds` و`FindAssetUidPoliciesV1` و`FindAssetUidEnrollmentV1` و`FindAssetFiLinkV1` أيضًا المؤشرات المخزنة. تتطلب الاستعلامات العشرة جميعها شرط مطابقة الكل، والعدّ المحدود، وإزاحة صفرية، وعدم الفرز حسب البيانات الوصفية. يرفض Torii كل شكل تكراري آخر بالرمز HTTP 400 `query_validation_failed` ورسالة تبدأ بـ `signed_query_shape_not_admitted` وتسمّي الاستعلام وتسرد نقاط نهاية المجموعات. يغطي الكتالوج أدناه أيضًا الاستعلامات التي يستخدمها التنفيذ على السلسلة؛ ووجود استعلام هنا لا يعني أن `/v1/query` الموقّع يقبله.

## بيئة تنفيذ البرمجيات والتكوين {#runtime-and-configuration}

|استعلام|الغرض|
| --- | --- |
| `FindAbiVersion` |إرجع نسخة المنفذ ABI.|
| `FindExecutorDataModel` |إرجاع وصف نموذج بيانات المنفذ.|
| `FindParameters` |إرجاع معلمات تكوين المنفذ على السلسلة.|

## الحسابات والأذونات {#accounts-and-permissions}

|استعلام|الغرض|
| --- | --- |
| `FindAccountById` |اعثر على حساب واحد باستخدام معرف حساب قياسي لبروتوكول مفرد.|
| `FindAccountByAlias` |حل اسم الحساب المستعار إلى حساب.|
| `FindAccounts` |قم بعرض الحسابات المسجلة.|
| `FindAccountIds` |قائمة معرفات الحسابات المسجلة.|
| `FindAccountsWithAsset` |قائمة الحسابات التي تمتلك تعريف الأصل المحدد.|
| `FindAliasesByAccountId` |عرض الأسماء المستعارة المرتبطة بحساب.|
| `FindAccountRecoveryPolicyByAlias` |ابحث عن سياسة الاسترداد لاسم مستعار.|
| `FindAccountRecoveryRequestByAlias` |ابحث عن طلب الاسترداد لاسم مستعار.|
| `FindRoles` |قائمة الأدوار.|
| `FindRoleIds` |قم بسرد معرفات الأدوار.|
| `FindRolesByAccountId` |عرض الأدوار الممنوحة لحساب.|
| `FindPermissionsByAccountId` |عرض الأذونات الممنوحة لحساب.|

## النطاقات ونظائر الشبكة {#domains-and-peers}

|استعلام|الغرض|
| --- | --- |
| `FindDomainById` |ابحث عن نطاق واحد بواسطة `DomainId`.|
| `FindDomains` |قم بسرد النطاقات المسجلة.|
| `FindDomainsByAccountId` |قائمة المجالات التي يمتلكها الحساب.|
| `FindDomainEndorsements` |قائمة سجلات تأييد المجال.|
| `FindDomainEndorsementPolicy` |أعد سياسة تأييد المجال.|
| `FindDomainCommittee` |أعد لجنة المجال.|
| `FindPeers` |قائمة بالأقران الموثوقين في الشبكة المعروفين لدى دفتر الأستاذ الخاص بالبلوكشين.|

## الأصول، NFTs، و RWAs {#assets-nfts-and-rwas}

|استعلام|الغرض|
| --- | --- |
| `FindAssets` |قم بسرد أرصدة الأصول.|
| `FindAssetDefinitions` |قم بسرد تعريفات الأصول.|
| `FindAssetsByAccountId` |قائمة الأصول المحتفظ بها بواسطة حساب.|
| `FindAssetById` |اعثر على رصيد أحد الأصول بواسطة `AssetId`.|
| `FindAssetDefinitionById` |ابحث عن تعريف أصل واحد بالمعرّف.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | يسرد سياسات UID لتعريف أصل واحد، مع إمكانية التصفية حسب UID. ولا يستطيع قراءتها إلا مالك تعريف الأصل. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | يبيّن لمالك تعريف الأصل ما إذا كان التسجيل الإلزامي باستخدام UID مفعّلًا لجميع الحائزين. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | يعرض أهلية مؤسسة مالية، وإفادتها بشأن مرجع معتم، والارتباط الحالي للمحفظة. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | يبحث عن إيصال تحويل غير قابل للتغيير باستخدام تعريف الأصل ونسخته المحددة ومحفظة المصدر وتجزئة استدعاء التنفيذ والفهرس في سجل الاستدعاء. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | يعرض السياق الحالي للمؤسسة المالية لموافقة محددة على ربط المحفظة أو لعملية تحويل محددة، باستخدام النسخة المتوقعة من الأصل وقيمة UID المتوقعة. |
| `FindNfts` |قائمة NFTs.|
| `FindNftsByAccountId` |قائمة NFTs المملوكة بواسطة حساب.|
| `FindRwas` |عرض قوائم الأصول الحقيقية المسجلة.|

## سجلات الحساب الضماني والإثبات {#escrow-and-proof-records}

تستعرض استعلامات الضمان السجلات التي أنشأتها [تعليمات ISIs لضمان الأصل الأصلي](/ar/blockchain/escrow.md)، بما في ذلك ضمانات السوق، وأقفال الأصول العامة، والضمانات المشروطة.

|استعلام|الغرض|
| --- | --- |
| `FindAssetEscrows` |قائمة سجلات الضمان للأصول.|
| `FindAssetEscrowById` |ابحث عن ضمانة أصل واحدة بواسطة المعرف.|
| `FindAssetEscrowsBySeller` |قائمة الضمانات المالية للأصول حسب البائع.|
| `FindAssetEscrowsByBuyer` |قائمة الضمانات المالية للأصول حسب المشتري.|
| `FindAssetEscrowsByStatus` |قائمة الضمانات المالية للأصول حسب الحالة.|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | يعرض نطاق الضمان المهيّأ وجميع سجلاته لنسخة محددة من الأصل، حتى عندما يكون عدد السجلات صفرًا. |
| `FindProofRecordById` |ابحث عن سجل إثبات واحد بواسطة المعرف.|
| `FindProofRecords` |قم بسرد سجلات الإثبات.|
| `FindProofRecordsByBackend` |عرض سجلات الإثبات لنظام إثبات خلفي.|
| `FindProofRecordsByStatus` |عرض سجلات الإثبات حسب الحالة.|

## SORA Nexus، توفر البيانات، والحزم {#nexus-data-availability-and-packages}

|استعلام|الغرض|
| --- | --- |
| `FindRepoAgreements` | سرد اتفاقيات إعادة الشراء وإعادة الشراء العكسية المخزنة على السلسلة. |
| `FindTwitterBindingByHash` |حل ربط تويتر بواسطة التجزئة التشفيرية.|
| `FindDaPinIntentByTicket` |ابحث عن نية تثبيت توفر البيانات بواسطة التذكرة.|
| `FindDaPinIntentByManifest` |ابحث عن نية الدبوس عن طريق مرجع المانيفست الفني.|
| `FindDaPinIntentByAlias` |ابحث عن نية دبوس بواسطة الاسم المستعار.|
| `FindDaPinIntentByLaneEpochSequence` |ابحث عن نية دبوس حسب مسار التنفيذ والعصر والتسلسل.|
| `FindSorafsProviderOwner` |حل صاحب مزود SoraFS.|
| `FindDataspaceNameOwnerById` | حدّد المالك النشط في SNS لاسم مستعار لمساحة بيانات. |
| `FindMusubiExactPackageV1` |اقرأ سجل حزمة واحد بالضبط ومراجعاته الحالية.|
| `FindMusubiExactReleaseV1` |اقرأ لقطة إصدار واحدة بالضبط.|
| `FindMusubiProviderBundleAttestationV1` |اقرأ تصريح حزمة الأرشيف لمزود واحد.|
| `FindMusubiResolverIndexV1` |صفحة فهرس المحلل النهائي.|
| `FindMusubiVersionsV1` |نسخ الصفحات النهائية لحزمة واحدة.|
| `FindMusubiMaintainersV1` |الصفحة تعرض المطوّرين المعتمدين والدعوات المعلقة.|
| `FindMusubiArchiveLocationsV1` |تم الانتهاء من الصفحة SoraFS للمواقع لأرشيف واحد.|
| `FindMusubiArchiveRetentionV1` |سجلات أرشيف الاحتفاظ بالصفحات.|
| `FindMusubiAliasV1` |اقرأ الهدف الحالي والمراجعة لاسم مستعار عالمي.|
| `FindMusubiAliasHistoryV1` |صفح السجل غير القابل للتغيير لإعادة الاستهداف لاسم مستعار عالمي.|
| `FindMusubiOrderedPrefixV1` |تجميع الصفحات تحت بادئة هيكلية مرتبة واحدة.|

## المحفزات، العقود، المعاملات، والكتل {#triggers-contracts-transactions-and-blocks}

|استعلام|الغرض|
| --- | --- |
| `FindActiveTriggerIds` |قائمة معرفات المشغلات النشطة.|
| `FindTriggers` |قائمة المحفزات.|
| `FindTriggerById` |اعثر على مشغل واحد بواسطة المعرف.|
| `FindContractManifestByArtifactId` | ابحث عن بيان العقد الذكي بواسطة معرّف العنصر الخاص به في مساحة البيانات. |
| `FindTransactions` |قم بسرد المعاملات النهائية.|
| `FindBlocks` |قائمة الكتل.|
| `FindBlockHeaders` |قم بسرد رؤوس الكتل.|

## التصفية والتقسيم الصفحي {#filtering-and-pagination}

استخدم منشئات SDK للمجموعات أو أوامر `list` في CLI للتصفية والفرز واختيار الحقول وتتبع مؤشرات القوائم. تعيد الاستعلامات التكرارية الموقّعة عناصر كاملة: لمحدِّدها تخطيط واحد خالٍ من البيانات ولا يجري أي إسقاط أبدًا. ترفض حاوية تأليف JSON المعلمات غير المعروفة، بما في ذلك `ids_projection` و`lane_id` و`dsid`. لا يوجد المؤشر المخزن إلا في عملية Torii التي خدمت الطلب الأول، لذا أرسل كل استمرار إلى النسخة نفسها حتى لا يتبقى مؤشر؛ وبعد إعادة التشغيل أو التحويل عند الفشل، ابدأ الاستعلام من جديد.
