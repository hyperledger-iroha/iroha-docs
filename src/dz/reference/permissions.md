---
translation_locale: dz
translation_source: /reference/permissions.md
translation_source_hash: 7f4a5b0a5efa603dcc42a575f607aa93789eb8436428458975f00e16a4db0d73
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# གནང་བའི་ཊོ་ཀེན {#permission-tokens}

གནང་བའི་ཊོ་ཀེན་ཅིག་གིས་རྩིས་ཐོ་ཅིག་གིས་འབད་ཆོག་པའི་བྱ་བ་གཅིག་གི་མིང་བཀོདཔ་ཨིན། མང་ཤོས་ཅིག་ནང་དེ་འཇུག་སའི་དངོས་པོ་ག་འདི་ཨིན་ན་ཡང་ཁ་གསལ་བཀོདཔ་ཨིན། ཤོག་ལེབ་འདི་ནང་ལག་བསྟར་འབད་མིའི་གནད་སྡུད་དཔེ་གཞི་ནང་གི་ཊོ་ཀེན་རིགས་ཆ་མཉམ་དང་ རེ་རེ་ལུ་དགོ་པའི་ནང་དོན་གནད་སྡུད་ ག་གིས་སྤྲོད་ཆོག་ག་བཀོད་དེ་ཡོད། འགན་ཁུར་དང་གནང་བའི་གོ་དོན་གྱི་ལམ་སྟོན་ལུ་ [གནང་བ་ཚུ](/dz/blockchain/permissions.md) ལུ་བལྟ།

ལག་བསྟར་འབད་མི་གིས་གནང་བ་ངེས་པར་དུ་ཞིབ་དཔྱད་འབདཝ་ཨིན། ཤོག་ལེབ་འདིའི་ལམ་ལུགས་ཚུ་སྔོན་སྒྲིག་ལག་བསྟར་འབད་མིའི་སྐོར་ལས་ཨིན། རང་གི་ལག་བསྟར་འབད་མི་གཞི་བཙུགས་འབད་མི་ཡོངས་འབྲེལ་ཅིག་གིས་ལམ་ལུགས་སོ་སོ་འཇུག་བཏུབ།

## ཊོ་ཀེན་གྱི་རྩ་སྒྲིག {#token-format}

ཊོ་ཀེན་འདི་ `name` དང་ `payload` ཡོད་པའི་ JSON དངོས་པོ་ཅིག་ཨིན། ནང་དོན་གནད་སྡུད་ཀྱིས་ཊོ་ཀེན་འཇུག་སའི་དངོས་པོའི་མིང་བཀོདཔ་ཨིན།

```json
{
  "name": "CanTransferNft",
  "payload": { "nft": "badge$docs.universal" }
}
```

ས་སྒོ་མེད་པའི་ཊོ་ཀེན་ཅིག་གི་ནང་དོན་གནད་སྡུད་འདི་ `null` ཨིན།

```json
{ "name": "CanSetParameters", "payload": null }
```

འོག་གི་ཐིག་ཁྲམ་ཚུ་ནང་ ནང་དོན་གནད་སྡུད་ཀྱི་ཀེར་ཐིག་ནང་ཐིག་རིང་ཡོད་མི་འདི་ `null` ལུ་གོཝ་ཨིན། ཊོ་ཀེན་གྱི་མིང་དང་ནང་དོན་གནད་སྡུད་གཉིས་ཆ་ར་ཏག་ཏག་མཐུན་དགོ། གནང་བ་སྤྲོདཔ་ད་ཊོ་ཀེན་གྱི་མིང་ངོ་མ་ཤེས་པ་ཅིན་ ཡོངས་འབྲེལ་གྱིས་ངོས་ལེན་མི་འབད།

## སྔོན་སྒྲིག་ཊོ་ཀེན {#default-tokens}

### མཉམ་རོགས་དང་ ཚད་བཟུང་ འགན་ཁུར་ ལག་བསྟར་འབད་མི {#peers-parameters-roles-and-executor}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanManagePeers` | — | མཉམ་རོགས་ཚུ་ཐོ་བཀོད་འབད་ ཡང་ན་ཐོ་ལས་བཏོན། |
| `CanSetParameters` | — | སྡེབ་ཐག་གུའི་རིམ་སྒྲིག་ཚད་བཟུང་ཚུ་སྒྲིགས། |
| `CanSetHijiriParameters` | — | Hijiri འཐུས་ཀྱི་སྲིད་བྱུས་དང་རྩིས་ཐོའི་ཉེན་ཁའི་ཐོ་ཚུ་དུས་མཐུན་བཟོ། འཐུས་རྩིས་བརྐྱབ་ད་ཐོ་འདི་ཚུ་རྩ་ལས་ལག་ལེན་མི་འཐབ། |
| `CanManageRoles` | — | འགན་ཁུར་ཚུ་ཐོ་བཀོད་འབད་ནི་ ཐོ་ལས་བཏོན་ནི་ སྤྲོད་ནི་ཡང་ན་ཕྱིར་ལེན་འབད་ནི། |
| `CanUpgradeExecutor` | — | གཡོག་བཀོལ་མ་ལག་གི་ལག་བསྟར་འབད་མི་རིམ་པ་ཡར་སེང་འབད། |

### མངའ་ཁོངས {#domains}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanRegisterDomain` | — | མངའ་ཁོངས་ཅིག་ཐོ་བཀོད་འབད། |
| `CanUnregisterDomain` | `domain` | མངའ་ཁོངས་ཅིག་ཐོ་ལས་བཏོན། |
| `CanModifyDomainMetadata` | `domain` | མངའ་ཁོངས་ཀྱི་མེ་ཊ་ཌེ་ཊ་བསྒྱུར་བཅོས་འབད། |

