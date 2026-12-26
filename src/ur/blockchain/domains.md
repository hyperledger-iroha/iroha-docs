---
translation_locale: ur
translation_source: /blockchain/domains.md
translation_source_hash: 0ebd1040ca40b2613236ce7796b09f40b905d7d752f571c16afbf879b526e76f
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# ڈومینز {#domains}

ڈومینز `World` میں رجسٹر شدہ نام رکھنے والے نیم اسپیسز ہیں۔ ڈومین اپنے بنیادی ڈیٹا اسپیس کے نام کے ساتھ مکمل ہوتا ہے، اس لیے کینونیکل آئیڈینٹیفائر یہ ہے:

```text
domain.dataspace
```

مثال کے طور پر، `payments.universal` ڈیٹا اسپیس `universal` کے اندر `payments` ڈومین کا نام ہے۔

## ساخت {#structure}

رجسٹر شدہ `Domain` میں یہ چیزیں ہوتی ہیں:

- `id`: ڈیٹا اسپیس سمیت مکمل `DomainId`
- `logo`: ڈومین کے لوگو کے لیے ایک اختیاری `SoraFS` URI
- `metadata`: کلید اور قدر کے جوڑوں کی صورت میں کوئی بھی میٹا ڈیٹا
- `owned_by`: ڈومین کا مالک اکاؤنٹ، جو عام طور پر وہی اکاؤنٹ ہوتا ہے جس نے اسے رجسٹر کیا

ڈومین کو وجود میں لانے کے لیے استعمال ہونے والا ابتدائی پے لوڈ `NewDomain` ہے۔ اس میں `id`، اختیاری `logo` اور ابتدائی `metadata` ہوتے ہیں۔ رن ٹائم `owned_by` کو مجاز اکاؤنٹ سے بھرتا ہے۔ عام کلائنٹس یہ پے لوڈ براہِ راست جمع نہیں کراتے۔

## رجسٹریشن {#registration}

عام طور پر ڈومین بنانے کے لیے عرفی نام کے سیٹ اپ کا ڈیکلیریٹو طریقۂ کار استعمال ہوتا ہے۔ اس سے SNS لیز، مالک کی صلاحیتیں، تخمینے کا گارڈ اور ڈومین کا ریکارڈ ایک ہی اٹامک `EnsureAlias` ٹرانزیکشن میں رہتے ہیں۔ `Register::Domain` صرف جینیسس بلاک میں کام کرتی ہے، اور `ledger domain` کمانڈ میں کوئی `register` ذیلی کمانڈ نہیں۔

کسی SDK یا آن بورڈنگ سروس سے خفیہ معلومات سے پاک ایک `AliasSetupPlanRequestV1` انٹینٹ بنائیں، پھر CLI سے لائیو حالت کے مقابل اس کا منصوبہ بنوائیں اور عین وہی منصوبہ جمع کرائیں:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

انٹینٹ میں `payments.universal`، اس کا عددی ڈیٹا اسپیس، کینونیکل I105 مالک، لیز حاصل کرنے کی مدت، اور موجودہ پالیسی/ادائیگی کے تخمینے کا گارڈ درج ہوتے ہیں۔ پلانر کا اینڈ پوائنٹ `POST /v1/aliases/setup/plan` ہے؛ اس کا واپس کردہ منصوبہ نیٹ ورک، مجاز اکاؤنٹ، حالت اور آخری وقت سے منسلک ہوتا ہے۔ ڈومین ہٹانے کے لیے اب بھی [`Unregister`](/ur/blockchain/instructions.md#un-register) استعمال ہوتی ہے۔

ڈومین کا مالک ڈومین کو ہٹا سکتا ہے، اسے کسی دوسرے اکاؤنٹ کو منتقل کر سکتا ہے، اور اس میں اثاثوں کی تعریفیں اور NFT رجسٹر کر سکتا ہے۔ دوسرے اکاؤنٹس کو [اجازت کا ٹوکن](/ur/reference/permissions.md) درکار ہے، جیسے `CanUnregisterDomain`۔ ڈومین کا میٹا ڈیٹا [`SetKeyValue` اور `RemoveKeyValue`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) سے مالک یا ایسا اکاؤنٹ اپ ڈیٹ کر سکتا ہے جس کے پاس `CanModifyDomainMetadata` ہو۔

## Taira پر آزمائیں {#try-it-on-taira}

عوامی Taira ٹیسٹ نیٹ پر اس وقت نظر آنے والے ڈومینز کی فہرست دیکھیں:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

لینز کے عوامی کیٹلاگ کو ڈیٹا اسپیس کے عرفی ناموں سے ملائیں:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

جب کسی ایپ کو یہ جانچنا ہو کہ کوئی ڈومین موجود ہے یا نہیں، تو پہلی کمانڈ استعمال کریں۔ جب یہ تصدیق کرنی ہو کہ کوئی ڈیٹا اسپیس عوامی ہے، محدود رسائی والا ہے، یا مرکزی لین سے پیچھے چل رہا ہے، تو لینز کا کیٹلاگ استعمال کریں۔

ڈومین کا سیٹ اپ ایک فیس والا رائٹ ہے۔ Taira پر اسے آزمانے سے پہلے فاسیٹ کے ذریعے دستخط کنندہ کے اکاؤنٹ میں رقم ڈالیں، جیسا کہ [Taira پر ٹیسٹ نیٹ XOR حاصل کریں](/ur/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) میں بتایا گیا ہے:

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

ٹیسٹ نیٹ پر بار بار چلاتے وقت انٹینٹ ہر بار ایک منفرد ڈومین نام کے لیے بنائیں، اور Taira کی موجودہ پالیسی اور فیس کے اثاثے کے تخمینے کا گارڈ استعمال کریں۔ مقامی نیٹ ورک یا Minamoto کے لیے بنایا گیا منصوبہ دوبارہ استعمال نہ کریں۔

## دوسرے آبجیکٹس سے تعلق {#relationship-to-other-entities}

ڈومینز لیجر کے آبجیکٹس کو گروپ کرتے ہیں اور ڈومین تک محدود ڈیٹا کے لیے نیم اسپیس فراہم کرتے ہیں۔ اثاثے کی تعریف کسی ڈومین سے تعلق رکھ سکتی ہے، NFT اور RWA کے آئیڈینٹیفائرز میں ڈومین شامل ہوتا ہے، اور کوئریز ڈومینز کی فہرست دے سکتی ہیں یا کسی ڈومین تک محدود آبجیکٹس تلاش کر سکتی ہیں۔ اکاؤنٹ آئیڈینٹیفائرز میں ڈومین شامل نہیں ہوتا، لیکن اکاؤنٹس ڈومینز کے مالک ہو سکتے ہیں اور ایسے اثاثے رکھ سکتے ہیں جن کی تعریفیں ڈومینز کے تحت ہوں۔

یہ بھی دیکھیں:

- [ورلڈ](/ur/blockchain/world.md)
- [اثاثے](/ur/blockchain/assets.md)
- [میٹا ڈیٹا](/ur/blockchain/metadata.md)
- [نام رکھنے کے اصول](/ur/reference/naming.md)
