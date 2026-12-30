---
translation_locale: ur
translation_source: /blockchain/rwas.md
translation_source_hash: aa044ac8e3c64e75473d598bd6d66adae864344a76dd9f3d0563c1ee92400a30
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review
---
# حقیقی دنیا کے اثاثے {#real-world-assets}

حقیقی دنیا کے اثاثے (RWAs) ماڈل آف چین اثاثے جن کی ملکیت یا کنٹرول کو زنجیر پر ٹریک کیا جاتا ہے۔ Iroha میں ، ایک RWA ایک رجسٹرڈ لیجر لاٹ ہے جس میں پیدا کردہ شناختی کارڈ ، مالک اکاؤنٹ ، مقدار ، کاروباری میٹا ڈیٹا ، اصل اور اختیاری لائف سائیکل کنٹرولز ہیں۔

RWAs عددی اثاثوں کے بیلنس سے مختلف ہیں:

- ایک عددی اثاثہ اکاؤنٹ کے زیر قبضہ قابل بیلنس ہے
- ایک NFT ایک مالک کے ساتھ منفرد آن چین ریکارڈ ہے
- ایک RWA ایسا لاٹ ہے جس میں کاروباری میٹا ڈیٹا، مقدار، ہولڈز، منجمد حالت، ریڈیمپشن کی حالت، ماخذ اور کنٹرولر پالیسی شامل ہو سکتی ہے

RWAs کا استعمال کریں جب لیجر کو صرف فنگبل بیلنس کے بجائے ایک مخصوص آف چین لاٹ کی نمائندگی کرنے کی ضرورت ہو.

## RWA حصہ {#rwa-lot}

ایک RWA بیچ میں شامل ہیں:

- `id`: پیدا کردہ کینیکل RWA شناخت کنندہ، دکھایا جاتا ہے جیسے `<hash>$<domain>`
- `owned_by`: اکاؤنٹ جو اس وقت پارٹ کا مالک ہے
- `quantity`: بیچ کی طرف سے نمائندگی کی جانے والی بقایا مقدار
- `spec`: مقدار کی تفصیلات، جیسے اعشاریہ پیمانے
- `primary_reference`: اہم آف چین رسید، سرٹیفکیٹ، انوائس یا رجسٹری حوالہ
- `status`: اختیاری کاروباری حیثیت کا متن
- `metadata`: کاروباری تناظر اور انڈیکسنگ کے لیے استعمال ہونے والے کمپیکٹ JSON فیلڈز۔
- `parents`: اس پارٹ کو حاصل کرنے کے لئے استعمال ہونے والے ماخذ کی کھیپ
- `controls`: کنٹرولر اکاؤنٹس، کنٹرولر کے کردار اور کنٹرولر کی فعال کارروائی
- `is_frozen` اور `held_quantity`: اثاثے کے دورِ حیات کی وہ حالت جسے رن ٹائم نافذ کرتا ہے۔

آن چین پے لوڈ کو مختصر رکھیں۔ بڑے قانونی دستاویزات، معائنہ رپورٹس اور آڈٹ بنڈلز کو WSV سے باہر ذخیرہ کریں، پھر RWA میٹا ڈیٹا میں ڈائجسٹ، URI، SoraFS پاتھ یا مینی فیسٹ حوالہ رکھیں۔

## شناخت کنندہ {#identifiers}

`RegisterRwa` کال کرنے والے کے منتخب کردہ `id` کو قبول نہیں کرتا، اور یہ ایک `owner` فیلڈ کو قبول نہیں کرتی۔ ٹرانزیکشن اتھارٹی ابتدائی `owned_by` اکاؤنٹ بن جاتی ہے، اور رن ٹائم ہدف ڈومین میں `RwaId` پیدا کرتی ہے۔

RWA ID کے متن کی شکل یہ ہے:

```text
<generated-hash>$<domain>
```

مثلاً:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

