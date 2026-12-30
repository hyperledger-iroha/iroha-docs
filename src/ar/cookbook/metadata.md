---
translation_locale: ar
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# البيانات الوصفية {#metadata}

## النتيجة {#outcome}

اقرأ البيانات الوصفية على Taira، واضبط قيمة واحدة من البيانات الوصفية لحساب وتحقق منها بمعاملة تحدد دافع الرسوم صراحةً، ثم أزل القيمة. والبيانات الوصفية خريطة صغيرة من قيم JSON تُخزَّن في حساب أو نطاق أو تعريف أصل أو رمز NFT أو محفز.

## المتطلبات المسبقة {#prerequisites}

- `curl` و`jq` وPython 3.11 أو أحدث، والإصدار الحالي من CLI `iroha`.
- ملف `taira.client.toml` لحساب مموَّل من [الاتصال بشبكة Taira](./connect-to-taira.md).
- صلاحية على البيانات الوصفية للحساب المستهدف. ويستهدف المثال حساب التفويض المضبوط نفسه؛ أما أي حساب آخر فيتطلب إذنًا محددًا بالضبط.

## الخطوات {#steps}

### 1. قراءة البيانات الوصفية من دون موقّع {#_1-read-metadata-without-a-signer}

البيانات الوصفية خريطة متحقَّق منها من مفاتيح `Name` إلى قيم JSON. والخرائط الفارغة والمخرجات المصفّاة الفارغة نتائج صالحة.

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

استخدم البيانات الوصفية للحقول الصغيرة الوصفية أو المخصصة للفهرسة. وضع الحمولات الكبيرة خارج دفتر الأستاذ، وخزّن بدلًا منها ملخصًا تشفيريًا أو URI أو مرجع SoraFS.

### 2. اشتقاق الحساب المستهدف {#_2-derive-the-target-account}

اقرأ المفتاح العام فقط من إعدادات Taira، وحوّله إلى صيغة I105 المعيارية التي لا تحتوي على نطاق.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. تعيين قيمة JSON واحدة {#_3-set-one-json-value}

تصبح بيانات JSON المقروءة من الإدخال القياسي قيمة `cookbook_profile` للحساب. ويجب أن تكون بصيغة [JSON المعيارية](/ar/blockchain/metadata.md#json-input-for-the-cli): مفاتيح مرتبة، بلا مسافات، وبلا فاصل أسطر في النهاية. أما الخيار العام `--metadata <PATH>` فمختلف: فهو يرفق خريطة بالمعاملة نفسها، لا بالحساب.

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

يعرض CLI تقدير سعر الرسوم الدقيق بأصل رسوم Taira قبل التوقيع، ثم يقدّم المعاملة وينتظر الوصول إلى نهائية Applied قبل أن يعود.

::: warning حدود الأذونات

تحدد وحدة التنفيذ في الشبكة من يجوز له تغيير كل كائن. ويتطلب تحديث حساب آخر عادةً الإذن `CanModifyAccountMetadata`؛ وللنطاقات وتعريفات الأصول ورموز NFT والمحفزات أذونات بيانات وصفية خاصة بكل هدف. وللتدرّب محليًا، شغّل الأوامر نفسها باستخدام `./localnet/client.toml` ومعرّف I105 المعياري لذلك الحساب.

:::

### 4. إزالة المفتاح {#_4-remove-the-key}

اقرأ القيمة المعتمدة أولًا، ثم أرسل معاملة إزالة منفصلة.

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

لتطبيقات Python، دوال البناء محددة الأنواع المقابلة هي `Instruction.set_account_key_value` و`Instruction.remove_account_key_value`؛ أرسلها باستخدام الدالة المساعدة التي تنتظر النتيجة من [درس Python التعليمي](/ar/guide/tutorials/python.md#shared-setup).

## التحقق {#verify}

بعد معاملة الضبط، يجب أن يعيد `meta get` الكائن مع `version: 1`. وبعد الإزالة، يجب ألا يعيد البحث المباشر أي قيمة:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

تميّز القراءة المنفصلة للحساب بين مفتاح بيانات وصفية مفقود وإخفاق في الشبكة أو في الحساب. وينبغي أن تتحقق شيفرة الإنتاج أيضًا من قيمة JSON كاملةً بعد ضبطها.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يجب أن يحتوي الإدخال القياسي على قيمة JSON صالحة واحدة. وتحتاج السلاسل النصية إلى علامات اقتباس JSON؛ ويجب أن تكون الكائنات والمصفوفات سليمة الصياغة.
- مفاتيح البيانات الوصفية قيم `Name`، وهي حساسة لحالة الأحرف بعد التحليل. حافظ على مجموعة مفاتيح ثابتة بدلًا من إنشاء مفاتيح تحمل رقم إصدار عند كل تغيير في المخطط.
- يخص `--metadata` البيانات الوصفية للمعاملة؛ ولا يضبط البيانات الوصفية لكائن دفتر الأستاذ. استخدم للأخيرة الأمر الفرعي `meta set` الخاص بالكيان.
- قد يعني ظهور قيمة قديمة بعد الكتابة مباشرة أن القراءة وصلت إلى عقدة متأخرة بكتلة واحدة. أعد محاولة الاستعلام قبل إعادة الإرسال.
- يحدد رفض الإذن الكائن المستهدف وحدود حساب التفويض. تدرّب محليًا أو اطلب رمز الإذن المحدد بالضبط؛ ولا تنقل بيانات التطبيق الخاصة إلى حقل بيانات وصفية علني لتفادي التحكم في الوصول.
- لا تخزّن أبدًا في البيانات الوصفية مفاتيح خاصة أو معرّفات شخصية خام أو رموز وصول مميزة أو مستندات كبيرة.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [اختبارات تكامل استعلامات البيانات الوصفية عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [دوال بناء المعاملات في Python SDK عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [البيانات الوصفية](/ar/blockchain/metadata.md)
- [خيارات البيانات الوصفية والتخزين في دفتر الأستاذ](/ar/guide/configure/metadata-and-store-assets.md)
- [مرجع التعليمات](/ar/reference/instructions.md)
- [رموز الأذونات](/ar/reference/permissions.md)
