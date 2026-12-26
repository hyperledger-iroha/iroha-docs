---
translation_locale: mn
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Гадаад функцийн интерфейс (FFI) {#foreign-function-interfaces-ffi}

Swift, Kotlin, Java, .NET SDK Iroha-ийн Rust кодыг `connect_norito_bridge` гэсэн нэг нэйтив сангаар дууддаг. Энэ хуудас сан юу хийдэг, SDK бүр түүнийг хэрхэн ачаалдаг, C-тэй нийцтэй өөрийн кодоос хэрхэн дуудахыг тайлбарлана.

Ихэнх аппликейшн санг шууд дууддаггүй. Хэлэнд тань [SDK](/mn/guide/tutorials/index.md) байвал түүнийг ашиглана уу.

## FFI яагаад хэрэгтэй вэ {#why-ffi}

Гадаад функцийн интерфейс (FFI) нь нэг хэл дээрх кодоос өөр хэл дээрх кодыг дуудах боломж олгодог. Өчүүхэн ялгаа нь аюулгүй байдлын асуудал болох үйлдлүүдэд SDK бүр ижил Rust хэрэгжүүлэлтийг ажиллуулахын тулд Iroha үүнийг ашигладаг:

- дансны хаяг, домэйны нэр болон бусад нэрийг шалгах
- зааврыг кодлох, гүйлгээнд гарын үсэг зурах
- нууцлалтай шилжүүлэг, нууцлалтай Kaigi дуудлагын тэг мэдлэгийн нотолгоо үүсгэх, шалгах
- Kagemusha офлайн хэтэвчийг ажиллуулах

Санг ачаалж чадахгүй SDK эдгээр үйлдэлд алдаа мэдээлнэ. Өөр хэрэгжүүлэлт рүү шилждэггүй.

## SDK бүр нэйтив кодыг хэрхэн ачаалдаг вэ {#how-each-sdk-loads-native-code}

| SDK | Нэйтив сан | Хэрхэн ачаалагддаг |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | Статик `NoritoBridge.xcframework`, Swift Package Manager холбоно |
| Kotlin ба Java | `connect_norito_bridge` | JNI. Android багцад багтсан; хостын JVM тест `IROHA_NATIVE_LIBRARY_PATH` дахь хавтсыг уншина |
| C# / .NET | `connect_norito_bridge` | P/Invoke. NuGet багц `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64`, `win-x64`-д зориулсан билдүүдийг агуулна |
| JavaScript / TypeScript | `iroha_js_host` | `npm run build:native`-ээр бүтээсэн Node.js нэмэлт модуль; хөтчийн орох цэгүүд түүнийг ашигладаггүй |
| Python | `iroha_native._crypto` | Тусдаа `iroha-native` wheel дахь Python өргөтгөлийн модуль |
| Rust | Байхгүй | Аппликейшнүүд Rust крейтүүдийг шууд ашиглана |

JavaScript болон Python-ийн сангууд нь тусдаа Rust крейтүүд юм. Энэ хуудасны үлдсэн хэсэг `connect_norito_bridge`-ийг хамарна.

## Гүүрийг бүтээх {#build-the-bridge}

Түүнийг SDK болон зангилаатай ижил эх кодын хувилбараас бүтээнэ үү:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

Билд нь динамик сан, статик сан, Rust сан гаргана. C зарлалтууд [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h)-д бий. Apple платформд санг Swift Package Manager-т зориулж багцалдаг [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh)-г ашиглана уу.

## Эхлээд хувилбарыг шалгах {#check-the-version-first}

Сан болон түүний толгой файл нэг ABI (аппликейшний хоёртын интерфейс) хувилбартай. Өөр ямар ч дуудлагаас өмнө тэдгээрийг харьцуулж, зөрвөл зогсооно уу:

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

Энэ хувилбарт дугаар нь `34`. Дугаар дангаараа функц байгааг нотлохгүй тул санг ажиллах үедээ ачаалдаг программ хэрэгтэй функц бүрээ мөн хайж олох ёстой.

## Дуудлагын дүрэм {#calling-rules}

C функцүүд ижил загвартай:

- **Буцаах утга.** `0` нь амжилттай гэсэн үг. Сөрөг тоо нь алдааны код. Толгой файл кодуудыг нэрлэж, өөрөөр ажилладаг функцийг тайлбарласан.
- **Оролт.** Заагч (pointer) болон уртыг дамжуулна уу. Мөрүүд UTF-8 кодчилолтой бөгөөд төгсгөлийн тэг байт хэрэггүй.
- **Гаралт.** Заагчийн (pointer) хаяг болон уртын хаягийг дамжуулна уу. Амжилттай бол сан буфер хуваарилж, хоёуланг нь бөглөнө.
- **Эзэмшил.** Буцаж ирсэн буферийг дуудагч эзэмших бөгөөд `connect_norito_free`-ээр чөлөөлөх ёстой. C-ийн `free` функцийг бүү ашигла.
- **Нууц өгөгдөл.** `iroha_privacy_*` функцүүдийн буферийг `iroha_privacy_free_buffer`-ээр чөлөөлнө үү; энэ нь санах ойг мөн арилгана.

::: warning

Сан заагч (pointer) хүчинтэй эсэхийг шалгаж чадахгүй. Буруу урт, чөлөөлсний дараа ашигласан буфер, эсвэл оролттой давхацсан гаралт нь тодорхойлогдоогүй үйлдэлд хүргэнэ.

:::

## Жишээ {#example}

Энэ функц нэг сүлжээний дансны хаягийг шалгаж, 50 байтын дансны ID-г нь уншина:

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

Дөрөв дэх аргумент `network` нь хүлээгдэж буй гинжний ялгах тоо болохыг заана. Хаяг буруу бол функц `-200` буцааж, `error` JSON тайлбар агуулна. Форматыг [I105 дансны хаяг](./i105.md) хэсгээс үзнэ үү.

## Түгээмэл функцүүд {#common-functions}

| Ажил | Функц |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Дансны хаяг унших, бичих | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Нийтийн түлхүүрээс данс гаргахаас өмнө түлхүүрийг шалгах | `connect_norito_account_public_key_admit_v1` |
| `domain.dataspace` нэр шалгах | `connect_norito_domain_id_validate_v1` |
| Нэр шалгах | `connect_norito_name_validate_v1` |
| Кодолсон гүйлгээний агуулгад гарын үсэг зурах | `connect_norito_sign_transaction_payload_v1` |
| Гарын үсэгтэй гүйлгээг JSON хэлбэрээр харуулах | `connect_norito_decode_signed_transaction_json_v1` |
| Нэг зааврыг Norito-ийн хоёр бүтцийн хооронд хөрвүүлэх | `connect_norito_transcode_instruction_v1` |

[Norito бүтцээс](./norito.md) хамаардаг функцүүд түүнийг аргументаар авна: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) эсвэл `CONNECT_NORITO_LAYOUT_DENSE` (`1`). Сан бүтцийг байтуудаас хэзээ ч таамагладаггүй.

Толгой файл мөн жижиглэнгийн хураамж, эцэслэн баталсан гүйлгээний шалгалт, нууцлалтай тооцоо, Kaigi, Парламентын саналын хуудас, SoraFS, Kagemusha хэтэвчид зориулсан функцүүдийг зарладаг. [Гүүрийн README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) тэдгээрийн аюулгүй байдлын дүрмийг тайлбарласан.
