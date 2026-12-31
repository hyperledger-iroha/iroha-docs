---
translation_locale: ur
translation_source: /blockchain/metadata.md
translation_source_hash: d057596f709115dc1d37416dc0bb30e918c452fe749d6c6598ec9e2c73265d22
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# میٹا ڈیٹا {#metadata}

میٹا ڈیٹا کلید اور قدر کے جوڑوں کا ایک جانچا ہوا میپ ہے جو لیجر کے آبجیکٹس سے منسلک ہوتا ہے۔ کلیدیں `Name` قدریں ہوتی ہیں، اور قدریں JSON (`Json`) پے لوڈز ہوتی ہیں۔

ان آبجیکٹس میں میٹا ڈیٹا ہو سکتا ہے:

- ڈومینز
- اکاؤنٹس
- اثاثوں کے بیلنس
- اثاثوں کی تعریفیں
- NFT
- RWA
- ٹرگرز
- ٹرانزیکشنز

میٹا ڈیٹا کو ایسے چھوٹے وضاحتی یا انڈیکسنگ فیلڈز کے لیے استعمال کریں جنہیں لیجر کی حالت میں ہونا چاہیے۔ بڑے پے لوڈز کو WSV سے باہر محفوظ کریں اور ڈائجسٹ، URI یا SoraFS پاتھ سے ان کا حوالہ دیں۔

میٹا ڈیٹا، اثاثوں، NFT، RWA یا آف چین اسٹوریج میں سے انتخاب کی رہنمائی کے لیے [میٹا ڈیٹا اور لیجر اسٹوریج کے اختیارات](/ur/guide/configure/metadata-and-store-assets.md) دیکھیں۔

## Taira پر آزمائیں {#try-it-on-taira}

میٹا ڈیٹا وسائل کے عام ریڈز میں نظر آتا ہے۔ یہ کمانڈ Taira پر اثاثوں کی ان تعریفوں کی فہرست دیتی ہے جن میں اس وقت میٹا ڈیٹا موجود ہے:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ڈومینز اور اکاؤنٹس کے لیے بھی یہی طریقہ استعمال کریں:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

خالی آؤٹ پٹ کو درست نتیجہ سمجھیں۔ اس کا مطلب ہے کہ Taira آبجیکٹس کے موجودہ صفحے میں میٹا ڈیٹا نہیں، یہ نہیں کہ اینڈ پوائنٹ ناکام ہوا۔

## میٹا ڈیٹا اپ ڈیٹ کریں {#updating-metadata}

میٹا ڈیٹا Iroha کی خصوصی انسٹرکشنز سے بدلا جاتا ہے:

