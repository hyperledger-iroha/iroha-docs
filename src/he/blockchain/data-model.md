---
translation_locale: he
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# מודל נתונים {#data-model}

Iroha שומרת את מצב ספר החשבונות ב-`World`. בדף הזה תראו אילו אובייקטים ספר החשבונות מכיל, איך הם מפנים זה לזה ואיך כינויים קריאים קשורים למזהים המדויקים. מודל הנתונים של הגרסה הראשונה משתמש בזהויות ובישויות הקנוניות האלה:

- דומנים מוכשרים למרחב נתונים, למשל `payments.universal`
- חשבונות הם קנוניים וללא דומיין; מזהה החשבון נגזר מבקר החשבון
- להגדרות נכסים יש שם, וייתכן שיש להן דומיין בעלים, אבל הכתובת הטקסטואלית הקנונית שלהן היא מזהה Base58 אטום
- נכסים הם יתרות שחשבונות מחזיקים עבור הגדרת נכס מסוימת, לכל ספר החשבונות או בנפרד לכל מרחב נתונים
- NFT הם רשומות בבעלות ייחודית, עם מזהים שמציינים דומיין ותוכן של מטא-נתונים
- RWA הם מנות עם מזהה שנוצר אוטומטית, שמייצגות נכסים מחוץ לשרשרת, עם בעלים נוכחי, כמות, מקור, מטא-נתונים, עיכובים, הקפאות ובקרות על מחזור החיים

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

## דוגמה {#example}

ברשת Iroha 3, `wonderland.universal` הוא דומיין בתוך מרחב הנתונים `universal`. החשבונות הקנוניים בדוגמה הזאת נשלטים בידי המפתחות או המדיניות שלהם, ומקודדים כמזהי חשבון I105 ללא דומיין. תוויות קריאות כגון `alice@wonderland.universal` הן כינויים נפרדים הקשורים למזהים האלה. הגדרת הנכס בשם `rose` שייכת ל-`wonderland.universal`. המזהה הקנוני שלה הוא כתובת Base58, והכתובת הזאת היא מה שהעסקאות נושאות.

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

## כינויים {#aliases}

כינויים הם שמות לשימוש של בני אדם, שמונחים מעל המזהים הקנוניים של ספר החשבונות. הם שימושיים בגבולות של ה-API, ה-CLI, הארנק והסייר, אבל המזהים הקנוניים נשארים המזהים היציבים שנשמרים בשדות קפדניים של ספר החשבונות.

| יעד | היעד הקנוני | ליטרל הכינוי | המודל שמאחוריו |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| חשבון משתמש | `AccountId` ללא דומיין, מקודד ככתובת I105 | `name@domain.dataspace` או `name@dataspace` | `AccountAlias`; הכינוי הראשי הוא `Account.label`, וכינויים נוספים הם קישורים |
| הגדרת נכס | כתובת Base58 קנונית מסוג `AssetDefinitionId` | `name#domain.dataspace` או `name#dataspace` | `AssetDefinitionAlias` שמקושר להגדרת נכס |
| חוזה | `ContractAddress` קנונית ב-Bech32m | `name::domain.dataspace` או `name::dataspace` | `ContractAlias` שמקושר לכתובת של חוזה פרוס |
| שם דומיין | `DomainId` בצורה `domain.dataspace` | `domain.dataspace` | רשומה במרחב השמות `domain` של SNS |
| שם מרחב הנתונים | `DataSpaceId` מספרי מתוך קטלוג SORA Nexus הפעיל | כינוי למרחב נתונים, כגון `universal` או `paynet` | רשומת מרחב השמות `dataspace` ב־SNS יחד עם קטלוג מרחבי הנתונים הפעיל |

כינויי חשבון הם שמות החשבון שהמשתמשים רואים. הם שורדים החלפת מפתחות של החשבון, מפני שהכינוי מצביע על מזהה החשבון הפעיל דרך אינדקסים של מצב העולם ורשומות של החלפת מפתחות. כינוי חשבון נחכר מ-SNS, שירות השמות של SORA, לזמן מוגבל. ההוראות האלה מנהלות אותו:

| הוראה | למה היא משמשת |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | לחכור כינוי ולקשור אותו לחשבון בשלב אחד, במחיר שהסכמתם לו |
| `RenewAliasLease` | להאריך את החכירה לפני שהיא מסתיימת |
| `ConfigureAliasAutoRenew` | לתת לספר החשבונות לחדש את החכירה אוטומטית |
| `RebindAccountAlias` | להפנות לחשבון אחר כינוי שאתם מחזיקים |
| `CompareAndSetPrimaryAccountAlias` | לבחור את הכינוי הראשי של החשבון, אם הערך הנוכחי הוא עדיין מה שאתם מצפים לו |

קראו כינויים באמצעות `FindAccountByAlias` או `FindAliasesByAccountId`.

כינויי נכסים נותנים שם להגדרות נכסים, לא ליתרות של חשבונות מסוימים. כינויי נכסים וכינויי חוזים הם קישורים ישירים משם קריא ליעד קנוני קיים. כינויי נכסים נקבעים באמצעות `SetAssetDefinitionAlias`; מקטע השם של הכינוי חייב להתאים ל-`name` של הגדרת הנכס. כינויי חוזים נקבעים באמצעות `SetContractAlias`; מרחב הנתונים של הכינוי חייב להתאים למרחב הנתונים המקודד בכתובת החוזה. שני סוגי הקישורים יכולים לשאת `lease_expiry_ms`; אחרי התפוגה הם מפסיקים להיפתר כשחולף חלון החסד של 369 שעות, ונמחקים מהאינדקסים של מצב העולם.

לדומיינים אין אובייקט נפרד `DomainAlias`. מזהד דומיין הוא כבר שם מיומן למרחב נתונים כגון `payments.universal`. SNS מעקב על רכישת השכרה עבור שמות דומנים במרחב שמות `domain` ולתכונות כינויים של מרחב נתונים במרחב המודעים `dataspace`. שמה של חלל הנתונים `universal` צריך להישאר מוגדר.

## מסמכים קשורים {#related-docs}

| נושא | לאן לפנות |
| -------------------------------------- | ------------------------------------------- |
| דומיינים | [דומיינים](/he/blockchain/domains.md) |
| חשבונות | [חשבונות](/he/blockchain/accounts.md) |
| נכסים | [נכסים](/he/blockchain/assets.md) |
|NFT | [NFT](/he/blockchain/nfts.md) |
| נכסים מהעולם האמיתי | [נכסים מהעולם האמיתי](/he/blockchain/rwas.md) |
| מטא-נתונים | [מטא-נתונים](/he/blockchain/metadata.md) |
| הוראות רישום והעברה | [הוראות](/he/blockchain/instructions.md) |
| הרשאות בסביבת הריצה | [הרשאות](/he/blockchain/permissions.md) |
| מוסכמות למתן שמות | [מוסכמות למתן שמות](/he/reference/naming.md) |
