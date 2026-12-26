---
translation_locale: az
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: fb3f80c6b9e1cbc036cfa5b8603e697f9af2c911a98b46583e163de7a7640c91
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-source-title-amendment+reviewed-delta
---
# Buraxılış Hazırlığı {#release-readiness}

Iroha tətbiqini və ya şəbəkə dəyişikliyini irəli çəkməzdən əvvəl onu müvafiq riski üzə çıxara biləcək ən kiçik mühitdə sınaqdan keçirin. Taira və istehsal mühiti üçün dörd təsdiqləyici ilə məşq və 24 saatlıq sınaq kimi sabit müddətli nasazlıq sınaqları könüllüdür. [Şəbəkənin yerləşdirilməsi spesifikasiyasının](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/network_deployment.md) sabitlənmiş versiyasına baxın.

Taira və ya istehsal mühitində yerləşdirmə üçün heç bir reqressiya yoxlaması ilkin şərt deyil. Taira imzalanmış mənbə kodu və yığım nəticəsində əldə olunan artefaktların qorunmasını tələb edir. Yerləşdirmə prosesi yenə də ilkin yoxlamaları, autentifikasiya edilmiş başlanğıc yükləməni, yekunluq və hazırlıq yoxlamalarını icra edir. Sabitlənmiş [Taira buraxılış hazırlığı müqaviləsinə](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_release.md) baxın.

## Könüllü lokal şəbəkə diaqnostikası {#optional-localnet-diagnostics}

- Eyni Iroha trayla və ən yaxın praktik doğrulayıcı sayı ilə istifadə olunacaq müvəqqəti lokal şəbəkəni işə salın.
- Əməliyyat qurucuları, sorğu təhlili, rədd etmə idarəsi və konfiqurasiya yükləməsi üçün vahid testləri işə salın.
- Daha sonra tətbiqin istifadə edəcəyi eyni SDK və ya CLI formasından keçən ən kiçik uğurlu oxu və yazı yollarını məşq edin.
- Gözlənilən əməliyyat kriptoqrafik xəşlərini, statusları, hadisələri və vəziyyət oxumalarını test sənədlərində qeyd edin.

Baxın [Başlat Iroha 3](/az/get-started/launch-iroha.md) və [SDK Dərsliklər](/az/guide/tutorials/).

## Könüllü ortaq test şəbəkəsi diaqnostikası {#optional-shared-testnet-diagnostics}

- son nöqtə davranışı, ödəniş haqları, hesabın maliyyələşdirilməsi, gecikmə və əməliyyat məşqləri üçün Taira və ya başqa bir paylaşılan testnet-dən istifadə edin.
- Canlı testnet yazılarını könüllü saxlayın ki, adi test işləri şəbəkənin mövcudluğuna bağlı olmayacaq və testnet vəsaitlərini xərcləməyəcək.
- Hər bir canlı test əməliyyatını təqdim etməzdən əvvəl kriptoqrafik imzaçının maliyyələşdirilməsini, ödəniş aktivinin metadatasını, icazə verən əsas icazələrini və gözlənilən vəziyyəti təsdiqləyin.
- Terminal vəziyyət üçün gözləyin, sonra əldə olunan vəziyyəti yalnız oxumaq üçün sorğu ilə yoxlayın.

[SORA Nexus üzərində qurun: Taira və Minamoto](/az/get-started/sora-nexus-dataspaces.md) bölməsinə baxın.

## Əsas şəbəkədə və ya istehsal mühitində yerləşdirmə {#mainnet-or-production-deployment}

- İstehsal mühiti üçün ayrıca imzalayıcılar, maliyyələşdirmə, domenlər və konfiqurasiya yolları istifadə edin. Test şəbəkəsinin açarlarını və ya test vəsaiti paylama xidməti ilə bağlı fərziyyələri istehsal mühitinə keçirməyin.
- Yerləşdirmədə istifadə olunan dəqiq CLI, qovşaq binarı, konfiqurasiya və imzalanmış mənbəni sabitləyin. SDK-lar arasında könüllü diaqnostika üçün [Uyğunluq Matrisindən](/az/reference/compatibility-matrix.md) istifadə edin.
- Buraxılış pəncərəsindən əvvəl icazələri, ödəniş sponsorluğunu, tarif limitlərini, monitorinqi, ehtiyat nüsxə vəziyyətini və geri qaytarma kriteriyalarını nəzərdən keçirin.
- Yüksək təsirə malik yazılar üçün yazılı əməliyyat və ya miqrasiya planı tələb edin.

## Geri alma və Bərpa {#rollback-and-recovery}

- Hansı dəyişikliklərin kod yerləşdirmə vasitəsilə geri alınacağını, hansılarının zəncirdə əməliyyat tələb etdiyini və hansılarının birbaşa geri alınamayacağını müəyyən edin.
- Zəncirdaxili məlumat dəyişikləri üçün, ilk istehsal yazısından əvvəl kompensasiyaedici əməliyyatları və ya miqrasiya skriptlərini hazırlayın.
- Şəbəkə dəyişiklikləri üçün buraxılış zamanı əvvəlki ikilik, konfiqurasiya paketi, imzalanmış blokçeyn başlanğıc faylı və əməliyyat icra kitabçasını əlçatan saxlayın.
- Reddedilmə dərəcəsi, sıra artımı, gecikmə və ya şəbəkə tərəfdaşının sağlamlığı kimi obyektiv siqnallara əsaslanaraq yayımı dayandırmaq üçün bir qərar nöqtəsi təyin edin.

## Son Yoxlama Siyahısı {#final-checklist}

- Konfiqurasiya mühitə xasdır və yalnız test üçün nəzərdə tutulmuş gizli məlumatları özündə saxlamır.
- Əməliyyatın təkrar cəhdi davranışı idempotentdir və ya açıq şəkildə məhdudlaşdırılıb.
- Tətbiq rədd edilməni, müddətin bitməsini, zaman aşımını və son nöqtənin əlçatan olmaması xətalarını fərqləndirə bilər.
- Monitorinq keçirilmə sürəti, gecikmə, növbə dərinliyi, rədd etmələr, görünüş dəyişiklikləri və müvafiq biznes hadisələrini əhatə edir.
- Operatorların gözlənilən nasazlıq rejimləri üçün iş kitabçaları var.
- Təhlükəsizlik yoxlaması əsas saxlama, icazələr, şəbəkə açıqlığı və avtomatlaşdırma səlahiyyət prinsiplərini əhatə etdi.
