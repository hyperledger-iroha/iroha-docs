---
translation_locale: ur
translation_source: /guide/tutorials/index.md
translation_source_hash: c7bedbbdc2eea4c957ca345a09b53bb2b7fcdc80f116edc441223d195e5f0bad
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# SDK سبق {#sdk-tutorials}

ان صفحات میں مرکزی کام کی جگہ سے بھیجے گئے Iroha 3 کلائنٹ داخلہ پوائنٹس کا خلاصہ کیا گیا ہے، بشمول کینیکل پیکجوں کے نام، تنصیب کے راستے، اور کم از کم شروعاتی مقامات شامل ہیں.

## سفارش کردہ حکم {#recommended-order}

1. [Iroha 3](/ur/get-started/install-iroha.md) انسٹال کریں
2. [لانچنگ Iroha 3](/ur/get-started/launch-iroha.md)
3. SDK کا انتخاب کریں:
   - [Rust](/ur/guide/tutorials/rust.md)
   - [Python](/ur/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/ur/guide/tutorials/javascript.md)
   - [Kotlin،Android، اور جاوا ](/ur/guide/tutorials/kotlin-java.md)
   - [Swift اور iOS](/ur/guide/tutorials/swift.md)
4. مکمل کلائنٹ ایپلی کیشن ریفرنس چاہتے ہیں تو [ نمونہ ایپس](/ur/guide/tutorials/sample-apps.md) کا جائزہ لیں.
5. [Kaigi کو ضم کریں](/ur/guide/tutorials/kaigi.md) کا استعمال کریں جب آپ اپنے ایپ میں بٹوے کے ساتھ آڈیو / ویڈیو میٹنگز شامل کرنا چاہتے ہیں۔
6. معاہدے لکھنے کے لیے [Kotodama زبان کا تعارفی دورہ](/ur/guide/tutorials/kotodama.md) شروع کریں، پھر مقررہ آن چین رجسٹری انحصارات والی، دوبارہ قابل استعمال Kotodama سورس لائبریریوں کے لیے [Musubi پیکیجز](/ur/guide/tutorials/musubi.md) استعمال کریں۔

## نمونے {#samples}

اپ اسٹریم ورک اسپیس میں JavaScript ترکیبیں اور Swift/iOS نمونہ منصوبے شامل ہیں۔ Android کے لئے ، Kotlin SDK ماڈیولز اور ان کے ٹیسٹ سے شروع کریں۔

- [نمونہ ایپلی کیشنز کا جائزہ](/ur/guide/tutorials/sample-apps.md)
- [ایک JavaScript ایپ میں Kaigi ایمبیڈ کریں ](/ur/guide/tutorials/kaigi.md)

## سچائی کا منبع {#source-of-truth}

یہاں کے تمام SDK صفحات موجودہ اپ اسٹریم ورک اسپیس سے اخذ کیے گئے ہیں۔

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (جاوا آئینہ Kotlin-پہلی Android سطح کا)
- `IrohaSwift`
- `crates/musubi`

جب شک ہو تو، ان ڈائرکٹریوں میں README اور پیکج میٹا ڈیٹا کو ترجیح دیں؛ وہ آپ کی تعمیر کے ذریعہ نظر ثانی کی وضاحت کرتے ہیں.
