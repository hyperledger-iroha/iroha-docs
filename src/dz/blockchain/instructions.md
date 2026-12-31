---
translation_locale: dz
translation_source: /blockchain/instructions.md
translation_source_hash: 44b94b9bc18250406873ff94c86d5f69036c0dc08efa65bf3137a5b0b8c2cde5
translation_status: machine-validated
translation_engine: gpt-6.3-astra+human-reviewed+claude-opus-5-6
---

# Iroha གི་དམིགས་བསལ་བཀོད་རྒྱ་ཚུ {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/dz/reference/binaries.md)

[Iroha ལཱ་འབད་ཐངས](/dz/blockchain/iroha-explained) ཀྱི་སྐོར་ལས་བཤདཔ་ད་ Iroha དམིགས་བསལ་བཀོད་རྒྱ་ (ISI) ཚུ་གིས་རྩིས་དེབ་ཀྱི་ད་ལྟོའི་གནས་སྟངས་སོརཝ་ཨིན་ཟེར་བཤད་ཅི། རིག་རྩལ་གན་རྒྱ་ཚུ་གིས་བཀོད་རྒྱ་དེ་ཚུ་བརྒྱུད་དེ་ར་སོརཝ་ཨིན། སྦྱོང་ཚན་འདིའི་སྐད་ཡིག་སོ་སོའི་ལམ་སྟོན་ཚུ་ལྷག་ཡོད་པ་ཅིན་ བཀོད་རྒྱ་ `Register<Account>` དང་ `Mint<Quantity, Asset>` གཉིས་ཧེ་མ་ལས་མཐོང་ཡོདཔ་འོང་།

ཤོག་ལེབ་འདི་ནང་གློག་རིམ་མང་ཤོས་ཀྱིས་ལག་ལེན་འཐབ་མི་བཀོད་རྒྱ་ཚུ་བཤདཔ་ཨིན། [བཀོད་རྒྱའི་གཞི་བསྟུན](/dz/reference/instructions.md) ནང་བཀོད་རྒྱ་ཆ་མཉམ་ཐོ་བཀོད་དེ་ཡོངས་འབྲེལ་གྱིས་སྔོན་སྒྲིག་ལུ་ག་ཅི་ར་ངོས་ལེན་འབདཝ་ཨིན་ན་སྟོནམ་ཨིན།