ایپلی کیشنز کو `primary_reference` یا `metadata` میں اپنے کاروباری شناختی کارڈ کو ذخیرہ کرنا چاہئے، پھر `RwaEvent::Created`، `FindRwas`، `/v1/rwas` سے پیدا ہونے والی `RwaId` یا ٹرانزیکشن کے بعد مقرر کردہ ایکسپلورر روٹ کا پتہ لگانا چاہئے.

## لائف سائیکل {#lifecycle}

RWA کام کے عام بہاؤ میں شامل ہیں:

|آپریشن |عملدرآمد شدہ رویہ |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
|`RegisterRwa` |ایک ڈومین میں پیدا- ID لاٹ بنائیں؛ ٹرانزیکشن اتھارٹی `owned_by` بن جاتا ہے. |
|`TransferRwa` |مقدار کو کسی دوسرے اکاؤنٹ میں منتقل کریں۔ ایک مکمل منتقلی `owned_by` تبدیل کر سکتی ہے۔ جزوی منتقلی سے پیدا ہونے والے ID کے ساتھ علیحدہ بچے کا ٹکڑا تخلیق ہوتا ہے۔ |
|`HoldRwa` |ذخیرہ کی مقدار۔ ایک ترتیب شدہ کنٹرولر اور `hold_enabled` کی ضرورت ہوتی ہے۔ |
|`ReleaseRwa` |برقرار رکھا مقدار کو ہٹا دیں۔ ایک ترتیب شدہ کنٹرولر اور `hold_enabled` کی ضرورت ہوتی ہے۔ |
|`FreezeRwa` |عام مالک کی کارروائیوں کو بلاک کریں۔ ایک تشکیل شدہ کنٹرولر اور `freeze_enabled` کی ضرورت ہوتی ہے۔ |
|`UnfreezeRwa` |عام مالک کے آپریشنز کو دوبارہ فعال کریں۔ ایک تشکیل شدہ کنٹرولر اور `freeze_enabled` کی ضرورت ہے۔ |
|`RedeemRwa` |گردش سے مستقل طور پر مقدار کو نکالنا۔ مالک یا کنٹرولر اسے جمع کروا سکتا ہے جب `redeem_enabled` درست ہو۔ |
|`MergeRwas` |ایک ہی ڈومین اور تفصیلات کے ساتھ والدین کی کھیپوں سے پیدا ہونے والے بچے کی کھیپی میں مقدار کو یکجا کریں۔ |
|`ForceTransferRwa` |ایک کنٹرولر بہاؤ کے ذریعے مقدار منتقل کریں۔ ایک تشکیل شدہ کنٹرولر اور `force_transfer_enabled` کی ضرورت ہوتی ہے۔ |
|`SetRwaControls` |لاٹ کنٹرول پالیسی کی جگہ لے لو۔ مالک یا کنٹرولر کی ضرورت ہے۔ |
|`SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` |لوٹ میٹا ڈیٹا کو اپ ڈیٹ کریں۔ مالک یا کنٹرولر کی ضرورت ہے۔ منجمد لوٹس کو کنٹرولر درکار ہے۔ |

موجودہ کوڈ میں کوئی `UnregisterRwa` ہدایات نہیں ہیں۔ جب نمائندگی کی گئی مقدار پہنچائی جاتی ہے ، کھاتی ہے ، آباد کی جاتی ہے یا دوسری صورت میں گردش سے ہٹا دی جاتی ہے تو `RedeemRwa` کے ساتھ ایک آف چین لاٹ کو واپس لینا۔

## میٹا ڈیٹا اور کنٹرولز {#metadata-and-controls}

ٹھوس حقائق کے لئے میٹا ڈیٹا کا استعمال کریں جو ایپلی کیشنز کو بیچ کی نشاندہی اور تصدیق کرنے میں مدد فراہم کرتے ہیں:

