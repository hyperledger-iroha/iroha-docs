---
translation_locale: az
translation_source: /blockchain/triggers.md
translation_source_hash: abf49061311333b88644b56ef9280c15911697a854a382315258a35306a89510
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Triggerlər {#triggers}

Triggerlər hadisə filtrini icra olunan əməliyyata bağlayır. Hadisə triggerin filtrinə uyğun gəldikdə Iroha triggerin əməliyyatını blokun icrasının bir hissəsi kimi yerinə yetirir.

<FlowScene name="trigger">

1. Tranzaksiya reyestri dəyişir və bu dəyişiklik hadisə yaradır.
2. Iroha hadisəni hər triggerin filtri ilə müqayisə edir.
3. Uyğun gələn trigger əməliyyatını öz səlahiyyətli hesabı adından başladır.
4. Əməliyyat həmin blokun tərkibində qlobal vəziyyəti dəyişir.

</FlowScene>

## Struktur {#structure}

Qeydiyyatdan keçmiş `Trigger` obyektinin tərkibi belədir:

- `id`: `Name` dəyərini əhatə edən `TriggerId`
- `action`: icra olunan məzmun, səlahiyyətli hesab, filtr, təkrar siyasəti, təkrar cəhd siyasəti və metaməlumat

Əməliyyatın tərkibi belədir:

- `executable`: `Instructions`, `ContractCall`, `Ivm` və ya `Batch`
- `repeats`: `Indefinitely` və ya `Exactly(n)`
- `authority`: icra olunan məzmunu çağıran hesab
- `filter`: `EventFilterBox`
- `retry_policy`: cədvəl üzrə işləyən vaxt triggerləri üçün istəyə bağlı təkrar cəhd davranışı
- `metadata`: triggerin ixtiyari metaməlumatı

`Batch` birlikdə uğurla başa çatan və ya birlikdə uğursuz olan təlimatların və müqavilə çağırışlarının ardıcıl siyahısıdır. `ContractCall` sabit arqumentlər daşıya bilməz: çağırılan giriş nöqtəsi onları triggeri işə salan hadisədən götürür. Məlumat modeli `IvmProved` variantını da müəyyən edir, lakin triggerin qeydiyyatı onu rədd edir.

## Hadisə filtrləri {#event-filters}

Trigger şərtləri abunələrlə eyni hadisə filtri modelindən istifadə edir. Triggerin növünü hadisə filtri müəyyən edir:

| Triggerin növü | Filtr | Nə vaxt icra olunur |
| --- | --- | --- |
| Məlumat | `Data` | Uyğun reyestr obyektini dəyişən tranzaksiyanın daxilində. |
| Çağırışla | `ExecuteTrigger` | [`ExecuteTrigger`](/az/blockchain/instructions.md#executetrigger) təlimatını göndərən tranzaksiyanın daxilində. |
| Vaxt | `Time` | Hər blokda bir dəfə (`PreCommit`) və ya cədvəl üzrə. |
| Konveyer | `Pipeline` | Tranzaksiya uğurla icra və ya rədd edildikdə, yaxud blok qəbul edildikdə. |

Triggerin tamamlanma hadisələrinə abunə ola bilərsiniz, lakin trigger onlardan filtr kimi istifadə edə bilməz. Vaxt və konveyer triggerləri onları qeydiyyatdan keçirən bloka reaksiya vermir.

İş axınına uyğun gələn ən dar filtrə üstünlük verin. Geniş filtrlər diaqnostika üçün faydalıdır, lakin blokun icrası zamanı işi artırır.

Filtr ailələri üçün [Filtrlər](/az/blockchain/filters.md) səhifəsinə baxın.

## Vaxt triggerləri {#time-triggers}

Vaxt triggerləri vaxt hadisəsi filtrindən istifadə edir. Qlobal vəziyyət görünüşü uyğun vaxt şərtinə çatdıqda Iroha triggerin əməliyyatını onun səlahiyyətli hesabı adından icra edir. Cədvəlin başlama vaxtı və istəyə bağlı dövrü var. Dövr göstərilməyibsə, trigger bir dəfə icra olunur. Cədvəl üzrə işləyən vaxt triggerləri aşağıda təsvir edilən təkrar cəhd siyasətindən istifadə edə bilər.

### Boş dayanan şəbəkədə cədvəllər {#schedules-on-an-idle-network}

İş olmadıqda Iroha blok yaratmır. Buna görə də cədvəl üzrə işləyən trigger standart olaraq vaxtı çatdıqdan sonrakı ilk blokda icra olunur və boş dayanan şəbəkə onu gecikdirə bilər.

Vaxtı çatmış cədvəl üçün validatorların blok yaratmasını istəyirsinizsə, triggeri qeydiyyatdan keçirərkən `native_progress_attempts` metaməlumat açarını təyin edin. Onun dəyəri 1-dən 1,024-ə qədər tam ədəddir:

- Əməliyyat uğurlu və ya uğursuz olsun, hər icra bir cəhd sərf edir.
- Sıfıra çatdıqda trigger qeydiyyatda qalır, lakin yenidən başqa işi gözləyir.
- Dəyəri sonradan dəyişmək və ya artırmaq olmaz. Əlavə cəhdlər üçün triggeri yenidən qeydiyyatdan keçirin.
- Triggerin öz əməliyyatı bu açarla trigger qeydiyyatdan keçirə bilməz.

Şəbəkə ən çoxu 4,096 vaxt triggeri saxlayır.

## Təkrarlama {#repetition}

`Repeats::Indefinitely` triggeri qeydiyyatdan çıxarılana qədər aktiv saxlayır.

`Repeats::Exactly(n)` triggerə müəyyən sayda işə düşməyə imkan verir. Son icradan sonra Iroha triggeri silir. O vaxta qədər triggerin səlahiyyətli hesabı və ya `CanModifyTrigger` icazəsi olan hesab [`Mint` və `Burn`](/az/blockchain/instructions.md#mint-burn) ilə təkrarlar əlavə edə və ya azalda bilər. Bundan sonra trigger hələ də lazımdırsa, onu yenidən qeydiyyatdan keçirin.

## Triggerin müvəqqəti dayandırılması {#pausing-a-trigger}

Triggeri silmədən dayandırmaq üçün `__enabled` metaməlumat açarına `false` dəyəri verin. Davam etdirmək üçün ona `true` dəyəri verin və ya onu silin. CLI-də hər biri üçün əmr var:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger disable my_trigger

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger enable my_trigger
```

## Səlahiyyətli hesab və icazələr {#authority-and-permissions}

Triggerin səlahiyyətli hesabı icra olunan məzmunu çağırmaq üçün istifadə edilən hesabdır. Uzunmüddətli vaxt, konveyer və çağırışla işləyən triggerlər üçün ayrıca texniki hesabdan istifadə edin ki, tələb olunan icazələr açıq göstərilsin və operatorun şəxsi hesabından ayrı olsun. Məlumat triggerinin səlahiyyətli hesabı triggerin izlədiyi obyektin sahibi olmalıdır.

Səlahiyyətli hesaba icra olunan təlimatların və ya müqavilə çağırışının tələb etdiyi icazələr lazımdır. Hesab özünün səlahiyyətli olduğu triggerləri qeydiyyatdan keçirə bilər. Triggeri başqa səlahiyyətli hesab üçün qeydiyyatdan keçirməkdən ötrü ona `CanRegisterTrigger` lazımdır. Çağırışla işləyən triggeri yalnız onun səlahiyyətli hesabı və ya `CanExecuteTrigger` icazəsi olan hesab icra edə bilər.

Müqavilə aktivləşdirilərkən onun manifestindəki triggerlər qeydiyyatdan keçirilə bilər. Bu triggerlər müqavilənin öz hesabı adından işləyir.

### Məlumat triggerinin əhatə dairəsi və tutumu {#data-trigger-scope-and-capacity}

Məlumat tətikləyicisinin filtri onun səlahiyyətli hesabına məxsus subyektlər daxilində qalmalıdır:

- `Account` filtri məhz səlahiyyətli hesabın özünü göstərməlidir
- `Domain`, `AssetDefinition`, `Nft` və ya `Rwa` filtri səlahiyyətli hesaba məxsus bir domeni, aktiv tərifini, NFT-ni və ya RWA-nı göstərməlidir
- `Trigger` filtri eyni səlahiyyətli hesaba malik tətikləyicini göstərməlidir
- `Bond` filtri səlahiyyətli hesaba məxsus aktiv tərifini göstərməlidir
- `Asset` filtri aktivdən, onun aktiv tərifindən və ya köçürmənin mənbə ya təyinat hesabından ən azı birini məhdudlaşdırmalıdır və hər məhdudiyyət səlahiyyətli hesaba aid olmalıdır: hesabı səlahiyyətli hesab olan aktiv ID-si, onun sahib olduğu aktiv tərifi və ya onun öz hesabı

Bütün digər məlumat filtrləri tətikləyicinin səlahiyyətli hesabı üçün `CanRegisterGlobalDataTrigger { authority }` tələb edir. Buraya `Any`, subyekt uyğunlaşdırıcısı olmayan filtr, səlahiyyətli hesabın sahib olmadığı subyekti göstərən filtr və `Peer`, `Role`, `Configuration`, `RuntimeUpgrade` və `Governance` kimi digər hadisə ailələri daxildir. Iroha bu icazəni birbaşa qeydiyyatdan keçirən hesabın öz icazələrində yoxlayır, buna görə də rol onu verə bilməz. Parlament girov qoymuş vətəndaşın təqdim etdiyi `ProposeGlobalDataTriggerPermissionGovernance` təklifi vasitəsilə bu icazəni bir hesab üçün verir və ya ləğv edir, genezis isə belə tətikləyicini qeydiyyatdan keçirməzdən əvvəl onu verməlidir. Başqa səlahiyyətli hesab üçün birbaşa qeydiyyat genezisdən kənarda yenə də `CanRegisterTrigger` tələb edir.

Iroha tətikləyicinin hər dəfə işə düşməli olduğu anda əhatə dairəsini yenidən yoxlayır. Sahiblik əhatəli tətikləyici onun səlahiyyətli hesabı subyektə artıq sahib olmadığı müddətdə buraxılır, qlobal tətikləyici isə qeydiyyatdan keçirən hesabın icazəsi olmadığı müddətdə buraxılır.

Konsensus bir səlahiyyətli hesab üçün ən çoxu 64, qlobal olaraq isə 4,096 məlumat triggeri qəbul edir. Dəqiq subyekt və hadisə ailəsi indeksləri namizədləri identifikatorların kanonik ardıcıllığı ilə seçir. Bir ilkin tranzaksiya, zəncirvari işə düşmələr də daxil olmaqla, məlumat triggerlərini ən çoxu 256 dəfə işə sala bilər. Triggerlər zəncirinin dərinliyi standart olaraq 3 olan `smart_contract.execution_depth` parametri qədər ola bilər. İndekslənmiş hər filtr yoxlaması, işə düşmə, daxili təlimat və VM təlimatı blokun eyni gas büdcəsindən sərf edir.

Məlumat tətikləyicisi kaskadı hadisəni yaradan əməliyyat, zaman tətikləyicisinin işə düşməsi və ya konveyer tətikləyicisinin işə düşməsi ilə birlikdə atomar şəkildə icra olunur. Tətikləyici uğursuz olarsa, işə düşmə və ya dərinlik limitini aşarsa, yaxud qaz büdcəsini tükəndirərsə, Iroha kaskadı mənbəyi ilə birlikdə geri qaytarır.

## Təkrar cəhd siyasəti {#retry-policy}

Vaxt triggerləri təkrar cəhd siyasətini seçə bilər. Təkrar cəhd siyasəti bunları təyin edir:

- `max_retries`: ilk uğursuz işə düşmədən sonra neçə təkrar cəhdə icazə verildiyi
- `retry_after_ms`: təkrar cəhd mümkün olana qədər Iroha-nın nə qədər gözlədiyi

Təkrar cəhd siyasətini yalnız cədvəl üzrə işləyən vaxt triggerləri qəbul edir. Təkrar cəhd büdcəsi bitdikdə trigger qeydiyyatdan çıxarılır.

## Sorğular {#queries}

Triggerin vəziyyətini yoxlamaq üçün trigger sorğularından istifadə edin:

- [`FindTriggers`](/az/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/az/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/az/reference/queries.md#triggers-contracts-transactions-and-blocks)

Həmçinin bax:

- [Hadisə triggeri nümunəsi](/az/blockchain/trigger-examples.md)
- [Hadisələr](/az/blockchain/events.md)
- [Təlimatlar](/az/blockchain/instructions.md)
- [İcazələr](/az/blockchain/permissions.md)
