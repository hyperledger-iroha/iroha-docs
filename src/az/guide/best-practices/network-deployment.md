---
translation_locale: az
translation_source: /guide/best-practices/network-deployment.md
translation_source_hash: 580adfdf88155afca4bf11522f21ad785ff4053e8f0c853b6898b707246c8e11
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Şəbəkənin yerləşdirilməsi {#network-deployment}

Iroha şəbəkəsinə əlaqələndirilmiş vahid sistem kimi yanaşın. Bütün validatorlar eyni imzalanmış genezisdən və eyni ortaq `network.toml` faylından istifadə etməlidir. Konfiqurasiyasındakı hər hansı konsensus ayarı imzalanmış genezisdən fərqlənən qovşaq işə düşməkdən imtina edir.

## Mühitlərin ayrılması {#environment-separation}

- Lokal inkişaf, ortaq test şəbəkəsi, hazırlıq mühiti və real istismar üçün ayrı konfiqurasiya dəstləri saxlayın.
- Müvəqqəti olmayan hər mühit üçün yeni açarlar yaradın. Lokal şəbəkənin və ya Taira-nın açar materialından real istismarda təkrar istifadə etməyin.
- Şəbəkə həmkarının konfiqurasiyasını, müştəri konfiqurasiyasını, imzalanmış genezisi, skriptləri və yerləşdirmə qeydlərini versiyalanmış buraxılış artefaktı kimi birlikdə saxlayın.
- Şəxsi açarları repozitoriyalardan və yerləşdirmə şablonlarından kənarda saxlayın.

[Şəbəkənin yerləşdirilməsi üçün açarlar](/az/guide/configure/keys-for-network-deployment.md) səhifəsinə baxın.

## Genezis və topologiya {#genesis-and-topology}

- Hər validatorun serverində `kagami node init` əmrini icra edin və yalnız ekrana çıxarılan validatorlar haqqında sətirləri toplayın. `kagami network create` onların sahiblik sübutlarını yoxlayır və bütün qovşaqlar üçün ortaq olan faylları yazır. Şəxsi açarlar öz serverlərini heç vaxt tərk etmir.
- `3f + 1` validatordan istifadə edin. Minimum say dörddür və bir nasaz validatora dözür.
- Validatorları və konsensus ayarlarını işə salmadan əvvəl seçin. İcazəli şəbəkədə validatorları genezis sabitləyir.
- Tutumu planlaşdırarkən validatorları müşahidəçilərdən ayırın. Müşahidəçilər səs vermir və təklif irəli sürmür, lakin yenə də yaddaşdan, blok sinxronlaşdırmasından və şəbəkənin ötürmə zolağından istifadə edir.
- İşləyən şəbəkədə genezisi əvəz etməyi planlaşdırmayın. Fərqli imzalanmış genezis fərqli şəbəkə yaradır.

Şəbəkəni Docker ilə başladıb bir təsdiqləyici dayandıqdan sonra bərpanı yoxlamaq üçün [dörd təsdiqləyicinin işə salınması təlimatını](/az/get-started/launch-iroha.md) izləyin.

[Genezis](/az/reference/genesis.md), [Qovşaqların idarə edilməsi](/az/guide/configure/peer-management.md) və [Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md#node-count-and-quorum) səhifələrinə baxın.

## Torii və şəbəkəyə giriş {#torii-and-network-access}

- Torii serverdən və ya özəl şəbəkədən kənara açılırsa, onu əks proksinin və ya şəbəkə ekranının arxasında yerləşdirin.
- Yerləşdirmə tələb edirsə, TLS bağlantısını şəbəkənin kənarında sonlandırın, baza autentifikasiyasını, sorğu tezliyinin və sorğu ölçüsünün məhdudlaşdırılmasını da orada tətbiq edin. CLI və Rust müştərisi baza autentifikasiyası üçün giriş məlumatlarını `client.toml` faylının `[basic_auth]` bölməsindən göndərir.
- Yalnız mühitə lazım olan son nöqtələri dərc edin. Operator və telemetriya marşrutları hamıya açıq, yalnız oxunan marşrutlardan daha ciddi məhdudlaşdırılmalıdır. `/status` və `/metrics` imza tələb etmir, ona görə də onları şəbəkənin kənarında məhdudlaşdırın.
- Qovşaqlar uzaq trafiki birbaşa qəbul etməməlidirsə, dinləyici ünvanlarını serverin lokal interfeyslərinə bağlayın.

[Torii son nöqtələri](/az/reference/torii-endpoints.md) və [Virtual özəl şəbəkələr](/az/guide/security/vpn.md) səhifələrinə baxın.

## Konsensus və tutum {#consensus-and-capacity}

- Blok ritmini seçməzdən əvvəl yerləşdirmə üzrə ölçmələr aparın. İmzalanmış genezis ritmi sabitləyir, ona görə də onu validatorların sayı və şəbəkə gecikməsi eyni olan şəbəkədə sınaqdan keçirin.
- Ölçmələr `sumeragi.view_timeout_base_ms` dəyərinin çox qısa olduğunu göstərmirsə, onun standart dəyərini saxlayın. Bu ayar hər qovşaq üçün lokaldır və blok ritmini dəyişmir.
- Yalnız ötürmə qabiliyyətinin qısa ölçmələrini deyil, növbənin istiqamətini izləyin. Sabit yük zamanı böyüyən növbə şəbəkənin həddən artıq yükləndiyini göstərir.
- Hər məhsuldarlıq testi üçün Sumeragi-nin faktiki parametrlərini, telemetriya profilini, validatorların sayını, şəbəkənin RTT dəyərini, iş yükünün formasını və avadanlıq təfərrüatlarını qeyd edin.
- Hər dəfə yalnız bir növbə və ya məzmun bərpası limitini müəyyən hədlər daxilində dəyişin və dəyişiklikdən əvvəlki və sonrakı gecikmə, trafik, yaddaş və əks təzyiq (backpressure) dəlillərini saxlayın.

[Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md) səhifəsinə baxın.

## Birbaşa serverdə işə salma və proseslərin idarə edilməsi {#bare-metal-and-process-management}

- Hər qovşağın `config.toml` faylını, məlumat qovluğunu və portlarını ayrı saxlayın. Məlumat qovluğunda qovşağın açarları `secrets/`, reyestri isə `state/` qovluğundadır.
- İcra faylı və ya konfiqurasiya dəyişdikdə hər işə salmadan əvvəl `iroha3d --config <file> --check-config` əmrini icra edin.
- Yenidən işə salma, loqlama və resurs siyasətləri açıq göstərilmiş systemd kimi proses menecerlərindən istifadə edin.
- Test topologiyasını idarə olunan serverlərə keçirərkən Kagami lokal şəbəkə dəstlərindəki yaradılmış README faylını və işə salma əmrlərini saxlayın.

[Iroha-nın birbaşa serverdə işə salınması](/az/guide/advanced/running-iroha-on-bare-metal.md) səhifəsinə baxın.
