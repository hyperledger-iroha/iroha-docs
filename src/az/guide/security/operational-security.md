---
translation_locale: az
translation_source: /guide/security/operational-security.md
translation_source_hash: 042673aca63962b4b3f91e59c29bc5030ada7d63f082991899951301cb1f6887
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# İstismar təhlükəsizliyi {#operational-security}

İstismar təhlükəsizliyi Iroha yerləşdirməsi ilə bağlı insanları, serverləri, giriş məlumatlarını və prosedurları qoruyur. Reyestr qəbul edilmiş vəziyyət dəyişikliklərini qeydə alır. Operatorlar öz iş stansiyalarını, imza açarlarını və insidentə cavab prosesini ayrıca qorumalıdır.

Aşağıdakı nəzarət tədbirlərini yerləşdirmə üçün minimum tələb kimi götürün. Onları risk altındakı dəyərə və təşkilatınızın tələblərinə uyğunlaşdırın.

## Baza istismar səviyyəsini müəyyən edin {#establish-an-operational-baseline}

- Validatorların serverlərinin, qovşaq kimliklərinin, səlahiyyətli hesabların, imzalama cihazlarının, açıq son nöqtələrin və məsul şəxslərin inventar siyahısını aparın.
- İnkişaf, test və real istismar üçün ayrı giriş məlumatlarından istifadə edin. Hər imzalayanı, bearer tokenini və şəxsi açarı bir mühitə aid edin.
- Konfiqurasiyanı və yerləşdirmə avtomatlaşdırmasını nəzərdən keçirilə bilən versiya nəzarətində saxlayın. Məxfi dəyərləri icra zamanı təsdiqlənmiş məxfi dəyərlər anbarından və ya imzalama cihazından ötürün.
- Buraxılış artefaktlarının gözlənilən heşlərini və ya imzalarını qeyd edin. Yerləşdirmədən əvvəl onları yoxlayın. İcra fayllarını, genezis materialını, konfiqurasiyanı və ya xidmət təriflərini əvəz edə bilənlərin sayını məhdudlaşdırın.
- Əməliyyat sistemi hesablarına, Iroha icazələrinə və şəbəkənin idarəsinə ən az imtiyaz prinsipini tətbiq edin. Hər rola yalnız işi üçün lazım olan səlahiyyəti verin.
- Real istismara başlamazdan əvvəl ehtiyat nüsxə, bərpa, açarın əvəzlənməsi və qovşağın bərpası prosedurlarını sınayın.

Minimum tələbləri müəyyən edərkən [Təhlükəsizlik prinsipləri](./security-principles.md) və [Buraxılışa hazırlıq](../best-practices/release-readiness.md) səhifələrinə baxın.

## Açarları və imzalayanları qoruyun {#protect-keys-and-signers}

- Şəxsi açarları, ilkin dəyər (seed) materialını, bearer tokenlərini, avtorizasiya başlıqlarını və bərpa sirlərini versiya nəzarətindən, tapşırıq izləmə sistemlərindən, söhbət yazışmalarından, ekran görüntülərindən və açıq sənədlərdən kənarda saxlayın.
- Yüksək dəyərli səlahiyyətli hesablar üçün aparatla qorunan və ya təcrid olunmuş imzalamadan istifadə edin. Müştəri imzalamanı başqasına həvalə edə bildikdə xam açar materialını brauzerlərdən və ümumi təyinatlı tətbiq proseslərindən kənarda saxlayın.
- Adi tranzaksiyalar, idarəetmə, yerləşdirmə və bərpa üçün ayrı səlahiyyətli hesablardan istifadə edin.
- Məxfi dəyərlərin yaddaşını və onun ehtiyat nüsxələrini şifrələyin. Şəxsi açarın ehtiyat nüsxəsinə istifadədə olan açarla eyni giriş nəzarətini tətbiq edin.
- Sınaqdan keçirilmiş əvəzləmə və ya geri alma prosedurunu saxlayın. Siyasət tələb etdikdə və ya ifşa şübhəsi olduqda açarı əvəz edin.
- Validatorların tərkibinə, imtiyazlı rollara və ya yüksək dəyərli aktivlərə edilən dəyişikliklər üçün müstəqil yoxlama tələb edin.

Açarlara aid tövsiyələr üçün [Kriptoqrafik açarların yaradılması](./generating-cryptographic-keys.md) və [Kriptoqrafik açarların saxlanması](./storing-cryptographic-keys.md) səhifələrinə baxın.

## Qovşaqları və operator girişini möhkəmləndirin {#harden-nodes-and-operator-access}

- Qovşaqları və operator alətlərini istehsalçının hazırda dəstəklədiyi, təhlükəsizlik yeniləmələri quraşdırılmış sistemlərdə işlədin. Lazımsız xidmətləri söndürün.
- Adı məlum operatorlara inzibati girişi yalnız audit olunan, şifrələnmiş kanallarla verin.
- Açıq olmayan interfeysləri özəl şəbəkədə və ya [VPN](./vpn.md) daxilində yerləşdirin.
- Yalnız yerləşdirmənin tələb etdiyi Torii, monitorinq və tətbiq marşrutlarını kənara açın.
- Hər açıq giriş nöqtəsini mühitə uyğun tezlik limitləri və nəqliyyat təhlükəsizliyi ilə qoruyun.
- Konfiqurasiya fayllarını və xidmətlərin giriş məlumatlarını məhdudlaşdırıcı fayl icazələri ilə qoruyun. Məxfi dəyərləri əmr sətirlərindən, proses siyahılarından və komanda qabığının tarixçəsindən kənarda saxlayın.
- Risk modeli müstəqil nəzarət tələb etdikdə validatorların, müştərilərin, monitorinqin və ehtiyat nüsxələrin vəzifələrini ayırın.
- Vaxtı etibarlı mənbələrdən sinxronlaşdırın. Araşdırma üçün kifayət qədər sistem, xidmət və şəbəkə loqu saxlayın.

