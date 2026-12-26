---
translation_locale: ur
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# فارن فنکشن انٹرفیسز (FFI) {#foreign-function-interfaces-ffi}

Swift، Kotlin، Java اور .NET کے SDK Iroha کے Rust کوڈ کو ایک ہی نیٹو لائبریری `connect_norito_bridge` کے ذریعے کال کرتے ہیں۔ یہ صفحہ بتاتا ہے کہ لائبریری کیا کرتی ہے، ہر SDK اسے کیسے لوڈ کرتا ہے، اور C سے مطابقت رکھنے والے اپنے کوڈ سے اسے کیسے کال کیا جائے۔

زیادہ تر ایپلیکیشنز لائبریری کو کبھی براہِ راست کال نہیں کرتیں۔ اگر آپ کی زبان کے لیے [SDK](/ur/guide/tutorials/index.md) موجود ہو تو وہی استعمال کریں۔

## FFI کیوں {#why-ffi}

فارن فنکشن انٹرفیس (FFI) ایک زبان کے کوڈ کو دوسری زبان کا کوڈ کال کرنے دیتا ہے۔ Iroha اسے اس لیے استعمال کرتا ہے کہ جن آپریشنز میں معمولی فرق بھی سیکیورٹی کا مسئلہ بن سکتا ہے، ان کے لیے ہر SDK ایک ہی Rust امپلیمنٹیشن چلائے:

- اکاؤنٹ ایڈریسز، ڈومین کے ناموں اور دوسرے ناموں کی جانچ
- انسٹرکشنز کی انکوڈنگ اور ٹرانزیکشنز پر دستخط
- نجی منتقلیوں اور نجی Kaigi کالز کے لیے زیرو نالج ثبوت بنانا اور جانچنا
- Kagemusha آف لائن والیٹ چلانا

جو SDK لائبریری لوڈ نہ کر سکے، وہ ان آپریشنز کے لیے خرابی دکھاتا ہے۔ وہ کسی دوسری امپلیمنٹیشن پر منتقل نہیں ہوتا۔

## ہر SDK نیٹو کوڈ کیسے لوڈ کرتا ہے {#how-each-sdk-loads-native-code}

| SDK | نیٹو لائبریری | کیسے لوڈ ہوتی ہے |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | اسٹیٹک `NoritoBridge.xcframework`، جسے Swift Package Manager لنک کرتا ہے |
| Kotlin اور Java | `connect_norito_bridge` | JNI۔ Android پیکجز میں یہ شامل ہے؛ ہوسٹ کے JVM ٹیسٹس اسے `IROHA_NATIVE_LIBRARY_PATH` کی ڈائریکٹری سے پڑھتے ہیں |
| C# / .NET | `connect_norito_bridge` | P/Invoke۔ NuGet پیکج میں `linux-x64`، `linux-arm64`، `osx-x64`، `osx-arm64` اور `win-x64` کے بلڈز ہیں |
| JavaScript / TypeScript | `iroha_js_host` | `npm run build:native` سے بلڈ کیا گیا Node.js ایڈ آن؛ براؤزر کے انٹری پوائنٹس اسے استعمال نہیں کرتے |
| Python | `iroha_native._crypto` | الگ `iroha-native` ویل میں Python ایکسٹینشن ماڈیول |
| Rust | کوئی نہیں | ایپلیکیشنز Rust کریٹس براہِ راست استعمال کرتی ہیں |

JavaScript اور Python کی لائبریریاں الگ Rust کریٹس ہیں۔ اس صفحے کا باقی حصہ `connect_norito_bridge` کے بارے میں ہے۔

## برج بلڈ کریں {#build-the-bridge}

اسے اسی سورس ریویژن سے بلڈ کریں جو SDK اور نوڈ کا ہے:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

بلڈ سے ایک ڈائنامک لائبریری، ایک اسٹیٹک لائبریری اور ایک Rust لائبریری بنتی ہے۔ C ڈیکلیئریشنز [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h) میں ہیں۔ Apple پلیٹ فارمز کے لیے [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh) استعمال کریں، جو لائبریری کو Swift Package Manager کے لیے پیکج کرتا ہے۔

## پہلے ورژن جانچیں {#check-the-version-first}

لائبریری اور اس کے ہیڈر کا ABI (ایپلیکیشن بائنری انٹرفیس) ورژن ایک ہی ہوتا ہے۔ کسی بھی دوسری کال سے پہلے ان کا موازنہ کریں، اور مختلف ہوں تو رک جائیں:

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

