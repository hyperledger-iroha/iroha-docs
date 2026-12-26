---
translation_locale: ru
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Интерфейсы внешних функций (FFI) {#foreign-function-interfaces-ffi}

SDK для Swift, Kotlin, Java и .NET вызывают код Iroha на Rust через одну нативную библиотеку, `connect_norito_bridge`. На этой странице объясняется, что делает библиотека, как её загружает каждый SDK и как вызывать её из собственного кода, совместимого с C.

Большинство приложений никогда не вызывают библиотеку напрямую. Если для вашего языка есть [SDK](/ru/guide/tutorials/index.md), используйте его.

## Зачем нужен FFI {#why-ffi}

Интерфейс внешних функций (FFI) позволяет коду на одном языке вызывать код на другом. Iroha использует его, чтобы каждый SDK выполнял одну и ту же реализацию на Rust для тех операций, где небольшое расхождение стало бы проблемой безопасности:

- проверка адресов аккаунтов, имён доменов и других имён
- кодирование инструкций и подписание транзакций
- создание и проверка доказательств с нулевым разглашением для приватных переводов и приватных звонков Kaigi
- работа офлайн-кошелька Kagemusha

Если SDK не может загрузить библиотеку, он сообщает об ошибке при этих операциях. К другой реализации он не переходит.

## Как каждый SDK загружает нативный код {#how-each-sdk-loads-native-code}

| SDK | Нативная библиотека | Как загружается |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | Статический `NoritoBridge.xcframework`, который подключает Swift Package Manager |
| Kotlin и Java | `connect_norito_bridge` | JNI. Пакеты Android уже содержат библиотеку; тесты JVM на хосте читают каталог из `IROHA_NATIVE_LIBRARY_PATH` |
| C# / .NET | `connect_norito_bridge` | P/Invoke. Пакет NuGet содержит сборки для `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` и `win-x64` |
| JavaScript / TypeScript | `iroha_js_host` | Дополнение Node.js, которое собирается командой `npm run build:native`; точки входа для браузера его не используют |
| Python | `iroha_native._crypto` | Модуль расширения Python в отдельном пакете wheel `iroha-native` |
| Rust | Нет | Приложения используют крейты Rust напрямую |

Библиотеки для JavaScript и Python — это отдельные крейты Rust. Далее на этой странице рассматривается `connect_norito_bridge`.

## Сборка моста {#build-the-bridge}

Соберите его из той же ревизии исходного кода, что и SDK и узел:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

В результате сборки получаются динамическая библиотека, статическая библиотека и библиотека Rust. Объявления C находятся в [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h). Для платформ Apple используйте [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh): этот скрипт собирает библиотеку в пакет для Swift Package Manager.

## Сначала проверьте версию {#check-the-version-first}

У библиотеки и её заголовочного файла одна версия ABI (двоичного интерфейса приложений). Сравните их до любого другого вызова и остановитесь, если они различаются:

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

В этой ревизии версия — `34`. Одно это число не доказывает, что функция присутствует, поэтому программа, которая загружает библиотеку во время выполнения, должна также найти каждую нужную ей функцию.

## Правила вызова {#calling-rules}

Функции C следуют одному и тому же шаблону:

- **Возвращаемое значение.** `0` означает успех. Отрицательное число — это код ошибки. В заголовочном файле приведены названия кодов и описаны функции, которые ведут себя иначе.
- **Входные данные.** Передайте указатель и длину. Строки имеют кодировку UTF-8, и завершающий нулевой байт им не нужен.
- **Выходные данные.** Передайте адрес указателя и адрес длины. При успехе библиотека выделяет буфер и заполняет оба значения.
- **Владение.** Возвращённый буфер принадлежит вам, и его нужно освободить с помощью `connect_norito_free`. Не используйте функцию C `free`.
- **Приватные данные.** Буферы из функций `iroha_privacy_*` освобождайте с помощью `iroha_privacy_free_buffer`: эта функция также стирает память.

::: warning

Библиотека не может проверить, что указатель действителен. Неверная длина, использование буфера после освобождения или выходные данные, перекрывающие входные, приводят к неопределённому поведению.

:::

## Пример {#example}

Эта функция проверяет адрес аккаунта для одной сети и читает его 50-байтовый ID аккаунта:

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

Четвёртый аргумент указывает, что `network` — это ожидаемый дискриминант цепочки. Если адрес неверен, функция возвращает `-200`, а `error` содержит описание в формате JSON. Формат описан в разделе [Адреса аккаунтов I105](./i105.md).

## Часто используемые функции {#common-functions}

| Задача | Функция |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Прочитать или записать адрес аккаунта | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Проверить открытый ключ, прежде чем выводить из него аккаунт | `connect_norito_account_public_key_admit_v1` |
| Проверить имя `domain.dataspace` | `connect_norito_domain_id_validate_v1` |
| Проверить имя | `connect_norito_name_validate_v1` |
| Подписать закодированную полезную нагрузку транзакции | `connect_norito_sign_transaction_payload_v1` |
| Показать подписанную транзакцию в формате JSON | `connect_norito_decode_signed_transaction_json_v1` |
| Преобразовать одну инструкцию между двумя раскладками Norito | `connect_norito_transcode_instruction_v1` |

Функции, которые зависят от [раскладки Norito](./norito.md), принимают её как аргумент: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) или `CONNECT_NORITO_LAYOUT_DENSE` (`1`). Библиотека никогда не угадывает раскладку по байтам.

Заголовочный файл также объявляет функции для розничных комиссий, проверок зафиксированных транзакций, приватных расчётов, Kaigi, бюллетеней Парламента, SoraFS и кошелька Kagemusha. Их правила безопасности описаны в [файле README моста](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md).
