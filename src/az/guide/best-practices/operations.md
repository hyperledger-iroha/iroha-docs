---
translation_locale: az
translation_source: /guide/best-practices/operations.md
translation_source_hash: 402b533e2c30c3c61f84e919b46c58996ece04d54a6c93b961af43be23fa485a
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# İstismar {#operations}

İstismara hazırlıq o deməkdir ki, validatorların serverlərinə plansız girişə arxalanmadan şəbəkəni müşahidə etmək, dəyişmək, ehtiyat nüsxəsini çıxarmaq və bərpa etmək mümkündür.

## Müşahidə imkanları {#observability}

- Telemetriya profilini düşünərək seçin. Standart `operator` profili `/status` marşrutuna, həmçinin operator açarı ilə imzalanmış sorğular üçün Sumeragi status marşrutlarına xidmət edir. `/metrics` lazım olduqda `extended`, tərtibatçı marşrutlarının da lazım olduğu test icralarında isə `full` profilindən istifadə edin.
- Panellərdə qəbul edilən və rədd edilən ötürmə qabiliyyətini, təsdiqləmə gecikməsini, növbənin dərinliyini və doluluğunu, raund dəyişikliklərini, atılmış konsensus mesajlarını və yaddaşa düşən yükü göstərin.
- Statusun anlıq görüntülərini, toplanmış metrikaları, loqları və yerləşdirmə konfiqurasiyasını eyni insident və ya məhsuldarlıq testi artefaktları dəstində saxlayın.
- Növbənin davamlı böyüməsi, rəddlərin gözlənilməz artımı, dayanmış blok hündürlüyü, tez-tez təkrarlanan raund dəyişiklikləri və qovşaqların sağlamlıq dəyişiklikləri barədə xəbərdarlıq qurun.

[Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md) səhifəsinə baxın.

## İstismar reqlamentləri {#runbooks}

- Qovşağın yenidən işə salınması, Torii-nin işinin pisləşməsi, açarın ələ keçirilməsi, icazə səhvləri, komissiya sponsorunun vəsaitinin tükənməsi, ilişib qalmış növbələr və şəbəkənin parçalanması əlamətləri üçün istismar reqlamentləri yazın.
- Yazma əməliyyatlarından, xüsusən qovşaq qeydiyyatından, icazə verilməsindən və parametr dəyişikliklərindən əvvəl yerinə yetirilməli dəqiq, yalnız oxuyan yoxlamaları daxil edin.
- Fövqəladə əlaqə məlumatlarında və məsələnin yuxarı səviyyəyə qaldırılması qaydalarında özəl istismar məlumatları varsa, onları sənədləşdirmə repozitoriyasından kənarda saxlayın.
- İstismar reqlamentlərini hər insidentdən, sınaqdan və ya böyük yeniləmədən sonra nəzərdən keçirin.

[İstismar təhlükəsizliyi](/az/guide/security/operational-security.md) səhifəsinə baxın.

## Ehtiyat nüsxələr və bərpa {#backups-and-recovery}

- Qovşaq yaddaşının ehtiyat nüsxəsini yerləşdirmənin tələb etdiyi bərpa nöqtəsinə uyğun çıxarın. Nüsxənin ardıcıl olması üçün əvvəlcə qovşağı dayandırın.
- `<data_dir>/state/kura-sumeragi-records` qovluğunu heç bir ehtiyat nüsxəyə və disk imicinə daxil etməyin. Bunlar validatorun imzalama təhlükəsizliyi qeydləridir və köhnə nüsxə onu iki dəfə səs verməkdən qoruya bilməz.
- Bərpanı real istismarda olmayan serverlərdə yoxlayın. Qovşaq dayandırılmış halda blokların oxuna bildiyini təsdiqləmək üçün `iroha3d --config <file> --check-storage`, onları yenidən icra edib nəticələri sertifikatlaşdırılmış nəticələrlə müqayisə etmək üçün isə `--check-replay` seçimindən istifadə edin.
- Validatorun məlumatlarını bərpa etdikdən və ya klonladıqdan sonra onu bir dəfə `--sumeragi-storage-restored` ilə işə salın. Eyni vaxtda ən çoxu `f` validatoru bərpa edin.
- İmzalanmış genezisi, buraxılış metaməlumatını, qovşaq konfiqurasiyasını və açar kastodisi qeydlərini validatorun serveri əlçatan olmadıqda belə bərpa edilə bilən vəziyyətdə saxlayın.
- Bərpa prosedurunun digər qovşaqlardan sinxronlaşdırdığını, ehtiyat nüsxədən bərpa etdiyini, yoxsa nasaz qovşağı yeni kimliklə əvəz etdiyini sənədləşdirin.
- Bərpa prosedurlarını heç vaxt ilk dəfə real istismardakı insident zamanı sınaqdan keçirməyin.

## Dəyişikliklərin idarə edilməsi {#change-management}

- Zəncirdaxili konfiqurasiya dəyişikliklərinə nəzərdən keçirmə, ilkin yoxlama oxumaları, avtorizasiya və dəyişiklikdən sonra yoxlama tələb edən tranzaksiyalar kimi yanaşın.
- Qovşaq ayarlarını dəyişmək üçün qovşağın faylını redaktə edin, onu `--check-config` ilə yoxlayın və qovşağı yenidən işə salın. Bu ayarları dəyişən uzaq interfeys yoxdur.
- Validatorları bir-bir yenidən işə salın və növbətisinə keçməzdən əvvəl yenidən işə salınan validatorun geriliyi aradan qaldırmasını gözləyin.
- Qovşağın icra faylı yeniləmələrini uyğunluq planı və əvvəlki versiyaya qayıdış barədə qərar nöqtəsi ilə tətbiq edin.
- Miqrasiya planı tələb etmirsə, qovşaq topologiyasını, konsensus ayarlarını və tətbiqin iş yükünü eyni texniki xidmət pəncərəsində dəyişməyin.
- İstismar dəyişikliklərinin tranzaksiya heşlərini və blok hündürlüklərini qeyd edin.

[Operativ yenilənmə](/az/guide/advanced/hot-reload.md) və [Uyğunluq matrisi](/az/reference/compatibility-matrix.md) səhifələrinə baxın.

## Tutumun yoxlanması {#capacity-reviews}

- Validatorların sayı, avadanlıq, şəbəkədəki yerləşmə, iş yükünün tərkibi və ya konsensus parametrləri dəyişdikdə yük yoxlamalarını yenidən icra edin.
- Ötürmə qabiliyyətinin ən yaxşı şəraitdəki qısa ölçməsinə güvənmək əvəzinə isinmə mərhələsini, sabit vəziyyəti və gözlənilən pik yükü ölçün.
- Qəbul edilən ötürmə qabiliyyətini təsdiqlənmiş ötürmə qabiliyyəti və növbənin dərinliyi ilə müqayisə edin. Göndərilən TPS təsdiqlənmiş TPS-dən çoxdursa və növbələr böyüyürsə, şəbəkə davamlı saxlaya biləcəyi həddi aşıb.