- اثاثہ کلاس ، جاری کنندہ ، محافظ یا رجسٹری حوالہ
- گودام، خفیہ خانہ، ISIN، انوائس یا سرٹیفکیٹ کی شناخت کنندہ
- تصدیق ناموں اور قانونی دستاویزات کے لئے مواد ہیش
- بڑے ثبوتی بنڈلز کے لیے SoraFS پاتھ یا مینی فیسٹ حوالہ جات
- میچورٹی، دائرۂ اختیار یا تعمیل کے ٹیگز جنہیں آف چین خدمات استعمال کرتی ہیں

نافذ کردہ `RwaControlPolicy` میں درج ذیل فیلڈز ہیں:

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

کنٹرولر اکاؤنٹس اور کردار صرف ان آپریشنز کو انجام دے سکتے ہیں جو متعلقہ بولین پرچموں کے ذریعہ قابل بناتے ہیں۔ موجودہ کنٹرول لوڈ میں کنٹرولر کی شناختیں اور آپریشن پرچم شامل ہیں۔ منتقلی کی اجازت دینے والی فہرستیں اور گھومنے والے `transfers` قواعد اس پے لوڈ سے باہر ہیں۔

## استفسارات، واقعات، اور APIs {#queries-events-and-apis}

استعمال [`FindRwas`](/ur/reference/queries.md#assets-nfts-and-rwas) رجسٹرڈ فہرست میں RWA بہت سے. ایپلی کیشنز کو جو براہ راست اپ ڈیٹس کی ضرورت ہے subscribe کر سکتے ہیں [`Rwa` ڈیٹا کے واقعات](/ur/blockchain/filters.md#data-event-filters) تخلیق، مالک کی تبدیلی، تقسیم، ضم، واپسی، منجمد، غیر منجمد، منعقد، جاری، طاقت کی منتقلی، کنٹرولز میں تبدیلی اور میٹا ڈیٹا واقعات.

Torii چین-اسٹیٹ روٹس جیسے `/v1/rwas` اور `/v1/rwas/query` کو بے نقاب کرتا ہے ، اس کے علاوہ ایک نوڈ کی طرف سے بے نقاب ہونے والی عین مطابق ردعمل کی شکل کے لئے جب یہ روٹ فیملی فعال ہوجائے تو `/v1/explorer/rwas` اور `/v1/explorer/rwas/{rwa_id}` جیسے دریافت کرنے والے راستے۔ جنریٹ کردہ کلائنٹس کو براہ راست [`/openapi.json`](/ur/reference/torii-endpoints.md#common-endpoints) دستاویز کا انتخاب کرنا چاہئے۔

### Taira پر آزمائیں {#try-it-on-taira}

چیک کریں کہ کیا عوامی Taira نے فی الحال RWA کے ٹکڑے درج کیے ہیں:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

RWA راستوں کی فہرست درج کریں جو براہ راست Taira OpenAPI دستاویز کے ذریعہ سامنے ہیں:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

خالی `items` آؤٹ پٹ کی توقع کی جاتی ہے جب ابھی تک کوئی عوامی لاٹ رجسٹر نہ ہوا ہو۔ رجسٹریشن، منتقلی، ہولڈ، منجمد کرنا اور ریڈیمپشن دستخط شدہ ٹرانزیکشنز ہیں۔

## کوشش کرو {#try-it}

مندرجہ ذیل مثالوں میں Python SDK کی سطح کا استعمال کیا جاتا ہے [شراکت شدہ سیٹ اپ](/ur/guide/tutorials/python.md#shared-setup). ٹرانزیکشن بھیجنے سے پہلے اپنے نیٹ ورک سے اقدار کے ساتھ اکاؤنٹ IDs، نجی چابیاں اور پیدا کردہ لاٹ IDs کو تبدیل کریں۔

### RWA API راستوں کی دریافت کریں {#discover-rwa-api-routes}

یہ صرف پڑھنے والا مثال چل رہا ہے Torii نوڈ سے پوچھتا ہے کہ ایپ کی طرف رخ کرنے والے RWA راستوں کو فعال کیا گیا ہے:

```python
from iroha_python import create_torii_client

probe = create_torii_client("https://taira.sora.org")
openapi = probe.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

اگر فہرست خالی ہے تو، نوڈ اب بھی دیگر Torii APIs کے ذریعے RWA ہدایات اور استفسارات کی حمایت کر سکتا ہے، لیکن یہ اختیاری JSON روٹ فیملی کو ظاہر نہیں کرتا.

### ایک گودام کی رسید درج کریں {#register-a-warehouse-receipt}

ایک ڈرافٹ کا استعمال کریں جب ایک کاروباری کارروائی ایک دستخط شدہ ٹرانزیکشن بننی ہو۔ کاروباری رسید کا نمبر `primary_reference` میں جاتا ہے؛ لیجر ID ٹرانزیکشن commit ہونے کے بعد پیدا ہوتا ہے۔

```python
from iroha_python import TransactionConfig, TransactionDraft

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    fee_payment=BASE_FEE_PAYMENT,
    authority=alice,
    metadata={**APP_METADATA, "source": "rwa-docs"},
)

draft = TransactionDraft(config)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

ٹرانزیکشن کی حتمی تصدیق کے بعد نئے RWA IDs کی فہرست حاصل کریں۔ زنجیر کی حالت پڑھنے کے راستے معیاری IDs دیتے ہیں۔ کسی ID کو اس کے `primary_reference` یا میٹا ڈیٹا سے ملانے کے لیے ایونٹس یا ایکسپلورر کے تفصیلی راستے استعمال کریں:

```python
page = client.list_rwas_typed(limit=20, offset=0)

for lot in page.items:
    print(lot.id)
```

ایکسپلورر کے قابل نوڈ بھی امیر پروجیکشن واپس کر سکتے ہیں:

```python
page = client.list_explorer_rwas_typed(domain="commodities.universal")

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### معائنے کی تصدیق اور فیس کی تقسیم {#verify-an-inspection-and-split-fees}

نئی رسید اور ایسا نوڈ استعمال کریں جس پر ایکسپلورر فعال ہو۔ ایک ہی لین دین میں Alice `ROSE_ASSET` کی دو اکائیاں تخلیق کار کو اور ایک ثالث کو دیتی ہے، پھر کھیپ کی تمام 100 اکائیاں Bob کو منتقل کرتی ہے۔ نیٹ ورک فیس کے لیے رقم الگ رکھیں۔

<<< @/example_code/certified_receipt.py

یہ مثال معائنہ کار کا کردار ادا کرتی ہے۔ اصل ترسیل میں رپورٹ اور دستخط شدہ بیان چین سے باہر رکھیں اور معائنہ کار کی عوامی کلید الگ ذریعے سے حاصل کریں۔ کلائنٹ دستخط کی تصدیق کرتا ہے۔ کھاتے میں بیان کا ہیش محفوظ ہوتا ہے۔

```python
from iroha_python import generate_ed25519_keypair

delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

`Applied` کے بعد اس لین دین میں مالک، ہیش اور دونوں وصولیوں کی جانچ کریں۔ مہلت ختم ہونے پر دوبارہ کوشش سے پہلے دکھائے گئے ہیش سے لین دین تلاش کریں۔

### عارضی رکاوٹ کے ساتھ منتقلی {#transfer-with-a-temporary-hold}

سلسلہ کی طرف سے واپس پیدا RWA ID کا استعمال کریں. اس مثال میں فرض کیا جاتا ہے کہ `alice` مالک ہے اور یہ بھی ایک کنٹرولر کے طور پر تشکیل دیا گیا ہے جس میں `hold_enabled`.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(config)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

آف چین عمل کامیاب ہونے کے بعد `ReleaseRwa` جمع کروائیں:

```python
draft = TransactionDraft(config)
draft.release_rwa(warehouse_lot_id, quantity="5")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### کنٹرولز اور آڈٹ میٹا ڈیٹا شامل کریں۔ {#add-controls-and-audit-metadata}

کنٹرولز اور میٹا ڈیٹا الگ ہیں۔ کنٹرولر پالیسی کے لئے کنٹرولز کا استعمال کریں ، اور حقائق کے لئے میٹا ڈیٹا جو ایپلی کیشنز یا آڈیٹرز کو دکھانے کی ضرورت ہے:

```python
draft = TransactionDraft(config)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### واپسی یا ریٹائرمنٹ کی مقدار {#redeem-or-retire-quantity}

نمائندگی کردہ off-chain asset کی ترسیل، کھپت، retirement یا کسی اور طرح گردش سے ہٹائے جانے کے بعد `RedeemRwa` جمع کریں۔ یہ جمع کردہ مقدار کو lot سے مستقل طور پر گھٹا دیتا ہے۔ Lot میں `redeem_enabled` ہونا چاہیے۔ دستخط کنندہ owner یا controller ہونا چاہیے۔

```python
draft = TransactionDraft(config)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### تعمیل کا جائزہ لینے کے دوران منجمد کریں {#freeze-during-compliance-review}

`FreezeRwa` اس وقت جمع کروائیں جب کسی آف چین جائزے کے دوران عام مالک کی کارروائیاں روکنا ضروری ہو۔ دستخط کنندہ کا کنٹرولر ہونا اور لاٹ میں `freeze_enabled` فعال ہونا ضروری ہے۔

```python
draft = TransactionDraft(config)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

جائزہ لینے کے بعد `UnfreezeRwa` جمع کروائیں:

```python
draft = TransactionDraft(config)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### انوائس وصولی {#invoice-receivable}

RWA بیچ کے طور پر ایک انوائس کی نمائندگی کریں، جس میں `primary_reference` میں انوائس نمبر اور میٹا ڈیٹا ذخیرہ کیا جائے۔ رجسٹریشن کے بعد، منتقلی اور واپسی کے لئے پیدا کردہ ID کا استعمال کریں.

```python
draft = TransactionDraft(config)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

جب موصولہ رقم کی مالی اعانت یا ادائیگی کی جاتی ہے تو، پیدا ہونے والے انوائس کا ٹکڑا ID استعمال کریں:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = TransactionDraft(config)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

آف چین تصفیے کے بعد نمائندگی کردہ مقدار کو `RedeemRwa` کے ذریعے گردش سے نکالیں:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID, authority=bob, fee_payment=BASE_FEE_PAYMENT
    )
)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

