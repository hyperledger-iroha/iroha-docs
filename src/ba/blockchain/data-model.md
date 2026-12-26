---
translation_locale: ba
translation_source: /blockchain/data-model.md
translation_source_hash: be003770b5613f83003fafc6e31fa3bb9c33538c1e01cca72c228aa49404ea48
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# Мәғлүмәттәр моделе {#data-model}

Iroha реестр торошон `World` объектында һаҡлай. Был биттә реестрҙа ниндәй объекттар һаҡланыуы, уларҙың бер-береһенә нисек һылтаныуы һәм уҡырға уңайлы псевдонимдарҙың теүәл идентификаторҙарға нисек бәйләнеүе күрһәтелә. Тәүге сығарылыштың мәғлүмәттәр моделендә түбәндәге каноник идентификаторҙар һәм объекттар ҡулланыла:

- домен исемдәрендә мәғлүмәт киңлеге күрһәтелә, мәҫәлән, `payments.universal`
- аккаунттар каноник һәм доменһыҙ, аккаунт ID-һы уның контроллеры нигеҙендә иҫәпләнә
- һәр актив билдәләмәһенең исеме бар, ул берәй доменға ҡарарға ла мөмкин, әммә уның каноник текст адресы — эстәлеге асылмаған Base58 идентификаторы
- активтар — билдәле бер актив билдәләмәһе буйынса аккаунттарҙа тотош реестр өсөн йәки һәр мәғлүмәт киңлеге өсөн айырым һаҡланған баланстар
- NFT — һәр береһенең бер генә эйәһе булған, ID ҡиммәттәрендә домен күрһәтелгән һәм эстәлеге метамәғлүмәттәрҙән торған яҙмалар
- RWA — блокчейндан тыш активтарҙы кәүҙәләндергән, ID-һы автоматик рәүештә бирелгән лоттар. Уларға ағымдағы эйәһе, һаны, килеп сығышы, метамәғлүмәттәре, бер өлөшөн тотоп ҡалыу һәм туңдырыу тураһындағы мәғлүмәттәр, шулай уҡ йәшәү циклы менән идара итеү саралары инә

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

## Миҫал {#example}

Iroha 3 селтәрендә `wonderland.universal` — `universal` мәғлүмәт киңлегендәге домен. Был миҫалда каноник аккаунттар менән уларҙың асҡыстары йәки сәйәсәттәре аша идара итәләр, аккаунттар доменһыҙ I105 форматындағы аккаунт ID рәүешендә кодлана. `alice@wonderland.universal` кеүек уҡырға уңайлы тамғалар — ошо ID менән бәйләнгән айырым псевдонимдар. `rose` исемле актив билдәләмәһе `wonderland.universal` доменына ҡарай. Уның каноник ID-һы — Base58 адресы, транзакцияларҙа нәҡ ошо адрес тапшырыла.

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

## Псевдонимдар {#aliases}

Псевдонимдар — реестрҙың каноник идентификаторҙарына бәйләнгән, кешеләр өсөн уңайлы исемдәр. Улар API, CLI, янсыҡ һәм күҙәткес менән эшләгәндә уңайлы, әммә реестрҙың форматы ҡәтғи билдәләнгән ҡырҙарында тотороҡло идентификаторҙар булып элеккесә каноник ID ҡиммәттәре һаҡлана.

| Объект | Каноник ҡиммәте | Псевдонимдың яҙылышы | Нигеҙендәге модель |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Ҡулланыусы аккаунты | I105 адресы рәүешендә кодланған доменһыҙ `AccountId` | `name@domain.dataspace` йәки `name@dataspace` | `AccountAlias`. Төп псевдоним — `Account.label`, өҫтәмә псевдонимдар — бәйләнештәр |
| Актив билдәләмәһе | `AssetDefinitionId` өсөн каноник Base58 адресы | `name#domain.dataspace` йәки `name#dataspace` | Актив билдәләмәһенә бәйләнгән `AssetDefinitionAlias` |
| Контракт | Bech32m форматындағы каноник `ContractAddress` | `name::domain.dataspace` йәки `name::dataspace` | Йәйелдерелгән контракт адресына бәйләнгән `ContractAlias` |
| Домен исеме | `domain.dataspace` рәүешендәге `DomainId` | `domain.dataspace` | SNS системаһының `domain` исемдәр киңлегендәге яҙма |
| Мәғлүмәт киңлегенең исеме | Ғәмәлдәге Nexus каталогынан алынған һанлы `DataSpaceId` | `universal`, `paynet` йәки `zk` кеүек мәғлүмәт киңлеге псевдонимы | SNS системаһының `dataspace` исемдәр киңлегендәге яҙма һәм мәғлүмәт киңлектәренең ғәмәлдәге каталогы |