## Brauzer və inzibatçı iş axınlarını qoruyun {#secure-browser-and-admin-workflows}

Veb interfeysdən istifadə edən operator üçün:

- İdarə olunan iş stansiyasında istehsalçının hazırda dəstəklədiyi, tam yenilənmiş brauzerdən istifadə edin.
- Yalnız tələb olunan genişləndirmələri olan ayrıca operator profilindən və ya cihazından istifadə edin.
- Sorğuya razılıq verməzdən əvvəl mənbəni (origin) və sertifikatı yoxlayın.
- Oxşar görünən domenləri, gözlənilməz yönləndirmələri və xam açar materialı sorğularını insident sayın.
- Aktiv operator sessiyasında aidiyyəti olmayan saytları və genişləndirmələri bloklayın.
- Qısamüddətli sessiyalardan istifadə edin. İmtiyazlı əməliyyatlar üçün yenidən autentifikasiya tələb edin.
- İmzalayana tranzaksiyanın təfərrüatlarını göstərin. Operator razılıq verməzdən əvvəl səlahiyyətli hesabı, şəbəkəni, təlimatları, aktivləri və komissiyaları yoxlaya bilməlidir.

Brauzerin təcrid edilməsi riski azaldır. Operatorlar yenə də tranzaksiyaları yoxlamalı və təhlükəsiz imzalamadan istifadə etməlidir.

## İzləyin və cavab verin {#monitor-and-respond}

Bu siqnalları izləyin:

- validatorların və qovşaqların tərkibindəki dəyişikliklər
- təkrarlanan avtorizasiya uğursuzluqları və ya qeyri-adi imtiyazlı təlimatlar
- gözlənilməz proqram, konfiqurasiya və ya marşrut dəyişiklikləri
- adi səviyyədən kənar imzalama, sorğu və tranzaksiya uğursuzluqları
- resursların tükənməsi, ləngiyən konsensus və ya gözlənilən qovşaqların itməsi
- fırıldaqçılıq qaydalarına uyğun gələn aktiv, icazə və hesab dəyişiklikləri

Xəbərdarlıqları təsirə məruz qalan serverdən asılı olmayan kanala göndərin. Müvafiq loqları, konfiqurasiyanın anlıq görüntülərini, reyestr hadisələrini və tranzaksiya heşlərini vaxt nişanları ilə saxlayın. [Fırıldaqçılığın monitorinqi](./fraud-monitoring.md) və [Məhsuldarlıq və metrikalar](../advanced/metrics.md) səhifələrinə baxın.

## Bərpa planı {#recovery-plan}

Bərpa planını real istismara başlamazdan əvvəl hazırlayın. Bərpa planı bunları müəyyən etməlidir:

- insidenti kimin elan edə və əlaqələndirə biləcəyi
- validatorların, infrastruktur operatorlarının, tətbiq sahiblərinin və təsirə məruz qalan istifadəçilərin necə xəbərdar ediləcəyi
- hansı səlahiyyətli hesabların icazələri geri ala, açarları əvəz edə və ya qovşaqların tərkibini dəyişə biləcəyi
- etibarlı icra fayllarının, konfiqurasiyanın, genezis qeydlərinin, ehtiyat nüsxələrin və açar siyahılarının harada saxlandığı
- bərpadan sonra şəbəkənin və ondan asılı tətbiqlərin necə yoxlanacağı

İnsident baş verdikdə:

1. Təsirə məruz qalan serveri, giriş məlumatını, marşrutu və ya səlahiyyətli hesabı təcrid edin. Dəlilləri qoruyun.
2. Loqları və reyestr istinadlarını saxlayın. Hər bərpa addımını qeyd edin.
3. İfşa olunmuş giriş məlumatlarını və icazələri təsdiqlənmiş idarəetmə prosesi ilə geri alın və ya əvəz edin.
4. Proqram təminatını və konfiqurasiyanı yoxlanmış artefaktlardan bərpa edin.
5. Qovşaqların tərkibini, konsensusun sağlamlığını, açıq marşrutları, monitorinqi və tətbiq oxunuşlarını təsdiqləyin. Yazma əməliyyatlarını yalnız bu yoxlamalar uğurla keçdikdən sonra davam etdirin.
6. Əsas səbəbi sənədləşdirin. Nəzarət tədbirlərini, avtomatlaşdırmanı və məşqləri yeniləyin.

::: warning

Geri dönməz reyestr əməliyyatları üçün əvvəlcədən nəzərdən keçirilmiş prosedurlara əməl edin. Təsirə məruz qalan səlahiyyətli hesaba və aktivlərə uyğun razılıqlar tələb edin.

:::
