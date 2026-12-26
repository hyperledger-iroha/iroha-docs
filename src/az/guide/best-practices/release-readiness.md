---
translation_locale: az
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 5acf21c5fb677817a8e22382148ff9ebb5bf84eca95ddcae0f05d0e96346f5a7
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Buraxılışa hazırlıq {#release-readiness}

Iroha tətbiqinin və ya şəbəkəsinin dəyişikliyini növbəti mərhələyə keçirməzdən əvvəl davranışı müvafiq riski üzə çıxara bilən ən kiçik mühitdə təsdiqləyin, sonra ortaq test şəbəkəsinin və real istismarın yoxlama mərhələlərindən ardıcıl keçin.

## Lokal şəbəkə mərhələsi {#localnet-gate}

- Eyni Iroha buraxılış xətti və praktik olaraq ən yaxın sayda validatorla müvəqqəti lokal şəbəkə işə salın.
- Tranzaksiya qurucuları, sorğu cavablarının təhlili, rəddlərin emalı və konfiqurasiyanın yüklənməsi üçün modul testlərini icra edin.
- Ən kiçik uğurlu oxuma və yazma yollarını tətbiqin sonradan istifadə edəcəyi eyni SDK və ya CLI forması ilə sınaqdan keçirin.
- Gözlənilən tranzaksiya heşlərini, statusları, hadisələri və vəziyyət oxunuşlarını test artefaktlarında saxlayın.

[Iroha 3-ün işə salınması](/az/get-started/launch-iroha.md) və [SDK dərslikləri](/az/guide/tutorials/) səhifələrinə baxın.

## Ortaq test şəbəkəsi mərhələsi {#shared-testnet-gate}

- Son nöqtələrin davranışını, komissiyaları, hesabların maliyyələşdirilməsini, gecikməni və əməliyyat məşqlərini yoxlamaq üçün Taira və ya başqa ortaq test şəbəkəsindən istifadə edin.
- Canlı test şəbəkəsinə yazmaları standart olaraq söndürülmüş saxlayın ki, adi test icraları şəbəkənin əlçatanlığından asılı olmasın və test şəbəkəsinin vəsaitini xərcləməsin.
- Hər canlı test tranzaksiyasını göndərməzdən əvvəl imzalayanın vəsaitini, komissiya aktivinin metaməlumatını, səlahiyyətli hesabın icazələrini və gözlənilən vəziyyəti yoxlayın.
- Yekun statusu gözləyin, sonra yaranan vəziyyəti yalnız oxuyan sorğu ilə yoxlayın.

[SORA 3 üçün tətbiqlərin hazırlanması: Taira və Minamoto](/az/get-started/sora-nexus-dataspaces.md) səhifəsinə baxın.

## Əsas şəbəkə və ya real istismar mərhələsi {#mainnet-or-production-gate}

- Real istismar üçün ayrı imzalayanlardan, vəsaitdən, domenlərdən və konfiqurasiya yollarından istifadə edin. Test şəbəkəsinin açarlarını və faucet xidmətinə əsaslanan fərziyyələri real istismara keçirməyin.
- Tələb olunan SDK-lararası ssenariləri [Uyğunluq matrisi](/az/reference/compatibility-matrix.md) ilə təsdiqləyin. Yerləşdirmənin istifadə etdiyi dəqiq CLI, qovşaq icra faylı, konfiqurasiya və şəbəkə buraxılışını ayrıca bərkidin və sınaqdan keçirin.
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
