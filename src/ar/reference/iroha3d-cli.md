---
translation_locale: ar
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

`iroha3d` هو برنامج العقدة القياسي للنظير في Iroha 3. واسم حزمة Cargo هو `irohad`، لذا شغّل الملف التنفيذي من نسخة المستودع المحلية بالأمر التالي:

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

تسرد هذه الصفحة الخيارات التي يستخدمها المشغّلون لتشغيل العقدة وفحصها واستعادتها.

لشبكة الاختبار العامة Taira، تستخدم صورة الإصدار `iroha3d_taira`. وهو يقبل CLI نفسها، لكنه يفرض أيضًا ملف تعريف Taira المعياري للسلسلة والمدقق والتخزين وموقّع التشغيل. تحقق من إعدادات Taira من دون فتح بيانات اعتماد التشغيل كما يلي:

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

استخدم نسخة ملف Taira المعياري التي استكمل المشغّل إعدادها؛ فلا يزال القالب المحفوظ في المستودع يتضمن قيمًا نائبة للنشر. لا تستبدلها بإعدادات SORA Nexus العامة أو إعدادات SoraFS الإنتاجية عند الاختبار على Taira.

## `--config` {#arg-config}

- **النوع:** مسار ملف
- **الاسم المختصر:** `-c`

مسار [إعدادات النظير](/ar/reference/peer-config/index.md).

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **النوع:** مسار ملف

ملف بيان تكوين اختياري بصيغة JSON يُستخدم للتحقق من الإجماع.

## `--check-config` {#arg-check-config}

يتحقق من الإعدادات النهائية ومواد التكوين المتاحة، ثم ينهي العمل من دون فتح منافذ الشبكة. يطبع البرنامج `Ready` عندما تكون الإعدادات وكتلة التكوين صالحتين، أو `Pending` عندما تكون الإعدادات صالحة لكن كتلة التكوين غير متاحة محليًا. وكما في التشغيل الفعلي، تُنشأ أولًا هوية نقل SoraNet أو هوية البث إن كانت مفقودة.

أضف `--json` لطباعة قيم التوافق الخاصة بالنسخة المبنية وبالإعدادات في كائن JSON واحد.

## `--check-storage` {#arg-check-storage}

- **النوع:** علم
- **يتعارض مع:** `--check-config`

يقرأ مخزن الكتل لعقدة متوقفة من دون تغييره، ويطبع أحدث كتلة مخزّنة في كائن JSON واحد، وينتهي بخطأ عندما تتعذر قراءة كتلة. ويرفض الفحص أي مخزن تملكه عقدة قيد التشغيل.

## `--check-replay` {#arg-check-replay}

- **النوع:** علم
- **يتعارض مع:** `--check-config`، `--check-storage`

ينسخ مخزن عقدة متوقفة إلى مجلد مؤقت، ويستعيد أحدث لقطة هناك، ويعيد تنفيذ كل كتلة لاحقة. يطبع الأمر النتيجة في كائن JSON واحد، وينتهي بخطأ عندما لا تعيد كتلة إنتاج نتيجتها المصدَّقة. شغّله بنسخة مبنية جديدة من `iroha3d` قبل ترقية العقدة.

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **النوع:** علم

يصرّح بأن مفاتيح الإجماع لهذه العقدة لم توقّع قط لهذه السلسلة. يحتفظ Sumeragi بسجل أمان لكل مفتاح، ولا يوقّع شيئًا حتى يعرف أن السجل لم يُفقد. مرّر هذا الخيار مرة واحدة عند أول تشغيل لمفتاح جديد. ولا تمرّره أبدًا بعد فقدان البيانات.

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **النوع:** علم
- **يتعارض مع:** `--sumeragi-assert-fresh-key` وخيارات الفحص

ينحّي سجلات الأمان المستعادة جانبًا، فتراجع العقدة تاريخها مع المدققين الآخرين قبل أن توقّع. مرّر هذا الخيار مرة واحدة بعد أن تستعيد أو تنسخ صورة قرص تحتوي على السجلات، أو عندما لا تكون متأكدًا. ولا تستعد في المرة الواحدة أكثر من `f` من مدققي لجنة قوامها `3f + 1`.

## نقاط التحقق لبيئة التشغيل {#runtime-checkpoints}

تتيح حزمة نقطة التحقق لعقدة جديدة أن تبدأ من حالة حديثة بدلًا من تنفيذ السلسلة كلها.

