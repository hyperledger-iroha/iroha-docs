---
translation_locale: az
translation_source: /blockchain/triggers.md
translation_source_hash: 0e315e4ae322b60664c124e887c0b907f05d73331d55d5065657aef1d5347df5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Tətikləyicilər {#triggers}

Triglər bir hadisə filtrini icra olunan hərəkətə bağlayır. Bir hadisə trigərin filtrinə uyğundursa, Iroha blok icrasının bir hissəsi kimi trigər hərəkətini qiymətləndirir.

## Struktur {#structure}

Qeydiyyatdan keçmiş `Trigger` aşağıdakıları ehtiva edir:

- `id`: bir `TriggerId` bir `Name`-i özündə cəmləşdirir
- `action`: icra edilə bilən fayl, səlahiyyət verən əsas, filtrləmə, təkrar siyasəti, yenidən cəhd siyasəti və metadata

Hərəkət aşağıdakılardan ibarətdir:

- `executable`: `Instructions`, `ContractCall`, `Ivm` və ya `IvmProved`
- `repeats`: `Indefinitely` və ya `Exactly(n)`
- `authority`: icra olunan faylı işə salan hesab
- `filter`: bir `EventFilterBox`
- `retry_policy`: planlaşdırılmış zaman tetikleyiciləri üçün isteğe bağlı yenidən cəhd davranışı
- `metadata`: ixtiyari tetikleyici metadatası

## Hadisə Filtrləri {#event-filters}

Tətik şərtləri abunəliklərdə olduğu kimi eyni hadisə-filtrləmə modelindən istifadə edir. Yuxarı səviyyəli hadisə filtri aşağıdakılara uyğun gələ bilər:

- proqram təminatı işləmə iş axını hadisələri
- veri hadisələri
- vaxt əsaslı hadisə bildirişləri
- icra hadisələrini tetiklemek
- tamamlama hadisələrini tetiklemek

İş axınına uyğun gələn ən dar filtrə üstünlük verin. Geniş filtrlər diaqnostika üçün faydalıdır, amma blok icrası zamanı işi artırır.

Cari filtr ailələri üçün [Filtrlər](/az/blockchain/filters.md)-a baxın.

## Zaman Tetikleyiciləri {#time-triggers}

Zaman tetikleyiciləri zaman hadisəsi filtrindən istifadə edir. Dünya vəziyyətinin görünüşü uyğun zaman şərtinə çatdıqda, Iroha tetikleyici icazə prinsipi altında tetikleyici əməliyyatını icra edir. Zaman tetikleyiciləri aşağıda təsvir olunan yenidən cəhd siyasətindən istifadə edə bilən tetikleyici növüdür.

## Təkrarlama {#repetition}

`Repeats::Indefinitely` qeydiyyatdan silinənə qədər tetikleyicini aktiv saxlayır.

`Repeats::Exactly(n)` tetikleyicinin müəyyən sayda dəfə işləməsinə imkan verir. Say bitdikdə, eyni davranış yenidən tələb olunarsa, yeni bir tetikleyici qeydiyyatdan keçirin.

## səlahiyyət prinsipi və İcazələr {#authority-and-permissions}

Tetikleyici icazəsi prinsipi, icra edilə bilən faylı işə salmaq üçün istifadə olunan hesaba aiddir. Uzunömürlü tetikleyicilər üçün tələb olunan icazələrin açıq və operatorun şəxsi hesabından ayrılmış olması üçün xüsusi texniki hesabdan istifadə edin.

Səlahiyyətli hesabın icra olunan təlimatlar və ya müqavilə çağırışı üçün tələb olunan icazələri olmalıdır. Genezisdən kənarda başqa səlahiyyətli hesab üçün birbaşa `Register::trigger` qeydiyyatı `CanRegisterTrigger { authority }` tələb edir. Müqavilənin aktivləşdirilməsi müqavilənin öz qeydiyyatdan keçmiş subyekti altında manifest tətikləyicisini qeydiyyatdan keçirə bilər.

### Məlumat tətikləyicilərinin əhatə dairəsi və tutumu {#data-trigger-scope-and-capacity}

Məlumat tətikləyicisinin filtri onun səlahiyyətli hesabına məxsus subyektlər daxilində qalmalıdır:

- `Account` filtri məhz səlahiyyətli hesabın özünü göstərməlidir
- `Domain`, `AssetDefinition`, `Nft` və ya `Rwa` filtri səlahiyyətli hesaba məxsus bir domeni, aktiv tərifini, NFT-ni və ya RWA-nı göstərməlidir
- `Trigger` filtri eyni səlahiyyətli hesaba malik tətikləyicini göstərməlidir
- `Bond` filtri səlahiyyətli hesaba məxsus aktiv tərifini göstərməlidir
- `Asset` filtri aktivdən, onun aktiv tərifindən və ya köçürmənin mənbə ya təyinat hesabından ən azı birini məhdudlaşdırmalıdır və hər məhdudiyyət səlahiyyətli hesaba aid olmalıdır: hesabı səlahiyyətli hesab olan aktiv ID-si, onun sahib olduğu aktiv tərifi və ya onun öz hesabı

Bütün digər məlumat filtrləri tətikləyicinin səlahiyyətli hesabı üçün `CanRegisterGlobalDataTrigger { authority }` tələb edir. Buraya `Any`, subyekt uyğunlaşdırıcısı olmayan filtr, səlahiyyətli hesabın sahib olmadığı subyekti göstərən filtr və `Peer`, `Role`, `Configuration`, `RuntimeUpgrade` və `Governance` kimi digər hadisə ailələri daxildir. Iroha bu icazəni birbaşa qeydiyyatdan keçirən hesabın öz icazələrində yoxlayır, buna görə də rol onu verə bilməz. Parlament girov qoymuş vətəndaşın təqdim etdiyi `ProposeGlobalDataTriggerPermissionGovernance` təklifi vasitəsilə bu icazəni bir hesab üçün verir və ya ləğv edir, genezis isə belə tətikləyicini qeydiyyatdan keçirməzdən əvvəl onu verməlidir. Başqa səlahiyyətli hesab üçün birbaşa qeydiyyat genezisdən kənarda yenə də `CanRegisterTrigger` tələb edir.

Iroha tətikləyicinin hər dəfə işə düşməli olduğu anda əhatə dairəsini yenidən yoxlayır. Sahiblik əhatəli tətikləyici onun səlahiyyətli hesabı subyektə artıq sahib olmadığı müddətdə buraxılır, qlobal tətikləyici isə qeydiyyatdan keçirən hesabın icazəsi olmadığı müddətdə buraxılır.

Iroha hər tətikləyici səlahiyyətli hesabı üçün ən çox 64, ümumilikdə isə 4,096 məlumat tətikləyicisi qəbul edir. Hər məlumat hadisəsi üçün o, namizədləri dəqiq subyekt və hadisə ailəsi üzrə açarlanmış indeksdə axtarır və onları tətikləyici ID-si sırası ilə qiymətləndirir; işə düşən tətikləyicinin yaratdığı hadisələr növbəti namizəddən əvvəl dərinlik üzrə emal olunur. Bir əməliyyat kaskadlar daxil olmaqla məlumat tətikləyicilərini ən çox 256 dəfə işə sala bilər, iç-içəlik isə ağıllı müqavilənin `execution_depth` parametri ilə məhdudlaşır. İndeks skanları, filtr yoxlamaları, işə düşmələr, habelə tətikləyici gövdələrinin təlimatları və IVM icrası blokun ümumi qaz büdcəsindən istifadə edir.

Məlumat tətikləyicisi kaskadı hadisəni yaradan əməliyyat, zaman tətikləyicisinin işə düşməsi və ya konveyer tətikləyicisinin işə düşməsi ilə birlikdə atomar şəkildə icra olunur. Tətikləyici uğursuz olarsa, işə düşmə və ya dərinlik limitini aşarsa, yaxud qaz büdcəsini tükəndirərsə, Iroha kaskadı mənbəyi ilə birlikdə geri qaytarır.

## Təkrar cəhd siyasəti {#retry-policy}

Vaxt tetikleyiciləri təkrar cəhd siyasətinə qoşula bilərlər. Təkrar cəhd siyasəti müəyyən edir:

- `max_retries`: ilkin uğursuz atəşdən sonra neçə təkrar cəhdə icazə verilir
- `retry_after_ms`: təkrar cəhdin uyğun olmasından əvvəl Iroha nə qədər gözləyir

Təkrar cəhd büdcəsi tükəndikdə, tetik qeydə alınmır.

## Sorğular {#queries}

Mövcud tetik sorğularından istifadə edərək tetik vəziyyətini yoxlayın:

- [`FindTriggers`](/az/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/az/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/az/reference/queries.md#triggers-contracts-transactions-and-blocks)

Bax həmçinin:

- [Hadisə tetikleyici nümunəsi](/az/blockchain/trigger-examples.md)
- [Hadisələr](/az/blockchain/events.md)
- [Təlimatlar](/az/blockchain/instructions.md)
- [İcazələr](/az/blockchain/permissions.md)
