---
translation_locale: az
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Smart müqavilənin yığılması və yerləşdirilməsi {#build-and-deploy-a-smart-contract}

## Nəticə {#outcome}

Kiçik Kotodama müqaviləsi yazın, onu kompüterinizdə sınaqdan keçirin, lokal şəbəkəyə yerləşdirin və çağırın. Müqavilə salamlamaları reyestrin vəziyyətində sayır.

## İlkin şərtlər {#prerequisites}

- `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` kommitində Iroha mənbə kodunun işçi nüsxəsi və `PATH` dəyişənində eyni yığmadan olan `kagami`, `iroha3d` və `iroha`. [Iroha-nın quraşdırılması](/az/get-started/install-iroha.md) səhifəsinə baxın.
- Eyni səhifədəki `koto` kompilyatoru.
- `jq`.

Vəsaiti olan hesaba ehtiyacınız yoxdur. Yerləşdirmə zamanı `kagami` vəsaiti olan tərtibatçı hesabı ilə lokal şəbəkə yaradır.

İş bu alətlər arasında bölünür:

| Alət | Nə üçün istifadə olunur |
| --- | --- |
| `koto` | ayrıca Kotodama fayllarını yoxlamaq, sınaqdan keçirmək, formatlaşdırmaq və kompilyasiya etmək |
| `kagami contract` | lokal şəbəkədə müqavilələri yerləşdirmək və çağırmaq |
| `musubi` | müqaviləni paket kimi idarə etmək və Taira-ya və ya başqa şəbəkəyə yerləşdirmək |
| `iroha contract` | baytkodu lokal olaraq sazlamaq və istənilən şəbəkədə müqavilələri oxumaq |

## Addımlar {#steps}

### 1. Müqaviləni yazın {#_1-write-the-contract}

Git repozitoriyanızda qovluq yaradın və bu faylı `contracts/hello.ko` adı ilə saxlayın. Bu, Iroha repozitoriyasındakı [`hello` nümunəsidir](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko):

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| Açar söz | Mənası |
| --- | --- |
| `seiyaku` | müqavilə |
| `state` | reyestrin çağırışlar arasında saxladığı dəyər |
| `hajimari` | ilkin vəziyyəti təyin edən funksiya; bir dəfə icra olunur |
| `kotoage fn` | tranzaksiyanın çağırdığı açıq funksiya; vəziyyəti dəyişə bilər |
| `view fn` | yalnız vəziyyəti oxuyan açıq funksiya; tranzaksiya tələb etmir |
| `authorize(anyone)` | funksiyanı kimin çağıra biləcəyi; hər açıq funksiya bunu göstərməlidir |

Kotodama, Iroha virtual maşını (IVM) üçün baytkoda kompilyasiya olunur. O, WASM və ya EVM mənbə dili deyil.

### 2. Müqaviləni sınaqdan keçirin {#_2-test-it}

Testlər müqavilənin adını göstərən ayrıca modulda yerləşir. Bu faylı `tests/hello.test.ko` adı ilə saxlayın:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

Müqaviləni yoxlayın, sonra testi icra edin. Test kompilyasiya edilmiş müqaviləni şəbəkə olmadan lokal IVM-də icra edir:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Baytkodu kompilyasiya edin və yoxlayın {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` sizin üçün kompilyasiya edir. Dəqiq artefaktı nəzərdən keçirmək və ya bir giriş nöqtəsini sazlayıcıda icra etmək istədikdə faylı özünüz yığın:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

`.to` faylı baytkoddur. Manifest giriş nöqtələrini, onların arqumentlərini və onları kimin çağıra biləcəyini sadalayır. Sonradan hər iki faylın hələ də mənbə koduna uyğun olduğunu təsdiqləmək üçün əmri `--verify` ilə təkrarlayın; o, heç nə yazmır.

### 4. Müqaviləni lokal şəbəkəyə yerləşdirin {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` mənbə kodunu kompilyasiya edir, baytkodu yükləyir, manifesti qeydiyyatdan keçirir və müqavilə nüsxəsini yaradır. O, hər tranzaksiyanı kompüterinizdə imzalayır və Applied olana qədər gözləyir. Müqavilə `Hello::universal` ləqəbini alır: bu, onun `universal` məlumat məkanındakı adıdır.

Yerləşdirmə yarıda dayanarsa, `kagami contract saved` onun jurnalını göstərir. Eyni imzalanmış tranzaksiyalarla davam etmək üçün `kagami contract deploy --resume <JOURNAL>` əmrini icra edin.

### 5. Müqaviləni ilkin vəziyyətə gətirin və çağırın {#_5-initialize-and-call-it}

Yerləşdirmə `hajimari` funksiyasını icra etmir. Siz onu icra edənə qədər müqavilə bütün digər çağırışları rədd edir:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Hər çağırış komissiya ödəyən tranzaksiyadır. `--max-fee` ödəməyə razı olduğunuz ən böyük məbləği təyin edir; standart dəyər şəbəkənin komissiya aktivinin 1000 vahididir. `--readback` çağırış Applied olduqdan sonra oxuma funksiyasını icra edir və nəticəsini ekrana çıxarır.

Arqumentləri bir JSON obyekti kimi ötürün. `int` dəyərlərini onluq sətirlərlə yazın, məsələn, `--args '{"step":"2"}'`.

### 6. Müqaviləni Taira-ya yerləşdirin {#_6-deploy-to-taira}

`kagami` öz şəbəkələrinizi idarə edir. Taira üçün müqaviləni Musubi paketinə yerləşdirin; paket onu pulqabına və sahib olduğunuz domendəki müqavilə ləqəbinə bağlayır:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

Vəsaiti olan adi hesab yerləşdirmə apara bilər; operatorun icazə verməsi lazım deyil. Domen üçün illik icarə haqqı ödənilir, ona görə də təxmini oxuyun. Çağırışlar, oxuma funksiyaları və yeniləmələr üçün [Musubi paketləri](/az/guide/tutorials/musubi.md) səhifəsinə baxın.

## Yoxlama {#verify}

Sayğacı tranzaksiya olmadan oxuyun:

```bash
kagami contract view Hello::universal --entrypoint count
```

Bir salamlamadan sonra nəticə `"1"` olur. Sonra eyni müqaviləni istənilən şəbəkə və istənilən müştəri konfiqurasiyası ilə işləyən `iroha` CLI vasitəsilə oxuyun:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

Ləqəb `build/deployment.json` faylındakı ünvana yönəlməlidir. Şəbəkəni `kagami localnet down` ilə dayandırın; reyestr saxlanılır.

## Problemlərin həlli {#troubleshooting}

- `koto` hər kompilyator xətası ilə birlikdə kod bildirir. `koto explain <CODE>` onun nə demək olduğunu və necə düzəldildiyini göstərir.
- İlkin vəziyyət təyin edilməzdən əvvəl çağırışın rədd edilməsi `hajimari` funksiyasının icra olunmadığını bildirir. Dəqiq əmr yerləşdirmənin çıxışında göstərilir.
- Giriş nöqtəsi `authorize(Increment)` kimi icazə elan etdikdə icazəsi olmayan çağıran rədd edilir. Müqavilənin sahibi bu icazəni `CanUseContractPermission` ilə verir; [Smart müqavilələr](/az/blockchain/smart-contracts.md) səhifəsinə baxın.
- Aktivləri köçürən və ya reyestrin digər obyektlərini dəyişən müqavilə öz hesabı kimi fəaliyyət göstərir. Lazım olan icazələri və balansları çağırana deyil, həmin hesaba verin.
- `kagami` və `iroha3d` eyni yığmadan olmalıdır. Yenidən yığmadan sonra `localnet up` saxlanılmış reyestri rədd edirsə, `kagami localnet reset local` əmrini icra edin.
- `deployment authority lacks CanManageAccountAlias` və ya icraçının `authority is not permitted to manage contract alias` xətası hesabın həmin aliası bağlaya bilməyəcəyini bildirir. Sahib olduğunuz domendəki aliasdan istifadə edin və ya həmin əhatənin sahibindən dəqiq alias icazəsini, yaxud onun domen və ya məlumat məkanı icazəsini alın; lokal şəbəkədə onu genezisdə verin.
- Manifest və ya ABI uyğunsuzluğu baytkodun, manifestin və şəbəkə qovşağının proqram icra mühitinin eyni artefaktı təsvir etmədiyini bildirir. Sabitlənmiş mənbə kodu reviziyasında yenidən qurun, sonra qurmanı `--verify` ilə təkrar işə salın.
- Şəbəkə ad məkanını qoruya bilər. Oradakı müqavilələr razılıq verilmiş idarəetmə təklifi ilə yerləşdirilir, birbaşa yerləşdirmə isə rədd edilir.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə müqavilə nümunələri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Bərkidilmiş kommitdə Kotodama alətlər dəstinin əmri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Bərkidilmiş kommitdə Kagami bələdçisi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Bərkidilmiş kommitdə müqavilənin yerləşdirilməsi spesifikasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Bərkidilmiş kommitdə müqavilələrin inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Smart müqavilələr](/az/blockchain/smart-contracts.md)
- [CLI üzrə istinad](/az/get-started/operate-iroha-via-cli.md)
