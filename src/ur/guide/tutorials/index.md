---
translation_locale: ur
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# SDK ٹیوٹوریلز {#sdk-tutorials}

یہ صفحات Iroha 3 کے ان کلائنٹ انٹری پوائنٹس کا خلاصہ دیتے ہیں جو مرکزی ورک اسپیس سے فراہم ہوتے ہیں، جن میں پیکجز کے کینونیکل نام، انسٹالیشن کے راستے اور آغاز کی مختصر ترین مثالیں شامل ہیں۔

## تجویز کردہ ترتیب {#recommended-order}

1. [Iroha 3 انسٹال کریں](/ur/get-started/install-iroha.md)
2. [Iroha 3 شروع کریں](/ur/get-started/launch-iroha.md)
3. ایک SDK منتخب کریں:
   - [Rust](/ur/guide/tutorials/rust.md)
   - [Python](/ur/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/ur/guide/tutorials/javascript.md)
   - [Kotlin، Android اور Java](/ur/guide/tutorials/kotlin-java.md)
   - [Swift اور iOS](/ur/guide/tutorials/swift.md)
   - [C# اور .NET](/ur/guide/tutorials/csharp.md)
4. جب آپ کو مکمل کلائنٹ ایپلیکیشن کا حوالہ درکار ہو تو [نمونہ ایپلیکیشنز](/ur/guide/tutorials/sample-apps.md) دیکھیں۔
5. ثبوت سے منسلک میٹنگ کی کارروائیوں کو لیجر کی تصدیق شدہ حالت کے ساتھ مربوط کرنے کے لیے [Kaigi کی توثیقِ اختیار](/ur/guide/tutorials/kaigi.md) استعمال کریں۔
6. معاہدے لکھنے کے لیے [Kotodama زبان کا تعارفی دورہ](/ur/guide/tutorials/kotodama.md) شروع کریں، پھر مقررہ آن چین رجسٹری انحصارات والی، دوبارہ قابل استعمال Kotodama سورس لائبریریوں کے لیے [Musubi پیکیجز](/ur/guide/tutorials/musubi.md) استعمال کریں۔

## SDK منتخب کریں {#choose-an-sdk}

ہر SDK کو اسی سورس ریویژن سے بلڈ کریں جو اس نوڈ کا ہے جس سے آپ جڑتے ہیں۔

| SDK | پیکج | درکار چیزیں | دستخط کے لیے کلیدی الگورتھمز |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | وہ سب جو `iroha` بلڈ فعال کرتا ہے |
| Python | `iroha-python` | Python 3.10 یا بعد کا ورژن | تخمینہ شدہ فیس والی ٹرانزیکشنز کے لیے Ed25519؛ دوسرے الگورتھم کرپٹو کے معاون فنکشنز کے ذریعے |
| JavaScript | `@iroha/iroha-js` | Node.js 24، ESM | ڈیفالٹ طور پر ML-DSA-65، اور Ed25519 اور دیگر |
| Kotlin اور Java | `core-jvm`, `client-android` | Java 8 API لیول، یا Android API 24 | ML-DSA-65، Ed25519 اور دیگر |
| Swift | `IrohaSwift` | iOS 15 یا macOS 12، Swift ٹولز 5.9 | ڈیفالٹ طور پر ML-DSA-65، اور Ed25519 اور دیگر |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | صرف Ed25519 |

Rust کریٹ کے سوا ہر SDK اکاؤنٹ، انکوڈنگ اور دستخط کے کچھ یا تمام کاموں کے لیے Iroha سورس سے بلڈ کی گئی نیٹو لائبریری استعمال کرتا ہے۔ ہر صفحے پر درج ہے کہ کن کاموں کو اس کی ضرورت ہے۔

## مشترکہ مثال {#the-shared-example}

SDK کا ہر صفحہ ایک ہی چھوٹا پروگرام استعمال کرتا ہے:

1. ایک Torii اینڈ پوائنٹ سے جڑیں۔
2. نوڈ کا اسٹیٹس اور ایک اکاؤنٹ کے بیلنس پڑھیں۔
3. کسی اثاثے کی ایک اکائی منتقل کریں۔
4. ٹرانزیکشن کے `Applied` ہونے کا انتظار کریں۔
5. تصدیق کریں کہ نئے وصول کنندہ کے پاس `1 XOR` ہے۔

ٹرانزیکشن میں اس نیٹ ورک کی نشاندہی ہوتی ہے جس کے لیے وہ بنی ہے، اس لیے کلائنٹ کو اینڈ پوائنٹ کے علاوہ تین قدریں درکار ہیں: نیٹ ورک آئی ڈی، ایک نجی کلید، اور وہ اکاؤنٹ جسے یہ کلید کنٹرول کرتی ہے۔ نیٹ ورک آئی ڈی نیٹ ورک کے جینیسس بلاک کا ہیش ہے۔ یہ کلائنٹ کنفیگریشن کا `chain` UUID نہیں ہے۔

### منتقلی چلائیں {#run-the-transfer}

پہلے SDK بلڈ کریں۔ JavaScript کے لیے ریپوزٹری کی صاف نقل استعمال کریں تاکہ مقامی جزو کی بلڈ کے وقت سورس کوڈ کی غیر ترمیم شدہ حالت ریکارڈ ہو۔ CLI کے لیے SDK کا مرحلہ چھوڑ دیں۔

[بنایا گیا نیٹ ورک](/ur/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network) شروع کریں۔ آرکائیو کو Iroha ریپوزٹری کی بنیادی ڈائریکٹری میں محفوظ کریں۔

[سورس کوڈ سمیت پروجیکٹس ڈاؤن لوڈ کریں](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Python 3.11 یا اس سے نئے ورژن کے ساتھ ایک ٹیب کے کمانڈ چلائیں۔ ہر بار ایک نئے وصول کنندہ کو `1 XOR` بھیجا جاتا ہے۔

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

آخری دو سطریں دیکھیں۔ بیلنس کی علیحدہ تصدیق کے لیے `<RECIPIENT>` کی جگہ دکھایا گیا پتہ درج کریں۔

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

### مقامی نیٹ ورک تیار کریں {#prepare-a-local-network}

اگلی ترتیب صرف کوڈ کے الگ الگ ٹکڑے چلانے کے لیے درکار ہے۔

[مقامی نیٹ ورک بنائیں اور شروع کریں](/ur/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)، پھر وصول کنندہ کی کلید بنائیں اور وہ قدریں ایکسپورٹ کریں جو مثالیں پڑھتی ہیں۔ تیار کردہ کلائنٹ کے پاس ایک Ed25519 کلید اور رقم والا XOR بیلنس ہوتا ہے:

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

کنفیگریشن میں `802620` Ed25519 نجی کلید کی نشانی ہے، اور `ed0120` Ed25519 عوامی کلید کی۔ ہر پریفکس کے بعد کے 64 ہیکسا ڈیسیمل ہندسے وہ خام کلید ہیں جسے SDK قبول کرتے ہیں۔ اثاثہ XOR ہے، جس سے اس نیٹ ورک پر نیٹ ورک فیس بھی ادا ہوتی ہے۔ اکاؤنٹ کی ڈیفالٹ پالیسی کے ساتھ یہ منتقلی وصول کنندہ کا اکاؤنٹ بنا دیتی ہے۔

::: warning
ماحولیاتی متغیرات میں صرف عارضی کلیدیں استعمال کریں۔ پروڈکشن ایپلیکیشن اپنی کلید کسی کلیدی اسٹور یا سیکریٹ مینیجر سے لوڈ کرتی ہے۔
:::

### “مکمل” کا مطلب {#what-done-means}

قبول شدہ HTTP درخواست مکمل ٹرانزیکشن نہیں ہوتی۔ تمام SDK کامیابی صرف اس وقت بتاتے ہیں جب نوڈ کی گلوبل حالت ٹرانزیکشن کو کسی بلاک میں `Applied` دکھائے۔ `Rejected` اور `Expired` حتمی ناکامیاں ہیں۔

اگر جمع کرانے کے بعد کنکشن ٹوٹ جائے تو نتیجہ معلوم نہیں ہوتا۔ ٹرانزیکشن کا ہیش محفوظ رکھیں اور اس کا اسٹیٹس پوچھیں۔ دوسری ٹرانزیکشن بنا کر نہ بھیجیں: دونوں لاگو ہو سکتی ہیں۔

## نمونے {#samples}

اپ اسٹریم ورک اسپیس میں JavaScript کی عملی مثالیں، Swift/iOS اور Android کے نمونہ پروجیکٹس، اور C# کے کنسول نمونے شامل ہیں۔

- [نمونہ ایپلیکیشنز کا جائزہ](/ur/guide/tutorials/sample-apps.md)
- [JavaScript ایپ میں Kaigi کی توثیقِ اختیار](/ur/guide/tutorials/kaigi.md)
- [Kotodama میں ڈیٹرمنزم اور رینڈم پن](/ur/guide/tutorials/randomness.md)

## مستند ماخذ {#source-of-truth}

یہاں SDK کے تمام صفحات موجودہ اپ اسٹریم ورک اسپیس سے اخذ کیے گئے ہیں:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (Kotlin کو ترجیح دینے والے Android انٹرفیس کا Java مماثل)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

شک کی صورت میں ان ڈائریکٹریوں کے README اور پیکج کے میٹا ڈیٹا کو ترجیح دیں؛ وہ اسی سورس ریویژن کو بیان کرتے ہیں جسے آپ بلڈ کر رہے ہیں۔
