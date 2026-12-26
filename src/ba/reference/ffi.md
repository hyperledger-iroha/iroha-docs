---
translation_locale: ba
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# Сит функциялар интерфейстары (FFI) {#foreign-function-interfaces-ffi}

Swift, Kotlin, Java һәм .NET өсөн SDK Iroha-ның Rust кодын платформа өсөн йыйылған бер китапхана — `connect_norito_bridge` аша саҡыра. Был биттә китапхананың нимә эшләгәне, һәр SDK-ның уны нисек тейәгәне һәм уны C менән ярашлы үҙ кодығыҙҙан нисек саҡырырға икәне аңлатыла.

Ҡушымталарҙың күбеһе китапхананы бер ҡасан да туранан-тура саҡырмай. Һеҙҙең программалау теле өсөн [SDK](/ba/guide/tutorials/index.md) булһа, уны ҡулланығыҙ.

## FFI ни өсөн кәрәк {#why-ffi}

Сит функциялар интерфейсы (FFI) бер телдә яҙылған кодҡа икенсе телдәге кодты саҡырырға мөмкинлек бирә. Бәләкәй генә айырма ла хәүефһеҙлеккә зыян килтерерлек ғәмәлдәрҙе һәр SDK бер үк Rust коды ярҙамында башҡарһын өсөн Iroha ошо интерфейсты ҡуллана:

- аккаунт адрестарын, домен исемдәрен һәм башҡа исемдәрҙе тикшереү
- инструкцияларҙы кодлау һәм транзакцияларға ҡул ҡуйыу
- йәшерен күсереүҙәр һәм Kaigi аша йәшерен шылтыратыуҙар өсөн мәғлүмәтте асмайынса иҫбатлауҙар төҙөү һәм тикшереү
- Kagemusha офлайн янсығын эшләтеү

Китапхананы тейәй алмаған SDK был ғәмәлдәр өсөн хата ҡайтара. Ул запас вариант итеп башҡа кодты ҡулланмай.

## Һәр SDK платформа кодын нисек тейәй {#how-each-sdk-loads-native-code}

| SDK | Платформа китапханаһы | Тейәү ысулы |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | Swift Package Manager бәйләгән статик `NoritoBridge.xcframework` |
| Kotlin һәм Java | `connect_norito_bridge` | JNI аша. Android пакеттарына китапхана индерелгән, ә хосттағы JVM һынауҙары `IROHA_NATIVE_LIBRARY_PATH` үҙгәреүсеһендә күрһәтелгән каталогты уҡый |
| C# / .NET | `connect_norito_bridge` | P/Invoke аша. NuGet пакетында `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` һәм `win-x64` өсөн йыйылмалар бар |
| JavaScript / TypeScript | `iroha_js_host` | `npm run build:native` менән йыйылған Node.js өҫтәмәһе. Браузер өсөн инеү нөктәләре уны ҡулланмай |
| Python | `iroha_native._crypto` | Айырым `iroha-native` wheel пакетындағы Python киңәйтеү модуле |
| Rust | Юҡ | Ҡушымталар Rust крейттарын туранан-тура ҡуллана |

JavaScript һәм Python китапханалары — айырым Rust крейттары. Был биттең артабанғы өлөшө `connect_norito_bridge` китапханаһына арналған.

## Күперҙе йыйыу {#build-the-bridge}

Уны SDK һәм төйөн менән бер үк сығанаҡ код версияһынан йыйығыҙ:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

Йыйыу һөҙөмтәһендә динамик китапхана, статик китапхана һәм Rust китапханаһы булдырыла. C телендәге иғландар [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h) файлында. Apple платформалары өсөн [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh) скриптын ҡулланығыҙ. Ул китапхананы Swift Package Manager өсөн пакетҡа йыя.

## Тәүҙә версияны тикшереү {#check-the-version-first}

Китапханала һәм уның баш файлында ABI (ҡушымталарҙың бинар интерфейсы) версияһы бер үк булырға тейеш. Башҡа функцияларҙы саҡырғансы версияларҙы сағыштырығыҙ һәм улар айырылһа, эште туҡтатығыҙ:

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

Сығанаҡ кодтың был редакцияһында интерфейс версияһы — `34`. Һан үҙе генә функцияның барлығын иҫбатламай, шуға күрә китапхананы эш барышында тейәгән программа үҙенә кәрәкле һәр функцияны ла эҙләп табырға тейеш.

