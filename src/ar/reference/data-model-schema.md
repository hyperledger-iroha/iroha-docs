---
translation_locale: ar
translation_source: /reference/data-model-schema.md
translation_source_hash: d31cece5fef52384fc88f44904ca2c604c6b3f2d41d83633b81f536d0301374b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# مخطط نموذج البيانات {#data-model-schema}

يسرد مخطط نموذج البيانات كل نوع يستخدمه Iroha في المعاملات والاستعلامات والأحداث والحالة المخزّنة. استخدمه لتوليد أنواع لعميل أو لمقارنة نسختين مبنيتين.

## الحصول على المخطط الكامل {#get-the-full-schema}

يكتب Kagami مخطط نسخته المبنية بصيغة JSON:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

ابنِ `kagami` من نسخة المصدر نفسها التي بُنيت منها العقدة التي يستهدفها تكاملك، وأبقِ الملف بجانب النسخة المبنية التي يصفها. ويحتوي المستودع أيضًا على ملف هذه النسخة، وهو [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/references/schema.json).

الملف كائن JSON واحد. وكل مفتاح فيه اسم نوع، وتصف كل قيمة كيف يُبنى النوع من أنواع أخرى. فعلى سبيل المثال، ابحث عن الأسماء التي تحتوي على `Transfer`، ثم اطبع تعريفًا واحدًا:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

أضف `--genesis-out <FILE>` لكتابة مخطط ملف بيان التكوين أيضًا.

## فحص عقدة عاملة {#check-a-running-node}

يقدّم Torii ملخصًا عند `GET /v1/schema`. ويتضمن عدد الأنواع من كل فئة وأول 64 اسم نوع بالترتيب الأبجدي. ولا يحتوي على تعريفات الأنواع.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

يبيّن اختلاف الأعداد أن عقدتين تشغّلان نموذجَي بيانات مختلفين. ولا يثبت تساوي الأعداد أن النموذجين متطابقان، لذا استخدم لذلك نسختي مصدر متطابقتين.

المسار جزء من بناء `iroha3d` الافتراضي. وتعيد النسخة المبنية من دون ميزة Cargo المسماة `schema-endpoint` الاستجابة `404`.

## مراجع ذات صلة {#related-references}

يصف المخطط الأنواع، لا مسارات HTTP. وللطلبات والاستجابات، استخدم [وحدة تحكم Torii API](./torii-api-console.md). وللصيغة الثنائية لهذه الأنواع، راجع [Norito](./norito.md).
