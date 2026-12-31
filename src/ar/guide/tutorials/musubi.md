---
translation_locale: ar
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 6dd64043891b0b87953a5b5eb7e1e6bd73bc99a56ffd23de645480b8069d5f6a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link
---

# حزم Kotodama في Musubi {#musubi-kotodama-packages}

Musubi هو مدير الحزم وأداة العقود للغة Kotodama، لغة العقود الذكية في Iroha. وهو ينشئ العقد ويصرّفه ويختبره على حاسوبك، وينشره على شبكة، ويستدعيه.

يدير Musubi أيضًا المكتبات المشتركة. فهو يحل مخطط تبعيات دقيقًا مخزّنًا على السلسلة، ويتحقق من أصالة أرشيفات المصدر في SoraFS، ويبني أرشيفات CAR معيارية، وينشر إصدارات غير قابلة للتغيير عبر Iroha.

استخدم Musubi عندما تحتاج إلى:

- إنشاء عقد Kotodama واختباره ونشره واستدعاؤه
- توليد عملاء محددي الأنواع بلغة TypeScript أو Swift أو Kotlin لعقد مُصرَّف
- نشر مكتبات Kotodama القابلة لإعادة الاستخدام
- تثبيت مخطط التبعيات المتعدية الدقيق في `Musubi.lock`
- إعادة بناء مصدر التبعيات من الالتزامات التشفيرية النهائية لأرشيفات SoraFS
- بناء حزمة واحدة أو مساحة عمل متعددة الحزم واختبارها
- فحص الحزم ونشرها وسحبها من التداول وصيانتها وإعطائها أسماء مستعارة عبر سجل الحزم على السلسلة

## تثبيت Musubi {#install-musubi}

ابنِ الأمر من جذر مستودع Iroha:

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## إنشاء عقد واختباره {#create-and-test-a-contract}

ينشئ `musubi new` حزمة جاهزة للعمل: عقد عدّاد، وأربعة اختبارات، وملف README، وملف `.gitignore`.

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

يعثر `check` على الأخطاء، ويشغّل `test` الاختبارات في Iroha Virtual Machine على حاسوبك، ويكتب `build` البايت كود في `target/kotodama/local/counter/dev/counter.to`. ولا يحتاج أي من هذه الأوامر إلى شبكة أو محفظة.

يحتوي عقد seiyaku المسمى `Counter` على عدّاد صحيح، وخطاف تفعيل `hajimari`، ونقطة دخول `increment` يحميها الإذن المُعلن `Increment`، وعرض عام `current`. تغطي أربعة اختبارات التفعيل والتحديثات الناجحة وخطأ عقد اسميًا ورفض مستدعٍ غير مصرّح له. وتمنح بيئة الاختبار الخاصة بها إذن النسخة وإذن دورة الحياة صراحةً، لذلك لا تحتاج الاختبارات المحلية إلى محفظة أو سجل أو شبكة قيد التشغيل.

لتشغيل اختبار واحد، استخدم `musubi test --filter owner_raises_the_count --exact`. ولإنشاء حزمة في مجلد موجود مسبقًا، استخدم `musubi init`.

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

تستخدم `check` و`build` و`test` المحلية افتراضيًا مميّز السلسلة لعناوين الحسابات `753`. ويمكن لربط شبكة في مساحة العمل، أو لملف تعريفي مدمج مثل `--network taira`، أو لإعداد عميل يُمرَّر باستخدام `--config`، أو لقيمة `--chain-discriminant` صريحة، اختيار قيمة أخرى. يفعّل `--zk` واجهة ZK في Kotodama للعقود والاختبارات المختارة؛ ويقبل خادم المحرر الخيار نفسه.

