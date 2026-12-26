---
translation_locale: ar
translation_source: /reference/ffi.md
translation_source_hash: e30aa0c58c9a349d78a28cd1e4bfc5a73f98953be13501e497a81903bf64ece1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# واجهات الدوال الأجنبية (FFI) {#foreign-function-interfaces-ffi}

تستدعي حزم SDK الخاصة بـ Swift وKotlin وJava و.NET شيفرة Rust في Iroha عبر مكتبة أصلية واحدة، `connect_norito_bridge`. وتشرح هذه الصفحة ما تفعله المكتبة، وكيف تحمّلها كل حزمة SDK، وكيفية استدعائها من شيفرتك المتوافقة مع C.

لا تستدعي معظم التطبيقات المكتبة مباشرة أبدًا. استخدم [حزمة SDK](/ar/guide/tutorials/index.md) عندما تتوفر واحدة للغتك.

## لماذا FFI {#why-ffi}

تتيح واجهة الدوال الأجنبية (FFI) لشيفرة بلغة ما أن تستدعي شيفرة بلغة أخرى. ويستخدمها Iroha كي تشغّل كل حزمة SDK تنفيذ Rust نفسه للعمليات التي قد يشكّل فيها أي اختلاف صغير مشكلة أمنية:

- التحقق من عناوين الحسابات وأسماء النطاقات والأسماء الأخرى
- ترميز التعليمات وتوقيع المعاملات
- إنشاء إثباتات المعرفة الصفرية لعمليات النقل الخاصة ومكالمات Kaigi الخاصة والتحقق منها
- تشغيل محفظة Kagemusha العاملة دون اتصال

تبلّغ حزمة SDK التي لا تستطيع تحميل المكتبة عن خطأ في هذه العمليات. ولا تلجأ إلى تنفيذ مختلف بديلًا احتياطيًا.

## طريقة تحميل كل حزمة SDK للشيفرة الأصلية {#how-each-sdk-loads-native-code}

| حزمة SDK | المكتبة الأصلية | طريقة التحميل |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Swift | `connect_norito_bridge` | ملف `NoritoBridge.xcframework` ساكن، يربطه Swift Package Manager |
| Kotlin وJava | `connect_norito_bridge` | JNI. تتضمنها حزم Android؛ وتقرأ اختبارات JVM على الجهاز المضيف المجلد المحدد في `IROHA_NATIVE_LIBRARY_PATH` |
| C# / .NET | `connect_norito_bridge` | P/Invoke. تحتوي حزمة NuGet على نسخ مبنية لـ `linux-x64` و`linux-arm64` و`osx-x64` و`osx-arm64` و`win-x64` |
| JavaScript / TypeScript | `iroha_js_host` | إضافة Node.js تُبنى باستخدام `npm run build:native`؛ ولا تستخدمها نقاط الدخول الخاصة بالمتصفح |
| Python | `iroha_native._crypto` | وحدة امتداد Python في حزمة wheel المنفصلة `iroha-native` |
| Rust | لا شيء | تستخدم التطبيقات حزم Rust البرمجية مباشرة |

مكتبتا JavaScript وPython حزمتا Rust برمجيتان منفصلتان. ويتناول باقي هذه الصفحة `connect_norito_bridge`.

## بناء الجسر {#build-the-bridge}

ابنِه من نسخة المصدر نفسها التي بُنيت منها حزمة SDK والعقدة:

```bash
cargo build --locked --release -p connect_norito_bridge --lib
```

ينتج البناء مكتبة ديناميكية ومكتبة ساكنة ومكتبة Rust. وتوجد إعلانات C في [`connect_norito_bridge.h`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/include/connect_norito_bridge.h). ولمنصات Apple، استخدم [`scripts/build_norito_xcframework.sh`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/scripts/build_norito_xcframework.sh)، الذي يحزم المكتبة من أجل Swift Package Manager.