### རྩིས་ཐོ་དང་མིང་གཞན {#accounts-and-aliases}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanRegisterAccount` | `domain` | མངའ་ཁོངས་ཅིག་ནང་རྩིས་ཐོ་ཅིག་ཐོ་བཀོད་འབད། |
| `CanUnregisterAccount` | `account` | རྩིས་ཐོ་ཅིག་ཐོ་ལས་བཏོན། |
| `CanModifyAccountMetadata` | `account` | རྩིས་ཐོའི་མེ་ཊ་ཌེ་ཊ་བསྒྱུར་བཅོས་འབད། |
| `CanReplaceAccountController` | `account` | རྩིས་ཐོ་ཅིག་གི་ཚད་འཛིན་འབད་མི་བརྗེ་སོར་འབད། |
| `CanManageAccountAlias` | `scope` | ཁྱབ་ཁོངས་ཅིག་ནང་རྩིས་ཐོའི་མིང་གཞན་ཚུ་ཐོ་བཀོད་འབད་ནི་ སྦྲེལ་ནི་ཡང་ན་དུས་མཐུན་བཟོ་ནི། |
| `CanResolveAccountAlias` | `scope` | ཁྱབ་ཁོངས་ཅིག་ནང་མིང་གཞན་ཚུ་ལས་རྩིས་ཐོ་འཚོལ། |
| `CanDelegateAccountAliasResolution` | `scope` | ཁྱབ་ཁོངས་ཅིག་ནང་མིང་གཞན་ལས་རྩིས་ཐོ་འཚོལ་ནིའི་གནང་བ་སྤྲོད་ ཡང་ན་ཕྱིར་ལེན་འབད། |

`scope` གིས་མིང་གཞན་གཅིག་ མངའ་ཁོངས་གཅིག་ ཡང་ན་གནད་སྡུད་ས་ཁོངས་གཅིག་གི་རྩ་བའི་མིང་གཞན་ཚུ་གདམ་ཨིན། རིགས་གསུམ་ཆ་ར་རང་དབང་ཨིནམ་ལས་ མངའ་ཁོངས་ལུ་འཛུལ་སྤྱོད་ཀྱི་གནང་བ་ཡོད་རུང་ དེའི་གནད་སྡུད་ས་ཁོངས་ལུ་འཛུལ་སྤྱོད་ཀྱི་གནང་བ་མི་ཚུད།

### རྒྱུ་དངོས {#assets}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanUnregisterAssetDefinition` | `asset_definition` | རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཅིག་ཐོ་ལས་བཏོན། |
| `CanModifyAssetDefinitionMetadata` | `asset_definition` | རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་མེ་ཊ་ཌེ་ཊ་བསྒྱུར་བཅོས་འབད། |
| `CanManageAssetDefinitionAlias` | `scope` | ཁྱབ་ཁོངས་ཅིག་ནང་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་མིང་གཞན་ཚུ་ཐོ་བཀོད་འབད་ནི་ སྦྲེལ་ནི་ བསལ་ནི་ཡང་ན་ཚབ་བཙུགས་ནི། |
| `CanManageAssetDefinitionConfidentialPolicy` | `asset_definition` | རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཅིག་གི་གསང་བའི་སྲིད་བྱུས་དང་ཞིབ་དཔྱད་འབད་མིའི་འགན་ཁུར་ཚུ་འཛིན་སྐྱོང་འཐབ། |
| `CanManageKagemushaWallet` | `asset_definition` | མིང་རྟགས་བཀོད་མིའི་རྩིས་ཐོ་དེ་ KAGEMUSHA ལས་འཆར་གྱི་ཟུར་གསོག་སྦེ་ཐོ་བཀོད་འབད། |
| `CanMintAssetWithDefinition` | `asset_definition` | རིགས་ངེས་འཛིན་བྱེ་བྲག་ཅིག་གི་རྒྱུ་དངོས་གསར་བཏོན་འབད། |
| `CanMintAssetToAccount` | `asset_definition`, `account` | རྩིས་ཐོ་གསལ་བཀོད་འབད་མི་གཅིག་ནང་ རིགས་ངེས་འཛིན་གཅིག་གི་རྒྱུ་དངོས་གསར་བཏོན་འབད། |
| `CanBurnAssetWithDefinition` | `asset_definition` | རིགས་ངེས་འཛིན་བྱེ་བྲག་ཅིག་གི་རྒྱུ་དངོས་རྩ་མེད་གཏང་། |
| `CanBurnAsset` | `asset` | རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས་བྱེ་བྲག་ཅིག་རྩ་མེད་གཏང་། |
| `CanTransferAssetWithDefinition` | `asset_definition` | རིགས་ངེས་འཛིན་བྱེ་བྲག་ཅིག་གི་རྒྱུ་དངོས་སྤོ་སོར་འབད། |
| `CanTransferAsset` | `asset` | རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས་བྱེ་བྲག་ཅིག་སྤོ་སོར་འབད། |
| `CanModifyAssetMetadataWithDefinition` | `asset_definition` | རིགས་ངེས་འཛིན་བྱེ་བྲག་ཅིག་གི་ལྷག་ལུས་ཚུ་གི་མེ་ཊ་ཌེ་ཊ་བསྒྱུར་བཅོས་འབད། |
| `CanModifyAssetMetadata` | `asset` | རྒྱུ་དངོས་ཀྱི་ལྷག་ལུས་བྱེ་བྲག་ཅིག་གི་མེ་ཊ་ཌེ་ཊ་བསྒྱུར་བཅོས་འབད། |
| `CanSetAssetTransferAvailability` | `account`, `asset_definition` | རྩིས་ཐོ་གཅིག་དང་རྒྱུ་དངོས་གཅིག་ལུ་ ནང་ན་དང་ཕྱི་ཁར་སྤོ་སོར་འབད་ནི་སྒོ་ཕྱེ་ ཡང་ན་བསྡམས། |
| `CanSetAssetTransferDailyLimit` | `asset_definition`, `account_domain`, `account_dataspace` | མངའ་ཁོངས་དང་གནད་སྡུད་ས་ཁོངས་དེ་ནང་མིང་གཞན་ཡོད་མི་རྩིས་ཐོ་ཚུ་ལུ་ ཉིན་བསྟར་སྤོ་སོར་འབད་ནིའི་ཚད་བཟོ། |
| `CanSetAssetHoldingLimit` | `account`, `asset_definition` | རྩིས་ཐོ་གཅིག་ནང་བཞག་ཆོག་པའི་ལྷག་ལུས་མང་མཐའ་བཟོ། |