- `--receive-runtime-checkpoint-from <URL>` ينزّل حزمة من عنوان Torii لعقدة أخرى، ويتحقق منها، ويعيد تنفيذ الكتلة التالية على نسخة.
- `--runtime-checkpoint-output <NEW_DIRECTORY>` يحدد مجلدًا خاصًا جديدًا للحزمة.
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` يقدّم رمز API المميز عندما تطلبه العقدة الأخرى.
- `--check-replay --export-runtime-checkpoint <HEIGHT>` ينشئ حزمة من نقطة تحقق احتفظت بها هذه العقدة.

لا تشغّل هذه الأوامر العقدة.

## `--trace-config` {#arg-trace-config}

- **النوع:** علم
- **البيئة:** `TRACE_CONFIG`

يفعّل سجلات التتبّع أثناء قراءة طبقات الإعدادات وتحليلها.

## `--config-blake3` {#arg-config-blake3}

- **النوع:** ملخص BLAKE3 تشفيري من 64 رقمًا ست عشريًا
- **يتطلب:** `--config`

يشترط أن تطابق بايتات ملف الإعدادات الملخص التشفيري المقدَّم. ويجب أن يكون الملف المرتبط بفحص السلامة مدمجًا في ملف واحد؛ ولا يجوز أن يحتوي على `extends`.

## `--terminal-colors` {#arg-terminal-colors}

- **النوع:** قيمة منطقية، تُمرَّر بالصيغة `--terminal-colors=true` أو `--terminal-colors=false`
- **القيمة الافتراضية:** اكتشاف قدرات الطرفية
- **البيئة:** `TERMINAL_COLORS`

يتحكم في المخرجات الملوّنة بصيغة ANSI.

## `--language` {#arg-language}

- **النوع:** سلسلة نصية

يستبدل لغة النظام المستخدمة لرسائل برنامج العقدة.

## `--sora` {#arg-sora}

- **النوع:** علم
- **البيئة:** `IROHA_SORA_PROFILE`

يفعّل ملف تعريف SORA Nexus الذي يستخدمه SoraFS ومصافحة SoraNet والإجماع المتعدد المسارات. وتبقى طوبولوجيا SORA Nexus التي تضبطها صراحةً كما هي. ويُستدعى مشغّل Taira دائمًا بهذا الخيار.

## تجاوزات FastPQ {#fastpq-overrides}

لا يقبل `--fastpq-execution-mode <MODE>` و`--fastpq-poseidon-mode <MODE>` إلا `cpu` أو `gpu`. وتستبدل الخيارات المتبقية تسميات القياس عن بُعد:

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

على سبيل المثال:

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## التصدير والتجارب دون اتصال {#offline-exports-and-rehearsals}

تخدم هذه الخيارات مشغّلي الشبكة ومراجعي الحسابات. ولا يشغّل أي منها العقدة. وما لم يذكر الجدول غير ذلك، تعمل مع `--check-replay` الذي يعمل على نسخة من مخزن عقدة متوقفة.

| الخيار | النتيجة |
| --- | --- |
| `--export-taira-history` | فهرس إعادة التنفيذ لشبكة Taira والكتل الأصلية، في مجلد خاص جديد |
| `--attest-runtime-floor <HEIGHT>` | بيان واحد موقّع عن نقطة تحقق محتفظ بها؛ وهو إجراء منفصل ولا يمكن تشغيله مع `--check-replay` |
| `--rehearse-sorafs-repair`، `--repair-execution-time-ms` | تنفيذ معاملة إصلاح SoraFS موقّعة على الحالة المؤقتة |
| `--rehearse-taira-activation`، `--rehearse-taira-sponsor-stage`، `--rehearse-taira-keyed-state` | تنفيذ تغييرات Taira المجدولة على الحالة المؤقتة بمفاتيح تُستخدم مرة واحدة |
| `--recover-stock-row`، `--stock-row-output` | الإثبات العلني لجلسة Stock واحدة |
| `--runtime-addition-review-request`، `--runtime-addition-review-output` | حزمة فحص لترقية حساب تفويض SoraFS |
| `--world-payout-export-request`، `--world-payout-export-output` | سجل رسوم موجود مع إثباتات الحالة والنهائية التي تدعمه |
| `--ironwood-context-export-request`، `--ironwood-context-export-output` | سجلات حالة Ironwood الأصلية، للمشغّل فقط |
| `--fee-evidence-anchor-range`، `--fee-evidence-anchor`، `--fee-evidence-anchor-sha256`، `--fee-evidence-output` | مرساة ثقة أو إثبات مبني من سجلات رسوم مصدَّقة |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | مع `--check-config`، يتحقق من أن الحساب يستطيع نشر خدمات SoraCloud بعد التكوين |

تتجاهل التجربة تغييراتها في النهاية. وهي لا توقّع أي كتلة ولا تنشر شيئًا.

## المساعدة المولّدة {#generated-help}

هذه هي المساعدة الكاملة للنسخة المثبَّتة من `iroha3d`:

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

لعرض المساعدة الخاصة بنسختك المحلية، شغّل:

```shell
iroha3d --help
```