## Саҡырыу ҡағиҙәләре {#calling-rules}

C функциялары бер үк тәртиптә эшләй:

- **Ҡайтарылған ҡиммәт.** `0` — уңыш билдәһе. Кире һан — хата коды. Баш файлда кодтарҙың исемдәре бирелә һәм был ҡағиҙәнән айырылған һәр функция тасуирлана.
- **Инеү мәғлүмәттәре.** Күрһәткес һәм оҙонлоҡ тапшырығыҙ. Текст юлдары UTF-8 форматында яҙыла, аҙаҡтарына нулле байт ҡуйыу кәрәкмәй.
- **Сығыу мәғлүмәттәре.** Күрһәткестең адресын һәм оҙонлоҡто һаҡлаусы үҙгәреүсенең адресын тапшырығыҙ. Ғәмәл уңышлы үтһә, китапхана буфер өсөн хәтер бүлә һәм ике адрес буйынса ла ҡиммәттәрҙе яҙа.
- **Хужа булыу.** Ҡайтарылған буферға һеҙ хужа, уны `connect_norito_free` ярҙамында бушатырға тейешһегеҙ. C телендәге `free` функцияһын ҡулланмағыҙ.
- **Йәшерен мәғлүмәттәр.** `iroha_privacy_*` функциялары ҡайтарған буферҙарҙы `iroha_privacy_free_buffer` ярҙамында бушатығыҙ. Ул хәтерҙәге мәғлүмәттәрҙе лә юя.

::: warning

Китапхана күрһәткестең дөрөҫлөгөн тикшерә алмай. Оҙонлоҡ дөрөҫ күрһәтелмәһә, буфер бушатылғандан һуң ҡулланылһа йәки сығыу һәм инеү мәғлүмәттәренең хәтер өлкәләре киҫешһә, программаның үҙен нисек тотасағы билдәләнмәгән.

:::

## Миҫал {#example}

Был функция аккаунт адресын бер селтәр өсөн тикшерә һәм аккаунттың 50 байтлыҡ ID-һын уҡый:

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

Дүртенсе аргумент `network` ҡиммәтенең көтөлгән сылбыр дискриминанты булыуын күрһәтә. Адрес дөрөҫ булмаһа, функция `-200` ҡайтара, ә `error` ҡырында JSON форматында тасуирлама була. Форматты [I105 форматындағы аккаунт адрестары](./i105.md) бүлегендә ҡарағыҙ.

## Йыш ҡулланылған функциялар {#common-functions}

| Бурыс | Функция |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Аккаунт адресын уҡыу йәки яҙыу | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Асыҡ асҡыс буйынса аккаунтты билдәләр алдынан асҡысты тикшереү | `connect_norito_account_public_key_admit_v1` |
| `domain.dataspace` рәүешендәге исемде тикшереү | `connect_norito_domain_id_validate_v1` |
| Исемде тикшереү | `connect_norito_name_validate_v1` |
| Транзакцияның кодланған файҙалы мәғлүмәттәренә ҡул ҡуйыу | `connect_norito_sign_transaction_payload_v1` |
| Ҡул ҡуйылған транзакцияны JSON форматында күрһәтеү | `connect_norito_decode_signed_transaction_json_v1` |
| Бер инструкцияны Norito-ның ике урынлаштырыу схемаһының береһенән икенсеһенә күсереү | `connect_norito_transcode_instruction_v1` |

[Norito-ла мәғлүмәттәрҙе урынлаштырыу схемаһына](./norito.md) бәйле функциялар уны аргумент итеп ҡабул итә. Мөмкин булған ҡиммәттәр — `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) йәки `CONNECT_NORITO_LAYOUT_DENSE` (`1`). Китапхана бер ҡасан да байттарға ҡарап схеманы фаразламай.

Баш файлда шулай уҡ ваҡлап һатыуҙағы комиссиялар, реестрҙа раҫланған транзакцияларҙы тикшереү, йәшерен иҫәпләшеүҙәр, Kaigi, Парламентта тауыш биреү бюллетендәре, SoraFS һәм Kagemusha янсығы өсөн функциялар иғлан ителгән. Уларҙың хәүефһеҙлек ҡағиҙәләре [күперҙең README файлында](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) тасуирлана.
