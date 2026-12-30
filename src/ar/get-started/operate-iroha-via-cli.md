---
translation_locale: ar
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# تشغيل Iroha 3 عبر CLI {#operate-iroha-3-via-cli}

الملف التنفيذي `iroha` هو عميل سطر الأوامر الخاص بـ Iroha 3. استخدمه للاستعلام عن حالة دفتر الأستاذ، وإرسال المعاملات، وفحص نقاط نهاية المشغّل.

## 1. المتطلبات المسبقة {#_1-prerequisites}

ابدأ شبكة محلية أولًا:

- [تشغيل Iroha 3](./launch-iroha.md)

تفترض الأمثلة أدناه أن `iroha` موجود في `PATH`، وتستخدم إعدادات العميل المُولَّدة من الشبكة المحلية المُنشأة في [تشغيل Iroha 3](./launch-iroha.md):

```bash
./localnet/client.toml
```

## 2. الإعداد الأساسي لـ CLI {#_2-basic-cli-setup}

اعرض المساعدة للمستوى الأعلى من الأوامر:

```bash
iroha --help
```

لكل مجموعة وأمر تعليمات مساعدة خاصة به، مثل `iroha ledger asset --help`. وتنتظم أوامر CLI في مجموعات المستوى الأعلى التالية:

| المجموعة | استخدمها من أجل |
| --- | --- |
| `account` | الحسابات وبياناتها الوصفية وأدوارها وأذوناتها وسجلها السابق |
| `ledger` | النطاقات والأصول ورموز NFT والأدوار والمعلمات والحسابات متعددة التوقيعات والكتل والأحداث |
| `tx` | حالة المعاملات والدفعات وأدوات المعاملات المساعدة |
| `explorer` | موجزات المستكشف مع عوامل التصفية والتقسيم إلى صفحات |
| `trigger` | تسجيل المحفزات وفحصها وتشغيلها |
| `contract` | شيفرة العقود والأسماء المستعارة والاستدعاءات واستدعاءات القراءة والتصحيح المحلي |
| `app` | أدوات API المساعدة للتطبيقات، مثل إعداد الأسماء المستعارة والحوكمة |
| `dataspace` | تخطيط تعريف مساحة بيانات وتطبيقه وفحصه |
| `ops` | تشخيصات المشغّل |
| `taira` | شبكة الاختبار Taira: التشخيصات والصنبور وإعداد الحسابات |
| `tools` | تحويل العناوين وأدوات المفاتيح المساعدة وغيرها من أدوات المطورين |
| `offline`، `soracloud`، `sccp` | المرمِّزات والتقارير دون اتصال، وخدمات تطبيقات SoraCloud، والتحويلات والإثباتات عبر السلاسل في SORA |

توضع الخيارات العامة قبل اسم المجموعة:

| الخيار | الأثر |
| --- | --- |
| `--config <PATH>` | يحدد ملف إعدادات العميل |
| `--fee-payer authority` | يدفع الحساب الموقّع رسوم المعاملة؛ وتحتاج كل معاملة مُرسلة إلى دافع رسوم صريح |
| `--output-format text` أو `json` | يختار تنسيق المخرجات؛ الافتراضي نص عادي في الطرفية وJSON عند التمرير إلى أمر آخر |
| `--machine` | وضع أتمتة صارم: مخرجات JSON وبلا إعدادات بديلة |

ليدفع راعٍ بدلًا من ذلك، استخدم `--fee-payer sponsor` مع `--fee-program` و`--fee-program-revision` الخاصين بالراعي.

## 3. تجربة شبكة الاختبار العامة Taira {#_3-try-the-public-taira-testnet}

يمكنك تجربة فحوص للقراءة فقط على Taira قبل تشغيل نظير محلي أو إنشاء موقّع. تستخدم هذه الأوامر مسارات JSON العامة في Torii ولا تنفق XOR من شبكة الاختبار.

تحقق من حالة Taira:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

اعرض النطاقات المرئية لقارئ غير مصادَق عليه:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

اعرض بعض تعريفات الأصول ومعروضها الحالي:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

إذا كان لديك ملف `iroha` التنفيذي الحالي، فشغّل أداة تشخيص Taira المساعدة:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

