---
translation_locale: az
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 6dd64043891b0b87953a5b5eb7e1e6bd73bc99a56ffd23de645480b8069d5f6a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# Musubi Kotodama paketləri {#musubi-kotodama-packages}

Musubi, Iroha-nın smart müqavilə dili olan Kotodama üçün paket meneceri və müqavilə alətidir. O, müqaviləni kompüterinizdə yaradır, kompilyasiya edir və sınaqdan keçirir, şəbəkəyə yerləşdirir və çağırır.

Musubi ortaq kitabxanaları da idarə edir. O, zəncirdəki asılılıqların dəqiq qrafını müəyyən edir, SoraFS mənbə arxivlərini autentifikasiya edir, kanonik CAR arxivləri qurur və Iroha vasitəsilə dəyişməz buraxılışlar dərc edir.

Musubi-dən bunlar üçün istifadə edin:

- Kotodama müqaviləsini yaratmaq, sınaqdan keçirmək, yerləşdirmək və çağırmaq
- kompilyasiya edilmiş müqavilə üçün tipli TypeScript, Swift və ya Kotlin müştəriləri yaratmaq
- təkrar istifadə edilə bilən Kotodama kitabxanalarını dərc etmək
- dəqiq tranzitiv asılılıq qrafını `Musubi.lock` faylında bərkitmək
- asılılığın mənbə kodunu SoraFS arxivlərinin yekunlaşmış kommitmentlərindən yenidən qurmaq
- bir paketi və ya çoxpaketli iş sahəsini yığmaq və sınaqdan keçirmək
- zəncirdəki paket reyestri vasitəsilə paketlərə baxmaq, onları dərc etmək, geri çəkmək (yank), saxlamaq və ya onlara ləqəb vermək

## Musubi-nin quraşdırılması {#install-musubi}

Əmri Iroha repozitoriyasının kök qovluğundan yığın:

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## Müqavilənin yaradılması və sınaqdan keçirilməsi {#create-and-test-a-contract}