envelope, quote = draft.quote_and_sign(client, bob_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### کاربن کریڈٹ ریٹائرمنٹ {#carbon-credit-retirement}

`RedeemRwa` جمع کروائیں تاکہ دعویٰ کردہ کاربن کریڈٹ کو گردش سے ہٹا دیا جائے۔ آف چین سرٹیفکیٹ یا رجسٹری ثبوت میٹا ڈیٹا میں محفوظ کریں:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = TransactionDraft(config)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

### دو ٹکڑے مل جائیں {#merge-two-lots}

جب دو آف چین پوزیشنوں کو مستحکم کیا جاتا ہے تو لوٹ ضم کریں۔ والدین کو ایک ہی ڈومین میں ہونا ضروری ہے اور ایک ہی مقدار کی وضاحت کا استعمال کرنا چاہئے۔ رن ٹائم بچہ لوٹ پیدا کرتا ہے۔ ID

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = TransactionDraft(config)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

Python ٹرانزیکشن کی مکمل مثال کے لئے، دیکھیں [ریئل ورلڈ اثاثے ](/ur/guide/tutorials/python.md#real-world-assets)۔

## متعلقہ دستاویزات {#related-docs}

- [اثاثہ جات](/ur/blockchain/assets.md)
- [میٹا ڈیٹا](/ur/blockchain/metadata.md)
- [Iroha خصوصی ہدایات](/ur/blockchain/instructions.md)
- [استفسارات](/ur/reference/queries.md#assets-nfts-and-rwas)
- [Torii اختتام پوائنٹس](/ur/reference/torii-endpoints.md#app-and-sora-route-families)