لا تنشئ `taira.client.toml` إلا عندما تكون مستعدًا لاختبار الأوامر الموقّعة. راجع [الاتصال بمساحات بيانات SORA Nexus](/ar/get-started/sora-nexus-dataspaces.md) لمعرفة الإعدادات و[الحصول على XOR للاختبار على Taira](/ar/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) لمعرفة طريقة استخدام الصنبور. لا تشغّل أوامر الكتابة على Taira قبل أن يموّل الصنبور الحساب.

بعد ظهور الرصيد، أرسل معاملة صغيرة:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. أوامر دفتر الأستاذ الأساسية {#_4-basic-ledger-commands}

اعرض جميع النطاقات:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

تشترك أوامر العرض في الخيارات نفسها: `--filter` و`--sort` و`--select` و`--limit` و`--cursor`. على سبيل المثال، اعرض تعريفات الأصول بحقلين فقط:

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

اقرأ رصيد XOR لحساب العميل:

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

أرسل معاملة ping بسيطة:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

الأمر الذي يرسل معاملة يطلب تقدير الرسوم، ويوقّع، ويرسل، ثم ينتظر حتى تُطبَّق المعاملة. ويحتوي الإيصال على قيمة `hash` الخاصة بها. استخدمها للبحث عن المعاملة مرة أخرى:

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

اقرأ كتلة حديثة أو اشترك في أحداث الكتل:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

يطبع `ledger events` كل حدث بترميز Norito مُمثَّلًا بصيغة Base64. لقراءة الأحداث بصيغة JSON، استخدم [مسار بث الأحداث](/ar/cookbook/stream-events.md).

### إنشاء نطاق {#create-a-domain}

النطاق اسم مستأجَر، لذا لا يتضمن `ledger domain` الأمر `register`. وتطلب محفظة Musubi تقدير رسوم الإيجار لسنة واحدة، وتدفعها، وتسجّل النطاق باسم حسابك:

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

ينسخ `import` الموقّع إلى مخزن المحفظة الخاص في Musubi بالاسم `local`. ومن دون `--wallet`، يستخدم كلا الأمرين المحفظة المسماة `default`.

يستطيع العميل `iroha` فعل الشيء نفسه انطلاقًا من ملف JSON يصف القصد وتراجعه أنت أولًا. وتصف [واجهة API لمسجّل SNS](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) هذا القصد. طبّق الخطة خلال دقيقة، وإلا فأنشئها من جديد:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

يثبّت القصد معرّف مساحة البيانات، وحساب المالك المعياري، ومدة الإيجار، وقيد التقدير الحالي. لا تنسخ قيم القيد يدويًا من شبكة أخرى.

## 5. أوامر المشغّل {#_5-operator-commands}

تتطلب أوامر الإجماع المخصصة للمشغّل مفتاحًا يقبله المدققون. أبقِه خارج `client.toml` ومرّر صراحةً الملف الذي لا يقرؤه إلا مالكه. ويجب أن يكون المسار مطلقًا. وتتضمن الشبكة المحلية المُولَّدة مفتاحًا من هذا النوع:

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

تشخيصات غير مرجعية لقائمة الانتظار وخط المعالجة والانتخاب والمسارات:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

مسارات الإجماع وحالة هذه العقدة في كل منها:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

الأدلة المسجّلة على سوء سلوك المدققين:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

تحتاج بعض أوامر المشغّل، مثل `ops sumeragi params`، أيضًا إلى عقدة تستخدم [ملف تعريف القياس عن بُعد](/ar/reference/torii-endpoints.md#telemetry-profiles) بالقيمة `developer` أو `full`. وتستخدم الشبكة المحلية المُولَّدة القيمة `extended`. ولقراءة المعلمات المخزّنة على السلسلة من دون مفتاح مشغّل، استخدم:

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. الخطوات التالية {#_6-where-to-go-next}

- [الوصفات](/ar/cookbook/)
- [دروس SDK التعليمية](/ar/guide/tutorials/)
- [نقاط نهاية Torii](/ar/reference/torii-endpoints.md)
- [العمل مع ملفات Iroha التنفيذية](/ar/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

لكتابة المرجع الكامل للأوامر في ملف Markdown، شغّل:

```bash
iroha tools markdown-help > ./iroha-cli.md
```