`musubi new` artıq işləyən paket yaradır: sayğac müqaviləsi, dörd test, README və `.gitignore`.

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` xətaları tapır, `test` testləri kompüterinizdəki Iroha virtual maşınında icra edir, `build` isə baytkodu `target/kotodama/local/counter/dev/counter.to` faylına yazır. Bu əmrlərin heç birinə şəbəkə və ya pulqabı lazım deyil.

`Counter` seiyaku tam ədədli sayğaca, `hajimari` aktivləşdirmə qarmağına, elan edilmiş `Increment` icazəsi ilə qorunan `increment` giriş nöqtəsinə və ictimai `current` baxış funksiyasına malikdir. Dörd test aktivləşdirməni, uğurlu yeniləmələri, nominal müqavilə xətasını və icazəsiz çağıranın rədd edilməsini əhatə edir. Onların sınaq resursu nüsxə icazəsini və həyat dövrü icazəsini açıq şəkildə verir, buna görə lokal testlərə pul kisəsi, reyestr və ya işləyən şəbəkə lazım deyil.

Bir testi icra etmək üçün `musubi test --filter owner_raises_the_count --exact` əmrindən istifadə edin. Artıq mövcud olan qovluqda paket yaratmaq üçün `musubi init` əmrindən istifadə edin.

## Yoxlama, test və təhlil {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

İş sahəsində `--workspace` bütün üzvləri, `-p namespace/package` isə bir paketi seçir. `--manifest-path PATH` üst kataloqlarda axtarış əvəzinə açıq manifesti göstərir. `--format json` bir versiyalı sənəd yazır; `--format sarif` `check`, `build` və `test` əmrlərinə aiddir və eyni Kotodama diaqnostikasını daşıyır.

Kotodama lint yoxlamaları standart olaraq xəbərdarlıq verir. `[lints]` cədvəli hər lint adı üçün səviyyə təyin edir:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

Öz cədvəli olmayan paket iş sahəsi kökünün cədvəlindən istifadə edir. `musubi check`, `build` və `test` bir işə salma üçün `--deny-warnings` qəbul edir. `koto explain --list` diaqnostika kodlarını və lint yoxlamalarını sadalayır, `koto explain K5013` isə onlardan birini izah edir; həmçinin [Kotodama diaqnostikasına](/az/reference/kotodama-diagnostics.md) baxın.

Lokal `check`, `build` və `test` standart olaraq `753` hesab ünvanı zəncir diskriminantından istifadə edir. İş sahəsinin şəbəkə bağlaması, `--network taira` kimi daxili profil, `--config` ilə verilən müştəri konfiqurasiyası və ya açıq `--chain-discriminant` başqa dəyər seçə bilər. `--zk` seçilmiş müqavilələr və testlər üçün Kotodama ZK imkanlarını aktivləşdirir; redaktor serveri eyni seçimi qəbul edir.

Açıq giriş nöqtələri `crypto::private_input`-a çata bilən müqavilə xam gizli şahid məlumatlarını təmin edən sübut generatoru və ya lokal test hostu tələb edir. Quruluşlar təsirlənən giriş nöqtələri ilə birlikdə `W_PROVER_PRIVATE_INPUT` bildirir və Musubi artefaktı yerləşdirməkdən imtina edir, çünki istehsal konsensus hostları həmin şahid məlumatlarını təmin edə bilməz. Təkcə `--zk` bunu yaratmır. Sübutları konsensus hostundan kənarda yaradın və ictimai sübutları yoxlayan müqavilə yerləşdirin. Deterministik son tarixlər, ictimai epoxa toxumları və tam öhdəlik nümunəsi üçün [Determinizm və təsadüfilik](/az/guide/tutorials/randomness.md) bölməsinə baxın.

## Müştəri kodunun yaradılması {#generate-client-code}

`musubi bindgen` kompilyasiya edilmiş müqaviləni oxuyur və tətbiq üçün tipləşdirilmiş sorğu qurucuları və nəticə dekoderləri yazır:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

Hər faylı uyğun Iroha SDK ilə istifadə edin. Yaratma artefaktı yoxlayır və onun autentifikasiya olunmuş arqument və qaytarma sxemlərini oxuyur; ayrıca manifest qəbul edilmir. Fərqli paketlərdən olan nominal tiplər fərqli qalır. Hər yaradılmış qurucu dəqiq kod heşini, giriş nöqtəsini və sxemləri daşıyır və yoxlanılmış nəticə dekoderi ilə fərqli baxış, çağırış, aktivləşdirmə (`hajimari`) və ya yeniləmə (`kaizen`) sorğu tipini qaytarır.

Qurucular imzalamır, ödəniş seçmir və yerləşdirmə ünvanı seçmir. Uyğun SDK əməliyyatını seçin və hədəfin aktiv kod heşinin yaradılmış müştəriyə uyğun gəldiyini yoxlayın. Kotodama `int`, onluq və miqdar dəyərləri SDKs-in itkisiz ədədi tiplərindən istifadə edir; onları sürüşən nöqtəli ədədlərə çevirməyin. TypeScript JSON nəqliyyatı `DataSpaceId` dəyərini yalnız JavaScript-in təhlükəsiz tam ədəd diapazonunda qəbul edir, Swift və Kotlin isə tam işarəsiz 64 bitlik diapazonu saxlayır.

## Mənbə kitabxanalarını yenidən istifadə edin {#reuse-source-libraries}

Müqavilə layihəsinin yanında açıq ictimai interfeysə malik kitabxana yaradın:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

Kitabxana manifesti aşağıdakıları ehtiva edir:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

`arithmetic/src/lib.ko` faylında yaradılmış TODO funksiyasını əvəz edin:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

Kitabxana `module`-dur. O, funksiyaları, sabitləri, strukturları, sadalama tiplərini və xəta sadalamalarını ixrac edə bilər; digər elanlar özəl qalır. Modul və paket identiklikləri nominal tip identikliyinin bir hissəsi olaraq qalır. Davamlı vəziyyət və həyat dövrü qarmaqları `seiyaku` müqavilə hədəfinə aiddir.

Müqavilə layihəsinə qayıdın və lokal asılılığı əlavə edin:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

Yol asılılıqları bir iş sahəsi kökünün altında qalmalıdır. İki müstəqil qonşu paket üçün `--create-workspace` hər ikisini üzv kimi sadalayan ana `Musubi.toml` yazır. O, artıq şəbəkə bağlamaları, yerləşdirmə və ya çağırış jurnalları, yaxud dərc vəziyyəti olan paketləri rədd edir və iş sahəsinin artıq oxumadığı istənilən üzv `Musubi.lock` faylını sadalayır ki, onu silə biləsiniz. İş sahəsi artıq mövcuddursa, hər iki paketi onun `members` siyahısına əlavə edin və `--create-workspace` istifadə etməyin.

Asılılıq ləqəbi ixrac edilmiş adları müqavilə üçün əlçatan edir, buna görə onun mənbə kodu `arithmetic::twice(3)` çağıra bilər. İxrac edilməmiş ada çağırış rədd edilir. Reyestr asılılıqları [Yerli İş Axını](#local-workflow) bölməsində olduğu kimi kanonik paket selektorundan və versiya tələbindən istifadə edir.

Kompilyasiya edilmiş interfeys idxalı, `import seiyaku "./interfaces/pool.to" as Pool;`, idxal edən paketdən tam `.to` artefaktını oxuyur. Musubi həmin dəqiq baytları paketin mənbə inventarına və öhdəliyinə daxil edir; ayrıca JSON manifesti artefaktı əvəz etmir. [Dil turu](/az/guide/tutorials/kotodama.md#typed-contract-calls-and-events) idxal edilmiş interfeyslər vasitəsilə tipli çağırışları göstərir.

## Müqavilənin yerləşdirilməsi və çağırılması {#deploy-and-call-a-contract}

Bu addımlar `../localnet` qovluğundakı [lokal şəbəkədən](/az/guide/tutorials/index.md#prepare-a-local-network) istifadə edir. Əvvəlcə Musubi-yə pulqabı verin və müqavilənin adı üçün domen alın:

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi pulqabılarını layihənizdən kənardakı özəl qovluqda saxlayır. İctimai test şəbəkəsi üçün bunun əvəzinə `musubi wallet create` və `musubi wallet fund` əmrlərindən istifadə edin: onlar Taira şəbəkəsində hesab yaradır və onu faucet xidmətindən maliyyələşdirir.

Paketi şəbəkəyə bağlayın və müqaviləyə zəncirdə ad verin. Sonra onu yerləşdirin:

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` əmri `Musubi.networks.toml` faylını yazır. Orada şəbəkə ID-si və pulqabı konfiqurasiyasının yolu saxlanılır, açar isə heç vaxt saxlanılmır.