يحتاج العقد الذي يمكن لنقاط دخوله العامة الوصول إلى `crypto::private_input` إلى مُثبِت أو مضيف اختبار محلي يوفّر الشهود الخاصة الخام. تُبلغ عمليات البناء عن `W_PROVER_PRIVATE_INPUT` مع نقاط الدخول المتأثرة، ويرفض Musubi نشر الأثر لأن مضيفي الإجماع في بيئة الإنتاج لا يمكنهم توفير تلك الشهود. لا يؤدي `--zk` وحده إلى ذلك. ولّد الإثباتات خارج مضيف الإجماع وانشر عقدًا يتحقق من الإثباتات العامة. للاطلاع على المواعيد النهائية الحتمية وبذور الحقب العامة ومثال كامل على الالتزام التشفيري، راجع [الحتمية والعشوائية](/ar/guide/tutorials/randomness.md).

## توليد شيفرة العميل {#generate-client-code}

يقرأ `musubi bindgen` عقدًا مصرَّفًا ويكتب دوال محددة الأنواع لبناء الطلبات ودوال لفك ترميز النتائج من أجل تطبيق:

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

استخدم كل ملف مع Iroha SDK المطابقة. يتحقق التوليد من الأثر ويقرأ مخططات الوسائط والقيم المُعادة الموثّقة الخاصة به؛ ولا يُقبل بيان فني منفصل. تبقى الأنواع الاسمية من الحزم المختلفة متمايزة. يحمل كل منشئ مولَّد تجزئة الشيفرة الدقيقة ونقطة الدخول والمخططات، ويعيد نوع طلب متمايزًا للعرض أو الاستدعاء أو التفعيل (`hajimari`) أو الترقية (`kaizen`) مع مفكّك ترميز نتائج متحقق منه.

لا توقّع المنشئات ولا تختار الرسوم ولا تحدد عنوان النشر. اختر عملية SDK المطابقة وتحقق من أن تجزئة الشيفرة النشطة للهدف تطابق العميل المولَّد. تستخدم قيم Kotodama من نوع `int` والقيم العشرية والكميات الأنواعَ الرقمية عديمة الفقد في SDKs؛ لا تحوّلها إلى أعداد ذات فاصلة عائمة. يقبل نقل JSON في TypeScript القيمة `DataSpaceId` فقط ضمن نطاق الأعداد الصحيحة الآمنة في JavaScript، بينما تحافظ Swift وKotlin على النطاق الكامل غير المؤشَّر بطول 64 بت.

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

## نشر عقد واستدعاؤه {#deploy-and-call-a-contract}