## التحقق من الإصدار أولًا {#check-the-version-first}

تشترك المكتبة وملف ترويستها في إصدار واحد من ABI (الواجهة الثنائية للتطبيقات). قارن بينهما قبل أي استدعاء آخر، وتوقف إذا اختلفا:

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

الإصدار في هذه النسخة هو `34`. ولا يثبت الرقم وحده وجود دالة، لذا يجب على البرنامج الذي يحمّل المكتبة وقت التشغيل أن يبحث أيضًا عن كل دالة يحتاج إليها.

## قواعد الاستدعاء {#calling-rules}

تتبع دوال C النمط نفسه:

- **القيمة المعادة.** تعني `0` النجاح. والرقم السالب رمز خطأ. ويسمّي ملف الترويسة الرموز ويصف أي دالة تختلف عن ذلك.
- **الإدخال.** مرّر مؤشرًا وطولًا. والسلاسل النصية بترميز UTF-8 ولا تحتاج إلى بايت صفري في نهايتها.
- **الإخراج.** مرّر عنوان مؤشر وعنوان طول. وعند النجاح، تخصص المكتبة مخزنًا مؤقتًا وتملأ القيمتين.
- **الملكية.** أنت تملك المخزن المؤقت المعاد، ويجب أن تحرره باستخدام `connect_norito_free`. لا تستخدم دالة C المسماة `free`.
- **البيانات الخاصة.** حرّر المخازن المؤقتة التي تعيدها دوال `iroha_privacy_*` باستخدام `iroha_privacy_free_buffer`، التي تمحو الذاكرة أيضًا.

::: warning

لا تستطيع المكتبة التحقق من صلاحية المؤشر. ويؤدي الطول الخاطئ أو استخدام مخزن مؤقت بعد تحريره أو تداخل مخرج مع مدخل إلى سلوك غير معرَّف.

:::

## مثال {#example}

تتحقق هذه الدالة من عنوان حساب لشبكة واحدة وتقرأ معرّف الحساب المكوّن من 50 بايتًا:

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

يحدد الوسيط الرابع أن `network` هو مميِّز السلسلة المتوقع. وإذا كان العنوان خاطئًا، تعيد الدالة `-200` ويحمل `error` وصفًا بصيغة JSON. راجع [عناوين الحسابات I105](./i105.md) للاطلاع على الصيغة.

## الدوال الشائعة {#common-functions}

| المهمة | الدالة |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| قراءة عنوان حساب أو كتابته | `connect_norito_account_address_parse`، `connect_norito_account_address_render` |
| التحقق من مفتاح عام قبل اشتقاق حساب منه | `connect_norito_account_public_key_admit_v1` |
| التحقق من اسم `domain.dataspace` | `connect_norito_domain_id_validate_v1` |
| التحقق من اسم | `connect_norito_name_validate_v1` |
| توقيع حمولة معاملة مرمّزة | `connect_norito_sign_transaction_payload_v1` |
| عرض معاملة موقّعة بصيغة JSON | `connect_norito_decode_signed_transaction_json_v1` |
| تحويل تعليمة واحدة بين تخطيطَي Norito | `connect_norito_transcode_instruction_v1` |

تأخذ الدوال التي تعتمد على [تخطيط Norito](./norito.md) التخطيط وسيطًا: `CONNECT_NORITO_LAYOUT_CURRENT` (`0`) أو `CONNECT_NORITO_LAYOUT_DENSE` (`1`). ولا تخمّن المكتبة التخطيط من البايتات أبدًا.

يعلن ملف الترويسة أيضًا عن دوال لرسوم التجزئة، وعمليات التحقق من المعاملات المعتمدة، والتسويات الخاصة، وKaigi، وبطاقات اقتراع البرلمان، وSoraFS، ومحفظة Kagemusha. ويصف [ملف README الخاص بالجسر](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/connect_norito_bridge/README.md) قواعد الأمان الخاصة بها.
