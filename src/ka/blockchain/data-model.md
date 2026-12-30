---
translation_locale: ka
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# მონაცემთა მოდელი {#data-model}

Iroha რეესტრის მდგომარეობას `World`-ში ინახავს. ამ გვერდზე ნახავთ, რა ობიექტებს შეიცავს რეესტრი, როგორ მიუთითებს ისინი ერთმანეთზე და რა კავშირი აქვს წაკითხვად ფსევდონიმებს ზუსტ იდენტიფიკატორებთან. პირველი ვერსიის მონაცემთა მოდელი შემდეგ კანონიკურ იდენტობებსა და ობიექტებს იყენებს:

- დომენები მონაცემთა სივრცით კვალიფიცირდება, მაგალითად `payments.universal`
- ანგარიშები კანონიკურია და დომენს არ შეიცავს; ანგარიშის ID ანგარიშის კონტროლერიდან გამოითვლება
- აქტივების განსაზღვრებებს სახელი აქვს და შეიძლება მფლობელი დომენიც ჰქონდეს, მაგრამ მათი კანონიკური ტექსტური მისამართი გაუმჭვირვალე Base58 იდენტიფიკატორია
- აქტივები ბალანსებია, რომლებსაც ანგარიშები აქტივის კონკრეტული განსაზღვრებისთვის ფლობს, მთელი რეესტრისთვის ერთად ან თითოეული მონაცემთა სივრცისთვის ცალ-ცალკე
- NFT უნიკალური მფლობელის მქონე ჩანაწერებია, დომენით დაზუსტებული ID-ებითა და მეტამონაცემების სახით შენახული შიგთავსით
- RWA გენერირებული ID-ის მქონე ლოტებია, რომლებიც ჯაჭვის გარეთ არსებულ აქტივებს წარმოადგენს და შეიცავს მიმდინარე მფლობელს, რაოდენობას, წარმომავლობას, მეტამონაცემებს, დაკავებებს, გაყინვებსა და სასიცოცხლო ციკლის კონტროლს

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

## მაგალითი {#example}

Iroha 3 ქსელში `wonderland.universal` დომენია მონაცემთა სივრცის `universal` შიგნით. ამ მაგალითის კანონიკურ ანგარიშებს მათი გასაღებები ან პოლიტიკები აკონტროლებს და ისინი დომენის გარეშე I105 ანგარიშის ID-ებად არის კოდირებული. წაკითხვადი სახელები, მაგალითად `alice@wonderland.universal`, ამ ID-ებზე მიბმული ცალკე ფსევდონიმებია. აქტივის განსაზღვრება სახელად `rose` ეკუთვნის `wonderland.universal`-ს. მისი კანონიკური ID Base58 მისამართია და ტრანზაქციებში სწორედ ეს მისამართი იწერება.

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

## ფსევდონიმები {#aliases}

ფსევდონიმები ადამიანისთვის განკუთვნილი სახელებია, რომლებიც რეესტრის კანონიკურ იდენტიფიკატორებს ემატება. ისინი სასარგებლოა API-ის, CLI-ის, საფულისა და ექსპლორერის საზღვარზე, მაგრამ რეესტრის მკაცრ ველებში შენახულ სტაბილურ იდენტიფიკატორებად კანონიკური ID-ები რჩება.

| ობიექტი | კანონიკური ობიექტი | ფსევდონიმის ლიტერალი | რას ეფუძნება |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| მომხმარებლის ანგარიში | `AccountId` დომენის გარეშე, I105 მისამართად კოდირებული | `name@domain.dataspace` ან `name@dataspace` | `AccountAlias`; ძირითადი ფსევდონიმია `Account.label`, დამატებითი ფსევდონიმები კი მიბმებია |
| აქტივის განსაზღვრება | კანონიკური `AssetDefinitionId`, Base58 მისამართი | `name#domain.dataspace` ან `name#dataspace` | `AssetDefinitionAlias`, მიბმული აქტივის განსაზღვრებაზე |
| კონტრაქტი | კანონიკური Bech32m `ContractAddress` | `name::domain.dataspace` ან `name::dataspace` | `ContractAlias`, მიბმული განთავსებული კონტრაქტის მისამართზე |
| დომენის სახელი | `DomainId` ფორმით `domain.dataspace` | `domain.dataspace` | SNS ჩანაწერი სახელთა სივრცეში `domain` |
|მონაცემთა სივრცის სახელი |აქტიური SORA Nexus კატალოგის რიცხვითი `DataSpaceId` |მონაცემთა სივრცის ალიასი, მაგალითად `universal` ან `paynet` |SNS-ის `dataspace` სახელთა სივრცის ჩანაწერი და მონაცემთა სივრცეების აქტიური კატალოგი |