| བཀོད་རྒྱ | འགྲེལ་བཤད |
| --------------------------------------------------------- | ------------------------------------------------ |
| [ཐོ་བཀོད་འབད་ནི་/ཐོ་ལས་བཏོན་ནི](#un-register) | སྡེབ་ཐག་གུ་དངོས་པོ་གསརཔ་ཅིག་ལུ་ ID ཅིག་སྤྲོདཔ་ཨིན། |
| [Mint/Burn](#mint-burn) | ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་ཡང་ན་སྐུལ་རྟེན་གྱི་བསྐྱར་ཟློས་ཐེངས་གྲངས་གསར་བཏོན་འབདཝ་ཡང་ན་རྩ་མེད་གཏངམ་ཨིན། |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | སྡེབ་ཐག་གུའི་དངོས་པོའི་མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོཝ་ཨིན། |
| [SetParameter](#setparameter) | སྡེབ་ཐག་ཡོངས་ལུ་འཇུག་པའི་ཚད་བཟུང་ཅིག་གཞི་སྒྲིག་འབདཝ་ཨིན། |
| [Grant/Revoke](#grant-revoke) | གནང་བ་དང་འགན་ཁུར་ཚུ་སྤྲོདཔ་ཡང་ན་ཕྱིར་ལེན་འབདཝ་ཨིན། |
| [སྤོ་སོར་འབད་ནི](#transfer) | བདག་དབང་ཡང་ན་རྒྱུ་དངོས་ཀྱི་རིན་ཐང་སྤོ་སོར་འབདཝ་ཨིན། |
| [རང་ལུགས་བར་གཏོགས་བདག་ཉར་དང་རྒྱུ་དངོས་བཀག་སྡོམ](#native-escrow-and-asset-locks) | ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་ཚུ་གནས་སྤེལ་ལམ་ལུགས་ཀྱི་བདག་ཉར་ནང་བཀག་སྡོམ་འབདཝ་ཨིན། |
| [དངུལ་འབྲེལ་བཀོད་རྒྱ](#financial-instructions) | ཉོ་བཙོང་རྩིས་སྤྲོད་ བུ་ལོན་ལག་ཁྱེར་དང་ལོག་ཉོ་ནིའི་གན་ཡིག་ལག་ལེན་ ཚད་བཀག་བཟོ་ནི། |
| [ཁ་དབྱེ་མ་བཏུབ་པའི་གསང་བའི་རྩིས་སྤྲོད](#atomic-private-settlement) | གསང་བའི་མཛོད་དང་ཁ་དབྱེ་མ་བཏུབ་པའི་ཆག་པ་ཚུ་ཚད་འཛིན་འབདཝ་ཨིན། |
| [ExecuteTrigger](#executetrigger) | སྐུལ་རྟེན་ཚུ་ལག་བསྟར་འབདཝ་ཨིན། |
| [Log/Custom/Upgrade](#other-instructions) | གཡོག་བཀོལ་མ་ལག་གི་ལཱ་འབད་ཐངས་དྲན་ཐོ་བཀོདཔ་དང་ ཁ་སྐོང་རྐྱབ་ཡང་ན་རིམ་པ་ཡར་སེང་འབདཝ་ཨིན། |

དང་པ་ར་ Iroha གི་དམིགས་བསལ་བཀོད་རྒྱ་ཚུ་མདོར་བསྡུས་སྦེ་བལྟ་གེ། བཀོད་རྒྱ་རེ་རེ་དངོས་པོ་ག་ཅི་རའི་དོན་ལུ་འབོད་ཚུགསཔ་ཨིན་ན་དང་ དངོས་པོ་རེ་རེ་ལུ་བཀོད་རྒྱ་ག་ཅི་ར་ཡོདཔ་ཨིན་ན་བལྟ་གེ།

## བཅུད་བསྡུས {#summary}

བཀོད་རྒྱ་རེ་རེའི་དོན་ལུ་ བཀོད་རྒྱ་དེ་ལག་བསྟར་འབད་བཏུབ་པའི་དངོས་པོ་ཚུ་གི་ཐོ་ཡིག་ཅིག་ཡོད། དཔེར་ན་ སྤོ་སོར་གྱི་བཀོད་རྒྱ་རིགས་མ་འདྲཝ་ཚུ་གིས་ བདག་དབང་འཆང་བཏུབ་པའི་རྩིས་དེབ་ཀྱི་དངོས་པོ་དང་ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་ཚུ་ཁྱབ་ཨིན། གསར་བཏོན་འབད་ནི་འདི་གིས་ ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་དང་སྐུལ་རྟེན་གྱི་བསྐྱར་ཟློས་ཐེངས་གྲངས་ཚུ་ཁྱབ་ཨིན།

བཀོད་རྒྱ་ལ་ལོ་ཅིག་ལག་བསྟར་འབད་ནི་ལུ་ འབྱོར་ས་ག་ཏེ་ཨིན་ན་གསལ་བཀོད་འབད་དགོ། དཔེར་ན་ རྒྱུ་དངོས་སྤོ་སོར་འབད་བ་ཅིན་ རྒྱུ་དངོས་དེ་ཚུ་རྩིས་ཐོ་ག་འདི་ལུ་སྤོ་སོར་འབད་ནི་ཨིན་ན་ཨ་རྟག་ར་གསལ་བཀོད་འབད་དགོ། དེ་འབདཝ་ད་ དངོས་པོ་ཅིག་ཐོ་བཀོད་འབད་ནི་ཨིན་པ་ཅིན་ ཐོ་བཀོད་འབད་དགོ་མི་དངོས་པོ་དེ་རྐྱངམ་ཅིག་སྤྲོད་པ་ཅིན་བཏུབ།

| བཀོད་རྒྱ | དངོས་པོ | འབྱོར་ས |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | སྤྱིར་བཏང་གི་མངའ་ཁོངས་དང་ གནད་སྡུད་ས་ཁོངས་ཀྱི་མིང་གཞན་དང་རྩིས་ཐོའི་མིང་གཞན་གཞི་སྒྲིག | |
| [ཐོ་བཀོད་འབད་ནི་/ཐོ་ལས་བཏོན་ནི](#un-register) | རྩིས་ཐོ་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ NFT འགན་ཁུར་ སྐུལ་རྟེན་དང་མཉམ་རོགས། མངའ་ཁོངས་འབད་བ་ཅིན་ཐོ་ལས་བཏོན་ནི་རྐྱངམ་ཅིག | |
| [Mint/Burn](#mint-burn) | ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་དང་སྐུལ་རྟེན་གྱི་བསྐྱར་ཟློས་ཐེངས་གྲངས | རྩིས་ཐོ་ཡང་ན་སྐུལ་རྟེན |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | [མེ་ཊ་ཌེ་ཊ](./metadata.md) ཡོད་པའི་དངོས་པོ་ཚུ་: མངའ་ཁོངས་ རྩིས་ཐོ་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ NFT, RWA དང་སྐུལ་རྟེན | |
| [SetParameter](#setparameter) | སྡེབ་ཐག་གི་ཚད་བཟུང་ཚུ | |
| [Grant/Revoke](#grant-revoke) | [འགན་ཁུར་དང་གནང་བའི་ཊོ་ཀེན་ཚུ](/dz/blockchain/permissions.md) | རྩིས་ཐོ་ཡང་ན་འགན་ཁུར |
| [སྤོ་སོར་འབད་ནི](#transfer) | མངའ་ཁོངས་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་དང་ NFT | རྩིས་ཐོ |
| [རང་ལུགས་བར་གཏོགས་བདག་ཉར་དང་རྒྱུ་དངོས་བཀག་སྡོམ](#native-escrow-and-asset-locks) | ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་བར་གཏོགས་བདག་ཉར་ རྒྱུ་དངོས་བཀག་སྡོམ་ ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར | ཉོ་མི་ འབྱོར་ས་ཡང་ན་རྩོད་རྙོག་གི་བགོ་བཤའ |
| [དངུལ་འབྲེལ་བཀོད་རྒྱ](#financial-instructions) | རྩིས་སྤྲོད་ཆ་ཤས་ བུ་ལོན་ལག་ཁྱེར་ ལོག་ཉོ་ནིའི་གན་ཡིག་ རྒྱུ་དངོས་སྤོ་སོར་ཚད་འཛིན | རྩིས་ཐོ |
| [ཁ་དབྱེ་མ་བཏུབ་པའི་གསང་བའི་རྩིས་སྤྲོད](#atomic-private-settlement) | འགྲུལ་ལམ་གྱི་ཁྱབ་ཚད་ནང་གི་གསང་བའི་མཛོད་ སྲིད་བྱུས་བརྗེ་སོར་ མཐའ་བཅད་ཡོད་པའི་ཆག་པ་དང་ཆ་མེད་བཏང་བའི་བརྡ་རྟགས་ཚུ | |
| [ExecuteTrigger](#executetrigger) | སྐུལ་རྟེན་ཚུ | |
| [Log/Custom/Upgrade](#other-instructions) | དྲན་ཐོ་ ལག་བསྟར་འབད་མི་སོ་སོའི་ནང་དོན་གནད་སྡུད་དང་ལག་བསྟར་འབད་མིའི་རིམ་པ་ཡར་སེང་ | |

ISI ཚུ་གིས་རྩིས་དེབ་ཀྱི་དངོས་པོ་ག་ཅི་ར་ལུ་ལཱ་འབདཝ་ཨིན་ན་ལས་ཡང་བལྟ་ཚུགས:

| དམིགས་ཡུལ | བཀོད་རྒྱ་ཚུ |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| རྩིས་ཐོ | རྩིས་ཐོ་ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི་ རྒྱུ་དངོས་ལེན་ནི་ རྩིས་ཐོའི་མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོ་ནི་ གནང་བ་དང་འགན་ཁུར་སྤྲོད་ནི་དང་ཕྱིར་ལེན་འབད་ནི |
| མངའ་ཁོངས | མངའ་ཁོངས་གཞི་སྒྲིག་འབད་ཡོདཔ་ངེས་གཏན་བཟོ་ནི་ མངའ་ཁོངས་ཐོ་ལས་བཏོན་ནི་ མངའ་ཁོངས་ཀྱི་བདག་དབང་སྤོ་སོར་འབད་ནི་ མངའ་ཁོངས་ཀྱི་མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོ་ནི |
| རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན | རིགས་ངེས་འཛིན་ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི་ བདག་དབང་སྤོ་སོར་འབད་ནི་ མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོ་ནི |
| རྒྱུ་དངོས | ཨང་གྲངས་ཀྱི་འབོར་ཚད་གསར་བཏོན་འབད་ནི་དང་རྩ་མེད་གཏང་ནི་ ཨང་གྲངས་ཀྱི་འབོར་ཚད་སྤོ་སོར་འབད་ནི |
| བར་གཏོགས་བདག་ཉར | རང་ལུགས་བདག་ཉར་ཐོ་འགོ་བཙུགས་ནི་ ངོས་ལེན་ དངུལ་བཏང་ཚར་བའི་རྟགས་བཀལ་ནི་ གློད་ནི་ ཆ་མེད་གཏང་ནི་ རྩོད་རྙོག་བཀོད་ནི་ སེལ་ནི་ ངེས་གཏན་དཔང་ཡིག་སྤྲོད་ནི་ དངུལ་བཏོན་ནི་ཡང་ན་དུས་ཡོལ་བཟོ་ནི |
| NFT | NFT ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི་ བདག་དབང་སྤོ་སོར་འབད་ནི་ མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོ་ནི |
| RWA | སྡེབ་ཐོ་བཀོད་འབད་ནི་ འབོར་ཚད་སྤོ་སོར་འབད་ནི་ གནས་སྐབས་བཀག་ནི་དང་བཀག་ཆ་སེལ་ནི་ སྤོ་བཤུད་བཀག་སྡོམ་འབད་ནི་དང་བཀག་སྡོམ་སེལ་ནི་ ལོག་བརྗེ་ལེན་ནི་ གཅིག་ཁར་བསྡབ་ནི་ མེ་ཊ་ཌེ་ཊ་དང་ཚད་འཛིན་ཚུ་དུས་མཐུན་བཟོ་ནི |
| སྐུལ་རྟེན | ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི་ སྐུལ་རྟེན་གྱི་བསྐྱར་ཟློས་ཐེངས་གྲངས་གསར་བཏོན་འབད་ནི་དང་རྩ་མེད་གཏང་ནི་ སྐུལ་རྟེན་ལག་བསྟར་འབད་ནི་ སྐུལ་རྟེན་གྱི་མེ་ཊ་ཌེ་ཊ་དུས་མཐུན་བཟོ་ནི |
| འཛམ་གླིང་ | མཉམ་རོགས་དང་འགན་ཁུར་ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི་ ཚད་བཟུང་གཞི་སྒྲིག་འབད་ནི་ ལག་བསྟར་འབད་མིའི་རིམ་པ་ཡར་སེང་འབད་ནི |

## CLI གི་དཔེ་ཚུ {#cli-examples}

ཤོག་ལེབ་འདིའི་དཔེ་ཚུ་ནང་ `iroha` བཱའི་ན་རི་ཡིག་སྣོད་དང་ [ས་གནས་ཡོངས་འབྲེལ](/dz/get-started/launch-iroha.md) གྱི་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ལག་ལེན་འཐབ་ཨིན།

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

ཚོང་འབྲེལ་ཕུལ་མི་བརྡ་བཀོད་ག་ར་ལུ་ `--fee-payer` དགོ། གནས་གོང་ `authority` ཨིན་པ་ཅིན་མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་གིས་འཐུས་སྤྲོདཔ་ཨིན། འོག་གི་ས་འཛིན་ཚུ་གི་ཚབ་ལུ་རང་གི་ཡོངས་འབྲེལ་ལས་གནས་གོང་བཙུགས།

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

མི་མང་གི་ Taira བརྟག་དཔྱད་ཡོངས་འབྲེལ་གུ་དཔེ་ཚུ་གཡོག་བཀོལ་ནི་ལུ་ Taira ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ལག་ལེན་འཐབ་སྟེ་དང་པ་བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་ XOR ཞུ་ལེན་འབད། [Taira གུ་བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་ XOR ལེན་ནི](/dz/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) ལུ་བལྟ།

## EnsureAlias {#ensurealias}

`EnsureAlias` གིས་མངའ་ཁོངས་དང་དེ་ཚུ་གི་ Sora Name Service (SNS) གླ་གན་བཟོཝ་ཨིན། གནད་སྡུད་ས་ཁོངས་དང་ ཇོ་བདག་ གླ་ཡུན་དང་སྔོན་རྩིས་སྲུང་ཆས་ངོ་མ་ཚུ་གསལ་བཀོད་ཐོག་བསྡམས་ཏེ་ དགོ་པའི་གནས་སྟངས་ཆ་མཉམ་ཁ་དབྱེ་མ་བཏུབ་པའི་རིམ་པ་གཅིག་ནང་བཟོཝ་ཡང་ན་ཉམས་བཅོས་འབདཝ་ཨིན། ངོ་རྟགས་བདེན་དཔྱད་དགོ་པའི་ `POST /v1/aliases/setup/plan` མཐུད་ས་ཡང་ན་དེ་དང་ཆ་མཐུན་པའི་ CLI ལཱ་གི་རྒྱུན་རིམ་ལག་ལེན་འཐབ།

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

དམིགས་དོན་དང་འཆར་གཞི་ནང་གསང་བའི་གནད་སྡུད་མེད་རུང་ འཇུག་ནིའི་རིམ་པ་ནང་རིམ་སྒྲིག་འབད་མི་རྩིས་ཐོ་གིས་སྤྱིར་བཏང་ཚོང་འབྲེལ་ཅིག་གུ་མིང་རྟགས་བཀོད་དེ་ཕུལཝ་ཨིན། འཆར་གཞི་འདི་རང་གི་ཡོངས་འབྲེལ་དང་ འགན་འཁུར་མི་རྩིས་ཐོ་ ད་ལྟོའི་གནས་སྟངས་ཀྱི་གཞི་རྟེན་དང་དུས་ཚད་ལུ་བསྡམས་ཡོདཔ་ལས་ ཡོངས་འབྲེལ་གཞན་གུ་ནམ་ཡང་ལོག་ལག་ལེན་མ་འཐབ།

## ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི {#un-register}

ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི་གཉིས་ སྡེབ་ཐག་གུ་དངོས་པོ་གསརཔ་ཅིག་ལུ་ ID སྤྲོད་ནི་ལུ་ལག་ལེན་འཐབ་མི་བཀོད་རྒྱ་ཨིན།

ཐོ་བཀོད་འབད་བཏུབ་མི་ག་ར་ `Registrable` དང་ `Identifiable` གཉིས་ཆ་ར་ཨིན་རུང་ `Identifiable` ཨིན་མི་ལ་ལོ་ཅིག་ `Registrable` མེན། མང་ཤོས་ཅིག་ཐད་ཀར་དུ་ཐོ་བཀོད་འབདཝ་ཨིན་རུང་ ལ་ལོ་ཅིག་གི་སྡེབ་ཐག་གུའི་རྣམ་པ་ནང་གནད་སྡུད་ལེ་ཤ་གིས་མངམ་སྦེ་ཡོད། ཉེན་སྲུང་དང་ལཱ་གི་འཇོན་ཚད་ཀྱི་དོན་ལུ་ དེ་བཟུམ་མའི་གནད་སྡུད་བཀོད་རིས་ (དཔེར་ན་ `NewAccount`) ཚུ་ལུ་བཟོ་ཆས་ལག་ལེན་འཐབ་ཨིནམ་དང་ མཉམ་རོགས་ཐོ་བཀོད་འབད་ནི་ལུ་ལྡེ་མིག་རང་ལུ་ཡོད་པའི་བདེན་ཁུངས་སྟོན་ནིའི་བཀོད་རྒྱ་དམིགས་བསལ་ཅིག་ཡོད། སྤྱིར་བཏང་ཐོ་བཀོད་འབད་བཏུབ་མི་ག་ར་ཐོ་ལས་བཏོན་ཡང་བཏུབ་རུང་ དེ་ལུ་དམིགས་བསལ་ཡང་ཡོད།

རྩིས་ཐོ་དང་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ NFT མཉམ་རོགས་ འགན་ཁུར་དང་སྐུལ་རྟེན་ཚུ་ཐོ་བཀོད་འབད་ཚུགས། མངའ་ཁོངས་གཞི་སྒྲིག་ལུ་ `EnsureAlias` ལག་ལེན་འཐབ་ཨིན། `Register::Domain` གི་ནང་དོན་གནད་སྡུད་རྗེན་པ་འདི་ འགོ་ཐོག་སྡེབ་ཚན་དང་མ་ལག་འགོ་བཙུགས་ནིའི་དོན་ལུ་ཟུར་བཞག་འབད་ཡོད། མཉམ་རོགས་ཐོ་བཀོད་ལུ་ མཉམ་རོགས་ཀྱི་ལྡེ་མིག་རང་ལུ་ཡོད་པའི་བདེན་ཁུངས་འབག་མི་ `RegisterPeerWithPop` ལག་ལེན་འཐབ་ཨིན། དངོས་པོའི་མིང་གུ་བཀལ་མི་བཀག་ཆ་ཚུ་ཤེས་ནི་ལུ་ [མིང་བཏགས་ཐངས་ཀྱི་ལམ་ལུགས](/dz/reference/naming.md) ལུ་བལྟ།

RWA སྡེབ་ཚུ་དམིགས་བསལ་བཀོད་རྒྱ་ `RegisterRwa` བརྒྱུད་དེ་བཟོཝ་ཨིན། `UnregisterRwa` བཀོད་རྒྱ་མེདཔ་ལས་ ངོ་ཚབ་འབད་མི་འབོར་ཚད་ཕྱིར་བཏོན་འབད་ནི་ལུ་ `RedeemRwa` ལག་ལེན་འཐབ། སྔོན་སྒྲིག་ལག་བསྟར་འབད་མི་གིས་ RWA བཀོད་རྒྱ་ངོས་ལེན་མི་འབདཝ་ལས་ ཡོངས་འབྲེལ་གྱིས་དེ་ཚུ་ངོས་ལེན་འབད་མི་ལག་བསྟར་འབད་མི་ཅིག་གཞི་བཙུགས་འབད་དགོ། [དངོས་ཡོད་ཀྱི་རྒྱུ་དངོས་ཚུ](/dz/blockchain/rwas.md) ལུ་བལྟ།

::: info

ཐོ་བཀོད་ཅན་གྱི་རྩིས་ཐོ་ག་གིས་ཡང་རྩིས་ཐོ་གཞན་ཐོ་བཀོད་འབད་ཚུགས། རྩིས་ཐོ་ཅིག་ལུ་རྒྱུ་དངོས་འགོ་དང་པ་ཐོབཔ་ད་ Iroha གིས་རྩིས་ཐོ་དེ་བཟོ་ཡང་ཚུགས། དེ་སྦེ་བཟོ་མི་བཟོ་དང་ ཚོང་འབྲེལ་གཅིག་གིས་རྩིས་ཐོ་ག་དེམ་ཅིག་བཟོ་ཆོག་ག་ འཐུས་ག་ཅི་ཕོག་ག་ཡོངས་འབྲེལ་གྱི་རྩིས་ཐོ་ངོས་ལེན་སྲིད་བྱུས་ཀྱིས་ཐག་བཅདཔ་ཨིན། [རྩིས་ཐོ](/dz/blockchain/accounts.md) ལུ་བལྟ།

:::

::: info

འགོ་ཐོག་གི་བློ་གཏད་ཅན་གྱི་མཉམ་རོགས་སྡེ་ཁག་ནང་མ་ཚུད་མི་མཉམ་རོགས་ཁ་སྐོང་འབད་ནི་ལུ་ཐོ་བཀོད་འབད།

:::

སྡེབ་ཐག་གུ་དངོས་པོ་ཚུ་ཐོ་བཀོད་འབད་ནི་ལུ་རང་སོའི་ལས་རིམ་སྐད་ཡིག་དང་འཁྲིལ་བའི་ལམ་སྟོན་ལག་ལེན་འཐབ:

| སྐད་ཡིག | ལམ་སྟོན |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | མངའ་ཁོངས་གཞི་སྒྲིག་འབད་ནི་དང་ རྩིས་ཐོ་དང་རྒྱུ་དངོས་ཐོ་བཀོད་འབད་ནི་ལུ་ [Iroha CLI](/dz/get-started/operate-iroha-via-cli.md) ལག་ལེན་འཐབ། |
| Rust | [Rust སྦྱོང་ཚན](/dz/guide/tutorials/rust.md) ལག་ལེན་འཐབ། |
| Kotlin/Java | [Kotlin/Java སྦྱོང་ཚན](/dz/guide/tutorials/kotlin-java.md) ལག་ལེན་འཐབ། |
| Python | [Python སྦྱོང་ཚན](/dz/guide/tutorials/python.md) ལག་ལེན་འཐབ། |
| JavaScript/TypeScript | [JavaScript/TypeScript སྦྱོང་ཚན](/dz/guide/tutorials/javascript.md) ལག་ལེན་འཐབ། |

སྤྱིར་བཏང་གི་མངའ་ཁོངས་གཞི་སྒྲིག་གི་འཆར་གཞི་བཟོ་སྟེ་ལག་བསྟར་འབད། ཤུལ་ལས་མངའ་ཁོངས་དེ་མ་དགོཔ་ད་ཐོ་ལས་བཏོན:

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

རྩིས་ཐོ་ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི། `BOB` ཐོ་ལས་བཏོན་ནི་ལུ་མིང་རྟགས་བཀོད་མི་ལུ་རྩིས་ཐོ་དེའི་དོན་ལས་ `CanUnregisterAccount` དགོ། གནང་བ་དེ་ `BOB` གིས་སྤྲོད་ཚུགས། [ཐོ་བཀོད་དང་གནང་བ](/dz/blockchain/accounts.md#registration-and-permissions) ལུ་བལྟ།

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི། མངའ་ཁོངས་ནང་རིགས་ངེས་འཛིན་ཐོ་བཀོད་འབད་ཆོག་མི་མངའ་ཁོངས་དེའི་ཇོ་བདག་རྐྱངམ་ཅིག་ཨིན།

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

NFT ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི། NFT ཐོ་བཀོད་འབདཝ་ད་ དེའི་ནང་དོན་གྱི་ JSON འདི་ཚད་ལྡན་ནང་འཇུག་ལས་ལྷགཔ་ཨིན:

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

འགན་ཁུར་ཚུ་ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

སྐུལ་རྟེན་ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི། སྐུལ་རྟེན་ཐོ་བཀོད་ལུ་ཕྱོགས་སྒྲིག་འབད་མི་ IVM བཱའིཊི་ཀོཌི་ཡང་ན་རིམ་བསྒྲིགས་གནད་སྡུད་ལུ་བསྒྱུར་མི་བཀོད་རྒྱའི་ཐོ་དགོ། དཔེ་འདི་ནང་ CLI གིས་ `Log` བཀོད་རྒྱ་བཟོ་སྟེ་ཐད་ཀར་སྐུལ་རྟེན་ཐོ་བཀོད་ཀྱི་ནང་འཇུག་ལུ་གཏངམ་ཨིན། སྐུལ་རྟེན་འདི་ཆུ་ཚོད་རེ་ལུ་ཐེངས་རེ་སྦེ་ཐེངས་ 24 ལཱ་འབདཝ་ཨིན།

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

མཉམ་རོགས་ཐོ་བཀོད་འབད་ནི་དང་ཐོ་ལས་བཏོན་ནི། མིང་རྟགས་བཀོད་མི་ལུ་ `CanManagePeers` དགོ། འདི་འགོ་ཐོག་སྡེབ་ཚན་གྱིས་རྐྱངམ་ཅིག་སྤྲོད་ཆོགཔ་དང་ བཟོ་བཏོན་མི་ས་གནས་ཡོངས་འབྲེལ་ནང་མི་ཚུད། BLS ལྡེ་མིག་དང་ PoP ཧེ་མ་ལས་མེད་པ་ཅིན་ `kagami` གིས་བཟོ་བཏོན་འབད།

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## གསར་བཏོན་འབད་ནི་དང་རྩ་མེད་གཏང་ནི {#mint-burn}

གསར་བཏོན་འབད་ནི་དང་རྩ་མེད་གཏང་ནི་འདི་ ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་དང་བསྐྱར་ཟློས་ཐེངས་གྲངས་ཚད་བཟུང་ཡོད་པའི་སྐུལ་རྟེན་ལུ་འཇུག་ཚུགས། རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱིས་རྒྱུ་དངོས་དེ་གསར་བཏོན་འབད་ཆོག་པའི་ཐེངས་གྲངས་བཟོཝ་ཨིན། ཚད་མེད་པར་ ཐེངས་གཅིག་ ཐེངས་གྲངས་གཏན་འཁེལ་ཡང་ན་རྩ་ལས་འབད་མ་ཆོགཔ་སྦེ་བཟོ་ཚུགས།

རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་ཇོ་བདག་དང་ [གསར་བཏོན་འབད་ནིའི་གནང་བ](/dz/reference/permissions.md) འཆང་མི་རྩིས་ཐོ་གཉིས་ཆ་ར་གིས་རྩིས་ཐོ་ག་ལུ་ཡང་གསར་བཏོན་འབད་ཚུགས། ལྷག་ལུས་འཆང་མི་རྩིས་ཐོ་དང་ རིགས་ངེས་འཛིན་གྱི་ཇོ་བདག་ཡང་ན་རྩ་མེད་གཏང་ནིའི་གནང་བ་ཡོད་མི་རྩིས་ཐོ་གིས་དེ་རྩ་མེད་གཏང་ཚུགས། རྒྱུ་དངོས་ཀྱི་འབོར་ཚད་ཀླད་ཀོར་ལས་ཉུང་མ་ཆོགཔ་ལས་ རྒྱུ་དངོས་ཅིག་གི་ `$-1.0` ནམ་ཡང་འཆང་མི་ཚུགས་ལ་ ཀླད་ཀོར་ལས་ཉུང་བའི་འབོར་ཚད་རྩ་མེད་བཏང་སྟེ་གསར་བཏོན་ཡང་འབད་མི་ཚུགས།

སྡེབ་ཐག་གུ་རྒྱུ་དངོས་གསར་བཏོན་འབད་ནི་ལུ་ རང་སོའི་ལས་རིམ་སྐད་ཡིག་དང་འཁྲིལ་བའི་ལམ་སྟོན་ལག་ལེན་འཐབ:

- [CLI](/dz/get-started/operate-iroha-via-cli.md)
- [Rust](/dz/guide/tutorials/rust.md)
- [Kotlin/Java](/dz/guide/tutorials/kotlin-java.md)
- [Python](/dz/guide/tutorials/python.md)
- [JavaScript/TypeScript](/dz/guide/tutorials/javascript.md)

རྒྱུ་དངོས་རྩ་མེད་གཏང་ནིའི་དཔེ་ཚུ་འོག་ལུ་ཡོད:

- [CLI](/dz/get-started/operate-iroha-via-cli.md)
- [Rust](/dz/guide/tutorials/rust.md)

ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་གསར་བཏོན་འབད་ནི་དང་རྩ་མེད་གཏང་ནི:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

སྐུལ་རྟེན་གྱི་བསྐྱར་ཟློས་ཐེངས་གྲངས་གསར་བཏོན་འབད་ནི་དང་རྩ་མེད་གཏང་ནི:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## སྤོ་སོར་འབད་ནི {#transfer}

སྤོ་སོར་གྱིས་བདག་དབང་ཡང་ན་རིན་ཐང་རྩིས་ཐོ་གཅིག་ལས་གཅིག་ལུ་སྤོཝ་ཨིན། སྤྱིར་བཏང་གི་སྤོ་སོར་བཀོད་རྒྱ་རིགས་མ་འདྲཝ་ཚུ་གིས་ མངའ་ཁོངས་དང་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་དང་ NFT ཁྱབ་ཨིན། RWA གི་འབོར་ཚད་སྤོ་ནི་ལུ་ [དངོས་ཡོད་ཀྱི་རྒྱུ་དངོས་ཚུ](/dz/blockchain/rwas.md) ནང་འགྲེལ་བཤད་རྐྱབ་མི་དམིགས་བསལ་བཀོད་རྒྱ་ `TransferRwa` དང་ `ForceTransferRwa` ལག་ལེན་འཐབ་ཨིན།

རྩིས་ཐོ་གིས་རང་གི་ལྷག་ལུས་སྤོ་སོར་འབད་ཚུགས། རྩིས་ཐོ་གཞན་གྱིས་འཆང་མི་ལྷག་ལུས་སྤོ་ནི་ལུ་ [སྤོ་སོར་འབད་ནིའི་གནང་བ](/dz/reference/permissions.md) དགོ། [CLI](/dz/get-started/operate-iroha-via-cli.md) ཡང་ན་ [Rust](/dz/guide/tutorials/rust.md) གིས་རྒྱུ་དངོས་སྤོ་སོར་འབད་ཐངས་ཀྱི་དཔེ་ལུ་བལྟ།

ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་སྤོ་སོར་འབད་ནི:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

མངའ་ཁོངས་དང་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་དང་ NFT གི་བདག་དབང་སྤོ་སོར་འབད་ནི:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## རང་ལུགས་བར་གཏོགས་བདག་ཉར་དང་རྒྱུ་དངོས་བཀག་སྡོམ {#native-escrow-and-asset-locks}

རང་ལུགས་བར་གཏོགས་བདག་ཉར་བཀོད་རྒྱ་ཚུ་གིས་ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་རྩིས་དེབ་ཀྱིས་འཛིན་སྐྱོང་འཐབ་མི་གནས་སྤེལ་ལམ་ལུགས་ཀྱི་བདག་ཉར་ནང་བཀག་སྡོམ་འབདཝ་ཨིན། དེ་ཚུ་ཁྲོམ་ར་ལྟར་གྱི་རྩིས་སྤྲོད་དང་ སྤྱིར་བཏང་རྒྱུ་དངོས་བཀག་སྡོམ་ ཆ་རྐྱེན་ཅན་གྱི་དངུལ་སྤྲོད་ལུ་ལག་ལེན་འཐབ་ཨིན།

ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་ལུ་ `OpenAssetEscrow`, `AcceptAssetEscrow`, `MarkEscrowPaymentSent`, `ReleaseAssetEscrow`, `CancelAssetEscrow`, `OpenEscrowDispute` དང་ `ResolveEscrowDispute` ལག་ལེན་འཐབ་ཨིན། སྤྱིར་བཏང་རྒྱུ་དངོས་བཀག་སྡོམ་ལུ་ `OpenAssetLock`, `DrawdownAssetLock`, `CancelAssetLock` དང་ `ExpireAssetLock` ལག་ལེན་འཐབ་ཨིན། ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་ལུ་ `OpenConditionalEscrow`, `AttestEscrowCondition` དང་ `ExpireConditionalEscrow` ལག་ལེན་འཐབ་ཨིན།

CLI ལུ་ ISI འདི་ཚུའི་དོན་ལུ་རིགས་ངེས་ཅན་གྱི་བརྡ་བཀོད་མེད། རིགས་ངེས་ཅན་གྱི་ SDK བཟོ་ཆས་ཡང་ན་རིམ་བསྒྲིགས་གནད་སྡུད་ལུ་བསྒྱུར་མི་བཀོད་རྒྱའི་ནང་དོན་གནད་སྡུད་ལག་ལེན་འཐབ། འཁོར་རིམ་ཁ་གསལ་དང་གནང་བ་ འདྲི་དཔྱད་ འབྱུང་རྐྱེན་དང་ Rust དཔེ་ཚུའི་དོན་ལུ་ [རང་ལུགས་རྒྱུ་དངོས་ཀྱི་བར་གཏོགས་བདག་ཉར](/dz/blockchain/escrow.md) ལུ་བལྟ།

## དངུལ་འབྲེལ་བཀོད་རྒྱ {#financial-instructions}

Iroha ནང་རྒྱུན་སྲོལ་དངུལ་འབྲེལ་ལཱ་གི་རྒྱུན་རིམ་གྱི་བཀོད་རྒྱ་ཚུ་ཚུད་དེ་ཡོད།

- `DvpIsi`, `PvpIsi` དང་ `SettleAtomic` གིས་ལྷག་ལུས་ལེ་ཤ་རིམ་པ་གཅིག་ནང་བརྗེ་སོར་འབདཝ་ཨིན། ཆ་ཤས་ག་ར་སྤོཝ་ཨིན་ཡང་ན་གཅིག་ཡང་མི་སྤོ།
- `RepoIsi` དང་དེའི་ཆ་རོགས་བཀོད་རྒྱ་ཚུ་གིས་ལོག་ཉོ་ནིའི་གན་ཡིག་ཁ་ཕྱེ་ནི་ ཞིབ་དཔྱད་དང་ཁ་བསྡམ་ནི་འབདཝ་ཨིན།
- `RegisterBond` དང་དེའི་ཆ་རོགས་བཀོད་རྒྱ་ཚུ་གིས་བུ་ལོན་ལག་ཁྱེར་བཏོན་ཏེ་སྐྱེད་དང་མ་རྩ་སྤྲོདཔ་ཨིན།
- `SetAssetTransferAvailability`, `SetAssetTransferControl` དང་ `SetAssetHoldingLimit` གིས་རྒྱུ་དངོས་བཏོན་མི་ལུ་རྩིས་ཐོ་ཅིག་གི་སྤོ་སོར་གནས་སྐབས་བཀག་ནི་ ཉིནམ་དང་བདུན་ཕྲག་ཡང་ན་ཟླཝ་རེའི་ཕྱིར་གཏང་འབོར་ཚད་ཡང་ན་ལྷག་ལུས་ལུ་ཚད་བཟུང་བཅུགཔ་ཨིན།

རེ་རེའི་འཁོར་རིམ་དང་དབང་སྤྲོད་ཀྱི་དོན་ལུ་ [དངུལ་འབྲེལ་ཡིག་ཆ](/dz/blockchain/financial-instruments.md) ལུ་བལྟ།

## ཁ་དབྱེ་མ་བཏུབ་པའི་གསང་བའི་རྩིས་སྤྲོད {#atomic-private-settlement}

གཞུང་སྐྱོང་འོག་གི་ཁ་དབྱེ་མ་བཏུབ་པའི་གསང་བའི་རྩིས་སྤྲོད་བཀོད་རྒྱ་སྡེ་ཁག་འདི་ དྭངས་གསལ་ཅན་གྱི་ Native AMX ལས་སོ་སོ་ཨིན། `ActivatePrivateSettlementPoolV1` གིས་གསང་དོན་བཏོན་བཀོག་མི་གཞུང་སྐྱོང་གི་བསྡུས་ཐོ་དང་ ཚད་ལྡན་འབྱུང་ཁུངས་ཀྱི་བསྡམས་གནས་གོང་ཚུ་ལས་ལམ་གཅིག་ལུ་ཚད་བཟུང་མི་གསང་བའི་མཛོད་ཅིག་གཞི་བཙུགས་འབདཝ་ཨིན། `RegisterAtomicPrivateSettlementPrepareV1` གིས་གྲ་སྒྲིག་འབད་མི་ཆག་པ་ཅིག་གཏན་འཁེལ་བཟོ་ནི་ལུ་ཚོགས་ཆུང་ཚུ་གིས་ཚོགས་རྒྱན་མ་བཙུགས་པའི་ཧེ་མ་ ཆག་པ་དེ་གིས་ལག་ལེན་འཐབ་མི་གནས་སྟངས་བཀག་སྡོམ་འབདཝ་ཨིན། `FinalizeAtomicPrivateSettlementV1` གིས་ཚོགས་ཆུང་གིས་ངོ་སྦྱོར་འབད་མི་ཆག་པ་ཆ་ཚང་གཅིག་ཁ་མ་དབྱེ་བར་འཇུགཔ་དང་ `AbortAtomicPrivateSettlementV1` གིས་ཚབ་སྤྲོད་པ་གིས་དབང་སྤྲོད་འབད་མི་མི་མང་གི་མཇུག་རྟགས་རྐྱངམ་ཅིག་ཁྱབ་བསྒྲགས་འབདཝ་ཨིན།

`RotatePrivateSettlementPoolPolicyV1` འདི་གསང་བའི་སྐོར་གྱི་གཞུང་སྐྱོང་ལུ་རྐྱངམ་ཅིག་ཆོག། ད་ལྟོའི་གཞུང་སྐྱོང་གི་བསྡུས་རྟགས་ཏག་ཏག་དགོཔ་དང་ ལམ་དང་མཛོད་ རྒྱུ་དངོས་སྦྲེལ་བའི་བསྡམས་གནས་གོང་ གནས་སྟངས་ཀྱི་མཐའ་མཚམས་ ལོག་གཏང་བཀག་ནིའི་ཐོ་དང་མཐའ་བཅད་ཡོད་པའི་འཛིན་ཤོག་ཚུ་མ་སོར་བར་བཞགཔ་ཨིན། མི་མང་གི་བསྐྱར་བཅོས་ཨང་གཅིག་ཡར་སེང་སྟེ་ རྩིས་ཞིབ་པའི་ལྡེ་མིག་གི་དུས་རིམ་གསརཔ་ལག་ལེན་འཐབ་ཨིན། བརྗེ་སོར་འདི་ནང་བཙུགས་མི་མཐོ་ཚད་ལུ་ཤུགས་ལྡན་འགྱོཝ་དང་ མཐོ་ཚད་དེ་ལུ་ལམ་དང་མཛོད་དེ་རའི་འཛིན་ཤོག་གཅིག་ཁར་བཙུགས་མི་ཆོག། མི་མང་གི་བསྐྱར་བཅོས་བརྒྱུད་རིམ་གྱིས་བརྗེ་སོར་ཧེ་མ་མཐའ་བཅད་མི་འཛིན་ཤོག་ཚུ་ལོག་འགོ་བཙུགས་རུང་ནུས་ལྡན་སྦེ་བཞགཔ་དང་ འཛིན་ཤོག་དེ་བཟུམ་ཅིག་ཏག་ཏག་བསྐྱར་གཏང་འབད་བ་ཅིན་གནས་སྟངས་མ་བསྒྱུར་བར་ཕྱིར་འབུད་འབདཝ་ཨིན། མཛོད་གུ་གྲ་སྒྲིག་འབད་མི་ཆག་པ་ཐོ་བཀོད་དེ་ཡོད་རིང་བརྗེ་སོར་ངོས་ལེན་མི་འབད། བཀོལ་སྤྱོད་པ་ཚུ་གིས་གསོག་འཇོག་འབད་མི་ཐུམ་བུ་ཚུའི་དོན་ལུ་གསང་བཟོ་བཀྲོལ་ནིའི་ལྡེ་མིག་རྙིངམ་ཚུ་ཉར་བཞག་འབད་དགོ། དེ་མེན་པ་ཅིན་ལྡེ་མིག་ཚུ་རྩ་མེད་མ་གཏང་བའི་ཧེ་མ་ཐུམ་བུ་ལོག་བསྒྲིལ་ནི་ལུ་གཞུང་སྐྱོང་དང་བརྟག་དཔྱད་འབད་དགོ།

གཞུང་སྐྱོང་གིས་གནད་སྡུད་ས་ཁོངས་རེ་རེ་ནང་རྩིས་སྤྲོད་མཛོད་རེ་ཤུགས་ལྡན་མ་བཟོ་ཚུན་ ལམ་འདི་གིས་ལཱ་ག་ནི་ཡང་མི་འབད། དངོས་སུ་ལག་ལེན་འཐབ་ནིའི་ཚད་གཞི་ཡང་མ་གྲུབ། རིམ་སྒྲིག་དང་ དབང་ཆ་ རྩིས་ཞིབ་ སླར་གསོ་དང་གསར་བཏོན་གྱི་དགོས་མཁོ་ལུ་ [གནད་སྡུད་ས་ཁོངས་ཚུ་གི་བར་ན་ཁ་དབྱེ་མ་བཏུབ་པའི་གསང་བའི་རྩིས་སྤྲོད་ལག་ལེན་འཐབ་ནི](/dz/get-started/atomic-private-settlement) ལུ་བལྟ།

## སྤྲོད་ནི་དང་ཕྱིར་ལེན་འབད་ནི {#grant-revoke}

སྤྲོད་ནི་དང་ཕྱིར་ལེན་འབད་ནིའི་བཀོད་རྒྱ་ཚུ་ རྩིས་ཐོའི་ [གནང་བ་དང་འགན་ཁུར](permissions.md) གྱི་དོན་ལུ་ལག་ལེན་འཐབ་ཨིན།

`Grant` གིས་རྩིས་ཐོ་ཅིག་ལུ་གནང་བ་གཅིག་ཡང་ན་གནང་བའི་སྡེ་ཚན་ (“འགན་ཁུར”) ཅིག་སྤྲོདཔ་ཨིན། `Revoke` བཀོད་རྒྱ་གིས་ཕྱིར་ལེན་མ་འབད་ཚུན་ཡང་ན་གནང་བ་ནང་མིང་བཀོད་མི་དངོས་པོ་ཐོ་ལས་མ་བཏོན་ཚུན་ གནང་བ་དེ་ཆ་གནས་སྦེ་སྡོདཔ་ཨིན། གནང་བ་དྲནམ་བཏོན་ཏེ་སྤྲོད།

རྩིས་ཐོ་ཅིག་ལུ་འགན་ཁུར་སྤྲོད་ནི་དང་ཕྱིར་ལེན་འབད་ནི:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

གནང་བའི་ཊོ་ཀེན་ཚུ་སྤྲོད་ནི་དང་ཕྱིར་ལེན་འབད་ནི། གནང་བའི་བརྡ་བཀོད་ཚུ་གིས་གནང་བའི་དངོས་པོ་ཅིག་ཚད་ལྡན་ནང་འཇུག་ལས་ལྷགཔ་ཨིན:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

འགན་ཁུར་ཅིག་ལུ་གནང་བ་ཚུ་སྤྲོད་ནི་དང་ཕྱིར་ལེན་འབད་ནི:

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

བཀོད་རྒྱ་འདི་ཚུ་གིས་དངོས་པོའི་ [མེ་ཊ་ཌེ་ཊ](/dz/blockchain/metadata.md) དུས་མཐུན་བཟོཝ་ཨིན། མེ་ཊ་ཌེ་ཊའི་ཐོ་ཅིག་བཙུགས་ནི་ཡང་ན་ཚབ་བཙུགས་ནི་ལུ་ `SetKeyValue` དང་ བཏོན་བཀོག་ནི་ལུ་ `RemoveKeyValue` ལག་ལེན་འཐབ།

མེ་ཊ་ཌེ་ཊའི་ `set` བརྡ་བཀོད་ཚུ་གིས་ JSON གནས་གོང་ཚད་ལྡན་ནང་འཇུག་ལས་ལྷགཔ་ཨིན:

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

ཐབས་ལམ་འདི་ར་ རྩིས་ཐོ་དང་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ NFT, RWA དང་སྐུལ་རྟེན་ཚུ་ལུ་ཡང་ལག་ལེན་འཐབ་ཚུགས:

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` གིས་ད་ལྟོ་ལག་ལེན་འཐབ་མི་གནད་སྡུད་ཀྱི་དཔེ་གཞི་དང་ལག་བསྟར་འབད་མི་གིས་སྤྲོད་མི་ སྡེབ་ཐག་ཡོངས་ལུ་འཇུག་པའི་ཚད་བཟུང་ཚུ་སོརཝ་ཨིན།

ཚད་བཟུང་བཟོ་ནི་ལུ་ཚད་ལྡན་ནང་འཇུག་ལས་ཚད་བཟུང་གི་ JSON དངོས་པོ་གཅིག་སྤྲོད། དངོས་པོ་དེ་ནང་ཚད་བཟུང་སྡེ་ཚན་དང་དེ་ནང་གི་ཚད་བཟུང་གཅིག་གི་མིང་བཀོདཔ་ཨིན། དཔེ་འདི་གིས་སྡེབ་ཚན་རེ་ལུ་ཚོང་འབྲེལ་ 512 ཀྱི་ཚད་བཀག་བཟོཝ་ཨིན།

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

བཀོད་རྒྱ་འདི་ [སྐུལ་རྟེན་ཚུ](./triggers.md) ལག་བསྟར་འབད་ནི་ལུ་ལག་ལེན་འཐབ་ཨིན།

`ExecuteTrigger` ཚགས་མ་ཡོད་པའི་འབོདཔ་ད་ལཱ་འབད་མི་སྐུལ་རྟེན་རྐྱངམ་ཅིག་འདི་སྦེ་ལག་བསྟར་འབད་ཚུགས། ནང་འཇུག་གནས་གོང་སྦེ་ JSON དངོས་པོ་ཅིག་སྤྲོད་ཚུགས།

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## བཀོད་རྒྱ་གཞན་ཚུ {#other-instructions}

Iroha གིས་གཡོག་བཀོལ་མ་ལག་དང་ལག་བསྟར་འབད་མི་མཉམ་སྦྲེལ་འབད་ནི་ལུ་ འོག་རིམ་གྱི་བཀོད་རྒྱ་ཚུ་ཡང་སྤྲོདཔ་ཨིན:

- `Log`: ལག་བསྟར་འབད་བའི་སྐབས་དྲན་ཐོ་ཅིག་བཏོན་ནི
- `CustomInstruction` གིས་ལག་བསྟར་འབད་མི་བྱེ་བྲག་གི་ JSON ནང་དོན་གནད་སྡུད་འབགཔ་ཨིན། སྔོན་སྒྲིག་ལག་བསྟར་འབད་མི་གིས་རང་གི་མིང་རྟགས་སྣ་མང་ནང་དོན་གནད་སྡུད་རྐྱངམ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན།
- `Upgrade` གིས་ IVM བཱའིཊི་ཀོཌི་ལུ་ཕྱོགས་སྒྲིག་འབད་མི་ [ལག་བསྟར་འབད་མི](/dz/blockchain/executor.md#replace-the-executor) ཅིག་གཞི་བཙུགས་འབདཝ་ཨིན། རྩིས་ཐོ་ལུ་ `CanUpgradeExecutor` དགོ།

ping གི་གྲོགས་རམ་ལས་འགན་ལག་ལེན་འཐབ་སྟེ་ `Log` བཀོད་རྒྱ་ཅིག་ཕུལ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

རང་གིས་གཞི་བཙུགས་འབད་མི་ལག་བསྟར་འབད་མིའི་དོན་ལུ་ རང་བཟོའི་བཀོད་རྒྱ་འདི་རིམ་བསྒྲིགས་གནད་སྡུད་ལུ་བསྒྱུར་མི་ `InstructionBox` སྦེ་ཕུལ། ནང་དོན་གནད་སྡུད་ཀྱི་བཀོད་རིས་ལག་བསྟར་འབད་མི་རེ་ལུ་སོ་སོ་ཨིནམ་ལས་ དེ་དང་མཐུན་པའི་ SDK ཡང་ན་ལག་བསྟར་འབད་མིའི་ལག་ཆས་ཀྱིས་བཀོད་རྒྱ་བཟོ་བཏོན་འབད།

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

ཕྱོགས་སྒྲིག་འབད་མི་ IVM བཱའིཊི་ཀོཌི་ཡིག་སྣོད་ཅིག་ལས་ ལག་བསྟར་འབད་མིའི་རིམ་པ་ཡར་སེང་འབད:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
