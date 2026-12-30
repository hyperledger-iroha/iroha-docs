---
translation_locale: dz
translation_source: /blockchain/data-model.md
translation_source_hash: ec2538e7eb62e30b3d0cf8ee5152db851410a2bbd6d7583273a165900cf9d9f5
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed+reviewed-source-naming-amendment
---

# གནད་སྡུད་ཀྱི་དཔེ་གཞི {#data-model}

Iroha གིས་རྩིས་དེབ་ཀྱི་གནས་སྟངས་ `World` ནང་གསོག་འཇོག་འབདཝ་ཨིན། ཤོག་ལེབ་འདི་ནང་ རྩིས་དེབ་ནང་དངོས་པོ་ག་ཅི་ར་ཡོད་ག་ དེ་ཚུ་ཕན་ཚུན་གཞི་བསྟུན་འབད་ཐངས་དང་ ལྷག་བདེ་བའི་མིང་གཞན་དང་ངོ་རྟགས་ངོ་མའི་འབྲེལ་བ་སྟོནམ་ཨིན། གསར་བཏོན་དང་པའི་གནད་སྡུད་དཔེ་གཞི་ནང་ འོག་གི་ཚད་ལྡན་ངོ་རྟགས་དང་ངོ་བོ་ཚུ་ལག་ལེན་འཐབ་ཨིན།

- མངའ་ཁོངས་ཚུ་ གནད་སྡུད་ས་སྒོ་-ཤེས་ཚད་ཡོདཔ་ཨིན་ དཔེར་ན་ `payments.universal`
- རྩིས་ཐོ་ཚུ་ཚད་ལྡན་ཨིནམ་དང་མངའ་ཁོངས་མེད། རྩིས་ཐོའི་ ID དེ་རྩིས་ཐོའི་ཚད་འཛིན་པ་ལས་བཏོནམ་ཨིན།
- རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ལུ་མིང་ཡོདཔ་དང་ བདག་པའི་མངའ་ཁོངས་ཡང་ཡོད་ཆོག་རུང་ ཚད་ལྡན་ཡིག་ཐོག་ཁ་བྱང་འདི་ནང་དོན་མི་མཐོང་བའི་ Base58 ངོ་རྟགས་ཨིན།
- རྒྱུ་དངོས་ཚུ་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་བྱེ་བྲག་ཅིག་ལུ་རྩིས་ཐོ་ཚུ་གིས་རྩིས་དེབ་ཧྲིལ་བུའི་དོན་ལུ་ཡང་ན་ གནད་སྡུད་ས་ཁོངས་རེ་ལུ་སོ་སོར་འཆང་མི་ལྷག་ལུས་ཨིན།
- NFT ཚུ་ཇོ་བདག་རེ་རྐྱངམ་ཅིག་ཡོད་པའི་ཐོ་ཨིན། དེ་ཚུ་ལུ་མངའ་ཁོངས་ཀྱི་མིང་སྦྲགས་མི་ ID དང་མེ་ཊ་ཌེ་ཊའི་ནང་དོན་ཡོད།
- RWA ཚུ་སྡེབ་ཐག་ཕྱིའི་རྒྱུ་དངོས་མཚོན་པའི་སྡེབ་ཨིནམ་དང་ སྡེབ་རེ་ལུ་ ID རེ་བཟོ་བཏོན་འབདཝ་ཨིན། དེ་ཚུ་ནང་ད་ལྟོའི་ཇོ་བདག་དང་ འབོར་ཚད་ འབྱུང་ཁུངས་ལོ་རྒྱུས་ མེ་ཊ་ཌེ་ཊ་ གནས་སྐབས་བཀག་ཆ་ སྤོ་བཤུད་བཀག་སྡོམ་དང་ འཁོར་རིམ་གྱི་ཚད་འཛིན་ཚུ་ཡོད།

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

## དཔེ {#example}

