---
translation_locale: az
translation_source: /blockchain/lanes-and-dataspaces.md
translation_source_hash: f0e70842053f7b6067dc9f074e8b7d256330527a5693a393a90370858d3afd72
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Zolaqlar və məlumat məkanları {#lanes-and-data-spaces}

Iroha işi iki fərqli üsulla bölür. **Məlumat məkanı** “bu, kimin mühitidir?” sualına cavab verir. Onun öz adları, balansları, icazələri və siyasəti var. **Zolaq** isə “bu tranzaksiyanı ilk olaraq hansı validatorlar sertifikatlaşdırır?” sualına cavab verir. O, zəncirə aparan paralel yoldur.

Bu səhifədən hansının sizə lazım olduğuna qərar vermək, tranzaksiyanın zolaqdan necə keçdiyini anlamaq və məlumat məkanları arasında ödənişlərin necə atomik qaldığını görmək üçün istifadə edin.

| Sual | Məlumat məkanı | Zolaq |
| --------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Nədir? | Məlumat, səlahiyyət və siyasət mühiti | Tranzaksiya toplularını sertifikatlaşdıran yol |
| Necə tanınır? | `DataSpaceId` (ədəd) və `universal` kimi ləqəb ilə | `LaneId` (ədəd) ilə |
| Bir-biri ilə necə əlaqəlidir? | Məlumat məkanının bir neçə zolağı ola bilər | Zolaq yalnız bir məlumat məkanına aiddir |
| Vəziyyət saxlayırmı? | Balanslar və domenlər ona aiddir. Onun öz qlobal vəziyyəti də ola bilər | Xeyr. Zolaq qlobal vəziyyəti heç vaxt dəyişmir |
| Nəyi miqyaslandırır? | Yerli yekunluğu olanda icranı | Tranzaksiyaların qəbulunu, yayılmasını və sertifikatlaşdırılmasını; icranı yox |

## Məlumat məkanları {#data-spaces}

Hər məlumat məkanı SORA Nexus şəbəkəsinə bağlıdır. `0` ID-si qlobal zəncirin öz məlumat məkanı olan `universal` üçün rezerv edilib. Digər məlumat məkanlarının unikal ID-si və ləqəbi olur. Ləqəb domen adlarının bir hissəsidir: `payments.universal` domeni `universal` məkanındadır. Hesab ID-si məlumat məkanına bağlı deyil, ona görə də bir hesab onların bir neçəsində işləyə bilər.

Məlumat məkanı iki formadan birində olur. Hər ikisi SORA Nexus şəbəkəsinə bağlıdır:

- **Qlobal zəncirin daxilində.** Onun domenləri, balansları və qaydaları ayrı saxlanılır, lakin qlobal vəziyyət və blok tarixçəsi ortaqdır. Onun tranzaksiyalarını bütün qlobal validatorlar icra edir.
- **Yerli yekunluqla.** Onun öz imzalanmış genezisi, komitəsi, qlobal vəziyyəti və blok yaddaşı var və o, öz bloklarını özü yekunlaşdırır. Onun genezisi qlobal zənciri ana zəncir kimi göstərir. Onun tranzaksiyaları qlobal zəncirə heç bir yük yaratmır. Bax: [Yerli yekunluğu olan məlumat məkanları](#data-spaces-with-their-own-chain).

Məlumat məkanının bütün zolaqları ya `public`, ya da `restricted` olur, heç vaxt qarışıq olmur. `universal` məlumat məkanı həmişə açıqdır. Məhdud məlumat məkanı tranzaksiyaları gözlədiyi müddətdə onları hansı qovşaqların alacağını məhdudlaşdırır. Bu, təkbaşına heç nəyi şifrələmir: məbləğlər gizli qalmalıdırsa, [konfidensial aktivlərdən](/az/blockchain/anonymous-transactions.md) istifadə edin.

## Zolaq necə işləyir {#how-a-lane-works}

`0` nömrəli zolaq qlobal zəncirin bir hissəsidir: qlobal lider onun tranzaksiyalarını birbaşa növbədən götürür. Qalan zolaqların hər biri öz komitəsi, lideri, hündürlükləri və sertifikatları olan ayrıca [Sumeragi](/az/blockchain/consensus.md) protokolu nüsxəsidir.

<FlowScene name="lanes">

1. Hər tranzaksiya bir zolağa yönəldilir. `0` nömrəli zolaq qlobal zəncirə aiddir.
2. Qalan zolaqların hər biri tranzaksiya toplularını icra etmədən sertifikatlaşdırır.
3. Qlobal lider növbəti sertifikatlaşdırılmış zolaq bloklarını öz blokunda göstərir.
4. Qlobal validatorların hər biri onları eyni ardıcıllıqla icra edir və nəticə yekun olur.

</FlowScene>

3 nömrəli zolaqdakı tranzaksiya bu addımlardan keçir:

1. Qovşaq tranzaksiyanı 3 nömrəli zolağa yönəldir və həmin zolaqla paylaşır.
2. 3 nömrəli zolağın lideri onu topluya daxil edir. Topluda qlobal zəncirin bu yaxınlarda təsdiqlənmiş bloku da göstərilir; ona **istinad bloku** deyilir.
3. Zolağın komitəsi şəbəkə ID-sini, imzanı, tranzaksiyanın dublikat olmadığını və istinad blokunu yoxlayır. O, tranzaksiyanı icra etmir və balansları oxumur. Kvorum zolaq blokunu sertifikatlaşdırır.
4. Qlobal zəncirin lideri növbəti sertifikatlaşdırılmış zolaq bloklarını öz blokunda göstərir. Buna **birləşdirmə** deyilir.
5. Qlobal validatorların hər biri həmin zolaq bloklarını öz lokal yaddaşından yükləyir və onların tranzaksiyalarını hamı ilə eyni ardıcıllıqla icra edir.
6. Qlobal Commit sertifikatı nəticəni yekun edir.

Deməli, zolaq sertifikatı tranzaksiyanın zolağa qəbul edildiyini sübut edir. O, tranzaksiyanın icra olunduğunu sübut etmir. Ödənişi yekun saymazdan əvvəl qlobal zənciri gözləyin.

### İstinad blokları və təzəlik {#anchors-and-freshness}

İstinad bloku zolaq blokunun nə qədər müddət yararlı qaldığını məhdudlaşdırır. Hər zolağın standart olaraq 16 qlobal blok olan `A` təzəlik həddi var. İstinad bloku `a` hündürlüyündə olan zolaq bloku `a + A < h` olduqda `h` hündürlüyündəki qlobal blok üçün köhnəlmiş sayılır.

Köhnəlmiş zolaq bloku yenə birləşdirilir ki, zolaq irəliləsin, lakin onun tranzaksiyaları icra edilmir və onlar üçün heç nə ödənilmir. Həmin tranzaksiyalar növbədə qalır və yenidən təklif olunur.

### Qlobal zəncir zolaqları necə birləşdirir {#how-the-global-chain-merges-lanes}

Qlobal blok hər zolağın növbəti sertifikatlaşdırılmış bloklarını boşluq buraxmadan, zolaq başına ən çoxu `max_merge_blocks` sayda götürə bilər. Tranzaksiyalar bir sabit ardıcıllıqla icra olunur:

1. Qlobal blokun öz tranzaksiyaları.
2. Birləşdirilmiş zolaq blokları, ən kiçik zolaq nömrəsindən ən böyüyünə doğru.
3. Zolaq daxilində ən aşağı zolaq hündürlüyündən ən yüksəyinə doğru.
4. Zolaq bloku daxilində toplulardakı sıra ilə.

Bu vahid ardıcıllıq sayəsində zolaqlararası protokola ehtiyac qalmır. Müxtəlif zolaqlardakı iki tranzaksiya eyni hesaba toxuna bilər və hansının əvvəl icra olunacağını qlobal blok müəyyən edir.

Birləşdirilmiş tranzaksiya yanlış zolaqdan göndərilibsə, dublikatdırsa, vaxtı bitibsə və ya başqa səbəbdən qəbul edilə bilmirsə, heç bir təsir və komissiya olmadan kənara atılır. Qlobal lider ilk xidmət etdiyi zolağı növbə ilə dəyişir, ona görə də bir məşğul zolaq digərlərini növbədən kənarda qoya bilmir.

### Tranzaksiya hansı zolağa düşür {#which-lane-a-transaction-takes}

Zəncir marşrutu təsdiqlənmiş vəziyyət əsasında müəyyən edir. Qaydalar bu ardıcıllıqla yoxlanılır:

1. Bütün zəncirə aid idarəetmə işi `0` nömrəli zolağa gedir: yalnız parametrləri təyin edən, ləqəbləri idarə edən və ya zəncirlərarası mesajları daşıyan toplular, həmçinin idarəetmədə məxfi səs bülletenləri.
2. `universal` olmayan məlumat məkanına yönəlmiş tranzaksiya həmin məkanın ilk aktiv sabit zolağına gedir. Belə zolaq yoxdursa, tranzaksiya rədd edilir.
3. Zolaq siyasətinin açıq göstərilmiş `routes` qaydaları, sıra ilə. Marşrut hesaba, təlimat növünə və ya hər ikisinə uyğun gəlir.
4. Qalan hər şey hesaba görə `0` nömrəli zolaq və aktiv elastik zolaqlar arasında bölünür. Bir hesabın tranzaksiyaları bir zolaqda qalır, ona görə də zolaqlar dəsti dəyişmədikcə onların ardıcıllığı qorunur.

Tranzaksiya irəliləməyən zolaqda həddən artıq gözləyirsə, qlobal zəncir onu birbaşa icra edə bilər.

### Zolaqlar nə vaxt açılır və bağlanır {#when-lanes-open-and-close}

**Sabit** zolaq öz komitəsi ilə birlikdə siyasətdə göstərilir. **Elastik** zolaq yükdən asılı olaraq öz-özünə açılır və bağlanır. Şəbəkə onun komitəsini qlobal validatorlardan yaradır.

Zolaq hər dəfə yaradılanda yeni **inkarnasiya**, yəni öz komitəsi və ayarları olan yeni nüsxə ID-si alır. İnkarnasiya heç vaxt təkrar istifadə olunmur, ona görə də köhnə zolağın sertifikatının eyni nömrəli yeni zolaq üçün heç bir dəyəri yoxdur.

| Hadisə | Nə baş verir |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Zolaq yaradılır | İki qlobal blokdan sonra aktivləşir |
| Yük artır | `scale_out_permille` və ya daha yüksək dəyərdə bir elastik zolaq açılır |
| Yük azalır | `scale_in_permille` dəyərindən aşağıda ən böyük nömrəli elastik zolaq bağlanır |
| Zolaq bağlanır | Yeni istinad bloklarını qəbul etmir. Təzəlik həddi keçdikdən sonra istifadədən çıxarılır |
| Zolaq dayanıb qalır | İş gözləyirsə və `stall_window` sayda qlobal blok ərzində heç nə birləşdirilmirsə, zolaq bağlanır. Sabit zolaq yenidən yaradılır |

Bir qlobal blokda ən çoxu bir avtomatik dəyişiklik baş verir və iki dəyişiklik arasında `cooldown` sayda blok keçməlidir. Validatorların hər biri təsdiqlənmiş yük əsasında eyni qərarı hesablayır, ona görə də operatorun müdaxiləsi lazım olmur.

### Zolaqlar nəyi miqyaslandırır {#what-lanes-scale}

Zolaqların çoxalması şəbəkəyə eyni vaxtda daha çox tranzaksiya qəbul etməyə və sertifikatlaşdırmağa imkan verir. Bu, qlobal zəncirin icra edə biləcəyi tranzaksiyaların sayını artırmır, çünki qlobal validatorların hər biri onların hamısını bir-birinin ardınca icra edir.

Yuxarı həddi üç dəyər müəyyən edir: blokun giriş yerləri, blokun gas limiti və hər blok intervalında bir blok. Elastik miqyaslanma bu həddə əməl edir və hədəf yükü qlobal zəncirin icra edə biləcəyindən artıq olan zolağı heç vaxt açmır. Daha çox icra etmək üçün iş yükünə yerli yekunluğu olan məlumat məkanı verin.

## Zolaqların konfiqurasiyası {#configure-lanes}

Zolaqlar yalnız zəncirdaxili `sumeragi_lane_policy` parametri onları müəyyən etdikdə mövcud olur. Onsuz zəncirdə yalnız `0` nömrəli zolaq var. Siyasəti `kagami genesis generate --lane-policy <PATH>` ilə genezisə daxil edin və ya sonra `SetParameter` ilə dəyişin; bunun üçün `CanSetParameters` icazəsi lazımdır.

| Sahə | Mənası |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `da_layout` | Yeni zolaqların məzmun sətirləri və paritet sətirləri |
| `anchor_freshness` | Yeni zolaqlar üçün `A` təzəlik həddi |
| `max_merge_blocks` | Bir qlobal blokun hər zolaqdan birləşdirdiyi zolaq blokları |
| `stall_window` | Gözləyən zolaq bağlanana qədər irəliləyişsiz keçən qlobal bloklar |
| `lane_params` | Yeni zolaqların konsensus parametrləri |
| `fixed` | Sabit zolaqlar: nömrə, məlumat məkanı və sahiblik sübutları ilə komitə |
| `routes` | Hesaba və ya təlimat növünə görə marşrutlaşdırma qaydaları |
| `autoscale` | Elastik zolaqların diapazonu, komitə ölçüsü, hədəf yükü, hədləri və dəyişikliklər arasındakı gözləmə müddəti. Yoxdursa, elastik zolaqlar da yoxdur |

Zolağın komitəsi qlobal komitə ilə eyni ölçü qaydasına tabedir: 4-dən 31-ə qədər olmaqla `3f + 1` üzv, BLS-normal açarları ilə. Zolaq yaradıldığı ayarları saxlayır. Siyasət dəyişiklikləri sonradan yaradılan zolaqlara tətbiq olunur.

::: warning Adları oxşar olan iki ayar

Qovşaq konfiqurasiyasının öz `nexus.lane_catalog`, `nexus.dataspace_catalog` və `nexus.routing_policy` ayarları var. Onlar idarəetmə manifestləri, məxfilik, uyğunluq, komissiyalar və tranzaksiyaların qovşaqlar arasında yayılması üçün məlumat məkanlarını və məntiqi zolaqları təsvir edir. Oraya yazı əlavə etmək sertifikatlaşdıran zolağı işə salmır. Bunu yalnız `sumeragi_lane_policy` edir.

:::

## Yerli yekunluğu olan məlumat məkanları {#data-spaces-with-their-own-chain}

Məlumat məkanı öz bloklarını özü yekunlaşdıra bilər. Onun validatorları yalnız öz tranzaksiyalarını icra edir və qlobal zənciri gözləmədən yekunluğa çatır. SORA Nexus icranı məhz belə miqyaslandırır: iki məlumat məkanı öz işini eyni vaxtda görür.

Yerli yekunluq məlumat məkanını ayrıca şəbəkəyə çevirmir. Onun imzalanmış genezisi SORA Nexus şəbəkəsinin qlobal zəncirini ana zəncir kimi göstərir və məlumat məkanı həmin zəncirdə qeydiyyatdan keçir. Ana zənciri sonradan dəyişmək olmaz, buna görə də ayrıca işə saldığınız şəbəkə məlumat məkanına çevrilə bilməz.

Qlobal zəncir qeydiyyatdan keçmiş hər məlumat məkanı üçün kiçik bir qeyd saxlayır. Bu qeyd ona sertifikatın həqiqətən həmin məlumat məkanından gəldiyini yoxlamağa imkan verir və məlumat məkanı komitəsini hər dəfə dəyişəndə yenilənir.

::: warning Yetkinlik

Yerli yekunluğu olan məlumat məkanları və aşağıdakı atomik tranzaksiyalar mənbə kodunda reallaşdırılıb və sınaqdan keçirilib, lakin onların real istismar üçün yararlılığı hələ təsdiqlənməyib. Onlardan həqiqi vəsait üçün istifadə etməyin.

:::

## Məlumat məkanları arasında atomik tranzaksiyalar {#atomic-transactions-across-data-spaces}

Məlumat məkanları arasında atomik tranzaksiya, yəni **AMX**, yerli yekunluğu olan bir neçə məlumat məkanını elə dəyişir ki, ya onların hamısı öz hissəsini tətbiq edir, ya da heç biri. Məsələn, Alice bir bankın məlumat məkanında yen ödəyir, Bob isə başqasında dollar ödəyir.

Qlobal zəncir koordinator rolunu oynayır. O, vəsaiti heç vaxt özündə saxlamır.

<FlowScene name="amx">

1. Qlobal zəncir hər iştirakçının hissəsini göstərən Begin qeydini təsdiqləyir.
2. Hər iştirakçı öz məbləğini eskrouya köçürür və `Yes` qeydə alır və ya `No` qeydə alır.
3. Sertifikatlaşdırılmış cavablar qlobal zəncirə qayıdır.
4. Qlobal zəncir bütün cavablar `Yes` olduqda Commit, əks halda Abort qeydə alır.
5. Hər iştirakçı eskroudakı vəsaiti ödəyir və ya geri qaytarır.

</FlowScene>

1. **Begin.** Qlobal zəncir `BeginAmxV1` təlimatını təsdiqləyir. Orada iştirakçılar, onların hər birinin görməli olduğu iş, yəni əməliyyatın hissəsi, və qlobal hündürlük kimi göstərilən son müddət sadalanır.
2. **Prepare.** Hər iştirakçı Begin sübutunu yoxlayır və `PrepareAmxV1` təlimatını icra edir. O, məbləği eskrouya köçürür və `Yes` qeydə alır və ya `No` qeydə alır.
3. **Ötürmə.** Hər iştirakçının sertifikatlaşdırılmış cavabı `RelayAmxPreparedV1` ilə qlobal zəncirə gedir.
4. **Qərar.** Bütün iştirakçılar son müddətə qədər `Yes` cavabını veribsə, qlobal zəncir Commit qeydə alır. Əks halda Abort qeydə alır.
5. **Hesablaşma.** Hər iştirakçı qərarın sübutunu yoxlayır və `SettleAmxV1` təlimatını icra edir. Commit eskroudakı vəsaiti alıcıya ödəyir. Abort onu geri qaytarır.

İştirakçı `Yes` cavabını verdikdən sonra eskroudakı vəsaiti yalnız qeydə alınmış qərar buraxa bilər. Bir müddət oflayn olan iştirakçı qayıtdıqda hesablaşır və onun tərəfindəki vaxt aşımı digərlərinin tamamladığı ödənişi ləğv edə bilməz.

Vəsait silinən hesabın sahibi əvvəlcə dəqiq həmin tranzaksiyaya razılıq verən `CanPrepareAmx` icazəsini verməlidir. Aktivi köçürmək icazəsi kifayət deyil.

| Limit | Dəyər |
| ----------------------------------- | ------------------------------- |
| İştirakçılar | 2-dən 16-ya qədər |
| Bir hissənin ölçüsü | 64 KiB |
| Son müddət | Ən çoxu 7,200 qlobal blok irəlidə |
| Qərar gözləyən tranzaksiyalar | 4,096 |
| Yerli yekunluğu olan məlumat məkanları | 256 |

Adi tranzaksiya bunu edə bilməz. Qovşaq təlimatları birdən çox məlumat məkanına aid olan tranzaksiyanı rədd edir. Qlobal zənciri paylaşan məlumat məkanları arasında məxfi hesablaşma üçün [Məlumat məkanları arasında atomik məxfi hesablaşmanın icrası](/az/get-started/atomic-private-settlement.md) səhifəsinə baxın.

## Zolaqların monitorinqi {#monitor-lanes}

Hər zolağın təsdiqlənmiş hündürlüyünü qlobal zəncirin birləşdirdiyi hündürlüklə müqayisə edin. Fərqin artması qlobal zəncirin çatdırmadığını və ya zolağın bloklarının köhnəldiyini göstərir.

- `iroha ops sumeragi lanes` hər zolağın zəncirdaxili qeydini və onun nüsxəsinin vəziyyətini çap edir. HTTP marşrutu `GET /v1/sumeragi/lanes` marşrutudur.
- `sumeragi_committed_height{lane="3"}` 3 nömrəli zolağın sertifikatlaşdırdığı hündürlükdür.
- `sumeragi_global_work_merged_frames_total` birləşdirilmiş zolaq bloklarını zolaqlar üzrə sayır.
- `sumeragi_global_work_inputs_total` icra edilmiş tranzaksiyaları zolaqlar üzrə sayır. `0` nömrəli zolaq qlobal zəncirin öz işidir.
- `sumeragi_global_work_block_inputs` metrikasının `sumeragi_global_work_input_slots` ilə müqayisəsi qlobal blokların nə qədər dolu olduğunu göstərir. Onlar daim dolu qalırsa, zolaqların çoxalması kömək etməyəcək.

## Növbəti oxu {#read-next}

- [Konsensus](/az/blockchain/consensus.md)
- [Iroha-nın izahı](/az/blockchain/iroha-explained.md)
- [Qlobal vəziyyət, WSV və Kura yaddaşı](/az/blockchain/world.md)
- [Genezis üzrə istinad](/az/reference/genesis.md)
