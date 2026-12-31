---
translation_locale: ar
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# التسوية بين CSD وRTGS {#csd-and-rtgs-settlement}

يسجّل مركز إيداع الأوراق المالية (CSD) من يملك الورقة المالية. وينقل نظام التسوية الإجمالية الفورية (RTGS) الأموال التي تُدفع ثمنًا لها. وإذا عمل النظامان في وقتين مختلفين، تحمّل أحد الطرفين مخاطرة: فقد يسلّم الورقة المالية ولا يتسلّم الأموال، أو يدفع ولا يتسلّم الورقة المالية.

يزيل Iroha تلك المخاطرة بنقل الجانبين في خطوة واحدة. وقد جُرّب هذا النهج في إثبات مفهوم مع بنك التنمية الآسيوي وFujitsu ربط أنظمة CSD وRTGS. وتشرح هذه الصفحة كيفية بناء ربط كهذا باستخدام Iroha 3.

## نمذجة النظامين {#model-the-two-systems}

| الدور في السوق | المقابل في دفتر الأستاذ |
| --- | --- |
| الورقة المالية | تعريف أصل يملكه مركز الإيداع. استخدم [سندًا](/ar/blockchain/financial-instruments.md#bonds) إذا كان على دفتر الأستاذ أن يدفع الكوبونات أيضًا. |
| الأموال | تعريف أصل يملكه البنك المركزي أو وكيله |
| المشارك | حساب يحمل الأصلين كليهما |
| المعرّف، مثل ISIN | البيانات الوصفية في تعريف أصل الورقة المالية |
| قواعد من يستطيع الحيازة أو الإرسال | [الأذونات](/ar/blockchain/permissions.md) و[ضوابط النقل](/ar/blockchain/financial-instruments.md#asset-transfer-controls) |

## تسوية صفقة {#settle-a-trade}

يستخدم التسليم مقابل الدفع (DvP) تعليمة واحدة، `DvpIsi`، بجزأين:

<FlowScene name="settlement">

1. يتفق المشتري والبائع على الشروط. ويحسب كلاهما قيمة التجزئة نفسها منها.
2. يمنح المشتري `CanExecuteSettlement` لقيمة التجزئة تلك.
3. يوقّع البائع التسوية ويرسلها.
4. تنتقل ملكية الورقة المالية والنقد في الخطوة نفسها. وإذا فشل أحد الجزأين، لا ينتقل أي منهما.

</FlowScene>

راجع [التسوية](/ar/blockchain/financial-instruments.md#settlement) للاطلاع على مثال كامل بلغة Rust. ومن سطر الأوامر، ينفّذ البائع التسوية بالأمر التالي:

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

يجمع معرّف التسوية بين مرجعك وحساب المالك بالرمز `$`. ولا يمكن أن ينجح إلا مرة واحدة، لذا لا يستطيع إرسال مكرر أن يسوّي الصفقة مرتين. ويكتب الخياران الأخيران معاينة `sese.023` للتسوية للأنظمة التي تستخدم رسائل ISO 20022. ولا يغيّران ما يفعله دفتر الأستاذ.

لتبادل عملتين، استخدم الدفع مقابل الدفع (PvP) بواسطة `iroha app settlement pvp`.

## إبقاء النظامين منفصلين {#keep-the-two-systems-apart}

كثيرًا ما لا يستطيع مركز إيداع وبنك مركزي أن يتشاركا دفتر أستاذ واحدًا. أعطِ كلًا منهما [مساحة بيانات](/ar/blockchain/lanes-and-dataspaces.md) خاصة به على SORA Nexus، بقواعدها وأرصدتها. ومع ذلك يمكن أن تشمل التسوية كلتيهما:

- تسوّي [التسوية الخاصة الذرية](/ar/get-started/atomic-private-settlement.md) الأجزاء الموجودة في مساحات بيانات خاصة مختلفة وتُبقي المبالغ سرّية.
- توضح [المسارات ومساحات البيانات](/ar/blockchain/lanes-and-dataspaces.md) كيف يمكن لمعاملة واحدة أن تغيّر عدة مساحات بيانات معًا.

## ربط الأنظمة القائمة {#connect-existing-systems}

يتضمن Torii جسر ISO 20022 بملف تعريف `securities-csd`. وهو يقبل رسائل الأوراق المالية التالية:

| الرسالة | الغرض |
| --- | --- |
| `sese.023` | تعليمة تسوية |
| `sese.024` | حالة التسوية |
| `sese.025` | تأكيد التسوية |
| `colr.012` | استبدال الرهن |

يتحقق الجسر من كل رسالة مقابل بيانات مرجعية يوفرها المشغّل، مثل الأداة المالية ومنصة التداول وحسابات التسوية. ويسجّل الرسالة وحالتها، لكنه لا يتصل بنفسه بشبكة CSD أو RTGS. ويجب أن يدير مشغّل ذلك الاتصال. راجع [جسر ISO 20022](/ar/reference/torii-endpoints.md#iso-20022-bridge).

## قبل بدء التشغيل الفعلي {#before-you-go-live}

- اختبر فشل جزء الدفع وتحقق من أن الورقة المالية لم تنتقل.
- اختبر غياب موافقة وتغيّر مبلغ. ويجب أن يؤدي كل منهما إلى فشل التسوية.
- طابِق الأصلين كليهما مع سجلات CSD ونظام RTGS.
- حدد من يستطيع حظر حساب، واختبر أداة الضبط هذه.
- أكمل [الجاهزية للإصدار](/ar/guide/best-practices/release-readiness.md).