Iroha 3 ཡོངས་འབྲེལ་ལུ་ `wonderland.universal` འདི་ `universal` གནད་སྡུད་ས་ཁོངས་ནང་གི་མངའ་ཁོངས་ཅིག་ཨིན། དཔེ་འདིའི་ཚད་ལྡན་རྩིས་ཐོ་ཚུ་རང་སོའི་ལྡེ་མིག་ཡང་ན་སྲིད་བྱུས་ཀྱིས་ཚད་འཛིན་འབདཝ་དང་ མངའ་ཁོངས་མེད་པའི་ I105 རྩིས་ཐོའི་ ID སྦེ་ཨེན་ཀོཌི་འབད་དེ་ཡོད། `alice@wonderland.universal` བཟུམ་གྱི་ལྷག་བདེ་བའི་ཁ་ཡིག་ཚུ་ ID དེ་ཚུ་དང་སྦྲེལ་མི་མིང་གཞན་སོ་སོ་ཨིན། `rose` ཟེར་མི་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་འདི་ `wonderland.universal` ལུ་གཏོགསཔ་ཨིན། དེའི་ཚད་ལྡན་ ID འདི་ Base58 ཁ་བྱང་ཅིག་ཨིནམ་དང་ ཚོང་འབྲེལ་ནང་ཁ་བྱང་དེ་ར་འབགཔ་ཨིན།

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

## མིང་གཞན་ཚུ {#aliases}

མིང་གཞན་ཚུ་རྩིས་དེབ་ཀྱི་ངོ་རྟགས་ཚད་ལྡན་གུ་མི་གིས་ལྷག་ཚུགསཔ་སྦེ་བཏགས་མི་མིང་ཨིན། API དང་ CLI དངུལ་ཁུག་དང་འཚོལ་ཞིབ་ལག་ཆས་ཀྱི་འབྲེལ་མཐུད་སར་དེ་ཚུ་ཕན་ཐོགས་ཡོད་རུང་ རྩིས་དེབ་ཀྱི་བཟོ་རྣམ་དམ་དམ་ཡོད་པའི་ས་སྒོ་ཚུ་ནང་གསོག་འཇོག་འབད་མི་ངོ་རྟགས་བརྟན་ཏོག་ཏོ་ཚུ་ ID ཚད་ལྡན་རང་ཨིན།

| དམིགས་གཏད | དམིགས་གཏད་ཚད་ལྡན | མིང་གཞན་གྱི་ཡིག་རྒྱུན | གཞི་རྟེན་དཔེ་གཞི |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| ལག་ལེན་པའི་རྩིས་ཐོ | I105 ཁ་བྱང་སྦེ་ཨེན་ཀོཌི་འབད་མི་མངའ་ཁོངས་མེད་པའི་ `AccountId` | `name@domain.dataspace` ཡང་ན་ `name@dataspace` | `AccountAlias` ནང་མིང་གཞན་གཙོ་བོ་འདི་ `Account.label` དང་མིང་གཞན་ཁ་སྐོང་ཚུ་འབྲེལ་མཐུད་ཨིན། |
| རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན | `AssetDefinitionId` གི་ Base58 ཁ་བྱང་ཚད་ལྡན | `name#domain.dataspace` ཡང་ན་ `name#dataspace` | རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་དང་སྦྲེལ་མི་ `AssetDefinitionAlias` |
| གན་རྒྱ | Bech32m `ContractAddress` ཚད་ལྡན | `name::domain.dataspace` ཡང་ན་ `name::dataspace` | བཀྲམ་སྤེལ་འབད་མི་གན་རྒྱའི་ཁ་བྱང་དང་སྦྲེལ་མི་ `ContractAlias` |
| མངའ་ཁོངས་ཀྱི་མིང་ | `domain.dataspace` རྣམ་པའི་ `DomainId` | `domain.dataspace` | SNS ཀྱི་ `domain` མིང་གི་ས་ཁོངས་ཀྱི་ཐོ |
| གནད་སྡུད་ས་སྟོང་གི་མིང་ | ལག་ལེན་ནང་ཡོད་པའི་ SORA Nexus ཐོ་ཡིག་ལས་ཨང་གྲངས་ཀྱི་ `DataSpaceId` | `universal` ཡང་ན་ `paynet` བཟུམ་གྱི་གནད་སྡུད་ས་སྟོང་གི་མིང་གཞན་ | SNS གི་ `dataspace` མིང་ས་ཁོངས་ཀྱི་ཐོ་བཀོད་དང་ ལག་ལེན་ནང་ཡོད་པའི་གནད་སྡུད་ས་སྟོང་ཐོ་ཡིག་ |

