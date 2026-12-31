---
translation_locale: az
translation_source: /reference/norito.md
translation_source_hash: 38f263305df28e815e6c35a8f6d34e3b1017de3626f7c86ded2a01d33a0ae1e9
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Norito {#norito}

Norito Iroha-nın kanonik seriallaşdırma qatıdır. Qovşaqlar, SDK, CLI alətləri, Torii, Kura və yaradılmış artefaktlar tam eyni məzmun üzrə razılaşmalı olduqda bu bayt formatından istifadə olunur.

Verilənlər konsensusun, imzalamanın, heşləmənin, daimi saxlamanın və ya SDK-lar arasında uyğunluğun bir hissəsidirsə, Norito-dan istifadə edin. Son nöqtə operatorlar, idarəetmə panelləri və ya tez sazlama üçün insanın oxuya biləcəyi təqdimatı açıq şəkildə təklif edirsə, JSON-dan istifadə edin.

Bu səhifədə Norito çərçivəsinin necə qurulduğu, dekoderlərin onu necə yoxladığı və Iroha tərtibatçılarının hansı köməkçi funksiyalardan və seçimlərdən istifadə etdiyi izah olunur. Tətbiq tərtibatçıları adətən bu baytların yaradılmasını və oxunmasını SDK-ya həvalə edə bilər.

## Norito harada istifadə olunur {#where-norito-appears}

| Sahə | Norito necə istifadə olunur |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Tranzaksiyalar və sorğular | Torii vasitəsilə göndərilən imzalanmış tranzaksiya və sorğu məzmunları Norito formatında kodlaşdırılır. |
| Genezis | `kagami genesis sign` qovşaqların işə salınarkən yüklədiyi imzalanmış `.nrt` blokunu yaradır. |
| Torii-nin tipli cavabları | Tipli binar cavabları dəstəkləyən son nöqtələr `Accept: application/x-norito` istifadə edir. |
| SDK | Rust, Python, JavaScript, Kotlin/Java, Swift, Android və .NET müştəriləri əl ilə yığılmış baytlar əvəzinə Norito qurucularından və ya bağlamalarından istifadə edir. |
| Kura yaddaşı | Bloklar, onların köməkçi fayllarındakı qeydlər və bərpa jurnalları Norito verilənləri kimi saxlanılır. |
| Manifestlər | SORA Nexus, məlumat əlçatanlığı, SoraFS, axın yayımı və tətbiqlərə yönəlmiş manifestlər imzalanmalı və ya heşlənməli olduqda Norito-dan istifadə edir. |
| Axın yayımı | Norito Streaming Norito manifestlərindən, seqment başlıqlarından, idarəetmə çərçivələrindən və uyğunluq üzrə sınaq verilənlərindən istifadə edir. |

Norito smart müqavilə dili deyil. O, tranzaksiyaları, müqavilə çağırışlarını, manifestləri və tipləşdirilmiş API məzmunlarını daşıyan deterministik zərf və kodekdir.

## Məzmun modeli {#payload-model}

Şəbəkə ilə ötürülən və ya diskdə saxlanılan hər Norito məzmunu başlıqdan və ardınca gələn kodlaşdırılmış məzmun baytlarından ibarət çərçivədir. Başlıqsız, yəni çılpaq məzmunlar daxili heşləmə, məhsuldarlıq testləri və nəticəni ötürmədən əvvəl dərhal başlıqla əhatə edən köməkçi API üçün ayrılıb.

| Başlıq sahəsi | Ölçü | Təyinatı |
| -------------- | -------: | ---------------------------------------------------------------------------- |
| Format nişanı | 4 bayt | ASCII `NRT0`; Norito olmayan verilənləri erkən rədd etmək üçün istifadə olunur. |
| Əsas versiya | 1 bayt | Formatın əsas versiyası. Cari məzmunlar `0` istifadə edir. |
| Əlavə versiya | 1 bayt | Məzmunun tərtibatı: standart tərtibat üçün `0x00`, sıx tərtibat üçün `0x01`. |
| Sxem heşi | 16 bayt | Tipli dekoderlərin gözlənilməyən məzmunu rədd etmək üçün istifadə etdiyi tip identifikatoru. |
| Sıxılma | 1 bayt | `0 = None`, `1 = Zstd`. Naməlum dəyərlər rədd edilir. |
| Məzmunun uzunluğu | 8 bayt | Sıxılmamış məzmunun uzunluğu, little-endian `u64`. |
| CRC64 | 8 bayt | Sıxılmamış məzmunun CRC64-XZ yoxlama cəmi, little-endian. |
| Bayraqlar | 1 bayt | Standart tərtibatın tərtibat bayraqları; sıx tərtibatda həmişə `0x00`. |

<ByteLayout name="norito">

1. İlk dörd bayt `NRT0` mətnini təşkil edir. Başqa hər şey Norito deyil.
2. Əsas versiya `0`-dır.
3. Əlavə versiya məzmunun tərtibatını seçir: standart tərtibat üçün `00`.
4. Sxem heşi tipi göstərir, ona görə dekoder heç vaxt yanlış tipi oxumur.
5. Sıxılma baytı sıxılma olmadıqda `00`, Zstd üçün `01` olur.
6. Məzmunun uzunluğu sıxılma açıldıqdan sonrakı baytları sayır.
7. CRC64 yoxlama cəmi məzmunun zədələnmiş baytlarını aşkar edir.
8. Bayraqlar uzunluq prefikslərinin tərtibatını təsvir edir.

</ByteLayout>

Başlıq 40 baytdır. Dekoderlər tipli dəyəri bərpa etməzdən əvvəl format nişanını, versiyanı, dəstəklənən bayraqların maskasını, məzmunun uzunluğunu, yoxlama cəmini və sxem heşini yoxlayır. Standart tərtibatdakı sıxılmamış çərçivədə başlıqla məzmun arasında sıfır baytlar ola bilər ki, məzmun öz tipinə lazım olan düzləndirmə həddindən başlasın. Dekoderlər bu baytların dəqiq sayını yoxlayır.

## Tərtibat bayraqları {#layout-flags}

Norito tərtibat seçimlərini başlığın son baytında saxlayır. Standart v1 köməkçiləri hər dəyərin yığcam uzunluq prefiksi üçün `COMPACT_LEN` (`0x02`) yazır. Çağıranlar `flags = 0x00` ilə kodlaşdırdıqda açıq göstərilən sabit enli uzunluq prefikslərini yenə də oxumaq mümkündür.

| Bayraq | Onaltılıq | Təsiri |
| ------------- | -----: | -------------------------------------------------------------- |
| `COMPACT_LEN` | `0x02` | Hər dəyərin uzunluq prefiksi üçün kanonik işarəsiz varint istifadə edir. |

Qalan bütün bitlər rezerv edilib. Kodlayıcılar heç vaxt rezerv edilmiş bit yazmır, dekoderlər isə belə bit olan başlığı rədd edir.

Bayraqlar açıq şəkildə göstərilir. Dekoderlər tərtibatı məzmunun quruluşundan və ya evristikadan çıxarmır. Bütün qovşaqların məzmunu eyni cür şərh etməsi üçün naməlum və ya yanlış birləşmələr rədd edilir.

### Sıx tərtibat {#dense-layout}

Sıx tərtibat məzmunun ikinci, daha kiçik tərtibatıdır. Çərçivə onu `0x01` əlavə versiyası və `0x00` bayraqları ilə seçir. O, standart tərtibatdan bunlarla fərqlənir:

- hər uzunluq prefiksi, həmçinin hər ardıcıllığın, xəritənin və çoxluğun element sayı ən qısa formada varint-dir
- sabit ölçülü bayt massivləri və bayt ardıcıllıqları hər bayt üçün uzunluq göstərilmədən xam baytlar kimi saxlanılır
- enum teqi 4 baytlıq tam ədəd əvəzinə varint-dir
- çərçivədə düzləndirmə üçün doldurma yoxdur

Çağıran tərəf sıx tərtibatı istəmirsə, kodlayıcılar standart tərtibatı yaradır və bir tərtibatdakı çərçivə heç vaxt digəri kimi dekodlaşdırılmır. `to_storage_bytes` saxlama köməkçisi sıx çərçivələr yazır. Heç bir reyestr tərifi sıx tərtibatı seçmir, buna görə tranzaksiyalar, sorğular və bloklar standart tərtibatdan istifadə edir.

## Kodlaşdırma qaydaları {#encoding-rules}

Norito Iroha məlumat modelində rast gəlinən ümumi məlumat formaları üçün deterministik tərtibatlardan istifadə edir:

Aşağıdakı qaydalar standart tərtibatı təsvir edir.

- Sətirlər `[len][utf8-bytes]` formasındadır; aktivləşdirildikdə `len` `COMPACT_LEN` qaydasına əməl edir.
- `COMPACT_LEN` təyin edildikdə hər dəyərin uzunluğu yığcam varint istifadə edir.
- `COMPACT_LEN` olmadıqda hər dəyərin uzunluğu 8 baytlıq little-endian `u64` dəyəridir.
- Ardıcıllıqların uzunluq başlıqları v1-də sabit 8 baytlıq little-endian `u64` dəyəridir.
- `Vec<u8>` hər bayt üçün ayrıca uzunluq əvəzinə `[len_u64][raw-bytes]` kimi kodlaşdırılır.
- Digər ardıcıllıqlar hər elementi `[len][payload]` şəklində saxlayır.
- Strukturlar sahələrini elan sırası ilə, hər birini `[len][payload]` şəklində saxlayır. Binar formada sahə adları, sahələrin sayı və ya ofset cədvəli olmur.
- Enum 4 baytlıq little-endian `u32` teqindən və ondan sonra gələn variant sahələrindən ibarətdir.
- Xəritələr elementlərin sayını sabit `u64` ilə kodlaşdırır və açarların deterministik ardıcıllığından istifadə edir. `HashMap` elementləri kodlaşdırmadan əvvəl açara görə sıralanır; `BTreeMap` öz təbii ardıcıllığından istifadə edir.
- `BigInt` uzunluğu `u32` ilə göstərilən, ikiyə tamamlayıcı kodda minimal little-endian baytlardan istifadə edir. Dəyər 4,096 bitlik işarəli tam ədəddir, ona görə ən çoxu 512 bayt tələb edir.
- `Numeric` `(mantissa, scale)` kimi kodlaşdırılır; burada mantissa tam ədəd dəyərini, scale isə kəsr rəqəmlərinin sayını saxlayır.

Bu qaydalar imzalar və heşlər üçün vacibdir. Eyni məntiqi tranzaksiyanı quran iki SDK eyni kanonik baytları yaratmalıdır.

## Sxem heşləri {#schema-hashes}

Tipli Norito məzmunlarının başlığında 16 baytlıq sxem heşi olur. Bu heş tipin elan edilmiş protokol adından, məsələn, `iroha.numeric.QuantityValueV1` adından alınan SHA-256 daycestinin başlanğıcıdır. Rust tipləri bu adı `#[derive(NoritoSchema)]` və `#[norito_schema(name = "...")]` ilə elan edir, buna görə Rust tipinin yerinin və ya adının dəyişdirilməsi onun çərçivələrini dəyişmir.

Tipləşdirilmiş dekoderlər sxem uyğunsuzluqlarını rədd edir. Bu, müştəriləri düzgün Norito çərçivəsini təsadüfən yanlış tip kimi dekodlaşdırmaqdan qoruyur və SDK sınaq verilənləri dəsti qovşağın məlumat modelindən fərqləndikdə adətən məhz bu xəta baş verir.

## Sıxılma və sürətləndirmə {#compression-and-acceleration}

Norito məntiqi məzmunu dəyişmədən açıq seçilən və adaptiv sıxılmanı dəstəkləyir:

| Funksiya | Təyinatı |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `to_bytes` | Başlığı və ondan sonra sıxılmamış məzmunu kodlaşdırır. |
| `to_compressed_bytes` | Zstd ilə kodlaşdırır və sıxılma teqini başlıqda qeyd edir. |
| `to_bytes_auto` | Sıxılmanın faydalı olub-olmadığını müəyyən etmək üçün deterministik evristika tətbiq edir. |
| CRC64 sürətləndirməsi | Hər yerdə portativ CRC64-XZ, mümkün olduqda x86_64-də CLMUL və ya aarch64-də PMULL istifadə edir. |
| `to_storage_bytes` | Bir saxlama qeydini sıx tərtibatda kodlaşdırır, adi və Zstd formalarından kiçik olanını saxlayır. |
| GPU ilə CRC64 və sıxılma | İstəyə bağlı köməkçilər böyük məzmunları sürətləndirə, sonra CPU yollarına qayıda bilər. CRC64 Metal və CUDA-nı, sıxılma isə Metal-ı dəstəkləyir. |

Aparat sürətləndirməsi dekodlaşdırılmış məzmunu heç vaxt dəyişmir. CRC və JSON sürətləndiriciləri portativ çıxışla bitbəbit üst-üstə düşməlidir. Zstd çərçivəsinin baytları CPU və GPU kodlaşdırıcıları arasında fərqlənə bilər, lakin dekodlaşdırılmış məzmun və Norito başlığının metaməlumatı yoxlama üçün deterministik qalır.

## JSON dəstəyi {#json-support}

Norito tip sistemindən çıxmadan JSON-a ehtiyacı olan son nöqtələr və alətlər üçün Norito-nun tərkibində nativ JSON dəsti var.

| JSON funksiyası | İstifadə halı |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `norito::json::{to_json, from_json}` | Deterministik tipli JSON kodlaşdırması və dekodlaşdırması. |
| Formatlama və yazma köməkçiləri | CLI çıxışı, sınaq verilənləri və axınla işləyən `std::io` inteqrasiyası. |
| DOM dəyərləri | Norito-nun JSON dəyər modeli vasitəsilə proqramla emal. |
| Sürətli tipli JSON | Tez-tez işlənən cavab tipləri üçün struktur lentinə əsaslanan dekodlaşdırma və kodlaşdırma. |
| Kopyalamasız oxuyucu | Mümkün olan yerlərdə sətirləri birbaşa girişdən götürən token skanı. |
| Birinci mərhələ sürətləndiriciləri | AVX2, NEON, Metal və ya CUDA ilə istəyə bağlı struktur indeksləməsi; ehtiyat variant skalyar koddur. |

Iroha kodu tipləşdirilmiş API məzmunları üçün `norito::json` köməkçilərinə üstünlük verməlidir. Real istismar yollarına adi `serde_json` əlavə etmək SDK və Torii ekstraktorlarının gözlədiyi sxemdən və sahələrin emalı davranışından yayınma riski yaradır.

## Derive makrolarının dəstəyi {#derive-support}

Rust məlumat tipləri adətən əl ilə yazılmış kodek kodu əvəzinə derive makrolarından istifadə edir. Derive qatı Norito ikili kodeklərini, sxemləri və JSON köməkçilərini yarada bilər.

Sahələrin ən çox işlədilən atributları:

| Atribut | Təsiri |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `#[norito(rename = "other")]` | Sxemdə və JSON-da sabit addan istifadə edir. Binar formada sahə adları saxlanılmır. |
| `#[norito(skip)]` | Kodlayıcı sahəni yazmır. Dekoder onun `Default` dəyərini verir. |
| `#[norito(default)]` | Sahə JSON-da olmadıqda `Default` istifadə edir. Binar formada sahə yenə də məcburidir. |
| `#[norito(skip_serializing_if = "...")]` | Predikat uyğun gəldikdə sahəni JSON-a yazmır. |
| `#[norito(flatten)]` | Daxili strukturun sahələrini birbaşa onu əhatə edən obyektə yerləşdirir. |
| `#[norito(with = "module")]` | Sahənin JSON kodlaşdırmasını və dekodlaşdırmasını köməkçi modula həvalə edir. |

Konteynerlər `rename_all`, `deny_unknown_fields`, `tag`, `content` və `validate` atributlarını da qəbul edir; sonuncusu binar dekodlaşdırmadan sonra dəyəri yoxlayan funksiyanın adını göstərir. Bu dəst qapalıdır: naməlum atribut kompilyasiya xətasına səbəb olur.

Derive makroları mümkün olduqda kodlaşdırılmış uzunluq üçün təxminləri və dəqiq uzunluq hesablamalarını da təqdim edir. Kodlaşdırıcılar bu təxminlərdən buferləri əvvəlcədən ayırmaq və artıq kopyalamadan qaçmaq üçün istifadə edir.

## Crate imkanlarının qrupları {#crate-feature-families}

Iroha və ya SDK bağlamalarını mənbədən yığarkən hansı köməkçilərin və sürətləndiricilərin mövcud olacağını Norito xüsusiyyətləri müəyyən edir:

| Funksiya ailəsi | Nəyi aktivləşdirir |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `node-codec` | Standart dəst: sıxılma, sütunlu kodlaşdırma, JSON oxuma və yazma vasitələri və portativ sürətləndirmə. |
| `base-codec` | JSON dəstəyi olan minimum kodek. |
| `compression` | Başlıqlı çərçivədəki məzmunlar üçün Zstd dəstəyi. |
| `columnar` | Norito Column Blocks, adaptiv sətir kodekləri və çox skan aparan kod yolları üçün borc götürülmüş görünüşlər; standart `node-codec` dəstinə daxildir. |
| `simd-accel` | Mümkün olduqda CPU sürətləndirməsi; ehtiyat variant deterministikdir. |
| `json` | Nativ JSON analizatoru, yazma vasitəsi, DOM, tipli derive makroları və sürətli yollar. |
| `json-std-io` | JSON dəsti üzərində qurulmuş oxuma və yazma köməkçiləri. |
| `parallel-stage1-rayon` | JSON strukturunun bir neçə axında indekslənməsi. |
| `metal-stage1`, `cuda-stage1` | JSON struktur indeksi üçün istəyə bağlı GPU mexanizmləri. |
| `metal-crc64`, `cuda-crc64` | Böyük məzmunlar üçün istəyə bağlı GPU CRC64 köməkçiləri. |
| `gpu-compression` | Böyük məzmunlar üçün Metal ilə istəyə bağlı Zstd sürətləndirməsi. |
| `stage1-validate` | Sürətləndirilmiş JSON struktur indekslərini skalyar çıxışla müqayisə edən sazlama yoxlaması. |

Funksiyaların əlçatanlığı SDK və buraxılış profilləri arasında fərqlənə bilər. Ötürmə formatını lokal yığma bayraqları deyil, başlıq və sxem müəyyən edir. Derive makroları, yığcam uzunluqlar və uğursuz ola bilən dekoderlər ətrafındakı panic yoxlamaları həmişə əlçatandır və heç bir əlavə funksiya tələb etmir.

## Torii və Norito RPC {#torii-and-norito-rpc}

Torii bir çox operator marşrutu üçün JSON təqdim edir, lakin tipləşdirilmiş ikili marşrutlar Norito istifadə edir. Cari tipləşdirilmiş Norito HTTP gövdələrinin media tipi `application/x-norito` dəyəridir.

Son nöqtə tipli Norito qəbul etdikdə və ya qaytardıqda bu başlıqlardan istifadə edin:

```http
Content-Type: application/x-norito
Accept: application/x-norito
```

Son nöqtə hər iki təqdimatı dəstəklədikdə müştərilər açıq üstünlük siyahısı göndərə bilər:

```http
Accept: application/x-norito, application/json
```

Dekodlaşdırma xətaları tipləşdirilmiş Torii xətaları kimi qaytarılır və telemetriya ilə sayılır. Ən çox rast gəlinən səbəblər bunlardır: yanlış magic dəyəri, dəstəklənməyən versiya, dəstəklənməyən xüsusiyyət bayrağı, yoxlama cəminin uyğunsuzluğu, düzgün qurulmamış UTF-8, yanlış enum teqi və sxem uyğunsuzluğu.

Norito sorğu gövdələrini kimin göndərə biləcəyini `torii.transport.norito_rpc` ayarları müəyyən edir. Standart dəyər olan `stage = "ga"` bütün müştəriləri qəbul edir; `"canary"` yalnız `allowed_clients` siyahısındakı tokenləri qəbul edir; `"disabled"` Norito gövdələrini rədd edir. Giriş proksisi müştəri sertifikatı təqdim etməli olduqda `require_mtls` təyin edin. Operator panelləri sorğu gecikməsini, uğursuzluqları, aktiv bağlantıları, cavab baytlarını və `torii_norito_decode_failures_total` metrikasını JSON trafikindən ayrıca izləməlidir.

## Norito Streaming {#norito-streaming}

Norito Streaming eyni deterministik yanaşmanı media və real vaxtlı nəqliyyat interfeyslərinə genişləndirir. Onun əsas hissələri:

| Axın yayımı imkanı | Təyinatı |
| --- | --- |
| Manifestlər | Seqment kommitmentlərini, məxfilik marşrutlarını, imkanları, kodek profilini, şifrələmə dəstini və məzmun açarının metaməlumatını elan edir. |
| Seqment başlıqları | Seqmentin nömrəsini, müddətini, parçaların sayını, vaxtlamanı, entropiya rejimini, audio xülasəsini və Merkle köklərini bağlayır. |
| Parça kommitmentləri | İzləyicilərə və retranslyatorlara məzmun parçalarını təqdim etməzdən və ya dekodlaşdırmazdan əvvəl manifestlə yoxlamağa imkan verir. |
| İdarəetmə kadrları | Manifest elanlarını, əks əlaqəni, açar yeniləmələrini və imkanların razılaşdırılmasını daşıyır. |
| HPKE açar yeniləmələri | Razılaşdırılmış dəst və monoton artan sayğaclarla nəqliyyatın məxfi dəyərlərini rotasiya edir. |
| İmkanların razılaşdırılması | Dəstəklənən xüsusiyyət bitlərinin, dataqram limitlərinin, əks əlaqə tezliyinin və məxfilik tələblərinin kəsişməsini müəyyən edir. |
| FEC və əks əlaqə | İtkili real vaxt yolları üçün qəbuledicinin deterministik hesabatlarından və paritet qərarlarından istifadə edir. |
| Uyğunluq vektorları | Dillərarası sınaq verilənləri SDK tərəfindən eyni manifestlərin, seqmentlərin və entropiya axınlarının dekodlaşdırıldığını sübut edir. |

Axın yayımına xas kodeklər və entropiya profilləri Norito-nun əsas tranzaksiya/sorğu formatından ayrıdır, lakin onların manifestləri və idarəetmə məlumatları yenə də Norito istifadə edir ki, marşrutlaşdırma, hesablama və audit dəlillərini təkrar yaratmaq mümkün olsun.

## İstismar tövsiyələri {#operational-guidance}

- Əl ilə qurulmuş Norito baytlarından çox SDK qurucularına və yaradılmış bağlamalara üstünlük verin.
- Sxem uyğunsuzluğuna müvəqqəti şəbəkə nasazlığı kimi deyil, versiya və ya sınaq verilənləri problemi kimi yanaşın.
- `.nrt`, `.norito` və manifest artefaktlarını onları yaradan buraxılışın və ya insidentin dəstində arxivləşdirin.
- İmzalanan, heşlənən və ya daimi saxlanılan məlumatlar üçün əsas mənbə kimi Norito istifadə edin. JSON təsvirlərindən panellər və əl ilə yoxlama üçün istifadə edin.
- Yeni tipli Torii son nöqtəsi əlavə edərkən onun JSON, Norito və ya hər ikisini qəbul etdiyini sənədləşdirin və dəstəklənən məzmun tiplərini `/openapi.json` faylında göstərin.
- Sürətləndiricini aktivləşdirməzdən əvvəl skalyar çıxışla uyğunluq testlərini icra edin. Sürətləndirici uğursuz olarsa, ehtiyat variant kimi deterministik skalyar koddan istifadə edin. Məzmunun semantikası dəyişməz qalmalıdır.

## Əlaqəli səhifələr {#related-pages}

- [Torii son nöqtələri](/az/reference/torii-endpoints.md)
- [Genezis üzrə istinad](/az/reference/genesis.md)
- [Məlumat modelinin sxemi](/az/reference/data-model-schema.md)
- [JavaScript / TypeScript SDK](/az/guide/tutorials/javascript.md)
- [Python SDK](/az/guide/tutorials/python.md)
- [Swift və iOS SDK](/az/guide/tutorials/swift.md)

## Əsas repozitoriyaya istinadlar {#upstream-references}

- [Norito formatının spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/norito.md)
- [Norito crate README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/norito/README.md)
