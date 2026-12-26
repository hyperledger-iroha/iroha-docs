---
translation_locale: az
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# İcazə tokenləri {#permission-tokens}

İcazə tokeni hesabın yerinə yetirə biləcəyi bir əməliyyatı və çox vaxt onun aid olduğu dəqiq obyekti göstərir. Bu səhifədə icraçının məlumat modelindəki bütün token tipləri, hər birinə lazım olan məzmun və onu kimin verə biləcəyi sadalanır. Rollar və icazələr haqqında konseptual bələdçi üçün [İcazələr](/az/blockchain/permissions.md) səhifəsinə baxın.

İcazə yoxlamalarını icraçı həyata keçirir. Bu səhifədəki qaydalar standart icraçını təsvir edir. Öz icraçısını quraşdıran şəbəkə fərqli qaydalar tətbiq edə bilər.

## Token formatı {#token-format}

Token `name` və `payload` sahələri olan JSON obyektidir. Məzmun tokenin aid olduğu obyekti göstərir:

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

Sahələri olmayan tokenin məzmunu `null` olur:

```json
{ "name": "CanSetParameters", "payload": null }
```

Aşağıdakı cədvəllərdə məzmun sütunundakı tire `null` deməkdir. Tokenlərin adları və məzmunları dəqiq uyğunluqla yoxlanılır. Şəbəkə naməlum adla icazə verilməsini rədd edir.

## Standart tokenlər {#default-tokens}

### Qovşaqlar, parametrlər, rollar və icraçı {#peers-parameters-roles-and-executor}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanManagePeers` | — | Qovşaqları qeydiyyatdan keçirmək və ya qeydiyyatdan çıxarmaq. |
| `CanSetParameters` | — | Zəncirdaxili konfiqurasiya parametrlərini təyin etmək. |
| `CanSetHijiriParameters` | — | Hijiri komissiya siyasətini və hesab riski qeydlərini yeniləmək. Heç bir komissiya hesablaması bu qeydlərdən istifadə etmir. |
| `CanManageRoles` | — | Rolları qeydiyyatdan keçirmək, qeydiyyatdan çıxarmaq, vermək və ya geri almaq. |
| `CanUpgradeExecutor` | — | İcra mühitinin icraçısını yeniləmək. |

### Domenlər {#domains}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanRegisterDomain` | — | Domeni qeydiyyatdan keçirmək. |
| `CanUnregisterDomain` | `domain` | Domeni qeydiyyatdan çıxarmaq. |
| `CanModifyDomainMetadata` | `domain` | Domenin metaməlumatını dəyişmək. |

### Hesablar və ləqəblər {#accounts-and-aliases}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | Domen daxilində hesabı qeydiyyatdan keçirmək. |
| `CanUnregisterAccount` | `account` | Hesabı qeydiyyatdan çıxarmaq. |
| `CanModifyAccountMetadata` | `account` | Hesabın metaməlumatını dəyişmək. |
| `CanReplaceAccountController` | `account` | Hesabın kontrollerini əvəz etmək. |
| `CanManageAccountAlias` | `scope` | Əhatə dairəsindəki hesab ləqəblərini qeydiyyatdan keçirmək, bağlamaq və ya yeniləmək. |
| `CanResolveAccountAlias` | `scope` | Əhatə dairəsindəki hesab ləqəblərinin hansı hesaba işarə etdiyini müəyyən etmək. |
| `CanDelegateAccountAliasResolution` | `scope` | Əhatə dairəsindəki ləqəblərin hesablarını müəyyən etmək hüququnu vermək və ya geri almaq. |

`scope` bir ləqəbi, bir domeni və ya bir məlumat məkanının kökündəki ləqəbləri seçir. Bu üç növ bir-birindən asılı deyil: domenə giriş onun məlumat məkanına girişi əhatə etmir.

