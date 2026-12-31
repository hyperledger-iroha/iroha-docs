---
translation_locale: ar
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# استكشاف الأخطاء وإصلاحها {#troubleshooting}

استخدم عنوان URL وإعدادات العميل للشبكة نفسها. استبدل القيم بين `<…>`.

[هل وصلت دفعتي؟](/ar/get-started/using-iroha.md#did-my-payment-arrive) · [تشغيل Iroha 3](/ar/get-started/launch-iroha.md) · [أدلة إجراءات التشغيل](/ar/guide/best-practices/operations.md#runbooks) · [الحصول على الدعم](./index.md#community)

<DiagnosticGuide />

## معاملتي عالقة {#transaction-stuck}

إذا انتهت مهلة الإرسال بعد إعادة قيمة تجزئة، فاستعلم عن تلك القيمة قبل بناء معاملة أخرى. فإعادة الإرسال من دون تحقق تنشئ حمولة جديدة بتقدير وتوقيع جديدين.

::: details فحوص سريعة · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

لا ينجح الأمر الأخير إلا بعد أن تصل المعاملة إلى الحالة النهائية `Applied`. احتفظ بقيمة التجزئة ضمن أدلة الاختبار؛ ولا تخزّن معها أبدًا المفتاح الخاص أو إعدادات العميل الكاملة.

:::

يثبت HTTP `202` أو حالة الانتظار في القائمة القبول فقط. تابع الاستعلام الدوري عن الحالة محددة النوع إلى أن تصبح Applied أو Rejected أو Expired أو تنقضي المهلة المحددة.

[إرسال المعاملات والتحقق منها](/ar/cookbook/submit-and-verify-transactions.md#verify)

## رفض المعاملات {#transaction-rejected}

تعني الحالة `Rejected` أن التنفيذ فشل. اقرأ سبب الرفض قبل تغيير التعليمة أو الأذونات أو طريقة دفع الرسوم أو الحالة التي تعتمد عليها التعليمة.

::: details فحوص سريعة · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

قد يُرفض تقدير الرسوم قبل التوقيع. تحقق من `--fee-payer authority` ومن رصيد XOR لحساب التفويض ومن معرّف الشبكة.

:::

**التحقق**

عالج السبب المذكور. إذا سُمح بمحاولة جديدة، فتحقق من وصول الحالة إلى `Applied` باستخدام التجزئة الجديدة.

[رفض المعاملات](./integration-issues.md#transactions-are-rejected)

## لم يتغير رصيدي {#balance-unchanged}

تحقق من الشبكة والمستلم والأصل. بعد `Applied` قارن الرصيد بالمبلغ المتوقع. يقرأ هذا المثال رصيد XOR.

::: details فحوص سريعة · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

قد تعني الاستجابة `404` من المستكشف بعد Applied مباشرة أن العقدة التي وصلت إليها متأخرة بكتلة واحدة. أعد محاولة القراءة؛ ولا تعد إرسال المعاملة.

[الاستعلامات تُرجع نتائج فارغة](./integration-issues.md#queries-return-empty-results)

## يتعذر اتصال SDK {#sdk-connection}

نفّذ الفحوص من مضيف التطبيق. صحح عنوان URL وانتظر `Ready` ثم أعد القراءة عبر SDK.

::: details فحوص سريعة · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

لا تستخدم `/livez` إلا لتحديد هل تجيب العملية. واستخدم `/readyz` لقبول حركة الطلبات. وهو يجيب بـ `Ready`، أو بـ `503` مع خطأ `service_unavailable` لا يذكر السبب. وإذا تلقيت `503`، فاقرأ `/status` وسجل تشغيل النظير.

:::

إذا كان النظير يعمل في Docker أو Kubernetes، فاستخدم عنوان الجهاز المضيف أو عنوان الخدمة الذي تستطيع عملية العميل الوصول إليه. فالعنوان `127.0.0.1` داخل الحاوية ليس الجهاز المضيف.

[العميل لا يستطيع الاتصال](./integration-issues.md#client-cannot-connect)

## فشل طلب الرصيد من صنبور Taira {#faucet-failed}

تعني الاستجابة `503` من الصنبور بالرمز `account_faucet_disabled` أن بيئة النشر هذه لا تتضمن صنبورًا. وعند تلقّي `502` أو انتهاء المهلة، انتظر حتى تعود الخدمة إلى العمل. وإذا انقطع `submit`، فتابع المطالبة الحالية باستخدام `taira account faucet resume --journal ./taira-faucet-journal` قبل أن تجهّز مطالبة أخرى.

::: details فحوص سريعة · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

تحدّد السياسة الجهة المصدرة والأصل والمبلغ. بعد تنفيذ `prepare` و`submit`، تحقّق من أن الرصيد يعكس المبلغ المطلوب.

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[المطالبة بأصل XOR لشبكة الاختبار](/ar/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## توقف بث الأحداث أو الكتل مبكرًا {#event-stream}

يدل حدث `stream_error` على أن الخادم رصد تأخرًا أو حالة أخرى تُنهي البث. ويرسل Torii ذلك الحدث مرة واحدة ثم يغلق البث.

::: details فحوص سريعة · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

اطلب بث أحداث، مع JSON بديلًا احتياطيًا لاستجابات الخطأ. وعطّل التخزين المؤقت في curl. وينتهي الأمر بعد 15 ثانية؛ ومن الطبيعي ألا تتلقى سوى تعليقات نبض الاتصال خلال فترة هادئة.

:::

لا ترسل `Last-Event-ID`. فنقطة نهاية SSE في Torii بث مباشر موزّع على المشتركين، لا سجل لإعادة القراءة، وهي ترفض طلبات إعادة القراءة.

افتح بثًا جديدًا واستعلم عن حالة السجل الحالية لسد الفجوة. قارن الحدث التالي بنتيجة قراءة الكائن نفسه مباشرة.

[بث الأحداث](/ar/cookbook/stream-events.md#verify)

## عقدتي لا تنتج كتلًا {#no-blocks}

`blocks` هو ارتفاع دفتر الأستاذ، و`peers` عدد النظراء المتصلين، و`queue_size` عدد المعاملات المنتظرة. ولا ينشئ المدققون كتلًا فارغة، لذا فإن بقاء الارتفاع ثابتًا في شبكة خاملة أمر طبيعي.

::: details فحوص سريعة · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

إذا كانت معاملات تنتظر وتوقف ارتفاع الكتل على جميع العقد، فتحقق من النصاب وأعد الاتصال. أبلغ فريق المناوبة إذا لم يُستأنف تثبيت الكتل.

[توقف الإجماع](/ar/guide/best-practices/operations.md#stalled-consensus) · [تشبّع قائمة الانتظار](/ar/guide/best-practices/operations.md#queue-saturation) · [الشبكة الجديدة لا تنشئ كتلًا](./deployment-issues.md#new-network-creates-no-blocks)

## التحقق من المفاتيح {#check-the-keys}

يبلّغ `iroha3d --config <file> --check-config` عن مفتاح خاص لا يطابق `public_key`.

::: details فحوص سريعة · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

يتحقق من الإعدادات النهائية ومواد التكوين المتاحة، ثم ينهي العمل من دون فتح منافذ الشبكة. يطبع البرنامج `Ready` عندما تكون الإعدادات وكتلة التكوين صالحتين، أو `Pending` عندما تكون الإعدادات صالحة لكن كتلة التكوين غير متاحة محليًا. وكما في التشغيل الفعلي، تُنشأ أولًا هوية نقل SoraNet أو هوية البث إن كانت مفقودة.

:::

- [`public_key`](/ar/reference/peer-config/params.md#param-public-key) والمفتاح الموجود في `secrets/validator.key` على العقدة
- [`trusted_peers`](/ar/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ar/reference/peer-config/params.md#param-trusted-peers-pop)، الذي يجب أن يحتوي على إثبات حيازة لكل مدقق

[استكشاف مشكلات الإعدادات وإصلاحها](./configuration-issues.md)