རྩིས་ཐོའི་མིང་གཞན་ཚུ་ ལག་ལེན་པ་ལུ་སྟོན་མི་རྩིས་ཐོའི་མིང་ཨིན། མིང་གཞན་གྱིས་རྩིས་དེབ་ཀྱི་ད་ལྟོའི་གནས་སྟངས་ཀྱི་དཀར་ཆག་དང་རྩིས་ཐོའི་ལྡེ་མིག་བརྗེ་སོར་ཐོ་བརྒྱུད་དེ་ ལག་ལེན་ཐོག་གི་རྩིས་ཐོའི་ ID ལུ་སྟོནམ་ལས་ ལྡེ་མིག་སོར་རུང་མིང་གཞན་མི་བྱང་། རྩིས་ཐོའི་མིང་གཞན་འདི་ SORA Name Service ཟེར་མི་ SNS ལས་དུས་ཡུན་ཚད་བཟུང་ཅིག་ལུ་གླ་ཁར་ལེནམ་ཨིན། དེ་བཀོད་རྒྱ་འདི་ཚུ་གིས་འཛིན་སྐྱོང་འཐབ་ཨིན།

| བཀོད་རྒྱ | ལག་ལེན |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | ཁ་འཆམ་པའི་གོང་ཚད་ལུ་མིང་གཞན་གླ་ཁར་ལེན་ནི་དང་རྩིས་ཐོ་ལུ་སྦྲེལ་ནི་རིམ་པ་གཅིག་ནང་འབད་ནི |
| `RenewAliasLease` | གླ་ཡུན་མ་རྫོགས་པའི་ཧེ་མ་ཕར་འགྱངས་འབད་ནི |
| `ConfigureAliasAutoRenew` | རྩིས་དེབ་ཀྱིས་གླ་ཡུན་རང་བཞིན་གྱིས་བསྐྱར་གསོ་འབད་བཅུག་ནི |
| `RebindAccountAlias` | རང་གིས་འཆང་མི་མིང་གཞན་རྩིས་ཐོ་གཞན་ལུ་སྦྲེལ་ནི |
| `CompareAndSetPrimaryAccountAlias` | གནས་གོང་ད་རུང་རེ་བ་བསྐྱེད་དོ་བཟུམ་ཨིན་པ་ཅིན་ རྩིས་ཐོའི་མིང་གཞན་གཙོ་བོ་གདམ་ནི |

`FindAccountByAlias` ཡང་ན་ `FindAliasesByAccountId` གིས་མིང་གཞན་ཚུ་ལྷག།

