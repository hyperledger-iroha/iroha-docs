---
translation_locale: uz
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Tashqi funksiya interfeyslari (FFI) {#foreign-function-interfaces-ffi}

Swift, Kotlin, Java va .NET SDK to‘plamlari Iroha tizimining Rust kodini bitta nativ kutubxona — `connect_norito_bridge` orqali chaqiradi. Bu sahifada kutubxona nima qilishi, har bir SDK uni qanday yuklashi va uni C bilan mos o‘z kodingizdan qanday chaqirish tushuntiriladi.

Aksariyat ilovalar kutubxonani hech qachon bevosita chaqirmaydi. Tilingiz uchun [SDK](/uz/guide/tutorials/index.md) mavjud bo‘lsa, undan foydalaning.

## Nima uchun FFI {#why-ffi}

Tashqi funksiya interfeysi (FFI) bir tildagi kodga boshqa tildagi kodni chaqirish imkonini beradi. Iroha undan kichik farq ham xavfsizlik muammosiga aylanadigan amallarda har bir SDK aynan bir xil Rust implementatsiyasini bajarishi uchun foydalanadi:

- hisob manzillari, domen nomlari va boshqa nomlarni tekshirish
- ko‘rsatmalarni kodlash va tranzaksiyalarni imzolash
- maxfiy o‘tkazmalar va maxfiy Kaigi qo‘ng‘iroqlari uchun nollik bilimli isbotlarni yaratish va tekshirish
- Kagemusha oflayn hamyonini ishlatish

Kutubxonani yuklay olmagan SDK bu amallar uchun xato qaytaradi. U boshqa implementatsiyaga o‘tmaydi.

## Har bir SDK nativ kodni qanday yuklaydi {#how-each-sdk-loads-native-code}

| SDK | Nativ kutubxona | Qanday yuklanadi |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | Statik `NoritoBridge.xcframework`; uni Swift Package Manager bog‘laydi |
| Kotlin va Java | `connect_norito_bridge` | JNI. Android paketlarida u bor; xost JVM sinovlari `IROHA_NATIVE_LIBRARY_PATH` dagi katalogni o‘qiydi |
| C# / .NET | `connect_norito_bridge` | P/Invoke. NuGet paketida `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` va `win-x64` yig‘malari bor |
| JavaScript / TypeScript | `iroha_js_host` | `npm run build:native` bilan yig‘ilgan Node.js qo‘shimcha moduli; brauzer kirish nuqtalari undan foydalanmaydi |
| Python | `iroha_native._crypto` | Alohida `iroha-native` wheel paketidagi Python kengaytma moduli |
| Rust | Yo‘q | Ilovalar Rust kreytlaridan bevosita foydalanadi |

JavaScript va Python kutubxonalari alohida Rust kreytlaridir. Sahifaning qolgan qismi `connect_norito_bridge` haqida.

## Ko‘prikni yig‘ish {#build-the-bridge}

Uni SDK va tugun bilan bir xil manba kodi reviziyasidan yig‘ing:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

Yig‘ish dinamik, statik va Rust kutubxonalarini hosil qiladi. C e’lonlari [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h) faylida. Apple platformalari uchun kutubxonani Swift Package Manager uchun paketlaydigan [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh) skriptidan foydalaning.

## Avval versiyani tekshirish {#check-the-version-first}

Kutubxona va uning sarlavha fayli bitta umumiy ABI (ilovaning ikkilik interfeysi) versiyasiga ega. Boshqa har qanday chaqiruvdan oldin ularni solishtiring va farq qilsa, to‘xtang:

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

Bu reviziyadagi versiya — `34`. Raqamning o‘zi funksiya mavjudligini isbotlamaydi, shuning uchun kutubxonani ish vaqtida yuklaydigan dastur o‘ziga kerakli har bir funksiyani ham qidirib topishi shart.

## Chaqirish qoidalari {#calling-rules}

C funksiyalari bir xil namunaga amal qiladi:

- **Qaytariladigan qiymat.** `0` muvaffaqiyatni bildiradi. Manfiy son — xato kodi. Sarlavha faylida kodlar nomlangan va boshqacha ishlaydigan har bir funksiya tavsiflangan.
- **Kirish.** Ko‘rsatkich va uzunlikni bering. Satrlar UTF-8 kodlanishida bo‘ladi va oxirida nol bayt talab qilinmaydi.
- **Chiqish.** Ko‘rsatkichning manzilini va uzunlikning manzilini bering. Muvaffaqiyatli bo‘lsa, kutubxona bufer ajratadi va ikkalasini to‘ldiradi.
- **Egalik.** Qaytarilgan bufer sizga tegishli va uni `connect_norito_free` bilan bo‘shatishingiz shart. C tilining `free` funksiyasidan foydalanmang.
- **Maxfiy ma’lumotlar.** `iroha_privacy_*` funksiyalari qaytargan buferlarni `iroha_privacy_free_buffer` bilan bo‘shating; u xotirani ham tozalaydi.

::: warning

Kutubxona ko‘rsatkich yaroqliligini tekshira olmaydi. Noto‘g‘ri uzunlik, bo‘shatilgandan keyin ishlatilgan bufer yoki kirish bilan ustma-ust tushadigan chiqish aniqlanmagan xatti-harakatga olib keladi.

:::

## Misol {#example}

Quyidagi funksiya hisob manzilini bitta tarmoq uchun tekshiradi va uning 50 baytli hisob identifikatorini o‘qiydi:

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

To‘rtinchi argument `network` kutilgan zanjir diskriminanti ekanini bildiradi. Manzil noto‘g‘ri bo‘lsa, funksiya `-200` qaytaradi va `error` ichida JSON tavsifi bo‘ladi. Format uchun [I105 hisob manzillari](./i105.md) bo‘limiga qarang.

## Keng tarqalgan funksiyalar {#common-functions}

| Vazifa | Funksiya |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Hisob manzilini o‘qish yoki yozish | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Hisobni hosil qilishdan oldin ochiq kalitni tekshirish | `connect_norito_account_public_key_admit_v1` |
| `domain.dataspace` nomini tekshirish | `connect_norito_domain_id_validate_v1` |
| Nomni tekshirish | `connect_norito_name_validate_v1` |
| Kodlangan tranzaksiya foydali yukini imzolash | `connect_norito_sign_transaction_payload_v1` |
| Imzolangan tranzaksiyani JSON ko‘rinishida ko‘rsatish | `connect_norito_decode_signed_transaction_json_v1` |
| Bitta ko‘rsatmani ikki Norito joylashuvi o‘rtasida o‘girish | `connect_norito_transcode_instruction_v1` |

[Norito joylashuviga](./norito.md) bog‘liq funksiyalar uni argument sifatida oladi: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) yoki `CONNECT_NORITO_LAYOUT_DENSE` (`1`). Kutubxona joylashuvni hech qachon baytlardan taxmin qilmaydi.

Sarlavha faylida chakana to‘lov komissiyalari, yakunlangan tranzaksiya tekshiruvlari, maxfiy hisob-kitoblar, Kaigi, Parlament ovoz byulletenlari, SoraFS va Kagemusha hamyoni uchun funksiyalar ham e’lon qilingan. Ularning xavfsizlik qoidalari [ko‘prik README faylida](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) tavsiflangan.
