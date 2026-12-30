---
translation_locale: az
translation_source: /reference/queries.md
translation_source_hash: 6f6627aff13f868fa2c5e4d7e8fe52b2cadc12ff67f8ffcb607ac0611de82d90
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Sorğular {#queries}

Iroha sorğuları blokçeyn dəftərxana vəziyyətini dəyişdirmədən oxuyur. Mövcud məlumat modeli iki əsas sorğu formasını ortaya qoyur:

- tək sorğular, bir obyekt və ya bir dəyər qaytaran
- **iterasiya olunan sorğular**, tam elementlərdən ibarət paketlər qaytaran

Sorğu məlumat konteynerlərini əl ilə qurmaq əvəzinə SDK tipli yaradıcılarından və ya CLI istifadə edin. Aşağıdakı adlar `iroha_data_model::query` tərəfindən təqdim olunan mövcud sorğu növləridir.

Tətbiq siyahıları üçün filtrləmə, sıralama, seçilmiş sahələr, aqreqatlar və kursorla səhifələmə təmin edən [Torii kolleksiya sorğularından](/az/cookbook/query-ledger-state.md) istifadə edin. İmzalı `POST /v1/query` tək sorğuları və on iterasiya olunan başlanğıcı qəbul edir. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` və `FindAssetEscrowsByAssetDefinitionV1` ilk paketi davam nöqtəsi olmadan qaytaran müvəqqəti kursor rejimini tələb edir. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` və `FindAssetFiLinkV1` həmçinin saxlanılan kursorları qəbul edir. Hər on sorğu hamısına uyğun gələn predikat, məhdud sayma, sıfır sürüşmə və metadata üzrə sıralamanın olmamasını tələb edir. Torii bütün digər iterasiya olunan formaları HTTP 400 `query_validation_failed` və `signed_query_shape_not_admitted` ilə başlayan, sorğunun adını çəkən və kolleksiya son nöqtələrini sadalayan mesajla rədd edir. Aşağıdakı kataloq zəncirdaxili icrada istifadə olunan sorğuları da əhatə edir; sorğunun burada olması imzalı `/v1/query`-nin onu qəbul etdiyi anlamına gəlmir.

## proqram təminatı icra mühiti və Konfiqurasiya {#runtime-and-configuration}

|Sorğu|Məqsəd|
| --- | --- |
| `FindAbiVersion` |İcraçının ABI versiyasını qaytarın.|
| `FindExecutorDataModel` |İcraçı məlumat modeli təsvirini qaytarın.|
| `FindParameters` |Zəncir üzərindəki icraçı konfiqurasiya parametrlərini qaytarın.|

## Hesablar və İcazələr {#accounts-and-permissions}

|Sorğu|Məqsəd|
| --- | --- |
| `FindAccountById` |Bir protokol-standart hesab ID-si ilə bir hesab tapın.|
| `FindAccountByAlias` |Bir hesab təxəllüsünü hesaba çevirin.|
| `FindAccounts` |Qeydiyyatdan keçmiş hesabları siyahıya al.|
| `FindAccountIds` |Qeydiyyatdan keçmiş hesab ID-lərini siyahıya alın.|
| `FindAccountsWithAsset` |Verilmiş aktiv tərifini saxlayan hesabları siyahıya alın.|
| `FindAliasesByAccountId` |Hesaba bağlı ləqəblərin siyahısını göstər.|
| `FindAccountRecoveryPolicyByAlias` |Bir ləqəb üçün bərpa siyasətini tapın.|
| `FindAccountRecoveryRequestByAlias` |Bir ləqəb üçün bərpa sorğusunu tapın.|
| `FindRoles` |Rolları siyahıya al.|
| `FindRoleIds` |Rol ID-lərini siyahıya alın.|
| `FindRolesByAccountId` |Hesaba verilmiş rolları siyahıya alın.|
| `FindPermissionsByAccountId` |Hesaba verilmiş icazələri siyahıya al.|

## Domenlər və şəbəkə həmkarları {#domains-and-peers}

|Sorğu|Məqsəd|
| --- | --- |
| `FindDomainById` |`DomainId` ilə bir domen tapın.|
| `FindDomains` |Qeydiyyatdan keçmiş domenləri siyahıya al.|
| `FindDomainsByAccountId` |Hesab tərəfindən sahib olunan domenləri siyahıya al.|
| `FindDomainEndorsements` |Domain təsdiq qeydlərini siyahıya al.|
| `FindDomainEndorsementPolicy` |Domen təsdiq siyasətini qaytarın.|
| `FindDomainCommittee` |Domen komitəsini geri qaytarın.|
| `FindPeers` |Blokçeyn dəftərində məlum olan etibarlı şəbəkə həmkarlarının siyahısını verin.|

## Aktivlər, NFTs, və RWAs {#assets-nfts-and-rwas}

|Sorğu|Məqsəd|
| --- | --- |
| `FindAssets` |Aktiv balanslarını siyahıya alın.|
| `FindAssetDefinitions` |Aktivlərin təriflərini siyahıya alın.|
| `FindAssetsByAccountId` |Hesab tərəfindən saxlanılan aktivlərin siyahısını verin.|
| `FindAssetById` |`AssetId` ilə bir əmlak balansını tapın.|
| `FindAssetDefinitionById` |Bir aktivin tərifini ID üzrə tapın.|
| [`FindAssetUidPoliciesV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid.rs) | Bir aktiv tərifi üçün UID siyasətlərini siyahıya alın. Siyahını istəyə görə UID əsasında süzmək olar. Bu siyasətləri yalnız aktiv tərifinin sahibi oxuya bilər. |
| [`FindAssetUidEnrollmentV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_uid_enrollment.rs) | Bütün sahiblər üçün məcburi UID qeydiyyatının aktiv olub-olmadığını aktiv tərifinin sahibinə göstərin. |
| [`FindAssetFiLinkV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Maliyyə qurumunun tələblərə uyğunluğunu, qeyri-şəffaf istinada dair verdiyi təsdiqi və pul kisəsinin cari əlaqəsini oxuyun. |
| [`FindAssetFiTransferReceiptV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi.rs) | Aktiv tərifi, aktivin konkret nüsxəsi, göndərən pul kisəsi, icra çağırışının heşi və köçürmənin icra qeydindəki sıra nömrəsi üzrə dəyişməz köçürmə qəbzini tapın. |
| [`FindAssetFiContextV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_fi_context.rs) | Aktivin gözlənilən nüsxəsini və UID dəyərini göstərərək konkret əlaqənin təsdiqi və ya köçürmə üçün maliyyə qurumunun cari kontekstini oxuyun. |
| `FindNfts` | Siyahı NFTs. |
| `FindNftsByAccountId` |Hesaba aid NFTs siyahısı.|
| `FindRwas` |Qeydiyyatdan keçmiş real dünya əmlak lotlarını siyahıya alın.|

## Etibarnamə və Sübut Qeydləri {#escrow-and-proof-records}

Eskrou sorğuları [yerli aktiv eskrou ISIs](/az/blockchain/escrow.md) tərəfindən yaradılmış qeydləri, o cümlədən bazar yeri eskrouları, ümumi aktiv kilidləri və şərti eskrouları yoxlayır.

|Sorğu|Məqsəd|
| --- | --- |
| `FindAssetEscrows` |Aktiv etibarnamə qeydlərini siyahıya alın.|
| `FindAssetEscrowById` |Bir aktiv əmanətini ID ilə tapın.|
| `FindAssetEscrowsBySeller` |Müəssisəci tərəfindən aktiv girovları siyahıya alın.|
| `FindAssetEscrowsByBuyer` |Alıcıya görə aktiv depozitləri siyahıya al.|
| `FindAssetEscrowsByStatus` |Aktiv əmanətləri statusa görə siyahıya alın.|
| [`FindAssetEscrowsByAssetDefinitionV1`](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_data_model/src/query/asset_escrow_scope.rs) | Qeydlərin sayı sıfır olduqda belə, aktivin bir nüsxəsi üçün ilkin vəziyyətə gətirilmiş eskrou sahəsini və həmin sahədəki bütün qeydləri oxuyun. |
| `FindProofRecordById` |Bir sübut qeydini ID ilə tapın.|
| `FindProofRecords` |Sənəd qeydlərini siyahıya alın.|
| `FindProofRecordsByBackend` |Bir sübut backend-i üçün sübut qeydlərini siyahıya alın.|
| `FindProofRecordsByStatus` |Sənəd sübut qeydlərini statusa görə siyahıya alın.|

## SORA Nexus, Məlumatın Mövcudluğu və Paketlər {#nexus-data-availability-and-packages}

|Sorğu|Məqsəd|
| --- | --- |
| `FindRepoAgreements` |Zəncirdə saxlanılan repo və əks-repo müqavilələrini siyahıya alın.|
| `FindTwitterBindingByHash` |Kriptoqrafik xəş vasitəsilə Twitter bağlamasını həll edin.|
| `FindDaPinIntentByTicket` |Bilet üzrə məlumat mövcudluğu pin niyyətini tapın.|
| `FindDaPinIntentByManifest` |Texniki manifest istinadına görə pin niyyətini tapın.|
| `FindDaPinIntentByAlias` |Bir pin niyyətini ləqəblə tapın.|
| `FindDaPinIntentByLaneEpochSequence` |İcra yoluna, epoxa və ardıcıllığa görə pin niyyətini tapın.|
| `FindSorafsProviderOwner` | SoraFS təminatçısının sahibini müəyyən edin.|
| `FindDataspaceNameOwnerById` |Məlumat məkanı ləqəbinin aktiv SNS sahibini müəyyən edin.|
| `FindMusubiExactPackageV1` |Bir dəqiq paket qeydini və onun cari dəyişikliklərini oxuyun.|
| `FindMusubiExactReleaseV1` |Bir dəqiq buraxılış anlıq görüntüsünü oxuyun.|
| `FindMusubiProviderBundleAttestationV1` |Bir təminatçının arxiv-bundl təsdiqini oxuyun.|
| `FindMusubiResolverIndexV1` |Yekunlaşdırılmış həlledici indeksinə keçin.|
| `FindMusubiVersionsV1` |Bir paket üçün səhifənin yekunlaşdırılmış versiyaları.|
| `FindMusubiMaintainersV1` |Səhifə qəbul edilmiş baxıcıları və gözləyən dəvətnamələri göstərir.|
| `FindMusubiArchiveLocationsV1` |Səhifə bir arxiv üçün SoraFS yerləri tamamlandı.|
| `FindMusubiArchiveRetentionV1` |Səhifə arxiv-saxlama qeydləri.|
| `FindMusubiAliasV1` |Qlobal əlaqənin cari hədəfini və təkrarını oxuyun.|
| `FindMusubiAliasHistoryV1` |Qlobal ləqəbin dəyişməz təkrar istiqamətləndirmə tarixçəsini səhifələyin.|
| `FindMusubiOrderedPrefixV1` |Səhifə paketləri bir sifarişli struktur prefiksi altında.|

## Tətikləyicilər, Müqavilələr, Əməliyyatlar və Bloklar {#triggers-contracts-transactions-and-blocks}

|Sorğu|Məqsəd|
| --- | --- |
| `FindActiveTriggerIds` |Aktiv tetikleyici ID-lərini siyahıya al.|
| `FindTriggers` |Siyahı tətikləyiciləri.|
| `FindTriggerById` |Bir tətikçini ID üzrə tapın.|
| `FindContractManifestByArtifactId` |Ağıllı müqavilə manifestini onun məlumat məkanı artefakt ID-si ilə tapın.|
| `FindTransactions` |Təsdiqlənmiş əməliyyatların siyahısı.|
| `FindBlocks` |Blokları siyahıya alın.|
| `FindBlockHeaders` |Blok başlıqlarını siyahıya al.|

## Filtrləmə və Səhifələmə {#filtering-and-pagination}

Filtrləmək, sıralamaq, sahələri seçmək və siyahı kursorlarını izləmək üçün kolleksiya SDK qurucularından və ya CLI `list` əmrlərindən istifadə edin. İmzalı iterasiya olunan sorğular tam elementləri qaytarır: onların selektoru məlumatsız tək bir struktura malikdir və heç vaxt proyeksiya etmir. JSON hazırlama zərfi naməlum parametrləri, o cümlədən `ids_projection`, `lane_id` və `dsid` parametrlərini rədd edir. Saxlanılan kursor yalnız ilk sorğuya xidmət edən Torii prosesində mövcuddur, buna görə hər davam sorğusunu kursor qalmayana qədər həmin nüsxəyə göndərin; yenidən başlatma və ya ehtiyat nüsxəyə keçiddən sonra sorğunu yenidən başlayın.