ანგარიშის ფსევდონიმები მომხმარებლისთვის ხილული ანგარიშის სახელებია. ისინი ანგარიშის გასაღების შეცვლის შემდეგაც ძალაში რჩება, რადგან ფსევდონიმი აქტიური ანგარიშის ID-ზე გლობალური მდგომარეობის ინდექსებითა და გასაღების შეცვლის ჩანაწერებით მიუთითებს. ანგარიშის ფსევდონიმს შეზღუდული ვადით SNS-ისგან, SORA Name Service-ისგან, იჯარით იღებენ. მას ეს ინსტრუქციები მართავს:

| ინსტრუქცია | დანიშნულება |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | ფსევდონიმის იჯარით აღება და ანგარიშზე მიბმა ერთი ნაბიჯით, თქვენ მიერ დათანხმებულ ფასად |
| `RenewAliasLease` | იჯარის გაგრძელება მის დასრულებამდე |
| `ConfigureAliasAutoRenew` | რეესტრისთვის იჯარის ავტომატურად გაგრძელების ნების მიცემა |
| `RebindAccountAlias` | თქვენს მფლობელობაში მყოფი ფსევდონიმის სხვა ანგარიშზე მიბმა |
| `CompareAndSetPrimaryAccountAlias` | ანგარიშის ძირითადი ფსევდონიმის არჩევა, თუ მას კვლავ თქვენთვის მოსალოდნელი მნიშვნელობა აქვს |

ფსევდონიმები წაიკითხეთ `FindAccountByAlias`-ით ან `FindAliasesByAccountId`-ით.

აქტივების ფსევდონიმები აქტივების განსაზღვრებებს ასახელებს და არა ანგარიშების ცალკეულ ბალანსებს. აქტივებისა და კონტრაქტების ფსევდონიმები წაკითხვადი სახელის პირდაპირი მიბმებია არსებულ კანონიკურ სამიზნეზე. აქტივის ფსევდონიმს `SetAssetDefinitionAlias` აყენებს; ფსევდონიმის სახელის სეგმენტი აქტივის განსაზღვრების `name`-ს უნდა ემთხვეოდეს. კონტრაქტის ფსევდონიმს `SetContractAlias` აყენებს; ფსევდონიმის მონაცემთა სივრცე კონტრაქტის მისამართში კოდირებულ მონაცემთა სივრცეს უნდა ემთხვეოდეს. ორივე მიბმას შეიძლება ჰქონდეს `lease_expiry_ms`; ვადის გასვლის შემდეგ, როცა 369-საათიანი საშეღავათო პერიოდი ამოიწურება, ისინი აღარ მუშაობს და გლობალური მდგომარეობის ინდექსებიდან იშლება.

დომენს ცალკე `DomainAlias` ობიექტი არ აქვს. დომენის იდენტიფიკატორი უკვე მონაცემთა სივრცით კვალიფიცირებული სახელია, მაგალითად `payments.universal`. SNS `domain` სახელთა სივრცეში დომენის სახელების, ხოლო `dataspace` სახელთა სივრცეში მონაცემთა სივრცის ალიასების იჯარის მფლობელობას აღრიცხავს. დაცული `universal` მონაცემთა სივრცის ალიასი ყოველთვის განსაზღვრული უნდა დარჩეს.

## დაკავშირებული დოკუმენტები {#related-docs}

| თემა | სად წაიკითხოთ |
| -------------------------------------- | ------------------------------------------- |
| დომენები | [დომენები](/ka/blockchain/domains.md) |
| ანგარიშები | [ანგარიშები](/ka/blockchain/accounts.md) |
| აქტივები | [აქტივები](/ka/blockchain/assets.md) |
|NFT |[NFT](/ka/blockchain/nfts.md) |
| რეალური აქტივები | [რეალური აქტივები](/ka/blockchain/rwas.md) |
| მეტამონაცემები | [მეტამონაცემები](/ka/blockchain/metadata.md) |
| რეგისტრაციისა და გადარიცხვის ინსტრუქციები | [ინსტრუქციები](/ka/blockchain/instructions.md) |
| შესრულების გარემოს უფლებები | [უფლებები](/ka/blockchain/permissions.md) |
| სახელდების წესები | [სახელდების წესები](/ka/reference/naming.md) |
