---
translation_locale: ar
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# إعدادات Iroha {#configuring-iroha}

تُضبط الإعدادات المحلية للنظير في ملفات TOML. وهي تختلف عن الإعدادات على السلسلة التي تتغير بتعليمات [`SetParameter`](/ar/blockchain/instructions.md#setparameter). ويجب أن يُمثَّل سلوك بيئة الإنتاج في ملف إعدادات أو في معلمة على السلسلة؛ فمتغيرات البيئة ليست وسيلة لتفعيل الميزات.

تبيّن هذه الصفحة كيف تكتب ملف عقدة وتقسمه إلى عدة ملفات وتفحص النتيجة. للاطلاع على مقدمة، راجع [ضبط عقدة](/ar/guide/configure/overview.md).

استخدم وسيطة CLI [`--config`](../iroha3d-cli#arg-config) لتحديد مسار ملف الإعدادات.

لقراءة الإعدادات التي تتيحها العقدة قيد التشغيل للعملاء، وقّع طلب [`GET /v1/configuration`](/ar/reference/torii-endpoints.md#operator-request-protocol) بمفتاح مشغّل مصرّح به. أعد تشغيل العقدة بعد تعديل ملف TOML الخاص بها.

يكتب `kagami node init` ملف عقدة صالحًا للعمل. ويوسّع أصغر ملف مفيد ملفًا تشترك فيه كل العقد، ويضيف القيم الخاصة بعقدة واحدة:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## القالب {#template}

تشرح صفحة [معلمات الإعدادات](./params.md) الإعدادات الشائعة. وتسرد صفحة [جميع إعدادات العقدة](./all-parameters.md) كل إعداد، وتوضّح ما يحدث للإعدادات غير المعروفة والمعاد تسميتها والمحذوفة.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## تجميع ملفات الإعدادات {#composing-configuration-files}

لملفات الإعدادات بصيغة TOML حقل إضافي هو `extends`، يشير إلى ملف TOML آخر أو أكثر. ويمكن أن يكون مسارًا واحدًا أو عدة مسارات:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

يقرأ Iroha تكراريًا جميع الملفات المحددة في `extends` ويركّبها في طبقات، تستبدل فيها الطبقات اللاحقة السابقة على مستوى المعلمة. فمثلًا، عند قراءة `config.toml`:

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

تكون الإعدادات الناتجة هي `chain` من `a.toml`، و`max_content_len` من `b.toml`، و`torii.address` من `config.toml` (تستبدل قيمة `b.toml`).

تنطبق أيضًا هذه القواعد:

- يبدأ المسار في `extends` من مجلد الملف الذي يحتوي عليه.
- عندما تبدأ تشغيل العقدة باستخدام `--config`، لا تقرأ العقدة قيم الإعدادات من متغيرات البيئة.
- القائمة قيمة واحدة. ويستبدل الملف اللاحق القائمة كلها.
- يستطيع ملف عقدة واحد تحميل 64 ملفًا على الأكثر، بعمق 32 مستوى. ولا يمكن أن تشير الملفات بعضها إلى بعض في حلقة، ولا أن تكون روابط رمزية.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

افحص ملفًا من دون تشغيل العقدة. يبلّغ الأمر عن الإعدادات الناقصة والخاطئة وغير المعروفة:

```bash
iroha3d --config config.toml --check-config
```

مرّر علم CLI [`--trace-config`](../iroha3d-cli#arg-trace-config) لرؤية تتبّع لكيفية قراءة الإعدادات وتحليلها.
