---
translation_locale: az
translation_source: /guide/best-practices/index.md
translation_source_hash: b668a6053f9c34cc6c801d29cb627fcd4d5bdd81a99f2374df2f8192f21edf4b
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Ən yaxşı təcrübələr {#best-practices}

Bu bölmə Iroha tətbiqləri və şəbəkələri üçün real istismara yönəlmiş tövsiyələri toplayır. O, bir qərarı reallaşdıran funksiyaya görə deyil, verməli olduğunuz qərara görə qurulub.

Ondan ortaq test şəbəkəsindəki sınaqdan, real istismara başlamazdan və ya müştərinin böyük buraxılışından əvvəl yoxlama siyahısı kimi istifadə edin.

## Kateqoriyalar {#categories}

| Kateqoriya | Diqqət mərkəzi |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [Tətbiqlərin hazırlanması](./application-development.md) | Müştəri konfiqurasiyası, tranzaksiyaların göndərilməsi, təkrar cəhdlər, hadisələr, sorğular və agentlərin köməyi ilə inkişaf |
| [Məlumatların modelləşdirilməsi](./data-modeling.md) | Domenlər, hesablar, aktivlər, NFT, metaməlumat, zəncirdənkənar məlumatlar və adlandırma qaydaları |
| [Şəbəkənin yerləşdirilməsi](./network-deployment.md) | Genezis, topologiya, qovşaq açarları, Torii-nin açıqlığı, konsensus ayarları və mühitlərin ayrılması |
| [İstismar](./operations.md) | Müşahidə imkanı, istismar reqlamentləri, ehtiyat nüsxələr, dəyişikliklərin idarə edilməsi, tutum yoxlamaları və insidentlərin emalı |
| [Təhlükəsizlik və giriş](./security-and-access.md) | Məxfi dəyərlərlə iş, icazələr, texniki hesablar, şəbəkə girişi və audit izləri |
| [Buraxılışa hazırlıq](./release-readiness.md) | Lokal şəbəkə, Taira, Minamoto, uyğunluq yoxlamaları, canlı şəbəkə üçün qoruyucu tədbirlər və əvvəlki versiyaya qayıdışın planlaşdırılması |

## Ümumi qaydalar {#cross-cutting-rules}

- Lokal inkişaf, ortaq test şəbəkəsi və real istismar konfiqurasiyasını ayrı saxlayın.
- Genezisə, qovşaq topologiyasına, icraçı siyasətinə və açar materialına nəzarət olunan yerləşdirmə artefaktları kimi yanaşın.
- Uzunömürlü reyestr vəziyyətini düşünülmüş şəkildə modelləşdirin. Metaməlumatdan böyük, məxfi və ya tez-tez dəyişən məlumatların yığıldığı yer kimi istifadə etməyin.
- Tranzaksiyaları rəddi, vaxtın bitməsini, təkrar cəhdləri və gecikən statusu emal edə bilən idempotent iş axınları ilə göndərin.
- Geniş inzibatçı girişi əvəzinə dar icazələrə, ayrıca texniki hesablara və aydın istismar reqlamentlərinə üstünlük verin.
- Könüllü diaqnostika üçün birdəfəlik lokal şəbəkələrdən və ortaq test şəbəkələrindən istifadə edin. Tam reqressiya işləri, məşqlər və uzunmüddətli dözümlülük testləri yerləşdirmə üçün ilkin şərt deyil; imzalanmış mənbənin saxlanması və yerləşdirmə iş axınının öz yoxlamaları yenə də tətbiq olunur.

## Əlaqəli istinadlar {#related-references}

- [Konfiqurasiya və idarəetmə](/az/guide/configure/overview.md)
- [Təhlükəsizlik](/az/guide/security/)
- [Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md)
- [Uyğunluq matrisi](/az/reference/compatibility-matrix.md)
- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
- [İcazə tokenləri](/az/reference/permissions.md)