ཊོ་ཀེན་མཇུག་གི་གསུམ་གྱི་དོན་ལུ་ [རྒྱུ་དངོས་སྤོ་སོར་ཚད་འཛིན](/dz/blockchain/financial-instruments.md#asset-transfer-controls) ལུ་བལྟ།

### NFT {#nfts}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanRegisterNft` | `domain` | མངའ་ཁོངས་ཅིག་ནང་ NFT ཅིག་ཐོ་བཀོད་འབད། |
| `CanUnregisterNft` | `nft` | NFT ཅིག་ཐོ་ལས་བཏོན། |
| `CanTransferNft` | `nft` | NFT ཅིག་སྤོ་སོར་འབད། |
| `CanModifyNftMetadata` | `nft` | NFT གི་མེ་ཊ་ཌེ་ཊ་བསྒྱུར་བཅོས་འབད། |

### བར་གཏོགས་བདག་ཉར་དང་རྩིས་སྤྲོད {#escrow-and-settlement}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanResolveEscrowDispute` | — | རྒྱུ་དངོས་བར་གཏོགས་བདག་ཉར་གྱི་རྩོད་རྙོག་ཅིག་བསལ། |
| `CanExecuteSettlement` | `debited_asset`, `settlement_id`, `intent_hash` | གསལ་བཀོད་འབད་མི་རྩིས་སྤྲོད་གཅིག་གི་དོན་ལུ་ལྷག་ལུས་གཅིག་ལས་ཕབ། |
| `CanPrepareAmx` | `approval` | གནད་སྡུད་ས་ཁོངས་ཕན་ཚུན་སྤོ་སོར་འབད་ནི་ལུ་ གསལ་བཀོད་འབད་མི་རྩིས་ཕབ་གཅིག་གྲ་སྒྲིག་འབད། |
| `CanManageFxCorridors` | — | FX དངུལ་རིགས་གཉིས་ཀྱི་བར་གྱི་དངུལ་སྤྲོད་ལམ་ཚུ་གི་གཞུང་སྐྱོང་འགན་ཁུར་གཞན་ལུ་སྤྲོད། |
| `CanSetFxCorridorPolicy` | `policy_id` | FX དངུལ་རིགས་གཉིས་ཀྱི་བར་གྱི་དངུལ་སྤྲོད་ལམ་གཅིག་གི་སྲིད་བྱུས་བསྐྱར་བཅོས་ཤུལ་མམ་དཔར་བསྐྲུན་འབད། |

### སྐུལ་རྟེན་ཚུ {#triggers}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanRegisterTrigger` | `authority` | རྩིས་ཐོ་གཞན་ཅིག་གི་ཐོག་ལས་ལཱ་འབད་མི་སྐུལ་རྟེན་ཅིག་ཐོ་བཀོད་འབད། |
| `CanRegisterGlobalDataTrigger` | `authority` | རང་གི་འགན་འཁུར་མི་རྩིས་ཐོ་ལུ་བདག་དབང་མེད་པའི་དངོས་པོ་ཚུ་ལུ་ལྟ་རྟོག་འབད་མི་གནད་སྡུད་སྐུལ་རྟེན་ཅིག་ཐོ་བཀོད་འབད། |
| `CanExecuteTrigger` | `trigger` | སྐུལ་རྟེན་ཅིག་ལག་བསྟར་འབད། |
| `CanUnregisterTrigger` | `trigger` | སྐུལ་རྟེན་ཅིག་ཐོ་ལས་བཏོན། |
| `CanModifyTrigger` | `trigger` | སྐུལ་རྟེན་ཅིག་ལོག་གཡོག་བཀོལ་ནི་ལུས་ཡོད་པའི་ཐེངས་གྲངས་བསྒྱུར། |
| `CanModifyTriggerMetadata` | `trigger` | སྐུལ་རྟེན་གྱི་མེ་ཊ་ཌེ་ཊ་བསྒྱུར་བཅོས་འབད། |

### རིག་རྩལ་གན་རྒྱ {#smart-contracts}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanManageSmartContractCode` | — | ལག་ལེན་མ་འཐབ་མི་གན་རྒྱའི་བཱའིཊི་ཀོཌི་བཏོན་ཏེ་ འཁོར་རིམ་གྱི་འབྲེལ་ལས་ཚུ་གཞན་ལུ་བཅོལ། |
| `CanGrantSmartContractCodeManagement` | — | `CanManageSmartContractCode` སྤྲོད་ ཡང་ན་ཕྱིར་ལེན་འབད། |
| `CanUseContractPermission` | `contract`, `permission` | བཀྲམ་སྤེལ་འབད་མི་གན་རྒྱ་གཅིག་གིས་གསལ་བསྒྲགས་འབད་མི་གནང་བ་ཅིག་ལག་ལེན་འཐབ། |
| `CanInvokeContractEntrypoint` | `contract`, `entrypoint` | བཀྲམ་སྤེལ་འབད་མི་གན་རྒྱ་གཅིག་གི་འཁོར་རིམ་འབྲེལ་ལས་གཅིག་གཡོག་བཀོལ། |

གན་རྒྱའི་ཀོཌི་ཐོ་བཀོད་འབད་ནི་ལུ་ཊོ་ཀེན་མི་དགོ། ཐོ་བཀོད་འབད་ཡོད་མི་རྩིས་ཐོ་ག་གིས་ཡང་ ཞིབ་དཔྱད་འབད་ཚར་མི་གྲུབ་ཆས་ཅིག་ཐོ་བཀོད་འབད་དེ་དེའི་དངུལ་སྤྲོད་ཚུགས།

### རྩིས་དེབ་ཀྱི་གནད་སྡུད་ལྷག་ནི {#reading-ledger-data}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanReadAllLedgerData` | — | རྩིས་ཐོའི་ཐོ་ཡིག་དང་ ལྷག་ལུས་ ཚོང་འབྲེལ་ སྡེབ་ཚན་ཚུ་བརྩིས་ཏེ་རྩིས་དེབ་ཀྱི་གནས་སྟངས་ཆ་མཉམ་ལྷག། |
| `CanReadAccountData` | `account` | རྩིས་ཐོ་གཅིག་གི་སྒེར་གྱི་གནད་སྡུད་ལྷག། |
| `CanReadRestrictedDataspace` | `dataspace` | གནད་སྡུད་ས་ཁོངས་གཅིག་ལས་མི་མང་ལུ་སྒོ་མ་ཕྱེ་བའི་གནད་སྡུད་ལྷག། |
| `CanReadCertifiedOriginals` | — | ངོས་སྦྱོར་འབད་མི་ཐོན་ཁུངས་ཀྱི་མིང་དང་འགན་འཁུར་མི་རྩིས་ཐོའི་མ་ཡིག་ཆ་ཚང་ལྷག། |
| `CanReadStateRow` | `table`, `key_hex` | ཡོངས་ཁྱབ་གནས་སྟངས་ཀྱི་གྲལ་ཐིག་གསལ་བཀོད་འབད་མི་གཅིག་ལྷག། |
| `CanReadStateScope` | `scope` | གཞུང་སྐྱོང་འོག་གི་ཁྱབ་ཁོངས་གཅིག་ནང་གི་གནས་སྟངས་གྲལ་ཐིག་ཚུ་ལྷག། |

ཊོ་ཀེན་འདི་ཚུ་དགོ་པའི་འདྲི་དཔྱད་ཚུ་ [འདྲི་དཔྱད་ཚུ](/dz/reference/queries.md#who-can-run-a-query) ནང་བཀོད་དེ་ཡོད།

### གཞུང་སྐྱོང {#governance}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanProposeContractDeployment` | `contract_address` | གན་རྒྱ་བཀྲམ་སྤེལ་འབད་ནིའི་གྲོས་འཆར་བཙུགས། |
| `CanProposeRuntimeChangeSet` | — | སྤྱི་ཚོགས་ཀྱིས་གཡོག་བཀོལ་མ་ལག་གི་བསྒྱུར་བཅོས་ཚན་གཅིག་གི་དུས་ཚོད་བཟོ་ནི་ཡང་ན་ཆ་མེད་གཏང་ནིའི་གྲོས་འཆར་བཙུགས། |
| `CanProposeSccpRouteGovernance` | — | སྤྱི་ཚོགས་ལུ་ SCCP གཞུང་སྐྱོང་གི་གྲོས་འཆར་ཚུ་ཕུལ། |
| `CanSubmitGovernanceBallot` | `referendum_id` | མི་དམངས་འོས་བསྡུ་ཅིག་ནང་རྒྱན་ཤོག་བཙུགས། |
| `CanEnactGovernance` | — | མི་དམངས་འོས་བསྡུ་ཐོག་ལས་ཆ་འཇོག་གྲུབ་པའི་གྲོས་འཆར་ལག་བསྟར་འབད། |
| `CanManageParliament` | — | སྤྱི་ཚོགས་ཀྱི་ཚད་བཟུང་དང་འཐུས་མིའི་ཐོ་འཛིན་སྐྱོང་འཐབ། |
| `CanSlashGovernanceLock` | `referendum_id` | མི་དམངས་འོས་བསྡུ་ཅིག་གི་དོན་ལུ་བཀག་སྡོམ་འབད་མི་གཞུང་སྐྱོང་གི་གཏའ་མ་ཚུ་ཉེས་ཆད་སྦེ་བཏོག། |
| `CanRestituteGovernanceLock` | `referendum_id` | མཐོ་གཏུགས་ཀྱི་ཤུལ་ལས་ བཀག་སྡོམ་འབད་དེ་ཉེས་ཆད་སྦེ་བཏོག་མི་གཞུང་སྐྱོང་གི་གཏའ་མ་ཚུ་ལོག་སྤྲོད། |
| `CanManageVerifyingKeys` | — | བདེན་དཔྱད་ལྡེ་མིག་ཚུ་ཐོ་བཀོད་དང་བརྗེ་སོར་འབད། |
| `CanManageConsensusKeys` | — | མོས་མཐུན་ལྡེ་མིག་དང་རྒྱབ་སྐྱོར་ངོས་སྦྱོར་ཚོགས་ཆུང་ཚུ་འཛིན་སྐྱོང་འཐབ། |
| `CanManageConfidentialParams` | — | གསང་བའི་ཚད་བཟུང་ཚུ་དཔར་བསྐྲུན་འབད་དེ་དེ་ཚུ་གི་འཁོར་རིམ་གནས་སྟངས་བསྒྱུར། |
| `CanPublishContentBundle` | — | འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཤུལ་ལས་ནང་དོན་གྱི་ཆག་པ་ཚུ་དཔར་བསྐྲུན་འབད། |

### གནད་སྡུད་ས་ཁོངས་དང་འཐུས་ཚབ་སྤྲོད་འབད་མི་རྩིས་ཐོ {#dataspaces-and-fee-sponsors}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanPublishSpaceDirectoryManifest` | `dataspace` | གནད་སྡུད་ས་ཁོངས་ཅིག་གི་ལྕོགས་གྲུབ་ཀྱི་ཁ་གསལ་ཡིག་སྣོད་ཚུ་དཔར་བསྐྲུན་འབད། |
| `CanPublishSpaceDirectoryManifestForUaid` | `dataspace`, `uaid` | ཀུན་ཁྱབ་རྩིས་ཐོ་གཅིག་གི་ཁ་གསལ་ཡིག་སྣོད་དཔར་བསྐྲུན་འབད་ནི་ ཚབ་བཙུགས་ནི་ ཕྱིར་ལེན་འབད་ནི་ཡང་ན་དུས་ཡོལ་བཟོ་ནི། |
| `CanPublishSpaceDirectoryManifestForAccountDomain` | `dataspace`, `domain` | མངའ་ཁོངས་གཅིག་ནང་མིང་གཞན་ཡོད་མི་རྩིས་ཐོ་ཚུ་གི་ཁ་གསལ་ཡིག་སྣོད་འཛིན་སྐྱོང་འཐབ། |
| `CanManageFeeSponsorProgram` | `sponsor` | འཐུས་ཚབ་སྤྲོད་འབད་མི་རྩིས་ཐོ་གཅིག་གི་འཐུས་ཚབ་སྤྲོད་ལས་རིམ་ཚུ་འཛིན་སྐྱོང་འཐབ། |
| `CanEnrollFeeSponsorProgram` | `program_id` | འཐུས་ཚབ་སྤྲོད་ལས་རིམ་གཅིག་གི་ཕན་ཐོགས་ཐོབ་མི་ཚུ་ཐོ་བཀོད་འབད་ ཡང་ན་ཐོ་ལས་བཏོན། |

### Soracloud {#soracloud}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanManageSoracloud` | — | Soracloud ཞབས་ཏོག་ཚུ་འཛིན་སྐྱོང་འཐབ། |
| `CanGovernSoracloudFhe` | — | Soracloud གི་གསང་བཟོ་འབད་ཡོད་པའི་གནད་སྡུད་གུ་རྩིས་བརྐྱབ་ནིའི་སྲིད་བྱུས་སྐྱོང་། |

### SoraFS {#sorafs}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanBindSorafsAlias` | — | ཁ་གསལ་ཡིག་སྣོད་ཀྱི་མིང་གཞན་སྦྲེལ་ ཡང་ན་དུས་མཐུན་བཟོ། |
| `CanDeclareSorafsCapacity` | — | ཞབས་ཏོག་སྤྲོད་མི་ཅིག་གི་གསོག་འཇོག་ལྕོགས་ཚད་གསལ་བསྒྲགས་འབད། |
| `CanSubmitSorafsTelemetry` | — | ཞབས་ཏོག་སྤྲོད་མི་ཅིག་གི་ལྕོགས་ཚད་རྒྱང་འཇལ་གནད་སྡུད་ཕུལ། |
| `CanFileSorafsCapacityDispute` | — | ལྕོགས་ཚད་ཀྱི་རྩོད་རྙོག་ཅིག་བཙུགས། |
| `CanResolveSorafsCapacityDispute` | — | ལྕོགས་ཚད་རྩོད་རྙོག་ཅིག་གི་མཐའ་བཅད་ཡོད་པའི་གྲུབ་འབྲས་ཐོ་བཀོད་འབད། |
| `CanIssueSorafsReplicationOrder` | — | འདྲ་བཤུས་བརྐྱབ་ནིའི་བཀའ་རྒྱ་ཚུ་སྤྲོད། |
| `CanCompleteSorafsReplicationOrder` | `provider_id` | ཞབས་ཏོག་སྤྲོད་མི་གཅིག་གི་འདྲ་བཤུས་བརྐྱབ་ནིའི་ལཱ་མཇུག་བསྡུ། |
| `CanSetSorafsPricing` | — | གོང་ཚད་ཀྱི་ཐོ་བཟོ། |
| `CanSetSorafsReservePolicy` | — | ཟུར་གསོག་དང་གླ་ཆའི་རྩིས་དེབ་སྐྱོང་། |
| `CanUpsertSorafsProviderCredit` | — | ཞབས་ཏོག་སྤྲོད་མིའི་བུན་ཐོབ་ཀྱི་ཐོ་གསརཔ་བཟོ་ ཡང་ན་དུས་མཐུན་བཟོ། |
| `CanOperateSorafsRepair` | `provider_id` | ཞབས་ཏོག་སྤྲོད་མི་གཅིག་གི་ཉམས་བཅོས་ཞུ་ཤོག་ཚུ་འཛིན་སྐྱོང་འཐབ། |
| `CanManageSorafsModeration` | — | ནང་དོན་ཚད་འཛིན་གྱི་རྒྱན་ཤོག་ཚུ་རིམ་སྒྲིག་འབད་ནི་ སྒོ་ཕྱེ་ནི་ ཐག་བཅད་ནི་དང་མཐའ་བཅད་ནི། |
| `CanManageSorafsPopRegistry` | — | PoP སྤྲོད་མིའི་སྲིད་བྱུས་ཤུགས་ལྡན་བཟོ་ ཡང་ན་བརྗེ་སོར་འབད། |
| `CanOperateSorafsPopIssuer` | — | PoP ངོ་སྤྲོད་ཡིག་ཆ་དང་ཕྱིར་ལེན་འབད་བའི་གནས་སྟངས་དཔར་བསྐྲུན་འབད། |
| `CanManageSorafsProofOutcomePolicy` | — | གསོག་འཇོག་བདེན་ཁུངས་ཀྱི་བདེན་དཔྱད་ལྡེ་མིག་ཚུ་ཤུགས་ལྡན་བཟོ་ ཡང་ན་བརྗེ་སོར་འབད། |
| `CanRecordSorafsProofOutcome` | `provider_id` | ཞབས་ཏོག་སྤྲོད་མི་གཅིག་གི་བདེན་ཁུངས་གྲུབ་འབྲས་ཐོ་བཀོད་འབད། |
| `CanManageSorafsReputationJournalPolicy` | — | མིང་གཏམ་ཐོ་བཀོད་འབད་མིའི་སྲིད་བྱུས་ཤུགས་ལྡན་བཟོ་ ཡང་ན་བརྗེ་སོར་འབད། |
| `CanRecordSorafsReputationJournal` | — | མིང་གཏམ་གྱི་ཐོ་བཀོད་ཚུ་ཕུལ། |
| `CanManageSorafsStreamTokenGateway` | — | རྒྱུན་སྤེལ་ཊོ་ཀེན་འཛུལ་སྒོའི་སྲིད་བྱུས་དང་བཀོལ་སྤྱོད་པ་ཚུ་སྐྱོང་། |
| `CanOperateSorafsStreamTokenGateway` | `gateway_id` | རྒྱུན་སྤེལ་ཊོ་ཀེན་འཛུལ་སྒོ་གཅིག་གཡོག་བཀོལ། |
| `CanCheckSorafsStreamTokenGateway` | `gateway_id` | ལྟ་རྟོག་པ་སྦེ་རྒྱུན་སྤེལ་ཊོ་ཀེན་འཛུལ་སྒོ་གཅིག་ཞིབ་དཔྱད་འབད། |
| `CanManageSorafsStreamTokenCustody` | `provider_id` | རྒྱུན་སྤེལ་ཊོ་ཀེན་བདག་ཉར་རིམ་སྒྲིག་འབད་ནི་ ཐོ་བཀོད་འབད་ནི་ཡང་ན་ཕྱིར་ལེན་འབད་ནི། |
| `CanOperateSorafsStreamToken` | `provider_id` | རྒྱུན་སྤེལ་ཊོ་ཀེན་གྱི་བྱ་བ་ཚུ་ཟུར་བཞག་འབད་ནི་ མཇུག་བསྡུ་ནི་ཡང་ན་དུས་ཡོལ་བཟོ་ནི། |
| `CanCheckSorafsStreamToken` | `provider_id` | ལྟ་རྟོག་པ་སྦེ་རྒྱུན་སྤེལ་ཊོ་ཀེན་གྱི་བྱ་བ་ཚུ་ཞིབ་དཔྱད་འབད། |
| `CanManageSorafsFinalPromotionCustody` | `deployment_id` | མཐའ་མཇུག་གི་རིམ་སྤར་བདག་ཉར་རིམ་སྒྲིག་འབད་ནི་ ཐོ་བཀོད་འབད་ནི་ཡང་ན་ཕྱིར་ལེན་འབད་ནི། |
| `CanOperateSorafsFinalPromotion` | `deployment_id` | མཐའ་མཇུག་གི་རིམ་སྤར་བྱ་བ་ཚུ་ཟུར་བཞག་འབད་ནི་ མཇུག་བསྡུ་ནི་ཡང་ན་དུས་ཡོལ་བཟོ་ནི། |
| `CanCheckSorafsFinalPromotion` | `deployment_id` | ལྟ་རྟོག་པ་སྦེ་མཐའ་མཇུག་གི་རིམ་སྤར་ལུ་མིང་རྟགས་བཀོད་མི་ཞིབ་དཔྱད་འབད། |
| `CanManageSorafsFinalPromotionAccountCustody` | `deployment_id` | ཚོང་འབྲེལ་རྩིས་ཐོའི་བདག་ཉར་རིམ་སྒྲིག་འབད་ནི་ ཐོ་བཀོད་འབད་ནི་ཡང་ན་ཕྱིར་ལེན་འབད་ནི། |
| `CanCheckSorafsFinalPromotionAccountCustody` | `deployment_id` | ལྟ་རྟོག་པ་སྦེ་ཚོང་འབྲེལ་རྩིས་ཐོའི་བདག་ཉར་ཞིབ་དཔྱད་འབད། |
| `CanManageSorafsTopologyCustody` | `deployment_id` | མཐུད་བཀོད་ལུ་མིང་རྟགས་བཀོད་མིའི་བདག་ཉར་རིམ་སྒྲིག་འབད་ནི་ ཐོ་བཀོད་འབད་ནི་ཡང་ན་ཕྱིར་ལེན་འབད་ནི། |
| `CanOperateSorafsTopologyApproval` | `deployment_id` | མཐུད་བཀོད་ཀྱི་གནང་བ་ཟུར་བཞག་འབད་ནི་ མཇུག་བསྡུ་ནི་ཡང་ན་དུས་ཡོལ་བཟོ་ནི། |
| `CanCheckSorafsTopologyApproval` | `deployment_id` | ལྟ་རྟོག་པ་སྦེ་མཐུད་བཀོད་ཀྱི་གནང་བ་ཞིབ་དཔྱད་འབད། |
| `CanManageSorafsReleaseManifestCustody` | `deployment_id` | གསར་བཏོན་ཁ་གསལ་ཡིག་སྣོད་ཀྱི་བདག་ཉར་རིམ་སྒྲིག་འབད་ནི་ ཐོ་བཀོད་འབད་ནི་ཡང་ན་ཕྱིར་ལེན་འབད་ནི། |
| `CanOperateSorafsReleaseManifest` | `deployment_id` | གསར་བཏོན་ཁ་གསལ་ཡིག་སྣོད་ཀྱི་བྱ་བ་ཚུ་ཟུར་བཞག་འབད་ནི་ མཇུག་བསྡུ་ནི་ཡང་ན་དུས་ཡོལ་བཟོ་ནི། |
| `CanCheckSorafsReleaseManifest` | `deployment_id` | ལྟ་རྟོག་པ་སྦེ་གསར་བཏོན་ཁ་གསལ་ཡིག་སྣོད་ཀྱི་འགན་འཁུར་མི་རྩིས་ཐོ་ཞིབ་དཔྱད་འབད། |

### SoraNet དང་ཕྱིའི་གནད་སྡུད་སྤྲོད་མི {#soranet-and-oracles}

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `CanManageSoranetVpnQuoteIssuers` | — | VPN གྱི་གོང་ཚད་སྔོན་རྩིས་སྤྲོད་ཆོག་མི་གདམ། |
| `CanIssueSoranetVpnQuote` | — | མིང་རྟགས་བཀོད་པའི་ VPN གླ་ཁར་ལེན་ནིའི་གོང་ཚད་སྔོན་རྩིས་སྤྲོད། |
| `CanIngestSoranetPrivacy` | — | SoraNet སྒེར་གསང་གི་འབྱུང་རྐྱེན་ཡང་ན་བགོ་ཆ་ཚུ་ཕུལ། |
| `CanRegisterOracleFeed` | — | ཕྱིའི་གནད་སྡུད་སྤྲོད་མིའི་གནད་སྡུད་རྒྱུན་ཚུ་ཐོ་བཀོད་འབད། |
| `CanProposeOracleChange` | — | ཕྱིའི་གནད་སྡུད་སྤྲོད་མིའི་གནད་སྡུད་རྒྱུན་བསྒྱུར་ནིའི་གྲོས་འཆར་བཙུགས། |
| `CanVoteOracleChangeStage` | `stage` | ཕྱིའི་གནད་སྡུད་སྤྲོད་མིའི་བསྒྱུར་བཅོས་གོ་རིམ་གཅིག་ནང་ཚོགས་རྒྱན་བཙུགས། |
| `CanRollbackOracleChange` | — | ཕྱིའི་གནད་སྡུད་སྤྲོད་མིའི་བསྒྱུར་བཅོས་ཅིག་ལོག་བཤོལ། |
| `CanResolveOracleDispute` | — | ཕྱིའི་གནད་སྡུད་སྤྲོད་མིའི་རྩོད་རྙོག་ཚུ་བསལ། |
| `CanManageTwitterBindings` | — | Twitter མཐུད་སྦྲེལ་ཚུ་ཐོ་བཀོད་འབད་ ཡང་ན་ཕྱིར་ལེན་འབད། |

### NEVO DPN {#nevo-dpn}

ཊོ་ཀེན་འདི་ཚུ་གིས་རྩིས་ཐོ་ཚུ་ལུ་ NEVO DPN གན་རྒྱ་ཚུ་ནང་གི་འགན་ཁུར་སྤྲོདཔ་ཨིན།

| གནང་བའི་ཊོ་ཀེན | ནང་དོན་གནད་སྡུད | བྱ་བ |
| --- | --- | --- |
| `DpnAdmin` | — | གན་རྒྱ་ཚུ་བདག་སྐྱོང་འཐབ་ནི་དང་ DPN ཊོ་ཀེན་གཞན་ཚུ་འཛིན་སྐྱོང་འཐབ། |
| `DpnUser` | — | གློག་རིམ་ལག་ལེན་པ་སྦེ་བཅའ་མར་གཏོགས། |
| `DpnInori` | — | Inori ལཱ་གི་འགྲོ་རིམ་གཡོག་བཀོལ། |
| `DpnSettlement` | — | རྩིས་སྤྲོད་ཚུ་ལུ་མིང་རྟགས་བཀོད། |
| `DpnEprGuard` | — | EPR འབྱུང་ཁུངས་སྲུང་མི་སྦེ་ལཱ་འབད། |
| `CanGrantDpnUserForAccountDomain` | `domain` | མངའ་ཁོངས་གཅིག་ནང་མིང་གཞན་ཡོད་མི་རྩིས་ཐོ་ཚུ་ལུ་ `DpnUser` སྤྲོད། |

## ཊོ་ཀེན་ག་གིས་སྤྲོད་ཆོག་ག {#who-can-grant-a-token}

འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཤུལ་ལས་ རྩིས་ཐོ་རིགས་གཉིས་ཀྱིས་ཊོ་ཀེན་སྤྲོད་ནི་ཡང་ན་ཕྱིར་ལེན་འབད་ཆོག།

- **ཊོ་ཀེན་ནང་མིང་བཀོད་མི་དངོས་པོའི་ཇོ་བདག།** དཔེར་ན་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་ཇོ་བདག་གིས་ `CanMintAssetWithDefinition` དང་ རྒྱུ་དངོས་འཆང་མི་གིས་ `CanTransferAsset` དེ་ལས་མངའ་ཁོངས་ཀྱི་ཇོ་བདག་གིས་ `CanRegisterNft` སྤྲོད་ཆོག།
- **ཊོ་ཀེན་ཅོག་ར་འཐད་མི་ཧེ་མ་ལས་འཆང་སྟེ་ཡོད་མི་རྩིས་ཐོ།** འདི་གིས་ཊོ་ཀེན་དེ་གཞན་ལུ་སྤྲོད་ཆོག།

འོག་གི་ཊོ་ཀེན་ཚུ་འཆང་མི་གིས་གཞན་ལུ་སྤྲོད་མི་ཆོག། ཐིག་ཁྲམ་ནང་སྟོན་མི་རྩིས་ཐོ་རྐྱངམ་ཅིག་གིས་དེ་ཚུ་སྤྲོད་ནི་ཡང་ན་ཕྱིར་ལེན་འབད་ཆོག།

| གནང་བའི་ཊོ་ཀེན | སྤྲོད་མི |
| --- | --- |
| `CanReadAccountData` | ཊོ་ཀེན་ནང་མིང་བཀོད་མི་རྩིས་ཐོ། |
| `CanReadCertifiedOriginals` | `CanReadAllLedgerData` འཆང་མི། |
| `CanResolveAccountAlias` | མིང་གཞན་གྱི་ཁྱབ་ཁོངས་ཇོ་བདག་ ཡང་ན་ཁྱབ་ཁོངས་དེའི་ `CanDelegateAccountAliasResolution` འཆང་མི། |
| མིང་གཞན་གསལ་བཀོད་འབད་མི་གཅིག་གི་ `CanManageAssetDefinitionAlias` | མིང་གཞན་གྱི་ཁྱབ་ཁོངས་ཇོ་བདག། |
| `CanExecuteSettlement`, `CanPrepareAmx` | རྩིས་ཕབ་འབད་སའི་ལྷག་ལུས་ཀྱི་ཇོ་བདག། |
| `CanSetFxCorridorPolicy` | `CanManageFxCorridors` འཆང་མི། |
| `CanManageFeeSponsorProgram` | འཐུས་ཚབ་སྤྲོད་འབད་མི་རྩིས་ཐོ། |
| `CanManageSmartContractCode` | `CanGrantSmartContractCodeManagement` འཆང་མི། |
| `CanIssueSoranetVpnQuote` | `CanManageSoranetVpnQuoteIssuers` འཆང་མི། |
| `CanGrantDpnUserForAccountDomain` དང་ `Dpn` ཊོ་ཀེན་ཚུ | `DpnAdmin` ཐད་ཀར་དུ་འཆང་མི་རྩིས་ཐོ་ཅིག། |

དབང་ཚད་སྦོམ་ཡོད་པའི་ཊོ་ཀེན་ལ་ལུ་ཅིག་ འགོ་ཐོག་སྡེབ་ཚན་ནང་རྐྱངམ་ཅིག་སྤྲོད་ནི་ཡང་ན་ཕྱིར་ལེན་འབད་ཆོག། ཡོངས་འབྲེལ་འགོ་མ་བཙུགས་པའི་ཧེ་མ་དེ་ཚུ་ག་གིས་འཆང་ནི་ཨིན་ན་འཆར་གཞི་བཟོ།

- `CanManagePeers`, `CanRegisterDomain`, `CanManageRoles`, `CanUpgradeExecutor`
- `CanGrantSmartContractCodeManagement`
- `CanReadAllLedgerData`, `CanReadRestrictedDataspace`
- `CanManageFxCorridors`, `CanProposeSccpRouteGovernance`

## ཤུགས་ལྡན་བཟོ་དགོ་པའི་ཊོ་ཀེན {#tokens-that-need-activation}

གཞུང་སྐྱོང་གིས་ཊོ་ཀེན་འདི་ཚུ་ལག་ལེན་འཐབ་མི་ཁྱད་ཆོས་ཤུགས་ལྡན་མ་བཟོ་ཚུན་ སྔོན་སྒྲིག་ལག་བསྟར་འབད་མི་གིས་ཊོ་ཀེན་འདི་ཚུ་ངོས་ལེན་མི་འབད།

- `CanReadStateRow`, `CanReadStateScope`
- `CanPublishContentBundle`
- `CanOperateSorafsStreamToken`, `CanCheckSorafsStreamToken`
- `CanManageSorafsTopologyCustody`, `CanOperateSorafsTopologyApproval`, `CanCheckSorafsTopologyApproval`
- `CanManageSorafsReleaseManifestCustody`, `CanOperateSorafsReleaseManifest`, `CanCheckSorafsReleaseManifest`

སྤྱི་ཚོགས་ཀྱིས་ `CanRegisterGlobalDataTrigger` འདི་གསལ་བཀོད་འབད་མི་རྩིས་ཐོ་གཅིག་ལུ་སྤྲོདཔ་ཨིན། འགན་ཁུར་ཅིག་ནང་འདི་བཙུགས་མི་བཏུབ།

## བདག་དབང་ {#ownership}

ཇོ་བདག་ལུ་རག་ལས་པའི་གནང་བའི་ཊོ་ཀེན་ཚུ་གིས་ད་ལྟོའི་གནད་སྡུད་དཔེ་གཞི་ནང་ལག་ལེན་འཐབ་མི་དངོས་པོའི་ ID ཚད་ལྡན་ལུ་གཞི་བསྟུན་འབད་དགོ། དཔེར་ན་ རྩིས་ཐོའི་གནང་བ་ཚུ་གིས་མངའ་ཁོངས་མེད་པའི་རྩིས་ཐོའི་ ID ཚད་ལྡན་ལུ་ མངའ་ཁོངས་ཀྱི་གནང་བ་ཚུ་གིས་ `domain.dataspace` མངའ་ཁོངས་ཀྱི་ ID ལུ་ རྒྱུ་དངོས་ཀྱི་གནང་བ་ཚུ་གིས་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཡང་ན་རྒྱུ་དངོས་ཀྱི་ ID ཚད་ལྡན་ལུ་གཞི་བསྟུན་འབདཝ་ཨིན།

དབང་ཆ་སྤྲོད་ནིའི་འཛོལ་བ་ལས་ཚོང་འབྲེལ་མཐར་མ་འཁྱོལ་བ་ཅིན་ ཕྱོགས་གཉིས་ཆ་རང་ཞིབ་དཔྱད་འབད:

- ཚོང་འབྲེལ་ལུ་མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་དེ་རེ་འདོད་ལྟར་གྱི་རྩིས་ཐོ་ཚད་ལྡན་ཨིན་མིན
- གནང་བའི་ཊོ་ཀེན་ཡང་ན་འགན་ཁུར་དེ་བཀོད་རྒྱ་ནང་ལག་ལེན་འཐབ་མི་དངོས་པོའི་ ID དེ་རང་ལུ་སྤྲོད་ཡོད་མེད
