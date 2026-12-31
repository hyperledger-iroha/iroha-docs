---
translation_locale: az
translation_source: /reference/queries.md
translation_source_hash: f505b7f25043c839db7a49904ac7e8aa311dabe6e07bef2311fba0991db118c7
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Sorğular {#queries}

Iroha sorğuları reyestrin vəziyyətini dəyişmədən oxuyur. Cari məlumat modeli sorğuların iki əsas formasını təqdim edir:

- bir obyekt və ya bir dəyər qaytaran **tək sorğular**
- **iterasiya olunan sorğular**, tam elementlərdən ibarət paketlər qaytaran

Sorğu zərflərini əl ilə qurmaq əvəzinə SDK-nın tipləşdirilmiş qurucularından və ya CLI-dən istifadə edin. Aşağıdakı adlar `iroha_data_model::query` modulunun təqdim etdiyi cari sorğu növləridir.

Tətbiq siyahıları üçün filtrləmə, sıralama, seçilmiş sahələr, aqreqatlar və kursorla səhifələmə təmin edən [Torii kolleksiya sorğularından](/az/cookbook/query-ledger-state.md) istifadə edin. İmzalı `POST /v1/query` tək sorğuları və on iterasiya olunan başlanğıcı qəbul edir. `FindPeers`, `FindAssetFiTransferReceiptV1`, `FindAssetFiContextV1` və `FindAssetEscrowsByAssetDefinitionV1` ilk paketi davam nöqtəsi olmadan qaytaran müvəqqəti kursor rejimini tələb edir. `FindAccountIds`, `FindTriggers`, `FindActiveTriggerIds`, `FindAssetUidPoliciesV1`, `FindAssetUidEnrollmentV1` və `FindAssetFiLinkV1` həmçinin saxlanılan kursorları qəbul edir. Hər on sorğu hamısına uyğun gələn predikat, məhdud sayma, sıfır sürüşmə və metadata üzrə sıralamanın olmamasını tələb edir. Torii bütün digər iterasiya olunan formaları HTTP 400 `query_validation_failed` və `signed_query_shape_not_admitted` ilə başlayan, sorğunun adını çəkən və kolleksiya son nöqtələrini sadalayan mesajla rədd edir. Aşağıdakı kataloq zəncirdaxili icrada istifadə olunan sorğuları da əhatə edir; sorğunun burada olması imzalı `/v1/query`-nin onu qəbul etdiyi anlamına gəlmir.

## Sorğunu kim icra edə bilər {#who-can-run-a-query}

Sorğunu qeydiyyatdan keçmiş hesab imzalayır və icraçı həmin hesabın nəyi oxuya biləcəyini yoxlayır. Hər cədvəldəki **Giriş** sütununda standart icraçı üçün bu dəyərlər işlənir:

| Giriş | Sorğunu kim icra edə bilər |
| --- | --- |
| İstənilən hesab | Qeydiyyatdan keçmiş hər hesab. |
| Subyekt | Sorğunun aid olduğu hesab, bu hesab üçün `CanReadAccountData` icazəsini saxlayan hesab və ya `CanReadAllLedgerData` icazəsini saxlayan hesab. |
| Bütün reyestr | `CanReadAllLedgerData` icazəsini saxlayan hesab. |

Digər dəyərlər lazım olan hesabı və ya [icazə tokenini](/az/reference/permissions.md) göstərir. `CanReadAllLedgerData` icazəsini yalnız genezis blokunda vermək olar, ona görə onu saxlayacaq hesabları şəbəkəni işə salmazdan əvvəl seçin.

## İcra mühiti və konfiqurasiya {#runtime-and-configuration}

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindAbiVersion` | İcraçının ABI versiyasını qaytarır. | İstənilən hesab |
| `FindExecutorDataModel` | İcraçının məlumat modelinin təsvirini qaytarır. | İstənilən hesab |
| `FindParameters` | İcraçının zəncirdaxili konfiqurasiya parametrlərini qaytarır. | İstənilən hesab |

## Hesablar və icazələr {#accounts-and-permissions}

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindAccountById` | Bir hesabı kanonik hesab ID-sinə görə tapır. | Subyekt |
| `FindAccountController` | Hesabı idarə edən açarı və ya çoximzalı siyasəti qaytarır. | Subyekt |
| `FindAccountByAlias` | Hesab ləqəbinə görə hesabı müəyyən edir. | `CanResolveAccountAlias` |
| `FindAccounts` | Qeydiyyatdan keçmiş hesabları sadalayır. | Bütün reyestr |
| `FindAccountIds` | Qeydiyyatdan keçmiş hesabların ID-lərini sadalayır. | Bütün reyestr |
| `FindAccountsWithAsset` | Verilmiş aktiv tərifi üzrə aktiv saxlayan hesabları sadalayır. | Bütün reyestr |
| `FindAliasesByAccountId` | Hesaba bağlanmış ləqəbləri sadalayır. | Subyekt və `CanResolveAccountAlias` |
| `FindAccountRecoveryPolicyByAlias` | Ləqəb üçün bərpa siyasətini tapır. | `CanResolveAccountAlias` |
| `FindAccountRecoveryRequestByAlias` | Ləqəb üçün bərpa sorğusunu tapır. | `CanResolveAccountAlias` |
| `FindRoles` | Rolları sadalayır. | Bütün reyestr |
| `FindRoleIds` | Rol ID-lərini sadalayır. | Bütün reyestr |
| `FindRolesByAccountId` | Hesaba verilmiş rolları sadalayır. | Subyekt |
| `FindPermissionsByAccountId` | Hesaba verilmiş icazələri sadalayır. | Subyekt |

## Domenlər və qovşaqlar {#domains-and-peers}

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindDomainById` | Bir domeni `DomainId` dəyərinə görə tapır. | İstənilən hesab |
| `FindDomains` | Qeydiyyatdan keçmiş domenləri sadalayır. | İstənilən hesab |
| `FindDomainsByAccountId` | Hesabın sahib olduğu domenləri sadalayır. | Subyekt |
| `FindDomainEndorsements` | Domenlərə verilən dəstək bəyanatlarının qeydlərini sadalayır. | Bütün reyestr |
| `FindDomainEndorsementPolicy` | Domenin dəstək siyasətini qaytarır. | İstənilən hesab |
| `FindDomainCommittee` | Domen komitəsini qaytarır. | İstənilən hesab |
| `FindPeers` | Reyestrə məlum olan etibarlı qovşaqları sadalayır. | Bütün reyestr |

## Aktivlər, NFT və RWA {#assets-nfts-and-rwas}

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindAssets` | Aktiv balanslarını sadalayır. | Bütün reyestr |
| `FindAssetDefinitions` | Aktiv təriflərini sadalayır. | Bütün reyestr |
| `FindAssetsByAccountId` | Hesabın saxladığı aktivləri sadalayır. | Subyekt |
| `FindAssetById` | Bir aktiv balansını `AssetId` dəyərinə görə tapır. | Subyekt (aktivi saxlayan hesab) |
| `FindAssetDefinitionById` | Bir aktiv tərifini ID-sinə görə tapır. | İstənilən hesab |
| `FindAssetDefinitionDirectHome` | Aktiv tərifinin birbaşa sahibi olan məlumat məkanını tapır. | İstənilən hesab |
| `FindNfts` | NFT siyahısını qaytarır. | Bütün reyestr |
| `FindNftById` | Bir NFT-ni ID-sinə görə tapır. | Bütün reyestr |
| `FindNftsByAccountId` | Hesabın sahib olduğu NFT siyahısını qaytarır. | Subyekt |
| `FindNftSaleOfferById` | Bir NFT satış təklifini tapır. | Bütün reyestr |
| `FindRwas` | Qeydiyyatdan keçmiş real dünya aktivi lotlarını sadalayır. | Bütün reyestr |

Bu sorğular aktiv sahibinin tərifə əlavə edə biləcəyi kimlik və maliyyə qurumu qeydlərini oxuyur:

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindAssetUidPoliciesV1` | Aktivin hər şəxs üzrə siyasətlərini sadalayır və ya birini seçir. | Tərifin sahibi |
| `FindAssetUidEnrollmentV1` | Aktivin hər sahibindən qeydiyyat tələb edib-etmədiyini göstərir. | Tərifin sahibi |
| `FindAssetFiContextV1` | Aktivin maliyyə qurumu kontekstini qaytarır. | Tərifin sahibi |
| `FindAssetFiLinkV1` | Aktiv üzrə pulqabının əlaqələndirildiyi qurumu qaytarır. | Tərifin sahibi və ya pulqabı |
| `FindAssetFiTransferReceiptV1` | Qurum üzrə bir köçürmə qəbzini tapır. | Tərifin sahibi və ya pulqabı |

## Maliyyə alətləri {#financial-instruments}

Bu qeydləri yaradan təlimatlar üçün [Maliyyə alətləri](/az/blockchain/financial-instruments.md) səhifəsinə baxın.

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindBonds` | İstiqrazları sadalayır. | Bütün reyestr |
| `FindBondById` | Bir istiqrazı tapır. | Bütün reyestr |
| `FindRepoAgreements` | Repo sazişlərini sadalayır. | Bütün reyestr |
| `FindSettlementReceiptById` | Tamamlanmış bir hesablaşmanın qəbzini tapır. | Subyekt (hesablaşma ID-sindəki hesab) |
| `FindFxCorridorPolicyRegistry` | Bütün FX dəhlizi siyasətlərini qaytarır. | Bütün reyestr |
| `FindFxCorridorPolicyById` | Bir FX dəhlizi siyasətini tapır. | Bütün reyestr |

## Eskrou və sübut qeydləri {#escrow-and-proof-records}

Eskrou sorğuları [daxili aktiv eskrousu ISI](/az/blockchain/escrow.md) ilə yaradılmış qeydləri, o cümlədən ticarət meydançası eskroularını, ümumi aktiv kilidlərini və şərti eskrouları oxuyur.

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindAssetEscrows` | Aktiv eskrousu qeydlərini sadalayır. | Bütün reyestr |
| `FindAssetEscrowById` | Bir aktiv eskrousunu ID-sinə görə tapır. | Bütün reyestr |
| `FindAssetEscrowsBySeller` | Aktiv eskroularını satıcıya görə sadalayır. | Subyekt (satıcı) |
| `FindAssetEscrowsByBuyer` | Aktiv eskroularını alıcıya görə sadalayır. | Subyekt (alıcı) |
| `FindAssetEscrowsByStatus` | Aktiv eskroularını statusa görə sadalayır. | Bütün reyestr |
| `FindAssetEscrowsByAssetDefinitionV1` | Bir aktiv tərifinin bütün eskroularını sadalayır. | Tərifin sahibi |
| `FindProofRecordById` | Bir sübut qeydini ID-sinə görə tapır. | Bütün reyestr |
| `FindProofRecords` | Sübut qeydlərini sadalayır. | Bütün reyestr |
| `FindProofRecordsByBackend` | Bir sübut mexanizminə aid sübut qeydlərini sadalayır. | Bütün reyestr |
| `FindProofRecordsByStatus` | Sübut qeydlərini statusa görə sadalayır. | Bütün reyestr |
| `FindExecutionProofVerificationById` | Yoxlanmış bir icra sübutunun qəbzini tapır. | İstənilən hesab |

## SORA Nexus, Məlumatın Mövcudluğu və Paketlər {#nexus-data-availability-and-packages}

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindFeeSponsorPrograms` | Komissiya sponsorluğu proqramlarını sadalayır. | Bütün reyestr |
| `FindFeeSponsorProgramIds` | Komissiya sponsorluğu proqramlarının ID-lərini sadalayır. | Bütün reyestr |
| `FindFeeSponsorProgramById` | Bir komissiya sponsorluğu proqramını tapır. | Subyekt (sponsor) |
| `FindFeeSponsorProgramsBySponsor` | Bir sponsorun proqramlarını sadalayır. | Subyekt (sponsor) |
| `FindDataspaceNameOwnerById` | Məlumat məkanı adının sahibini müəyyən edir. | İstənilən hesab |
| `FindDaPinIntentByTicket` | Məlumat əlçatanlığı üzrə bərkitmə niyyətini biletə görə tapır. | Bütün reyestr |
| `FindDaPinIntentByManifest` | Bərkitmə niyyətini manifest istinadına görə tapır. | Bütün reyestr |
| `FindDaPinIntentByAlias` | Bərkitmə niyyətini ləqəbə görə tapır. | Bütün reyestr |
| `FindDaPinIntentByLaneEpochSequence` | Bərkitmə niyyətini zolağa, epoxaya və sıra nömrəsinə görə tapır. | Bütün reyestr |
| `FindMusubiExactPackageV1` | Dəqiq bir paket qeydini və onun cari redaksiyalarını oxuyur. | İstənilən hesab |
| `FindMusubiExactReleaseV1` | Dəqiq bir buraxılışın anlıq görüntüsünü oxuyur. | İstənilən hesab |
| `FindMusubiProviderBundleAttestationV1` | Bir provayderin arxiv dəsti attestasiyasını oxuyur. | İstənilən hesab |
| `FindMusubiResolverIndexV1` | Yekunlaşdırılmış həlledici indeksini səhifə-səhifə oxuyur. | İstənilən hesab |
| `FindMusubiVersionsV1` | Bir paketin yekunlaşdırılmış versiyalarını səhifə-səhifə oxuyur. | İstənilən hesab |
| `FindMusubiMaintainersV1` | Paketə cavabdehliyi qəbul etmiş şəxsləri və gözləyən dəvətləri səhifə-səhifə oxuyur. | İstənilən hesab |
| `FindMusubiArchiveLocationsV1` | Bir arxivin yekunlaşdırılmış SoraFS yerlərini səhifə-səhifə oxuyur. | İstənilən hesab |
| `FindMusubiArchiveRetentionV1` | Arxivin saxlanma müddəti qeydlərini səhifə-səhifə oxuyur. | İstənilən hesab |
| `FindMusubiAliasV1` | Qlobal ləqəbin cari hədəfini və redaksiyasını oxuyur. | İstənilən hesab |
| `FindMusubiAliasHistoryV1` | Qlobal ləqəbin dəyişməz hədəf dəyişikliyi tarixçəsini səhifə-səhifə oxuyur. | İstənilən hesab |
| `FindMusubiOrderedPrefixV1` | Sıralanmış bir struktur prefiksi altındakı paketləri səhifə-səhifə oxuyur. | İstənilən hesab |

## Orakullar və sosial şəbəkə bağlamaları {#oracles-and-social-bindings}

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindOracleFeeds` | Orakul məlumat axınlarını sadalayır. | İstənilən hesab |
| `FindOracleFeedById` | Bir orakul məlumat axınını tapır. | İstənilən hesab |
| `FindOracleHistoryByFeedId` | Məlumat axınının saxlanılan tarixçəsini sadalayır. | Bütün reyestr |
| `FindOracleProviderStatsByFeedId` | Məlumat axını üzrə provayder statistikasını sadalayır. | Bütün reyestr |
| `FindOracleProviderStatsByKey` | Bir məlumat axını üzrə bir provayderin statistikasını tapır. | Bütün reyestr |
| `FindOracleDisputes` | Orakul mübahisələrini sadalayır. | Bütün reyestr |
| `FindOracleDisputesByFeedId` | Məlumat axını üzrə mübahisələri sadalayır. | Bütün reyestr |
| `FindOracleDisputeById` | Bir mübahisəni tapır. | Bütün reyestr |
| `FindOracleChanges` | Məlumat axınları üzrə təklif edilmiş dəyişiklikləri sadalayır. | Bütün reyestr |
| `FindOracleChangeById` | Məlumat axını üzrə təklif edilmiş bir dəyişikliyi tapır. | Bütün reyestr |
| `FindDefiOracleAttestationsByKey` | Domen və subyekt üzrə DeFi orakul attestasiyalarını sadalayır. | Bütün reyestr |
| `FindLatestDefiOracleAttestation` | Domen və subyekt üzrə ən son DeFi orakul attestasiyasını tapır. | Bütün reyestr |
| `FindTwitterBindingByHash` | Twitter bağlamasını heşinə görə müəyyən edir. | Bütün reyestr |
| `FindTwitterBindingsByUaid` | Universal hesabın Twitter bağlamalarını sadalayır. | Bütün reyestr |

## Triggerlər, müqavilələr, tranzaksiyalar və bloklar {#triggers-contracts-transactions-and-blocks}

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindActiveTriggerIds` | Aktiv triggerlərin ID-lərini sadalayır. | Bütün reyestr |
| `FindTriggers` | Triggerləri sadalayır. | Bütün reyestr |
| `FindTriggerById` | Bir triggeri ID-sinə görə tapır. | Bütün reyestr |
| `FindContractManifestByArtifactId` | Smart müqavilənin manifestini məlumat məkanına və kod heşinə görə tapır. | İstənilən hesab |
| `FindGameSessionById` | Bir oyun sessiyasını tapır. | İstənilən hesab |
| `FindReplayGameSessionById` | Təkrar icra olunan bir oyun sessiyasını imzalanmış girişləri ilə birlikdə tapır. | İstənilən hesab |
| `FindTransactions` | Təsdiqlənmiş tranzaksiyaları sadalayır. | Bütün reyestr və ya filtr dəqiq bir səlahiyyətli hesabı seçdikdə Subyekt |
| `FindBlocks` | Blokları sadalayır. | Bütün reyestr |
| `FindBlockHeaders` | Blok başlıqlarını sadalayır. | Bütün reyestr |

## SoraFS {#sorafs}

SoraFS sorğuları reyestrdə olan saxlama qeydlərini oxuyur.

| Sorğu | Təyinatı | Giriş |
| --- | --- | --- |
| `FindSorafsProviderOwner` | SoraFS provayderinin sahibini müəyyən edir. | İstənilən hesab |
| `FindSorafsPinManifest`, `FindSorafsPinManifests` | Bir bərkitmə manifestini oxuyur və ya manifestləri səhifələyir. | İstənilən hesab |
| `FindSorafsOrderbookPolicy`, `FindSorafsOrderbookStatus` | Saxlama xidməti üzrə sifarişlər siyahısının siyasətini və sayğaclarını oxuyur. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookOrderById`, `FindSorafsOrderbookOrders` | Sifarişləri oxuyur. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookCancellationByOrderId` | Sifarişin ləğvini oxuyur. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookTradeById`, `FindSorafsOrderbookTrades` | Əqdləri oxuyur. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookReceiptById`, `FindSorafsOrderbookReceipts` | Hesablaşma qəbzlərini oxuyur. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookChannelById`, `FindSorafsOrderbookChannels` | Hesablaşma kanallarını oxuyur. | `CanSetSorafsPricing` |
| `FindSorafsOrderbookEvents` | Sifarişlər siyahısının hadisələrini səhifə-səhifə oxuyur. | `CanSetSorafsPricing` |
| `FindSorafsReservePolicy` | Rezerv və icarə haqqı siyasətini oxuyur. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveProviderById`, `FindSorafsReserveProviders` | Provayderlərin rezerv hesablarını oxuyur. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveMovementById`, `FindSorafsReserveMovements` | Rezerv hərəkətlərini oxuyur. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveAppealById`, `FindSorafsReserveAppeals` | Rezerv üzrə apellyasiyaları oxuyur. | `CanSetSorafsReservePolicy` |
| `FindSorafsReserveEvents` | Rezerv hadisələrini səhifə-səhifə oxuyur. | `CanSetSorafsReservePolicy` |
| `FindSorafsRepairTask`, `FindSorafsRepairTasks` | Bərpa tapşırıqlarını oxuyur. | İstənilən hesab |
| `FindSorafsRepairStatus`, `FindSorafsRepairEvents` | Bərpa sayğaclarını və hadisələrini oxuyur. | İstənilən hesab |
| `FindSorafsProofOutcome`, `FindSorafsProofOutcomeEvents` | Saxlama sübutlarının nəticələrini oxuyur. | İstənilən hesab |
| `FindSorafsPopIssuerPolicy`, `FindSorafsPopRegistryStatus` | PoP emitenti siyasətini və reyestr sayğaclarını oxuyur. | İstənilən hesab |
| `FindSorafsPopCredentialCommitmentByDigest`, `FindSorafsPopCommitmentRootByVersion` | PoP etimadnaməsi kommitmentlərini oxuyur. | İstənilən hesab |
| `FindSorafsPopRevocationPublicationByVersion`, `FindSorafsPopRevocationByNonceCommitment` | Geri alınmış PoP etimadnamələrini oxuyur. | İstənilən hesab |
| `FindSorafsPopAuditDigestBySequence` | Bir PoP audit qeydini oxuyur. | İstənilən hesab |
| `FindSorafsCitizenBondBySerialCommitment`, `FindSorafsCitizenBondSnapshot` | Vətəndaş girovu kommitmentlərini oxuyur. | Bütün reyestr |
| `FindSorafsReputationJournalAuthorityPolicy` | Nüfuz qeydiyyatçısının siyasətini oxuyur. | `CanManageSorafsReputationJournalPolicy`, `CanRecordSorafsReputationJournal` və ya `CanResolveSorafsCapacityDispute` |
| `FindSorafsReputationJournalEventBySourceId`, `FindSorafsReputationJournalEvents` | Nüfuz qeydlərini oxuyur. | İstənilən hesab |
| `FindSorafsModerationPolicy`, `FindSorafsModerationStatus` | Moderasiya siyasətini və sayğaclarını oxuyur. | İstənilən hesab |
| `FindSorafsModerationAppeal`, `FindSorafsModerationCase` | Bir apellyasiyanı və ya işi oxuyur. | İstənilən hesab |
| `FindSorafsModerationCommit`, `FindSorafsModerationReveal` | Jüri üzvünün kommitmentini və ya onun açılışını oxuyur. | İstənilən hesab |
| `FindSorafsModerationChallenge`, `FindSorafsModerationOutcome` | Etirazı və ya nəticəni oxuyur. | İstənilən hesab |
| `FindSorafsModerationNoShow`, `FindSorafsModerationEvents` | İştirak etməməyə görə cərimələri və hadisələri oxuyur. | İstənilən hesab |
| `FindSorafsModerationJurorEligibility` | Jüri üzvünün uyğunluğunu oxuyur. | Jüri üzvü və ya `CanManageSorafsModeration` |
| `FindSorafsModerationSnapshot` | Moderasiyanın tam anlıq görüntüsünü oxuyur. | `CanManageSorafsModeration` |

## Filtrləmə və səhifələmə {#filtering-and-pagination}

Filtrləmək, sıralamaq, sahələri seçmək və siyahı kursorlarını izləmək üçün kolleksiya SDK qurucularından və ya CLI `list` əmrlərindən istifadə edin. İmzalı iterasiya olunan sorğular tam elementləri qaytarır: onların selektoru məlumatsız tək bir struktura malikdir və heç vaxt proyeksiya etmir. JSON hazırlama zərfi naməlum parametrləri, o cümlədən `ids_projection`, `lane_id` və `dsid` parametrlərini rədd edir. Saxlanılan kursor yalnız ilk sorğuya xidmət edən Torii prosesində mövcuddur, buna görə hər davam sorğusunu kursor qalmayana qədər həmin nüsxəyə göndərin; yenidən başlatma və ya ehtiyat nüsxəyə keçiddən sonra sorğunu yenidən başlayın.

| Parametr | Mənası |
| --- | --- |
| `limit`, `offset` | Cəmi neçə sətrin qaytarılacağı və əvvəlcə neçəsinin ötürüləcəyi. |
| `fetch_size` | Bir topluda neçə sətrin qaytarılacağı. Standart dəyər 100, ən böyük dəyər 10,000-dir. |
| `sort_by_metadata_key`, `order` | Sətirləri metaməlumat açarına görə artan və ya azalan sıra ilə düzür. |

Hələ sətirlər qalıbsa, cavabda kursor olur. Növbəti toplunu oxumaq üçün kursoru eyni Torii son nöqtəsinə, eyni hesabın imzası ilə göndərin.
