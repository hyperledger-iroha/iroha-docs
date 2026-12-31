---
translation_locale: mn
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Өгөгдлийн загвар {#data-model}

Iroha бүртгэлийн төлөвийг `World`-д хадгалдаг. Энэ хуудас бүртгэл ямар объектуудыг хадгалдаг, тэдгээр нь бие биеэ хэрхэн заадаг, уншихад ойлгомжтой алиас яг тодорхой танигчтай хэрхэн холбогддогийг харуулна. Анхны хувилбарын өгөгдлийн загвар дараах каноник танигч болон объектуудыг ашигладаг:

- домэйнууд нь өгөгдөл сангийн эрх бүхий, жишээлбэл `payments.universal`
- дансууд каноник бөгөөд домэйнгүй; дансны ID-г дансны хянагчаас гаргана
- хөрөнгийн тодорхойлолт нэртэй бөгөөд эзэмшигч домэйнтэй байж болно, харин каноник текст хаяг нь битүү Base58 танигч юм
- хөрөнгө нь тодорхой хөрөнгийн тодорхойлолтод хамаарах, дансны эзэмшиж буй үлдэгдэл бөгөөд бүхэл бүртгэлд нэг эсвэл өгөгдлийн орон зай бүрд тусдаа байна
- NFT нь домэйнгоор тодотгосон ID, метадата агуулга бүхий, цор ганц эзэмшигчтэй бичлэгүүд юм
- RWA нь гинжээс гадуурх хөрөнгийг төлөөлдөг, үүсгэсэн ID-тай лотууд бөгөөд одоогийн эзэмшигч, хэмжээ, гарал үүсэл, метадата, барилт, царцаалт, амьдралын мөчлөгийн хяналттай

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

## Жишээ {#example}

Iroha 3 сүлжээнд `wonderland.universal` нь `universal` өгөгдлийн орон зай доторх домэйн юм. Энэ жишээний каноник данснуудыг түлхүүр эсвэл бодлого нь хянадаг бөгөөд домэйнгүй I105 дансны ID болгон кодолдог. `alice@wonderland.universal` зэрэг уншихад ойлгомжтой шошго нь эдгээр ID-тай холбогдсон тусдаа алиас юм. `rose` нэртэй хөрөнгийн тодорхойлолт `wonderland.universal`-д хамаарна. Каноник ID нь Base58 хаяг бөгөөд гүйлгээнүүд яг тэр хаягийг дамжуулдаг.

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

## Алиас {#aliases}

Алиас бол бүртгэлийн каноник танигчийн дээр нэмсэн, хүнд зориулсан нэр юм. API, CLI, хэтэвч, эксплорерын зааг дээр хэрэгтэй боловч бүртгэлийн хатуу шалгалттай талбарт хадгалдаг тогтвортой танигч нь каноник ID хэвээр байна.

| Объект | Каноник объект | Алиасын бичлэг | Тулгуурлах загвар |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Хэрэглэгчийн данс | I105 хаяг болгон кодолсон, домэйнгүй `AccountId` | `name@domain.dataspace` эсвэл `name@dataspace` | `AccountAlias`; үндсэн алиас нь `Account.label`, нэмэлт алиасууд нь холболт |
| Хөрөнгийн тодорхойлолт | каноник `AssetDefinitionId` Base58 хаяг | `name#domain.dataspace` эсвэл `name#dataspace` | хөрөнгийн тодорхойлолттой холбосон `AssetDefinitionAlias` |
| Гэрээ | каноник Bech32m `ContractAddress` | `name::domain.dataspace` эсвэл `name::dataspace` | байршуулсан гэрээний хаягтай холбосон `ContractAlias` |
| Домэйны нэр | `domain.dataspace` хэлбэртэй `DomainId` | `domain.dataspace` | SNS-ийн `domain` нэрийн орон зайн бичлэг |
| Өгөгдлийн орон зайн нэр | идэвхтэй SORA Nexus каталогоос авсан тоон `DataSpaceId` | `universal` эсвэл `paynet` зэрэг өгөгдлийн орон зайн өөр нэр | SNS-ийн `dataspace` нэрийн орон зайн бичлэг болон идэвхтэй өгөгдлийн орон зайн каталог |

Дансны алиас нь хэрэглэгчид харагдах дансны нэр юм. Алиас нь дэлхийн төлөвийн индекс болон дансны түлхүүр солилтын бичлэгээр дамжуулан идэвхтэй дансны ID-г заадаг тул дансны түлхүүр солигдсон ч хүчинтэй үлдэнэ. Дансны алиасыг SORA-ийн нэрийн үйлчилгээ болох SNS-ээс тодорхой хугацаагаар түрээсэлдэг. Дараах зааврууд түүнийг удирдана:

| Заавар | Юунд ашиглах |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Тохиролцсон үнээр алиас түрээслэж, нэг алхмаар дансанд холбох |
| `RenewAliasLease` | Түрээсийг дуусахаас нь өмнө сунгах |
| `ConfigureAliasAutoRenew` | Бүртгэлд түрээсийг автоматаар сунгах боломж олгох |
| `RebindAccountAlias` | Эзэмшдэг алиасаа өөр данс руу заалгах |
| `CompareAndSetPrimaryAccountAlias` | Дансны үндсэн алиас хүлээгдсэн утгатай хэвээр бол түүнийг сонгох |

Алиасуудыг `FindAccountByAlias` эсвэл `FindAliasesByAccountId`-ээр уншина уу.

Хөрөнгийн алиас нь тус тусын дансны үлдэгдлийг биш, хөрөнгийн тодорхойлолтыг нэрлэдэг. Хөрөнгийн алиас болон гэрээний алиас нь уншихад ойлгомжтой нэрийг одоо байгаа каноник зорилттой шууд холбодог. Хөрөнгийн алиасыг `SetAssetDefinitionAlias`-аар тохируулна; алиасын нэрийн хэсэг нь хөрөнгийн тодорхойлолтын `name`-тэй таарах ёстой. Гэрээний алиасыг `SetContractAlias`-аар тохируулна; алиасын өгөгдлийн орон зай нь гэрээний хаягт кодолсон өгөгдлийн орон зайтай таарах ёстой. Хоёр холболт хоёулаа `lease_expiry_ms`-тэй байж болно; хугацаа дууссаны дараа 369 цагийн хөнгөлөлтийн хугацаа өнгөрөхөд тэдгээр нь тодорхойлогдохоо больж, дэлхийн төлөвийн индексүүдээс цэвэрлэгдэнэ.

Домейнууд тусдаа `DomainAlias` объекттой биш юм. Домейны таних тэмдэг нь аль хэдийн өгөгдлийн сан-д тохирсон нэр байдаг, жишээ нь `payments.universal`. SNS нь түрээсийн эзэмшлийг хянадаг `domain` нэрийн сан дахь домэйн нэр болон `dataspace` нэрийн сан дахь өгөгдлийн сангийн орлуулгуудын хувьд. Хавсаргасан `universal` өгөгдлийн сангийн орлуулга заавал тодорхойлогдсон хэвээр байх ёстой.

## Холбоотой баримт бичиг {#related-docs}

| Сэдэв | Хаанаас үзэх |
| -------------------------------------- | ------------------------------------------- |
| Домэйн | [Домэйн](/mn/blockchain/domains.md) |
| Данс | [Данс](/mn/blockchain/accounts.md) |
| Хөрөнгө | [Хөрөнгө](/mn/blockchain/assets.md) |
| NFT                                   | [NFT](/mn/blockchain/nfts.md)                 |
| Бодит ертөнцийн хөрөнгө | [Бодит ертөнцийн хөрөнгө](/mn/blockchain/rwas.md) |
| Метадата | [Метадата](/mn/blockchain/metadata.md) |
| Бүртгэх, шилжүүлэх заавар | [Заавар](/mn/blockchain/instructions.md) |
| Рантаймын зөвшөөрөл | [Зөвшөөрөл](/mn/blockchain/permissions.md) |
| Нэрлэх дүрэм | [Нэрлэх дүрэм](/mn/reference/naming.md) |
