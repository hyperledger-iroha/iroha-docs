---
translation_locale: kk
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Деректер моделі {#data-model}

Iroha тізілім күйін `World` құрылымында сақтайды. Бұл бет тізілімде қандай нысандар бар екенін, олардың бір-біріне қалай сілтеме жасайтынын және оқуға ыңғайлы бүркеншік аттардың нақты идентификаторлармен қалай байланысатынын көрсетеді. Оның бірінші шығарылымдағы деректер моделі мына канондық идентификаторлар мен нысандарды пайдаланады:

- домендер деректер кеңістігімен сертификатталған, мысалы `payments.universal`
- аккаунттар канондық әрі доменсіз; аккаунт ID-і аккаунт контроллерінен шығарылады
- актив анықтамаларының атауы бар және иелік ететін домені болуы мүмкін, бірақ олардың канондық мәтіндік мекенжайы — мазмұны көрінбейтін Base58 идентификаторы
- активтер — аккаунттардың нақты актив анықтамасы бойынша бүкіл тізілімге ортақ немесе әр деректер кеңістігіне бөлек ұстайтын баланстары
- NFT — домен көрсетілген ID мәндері мен метадерек мазмұны бар, жалғыз иесі болатын жазбалар
- RWA — ID-і автоматты түрде жасалатын, блокчейннен тыс активтерді білдіретін лоттар; оларда ағымдағы ие, мөлшер, шығу тегі, метадеректер, уақытша ұстап қалулар, мұздатулар және өмірлік циклді басқару құралдары болады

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

## Мысал {#example}

Iroha 3 желісінде `wonderland.universal` — `universal` деректер кеңістігіндегі домен. Бұл мысалдағы канондық аккаунттарды олардың кілттері немесе саясаттары басқарады және олар доменсіз I105 аккаунт ID түрінде кодталады. `alice@wonderland.universal` сияқты оқуға ыңғайлы белгілер — сол идентификаторларға байланған бөлек бүркеншік аттар. `rose` атты актив анықтамасы `wonderland.universal` доменіне тиесілі. Оның канондық ID-і — Base58 мекенжайы, транзакцияларда да дәл сол мекенжай беріледі.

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

## Бүркеншік аттар {#aliases}

Бүркеншік аттар — канондық тізілім идентификаторларының үстіне қойылған, адамға арналған атаулар. Олар API, CLI, әмиян және блокчейн шолғышы шекараларында пайдалы, бірақ қатаң тізілім өрістерінде сақталатын тұрақты идентификаторлар бұрынғыдай канондық ID болып қалады.

| Нысан | Канондық нысан | Бүркеншік ат литералы | Негізіндегі модель |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Пайдаланушы аккаунты | I105 мекенжайы түрінде кодталған доменсіз `AccountId` | `name@domain.dataspace` немесе `name@dataspace` | `AccountAlias`; негізгі бүркеншік ат — `Account.label`, қосымша бүркеншік аттар — байланыстар |
| Актив анықтамасы | канондық `AssetDefinitionId` Base58 мекенжайы | `name#domain.dataspace` немесе `name#dataspace` | актив анықтамасына байланған `AssetDefinitionAlias` |
| Келісімшарт | канондық Bech32m `ContractAddress` | `name::domain.dataspace` немесе `name::dataspace` | орналастырылған келісімшарт мекенжайына байланған `ContractAlias` |
| Домен атауы | `domain.dataspace` түріндегі `DomainId` | `domain.dataspace` | SNS `domain` атаулар кеңістігінің жазбасы |
| Деректер кеңістігінің атауы | белсенді SORA Nexus каталогындағы сандық `DataSpaceId` | `universal` немесе `paynet` сияқты деректер кеңістігінің балама атауы | SNS жүйесінің `dataspace` атаулар кеңістігіндегі жазба және деректер кеңістіктерінің белсенді каталогы |

Аккаунттың бүркеншік аттары — пайдаланушыларға көрінетін аккаунт атаулары. Олар аккаунт кілті ауыстырылғаннан кейін де сақталады, себебі бүркеншік ат жаһандық күй индекстері мен аккаунт кілтін ауыстыру жазбалары арқылы белсенді аккаунт ID-іне сілтейді. Аккаунттың бүркеншік аты SNS, яғни SORA Name Service қызметінен шектеулі мерзімге жалға алынады. Оны мына нұсқаулар басқарады:

| Нұсқау | Не үшін пайдаланылады |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Өзіңіз келіскен бағамен бүркеншік атты бір қадамда жалға алып, аккаунтқа байлау |
| `RenewAliasLease` | Жалдау мерзімін аяқталғанға дейін ұзарту |
| `ConfigureAliasAutoRenew` | Тізілімге жалдау мерзімін автоматты түрде ұзартуға рұқсат беру |
| `RebindAccountAlias` | Өзіңізге тиесілі бүркеншік атты басқа аккаунтқа бағыттау |
| `CompareAndSetPrimaryAccountAlias` | Аккаунттың негізгі бүркеншік атын, егер оның мәні әлі сіз күткендей болса, таңдау |

Бүркеншік аттарды `FindAccountByAlias` немесе `FindAliasesByAccountId` арқылы оқыңыз.

Активтердің бүркеншік аттары жеке аккаунт баланстарын емес, актив анықтамаларын атайды. Актив пен келісімшарттың бүркеншік аттары — оқуға ыңғайлы атауды бар канондық нысанмен тікелей байланыстыру. Активтің бүркеншік аты `SetAssetDefinitionAlias` арқылы орнатылады; бүркеншік аттың атау бөлігі актив анықтамасының `name` мәніне сәйкес келуі тиіс. Келісімшарттың бүркеншік аты `SetContractAlias` арқылы орнатылады; бүркеншік аттағы деректер кеңістігі келісімшарт мекенжайында кодталған деректер кеңістігіне сәйкес келуі тиіс. Екі байланыста да `lease_expiry_ms` болуы мүмкін; мерзімі өтіп, 369 сағаттық жеңілдік кезеңі аяқталғаннан кейін олар бойынша нысанды табу мүмкін болмайды және олар жаһандық күй индекстерінен тазартылады.

Домендердің жеке `DomainAlias` объектісі жоқ. Домен идентификаторы деректер кеңістігімен анықталған ат болып табылады, мысалы, `payments.universal`. SNS жалдау меншіклін қадағалайды `domain` кеңістігінде домен аттары үшін және `dataspace` кеңістігінде деректер кеңістігі лақап аттары үшін. Брондалған `universal` деректер кеңістігінің лақап аты анықталған күйінде қалуы керек.

## Қатысты құжаттар {#related-docs}

| Тақырып | Қай бетті қарау керек |
| -------------------------------------- | ------------------------------------------- |
| Домендер | [Домендер](/kk/blockchain/domains.md) |
| Аккаунттар | [Аккаунттар](/kk/blockchain/accounts.md) |
| Активтер | [Активтер](/kk/blockchain/assets.md) |
| NFT                                   | [NFT](/kk/blockchain/nfts.md)                 |
| Нақты әлем активтері | [Нақты әлем активтері](/kk/blockchain/rwas.md) |
| Метадеректер | [Метадеректер](/kk/blockchain/metadata.md) |
| Тіркеу және аудару нұсқаулары | [Нұсқаулар](/kk/blockchain/instructions.md) |
| Орындау ортасының рұқсаттары | [Рұқсаттар](/kk/blockchain/permissions.md) |
| Атау беру ережелері | [Атау беру ережелері](/kk/reference/naming.md) |
