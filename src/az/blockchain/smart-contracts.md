---
translation_locale: az
translation_source: /blockchain/smart-contracts.md
translation_source_hash: 8e9ef953467e1566f5fdac4714aabcea1189a3caebda11ed2f5104fcba53cbe1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Ağıllı Müqavilələr {#smart-contracts}

Iroha əməliyyatları `Executable` yükləri icra edir. Mövcud məlumat modeli dəstəkləyir:

- `Executable::Instructions`: Iroha Təlimat əməliyyatlarının sifarişli dəsti
- `Executable::ContractCall`: yerləşdirilmiş müqavilə nümunəsinə istinadla texniki çağırış
- `Executable::Ivm`: Iroha VM baytkod
- `Executable::IvmProved`: Iroha VM öncə hesablanmış təlimat örtüyü və sübut kriptoqrafik öhdəlik dəyərləri ilə baytkod

Kotodama Iroha-ün yüksək səviyyəli ağıllı müqavilə dilidir. Bir `.ko` mənbə faylı deterministik IVM baytkoduna tərtib olunur və ənənəvi olaraq yerləşdirmə üçün `.to` artefaktı kimi saxlanılır. Kotodama yalnız IVM-ə yönəlib. O, RISC-V və ya WebAssembly-ə yönəlmir.

Hər kompilyator diaqnostikasının sabit kodu var və bu kodlar [Kotodama diaqnostikası](/az/reference/kotodama-diagnostics.md) arayışında izah olunur.

İlk buraxılış yalnız ABI versiya 1-i dəstəkləyir. Syscall və pointer-ABI siyasəti qəbul və icra tərəfindən tətbiq olunan bir şərtsiz V1 müqaviləsidir; alternativ proqram icra mühiti rejimi yoxdur.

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

## Ağıllı Müqavilələrdən Nə Zaman İstifadə Etməli {#when-to-use-smart-contracts}

Əməliyyat birbaşa ifadə oluna biləndə adi təlimatlardan istifadə edin:

- obyektləri qeydiyyata almaq və ya qeydiyyatdan silmək
- məsələ, məhv etmək və ya əmlakı köçürmək
- metadatanı yeniləyin
- icazələri vermək və ya ləğv etmək
- triggeri icra et
- zəncirdə parametrləri təyin etmək

Əgər əməliyyatın statik təlimat ardıcıllığı kimi ifadə etmək çətin olan qablaşdırılmış məntiqə ehtiyacı varsa, ya da yerləşdirilmiş müqavilə nümunəsinə istinadla müraciət edilməlidirsə, ağıllı müqavilədən istifadə edin.

## IVM İcra edilə bilən fayllar {#ivm-executables}

`Executable::Ivm` xam IVM baytkodunu daşıyır. Nodelar həmin baytkodu zəncir üçün konfiqurasiya olunmuş proqram icra mühiti sərhədləri daxilində icra edir. Baytkodu kiçik və deterministik saxlayın; müqavilələr əməliyyat icrasının bir hissəsidir və buna görə də konsensusa təsir göstərir.

`Executable::IvmProved` sübut daşıyan axınlar üçün nəzərdə tutulub. O, daşıyır:

- IVM baytkod
- deterministik təlimat örtüyü
- icra hadisələri kriptoqrafik öhdəlik dəyəri
- qaz-siyası kriptoqrafik öhdəlik dəyəri

Sübut örtüyü icra edilmiş baytkodla bağlayır. Proqram təminatı işləmə iş axını siyasətindən asılı olaraq, yoxlayıcılar sübutu təsdiqləyə və əlavə təhlükəsizlik yoxlaması kimi icranı yenidən işlədə bilərlər.

## IVM sistem çağırışları {#ivm-syscalls}

IVM baytkodu nömrələnmiş sistem çağırışları vasitəsilə ev sahibi mühitə müraciət edir. Aşağıdakı ABI 1-ci versiyasının sistem çağırışları Iroha-nın sabitlənmiş mənbə kodundan yaradılıb.

::: details ABI 1-ci versiyasının sistem çağırışları

```generated-reference
ivm-syscalls
```

:::

## Yerinə yetirilmiş müqavilə çağırışları {#deployed-contract-calls}

`Executable::ContractCall` ünvan vasitəsilə yerləşdirilmiş kontrakt nümunəsini çağırır. Bu, kontrakt kodu ayrıca qeydiyyatdan keçdikdə və əməliyyatların hər dəfə bayt kodunu daşımaq əvəzinə ona istinadla çağırması lazım olduqda istifadə edilir.

## Müqavilə Həyat Dövrü və Sahiblik {#contract-lifecycle-and-ownership}

Hər yerləşdirilmiş ünvan, müqavilə qeyri-aktiv olduğu müddət də daxil olmaqla, `ContractLifecycleControlV1` qeydini saxlayır. Qeyd dəyişməz ilk yerləşdirmə mənşəyini, cari və gözləmədə olan sahibi, Parlamentə edilmiş istənilən geri götürülə bilən səlahiyyət həvaləsini, aktiv kod heşini, sıfırdan fərqli müqayisə-və-əvəzləmə reviziyasını və istənilən saxlanılan təcili dayandırmanı ehtiva edir. Birbaşa yerləşdirmə yerləşdirən hesabı sahib edir və onu yerləşdirmə mənşəyi kimi qeyd edir. Parlament yerləşdirməsi Parlamenti sahib edir və onun təklifçisini, təklif məzmunu ID-sini və uğurlu idarəetmə cəhdi ID-sini mənşə kimi qeyd edir.

Qorunan ad sahəsinə xam yerləşdirmə rədd edilir. Oradakı ünvanlar yalnız sertifikatlaşdırılmış Parlament yerləşdirmə yolu ilə yaradılır.

Həyat dövrü sahibi ya bir hesab, ya da Parlamentdir. Hesab sahibi `OfferContractOwnership` istifadə edir və təklifi `CancelContractOwnershipOffer` ilə geri götürə bilər. Parlament sahibi sertifikatlaşdırılmış `OfferOwnership` və `CancelOwnershipOffer` hərəkətlərindən istifadə edir. Gözləmədə olan hesab `AcceptContractOwnership` ilə qəbul edir, gözləmədə olan Parlament isə sertifikatlaşdırılmış `AcceptParliamentOwnership` vasitəsilə qəbul edir. Təklifin qəbulu Parlamentə edilmiş istənilən səlahiyyət həvaləsini ləğv edir. Hesab müqaviləyə sahib olduğu və ya açıq təklifdə gözləmədə olan sahib olduğu müddətdə qeydiyyatdan çıxarıla bilməz.

Hesab sahibi Parlamentə müqaviləni aktivləşdirməyə və ya deaktiv etməyə icazə verə, sonra isə bu səlahiyyət həvaləsini geri götürə bilər, lakin həvalə heç vaxt Parlamentə sahibliyi ötürməyə və ya həvaləni dəyişməyə imkan vermir. Parlamentə məxsus dəyişikliklər və Parlamentin qəbulu sertifikatlaşdırılmış idarəetmə effektləri vasitəsilə həyata keçirilir.

Xam `ActivateContractInstance` və `DeactivateContractInstance` təlimatlar yalnız cari hesab sahibinə mövcuddur. Onlar qeydiyyatın dəqiq `expected_revision`-ni daşımalıdır; köhnəlmiş və ya sıfır dəyişikliklər bağlanır. Xam aktivləşdirmə həyat dövrü qeydiyyatı yarada bilməz və `active_code_hash`-ü dəyişmədən əvvəl qeydiyyatdan keçmiş artefaktı, texniki manifesti və ABI-ü təsdiqləyir. Deaktivasiya aktiv kod kriptoqrafik xəşini təmizləyir, lakin sahibliyi və mənşəyi saxlayır. Hər uğurlu həyat dövrü keçidi yeniləməni irəli aparır və tam son vəziyyəti yayımlayır.

Aktivasiya həmçinin birinci mərhələdə manifestdə elan edilmiş həyat dövrü kirayəçisini mərhələləndirə bilər. Texniki manifesti `EntryPointKind::Hajimari` giriş nöqtəsi (`hajimari`/`始まり`) olan birinci aktivasiya `Hajimari`-ü mərhələləndirir. Aktiv ünvanın texniki manifestində `EntryPointKind::Kaizen` giriş nöqtəsi (`kaizen`/`改善`) olan koda yenidən bağlanması `Kaizen` mərhələlərini əhatə edir. Bağlama dərhal dəyişir, amma müqavilə hazır deyil: Hər bir `Kotoage` və `View` texniki çağırış, dəqiq mərhələli tutacaq uğur qazanana qədər rədd edilir. Tutacaq gözləyərkən başqa bir aktivləşdirmə də rədd edilir.

Hazırlanmış qarmağı eyni müqavilə ünvanında və yeni kod heşi ilə `Executable::ContractCall` vasitəsilə, məhz `hajimari` və ya `kaizen` giriş nöqtəsindən və onun manifestində elan edilmiş arqumentlərdən istifadə edərək çağırın. Çağıran həmin qarmaq üçün ünvan və selektorla məhdudlaşan `CanInvokeContractEntrypoint` icazəsinə malik olmalıdır; təkcə sahiblik çağırışa icazə vermir. Onu cari həyat dövrü hesab sahibi, məhz həmin icazənin sahibi, ağıllı müqavilə kodu meneceri və ya genezis verə bilər. Gözləmədə olan marker icra mühitinin yaratdığı deterministik `transition_id` və yeni `code_hash` ehtiva edir; `Kaizen` markeri həmçinin `previous_code_hash` ehtiva edir. Müştərilər `transition_id`-ni nə hesablayır, nə də təqdim edir. Uğurlu qarmaq markeri atomar şəkildə istehlak edir, uğursuz qarmaq isə onu sonrakı təkrar cəhd üçün gözləmədə saxlayır.

Təcili səviyyəli Parlament təklifi cari reviziyanı, kod heşini və sıfırdan fərqli insident xülasəsini bağladıqda ən çox 3,600 blok müddətinə dayandırma tətbiq edə bilər. Onun Siyasət Münsiflər Heyəti sertifikatı ilkin yerlərin ən azı üçdə ikisindən lehinə səslər tələb edir. Dayandırma kodu, sahibliyi və ya səlahiyyət həvaləsini dəyişmir. Birbaşa və tətikləyici əsaslı çağırışlar tətbiq hündürlüyündən bitmə hündürlüyünədək, sonuncu daxil olmamaqla, bloklanır. Müddətin bitməsi icranı bərpa edir, lakin dayandırmanı silmir. Qeyd təmizlənməzdən əvvəl sertifikatlaşdırılmış `CompleteEmergencyHoldRetrospective` hərəkəti sonradan dəqiq dayandırma ID-lərini və xülasəni, həmçinin sıfırdan fərqli nəticələr kökünü bağlamalıdır; həmin retrospektiv tamamlanmamış qaldıqca başqa dayandırma tətbiq edilə bilməz.

Tətbiq API aktiv olduqda, saxlanılmış vəziyyəti `GET /v1/gov/contracts/{contract_address}` ilə oxuyun. Onun `found` sahəsi bir həyat dövrü qeydinin mövcud olduğunu göstərir, cari ünvanın aktiv kodu olduğu anlamına gəlmir.

## Əməliyyat Təlimatı {#operational-guidance}

- Müqavilələri deterministik saxlayın. Müqavilənin davranışı lokal sistem saatı zamanı, host fayl sistemi vəziyyəti, şəbəkə sorğuları və ya digər həmkar-lokal məlumatlardan asılı olmamalıdır.
- Yükləri kompakt saxlayın. Böyük baytkod əməliyyatın ölçüsünü və blok ötürmə xərclərini artırır.
- Sadə blokçeyn dəftəri dəyişiklikləri üçün yazılı təlimatları üstün tutun. Onları yoxlamaq daha asandır və icrası daha ucuzdur.
- Müqavilə yeniləməsi və qeydiyyat icazələrini yüksək riskli əməliyyat nəzarətləri kimi qiymətləndirin.

Bax həmçinin:

- [Təlimatlar](/az/blockchain/instructions.md)
- [Səbəblər](/az/blockchain/triggers.md)
- [İcazələr](/az/blockchain/permissions.md)
- [Məlumat modeli sxemi](/az/reference/data-model-schema.md)
