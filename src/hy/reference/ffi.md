---
translation_locale: hy
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Արտաքին ֆունկցիաների ինտերֆեյսներ (FFI) {#foreign-function-interfaces-ffi}

Swift, Kotlin, Java և .NET SDK-ները Iroha-ի Rust կոդը կանչում են մեկ նատիվ գրադարանի միջոցով՝ `connect_norito_bridge`։ Այս էջը բացատրում է, թե ինչ է անում գրադարանը, ինչպես է այն բեռնում յուրաքանչյուր SDK և ինչպես այն կանչել C-ի հետ համատեղելի ձեր սեփական կոդից։

Հավելվածների մեծ մասը գրադարանն ուղղակիորեն երբեք չի կանչում։ Օգտագործեք [SDK](/hy/guide/tutorials/index.md), եթե այն գոյություն ունի ձեր լեզվի համար։

## Ինչու FFI {#why-ffi}

Արտաքին ֆունկցիաների ինտերֆեյսը (FFI) մի լեզվով գրված կոդին թույլ է տալիս կանչել մեկ այլ լեզվով գրված կոդ։ Iroha-ն այն օգտագործում է, որպեսզի յուրաքանչյուր SDK գործարկի նույն Rust իրականացումն այնպիսի գործողությունների համար, որոնցում փոքր տարբերությունն անգամ անվտանգության խնդիր կլիներ՝

- հաշիվների հասցեների, դոմենների անունների և այլ անունների ստուգում
- հրահանգների կոդավորում և գործարքների ստորագրում
- գաղտնի փոխանցումների և Kaigi-ի գաղտնի զանգերի համար զրոյական գիտելիքի ապացույցների ստեղծում և ստուգում
- Kagemusha անցանց դրամապանակի աշխատանքը

Գրադարանը բեռնել չկարողացող SDK-ն այս գործողությունների համար հայտնում է սխալ։ Այն չի անցնում այլ իրականացման։

## Ինչպես է յուրաքանչյուր SDK բեռնում նատիվ կոդը {#how-each-sdk-loads-native-code}

| SDK | Նատիվ գրադարան | Ինչպես է բեռնվում |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | Ստատիկ `NoritoBridge.xcframework`, որը կապակցում է Swift Package Manager-ը |
| Kotlin և Java | `connect_norito_bridge` | JNI։ Android փաթեթները ներառում են այն. հիմնական համակարգչի JVM թեստերը կարդում են `IROHA_NATIVE_LIBRARY_PATH`-ում նշված գրացուցակը |
| C# / .NET | `connect_norito_bridge` | P/Invoke։ NuGet փաթեթը պարունակում է կառուցվածքներ `linux-x64`, `linux-arm64`, `osx-x64`, `osx-arm64` և `win-x64` հարթակների համար |
| JavaScript / TypeScript | `iroha_js_host` | Node.js հավելում, որը կառուցվում է `npm run build:native`-ով. դիտարկիչի մուտքի կետերն այն չեն օգտագործում |
| Python | `iroha_native._crypto` | Python-ի ընդլայնման մոդուլ առանձին `iroha-native` wheel փաթեթում |
| Rust | Չկա | Հավելվածներն ուղղակիորեն օգտագործում են Rust crate-ները |

JavaScript-ի և Python-ի գրադարանները առանձին Rust crate-ներ են։ Էջի մնացած մասը վերաբերում է `connect_norito_bridge`-ին։

## Կամրջի կառուցում {#build-the-bridge}

Այն կառուցեք սկզբնական կոդի նույն վերանայումից, ինչ SDK-ն և հանգույցը՝

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

Կառուցման արդյունքում ստացվում են դինամիկ գրադարան, ստատիկ գրադարան և Rust գրադարան։ C-ի հայտարարությունները [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h)-ում են։ Apple-ի հարթակների համար օգտագործեք [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh), որը գրադարանը փաթեթավորում է Swift Package Manager-ի համար։

## Նախ՝ տարբերակի ստուգում {#check-the-version-first}

Գրադարանը և դրա վերնագրային ֆայլն ունեն ABI-ի (հավելվածի երկուական ինտերֆեյսի) մեկ ընդհանուր տարբերակ։ Համեմատեք դրանք ցանկացած այլ կանչից առաջ և կանգ առեք, եթե տարբերվում են՝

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

Այս վերանայման տարբերակը `34` է։ Միայն համարը չի ապացուցում, որ ֆունկցիան առկա է, ուստի գրադարանը կատարման ժամանակ բեռնող ծրագիրը պետք է նաև որոնի իրեն անհրաժեշտ յուրաքանչյուր ֆունկցիա։

## Կանչի կանոններ {#calling-rules}

C-ի ֆունկցիաները հետևում են նույն ձևանմուշին՝

- **Վերադարձվող արժեք։** `0` նշանակում է հաջողություն։ Բացասական թիվը սխալի կոդ է։ Վերնագրային ֆայլում նշված են կոդերը և նկարագրված է յուրաքանչյուր ֆունկցիա, որն այլ կերպ է աշխատում։
- **Մուտք։** Փոխանցեք ցուցիչ և երկարություն։ Տողերը UTF-8 են և չեն պահանջում վերջում զրոյական բայթ։
- **Ելք։** Փոխանցեք ցուցիչի հասցեն և երկարության հասցեն։ Հաջողության դեպքում գրադարանը հատկացնում է բուֆեր և լրացնում երկուսն էլ։
- **Սեփականություն։** Վերադարձված բուֆերը ձերն է, և այն պետք է ազատեք `connect_norito_free`-ով։ Մի օգտագործեք C-ի `free` ֆունկցիան։
- **Գաղտնի տվյալներ։** `iroha_privacy_*` ֆունկցիաներից ստացված բուֆերներն ազատեք `iroha_privacy_free_buffer`-ով, որը նաև ջնջում է հիշողության պարունակությունը։

::: warning

Գրադարանը չի կարող ստուգել ցուցիչի վավերությունը։ Սխալ երկարությունը, ազատումից հետո օգտագործված բուֆերը կամ մուտքի հետ համընկնող ելքը հանգեցնում են չսահմանված վարքի։

:::

## Օրինակ {#example}

Այս ֆունկցիան ստուգում է հաշվի հասցեն մեկ ցանցի համար և կարդում հաշվի 50 բայթանոց ID-ն՝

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

Չորրորդ արգումենտը նշում է, որ `network`-ը շղթայի ակնկալվող տարբերիչն է։ Եթե հասցեն սխալ է, ֆունկցիան վերադարձնում է `-200`, իսկ `error`-ը պարունակում է JSON նկարագրություն։ Ձևաչափի մասին տե՛ս [Հաշիվների I105 հասցեներ](./i105.md)։

## Հաճախ օգտագործվող ֆունկցիաներ {#common-functions}

| Խնդիր | Ֆունկցիա |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Հաշվի հասցեի ընթերցում կամ գրում | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| Հանրային բանալու ստուգում՝ դրանից հաշիվ ստանալուց առաջ | `connect_norito_account_public_key_admit_v1` |
| `domain.dataspace` անվան ստուգում | `connect_norito_domain_id_validate_v1` |
| Անվան ստուգում | `connect_norito_name_validate_v1` |
| Գործարքի կոդավորված բովանդակության ստորագրում | `connect_norito_sign_transaction_payload_v1` |
| Ստորագրված գործարքի ցուցադրում որպես JSON | `connect_norito_decode_signed_transaction_json_v1` |
| Մեկ հրահանգի փոխակերպում Norito-ի երկու դասավորությունների միջև | `connect_norito_transcode_instruction_v1` |

[Norito-ի դասավորությունից](./norito.md) կախված ֆունկցիաներն այն ընդունում են որպես արգումենտ՝ `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) կամ `CONNECT_NORITO_LAYOUT_DENSE` (`1`)։ Գրադարանը երբեք չի փորձում դասավորությունը կռահել բայթերից։

Վերնագրային ֆայլը հայտարարում է նաև ֆունկցիաներ մանրածախ միջնորդավճարների, ամրագրված գործարքների ստուգումների, գաղտնի վերջնահաշվարկների, Kaigi-ի, Խորհրդարանի քվեաթերթիկների, SoraFS-ի և Kagemusha դրամապանակի համար։ Դրանց անվտանգության կանոնները նկարագրված են [կամրջի README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md)-ում։
