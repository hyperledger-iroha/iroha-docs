---
translation_locale: ru
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Модель данных {#data-model}

Iroha хранит состояние реестра в `World`. На этой странице показано, какие объекты содержит реестр, как они ссылаются друг на друга и как удобочитаемые псевдонимы соотносятся с точными идентификаторами. Модель данных первого релиза использует следующие канонические идентификаторы и сущности:

- домены имеют квалификацию пространства данных, например `payments.universal`
- аккаунты канонические и не содержат домена; ID аккаунта выводится из контроллера аккаунта
- у определений активов есть имя и может быть домен-владелец, но их канонический текстовый адрес — непрозрачный идентификатор Base58
- активы — это балансы аккаунтов по конкретному определению актива: либо для всего реестра, либо отдельно для каждого пространства данных
- NFT — это записи с единственным владельцем, ID с указанием домена и содержимым в виде метаданных
- RWA — это лоты со сгенерированными ID, которые представляют активы вне реестра и содержат текущего владельца, количество, происхождение, метаданные, удержания, заморозки и средства управления жизненным циклом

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

## Пример {#example}

В сети Iroha 3 `wonderland.universal` — это домен внутри пространства данных `universal`. Канонические аккаунты в этом примере управляются своими ключами или политиками и кодируются как ID аккаунтов I105 без домена. Удобочитаемые метки, такие как `alice@wonderland.universal`, — это отдельные псевдонимы, привязанные к этим ID. Определение актива с именем `rose` принадлежит `wonderland.universal`. Его канонический ID — адрес Base58, и именно этот адрес указывается в транзакциях.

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

## Псевдонимы {#aliases}

Псевдонимы — это имена для людей поверх канонических идентификаторов реестра. Они полезны на границах API, CLI, кошелька и обозревателя, но постоянными идентификаторами в строгих полях реестра остаются канонические ID.

| Объект | Каноническое обозначение | Литерал псевдонима | Базовая модель |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Аккаунт пользователя | `AccountId` без домена, закодированный как адрес I105 | `name@domain.dataspace` или `name@dataspace` | `AccountAlias`; основной псевдоним — `Account.label`, дополнительные псевдонимы — привязки |
| Определение актива | канонический адрес `AssetDefinitionId` в Base58 | `name#domain.dataspace` или `name#dataspace` | `AssetDefinitionAlias`, привязанный к определению актива |
| Контракт | канонический `ContractAddress` в Bech32m | `name::domain.dataspace` или `name::dataspace` | `ContractAlias`, привязанный к адресу развёрнутого контракта |
| Имя домена | `DomainId` в форме `domain.dataspace` | `domain.dataspace` | запись SNS в пространстве имён `domain` |
| Имя пространства данных | числовой `DataSpaceId` из активного каталога SORA Nexus | псевдоним пространства данных, например `universal` или `paynet` | запись пространства имён `dataspace` в SNS и активный каталог пространств данных |

Псевдонимы аккаунтов — это имена аккаунтов, которые видят пользователи. Они сохраняются при смене ключа аккаунта, потому что псевдоним указывает на активный ID аккаунта через индексы мирового состояния и записи о смене ключа. Псевдоним аккаунта арендуется у SNS, службы имён SORA, на ограниченный срок. Им управляют следующие инструкции:

| Инструкция | Назначение |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Арендовать псевдоним и привязать его к аккаунту за один шаг по согласованной вами цене |
| `RenewAliasLease` | Продлить аренду до её окончания |
| `ConfigureAliasAutoRenew` | Разрешить реестру продлевать аренду автоматически |
| `RebindAccountAlias` | Привязать принадлежащий вам псевдоним к другому аккаунту |
| `CompareAndSetPrimaryAccountAlias` | Выбрать основной псевдоним аккаунта, если его текущее значение совпадает с ожидаемым |

Читайте псевдонимы с помощью `FindAccountByAlias` или `FindAliasesByAccountId`.

Псевдонимы активов именуют определения активов, а не отдельные балансы аккаунтов. Псевдонимы активов и контрактов — это прямые привязки удобочитаемого имени к существующему каноническому объекту. Псевдонимы активов задаются инструкцией `SetAssetDefinitionAlias`; сегмент имени в псевдониме должен совпадать с полем `name` определения актива. Псевдонимы контрактов задаются инструкцией `SetContractAlias`; пространство данных псевдонима должно совпадать с пространством данных, закодированным в адресе контракта. Обе привязки могут содержать `lease_expiry_ms`; после истечения срока они перестают разрешаться, когда проходит льготный период в 369 часов, и удаляются из индексов мирового состояния.

Домены не имеют отдельного объекта `DomainAlias`. Идентификатор домена уже является именем, квалифицированным для пространства данных, таким как `payments.universal`. SNS отслеживает владение арендой для доменных имен в пространстве имён `domain` и для псевдонимов областей данных в пространстве имён `dataspace`. Зарезервированный псевдоним области данных `universal` должен оставаться определённым.

## Связанные документы {#related-docs}

| Тема | Где читать |
| -------------------------------------- | ------------------------------------------- |
| Домены | [Домены](/ru/blockchain/domains.md) |
| Аккаунты | [Аккаунты](/ru/blockchain/accounts.md) |
| Активы | [Активы](/ru/blockchain/assets.md) |
| NFT                                   | [NFT](/ru/blockchain/nfts.md)                 |
| Активы реального мира | [Активы реального мира](/ru/blockchain/rwas.md) |
| Метаданные | [Метаданные](/ru/blockchain/metadata.md) |
| Инструкции регистрации и перевода | [Инструкции](/ru/blockchain/instructions.md) |
| Разрешения среды выполнения | [Разрешения](/ru/blockchain/permissions.md) |
| Правила именования | [Соглашения об именовании](/ru/reference/naming.md) |
