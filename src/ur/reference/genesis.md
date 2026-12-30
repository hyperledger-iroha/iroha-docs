---
translation_locale: ur
translation_source: /reference/genesis.md
translation_source_hash: 05bed3791b963e6f4c0cf2968e34cabc5a52d7c8b9d8b63d7c1fb303e9f59953
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# جینیسس کا حوالہ {#genesis-reference}

[`iroha` · `iroha3d` · `kagami`](/ur/reference/binaries.md)

Iroha 3 کے موجودہ ورک فلو میں `genesis.json` مینی فیسٹ ان پہلی ٹرانزیکشنز اور پیرامیٹرز کو بیان کرتا ہے جو نیٹ ورک شروع ہونے پر لاگو ہوں گے۔

پیئرز میں تقسیم کیا جانے والا دستخط شدہ آرٹیفیکٹ ایک Norito میں انکوڈ شدہ `.nrt` فائل ہے جسے `kagami genesis sign` بناتا ہے۔

یہ صفحہ مینی فیسٹ کے فیلڈز درج کرتا ہے اور دکھاتا ہے کہ جینیسس بلاک ہاتھ سے کیسے بنایا جاتا ہے، اس پر دستخط کیسے ہوتے ہیں، اور اسے کیسے تقسیم کیا جاتا ہے۔ ڈیولپمنٹ نیٹ ورک کے لیے `kagami localnet up` یہ سب آپ کے لیے کر دیتا ہے۔ الگ مشینوں پر ویلیڈیٹرز کے لیے `kagami node init` اور `kagami network create` استعمال کریں، جیسا کہ [جینیسس رہنما](/ur/guide/configure/genesis.md) میں بیان ہے۔

## بنیادی فیلڈز {#main-fields}

جینیسس مینی فیسٹ میں یہ متعین کیے جا سکتے ہیں:

- چین کے آئیڈینٹیفائر کے لیے `chain`
- `chain_discriminant`، مینی فیسٹ میں موجود اکاؤنٹ آئی ڈیز کے [I105 نیٹ ورک پریفکس](/ur/reference/i105.md) کے لیے
- ایگزیکیوٹر کے اختیاری اپ گریڈ بائٹ کوڈ کے پاتھ کے لیے `executor`
- ٹرگرز اور اپ گریڈز میں استعمال ہونے والی IVM لائبریریوں کے لیے `ivm_dir`
- `consensus_mode`، نیٹ ورک کے استعمال کردہ اتفاقِ رائے کے موڈ کے لیے، `Permissioned` یا `Npos`
- `wire_protocol_version`، اتفاقِ رائے کے پروٹوکول کے ورژن کے لیے، جو `1` ہے
- `consensus_fingerprint`، اتفاقِ رائے کے پیرامیٹرز کے اختیاری فنگر پرنٹ کے لیے
- `sumeragi_context`، اتفاقِ رائے کی ان سیٹنگز کے لیے جو ہر نوڈ میں مشترک ہونی چاہییں، جیسے ڈیٹا کی دستیابی کا لے آؤٹ اور پالیسی کے ہیشز
- پیرامیٹرز کی ترتیب وار اپ ڈیٹس، انسٹرکشنز، ٹرگرز اور ٹوپولوجی کے لیے `transactions`
- `crypto_admission_policy`، ان دستخطی الگورتھمز کے لیے جو اکاؤنٹس استعمال کر سکتے ہیں؛ یہ فیلڈ لازمی ہے

`transactions` کے اندر ٹوپولوجی کے اندراجات پیئر آئی ڈیز اور PoPs کو جوڑوں میں رکھتے ہیں:

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

PoP، یعنی کلید کی ملکیت کا ثبوت، ظاہر کرتا ہے کہ پیئر کے پاس اس کی ویلیڈیٹر شناخت کی نجی کلید موجود ہے۔ مینی فیسٹ میں ترمیم کے دوران یہ غیر موجود ہو سکتا ہے، مگر دستخط کرنے سے پہلے اس کا موجود ہونا لازمی ہے۔ ٹوپولوجی میں ٹھیک `3f + 1` ویلیڈیٹرز ہونے چاہییں، یعنی 4 سے 31 تک۔

## مینی فیسٹ بنائیں {#generate-a-manifest}

ٹیمپلیٹ بنانے کے لیے Kagami استعمال کریں:

