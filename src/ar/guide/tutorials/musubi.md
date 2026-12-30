---
translation_locale: ar
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama الحزم {#musubi-kotodama-packages}

Musubi هو مدير الحزم في الإصدار الأول لحزم مصدر Kotodama. يحلّ رسمًا بيانيًا دقيقًا للتبعيات على السلسلة، ويتحقق من صحة أرشيفات المصدر في SoraFS، ويُصرّف مساحة العمل المحددة ويختبرها، ويبني أرشيفات CAR معيارية، وينشر إصدارات غير قابلة للتغيير عبر Iroha. كما ينشر أهداف العقود ويفعّلها ويستدعي نقاط دخولها. راجع [الجولة التعريفية بلغة Kotodama](/ar/guide/tutorials/kotodama.md) للتعرف على اللغة نفسها.

استخدم Musubi عندما تحتاج إلى:

- إنشاء مشروع عقد Kotodama واختباره ونشره واستدعاؤه
- توليد عملاء محددي الأنواع بلغة TypeScript أو Swift أو Kotlin لعقد مُصرَّف
- نشر مكتبات Kotodama القابلة لإعادة الاستخدام
- تثبيت رسم بياني انتقالي دقيق في `Musubi.lock`
- إعادة بناء مصدر الاعتماد من قيم الالتزام التشفيري للأرشيف النهائي SoraFS
- بناء واختبار حزمة واحدة أو مساحة عمل متعددة الحزم
- تفقد، انشر، اسحب، حافظ، أو استخدم أسماء مستعارة للحزم من خلال السجل على السلسلة

## أسماء الحزم {#package-names}

يستخدم محددات حزمة معيار البروتوكول المفرد:

```text
namespace/package
```

تضيف معرفات الإصدار الدقيقة نسخة:

```text
namespace/package@version
```

لا يوجد `@` في البداية قبل مساحة الاسم. مساحة الاسم هي إما جذر مساحة بيانات مثل `universal` أو مساحة اسم مؤهلة بنطاق مثل `dex.universal`. يربط دفتر السجل مساحة الاسم الهيكلية تلك بمساحة بيانات أصلية ثابتة واحدة قبل أن يمكن المطالبة بحزمة.

## البيان الفني وملف القفل {#manifest-and-lockfile}

تستخدم الحزمة مخطط الإصدار الأول المغلق `Musubi.toml`. يجب أن يعلن البيان الفني عن `manifest-version = 1`، إصدار Kotodama `"1"`، ونسخة IVM ABI `1`; لا يوجد بيان فني بديل أو وضع ABI.

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

يمكن للاعتمادات استخدام إصدارات دقيقة، متطلبات القوس أو الموجة، الأحرف الجامحة مثل `1.*`، ومجموعات المقارنات المفصولة بفواصل مثل `>=1.0.0,<2.0.0`. مفتاح جدول الاعتماد هو الاسم المستعار للاستيراد المحلي الأبوي؛ `package` هو دائماً محدد سجل البروتوكول القياسي الفردي.

`Musubi.lock` يربط الرسم البياني بـ `NetworkId` المستمد مباشرة من الأصل ولقطة سجل نهائي. يسجل جذور مساحات العمل المختارة والعقد النهائية للإصدارات، بما في ذلك الإصدار، المصدر، الواجهة، الأرشيف، ABI، وقيم الالتزام التشفيري لحافة الاعتماد الدقيقة. يُسمح بالإصدارات المتوازية عندما تتطلب المخطط المحلّل ذلك.

## إنشاء مشروع عقد {#create-a-contract-project}

تستدعي أمثلة العقود الملفات التنفيذية `musubi` و`koto` و`iroha` المبنية من مراجعة Iroha نفسها. يشغّل `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` واجهة Musubi CLI نفسها من أي دليل، كما تفعل أمثلة الحزم أدناه.

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

ينشئ قالب العقد الافتراضي ما يلي:

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

يحتوي عقد seiyaku المسمى `Counter` على عدّاد صحيح، وخطاف تفعيل `hajimari`، ونقطة دخول `increment` يحميها الإذن المُعلن `Increment`، وعرض عام `current`. تغطي أربعة اختبارات التفعيل والتحديثات الناجحة وخطأ عقد اسميًا ورفض مستدعٍ غير مصرّح له. وتمنح بيئة الاختبار الخاصة بها إذن النسخة وإذن دورة الحياة صراحةً، لذلك لا تحتاج الاختبارات المحلية إلى محفظة أو سجل أو شبكة قيد التشغيل.

استخدم `musubi init .` لدليل موجود؛ فهو يحتفظ بملفات المصدر الموجودة. يتجاوز `--name` اسم الحزمة المستنتج من الدليل. البيان الفني المولَّد هو:

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

يحدد كل هدف عقد ملف مصدر `.ko` واحدًا وينتج أثرًا واحدًا. يحدد هدف الاختبار ملف اختبار أو دليلًا لملفات الاختبار. تختار وحدة الاختبار في الهيكل الأولي عقدها باستخدام `koto_test { target: "../contracts/counter.ko" }`، وتمرّر استدعاءاتها سجلات وسائط محددة الأنواع مثل `arguments: { step: 2 }`.

تستخدم عمليات البناء المحلية الملف التعريفي `dev`، وتكتب الأثر وبيانه الفني وواجهته العامة ضمن `target/kotodama/local/counter/dev/`. يختار `--profile NAME` دليل إخراج آخر؛ وتُبنى عمليات النشر والاستدعاءات باستخدام `production`. مساحة الأسماء المؤقتة `local` مخصصة للعمل المحلي: يرفضها `musubi publish` إلى أن يحدد `[package] namespace` مساحة أسماء في السجل مصرّحًا لك بالنشر فيها.

## التحقق والاختبار والفحص {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

في مساحة العمل، يختار `--workspace` جميع الأعضاء ويختار `-p namespace/package` حزمة واحدة. يحدد `--manifest-path PATH` بيانًا فنيًا صريحًا بدلًا من اكتشافه في الأدلة الأصلية. يكتب `--format json` مستندًا واحدًا ذا إصدار؛ وينطبق `--format sarif` على `check` و`build` و`test` ويحمل تشخيصات Kotodama نفسها.

تُصدر قواعد فحص Kotodama تحذيرات افتراضيًا. يحدد جدول `[lints]` مستوى لكل اسم قاعدة فحص:

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

تستخدم الحزمة التي ليس لها جدول خاص بها جدول جذر مساحة العمل. يقبل `musubi check` و`build` و`test` الخيار `--deny-warnings` لتشغيل واحد. يسرد `koto explain --list` رموز التشخيص وقواعد الفحص، ويشرح `koto explain K5013` أحدها؛ راجع أيضًا [تشخيصات Kotodama](/ar/reference/kotodama-diagnostics.md).

بالنسبة إلى محرر يدعم بروتوكول خادم اللغة، شغّل:

```bash
musubi lsp --manifest-path Musubi.toml
```

يستخدم الخادم معلومات الحزمة والقفل نفسها التي تستخدمها عمليات البناء. ويخدم أهداف العقود والمكتبات، والمخازن المؤقتة غير المحفوظة للمصدر والبيان الفني، والتشخيصات، والتنقل، وعدسات الاختبار. إذا كان مصدر مشترك ينتمي إلى عدة عقود، فاختر هدفه الدلالي باستخدام `--contract NAME`. لا تغيّر عمليات إعادة التحميل التبعيات أبدًا: احفظ تغييرات التبعيات وشغّل `musubi check` قبل إعادة تحميل المحرر.

تستخدم `check` و`build` و`test` المحلية افتراضيًا مميّز السلسلة لعناوين الحسابات `753`. ويمكن لربط شبكة في مساحة العمل، أو لملف تعريفي مدمج مثل `--network taira`، أو لإعداد عميل يُمرَّر باستخدام `--config`، أو لقيمة `--chain-discriminant` صريحة، اختيار قيمة أخرى. يفعّل `--zk` واجهة ZK في Kotodama للعقود والاختبارات المختارة؛ ويقبل خادم المحرر الخيار نفسه.

## توليد عملاء محددي الأنواع {#generate-typed-clients}

ولّد عميلًا من الأثر الكامل بعد `musubi build`:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

استخدم كل ملف مع Iroha SDK المطابقة. يتحقق التوليد من الأثر ويقرأ مخططات الوسائط والقيم المُعادة الموثّقة الخاصة به؛ ولا يُقبل بيان فني منفصل. تبقى الأنواع الاسمية من الحزم المختلفة متمايزة. يحمل كل منشئ مولَّد تجزئة الشيفرة الدقيقة ونقطة الدخول والمخططات، ويعيد نوع طلب متمايزًا للعرض أو الاستدعاء أو التفعيل (`hajimari`) أو الترقية (`kaizen`) مع مفكّك ترميز نتائج متحقق منه.

لا توقّع المنشئات ولا تختار الرسوم ولا تحدد عنوان النشر. اختر عملية SDK المطابقة وتحقق من أن تجزئة الشيفرة النشطة للهدف تطابق العميل المولَّد. تستخدم قيم Kotodama من نوع `int` والقيم العشرية والكميات الأنواعَ الرقمية عديمة الفقد في SDKs؛ لا تحوّلها إلى أعداد ذات فاصلة عائمة. يقبل نقل JSON في TypeScript القيمة `DataSpaceId` فقط ضمن نطاق الأعداد الصحيحة الآمنة في JavaScript، بينما تحافظ Swift وKotlin على النطاق الكامل غير المؤشَّر بطول 64 بت.

يحتاج العقد الذي يمكن لنقاط دخوله العامة الوصول إلى `crypto::private_input` إلى مُثبِت أو مضيف اختبار محلي يوفّر الشهود الخاصة الخام. تُبلغ عمليات البناء عن `W_PROVER_PRIVATE_INPUT` مع نقاط الدخول المتأثرة، ويرفض Musubi نشر الأثر لأن مضيفي الإجماع في بيئة الإنتاج لا يمكنهم توفير تلك الشهود. لا يؤدي `--zk` وحده إلى ذلك. ولّد الإثباتات خارج مضيف الإجماع وانشر عقدًا يتحقق من الإثباتات العامة. للاطلاع على المواعيد النهائية الحتمية وبذور الحقب العامة ومثال كامل على الالتزام التشفيري، راجع [الحتمية والعشوائية](/ar/guide/tutorials/randomness.md).

## إعادة استخدام مكتبات المصدر {#reuse-source-libraries}

أنشئ مكتبة بجوار مشروع العقد مع واجهة عامة صريحة:

```bash
cd ..
musubi new arithmetic --template library --export twice
```

يحتوي البيان الفني للمكتبة على:

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

استبدل دالة TODO المولَّدة في `arithmetic/src/lib.ko`:

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

المكتبة هي `module`. يمكنها تصدير الدوال والثوابت والبُنى والتعدادات وتعدادات الأخطاء؛ وتبقى الإعلانات الأخرى خاصة. تظل هويات الوحدات والحزم جزءًا من هوية النوع الاسمية. أما الحالة الدائمة وخطافات دورة الحياة فمكانها هدف عقد `seiyaku`.

عد إلى مشروع العقد وأضف التبعية المحلية:

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

يجب أن تبقى تبعيات المسار تحت جذر مساحة عمل واحد. بالنسبة إلى حزمتين شقيقتين مستقلتين، يكتب `--create-workspace` ملف `Musubi.toml` أبًا يسرد كلتيهما بوصفهما عضوين. ويرفض الحزم التي تحتوي بالفعل على روابط شبكة أو سجلات نشر أو استدعاء أو حالة نشر في السجل، ويسرد أي `Musubi.lock` لعضو لم تعد مساحة العمل تقرؤه كي تتمكن من حذفه. إذا كانت مساحة العمل موجودة بالفعل، فاذكر الحزمتين في `members` الخاصة بها واحذف `--create-workspace`.

يجعل الاسم المستعار للتبعية الأسماءَ المُصدَّرة متاحةً للعقد، لذا يمكن لمصدره استدعاء `arithmetic::twice(3)`. يُرفض استدعاء اسم غير مُصدَّر. تستخدم تبعيات السجل محدد حزمة معياريًا ومتطلب إصدار، كما في [سير العمل المحلي](#local-workflow).

يقرأ استيراد الواجهة المُصرَّفة، `import seiyaku "./interfaces/pool.to" as Pool;`، أثر `.to` الكامل من الحزمة المستوردة. يُدرج Musubi تلك البايتات نفسها في جرد مصادر الحزمة وفي قيمة الالتزام التشفيري الخاصة بها؛ ولا يحل بيان JSON فني منفصل محل الأثر. تعرض [الجولة التعريفية باللغة](/ar/guide/tutorials/kotodama.md#typed-contract-calls-and-events) الاستدعاءات محددة الأنواع عبر الواجهات المستوردة.

## ربط شبكة والنشر {#bind-a-network-and-deploy}

استخدم حسابًا ممولًا توجد إعدادات عميله خارج المشروع، واسمًا مستعارًا يجوز له إدارته. يتطلب المنفّذ `CanManageAccountAlias` للاسم المستعار الدقيق أو لنطاقه الأب، كما هو موضح في [بناء عقد ذكي ونشره](/ar/cookbook/smart-contracts.md#prerequisites). اربط الشبكة والاسم المستعار لهدف العقد:

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

استبدل `counter::your-domain.universal` باسم مستعار في نطاق تملكه (`name::domain.dataspace`). يسجّل الربط هوية الشبكة، وملف تعريف العناوين، ودافع الرسوم، ومرجع إعدادات العميل، والاسم المستعار للهدف، ويصبح الإعداد الافتراضي لمساحة العمل. تُختار مساحات أسماء الحزم والأسماء المستعارة للنشر بشكل مستقل.

يعيد النشر بناء المصدر المقفل، ويحتفظ بخطة معاملات موقّعة قابلة للاسترداد، ويطبع إيصالًا يتضمن عنوان العقد بعد التحقق من الأثر المخزَّن والاسم المستعار. ولأن الهيكل الأولي يعلن `hajimari`، ترفض النسخة الجديدة كل استدعاء وعرض آخر حتى التفعيل، ويطبع ناتج النشر أمر تفعيل تضيف إليه خيارات الحد الأقصى للرسوم الموضحة أدناه.

قبل استدعاء `increment`، امنح المستدعي الإذن `Increment` المحصور في نطاق النسخة. احفظ JSON هذا باسم `increment-permission.json`، مع استبدال العنوان بالعنوان الوارد في إيصال النشر:

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

أبقِ كائن `payload` المتداخل مضغوطًا كما هو موضح؛ إذ يرفض CLI حمولة الإذن التي ليست بصيغة JSON المعيارية.

يمكن لمالك الحساب الحالي للنسخة أو لحساب يحمل ذلك الإذن نفسه بالضبط منحه؛ ولا تمنح ملكية البرلمان أي صلاحية للمنح. استخدم إعدادات عميل الجهة المانحة ومعرّف الحساب المعياري للمستدعي:

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

ثم فعّل العقد واستخدمه:

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

وسائط JSON من نوع `int` سلاسل عشرية معيارية، لذا فإن `step` هو `"1"`. يقرأ `--args-file PATH` كائن الوسائط المسماة نفسه من ملف. عندما لا يمتلكه المستدعي المُعدّ بعد، يُعدّ استدعاء التفعيل أولًا المنح الذاتي الدقيق `CanInvokeContractEntrypoint` لـ`hajimari`؛ ولا يمنح سير عمل الاستدعاء `Increment` أبدًا. يُنفّذ `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` النشر والتفعيل بأمر واحد. بالنسبة إلى هذا الهيكل الأولي، يمكن أن يأتي منح `Increment` بعد التفعيل.

تتطلب الاستدعاءات المغيِّرة للحالة تفويضًا محدودًا لإجمالي الرسوم. يسجّل ربط الشبكة أعلاه دافع الرسوم لكن من دون حدود قصوى للرسوم، لذا مرّر خيارات الحد الأقصى للرسوم: عيّن `FEE_ASSET` إلى معرّف تعريف الأصل الذي تُفرض به الرسوم، و`MAX_FEE` إلى حد أقصى إجمالي موجب يغطي الاستدعاء وأي منح ذاتي لدورة الحياة. يُجري `musubi call` محاكاة على الحالة الحالية قبل التوقيع، ويشتق حد الغاز من الغاز المحاكى مع هامش إضافي؛ ويضبطه `--gas-limit` صراحةً. لا يمكن محاكاة الاستدعاء الذي يمنح أولًا إذن دورة الحياة الخاص به مسبقًا، ويستخدم 1,500,000 وحدة غاز ما لم يُحدَّد `--gas-limit`.

أذونات المستدعي وأذونات الآثار الخاصة بالعقد نفسه منفصلة. لا يسمح منح المستدعي إذنًا مُعلنًا لحساب العقد بتنفيذ عمليات دفتر السجل؛ إذ تحتاج تلك الآثار إلى أذونات يحملها العقد نفسه.

يحتفظ `--prepare` بخطة نشر أو استدعاء دون إرسالها ويطبع سجلها. ويسترد `musubi deploy --resume JOURNAL` أو `musubi call --resume JOURNAL` تلك المعاملات الموقّعة نفسها دون إعادة بنائها أو إعادة توقيعها.

## تكوين Taira SoraFS جلب {#configure-taira-sorafs-fetching}

Taira هو الشبكة الاختبارية العامة لهذا التدفق العملي. ابدأ من إعدادات عميل Taira مع السلسلة المتاحة حاليا وهوية الشبكة المستمدة من الأصل المثبتة حاليًا، ثم أضف الروابط المصادقة الخاصة بالمزود أدناه. يمكن أن يؤدي إعادة ضبط Taira إلى تغيير `NetworkId`؛ قم بتحديثه من ملف النشر الموقع بدلاً من استنتاجه من السلسلة المستقرة UUID. يجب أن تبقى مواد توقيع الحساب ومفاتيح مشغلي المزود في ملفات بيئة تنفيذ البرمجيات الخاصة بالمالك فقط.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

اكتشف مقدمي Taira المعتمدين من جذر شبكة الاختبار العامة:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

يقدّم فهرس الموفر هويات الموفر ونقاط النهاية المعلَن عنها. احصل على تفويض المشغل المطابق من الموفر المختار. يستخدم بيئة تنفيذ البرمجيات هذا المفتاح لطلب رموز التدفق المحدودة؛ الرموز ليست CLI وسائط أو محتوى ملف القفل.

لا تستخدم Taira رمز التحقق URL كـ `url`. المدققون المسجلون قد تم دمجهم SoraFS التخزين معطل. لهم `https://taira-validator-{1,2,3,4}.sora.org` النقاط النهائية تقبل تسجيل الرقم السري، في حين أن قراءة الأرشيف تستخدم مزود الخدمة المقبول المختار HTTPS الأصل.

## سير العمل المحلي {#local-workflow}

من جذر مساحة العمل Iroha المصدرية، قم بإنشاء أو دخول دليل الحزمة وتشغيل Musubi عبر Cargo:

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` يحل الرسم البياني للسجل النهائي، ويحدث `Musubi.lock` عند السماح، ويملأ ذاكرة التخزين المؤقت المحلية غير القابلة للتغيير من مواقع SoraFS المصادَق عليها. تقوم `check` و`build` و`test` و`package` بنفس عمليات التحقق من الرسم البياني وذاكرة التخزين المؤقت قبل بدء عملها الخاص.

استخدم `--locked` لرفض أي تغيير في ملف القفل. استخدم `--offline` فقط عندما يكون كل من فهرس التسجيل وكل أرشيف مطلوب مخزنًا مؤقتًا بالفعل. يجمع `--frozen` بين هذين الشرطين. يفشل الفشل في ذاكرة التخزين المؤقت أوفلاين؛ Musubi لا يكتب أبدًا ملف قفل غير محلول.

تُربط مصادر التبعيات بإعادة كتابة الاستدعاءات المؤهلة مثل `math::add()` إلى أسماء Kotodama داخلية حتمية. يُرفض استدعاء التبعية لاسم غير مُصدَّر. لا تكشف المكتبات المستوردة إلا عن صادراتها المُعلنة؛ وتظل الأهداف المحلية `[[contract]]` و`[[test]]` أهداف حزمة صريحة.

## التحقق من ذاكرة التخزين المؤقت وإصلاحها {#cache-verification-and-repair}

تعمل أوامر ذاكرة التخزين المؤقت العامة على الأرشيفات غير القابلة للتغيير والمنشورة في السجل:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` يحتجز السلالات الموثوقة الفاسدة ويسترجع الأرشيفات الدقيقة عند السماح بذلك بأدلة المزود النهائية. يتم تقليم البيانات عمداً بطريقة مغلقة عند الطفرات الحية غير الفارغة؛ استخدم `--dry-run` لفحص المرشحين المصنفين.

## التغليف والنشر {#packaging-and-publishing}

افحص مجموعة الملفات الإيجابية النظيفة قبل كتابة الأرشيف، ثم قم ببناء حزمة واحدة وفقًا لمعيار البروتوكول:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` يكتب `target/package/<namespace>-<name>-<version>.car`. يربط CAR حزمة المواصفات الفنية المعيارية للبروتوكول الفردي، والمواصفات الفنية لإصدار الدلالة، وقفل التحقق الدقيق، وشجرة المصدر، قيمة الهضم التشفيري للواجهة، وقيمة الالتزام التشفيري للأرشيف SoraFS. لا توجد أوامر منفصلة `pack`، `--car-out`، `--sorafs-manifest-out`، أو `--source-plan-out` في الإصدار الأول CLI.

النشر هو سير عمل شبكي موقع وقابل للاستئناف. يجب أن يحتوي `client.toml` المحدد على ربط `[musubi.publication]` المطلوب بالإضافة إلى الحساب وتكوين الشبكة Taira. حزّم عضو مساحة العمل واحدًا بالضبط:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

استخدم `--detach` للعودة بعد أن يكون سجل العملية والحدود الأولية للزراعة دائمة. واصل عملية دائمة باستخدام `publish --resume <operation-id> --config client.toml`. المسار الأضيق `--recover <operation-id>` يعيد البناء فقط سجلات مساعدة ثابتة مفقودة لمجلة قبل الدخول نقية. لا يوجد نشر `--dry-run` أو تحميل عام بديل عام؛ شغّل `package --list` و `package` للفحص المحلي قبل الإقلاع.

## استعلامات السجل ودورة الحياة {#registry-queries-and-lifecycle}

ابحث وتفقد السجل النهائي باستخدام نفس تكوين العميل Taira:

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

السحب يستبعد إصدارًا ثابتًا من القرارات الجديدة بينما تظل الأقفال الدقيقة الموجودة قابلة للتكرار. اقرأ مراجعة السحب الحالية أولاً، ثم قدم تعديل المقارنة والتعيين:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

استخدم `unyank` مع نفس الحزمة والإصدار والمراجعة المقروءة حديثًا لعكس تلك الحالة. ملكية الحزمة وأدوار المسؤول عن الصيانة تتحكم في النشر والإلغاء والبيانات الوصفية، وأذونات موقع الأرشيف. للأسماء المستعارة العالمية تسجيلها المسعّر الخاص بها، وتاريخ إعادة الاستهداف، ومراجعات المقارنة والتعيين؛ فهي ليست اختصارات ملكية الحزمة.

## Iroha الأسطح {#iroha-surfaces}

Musubi يستخدم تعليمات واستفسارات V1 الإصدار الأول:

|سطح|الغرض|
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |اربط مساحة الأسماء بمساحة البيانات المستقرة الخاصة بها.|
|`RegisterMusubiArchiveV1`|سجل قيمة التزام تشفيرية لمصدر أرشيف مصادق غير قابل للتغيير.|
| `AddMusubiArchiveLocationV1`                         |أضف أو جدد موقع أرشيف SoraFS المثبت.|
| `PublishMusubiReleaseV1`                             |اطلب أو حدّث حزمة وانشر إصدارًا واحدًا غير قابل للتغيير.|
| `SetMusubiReleaseYankV1`                             |قارن وقم بتعيين حالة النسخة المسحوبة للإصدار الدقيق.|
| `InviteMusubiPackageMaintainerV1`                    |ابدأ تدفق دعوة دور الحزمة الصريحة.|
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1`    |سجّل أو أعد استهداف اسم مستعار عام مُدار.|
|`AssertMusubiReleaseDigestV1`|أكد القيمة الدقيقة وغير القابلة للتغيير لهضم التشفير.|
| `FindMusubiExactPackageV1`                           |اقرأ حزمة واحدة بالضبط وتعديلاتاتها.|
| `FindMusubiExactReleaseV1`                           |اقرأ نسخة إصدار واحدة بالضبط.|
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` |حل أو سرد المرشحين النهائيين للإصدار.|
| `FindMusubiArchiveLocationsV1`                       |اقرأ مواقع الأرشيف المدعومة من المزود النهائية.|
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1`     |اقرأ الهدف الحالي للاسم المستعار أو تاريخه الثابت.|

Torii يكشف عن عائلة مسار التطبيق تحت `/v1/musubi/*`. أدوات MCP تستخدم الأسماء الحالية `iroha.musubi.queries.*` و `iroha.musubi.instructions.*`. انظر إلى [Torii نقاط النهاية](/ar/reference/torii-endpoints.md) و [مرجع الاستعلام](/ar/reference/queries.md) للخريطة الأوسع API.