- [`SetKeyValue`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) کلید شامل کرتی ہے یا اس کی قدر بدلتی ہے
- [`RemoveKeyValue`](/ur/blockchain/instructions.md#setkeyvalue-removekeyvalue) کلید ہٹاتی ہے

دونوں ڈومینز، اکاؤنٹس، اثاثوں کی تعریفوں، NFT، RWA اور ٹرگرز پر کام کرتی ہیں۔ اثاثے کے بیلنس کا اپنا جوڑا ہے: `SetAssetKeyValue` اور `RemoveAssetKeyValue`۔ ٹرانزیکشن کا میٹا ڈیٹا دستخط شدہ ٹرانزیکشن کا حصہ ہے اور بعد میں بدلا نہیں جا سکتا۔

ٹرانزیکشن میں میٹا ڈیٹا کی قدریں ڈیفالٹ کے طور پر 8 سطحوں تک نیسٹ کی جا سکتی ہیں۔ یہ حد آن چین پیرامیٹر `max_metadata_depth` مقرر کرتا ہے۔ اکاؤنٹ کی بعض کلیدیں خود لیجر کے لیے مخصوص ہیں، جیسے وہ کلید جو اثاثوں کی منتقلی کے کنٹرولز محفوظ رکھتی ہے، اور ان میں لکھنے کی کوشش رد کر دی جاتی ہے۔

ٹرانزیکشن جمع کرانے والے مجاز اکاؤنٹ کے پاس وہ اجازت ہونی چاہیے جو رن ٹائم کی فعال توثیق کے لیے درکار ہے۔ ڈیفالٹ اجازتوں کے لیے [اجازت کے ٹوکن](/ur/reference/permissions.md) دیکھیں۔

ٹیسٹ کے لیے ایسا اکاؤنٹ استعمال کریں جس میں کافی رقم ہو اور میٹاڈیٹا کے لیے نئی کلید منتخب کریں۔ نئی قدر لکھنے سے پرانی قدر بدل جاتی ہے۔ پڑھنے کے حقوق اور میٹاڈیٹا میں تبدیلی کی اجازت الگ الگ جانچیں۔ ہر مثال الگ چلائیں اور دستخط کی کلیدیں صرف پروگرام چلتے وقت فراہم کریں۔

```bash
printf '{"tier":2}' |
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

رجسٹرڈ دستخط کنندگان `FindAccountById` کے ذریعے اپنا میٹا ڈیٹا پڑھ سکتے ہیں۔ `CanReadAccountData` ایک مخصوص اکاؤنٹ کے میٹا ڈیٹا کی تمام کلیدیں اور قدریں پڑھنے کی اجازت دیتا ہے۔ `CanReadAllLedgerData` تمام اکاؤنٹس پر لاگو ہوتا ہے۔ حسب ضرورت ایگزیکیوٹر پڑھنے پر مزید پابندیاں لگا سکتا ہے۔ طے شدہ ایگزیکیوٹر میں اپنے اکاؤنٹ سے دوسرے اکاؤنٹ میں فیلڈز منتقل کرنے کے لیے مطلوبہ اکاؤنٹ پر `CanModifyAccountMetadata` کی اجازت درکار ہے۔

Rust کی اس مثال میں ایک ہی ٹرانزیکشن کے ذریعے دو فیلڈز ایک اکاؤنٹ سے دوسرے اکاؤنٹ میں منتقل کیے جاتے ہیں۔ اس سے پہلے ڈیٹا پڑھنے کا عمل الگ ہے اور منزل کے اکاؤنٹ میں موجود قدریں تبدیل ہو سکتی ہیں۔ اگر بیک وقت کئی عمل ڈیٹا لکھ سکتے ہوں تو ٹرانزیکشن پر عمل درآمد کے دوران جانچیں کہ قدریں توقع کے مطابق ہیں۔ اس مثال میں [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415) استعمال کیا گیا ہے۔

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};
use iroha_model_base::name::Name;

fn move_demo_metadata(
    client: &iroha::blocking::Client,
    source: AccountId,
    destination: AccountId,
) -> eyre::Result<()> {
    eyre::ensure!(source != destination, "choose two different accounts");
    let fee = || FeePaymentIntent::authority(Vec::new(), None);
    let label: Name = "demoLabel".parse()?;
    let active: Name = "demoActive".parse()?;
    client.submit_all(
        [
            SetKeyValue::account(source.clone(), label.clone(), Json::new("east")),
            SetKeyValue::account(source.clone(), active.clone(), Json::new(true)),
        ],
        fee(),
    )?;

    let account = client
        .client()
        .query_single(FindAccountById::new(source.clone()))?;
    let mut changes = Vec::<InstructionBox>::new();
    for key in [label, active] {
        let value = account
            .metadata()
            .get(&key)
            .cloned()
            .ok_or_else(|| eyre::eyre!("missing source key"))?;
        changes.push(SetKeyValue::account(destination.clone(), key.clone(), value).into());
        changes.push(RemoveKeyValue::account(source.clone(), key).into());
    }
    client.submit_all(changes, fee())?;
    Ok(())
}
```

## فیلڈ کس آبجیکٹ کا ہے {#which-object-owns-a-field}

میٹا ڈیٹا کا ہر فیلڈ ایک ہی آبجیکٹ کا ہوتا ہے۔ اسی آبجیکٹ سے طے ہوتا ہے کہ فیلڈ کو کون بدل سکتا ہے، کون پڑھ سکتا ہے، اور بعد میں اس کا کیا ہوتا ہے:

| فیلڈ کہاں رکھیں | جب وہ اس کی وضاحت کرے | کون بدل سکتا ہے |
| --- | --- | --- |
| اکاؤنٹ | ایک گاہک یا ایک سسٹم | خود وہ اکاؤنٹ، یا اس اکاؤنٹ کے لیے `CanModifyAccountMetadata` رکھنے والا |
| اثاثے کی تعریف | پوری کرنسی یا پورا ٹوکن، ہر رکھنے والے کے لیے | تعریف کا مالک، یا `CanModifyAssetDefinitionMetadata` رکھنے والا |
| اثاثے کا بیلنس | ایک اکاؤنٹ میں ایک اثاثے کا بیلنس | بیلنس رکھنے والا اکاؤنٹ، تعریف کا مالک، یا `CanModifyAssetMetadata` یا `CanModifyAssetMetadataWithDefinition` رکھنے والا |
| ڈومین | کوئی ادارہ یا نیم اسپیس | ڈومین کا مالک، یا `CanModifyDomainMetadata` رکھنے والا |
| NFT | ایک منفرد چیز۔ جب اس چیز کو نیا مالک ملے تو فیلڈز بھی اس کے ساتھ منتقل ہو جاتے ہیں | اس ڈومین کا مالک جس میں NFT ہے، یا `CanModifyNftMetadata` رکھنے والا۔ صرف NFT کا مالک ہونے سے کوئی اسے نہیں بدل سکتا |
| ٹرانزیکشن | ایک درخواست۔ بعد میں اسے کوئی نہیں بدل سکتا | دستخط کنندہ، دستخط کرنے سے پہلے |

مثلاً گاہک کی وفاداری کی سطح گاہک کے اکاؤنٹ پر ہونی چاہیے۔ گھڑی کی وارنٹی گھڑی کے NFT پر ہونی چاہیے، کیونکہ اگلے مالک کو اس کی ضرورت ہوگی۔

اثاثے کی ایسی کوئی قسم نہیں جو کلید اور قدر والا ڈیٹا محفوظ کرتی ہو۔ اگر آپ کو ایسا “اسٹور” چاہیے جسے کئی اکاؤنٹس مل کر استعمال کریں تو کسی ڈومین یا NFT کا میٹا ڈیٹا، یا کسی [کنٹریکٹ](/ur/blockchain/smart-contracts.md) کی حالت استعمال کریں۔ [میٹا ڈیٹا اور لیجر اسٹوریج کے اختیارات](/ur/guide/configure/metadata-and-store-assets.md) دیکھیں۔

## کنٹریکٹ سے میٹا ڈیٹا بدلیں {#change-metadata-from-a-contract}

کنٹریکٹ `ledger::account::set_metadata` اور `ledger::nft::set_metadata` سے میٹا ڈیٹا بدلتا ہے۔ یہ کنٹریکٹ گاہکوں کی وفاداری کی سطح محفوظ کرتا ہے:

<<< @/public/examples/contracts/labels.ko{kotodama}

دو اجازتیں ضروری ہیں۔ اگر ان میں سے کوئی ایک موجود نہ ہو تو کال ناکام ہو جاتی ہے اور کچھ نہیں بدلتا:

- **کال کرنے والے کے لیے۔** کنٹریکٹ کا مالک ہر اس اکاؤنٹ کو `Editor` دیتا ہے جسے سطح بدلنے کی اجازت ہونی چاہیے۔ خود مالک کے اپنے اکاؤنٹ کو بھی یہ اجازت دینا ضروری ہے۔
- **کنٹریکٹ کے لیے۔** کنٹریکٹ کال کرنے والے کے طور پر نہیں بلکہ اپنے ہی اکاؤنٹ کے طور پر کام کرتا ہے۔ اس لیے ہر گاہک کنٹریکٹ کے اکاؤنٹ کو خود اپنے اکاؤنٹ کے لیے `CanModifyAccountMetadata` دیتا ہے۔

ایک تبدیلی اور کئی تبدیلیوں میں سے انتخاب کریں:

| | `set_level` | `set_level_for_all` |
| --- | --- | --- |
| ایک کال میں اکاؤنٹس | 1 | زیادہ سے زیادہ 16 |
| اگر ایک اکاؤنٹ ناکام ہو | دوسری کالز پر کوئی اثر نہیں پڑتا | کوئی اکاؤنٹ نہیں بدلتا |
| ٹرانزیکشنز اور فیس | ہر اکاؤنٹ کے لیے ایک | پوری فہرست کے لیے ایک، مگر زیادہ گیس کے ساتھ |
| کب استعمال کریں | الگ الگ تبدیلیوں کے لیے | ان تبدیلیوں کے لیے جو ایک ساتھ ہونی چاہییں |

Kotodama کی فہرست کی زیادہ سے زیادہ لمبائی مقرر ہوتی ہے، اور یہ 64 سے زیادہ نہیں ہو سکتی۔ زیادہ اکاؤنٹس کے لیے کئی کالز بھیجیں اور ریکارڈ رکھیں کہ کون سی مکمل ہو چکی ہیں۔

`json { level: level }` صحیح عدد کو اعشاری اسٹرنگ کے طور پر محفوظ کرتا ہے، جیسے `{"level":"2"}`۔ `get_int` صرف یہی شکل پڑھتا ہے۔ اگر کوئی کلائنٹ JSON نمبر `2` لکھ دے تو کنٹریکٹ ڈیکوڈ کی خرابی کے ساتھ رک جاتا ہے۔ ہر کلائنٹ میں صحیح اعداد اسٹرنگ کے طور پر لکھیں۔

## CLI کے لیے JSON ان پٹ {#json-input-for-the-cli}

`meta set` قدر کو اسٹینڈرڈ ان پٹ سے پڑھتی ہے اور اسے صرف کینونیکل JSON کی صورت میں قبول کرتی ہے:

- آبجیکٹ کی کلیدیں حروفِ تہجی کی ترتیب میں ہوں
- حصوں کے درمیان کوئی اسپیس یا نئی سطر نہ ہو
- قدر کے بعد کوئی نئی سطر نہ ہو

ورنہ کمانڈ `Json payload is valid but not in canonical lexical form` کے پیغام کے ساتھ رک جاتی ہے۔ `echo` کے بجائے `printf` استعمال کریں، کیونکہ `echo` آخر میں نئی سطر شامل کرتا ہے۔ `jq -cSj .` زیادہ تر موجودہ JSON فائلوں کو تبدیل کر دیتا ہے:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

یہی اصول اجازت کے `payload` پر بھی لاگو ہوتا ہے۔ اس کے گرد موجود JSON میں اسپیس اور نئی سطریں ہو سکتی ہیں۔

## ایونٹس {#events}

میٹا ڈیٹا بدلنے پر ڈیٹا ایونٹس جاری ہوتے ہیں۔ ایونٹ کا عمومی پے لوڈ `MetadataChanged<Id>` ہے:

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
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

جب کوئی کلید شامل یا تبدیل کی جائے تو ایونٹ `MetadataInserted` ہوتا ہے، اور جب حذف کی جائے تو `MetadataRemoved`۔

[ڈیٹا ایونٹ فلٹرز](/ur/blockchain/filters.md#data-event-filters) استعمال کر کے میٹا ڈیٹا کے صرف ان ایونٹس کو سبسکرائب کریں جو آپ کی انٹیگریشن کے لیے اہم انٹیٹی کی قسم یا آبجیکٹ آئی ڈی سے متعلق ہوں۔

## کوئریز {#queries}

میٹا ڈیٹا اسی آبجیکٹ کے ساتھ واپس آتا ہے جس کی کوئری کی جائے۔ مثال کے طور پر [`FindAccountById`](/ur/reference/queries.md#accounts-and-permissions)، [`FindDomainById`](/ur/reference/queries.md#domains-and-peers) یا [`FindAssetDefinitionById`](/ur/reference/queries.md#assets-nfts-and-rwas) استعمال کریں۔ NFT کے لیے [`FindNfts`](/ur/reference/queries.md#assets-nfts-and-rwas) یا [`FindNftsByAccountId`](/ur/reference/queries.md#assets-nfts-and-rwas)، اور RWA لاٹس کے لیے [`FindRwas`](/ur/reference/queries.md#assets-nfts-and-rwas) استعمال کریں۔ پھر آبجیکٹ کا میٹا ڈیٹا فیلڈ پڑھیں۔ NFT کوئریز کے جواب میں NFT کا `content` میپ ریکارڈ کے میٹا ڈیٹا کے طور پر ملتا ہے۔

میٹا ڈیٹا کی کلیدیں لیجر کی حالت کا حصہ ہیں، اس لیے انہیں مستحکم رکھیں۔ اگر JSON قدر میں ورژن صراحتاً رکھا جا سکتا ہو تو ایپلیکیشن کے بدلتے ورژن کلید کے نام میں شامل نہ کریں۔
