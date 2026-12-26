---
translation_locale: kk
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Сыртқы функция интерфейстері (FFI) {#foreign-function-interfaces-ffi}

Swift, Kotlin, Java және .NET SDK нұсқалары Iroha жүйесінің Rust кодын бір нативті `connect_norito_bridge` кітапханасы арқылы шақырады. Бұл бетте кітапхананың не істейтіні, оны әр SDK қалай жүктейтіні және C тілімен үйлесімді өз кодыңыздан қалай шақыруға болатыны түсіндіріледі.

Қолданбалардың көпшілігі кітапхананы ешқашан тікелей шақырмайды. Тіліңізге арналған [SDK](/kk/guide/tutorials/index.md) бар болса, соны пайдаланыңыз.

## FFI не үшін керек {#why-ffi}

Сыртқы функция интерфейсі (FFI) бір тілдегі кодқа басқа тілдегі кодты шақыруға мүмкіндік береді. Кішкентай айырмашылықтың өзі қауіпсіздік мәселесіне айналатын операцияларда әр SDK бірдей Rust іске асырылымын орындауы үшін Iroha осы интерфейсті пайдаланады:

- аккаунт мекенжайларын, домен атауларын және басқа атауларды тексеру
- нұсқауларды кодтау және транзакцияларға қол қою
- құпия аударымдар мен құпия Kaigi қоңыраулары үшін нөлдік білімді дәлелдемелерді жасау және тексеру
- Kagemusha офлайн әмиянын іске қосу

Кітапхананы жүктей алмаған SDK бұл операциялар үшін қате хабарлайды. Ол басқа іске асырылымға ауыспайды.

## Әр SDK нативті кодты қалай жүктейді {#how-each-sdk-loads-native-code}

| SDK | Нативті кітапхана | Қалай жүктеледі |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | Swift Package Manager байланыстыратын статикалық `NoritoBridge.xcframework` |
| Kotlin және Java | `connect_norito_bridge` | JNI. Android пакеттерінің ішінде бар; хосттағы JVM сынақтары `IROHA_NATIVE_LIBRARY_PATH` ішіндегі каталогты оқиды |
| C# / .NET | `connect_norito_bridge` | P/Invoke. NuGet пакетінде `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` және `win-x64` құрастырылымдары бар |
| JavaScript / TypeScript | `iroha_js_host` | `npm run build:native` арқылы құрастырылатын Node.js қосымша модулі; браузердің кіру нүктелері оны пайдаланбайды |
| Python | `iroha_native._crypto` | Бөлек `iroha-native` wheel пакетіндегі Python кеңейтім модулі |
| Rust | Жоқ | Қолданбалар Rust крейттерін тікелей пайдаланады |

JavaScript және Python кітапханалары — бөлек Rust крейттері. Беттің қалған бөлігі `connect_norito_bridge` кітапханасына арналған.

## Көпір кітапханасын құрастыру {#build-the-bridge}

Оны SDK және түйінмен бірдей бастапқы код ревизиясынан құрастырыңыз:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

Құрастыру нәтижесінде динамикалық кітапхана, статикалық кітапхана және Rust кітапханасы шығады. C жарияланымдары [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h) файлында орналасқан. Apple платформалары үшін кітапхананы Swift Package Manager пакетіне жинайтын [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh) скриптін пайдаланыңыз.

## Алдымен нұсқаны тексеру {#check-the-version-first}

Кітапхана мен оның тақырып файлының ортақ ABI (қолданбаның екілік интерфейсі) нұсқасы бар. Кез келген басқа шақырудан бұрын оларды салыстырып, өзгеше болса, тоқтаңыз:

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

Осы ревизиядағы нұсқа — `34`. Санның өзі функцияның бар екенін дәлелдемейді, сондықтан кітапхананы орындау кезінде жүктейтін бағдарлама өзіне қажет әр функцияны да іздеп табуы тиіс.

## Шақыру ережелері {#calling-rules}

C функциялары бірдей үлгіні ұстанады:

- **Қайтарылатын мән.** `0` сәттілікті білдіреді. Теріс сан — қате коды. Тақырып файлы кодтарды атайды және өзгеше жұмыс істейтін функцияларды сипаттайды.
- **Кіріс.** Көрсеткіш пен ұзындықты беріңіз. Жолдар UTF-8 кодтауында болады және соңында нөлдік байтты қажет етпейді.
- **Шығыс.** Көрсеткіштің адресін және ұзындықтың адресін беріңіз. Сәтті орындалса, кітапхана буфер бөліп, екеуін де толтырады.
- **Иелік.** Қайтарылған буфердің иесі — сіз, оны `connect_norito_free` арқылы босатуыңыз тиіс. C тілінің `free` функциясын пайдаланбаңыз.
- **Құпия деректер.** `iroha_privacy_*` функцияларынан алынған буферлерді `iroha_privacy_free_buffer` арқылы босатыңыз, ол жадты да тазалайды.

::: warning

Кітапхана көрсеткіштің жарамды екенін тексере алмайды. Қате ұзындық, босатылғаннан кейін пайдаланылған буфер немесе кіріспен қабаттасатын шығыс анықталмаған әрекетке әкеледі.

:::

## Мысал {#example}

Бұл функция аккаунт мекенжайын бір желі үшін тексеріп, оның 50 байттық аккаунт ID-ін оқиды:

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

Төртінші аргумент `network` күтілетін тізбек дискриминанты екенін көрсетеді. Мекенжай қате болса, функция `-200` қайтарады, ал `error` ішінде JSON сипаттамасы болады. Пішімін [I105 аккаунт мекенжайлары](./i105.md) бетінен қараңыз.

## Жиі қолданылатын функциялар {#common-functions}

| Тапсырма | Функция |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Аккаунт мекенжайын оқу немесе жазу | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Аккаунт шығармас бұрын ашық кілтті тексеру | `connect_norito_account_public_key_admit_v1` |
| `domain.dataspace` атауын тексеру | `connect_norito_domain_id_validate_v1` |
| Атауды тексеру | `connect_norito_name_validate_v1` |
| Кодталған транзакция мазмұнына қол қою | `connect_norito_sign_transaction_payload_v1` |
| Қол қойылған транзакцияны JSON түрінде көрсету | `connect_norito_decode_signed_transaction_json_v1` |
| Бір нұсқауды екі Norito орналасуының арасында түрлендіру | `connect_norito_transcode_instruction_v1` |

[Norito орналасуына](./norito.md) тәуелді функциялар оны аргумент ретінде қабылдайды: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) немесе `CONNECT_NORITO_LAYOUT_DENSE` (`1`). Кітапхана орналасуды ешқашан байттардан болжап анықтамайды.

Тақырып файлы бөлшек комиссияларға, бекітілген транзакцияларды тексеруге, құпия есеп айырысуларға, Kaigi мүмкіндігіне, Парламент бюллетеньдеріне, SoraFS жүйесіне және Kagemusha әмиянына арналған функцияларды да жариялайды. Олардың қауіпсіздік ережелері [көпірдің README файлында](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) сипатталған.
