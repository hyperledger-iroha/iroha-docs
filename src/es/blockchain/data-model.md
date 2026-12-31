---
translation_locale: es
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Modelo de datos {#data-model}

Iroha guarda el estado del libro mayor en `World`. Esta página muestra qué objetos contiene el libro mayor, cómo se refieren unos a otros y cómo se relacionan los alias legibles con los identificadores exactos. El modelo de datos de la primera versión usa las siguientes identidades y entidades canónicas:

- los dominios están calificados por espacio de datos, por ejemplo `payments.universal`
- las cuentas son canónicas y no tienen dominio; el ID de cuenta se deriva del controlador de la cuenta
- las definiciones de activos tienen un nombre y pueden tener un dominio propietario, pero su dirección textual canónica es un identificador Base58 opaco
- los activos son saldos que las cuentas tienen de una definición de activo concreta, ya sea para todo el libro mayor o por separado para cada espacio de datos
- los NFT son registros con un propietario único, con ID cualificados por dominio y contenido de metadatos
- los RWA son lotes con ID generado que representan activos fuera de la cadena, con propietario actual, cantidad, procedencia, metadatos, retenciones, congelaciones y controles del ciclo de vida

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

## Ejemplo {#example}

En una red de Iroha 3, `wonderland.universal` es un dominio dentro del espacio de datos `universal`. Las cuentas canónicas de este ejemplo se controlan mediante sus claves o políticas y se codifican como ID de cuenta I105 sin dominio. Las etiquetas legibles como `alice@wonderland.universal` son alias independientes vinculados a esos ID. La definición de activo llamada `rose` pertenece a `wonderland.universal`. Su ID canónico es una dirección Base58, y esa dirección es lo que contienen las transacciones.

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

## Alias {#aliases}

Los alias son nombres pensados para las personas que se superponen a los identificadores canónicos del libro mayor. Son útiles en los límites de la API, la CLI, la billetera y el explorador, pero los ID canónicos siguen siendo los identificadores estables que se guardan en los campos estrictos del libro mayor.

| Objetivo | Objetivo canónico | Literal del alias | Modelo subyacente |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Cuenta de usuario | `AccountId` sin dominio codificado como dirección I105 | `name@domain.dataspace` o `name@dataspace` | `AccountAlias`; el alias principal es `Account.label` y los alias adicionales son vinculaciones |
| Definición de activo | dirección Base58 canónica `AssetDefinitionId` | `name#domain.dataspace` o `name#dataspace` | `AssetDefinitionAlias` vinculado a una definición de activo |
| Contrato | `ContractAddress` canónica en Bech32m | `name::domain.dataspace` o `name::dataspace` | `ContractAlias` vinculado a la dirección de un contrato desplegado |
| Nombre de dominio | `DomainId` con la forma `domain.dataspace` | `domain.dataspace` | registro del espacio de nombres `domain` de SNS |
|Nombre del espacio de datos| numérico `DataSpaceId` del catálogo activo SORA Nexus |alias de espacio de datos como `universal` o `paynet`| SNS `dataspace` registro de espacio de nombres más el catálogo de espacio de datos activo            |

Los alias de cuenta son los nombres de cuenta que ven los usuarios. Se mantienen tras un cambio de clave de la cuenta, porque el alias apunta al ID de cuenta activo mediante índices del estado mundial y registros de cambio de clave. SNS, el SORA Name Service, arrienda cada alias de cuenta por un tiempo limitado. Estas instrucciones lo administran:

| Instrucción | Úsala para |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Arrendar un alias y vincularlo a una cuenta en un solo paso, a un precio que has aceptado |
| `RenewAliasLease` | Prorrogar el arrendamiento antes de que termine |
| `ConfigureAliasAutoRenew` | Permitir que el libro mayor renueve el arrendamiento automáticamente |
| `RebindAccountAlias` | Hacer que un alias que tienes apunte a otra cuenta |
| `CompareAndSetPrimaryAccountAlias` | Elegir el alias principal de la cuenta, si todavía tiene el valor que esperas |

Lee los alias con `FindAccountByAlias` o `FindAliasesByAccountId`.

Los alias de activo nombran definiciones de activos, no saldos de cuentas individuales. Los alias de activo y los alias de contrato son vínculos directos de un nombre legible a un destino canónico existente. Los alias de activo se definen con `SetAssetDefinitionAlias`; el segmento de nombre del alias debe coincidir con el `name` de la definición de activo. Los alias de contrato se definen con `SetContractAlias`; el espacio de datos del alias debe coincidir con el codificado en la dirección del contrato. Ambos vínculos pueden incluir `lease_expiry_ms`; tras el vencimiento, dejan de resolverse cuando transcurre el período de gracia de 369 horas y se eliminan de los índices del estado mundial.

Los dominios no tienen un objeto `DomainAlias` separado. Un identificador de dominio ya es un nombre calificado por el espacio de datos, como `payments.universal`. SNS realiza un seguimiento de la propiedad del arrendamiento para nombres de dominio en el espacio de nombres `domain` y para alias de espacio de datos en el espacio de nombres `dataspace`. El alias de espacio de datos reservado `universal` debe permanecer definido.

## Documentos relacionados {#related-docs}

| Tema | Dónde consultarlo |
| -------------------------------------- | ------------------------------------------- |
| Dominios | [Dominios](/es/blockchain/domains.md) |
| Cuentas | [Cuentas](/es/blockchain/accounts.md) |
| Activos | [Activos](/es/blockchain/assets.md) |
| NFT                                   | [NFT](/es/blockchain/nfts.md)                 |
| Activos del mundo real | [Activos del mundo real](/es/blockchain/rwas.md) |
| Metadatos | [Metadatos](/es/blockchain/metadata.md) |
| Instrucciones de registro y transferencia | [Instrucciones](/es/blockchain/instructions.md) |
| Permisos del entorno de ejecución | [Permisos](/es/blockchain/permissions.md) |
| Reglas de nombres | [Convenciones de nombres](/es/reference/naming.md) |
