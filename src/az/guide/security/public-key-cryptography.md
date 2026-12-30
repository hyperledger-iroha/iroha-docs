---
translation_locale: az
translation_source: /guide/security/public-key-cryptography.md
translation_source_hash: c1cb678143fd2ccb8acb38549dfa34d3f09156bc99a11ee41dffef10849f585b
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Açıq açar kriptoqrafiyası {#public-key-cryptography}

Açıq açar kriptoqrafiyası bir-biri ilə əlaqəli açıq açardan və şəxsi açardan istifadə edir. Açıq açarı paylaşmaq olar. Şəxsi açar səlahiyyətli hesabın sahibinin nəzarətində qalmalıdır. Təhlükəsizlik dəstəklənən alqoritmdən istifadə etməkdən, açarları təhlükəsiz təsadüfilik ilə yaratmaqdan və şəxsi açarı qorumaqdan asılıdır.

## Rəqəmsal imzalar {#digital-signatures}

İmzalayan şəxsi açarla rəqəmsal imza yaradır. Yoxlayan tərəf imzanı uyğun açıq açarla yoxlayır.

Etibarlı imza göstərir ki, imzalanmış baytlar dəyişdirilməyib və şəxsi açarın sahibi onlara razılıq verib. O, özlüyündə şəxsin kimliyini müəyyən etmir. Kimlik açıq açarın və ya hesab kontrollerinin necə qeydiyyatdan keçirildiyindən və idarə olunduğundan asılıdır.

İmzalar bütövlüyü və avtorizasiyanı təsdiqləyən dəlil verir. Onlar imzalanmış məzmunu şifrələmir.

Iroha bir neçə imza alqoritmini, o cümlədən Ed25519, secp256k1 və ML-DSA-65 alqoritmlərini dəstəkləyir. ML-DSA-65 kvant kompüterlərinin hücumlarına davam gətirmək üçün hazırlanıb. Hesabların hansı alqoritmlərdən istifadə edə biləcəyinə hər şəbəkə özü qərar verir. [Alqoritmlər](./generating-cryptographic-keys.md#algorithms) bölməsinə baxın.

## Açıq açarla şifrələmə {#public-key-encryption}

Bəzi açıq açar sxemləri məlumatları alıcının açıq açarı ilə şifrələyir. Alıcı həmin məlumatların şifrəsini uyğun şəxsi açarla açır. Şifrələmə və imzalama ayrı əməliyyatlardır və fərqli açarlardan və ya alqoritmlərdən istifadə edə bilər.

Iroha tranzaksiyasının imzalanması ictimai reyestrdəki məlumatları konfidensial etmir. Məzmun məxfi qalmalıdırsa, yerləşdirmə üçün təsdiqlənmiş konfidensiallıq mexanizmindən istifadə edin.

## Müştəri tərəfindəki açarlar {#keys-on-the-client-side}

Hər tranzaksiya hesab kontrolleri üçün təyin edilmiş siyasətin tələblərini ödəməlidir. Sadə hesab bir imza açarından istifadə edə bilər. İdarəetməyə tabe olan hesab daha mürəkkəb kontroller siyasətindən istifadə edə bilər.

Müştəri proqramı şəxsi açarları və kontrollerin digər materialını qorumalıdır. Açıq mətnli müştəri konfiqurasiyası yalnız lokal inkişaf və nəzarətli testlər üçün uyğundur. Real istismar inteqrasiyaları məxfi dəyərlər menecerindən, aparatla qorunan açar anbarından, təcrid olunmuş imzalama xidmətindən və ya auditdən keçmiş başqa imzalama sərhədindən istifadə etməlidir.

Ayrı mühitlər və məqsədlər üçün ayrı açarlardan istifadə edin. Bir açarın təkrar istifadəsi bu istifadə hallarını bir-biri ilə əlaqələndirir və ifşanın təsirini artırır.

[Kriptoqrafik açarların yaradılması](./generating-cryptographic-keys.md), [Kriptoqrafik açarların saxlanması](./storing-cryptographic-keys.md) və [İstismar təhlükəsizliyi](./operational-security.md) səhifələrinə baxın.