རྒྱུ་དངོས་ཀྱི་མིང་གཞན་ཚུ་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་མིང་ཨིན། རྩིས་ཐོ་རེ་རེའི་ལྷག་ལུས་ཀྱི་མིང་མེན། རྒྱུ་དངོས་དང་གན་རྒྱའི་མིང་གཞན་ཚུ་གིས་ལྷག་བདེ་བའི་མིང་ལས་ཧེ་མ་ལས་ཡོད་པའི་ཚད་ལྡན་དམིགས་ས་ལུ་ཐད་ཀར་སྦྲེལཝ་ཨིན། རྒྱུ་དངོས་ཀྱི་མིང་གཞན་ `SetAssetDefinitionAlias` གིས་བཟོཝ་དང་ མིང་གི་ཆ་ཤས་འདི་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་ `name` དང་མཐུན་དགོ། གན་རྒྱའི་མིང་གཞན་ `SetContractAlias` གིས་བཟོཝ་དང་ མིང་གཞན་གྱི་གནད་སྡུད་ས་ཁོངས་འདི་གན་རྒྱའི་ཁ་བྱང་ནང་ཨེན་ཀོཌི་འབད་མི་གནད་སྡུད་ས་ཁོངས་དང་མཐུན་དགོ། སྦྲེལ་བ་གཉིས་ཆ་ར་ལུ་ `lease_expiry_ms` བཀོད་ཆོག། གླ་ཡུན་རྫོགས་ཤུལ་ལུ་གུ་ཡངས་ཀྱི་ཆུ་ཚོད་ 369 འདསཔ་ད་ མིང་གཞན་ལས་དམིགས་ས་འཚོལ་མི་ཚུགསཔ་འགྱོཝ་དང་ རྩིས་དེབ་ཀྱི་ད་ལྟོའི་གནས་སྟངས་ཀྱི་དཀར་ཆག་ལས་སྦྲེལ་བ་ཚུ་བཏོན་བཀོགཔ་ཨིན།

ཌོ་མེནཚུ་ནང་ལུ་ `DomainAlias` འདྲ་མཉམ་མེད་ཡོདཔ་ཨིན། ཌོ་མེནསི་ངོ་རྟགས་འདི་ ཧེ་མ་ལས་ `payments.universal` འདི་བཟུམ་སྦེ་ ཌེ་ཊ་ས་ཁོངས་ནང་ ཁྱད་ཚད་ཅན་གྱི་མིང་ཨིན། SNS གིས་ `domain` གི་མིང་གི་ས་ཁོངས་ནང་ ཌེ་ཀྲ་ས་ཁོངས་ཀྱི་མིང་དང་ `dataspace` གི་མིང་གི་ ས་ཁོངས་ནང་གི་ མིང་གི་མིང་ཚུ་གི་དོན་ལུ་ རིན་བསྡུར་གྱི་དབང་འཛིན་བཟུང་འབད་འོང་། ཟུར་བཞག་ཡོད་པའི་ `universal` ཌེ་ཊ་ས་པི་སི་གི་མིང་འདི་ ངེས་གཏན་སྦེ་བཞག་དགོཔ་ཨིན།

## འབྲེལ་ཡོད་ཡིག་ཆ {#related-docs}

| གནད་དོན | བལྟ་ས |
| -------------------------------------- | ------------------------------------------- |
| མངའ་ཁོངས | [མངའ་ཁོངས་ཚུ](/dz/blockchain/domains.md) |
| རྩིས་ཐོ | [རྩིས་ཐོ](/dz/blockchain/accounts.md) |
| རྒྱུ་དངོས | [རྒྱུ་དངོས་ཚུ](/dz/blockchain/assets.md) |
|NFT | [NFT](/dz/blockchain/nfts.md) |
| དངོས་ཡོད་ཀྱི་རྒྱུ་དངོས | [དངོས་ཡོད་ཀྱི་རྒྱུ་དངོས་ཚུ](/dz/blockchain/rwas.md) |
| མེ་ཊ་ཌེ་ཊ | [མེ་ཊ་ཌེ་ཊ](/dz/blockchain/metadata.md) |
| ཐོ་བཀོད་དང་སྤོ་སོར་གྱི་བཀོད་རྒྱ | [བཀོད་རྒྱ་ཚུ](/dz/blockchain/instructions.md) |
| གཡོག་བཀོལ་མ་ལག་གི་གནང་བ | [གནང་བ་ཚུ](/dz/blockchain/permissions.md) |
| མིང་བཏགས་ཐངས་ཀྱི་ལམ་ལུགས | [མིང་བཏགས་ཐངས་ཀྱི་ལམ་ལུགས](/dz/reference/naming.md) |
