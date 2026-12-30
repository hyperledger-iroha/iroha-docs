---
translation_locale: az
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 1a4aee64764b440d75ad711741888fc8cbc988fd8cd10cc3ba9f391642d95e99
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-title-amendment
---

# Buraxılışa hazırlıq {#release-readiness}

Iroha tətbiqini və ya şəbəkə dəyişikliyini irəli çəkməzdən əvvəl onu müvafiq riski üzə çıxara biləcək ən kiçik mühitdə sınaqdan keçirin. Taira və istehsal mühiti üçün dörd təsdiqləyici ilə məşq və 24 saatlıq sınaq kimi sabit müddətli nasazlıq sınaqları könüllüdür. [Şəbəkənin yerləşdirilməsi spesifikasiyasının](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/network_deployment.md) sabitlənmiş versiyasına baxın.

Taira və ya istehsal mühitində yerləşdirmə üçün heç bir reqressiya yoxlaması ilkin şərt deyil. Taira imzalanmış mənbə kodu və yığım nəticəsində əldə olunan artefaktların qorunmasını tələb edir. Yerləşdirmə prosesi yenə də ilkin yoxlamaları, autentifikasiya edilmiş başlanğıc yükləməni, yekunluq və hazırlıq yoxlamalarını icra edir. Sabitlənmiş [Taira buraxılış hazırlığı müqaviləsinə](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_release.md) baxın.

## Könüllü lokal şəbəkə diaqnostikası {#optional-localnet-diagnostics}

- Eyni Iroha buraxılış xətti və praktik olaraq ən yaxın sayda validatorla müvəqqəti lokal şəbəkə işə salın.
- Tranzaksiya qurucuları, sorğu cavablarının təhlili, rəddlərin emalı və konfiqurasiyanın yüklənməsi üçün modul testlərini icra edin.
- Ən kiçik uğurlu oxuma və yazma yollarını tətbiqin sonradan istifadə edəcəyi eyni SDK və ya CLI forması ilə sınaqdan keçirin.
- Gözlənilən tranzaksiya heşlərini, statusları, hadisələri və vəziyyət oxunuşlarını test artefaktlarında saxlayın.

[Iroha 3-ün işə salınması](/az/get-started/launch-iroha.md) və [SDK dərslikləri](/az/guide/tutorials/) səhifələrinə baxın.

## Könüllü ortaq test şəbəkəsi diaqnostikası {#optional-shared-testnet-diagnostics}

- Son nöqtələrin davranışını, komissiyaları, hesabların maliyyələşdirilməsini, gecikməni və əməliyyat məşqlərini yoxlamaq üçün Taira və ya başqa ortaq test şəbəkəsindən istifadə edin.
- Canlı test şəbəkəsinə yazmaları standart olaraq söndürülmüş saxlayın ki, adi test icraları şəbəkənin əlçatanlığından asılı olmasın və test şəbəkəsinin vəsaitini xərcləməsin.
- Hər canlı test tranzaksiyasını göndərməzdən əvvəl imzalayanın vəsaitini, komissiya aktivinin metaməlumatını, səlahiyyətli hesabın icazələrini və gözlənilən vəziyyəti yoxlayın.
- Yekun statusu gözləyin, sonra yaranan vəziyyəti yalnız oxuyan sorğu ilə yoxlayın.

[SORA Nexus üzərində qurun: Taira və Minamoto](/az/get-started/sora-nexus-dataspaces.md) bölməsinə baxın.

## Əsas şəbəkədə və ya istehsal mühitində yerləşdirmə {#mainnet-or-production-deployment}

- Real istismar üçün ayrı imzalayanlardan, vəsaitdən, domenlərdən və konfiqurasiya yollarından istifadə edin. Test şəbəkəsinin açarlarını və faucet xidmətinə əsaslanan fərziyyələri real istismara keçirməyin.
- Yerləşdirmədə istifadə olunan dəqiq CLI, qovşaq binarı, konfiqurasiya və imzalanmış mənbəni sabitləyin. SDK-lar arasında könüllü diaqnostika üçün [Uyğunluq Matrisindən](/az/reference/compatibility-matrix.md) istifadə edin.
- Buraxılış vaxtından əvvəl icazələri, komissiya sponsorluğunu, sorğu tezliyi limitlərini, monitorinqi, ehtiyat nüsxələrin vəziyyətini və əvvəlki versiyaya qayıdış meyarlarını nəzərdən keçirin.
- Yüksək təsirli yazmalar üçün yazılı tranzaksiya və ya miqrasiya planı tələb edin.

## Əvvəlki versiyaya qayıtma və bərpa {#rollback-and-recovery}

- Hansı dəyişikliklərin kodun yerləşdirilməsi ilə geri qaytarıla biləcəyini, hansılarının zəncirdaxili tranzaksiya tələb etdiyini və hansılarının birbaşa geri qaytarıla bilmədiyini müəyyən edin.
- Zəncirdəki məlumatların dəyişdirilməsi üçün real istismarda ilk yazmadan əvvəl kompensasiyaedici tranzaksiyalar və ya miqrasiya skriptləri hazırlayın.
- Şəbəkə dəyişiklikləri üçün buraxılış zamanı əvvəlki icra faylını, konfiqurasiya dəstini, imzalanmış genezisi və istismar reqlamentini əlçatan saxlayın.
- Qovşağı yeniləməzdən əvvəl onu dayandırın və yeni icra faylını `--check-config`, `--check-storage` və `--check-replay` ilə işə salın. Bu yoxlamalar saxlanılmış reyestri dəyişmir.
- Rədd edilmə nisbəti, növbənin böyüməsi, gecikmə və ya qovşaqların sağlamlığı kimi obyektiv siqnallara əsasən yayımın dayandırılması üçün qərar nöqtəsi müəyyən edin.

## Yekun yoxlama siyahısı {#final-checklist}

- Konfiqurasiya mühitə xasdır və yalnız test üçün nəzərdə tutulmuş məxfi dəyərləri ehtiva etmir.
- Tranzaksiyaların təkrar cəhd davranışı idempotentdir və ya açıq şəkildə məhdudlaşdırılıb.
- Tətbiq rədd edilməni, müddətin bitməsini, vaxt aşımını və son nöqtənin əlçatmazlığını bir-birindən ayıra bilir.
- Monitorinq ötürmə qabiliyyətini, gecikməni, növbənin dərinliyini, rəddləri, raund dəyişikliklərini və müvafiq biznes hadisələrini əhatə edir.
- Operatorların gözlənilən nasazlıq növləri üçün istismar reqlamentləri var.
- Təhlükəsizlik yoxlaması açar kastodisini, icazələri, şəbəkənin açıqlığını və avtomatlaşdırmanın səlahiyyətlərini əhatə edib.
