---
translation_locale: az
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 40c15ec03014623f020cfd24cfaa42a381f60300eab90e18f51bac6d1046f20d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Smart müqavilələr {#smart-contracts}

Smart müqavilə Iroha virtual maşınında (IVM) icra olunan və tranzaksiya daxilində reyestrin vəziyyətini dəyişən proqramdır. Onu Kotodama dilində yaza, yerləşdirə və *giriş nöqtələri* adlanan funksiyalarını çağıra bilərsiniz. Müqavilənin addım-addım yerləşdirilməsi və çağırılması üçün [Smart müqavilənin yığılması və yerləşdirilməsi](/az/cookbook/smart-contracts.md) səhifəsinə baxın.

<FlowScene name="contract">

1. Kotodama mənbə kodunu IVM baytkoduna kompilyasiya edirsiniz.
2. Yerləşdirmə tranzaksiyası baytkodu reyestrdə saxlayır və ona ünvan verir.
3. Müştəri həmin ünvandakı giriş nöqtəsini çağıran tranzaksiyanı imzalayır.
4. Validatorların hər biri proqramı IVM-də icra edir və eyni vəziyyət dəyişikliklərini alır.
5. Çağırış tətbiqlərin izləyə biləcəyi hadisələr yaradır.

</FlowScene>

Tranzaksiya bir `Executable` məzmunu daşıyır:

- `Executable::Instructions`: Iroha xüsusi təlimatlarının sıralanmış dəsti
- `Executable::ContractCall`: yerləşdirilmiş müqavilə nüsxəsinin istinadla çağırılması
- `Executable::Batch`: birlikdə uğurla başa çatan və ya birlikdə uğursuz olan təlimatların və müqavilə çağırışlarının ardıcıl toplusu
- `Executable::Ivm`: Iroha VM baytkodu

Məlumat modeli çıxışlarının sübutu olan baytkod üçün `Executable::IvmProved` variantını da müəyyən edir. Onu heç bir şəbəkə qəbul etmir: Torii belə tranzaksiyanı `PRTRY:PROVED_EXECUTION_UNAVAILABLE` ilə rədd edir.

Kotodama Iroha-nın yüksək səviyyəli smart müqavilə dilidir. `.ko` mənbə faylı deterministik IVM baytkoduna kompilyasiya olunur; bu baytkod adətən yerləşdirmə üçün `.to` artefaktı kimi saxlanılır. Kotodama yalnız IVM üçün nəzərdə tutulub. O, RISC-V və ya WebAssembly üçün kod yaratmır.

Hər kompilyator diaqnostikasının sabit kodu var və bu kodlar [Kotodama diaqnostikası](/az/reference/kotodama-diagnostics.md) arayışında izah olunur.

IVM yeganə virtual maşındır, tətbiqin ikilik interfeysinin (ABI) isə yalnız 1-ci versiyası var. ABI proqramın istifadə edə biləcəyi sistem çağırışlarını və məlumat formatlarını müəyyən edir. Qovşaqlar onu proqramı qəbul edərkən və icra edərkən yenidən yoxlayır.

## Qeydlərlə işləmək {#working-with-records}

Hər saxlanılan obyekti bir qeyddə saxlayın. Onu bir dəfə `var` bağlamasına oxuyun, sahələrini yeniləyin və qeydi açıq şəkildə geri yazın.

```kotodama
seiyaku Counters {
    permission CounterAdmin;

    struct Counter {
        int value,
    }

    state StateMap<Name, Counter> Values;
    error enum CounterError {
        Missing = 1,
        AlreadyExists = 2,
    }

    const int STEP = 1;

    fn add(int current, int step) -> int {
        return current + step;
    }

    kotoage fn create(Name id) authorize(CounterAdmin) {
        require(!Values.contains(key: id), CounterError::AlreadyExists);
        Values[id] = Counter { value: 0 };
    }

    kotoage fn increment(Name id) authorize(CounterAdmin) {
        var counter = Values.get(key: id).expect(CounterError::Missing);
        counter.value = add(current: counter.value, step: STEP);
        Values[id] = counter;
    }
}
```

`expect(CounterError::Missing)` çatışmayan dəyəri həmin xəta ilə rədd edir. Xəritə elementinin sahəsinə yerində dəyər mənimsədilə bilməz, buna görə də `Values[id].value = ...` rədd edilir; əvəzində qeydi kopyalayın, dəyişin və saxlayın. Nüsxə səviyyəli `CounterAdmin` icazəsi hər iki yazmanı qoruyur. Cari hesab sahibi və ya məhz həmin icazənin sahibi onu çağıranlara `CanUseContractPermission` kimi, yerləşdirilmiş `contract` ünvanı və `permission: "CounterAdmin"` ilə verə bilər.

## Smart müqavilələrdən nə vaxt istifadə etməli {#when-to-use-smart-contracts}

Tranzaksiyanı birbaşa ifadə etmək mümkün olduqda adi təlimatlardan istifadə edin:

- obyektləri qeydiyyatdan keçirmək və ya çıxarmaq
- aktivləri emissiya etmək, məhv etmək və ya köçürmək
- metaməlumatı yeniləmək
- icazələri vermək və ya geri almaq
- triggeri icra etmək
- zəncirdəki parametrləri təyin etmək

Tranzaksiyaya təlimatların statik ardıcıllığı ilə ifadə edilməsi əlverişsiz olan paketlənmiş məntiq lazım olduqda və ya yerləşdirilmiş müqavilə nüsxəsi istinadla çağırılmalı olduqda smart müqavilədən istifadə edin.

## IVM icra faylları {#ivm-executables}

`Executable::Ivm` xam IVM baytkodunu daşıyır. Qovşaqlar həmin baytkodu zəncir üçün konfiqurasiya edilmiş icra mühiti limitləri daxilində icra edir. Baytkodu kiçik və deterministik saxlayın; müqavilələr tranzaksiya icrasının bir hissəsidir, buna görə də konsensusa təsir edir.

Kompilyasiya edilmiş proqram 48 baytlıq başlıqla başlayır. Orada başlığın versiyası, icra limitləri, ABI versiyası və proqramın kompilyasiya edildiyi ABI-nin heşi göstərilir.

<ByteLayout name="ivm">

1. İlk dörd bayt `IVM` yazısından və onun ardınca gələn sıfır baytdan ibarətdir.
2. Başlığın əsas versiyası `1`-dir.
3. Başlığın köməkçi versiyası `1`-dir.
4. Rejim `00`, sıfır bilik izi ilə icra olunan proqram üçün isə `01` olur.
5. Dövr limiti sıfır bilik izinə aiddir. Digər proqramlar üçün o, sıfırdır.
6. ABI versiyası `1`-dir.
7. ABI heşi proqramın gözlədiyi sistem çağırışlarının dəqiq dəstini göstərir.

</ByteLayout>

Təlimatların eni 32 bitdir və onlar 32 ümumi təyinatlı 64 bitlik registrdən istifadə edir. `r0` registri həmişə sıfır kimi oxunur. Bax: [başlıq spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/ivm_header.md) və [IVM README faylı](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/README.md).

Bu limitlər hər icraya aiddir. Şəbəkə dəyərləri dəyişə bilər:

| Limit | Standart dəyər |
| --- | --- |
| Gas | İmzalayanın tranzaksiyada təyin etdiyi, blokun gas limitini aşmayan gas limiti |
| Yaddaş | 1 MiB |
| Çıxış | 4,096 element və 8 MiB |
| Yerləşdirilmiş müqavilənin baytkod ölçüsü | 16 MiB |

Gas proqramın işini ölçür. Gas ehtiyatı bitən proqram dayanır və onun bütün dəyişiklikləri geri alınır.

## IVM sistem çağırışları {#ivm-syscalls}

IVM baytkodu nömrələnmiş sistem çağırışları vasitəsilə ev sahibi mühitə müraciət edir. Aşağıdakı ABI 1-ci versiyasının sistem çağırışları Iroha-nın sabitlənmiş mənbə kodundan yaradılıb.

::: details ABI 1-ci versiyasının sistem çağırışları

```generated-reference
ivm-syscalls
```

:::

## Yerləşdirilmiş müqavilələrin çağırılması {#deployed-contract-calls}

`Executable::ContractCall` yerləşdirilmiş müqavilə nüsxəsini ünvanına görə çağırır. Müqavilə kodu ayrıca qeydiyyatdan keçirildikdə və tranzaksiyalar hər dəfə baytkodu daşımaq əvəzinə onu istinadla çağırmalı olduqda bundan istifadə edin. Çağırış müqavilənin ünvanını, gözlənilən kod heşini, giriş nöqtəsini və onun arqumentlərini göstərir. Həmin anda müqavilənin kodu başqadırsa, çağırış uğursuz olur.

Müqavilə ünvanı `irohac` ilə başlayır. O, şəbəkə ID-sindən, məlumat məkanından, yerləşdirən hesabdan və yerləşdirmə nömrəsindən törədilir, ona görə də eyni müqavilənin hər şəbəkədə ünvanı fərqlidir.

Kotodama-da dörd növ giriş nöqtəsi var:

| Elan | Təyinatı |
| --- | --- |
| `kotoage fn` (`言挙げ fn`) | Vəziyyəti dəyişə bilən açıq funksiya |
| `view fn` | Vəziyyəti yalnız oxuyan açıq funksiya |
| `hajimari` (`始まり`) | Vəziyyəti qurmaq üçün ilk aktivləşmədən sonra bir dəfə icra olunur |
| `kaizen` (`改善`) | Vəziyyəti miqrasiya etmək üçün yeniləmədən sonra bir dəfə icra olunur |

Hər açıq funksiya onu kimin çağıra biləcəyini elan edir. `authorize(anyone)` hər hesabı qəbul edir. `authorize(Name)` yalnız müqavilənin `Name` icazəsi olan hesabları qəbul edir. Müqavilənin sahibi onu [`CanUseContractPermission`](/az/reference/permissions.md) ilə verir.

## Müqavilənin həyat dövrü və sahibliyi {#contract-lifecycle-and-ownership}

Yerləşdirilmiş hər ünvan, müqavilə qeyri-aktiv olduqda belə, `ContractLifecycleControlV1` qeydini saxlayır. Qeyddə ilk yerləşdirmənin dəyişməz mənşəyi, cari və gözləyən sahib, geri alına bilən Parlament səlahiyyəti (varsa), aktiv kodun heşi, sonuncu aktiv olmuş kodun heşi, müqayisə edib əvəzləmə üçün sıfırdan fərqli redaksiya və saxlanılan fövqəladə dayandırma (varsa) olur. Birbaşa yerləşdirmə göndərən hesabı sahib təyin edir və onu yerləşdirmənin mənbəyi kimi qeydə alır. Parlament yerləşdirməsi Parlamenti sahib təyin edir, təklifin müəllifini, təklif məzmununun ID-sini və uğurlu idarəetmə cəhdinin ID-sini isə yalnız mənşə məlumatı kimi qeydə alır.

Qeydiyyatdan keçmiş istənilən hesab komissiyaları ödədikdə müqavilə artefaktını qeydiyyatdan keçirə və yerləşdirə bilər. İstisna konfiqurasiya edilmiş qorunan ad məkanlarıdır: orada ilk həyat dövrü qeydini yalnız sertifikatlaşdırılmış Parlament yerləşdirmə yolu yarada bilər.

Həyat dövrünün sahibi ya bir hesabdır, ya da Parlament. Hesab sahibliyinin dəyişməsi `OfferContractOwnership`, ondan sonra isə gözləyən sahibin `AcceptContractOwnership` təlimatı ilə aparılır; cari sahib hələ qəbul edilməmiş təklifi `CancelContractOwnershipOffer` ilə geri götürə bilər. Qəbul Parlamentə verilmiş hər hansı səlahiyyəti ləğv edir. Hesab müqavilənin sahibidirsə və ya qüvvədə olan təklifdə gözləyən sahibdirsə, onun silinməsi rədd edilir.

Müqavilənin sahibi olan hesab Parlamentə müqaviləni yeniləməyə, aktivləşdirməyə və ya deaktiv etməyə icazə verə, sonra isə bu səlahiyyəti geri ala bilər. Bu səlahiyyət heç vaxt Parlamentə sahibliyi köçürməyə və ya səlahiyyətin özünü dəyişməyə imkan vermir. Parlamentə məxsus müqavilələrin dəyişiklikləri və Parlamentin sahibliyi qəbul etməsi sertifikatlaşdırılmış idarəetmə nəticələri vasitəsilə qüvvəyə mindirilir.

Birbaşa `ActivateContractInstance` və `DeactivateContractInstance` təlimatlarından yalnız cari sahib hesab istifadə edə bilər. Onlar qeydin dəqiq `expected_revision` dəyərini daşımalıdır; köhnəlmiş və ya sıfır redaksiya rədd edilir. Birbaşa aktivləşdirmə həyat dövrü qeydi yarada bilmir və `active_code_hash` dəyərini dəyişməzdən əvvəl qeydiyyatdan keçmiş artefaktı, manifesti və ABI-ni yoxlayır. Yeni kod müqavilənin vəziyyətini oxunaqlı saxlamalıdır: mövcud vəziyyət açarını silə, adını və ya tipini dəyişə bilməz. O, tək dəyər əlavə edirsə, həmin dəyəri təyin edən `kaizen` hook funksiyası olmalıdır. Deaktivləşdirmə aktiv kodun heşini silir, lakin sahibliyi və mənşəyi saxlayır. Həyat dövrünün hər uğurlu keçidi redaksiyanı artırır və keçiddən sonrakı tam vəziyyəti hadisə kimi yayımlayır.

Aktivləşdirmə manifestdə elan edilmiş bir həyat dövrü hook funksiyasını da hazırlaya bilər. Manifestində `EntryPointKind::Hajimari` giriş nöqtəsi (`hajimari`/`始まり`) olan ilk aktivləşdirmə `Hajimari` funksiyasını hazırlayır. Aktiv ünvanın manifestində `EntryPointKind::Kaizen` giriş nöqtəsi (`kaizen`/`改善`) olan koda yenidən bağlanması `Kaizen` funksiyasını hazırlayır. Bağlama dərhal dəyişir, lakin müqavilə hələ hazır deyil: məhz həmin hazırlanmış hook funksiyası uğurla icra edilənə qədər bütün `Kotoage` və `View` çağırışları rədd edilir. Hook funksiyası gözləyərkən başqa aktivləşdirmə də rədd edilir.

Hazırlanmış hook funksiyasını eyni müqavilə ünvanında və yeni kod heşi ilə `Executable::ContractCall` vasitəsilə, dəqiq `hajimari` və ya `kaizen` giriş nöqtəsindən və manifestində elan edilmiş arqumentlərdən istifadə edərək çağırın. Çağırana məhz həmin ünvan və hook funksiyası üçün `CanInvokeContractEntrypoint` icazəsi lazımdır. Müqavilənin sahibi olan hesab onu verə bilər, o cümlədən özünə. Gözləyən markerdə icra mühitinin yaratdığı deterministik `transition_id` və yeni `code_hash` var; `Kaizen` markerində `previous_code_hash` da olur. Müştərilər `transition_id` dəyərini nə hesablayır, nə də göndərir. Uğurlu hook funksiyası markeri atomik şəkildə istifadə edib silir, uğursuz hook funksiyası isə onu sonrakı təkrar cəhd üçün gözləmədə saxlayır.

Fövqəladə səviyyəli Parlament təklifi müqaviləni yalnız tam Parlament prosesi ilə və Siyasət jürisinin ilkin yerlərinin ən azı üçdə ikisinin Lehinə səsi ilə dayandıra bilər. Dayandırma cari redaksiyaya, kod heşinə və sıfırdan fərqli insident daycestinə bağlanır və ən çoxu 3,600 blok davam edir. O, yalnız çağırışları və triggerlərin icrasını dayandıra bilər: onu uzatmaq, onunla kodu, sahibliyi və ya verilmiş səlahiyyəti dəyişmək olmaz. Çağırışlar və uyğun trigger icraları tətbiq hündürlüyündən bitmə hündürlüyünə qədər bloklanır; bitmə hündürlüyü buraya daxil deyil. Müddət bitdikdə icra avtomatik bərpa olunur, lakin dayandırma qeydi silinmir. Qeyd təmizlənməzdən əvvəl sertifikatlaşdırılmış `CompleteEmergencyHoldRetrospective` əməliyyatı dayandırmanın dəqiq ID-lərini və daycestini, həmçinin sıfırdan fərqli nəticə kökünü bağlamalıdır; bu retrospektiv baxış tamamlanana qədər başqa dayandırma tətbiq edilə bilməz.

Tətbiq API-si aktivləşdirilibsə, autentifikasiya olunmuş müştəri saxlanılan vəziyyəti `GET /v1/gov/contracts/{contract_address}` ilə oxuya bilər. Onun `found` sahəsi ünvanda hazırda aktiv kod olduğunu yox, həyat dövrü qeydinin mövcud olduğunu bildirir.

## İstismar tövsiyələri {#operational-guidance}

- Müqavilələri deterministik saxlayın. Müqavilənin davranışı lokal sistem saatından, serverin fayl sisteminin vəziyyətindən, şəbəkə çağırışlarından və ya qovşağa xas digər lokal girişlərdən asılı olmamalıdır.
- Məzmunu yığcam saxlayın. Böyük baytkod tranzaksiyanın ölçüsünü və blokun yayılma xərcini artırır.
- Reyestrin sadə dəyişiklikləri üçün tipləşdirilmiş təlimatlara üstünlük verin. Onların auditi daha asan, icrası isə daha ucuzdur.
- Müqavilə sahibliyinə və hook funksiyalarının icazələrinə yüksək riskli əməliyyat nəzarəti kimi yanaşın. Sahib müqavilənin kodunu əvəz edə bilər.

Həmçinin bax:

- [Smart müqavilənin yığılması və yerləşdirilməsi](/az/cookbook/smart-contracts.md)
- [Təlimatlar](/az/blockchain/instructions.md)
- [Triggerlər](/az/blockchain/triggers.md)
- [İcazələr](/az/blockchain/permissions.md)
- [Məlumat modelinin sxemi](/az/reference/data-model-schema.md)