اس ریویژن میں ورژن `34` ہے۔ صرف یہ نمبر ثابت نہیں کرتا کہ کوئی فنکشن موجود ہے، اس لیے جو پروگرام لائبریری کو چلنے کے دوران لوڈ کرتا ہے اسے ہر مطلوبہ فنکشن بھی تلاش کرنا چاہیے۔

## کال کرنے کے اصول {#calling-rules}

C فنکشنز ایک ہی طریقے پر چلتے ہیں:

- **واپسی کی قدر۔** `0` کا مطلب کامیابی ہے۔ منفی عدد ایرر کوڈ ہے۔ ہیڈر میں کوڈز کے نام ہیں، اور جو فنکشن مختلف ہو اس کی وضاحت بھی۔
- **ان پٹ۔** پوائنٹر اور لمبائی دیں۔ اسٹرنگز UTF-8 میں ہوتی ہیں اور انہیں آخر میں صفر بائٹ درکار نہیں۔
- **آؤٹ پٹ۔** ایک پوائنٹر کا ایڈریس اور ایک لمبائی کا ایڈریس دیں۔ کامیابی پر لائبریری بفر مختص کرتی ہے اور دونوں کو بھر دیتی ہے۔
- **ملکیت۔** واپس ملنے والے بفر کے مالک آپ ہیں، اور اسے `connect_norito_free` سے آزاد کرنا لازم ہے۔ C کا `free` فنکشن استعمال نہ کریں۔
- **نجی ڈیٹا۔** `iroha_privacy_*` فنکشنز کے بفرز کو `iroha_privacy_free_buffer` سے آزاد کریں، جو میموری کو مٹا بھی دیتا ہے۔

::: warning

لائبریری یہ نہیں جانچ سکتی کہ پوائنٹر درست ہے۔ غلط لمبائی، آزاد کرنے کے بعد استعمال ہونے والا بفر، یا ایسا آؤٹ پٹ جو ان پٹ کی میموری سے ٹکرائے، غیر متعین طرزِ عمل کا باعث بنتا ہے۔

:::

## مثال {#example}

یہ فنکشن ایک نیٹ ورک کے لیے اکاؤنٹ ایڈریس جانچتا ہے اور اس کی 50 بائٹس کی اکاؤنٹ آئی ڈی پڑھتا ہے:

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

چوتھا آرگیومنٹ بتاتا ہے کہ `network` متوقع چین ڈسکریمننٹ ہے۔ اگر ایڈریس غلط ہو تو فنکشن `-200` واپس کرتا ہے اور `error` میں JSON وضاحت ہوتی ہے۔ فارمیٹ کے لیے [I105 اکاؤنٹ ایڈریسز](./i105.md) دیکھیں۔

## عام فنکشنز {#common-functions}

| کام | فنکشن |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| اکاؤنٹ ایڈریس پڑھنا یا لکھنا | `connect_norito_account_address_parse`, `connect_norito_account_address_render` |
| عوامی کلید سے اکاؤنٹ اخذ کرنے سے پہلے اس کی جانچ | `connect_norito_account_public_key_admit_v1` |
| `domain.dataspace` نام کی جانچ | `connect_norito_domain_id_validate_v1` |
| نام کی جانچ | `connect_norito_name_validate_v1` |
| انکوڈ شدہ ٹرانزیکشن پے لوڈ پر دستخط | `connect_norito_sign_transaction_payload_v1` |
| دستخط شدہ ٹرانزیکشن JSON میں دکھانا | `connect_norito_decode_signed_transaction_json_v1` |
| ایک انسٹرکشن کو Norito کے دو لے آؤٹس کے درمیان تبدیل کرنا | `connect_norito_transcode_instruction_v1` |

جو فنکشنز [Norito لے آؤٹ](./norito.md) پر منحصر ہیں، وہ اسے آرگیومنٹ کے طور پر لیتے ہیں: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) یا `CONNECT_NORITO_LAYOUT_DENSE` (`1`)۔ لائبریری بائٹس سے لے آؤٹ کا اندازہ کبھی نہیں لگاتی۔

ہیڈر میں ریٹیل فیس، کمٹ شدہ ٹرانزیکشنز کی جانچ، نجی تصفیوں، Kaigi، پارلیمنٹ کے بیلٹس، SoraFS اور Kagemusha والیٹ کے فنکشنز بھی ڈیکلیئر ہیں۔ [برج README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) ان کے سیکیورٹی اصول بیان کرتا ہے۔
