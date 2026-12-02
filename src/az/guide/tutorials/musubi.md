---
translation_locale: az
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama Paketlər {#musubi-kotodama-packages}

Musubi Kotodama mənbə kodu paketləri üçün ilk buraxılışın paket meneceridir. O, zəncirdaxili dəqiq asılılıq qrafını həll edir, SoraFS mənbə arxivlərinin autentikliyini yoxlayır, seçilmiş iş sahəsini kompilyasiya edir və test edir, kanonik CAR arxivləri qurur və Iroha vasitəsilə dəyişməz buraxılışlar dərc edir. O, həmçinin müqavilə hədəflərini yerləşdirir, aktivləşdirir və onların giriş nöqtələrini çağırır. Dilin özü üçün [Kotodama dil turuna](/az/guide/tutorials/kotodama.md) baxın.

İhtiyacınız olduqda Musubi-dən istifadə edin:

- Kotodama müqavilə layihəsi yaratmaq, test etmək, yerləşdirmək və çağırmaq
- kompilyasiya edilmiş müqavilə üçün tipli TypeScript, Swift və ya Kotlin müştəriləri yaratmaq
- təkrar istifadə edilə bilən Kotodama kitabxanalarını dərc etmək
- `Musubi.lock` daxilində dəqiq ötürücü qrafı pin edin
- bitmiş SoraFS arxiv kriptoqrafik öhdəlik dəyərlərindən asılılıq mənbəyini yenidən qurmaq
- bir paket və ya çox paketli iş mühitini qurmaq və sınaqdan keçirmək
- paketləri zəncirdəki qeydiyyat vasitəsilə yoxlamaq, yayımlamaq, dartmaq, saxlamaq və ya təxəllüs vermək

## Paket Adları {#package-names}

tək protokol-standart paket seçicilərindən istifadə:

```text
namespace/package
```

Dəqiq buraxılış identifikatorları versiyanı əlavə edir:

```text
namespace/package@version
```

Bir ad sahəsinin əvvəlində heç bir `@` yoxdur. Bir ad sahəsi ya `universal` kimi bir məlumat sahəsi kökü, ya da `dex.universal` kimi domenlə dəqiqləşdirilmiş ad sahəsidir. Blokçeyn dəftəri bu struktur ad sahəsini paketi iddia etmədən əvvəl bir sabit ev məlumat sahəsinə bağlayır.

## texniki manifest və Lockfile {#manifest-and-lockfile}

Bir paket bağlı ilk buraxılış `Musubi.toml` sxeməsindən istifadə edir. Texniki manifesto `manifest-version = 1`, Kotodama nəşr `"1"` və IVM ABI versiya `1`-ü elan etməlidir; alternativ texniki manifesto və ya ABI rejimi yoxdur.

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

Asılılıqlar dəqiq versiyalardan, qayçı (caret) və ya tilde tələblərindən, `1.*` kimi joker simvollardan və `>=1.0.0,<2.0.0` kimi vergüllə ayrılmış müqayisə dəstlərindən istifadə edə bilər. Asılılıq cədvəlinin açarı valideyn-lokal idxal təxəllüsüdür; `package` həmişə tək protokol-standart reyestr seçicisidir.

`Musubi.lock` qrafı dəqiq başlanğıcdan törəyən `NetworkId` və yekunlaşdırılmış qeydiyyat anbarına bağlayır. O, seçilmiş iş sahəsi köklərini və dəyişməz buraxılış düyünlərini qeyd edir, buraya buraxılış, mənbə, interfeys, arxiv, ABI və dəqiq asılılıq-kənar kriptoqrafik öhdəlik dəyərləri daxildir. Həll olunmuş qrafik tələb etdikdə paralel versiyalara icazə verilir.

## Müqavilə layihəsini hazırlayın {#create-a-contract-project}

Müqavilə nümunələri eyni Iroha reviziyasından qurulmuş `musubi`, `koto` və `iroha` icra fayllarını çağırır. `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` aşağıdakı paket nümunələrində olduğu kimi eyni Musubi CLI-ı istənilən kataloqdan işə salır.

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

Standart müqavilə şablonu aşağıdakıları yaradır:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

`Counter` seiyaku tam ədədli sayğaca, `hajimari` aktivləşdirmə qarmağına, elan edilmiş `Increment` icazəsi ilə qorunan `increment` giriş nöqtəsinə və ictimai `current` baxış funksiyasına malikdir. Dörd test aktivləşdirməni, uğurlu yeniləmələri, nominal müqavilə xətasını və icazəsiz çağıranın rədd edilməsini əhatə edir. Onların sınaq resursu nüsxə icazəsini və həyat dövrü icazəsini açıq şəkildə verir, buna görə lokal testlərə pul kisəsi, reyestr və ya işləyən şəbəkə lazım deyil.

Mövcud kataloq üçün `musubi init .` istifadə edin; o, mövcud mənbə fayllarını saxlayır. `--name` kataloqdan çıxarılan paket adını əvəz edir. Yaradılan manifest belədir:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

Hər müqavilə hədəfi bir `.ko` mənbə faylını göstərir və bir artefakt yaradır. Test hədəfi test faylını və ya test faylları kataloqunu göstərir. Şablonun test modulu öz müqaviləsini `koto_test { target: "../contracts/counter.ko" }` ilə seçir və onun çağırışları `arguments: { step: 2 }` kimi tipli arqument qeydlərini ötürür.

Lokal quruluşlar `dev` profilindən istifadə edir və artefaktı, onun manifestini və ictimai interfeysini `target/kotodama/local/counter/dev/` altına yazır. `--profile NAME` başqa çıxış kataloqunu seçir; yerləşdirmə və çağırışlar `production` ilə qurulur. `local` yer tutucu ad sahəsi lokal iş üçündür: `[package] namespace` dərc etməyə icazəniz olan reyestr ad sahəsini göstərənə qədər `musubi publish` onu rədd edir.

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

Dil Serveri Protokolunu dəstəkləyən redaktor üçün bunu işə salın:

```bash
musubi lsp --manifest-path Musubi.toml
```

Server quruluşlarla eyni paket və kilid məlumatlarından istifadə edir. O, müqavilə və kitabxana hədəflərinə, saxlanılmamış mənbə və manifest buferlərinə, diaqnostikaya, naviqasiyaya və test linzalarına xidmət edir. Ortaq mənbə faylı bir neçə müqaviləyə aiddirsə, onun semantik hədəfini `--contract NAME` ilə seçin. Yenidən yükləmələr heç vaxt asılılıqları dəyişmir: redaktoru yenidən yükləməzdən əvvəl asılılıq dəyişikliklərini saxlayın və `musubi check` işə salın.

Lokal `check`, `build` və `test` standart olaraq `753` hesab ünvanı zəncir diskriminantından istifadə edir. İş sahəsinin şəbəkə bağlaması, `--network taira` kimi daxili profil, `--config` ilə verilən müştəri konfiqurasiyası və ya açıq `--chain-discriminant` başqa dəyər seçə bilər. `--zk` seçilmiş müqavilələr və testlər üçün Kotodama ZK imkanlarını aktivləşdirir; redaktor serveri eyni seçimi qəbul edir.

## Tiplənmiş müştərilər yaratmaq {#generate-typed-clients}

`musubi build`dən sonra tam artefaktdan bir müştəri istehsal edin:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

Hər faylı uyğun Iroha SDK ilə istifadə edin. Yaratma artefaktı yoxlayır və onun autentifikasiya olunmuş arqument və qaytarma sxemlərini oxuyur; ayrıca manifest qəbul edilmir. Fərqli paketlərdən olan nominal tiplər fərqli qalır. Hər yaradılmış qurucu dəqiq kod heşini, giriş nöqtəsini və sxemləri daşıyır və yoxlanılmış nəticə dekoderi ilə fərqli baxış, çağırış, aktivləşdirmə (`hajimari`) və ya yeniləmə (`kaizen`) sorğu tipini qaytarır.

Qurucular imzalamır, ödəniş seçmir və yerləşdirmə ünvanı seçmir. Uyğun SDK əməliyyatını seçin və hədəfin aktiv kod heşinin yaradılmış müştəriyə uyğun gəldiyini yoxlayın. Kotodama `int`, onluq və miqdar dəyərləri SDKs-in itkisiz ədədi tiplərindən istifadə edir; onları sürüşən nöqtəli ədədlərə çevirməyin. TypeScript JSON nəqliyyatı `DataSpaceId` dəyərini yalnız JavaScript-in təhlükəsiz tam ədəd diapazonunda qəbul edir, Swift və Kotlin isə tam işarəsiz 64 bitlik diapazonu saxlayır.

Açıq giriş nöqtələri `crypto::private_input`-a çata bilən müqavilə xam gizli şahid məlumatlarını təmin edən sübut generatoru və ya lokal test hostu tələb edir. Quruluşlar təsirlənən giriş nöqtələri ilə birlikdə `W_PROVER_PRIVATE_INPUT` bildirir və Musubi artefaktı yerləşdirməkdən imtina edir, çünki istehsal konsensus hostları həmin şahid məlumatlarını təmin edə bilməz. Təkcə `--zk` bunu yaratmır. Sübutları konsensus hostundan kənarda yaradın və ictimai sübutları yoxlayan müqavilə yerləşdirin. Deterministik son tarixlər, ictimai epoxa toxumları və tam öhdəlik nümunəsi üçün [Determinizm və təsadüfilik](/az/guide/tutorials/randomness.md) bölməsinə baxın.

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

## Şəbəkəni bağlayın və yerləşdirin {#bind-a-network-and-deploy}

Müştəri konfiqurasiyası layihədən kənarda saxlanılan maliyyələşdirilmiş hesabdan və onun idarə edə biləcəyi ləqəbdən istifadə edin. İcraçı [Ağıllı müqavilə yaradın və yerləşdirin](/az/cookbook/smart-contracts.md#prerequisites) bölməsində təsvir edildiyi kimi, məhz həmin ləqəb və ya onun ana əhatəsi üçün `CanManageAccountAlias` tələb edir. Şəbəkəni və müqavilə hədəfinin ləqəbini bağlayın:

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

Yerləşdirmə kilidlənmiş mənbəni yenidən qurur, bərpa edilə bilən imzalanmış əməliyyat planını saxlayır və saxlanılan artefaktı və ləqəbi yoxladıqdan sonra müqavilə ünvanı ilə qəbz çap edir. Şablon `hajimari` elan etdiyi üçün yeni nüsxə aktivləşdirməyə qədər bütün digər çağırışları və baxışları rədd edir, yerləşdirmə çıxışı isə aşağıda göstərilən ödəniş həddi bayraqlarını əlavə edəcəyiniz aktivləşdirmə əmrini çap edir.

`increment` çağırmazdan əvvəl çağırana nüsxə səviyyəli `Increment` icazəsini verin. Bu JSON-u `increment-permission.json` kimi saxlayın və ünvanı yerləşdirmə qəbzindəki ünvanla əvəz edin:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

İç-içə `payload` obyektini göstərildiyi kimi kompakt saxlayın; CLI kanonik JSON formasında olmayan icazə yükünü rədd edir.

Onu nüsxənin cari hesab sahibi və ya artıq məhz həmin icazəyə malik hesab verə bilər; Parlament sahibliyi icazə vermək səlahiyyəti vermir. Həmin icazə verənin müştəri konfiqurasiyasından və çağıranın kanonik hesab ID-sindən istifadə edin:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

Sonra müqaviləni aktivləşdirin və istifadə edin:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

JSON `int` arqumentləri kanonik onluq sətirlərdir, buna görə `step` dəyəri `"1"`-dir. `--args-file PATH` eyni adlandırılmış arqument obyektini fayldan oxuyur. Konfiqurasiya edilmiş çağıranda o hələ olmadıqda, aktivləşdirmə çağırışı əvvəlcə `hajimari` üçün dəqiq `CanInvokeContractEntrypoint` özünə icazə verməni hazırlayır; çağırış iş axını heç vaxt `Increment` vermir. `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` bir əmrlə yerləşdirir və aktivləşdirir. Bu şablon üçün `Increment` icazəsinin verilməsi aktivləşdirmədən sonra edilə bilər.

Dəyişdirici çağırışlar sonlu ümumi ödəniş icazəsi tələb edir. Yuxarıdakı şəbəkə bağlaması ödəniş ödəyicisini qeyd edir, lakin ödəniş maksimumlarını qeyd etmir, buna görə ödəniş həddi bayraqlarını ötürün: `FEE_ASSET` dəyərini tutulan aktiv tərifi ID-sinə, `MAX_FEE` dəyərini isə çağırışı və istənilən həyat dövrü özünə icazə verməni əhatə edən müsbət ümumi həddə təyin edin. `musubi call` imzalamadan əvvəl cari vəziyyət üzərində simulyasiya aparır və qaz limitini simulyasiya edilmiş qazdan ehtiyatla müəyyən edir; `--gas-limit` onu açıq şəkildə təyin edir. Əvvəlcə öz həyat dövrü icazəsini verən çağırış əvvəlcədən simulyasiya edilə bilməz və `--gas-limit` verilmədikdə 1,500,000 qaz istifadə edir.

Çağıran icazələri və müqavilənin öz effekt icazələri ayrıdır. Çağırana elan edilmiş icazənin verilməsi müqavilə hesabına reyestr əməliyyatlarını yerinə yetirməyə imkan vermir; həmin effektlər müqavilənin özünə məxsus icazələr tələb edir.

`--prepare` yerləşdirmə və ya çağırış planını təqdim etmədən saxlayır və onun jurnalını çap edir. `musubi deploy --resume JOURNAL` və ya `musubi call --resume JOURNAL` həmin dəqiq imzalanmış əməliyyatları yenidən qurmadan və yenidən imzalamadan bərpa edir.

## Taira SoraFS Konfiqurasiya edilir, alınır {#configure-taira-sorafs-fetching}

Taira bu iş axını üçün ictimai test şəbəkəsidir. Yoxlanılmış zəncir və cari sabitlənmiş genesis-dən törəmə şəbəkə şəxsiyyəti ilə Taira müştəri konfiqurasiyasından başlayın, sonra isə aşağıda provayder-əsaslı autentifikasiya olunmuş fetch bağlamalarını əlavə edin. Bir Taira sıfırlaması `NetworkId`-ı dəyişə bilər; onu sabit zəncir UUID-dən nəticə çıxarmaq əvəzinə imzalanmış yerləşdirmə profilindən yeniləyin. Hesab imzalama materialı və təminatçı operator açarları yalnız sahibin icra mühitindəki proqram fayllarında qalmalıdır.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

İctimai testnet kökündən Taira-in qəbul edilmiş təminatçılarını kəşf edin:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

Təchizatçı kataloqu təchizatçı kimliklərini və elan edilmiş son nöqtələrini təqdim edir. Seçilmiş təchizatçıdan uyğun operator icazəsini əldə edin. Proqramın icra mühiti həmin açardan bağlı axın tokenlərini tələb etmək üçün istifadə edir; tokenlər həm CLI arqumentləri, həm də kilidləmə faylı məzmunu deyildir.

İstifadə etməyin Taira doğrulayıcı pin URL kimi `url`. Qeydiyyatdan keçmiş təsdiqləyicilər daxil edilib SoraFS yaddaş deaktiv edilib. Onların `https://taira-validator-{1,2,3,4}.sora.org` son nöqtələr pin qeydiyyatını qəbul edir, arxiv oxumaları isə seçilmiş təsdiqlənmiş provayderdən istifadə edir HTTPS mənbə

## Yerli İş Axını {#local-workflow}

Yuxarı axın Iroha iş sahəsi kökündən, paket qovluğunu yaradın və ya ora daxil olun və Cargo vasitəsilə Musubi işlədin:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` yekunlaşdırılmış qeydiyyat qrafikini həll edir, icazə verildikdə `Musubi.lock`-i yeniləyir və autentifikasiya edilmiş SoraFS yerlərindən dəyişməz yerli keşini doldurur. `check`, `build`, `test` və `package` öz işlərinə başlamazdan əvvəl eyni qrafik və keş yoxlamalarını həyata keçirirlər.

`--locked`-dən hər hansı bir kilid faylı dəyişikliklərini rədd etmək üçün istifadə edin. `--offline`-dən yalnız həm reyestr indeksi, həm də tələb olunan bütün arxivlər artıq keşdə olduqda istifadə edin. `--frozen` bu iki şərti birləşdirir. Offline keşdə çatışmazlıq baş verir; Musubi heç vaxt həll olunmamış kilid faylını yazmır.

Asılılıq mənbələri `math::add()` kimi tam adlı çağırışları deterministik daxili Kotodama adlarına yenidən yazmaqla əlaqələndirilir. İxrac edilməmiş ada asılılıq çağırışı rədd edilir. İdxal edilmiş kitabxanalar yalnız elan etdikləri ixracları təqdim edir; lokal `[[contract]]` və `[[test]]` hədəfləri açıq paket hədəfləri olaraq qalır.

## Keşin Yoxlanılması və Təmir Edilməsi {#cache-verification-and-repair}

İctimai cache əmrləri, qeydiyyatda dərc olunmuş dəyişməz arxivlərdə işləyir:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` etibarlı nəslini qarantinə alır və yekunlaşdırılmış təminatçı sübutu icazə verdikdə dəqiq arxivləri yenidən götürür. Budama canlı boş olmayan mutasiya üçün qəsdən bağlanmış uğursuzluq şəklindədir; təsnif edilmiş namizədləri yoxlamaq üçün `--dry-run`-dən istifadə edin.

## Qablaşdırma və Yayım {#packaging-and-publishing}

Arxivi yazmazdan əvvəl təmiz müsbət fayl dəstini yoxlayın, sonra tək protokol-standart paketini qurun:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` yazır `target/package/<namespace>-<name>-<version>.car`. CAR tək protokol-standart paketi texniki manifestini, semantik buraxılış texniki manifestini, dəqiq yoxlama kilidini, mənbə ağacını bağlayır, interfeys kriptoqrafik xülasə dəyəri və SoraFS arxiv kriptoqrafik öhdəlik dəyəri. İlk buraxılış CLI-də ayrıca `pack`, `--car-out`, `--sorafs-manifest-out` və ya `--source-plan-out` əmrləri yoxdur.

Nəşr imzalanmış, bərpa edilə bilən şəbəkə iş axınıdır. Seçilmiş `client.toml` tələb olunan `[musubi.publication]` bağlanmaları, həmçinin hesab və Taira şəbəkə konfiqurasiyasını daxil etməlidir. Dəqiq olaraq bir iş sahəsi üzvünü paketləyin:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

Əməliyyat jurnalı və toxum-ingress sərhədi davamlı olduqdan sonra geri qayıtmaq üçün `--detach`-dən istifadə edin. Davamlı bir əməliyyatı `publish --resume <operation-id> --config client.toml` ilə davam etdirin. Daha dar `--recover <operation-id>` yolu yalnız yenidən qurur təmiz əvvəlcədən daxil edilmiş jurnal üçün əskik dəyişməz əlavə qeydlər. Nəşr `--dry-run` və ya ümumi ictimai yükləmə ehtiyatı yoxdur; yerli qabaqcadan yoxlama üçün `package --list` və `package`-i işlədin.

## Qeydiyyat Sorğuları və Həyat Dövrü {#registry-queries-and-lifecycle}

Eyni Taira müştəri konfiqurasiyası ilə yekunlaşdırılmış reyestri axtarın və yoxlayın:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

Yank, mövcud dəqiq kilidlər yenidən yaradılabilər halda qalarkən, dəyişməz bir buraxılışı yeni qərarlardan çıxarır. Əvvəlcə cari yank dəyişikliyini oxuyun, sonra isə müqayisə-və-təyinat mutasiyasını təqdim edin:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

O vəziyyəti geri çevirmək üçün eyni paket, versiya və yeni oxunmuş reviziya ilə `unyank` istifadə edin. Paket sahibi və tərtibatçı rolları yayımlama, geri çəkmə, metadataları idarə edir, və arxiv-lokasiya icazələri. Qlobal əlaltılar öz qiymətli qeydiyyatı, yenidən hədəfləmə tarixi və müqayisə-və-təyin yeniləmələrinə malikdirlər; onlar paket mülkiyyəti üçün qısayollar deyillər.

## Iroha Səthlər {#iroha-surfaces}

Musubi ilk buraxılış V1 təlimatları və sorğularından istifadə edir:

|Səth|Məqsəd|
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |Bir ad sahəsini sabit ev məlumat məkanına bağlayın.|
| `RegisterMusubiArchiveV1`                            |Dəyişməz təsdiqlənmiş mənbə arxivinin kriptoqrafik öhdəlik dəyərini qeydiyyatdan keçirin.|
| `AddMusubiArchiveLocationV1`                         |Sınaqdan çıxmış SoraFS arxiv yerini əlavə edin və ya yeniləyin.|
| `PublishMusubiReleaseV1`                             |Bir paketi tələb edin və ya yeniləyin və bir dəyişməz buraxılış dərc edin.|
| `SetMusubiReleaseYankV1`                             |Dəqiq buraxılışın çıxarılmış vəziyyətini müqayisə edib təyin et.|
| `InviteMusubiPackageMaintainerV1`                    |Açıq paket rolu dəvət axınını başladın.|
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1`    |İdarə olunan qlobal əvəzetməni qeydiyyatdan keçirin və ya yenidən hədəfləyin.|
| `AssertMusubiReleaseDigestV1`                        |Dəqiq dəyişməz buraxılış kriptoqrafik xülasə dəyərini təsdiqləyin.|
| `FindMusubiExactPackageV1`                           |Bir paket və onun dəyişikliklərini oxuyun.|
| `FindMusubiExactReleaseV1`                           |Bir dəqiq buraxılış anının surətini oxuyun.|
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |Həll edin və ya təsdiqlənmiş buraxılış namizədlərini siyahıya alın.|
| `FindMusubiArchiveLocationsV1`                       |Təklif olunmuş təminatçı tərəfindən dəstəklənən arxiv yerlərini oxuyun.|
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1`     |Cari alias hədəfini və ya onun dəyişməz tarixçəsini oxuyun.|

Torii tətbiq marşrutu ailəsini `/v1/musubi/*` altında göstərir. MCP alətləri mövcud `iroha.musubi.queries.*` və `iroha.musubi.instructions.*` adlarından istifadə edir. Daha geniş API xəritəsi üçün [Torii son nöqtələr](/az/reference/torii-endpoints.md) və [sorğu istinadı](/az/reference/queries.md) baxın.
