---
translation_locale: az
translation_source: /guide/security/security-principles.md
translation_source_hash: 20139011c663a0bca6f9e486ef81f698370c34f8f02319317805b0d1dfb049c7
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Təhlükəsizlik prinsipləri {#security-principles}

Iroha reyestri imzalanmış təlimatları yoxlayır və icazələri tətbiq edir. O, şəxsi açarları, serverləri, tətbiqləri, operatorların iş stansiyalarını və idarəetmə prosedurlarını qorumur. Bu sistemləri yerləşdirmənin özü qorumalıdır.

Iroha şəbəkəsini layihələndirərkən və istismar edərkən bu prinsiplərə əməl edin.

## Səlahiyyətə təhlükəsizlik sərhədi kimi yanaşın {#treat-authority-as-a-security-boundary}

- Şəxsi açara nəzarət edən şəxs və ya proses həmin açara verilmiş səlahiyyətlə hərəkət edə bilər.
- Hər mühitə və hər istismar roluna ayrıca səlahiyyətli hesab verin.
- Real istismar açarlarını və bərpa açarlarını gündəlik inkişaf və test giriş məlumatlarından ayrı saxlayın.
- Hər səlahiyyətli hesabın kimə məxsus olduğunu, onun imzalayanının harada saxlandığını və necə əvəz və ya ləğv edilə biləcəyini qeyd edin.

[Açıq açar kriptoqrafiyası](./public-key-cryptography.md) və [Kriptoqrafik açarların saxlanması](./storing-cryptographic-keys.md) səhifələrinə baxın.

## Ən az səlahiyyət prinsipini tətbiq edin {#apply-least-privilege}

- Rol üçün yalnız tələb olunan Iroha icazələrini, server girişini və şəbəkə girişini verin.
- Gündəlik tranzaksiyaların imzalanmasını idarəetmə, yerləşdirmə və bərpa səlahiyyətlərindən ayırın.
- Validatorların tərkibinə, imtiyazlı icazələrə və ya yüksək dəyərli aktivlərə təsir edə bilən dəyişikliklər üçün müstəqil razılıq tələb edin.
- Rol dəyişikliklərindən sonra girişləri nəzərdən keçirin və artıq lazım olmayan girişi silin.

## Çoxqatlı müdafiədən istifadə edin {#use-layers-of-protection}

- İmzalayanları, tətbiqləri, əməliyyat sistemlərini, şəbəkələri və fiziki girişi qoruyun. Tək bir nəzarət vasitəsinə güvənməyin.
- Yalnız yerləşdirmənin tələb etdiyi Torii, qovşaq, monitorinq və tətbiq marşrutlarını açın.
- İnzibati giriş və həssas məlumatlar üçün autentifikasiya olunmuş və şifrələnmiş kanallardan istifadə edin.
- Sistemlərin təhlükəsizlik yeniləmələrini vaxtında quraşdırın və yerləşdirmənin istifadə etmədiyi xidmətləri söndürün.
- Məxfi dəyərləri versiya nəzarətində, əmr sətirlərində, loqlarda, dəstək müraciətlərində, söhbətlərdə və hamıya açıq sənədlərdə saxlamayın.

## Yerləşdirmələri yoxlanıla bilən edin {#make-deployments-reviewable}

- Məxfi olmayan konfiqurasiyanı və yerləşdirmə avtomatlaşdırmasını versiya nəzarətində saxlayın.
- İcra fayllarında, konfiqurasiyada, genezis materialında, validatorların tərkibində, icazələrdə və açıq marşrutlarda edilən dəyişiklikləri nəzərdən keçirin.
- Buraxılış artefaktlarını yerləşdirmədən əvvəl yoxlayın. Təsdiqlənmiş versiyaları və heşləri qeyd edin.
- İcra faylı ilə konfiqurasiyanın real istismarda işləyəcək dəqiq kombinasiyasını sınaqdan keçirin.
- Şəbəkənin deterministik davranışını qoruyun. Aparat sürətləndirməsi qovşaqların gördüyü nəticələri dəyişməməlidir.

## Monitorinq aparın və dəlilləri qoruyun {#monitor-and-preserve-evidence}

- Qovşaqların sağlamlığını, konsensusun irəliləyişini, icazə dəyişikliklərini, imtiyazlı təlimatları, autentifikasiya uğursuzluqlarını və gözlənilməz konfiqurasiya dəyişikliklərini izləyin.
- Vacib xəbərdarlıqları təsirə məruz qalan serverdən asılı olmayan sistemə göndərin.
- Müvafiq loqları, reyestrə istinadları, konfiqurasiyanın anlıq görüntülərini və tranzaksiya heşlərini etibarlı vaxt nişanları ilə saxlayın.
- Monitorinq məlumatlarının çatışmamasına araşdırma tələb edən istismar problemi kimi yanaşın.

## Bərpa planını işə salmazdan əvvəl hazırlayın {#prepare-recovery-before-launch}

- İnsidenti kimin elan edə biləcəyini və bərpa əməliyyatlarına kimin razılıq verə biləcəyini müəyyən edin.
- Ehtiyat nüsxənin çıxarılması, ondan bərpa, açarın əvəz edilməsi, icazənin geri alınması və qovşağın bərpası prosedurlarını sınaqdan keçirin.
- İnsident zamanı etibarlı buraxılış artefaktlarını, konfiqurasiyanı, genezis qeydlərini və inventar siyahılarını əlçatan saxlayın.
- Əvvəlcə oxumaları və monitorinqi bərpa edin. Yazmaları yalnız bərpa olunmuş şəbəkə və ondan asılı tətbiqlər yoxlamalardan keçdikdən sonra davam etdirin.
- Hər insidenti təhlil edin, nəzarət vasitələrini, avtomatlaşdırmanı və təlimləri yeniləyin.

::: warning

Reyestrdəki əməliyyatlar geri dönməz ola bilər. Bərpa və ya idarəetmə tranzaksiyasını göndərməzdən əvvəl qabaqcadan nəzərdən keçirilmiş prosedurlardan istifadə edin və tələb olunan razılıqları alın.

:::

[İstismar təhlükəsizliyi](./operational-security.md) və [Buraxılışa hazırlıq](../best-practices/release-readiness.md) səhifələri ilə davam edin.