### Aktivlər {#assets}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | Aktiv tərifini qeydiyyatdan çıxarmaq. |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | Aktiv tərifinin metaməlumatını dəyişmək. |
| `CanManageAssetDefinitionAlias` | `scope` | Əhatə dairəsindəki aktiv tərifi ləqəblərini qeydiyyatdan keçirmək, bağlamaq, təmizləmək və ya əvəz etmək. |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | Aktiv tərifinin konfidensial siyasətini və yoxlayıcı rollarını idarə etmək. |
| `CanManageKagemushaWallet` | `asset_definition` | İmzalayanın hesabını KAGEMUSHA sxeminin rezervi kimi qeydiyyatdan keçirmək. |
| `CanMintAssetWithDefinition` | `asset_definition` | Konkret tərif üzrə aktivlər emissiya etmək. |
| `CanMintAssetToAccount` | `asset_definition`, `account` | Bir tərif üzrə aktivi dəqiq göstərilən bir hesaba emissiya etmək. |
| `CanBurnAssetWithDefinition` | `asset_definition` | Konkret tərif üzrə aktivləri məhv etmək. |
| `CanBurnAsset` | `asset` | Konkret aktiv balansını məhv etmək. |
| `CanTransferAssetWithDefinition` | `asset_definition` | Konkret tərif üzrə aktivləri köçürmək. |
| `CanTransferAsset` | `asset` | Konkret aktiv balansını köçürmək. |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | Konkret tərif üzrə balansların metaməlumatını dəyişmək. |
| `CanModifyAssetMetadata` | `asset` | Konkret aktiv balansının metaməlumatını dəyişmək. |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | Bir hesab və aktiv üçün daxil olan və çıxan köçürmələri aktivləşdirmək və ya söndürmək. |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | Həmin domendə və məlumat məkanında ləqəbi olan hesablar üçün günlük köçürmə limiti təyin etmək. |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | Bir hesabın saxlaya biləcəyi ən böyük balansı təyin etmək. |

