---
translation_locale: fr
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Modèle de données {#data-model}

Iroha stocke l’état du registre dans le `World`. Cette page montre quels objets le registre contient, comment ils se réfèrent les uns aux autres et comment les alias lisibles se rapportent aux identifiants exacts. Son modèle de données pour la première version utilise les identités et entités canoniques suivantes :

- les domaines sont qualifiés par l'espace de données, par exemple `payments.universal`
- les comptes sont canoniques et sans domaine ; l’ID de compte est dérivé du contrôleur du compte
- les définitions d’actifs ont un nom et peuvent avoir un domaine propriétaire, mais leur adresse textuelle canonique est un identifiant Base58 opaque
- les actifs sont des soldes détenus par des comptes pour une définition d’actif précise, soit pour l’ensemble du registre, soit séparément pour chaque espace de données
- les NFT sont des enregistrements à propriétaire unique, avec des ID qualifiés par un domaine et un contenu de métadonnées
- les RWA sont des lots à ID généré qui représentent des actifs hors chaîne, avec le propriétaire actuel, la quantité, la provenance, les métadonnées, les retenues, les gels et les contrôles du cycle de vie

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

## Exemple {#example}

Dans un réseau Iroha 3, `wonderland.universal` est un domaine de l’espace de données `universal`. Les comptes canoniques de cet exemple sont contrôlés par leurs clés ou leurs politiques et encodés sous forme d’ID de compte I105 sans domaine. Les libellés lisibles comme `alice@wonderland.universal` sont des alias distincts liés à ces ID. La définition d’actif nommée `rose` appartient à `wonderland.universal`. Son ID canonique est une adresse Base58, et c’est cette adresse que contiennent les transactions.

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

Les alias sont des noms destinés aux personnes, superposés aux identifiants canoniques du registre. Ils sont utiles aux points de contact avec l’API, la CLI, les portefeuilles et les explorateurs, mais les ID canoniques restent les identifiants stables stockés dans les champs stricts du registre.

| Cible | Cible canonique | Littéral d’alias | Modèle sous-jacent |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Compte utilisateur | `AccountId` sans domaine, encodé en adresse I105 | `name@domain.dataspace` ou `name@dataspace` | `AccountAlias` ; l’alias principal est `Account.label`, les alias supplémentaires sont des liaisons |
| Définition d’actif | adresse Base58 canonique `AssetDefinitionId` | `name#domain.dataspace` ou `name#dataspace` | `AssetDefinitionAlias` lié à une définition d’actif |
| Contrat | `ContractAddress` canonique en Bech32m | `name::domain.dataspace` ou `name::dataspace` | `ContractAlias` lié à l’adresse d’un contrat déployé |
| Nom de domaine | `DomainId` de la forme `domain.dataspace` | `domain.dataspace` | enregistrement de l’espace de noms `domain` de SNS |
|Nom de l'espace de données|numérique `DataSpaceId` du catalogue actif SORA Nexus|alias d’espace de données tel que `universal` ou `paynet`| SNS `dataspace` enregistrement de l'espace de noms plus le catalogue de l'espace de données actif|

Les alias de compte sont les noms de compte présentés aux utilisateurs. Ils survivent au changement de clé d’un compte, car l’alias pointe vers l’ID de compte actif par l’intermédiaire des index de l’état mondial et des enregistrements de changement de clé. Un alias de compte est loué à SNS, le SORA Name Service, pour une durée limitée. Les instructions suivantes le gèrent :

| Instruction | Utilisez-la pour |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | Prendre un alias à bail et le lier à un compte en une seule étape, à un prix que vous avez accepté |
| `RenewAliasLease` | Prolonger le bail avant son terme |
| `ConfigureAliasAutoRenew` | Laisser le registre renouveler le bail automatiquement |
| `RebindAccountAlias` | Faire pointer un alias que vous détenez vers un autre compte |
| `CompareAndSetPrimaryAccountAlias` | Choisir l’alias principal du compte, s’il a toujours la valeur que vous attendez |

Lisez les alias avec `FindAccountByAlias` ou `FindAliasesByAccountId`.

Les alias d’actif désignent des définitions d’actifs, pas des soldes de compte individuels. Les alias d’actif et de contrat sont des liaisons directes entre un nom lisible et une cible canonique existante. Les alias d’actif sont définis avec `SetAssetDefinitionAlias` ; le segment de nom de l’alias doit correspondre au `name` de la définition d’actif. Les alias de contrat sont définis avec `SetContractAlias` ; l’espace de données de l’alias doit correspondre à celui encodé dans l’adresse du contrat. Les deux types de liaison peuvent porter `lease_expiry_ms` ; après l’expiration, elles cessent d’être résolues au terme du délai de grâce de 369 heures et sont retirées des index de l’état mondial.

Les domaines n'ont pas d'objet `DomainAlias` séparé. Un identifiant de domaine est déjà un nom qualifié par l'espace de données tel que `payments.universal`. SNS suit la propriété du bail pour les noms de domaine dans l’espace de noms `domain` et pour les alias d’espace de données dans l’espace de noms `dataspace`. L’alias d’espace de données réservé `universal` doit rester défini.

## Documentation connexe {#related-docs}

| Sujet | Où aller |
| -------------------------------------- | ------------------------------------------- |
| Domaines | [Domaines](/fr/blockchain/domains.md) |
| Comptes | [Comptes](/fr/blockchain/accounts.md) |
| Actifs | [Actifs](/fr/blockchain/assets.md) |
| NFT                                   | [NFT](/fr/blockchain/nfts.md)                 |
| Actifs du monde réel | [Actifs du monde réel](/fr/blockchain/rwas.md) |
| Métadonnées | [Métadonnées](/fr/blockchain/metadata.md) |
| Instructions d’enregistrement et de transfert | [Instructions](/fr/blockchain/instructions.md) |
| Permissions de l’environnement d’exécution | [Permissions](/fr/blockchain/permissions.md) |
| Règles de nommage | [Règles de nommage](/fr/reference/naming.md) |
