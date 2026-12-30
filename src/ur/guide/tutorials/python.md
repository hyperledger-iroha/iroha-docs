---
translation_locale: ur
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[منتقلی چلائیں](/ur/guide/tutorials/index.md#run-the-transfer)

`iroha-python` Python SDK ہے۔ اسے لیجر کی حالت پڑھنے، ٹرانزیکشنز بنانے اور ان پر دستخط کرنے، حتمیت کا انتظار کرنے اور ایونٹس اسٹریم کرنے کے لیے استعمال کریں۔ اس کے لیے Python 3.10 یا بعد کا ورژن درکار ہے۔ اسے اسی سورس ریویژن سے بلڈ کریں جو نوڈ کا ہے، تاکہ دونوں ایک ہی ترسیلی فارمیٹ استعمال کریں۔

[فوری آغاز](#quickstart) مقامی نیٹ ورک پر چلتا ہے۔ بعد کی مثالوں کا ہدف `https://taira.sora.org` پر عوامی Taira ہے۔ ممکن ہے کہ کوئی روٹ صرف پڑھنے والا ہو اور پھر بھی اسے اکاؤنٹ کا کینونیکل دستخط یا عین اسی نیٹ ورک کے آپریٹر کا دستخط درکار ہو؛ ایسی مثالیں الگ سے نشان زد ہیں۔ تبدیلی کرنے والی مثالیں ٹرانزیکشن کے سانچے ہیں، اور جمع کرانے سے پہلے انہیں Taira کا حقیقی مجاز اکاؤنٹ، نجی کلید، فیس کی ادائیگی کا ٹائپ شدہ انٹینٹ، کافی ٹیسٹ نیٹ XOR، اور ہدف روٹ کی مطلوبہ توثیق درکار ہے۔

مثالیں اس ترتیب سے استعمال کریں:

| مرحلہ | عوامی Taira پر چلائیں؟ | آپ کو کیا درکار ہے |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| گمنام ریڈ کالز | ہاں | SDK کی انسٹال شدہ ویلز اور نیٹ ورک تک رسائی |
| اکاؤنٹ یا آپریٹر کی تصدیق والی ریڈز | صرف آپ کی اپنی قبول شدہ شناخت کے ساتھ | Taira کا عین `NetworkId` اور متعلقہ اکاؤنٹ یا آپریٹر کلید |
| مقامی دستخط اور انسٹرکشن بلڈرز | `submit()` تک نیٹ ورک کی کوئی کال نہیں | نیٹو ایکسٹینشن اور آپ کا کلیدی مواد |
| تبدیلی کرنے والی ٹرانزیکشنز اور سروس کالز | صرف آپ کے اپنے رقم والے اکاؤنٹ کے ساتھ | مجاز اکاؤنٹ، نجی کلید، Taira کا عین `NetworkId`، فیس کا ٹائپ شدہ انٹینٹ، فیس کے اثاثے کا بیلنس، اور روٹس کے ٹوکنز |
| Connect کے فریم کوڈیکس، کرپٹوگرافی اور GPU کے معاون فنکشنز | صرف مقامی | نیٹو ایکسٹینشن؛ GPU کے معاون فنکشنز کے لیے CUDA کی صلاحیت والا بیک اینڈ بھی درکار ہے |

## انسٹال کریں {#install}

دونوں ویلز Iroha ریپوزٹری کی روٹ ڈائریکٹری سے، اسی ریویژن پر بلڈ کریں جو آپ کا نوڈ چلاتا ہے۔ نیٹو ویل کے لیے پن شدہ Rust ٹول چین درکار ہے:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r python/iroha_python/requirements-ci.lock
cd python/iroha_native
IROHA_PYTHON_SKIP_RUNTIME_LINK=1 maturin build --release --out ../../dist/python-native
cd ../..
python -m pip install --no-build-isolation python/norito_py python/iroha_torii_client
python -m pip wheel --no-build-isolation --no-deps python/iroha_python -w dist/python-sdk
python -m pip install dist/python-native/*.whl dist/python-sdk/*.whl
```

WebSockets پر اسٹریمنگ کے لیے `websocket-client` پیکج بھی درکار ہے، جسے `ws` ایکسٹرا انسٹال کرتا ہے۔ تصدیق کریں کہ نیٹو ایکسپورٹس لوڈ ہوتے ہیں:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

اکاؤنٹ کنسٹرکٹرز، I105 کے عین پارسرز، انسٹرکشن بلڈرز، دستخط، کرپٹوگرافی، SoraFS کے نیٹو معاون فنکشنز، GPU کے معاون فنکشنز اور Connect کے فریم کوڈیکس کے لیے نیٹو ویل درکار ہے۔ اکاؤنٹ کی جانچ اس ریلیز کا ہر کلیدی الگورتھم اور مکمل وزنی ملٹی سگ پالیسیاں قبول کرتی ہے؛ یہ آگے پیچھے کی خالی جگہ اور غلط ساخت والی کلیدیں رد کر دیتی ہے۔ نیٹو جانچ موجود نہ ہو تو واضح خرابی آتی ہے۔ الگ پیکج `iroha-torii-client` نیٹو ویل کے بغیر گمنام HTTP درخواستیں بھیج سکتا ہے، مگر اس کے اکاؤنٹ آپریشنز کو پھر بھی اس کی ضرورت ہوتی ہے۔

## فوری آغاز {#quickstart}

یہ پروگرام [مقامی نیٹ ورک تیار کریں](/ur/guide/tutorials/index.md#prepare-a-local-network) کے متغیرات استعمال کرتا ہے۔

### جڑیں {#connect}

```python
import os

from iroha_python import (
    Ed25519KeyPair,
    F,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
    create_torii_client,
)

CHAIN_DISCRIMINANT = 753

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
pair = Ed25519KeyPair.from_private_key_hex(os.environ["IROHA_PRIVATE_KEY_HEX"])
account_id = pair.account_id(discriminant=CHAIN_DISCRIMINANT)

client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    canonical_request_auth=ToriiCanonicalRequestAuth(
        network_id=network_id.literal,
        account_id=account_id,
        signer=pair.sign,
        public_key=pair.public_key,
    ),
    chain_discriminant=CHAIN_DISCRIMINANT,
)
```

`chain_discriminant` وہ نمبر ہے جو اکاؤنٹ آئی ڈیز میں ایڈریس پریفکس کے طور پر ہوتا ہے۔ تیار کردہ مقامی نیٹ ورک پر یہ 753 اور Taira پر 369 ہے۔

### پڑھیں {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### جمع کرائیں اور تصدیق کریں {#submit-and-confirm}

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=network_id,
        authority=account_id,
        fee_payment=authority_fee_payment(
            charge_limits=[{"kind": "nexus", "asset_definition_id": definition, "max_amount": "1"}]
        ),
        chain_discriminant=CHAIN_DISCRIMINANT,
    )
)
draft.transfer_asset_quantity(
    f"{definition}#{account_id}", "1", os.environ["IROHA_RECIPIENT"]
)

envelope = draft.sign(pair.private_key)
tx_hash = envelope.hash_hex()
print("submitting", tx_hash)

final = client.submit_transaction_envelope_and_wait(envelope, timeout=60)
print("applied in block", final["status"]["block_height"])
```

`quote_and_sign` کے لیے HTTPS ضروری ہے۔ اس مقامی HTTP نیٹ ورک پر `charge_limits` فیس کی زیادہ سے زیادہ حد 1 XOR مقرر کرتا ہے۔ اس حد کے ساتھ لین دین پر دستخط کرنے کے لیے Ed25519 کی نجی کلید کے ساتھ `draft.sign` استعمال کریں۔

`submit_transaction_envelope_and_wait` اس وقت واپس آتا ہے جب ٹرانزیکشن `Applied` ہو جائے۔ جمع کرانے سے پہلے ہیش محفوظ کریں۔ اگر کنکشن ٹوٹ جائے یا انتظار کا وقت ختم ہو جائے تو نئی ٹرانزیکشن بھیجنے کے بجائے اسٹیٹس دوبارہ پڑھیں:

```python
print(client.get_transaction_status(tx_hash))
```

### ایونٹس اسٹریم کریں {#stream-events}

::: warning
اسٹریم صرف لائیو ہوتی ہے۔ یہ اپنے کھلنے سے پہلے کے ایونٹس نہیں بھیجتی، اس لیے جمع کرانے سے پہلے اسے کسی دوسرے تھریڈ میں کھولیں۔
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### خرابیوں سے نمٹیں {#handle-errors}

| ایکسیپشن | مطلب |
| --- | --- |
| `ToriiError` | Torii نے درخواست رد کر دی۔ `status`، `code`، `message` اور `reject_code` پڑھیں۔ |
| `ToriiQueryError`, `ListQueryError` | مجموعے کی کوئری غلط ہے۔ |
| `TransactionStatusError` | ٹرانزیکشن رد ہو گئی یا اس کی میعاد ختم ہو گئی۔ `hash_hex` اور `status` پڑھیں۔ |
| `SseStreamError` | ایونٹ اسٹریم خرابی کے ساتھ ختم ہوئی۔ `code` اور `dropped_messages` پڑھیں۔ |

دستخط شدہ ٹرانزیکشن بھیجے جانے کے بعد آنے والی خرابی میں `signed_transaction_hash_hex` ایٹریبیوٹ ہوتا ہے۔ نتیجہ معلوم کرنے کے لیے اسے استعمال کریں۔

## مشترکہ سیٹ اپ {#shared-setup}

تبدیلی کرنے والے ٹیمپلیٹس کے لیے یہ سیٹ اپ استعمال کریں۔ جمع کرانے سے پہلے ہر پلیس ہولڈر کی جگہ اپنی ڈیپلائمنٹ کا Taira مجاز اکاؤنٹ، نجی کلید، ٹوکن، اور اثاثے اور اکاؤنٹ کی آئی ڈیز لکھیں۔

`authority` وہ اکاؤنٹ ہے جو ٹرانزیکشن پر دستخط کرتا ہے، اور `private_key` کو اس سے مطابقت رکھنی چاہیے۔ مثالیں اکاؤنٹ آئی ڈی کلید سے اخذ کرتی ہیں۔ ٹرانزیکشنز Taira کے عین `NetworkId` سے منسلک ہوتی ہیں، جو جینیسس سے اخذ ہوتا ہے؛ چین کا UUID ڈیپلائمنٹ کا لیبل ہے، ٹرانزیکشن کی شناخت نہیں۔ فیس ایپلیکیشن کے میٹا ڈیٹا سے الگ، ادائیگی کا ٹائپ شدہ انٹینٹ اور عین موجودہ تخمینہ استعمال کرتی ہے۔ نیچے کی عارضی قدریں جان بوجھ کر غلط رکھی گئی ہیں تاکہ وہ غلطی سے جمع نہ ہو جائیں۔

Taira کے ری سیٹ ہونے سے نیٹ ورک آئی ڈی بدل جاتی ہے۔ اپنی قدر کا موازنہ نیٹ ورک کی بتائی ہوئی قدر اور آپریٹر کے اعلان دونوں سے کریں:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

```python
from iroha_python import (
    Ed25519KeyPair,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiClient,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

TORII_URL = "https://taira.sora.org"
# The network_id that the command above prints. It starts with "hash:".
TAIRA_NETWORK_ID = NetworkId.parse("<TAIRA_NETWORK_ID>")
TAIRA_DISCRIMINANT = 369
AUTH_TOKEN = None

# Replace these placeholders with the real signing keys for your accounts.
alice_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<alice-private-key-hex>"))
bob_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<bob-private-key-hex>"))

# The authority string must identify the same account as the private key.
alice = alice_pair.account_id(discriminant=TAIRA_DISCRIMINANT)
bob = bob_pair.account_id(discriminant=TAIRA_DISCRIMINANT)

canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=alice,
    signer=alice_pair.sign,
    public_key=alice_pair.public_key,
)

# An asset definition ID is a Base58 string. A balance adds the owner's account.
ROSE_DEFINITION = "<rose-asset-definition-id>"
ROSE_ASSET = f"{ROSE_DEFINITION}#{alice}"
WONDERLAND = "wonderland.universal"
BADGE_NFT = f"badge${WONDERLAND}"

APP_METADATA = {"source": "python-docs"}
# Torii replaces the empty maxima with an exact, validated live fee quote before
# anything is signed. The payer remains the transaction authority.
BASE_FEE_PAYMENT = authority_fee_payment(charge_limits=[])

client = ToriiClient(
    TORII_URL,
    local_signing_context=LocalSigningContext(TAIRA_NETWORK_ID),
    canonical_request_auth=canonical_auth,
    auth_token=AUTH_TOKEN,
    chain_discriminant=TAIRA_DISCRIMINANT,
)


def submit(*instructions):
    draft = TransactionDraft(
        TransactionConfig(
            network_id=TAIRA_NETWORK_ID,
            authority=alice,
            fee_payment=BASE_FEE_PAYMENT,
            chain_discriminant=TAIRA_DISCRIMINANT,
            metadata=APP_METADATA,
        )
    )
    draft.extend_instructions(instructions)

    # Freeze one payload, obtain its exact fee limits, and sign that same payload.
    envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
    status = client.submit_transaction_envelope_and_wait(envelope)
    return envelope, fee_quote, status
```

`Instruction.*` کالز صرف انسٹرکشن کے پے لوڈز بناتی ہیں۔ `submit()` وہ مقام ہے جہاں SDK فیس کا موجودہ تخمینہ حاصل کرتا ہے، عین اسی پے لوڈ پر دستخط کرتا ہے جس کا تخمینہ لیا گیا، اسے Torii کو بھیجتا ہے، اور اسٹیٹس کا انتظار کرتا ہے۔

## فیس اور گیس {#fees-and-gas}

تحریری ٹرانزیکشنز کے لیے ٹائپ شدہ `FeePaymentIntent` اور فیس کے اثاثے کا کافی بیلنس درکار ہے۔ Taira پر عوامی فاسیٹ ٹیسٹ نیٹ XOR فراہم کرتا ہے۔ Python SDK مقررہ غیر دستخط شدہ پے لوڈ فیس کے عین تخمینے کے لیے Torii کو بھیجتا ہے، تصدیق کرتا ہے کہ تخمینے میں ادائیگی کنندہ یا پے لوڈ نہیں بدلا گیا، اور تخمینہ شدہ انٹینٹ پر دستخط کرتا ہے۔ فیس کا انتخاب ٹرانزیکشن کے میٹا ڈیٹا میں نہ رکھیں۔

اوپر والا `submit()` معاون فنکشن مجاز اکاؤنٹ کی ادا کردہ فیس والے انٹینٹ سے شروع ہوتا ہے، جس کی چارج کی حدود جان بوجھ کر خالی رکھی گئی ہیں۔ `quote_and_sign()` دستخط سے پہلے انہیں موجودہ تخمینے سے بھرتا ہے:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=authority_fee_payment(charge_limits=[]),
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata={"source": "python-fee-example"},
    )
)
draft.add_instruction(
    Instruction.set_account_key_value(
        alice,
        "python_fee_example",
        "ready",
    )
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
status = client.submit_transaction_envelope_and_wait(envelope)

for limit in fee_quote["intent"]["value"]["charge_limits"]:
    print(limit["asset_definition_id"], limit["max_amount"])
```

تبدیلیاں بھیجنے سے پہلے یقینی بنائیں کہ مجاز اکاؤنٹ کے پاس فیس کا اثاثہ کافی مقدار میں ہے۔ اثاثے کی آئی ڈی ہر نیٹ ورک پر مختلف ہوتی ہے؛ Taira پر XOR یہ ہے:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

تصدیق کریں کہ موجودہ تخمینہ `FEE_ASSET_DEFINITION` میں فیس وصول کرتا ہے؛ ٹرانزیکشن اس اثاثے کو میٹا ڈیٹا کے ذریعے منتخب نہیں کرتی۔

ایپلیکیشن کا میٹا ڈیٹا اختیاری ہے اور فیس سے اس کا کوئی تعلق نہیں:

```python
APP_METADATA = {"source": "python-docs"}

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
```

اگر آپ فیس کا انٹینٹ چھوڑ دیں، کسی غیر متوقع اثاثے کا تخمینہ قبول کر لیں، تخمینے کے بعد پے لوڈ بدل دیں، یا ایسے اکاؤنٹ سے دستخط کریں جس میں رقم نہ ہو، تو ٹرانزیکشن جمع نہیں کرانی چاہیے۔

## Taira سے گمنام طور پر پڑھنا {#anonymous-taira-reads}

یہ کالز Taira کے وہ روٹس استعمال کرتی ہیں جن کی کیٹلاگ حد گمنام ریڈز کی اجازت دیتی ہے:

```python
public_client = create_torii_client("https://taira.sora.org", chain_discriminant=369)

# Use raw requests for endpoints that do not need a typed wrapper.
status = public_client.request_json("GET", "/status", expected_status=(200,))
parameters = public_client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Collections parse pages and records into dataclasses.
accounts = public_client.accounts.list(limit=1)
domains = public_client.domains.list(limit=1)
definitions = public_client.asset_definitions.list(limit=1, include_total=True)

# These calls inspect live node subsystems without mutating state.
time_now = public_client.get_time_now()

print(status["build"]["version"])
print(parameters["sumeragi"]["block_cadence_ms"])
print(len(accounts.items), len(domains.items), definitions.total)
print(time_now.now_ms)
```

صفحے میں `total` صرف اس وقت ہوتا ہے جب درخواست `include_total=True` سیٹ کرے۔

`/v1/time/status` اور ہر `/v1/sumeragi/*` آپریٹر اسنیپ شاٹ کے لیے عین نیٹ ورک سے منسلک آپریٹر دستخط درکار ہے، حالانکہ وہ حالت میں تبدیلی نہیں کرتے۔ نوڈ کے گمنام اسٹیٹس پے لوڈ کے لیے `request_json("GET", "/status")` استعمال کریں، اور اتفاقِ رائے یا نوڈ کی مقامی گھڑی کی تشخیص کے لیے نیچے دیا گیا آپریٹر سیٹ اپ۔ Connect سیشن کا اسٹیٹس پروٹوکول کا ایک الگ روٹ ہے اور اس کے لیے اسی سیشن کا انتظامی ٹوکن درکار ہے۔

## انسٹرکشن بلڈرز {#instruction-builders}

SDK عام ترین انسٹرکشن فیملیز کے لیے ٹائپ شدہ بلڈرز فراہم کرتا ہے۔ دوسری انسٹرکشنز CLI یا کسی اور SDK سے [امپورٹ](#json-escape-hatch) کی جا سکتی ہیں۔ نیچے کے کوڈ کے ٹکڑے لیجر کو بدلنے والی ٹرانزیکشنز کے سانچے ہیں۔ انہیں عوامی Taira ٹیسٹ نیٹ پر جمع نہیں کرایا گیا، کیونکہ اس کے لیے دستخط کرنے والا اکاؤنٹ درکار ہے۔

جہاں ٹائپ شدہ معاون فنکشنز موجود ہوں، انہیں ترجیح دیں: وہ Python قدروں کو معیاری شکل میں لاتے ہیں اور غلط ساخت پر جلد ناکام ہو جاتے ہیں۔ `Instruction.from_json` صرف اس وقت استعمال کریں جب آپ کو انسٹرکشن کی ایسی قسم درکار ہو جس کے لیے Python کا معاون فنکشن نہیں۔

| انسٹرکشن فیملی | Python میں فنکشنز |
| --- | --- |
| رجسٹر کرنا | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`؛ `register_domain` جینیسس اور ابتدائی سیٹ اپ کے ٹولز کے لیے مخصوص ہے |
| رجسٹریشن ختم کرنا | `unregister_trigger` |
| جاری کرنا/تلف کرنا | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| منتقلی | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| میٹا ڈیٹا اور کنٹرولز | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| اجازتیں | `grant_account_permission`, `revoke_account_permission` |
| RWA کا لائف سائیکل | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| ریپو/تصفیے کی توسیعات | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| اثاثوں کے بلٹ اِن لاکس | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`، اور کلائنٹ کے `*_and_wait` معاون فنکشنز |
| مشروط ایسکرو | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`، اور کلائنٹ کے `*_and_wait` معاون فنکشنز |
| کنٹریکٹ کالز | `TransactionDraft.add_contract_call` |
| کردار، NFT کی رجسٹریشن، پیرامیٹرز اور دوسری اقسام | انکوڈ شدہ انسٹرکشن کے ساتھ `Instruction.from_json` |

ایسکرو طرز کی مشروط ادائیگیوں کے لیے [اثاثوں کا بلٹ اِن ایسکرو](/ur/blockchain/escrow.md#python-asset-locks) دیکھیں۔ Python میں اثاثوں کے عام لاکس اور مشروط ایسکرو کے معاون فنکشنز موجود ہیں، لیکن مارکیٹ پلیس ایسکرو کے نہیں۔

### پہلے ڈومینز سیٹ اپ کریں، پھر اکاؤنٹس اور اثاثے رجسٹر کریں {#set-up-domains-then-register-accounts-and-assets}

عام ڈومین بنانے کا عمل عرفی ناموں کے ڈیکلیریٹو پلانر سے گزرتا ہے، تاکہ SNS لیز، مالک کی صلاحیتیں، تخمینے کا گارڈ اور ڈومین کی حالت ایک ساتھ جانچی جائیں۔ اپنے SDK یا آن بورڈنگ سروس سے خفیہ معلومات کے بغیر `AliasSetupPlanRequestV1` انٹینٹ بنائیں، پھر `iroha app alias setup plan` اور `iroha app alias setup apply` استعمال کریں۔ ڈیفالٹ ایگزیکیوٹر جینیسس کے بعد `Instruction.register_domain` کو رد کر دیتا ہے۔

ڈومین سیٹ اپ کا منصوبہ کمٹ ہونے کے بعد وہ آبجیکٹس رجسٹر کریں جو ڈومین کی ملکیت ہیں۔ Taira جیسے مشترکہ نیٹ ورک پر آپ کو دیا گیا ڈومین اور اکاؤنٹ نیم اسپیس استعمال کریں۔

```python
# The domain and its SNS lease already exist before this transaction.
submit(
    Instruction.register_account(bob, {"display_name": "Bob"}),
    Instruction.register_asset_definition(
        ROSE_DEFINITION,
        owning_domain=WONDERLAND,
        balance_scope_policy="Global",
        name="Rose",
        scale=2,
        mintable="Infinitely",
        metadata={"symbol": "ROS"},
    ),
)
```

نئی تعریف کا مالک ٹرانزیکشن کا مجاز اکاؤنٹ ہوتا ہے۔ `balance_scope_policy` کی قدر `Global` یا `DataspaceRestricted` ہوتی ہے۔ `mintable` ڈیٹا ماڈل کی قبول کردہ قدریں `Infinitely`، `Once`، `Not` یا `Limited(n)` لیتا ہے۔ اعشاری حد کے بغیر عددی اثاثے کے لیے `scale` شامل نہ کریں۔

### اثاثے جاری کریں، تلف کریں اور منتقل کریں {#mint-burn-and-transfer-assets}

یہ کالز موجودہ اثاثے کی آئی ڈی استعمال کرتی ہیں۔ پہلے اثاثے کی تعریف رجسٹر کریں، پھر اثاثے کے مالک اکاؤنٹ کے لیے مخصوص اثاثے کی آئی ڈی بنائیں: `<definition-id>#<account-id>`، اور اگر بیلنس ایک ہی ڈیٹا اسپیس تک محدود ہو تو اس کے بعد `#dataspace:<id>`۔

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### ملکیت منتقل کریں {#transfer-ownership}

ملکیت کی منتقلیاں بدل دیتی ہیں کہ ڈومین، اثاثے کی تعریف یا NFT کس کے کنٹرول میں ہے۔ موجودہ مالک کو ٹرانزیکشن کا مجاز اکاؤنٹ بنائیں۔

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### میٹا ڈیٹا سیٹ کریں اور ہٹائیں {#set-and-remove-metadata}

میٹا ڈیٹا کی قدریں JSON میں سیریلائز ہونے کے قابل ہونی چاہییں۔ جب آپ `TransactionDraft` استعمال کرتے ہیں تو `TransactionConfig` کا مجاز اکاؤنٹ ڈیفالٹ ہدف اکاؤنٹ بن جاتا ہے۔

```python
# Values are encoded as JSON metadata under the target account.
submit(
    Instruction.set_account_key_value(
        alice,
        "profile",
        {"display_name": "Alice", "tier": "operator"},
    )
)

# Removing the key deletes the metadata entry from the account.
submit(Instruction.remove_account_key_value(alice, "profile"))
```

ہائی لیول ڈرافٹ معاون فنکشن ڈیفالٹ طور پر ٹرانزیکشن کے مجاز اکاؤنٹ کو ہدف بناتا ہے:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
# With a draft, account metadata methods default to the draft authority.
draft.set_account_key_value("nickname", "Queen Alice")
draft.remove_account_key_value("nickname")
```

### حقیقی دنیا کے اثاثے {#real-world-assets}

ڈیفالٹ ایگزیکیوٹر RWA انسٹرکشنز رد کر دیتا ہے، اس لیے ان مثالوں کے لیے ایسا نیٹ ورک درکار ہے جس کا ایگزیکیوٹر انہیں قبول کرے۔ [حقیقی دنیا کے اثاثے](/ur/blockchain/rwas.md) دیکھیں۔

RWA کے معاون فنکشنز اثاثے کے مخصوص میٹا ڈیٹا، ماخذ اور کنٹرولر پالیسی کے لیے JSON میں سیریلائز ہونے کے قابل پے لوڈز استعمال کرتے ہیں۔ `register_rwa` میں `id` یا `owner` نہیں دیا جاتا: رن ٹائم `RwaId` بناتا ہے، اور ٹرانزیکشن کا مجاز اکاؤنٹ ابتدائی مالک بن جاتا ہے۔

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Register the lot in a domain. Store business identifiers in primary_reference
# or metadata, then query the generated RWA ID after the transaction commits.
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "commodity": "copper",
            "warehouse": "DXB-01",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": True,
            "redeem_enabled": True,
        },
    }
)
```

رجسٹریشن کی ٹرانزیکشن کمٹ ہونے کے بعد تیار کردہ آئی ڈی معلوم کرنے کے لیے `FindRwas`، `/v1/rwas`، RWA ایونٹ یا ایکسپلورر کے روٹس استعمال کریں:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

بعد کی کارروائیاں تیار کردہ `hash$domain` آئی ڈی استعمال کرتی ہیں:

```python
registered_rwa_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Transfer, hold, release, freeze, and redeem model the lot lifecycle.
draft.transfer_rwa(
    registered_rwa_id,
    quantity="10",
    destination=bob,
)
draft.hold_rwa(registered_rwa_id, quantity="5")
draft.release_rwa(registered_rwa_id, quantity="5")
draft.freeze_rwa(registered_rwa_id)
draft.unfreeze_rwa(registered_rwa_id)
draft.redeem_rwa(registered_rwa_id, quantity="1")

# RWA metadata and controls are separate from account metadata.
draft.set_rwa_key_value(registered_rwa_id, "auditor", "alice")
draft.remove_rwa_key_value(registered_rwa_id, "auditor")
draft.set_rwa_controls(
    registered_rwa_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)

# Merge consumes quantities from parent lots with the same domain and spec. The
# child lot gets a generated ID.
draft.merge_rwas(
    {
        "parents": [
            {"rwa": registered_rwa_id, "quantity": "40"},
            {
                "rwa": "fedcba9876543210fedcba9876543210"
                "fedcba9876543210fedcba9876543210$commodities.universal",
                "quantity": "60",
            },
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {"merge_reason": "same custodian and quality grade"},
    }
)

# Force transfer requires a configured controller and force_transfer_enabled.
draft.force_transfer_rwa(
    registered_rwa_id,
    quantity="1",
    destination=bob,
)
```

مکمل منتقلیاں موجودہ لاٹ پر `owned_by` بدل سکتی ہیں۔ جزوی منتقلیاں اور انضمام تیار کردہ چائلڈ لاٹس بناتے ہیں۔

### ٹرگرز {#triggers}

جب عمل درآمد کے لیے دیا گیا پروگرام انسٹرکشنز کا ایک اور سلسلہ ہو تو ٹرگر رجسٹریشن کے معاون فنکشنز استعمال کریں:

```python
# The trigger executable is just another instruction payload.
reward = Instruction.mint_asset_quantity(ROSE_ASSET, "1")

# Time triggers run on a schedule once registered.
register_hourly = Instruction.register_time_trigger(
    "hourly_reward",
    alice,
    [reward],
    start_ms=1_800_000_000_000,
    period_ms=3_600_000,
    repeats=24,
    metadata={"purpose": "docs"},
)
submit(register_hourly)

# Precommit triggers run during the transaction pipeline.
register_precommit = Instruction.register_precommit_trigger(
    "precommit_reward",
    alice,
    [reward],
    repeats=10,
    metadata={"purpose": "pipeline test"},
)
submit(register_precommit)

# Repetition changes and removal are also transactions.
submit(Instruction.mint_trigger_repetitions("hourly_reward", 5))
submit(Instruction.burn_trigger_repetitions("hourly_reward", 1))
submit(Instruction.unregister_trigger("hourly_reward"))
```

`Instruction.execute_trigger(trigger_id, args=...)` صرف کال سے چلنے والا ٹرگر چلاتا ہے۔ وقت اور پری کمٹ والے ٹرگرز کے لیے لیجر اسے رد کر دیتا ہے۔ Python میں کال سے چلنے والا ٹرگر رجسٹر کرنے کا کوئی معاون فنکشن نہیں، اس لیے اسے CLI سے رجسٹر کریں، جیسا کہ [ٹرگرز کی عملی مثال](/ur/cookbook/triggers.md) میں دکھایا گیا ہے۔

Torii میں رجسٹر شدہ ٹرگرز کی فہرست دینے والا کوئی روٹ نہیں۔ نوڈ آپریٹر [آپریٹر کلائنٹ](#governance-runtime-and-admin-surfaces) کے ذریعے مکمل ہو چکے رنز کا تاریخچہ پڑھ سکتا ہے:

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

`outcome` کی قدر `Success` یا `Failure` ہوتی ہے۔ رجسٹر شدہ ٹرگرز کی کوئری کے لیے CLI یا Rust SDK استعمال کریں۔

### ریپو اور تصفیے کی انسٹرکشنز {#repo-and-settlement-instructions}

ریپو اور دو طرفہ تصفیے کے معاون فنکشنز Norito پے لوڈز ہاتھ سے بنائے بغیر متعلقہ شعبے کی مخصوص انسٹرکشنز شامل کرتے ہیں:

```python
from iroha_python import (
    RepoCashLeg,
    RepoCollateralLeg,
    RepoGovernance,
    SettlementAtomicity,
    SettlementExecutionOrder,
    SettlementLeg,
    SettlementPlan,
)

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # Keep repo and settlement examples bounded by a short TTL.
    ttl_ms=120_000,
    metadata=APP_METADATA,
)
draft = TransactionDraft(config)

CASH = "<cash-asset-definition-id>"
BOND = "<bond-asset-definition-id>"

# Each repo leg describes one side of the financing agreement.
cash = RepoCashLeg(asset_definition_id=CASH, quantity="1000")
collateral = RepoCollateralLeg(
    asset_definition_id=BOND,
    quantity="1050",
    metadata={"isin": "ABC123"},
)
governance = RepoGovernance(
    haircut_bps=1500,
    margin_frequency_secs=86_400,
    allow_early_repayment=True,
)

# Domain-specific draft methods append the corresponding instructions.
draft.repo_initiate(
    agreement_id="daily_repo",
    initiator=alice,
    counterparty=bob,
    cash_leg=cash,
    collateral_leg=collateral,
    rate_bps=250,
    maturity_timestamp_ms=1_900_000_000_000,
    governance=governance,
)

# Later transactions refer to the agreement by its ID. Unwind uses the immutable
# counterparties, legs, and maturity stored on-chain:
#   Instruction.repo_margin_call("daily_repo")
#   Instruction.repo_unwind("daily_repo")

# DVP/PVP settlement plans encode ordering and atomicity for both legs.
delivery = SettlementLeg(
    asset_definition_id=BOND,
    quantity="10",
    from_account=alice,
    to_account=bob,
    metadata={"isin": "ABC123"},
)
payment = SettlementLeg(
    asset_definition_id=CASH,
    quantity="1000",
    from_account=bob,
    to_account=alice,
)
plan = SettlementPlan(
    order=SettlementExecutionOrder.PAYMENT_THEN_DELIVERY,
    atomicity=SettlementAtomicity.ALL_OR_NOTHING,
)

draft.settlement_dvp(
    settlement_id=f"trade_dvp${alice}",
    delivery_leg=delivery,
    payment_leg=payment,
    plan=plan,
    metadata={"desk": "rates"},
)
draft.settlement_pvp(
    settlement_id=f"trade_pvp${bob}",
    primary_leg=payment,
    counter_leg=delivery,
)

envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

تصفیے کی آئی ڈی `<reference>$<account>` ہوتی ہے، جس میں اکاؤنٹ ان میں سے ایک ہوتا ہے جن سے تصفیہ رقم کاٹتا ہے۔ جمع کرانے سے پہلے ہر اس دوسرے اکاؤنٹ کو جس سے رقم کٹنی ہے، عین انہی شرائط کے لیے مجاز اکاؤنٹ کو `CanExecuteSettlement` اجازت دینی ہوگی۔

### JSON کا متبادل راستہ {#json-escape-hatch}

جب Python کا معاون فنکشن دستیاب نہ ہو تو انسٹرکشن کسی اور ٹول سے بنا کر امپورٹ کریں۔ `Instruction.from_json` وہ انکوڈ شدہ شکل قبول کرتا ہے جو CLI `--emit-instructions` کے ساتھ دکھاتا ہے: ایک JSON اسٹرنگ جس میں انکوڈ شدہ انسٹرکشن کا Base64 ہوتا ہے۔ یہ `Grant`، `Register` یا `SetParameter` کے لیے ہاتھ سے لکھا ہوا JSON آبجیکٹ قبول نہیں کرتا۔

```python
import json
import subprocess

# Any `iroha` command that builds instructions works here.
command = ["iroha", "--emit-instructions", "<ledger-command>", "<arguments>"]
output = subprocess.run(command, check=True, capture_output=True, text=True)

instructions = [
    Instruction.from_json(json.dumps(item), chain_discriminant=TAIRA_DISCRIMINANT)
    for item in json.loads(output.stdout)
]
submit(*instructions)
```

`Instruction.from_norito_bytes` یہی انکوڈ شدہ انسٹرکشن بائٹس کی شکل میں قبول کرتا ہے۔ انسٹرکشنز صرف ایسے ٹول سے امپورٹ کریں جس پر آپ کو بھروسا ہو: انکوڈ شدہ شکل یہ نہیں دکھاتی کہ وہ کیا کرتی ہے۔

ٹرانزیکشن کی سطح پر ٹائپ شدہ ڈرافٹ کا طریقہ برقرار رکھیں: یہ عین `NetworkId`، فیس کی ادائیگی کا انٹینٹ، اور دستخط سے پہلے تخمینہ لینے کا اصول محفوظ رکھتا ہے۔ `TransactionBuilder` کے براہِ راست استعمال کے لیے بھی یہی قدریں اور موجودہ تخمینے کی واضح جانچ درکار ہے، اس لیے یہ ایپلیکیشن کوڈ کے لیے مختصر راستہ نہیں۔

تیار کردہ یا غیر شفاف انسٹرکشنز کو آزمائشی ڈیٹا کے طور پر محفوظ کرنے سے پہلے JSON میں بدل کر واپس لائیں:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## ٹرانزیکشن کے ورک فلوز {#transaction-workflows}

ایسی ایپلیکیشنز کے لیے `TransactionDraft` استعمال کریں جو دستخط سے پہلے کئی انسٹرکشنز بناتی ہیں۔ ڈرافٹ `ttl_ms`، `nonce` اور میٹا ڈیٹا جیسی ٹرانزیکشن کی سطح کی سیٹنگز ایک جگہ رکھنے دیتا ہے، اور پھر آپ ایک ہی بار دستخط کرتے ہیں:

```python
config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # TTL and nonce are transaction-level properties shared by all instructions.
    ttl_ms=120_000,
    nonce=1,
    metadata=APP_METADATA,
)

draft = TransactionDraft(config)
# Draft methods append instructions but do not submit anything yet. Domain
# setup is a separate alias-planner flow and has already committed here.
draft.register_account(bob, metadata={"role": "user"})
draft.register_asset_definition(
    ROSE_DEFINITION,
    owning_domain=WONDERLAND,
    balance_scope_policy="Global",
    name="Rose",
    scale=2,
    mintable="Infinitely",
)
draft.mint_asset_quantity(ROSE_ASSET, "100")
draft.transfer_asset_quantity(ROSE_ASSET, "25", bob)

# Quoting freezes the draft, validates exact fee limits, and signs that payload.
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
receipt = client.submit_transaction_envelope(envelope)
status = client.wait_for_transaction_status(envelope.hash_hex(), timeout=30)
print(receipt, status)
```

جائزے، آڈٹ یا والیٹ کو منتقل کرنے کے لیے ڈیٹرمنسٹک مینی فیسٹ ایکسپورٹ کریں:

```python
import json
from pathlib import Path

# Manifests are review artifacts; they are not submitted by themselves.
manifest = draft.to_manifest_dict(include_creation_time=True)
print(json.dumps(manifest, indent=2))

Path("transaction_manifest.json").write_text(
    draft.to_manifest_json(indent=2, include_creation_time=True),
    encoding="utf-8",
)
```

جب ہدف لین تقاضا کرے تو دستخط سے پہلے لین کی رازداری کا ثبوت منسلک کریں:

```python
# Attach the proof before signing so it is covered by the transaction hash.
draft.add_lane_privacy_merkle_proof(
    commitment_id=7,
    leaf=bytes.fromhex("aa" * 32),
    leaf_index=3,
    audit_path=[bytes.fromhex("bb" * 32), bytes.fromhex("cc" * 32)],
    proof_backend="halo2/ipa",
    proof_bytes=b"...proof bytes...",
    verifying_key_name="lane_privacy_vk",
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
```

## کوئریز {#queries}

مجموعے خام JSON ڈکشنریز کے بجائے ڈیٹا کلاسیں واپس کرتے ہیں۔ ہر ایک میں یہی میتھڈز ہوتے ہیں:

| میتھڈ | نتیجہ |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | ایک صفحہ، `items` اور `next_cursor` کے ساتھ |
| `iter(...)` | ہر مطابقت رکھنے والی سطر، صفحہ بہ صفحہ |
| `rows(select=, aggregate=, ...)` | منتخب یا مجموعی فیلڈز والے JSON آبجیکٹس کا ایک صفحہ |
| `count(filter)` | مطابقت رکھنے والی سطروں کی تعداد |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

کلائنٹ میں یہ مجموعے ہیں: `accounts`، `domains`، `asset_definitions`، `nfts`، `rwas`، `transactions`، `repo_agreements`، `subscription_plans`، `subscriptions`، `contract_activity` اور `contract_events`۔ تاریخچے کے مجموعوں، جیسے `transactions`، کی ترتیب تازہ ترین سے قدیم ترین تک مقرر ہوتی ہے، اور وہ `sort` اور `include_total` کو رد کر دیتے ہیں۔

جب Torii کے کسی اینڈ پوائنٹ کا ٹائپ شدہ ریپر موجود نہ ہو تو درخواست کے عمومی معاون فنکشنز استعمال کریں:

```python
from urllib.request import Request, urlopen

# Read raw JSON from an endpoint that has no typed helper.
payload = client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Prometheus exposition is served at `/metrics` when telemetry is `extended`
# or `full`; it is text, not a `/v1` JSON resource.
request = Request(f"{TORII_URL}/metrics", headers={"Accept": "text/plain"})
with urlopen(request, timeout=5) as response:
    metrics = response.read().decode("utf-8")
```

ہر اکاؤنٹ کے اپنے مجموعے ہوتے ہیں۔ کینونیکل I105 اکاؤنٹ آئی ڈی دیں:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` ان اکاؤنٹس کی فہرست دیتا ہے جن کے پاس کوئی اثاثہ ہے۔

## ایونٹس {#events}

`stream_events` ہر ایونٹ کے لیے ایک ٹائپ شدہ ریکارڈ واپس کرتا ہے، جیسے `TransactionEvent`، `BlockEvent` یا `ProofVerifiedEvent`۔ دوسری قسمیں `GenericEvent` کی شکل میں آتی ہیں۔ جب آپ کو SSE ایونٹ کا نام، آئی ڈی، دوبارہ کوشش کا اشارہ اور خام پے لوڈ درکار ہو تو `with_metadata=True` دیں۔ کینونیکل `/v1/events/sse` فیڈ صرف لائیو ہے: یہ نہ ری پلے آئی ڈیز بھیجتی ہے نہ ری پلے لاگ محفوظ رکھتی ہے، اس لیے یہ معاون فنکشنز کرسر یا دوبارہ آغاز کا کوئی آرگیومنٹ نہیں دیتے۔ دوبارہ جڑنے سے نئی سبسکرپشن شروع ہوتی ہے اور درمیان میں خلا رہ سکتا ہے؛ جب لیجر کا مکمل تاریخچہ درکار ہو تو معلوم اونچائی سے `/v1/blocks/stream` استعمال کریں۔

فلٹر میں یہ فیلڈز استعمال ہو سکتے ہیں: `tx_status`، `tx_hash`، `tx_block_height`، `tx_lane_id`، `tx_dataspace_id`، `block_status`، `block_height`، `proof_backend`، `proof_call_hash` اور `proof_envelope_hash`۔ ٹرگر ایونٹس کے لیے کوئی فلٹر نہیں۔ یہ مثالیں لائیو ایونٹس کا انتظار کرتی ہیں، اس لیے انہیں ایسے نوڈ پر چلائیں جہاں اسٹریم آن اور فعال ہو۔

```python
from iroha_python import F, SseStreamError

# Narrow the stream to one proof backend.
try:
    for event in client.stream_events(
        filter=F.proof_backend == "halo2/ipa", with_metadata=True
    ):
        print(event.id, event.event, event.data)
        break
except SseStreamError as error:
    print(error.code, error.dropped_messages, error.replay_available)

for event in client.stream_events(filter=F.tx_status.in_("Approved", "Rejected")):
    print(event.hash, event.status, event.rejection_code)
    break

for event in client.stream_events(filter=F.block_status == "Committed"):
    print(event.status)
    break
```

## کلیدیں اور ایڈریسز {#keys-and-addresses}

SDK نیٹو ایکسٹینشن میں کمپائل کیے گئے ہر دستخطی الگورتھم کے لیے مقامی دستخط کے معاون فنکشنز فراہم کرتا ہے۔ یہ معاون فنکشنز Taira کو کال نہیں کرتے، لیکن ان کے لیے نیٹو ایکسٹینشن درکار ہے:

```python
from iroha_python import (
    ED25519_ALGORITHM,
    derive_confidential_keyset_from_hex,
    derive_keypair_from_seed,
    hash_blake2b_32,
    verify,
)
from iroha_python.address import AccountAddress

# Key derivation and signing are local; no network call is made here.
ed_pair = derive_keypair_from_seed(b"alice", ED25519_ALGORITHM)
signature = ed_pair.sign(b"payload")
assert verify(ED25519_ALGORITHM, ed_pair.public_key, b"payload", signature)

# The account ID is derived only from the controller key.
address = AccountAddress.from_account(
    public_key=ed_pair.public_key,
    algorithm=ED25519_ALGORITHM,
)
print(address.canonical_hex())
print(address.to_i105(0x02F1))

# Confidential key helpers derive local viewing/spending material.
confidential = derive_confidential_keyset_from_hex("01" * 32)
print(confidential.as_hex())
print(hash_blake2b_32(b"payload").hex())
```

`generate_keypair()`، `derive_keypair_from_seed()` اور `AccountAddress.from_account()` اس وقت تک ML-DSA-65 (`ml-dsa`) استعمال کرتے ہیں جب تک آپ کوئی اور الگورتھم نامزد نہ کریں۔ `draft.quote_and_sign()` اور `draft.sign()` صرف Ed25519 کلیدیں قبول کرتے ہیں۔

یہ دیکھنے کے لیے کہ آپ کی ویل کیا سپورٹ کرتی ہے، `supported_crypto_algorithms()` استعمال کریں۔ عمومی معاون فنکشنز الگورتھم کے کینونیکل لیبلز استعمال کرتے ہیں اور Ed25519، secp256k1، ML-DSA، GOST، BLS اور SM2 کے لیے کام کرتے ہیں، بشرطیکہ یہ الگورتھمز کمپائل کیے گئے ہوں:

```python
from iroha_python import (
    CryptoKeyPair,
    derive_keypair_from_seed,
    load_keypair,
    parse_private_key_multihash,
    parse_public_key_multihash,
    private_key_multihash,
    public_key_multihash,
    sign,
    supported_crypto_algorithms,
    verify,
)

message = b"iroha multi-algorithm signing"

# Iterate the algorithms compiled into the installed native extension.
for algorithm in supported_crypto_algorithms():
    keypair = derive_keypair_from_seed(f"docs:{algorithm}".encode(), algorithm)
    signature = keypair.sign(message)

    # Both the object method and the generic helper verify the same signature.
    assert keypair.verify(message, signature)
    assert verify(algorithm, keypair.public_key, message, signature)

    # Loading a private key should reconstruct the same public key.
    loaded = load_keypair(keypair.private_key, algorithm)
    assert loaded.public_key == keypair.public_key
    assert sign(algorithm, loaded.private_key, message) != b""

    # Prefixed multihashes carry the algorithm label with the key bytes.
    public_multihash = public_key_multihash(
        algorithm,
        keypair.public_key,
        prefixed=True,
    )
    private_multihash = private_key_multihash(
        algorithm,
        keypair.private_key,
        prefixed=True,
    )

    public_algorithm, public_key = parse_public_key_multihash(public_multihash)
    private_algorithm, private_key = parse_private_key_multihash(private_multihash)
    restored = CryptoKeyPair.from_private_key_multihash(private_multihash)

    # Round-trip checks catch mismatched algorithm labels or key encodings.
    assert public_algorithm == algorithm
    assert public_key == keypair.public_key
    assert private_algorithm == algorithm
    assert private_key == keypair.private_key
    assert restored == keypair
```

### چینی SM کرپٹوگرافی {#chinese-sm-cryptography}

Python SDK عمومی SM2 معاون فنکشنز اور SM2 کے مخصوص سہولت والے معاون فنکشنز، دونوں فراہم کرتا ہے۔ SM2 کا وہ امتیازی آئیڈینٹیفائر منتخب کرنے کے لیے نوڈ کی صلاحیتوں کا اعلان استعمال کریں جس کی ہدف نیٹ ورک توقع کرتا ہے:

```python
from iroha_python import (
    SM2_ALGORITHM,
    SM2_DEFAULT_DISTINGUISHED_ID,
    derive_keypair_from_seed,
    derive_sm2_keypair_from_seed,
    sign,
    sign_sm2,
    verify,
    verify_sm2,
)

capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Use the node's default SM2 distinguishing ID when the node advertises one.
distid = sm.sm2_distid_default if sm else SM2_DEFAULT_DISTINGUISHED_ID

# The SM2-specific helper accepts the distinguishing ID explicitly.
pair = derive_sm2_keypair_from_seed(bytes.fromhex("11" * 32), distid=distid)
message = b"iroha-sm2-example"
signature = pair.sign(message)

assert pair.verify(message, signature)
assert verify_sm2(pair.public_key, message, signature, distid=distid)
assert sign_sm2(pair.private_key, message, distid=distid) != b""

# The generic API works when you only need the canonical `sm2` label.
generic_pair = derive_keypair_from_seed(bytes.fromhex("22" * 32), SM2_ALGORITHM)
generic_signature = sign(SM2_ALGORITHM, generic_pair.private_key, message)
assert verify(SM2_ALGORITHM, generic_pair.public_key, message, generic_signature)

print(pair.public_key_sec1_hex)
print(pair.public_key_multihash)
```

`crypto.sm.enabled` بتاتا ہے کہ نوڈ اپنی موجودہ پالیسی میں SM خاندان کے الگورتھمز قبول کرتا ہے یا نہیں۔ اسی اعلان میں SM کی ہیش پالیسی اور ایکسلریشن کا اسٹیٹس بھی ہوتا ہے، جو یہ طے کرنے میں مفید ہے کہ SM2 کے مخصوص عمل فعال کیے جائیں یا نہیں:

```python
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

# `enabled` is the submit-time policy flag, not just local SDK support.
if capabilities.crypto and capabilities.crypto.sm.enabled:
    sm = capabilities.crypto.sm
    print(sm.default_hash)
    print(sm.allowed_signing)
    print(sm.acceleration.policy)
else:
    print("SM crypto is not enabled by this node")
```

ڈیپلائے کیے گئے نوڈ کے لیے صلاحیتوں کے تصدیق شدہ پے لوڈ کو مستند سمجھیں۔ SM2 سے دستخط شدہ ٹرانزیکشن اس وقت تک جمع نہ کرائیں جب تک `crypto.sm.enabled` کی قدر true نہ ہو اور اعلان کردہ دستخطی پالیسی اسے قبول نہ کرے۔

### GOST اور پوسٹ کوانٹم کلیدیں {#gost-and-post-quantum-keys}

GOST R 34.10-2012 کے پیرامیٹر سیٹس اور ML-DSA (`ml-dsa`) پوسٹ کوانٹم دستخطوں کے لیے عمومی کرپٹو API استعمال کریں۔ کلیدی جوڑے کا وہی آبجیکٹ دستخط، تصدیق اور ملٹی ہیش ایکسپورٹ سنبھالتا ہے:

```python
from iroha_python import (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
    ML_DSA_ALGORITHM,
    derive_keypair_from_seed,
    verify,
)
from iroha_python.address import AccountAddress

CHAIN_DISCRIMINANT = 0x02F1
message = b"iroha gost and post-quantum example"

GOST_ALGORITHMS = (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
)

# Derive and verify one local keypair for every GOST parameter set.
for crypto_algorithm in GOST_ALGORITHMS:
    keypair = derive_keypair_from_seed(
        f"docs:{crypto_algorithm}".encode(),
        crypto_algorithm,
    )
    signature = keypair.sign(message)

    assert verify(crypto_algorithm, keypair.public_key, message, signature)

    address = AccountAddress.from_account(
        public_key=keypair.public_key,
        algorithm=crypto_algorithm,
    )
    print(crypto_algorithm)
    print(address.canonical_hex())
    print(address.to_i105(CHAIN_DISCRIMINANT))
    print(keypair.prefixed_public_key_multihash)

# ML-DSA follows the same generic signing and address flow.
mldsa_keypair = derive_keypair_from_seed(b"docs:ml-dsa", ML_DSA_ALGORITHM)
mldsa_signature = mldsa_keypair.sign(message)
assert verify(ML_DSA_ALGORITHM, mldsa_keypair.public_key, message, mldsa_signature)
post_quantum_address = AccountAddress.from_account(
    public_key=mldsa_keypair.public_key,
    algorithm=ML_DSA_ALGORITHM,
)
print(post_quantum_address.canonical_hex())
print(post_quantum_address.to_i105(CHAIN_DISCRIMINANT))
print(mldsa_keypair.prefixed_public_key_multihash)
```

GOST اور پوسٹ کوانٹم کے عمل کو نوڈ کے صلاحیتوں کے تصدیق شدہ، ٹائپ شدہ اعلان سے مشروط کریں:

```python
capabilities = client.get_node_capabilities_typed(
    canonical_auth=canonical_auth,
)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Nodes advertise the signing algorithms they will accept for transactions.
allowed = set(sm.allowed_signing if sm else ())

# Local support is not enough; submit only when the node advertises support.
supports_gost = bool(allowed.intersection(GOST_ALGORITHMS))
supports_post_quantum = "ml-dsa" in allowed
supports_sm2 = "sm2" in allowed and bool(sm and sm.enabled)

print(supports_gost, supports_post_quantum, supports_sm2)
```

اگر نوڈ آپ کے مطلوبہ الگورتھم کا اعلان نہ کرے تو کلید کو صرف مقامی یا آف لائن کاموں کے لیے استعمال کریں۔ اس الگورتھم سے دستخط شدہ ٹرانزیکشنز اس نوڈ پر جمع نہ کرائیں۔

## کنفیگریشن کے مطابق کلائنٹ بنائیں {#config-aware-client-creation}

جب آپ کی ایپلیکیشن نوڈ کی سیٹنگز کسی فائل سے پڑھتی ہو لیکن پھر بھی ماحول یا ٹیسٹ کے لیے مخصوص اووررائیڈز درکار ہوں تو `resolve_torii_client_config` استعمال کریں:

```python
import json
from iroha_python import create_torii_client, resolve_torii_client_config

with open("iroha_config.json", "r", encoding="utf-8") as handle:
    raw_config = json.load(handle)

# Override only the fields that vary by environment.
resolved = resolve_torii_client_config(
    config=raw_config,
    overrides={"timeout_ms": 2_000, "max_retries": 5},
)

# Pass the resolved config into the same client constructor used elsewhere.
client = create_torii_client(
    raw_config.get("torii", {}).get("address", TORII_URL),
    resolved_config=resolved,
)
```

## سبسکرپشنز {#subscriptions}

سبسکرپشنز پڑھنے کے فنکشنز اور مسودہ بنانے والے بلڈرز اس مشترکہ Torii کلائنٹ سے آتے ہیں جسے `iroha_python.ToriiClient` استعمال کرتا ہے۔ ہر تبدیلی اکاؤنٹ کے ایسے کینونیکل دستخط سے قبول ہوتی ہے جو درخواست کی باڈی سے منسلک ہو، اور جواب میں بغیر دستخط کا مسودہ ملتا ہے۔ Torii نجی کلید کبھی قبول نہیں کرتا اور مسودہ آپ کی طرف سے جمع نہیں کراتا۔

```python
# A plan ID is an asset definition ID. A subscription ID is an NFT ID.
PLAN_ID = "<plan-asset-definition-id>"
SUBSCRIPTION_ID = "compute-001$subscriptions.universal"

# The plan defines billing cadence, retry policy, and usage pricing.
usage_plan = {
    "provider": alice,
    "billing": {
        "cadence": {
            "kind": "monthly_calendar",
            "detail": {"anchor_day": 1, "anchor_time_ms": 0},
        },
        "bill_for": {"period": "previous_period", "value": None},
        "retry_backoff_ms": 86_400_000,
        "max_failures": 3,
        "grace_ms": 604_800_000,
    },
    "pricing": {
        "kind": "usage",
        "detail": {
            "unit_price": "0.024",
            "unit_key": "compute_ms",
            "asset_definition": CASH,
        },
    },
}

# The provider authorizes preparation of a plan-registration draft.
plan_draft = client.create_subscription_plan(
    authority=alice,
    plan_id=PLAN_ID,
    plan=usage_plan,
    canonical_auth=canonical_auth,
)

bob_canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=bob,
    signer=bob_pair.sign,
    public_key=bob_pair.public_key,
)

# The subscriber authorizes preparation of a subscription-creation draft.
subscription_draft = client.create_subscription(
    authority=bob,
    subscription_id=SUBSCRIPTION_ID,
    plan_id=PLAN_ID,
    canonical_auth=bob_canonical_auth,
)

# Usage and charge-now operations also return unsigned transaction drafts.
usage_draft = client.record_subscription_usage(
    SUBSCRIPTION_ID,
    authority=alice,
    unit_key="compute_ms",
    delta="3600000",
    canonical_auth=canonical_auth,
)
charge_draft = client.charge_subscription_now(
    SUBSCRIPTION_ID,
    authority=alice,
    canonical_auth=canonical_auth,
)

# Plan and usage drafts carry a complete unsigned transaction.
for prepared in (plan_draft, usage_draft):
    assert prepared.submitted is False
    print(prepared.transaction_payload_b64, prepared.signing_message_b64)

# Creation and lifecycle drafts carry only the instructions.
for prepared in (subscription_draft, charge_draft):
    print(prepared.action, prepared.tx_instructions)
```

پلان یا استعمال کے مسودے کے لیے عین پے لوڈ اور دستخط کا پیغام متعلقہ اکاؤنٹ کے مقامی والیٹ کو دیں، وہاں مطلوبہ آپریشن کی تصدیق کریں، دستخط شدہ ٹرانزیکشن تیار کریں، اور اسے ٹرانزیکشن کی عام پائپ لائن سے جمع کرائیں۔ Python SDK جانچتا ہے کہ دستخط کا پیغام واپس آنے والے پے لوڈ کا کینونیکل ہیش ہے، مگر دستخط سے پہلے ٹرانزیکشن کو ڈیکوڈ اور منظور کرنا والیٹ ہی کی ذمہ داری ہے۔ Python SDK میں دوسرے مسودوں کی `tx_instructions` کو ٹرانزیکشن میں شامل کرنے کا کوئی معاون فنکشن نہیں۔

## Connect {#connect-1}

Connect URI مقامی طور پر بنائیں اور پارس کریں۔ Connect شناخت SID کو عین `NetworkId`، ایپ کی عوامی کلید اور نانس سے منسلک کرتی ہے:

```python
from iroha_python.connect import create_connect_session_preview, parse_connect_uri

# Generate consistent SID, key, nonce, and URI values as one bundle.
preview = create_connect_session_preview(
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
parsed = parse_connect_uri(preview.wallet_uri)

assert parsed.sid == preview.sid_base64url
assert parsed.network_id.literal == TAIRA_NETWORK_ID.literal
assert parsed.app_public_key == preview.app_key_pair.public_key
```

عین اسی پریویو کو صرف تب رجسٹر کریں جب ہدف نوڈ Connect فراہم کرتا ہو۔ سیشن بنانے پر چار بیئرر ٹوکنز واپس آتے ہیں، ہر ایک اپنے کردار کے لیے مخصوص۔ ہر سیشن کے اسٹیٹس روٹ کے لیے انتظامی ٹوکن درکار ہے؛ مجموعی اسٹیٹس آپریٹر روٹ ہے۔

```python
from iroha_python import (
    ConnectControlClose,
    ConnectControlOpen,
    ConnectDirection,
    ConnectFrame,
    ConnectPermissions,
    bootstrap_connect_preview_session,
    decode_connect_frame,
    encode_connect_frame,
)

bootstrap = bootstrap_connect_preview_session(
    client,
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
info = bootstrap.session
tokens = bootstrap.tokens
assert info is not None and tokens is not None

session_status = client.request_json(
    "GET",
    "/v1/connect/status",
    params={"sid": info.sid},
    headers={"Authorization": f"Bearer {tokens.management}"},
    expected_status=(200,),
)
print(info.app_uri, session_status)

# Control frames negotiate permissions before encrypted messages are sent.
frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=1,
    control=ConnectControlOpen(
        app_public_key=bootstrap.preview.app_key_pair.public_key,
        network_id=TAIRA_NETWORK_ID,
        permissions=ConnectPermissions(methods=["SIGN_REQUEST_TX"], events=[]),
    ),
)
payload = encode_connect_frame(frame)
assert decode_connect_frame(payload) == frame

# Closing the control channel is explicit and also travels as a frame.
close_frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=2,
    control=ConnectControlClose(
        role="App", code=4100, reason="finished", retryable=False
    ),
)
close_payload = encode_connect_frame(close_frame)
```

والیٹ `ConnectControlApprove` فریم سے جواب دیتا ہے، جس میں ML-KEM-768 سائفر ٹیکسٹ ہوتا ہے۔ پہلے والیٹ کے دستخط کی تصدیق کریں۔ پھر پیش منظر کی نجی کلید سے سیشن کی کلیدیں حاصل کریں، اور حالت رکھنے والے سیشن سے پیغامات انکرپٹ کریں:

```python
from iroha_python import (
    ConnectSession,
    ConnectSessionKeys,
    ConnectSignRequestRawPayload,
)
from iroha_python.connect import verify_connect_approval_signature


def open_session(bootstrap, approval):
    preview = bootstrap.preview
    if not verify_connect_approval_signature(
        network_id=preview.network_id,
        sid=preview.sid_bytes,
        app_public_key=preview.app_key_pair.public_key,
        nonce=preview.nonce,
        wallet_ciphertext=approval.wallet_ciphertext,
        account_id=approval.account_id,
        account_public_key=approval.account_public_key,
        permissions=approval.permissions,
        proof=approval.proof,
        relay_token=bootstrap.tokens.relay,
        algorithm=approval.algorithm,
        signature=approval.signature,
    ):
        raise ValueError("the wallet approval is not valid")

    keys = ConnectSessionKeys.decapsulate(
        private_key=preview.app_key_pair.private_key,
        wallet_ciphertext=approval.wallet_ciphertext,
        sid=preview.sid_bytes,
    )
    return ConnectSession(sid=preview.sid_bytes, keys=keys)


def request_signature(session, message: bytes):
    # Encrypt application payloads after the session is approved.
    encrypted = session.encrypt_app_to_wallet(
        ConnectSignRequestRawPayload(domain_tag="SIGN", payload=message)
    )
    # Keep the counters, so that a restarted app never reuses a sequence number.
    return encrypted, session.snapshot_state().to_dict()
```

## گورننس، رن ٹائم اور ایڈمن کے انٹرفیس {#governance-runtime-and-admin-surfaces}

گورننس کی ریڈز کے لیے اکاؤنٹ کی توثیقِ شناخت درکار ہے۔ [مشترکہ سیٹ اپ](#shared-setup) کے مجاز اکاؤنٹ اور کلیدی جوڑے کے ساتھ ہر معاون کال کو Taira کے جینیسس سے اخذ کردہ عین `NetworkId` سے منسلک کریں:

```python
# Governance reads return either current settings or typed not-found wrappers.
protected = client.get_protected_namespaces(canonical_auth=canonical_auth)
referendum = client.get_governance_referendum_typed(
    "ref-1", canonical_auth=canonical_auth
)
tally = client.get_governance_tally_typed("ref-1", canonical_auth=canonical_auth)
locks = client.get_governance_locks_typed("ref-1", canonical_auth=canonical_auth)
unlock_stats = client.get_governance_unlock_stats_typed(
    canonical_auth=canonical_auth
)

print(protected, referendum.found)
print(tally.approve, list(locks.locks), unlock_stats.expired_locks_now)

# Account-authenticated runtime reads use the same canonical request proof.
abi = client.get_runtime_abi_active_typed(canonical_auth=canonical_auth)
# The ABI hash itself is a public read.
abi_hash = client.get_runtime_abi_hash_typed()
runtime_metrics = client.get_runtime_metrics_typed(canonical_auth=canonical_auth)
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

print(abi, abi_hash, runtime_metrics)
print(capabilities.abi_version)
```

آپریٹر کی ریڈز کے لیے الگ کلائنٹ بنائیں۔ اجازت یافتہ فہرست میں شامل آپریٹر کلید چلنے کے وقت لوڈ کریں اور اسے Taira کے عین `NetworkId` سے منسلک کریں؛ بیئرر ٹوکنز اور `x-api-token` اس دستخط کا متبادل نہیں:

```python
import os

from iroha_python import Ed25519KeyPair, NetworkId, OperatorSigningContext

operator_pair = Ed25519KeyPair.from_private_key(
    bytes.fromhex(os.environ["IROHA_OPERATOR_PRIVATE_KEY_HEX"])
)
operator_client = create_torii_client(
    TORII_URL,
    operator_signing_context=OperatorSigningContext(
        TAIRA_NETWORK_ID,
        operator_pair,
    ),
)
```

نیٹ ورک اپنا رن ٹائم ان تبدیلی سیٹس کے ذریعے بدلتا ہے جنہیں SORA Parliament شیڈول کرتی ہے۔ کلائنٹ ان آپریٹر درخواستوں پر اپنے `OperatorSigningContext` سے دستخط کرتا ہے۔ فہرست اور ریلیز کالز رپورٹس واپس کرتی ہیں۔ تجویز، منسوخی اور تصدیق کی کالز صرف ہدایات کا مسودہ تیار کرتی ہیں: واپس آنے والی `tx_instructions` پر دستخط کریں اور انہیں الگ ٹرانزیکشن میں جمع کرائیں۔

```python
import json
from pathlib import Path

# The committed selection, its validator committee, and every recorded change set.
upgrades = operator_client.list_runtime_upgrades_typed()
print(upgrades.selection_id_hex, len(upgrades.committee), len(upgrades.items))
# The node's release and whether it executes each committed or scheduled selection.
print(operator_client.get_runtime_release())

# The predecessor is the selection projected for this change set's effective
# height. The proposal supplies endorsements separately (an empty list when the
# root has no provenance policy).
change_set = json.loads(Path("change-set.json").read_text())
endorsements = json.loads(Path("endorsements.json").read_text())
proposal = operator_client.propose_runtime_upgrade_typed(change_set, endorsements)
print(proposal.tx_instructions)

# For a scheduled change set: draft its withdrawal, or have this node sign its
# support with its own validator key.
scheduled = next(
    (item for item in upgrades.items if item.status.kind == "Scheduled"), None
)
if scheduled is not None:
    cancellation = operator_client.cancel_runtime_upgrade_typed(scheduled.id_hex)
    attestation = operator_client.attest_runtime_upgrade_typed(scheduled.id_hex)
```

آپریٹر کے دستخط سے آن چین کوئی اجازت نہیں ملتی۔ تجویز جمع کرانے والے اکاؤنٹ کو `CanProposeRuntimeChangeSet` درکار ہے۔ نوڈ صرف ایسے اگلے رن ٹائم کے لیے تصدیق نامہ دیتا ہے جسے اس کی ریلیز چلاتی ہو، اور وہ بھی صرف اس وقت تک جب تک اس کی کلید کمیٹی کی رکن ہو۔ فعال کرنے کی کوئی کال نہیں: نیٹ ورک منظور شدہ تبدیلیوں کا سیٹ خود فعال کرتا ہے۔ نوٹس، تائیدوں اور فعال ہونے کے قواعد کے لیے [تبدیلیوں کے سیٹ کے مراحل](/ur/blockchain/governance.md#stages-of-a-change-set) دیکھیں۔

## اسٹیٹس، اتفاقِ رائے اور نیٹ ورک ٹیلی میٹری {#status-consensus-and-network-telemetry}

```python
# `/status` is the public node snapshot endpoint on Taira.
status = client.request_json("GET", "/status", expected_status=(200,))
print(status["blocks"], status["txs_approved"])

# Sumeragi and time-status endpoints use the operator client configured above.
sumeragi = operator_client.get_sumeragi_status_typed()
print(sumeragi.height, sumeragi.view, sumeragi.committed_height)

time_now = client.get_time_now()
time_status = operator_client.get_time_status()
for sample in time_status.samples:
    print(sample.peer, sample.last_offset_ms, sample.last_rtt_ms)
print(time_now.now_ms)

# Connect aggregate status is operator-authenticated. Individual sessions use
# `/v1/connect/status?sid=...` with their management bearer token instead.
connect_status = operator_client.get_connect_status_typed()
if connect_status is not None:
    print(connect_status.enabled, connect_status.sessions_active)
```

## SoraFS، UAID اور Kaigi کے معاون فنکشنز {#sorafs-uaid-and-kaigi-helpers}

یہ معاون افعال تب دستیاب ہوتے ہیں جب ہدف نوڈ SORA Nexus کے متعلقہ اینڈ پوائنٹس فراہم کرے۔ خالی فہرستوں کو درست جواب سمجھیں: عوامی Taira میں راستہ فعال ہو سکتا ہے مگر نمونے کے مانیفیسٹ یا UAID کا ڈیٹا موجود نہ ہو۔

```python
# SoraFS status queries are reads scoped by manifest and status. The result is
# the Norito-encoded response.
por_status = client.get_sorafs_por_status(manifest_hex="ab" * 32, status="verified")
print(len(por_status), "bytes")

# UAID helpers inspect wallet and data space bindings for one identifier.
uaid = "uaid:" + "aabb" * 16
bindings = client.get_uaid_bindings_typed(uaid)
print(len(bindings.dataspaces))

for record in client.uaid_manifests(uaid).iter(filter=F.dataspace_id == 11):
    print(record.manifest_hash, record.status)

# Kaigi relay health is an operator snapshot, even though it is read-only.
health = operator_client.get_kaigi_relays_health_typed()
print(health.healthy_total, health.failovers_total)
```

## Norito RPC اور GPU کے معاون فنکشنز {#norito-rpc-and-gpu-helpers}

جب آپ کے پاس Norito بائٹس پہلے سے موجود ہوں اور Torii کے کسی بائنری اینڈ پوائنٹ کو کال کرنا ہو تو `NoritoRpcClient` استعمال کریں۔ اس مثال کے لیے ٹرانزیکشن کے کسی پچھلے ٹیمپلیٹ کا دستخط شدہ اینویلپ درکار ہے:

```python
from iroha_python import NoritoRpcClient, NoritoRpcConfig

# Use the binary RPC client for endpoints that expect Norito bytes.
with NoritoRpcClient(NoritoRpcConfig(TORII_URL, timeout=5.0)) as rpc:
    response_bytes = rpc.call(
        "/v1/pipeline/transactions",
        envelope.signed_transaction_versioned,
    )
    print(len(response_bytes))
```

جب بیک اینڈ دستیاب نہ ہو تو CUDA کے معاون فنکشنز `None` واپس کرتے ہیں، تاکہ ایپلیکیشنز متبادل کے طور پر اسکیلر امپلیمنٹیشنز استعمال کر سکیں:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## موجودہ سپورٹ {#current-coverage}

Python SDK میں ان کاموں کے معاون فنکشنز شامل ہیں:

- Torii میں جمع کرانے، اسٹیٹس، کوئری اور ایڈمن کے عمل
- عام ISI اور مخصوص شعبوں کی توسیعات کے لیے ٹائپ شدہ انسٹرکشن بلڈرز
- ٹرانزیکشن کے ڈرافٹس، مینی فیسٹس، دستخط، اور دستخط شدہ ٹرانزیکشن اینویلپ کے ورک فلوز
- لائیو ایونٹ اسٹریمز اور ٹائپ شدہ فلٹرز؛ کمٹ شدہ بلاکس کی اسٹریمز مکمل تاریخچہ فراہم کرتی ہیں
- سبسکرپشنز پڑھنا اور سبسکرپشن کے بغیر دستخط والے مسودے
- نجی اور ٹائپ شدہ Kaigi کالز کے بلڈرز؛ [Kaigi](/ur/guide/tutorials/kaigi.md) دیکھیں
- اکاؤنٹ ایڈریس، تمام الگورتھمز کے دستخط کے معاون فنکشنز، ملٹی ہیش میں بدلنا اور واپس لانا، SM2، GOST، ML-DSA، BLS، اور رازدارانہ کلیدوں کی ہینڈلنگ
- Connect URI، سیشنز، فریمز، انکرپشن کے معاون فنکشنز، اور رجسٹری کا انتظام
- گورننس، رن ٹائم اپ گریڈ، Sumeragi، نوڈ ایڈمن، SoraFS، UAID اور Kaigi اینڈ پوائنٹس کے ریپرز، جہاں نوڈ یہ فیچرز فراہم کرتا ہو

اس میں Kagemusha آف لائن کیش والیٹ نہیں، مارکیٹ پلیس ایسکرو کے بلڈرز نہیں، اور ایسا کوئی معاون فنکشن نہیں جو Ed25519 کے علاوہ کسی کلید سے تخمینہ لے کر دستخط کرے۔

## اپ اسٹریم حوالہ جات {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

پن شدہ ورک اسپیس ریویژن میں Python انٹرفیس کے لیے یہی فائلیں مستند ماخذ ہیں۔
