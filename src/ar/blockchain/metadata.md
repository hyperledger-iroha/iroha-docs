---
translation_locale: ar
translation_source: /blockchain/metadata.md
translation_source_hash: 2aa56ddf3de37ec5c2fdf410cc49b8747bda5c7b67bde6550450d2a3b3d0b08b
translation_status: machine-validated
translation_engine: bing-translator-llm
---

# البيانات الوصفية {#metadata}

البيانات الوصفية هي خريطة مفتاح-قيمة تم التحقق منها مرتبطة بكائنات دفتر الأستاذ البلوكشين. المفاتيح هي قيم `Name` والقيم هي حمولات JSON (`Json`).

يمكن للكائنات التالية حمل بيانات وصفية:

- النطاقات
- حسابات
- الأصول
- تعريفات الأصول
- NFTs
- RWAs
- المحفزات
- المعاملات

استخدم البيانات الوصفية للحقول الصغيرة الوصفية أو الفهارس التي تنتمي إلى حالة دفتر الأستاذ في البلوكشين. يجب تخزين الحمولات الكبيرة خارج WSV والإشارة إليها بواسطة قيمة ملخص تشفيرية، URI، أو مسار SoraFS.

للحصول على إرشادات حول اختيار الميتاداتا، الأصول، NFTs، RWAs، أو التخزين خارج السلسلة، انظر [البيانات الوصفية وخيارات تخزين سجل البلوكشين](/ar/guide/configure/metadata-and-store-assets.md).

## جرّبه على Taira {#try-it-on-taira}

البيانات الوصفية مرئية من خلال قراءة الموارد العادية. هذا الأمر يسرد تعريفات الأصول Taira التي تحتوي حالياً على بيانات وصفية:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

استخدم نفس النمط للنطاقات والحسابات:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

اعتبر المخرجات الفارغة نتيجة صالحة. هذا يعني أن الصفحة الحالية من كائنات Taira لا تحتوي على بيانات وصفية، وليس أن نقطة النهاية API قد فشلت.

## تحديث البيانات الوصفية {#updating-metadata}

يتم تغيير البيانات الوصفية باستخدام عمليات التعليمات Iroha:

- [`SetKeyValue`](/ar/blockchain/instructions.md#setkeyvalue-removekeyvalue) يُدرج أو يستبدل مفتاحًا
- [`RemoveKeyValue`](/ar/blockchain/instructions.md#setkeyvalue-removekeyvalue) يزيل مفتاحًا

يجب أن يكون للجهة المخوَّلة التي تقدم المعاملة الإذن المطلوب من قِبل مدقق وقت تشغيل البرنامج النشط. بالنسبة لسطح الإذن الافتراضي، انظر [رموز الإذن](/ar/reference/permissions.md).

استخدم حساب اختبار فيه رصيد كافٍ ومفتاحًا جديدًا للبيانات الوصفية. تحلّ القيمة المكتوبة محلّ القيمة السابقة. تحقّق من حقوق القراءة بمعزل عن إذن تعديل البيانات الوصفية. شغّل كل مثال على حدة ولا تمرّر مفاتيح التوقيع إلا وقت التشغيل.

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

يمكن للموقّعين المسجّلين قراءة بياناتهم الوصفية باستخدام `FindAccountById`. يتيح الإذن `CanReadAccountData` قراءة جميع مفاتيح البيانات الوصفية وقيمها لحساب محدّد. ويشمل `CanReadAllLedgerData` جميع الحسابات. يمكن لمنفّذ مخصّص فرض قيود إضافية على القراءة. عند استخدام المنفّذ الافتراضي، يتطلّب نقل الحقول من حسابك إلى حساب آخر الإذن `CanModifyAccountMetadata` للحساب الوجهة.

ينقل مثال Rust هذا حقلين بين حسابين مختلفين في معاملة واحدة. تتم القراءة السابقة في عملية منفصلة وقد تحلّ القيم المنقولة محلّ قيم موجودة في الحساب الوجهة. إذا كان من الممكن أن تجري عمليات كتابة متزامنة، فتحقّق من القيم المتوقعة أثناء التنفيذ. يستخدم هذا المثال [`iroha::blocking::Client`](https://github.com/hyperledger-iroha/iroha/blob/b1742e86fd3885b0ffb8ce2b81ca0839e51e88c7/crates/iroha/src/blocking.rs#L436-L453).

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

## الأحداث {#events}

يتم إصدار أحداث البيانات عندما تتغير البيانات الوصفية. الحمولة العامة للحدث هي `MetadataChanged<Id>`:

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

استخدم [مرشحات أحداث البيانات](/ar/blockchain/filters.md#data-event-filters) للاشتراك فقط في أحداث الميتاداتا لنوع الكيان أو معرف الكائن الذي يهم التكامل.

## استفسارات {#queries}

يتم إرجاع البيانات الوصفية كجزء من الكائن المستعلم عنه. على سبيل المثال، استخدم [`FindAccountById`](/ar/reference/queries.md#accounts-and-permissions), [`FindDomainById`](/ar/reference/queries.md#domains-and-peers), أو [`FindAssetDefinitionById`](/ar/reference/queries.md#assets-nfts-and-rwas). استخدم [`FindNfts`](/ar/reference/queries.md#assets-nfts-and-rwas) أو [`FindNftsByAccountId`](/ar/reference/queries.md#assets-nfts-and-rwas) لـ NFTs, و [`FindRwas`](/ar/reference/queries.md#assets-nfts-and-rwas) لـ RWA الكثير. ثم اقرأ حقل بيانات التعريف للكائن. NFT استجابات الاستعلام تكشف NFT `content` الخريطة كبيانات وصفية للسجل.

مفاتيح البيانات الوصفية هي جزء من حالة سجل البلوكتشين، لذا احتفظ بها مستقرة وتجنب تشفير تغييرات إصدار محددة للتطبيق في اسم المفتاح عندما يمكن لقيمة JSON أن تحمل هذا الإصدار بشكل صريح.