`deploy` müqaviləni `production` profili ilə yenidən yığır, komissiyaları göstərir, tranzaksiyaları göndərir və onlar `Applied` olana qədər gözləyir. Sayğac müqaviləsi ilkin vəziyyətini təyin edən `hajimari` hook funksiyasını elan edir. Həmin funksiya icra olunana qədər müqavilə bütün digər çağırışları rədd edir. `--activate` onu yerləşdirmədən sonra icra edir.

`--max-fee` hook funksiyası üçün ödəməyə razı olduğunuz ən böyük məbləğdir və `--max-fee-asset` seçiminin göstərdiyi aktivlə ifadə olunur. Yuxarıdakı ID yaradılmış lokal şəbəkədəki XOR aktivinə aiddir. Müqavilə çağırışı əvvəlcə bütün gas limiti üçün komissiyanı rezerv edir (orada təxminən 75 XOR), sonra isə yalnız istifadə etdiyi gas üçün ödəyir; bu müqavilə üçün həmin məbləğ 1 XOR-dan azdır.

Sayğacı yalnız onun `Increment` icazəsinə malik olanlar dəyişə bilər. `deploy` əmrinin göstərdiyi müqavilə ünvanı ilə bu faylı `increment.json` adı ilə saxlayın:

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

`payload` dəyərini boşluqsuz bir sətirdə saxlayın. CLI onu yalnız [kanonik JSON](/az/blockchain/metadata.md#json-input-for-the-cli) kimi qəbul edir.

Hesabınıza icazə verin, müqaviləni çağırın və nəticəni oxuyun:

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

`int` arqumentlərini `"1"` kimi onluq sətirlərlə yazın. `call` imzalamazdan əvvəl çağırışı simulyasiya edir və simulyasiya uğursuz olduqda dayanır. `view` vəziyyəti oxuyur və heç bir xərc tələb etmir.

Çağıran icazələri və müqavilənin öz effekt icazələri ayrıdır. Çağırana elan edilmiş icazənin verilməsi müqavilə hesabına reyestr əməliyyatlarını yerinə yetirməyə imkan vermir; həmin effektlər müqavilənin özünə məxsus icazələr tələb edir.

### Yarımçıq qalmış yerləşdirmənin bərpası {#recover-an-interrupted-deployment}

`deploy` və `call` imzalanmış tranzaksiyaları göndərməzdən əvvəl onları `target/` qovluğundakı jurnalda saxlayır. Əmr dayanarsa, həmin jurnalın yolu ilə davam edin:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Bundan sonra Musubi eyni tranzaksiyaları izləyir; yenilərini imzalamır. `--prepare` göndərmədən jurnal yaradır, `--cancel <JOURNAL>` isə heç vaxt göndərilməmiş planı ləğv edir.

## Şəbəkəni bağlayın və yerləşdirin {#bind-a-network-and-deploy}

Müştəri konfiqurasiyası layihədən kənarda saxlanılan maliyyələşdirilmiş hesabdan və onun idarə edə biləcəyi ləqəbdən istifadə edin. İcraçı [Ağıllı müqavilə yaradın və yerləşdirin](/az/cookbook/smart-contracts.md#troubleshooting) bölməsində təsvir edildiyi kimi, məhz həmin ləqəb və ya onun ana əhatəsi üçün `CanManageAccountAlias` tələb edir. Şəbəkəni və müqavilə hədəfinin ləqəbini bağlayın:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

`counter::your-domain.universal` ifadəsini sahib olduğunuz domendəki ləqəblə (`name::domain.dataspace`) əvəz edin. Bağlama şəbəkə identikliyini, ünvan profilini, ödəniş ödəyicisini, müştəri konfiqurasiyası istinadını və hədəf ləqəbini qeyd edir və iş sahəsinin standart dəyərinə çevrilir. Paket ad sahələri və yerləşdirmə ləqəbləri bir-birindən asılı olmayaraq seçilir.

Dəyişdirici çağırışlar sonlu ümumi ödəniş icazəsi tələb edir. Yuxarıdakı şəbəkə bağlaması ödəniş ödəyicisini qeyd edir, lakin ödəniş maksimumlarını qeyd etmir, buna görə ödəniş həddi bayraqlarını ötürün: `FEE_ASSET` dəyərini tutulan aktiv tərifi ID-sinə, `MAX_FEE` dəyərini isə çağırışı və istənilən həyat dövrü özünə icazə verməni əhatə edən müsbət ümumi həddə təyin edin. `musubi call` imzalamadan əvvəl cari vəziyyət üzərində simulyasiya aparır və qaz limitini simulyasiya edilmiş qazdan ehtiyatla müəyyən edir; `--gas-limit` onu açıq şəkildə təyin edir. Əvvəlcə öz həyat dövrü icazəsini verən çağırış əvvəlcədən simulyasiya edilə bilməz və `--gas-limit` verilmədikdə 1,500,000 qaz istifadə edir.

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

JSON `int` arqumentləri kanonik onluq sətirlərdir, buna görə `step` dəyəri `"1"`-dir. `--args-file PATH` eyni adlandırılmış arqument obyektini fayldan oxuyur. Konfiqurasiya edilmiş çağıranda o hələ olmadıqda, aktivləşdirmə çağırışı əvvəlcə `hajimari` üçün dəqiq `CanInvokeContractEntrypoint` özünə icazə verməni hazırlayır; çağırış iş axını heç vaxt `Increment` vermir. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` bir əmrlə yerləşdirir və aktivləşdirir. Bu şablon üçün `Increment` icazəsinin verilməsi aktivləşdirmədən sonra edilə bilər.

## Paket adları {#package-names}

Kanonik paket selektorlarının forması:

```text
namespace/package
```

Dəqiq buraxılış identifikatorları versiyanı əlavə edir:

```text
namespace/package@version
```

Ad məkanının əvvəlində `@` olmur. Ad məkanı ya `universal` kimi məlumat məkanının kökü, ya da `dex.universal` kimi domenlə dəqiqləşdirilmiş məlumat məkanıdır. Paketə sahiblik iddiası irəli sürülməzdən əvvəl reyestr həmin struktur ad məkanını bir sabit əsas məlumat məkanına bağlayır.

## Manifest və kilid faylı {#manifest-and-lockfile}

Paket ilk buraxılışın qapalı `Musubi.toml` sxemindən istifadə edir. Manifest `manifest-version = 1`, Kotodama nəşri `"1"` və IVM ABI versiyası `1` dəyərlərini elan etməlidir; alternativ manifest və ya ABI rejimi yoxdur.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

Bu nümunə kitabxanadır. Paket müqavilələri və testləri də elan edə bilər:

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Hər müqavilə hədəfi bir `.ko` mənbə faylını göstərir və bir artefakt yaradır. Test hədəfi test faylını və ya test faylları kataloqunu göstərir. Şablonun test modulu öz müqaviləsini `koto_test { target: "../contracts/counter.ko" }` ilə seçir və onun çağırışları `arguments: { step: 2 }` kimi tipli arqument qeydlərini ötürür.

`[lints]` cədvəli kompilyatorun hər lint qaydası üçün səviyyə təyin edir, məsələn, `unused-local = "deny"`. `koto explain --list` lint qaydalarını sadalayır. Bir neçə paketi birlikdə yığmaq üçün onları `Musubi.toml` faylında `members` olan `[workspace]` cədvəli yerləşən bir qovluğun altına qoyun.

Asılılıqlar dəqiq versiyalardan, karet və ya tilda tələblərindən, `1.*` kimi əvəzedici işarələrdən və `>=1.0.0,<2.0.0` kimi vergüllə ayrılmış müqayisə dəstlərindən istifadə edə bilər. Asılılıq cədvəlinin açarı əsas paket daxilində lokal idxal ləqəbidir; `package` isə həmişə paket reyestrindəki kanonik selektordur.

`Musubi.lock` qrafı genezisdən törədilmiş dəqiq `NetworkId` dəyərinə və paket reyestrinin yekunlaşmış anlıq görüntüsünə bağlayır. O, seçilmiş iş sahəsi köklərini və dəyişməz buraxılış düyünlərini, o cümlədən buraxılış, mənbə, interfeys, arxiv, ABI və dəqiq asılılıq tili kommitmentlərini qeyd edir. Həll edilmiş qraf tələb edirsə, paralel versiyalara icazə verilir.

## Taira üçün SoraFS yükləməsinin konfiqurasiyası {#configure-taira-sorafs-fetching}

Bu bölmə yalnız paketiniz paket reyestrindəki kitabxanadan asılı olduqda lazımdır.

Taira bu iş axını üçün ictimai test şəbəkəsidir. Repozitoriyadakı zəncir ID-si və cari bərkidilmiş, genezisdən törədilmiş şəbəkə kimliyi olan Taira müştəri konfiqurasiyasından başlayın, sonra aşağıdakı provayderə xas autentifikasiyalı yükləmə bağlamalarını əlavə edin. Taira-nın sıfırlanması `NetworkId` dəyərini dəyişə bilər; onu sabit zəncir UUID dəyərindən çıxarmayın, imzalanmış yerləşdirmə profilindən yeniləyin. Hesabın imzalama materialı və provayder operatorunun açarları yalnız sahibinin oxuya bildiyi, icra zamanı istifadə olunan fayllarda qalmalıdır.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Taira sıfırlandıqda şəbəkə ID-si dəyişir. Öz dəyərinizi şəbəkənin bildirdiyi dəyərlə və operatorun elanı ilə müqayisə edin:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

Taira-nın qəbul edilmiş provayderlərini ictimai test şəbəkəsinin kök ünvanından tapın:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

Provayderlər kataloqu provayderlərin kimliklərini və elan olunmuş son nöqtələrini verir. Uyğun operator avtorizasiyasını seçdiyiniz provayderdən alın. İcra mühiti həmin açardan məhdud axın tokenlərini istəmək üçün istifadə edir; tokenlər nə CLI arqumentidir, nə də kilid faylının məzmunudur.

`url` kimi Taira validatorunun bərkitmə URL ünvanından istifadə etməyin. Repozitoriyadakı validatorlarda daxili SoraFS yaddaşı söndürülüb. Onların `https://taira-validator-{1,2,3,4}.sora.org` son nöqtələri bərkitmə qeydiyyatını qəbul edir, arxiv oxunuşları isə seçdiyiniz qəbul edilmiş provayderin HTTPS mənbəyindən (origin) istifadə edir.

## Lokal iş axını {#local-workflow}

Kitabxana paketi yaradın, asılılıq əlavə edin və hər addımı yuxarıdakı bölmədəki müştəri konfiqurasiyası ilə icra edin:

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` paket reyestrinin yekunlaşmış qrafını həll edir, icazə verildikdə `Musubi.lock` faylını yeniləyir və dəyişməz lokal keşi autentifikasiya olunmuş SoraFS yerlərindən doldurur. `check`, `build`, `test` və `package` öz işlərindən əvvəl eyni qraf və keş yoxlamalarını aparır.

Kilid faylının hər hansı dəyişikliyini rədd etmək üçün `--locked` istifadə edin. `--offline` seçimindən yalnız paket reyestrinin indeksi və tələb olunan bütün arxivlər artıq keşdə olduqda istifadə edin. `--frozen` bu iki məhdudiyyəti birləşdirir. Oflayn rejimdə keşdə tapılmayan element xəta verir; Musubi heç vaxt həll edilməmiş kilid faylı yazmır.

Asılılıq mənbələri `math::add()` kimi tam adlı çağırışları deterministik daxili Kotodama adlarına yenidən yazmaqla əlaqələndirilir. İxrac edilməmiş ada asılılıq çağırışı rədd edilir. İdxal edilmiş kitabxanalar yalnız elan etdikləri ixracları təqdim edir; lokal `[[contract]]` və `[[test]]` hədəfləri açıq paket hədəfləri olaraq qalır.

## Keşin yoxlanması və bərpası {#cache-verification-and-repair}

Açıq keş əmrləri paket reyestrində kommitmenti olan dəyişməz arxivlərlə işləyir:

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` etibarlı keş qovluğunun zədələnmiş elementlərini karantinə alır və yekunlaşmış provayder dəlilləri icazə verdikdə dəqiq arxivləri yenidən yükləyir. Silinəsi elementi olan canlı təmizləmə qəsdən şübhəli halda rədd etmə prinsipi ilə işləyir; təsnif edilmiş namizədlərə baxmaq üçün `--dry-run` istifadə edin.

## Paketləmə və dərc {#packaging-and-publishing}

Arxivi yazmazdan əvvəl paketə daxil ediləcək faylların təmiz siyahısını yoxlayın, sonra kanonik paketi yığın:

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` nəticəni `target/package/<namespace>-<name>-<version>.car` faylına yazır. CAR kanonik paket manifestini, semantik buraxılış manifestini, dəqiq yoxlama kilidini, mənbə ağacını, interfeys daycestini və SoraFS arxiv kommitmentini bağlayır. İlk buraxılışın CLI-sində ayrıca `pack`, `--car-out`, `--sorafs-manifest-out` və ya `--source-plan-out` əmrləri yoxdur.

Dərc etmə imzalanan və davam etdirilə bilən şəbəkə iş axınıdır. Seçilmiş `client.toml` faylında hesab və Taira şəbəkə konfiqurasiyası ilə yanaşı, tələb olunan `[musubi.publication]` bağlamaları da olmalıdır:

| Açar | Dəyər |
| --- | --- |
| `seed_ingress_url` | Arxivi qəbul edən xidmətin HTTPS ünvanı |
| `storage_coordinator_url` | Arxivi bərkidən və replikasiya edən xidmətin HTTPS ünvanı |
| `ingress_broker` | Qəbul edilmiş giriş xidmətinin hesab ID-si |
| `seed_provider` | İlk SoraFS saxlama provayderinin ID-si |
| `expected_policy_revision` | Paket reyestri siyasətinin gözlədiyiniz redaksiyası |
| `provider_gateways` | Hər provayder üçün: `provider_id`, `url` və `attestation_url` |
| `request_timeout_ms` | İstəyə bağlı sorğu vaxt aşımı |
| `namespace_delegation_file` | Ad məkanı sahibinin sizə dərc etməyə icazə verdiyinin istəyə bağlı sübutu |

Bu dəyərləri paket reyestrinin operatorundan alın. Paketin ad məkanı reyestrdə qeydiyyatdan keçmiş olmalıdır və `musubi publish` şərti `local` ad məkanını rədd edir. İş sahəsinin dəqiq bir üzvünü paketləşdirin:

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

Əməliyyat jurnalı və arxivin giriş xidmətinə ilk ötürülməsi davamlı yaddaşda qeydə alınan kimi əmrin tamamlanması üçün `--detach` istifadə edin. Davamlı saxlanılan əməliyyatı `publish --resume <operation-id> --config client.toml` ilə davam etdirin. Daha dar təyinatlı `--recover <operation-id>` yolu yalnız arxiv hələ ötürülməmiş, toxunulmamış jurnal üçün çatışmayan dəyişməz köməkçi faylları yenidən qurur. Dərc etmə üçün `--dry-run` və ya ümumi açıq yükləmə ehtiyat variantı yoxdur; lokal ilkin yoxlama üçün `package --list` və `package` icra edin.

## Paket reyestri sorğuları və həyat dövrü {#registry-queries-and-lifecycle}

Yekunlaşmış paket reyestrində eyni Taira müştəri konfiqurasiyası ilə axtarış aparın və ona baxın:

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

Geri çəkmə (yank) dəyişməz buraxılışı yeni asılılıq həllərindən çıxarır, mövcud dəqiq kilidlər isə təkrar yaradıla bilən olaraq qalır. Əvvəlcə geri çəkmənin cari redaksiyasını oxuyun, sonra yalnız bu redaksiya dəyişməyibsə tətbiq olunan dəyişikliyi göndərin. Redaksiya `/v1/musubi/queries/exact-release` sorğusunun nəticəsindəki `revisions.yank` dəyəridir:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

Bu vəziyyəti geri qaytarmaq üçün eyni paket, versiya və yenicə oxunmuş redaksiya ilə `unyank` istifadə edin. Paketin sahibliyi və texniki məsul şəxs rolları dərc etmə, geri çəkmə (yank), metaməlumat və arxiv yeri icazələrini idarə edir. Qlobal ləqəblərin öz ödənişli qeydiyyatı, hədəf dəyişikliklərinin tarixçəsi və yalnız dəyişməyibsə yeniləməyə imkan verən redaksiyaları var; onlar paketə sahibliyin qısa yolu deyil.

`musubi owner` paketin iştirakçılarını idarə edir. `invite` rol təklif edir, `accept` onu qəbul edir, `list`, `set-role` və `remove` isə üzvləri idarə edir. Sahib hər şeyi idarə edir. Texniki məsul şəxsə bu dörd icazədən biri və ya bir neçəsi verilə bilər: `--publish`, `--yank`, `--metadata` və `--archive-locations`.

## Redaktorlar və skriptlər {#editors-and-scripts}

Dil Serveri Protokolunu dəstəkləyən redaktor üçün bunu işə salın:

```bash
musubi lsp --manifest-path Musubi.toml
```

Server quruluşlarla eyni paket və kilid məlumatlarından istifadə edir. O, müqavilə və kitabxana hədəflərinə, saxlanılmamış mənbə və manifest buferlərinə, diaqnostikaya, naviqasiyaya və test linzalarına xidmət edir. Ortaq mənbə faylı bir neçə müqaviləyə aiddirsə, onun semantik hədəfini `--contract NAME` ilə seçin. Yenidən yükləmələr heç vaxt asılılıqları dəyişmir: redaktoru yenidən yükləməzdən əvvəl asılılıq dəyişikliklərini saxlayın və `musubi check` işə salın.

Skriptlər üçün `--format json` standart çıxışa bir JSON sənədi yazır. `check`, `build` və `test` kod skan alətləri üçün `--format sarif` seçimini də qəbul edir. Çıxış statusu nasazlığın növünü bildirir:

| Status | Mənası |
| --- | --- |
| 0 | Uğurlu |
| 2 | Yanlış istifadə, manifest və ya iş sahəsi |
| 3 | Kilid faylı problemi |
| 4 | Asılılıq problemi və ya oflayn rejimdə çatışmayan fayl |
| 5 | Paket reyestri və ya şəbəkə nasazlığı |
| 6 | İcazə yoxdur |
| 7 | Etibarsız paket, arxiv və ya keş |
| 8 | Kompilyator xətası |
| 9 | Dərc etmə uğursuzluğu |
| 10 | Fayl xətası |
| 11 | Test uğursuz oldu |
| 70 | Daxili xəta |

## Iroha interfeysləri {#iroha-surfaces}

Musubi ilk buraxılışın V1 təlimatlarından və sorğularından istifadə edir:

| İnterfeys | Təyinatı |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |Bir ad sahəsini sabit ev məlumat məkanına bağlayın.|
| `RegisterMusubiArchiveV1` | Autentifikasiya olunmuş mənbə arxivinin dəyişməz kommitmentini qeydiyyatdan keçirmək. |
| `RegisterMusubiProviderBundleAttestationV1` | Saxlama provayderinin arxivi saxladığını göstərən sübutu qeydə almaq. |
| `AddMusubiArchiveLocationV1` | Sübut edilmiş SoraFS arxiv yerini əlavə etmək və ya onun müddətini uzatmaq. |
| `RetireMusubiArchiveLocationV1` | Arxiv yerini istifadədən çıxarmaq. |
| `PublishMusubiReleaseV1` | Paketə sahiblik iddiası irəli sürmək və ya onu yeniləmək və bir dəyişməz buraxılışı dərc etmək. |
| `SetMusubiReleaseYankV1` | Redaksiya dəyişməyibsə, dəqiq buraxılışın geri çəkilmə (yank) vəziyyətini təyin etmək. |
| `SetMusubiPackageMetadataV1` | Paketin dəyişə bilən metaməlumatını dəyişmək. |
| `InviteMusubiPackageMaintainerV1` | Paket rolu üçün açıq dəvət prosesini başlatmaq. |
| `RecoverMusubiPackageV1` | Paketə nəzarəti idarəetmə vasitəsilə bərpa etmək. |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | İdarəetmə ilə təsdiqlənən qlobal ləqəbi qeydiyyatdan keçirmək və ya onun hədəfini dəyişmək. |
| `SetMusubiArtifactTakedownV1` | Artefaktı idarəetmə vasitəsilə bloklamaq və ya bərpa etmək. |
| `AssertMusubiReleaseDigestV1` | Dəyişməz buraxılışın dəqiq daycestini təsdiqləmək. |
| `FindMusubiExactPackageV1` | Bir dəqiq paketi və onun redaksiyalarını oxumaq. |
| `FindMusubiExactReleaseV1` | Bir dəqiq buraxılışın anlıq görüntüsünü oxumaq. |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | Yekunlaşmış buraxılış namizədlərini seçmək və ya sadalamaq. |
| `FindMusubiMaintainersV1` | Paketin üzvlərini sadalamaq. |
| `FindMusubiArchiveLocationsV1` | Provayderlərin saxladığı yekunlaşmış arxiv yerlərini oxumaq. |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | Ləqəbin cari hədəfini və ya onun dəyişməz tarixçəsini oxumaq. |
| `FindMusubiOrderedPrefixV1` | Paketləri adlarının başlanğıcına görə sadalamaq. |

Torii tətbiq marşrutları ailəsini `/v1/musubi/*` altında təqdim edir. MCP alətləri cari `iroha.musubi.queries.*` və `iroha.musubi.instructions.*` adlarından istifadə edir. API-nin daha geniş xəritəsi üçün [Torii son nöqtələri](/az/reference/torii-endpoints.md) və [sorğular üzrə istinad](/az/reference/queries.md) səhifələrinə baxın.
