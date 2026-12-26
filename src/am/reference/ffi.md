---
translation_locale: am
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የውጭ ተግባራት መገናኛዎች (FFI) {#foreign-function-interfaces-ffi}

የSwift፣ Kotlin፣ Java እና .NET SDK የIroha የRust ኮድን በአንድ የሥርዓቱ ላይብረሪ `connect_norito_bridge` በኩል ይጠራሉ። ይህ ገጽ ላይብረሪው ምን እንደሚሠራ፣ እያንዳንዱ SDK እንዴት እንደሚጭነውና ከC ጋር ከሚስማማው የራስዎ ኮድ እንዴት እንደሚጠሩት ያብራራል።

አብዛኛዎቹ መተግበሪያዎች ላይብረሪውን በቀጥታ ፈጽሞ አይጠሩም። ለቋንቋዎ የሚሆን [SDK](/am/guide/tutorials/index.md) ካለ ይጠቀሙበት።

## FFI ለምን ያስፈልጋል {#why-ffi}

የውጭ ተግባራት መገናኛ (FFI) በአንድ ቋንቋ የተጻፈ ኮድ በሌላ ቋንቋ የተጻፈን ኮድ እንዲጠራ ያስችላል። በሚከተሉት ክዋኔዎች ላይ ትንሽ ልዩነት እንኳን የደህንነት ችግር ሊፈጥር ይችላል። ስለዚህ እያንዳንዱ SDK በRust የተጻፈውን አንድ ወጥ ኮድ እንዲያስኬድ Iroha ይህን መገናኛ ይጠቀማል፦

- የመለያ አድራሻዎችን፣ የጎራ ስሞችንና ሌሎች ስሞችን መፈተሽ
- ትእዛዞችን ወደ ኮድ መቀየርና ግብይቶችን መፈረም
- ለግል ዝውውሮችና ለKaigi የግል ጥሪዎች የዜሮ ዕውቀት ማስረጃዎችን መፍጠርና ማረጋገጥ
- ከመረብ ውጭ የሚሠራውን የKagemusha የኪስ ቦርሳ ማስኬድ

ላይብረሪውን መጫን ያልቻለ SDK ለእነዚህ ክዋኔዎች ስህተት ያሳውቃል። ሌላ አተገባበር እንደ መጠባበቂያ አማራጭ አይጠቀምም።

## እያንዳንዱ SDK የሥርዓቱን ኮድ እንዴት እንደሚጭን {#how-each-sdk-loads-native-code}

| SDK | የሥርዓቱ ላይብረሪ | የአጫጫን ዘዴ |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | በSwift Package Manager የሚያያዝ ቋሚ `NoritoBridge.xcframework` |
| Kotlin እና Java | `connect_norito_bridge` | JNI። የAndroid ጥቅሎች ያካትቱታል። በአስተናጋጅ ኮምፒውተሩ ላይ የሚካሄዱ የJVM ሙከራዎች በ`IROHA_NATIVE_LIBRARY_PATH` የተገለጸውን ማውጫ ያነባሉ |
| C# / .NET | `connect_norito_bridge` | P/Invoke። የNuGet ጥቅሉ ለ`linux-x64`፣ `linux-arm64`፣ `osx-x64`፣ `osx-arm64` እና `win-x64` የተዘጋጁ ግንባታዎችን ይዟል |
| JavaScript / TypeScript | `iroha_js_host` | በ`npm run build:native` የተገነባ የNode.js ተጨማሪ ሞጁል። የአሳሽ መግቢያ ነጥቦች አይጠቀሙበትም |
| Python | `iroha_native._crypto` | ለብቻው በሚቀርበው የ`iroha-native` ዊል ጥቅል ውስጥ ያለ የPython ቅጥያ ሞጁል |
| Rust | የለም | መተግበሪያዎቹ የRust ክሬቶችን በቀጥታ ይጠቀማሉ |

የJavaScript እና Python ላይብረሪዎች የተለያዩ የRust ክሬቶች ናቸው። የገጹ ቀሪ ክፍል ስለ `connect_norito_bridge` ያብራራል።

## ድልድዩን ይገንቡ {#build-the-bridge}

ከSDK እና ከኖዱ ጋር ከአንድ የምንጭ ኮድ ክለሳ ይገንቡት፦

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

ግንባታው ተለዋዋጭ ላይብረሪ፣ ቋሚ ላይብረሪና የRust ላይብረሪ ያመነጫል። የC መግለጫዎቹ በ[`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h) ውስጥ ይገኛሉ። ለApple መድረኮች ላይብረሪውን ለSwift Package Manager በጥቅል የሚያዘጋጀውን [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh) ይጠቀሙ።

## መጀመሪያ ስሪቱን ይፈትሹ {#check-the-version-first}

ላይብረሪውና የራስጌ ፋይሉ አንድ የABI (የመተግበሪያ ሁለትዮሽ መገናኛ) ስሪት ይጋራሉ። ሌላ ማንኛውንም ጥሪ ከማድረግዎ በፊት ስሪቶቹን ያነጻጽሩ፣ ከተለያዩም ያቁሙ፦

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

በዚህ ክለሳ ያለው ስሪት `34` ነው። ቁጥሩ ብቻውን አንድ ተግባር መኖሩን ስለማያረጋግጥ በሚሠራበት ጊዜ ላይብረሪውን የሚጭን ፕሮግራም የሚያስፈልጉትን ተግባሮች እያንዳንዳቸውን መፈለግም አለበት።

## የጥሪ ደንቦች {#calling-rules}

የC ተግባሮች የሚከተሉት አንድ ዓይነት አሠራር ነው፦

- **የሚመለስ እሴት።** `0` ስኬትን ያመለክታል። አሉታዊ ቁጥር የስህተት ኮድ ነው። የራስጌ ፋይሉ የኮዶቹን ስም ይዘረዝራል፣ ከዚህ አሠራር የሚለይ ማንኛውንም ተግባርም ይገልጻል።
- **ግብዓት።** ጠቋሚና ርዝመት ያስተላልፉ። ሕብረቁምፊዎች በUTF-8 የተጻፉ ሲሆኑ በመጨረሻቸው ዜሮ ባይት አያስፈልጋቸውም።
- **ውጤት።** የጠቋሚውን አድራሻና የርዝመቱን አድራሻ ያስተላልፉ። ጥሪው ሲሳካ ላይብረሪው ጊዜያዊ ማከማቻ ይመድብና ሁለቱንም እሴቶች ይሞላል።
- **ባለቤትነት።** የተመለሰው ጊዜያዊ ማከማቻ ባለቤት እርስዎ ስለሆኑ በ`connect_norito_free` ነፃ ማድረግ አለብዎት። የC ተግባር የሆነውን `free` አይጠቀሙ።
- **የግል ውሂብ።** የ`iroha_privacy_*` ተግባሮች የሚመልሷቸውን ጊዜያዊ ማከማቻዎች በ`iroha_privacy_free_buffer` ነፃ ያድርጉ። ይህ ተግባር በማህደረ ትውስታው ውስጥ ያለውን ውሂብም ያጠፋል።

::: warning

ላይብረሪው ጠቋሚ ትክክል መሆኑን ማረጋገጥ አይችልም። ርዝመቱ ከተሳሳተ፣ ጊዜያዊ ማከማቻን ነፃ ከተደረገ በኋላ ከተጠቀሙበት ወይም የውጤቱ ማከማቻ ከግብዓቱ ማከማቻ ጋር ከተደራረበ ፕሮግራሙ ምን እንደሚያደርግ አልተወሰነም።

:::

## ምሳሌ {#example}

ይህ ተግባር የመለያ አድራሻ ለአንድ መረብ ትክክል መሆኑን ይፈትሽና ባለ50 ባይት የመለያ ID ያነባል፦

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

አራተኛው ግቤት `network` የሚጠበቀው የሰንሰለት መለያ ቁጥር መሆኑን ይገልጻል። አድራሻው ስህተት ከሆነ ተግባሩ `-200` ይመልሳል፣ `error` ደግሞ የJSON መግለጫ ይይዛል። ቅርጹን ለማየት [የI105 መለያ አድራሻዎችን](./i105.md) ይመልከቱ።

## በብዛት ጥቅም ላይ የሚውሉ ተግባሮች {#common-functions}

| ሥራ | ተግባር |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| የመለያ አድራሻ ማንበብ ወይም መጻፍ | `connect_norito_account_address_parse`፣ `connect_norito_account_address_render` |
| ከይፋዊ ቁልፍ መለያ ከማመንጨት በፊት ቁልፉን መፈተሽ | `connect_norito_account_public_key_admit_v1` |
| የ`domain.dataspace` ስም መፈተሽ | `connect_norito_domain_id_validate_v1` |
| ስም መፈተሽ | `connect_norito_name_validate_v1` |
| ወደ ኮድ የተቀየረ የግብይት ይዘት መፈረም | `connect_norito_sign_transaction_payload_v1` |
| የተፈረመ ግብይትን በJSON ቅርጽ ማሳየት | `connect_norito_decode_signed_transaction_json_v1` |
| አንድን ትእዛዝ ከአንዱ የNorito አቀማመጥ ወደ ሌላው መቀየር | `connect_norito_transcode_instruction_v1` |

በ[Norito አቀማመጥ](./norito.md) ላይ የሚመረኮዙ ተግባሮች አቀማመጡን እንደ ግቤት ይቀበላሉ። እሴቱ `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) ወይም `CONNECT_NORITO_LAYOUT_DENSE` (`1`) ነው። ላይብረሪው ከባይቶቹ ተነስቶ አቀማመጡን ፈጽሞ አይገምትም።

የራስጌ ፋይሉ ለችርቻሮ የአገልግሎት ክፍያዎች፣ የጸደቁ ግብይቶችን ለመፈተሽ፣ በግል ሒሳብ ለማወራረድ፣ ለKaigi፣ ለፓርላማው የድምፅ መስጫዎች፣ ለSoraFS እና ለKagemusha የኪስ ቦርሳ የሚያገለግሉ ተግባሮችንም ይገልጻል። [የድልድዩ README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) የደህንነት ደንቦቻቸውን ያብራራል።
