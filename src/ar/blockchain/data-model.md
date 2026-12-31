---
translation_locale: ar
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# نموذج البيانات {#data-model}

يخزّن Iroha حالة دفتر الأستاذ في `World`. وتبيّن هذه الصفحة الكائنات التي يحتفظ بها دفتر الأستاذ، وكيف يشير بعضها إلى بعض، وعلاقة الأسماء المستعارة المقروءة بالمعرّفات الدقيقة. ويستخدم نموذج بيانات الإصدار الأول الهويات والكيانات المعيارية التالية:

- النطاقات مؤهلة بمساحة البيانات، على سبيل المثال `payments.universal`
- الحسابات معيارية وبلا نطاق؛ ويُشتق معرّف الحساب من متحكّم الحساب
- لتعريفات الأصول اسم ويمكن أن يكون لها نطاق مالك، لكن عنوانها النصي المعياري معرّف معتم بصيغة Base58
- الأصول أرصدة تمتلكها الحسابات من تعريف أصل محدد، إما لدفتر الأستاذ بأكمله أو على حدة لكل مساحة بيانات
- رموز NFT سجلات فريدة الملكية لها معرّفات مؤهلة بنطاق ومحتوى من البيانات الوصفية
- أصول RWA وحدات بمعرّفات مولَّدة تمثّل أصولًا خارج السلسلة، مع المالك الحالي والكمية وبيانات المنشأ والبيانات الوصفية وعمليات الاحتجاز والتجميد وضوابط دورة الحياة

```mermaid
classDiagram

class World
class Domain {
  id: DomainId
  logo: Option<SorafsUri>
  metadata: Metadata
  owned_by: AccountId
}
class Account {
  id: AccountId
  metadata: Metadata
  label: Option<AccountAlias>
  uaid: Option<UniversalAccountId>
  opaque_ids: Vec<OpaqueAccountId>
}
class AccountController {
  key
  multisig policy
}
class AssetDefinition {
  id: AssetDefinitionId
  name
  alias: Option<AssetDefinitionAlias>
  spec
  mintable
  total_quantity
  owning_domain: Option<DomainId>
  owned_by: AccountId
  metadata
}
class Asset {
  id: AssetId
  value: Quantity
}
class Nft {
  id: NftId
  content: Metadata
  owned_by: AccountId
}
class Rwa {
  id: RwaId
  owned_by: AccountId
  quantity
  spec
  primary_reference
  status
  metadata
  parents
  controls
  is_frozen
  held_quantity
}

World *-- Domain : registers
World *-- Account : registers
World *-- AssetDefinition : registers
World *-- Asset : stores balances
World *-- Nft : registers
World *-- Rwa : registers lots
Account --> AccountController : authorized by
Domain --> Account : owned_by
AssetDefinition --> Domain : optional owning_domain
AssetDefinition --> Account : owned_by
Asset --> AssetDefinition : definition
Asset --> Account : held by
Nft --> Domain : scoped by
Nft --> Account : owned_by
Rwa --> Account : owned_by
```

## مثال {#example}

في شبكة Iroha 3، يكون `wonderland.universal` نطاقًا داخل مساحة البيانات `universal`. وتتحكم في الحسابات المعيارية في هذا المثال مفاتيحها أو سياساتها، وتُرمَّز بمعرّفات حسابات I105 بلا نطاق. أما التسميات المقروءة مثل `alice@wonderland.universal` فأسماء مستعارة منفصلة مرتبطة بتلك المعرّفات. وينتمي تعريف الأصل المسمى `rose` إلى `wonderland.universal`. ومعرّفه المعياري عنوان بصيغة Base58، وهذا العنوان هو ما تحمله المعاملات.

```mermaid
classDiagram

class domain_wonderland {
  id = "wonderland.universal"
}
class account_alice {
  id = "AccountId(controller=alice_key)"
  label = "alice"
}
class account_rabbit {
  id = "AccountId(controller=rabbit_key)"
  label = "rabbit"
}
class asset_rose {
  name = "rose"
  owning_domain = "wonderland.universal"
}

domain_wonderland --> account_alice : owned_by
asset_rose --> domain_wonderland : owning_domain
account_alice --> asset_rose : holds balance
account_rabbit --> asset_rose : may receive balance
```

## الأسماء المستعارة {#aliases}

الأسماء المستعارة أسماء موجّهة إلى البشر توضع فوق المعرّفات المعيارية في دفتر الأستاذ. وهي مفيدة عند حدود API وCLI والمحفظة والمستكشف، لكن المعرّفات المعيارية تظل هي المعرّفات الثابتة المخزّنة في الحقول الصارمة لدفتر الأستاذ.

