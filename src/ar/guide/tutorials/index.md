---
translation_locale: ar
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# دروس SDK التعليمية {#sdk-tutorials}

تلخّص هذه الصفحات نقاط دخول العميل في Iroha 3 التي تصدر من مساحة العمل الرئيسية، ومنها أسماء الحزم المعيارية وطرق التثبيت وأمثلة أولية بسيطة.

## الترتيب الموصى به {#recommended-order}

1. [تثبيت Iroha 3](/ar/get-started/install-iroha.md)
2. [تشغيل Iroha 3](/ar/get-started/launch-iroha.md)
3. اختر حزمة SDK:
   - [Rust](/ar/guide/tutorials/rust.md)
   - [Python](/ar/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/ar/guide/tutorials/javascript.md)
   - [Kotlin وAndroid وJava](/ar/guide/tutorials/kotlin-java.md)
   - [Swift وiOS](/ar/guide/tutorials/swift.md)
   - [لغة C# ومنصة .NET](/ar/guide/tutorials/csharp.md)
4. اطّلع على [تطبيقات الأمثلة](/ar/guide/tutorials/sample-apps.md) عندما تريد تطبيق عميل كاملًا تسترشد به.
5. استخدم [تفويض Kaigi](/ar/guide/tutorials/kaigi.md) لدمج إجراءات دورة حياة الاجتماعات المرتبطة بالإثباتات مع حالة دفتر الأستاذ الموثَّقة.
6. ابدأ [الجولة التعريفية بلغة Kotodama](/ar/guide/tutorials/kotodama.md) لكتابة العقود، ثم استخدم [حزم Musubi](/ar/guide/tutorials/musubi.md) لمكتبات مصدر Kotodama القابلة لإعادة الاستخدام مع تبعيات مثبّتة من السجل على السلسلة.

## اختيار حزمة SDK {#choose-an-sdk}

ابنِ كل حزمة SDK من نسخة المصدر نفسها التي بُنيت منها العقدة التي تتصل بها.

| حزمة SDK | الحزمة | المتطلبات | خوارزميات مفاتيح التوقيع |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | كل ما يفعّله بناء `iroha` |
| Python | `iroha-python` | Python 3.10 أو أحدث | Ed25519 للمعاملات ذات التقدير؛ وخوارزميات أخرى عبر أدوات التشفير المساعدة |
| JavaScript | `@iroha/iroha-js` | Node.js 24، ESM | ML-DSA-65 افتراضيًا، وEd25519، وغيرهما |
| Kotlin وJava | `core-jvm`، `client-android` | مستوى Java 8 API، أو Android API 24 | ML-DSA-65 وEd25519 وغيرهما |
| Swift | `IrohaSwift` | iOS 15 أو macOS 12، وأدوات Swift 5.9 | ML-DSA-65 افتراضيًا، وEd25519، وغيرهما |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Ed25519 فقط |

باستثناء الحزمة البرمجية لـ Rust، تستخدم كل حزمة SDK مكتبة أصلية مبنية من مصدر Iroha في بعض أعمال الحسابات والترميز والتوقيع أو كلها. وتسرد كل صفحة ما يحتاج إليها.

## المثال المشترك {#the-shared-example}

تستخدم كل صفحة SDK البرنامج الصغير نفسه:

1. الاتصال بنقطة نهاية Torii واحدة.
2. قراءة حالة العقدة وأرصدة حساب.
3. نقل وحدة واحدة من أصل.
4. الانتظار إلى أن تصبح المعاملة `Applied`.
5. تأكد من أن رصيد المستلم الجديد هو `1 XOR`.

تسمّي المعاملة الشبكة الموجّهة إليها، لذا يحتاج العميل إلى ثلاث قيم إضافةً إلى نقطة النهاية: معرّف الشبكة، ومفتاح خاص، والحساب الذي يتحكم فيه المفتاح. ومعرّف الشبكة هو قيمة تجزئة كتلة التكوين للشبكة. وهو ليس معرّف UUID في `chain` من إعدادات العميل.

### تنفيذ التحويل {#run-the-transfer}

ابنِ حزمة SDK أولًا. عند استخدام JavaScript، ابدأ بنسخة نظيفة من المستودع حتى تسجّل عملية بناء المكوّن الأصلي حالة المصدر دون تعديلات. إذا استخدمت CLI فتخطَّ بناء SDK.

شغّل [الشبكة التي أنشأتها](/ar/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network). احفظ الأرشيف في جذر مستودع Iroha.

[تنزيل المشاريع مع الشفرة المصدرية](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

نفّذ أوامر علامة تبويب واحدة باستخدام Python 3.11 أو أحدث. ترسل كل عملية تشغيل `1 XOR` إلى مستلم جديد.

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

تحقّق من السطرين الأخيرين. للتحقق من الرصيد بشكل مستقل، استبدل `<RECIPIENT>` بالعنوان الظاهر في المخرجات.

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### إعداد شبكة محلية {#prepare-a-local-network}

الإعداد التالي مطلوب فقط لتشغيل مقاطع الشفرة منفردة.

[ولّد شبكة محلية وابدأها](/ar/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)، ثم أنشئ مفتاحًا للمستلم وصدّر القيم التي تقرؤها الأمثلة. ولدى العميل المولّد مفتاح Ed25519 ورصيد XOR مموَّل:

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

يدل `802620` على مفتاح Ed25519 خاص في الإعدادات، ويدل `ed0120` على مفتاح Ed25519 عام. والأرقام الست عشرية الـ64 التي تلي كل بادئة هي المفتاح الخام الذي تقبله حزم SDK. والأصل هو XOR، وبه تُدفع أيضًا رسوم هذه الشبكة. وفي ظل سياسة الحسابات الافتراضية، تنشئ عملية النقل حساب المستلم.

::: warning
لا تستخدم في متغيرات البيئة إلا مفاتيح مؤقتة. ويحمّل التطبيق في بيئة الإنتاج مفتاحه من مخزن مفاتيح أو مدير أسرار.
:::

### معنى «الاكتمال» {#what-done-means}

قبول طلب HTTP لا يعني اكتمال المعاملة. ولا تبلّغ جميع حزم SDK عن النجاح إلا بعد أن تُظهر الحالة العامة للعقدة المعاملة بوصفها `Applied` في كتلة. أما `Rejected` و`Expired` فإخفاقان نهائيان.

إذا انقطع الاتصال بعد الإرسال، فالنتيجة غير معروفة. احتفظ بقيمة تجزئة المعاملة واستعلم عن حالتها. ولا تبنِ معاملة ثانية وترسلها: فقد تُطبَّق كلتاهما.

## الأمثلة {#samples}

تحتوي مساحة العمل الأصلية على وصفات JavaScript ومشاريع أمثلة لـ Swift/iOS وAndroid وأمثلة تطبيقات طرفية بلغة C#.

- [نظرة عامة على تطبيقات الأمثلة](/ar/guide/tutorials/sample-apps.md)
- [تفويض Kaigi في تطبيق JavaScript](/ar/guide/tutorials/kaigi.md)
- [الحتمية والعشوائية في Kotodama](/ar/guide/tutorials/randomness.md)

## المصدر المرجعي {#source-of-truth}

جميع صفحات SDK هنا مستمدة من مساحة العمل الأصلية الحالية:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (نسخة Java المناظرة لواجهة Android المصمّمة للغة Kotlin أولًا)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

عند الشك، فضّل ملف README والبيانات الوصفية للحزمة في تلك المجلدات؛ فهي تصف نسخة المصدر التي تبنيها.
