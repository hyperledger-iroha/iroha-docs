---
translation_locale: ar
translation_source: /blockchain/domains.md
translation_source_hash: 0ebd1040ca40b2613236ce7796b09f40b905d7d752f571c16afbf879b526e76f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# النطاقات {#domains}

النطاقات مساحات أسماء لها أسماؤها ومسجّلة في `World`. ويكتمل اسم النطاق بمساحة البيانات الأم، لذا يكون المعرّف المعياري:

```text
domain.dataspace
```

على سبيل المثال، يسمّي `payments.universal` النطاق `payments` داخل مساحة البيانات `universal`.

## البنية {#structure}

يحتوي `Domain` المسجّل على:

- `id`: معرّف `DomainId` المؤهل بمساحة بيانات
- `logo`: عنوان URI اختياري من `SoraFS` لشعار النطاق
- `metadata`: بيانات وصفية حرة على شكل مفاتيح وقيم
- `owned_by`: الحساب الذي يملك النطاق، وهو عادةً الحساب الذي سجّله

حمولة التهيئة المستخدمة لإنشاء نطاق هي `NewDomain`. وهي تحمل `id` و`logo` الاختياري و`metadata` الأولية. وتملأ بيئة التشغيل `owned_by` من حساب التفويض. ولا يرسل العملاء العاديون هذه الحمولة مباشرةً.

## التسجيل {#registration}

يستخدم إنشاء النطاقات العادي التدفق التصريحي لإعداد الأسماء المستعارة. وهذا يُبقي إيجار SNS وصلاحيات المالك وقيد التقدير وسجل النطاق في معاملة `EnsureAlias` ذرية واحدة. ولا تعمل `Register::Domain` إلا في كتلة التكوين، ولا يتضمن الأمر `ledger domain` الأمر الفرعي `register`.

أنشئ قصد `AliasSetupPlanRequestV1` خاليًا من الأسرار باستخدام SDK أو خدمة إعداد الحسابات، ثم اجعل CLI تضع خطته على الحالة الحية وترسل تلك الخطة نفسها:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

يحدد القصد `payments.universal`، والمعرّف العددي لمساحة بياناته، ومالكه المعياري بصيغة I105، ومدة الإيجار المطلوبة، والقيد الحالي لتقدير السياسة والدفع. ونقطة نهاية أداة التخطيط هي `POST /v1/aliases/setup/plan`؛ والخطة التي تُرجعها مرتبطة بالشبكة وحساب التفويض والحالة والموعد النهائي. وتظل إزالة النطاق تستخدم [`Unregister`](/ar/blockchain/instructions.md#un-register).

يستطيع مالك النطاق إزالة النطاق، ونقله إلى حساب آخر، وتسجيل تعريفات الأصول ورموز NFT فيه. وتحتاج الحسابات الأخرى إلى [رمز إذن](/ar/reference/permissions.md)، مثل `CanUnregisterDomain`. ويمكن تحديث البيانات الوصفية للنطاق باستخدام [`SetKeyValue` و`RemoveKeyValue`](/ar/blockchain/instructions.md#setkeyvalue-removekeyvalue) من قبل المالك أو حساب يملك `CanModifyDomainMetadata`.

## التجربة على Taira {#try-it-on-taira}

اعرض النطاقات الظاهرة حاليًا على شبكة الاختبار العامة Taira:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

اربط فهرس المسارات العام بالأسماء المستعارة لمساحات البيانات:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

استخدم الأمر الأول عندما يحتاج تطبيق إلى التحقق من وجود نطاق. واستخدم فهرس المسارات عندما تحتاج إلى التأكد مما إذا كانت مساحة البيانات عامة أو مقيّدة أو متأخرة عن المسار الأساسي.

إعداد النطاق عملية كتابة تُدفع عنها رسوم. وقبل تجربتها على Taira، موّل الموقّع من الصنبور كما هو موضح في [الحصول على XOR للاختبار على Taira](/ar/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira):

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

في عمليات التشغيل المتكررة على شبكة الاختبار، ابنِ القصد لاسم نطاق فريد، واستخدم السياسة الحالية لـ Taira وقيد التقدير لأصل الرسوم فيها. ولا تُعِد استخدام خطة أُنتجت لشبكة محلية أو لـ Minamoto.

## العلاقة بالكيانات الأخرى {#relationship-to-other-entities}

تجمع النطاقات كائنات دفتر الأستاذ وتوفّر مساحة أسماء للبيانات الواقعة ضمن نطاق. ويمكن أن ينتمي تعريف الأصل إلى نطاق، وتحتوي معرّفات NFT وRWA على نطاق، ويمكن للاستعلامات سرد النطاقات أو العثور على الكائنات الواقعة ضمن نطاق. ولا تحتوي معرّفات الحسابات على نطاق، لكن يمكن للحسابات امتلاك نطاقات وحمل أصول تقع تعريفاتها ضمن نطاقات.

انظر أيضًا:

- [العالم](/ar/blockchain/world.md)
- [الأصول](/ar/blockchain/assets.md)
- [البيانات الوصفية](/ar/blockchain/metadata.md)
- [اصطلاحات التسمية](/ar/reference/naming.md)
