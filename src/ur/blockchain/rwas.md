---
translation_locale: ur
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# حقیقی دنیا کے اثاثے {#real-world-assets}

حقیقی دنیا کے اثاثے (RWA) ان آف چین اثاثوں کی نمائندگی کرتے ہیں جن کی ملکیت یا کنٹرول کا ریکارڈ آن چین رکھا جاتا ہے۔ Iroha میں RWA لیجر پر رجسٹر شدہ ایک لاٹ ہے، جس میں تیار کردہ آئیڈینٹیفائر، مالک اکاؤنٹ، مقدار، کاروباری میٹا ڈیٹا، ماخذ کی معلومات، اور لائف سائیکل کے اختیاری کنٹرولز ہوتے ہیں۔

::: warning

ڈیفالٹ ایگزیکیوٹر RWA کی ہر انسٹرکشن رد کرتا ہے، جینیسس بلاک میں بھی۔ اسے استعمال کرنے والے نیٹ ورک پر آپ RWA کا ڈیٹا پڑھ سکتے ہیں، لیکن کوئریز کچھ واپس نہیں کرتیں کیونکہ کوئی بھی لاٹ رجسٹر نہیں کر سکتا۔ RWA استعمال کرنے کے لیے نیٹ ورک کو ایسا [ایگزیکیوٹر](/ur/blockchain/permissions.md#runtime-validators) انسٹال کرنا ہوگا جو `RwaInstructionBox` قبول کرے۔ باقی صفحہ بتاتا ہے کہ ایسے نیٹ ورک پر یہ انسٹرکشنز کیا کرتی ہیں۔

:::

ڈیفالٹ ایگزیکیوٹر والے نیٹ ورک پر آف چین اثاثے کی نمائندگی کے لیے قابلِ تقسیم مقدار کی صورت میں [عددی اثاثہ](/ur/blockchain/assets.md)، کسی ایک چیز کے لیے [NFT](/ur/blockchain/nfts.md)، یا قرض کے لیے [بانڈ](/ur/blockchain/financial-instruments.md#bonds) استعمال کریں۔

RWA عددی اثاثوں کے بیلنس سے مختلف ہیں:

- عددی اثاثہ ایک فنجیبل بیلنس ہے جو کسی اکاؤنٹ کے پاس ہوتا ہے
- NFT ایک منفرد آن چین ریکارڈ ہے جس کا ایک مالک ہوتا ہے
- RWA ایک لاٹ ہے جس میں کاروباری میٹا ڈیٹا، مقدار، روکی گئی مقداریں، انجماد، ریڈیمپشن کی حالت، ماخذ کی معلومات اور کنٹرولر کی پالیسی ہو سکتی ہے

RWA اس وقت استعمال کریں جب لیجر کو صرف فنجیبل بیلنس کے بجائے کسی مخصوص آف چین لاٹ کی نمائندگی کرنی ہو۔

## RWA لاٹ {#rwa-lot}

RWA لاٹ میں یہ چیزیں ہوتی ہیں:

- `id`: تیار کردہ کینونیکل RWA آئیڈینٹیفائر، جو `<hash>$<domain>` کی صورت میں دکھایا جاتا ہے
- `owned_by`: وہ اکاؤنٹ جو اس وقت لاٹ کا مالک ہے
- `quantity`: وہ مقدار جس کی لاٹ اس وقت نمائندگی کرتی ہے
- `spec`: مقدار کی تصریح، جیسے اعشاری ہندسوں کی تعداد
- `primary_reference`: آف چین رسید، سرٹیفکیٹ، انوائس یا رجسٹری کا بنیادی حوالہ
- `status`: کاروباری اسٹیٹس کا اختیاری متن
- `metadata`: کاروباری سیاق اور انڈیکسنگ کے لیے مختصر JSON فیلڈز
- `parents`: وہ سورس لاٹس جن سے یہ لاٹ بنی
- `controls`: کنٹرولر اکاؤنٹس، کنٹرولر کردار، اور کنٹرولر کے فعال آپریشنز
- `is_frozen` اور `held_quantity`: لائف سائیکل کی حالت، جسے رن ٹائم نافذ کرتا ہے

آن چین پے لوڈ مختصر رکھیں۔ بڑی قانونی دستاویزات، معائنے کی رپورٹس اور آڈٹ بنڈلز WSV سے باہر محفوظ کریں، پھر RWA کے میٹا ڈیٹا میں ڈائجسٹ، URI، SoraFS پاتھ یا مینی فیسٹ کا حوالہ ڈالیں۔

## آئیڈینٹیفائرز {#identifiers}

`RegisterRwa` کال کرنے والے کا منتخب کردہ `id` قبول نہیں کرتی، اور نہ `owner` فیلڈ قبول کرتی ہے۔ ٹرانزیکشن کا مجاز اکاؤنٹ ابتدائی `owned_by` اکاؤنٹ بن جاتا ہے، اور رن ٹائم ہدف ڈومین میں `RwaId` تیار کرتا ہے۔

RWA آئی ڈی کی متنی شکل یہ ہے:

```text
<generated-hash>$<domain>
```

مثال کے طور پر:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

ایپلیکیشنز کو اپنا کاروباری آئیڈینٹیفائر `primary_reference` یا `metadata` میں محفوظ کرنا چاہیے، اور ٹرانزیکشن کمٹ ہونے کے بعد تیار کردہ `RwaId` کو `RwaEvent::Created`، `FindRwas`، `/v1/rwas` یا ایکسپلورر روٹس سے معلوم کرنا چاہیے۔

## لائف سائیکل {#lifecycle}

RWA کے عام ورک فلوز یہ ہیں:

| عمل | رویہ |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | ڈومین میں تیار کردہ آئی ڈی والی لاٹ بناتی ہے؛ ٹرانزیکشن کا مجاز اکاؤنٹ `owned_by` بن جاتا ہے۔ |
| `TransferRwa` | مقدار کسی دوسرے اکاؤنٹ کو منتقل کرتی ہے۔ مکمل منتقلی `owned_by` بدل سکتی ہے۔ جزوی منتقلی تیار کردہ آئی ڈی کے ساتھ ایک الگ چائلڈ لاٹ بناتی ہے۔ |
| `HoldRwa` | مقدار روک لیتی ہے۔ کنفیگر شدہ کنٹرولر اور `hold_enabled` درکار ہیں۔ |
| `ReleaseRwa` | مقدار پر لگی روک ہٹاتی ہے۔ کنفیگر شدہ کنٹرولر اور `hold_enabled` درکار ہیں۔ |
| `FreezeRwa` | مالک کے عام آپریشنز روک دیتی ہے۔ کنفیگر شدہ کنٹرولر اور `freeze_enabled` درکار ہیں۔ |
| `UnfreezeRwa` | مالک کے عام آپریشنز دوبارہ فعال کرتی ہے۔ کنفیگر شدہ کنٹرولر اور `freeze_enabled` درکار ہیں۔ |
| `RedeemRwa` | مقدار کو گردش سے مستقل طور پر گھٹاتی ہے۔ جب `redeem_enabled` کی قدر true ہو تو مالک یا کنٹرولر اسے جمع کرا سکتا ہے۔ |
| `MergeRwas` | ایک ہی ڈومین اور ایک ہی تصریح والی پیرنٹ لاٹس کی مقداریں ملا کر ایک نئی تیار کردہ چائلڈ لاٹ بناتی ہے۔ چائلڈ لاٹ پر کوئی کنٹرول نہیں ہوتا۔ |
| `ForceTransferRwa` | کنٹرولر کے طریقۂ کار سے مقدار منتقل کرتی ہے۔ کنفیگر شدہ کنٹرولر اور `force_transfer_enabled` درکار ہیں۔ |
| `SetRwaControls` | لاٹ کی کنٹرول پالیسی بدلتی ہے۔ مالک یا کنٹرولر درکار ہے۔ |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | لاٹ کا میٹا ڈیٹا اپ ڈیٹ کرتی ہیں۔ مالک یا کنٹرولر درکار ہے؛ منجمد لاٹس کے لیے کنٹرولر درکار ہے۔ |

روکی گئی مقدار کو نہ منتقل کیا جا سکتا ہے، نہ ضم، نہ ریڈیم اور نہ جبری طور پر منتقل۔ جب تک لاٹ منجمد ہو، صرف کنٹرولر اسے منتقل، ضم یا ریڈیم کر سکتا ہے۔

`UnregisterRwa` نام کی کوئی انسٹرکشن نہیں۔ جب نمائندگی کی گئی مقدار حوالے ہو جائے، استعمال ہو جائے، اس کا تصفیہ ہو جائے یا وہ کسی اور طرح گردش سے نکل جائے تو آف چین لاٹ کو `RedeemRwa` سے ختم کریں۔

## میٹا ڈیٹا اور کنٹرولز {#metadata-and-controls}

میٹا ڈیٹا ایسے مختصر حقائق کے لیے استعمال کریں جو ایپلیکیشنز کو لاٹ کی شناخت اور تصدیق میں مدد دیں:

- اثاثے کی قسم، جاری کنندہ، تحویل دار یا رجسٹری کا حوالہ
- گودام، والٹ، ISIN، انوائس یا سرٹیفکیٹ کے آئیڈینٹیفائرز
- تصدیق ناموں اور قانونی دستاویزات کے مواد کے ہیشز
- شواہد کے بڑے بنڈلز کے لیے SoraFS پاتھ یا مینی فیسٹ کے حوالے
- میعاد پوری ہونے کی تاریخ، دائرۂ اختیار یا تعمیل کے ٹیگز، جنہیں آف چین سروسز استعمال کرتی ہیں

`RwaControlPolicy` کے فیلڈز یہ ہیں:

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

کنٹرولر اکاؤنٹس اور کردار صرف وہی کارروائیاں کر سکتے ہیں جنہیں متعلقہ بولین فلیگز نے فعال کیا ہو۔ پالیسی میں منتقلی کی کوئی اجازت یافتہ فہرست نہیں۔

## کوئریز، ایونٹس اور API {#queries-events-and-apis}

رجسٹر شدہ RWA لاٹس کی فہرست کے لیے [`FindRwas`](/ur/reference/queries.md#assets-nfts-and-rwas) استعمال کریں۔ جن ایپلیکیشنز کو لائیو اپ ڈیٹس درکار ہوں، وہ [`Rwa` ڈیٹا ایونٹس](/ur/blockchain/filters.md#data-event-filters) کو سبسکرائب کر سکتی ہیں۔ ان میں لاٹ بننے، مالک بدلنے، تقسیم ہونے، ضم ہونے، ریڈیم ہونے، منجمد ہونے، انجماد ختم ہونے، مقدار روکے جانے، روک ہٹنے، جبری منتقلی، کنٹرولز بدلنے اور میٹا ڈیٹا کے ایونٹس شامل ہیں۔

Torii چین کی حالت کے روٹس، جیسے `/v1/rwas` اور `/v1/rwas/query`، فراہم کرتا ہے، اور جب ایکسپلورر روٹس کا گروپ فعال ہو تو `/v1/explorer/rwas` اور `/v1/explorer/rwas/{rwa_id}` جیسے روٹس بھی۔ نوڈ کے جواب کی عین ساخت کے لیے تیار کردہ کلائنٹس کو لائیو [`/openapi.json`](/ur/reference/torii-endpoints.md#common-endpoints) دستاویز کو ترجیح دینی چاہیے۔

### Taira پر آزمائیں {#try-it-on-taira}

جانچیں کہ عوامی Taira پر اس وقت رجسٹر شدہ RWA لاٹس موجود ہیں یا نہیں:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Taira کی لائیو OpenAPI دستاویز میں درج RWA روٹس کی فہرست دیکھیں:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

جب نیٹ ورک پر کوئی لاٹ نہ ہو تو خالی `items` آؤٹ پٹ متوقع ہے۔ رجسٹریشن، منتقلی، روک، منجمد کرنا اور ریڈیم کرنا دستخط شدہ ٹرانزیکشنز ہیں۔

## آزمائیں {#try-it}

نیچے دی گئی مثالیں [مشترکہ سیٹ اپ](/ur/guide/tutorials/python.md#shared-setup) کے Python SDK انٹرفیس استعمال کرتی ہیں۔ ٹرانزیکشن جمع کرانے سے پہلے اکاؤنٹ آئی ڈیز، نجی کلیدیں اور تیار کردہ لاٹ آئی ڈیز اپنے نیٹ ورک کی قدروں سے بدل دیں۔ لیجر بدلنے والی مثالیں صرف اس نیٹ ورک پر کام کرتی ہیں جس کا ایگزیکیوٹر RWA انسٹرکشنز قبول کرتا ہو۔

ان میں دو معاون فنکشنز مشترک ہیں۔ `NETWORK_ID` اور `CHAIN_DISCRIMINANT` آپ کے نیٹ ورک کی شناخت کرتے ہیں، اور `authority_fee_payment` فیس دستخط کرنے والے اکاؤنٹ سے ادا کراتا ہے:

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### RWA API کے روٹس معلوم کریں {#discover-rwa-api-routes}

صرف پڑھنے والی یہ مثال ایک چلتے ہوئے Torii نوڈ سے پوچھتی ہے کہ ایپلیکیشنز کے لیے کون سے RWA روٹس فعال ہیں:

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

اگر فہرست خالی ہو تو بھی ممکن ہے کہ نوڈ Torii کے دوسرے API کے ذریعے RWA انسٹرکشنز اور کوئریز سپورٹ کرتا ہو، لیکن وہ JSON روٹس کا یہ اختیاری گروپ فراہم نہیں کر رہا۔

### گودام کی رسید رجسٹر کریں {#register-a-warehouse-receipt}

جب ایک کاروباری کارروائی کو ایک ہی دستخط شدہ ٹرانزیکشن بننا ہو تو ڈرافٹ استعمال کریں۔ کاروباری رسید کا نمبر `primary_reference` میں جاتا ہے؛ لیجر کی آئی ڈی ٹرانزیکشن کمٹ ہونے کے بعد تیار ہوتی ہے۔

```python
draft = new_draft(alice)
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

submit_draft(draft, alice_pair)
```

ٹرانزیکشن کمٹ ہونے کے بعد تیار کردہ RWA آئی ڈی معلوم کرنے کے لیے ان لاٹس کی فہرست حاصل کریں جن کا مالک یہ اکاؤنٹ ہے:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

جن نوڈز پر ایکسپلورر روٹس فعال ہوں، وہ کاروباری حوالہ بھی واپس کر سکتے ہیں:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### معائنے کی تصدیق اور فیس کی تقسیم {#verify-an-inspection-and-split-fees}

نئی رسید اور ایسا نوڈ استعمال کریں جس پر ایکسپلورر فعال ہو۔ ایک ہی لین دین میں Alice `ROSE_ASSET` کی دو اکائیاں تخلیق کار کو اور ایک ثالث کو دیتی ہے، پھر کھیپ کی تمام 100 اکائیاں Bob کو منتقل کرتی ہے۔ نیٹ ورک فیس کے لیے رقم الگ رکھیں۔

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

یہ مثال معائنہ کار کا کردار ادا کرتی ہے۔ اصل ترسیل میں رپورٹ اور دستخط شدہ بیان چین سے باہر رکھیں اور معائنہ کار کی عوامی کلید الگ ذریعے سے حاصل کریں۔ کلائنٹ دستخط کی تصدیق کرتا ہے۔ کھاتے میں بیان کا ہیش محفوظ ہوتا ہے۔

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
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

### عارضی روک کے ساتھ منتقل کریں {#transfer-with-a-temporary-hold}

چین کی واپس کردہ تیار شدہ RWA آئی ڈی استعمال کریں۔ اس مثال میں فرض کیا گیا ہے کہ `alice` مالک ہے اور `hold_enabled` کے ساتھ کنٹرولر کے طور پر بھی کنفیگر ہے۔

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

آف چین عمل کامیاب ہونے کے بعد `ReleaseRwa` جمع کرائیں:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### کنٹرولز اور آڈٹ میٹا ڈیٹا شامل کریں {#add-controls-and-audit-metadata}

کنٹرولز اور میٹا ڈیٹا الگ چیزیں ہیں۔ کنٹرولز کو کنٹرولر کی پالیسی کے لیے استعمال کریں، اور میٹا ڈیٹا کو ان حقائق کے لیے جو ایپلیکیشنز یا آڈیٹرز کو دکھانے ہوں:

```python
draft = new_draft(alice)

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

submit_draft(draft, alice_pair)
```

### مقدار ریڈیم کریں یا ختم کریں {#redeem-or-retire-quantity}

جب نمائندگی کیا گیا آف چین اثاثہ حوالے، استعمال یا ختم کر دیا جائے، یا کسی اور طرح گردش سے نکل جائے، تو `RedeemRwa` جمع کرائیں۔ یہ جمع کرائی گئی مقدار کو لاٹ سے مستقل طور پر گھٹا دیتی ہے۔ لاٹ میں `redeem_enabled` ہونا لازم ہے۔ دستخط کنندہ کا مالک یا کنٹرولر ہونا لازم ہے۔

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### ضوابط کی تعمیل کے جائزے کے دوران منجمد کریں {#freeze-during-compliance-review}

جب آف چین جائزے کے دوران مالک کے عام آپریشنز روکنے ضروری ہوں تو `FreezeRwa` جمع کرائیں۔ دستخط کنندہ کا کنٹرولر ہونا لازم ہے۔ لاٹ میں `freeze_enabled` ہونا لازم ہے۔

```python
draft = new_draft(alice)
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

submit_draft(draft, alice_pair)
```

جائزہ کامیاب ہونے کے بعد `UnfreezeRwa` جمع کرائیں:

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### قابلِ وصول انوائس {#invoice-receivable}

انوائس کو RWA لاٹ کی صورت میں ظاہر کرنے کے لیے انوائس نمبر `primary_reference` اور میٹا ڈیٹا میں محفوظ کریں۔ رجسٹریشن کے بعد منتقلی اور ریڈیمپشن کے لیے تیار کردہ آئی ڈی استعمال کریں۔

```python
draft = new_draft(alice)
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

submit_draft(draft, alice_pair)
```

جب واجب الوصول رقم پر فنانسنگ لی جائے یا وہ ادا ہو جائے تو انوائس لاٹ کی تیار کردہ آئی ڈی استعمال کریں:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

آف چین تصفیے کے بعد نمائندگی کی گئی مقدار ریڈیم کریں:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### کاربن کریڈٹ ریٹائر کرنا {#carbon-credit-retirement}

استعمال کیے گئے کاربن کریڈٹس کو گردش سے نکالنے کے لیے `RedeemRwa` جمع کرائیں۔ آف چین سرٹیفکیٹ یا رجسٹری کا ثبوت میٹا ڈیٹا میں محفوظ کریں:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### دو لاٹس ضم کریں {#merge-two-lots}

جب دو آف چین پوزیشنز یکجا کی جائیں تو لاٹس کو ضم کریں۔ پیرنٹ لاٹس کا ایک ہی ڈومین میں ہونا اور مقدار کی ایک ہی تصریح استعمال کرنا لازم ہے۔ چائلڈ لاٹ کی آئی ڈی رن ٹائم تیار کرتا ہے۔

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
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

submit_draft(draft, alice_pair)
```

Python ٹرانزیکشن کی مکمل مثال کے لیے [حقیقی دنیا کے اثاثے](/ur/guide/tutorials/python.md#real-world-assets) دیکھیں۔

## متعلقہ دستاویزات {#related-docs}

- [اثاثے](/ur/blockchain/assets.md)
- [میٹا ڈیٹا](/ur/blockchain/metadata.md)
- [Iroha کی خصوصی انسٹرکشنز](/ur/blockchain/instructions.md)
- [کوئریز](/ur/reference/queries.md#assets-nfts-and-rwas)
- [Torii اینڈ پوائنٹس](/ur/reference/torii-endpoints.md#app-and-sora-route-families)
