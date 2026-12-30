---
translation_locale: az
translation_source: /guide/security/password-security.md
translation_source_hash: 093be5b91700b9a6f85b45dc873c8c29d90397d5c9e3c842a77bfb03e97b37da
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Parol təhlükəsizliyi {#password-security}

Parollar operator konsollarını, məxfi dəyərlər anbarlarını, ehtiyat nüsxələri və lokal açar fayllarını qoruya bilər. Parol yalnız bir nəzarət tədbiridir. Onu açarların təhlükəsiz saxlanması, giriş nəzarəti və mümkün olduqda çoxfaktorlu autentifikasiya ilə birlikdə istifadə edin.

## Unikal, avtomatik yaradılmış parollardan istifadə edin {#use-unique-generated-passwords}

- Hər hesab və mühit üçün fərqli parol yaradın.
- Uzun təsadüfi parollar yaratmaq və saxlamaq üçün parol menecerindən istifadə edin.
- Bir neçə sözdən ibarət parol ifadəsindən yalnız sözləri kifayət qədər böyük siyahıdan təsadüfi seçildikdə istifadə edin.
- Adları, tarixləri, ünvanları, sitatları, klaviatura ardıcıllıqlarını və təkrar istifadə edilən hissələri parola daxil etməyin.
- Xidmət bu üsulu dəstəklədikdə insanın daxil etdiyi parol əvəzinə xidmətin yaratdığı tokendən və ya kriptoqrafik açardan istifadə edin.

Uzunluq və təxmin edilə bilməmək bəzək xarakterli əvəzləmələrdən daha vacibdir. Asan təxmin edilən sözə bir simvol əlavə etmək nəticəni təhlükəsiz etmir.

## Parolla qorunan hesabları mühafizə edin {#protect-password-based-accounts}

- Mümkün olduqda fişinqə davamlı çoxfaktorlu autentifikasiyanı aktivləşdirin.
- Təkrarlanan uğursuz autentifikasiya cəhdlərinə tezlik məhdudiyyətləri, bloklama siyasəti və xəbərdarlıqlar tətbiq edin.
- Parolları yalnız autentifikasiya olunmuş, şifrələnmiş kanallarla göndərin.
- Parolları və bərpa kodlarını loqlarda, əmr sətirlərində, mənbə kodu repozitoriyalarında, konfiqurasiya fayllarında, dəstək müraciətlərində və söhbətlərdə saxlamayın.
- Server tərəfində parolun yoxlama dəyərlərini duz əlavə edən, çox yaddaş tələb edən parol heşləmə funksiyası ilə və yerləşdirməyə uyğun parametrlərlə saxlayın.

## Saxlama, bərpa və əvəzetmə {#storage-recovery-and-replacement}

- Auditdən keçmiş, ehtiyat nüsxələri şifrələnən və sınaqdan keçirilən parol menecerindən istifadə edin.
- Bərpa kodlarını bərpa etdikləri cihazdan ayrı saxlayın. Bərpa materialı üçün qorunan oflayn kağız nüsxə uyğun ola bilər.
- Parol menecerindən ixrac edilmiş fayllara və ehtiyat nüsxə daşıyıcılarına girişi məhdudlaşdırın.
- İfşa şübhəsi, icazəsiz təkrar istifadə və ya dəyişdirmə tələb edən siyasət hadisəsi olduqda parolu dəyişdirin.
- Hesabın bərpası prosedurlarını real istismara başlamazdan əvvəl sınaqdan keçirin.

::: warning

Şəxsi açarın kilidini açan parol həmin açarın ifşa olunmuş nüsxəsini təhlükəsiz edə bilməz. Şəxsi açarın ifşa olunduğundan şübhələnirsinizsə, yerləşdirmənin açarı əvəzetmə və ya ləğvetmə prosedurunu yerinə yetirin.

:::

[İstismar təhlükəsizliyi](./operational-security.md) və [Kriptoqrafik açarların saxlanması](./storing-cryptographic-keys.md) səhifələrinə baxın.
