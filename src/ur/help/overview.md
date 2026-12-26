---
translation_locale: ur
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# مسائل کا حل {#troubleshooting}

یہ سیکشن اس صورت میں مدد کے لیے ہے جب Iroha کے ساتھ کام کرتے ہوئے آپ کو مسائل پیش آئیں۔ اگر کچھ غلط ہو جائے تو براہِ کرم پہلے [کلیدیں جانچیں](#check-the-keys)۔ اگر اس سے مدد نہ ملے تو ہر مرحلے کے لیے مسائل حل کرنے کی ہدایات دیکھیں:

- [انسٹالیشن کے مسائل](./installation-issues.md)
- [کنفیگریشن کے مسائل](./configuration-issues.md)
- [ڈیپلائمنٹ کے مسائل](./deployment-issues.md)
- [انٹیگریشن کے مسائل](./integration-issues.md)

اگر آپ کا مسئلہ یہاں بیان نہیں کیا گیا تو [Telegram](https://t.me/hyperledgeriroha) پر ہم سے رابطہ کریں۔

## کلیدیں جانچیں {#check-the-keys}

زیادہ تر مسائل ایسی کلیدوں کی وجہ سے پیدا ہوتے ہیں جو آپس میں میل نہیں کھاتیں۔ اسی لیے ہم اس اصول پر عمل کرنے کا مشورہ دیتے ہیں: **اگر کچھ غلط ہو جائے تو سب سے پہلے کلیدیں جانچیں**۔

مختصر وضاحت یہ ہے: جب پیئرز کی کلیدیں قابلِ اعتماد پیئرز کی ارے میں موجود کلیدوں سے میل نہ کھائیں تو پیدا ہونے والے خرابی کے پیغامات میں فرق کرنا ممکن نہیں، کیونکہ اس سے پیئرز کی عوامی کلید ظاہر ہو جاتی۔ اعلیٰ سطح کی ناکامیوں کی چھان بین سے پہلے ہر پیئر پر ان قدروں کا موازنہ کریں:

- [`public_key`](/ur/reference/peer-config/params.md#param-public-key) اور نوڈ کی `secrets/validator.key` میں موجود کلید
- [`trusted_peers`](/ur/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/ur/reference/peer-config/params.md#param-trusted-peers-pop)، جس میں ہر ویلیڈیٹر کے لیے کلید کی ملکیت کا ثبوت ہونا لازمی ہے

`iroha3d --config <file> --check-config` ایسی نجی کلید کی اطلاع دیتا ہے جو `public_key` سے مطابقت نہ رکھتی ہو۔

شک ہو تو [کلیدوں کا نیا جوڑا بنائیں](/ur/guide/security/generating-cryptographic-keys.md)۔