```bash
# List the --allowed-signing values in this order:
# ed25519, secp256k1, bls_normal, bls_small, ml-dsa
kagami genesis generate \
  --chain-id <CHAIN_ID> \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

پالیسی کے ہر الگورتھم کے لیے `--allowed-signing` دہرائیں۔ جو کچھ آپ چھوڑ دیں، Kagami اسے خود شامل نہیں کرتا۔ کسی معروف نیٹ ورک کی چین آئی ڈی، بلاک کے اوقات اور اتفاقِ رائے کا موڈ منتخب کرنے کے لیے `--profile` کو `iroha3-dev`، `iroha3-taira` یا `iroha3-nexus` کے ساتھ استعمال کریں۔

عوامی SORA Nexus ڈیٹا اسپیس کے لیے متوقع اتفاقِ رائے موڈ `npos` ہے۔ دیگر Iroha 3 تنصیبات ہدف پروفائل کے مطابق اجازت یافتہ موڈ یا NPoS استعمال کر سکتی ہیں۔

## مینی فیسٹ پر دستخط کریں {#sign-the-manifest}

JSON میں ترمیم اور اس کی توثیق کے بعد اس پر دستخط کر کے ڈیپلائے کے قابل `.nrt` بلاک بنائیں:

```bash
kagami genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` مالک کے پاس موجود، ایک ہی لنک والی عام فائل میں رکھی نجی کلید سے جینیسس کلیدی جوڑا اخذ کرتا ہے تاکہ قابلِ تعیناتی دستخط شدہ بلاک تیار ہو۔ یہ لازم کرنے کے لیے کہ یہ شائع شدہ جینیسس عوامی کلید سے مطابقت رکھے، `--expected-public-key` دیں۔ فائل میں ایک کینونیکل نجی کلید کا ملٹی ہیش اور اس کے بعد نئی لائن ہونی چاہیے؛ Kagami علامتی روابط اور `0600` کے علاوہ دیگر موڈز مسترد کرتا ہے۔ خام نجی کلیدیں کمانڈ لائن پر قبول نہیں کی جاتیں۔ نتیجہ وہ فائل ہے جس کا حوالہ پیئرز کو اپنی ترتیب سے دینا چاہیے۔

`genesis.expected_hash` میں نیٹ ورک آئی ڈی ہوتی ہے: دستخط شدہ جینیسس بلاک کا جانچا ہوا ہیش۔ اسے نوڈ آپریٹرز اور کلائنٹ صارفین کو ایسے ذریعے سے بھیجیں جس پر وہ اعتماد کرتے ہوں۔ اس سے ہر ایک تصدیق کر سکتا ہے کہ جینیسس بلاک مطلوبہ نیٹ ورک ہی کا ہے۔

## `iroha3d` کنفیگر کریں {#configure-iroha3d}

ڈیمن کو دستخط شدہ جینیسس بلاک کی طرف اشارہ دیں:

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

متوقع ہیش لازمی ہے، چاہے نوڈ کے پاس دستخط شدہ فائل موجود ہو۔ `expected_hash_file` یا `expected_hash` میں سے ایک سیٹ کریں۔ کلائنٹس اسی فائل کو اپنی `network_id_file` کے طور پر استعمال کرتے ہیں۔

## متعلقہ ٹولز {#related-tools}

| کمانڈ | مقصد |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | مینی فیسٹ کی جانچ کرنا اور غلط آئیڈینٹیفائرز بتانا |
| `kagami genesis validate-prepared` | جانچنا کہ مینی فیسٹ، دستخط شدہ بلاک، دستخط کنندہ اور نیٹ ورک آئی ڈی ایک دوسرے سے تعلق رکھتے ہیں |
| `kagami genesis normalize` | مینی فیسٹ کو پھیلا کر حتمی ترتیب میں ٹرانزیکشنز دکھانا |
| `kagami genesis embed-pop` | مینی فیسٹ میں کلید کی ملکیت کے ثبوت شامل کرنا |
| `kagami genesis materialize` | سورس ٹیمپلیٹ کو اس اثاثے سے مکمل کرنا جسے NPoS ویلیڈیٹرز اسٹیک کرتے ہیں |
| `kagami verify` | مینی فیسٹ کو کسی نامزد پروفائل کے مطابق جانچنا |
| `kagami localnet generate` | دستخط شدہ جینیسس کے ساتھ مکمل مقامی بنڈل بنانا |
| `cargo xtask kagami-profiles` | نامزد پروفائلز کے بنڈل بنانا |

جنریٹر کی امپلیمنٹیشن اور کمانڈز کی تفصیل کے لیے [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md) دیکھیں۔