Аккаунт псевдонимдары — ҡулланыусы күргән аккаунт исемдәре. Аккаунттың асҡысы алмашынһа ла, улар һаҡлана, сөнки псевдоним глобаль торош индекстары һәм аккаунт асҡысын алмаштырыу яҙмалары аша ғәмәлдәге аккаунт ID-һына һылтана. Аккаунт псевдонимы SNS, йәғни SORA Name Service хеҙмәтенән билдәле бер мөҙҙәткә ҡуртымға алына. Уның менән түбәндәге инструкциялар ярҙамында идара итәләр:

| Инструкция | Тәғәйенләнеше |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Килешелгән хаҡҡа псевдонимды ҡуртымға алыу һәм уны бер үк аҙымда аккаунтҡа бәйләү |
| `RenewAliasLease` | Ҡуртым мөҙҙәтен ул бөткәнсе оҙайтыу |
| `ConfigureAliasAutoRenew` | Реестрға ҡуртым мөҙҙәтен автоматик рәүештә оҙайтырға рөхсәт итеү |
| `RebindAccountAlias` | Үҙегеҙ биләгән псевдонимды башҡа аккаунтҡа йүнәлтеү |
| `CompareAndSetPrimaryAccountAlias` | Әлеге ҡиммәте һеҙ көткәнсә булһа, аккаунттың төп псевдонимын һайлау |

Псевдонимдарҙы `FindAccountByAlias` йәки `FindAliasesByAccountId` ярҙамында уҡығыҙ.

Актив псевдонимдары айырым аккаунттарҙың баланстарына түгел, актив билдәләмәләренә исем бирә. Актив һәм контракт псевдонимдары уҡырға уңайлы исемде ғәмәлдәге каноник объектҡа туранан-тура бәйләй. Актив псевдонимдарын `SetAssetDefinitionAlias` ярҙамында билдәләйҙәр. Псевдонимдың исем өлөшө актив билдәләмәһендәге `name` ҡиммәтенә тап килергә тейеш. Контракт псевдонимдарын `SetContractAlias` ярҙамында билдәләйҙәр. Псевдонимдың мәғлүмәт киңлеге контракт адресында кодланған мәғлүмәт киңлегенә тап килергә тейеш. Ике бәйләнештә лә `lease_expiry_ms` ҡыры булыуы мөмкин. Ҡуртым мөҙҙәте үтеп, 369 сәғәтлек ташламалы осор тамамланғас, был псевдонимдар буйынса объекттарҙы табып булмай һәм бәйләнештәр глобаль торош индекстарынан юйыла.

Домендар өсөн айырым `DomainAlias` объекты юҡ. Домен идентификаторы үҙе үк `payments.universal` кеүек мәғлүмәт киңлеге күрһәтелгән исем. SNS домен исемдәрен кем ҡуртымға алғанын `domain` исемдәр киңлегендә, ә мәғлүмәт киңлектәренең псевдонимдарын кем ҡуртымға алғанын `dataspace` исемдәр киңлегендә күҙәтә. Мәғлүмәт киңлеге өсөн резервҡа алынған `universal` псевдонимы һәр саҡ билдәләнгән булырға тейеш.

## Бәйле документтар {#related-docs}

| Тема | Ҡайҙа ҡарарға |
| -------------------------------------- | ------------------------------------------- |
| Домендар | [Домендар](/ba/blockchain/domains.md) |
| Аккаунттар | [Аккаунттар](/ba/blockchain/accounts.md) |
| Активтар | [Активтар](/ba/blockchain/assets.md) |
|NFT | [NFT](/ba/blockchain/nfts.md) |
| Реаль донъялағы активтар | [Реаль донъялағы активтар](/ba/blockchain/rwas.md) |
| Метамәғлүмәттәр | [Метамәғлүмәттәр](/ba/blockchain/metadata.md) |
| Теркәү һәм күсереү инструкциялары | [Инструкциялар](/ba/blockchain/instructions.md) |
| Башҡарыу мөхитендәге рөхсәттәр | [Рөхсәттәр](/ba/blockchain/permissions.md) |
| Исем биреү ҡағиҙәләре | [Исем биреү ҡағиҙәләре](/ba/reference/naming.md) |
