---
translation_locale: ar
translation_source: /guide/applications.md
translation_source_hash: 321e683c9fc64f39ad310093efbcb9ce78e2c61baac05b2a907365376cf05fa1
translation_status: machine-validated
translation_engine: google-translate
---

# إنشاء تطبيق {#build-an-application}

قم بتشغيل ستة تطبيقات صغيرة باستخدام Node.js 24. يبدأ كل منها ببيانات الأمثلة المحلية ويتحقق من نتائجها. ثم اتبع الوصفات المرتبطة لاستبدال بيانات المثال بعمليات دفتر الأستاذ. ابدأ كل تمرين كتابة على شبكة محلية جديدة.

[بدء شبكة محلية](/ar/get-started/launch-iroha.md)

<script setup>
import { withBase } from 'vitepress'
</script>

<a :href="withBase('/applications.mjs')" download="applications.mjs">قم بتنزيل الأمثلة</a>

## نقاط الولاء {#loyalty-points}

قم بتشغيل المثال الأول في دليل التنزيل. قم بإصدار 100 نقطة، ومنح 25 للعميل واسترداد 10. يحتفظ المُصدر بـ 75 ويحتفظ العميل بـ 15. العرض المتبقي هو 90.

```bash
node applications.mjs loyalty
```

```text
issuer=75 customer=15 supply=90
```

[تسجيل وسك أصول النقاط](/ar/cookbook/fungible-assets.md)

استخدم حساب عميل منفصل. بعد منح الجائزة، دع العميل يأذن بالاسترداد. قارن بين الأرصدة وإجمالي العرض بعد الحرق. تحقق من من يمكنه إصدار النقاط بحساب ثانٍ يفتقر إلى إذن النعناع.

[منح أذونات النطاق](/ar/cookbook/permissions-and-roles.md)

## التذاكر الرقمية {#digital-tickets}

إصدار تذكرة مرقمة واحدة وتحويلها للضيف. عند الباب، تحقق من المالك الحالي وسجل القبول مرة واحدة. يجب أن يفشل الفحص الثاني.

```bash
node applications.mjs ticket
```

```text
admitted=1 duplicate=denied
```

[تسجيل ونقل تذكرة](/ar/cookbook/nfts.md)

الاحتفاظ بقرار القبول في عملية ذرية واحدة. إجراء تسلسل لعمليات المسح عند بوابة واحدة أو فرض القاعدة في عقد لبوابات متعددة. انتظر القبول المسجل قبل فتح البوابة.

[بناء واختبار العقد](/ar/cookbook/smart-contracts.md)

## السوق {#marketplace}

احجز 12 رمزًا للطلب. قم بتحريرها للبائع بعد التسليم أو إعادتها إلى المشتري عند الإلغاء. جرب كلا الفرعين وتأكد من أن الضمان لا يمكنه الدفع مرتين.

```bash
node applications.mjs market
```

```text
released=12 cancelled=12 duplicate=denied
```

[فتح وفحص الضمان](/ar/cookbook/native-escrow.md#_2-open-and-partially-draw-a-generic-lock-with-python)

قم بتخزين مرجع الطلب مع معرف الضمان. بعد الإصدار، تحقق من الحالة النهائية ورصيد البائع. استرداد المبلغ بعد التسوية هو دفعة منفصلة مرتبطة بالإيصال الأصلي.

[إصدار استرداد](/ar/blockchain/payments.md)

## موافقات الخزينة {#treasury-approvals}

أنشئ ثلاثة موقعين بأوزان 1 و1 و2. واطلب إجمالي 3. ولا يمكن للموقعين الأولين أن يأذنا بالدفع وحدهما. تكرار التوقيع لا يضيف أي وزن.

```bash
node applications.mjs treasury
```

```text
A+B=2 A+C=3 approved=true
```

[تسجيل السياسة والموافقة على الاقتراح](/ar/cookbook/multisig.md)

قم بتمويل الخزانة، واستبدل نموذج تعليمات البيانات الوصفية بالتحويل، ثم قم بمراجعة تجزئة التعليمات الدقيقة قبل الموافقة عليها. تحقق من رصيد المستلم بمجرد الوصول إلى الحد الأدنى.

## الخروج من المحفظة {#wallet-checkout}

قم بإقران المحفظة بجلسة الدفع. إظهار المبلغ والوجهة. يجب أن يترك الرفض الطلب غير مدفوع الأجر. عند الموافقة، قم بتخزين تجزئة المعاملة مع الأمر.

```bash
node applications.mjs checkout
```

```text
declined=unpaid applied=paid
```

[قم بتوصيل المتصفح والمحفظة](/ar/cookbook/wallet-connect.md)

حاول الانخفاض أولاً. ثم أرسل دفعة واحدة معتمدة وقارن إيصالها بالمبلغ المطلوب والوجهة قبل تنفيذ الطلب.

## مراقبة الدفع {#payment-monitor}

مشاهدة دفعتين. قم بقطع الاتصال بعد الأولى، وأعد تشغيل نسخة مكررة واستعيد الثانية من السجلات المخزنة. عد كل دفعة ناجحة مرة واحدة.

```bash
node applications.mjs monitor
```

```text
credited=2 checkpoint=42
```

[الاشتراك في الأحداث الحية](/ar/cookbook/stream-events.md)

افتح الدفق قبل الإرسال. الإبقاء على آخر كتلة تمت معالجتها وتجزئة المعاملة. بعد إعادة الاتصال، قم بتسوية كل كتلة مفقودة وتجاهل التجزئة المكررة. قم بتأكيد النتيجة قبل اعتماد الطلب.

[التحقق من المعاملة المخزنة](/ar/cookbook/submit-and-verify-transactions.md)
