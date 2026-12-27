---
translation_locale: ur
translation_source: /blockchain/metadata.md
translation_source_hash: 59f1d5f28f9b1aa95f19589b7707f47541de5db7b3b2982eed47757b69e1b643
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# میٹا ڈیٹا {#metadata}

میٹا ڈیٹا ایک چیک شدہ کلیدی قدر کا نقشہ ہے جو لیجر اشیاء سے منسلک ہے۔ کلیدیں `Name` اقدار ہیں اور اقدار JSON (`Json`) پے لوڈ ہیں۔

مندرجہ ذیل اشیاء میٹا ڈیٹا لے سکتے ہیں:

- علاقہ جات
- اکاؤنٹس
- اثاثے
- اثاثہ جات کی تعریفیں
- NFTs
- RWAs
- ٹرگرز
- لین دین

چھوٹے وضاحتی یا انڈیکسنگ فیلڈز کے لئے میٹا ڈیٹا کا استعمال کریں جو لیجر کی حالت میں شامل ہیں۔ بڑے پے لوڈ کو WSV سے باہر ذخیرہ کیا جانا چاہئے اور ایک ڈائجسٹ ، URI ، یا SoraFS راستے کے ذریعہ حوالہ دیا جانا چاہئے.

میٹا ڈیٹا ، اثاثوں ، NFTs ، RWAs ، یا آف چین اسٹوریج کا انتخاب کرنے کے بارے میں رہنمائی کے ل see ، [میٹا ڈیٹا اور لیجر اسٹوریج کے اختیارات ](/ur/guide/configure/metadata-and-store-assets.md) دیکھیں.

## Taira پر آزمائیں {#try-it-on-taira}

میٹا ڈیٹا معمول کے وسائل کی تلاوتوں کے ذریعے نظر آتا ہے۔ اس کمانڈ میں Taira اثاثہ تعریفیں درج ہیں جن میں فی الحال میٹا ڈیٹا ہے:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ڈومینز اور اکاؤنٹس کے لئے ایک ہی پیٹرن کا استعمال کریں:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

خالی آؤٹ پٹ کو درست نتیجہ سمجھیں۔ اس کا مطلب یہ ہے کہ Taira اشیاء کے موجودہ صفحے میں میٹا ڈیٹا نہیں ہے ، لیکن یہ نہیں ہے کہ اختتامی نقطہ ناکام ہوا۔

## میٹا ڈیٹا کو اپ ڈیٹ کرنا {#updating-metadata}

میٹا ڈیٹا Iroha کے ساتھ تبدیل کیا جاتا ہے خصوصی ہدایات:

- [`SetKeyValue`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) ایک کلید داخل کرتا ہے یا اسے تبدیل کرتا ہے۔
- [`RemoveKeyValue`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) ایک کلید کو ہٹا دیتا ہے

ٹرانزیکشن جمع کرانے والی اتھارٹی کے پاس فعال رن ٹائم ویلیڈیٹر کی ضرورت کی اجازت ہونی چاہئے۔ ڈیفالٹ اجازت سطح کے لئے ، [اجازت ٹوکن](/ur/reference/permissions.md) دیکھیں۔

ٹیسٹ کے لیے ایسا اکاؤنٹ استعمال کریں جس میں کافی رقم ہو اور میٹاڈیٹا کے لیے نئی کلید منتخب کریں۔ نئی قدر لکھنے سے پرانی قدر بدل جاتی ہے۔ پڑھنے کے حقوق اور میٹاڈیٹا میں تبدیلی کی اجازت الگ الگ جانچیں۔ ہر مثال الگ چلائیں اور دستخط کی کلیدیں صرف پروگرام چلتے وقت فراہم کریں۔

```bash
printf '%s\n' '{"tier":2}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
    account meta set --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" account meta get --id "$ACCOUNT_ID" --key demoProfile
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  account meta remove --id "$ACCOUNT_ID" --key demoProfile
```

