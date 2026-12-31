---
translation_locale: az
translation_source: /guide/security/storing-cryptographic-keys.md
translation_source_hash: 4427ad8f07fc3a87eae1ee5a48a142a6bbc8c4998cb4344c22637aa32d7241e0
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Kriptoqrafik açarların saxlanması {#storing-cryptographic-keys}

[`iroha` · `iroha3d` · `kagami`](/az/reference/binaries.md)

Şəxsi açar öz səlahiyyətli hesabına icazə verilən hər əməliyyatı avtorizasiya edə bilər. Şəxsi açarı heç vaxt paylaşmayın. İlkin dəyər (seed) materialını, bərpa üçün məxfi dəyərləri, bearer tokenlərini və ixrac edilmiş açar fayllarını eyni diqqətlə qoruyun.

Kastodi modelini real istismara başlamazdan əvvəl seçin. Model risk altındakı dəyərə, hesab kontrollerinin siyasətinə və yerləşdirmənin bərpa prosesinə uyğun olmalıdır.

## Açarlara məsuliyyətin sərhədini müəyyən edin {#define-the-custody-boundary}

- Hər səlahiyyətli hesabın, açıq açarın, alqoritmin, mühitin, məqsədin, açarı saxlayan məsul şəxsin, saxlanma yerinin, ehtiyat nüsxənin və əvəzetmə prosedurunun inventar siyahısını aparın.
- İnkişaf, test, real istismar, gündəlik tranzaksiyalar, idarəetmə, yerləşdirmə və bərpa üçün ayrı açarlardan istifadə edin.
- Şəxslərə və proseslərə yalnız rollarının tələb etdiyi açarlara giriş verin.
- Risk modeli tələb edirsə, yüksək dəyərli və ya idarəetmə ilə bağlı imzalama üçün müstəqil razılıq tələb edin.
- İmzalayanın hansı şəbəkədən və hansı səlahiyyətli hesabdan istifadə edə biləcəyini qeyd edin. İmzalama xidməti bu çərçivədən kənar sorğuları rədd etməlidir.

## Uyğun saxlama üsulunu seçin {#choose-an-appropriate-storage-method}

Lokal inkişaf, nəzarətli testlər və ya açarın kastodiyə təhlükəsiz təhvil verilməsi üçün açarı girişi məhdudlaşdırılmış fayla ixrac etmək olar. Dəstəklənən Unix platformasında `kagami` ilə yeni açar qovluğu yaradın:

```bash
kagami keys --algorithm ed25519 --out-dir ./client-key
```

Üst qovluq mövcud olmalı, hədəf qovluq isə mövcud olmamalıdır. Kagami onu elə yaradır ki, yalnız siz aça bilərsiniz. Kagami `public.key` və `private.key` fayllarını `0600` rejimi ilə yazır; `--pop` həmçinin `pop.hex` faylını yazır. Kagami-nin fayl sistemində yalnız sahibə giriş verən qaydaları tətbiq edə bilmədiyi platformalarda əmr xəta ilə bitir.

Şəxsi açar faylı şifrələnməmiş ixrac faylıdır. Onu versiya nəzarətində, ortaq qovluqlarda, loqlarda, dəstək müraciətlərində, söhbətlərdə və yığma artefaktlarında saxlamayın. Real istismar açarını təsdiqlənmiş kastodi sərhədinə idxal edin, sonra ixrac faylını yerləşdirmənin proseduruna uyğun silin. İnkişaf açarından real istismarda təkrar istifadə etməyin.

Real istismar üçün auditdən keçmiş kastodi sərhədinə üstünlük verin, məsələn:

- aparat təhlükəsizlik modulu və ya aparatla qorunan açar anbarı
- əməliyyat sisteminin və ya mobil cihazın açar anbarı
- təcrid olunmuş imzalama xidməti
- açarı yalnız avtorizasiya olunmuş iş yükünə verən məxfi dəyərlər meneceri

Seçilmiş inteqrasiya bu xüsusiyyəti dəstəkləyirsə, açar materialını ixrac edilə bilməyən vəziyyətdə saxlayın. Kastodi sisteminin Iroha səlahiyyətli hesabının tələb etdiyi alqoritmi və imzalama əməliyyatını dəstəklədiyinə əmin olun.

Saxlanan məlumatların şifrələnməsi yaddaşdakı nüsxəni qoruyur. İcazəsiz proses və ya operator şifrəsi açılmış baytları əldə etdikdən sonra o, açarı qorumur. Serverin təhlükəsizliyini gücləndirin, icra zamanı girişi məhdudlaşdırın və imzalama fəaliyyətini izləyin.

## Qovşağın açar faylları {#node-key-files}

`iroha3d` qovşağın şəxsi açarlarını `<data_dir>/secrets/` qovluğundakı sabit fayllardan oxuyur:

| Fayl | Təyinatı | Fayl yoxdursa |
| --------------- | ---------------------------------------------------- | ---------------------------------- |
| `validator.key` | Qovşağı tanıdır və onun konsensus səslərini imzalayır | Qovşaq işə düşməkdən imtina edir |
| `transport.key` | Şifrələnmiş qovşaq bağlantılarında qovşağı tanıdır | Qovşaq yeni açar yaradır |
| `streaming.key` | Qovşağın öz axın yayımı sessiyalarının anlıq görüntülərini şifrələyir | Qovşaq yeni açar yaradır |

Qovşaq başqa istifadəçilərin oxuya bildiyi, simvolik keçid olan və ya birdən çox sərt keçidi olan açar faylını rədd edir. Onun yuxarısındakı qovluqlara başqa istifadəçilər yaza bilməməlidir.

`validator.key` faylını ondan istifadə edən serverdə `kagami node init` ilə yaradın. Heç vaxt validatorun eyni açarı ilə iki qovşaq işlətməyin. Hər ikisi imzalasa, şəbəkə ziddiyyətli səsləri pozuntunun dəlili kimi qeydə ala bilər.

`validator.key` faylının ehtiyat nüsxəsini qovşağın vəziyyətindən ayrı saxlayın. Konsensusun təhlükəsizlik qeydlərini, yəni `<data_dir>/state/kura-sumeragi-records` qovluğunu heç bir ehtiyat nüsxəyə və ya disk imicinə daxil etməyin. Onlar validatorun iki dəfə səs verməsinin qarşısını alır, köhnə nüsxə isə bunu edə bilməz.

## İmzalama iş axınlarını qoruyun {#protect-signing-workflows}

- İmzalama sistemləri üçün operatorların adlı kimliklərindən, güclü autentifikasiyadan və audit olunan girişdən istifadə edin.
- Xam açarları əmr sətri arqumentlərində, komanda qabığının tarixçəsində, mühit dəyişənlərinin çıxarışlarında, proses siyahılarında, qəza hesabatlarında və tətbiq loqlarında saxlamayın.
- İmzalayanın kilidini yalnız tələb olunan əməliyyat üçün açın. İstifadədən sonra sessiyanı bağlayın və ya vaxtını bitirin.
- Razılıqdan əvvəl səlahiyyətli hesabı, şəbəkəni, təlimatları, aktivləri və komissiyaları göstərin.
- İmtiyazlı və ya yüksək dəyərli tranzaksiyalar üçün açıq təsdiq tələb edin.
- Xüsusi müştəri inteqrasiyası imzalamanı başqa komponentə həvalə edə bilirsə, xam şəxsi açarları brauzer səhifələrindən və ümumi təyinatlı tətbiq proseslərindən kənarda saxlayın.

Açıq mətnli müştəri konfiqurasiyası yalnız lokal inkişaf və nəzarətli testlər üçün uyğundur. Real istismar inteqrasiyası imzaları təsdiqlənmiş kastodi sərhədi vasitəsilə almalıdır. Standart Iroha CLI şəxsi açarı müştəri konfiqurasiyasından və ya `private_key_file` sahəsinin göstərdiyi, yalnız sahibinin oxuya bildiyi fayldan oxuyur. O, xarici imzalayan üçün ümumi adapter təqdim etmir. Xüsusi müştərilər tranzaksiya məzmununun heşini qura və xarici imzalayanın yaratdığı imzanı əlavə edə bilər.

## Açarların ehtiyat nüsxəsini yaradın və onları bərpa edin {#back-up-and-recover-keys}

- Yalnız bərpa siyasəti ehtiyat nüsxə tələb edən açarların ehtiyat nüsxəsini çıxarın.
- Ehtiyat nüsxələri şifrələyin və onları işlək imzalayandan ayrı saxlayın.
- Ehtiyat nüsxəyə işlək açarla eyni giriş və razılıq nəzarətini tətbiq edin.
- Vəzifələrin bölgüsü tələb olunduqda bərpa üçün giriş məlumatlarını müstəqil kastodidə saxlayın.
- Bərpanı real istismar açarının materialını ifşa etmədən sınaqdan keçirin.
- Ehtiyat nüsxənin hər yaradılmasını, ona hər girişi, ondan hər bərpanı və onun hər məhv edilməsini qeyd edin və nəzərdən keçirin.

Əlaqəsi olmayan pulqabı mnemonik formatının Iroha şəxsi açarını ifadə edə biləcəyini güman etməyin. Yalnız seçilmiş kastodi sisteminin dəstəklədiyi və sınaqdan keçirdiyi bərpa formatından istifadə edin.

## İfşa olunmuş və ya istifadədən çıxarılmış açarları əvəz edin {#replace-exposed-or-retired-keys}

Əvəzetməni insidentdən əvvəl hazırlayın. Prosedur bunları müəyyən etməlidir:

1. açarın ifşa olunduğunu və ya istifadədən çıxarıldığını kimin elan edə biləcəyi
2. təsirə məruz qalan imzalayanın necə təcrid edildiyi
3. yeni açarın necə yaradıldığı və təsdiqlənmiş kastodiyə necə yerləşdirildiyi
4. hesab üçün: kontrollerin avtorizasiya olunmuş əvəz edilməsinin və ya sosial bərpanın əvəzedici kanonik `AccountId` identifikatorunu necə yaratdığı və əlaqəli vəziyyəti necə köçürdüyü
5. qovşaq üçün: konsensus açarının zəncirdə icazəli rotasiyasının və ya deaktiv edilməsinin yeni açarın PoP dəyəri, aktivləşmə və üst-üstə düşmə siyasəti, lokal açar konfiqurasiyası, `trusted_peers_pop` və yerləşdirmə topologiyası ilə necə əlaqələndirildiyi. İcazəli şəbəkədə validatorlar genezisdə sabitlənir, ona görə də validatorun ifşa olunmuş açarını əvəz etmək yeni şəbəkə yaratmaq deməkdir
6. asılı konfiqurasiyaların, tətbiqlərin və operatorların yeni `AccountId` identifikatoruna, açıq açara və ya qovşaq kimliyinə necə keçdiyi
7. köhnə açarın səlahiyyətinin necə ləğv edildiyi və onun nüsxələrinin necə arxivləşdirildiyi və ya məhv edildiyi
8. şəbəkənin və ondan asılı tətbiqlərin sonradan necə yoxlandığı

::: warning

Şifrələmə və ya yeni parol kopyalanmış şəxsi açarı yenidən təhlükəsiz edə bilməz. İfşadan şübhələndikdə açardan istifadəni dayandırın və təsdiqlənmiş əvəzetmə və ya ləğvetmə prosedurunu yerinə yetirin.

:::

[Kriptoqrafik açarların yaradılması](./generating-cryptographic-keys.md), [İstismar təhlükəsizliyi](./operational-security.md) və [Təhlükəsizlik prinsipləri](./security-principles.md) səhifələrinə baxın.
