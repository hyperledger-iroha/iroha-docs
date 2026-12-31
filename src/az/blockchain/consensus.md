---
translation_locale: az
translation_source: /blockchain/consensus.md
translation_source_hash: 42e9deadbe64ad512db0212961a51cd96874e637f777dd99d7ca999cc6ff1c58
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Konsensus {#consensus}

Sumeragi tranzaksiyaları blokda təklif etməzdən əvvəl onlar növbəyə daxil olur. Validatorlar təklifi müstəqil yoxlayır və icra edir, sonra yalnız təkrar əldə edə bildikləri vəziyyət keçidini imzalayır. Blok validatorların tələb olunan kvorumu həmin nəticə üzrə razılığa gəldikdən və uyğun məzmun əlçatan olduqdan sonra təsdiqlənir.

Bütün Iroha 3 şəbəkələri imzalanmış RS16 məlumat əlçatanlığı manifestlərindən və parçalarından, həmçinin sertifikatlaşdırılmış gövdələrin bərpasından istifadə edir. Məlumat əlçatanlığı yerləşdirmənin istəyə bağlı imkanı deyil, konsensusun tələbidir.

Bu səhifə validatorların blok üzrə necə razılığa gəldiyini, lider və ya blok məzmunu olmadıqda nə etdiklərini və bunu işlək şəbəkədə necə müşahidə etməyi izah edir.

## Sumeragi {#sumeragi}

Sumeragi Iroha-nın Bizans nasazlıqlarına davamlı konsensus mühərrikidir. O, növbədən tranzaksiyaları götürür, validatorların eyni sıralanmış blok üzrə razılığa gəlməsini təmin edir və həmin bloku yalnız kifayət qədər validatorlar eyni nəticəni təkrar əldə edib təsdiqləmə sertifikatını imzaladıqdan sonra yekunlaşdırır.

### Blokun təklif edilməsi və təsdiqlənməsi {#proposal-and-commit-path}

Sumeragi reyestri hər dəfə bir blok hündürlüyü irəli aparır. Hər hündürlükdə validatorlardan biri cari raund üçün təklif verən olur. Təklif verən növbədən uyğun tranzaksiyaları götürür, namizəd blok qurur və təklifi aktiv validatorlar dəstinə elan edir.

Təkliflər işin ardınca gəlir. Lider heç vaxt boş blok təklif etmir, ona görə də boş dayanan şəbəkə daxil ediləcək tranzaksiya yaranana qədər eyni hündürlükdə qalır.

Hər dövrə, yəni bir hündürlüyün bir raundu, komitəni bütün validatorların özlərinin hesabladığı ardıcıllıqla düzür:

| Rol | Kim | Vəzifə |
| ---------- | ---------------------------------------------- | ------------------------------------------------------- |
| Lider | Ardıcıllıqda birinci olan | Bloku qurur və bütün digər üzvlərə göndərir |
| A qrupu | Lider də daxil olmaqla ilk `2f + 1` üzv | Adi halda səs verir |
| Səs toplayan | A qrupunun sonuncu validatoru | Səsləri toplayır və hər sertifikatı yayımlayır |
| B qrupu | Qalan `f` üzv | Bloku yoxlayır və saxlayır, A qrupu ləng olduqda səs verir |

Lider mövqeyi hər hündürlükdə və hər uğursuz raunddan sonra növbəti validatora keçir. Son təsdiqlənmiş bloklarda növbəsi ötürülmüş validatorlar bir müddət, standart olaraq 128 blok ərzində digərlərinin arxasına qoyulur.

<CommitteeBloom controls />

Digərlərinin necə reaksiya verdiyini görmək üçün bir validatoru oflayn edin. Validatorların ən azı `2f + 1` ədədi onlayn olduqca komitə işləməyə davam edir.

Həm icazəli, həm də namizədli steyk sübutu (NPoS) yerləşdirmələrində eyni Sumeragi konveyeri istifadə olunur:

1. Lider təklifi imzalayır və onu imzalanmış məzmun parçaları ilə birlikdə bütün digər üzvlərə göndərir.
2. Hər üzv məzmunu yenidən qurur, yoxlayır, davamlı yaddaşda saxlayır və tranzaksiyaları eyni qlobal vəziyyət üzərində icra edir.
3. A qrupunun üzvləri səs toplayana Prepare səsi göndərir. Səsdə blokun heşi və icranın nəticəsi göstərilir.
4. Səs toplayan üst-üstə düşən `2f + 1` səsi Prepare sertifikatında birləşdirir və onu yayımlayır.
5. Prepare sertifikatını alan A qrupu üzvləri səs toplayana Commit səsi göndərir.
6. Səs toplayan üst-üstə düşən `2f + 1` səsi Commit sertifikatında birləşdirir və onu yayımlayır. Blok yekundur.
7. Hər üzv bloku öz blok yaddaşına yazır, qlobal vəziyyətini yeniləyir və növbəti hündürlüyə başlayır.

Sertifikatlar vaxtında gəlməsə, raund tərk edilməzdən əvvəl validatorların daha çoxu işə qoşulur. Əvvəlcə B qrupu da səs toplayana səs göndərir. Bu kifayət etmirsə, hər üzv öz səslərini bütün komitəyə yayımlayır və istənilən üzv sertifikatı qura bilər.

Validatorlar yalnız lokal olaraq təkrar hesablaya bildikləri məlumatı imzalayır. Səs verməzdən əvvəl onlar yoxlayır ki, təklif gözlənilən zəncirə, hündürlüyə və raunda aiddir; həmin raundun liderindən gəlir; məzmun imzalanmış manifestinə uyğundur; tranzaksiya imzaları və limitlər düzgündür. Təklifdə gözlənilən nəticə göstərilmir. Validatorların hər biri nəticəni özü hesablayır və öz səsinə yazır. Fərqli nəticələrə verilən səslər heç vaxt bir sertifikat yaratmır, ona görə də başqa nəticə hesablayan validatorun yekuna təsiri olmur.

Səslər kiçik, imzalanmış konsensus mesajlarıdır. Onlar şəbəkə nüsxəsini, epoxanı, hündürlüyü, raundu, blokun heşini, icranın nəticəsini və validatoru göstərir. Yoxlanmış imzalar Prepare və Commit kvorum sertifikatlarını əmələ gətirir. Commit sertifikatı kifayət qədər validatorun eyni blok üçün eyni nəticəni müşahidə etdiyinə dair davamlı sübutdur.

Komitənin bütün üzvləri eyni alqoritmlə imzalayır. Iroha konsensus açarları üçün iki alqoritmi dəstəkləyir və seçimi genezis müəyyən edir:

| Alqoritm | `kagami` adı | Sertifikat |
| ---------------------- | ------------- | -------------------------------------------------------------- |
| BLS-normal (BLS12-381) | `bls_normal` | İmzalar 96 baytlıq bir dəyərdə birləşdirilir |
| ML-DSA-65 | `ml-dsa` | Post-kvant; hər imzalayan üçün 3,309 baytlıq bir imza daşıyır |

Hər ikisi üçün sahiblik sübutu, yəni operatorda şəxsi açarın olduğunu sübut edən imza lazımdır. İki alqoritmi qarışdıran komitə rədd edilir. BLS-normal ilə başlamış NPoS şəbəkəsi idarəetmə ilə təsdiqlənən `validator_voting_upgrade_v1` parametri vasitəsilə epoxa sərhədində ML-DSA-65-ə keçə bilər. Bu keçidin geri dönüşü yoxdur.

### Kvorum və müşahidəçilər {#quorum-and-observers}

İlk buraxılışın protokolu yalnız dəqiq `3f + 1` ölçülü, 4-dən 31-ə qədər validatordan ibarət səsvermə komitəsini qəbul edir. Beləliklə, düzgün ölçülər 4, 7, 10 və 31-ə qədər davam edən bu ardıcıllıqdır. `n = 3f + 1` üçün Bizans nasazlıqlarının büdcəsi `f`, təsdiqləmə kvorumu isə `2f + 1` təşkil edir. Steykindən asılı olmayaraq validatorların hər birinin bir bərabər səsi var. Genezisin yaradılması və işə salınma yoxlaması başqa komitə quruluşlarını rədd edir.

Müşahidəçi qovşaqlar təsdiqlənmiş blokları sinxronlaşdıra bilər, lakin təklif vermir, səs vermir və təsdiqləmə kvorumunda sayılmır. Yerləşdirməyə səs verən validatorların sayını artırmadan lokal sorğu tutumu, indeksləmə, monitorinq və ya blokların regional təkrarlanması lazım olduqda müşahidəçilərdən istifadə edin. Qovşaq konfiqurasiyasında `sumeragi.role = "observer"` təyin edin. Validatorlar standart olaraq ən çoxu 64 müşahidəçi ilə bağlantı saxlayır; limiti artırmaq üçün `sumeragi.max_observers` dəyərini dəyişin.

Öz açarı və yaddaş sahəsi olan müşahidəçi düyünü əlavə edin. İmzalanmış ilkin blokun əslini və şəbəkənin etibarlı düyünlərini göstərin. `permissioned` şəbəkəsində təsdiqləyici düyünlər də müşahidəçini `trusted_peers` siyahısına daxil etməlidir; [Validatorların müşahidəçini qəbul etməsi](/az/guide/configure/peer-management.md#let-the-validators-accept-it) bölməsinə baxın. Bir işəsalma üsulu seçin. Dörd təsdiqləyici düyün olduqda əvvəlki kimi üç səs tələb olunur. Oxuma sorğularına xidmət göstərməzdən əvvəl son tətbiq edilmiş blokun hündürlüyünü və heşini validatordakı dəyərlərlə tutuşdurun.

```toml
[sumeragi]
role = "observer"
```

```bash
iroha3d --config "$OBSERVER_CONFIG" --check-config
iroha3d --config "$OBSERVER_CONFIG"
```

```bash
docker run -d --name iroha-observer --network "$PEER_NETWORK" \
  -v "$OBSERVER_CONFIG_DIR:/config:ro" -v "$OBSERVER_DATA_DIR:/node" \
  --entrypoint iroha3d "$IROHA_IMAGE" --config /config/observer.toml
docker logs --tail 50 iroha-observer
```

```bash
# Optional: an observer runs without registration. Register the key only if the
# peer should be able to become a validator candidate on an NPoS network.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer register \
  --key "$PEER_KEY" --pop "$PEER_POP"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

Qeydiyyat üçün icazə tələb olunur. Qeydiyyat özü səsvermə hüququ vermir. Müşahidəçini silməzdən əvvəl yeni oxuma sorğularını qəbul etməyi dayandırın və cari sorğuların tamamlanmasını gözləyin. Komitənin həm hazırkı, həm də qüvvəyə minməsi gözlənilən tərkibini yoxlayın, sonra müşahidəçini dayandırın. Bərpa üçün onun yaddaşındakı məlumatları saxlayın. Aktiv validatoru silməzdən əvvəl komitənin tərkibini müvafiq icazə ilə dəyişmək lazımdır.

```bash
# Only if you registered the key.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer unregister --key "$PEER_KEY"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

### Raund dəyişiklikləri və bərpa {#view-changes-and-recovery}

Raund Sumeragi-nin bir hündürlüyü müəyyən təklif verən və vaxt planı ilə yekunlaşdırmaq cəhdidir. Təklif, məzmun, səsvermə və ya təsdiqləmə prosesi ləngiyərsə, ritm idarəçisi (pacemaker) hündürlüyü sonrakı raunda keçirə bilər. Raund dəyişikliyi təsdiqlənmiş bloku yenidən yazmır. O, validatorların hələ təsdiqlənməmiş hündürlüyü necə tamamlamağa çalışdığını dəyişir və qovşaqların ziddiyyətli blokları yekunlaşdırmaması üçün məlum olan ən yüksək kvorum və ya təsdiqləmə dəlilini irəli ötürür.

Validatorlar raund dəyişikliyini imzalanmış Timeout səsləri ilə həyata keçirir. Hər səs validatorun gördüyü ən yüksək Prepare sertifikatını daşıyır. Onlardan `2f + 1` ədədi Timeout sertifikatını əmələ gətirir və bu sertifikat növbəti raundu növbəti liderlə başladır. Timeout sertifikatında Prepare sertifikatı varsa, yeni lider həmin bloku yenidən təklif etməlidir. Əks halda o, yeni blok təklif edə bilər.

İlk raundun vaxt aşımı dörd validatorlu komitə üçün 2 saniyə, daha böyük komitələr üçün 3 saniyədir. Hər uğursuz raundda o, yarısı qədər artır və 30 saniyəyə qədər çatır. Bu dəyərləri dəyişmək üçün `sumeragi.view_timeout_base_ms` və `sumeragi.view_timeout_max_ms` parametrlərini təyin edin.

Məzmunun bərpası yekunluq qərarından ayrıdır. Qovşaq kvorum və ya təsdiqləmə sertifikatını blokun tam məzmununu almazdan əvvəl ala bilər. Bu halda qovşaq imzalanmış RS16 məzmun parçalarını və ya sertifikatlaşdırılmış gövdəni istəyir, bərpa edilmiş baytları elan edilmiş heşlərlə yoxlayır və yalnız bundan sonra bloku qlobal vəziyyətə və Kura-ya tətbiq edir.

Validatorların hər biri nəyi imzaladığına dair kiçik təhlükəsizlik qeydi də saxlayır ki, yenidən işə düşmə onu heç vaxt iki ziddiyyətli səsi imzalamağa vadar etməsin. Qeyd blok yaddaşının yanında, `<store directory>-sumeragi-records` qovluğunda saxlanılır.

::: warning Təhlükəsizlik qeydlərini heç vaxt ehtiyat nüsxədən bərpa etməyin

Təhlükəsizlik qeydlərini ehtiyat nüsxələrə daxil etməyin və onları heç vaxt başqa serverə kopyalamayın. Onları ehtiva edən disk imicini bərpa etsəniz, qovşağı bir dəfə `iroha3d --sumeragi-storage-restored` ilə işə salın.

:::

### Konsensus rejimləri {#consensus-modes}

Seçilmiş rejim təsdiqləyicilar dəstinin necə formalaşdırıldığını və işlədiyini müəyyən edir. Rejim imzalanmış genezisdə [`consensus_mode`](/az/reference/genesis.md) vasitəsilə elan olunur və hər hündürlüyün kontekstində dəyişməz saxlanır. Yerli `[sumeragi]` konfiqurasiyası qovşağın rolunu, imzalama materiallarının mühafizəsini, təhlükəsizlik qeydlərinin yollarını və sənədləşdirilmiş vaxt aşımı və sinxronizasiya əvəzləmələrini seçir. Blok və əməliyyat hədləri, konsensus rejimi və blok ritmi imzalanmış genezisdən və təsdiqlənmiş vəziyyətdən gəlir. Təsdiqləyicilara eyni imzalanmış genezis, topologiya, etibarlı həmyaşıd qovşaq məlumatları və qüvvədə olan Sumeragi parametrləri lazımdır.

| Rejim | Ən uyğun olduğu hal | Validatorlar dəsti | Əməliyyat diqqəti |
| ------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| İcazəli | Özəl, konsorsium və operatorun idarə etdiyi şəbəkələr | İmzalanmış genezisdə göstərilən validatorlar. Onlar dəyişmir | Bütün validatorlarda eyni imzalanmış genezisi, etibarlı qovşaqları, qovşaq açarlarını və Sumeragi parametrlərini saxlamaq |
| NPoS | Validasiyanın nominasiya və steyk siyasətinə tabe olduğu ictimai və ya SORA Nexus yönümlü şəbəkələr | Genezis ilk validatorları göstərir. Sonrakı epoxalar onları kifayət qədər öz girovu olan qeydiyyatlı namizədlərdən seçir | Steykin anlıq görüntülərini, imzalanmış epoxa və seçki girişlərini, validatorların sahiblik sübutlarını (PoPs) və dəyişməz blok ritmini bütün şəbəkədə uyğun saxlamaq |

::: tip İcazəli rejim

Validatorların siyahısı açıq əməliyyat seçimi olduqda icazəli rejimdən istifadə edin. Bu, özünüzün yerləşdirdiyi Iroha şəbəkələri üçün adi başlanğıc nöqtəsidir. Validatorlar imzalanmış genezisin bir hissəsidir, ona görə də başqa validatorlardan istifadə etmək yeni şəbəkə yaratmaq deməkdir. Başqa qovşağı qeydiyyatdan keçirmək ona heç vaxt səs hüququ vermir. Bütün validatorlar eyni imzalanmış genezis və Sumeragi parametrləri ilə işləməlidir. Fərqli genezisi olan validatorun şəbəkəsi başqadır və səsləri sayılmır.

:::

::: tip NPoS rejimi

Yerləşdirmə profili validatorların iştirakının nominasiya və steyk vəziyyəti ilə müəyyən olunmasını nəzərdə tutduqda NPoS rejimindən istifadə edin. İctimai SORA Nexus yerləşdirmələri NPoS istifadə edir və onların yaradılmış profillərinə işə salınma zamanı lazım olan validatorların kimlikləri, sahiblik sübutları, epoxa ayarları və Sumeragi NPoS parametrləri daxildir. Epoxa dəyişiklikləri aktiv validatorlar dəstini müəyyən hündürlüklərdə əvəz edə bilər, ona görə də operatorlar həm konsensusun sağlamlığını, həm də növbəti siyahını formalaşdıran steyk və ya nominasiya vəziyyətini izləməlidir.

:::

### Epoxalar və seçkilər {#epochs-and-elections}

Epoxa sabit sayda, standart olaraq 3,600 blokdur və bu müddətdə NPoS komitəsi dəyişmir. `E` epoxasının son blokunda şəbəkə `E + 2` epoxası üçün komitəni seçir və bu, seçilmiş validatorlara hazırlaşmaq üçün bütöv bir epoxa verir. Kimin seçilə biləcəyini steyk müəyyən edir. O, validatora daha çox səs vermir.

Komitənin hər dəyişikliyini hazırkı validatorlar sertifikatlaşdırır. Seçilmiş validatorların hamısı sərhəddə hazır deyilsə, dəyişiklik ləğv edilir və hazırkı komitə davam edir. Şəbəkə dayanmır.

İki ziddiyyətli mesajı imzalayan validatorun bu hərəkəti onun öz əleyhinə dəlil yaradır. Liderlər belə dəlilləri bloklara daxil edir, hər blokda səkkizə qədər hesabat olur və `iroha ops sumeragi evidence list` onları göstərir. NPoS rejimində reyestr gecikmədən sonra steyk cəriməsi tətbiq edir.

[Validatorlar və steykinq](/az/blockchain/staking.md) səhifəsi seçkiləri, mükafatları, cərimələri və zəncirdəki ayarları izah edir. Epoxalar arasında validatorların rotasiyasının real istismar şəbəkələri üçün yararlılığı hələ təsdiqlənməyib.

## Çoxzolaqlı konsensus {#multilane-consensus}

Məlumat məkanları məlumat, səlahiyyət, siyasət və tətbiqlər üçün mühitlər müəyyən edir. Onların zolaqları yayılma və sertifikatlaşdırma tutumunu artırır. Kataloqlar ayrıdır: `nexus.dataspace_catalog` məlumat məkanlarını, `nexus.lane_catalog` isə hər biri bir məlumat məkanına istinad edən zolaqları müəyyən edir. Bir neçə zolaq eyni məlumat məkanını paylaşa bilər.

Hər şəbəkədə qlobal zəncirin özünün sıraladığı `0` zolağı var. İdarəetmə ilə təsdiqlənən `sumeragi_lane_policy` zəncir parametri əlavə zolaqları müəyyən etdikdə zəncir onları da işlədə bilər. Hər əlavə zolaq öz komitəsi, hündürlükləri və sertifikatları olan ayrıca Sumeragi nüsxəsidir.

Zolaq tranzaksiya toplularını sertifikatlaşdırır. O, heç vaxt qlobal vəziyyəti dəyişmir. Qlobal zəncir öz blokunda növbəti sertifikatlaşdırılmış zolaq bloklarını göstərir, sonra isə bütün qlobal validatorlar onların tranzaksiyalarını eyni ardıcıllıqla bir-bir icra edir. Zolaqdakı tranzaksiyanı yekun edən qlobal Commit sertifikatıdır.

Beləliklə, zolaqlar tranzaksiyaları qəbul etmək, yaymaq və sertifikatlaşdırmaq üçün tutum əlavə edir. Onlar icra tutumu əlavə etmir: hər şeyi yenə qlobal zəncir icra edir.

Yerli yekunluğu olan məlumat məkanının öz imzalanmış kökü var: bu, öz State vəziyyətinə malik ayrıca icra sərhədidir. Kök yenə də SORA Nexus şəbəkəsinə bağlıdır, çünki onun genezisi qlobal zənciri ana zəncir kimi göstərir. Məlumat məkanı kataloqunda qeydin qeydiyyatı həmin kökü yaratmır. Köklərarası atomiklik ayrıca AMX protokolundan istifadə edir. Sabitlənmiş namizəd versiyada bu yolun pul əməliyyatları və bütöv şəbəkə üzrə uyğunluq təsdiqi hələ açıqdır.

[Zolaqlar və məlumat məkanları](/az/blockchain/lanes-and-dataspaces.md) səhifəsi tranzaksiyaların zolağa necə çatdığını, qlobal zəncirin zolaq bloklarını necə birləşdirdiyini, zolaqların nə vaxt açılıb bağlandığını və yerli yekunluğu olan məlumat məkanlarının icranı necə miqyaslandırdığını izah edir.

Sabitlənmiş [zolaq tətbiqinə](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs), [zolaq müqaviləsinə](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_lanes.md), [müstəqil məlumat məkanı müqaviləsinə](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md) və [uyğunluq təsdiqinin vəziyyətinə](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_goals.md) baxın.

## Məlumat əlçatanlığı və məzmunun bərpası {#data-availability-and-payload-recovery}

Validatorlar səs verməzdən əvvəl blokun məzmununa malik olmalıdır. Lider məzmunu sətirlərə bölür və itkiyə davamlı Reed-Solomon kodu olan RS16 ilə paritet sətirləri əlavə edir: sətirlərin kifayət qədər böyük istənilən alt çoxluğu məzmunu yenidən qurmağa bəs edir.

Tövsiyə olunan quruluş dörd məlumat sətri və iki paritet sətrindən ibarət qruplarda 256 KiB ölçülü sətirlərdən istifadə edir. Qrupun istənilən dörd sətri onu bərpa edir, ona görə də iki sətrin itməsi heç nəyə təsir etmir. Məzmun 16 MiB-ə qədər ola bilər.

<ShardRecovery />

Lider `PayloadManifest` strukturunu və hər `PayloadChunk` parçasını imzalayır və onları bütün digər üzvlərə göndərir: əvvəlcə məlumat sətirlərini, sonra paritet sətirlərini. Validatorlar Prepare səsini yalnız kanonik gövdəni yenidən qurduqdan, manifesti və parça heşlərini yoxladıqdan, gövdəni davamlı yaddaşda saxladıqdan və deterministik yoxlamanı tamamladıqdan sonra verə bilər. Hələ sətirləri çatmayan üzv onları digər üzvlərdən istəyir.

Sertifikat kvorumun razılığa gəldiyini sübut edir. O, blokun məzmununu daşımır. Gövdəni almazdan əvvəl yekunluqdan xəbər tutan qovşaq, məsələn, oflayn olmuş qovşaq, sertifikatları və imzalanmış sətirləri yükləyir, yoxlayır və blokları hündürlük ardıcıllığı ilə tətbiq edir.

## Konsensusun monitorinqi {#monitor-consensus}

Bir qovşaqdan konsensusu necə gördüyünü soruşun. Bu əmrlər operator marşrutlarını oxuyur, ona görə də onlara qovşağın qəbul etdiyi operator açarı lazımdır:

| Əmr | Nəyi göstərir |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `iroha ops sumeragi status` | Hündürlük, raund, mərhələ, lider, səs toplayan, təsdiqlənmiş və tətbiq edilmiş hündürlüklər, həmçinin qovşağın niyə imzalamadığı |
| `iroha ops sumeragi lanes` | Hər əlavə zolağın zəncirdəki qeydi və zolağın öz nüsxəsinin vəziyyəti |
| `iroha ops sumeragi diagnostics` | Nasazlıqların araşdırılması üçün növbə, konveyer və NPoS təfərrüatları; bu dəyərlər yekunluğun sübutu deyil |
| `iroha ops sumeragi params` | Zəncirdəki Sumeragi parametrləri; qovşaq `developer` və ya `full` telemetriya profilindən istifadə etməlidir |
| `iroha ops sumeragi evidence list` | Ziddiyyətli imzalar haqqında qeydə alınmış hesabatlar |

```bash
iroha --config ./client.toml \
  --operator-private-key-file /absolute/path/operator.key \
  --output-format text ops sumeragi status
```

Statusdakı `halted` qovşağın təhlükəsizliyi qorumaq üçün dayandığını bildirir: məsələn, təhlükəsizlik qeydi zədələnib və ya hesabladığı nəticə sertifikatlaşdırılmış nəticədən fərqlənir. Dayanmış qovşağa operator müdaxilə etməlidir.

Prometheus eyni vəziyyəti zaman üzrə göstərir. Növbə istisna olmaqla, hər sıranın `lane` etiketi var: qlobal zəncir üçün `global`, digərləri üçün zolağın nömrəsi.

| Metrika | Nəyi görmək üçündür |
| --------------------------------------------------------- | --------------------------------------------------------------------- |
| `sumeragi_committed_height`, `sumeragi_applied_height` | İrəliləyiş və tətbiqin yekunluqdan nə qədər geri qaldığı |
| `sumeragi_round_view`, `sumeragi_view_changes_total` | Nasaz liderlər və ya bağlantılar |
| `sumeragi_round_stage` | B qrupunun və ya bütün komitənin kömək etməli olduğu dövrələr |
| `sumeragi_commit_latency_ms`, `sumeragi_apply_latency_ms` | Yekunluğa qədər keçən vaxt və vəziyyətin yenilənmə vaxtı |
| `sumeragi_fetch_requests_total` | Çatışmayan blokların (`kind="sync"`) və ya gövdələrin (`kind="body"`) sorğuları |
| `sumeragi_tx_queue_depth`, `sumeragi_tx_queue_saturated` | Blokların boşalda bildiyindən daha sürətlə dolan növbə |
| `sumeragi_halted` | Dayanmış qovşaq və `reason` səbəbi |

Metrikaların toplanması və oxunması üçün [Məhsuldarlıq və metrikalar](/az/guide/advanced/metrics.md) səhifəsinə baxın.
