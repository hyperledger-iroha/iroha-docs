---
translation_locale: az
translation_source: /guide/best-practices/security-and-access.md
translation_source_hash: 55c0fa5e0e1213f2cbace48dcceca0500f51c916f3bede331d587585ec485b06
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Təhlükəsizlik və giriş {#security-and-access}

Iroha-da təhlükəsizlik təcrübəsi dar səlahiyyətlərə, nəzarət olunan açar kastodisinə, şəbəkəyə nəyin açıldığının aydın göstərilməsinə və audit edilə bilən dəyişikliklərə əsaslanmalıdır.

## Açarların saxlanması {#key-custody}

- Real istismar açarlarını real istismara yararlı entropiya ilə yaradın və şəxsi açarları repozitoriyalardan, tapşırıq izləmə sistemlərindən, promptlardan, söhbət tarixçələrindən və CI çıxışından kənarda saxlayın.
- Müştərilər, qovşaqlar, genezisin imzalanması, validatorlar, komissiya sponsorları və texniki hesablar üçün ayrı açar materialından istifadə edin.
- Açarları yazılı prosesə uyğun rotasiya edin və bərpanı real insidentdən əvvəl sınaqdan keçirin.
- Yerləşdirmənin riski bunu əsaslandırırsa, yüksək dəyərli imza açarları üçün aparatla və ya əməliyyat sistemi ilə qorunan yaddaşdan istifadə edin.

[Kriptoqrafik açarların yaradılması](/az/guide/security/generating-cryptographic-keys.md) və [Kriptoqrafik açarların saxlanması](/az/guide/security/storing-cryptographic-keys.md) səhifələrinə baxın.

## İcazələr {#permissions}

- İş axınına kifayət edən ən kiçik icazə tokenini və ya rolu verin.
- Xidmətlər, triggerlər, agentlər və avtomatlaşdırma üçün ayrıca texniki hesablara üstünlük verin. Uzunmüddətli avtomatlaşdırmanı operatorun şəxsi hesabı ilə işlətməyin.
- `CanManagePeers`, `CanManageRoles` və `CanUpgradeExecutor` icazələrinin kimdə olacağına genezisdə qərar verin. Standart icraçı onları sonradan heç kimə verməyə imkan vermir.
- İstehsal buraxılışından əvvəl şəbəkə bərabərinin idarə olunması, metadata dəyişiklikləri, buraxılış, məhv etmə, tetik qeydiyyatı, icraçı dəyişiklikləri və SORA Nexus idarəçiliyi üçün icazələri nəzərdən keçirin.
- Müvəqqəti icazələri onları tələb edən texniki xidmət vaxtından və ya miqrasiyadan sonra geri alın.

[İcazələr](/az/blockchain/permissions.md) və [İcazə tokenləri](/az/reference/permissions.md) səhifələrinə baxın.

## Şəbəkədən əlçatanlıq {#network-exposure}

- Qovşaqlararası, Torii, telemetriya və operator marşrutlarını mühitə uyğun məhdudlaşdırın. Oxumanın hamıya açıq olması yazmanın və ya operator girişinin də hamıya açıq olması demək deyil.
- Yerləşdirməyə uyğun olduqda VPN, şəbəkə ekranları, əks proksilər, TLS bağlantısının sonlandırılması və sorğu tezliyi limitlərindən istifadə edin.
- Baza autentifikasiyasının giriş məlumatlarını, proksi tokenlərini və ötürülən başlıqları repozitoriyaya əlavə edilən konfiqurasiyada saxlamayın.
- Avtorizasiya olunmamış müştərilərin məhdudlaşdırılmış marşrutlara çata bilmədiyini sınaqdan keçirin.

[Virtual özəl şəbəkələr](/az/guide/security/vpn.md) və [Torii son nöqtələri](/az/reference/torii-endpoints.md) səhifələrinə baxın.

## Fırıldaqçılığın və sui-istifadənin monitorinqi {#fraud-and-abuse-monitoring}

- Aktivlərin gözlənilməz hərəkətini, icazə verilməsini, trigger dəyişikliklərini, qovşaq dəyişikliklərini və təkrar-təkrar rədd edilən tranzaksiyaları aşkar etmək üçün reyestr hadisələrini və istismar siqnallarını izləyin.
- Dəlilləri tranzaksiya heşləri, blok hündürlükləri, hadisə qeydləri, loqlar və statusun anlıq görüntüləri ilə birlikdə saxlayın.
- Xəbərdarlıqları təsirə məruz qalan aktivlərə və ya iş axınlarına cavabdeh olan təhlükəsizlik, istismar və biznes məsullarına yönəldin.

[Fırıldaqçılığın monitorinqi](/az/guide/security/fraud-monitoring.md) səhifəsinə baxın.

## Agentlər və avtomatlaşdırma üçün məhdudiyyətlər {#agent-and-automation-guardrails}

- Avtomatlaşdırmaya yalnız oxuma icazələri ilə başlayın və yazma səlahiyyətini yalnız iş axını nəzərdən keçirildikdən sonra əlavə edin.
- Avtomatlaşdırma düşünülərək yerləşdirilmiş real istismar xidməti deyilsə, canlı şəbəkədəki dəyişikliklər üçün insanın açıq razılığını tələb edin.
- Şəxsi açarları agent promptlarında ifşa etməyin. Məxfi dəyərləri mühit dəyişənlərindən, açar zəncirlərindən, aparat imzalayanlarından və ya versiya nəzarətinin nəzərə almadığı konfiqurasiya fayllarından yükləyən lokal koddan istifadə edin.
- Avtomatlaşdırmanın qərarlarını auditə kömək edən, lakin məxfi materialı ifşa etməyən şəkildə loqlayın.