| الهدف | الهدف المعياري | الصيغة الحرفية للاسم المستعار | النموذج الذي يستند إليه |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| حساب مستخدم | `AccountId` بلا نطاق مرمّز كعنوان I105 | `name@domain.dataspace` أو `name@dataspace` | `AccountAlias`؛ الاسم المستعار الأساسي هو `Account.label`، والأسماء المستعارة الإضافية روابط |
| تعريف أصل | عنوان `AssetDefinitionId` معياري بترميز Base58 | `name#domain.dataspace` أو `name#dataspace` | `AssetDefinitionAlias` مرتبط بتعريف أصل |
| عقد | `ContractAddress` معياري بترميز Bech32m | `name::domain.dataspace` أو `name::dataspace` | `ContractAlias` مرتبط بعنوان عقد منشور |
| اسم نطاق | `DomainId` بالصيغة `domain.dataspace` | `domain.dataspace` | سجل في مساحة الأسماء `domain` ضمن SNS |
| اسم مساحة البيانات | `DataSpaceId` رقمي من كتالوج SORA Nexus النشط | اسم مستعار لمساحة البيانات مثل `universal` أو `paynet` | سجل مساحة الأسماء `dataspace` في SNS بالإضافة إلى كتالوج مساحات البيانات النشط |

الأسماء المستعارة للحسابات هي أسماء الحسابات التي يراها المستخدم. وهي تبقى بعد تغيير مفاتيح الحساب لأن الاسم المستعار يشير إلى معرّف الحساب النشط عبر فهارس حالة العالم وسجلات تغيير مفاتيح الحساب. ويُستأجر الاسم المستعار للحساب من SNS، خدمة الأسماء في SORA، لمدة محدودة. وتديره هذه التعليمات:

| التعليمة | استخدمها من أجل |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | استئجار اسم مستعار وربطه بحساب في خطوة واحدة، بسعر وافقت عليه |
| `RenewAliasLease` | تمديد الإيجار قبل انتهائه |
| `ConfigureAliasAutoRenew` | جعل دفتر الأستاذ يجدد الإيجار تلقائيًا |
| `RebindAccountAlias` | توجيه اسم مستعار تملكه إلى حساب آخر |
| `CompareAndSetPrimaryAccountAlias` | اختيار الاسم المستعار الأساسي للحساب، إذا كان لا يزال يحمل القيمة التي تتوقعها |

اقرأ الأسماء المستعارة باستخدام `FindAccountByAlias` أو `FindAliasesByAccountId`.

الأسماء المستعارة للأصول تسمّي تعريفات الأصول، لا أرصدة الحسابات الفردية. والأسماء المستعارة للأصول وللعقود روابط مباشرة من اسم مقروء إلى هدف معياري موجود. وتُضبط الأسماء المستعارة للأصول باستخدام `SetAssetDefinitionAlias`؛ ويجب أن يطابق جزء الاسم في الاسم المستعار قيمة `name` في تعريف الأصل. وتُضبط الأسماء المستعارة للعقود باستخدام `SetContractAlias`؛ ويجب أن تطابق مساحة بيانات الاسم المستعار مساحة البيانات المرمّزة في عنوان العقد. ويمكن أن يحمل كلا الربطين `lease_expiry_ms`؛ وبعد انتهاء الصلاحية يتوقفان عن الإشارة إلى الهدف حين تنقضي مهلة السماح البالغة 369 ساعة، ثم يُزالان من فهارس حالة العالم.

النطاقات ليس لها كائن `DomainAlias` منفصل. معرف النطاق هو بالفعل اسم مؤهل بمساحة البيانات مثل `payments.universal`. SNS يتتبع ملكية الإيجار لأسماء النطاقات في مساحة الأسماء `domain` ولأسماء مستعارة لمجالات البيانات في مساحة الأسماء `dataspace`. يجب أن يظل اسم المجال المستعار المحجوز `universal` معرفًا.

## مستندات ذات صلة {#related-docs}

| الموضوع | أين تجده |
| -------------------------------------- | ------------------------------------------- |
| النطاقات | [النطاقات](/ar/blockchain/domains.md) |
| الحسابات | [الحسابات](/ar/blockchain/accounts.md) |
| الأصول | [الأصول](/ar/blockchain/assets.md) |
| NFT                                   | [NFT](/ar/blockchain/nfts.md)                 |
| أصول العالم الحقيقي | [أصول العالم الحقيقي](/ar/blockchain/rwas.md) |
| البيانات الوصفية | [البيانات الوصفية](/ar/blockchain/metadata.md) |
| تعليمات التسجيل والنقل | [التعليمات](/ar/blockchain/instructions.md) |
| أذونات بيئة التشغيل | [الأذونات](/ar/blockchain/permissions.md) |
| قواعد التسمية | [اصطلاحات التسمية](/ar/reference/naming.md) |
