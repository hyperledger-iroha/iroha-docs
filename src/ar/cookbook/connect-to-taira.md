---
translation_locale: ar
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# الاتصال بشبكة Taira {#connect-to-taira}

## النتيجة {#outcome}

تأكد من إمكانية الوصول إلى Taira، واشتق معرّف الحساب المعياري بصيغة I105 من إعدادات عميل محلية، وموّل الموقّع بأصل XOR على شبكة الاختبار، وأرسل معاملة اختبار واحدة ذات تقدير رسوم. ولا ترسل هذه الوصفة أبدًا عملية كتابة إلى Minamoto.

## المتطلبات المسبقة {#prerequisites}

- `curl` و`jq` وPython 3.11 أو أحدث، والملفان التنفيذيان `iroha` و`kagami` من [تثبيت Iroha 3](/ar/get-started/install-iroha.md).
- ملف `taira.client.toml` منشأ بسلسلة Taira ومعرّف الشبكة ونقطة النهاية وملف تعريف الحساب ومفتاح مخصص لشبكة الاختبار. اتبع [إنشاء إعدادات عميل Taira](/ar/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config)، وأبقِ الملف ومفتاحه خارج نظام إدارة الإصدارات.

## الخطوات {#steps}

### 1. التمييز بين بقاء العملية والجاهزية {#_1-separate-liveness-from-readiness}

`/livez` و`/readyz` فحصان بنص عادي، ويعيد `/status` بيانات JSON. وقد تعيد عقدة عاملة `503` من `/readyz` بصورة مشروعة عندما لا تستطيع المشاركة في الإجماع بعد.

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

لا تستخدم `/livez` إلا لتحديد هل تجيب العملية. واستخدم `/readyz` لقبول حركة الطلبات. وهو يجيب بـ `Ready`، أو بـ `503` مع جملة واحدة تذكر السبب.

### 2. تشغيل أدوات التشخيص العامة {#_2-run-the-public-diagnostics}

هذا الفحص للقراءة فقط ولا يحمّل إعدادات الموقّع:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

لا تتابع إلى عملية كتابة عندما يبلّغ الفحص التشخيصي عن إخفاق حاسم في DNS أو TLS أو السلسلة أو نقطة النهاية. وامتلاء قائمة الانتظار العامة حالة عابرة؛ فانتظر وأعد المحاولة وفق سياسة محدودة.

### 3. اشتقاق معرّف حساب Taira من دون طباعة أي سر {#_3-derive-the-taira-account-id-without-printing-a-secret}

اقرأ المفتاح العام فقط من الإعدادات، ثم رمّزه بملف تعريف Taira لصيغة I105. ولا يحتوي معرّف الحساب على نطاق.

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

الناتج عنوان I105 معياري بلا نطاق. أما الأسماء مثل `wallet@payments.universal` فأسماء مستعارة، ويجب تحويلها إلى حساباتها قبل استخدامها في حقول الحساب الصارمة.

### 4. المطالبة بأصل XOR لشبكة الاختبار {#_4-claim-testnet-xor}

تفرض Taira الرسوم بأصل XOR (`xor#universal`). اقرأ سياسة الصنبور، وجهّز مطالبة موقّعة، وأرسلها. وينشئ الصنبور حسابك إذا لم يكن موجودًا ويدفع رسوم المطالبة.

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

يحل `prepare` لغز إثبات العمل الخاص بالصنبور ويحفظ المطالبة الموقّعة في مجلد جديد. ويرسلها `submit` وينتظر النتيجة. ثم اقرأ الرصيد:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

يؤدي `musubi wallet create` متبوعًا بـ `musubi wallet fund` العمل نفسه في أمرين، بمفتاح يديره Musubi.

## التحقق {#verify}

أرسل تعليمة تكتب في سجل التشغيل، واحتفظ بإيصال JSON، وانتظر نهائية Applied. والاختيار الصريح `--fee-payer authority` جزء مما توقّعه، وتحصل CLI على تقدير دقيق للرسوم قبل أن توقّع. ويؤدي عدم وضع `--no-wait` إلى أن ينتظر الإرسال التأكيد؛ وتثبت قراءة الحالة الصريحة الحالة النهائية في خط المعالجة.

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

لا ينجح الأمر الأخير إلا بعد أن تصل المعاملة إلى الحالة النهائية `Applied`. احتفظ بقيمة التجزئة ضمن أدلة الاختبار؛ ولا تخزّن معها أبدًا المفتاح الخاص أو إعدادات العميل الكاملة.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- قد يعيد `/readyz` الرمز `503` بينما يعمل `/livez` و`/status`. انتظر العقدة؛ فإعادة توليد المفاتيح لن تغيّر جاهزيتها.
- تعني الاستجابة `404` من الصنبور أن بيئة النشر لا تتضمن صنبورًا. وتعني `502` أو انتهاء المهلة إخفاقًا في الخدمة العامة؛ فأعد المحاولة لاحقًا. وإذا انقطع `submit`، فشغّل `taira account faucet resume --journal ./taira-faucet-journal` قبل أن تجهّز مطالبة أخرى.
- يعني خطأ معرّف الشبكة أن Taira أُعيد ضبطها أو أن الإعدادات تخص شبكة أخرى. قارن `network_id` بالقيمة التي ينشرها المشغّل.
- يعني خطأ بادئة I105 أن المفتاح العام رُمّز بملف التعريف الخاطئ. أعد تشغيل `iroha tools address convert --profile taira`.
- يعني رفض تقدير الرسوم عادةً أن حساب التفويض لا يملك XOR أو أنه لم يُحدَّد دافع صريح للرسوم.
- قد يُرفض التسجيل أو السكّ أو إدارة مساحة الأسماء مع ذلك بعد نجاح هذا الاختبار. فهذه العمليات تتطلب أذونات منفصلة في بيئة التشغيل؛ وتدرّب عليها على الشبكة المحلية المولّدة إذا لم تُمنح حق الوصول على Taira.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [مصدر الفحص التشخيصي والصنبور في CLI لشبكة Taira عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [مصدر الاختيار الصريح للرسوم والإرسال عبر CLI عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [دليل حسابات Taira والصنبور](/ar/get-started/sora-nexus-dataspaces.md)
- [إعدادات العميل](/ar/guide/configure/client-configuration.md)
- [المعاملات](/ar/blockchain/transactions.md)