```js
import {
  buildSetAccountKeyValueInstruction, field, quoteAndSignTransaction,
} from "@iroha/iroha-js"

async function demoMetadata(torii, networkId, authority, privateKey) {
  const key = "demoProfile"
  const canonicalAuth = { accountId: authority, privateKey }

  async function submit(instruction) {
    const signed = await quoteAndSignTransaction(torii, {
      networkId, authority, privateKey, instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
    }, { canonicalAuth })
    await torii.submitTransactionAndWait(signed.signedTransaction)
  }

  await submit(buildSetAccountKeyValueInstruction({
    accountId: authority, key, value: { tier: 2 },
  }))
  const page = await torii.accounts.list(
    { filter: field("id").eq(authority), limit: 1 }, { canonicalAuth },
  )
  const row = page.items.find(item => item.id === authority)
  const value = row?.metadata?.[key]
  if (!value || typeof value !== "object" || Array.isArray(value) || value.tier !== 2) {
    throw new Error("Check the metadata read")
  }
  await submit({ RemoveKeyValue: { Account: { object: authority, key } } })
}
```

```python
from iroha_python import TransactionDraft

def demo_metadata(client, config, private_key):
    key = "demoProfile"

    def submit(draft):
        envelope, _ = draft.quote_and_sign(client, private_key)
        client.submit_transaction_envelope_and_wait(envelope)

    submit(TransactionDraft(config).set_account_key_value(key, {"tier": 2}))
    row = client.find_account(config.authority)
    if row is None or (row.get("metadata") or {}).get(key) != {"tier": 2}:
        raise ValueError("Check the metadata read")
    submit(TransactionDraft(config).remove_account_key_value(key))
```

Rust کی اس مثال میں ایک ہی ٹرانزیکشن کے ذریعے دو فیلڈز ایک اکاؤنٹ سے دوسرے اکاؤنٹ میں منتقل کیے جاتے ہیں۔ اس سے پہلے ڈیٹا پڑھنے کا عمل الگ ہے اور منزل کے اکاؤنٹ میں موجود قدریں تبدیل ہو سکتی ہیں۔ اگر بیک وقت کئی عمل ڈیٹا لکھ سکتے ہوں تو ٹرانزیکشن پر عمل درآمد کے دوران جانچیں کہ قدریں توقع کے مطابق ہیں۔

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

let fee = || FeePaymentIntent::authority(Vec::new(), None);
let label: Name = "demoLabel".parse()?;
let active: Name = "demoActive".parse()?;
client.submit_all([
    SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
    SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
], fee())?;

let account = client.client().query_single(FindAccountById::new(source.clone()))?;
let mut changes = Vec::<InstructionBox>::new();
for key in [label, active] {
    let value = account.metadata().get(&key).cloned()
        .ok_or_else(|| eyre::eyre!("missing source key"))?;
    changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
    changes.push(RemoveKeyValue::account(source.clone(), key).into());
}
client.submit_all(changes, fee())?;
```

## واقعات {#events}

اعداد و شمار کے واقعات جب میٹا ڈیٹا تبدیل ہوتے ہیں تو جاری کیے جاتے ہیں۔ عام واقعہ کا پے لوڈ `MetadataChanged<Id>` ہے:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
```

استعمال [ڈیٹا ایونٹ فلٹرز](/ur/blockchain/filters.md#data-event-filters) صرف ایکٹیٹ ٹائپ یا آبجیکٹ کے لئے میٹا ڈیٹا واقعات کی رکنیت ID انضمام کے لئے اہم ہے.

## استفسارات {#queries}

میٹا ڈیٹا مطلوبہ اعتراض کے حصے کے طور پر واپس کیا جاتا ہے۔ مثال کے طور پر ، استعمال کریں [`FindAccountById`](/ur/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/ur/reference/queries.md#domains-and-peers), یا [`FindAssetDefinitionById`](/ur/reference/queries.md#assets-nfts-and-rwas). استعمال [`FindNfts`](/ur/reference/queries.md#assets-nfts-and-rwas) یا [`FindNftsByAccountId`](/ur/reference/queries.md#assets-nfts-and-rwas) کے لئے NFTs, اور [`FindRwas`](/ur/reference/queries.md#assets-nfts-and-rwas) کے لئے RWA بہت کچھ. پھر اعتراض کے میٹا ڈیٹا فیلڈ کو پڑھیں. NFT استفسار کے جوابات سے ظاہر ہوتا ہے NFT `content` نقشہ ریکارڈ میٹا ڈیٹا کے طور پر.

میٹا ڈیٹا چابیاں لیجر کی حالت کا حصہ ہیں ، لہذا انہیں مستحکم رکھیں اور ایپلیکیشن کے مخصوص ورژن کو انکوڈنگ سے بچیں جب JSON قدر اس ورژن کو صریح طور پر لے سکتی ہو۔
