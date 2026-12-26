---
translation_locale: az
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Xarici funksiya interfeysləri (FFI) {#foreign-function-interfaces-ffi}

Swift, Kotlin, Java və .NET SDK Iroha-nın Rust kodunu bir nativ kitabxana, `connect_norito_bridge` vasitəsilə çağırır. Bu səhifə kitabxananın nə etdiyini, hər SDK-nın onu necə yüklədiyini və onu öz C ilə uyğun kodunuzdan necə çağıracağınızı izah edir.

Tətbiqlərin çoxu kitabxananı heç vaxt birbaşa çağırmır. Dilinizin [SDK-sı](/az/guide/tutorials/index.md) varsa, ondan istifadə edin.

## FFI nə üçün lazımdır {#why-ffi}

Xarici funksiya interfeysi (FFI) bir dildəki koda başqa dildəki kodu çağırmağa imkan verir. Iroha ondan istifadə edir ki, kiçik fərqin təhlükəsizlik probleminə çevriləcəyi əməliyyatlarda hər SDK eyni Rust reallaşdırmasını işlətsin:

- hesab ünvanlarının, domen adlarının və digər adların yoxlanması
- təlimatların kodlaşdırılması və tranzaksiyaların imzalanması
- məxfi köçürmələr və məxfi Kaigi zəngləri üçün sıfır bilik sübutlarının yaradılması və yoxlanması
- Kagemusha oflayn pulqabısının işlədilməsi

Kitabxananı yükləyə bilməyən SDK bu əməliyyatlar üçün xəta bildirir. O, ehtiyat variant kimi başqa reallaşdırmaya keçmir.

## Hər SDK nativ kodu necə yükləyir {#how-each-sdk-loads-native-code}

| SDK | Nativ kitabxana | Necə yüklənir |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | Swift Package Manager ilə əlaqələndirilən statik `NoritoBridge.xcframework` |
| Kotlin və Java | `connect_norito_bridge` | JNI. Android paketlərinin tərkibindədir; lokal maşındakı JVM testləri `IROHA_NATIVE_LIBRARY_PATH` dəyişənindəki qovluğu oxuyur |
| C# / .NET | `connect_norito_bridge` | P/Invoke. NuGet paketində `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` və `win-x64` yığmaları var |
| JavaScript / TypeScript | `iroha_js_host` | `npm run build:native` ilə yığılan Node.js əlavəsi; brauzer giriş nöqtələri ondan istifadə etmir |
| Python | `iroha_native._crypto` | Ayrıca `iroha-native` wheel paketindəki Python genişləndirmə modulu |
| Rust | Yoxdur | Tətbiqlər Rust crate-lərindən birbaşa istifadə edir |

JavaScript və Python kitabxanaları ayrıca Rust crate-ləridir. Bu səhifənin qalan hissəsi `connect_norito_bridge` haqqındadır.

## Körpünün yığılması {#build-the-bridge}

Onu SDK və qovşaqla eyni mənbə reviziyasından yığın:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

Yığma dinamik kitabxana, statik kitabxana və Rust kitabxanası yaradır. C elanları [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h) faylındadır. Apple platformaları üçün kitabxananı Swift Package Manager üçün paketləyən [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh) skriptindən istifadə edin.

## Əvvəlcə versiyanı yoxlayın {#check-the-version-first}

Kitabxana və onun başlıq faylı eyni ABI (tətbiqin ikili interfeysi) versiyasını paylaşır. Hər hansı başqa çağırışdan əvvəl onları müqayisə edin və fərqlənirlərsə, dayanın:

```c
#include <stdio.h>
#include "connect_norito_bridge.h"

int main(void) {
    if (connect_norito_bridge_abi_version() != CONNECT_NORITO_BRIDGE_ABI_VERSION) {
        fprintf(stderr, "bridge and header do not match\n");
        return 1;
    }
    return 0;
}
```

Bu reviziyadakı versiya `34`-dür. Bu ədəd təkbaşına funksiyanın mövcud olduğunu sübut etmir, ona görə də kitabxananı icra zamanı yükləyən proqram ehtiyac duyduğu hər funksiyanı da axtarmalıdır.

## Çağırış qaydaları {#calling-rules}

C funksiyaları eyni qaydaya əməl edir:

- **Qaytarılan dəyər.** `0` uğur deməkdir. Mənfi ədəd xəta kodudur. Başlıq faylı kodların adlarını göstərir və fərqli işləyən funksiyaları təsvir edir.
- **Giriş.** Göstərici və uzunluq ötürün. Sətirlər UTF-8 formatındadır və sonda sıfır baytı tələb etmir.
- **Çıxış.** Göstəricinin ünvanını və uzunluğun ünvanını ötürün. Uğurlu olduqda kitabxana bufer ayırır və hər ikisini doldurur.
- **Sahiblik.** Qaytarılan buferin sahibi sizsiniz və onu `connect_norito_free` ilə azad etməlisiniz. C dilinin `free` funksiyasından istifadə etməyin.
- **Məxfi məlumat.** `iroha_privacy_*` funksiyalarının qaytardığı buferləri yaddaşı da təmizləyən `iroha_privacy_free_buffer` ilə azad edin.

::: warning

Kitabxana göstəricinin etibarlı olduğunu yoxlaya bilmir. Yanlış uzunluq, azad edildikdən sonra istifadə olunan bufer və ya girişlə üst-üstə düşən çıxış müəyyən edilməmiş davranışa səbəb olur.

:::

## Nümunə {#example}

Bu funksiya bir şəbəkə üçün hesab ünvanını yoxlayır və onun 50 baytlıq hesab ID-sini oxuyur:

```c
#include <stdint.h>
#include <string.h>
#include "connect_norito_bridge.h"

int read_account_id(const char *address, uint16_t network, uint8_t account_id[50]) {
    uint8_t *canonical = NULL, *error = NULL;
    unsigned long canonical_len = 0, error_len = 0;
    uint16_t prefix = 0;

    int32_t status = connect_norito_account_address_parse(
        address, strlen(address), network, 1,
        &canonical, &canonical_len, &prefix, &error, &error_len);

    int ok = status == 0 && canonical_len == 50;
    if (ok) {
        memcpy(account_id, canonical, 50);
    }
    connect_norito_free(canonical);
    connect_norito_free(error);
    return ok ? 0 : -1;
}
```

Dördüncü arqument `network` dəyərinin gözlənilən zəncir diskriminantı olduğunu bildirir. Ünvan yanlışdırsa, funksiya `-200` qaytarır və `error` JSON təsvirini saxlayır. Format üçün [I105 hesab ünvanları](./i105.md) səhifəsinə baxın.

## Ümumi funksiyalar {#common-functions}

| Tapşırıq | Funksiya |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Hesab ünvanını oxumaq və ya yazmaq | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Açıq açardan hesab törətməzdən əvvəl onu yoxlamaq | `connect_norito_account_public_key_admit_v1` |
| `domain.dataspace` adını yoxlamaq | `connect_norito_domain_id_validate_v1` |
| Adı yoxlamaq | `connect_norito_name_validate_v1` |
| Kodlaşdırılmış tranzaksiya məzmununu imzalamaq | `connect_norito_sign_transaction_payload_v1` |
| İmzalanmış tranzaksiyanı JSON kimi göstərmək | `connect_norito_decode_signed_transaction_json_v1` |
| Bir təlimatı iki Norito quruluşu arasında çevirmək | `connect_norito_transcode_instruction_v1` |

[Norito quruluşundan](./norito.md) asılı olan funksiyalar onu arqument kimi qəbul edir: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) və ya `CONNECT_NORITO_LAYOUT_DENSE` (`1`). Kitabxana quruluşu heç vaxt baytlara əsasən təxmin etmir.

Başlıq faylı pərakəndə komissiyalar, təsdiqlənmiş tranzaksiyaların yoxlanması, məxfi hesablaşmalar, Kaigi, Parlament səs bülletenləri, SoraFS və Kagemusha pulqabısı üçün funksiyaları da elan edir. Onların təhlükəsizlik qaydaları [körpünün README faylında](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) təsvir olunur.