تستخدم هذه الخطوات [شبكة محلية](/ar/guide/tutorials/index.md#prepare-a-local-network) في `../localnet`. أعطِ Musubi محفظة أولًا، واحصل على نطاق لاسم العقد:

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

يحتفظ Musubi بالمحافظ في مجلد خاص خارج مشروعك. ولشبكة الاختبار العامة، استخدم `musubi wallet create` و`musubi wallet fund` بدلًا من ذلك: فهما ينشئان حسابًا على Taira ويموّلانه من الصنبور.

اربط الحزمة بالشبكة وأعطِ العقد اسمًا على السلسلة. ثم انشره:

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

يكتب `network configure` الملف `Musubi.networks.toml`. وهو يخزّن معرّف الشبكة ومسار ملف إعدادات المحفظة، ولا يخزّن مفتاحًا أبدًا.

يعيد `deploy` بناء العقد بملف التعريف `production`، ويعرض الرسوم، ويرسل المعاملات، وينتظر إلى أن تصبح `Applied`. ويعلن العدّاد عن خطّاف `hajimari` يضبط حالته الأولى. ويرفض العقد كل استدعاء آخر إلى أن يعمل ذلك الخطّاف. ويشغّله `--activate` بعد النشر.

`--max-fee` هو أقصى ما توافق على دفعه مقابل الخطّاف، بالأصل الذي يسمّيه `--max-fee-asset`. والمعرّف أعلاه هو XOR على شبكة محلية مولّدة. ويحجز استدعاء العقد أولًا رسوم حد الغاز الكامل له، وهي نحو 75 XOR هناك، ثم لا يدفع إلا مقابل الغاز الذي استخدمه، وهو أقل من 1 XOR لهذا العقد.

لا يسمح العدّاد بتغييره إلا لحاملي إذن `Increment` الخاص به. احفظ هذا الملف باسم `increment.json`، مع عنوان العقد الذي طبعه `deploy`:

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

أبقِ `payload` على سطر واحد من دون مسافات. فلا تقبله CLI إلا بصيغة [JSON المعيارية](/ar/blockchain/metadata.md#json-input-for-the-cli).

امنح الإذن لحسابك، واستدعِ العقد، واقرأ النتيجة:

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

اكتب وسائط `int` سلاسل نصية عشرية، مثل `"1"`. ويحاكي `call` الاستدعاء قبل أن يوقّع، ويتوقف عندما تفشل المحاكاة. أما `view` فيقرأ الحالة ولا يكلّف شيئًا.

أذونات المستدعي وأذونات الآثار الخاصة بالعقد نفسه منفصلة. لا يسمح منح المستدعي إذنًا مُعلنًا لحساب العقد بتنفيذ عمليات دفتر السجل؛ إذ تحتاج تلك الآثار إلى أذونات يحملها العقد نفسه.

### استعادة نشر منقطع {#recover-an-interrupted-deployment}

يحفظ `deploy` و`call` المعاملات الموقّعة في ملف يومية تحت `target/` قبل إرسالها. وإذا توقف الأمر، فتابع باستخدام مسار ذلك الملف:

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

يتابع Musubi عندئذٍ المعاملات نفسها؛ ولا يوقّع معاملات جديدة. وينشئ `--prepare` ملف اليومية من دون إرسال، ويتخلى `--cancel <JOURNAL>` عن خطة لم تُرسل قط.

## ربط شبكة والنشر {#bind-a-network-and-deploy}

استخدم حسابًا ممولًا توجد إعدادات عميله خارج المشروع، واسمًا مستعارًا يجوز له إدارته. يتطلب المنفّذ `CanManageAccountAlias` للاسم المستعار الدقيق أو لنطاقه الأب، كما هو موضح في [بناء عقد ذكي ونشره](/ar/cookbook/smart-contracts.md#troubleshooting). اربط الشبكة والاسم المستعار لهدف العقد:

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

تتطلب الاستدعاءات المغيِّرة للحالة تفويضًا محدودًا لإجمالي الرسوم. يسجّل ربط الشبكة أعلاه دافع الرسوم لكن من دون حدود قصوى للرسوم، لذا مرّر خيارات الحد الأقصى للرسوم: عيّن `FEE_ASSET` إلى معرّف تعريف الأصل الذي تُفرض به الرسوم، و`MAX_FEE` إلى حد أقصى إجمالي موجب يغطي الاستدعاء وأي منح ذاتي لدورة الحياة. يُجري `musubi call` محاكاة على الحالة الحالية قبل التوقيع، ويشتق حد الغاز من الغاز المحاكى مع هامش إضافي؛ ويضبطه `--gas-limit` صراحةً. لا يمكن محاكاة الاستدعاء الذي يمنح أولًا إذن دورة الحياة الخاص به مسبقًا، ويستخدم 1,500,000 وحدة غاز ما لم يُحدَّد `--gas-limit`.

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

وسائط JSON من نوع `int` سلاسل عشرية معيارية، لذا فإن `step` هو `"1"`. يقرأ `--args-file PATH` كائن الوسائط المسماة نفسه من ملف. عندما لا يمتلكه المستدعي المُعدّ بعد، يُعدّ استدعاء التفعيل أولًا المنح الذاتي الدقيق `CanInvokeContractEntrypoint` لـ`hajimari`؛ ولا يمنح سير عمل الاستدعاء `Increment` أبدًا. يُنفّذ `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` النشر والتفعيل بأمر واحد. بالنسبة إلى هذا الهيكل الأولي، يمكن أن يأتي منح `Increment` بعد التفعيل.

## أسماء الحزم {#package-names}

تستخدم محدِّدات الحزم المعيارية الصيغة التالية:

```text
namespace/package
```

وتضيف معرّفات الإصدارات الدقيقة رقم الإصدار:

```text
namespace/package@version
```

لا يسبق مساحةَ الأسماء رمز `@`. ومساحة الأسماء إما جذر مساحة بيانات مثل `universal`، وإما مساحة بيانات مسبوقة بنطاق مثل `dex.universal`. ويربط دفتر الأستاذ مساحة الأسماء البنيوية تلك بمساحة بيانات أصلية ثابتة واحدة قبل أن يمكن حجز حزمة فيها.

## ملف البيان وملف القفل {#manifest-and-lockfile}

تستخدم الحزمة مخطط `Musubi.toml` المغلق للإصدار الأول. ويجب أن يعلن ملف البيان `manifest-version = 1`، وطبعة Kotodama بالقيمة `"1"`، وإصدار ABI الخاص بـ IVM بالقيمة `1`؛ ولا يوجد ملف بيان بديل أو نمط ABI بديل.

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

هذا المثال مكتبة. وتستطيع الحزمة أيضًا أن تعلن عن عقود واختبارات:

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

يحدد كل هدف عقد ملف مصدر `.ko` واحدًا وينتج أثرًا واحدًا. يحدد هدف الاختبار ملف اختبار أو دليلًا لملفات الاختبار. تختار وحدة الاختبار في الهيكل الأولي عقدها باستخدام `koto_test { target: "../contracts/counter.ko" }`، وتمرّر استدعاءاتها سجلات وسائط محددة الأنواع مثل `arguments: { step: 2 }`.

يضبط جدول `[lints]` مستوى لكل قاعدة فحص في المصرِّف، مثل `unused-local = "deny"`. ويسرد `koto explain --list` قواعد الفحص. ولبناء عدة حزم معًا، ضعها تحت مجلد واحد يحتوي ملف `Musubi.toml` فيه على جدول `[workspace]` يتضمن `members`.

يمكن أن تستخدم التبعيات إصدارات دقيقة، أو متطلبات العلامة ^ أو العلامة ~، أو أحرف بدل مثل `1.*`، أو مجموعات مقارنة مفصولة بفواصل مثل `>=1.0.0,<2.0.0`. ومفتاح جدول التبعيات هو الاسم المستعار للاستيراد داخل الحزمة الأم؛ أما `package` فهو دائمًا محدِّد سجل الحزم المعياري.

يربط `Musubi.lock` المخطط بقيمة `NetworkId` الدقيقة المشتقة من كتلة التكوين وبلقطة نهائية لسجل الحزم. وهو يسجّل جذور مساحة العمل المحددة وعقد الإصدارات غير القابلة للتغيير، بما فيها الالتزامات التشفيرية للإصدار والمصدر والواجهة والأرشيف وABI وروابط التبعيات الدقيقة. ويُسمح بإصدارات متوازية عندما يتطلبها المخطط الناتج عن الحل.

## ضبط الجلب من SoraFS على Taira {#configure-taira-sorafs-fetching}

لا تحتاج إلى هذا القسم إلا عندما تعتمد الحزمة على مكتبة من سجل الحزم.

Taira هي شبكة الاختبار العامة لسير العمل هذا. ابدأ من إعدادات عميل Taira التي تتضمن السلسلة المحفوظة في المستودع وهوية الشبكة الحالية المثبّتة المشتقة من كتلة التكوين، ثم أضف أدناه روابط الجلب الموثَّقة الخاصة بالمزوّد. وقد تغيّر إعادة ضبط Taira قيمة `NetworkId`؛ حدّثها من ملف تعريف النشر الموقّع بدلًا من استنتاجها من UUID السلسلة الثابت. ويجب أن تبقى مواد توقيع الحساب ومفاتيح مشغّل المزوّد في ملفات تشغيل مقصورة على المالك.

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

تغيّر إعادة ضبط Taira معرّف الشبكة. قارن قيمتك بالقيمة التي تعلنها الشبكة وبإعلان المشغّل:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

اكتشف مزوّدي Taira المقبولين من العنوان الجذري لشبكة الاختبار العامة:

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

يوفر فهرس المزوّدين هويات المزوّدين ونقاط النهاية المعلنة. احصل على تفويض المشغّل المطابق من المزوّد الذي اخترته. وتستخدم بيئة التشغيل ذلك المفتاح لطلب رموز بث محدودة؛ وهذه الرموز ليست من وسائط CLI ولا من محتوى ملف القفل.

لا تستخدم عنوان URL الخاص بالتثبيت لدى مدققي Taira قيمةً لـ `url`. فتخزين SoraFS المدمج معطّل لدى المدققين الواردين في المستودع. وتقبل نقاط نهايتهم `https://taira-validator-{1,2,3,4}.sora.org` تسجيل التثبيت، بينما تستخدم قراءات الأرشيف منشأ HTTPS الخاص بالمزوّد المقبول الذي اخترته.

## سير العمل المحلي {#local-workflow}

أنشئ حزمة مكتبة، وأضف تبعية، وشغّل كل خطوة بإعدادات العميل من القسم أعلاه:

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

يحل `fetch` مخطط سجل الحزم النهائي، ويحدّث `Musubi.lock` عندما يُسمح بذلك، ويملأ ذاكرة التخزين المؤقت المحلية غير القابلة للتغيير من مواقع SoraFS الموثَّقة. وتجري `check` و`build` و`test` و`package` فحوص المخطط وذاكرة التخزين المؤقت نفسها قبل عملها.

استخدم `--locked` لرفض أي تغيير في ملف القفل. ولا تستخدم `--offline` إلا عندما يكون فهرس سجل الحزم وكل أرشيف مطلوب مخزّنين مؤقتًا بالفعل. ويجمع `--frozen` بين القيدين. وفي وضع عدم الاتصال يفشل الأمر إذا غاب عنصر عن ذاكرة التخزين المؤقت؛ ولا يكتب Musubi أبدًا ملف قفل لم يكتمل حله.

تُربط مصادر التبعيات بإعادة كتابة الاستدعاءات المؤهلة مثل `math::add()` إلى أسماء Kotodama داخلية حتمية. يُرفض استدعاء التبعية لاسم غير مُصدَّر. لا تكشف المكتبات المستوردة إلا عن صادراتها المُعلنة؛ وتظل الأهداف المحلية `[[contract]]` و`[[test]]` أهداف حزمة صريحة.

## التحقق من ذاكرة التخزين المؤقت وإصلاحها {#cache-verification-and-repair}

تعمل أوامر ذاكرة التخزين المؤقت العامة على أرشيفات غير قابلة للتغيير وملتزَم بها تشفيريًا في سجل الحزم:

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

يعزل `cache repair` العناصر التابعة الموثوقة التي تلفت، ويعيد جلب الأرشيفات الدقيقة عندما تسمح بذلك أدلة المزوّد النهائية. ويرفض التقليم عمدًا أي تغيير فعلي غير فارغ بدل السماح به؛ استخدم `--dry-run` لفحص العناصر المرشّحة بعد تصنيفها.

## التحزيم والنشر {#packaging-and-publishing}

افحص قائمة الملفات المضمّنة صراحةً في نسخة نظيفة قبل كتابة أرشيف، ثم ابنِ الحزمة المعيارية:

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

يكتب `package` الملف `target/package/<namespace>-<name>-<version>.car`. ويربط ملف CAR معًا ملف بيان الحزمة المعياري، وملف بيان الإصدار الدلالي، وملف القفل الدقيق للتحقق، وشجرة المصدر، والملخص التشفيري للواجهة، والالتزام التشفيري لأرشيف SoraFS. ولا توجد أوامر منفصلة `pack` أو `--car-out` أو `--sorafs-manifest-out` أو `--source-plan-out` في CLI الخاصة بالإصدار الأول.

النشر سير عمل شبكي موقّع وقابل للاستئناف. ويجب أن يحتوي ملف `client.toml` المحدد على قيم `[musubi.publication]` المطلوبة إضافةً إلى إعدادات الحساب وشبكة Taira:

| المفتاح | القيمة |
| --- | --- |
| `seed_ingress_url` | عنوان HTTPS للخدمة التي تستقبل الأرشيف |
| `storage_coordinator_url` | عنوان HTTPS للخدمة التي تثبّت الأرشيف وتنسخه |
| `ingress_broker` | معرّف حساب خدمة الاستقبال المقبولة |
| `seed_provider` | معرّف أول مزوّد تخزين في SoraFS |
| `expected_policy_revision` | نسخة سياسة سجل الحزم التي تتوقعها |
| `provider_gateways` | لكل مزوّد: `provider_id` و`url` و`attestation_url` |
| `request_timeout_ms` | مهلة طلب اختيارية |
| `namespace_delegation_file` | إثبات اختياري بأن مالك مساحة الأسماء يسمح لك بالنشر |

احصل على هذه القيم من مشغّل سجل الحزم. ويجب أن تكون مساحة أسماء الحزمة مسجّلة في دفتر الأستاذ، ويرفض `musubi publish` مساحة الأسماء المؤقتة `local`. احزم عضوًا واحدًا بالضبط من مساحة العمل:

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

استخدم `--detach` للعودة بعد أن يُحفظ ملف يومية العملية وحد استقبال الأرشيف الأولي حفظًا دائمًا. وتابع عملية محفوظة باستخدام `publish --resume <operation-id> --config client.toml`. أما المسار الأضيق `--recover <operation-id>` فلا يعيد إلا بناء الملفات المرافقة المفقودة غير القابلة للتغيير لملف يومية سليم لم يصل إلى مرحلة الاستقبال. ولا يوجد خيار `--dry-run` للنشر، ولا بديل احتياطي عام للرفع العلني؛ شغّل `package --list` و`package` للفحص المسبق المحلي.

## استعلامات السجل ودورة الحياة {#registry-queries-and-lifecycle}

ابحث في سجل الحزم النهائي وافحصه بإعدادات عميل Taira نفسها:

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

يستبعد سحب إصدار ثابت من التداول ذلك الإصدار من عمليات الحل الجديدة، بينما تظل ملفات القفل الدقيقة الحالية قابلة لإعادة الإنتاج. اقرأ رقم نسخة السحب الحالي أولًا، ثم أرسل تعديلًا من نوع المقارنة ثم الضبط. ورقم النسخة هو `revisions.yank` في نتيجة الاستعلام `/v1/musubi/queries/exact-release`:

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

استخدم `unyank` مع الحزمة والإصدار نفسيهما ورقم نسخة قُرئ حديثًا لعكس تلك الحالة. وتتحكم ملكية الحزمة وأدوار مشرفي الصيانة في أذونات النشر والسحب من التداول والبيانات الوصفية ومواقع الأرشيف. وللأسماء المستعارة العالمية تسجيل مدفوع وسجل لإعادة التوجيه وأرقام نسخ خاصة بها تعمل بأسلوب المقارنة ثم الضبط؛ وهي ليست طرقًا مختصرة إلى ملكية الحزم.

يدير `musubi owner` الأشخاص المسؤولين عن الحزمة. يعرض `invite` دورًا، ويقبله `accept`، وتدير `list` و`set-role` و`remove` الأعضاء. ويتحكم المالك في كل شيء. أما مشرف الصيانة فيحصل على أي من أربعة أذونات: `--publish` و`--yank` و`--metadata` و`--archive-locations`.

## المحررات والنصوص البرمجية {#editors-and-scripts}

بالنسبة إلى محرر يدعم بروتوكول خادم اللغة، شغّل:

```bash
musubi lsp --manifest-path Musubi.toml
```

يستخدم الخادم معلومات الحزمة والقفل نفسها التي تستخدمها عمليات البناء. ويخدم أهداف العقود والمكتبات، والمخازن المؤقتة غير المحفوظة للمصدر والبيان الفني، والتشخيصات، والتنقل، وعدسات الاختبار. إذا كان مصدر مشترك ينتمي إلى عدة عقود، فاختر هدفه الدلالي باستخدام `--contract NAME`. لا تغيّر عمليات إعادة التحميل التبعيات أبدًا: احفظ تغييرات التبعيات وشغّل `musubi check` قبل إعادة تحميل المحرر.

للنصوص البرمجية، يكتب `--format json` مستند JSON واحدًا إلى الخرج القياسي. وتقبل `check` و`build` و`test` أيضًا `--format sarif` لأدوات فحص الشيفرة. وتبيّن حالة الخروج نوع الإخفاق:

| الحالة | المعنى |
| --- | --- |
| 0 | نجاح |
| 2 | خطأ في الاستخدام أو ملف البيان أو مساحة العمل |
| 3 | مشكلة في ملف القفل |
| 4 | مشكلة في تبعية، أو ملف مفقود في وضع عدم الاتصال |
| 5 | إخفاق سجل الحزم أو الشبكة |
| 6 | غير مصرّح به |
| 7 | حزمة أو أرشيف أو ذاكرة تخزين مؤقت غير صالحة |
| 8 | خطأ من المصرِّف |
| 9 | إخفاق النشر |
| 10 | خطأ في ملف |
| 11 | فشل أحد الاختبارات |
| 70 | خطأ داخلي |

## واجهات Iroha {#iroha-surfaces}

يستخدم Musubi تعليمات V1 واستعلاماته الخاصة بالإصدار الأول:

| الواجهة | الغرض |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `RegisterMusubiNamespaceBindingV1`                   |اربط مساحة الأسماء بمساحة البيانات المستقرة الخاصة بها.|
| `RegisterMusubiArchiveV1` | تسجيل التزام تشفيري موثَّق وغير قابل للتغيير لأرشيف مصدر. |
| `RegisterMusubiProviderBundleAttestationV1` | تسجيل الإثبات بأن مزوّد تخزين يحتفظ بأرشيف. |
| `AddMusubiArchiveLocationV1` | إضافة موقع أرشيف مُثبَت في SoraFS أو تجديده. |
| `RetireMusubiArchiveLocationV1` | إنهاء استخدام موقع أرشيف. |
| `PublishMusubiReleaseV1` | حجز حزمة أو تحديثها، ونشر إصدار واحد غير قابل للتغيير. |
| `SetMusubiReleaseYankV1` | ضبط حالة السحب من التداول لإصدار محدد بأسلوب المقارنة ثم الضبط. |
| `SetMusubiPackageMetadataV1` | تغيير البيانات الوصفية القابلة للتعديل للحزمة. |
| `InviteMusubiPackageMaintainerV1` | بدء مسار الدعوة الصريحة إلى دور في الحزمة. |
| `RecoverMusubiPackageV1` | استعادة التحكم في حزمة عبر الحوكمة. |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | تسجيل اسم مستعار عالمي خاضع للحوكمة أو إعادة توجيهه. |
| `SetMusubiArtifactTakedownV1` | حجب ناتج أو إعادته عبر الحوكمة. |
| `AssertMusubiReleaseDigestV1` | تأكيد الملخص التشفيري الدقيق غير القابل للتغيير لإصدار. |
| `FindMusubiExactPackageV1` | قراءة حزمة واحدة محددة وأرقام نسخها. |
| `FindMusubiExactReleaseV1` | قراءة لقطة إصدار واحد محدد. |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | حل الإصدارات المرشّحة النهائية أو سردها. |
| `FindMusubiMaintainersV1` | سرد أعضاء حزمة. |
| `FindMusubiArchiveLocationsV1` | قراءة مواقع الأرشيف النهائية المدعومة بمزوّدين. |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | قراءة الهدف الحالي للاسم المستعار أو سجله غير القابل للتغيير. |
| `FindMusubiOrderedPrefixV1` | سرد الحزم حسب بداية اسمها. |

يوفر Torii عائلة مسارات التطبيق تحت `/v1/musubi/*`. وتستخدم أدوات MCP الأسماء الحالية `iroha.musubi.queries.*` و`iroha.musubi.instructions.*`. راجع [نقاط نهاية Torii](/ar/reference/torii-endpoints.md) و[مرجع الاستعلامات](/ar/reference/queries.md) للاطلاع على خريطة API الأوسع.
