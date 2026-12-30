---
translation_locale: ar
translation_source: /guide/configure/genesis.md
translation_source_hash: 9d4388f2b5e863bad5fa00a62587abb4f87c37f0e91bca1104fb7fc34e7990cf
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# الكتلة الأولى في سلسلة الكتل {#genesis}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

يحدد أصل البلوكتشين الحالة الأولية للسلسلة. المصدر القابل للتحرير هو بيان فني JSON، ويستهلك العقدة Iroha 3 ملف معاملة موقع Norito.

::: details البيان الفني الأساسي لسلسلة الكتل الافتراضية

<<< @/snippets/genesis.json

:::

## ملفات {#files}

يقوم المستودع الرئيسي بشحن بيان تقني افتراضي على `defaults/genesis.json`. الشبكات التي تم إنشاؤها بواسطة Kagami تكتب بيانها التقني الخاص والمعاملة الموقعة في دليل الإخراج:

```bash
kagami localnet --peers 4 --out-dir ./localnet
```

يسجل `README.md` الذي تم إنشاؤه في ذلك الدليل الملفات الدقيقة وأوامر التشغيل للملف التعريفي المحدد.

## تكوين نظير الشبكة {#peer-configuration}

تشير نظراء الشبكة إلى معاملة البداية الموقعة للبلوكتشين في قسم `[genesis]` من `config.toml`:

```toml
[genesis]
file = "./genesis.signed.nrt"
public_key = "ed0120..."
```

يجب على جميع الأقران في الشبكة الموافقة على معاملة البلوكشين الأصلية الموقعة والمفتاح العام للبلوكشين الأصلي.

## توقيع جينيسيس البلوكشين {#signing-genesis}

إذا قمت بتحرير بيان تقني يدويًا، تحقق منه ووقعه قبل بدء أقران الشبكة:

```bash
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --out-file ./genesis.signed.nrt
```

`GENESIS_PRIVATE_KEY_FILE` يجب أن يكون ملفًا عاديًا برابط واحد مملوكًا للمالك `0600` يحتوي على مفتاح خاص متعدد التجزئة واحد وفقًا للبروتوكول وسطر جديد نهائي. Kagami يرفض الروابط الرمزية ولا يقبل أبدًا مفتاح الجيل الأول للبلوكتشين على سطر الأوامر.

بالنسبة لملفات تعريف NPoS أو Nexus، قم بتضمين الطوبولوجيا و BLS إثباتات الملكية المطلوبة بواسطة الملف التعريفي المُنشأ. تقوم أوامر Kagami و`localnet` و`wizard` وتوليد الملف التعريفي بإدارة تلك التفاصيل تلقائيًا.

## إعادة الالتزام ببلوكتشين البداية {#recommitting-genesis}

يقوم نظير الشبكة بإنهاء الجينيسيس في البلوكشين فقط عندما يكون التخزين الخاص به فارغًا. لاختبار جينيسيس بلوكشين جديد في شبكة محلية قابلة للتخلص، قم بإيقاف نظراء الشبكة، إزالة دليل الحالة الذي تم إنشاؤه لديهم، والبدء من جينيس البلوكتشين الموقع الجديد. لا تقم باستبدال جينيس البلوكتشين على شبكة تعمل ما لم يكن جميع المحققين ينسقون نفس الترقية.
