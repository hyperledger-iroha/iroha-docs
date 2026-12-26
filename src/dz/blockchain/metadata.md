---
translation_locale: dz
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# མེ་ཊ་ཌེ་ཊ {#metadata}

མེ་ཊ་ཌེ་ཊ་འདི་ རྩིས་དེབ་ཀྱི་དངོས་པོ་ཚུ་ལུ་སྦྲགས་ཡོད་པའི་ ཞིབ་དཔྱད་འབད་ཡོད་པའི་ལྡེ་མིག་དང་གནས་གོང་གི་སྦྲེལ་ཐོ་ཅིག་ཨིན། ལྡེ་མིག་ཚུ་ `Name` གི་གནས་གོང་ཨིནམ་དང་ དེ་ཚུ་དང་སྦྲེལ་མི་གནས་གོང་ཚུ་ JSON (`Json`) ནང་དོན་གནད་སྡུད་ཨིན།

འོག་གི་དངོས་པོ་ཚུ་ནང་མེ་ཊ་ཌེ་ཊ་བཞག་ཚུགས:

- མངའ་ཁོངས
- རྩིས་ཐོ
- རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས།
- རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན
- NFT
- RWA
- སྐུལ་རྟེན
- ཚོང་འབྲེལ

རྩིས་དེབ་ཀྱི་གནས་སྟངས་ནང་བཞག་དགོ་པའི་འགྲེལ་བཤད་ཡང་ན་ཟུར་ཐོའི་ས་སྒོ་ཆུང་ཀུ་ཚུ་ལུ་མེ་ཊ་ཌེ་ཊ་ལག་ལེན་འཐབ། ནང་དོན་གནད་སྡུད་སྦོམ་ཚུ་ WSV གི་ཕྱི་ཁར་གསོག་འཇོག་འབད་དེ་ བསྡུས་རྟགས་དང་ URI ཡང་ན་ SoraFS གི་ལམ་བརྒྱུད་དེ་གཞི་བསྟུན་འབད་དགོ།

མེ་ཊ་ཌེ་ཊ་དང་ རྒྱུ་དངོས་ NFT, RWA ཡང་ན་སྡེབ་ཐག་ཕྱིའི་གསོག་འཇོག་ལས་ག་འདི་གདམ་ཁ་རྐྱབ་ནི་ཨིན་ནའི་ལམ་སྟོན་ལུ་ [མེ་ཊ་ཌེ་ཊ་དང་རྩིས་དེབ་གསོག་འཇོག་གི་གདམ་ཁ](/dz/guide/configure/metadata-and-store-assets.md) ལུ་བལྟ།

## Taira གུ་ཚོད་བལྟ་ནི {#try-it-on-taira}

ཐོན་ཁུངས་སྤྱིར་བཏང་བཟུམ་སྦེ་ལྷགཔ་ད་མེ་ཊ་ཌེ་ཊ་མཐོང་ཚུགས། བརྡ་བཀོད་འདི་གིས་ད་ལྟོ་མེ་ཊ་ཌེ་ཊ་ཡོད་མི་ Taira གི་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཚུ་གི་ཐོ་བཏོནམ་ཨིན:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

མངའ་ཁོངས་དང་རྩིས་ཐོ་ཚུ་ལུ་ཡང་ཐབས་ལམ་འདི་ར་ལག་ལེན་འཐབ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

ཕྱིར་འདོན་སྟོངམ་འདི་གྲུབ་འབྲས་ཆ་གནས་ཅན་ཅིག་སྦེ་བརྩི། དེ་གི་གོ་དོན་འདི་ ད་ལྟོའི་ཤོག་ལེབ་ནང་གི་ Taira དངོས་པོ་ཚུ་ལུ་མེ་ཊ་ཌེ་ཊ་མེདཔ་ཨིན། མཐུད་ས་ལཱ་མ་འབདཝ་ཨིནམ་སྟོནམ་མེན།

## མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོ་ནི {#updating-metadata}

མེ་ཊ་ཌེ་ཊ་འདི་ Iroha གི་དམིགས་བསལ་བཀོད་རྒྱ་ཚུ་གིས་སོརཝ་ཨིན:

- [`SetKeyValue`](/dz/blockchain/instructions.md#setkeyvalue-removekeyvalue) གིས་ལྡེ་མིག་ཅིག་བཙུགསཔ་ཡང་ན་ཚབ་བཙུགསཔ་ཨིན།
- [`RemoveKeyValue`](/dz/blockchain/instructions.md#setkeyvalue-removekeyvalue) གིས་ལྡེ་མིག་ཅིག་བཏོན་བཀོགཔ་ཨིན།

གཉིས་ཆ་ར་མངའ་ཁོངས་དང་རྩིས་ཐོ་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ NFT དང་ RWA དེ་ལས་སྐུལ་རྟེན་ཚུ་གུ་ལག་ལེན་འཐབ་ཚུགས། རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས་ལུ་རང་གི་ཆ་གཅིག་ `SetAssetKeyValue` དང་ `RemoveAssetKeyValue` ཡོད། ཚོང་འབྲེལ་གྱི་མེ་ཊ་ཌེ་ཊ་འདི་མིང་རྟགས་བཀོད་མི་ཚོང་འབྲེལ་གྱི་ཆ་ཤས་ཨིནམ་ལས་ཤུལ་ལས་སོར་མི་ཚུགས།

སྔོན་སྒྲིག་ལུ་ ཚོང་འབྲེལ་ཅིག་ནང་མེ་ཊ་ཌེ་ཊ་གི་གནས་གོང་ཚུ་གཅིག་གི་ནང་ན་གཅིག་སྦེ་རིམ་པ་ 8 ཚུན་བཙུགས་ཚུགས། ཚད་མཚམས་འདི་སྡེབ་ཐག་གུའི་ཚད་བཟུང་ `max_metadata_depth` གིས་བཟོཝ་ཨིན། རྒྱུ་དངོས་སྤོ་སོར་འབད་ནིའི་ཚད་འཛིན་ཚུ་གསོག་འཇོག་འབད་མི་བཟུམ་གྱི་རྩིས་ཐོའི་ལྡེ་མིག་ལ་ལུ་ཅིག་ རྩིས་དེབ་རང་གི་དོན་ལུ་ཟུར་བཞག་འབད་ཡོདཔ་ལས་ དེ་ཚུ་ལུ་འབྲི་ནི་ངོས་ལེན་མི་འབད།

ཚོང་འབྲེལ་ཕུལ་མི་འགན་འཁུར་མི་རྩིས་ཐོ་ལུ་ ད་ལྟོ་ལཱ་འབད་མི་གཡོག་བཀོལ་མ་ལག་གི་བདེན་དཔྱད་པ་གིས་དགོ་ཟེར་མི་གནང་བ་ཡོད་དགོ། སྔོན་སྒྲིག་གནང་བའི་ཁྱབ་ཁོངས་ཀྱི་དོན་ལུ་ [གནང་བའི་ཊོ་ཀེན](/dz/reference/permissions.md) ལུ་བལྟ།

## CLI གི་དོན་ལུ་ JSON ནང་འཇུག {#json-input-for-the-cli}

`meta set` གིས་ཚད་ལྡན་ནང་འཇུག་ལས་གནས་གོང་ལྷགཔ་དང་ ཚད་ལྡན་ JSON སྦེ་ཡོདཔ་ད་རྐྱངམ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན།

- དངོས་པོའི་ལྡེ་མིག་ཚུ་ཡིག་འབྲུའི་གོ་རིམ་བཞིན་དུ་སྒྲིག་དགོ།
- ཆ་ཤས་ཚུ་གི་བར་ན་བར་སྟོང་དང་གྲལ་ཐིག་བཅད་མཚམས་མི་འོང་།
- གནས་གོང་གི་ཤུལ་ལས་གྲལ་ཐིག་བཅད་མཚམས་མི་འོང་།

དེ་མེན་པ་ཅིན་བརྡ་བཀོད་འདི་ `Json payload is valid but not in canonical lexical form` ཟེར་སྟོན་ཏེ་མཚམས་འཇོག་འབདཝ་ཨིན། `echo` གིས་གྲལ་ཐིག་བཅད་མཚམས་ཁ་སྐོང་བཙུགསཔ་ལས་ `echo` གི་ཚབ་ལུ་ `printf` ལག་ལེན་འཐབ། `jq -cSj .` གིས་ད་ལྟོ་ཡོད་མི་ JSON ཡིག་སྣོད་མང་ཤོས་རང་གི་རྩ་སྒྲིག་སོར་བྱིནམ་ཨིན།

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

གནང་བ་ཅིག་གི་ `payload` ལུ་ཡང་ལམ་ལུགས་གཅིག་པ་འཇུགཔ་ཨིན། དེ་གི་མཐའ་འཁོར་ལུ་ཡོད་མི་ JSON ནང་བར་སྟོང་དང་གྲལ་ཐིག་བཅད་མཚམས་ཡོད་ཆོག།

## འབྱུང་རྐྱེན་ཚུ {#events}

མེ་ཊ་ཌེ་ཊ་ལུ་འགྱུར་བ་འགྱོཝ་ད་གནད་སྡུད་ཀྱི་འབྱུང་རྐྱེན་ཚུ་བཏོནམ་ཨིན། འབྱུང་རྐྱེན་སྤྱིར་བཏང་གི་ནང་དོན་གནད་སྡུད་འདི་ `MetadataChanged<Id>` ཨིན:

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

ལྡེ་མིག་ཅིག་ཁ་སྐོང་བཙུགསཔ་ད་ཡང་ན་ཚབ་བཙུགསཔ་ད་ འབྱུང་རྐྱེན་འདི་ `MetadataInserted` ཨིནམ་དང་ བཏོན་བཀོགཔ་ད་ `MetadataRemoved` ཨིན།

མཉམ་སྦྲེལ་འབདཝ་ད་ཁག་ཆེ་མི་དངོས་པོའི་རིགས་ཡང་ན་དངོས་པོའི་ ID དང་འབྲེལ་བའི་མེ་ཊ་ཌེ་ཊའི་འབྱུང་རྐྱེན་ཚུ་རྐྱངམ་ཅིག་ཐོབ་ནིའི་ཐོ་བཀོད་འབད་ནི་ལུ་ [གནད་སྡུད་འབྱུང་རྐྱེན་གྱི་ཚགས་མ](/dz/blockchain/filters.md#data-event-filters) ལག་ལེན་འཐབ།

## འདྲི་དཔྱད་ཚུ {#queries}

མེ་ཊ་ཌེ་ཊ་འདི་འདྲི་དཔྱད་འབད་མི་དངོས་པོའི་ཆ་ཤས་སྦེ་ལོག་ཐོབ་ཨིན། དཔེར་ན་ [`FindAccountById`](/dz/reference/queries.md#accounts-and-permissions) དང་ [`FindDomainById`](/dz/reference/queries.md#domains-and-peers) ཡང་ན་ [`FindAssetDefinitionById`](/dz/reference/queries.md#assets-nfts-and-rwas) ལག་ལེན་འཐབ། NFT ལུ་ [`FindNfts`](/dz/reference/queries.md#assets-nfts-and-rwas) ཡང་ན་ [`FindNftsByAccountId`](/dz/reference/queries.md#assets-nfts-and-rwas) དང་ RWA སྡེབ་ཚུ་ལུ་ [`FindRwas`](/dz/reference/queries.md#assets-nfts-and-rwas) ལག་ལེན་འཐབ། དེ་ལས་དངོས་པོ་དེའི་མེ་ཊ་ཌེ་ཊའི་ས་སྒོ་ལྷག། NFT འདྲི་དཔྱད་ཀྱི་ལན་གསལ་ནང་ NFT གི་ `content` སྦྲེལ་ཐོ་འདི་ཐོ་དེའི་མེ་ཊ་ཌེ་ཊ་སྦེ་སྟོནམ་ཨིན།

མེ་ཊ་ཌེ་ཊའི་ལྡེ་མིག་ཚུ་རྩིས་དེབ་ཀྱི་གནས་སྟངས་ཀྱི་ཆ་ཤས་ཨིནམ་ལས་ དེ་ཚུ་བརྟན་ཏོག་ཏོ་སྦེ་བཞག། JSON གནས་གོང་ཅིག་ནང་ཐོན་རིམ་གསལ་ཏོག་ཏོ་སྦེ་བཀོད་ཚུགས་པ་ཅིན་ གློག་རིམ་སོ་སོའི་ཐོན་རིམ་འཕྲལ་འཕྲལ་ར་སོར་མི་དེ་ལྡེ་མིག་གི་མིང་ནང་ཀོཌི་འབད་མ་བཙུགས།
