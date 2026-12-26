---
translation_locale: ar
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# استكشاف مشكلات التكامل وإصلاحها {#troubleshooting-integration-issues}

يقدّم هذا القسم نصائح لاستكشاف مشكلات التكامل مع Iroha 3 وإصلاحها. إذا لم تكن المشكلة التي تواجهها موصوفة هنا، فتواصل معنا عبر [Telegram](https://t.me/hyperledgeriroha).

## العميل لا يستطيع الاتصال {#client-cannot-connect}

تحقق من أن إعدادات العميل تشير إلى عنوان Torii الخاص بالنظير:

```toml
torii_url = "http://127.0.0.1:8080/"
```

لفحوص CLI، مرّر الملف نفسه صراحةً:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

إذا كان النظير يعمل في Docker أو Kubernetes، فاستخدم عنوان الجهاز المضيف أو عنوان الخدمة الذي تستطيع عملية العميل الوصول إليه. فالعنوان `127.0.0.1` داخل الحاوية ليس الجهاز المضيف.

لاختبارات Taira العامة، ابدأ بفحص غير موقّع لنقطة النهاية:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

إذا فشلت هذه الأوامر بالرمز `502` أو بأخطاء TLS أو DNS أو انتهاء المهلة، فأصلح إمكانية الوصول إلى الشبكة أو انتظر عودة نقطة نهاية شبكة الاختبار العامة قبل البحث عن الخطأ في مفاتيح الحساب أو حمولات المعاملات.

## رفض المعاملات {#transactions-are-rejected}

تنتج معظم إخفاقات المعاملات عن عدم تطابق في الهوية أو التصريح:

- يستخدم العميل `chain` أو `network_id` لشبكة أخرى، كما يحدث بعد أن تولّد شبكة محلية جديدة
- الحساب غير مسجّل في كتلة التكوين ولا بمعاملة سابقة
- يفتقر الحساب إلى رمز الإذن أو الدور الذي تطلبه وحدة التنفيذ
- لا يستطيع الحساب دفع رسوم المعاملة
- ينقص معرّف النطاق تحديد مساحة البيانات، مثل `domain.dataspace`

أرسل معاملة اختبار. يحتاج كل أمر CLI يرسل معاملة إلى `--fee-payer`. استخدم `--output-format text` أثناء تصحيح الأخطاء لتسهل قراءتها:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## الاستعلامات تُرجع نتائج فارغة {#queries-return-empty-results}

لا تعني نتائج الاستعلام الفارغة دائمًا أن الاستعلام فشل. تحقق مما يلي:

- أن المعاملة التي ينبغي أن تنشئ الكائن اعتُمدت
- أن معرّف النطاق أو تعريف الأصل أو الحساب المستعلم عنه معياري
- أن التقسيم إلى صفحات أو عوامل التصفية لا تستبعد الصف المتوقع
- أن العميل متصل بالشبكة المقصودة، لا بشبكة محلية أخرى

لفحوص النطاقات، ابدأ بأوسع استعلام:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## توقف بث الأحداث أو الكتل مبكرًا {#event-or-block-streams-stop-early}

تعتمد أمثلة بث الكتل والأحداث على نقاط نهاية البث في Torii. تحقق من أن النظير ما زال يعمل، ثم اختبر مع مهلة:

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

ينهي `--timeout` الاشتراك كله بعد تلك المدة، حتى إن كانت الأحداث لا تزال تصل. ويحتاج `ledger blocks` إلى حساب لديه الإذن `CanReadAllLedgerData`. ويملكه عميل الشبكة المحلية المولَّدة.

لعمليات التكامل عبر HTTP، قارن مسارات نقاط النهاية لديك مع [مرجع نقاط نهاية Torii](/ar/reference/torii-endpoints.md) الحالي.
