---
translation_locale: az
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Kotodama dil turu {#kotodama-language-tour}

Kotodama `.ko` mənbə kodunu Iroha Virtual Maşını (IVM) üçün `.to` bayt koduna kompilyasiya edir. `seiyaku` adlandırılmış ictimai giriş nöqtələri, davamlı vəziyyəti və açıq giriş qaydaları olan yerləşdirilmiş müqavilədir. `module` paketin ixrac edə biləcəyi təkrar istifadə edilə bilən mənbə elanlarını ehtiva edir.

Ayrı-ayrı mənbə vahidləri üçün `koto` kompilyatorundan, `Musubi.toml`, asılılıqlar və bir neçə hədəfi olan layihələr üçün isə [Musubi](./musubi.md) alətindən istifadə edin. Kompilyatoru, SDK-nı və qovşağı eyni mənbə reviziyasından qurun ki, onların ABI V1 və qaz qaydaları uyğun gəlsin. Iroha iş nüsxəsində kompilyatoru `cargo run -p kotodama_toolchain --bin koto --` kimi işə salın və ya aşağıdakı əmrlərin nəzərdə tutduğu kimi qurulmuş `koto` binar faylını `PATH` daxilinə yerləşdirin.

## Tam müqavilə {#a-complete-contract}

Bunu `counter.ko` kimi saxlayın:

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

Yoxlayın, formatlaşdırın, kompilyasiya edin və onun ictimai interfeysini nəzərdən keçirin:

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

Standart quruluş profili `dev`-dir və çıxışlar `target/kotodama/dev` altına yazılır: `counter.to`, `counter.manifest.json` və mənbə xəritəsini ehtiva edən heşlə açarlanmış müşayiətedici fayllar. `.to` artefaktı qovşağın qəbul etdiyi interfeysi bağlayır. Onun manifesti və mənbə xəritəsi alətlərə məhz həmin artefakta qarşı çağırışları kodlaşdırmağa və xətaları izah etməyə imkan verir.

Yerləşdirilmiş nüsxə onun `hajimari` qarmağı tamamlanana qədər gözləmədə qalır; qarmağı işə salan hesaba bunun üçün yerləşdirilmiş müqavilənin ünvanı və qarmağın dəqiq selektoru ilə məhdudlaşan [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) icazəsi lazımdır. Nüsxənin cari hesab sahibi `increment` çağıra bilən hesablara yerləşdirilmiş ünvan üçün `Increment` icazəsini `CanUseContractPermission` kimi verə bilər. Məhz bu icazəyə malik olan hesab da onu başqa hesaba verə bilər. `current` funksiyasını hər kəs çağıra bilər, çünki onun elanında açıq şəkildə `authorize(anyone)` göstərilib. Bir yerləşdirilmiş ünvan üçün verilən icazə başqa ünvanı açmır, hətta hər ikisi eyni bayt kodu işlətsə belə.

## Brend açar sözləri {#the-branded-keywords}

Hər romaji və kanji cütü bir açar sözdür. Yazılışları sərbəst qarışdırın; formatlaşdırma yazdığınız yazılışı saxlayır.

| Romaji | Kanji | Müqavilədəki mənası |
| ---------- | -------- | ------------------------------- |
|`seiyaku` |`誓約` |Müqavilə bəyanatı |
|`kotoage` |`言挙げ` |İctimai mutasiya giriş nöqtəsi |
| `hajimari` | `始まり` | İlkin aktivləşdirmə qarmağı |
| `kaizen` | `改善` | Əvəzedici kodun miqrasiya qarmağı |

İctimai oxuma üçün `view fn`, özəl köməkçi funksiya üçün isə `fn` istifadə edin. Baxışın təmizliyi köməkçi funksiya çağırışları vasitəsilə də yoxlanılır. Həyat dövrü qarmaqları icra mühitinin idarə etdiyi avtorizasiyadan istifadə edir və mənbə kodunda `authorize` bəndi yoxdur.

Redaktor hər iki yazılışı izah edir. Terminal eyni lüğəti təqdim edir:

```sh
koto explain kotoage
koto explain 言挙げ
```

## Elanlar və çağırışlar {#declarations-and-calls}

Elanlarda tip əvvəl yazılır: `int amount`. Çağırışlar arqumenti onun elan edilmiş parametr etiketi ilə adlandırır: `amount: 30`. Özəl funksiya çağırışları mövqe arqumentlərini də qəbul edir; başqa müqaviləyə çağırışlar isə bütün etiketləri tələb edir. Avtorizasiya bəndi qaytarma tipindən əvvəl gəlir, məsələn, `authorize(anyone) -> int`.

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` dəyişməz bağlama yaradır; `var` mənimsətməyə icazə verir. Vəziyyətdən oxunan lokal qeydin yenilənməsi onu avtomatik saxlamır. Yenilənmiş qeydi öz skalyar vəziyyət yuvasına və ya `StateMap` elementinə geri yazın.

Yoxlanılan tam ədədlər üçün `int`, işarəli onluq dəyərlər üçün `decimal`, mənfi olmayan miqdarlar üçün isə `quantity` istifadə edin. Arifmetika heç vaxt səssizcə dövri daşmaya və ya sürüşən nöqtəyə keçmir. `int` bölməsi nəticəni sıfıra doğru kəsir. Dəqiq nəticəsi təmsil edilə bilməyən `decimal` və ya `quantity` bölməsi tipli ədədi xəta ilə dayanır; yuvarlaqlaşdırma tətbiq qaydasının bir hissəsi olduqda açıq yuvarlaqlaşdırma əməliyyatından istifadə edin. JSON API sərhədlərində bu ədədi dəyərlər onluq sətirlərdir.

## Nominal sadalamalar {#nominal-enums}

Sonlu tətbiq dəyəri üçün adi `enum` istifadə edin. Hər variantın açıq, sıfırdan fərqli kodu var; elan sırası onun identikliyini müəyyən etmir. Uyğunlaşdırma ifadəsi hər variantı dəqiq bir dəfə əhatə etməlidir.

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

Fərqli elanlardan olan tiplər, variant adları və kodları uyğun gəlsə belə, fərqli qalır. Sadalama dəyərləri qeydlərdə, opsional dəyərlərdə, nəticələrdə, məhdud siyahılarda və saxlanılan vəziyyətdə ola bilər. JSON çağırışları dəqiq variant adından istifadə edir, məsələn, `{"status":"Paused"}`, və ədədi kodu və ya tam adlı mənbə ifadəsini rədd edir. İmzalanmış manifest adi sadalamaları `enum_types` daxilində qeyd edir; tətbiq xətalarının öz kataloqu var.

## Çatışmayan dəyərlər və tətbiq xətaları {#missing-values-and-application-errors}

`Option<T>` yoxluğu açıq göstərir. `StateMap.get(key)` opsional dəyər qaytarır; tətbiq qaydasına uyğun olaraq uyğunlaşdırma, açıq standart dəyər və ya `.expect(Error::Variant)` istifadə edin. `Option::none` mövcud vahid dəyərindən fərqlidir. `.unwrap_or(value)` üçün standart arqument dərhal hesablanır; `.expect(error)` isə öz xəta ifadəsini yalnız uğursuzluq zamanı hesablayır.

`error enum` açıq, sıfırdan fərqli kodlarla nominal tətbiq uğursuzluqlarını elan edir. Şərt yanlışdırsa, `require(condition, Error::Variant)` icranı dayandırır. Rədd etmə dəqiq xəta tipini və variantını müəyyən edir. `Result<T, E>` giriş nöqtəsinə bərpa edilə bilən tətbiq xətası qaytarmağa imkan verir. Onun xəta yükü istənilən dəstəklənən dəyər tipi, o cümlədən adi sadalama ola bilər. `require` və ya `.expect` ilə rədd etmə yaratmaq üçün `error enum` variantı tələb olunur.

İctimai mutasiyadan xarici `Result::err` qaytarılması həmin çağırışın vəziyyətini və növbəyə qoyulmuş effektlərini, o cümlədən uğurlu iç-içə çağırışları geri qaytarır. Xəta dəyəri, istehlak edilmiş qaz və oxuma asılılıqları qalır. Başqa qaytarılmış dəyərin daxilindəki `Result` adi məlumatdır. Özəl köməkçi funksiyalar adi dəyər semantikasını saxlayır.

## Səlahiyyət və saxlanma {#authority-and-custody}

Giriş nöqtəsi icazəsi giriş nöqtəsini kimin çağıra biləcəyini idarə edir. Reyestr əməliyyatları həmçinin icra olunan müqavilə subyekti üzrə öz icazələrini yoxlayır. `Increment` icazəsinin verilməsi vəsait köçürməyə və ya başqasının metadatasını dəyişməyə icazə vermir.

`context::authority()` bilavasitə çağıranı müəyyən edir. İç-içə müqavilə çağırışında bu, çağıran müqavilənin subyektidir. Cari müqavilənin öz subyekti üçün `context::seiyaku_subject()` istifadə edin. İcra mühiti artıq aktiv olan müqavilə ünvanına çağırışları, o cümlədən baxışları rədd edir və iç-içəliyi 32 çağırışla məhdudlaşdırır.

Tətbiq rolları üçün elan edilmiş nüsxə icazələrindən istifadə edin. Açıq `import permission` tətbiqə lazım olduqda ortaq zəncir icazəsini bağlayır; ixtiyari sətir avtorizasiya siyasəti deyil.

## Tipli müqavilə çağırışları və hadisələr {#typed-contract-calls-and-events}

Çağırmaq istədiyiniz müqavilənin tam `.to` artefaktını idxal edin. İdxal yolu mənbə faylına nisbətəndir və paketə məxsus mənbə inventarında qalır. Məsələn, `pool.to` mənbənin yanında saxlanıldıqda çağıran `seiyaku` daxilində `import seiyaku "pool.to" as Pool;` elan edin. Dəyişdirici funksiya daxilində ünvanı bağlayın və idxal edilmiş metodu çağırın:

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

Kompilyator metod adlarını, etiketləri, arqument tiplərini və qaytarma tiplərini həmin qəbul edilmiş artefakta qarşı yoxlayır. İcra zamanı ünvan eyni kod heşinə və giriş nöqtəsinə uyğun gəlməlidir. Buna görə çağırılanın kodunun əvəz edilməsi çağıranların onun yeni artefaktına qarşı yenidən qurulmasını tələb edir. İstinad qeyri-şəffafdır; tipsiz selektor və ya JSON yükü əvəzinə onun qəbul edilmiş metodlarından istifadə edin.

Baxış başqa baxışı çağıra bilər. Dəyişdirici giriş nöqtəsi baxışı və ya mutasiyanı çağıra bilər. Hər iç-içə çağırış çağırılanın həyat dövrü və icazə qaydalarını tətbiq edir. İstifadəçi tipləri sərhəddən keçərkən tam nominal identikliyini saxlayır. `Pool`-un özünün elan etdiyi ictimai tip üçün `Pool::Receipt`, onun `Data` modulunun elan etdiyi birmənalı ictimai tip üçün isə `Pool::Data::Receipt` istifadə edin. Toqquşan asılılıq versiyaları üçün dəqiq identikliyi açıq şəkildə bağlayın:

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

Yuxarıdakı sayğac `Incremented` elan edir və uğurlu yeniləmədən sonra onu yayır. İmzalanmış interfeys hadisə sxemini sabitləyir. Hər təsdiqlənmiş yayım müqavilə ünvanını, kod heşini, giriş nöqtəsini, çağıranı və sxemə bağlı yükü yayım sırası ilə qeyd edir. Uğursuz və ya geri qaytarılmış çağırış öz yayımlarının heç birini dərc etmir.

## Müqaviləni sınayın {#test-the-contract}

Bunu `counter.ko` faylının yanında `counter.test.ko` kimi saxlayın:

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

Test arqumentləri adi tipli dəyərlərdir: `step: 3` tam ədəddir, kursor və ya nominal qeyd isə çağırış boyunca öz tipini saxlayır. Kompilyator testləri icra etməzdən əvvəl çatışmayan, artıq, səhv tipli və ya səhv yazılmış arqumentləri rədd edir. Test modulundakı özəl köməkçi funksiyalar da `test::` daxili funksiyalarını çağıra bilər, buna görə hazırlıq ortaq istifadə oluna bilər; müqavilənin öz köməkçiləri isə bunu edə bilməz.

Hər test öz sınaq resursundan başlayır. `actor("owner")` test hesabını onun ləqəbindən və seçilmiş zəncir diskriminantından deterministik şəkildə törədir. Bu hesablar lokal test məlumatlarıdır. Aktivləşdirmə açıqdır: `hajimari` tamamlanmazdan əvvəlki adi çağırışlar həyat dövrü rəddini bildirir. Test hesabatları qaz və dövr saylarını, həmçinin mənbə yerlərini əhatə edir. Uğursuz `test::assert_eq` göstərilə bildikdə faktiki və gözlənilən dəyərləri də bildirir. İzlər dəyişmiş registrləri və ifadə yerlərini, o cümlədən daxiletmədən sonra köməkçi funksiyaların mənşəyini göstərir.

Sınaq resursunun idarəetmə əməliyyatları bunlardır:

|Fəaliyyət |Məqsəd|
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
|`actor(alias[, account[, seed]])` |Deterministik və ya açıq şəkildə müəyyən edilmiş test aktyorunu qeyd edin. |
| `caller(account)` | İlkin çağıranı seçin; aktyor ləqəbi də qəbul edilir. |
| `register_account(account)` | Kanonik hesab identikliyini əvvəlcədən əlavə edin. |
| `register_account_alias(alias, account[, dataspace])` | Ləqəbi hesaba bağlayın, lazım olduqda onun sınaq resursu hesabını yaradın. |
| `register_domain(domain)` | Domeni əvvəlcədən əlavə edin. |
| `register_asset_definition(asset_definition[, mintability])` | Aktiv tərifini əvvəlcədən əlavə edin. |
| `set_balance(account, asset_definition, amount)` | Sınaq resursunda hesabı maliyyələşdirin. |
| `set_account_metadata(account, key, value)` | Hesab metadatasını əvvəlcədən əlavə edin. |
| `grant_permission([account,] permission)` | Hesaba və ya ilkin çağırana reyestr icazəsi verin. |
| `grant_seiyaku_permission(account, permission)` | Hədəf nüsxənin elan edilmiş bir icazəsini verin. |
| `grant_seiyaku_lifecycle_permission(account, hook)` | Elan edilmiş bir həyat dövrü qarmağına giriş verin. |
| `grant_seiyaku_effect_permission(permission)` | Hədəf müqavilə subyektinə reyestr icazəsi verin. |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | Hədəf subyektə həmin aktiv balansını köçürməyə icazə verin; qlobal balans üçün `dataspace` arqumentini yazmayın. |
| `state_set(path, value)` | Hədəf nüsxənin altında bir kodlaşdırılmış davamlı dəyəri əvvəlcədən əlavə edin. |
| `upgrade_from("previous.to")` | Əvvəlcədən əlavə edilmiş əvvəlki vəziyyəti yoxlayın və cari hədəfi əvəzedici kod kimi hazırlayın. |
| `vrf_epoch_seed(epoch, seed)` | Bir dəqiq epoxanın 32 baytlıq VRF toxumunu təyin edin; toxum təyin edilməmiş epoxalar mövcud olmur. |
| `public_input(name, value)` | Kodlaşdırılmış ictimai giriş zərfini təqdim edin. |

Miqrasiya testi üçün `upgrade_from`-dan əvvəl köhnə skalyar dəyərləri əvvəlcədən əlavə edin və əvvəlki tam artefaktı testin mənbə inventarına daxil edin. Sonra əvəzedici kod üzərində `kaizen` çağırın. Uyğunsuz saxlanılan sxemlər rədd edilir; uğursuz miqrasiyalar gözləmədə olan keçidi saxlayır və öz effektlərini geri qaytarır, buna görə test düzəldilmiş təkrar cəhdi yoxlaya bilər.

## Davamlı dəyişikliklər və diaqnostika {#durable-changes-and-diagnostics}

Kodun əvəz edilməsi saxlanılan vəziyyəti qoruyur. Yeniləmə yoxlaması silinmiş və ya tipi dəyişdirilmiş saxlanılan sahələri rədd edir. Yeni əlavə edilmiş xəritələr boş başlayır; yeni əlavə edilmiş skalyar vəziyyət miqrasiya tamamlanmazdan əvvəl `kaizen` və etibarlı inisializasiya edilmiş dəyər tələb edir. Uğursuz miqrasiya keçidi təkrar cəhd üçün gözləmədə saxlayır. Yerləşdirmədən əvvəl əvəzedicini əvvəlki tam artefakta qarşı yoxlayın:

```sh
koto build --upgrade-from previous.to counter.ko
```

Kompilyator diaqnostika kodunu onun mənbə diapazonu ilə və mövcud olduqda düzəlişlə birlikdə bildirir. İzah üçün `koto explain CODE` istifadə edin. LSP diaqnostikası, komanda sətri yoxlamaları və test kompilyasiyası eyni kompilyatordan istifadə edir.

İcra zamanı nasazlıqları qapalı nasazlıq növünü, kod heşini, giriş nöqtəsi identikliyini və icra mövqeyini daşıyır. Uyğun mənbə xəritəsi təlimat sürüşməsini mənbə koduna uyğunlaşdırır. İç-içə uğursuzluqlar mənşə müqaviləsinin yerini saxlayır. Nominal tətbiq rəddləri VM nasazlıqlarından ayrı qalır.

Normativ istinad sabitlənmiş [Kotodama V1 dil spesifikasiyasıdır](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md); `koto --help` və `koto <command> --help` bütün seçimləri sadalayır. [Musubi paketləri](./musubi.md), [determinizm və təsadüfilik dərsliyi](./randomness.md) və [ağıllı müqavilənin həyat dövrü](../../blockchain/smart-contracts.md) ilə davam edin.
