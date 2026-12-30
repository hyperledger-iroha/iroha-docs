---
translation_locale: ar
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+codex
---

# استكشاف مشكلات التكامل وإصلاحها {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/ar/reference/binaries.md)

[معاملتي عالقة](./overview.md#transaction-stuck) · [لم يتغير رصيدي](./overview.md#balance-unchanged) · [فشل طلب الرصيد من صنبور Taira](./overview.md#faucet-failed)

## العميل لا يستطيع الاتصال {#client-cannot-connect}

تحقق من أن إعدادات العميل تشير إلى عنوان Torii الخاص بالنظير:

```toml
torii_url = "http://127.0.0.1:8080/"
```

لفحوص CLI، مرّر الملف نفسه صراحةً:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

إذا كان النظير يعمل في Docker أو Kubernetes، فاستخدم عنوان الجهاز المضيف أو عنوان الخدمة الذي تستطيع عملية العميل الوصول إليه. فالعنوان `127.0.0.1` داخل الحاوية ليس الجهاز المضيف.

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

لاختبارات Taira العامة، ابدأ بفحص غير موقّع لنقطة النهاية:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

إذا فشلت هذه الأوامر بالرمز `502` أو بأخطاء TLS أو DNS أو انتهاء المهلة، فأصلح إمكانية الوصول إلى الشبكة أو انتظر عودة نقطة نهاية شبكة الاختبار العامة قبل البحث عن الخطأ في مفاتيح الحساب أو حمولات المعاملات.

**التحقق**

نفّذ الفحوص من مضيف التطبيق. صحح عنوان URL وانتظر `Ready` ثم أعد القراءة عبر SDK.

## رفض المعاملات {#transactions-are-rejected}

تنتج معظم إخفاقات المعاملات عن عدم تطابق في الهوية أو التصريح:

- يستخدم العميل `chain` أو `network_id` لشبكة أخرى، كما يحدث بعد أن تولّد شبكة محلية جديدة
- الحساب غير مسجّل في كتلة التكوين ولا بمعاملة سابقة
- يفتقر الحساب إلى رمز الإذن أو الدور الذي تطلبه وحدة التنفيذ
- لا يستطيع الحساب دفع رسوم المعاملة
- افتقار معرّف النطاق إلى تأهيله بمساحة البيانات، مثل `domain.dataspace`

[رفض المعاملات](./overview.md#transaction-rejected)

## الاستعلامات تُرجع نتائج فارغة {#queries-return-empty-results}

لا تعني نتائج الاستعلام الفارغة دائمًا أن الاستعلام فشل. تحقق مما يلي:

- أن المعاملة التي ينبغي أن تنشئ الكائن اعتُمدت
- أن معرّف النطاق أو تعريف الأصل أو الحساب المستعلم عنه معياري
- أن التقسيم إلى صفحات أو عوامل التصفية لا تستبعد الصف المتوقع
- أن العميل متصل بالشبكة المقصودة، لا بشبكة محلية أخرى

لفحوص النطاقات، ابدأ بأوسع استعلام:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[لم يتغير رصيدي](./overview.md#balance-unchanged)

## توقف بث الأحداث أو الكتل مبكرًا {#event-or-block-streams-stop-early}

تعتمد أمثلة بث الكتل والأحداث على نقاط نهاية البث في Torii. تحقق من أن النظير ما زال يعمل، ثم اختبر مع مهلة:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

ينهي `--timeout` الاشتراك كله بعد تلك المدة، حتى إن كانت الأحداث لا تزال تصل. ويحتاج `ledger blocks` إلى حساب لديه الإذن `CanReadAllLedgerData`. ويملكه عميل الشبكة المحلية المولَّدة.

[توقف بث الأحداث أو الكتل مبكرًا](./overview.md#event-stream)

لعمليات التكامل عبر HTTP، قارن مسارات نقاط النهاية لديك مع [مرجع نقاط نهاية Torii](/ar/reference/torii-endpoints.md) الحالي.
