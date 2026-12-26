---
translation_locale: az
translation_source: /guide/security/fraud-monitoring.md
translation_source_hash: a60dc24e2586e0b4fa379c52c25ed0f0ec2cb9a830a1c64a529f0b69284a1c7b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Fırıldaqçılığın monitorinqi {#fraud-monitoring}

Iroha yerləşdirməsi üçün fırıldaqçılığın monitorinqi reyestr hadisələri, sorğular, icazələr və tətbiq konteksti əsasında qurulan istismar nəzarətidir. Iroha nəyin göndərildiyini, qəbul edildiyini, rədd edildiyini və təsdiqləndiyini qeydə alır. Biznes prosesiniz üçün hansı ardıcıllıqların şübhəli olduğuna monitorinq sisteminiz qərar verir və həmin halları yoxlayıcılara və ya avtomatik cavab tədbirlərinə yönəldir.

Fırıldaqçılığın monitorinqinə validatorun daxilinə yerləşdirilmiş məntiq kimi deyil, ayrıca xidmət kimi yanaşın. Xidmət reyestr fəaliyyətinə abunə olmalı, onu zəncirdənkənar risk konteksti ilə zənginləşdirməli, dəlilləri saxlamalı və cavab tranzaksiyalarını yalnız açıq icazələri olan hesablar vasitəsilə göndərməlidir.

Reyestrdə bir daxili nəzarət vasitəsi var: idarəetmə hər tranzaksiyanın icazə verilmiş skorinq sistemindən alınmış risk qiymətləndirməsini daşımasını tələb edə bilər. O, standart olaraq söndürülüb. [Risk qiymətləndirməsinin tələb edilməsi](#require-a-risk-assessment) bölməsinə baxın.

## Monitorinq modeli {#monitoring-model}

Faydalı monitorinq konveyerinin dörd mərhələsi var:

1. **Toplama**: Torii hadisə axınlarından, sorğulardan və metrikalardan reyestr və operator siqnallarını toplayın.
2. **Zənginləşdirmə**: hadisələrə müştərinin statusu, qarşı tərəflərin siyahıları, tətbiq sessiyasının identifikatorları, gözlənilən limitlər və iş ID-ləri kimi zəncirdənkənar kontekst əlavə edin.
3. **Aşkarlama**: deterministik qaydalar, yoxlayıcı növbələri və ya risk balları ilə şübhəli davranışı aşkar edin.
4. **Cavab**: operatorları xəbərdar edin, tətbiq tərəfindəki iş axınlarını dayandırın, lazımsız icazələri geri alın və ya idarəetmə prosesiniz icazə verdikdə kompensasiyaedici tranzaksiyalar göndərin.

Validatorların hər biri eyni qərarı təkrar icra etməli deyilsə, siyasət qərarlarını konsensusdan kənarda saxlayın. İcra mühitindəki yoxlama icazələri və tranzaksiyaların etibarlılığını təmin etməlidir. Fırıldaqçılığın monitorinqi isə riski izah etməli, dəlilləri qorumalı və operatorların tez hərəkət etməsinə kömək etməlidir.

## Toplanacaq siqnallar {#signals-to-collect}

Dar abunələrdən başlayın və daha geniş axınları yalnız araşdırma üçün əlavə edin:

| Siqnal | Mənbə | İstifadəsi |
| --- | --- | --- |
| Tranzaksiya statusu | Konveyer hadisələri | Təkrarlanan rəddləri, uğursuz avtorizasiya cəhdlərini və qeyri-adi göndərmə ardıcıllıqlarını aşkar etmək |
| Hesabın həyat dövrü və metaməlumatı | Məlumat hadisələri və hesab sorğuları | Yeni hesabları, ləqəb dəyişikliklərini, kimlik yeniləmələrini və gözlənilməz metaməlumat redaktələrini aşkar etmək |
| Aktiv balansları və köçürmələr | Aktiv məlumat hadisələri və aktiv sorğuları | Böyük dəyərli hərəkətləri, vəsaitin sürətlə çoxlu hesaba paylanmasını, balansların boşaldılmasını və qeyri-adi qarşı tərəfləri aşkar etmək |
| Rollar və icazələr | Rol və icazə sorğuları, rol məlumat hadisələri | Səlahiyyətlərin artırılmasını, fövqəladə hallarda verilmiş icazələri və köhnəlmiş yüksək riskli giriş hüquqlarını aşkar etmək |
| Trigger və müqavilə dəyişiklikləri | Trigger, müqavilə və icraçı hadisələri | Yeni avtomatlaşdırmanı, dəyişmiş icra yollarını və şübhəli yeniləmə fəaliyyətini aşkar etmək |
| Konfiqurasiya və qovşaq dəyişiklikləri | Konfiqurasiya və qovşaq hadisələri | Yoxlamaya, şəbəkəyə və ya operatorun müşahidə imkanına təsir edən idarəetmə dəyişikliklərini aşkar etmək |
| Operator göstəriciləri | `/metrics` və Sumeragi status marşrutları | Şübhəli istifadəçi davranışını qovşağın həddindən artıq yüklənməsindən, növbə yükündən və ya şəbəkə nasazlıqlarından ayırmaq |

Qaydaya yalnız hesablar, aktivlər, rollar və ya konfiqurasiya dəyişiklikləri lazım olduqda bütün hadisə axınını emal etməmək üçün [hadisə filtrlərindən](/az/blockchain/filters.md) istifadə edin. Dövri uzlaşdırma üçün axını səhifələnən [sorğularla](/az/blockchain/queries.md) birləşdirin ki, monitorinq dayanmadan sonra bərpa oluna bilsin.

Hadisə axınları yalnız canlıdır. Onlarda keçmiş hadisələri yenidən oxumağa imkan verən kursor yoxdur, ona görə də bağlantısı kəsilən monitorinq sistemi aradakı hadisələri əldən verir. Emal etdiyiniz son blokun hündürlüyünü qeyd edin. Yenidən qoşulduqdan sonra çatışmayan blokları `/v1/blocks/stream` ünvanındakı blok axınından oxuyun və ya sorğularla tutuşdurun. Blok axını üçün `CanReadAllLedgerData` icazəsi lazımdır. Monitorinq sistemi məhdudlaşdırılmış məlumat məkanının hadisələrini də yalnız hesabının həmin məlumat məkanını oxumaq hüququ olduqda görür.

## Aşkarlama qaydaları {#detection-rules}

Geniş yayılmış qayda ailələri bunlardır:

| Qayda ailəsi | Şərt nümunəsi | Adi cavab |
| --- | --- | --- |
| Sürət | Hesab qısa müddətdə gözlənilən məbləğdən və ya saydan çox köçürmə edir | Yoxlayıcıları xəbərdar etmək və həmin hesab üçün tətbiq tərəfindəki çıxarışları dayandırmaq |
| Çoxlu hesaba paylanma | Vəsait bir hesabdan ilk dəfə görünən çoxlu hesaba keçir | Əlavə köçürmələrə icazə verməzdən əvvəl əl ilə razılıq tələb etmək |
| Balansın boşaldılması | Açar, ləqəb və ya metaməlumat dəyişikliyindən az sonra hesab balansının böyük hissəsi çıxır | Hesabın mümkün ələ keçirilməsi kimi məsələni yuxarı səviyyəyə qaldırmaq |
| Səlahiyyətlərin artırılması | Yüksək riskli icazə və ya rol dəyişiklik pəncərəsindən kənarda verilir | Operatorları xəbərdar etmək və icazəni verən tranzaksiyanı yoxlamaq |
| Rəddlərin kəskin artması | Bir imzalayan və ya müştəri təkrar-təkrar rədd edilən tranzaksiyalar yaradır | Giriş məlumatlarından sui-istifadəni, inteqrasiya xətalarını və ya zəiflik axtarışı cəhdlərini araşdırmaq |
| Avtomatlaşdırma dəyişikliyi | Trigger, müqavilə və ya icraçı ilə bağlı obyekt gözlənilmədən dəyişir | Dəyişiklik yoxlanılana qədər ondan asılı iş axınlarını dayandırmaq |
| İdarəetmə baxımından həssas dəyişiklik | Qovşaq, konfiqurasiya və ya icra mühitinin vəziyyəti təsdiqlənmiş bilet olmadan dəyişir | İdarəetmə qeydi və insident prosesi ilə müqayisə etmək |

Qaydalar tələb etdikləri dəlilləri, qiymətləndirdikləri vaxt aralığını, gördükləri tədbiri və işi bağlaya bilən şəxsi və ya sistemi açıq göstərməlidir. Müştəri riskindən, aktiv növündən və ya yurisdiksiyadan asılı hədlərin yeri müvəqqəti skriptlər deyil, monitorinq xidmətinizin konfiqurasiyasıdır.

## Risk qiymətləndirməsinin tələb edilməsi {#require-a-risk-assessment}

İdarəetmə `fraud_admission_policy_v1` xüsusi parametri ilə qəbul yoxlamasını aktivləşdirə bilər. Bundan sonra, növbəti blokdan başlayaraq hər qovşaq bütün tranzaksiyalara eyni qaydanı tətbiq edir:

| Sahə | Mənası |
| ------------------------------ | ------------------------------------------------------------------- |
| `version` | Həmişə `1` |
| `enabled` | Yoxlamanı aktivləşdirir. Standart olaraq söndürülüb |
| `required_minimum_band` | Qəbul edilən ən aşağı dərəcə. Bu sahə yoxdursa, heç nə yoxlanmır |
| `missing_assessment_permitted` | Qiymətləndirməsi olmayan tranzaksiyanın yenə də qəbul edilib-edilmədiyi |
| `attesters` | 256-ya qədər skorinq sistemi; hər birinin `engine_id` dəyəri və açıq açarı var |

Müştəri imzalamazdan əvvəl skorinq xidmətindən qiymətləndirmə alır və nəticəni tranzaksiyanın metaməlumatına yazır:

| Metaməlumat açarı | Dəyər |
| ---------------------------- | ---------------------------------------------------------------- |
| `fraud_assessment_band` | `low`, `medium`, `high` və ya `critical` |
| `fraud_assessment_tenant` | Balı istəyən ödəniş provayderinin adı |
| `fraud_assessment_score_bps` | 10,000-ə qədər bal. O, dərəcəyə uyğun olmalıdır |
| `fraud_assessment_envelope` | Norito ilə kodlaşdırılmış, base64 formatında imzalı `FraudAssessment` |
| `fraud_assessment_digest` | İmzasız qiymətləndirmənin onaltılıq formatda heşi |

Qovşaq gözlənilən dərəcəni iki şkaladan biri üzrə baldan müəyyən edir:

| Bal | `low` | `medium` | `high` | `critical` |
| ------------- | ----------- | ----------- | ----------- | ------------ |
| 1,000 və ya daha az | 0-249 | 250-549 | 550-749 | 750-1,000 |
| 1,000-dən çox | 1,001-2,499 | 2,500-5,499 | 5,500-7,499 | 7,500-10,000 |

Skorinq sisteminizdə bir şkaladan istifadə edin. 0 ilə 10,000 arasındakı şkalada 1,000 və daha aşağı ballardan qaçın, çünki qovşaq onları kiçik şkala üzrə oxuyur: 900 balı `critical` deməkdir.

Siyasətdə attestasiya verən sistemlər göstərilibsə, zərf və daycest mütləqdir. Bu halda qovşaq skorinq sisteminin imzasını, imzalanmış balın metaməlumatdakı bala bərabər olduğunu və daycesti yoxlayır.

Bu yoxlamaya arxalanmazdan əvvəl onun məhdudiyyətlərini bilin:

- O, minimumdan **aşağı** dərəcəni rədd edir. `required_minimum_band` sahəsi `low` olduqda `critical` daxil olmaqla bütün düzgün qiymətləndirmələr yoxlamadan keçir. Yoxlama hansısa sistemin nəyisə qiymətləndirdiyini sübut edir. O, riskli ödənişlərin qarşısını almır.
- Qovşaq skorinq sisteminin `decision` sahəsini oxumur və qiymətləndirməni tranzaksiya ilə müqayisə etmir. İmzalanmış qiymətləndirmə başqa tranzaksiyaya əlavə edilə bilər. Təkrar istifadəni sizin xidmətiniz rədd etməlidir.
- Attestasiya verən sistemlər göstərilməyibsə, bal yalnız göndərənin iddiasıdır.
- Metaməlumat hamıya açıqdır. Ödəniş provayderi üçün təxəllüsdən istifadə edin və müştəri məlumatlarını heç vaxt daxil etməyin.
- Daxili ödəniş və məxfi hesablaşma əməliyyatları metaməlumat göndərmir, ona görə də qiymətləndirmə tələb edən siyasət onları rədd edir.

Qovşaq konfiqurasiyasındakı `[fraud_monitoring]` bölməsində yalnız skorinq xidmətinin `service_endpoints`, `connect_timeout_ms` (500) və `request_timeout_ms` (1500) ayarları var. Bu ayarlar tranzaksiyanı qəbul və ya rədd edə bilməz.

Telemetriya aktivdirsə, `/metrics` yoxlama haqqında məlumat verir:

| Metrika | Nəyi sayır |
| ------------------------------------ | -------------------------------------------------------------- |
| `fraud_psp_assessments_total` | Ödəniş provayderi və dərəcə üzrə qiymətləndirmələr |
| `fraud_psp_missing_assessment_total` | Qiymətləndirməsi olmayan tranzaksiyalar; səbəb `missing` və ya `permitted` |
| `fraud_psp_invalid_metadata_total` | Sahə üzrə düzgün qurulmamış metaməlumat |
| `fraud_psp_attestation_total` | Skorinq sistemi üzrə imza və daycest yoxlamalarının nəticələri |
| `fraud_psp_score_bps` | Balların paylanması |

## Hesabların risk qeydləri {#account-risk-records}

Reyestr komissiya əmsalı siyasətini və hər hesab üçün risk dəyərini də saxlaya bilər. Bu hissə Hijiri adlanır. Yeniləmə üçün `CanSetHijiriParameters` icazəsi lazımdır.

Bu qeydlərin ödənişlərə təsiri yoxdur. Heç bir komissiya hesablaması onları oxumur, onlar tranzaksiyaları bloklamır və validatorlara təsir etmir. Onlara dələduzluğa qarşı nəzarət vasitəsi kimi arxalanmayın.

## Cavab tədbirləri {#response-controls}

Xəbərdarlıqları aktivləşdirməzdən əvvəl cavab tədbirlərini hazırlayın. Yüksək təhlükəli fırıldaqçılıq halı üçün aşkarlamadan məhdudlaşdırmaya qədər sənədləşdirilmiş yol olmalıdır:

- təsirə məruz qalan domen və ya aktiv tərifinə cavabdeh olan təhlükəsizlik, istismar və biznes məsullarını xəbərdar edin
- aşkarlama qaydasının istifadə etdiyi blok hündürlüyünü, blok heşini, tranzaksiya heşini, səlahiyyətli hesabı, məzmunu və sorğunun anlıq görüntüsünü saxlayın
- reyestrdən kənarda olan tətbiq əməliyyatlarını, məsələn, ödəniş, çıxarış, imzalama, körpü və ya hesablaşma iş axınlarını dayandırın
- insidentə cavab planı ilə artıq əsaslandırılmayan rolları və ya icazələri geri alın
- sonrakı reyestr tranzaksiyalarını yalnız aktiv idarəetmə siyasəti və icazə modeli icazə verdikdə göndərin
- dəlillər imzalayanın ələ keçirildiyini göstərdikdə açarları rotasiya edin

Monitorinq xidmətinə geniş yazma hüququ verməyin. Ona icazə verilən cavab tədbirləri üçün lazım olan ən kiçik icazələr dəsti ilə ayrıca texniki hesabdan istifadə edin. Aktivləri köçürə, icazələri dəyişə və ya validatorlara aid konfiqurasiyanı dəyişdirə bilən hər iş axınında insanın razılığı qalmalıdır.

## Dəlillər və saxlanma müddəti {#evidence-and-retention}

Monitorinq dəlillərini validatorun məlumat qovluğundan ayrı, yalnız əlavə etməyə icazə verən sistemdə saxlayın. Hər xəbərdarlıqda bunlar olmalıdır:

- hadisə axınının adı və filtri
- blokun hündürlüyü və heşi
- tranzaksiyanın heşi və səlahiyyətli hesabı
- təsirə məruz qalan hesab, domen, aktiv, rol, trigger və ya konfiqurasiya ID-si
- hadisənin xam məzmunu və ya onun kanonik heşi
- xəbərdarlığı zənginləşdirmək üçün istifadə olunan sorğuların anlıq görüntüləri
- qaydanın adı, versiyası, həddi, balı və yoxlayıcının qərarı

Şəbəkənin məlumat idarəetməsi siyasəti açıq şəkildə icazə vermədikcə həssas araşdırma qeydlərini reyestrin açıq metaməlumatı kimi saxlamayın. Zəncirdənkənar işi zəncirdəki vəziyyətlə əlaqələndirmək lazımdırsa, şəxsi təfərrüatları açıqlamayan iş identifikatoruna, imzalanmış attestasiyaya və ya heş kommitmentinə üstünlük verin.

## Reallaşdırma üzrə yoxlama siyahısı {#implementation-checklist}

- `/metrics` və operator marşrutları üçün lazım olan telemetriya profilini aktivləşdirin.
- İzlədiyiniz obyektlər üçün dar filtrlərlə Torii hadisə axınlarına abunə olun.
- Son emal edilmiş blokun hündürlüyünü davamlı yaddaşda saxlayın və yenidən qoşulduqdan sonra boşluqları doldurun.
- Axınları müntəzəm cədvəl üzrə səhifələnən sorğularla uzlaşdırın.
- Risk hədlərini və icazə siyahılarını versiya nəzarətində olan konfiqurasiyada saxlayın.
- Avtomatik tədbirləri aktivləşdirməzdən əvvəl xəbərdarlıq qaydalarını tarixi bloklarda sınayın.
- Cavab tədbirləri üçün ayrıca texniki hesablardan istifadə edin.
- Verilmiş rolları və icazələri müntəzəm cədvəl üzrə nəzərdən keçirin.
- Fırıldaqçılığın monitorinqi xəbərdarlıqlarını insidentə cavab prosesinə daxil edin.

## Əlaqəli səhifələr {#related-pages}

- [Hadisələr](/az/blockchain/events.md)
- [Hadisələrin axınla oxunması](/az/cookbook/stream-events.md)
- [Filtrlər](/az/blockchain/filters.md)
- [Sorğular](/az/blockchain/queries.md)
- [İcazələr](/az/blockchain/permissions.md)
- [Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md)
- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
- [İstismar təhlükəsizliyi](/az/guide/security/operational-security.md)
