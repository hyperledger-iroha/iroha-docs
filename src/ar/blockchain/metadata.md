---
translation_locale: ar
translation_source: /blockchain/metadata.md
translation_source_hash: b2097e4267384d969b1893f085a368535406e3a27318378cb58dafcfb5a77471
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# البيانات الوصفية {#metadata}

البيانات الوصفية خريطة من المفاتيح والقيم تخضع للتحقق وتُلحق بكائنات دفتر الأستاذ. والمفاتيح قيم من النوع `Name`، والقيم حمولات JSON (`Json`).

يمكن للكائنات التالية أن تحمل بيانات وصفية:

- النطاقات
- الحسابات
- أرصدة الأصول
- تعريفات الأصول
- NFT
- RWA
- المحفزات
- المعاملات

استخدم البيانات الوصفية للحقول الصغيرة الخاصة بالوصف أو الفهرسة التي ينبغي أن تكون في حالة دفتر الأستاذ. أما الحمولات الكبيرة فينبغي تخزينها خارج WSV والإشارة إليها بملخص تشفيري أو URI أو مسار SoraFS.

للإرشاد في الاختيار بين البيانات الوصفية والأصول ورموز NFT وأصول RWA والتخزين خارج السلسلة، راجع [خيارات البيانات الوصفية والتخزين في دفتر الأستاذ](/ar/guide/configure/metadata-and-store-assets.md).

## التجربة على Taira {#try-it-on-taira}

تظهر البيانات الوصفية عبر قراءات الموارد العادية. يعرض هذا الأمر تعريفات الأصول على Taira التي لها بيانات وصفية حاليًا:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

استخدم النمط نفسه للنطاقات والحسابات:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

عدّ الناتج الفارغ نتيجة صالحة. فهو يعني أن الصفحة الحالية من كائنات Taira لا تحمل بيانات وصفية، لا أن نقطة النهاية فشلت.

## تحديث البيانات الوصفية {#updating-metadata}

تتغير البيانات الوصفية باستخدام تعليمات Iroha الخاصة:

- [`SetKeyValue`](/ar/blockchain/instructions.md#setkeyvalue-removekeyvalue) تُدرج مفتاحًا أو تستبدله
- [`RemoveKeyValue`](/ar/blockchain/instructions.md#setkeyvalue-removekeyvalue) تزيل مفتاحًا

تعمل كلتاهما على النطاقات والحسابات وتعريفات الأصول ورموز NFT وأصول RWA والمحفزات. ولرصيد الأصل تعليمتان خاصتان به، هما `SetAssetKeyValue` و`RemoveAssetKeyValue`. أما البيانات الوصفية للمعاملة فهي جزء من المعاملة الموقّعة ولا يمكن تغييرها لاحقًا.

يمكن أن تتداخل قيم البيانات الوصفية حتى عمق 8 مستويات في المعاملة افتراضيًا. وتعيّن المعلمة `max_metadata_depth` المسجّلة على السلسلة هذا الحد. وبعض مفاتيح الحسابات محجوز لدفتر الأستاذ نفسه، مثل المفتاح الذي يخزّن ضوابط نقل الأصول، وتُرفض الكتابة إليها.

يجب أن يملك حساب التفويض الذي يرسل المعاملة الإذن الذي تتطلبه وحدة التحقق النشطة في بيئة التشغيل. لمعرفة مجموعة الأذونات الافتراضية، راجع [رموز الأذونات](/ar/reference/permissions.md).

استخدم حساب اختبار فيه رصيد كافٍ ومفتاحًا جديدًا للبيانات الوصفية. تحلّ القيمة المكتوبة محلّ القيمة السابقة. تحقّق من حقوق القراءة بمعزل عن إذن تعديل البيانات الوصفية. شغّل كل مثال على حدة ولا تمرّر مفاتيح التوقيع إلا وقت التشغيل.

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

يمكن للموقّعين المسجّلين قراءة بياناتهم الوصفية باستخدام `FindAccountById`. يتيح الإذن `CanReadAccountData` قراءة جميع مفاتيح البيانات الوصفية وقيمها لحساب محدّد. ويشمل `CanReadAllLedgerData` جميع الحسابات. يمكن لمنفّذ مخصّص فرض قيود إضافية على القراءة. عند استخدام المنفّذ الافتراضي، يتطلّب نقل الحقول من حسابك إلى حساب آخر الإذن `CanModifyAccountMetadata` للحساب الوجهة.

ينقل مثال Rust هذا حقلين بين حسابين مختلفين في معاملة واحدة. تتم القراءة السابقة في عملية منفصلة وقد تحلّ القيم المنقولة محلّ قيم موجودة في الحساب الوجهة. إذا كان من الممكن أن تجري عمليات كتابة متزامنة، فتحقّق من القيم المتوقعة أثناء التنفيذ. يستخدم هذا المثال [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/blocking.rs#L406-L415).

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

## إدخال JSON في CLI {#json-input-for-the-cli}

يقرأ `meta set` القيمة من الإدخال القياسي ولا يقبلها إلا بصيغة JSON المعيارية:

- مفاتيح الكائن مرتبة أبجديًا
- لا توجد مسافات ولا فواصل أسطر بين الأجزاء
- لا يوجد فاصل أسطر بعد القيمة

وإلا توقف الأمر مع الرسالة `Json payload is valid but not in canonical lexical form`. استخدم `printf` بدلًا من `echo`، لأن `echo` يضيف فاصل أسطر. ويحوّل `jq -cSj .` معظم ملفات JSON الموجودة:

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

تنطبق القاعدة نفسها على `payload` في الإذن. أما JSON المحيط به فيمكن أن يحتوي على مسافات وفواصل أسطر.

## الأحداث {#events}

تصدر أحداث بيانات عند تغيّر البيانات الوصفية. وحمولة الحدث العامة هي `MetadataChanged<Id>`:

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

الحدث هو `MetadataInserted` عند إضافة مفتاح أو استبداله، و`MetadataRemoved` عند حذفه.

استخدم [عوامل تصفية أحداث البيانات](/ar/blockchain/filters.md#data-event-filters) للاشتراك فقط في أحداث البيانات الوصفية لنوع الكيان أو معرّف الكائن الذي يهم التكامل.

## الاستعلامات {#queries}

تُرجَع البيانات الوصفية ضمن الكائن المستعلَم عنه. استخدم مثلًا [`FindAccountById`](/ar/reference/queries.md#accounts-and-permissions) أو [`FindDomainById`](/ar/reference/queries.md#domains-and-peers) أو [`FindAssetDefinitionById`](/ar/reference/queries.md#assets-nfts-and-rwas). واستخدم [`FindNfts`](/ar/reference/queries.md#assets-nfts-and-rwas) أو [`FindNftsByAccountId`](/ar/reference/queries.md#assets-nfts-and-rwas) لرموز NFT، و[`FindRwas`](/ar/reference/queries.md#assets-nfts-and-rwas) لوحدات RWA. ثم اقرأ حقل البيانات الوصفية للكائن. وتعرض استجابات استعلامات NFT خريطة `content` الخاصة بـ NFT بوصفها البيانات الوصفية للسجل.

مفاتيح البيانات الوصفية جزء من حالة دفتر الأستاذ، لذا أبقِها ثابتة، وتجنّب إدخال تغيّرات الإصدار الخاصة بالتطبيق في اسم المفتاح عندما تستطيع قيمة JSON حمل ذلك الإصدار صراحةً.