Son üç token üçün [Aktiv köçürmələrinə nəzarət](/az/blockchain/financial-instruments.md#asset-transfer-controls) bölməsinə baxın.

### NFT {#nfts}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | Domendə NFT qeydiyyatdan keçirmək. |
| `CanUnregisterNft` | `nft` | NFT-ni qeydiyyatdan çıxarmaq. |
| `CanTransferNft` | `nft` | NFT-ni köçürmək. |
| `CanModifyNftMetadata` | `nft` | NFT metaməlumatını dəyişmək. |

### Eskrou və hesablaşma {#escrow-and-settlement}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | Mübahisəli aktiv eskrousunu həll etmək. |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | Dəqiq göstərilən bir hesablaşma üçün bir balansdan vəsait silmək. |
| `CanPrepareAmx` | `approval` | Məlumat məkanları arasında köçürmə üçün dəqiq göstərilən bir silinməni hazırlamaq. |
| `CanManageFxCorridors` | — | FX dəhlizlərinin idarə edilməsini başqasına həvalə etmək. |
| `CanSetFxCorridorPolicy` | `policy_id` | Bir FX dəhlizi siyasətinin növbəti redaksiyasını dərc etmək. |

### Triggerlər {#triggers}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | Başqa hesabın adından işləyən triggeri qeydiyyatdan keçirmək. |
| `CanRegisterGlobalDataTrigger` | `authority` | Səlahiyyətli hesabının sahibi olmadığı obyektləri izləyən məlumat triggerini qeydiyyatdan keçirmək. |
| `CanExecuteTrigger` | `trigger` | Triggeri icra etmək. |
| `CanUnregisterTrigger` | `trigger` | Triggeri qeydiyyatdan çıxarmaq. |
| `CanModifyTrigger` | `trigger` | Triggerin qalan təkrarlarının sayını dəyişmək. |
| `CanModifyTriggerMetadata` | `trigger` | Triggerin metaməlumatını dəyişmək. |

### Smart müqavilələr {#smart-contracts}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | İstifadə olunmayan müqavilə baytkodunu silmək və həyat dövrü funksiyalarını həvalə etmək. |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode` icazəsini vermək və ya geri almaq. |
| `CanUseContractPermission` | `contract`, `permission` | Yerləşdirilmiş bir müqavilənin elan etdiyi icazədən istifadə etmək. |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | Yerləşdirilmiş bir müqavilənin bir həyat dövrü funksiyasını icra etmək. |

Müqavilə kodunun qeydiyyatı üçün token lazım deyil. Qeydiyyatdan keçmiş istənilən hesab yoxlanmış artefaktı qeydiyyatdan keçirə və haqqını ödəyə bilər.

### Reyestr verilənlərinin oxunması {#reading-ledger-data}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | Hesab siyahıları, balanslar, tranzaksiyalar və bloklar daxil olmaqla, reyestrin bütün vəziyyətini oxumaq. |
| `CanReadAccountData` | `account` | Bir hesabın məxfi verilənlərini oxumaq. |
| `CanReadRestrictedDataspace` | `dataspace` | Bir məlumat məkanının hamıya açıq olmayan verilənlərini oxumaq. |
| `CanReadCertifiedOriginals` | — | Resurs adlarının və səlahiyyətli hesabların sertifikatlaşdırılmış əsllərini tam şəkildə oxumaq. |
| `CanReadStateRow` | `table`, `key_hex` | Qlobal vəziyyətin dəqiq göstərilən bir sətrini oxumaq. |
| `CanReadStateScope` | `scope` | İdarəetmə ilə təsdiqlənən bir əhatə dairəsindəki vəziyyət sətirlərini oxumaq. |

Bu tokenlərin hansı sorğular üçün lazım olduğu [Sorğular](/az/reference/queries.md#who-can-run-a-query) səhifəsində göstərilir.

### İdarəetmə {#governance}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | Müqavilənin yerləşdirilməsini təklif etmək. |
| `CanProposeRuntimeChangeSet` | — | Parlamentə icra mühiti üçün dəyişikliklər dəstini planlaşdırmağı və ya ləğv etməyi təklif etmək. |
| `CanProposeSccpRouteGovernance` | — | Parlamentə SCCP idarəetmə təklifləri göndərmək. |
| `CanSubmitGovernanceBallot` | `referendum_id` | Referenduma səs bülleteni göndərmək. |
| `CanEnactGovernance` | — | Razılıq verilmiş referendumu qüvvəyə mindirmək. |
| `CanManageParliament` | — | Parlamentin parametrlərini və üzvlüyünü idarə etmək. |
| `CanSlashGovernanceLock` | `referendum_id` | Referendum üzrə kilidlənmiş idarəetmə girovlarından cərimə tutmaq. |
| `CanRestituteGovernanceLock` | `referendum_id` | Apellyasiyadan sonra cərimə kimi tutulmuş idarəetmə girovlarını qaytarmaq. |
| `CanManageVerifyingKeys` | — | Yoxlama açarlarını qeydiyyatdan keçirmək və onların rotasiyasını aparmaq. |
| `CanManageConsensusKeys` | — | Konsensus açarlarını və dəstək komitələrini idarə etmək. |
| `CanManageConfidentialParams` | — | Konfidensial parametrləri dərc etmək və onların həyat dövrü vəziyyətini dəyişmək. |
| `CanPublishContentBundle` | — | Genezisdən sonra məzmun dəstlərini dərc etmək. |

### Məlumat məkanları və komissiya sponsorları {#dataspaces-and-fee-sponsors}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | Məlumat məkanı üçün imkan manifestlərini dərc etmək. |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | Bir universal hesabın manifestini dərc etmək, əvəz etmək, geri almaq və ya vaxtını bitirmək. |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | Bir domendə ləqəbi olan hesabların manifestlərini idarə etmək. |
| `CanManageFeeSponsorProgram` | `sponsor` | Bir sponsorun komissiya sponsorluğu proqramlarını idarə etmək. |
| `CanEnrollFeeSponsorProgram` | `program_id` | Benefisiarları bir sponsor proqramına qoşmaq və ya oradan çıxarmaq. |

### Soracloud {#soracloud}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanManageSoracloud` | — | Soracloud xidmətlərini idarə etmək. |
| `CanGovernSoracloudFhe` | — | Soracloud-un şifrələnmiş hesablama siyasətini idarə etmək. |

### SoraFS {#sorafs}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | Manifest ləqəbini bağlamaq və ya yeniləmək. |
| `CanDeclareSorafsCapacity` | — | Provayder üçün saxlama tutumunu bəyan etmək. |
| `CanSubmitSorafsTelemetry` | — | Provayder üçün tutum telemetriyası göndərmək. |
| `CanFileSorafsCapacityDispute` | — | Tutumla bağlı mübahisə açmaq. |
| `CanResolveSorafsCapacityDispute` | — | Tutumla bağlı mübahisənin yekun nəticəsini qeyd etmək. |
| `CanIssueSorafsReplicationOrder` | — | Replikasiya sifarişləri vermək. |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | Bir provayderin replikasiya işini tamamlamaq. |
| `CanSetSorafsPricing` | — | Qiymət cədvəllərini təyin etmək. |
| `CanSetSorafsReservePolicy` | — | Rezerv və icarə haqqı reyestrini idarə etmək. |
| `CanUpsertSorafsProviderCredit` | — | Provayder krediti qeydlərini yaratmaq və ya yeniləmək. |
| `CanOperateSorafsRepair` | `provider_id` | Bir provayder üçün bərpa tapşırıqlarını icra etmək. |
| `CanManageSorafsModeration` | — | Moderasiya səsvermələrini konfiqurasiya etmək, açmaq, həll etmək və yekunlaşdırmaq. |
| `CanManageSorafsPopRegistry` | — | PoP emitenti siyasətini aktivləşdirmək və ya onun rotasiyasını aparmaq. |
| `CanOperateSorafsPopIssuer` | — | PoP etimadnamələrinin və onların geri alınmasının vəziyyətini dərc etmək. |
| `CanManageSorafsProofOutcomePolicy` | — | Saxlama sübutları üçün yoxlama açarlarını aktivləşdirmək və ya onların rotasiyasını aparmaq. |
| `CanRecordSorafsProofOutcome` | `provider_id` | Bir provayder üçün sübut nəticələrini qeyd etmək. |
| `CanManageSorafsReputationJournalPolicy` | — | Nüfuz qeydiyyatçısının siyasətini aktivləşdirmək və ya onun rotasiyasını aparmaq. |
| `CanRecordSorafsReputationJournal` | — | Nüfuz qeydləri göndərmək. |
| `CanManageSorafsStreamTokenGateway` | — | Axın tokeni şlüzlərinin siyasətlərini və operatorlarını idarə etmək. |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | Bir axın tokeni şlüzünü işlətmək. |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | Bir axın tokeni şlüzünü müşahidəçi kimi yoxlamaq. |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | Axın tokeni kastodisini konfiqurasiya etmək, qeydiyyata almaq və ya geri almaq. |
| `CanOperateSorafsStreamToken` | `provider_id` | Axın tokeni əməliyyatlarını rezerv etmək, tamamlamaq və ya vaxtını bitirmək. |
| `CanCheckSorafsStreamToken` | `provider_id` | Axın tokeni əməliyyatlarını müşahidəçi kimi yoxlamaq. |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | Yekun buraxılışa keçirmə kastodisini konfiqurasiya etmək, qeydiyyata almaq və ya geri almaq. |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | Yekun buraxılışa keçirmə əməliyyatlarını rezerv etmək, tamamlamaq və ya vaxtını bitirmək. |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | Yekun buraxılışa keçirmənin imzalanmasını müşahidəçi kimi yoxlamaq. |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | Tranzaksiya hesabı kastodisini konfiqurasiya etmək, qeydiyyata almaq və ya geri almaq. |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | Tranzaksiya hesabı kastodisini müşahidəçi kimi yoxlamaq. |
| `CanManageSorafsTopologyCustody` | `deployment_id` | Topologiyanı imzalayan hesabın kastodisini konfiqurasiya etmək, qeydiyyata almaq və ya geri almaq. |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | Topologiya üzrə razılığı rezerv etmək, tamamlamaq və ya vaxtını bitirmək. |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | Topologiya üzrə razılığı müşahidəçi kimi yoxlamaq. |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | Buraxılış manifesti kastodisini konfiqurasiya etmək, qeydiyyata almaq və ya geri almaq. |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | Buraxılış manifesti əməliyyatlarını rezerv etmək, tamamlamaq və ya vaxtını bitirmək. |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | Buraxılış manifestinin səlahiyyətli hesabını müşahidəçi kimi yoxlamaq. |

### SoraNet və orakullar {#soranet-and-oracles}

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | VPN qiymət təkliflərini kimin verə biləcəyini seçmək. |
| `CanIssueSoranetVpnQuote` | — | VPN icarəsi üçün imzalanmış qiymət təklifləri vermək. |
| `CanIngestSoranetPrivacy` | — | SoraNet məxfilik hadisələrini və ya paylarını göndərmək. |
| `CanRegisterOracleFeed` | — | Orakul məlumat axınlarını qeydiyyatdan keçirmək. |
| `CanProposeOracleChange` | — | Orakul məlumat axınlarında dəyişikliklər təklif etmək. |
| `CanVoteOracleChangeStage` | `stage` | Orakul dəyişikliyinin bir mərhələsində səs vermək. |
| `CanRollbackOracleChange` | — | Orakul dəyişikliyini geri qaytarmaq. |
| `CanResolveOracleDispute` | — | Orakul mübahisələrini həll etmək. |
| `CanManageTwitterBindings` | — | Twitter bağlamalarını qeyd etmək və ya geri almaq. |

### NEVO DPN {#nevo-dpn}

Bu tokenlər hesablara NEVO DPN müqavilələrində rollarını verir.

| İcazə tokeni | Məzmun | Əməliyyat |
| --- | --- | --- |
| `DpnAdmin` | — | Müqavilələri inzibati idarə etmək və digər DPN tokenlərini idarə etmək. |
| `DpnUser` | — | Tətbiq istifadəçisi kimi iştirak etmək. |
| `DpnInori` | — | Inori iş axınını icra etmək. |
| `DpnSettlement` | — | Hesablaşmaları imzalamaq. |
| `DpnEprGuard` | — | EPR mənbəyinin mühafizəçisi kimi çıxış etmək. |
| `CanGrantDpnUserForAccountDomain` | `domain` | Bir domendə ləqəbi olan hesablara `DpnUser` icazəsini vermək. |

## Tokeni kim verə bilər {#who-can-grant-a-token}

Genezisdən sonra tokeni iki növ hesab verə və ya geri ala bilər:

- **Tokenin göstərdiyi obyektin sahibi.** Məsələn, aktiv tərifinin sahibi `CanMintAssetWithDefinition`, aktiv saxlayan hesab `CanTransferAsset`, domen sahibi isə `CanRegisterNft` icazəsini verə bilər.
- **Tam eyni tokeni artıq saxlayan hesab.** O, tokeni başqasına ötürə bilər.

Tokeni saxlayan hesab aşağıdakı tokenləri başqasına ötürə bilməz. Onları yalnız göstərilən hesab verə və ya geri ala bilər:

| İcazə tokeni | Kim verir |
| --- | --- |
| `CanReadAccountData` | Tokenin göstərdiyi hesab. |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` icazəsini saxlayan hesab. |
| `CanResolveAccountAlias` | Ləqəbin əhatə dairəsinin sahibi və ya bu dairə üçün `CanDelegateAccountAliasResolution` icazəsini saxlayan hesab. |
| Dəqiq bir ləqəb üçün `CanManageAssetDefinitionAlias` | Ləqəbin əhatə dairəsinin sahibi. |
| `CanExecuteSettlement`, `CanPrepareAmx` | Vəsaitin silindiyi balansın sahibi. |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` icazəsini saxlayan hesab. |
| `CanManageFeeSponsorProgram` | Sponsor hesabı. |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` icazəsini saxlayan hesab. |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` icazəsini saxlayan hesab. |
| `CanGrantDpnUserForAccountDomain` və `Dpn` tokenləri | `DpnAdmin` icazəsini birbaşa saxlayan hesab. |

Bəzi güclü tokenləri yalnız genezis blokunda vermək və ya geri almaq olar. Şəbəkəni işə salmazdan əvvəl onları hansı hesabların saxlayacağını planlaşdırın:

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## Aktivləşdirmə tələb edən tokenlər {#tokens-that-need-activation}

İdarəetmə bu tokenlərdən istifadə edən funksiyanı aktivləşdirənə qədər standart icraçı onları qəbul etmir:

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

`CanRegisterGlobalDataTrigger` icazəsini Parlament dəqiq bir hesaba verir. Onu rol vasitəsilə vermək olmaz.

## Sahiblik {#ownership}

Sahibə bağlı icazə tokenləri cari məlumat modelinin istifadə etdiyi kanonik obyekt ID-lərinə istinad etməlidir. Məsələn, hesab icazələri kanonik domensiz hesab ID-lərinə, domen icazələri `domain.dataspace` domen ID-lərinə, aktiv icazələri isə kanonik aktiv tərifi və ya aktiv ID-lərinə istinad edir.

Tranzaksiya avtorizasiya xətası ilə uğursuz olduqda hər iki tərəfi yoxlayın:

- tranzaksiyanı imzalayan hesab gözlənilən kanonik hesabdır
- icazə tokeni və ya rol təlimatda istifadə edilən dəqiq obyekt ID-si üçün verilib
