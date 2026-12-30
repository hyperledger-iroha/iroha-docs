---
translation_locale: hy
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Տվյալների մոդել {#data-model}

Iroha-ն մատյանի վիճակը պահում է `World`-ում։ Այս էջը ցույց է տալիս, թե ինչ օբյեկտներ կան մատյանում, ինչպես են դրանք հղում կատարում միմյանց և ինչպես են ընթեռնելի այլանունները կապվում ճշգրիտ նույնացուցիչներին։ Առաջին թողարկման տվյալների մոդելն օգտագործում է հետևյալ կանոնիկ ինքնություններն ու միավորները՝

- Դոմեյնները տվյալների տարածքի համար նախատեսված են, օրինակ՝ `payments.universal`
- հաշիվները կանոնիկ են և դոմեն չեն պարունակում. հաշվի ID-ն ածանցվում է հաշվի վերահսկիչից
- ակտիվների սահմանումներն ունեն անուն և կարող են ունենալ սեփականատեր դոմեն, սակայն դրանց կանոնիկ տեքստային հասցեն անթափանց Base58 նույնացուցիչ է
- ակտիվները հաշիվների պահած մնացորդներ են ակտիվի կոնկրետ սահմանման համար՝ կա՛մ ամբողջ մատյանի, կա՛մ առանձին յուրաքանչյուր տվյալների տարածքի կտրվածքով
- NFT-ները եզակի սեփականատեր ունեցող գրառումներ են՝ դոմենը ներառող ID-ներով և մետատվյալների տեսքով բովանդակությամբ
- RWA-ները գեներացված ID-ով լոտեր են, որոնք ներկայացնում են արտաշղթայական ակտիվներ՝ ընթացիկ սեփականատիրոջ, քանակի, ծագման, մետատվյալների, պահումների, սառեցումների և կենսացիկլի կառավարման տվյալներով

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

## Օրինակ {#example}

Iroha 3 ցանցում `wonderland.universal`-ը `universal` տվյալների տարածքի ներսում գտնվող դոմեն է։ Այս օրինակի կանոնիկ հաշիվները կառավարվում են իրենց բանալիներով կամ քաղաքականություններով և կոդավորված են որպես դոմեն չպարունակող I105 հաշվի ID-ներ։ Ընթեռնելի պիտակները, օրինակ՝ `alice@wonderland.universal`-ը, այդ ID-ներին կապված առանձին այլանուններ են։ `rose` անունով ակտիվի սահմանումը պատկանում է `wonderland.universal`-ին։ Դրա կանոնիկ ID-ն Base58 հասցե է, և գործարքները կրում են հենց այդ հասցեն։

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

## Այլանուններ {#aliases}

Այլանունները մարդու համար նախատեսված անուններ են մատյանի կանոնիկ նույնացուցիչների վրա։ Դրանք օգտակար են API-ի, CLI-ի, դրամապանակի և էքսփլորերի սահմաններում, սակայն մատյանի խիստ դաշտերում պահվող կայուն նույնացուցիչները մնում են կանոնիկ ID-ները։

| Թիրախ | Կանոնիկ թիրախ | Այլանունի գրառում | Հիմքում ընկած մոդել |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Օգտատիրոջ հաշիվ | դոմեն չպարունակող `AccountId`՝ կոդավորված որպես I105 հասցե | `name@domain.dataspace` կամ `name@dataspace` | `AccountAlias`. հիմնական այլանունը `Account.label`-ն է, լրացուցիչ այլանունները կապակցումներ են |
| Ակտիվի սահմանում | կանոնիկ `AssetDefinitionId` Base58 հասցե | `name#domain.dataspace` կամ `name#dataspace` | ակտիվի սահմանմանը կապված `AssetDefinitionAlias` |
| Պայմանագիր | կանոնիկ Bech32m `ContractAddress` | `name::domain.dataspace` կամ `name::dataspace` | `ContractAlias`՝ կապված պայմանագրի տեղակայված հասցեին |
| Դոմենի անուն | `DomainId`՝ `domain.dataspace` ձևով | `domain.dataspace` | SNS-ի `domain` անվանատարածքի գրառում |
| Տվյալների տարածքի անուն | թվային `DataSpaceId`՝ SORA Nexus-ի ակտիվ կատալոգից | տվյալների տարածքի այլանուն, օրինակ՝ `universal` կամ `paynet` | SNS-ի `dataspace` անվանատարածքի գրառում և տվյալների տարածքների ակտիվ կատալոգ |

Հաշիվների այլանունները հաշիվների՝ օգտատերերին տեսանելի անուններն են։ Դրանք պահպանվում են հաշվի բանալիների փոխարինումից հետո, քանի որ այլանունը մատնանշում է հաշվի ակտիվ ID-ն՝ գլոբալ վիճակի ինդեքսների և հաշվի բանալիների փոխարինման գրառումների միջոցով։ Հաշվի այլանունը սահմանափակ ժամկետով վարձակալվում է SNS-ից՝ SORA-ի անունների ծառայությունից։ Այն կառավարում են հետևյալ հրահանգները՝

| Հրահանգ | Ինչի համար է |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Մեկ քայլով վարձակալել այլանուն և կապել այն հաշվին՝ ձեր համաձայնեցրած գնով |
| `RenewAliasLease` | Երկարաձգել վարձակալությունը նախքան դրա ավարտը |
| `ConfigureAliasAutoRenew` | Թույլ տալ մատյանին վարձակալությունը երկարաձգել ավտոմատ կերպով |
| `RebindAccountAlias` | Ձեր ունեցած այլանունը կապել մեկ այլ հաշվի |
| `CompareAndSetPrimaryAccountAlias` | Ընտրել հաշվի հիմնական այլանունը, եթե այն դեռ ունի ձեր ակնկալած արժեքը |

Այլանունները կարդացեք `FindAccountByAlias`-ով կամ `FindAliasesByAccountId`-ով։

Ակտիվների այլանունները վերաբերում են ակտիվների սահմանումներին, ոչ թե առանձին հաշիվների մնացորդներին։ Ակտիվների և պայմանագրերի այլանունները ընթեռնելի անվան ուղիղ կապակցումներ են գոյություն ունեցող կանոնիկ թիրախին։ Ակտիվների այլանունները սահմանվում են `SetAssetDefinitionAlias`-ով. այլանվան անվանական մասը պետք է համընկնի ակտիվի սահմանման `name`-ի հետ։ Պայմանագրերի այլանունները սահմանվում են `SetContractAlias`-ով. այլանվան տվյալների տարածքը պետք է համընկնի պայմանագրի հասցեում կոդավորված տվյալների տարածքի հետ։ Երկու կապակցումներն էլ կարող են ունենալ `lease_expiry_ms`. ժամկետը լրանալուց հետո դրանք դադարում են լուծվել, երբ ավարտվում է 369-ժամյա արտոնյալ ժամանակահատվածը, և հեռացվում են գլոբալ վիճակի ինդեքսներից։

Դոմեյնները չունեն առանձին `DomainAlias` օբյեկտ: Դոմեյնի նույնականացողը արդեն տվյալների տարածքի համար որակավորված անուն է, ինչպիսիք են `payments.universal`. SNS-ը հետեւում է տիրույթի անունների վարձակալության սեփականությանը `domain` անվան տարածքում եւ տվյալների տարածության կեղծանունների համար `dataspace` անվան տարածությունում: Պահանջված `universal` տվյալների տարածքի alias- ը պետք է մնում է սահմանված:

## Հարակից փաստաթղթեր {#related-docs}

| Թեմա | Որտեղ կարդալ |
| -------------------------------------- | ------------------------------------------- |
| Դոմեններ | [Դոմեններ](/hy/blockchain/domains.md) |
| Հաշիվներ | [Հաշիվներ](/hy/blockchain/accounts.md) |
| Ակտիվներ | [Ակտիվներ](/hy/blockchain/assets.md) |
|NFT | [NFT](/hy/blockchain/nfts.md) |
| Իրական աշխարհի ակտիվներ | [Իրական աշխարհի ակտիվներ](/hy/blockchain/rwas.md) |
| Մետատվյալներ | [Մետատվյալներ](/hy/blockchain/metadata.md) |
| Գրանցման և փոխանցման հրահանգներ | [Հրահանգներ](/hy/blockchain/instructions.md) |
| Կատարման միջավայրի թույլտվություններ | [Թույլտվություններ](/hy/blockchain/permissions.md) |
| Անվանման կանոններ | [Անվանման կանոններ](/hy/reference/naming.md) |
