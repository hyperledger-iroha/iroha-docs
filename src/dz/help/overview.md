---
translation_locale: dz
translation_source: /help/overview.md
translation_source_hash: ae0ec4308116a93e3f13c938b7313ca468a84969d4c3aba1ae7076682cdd71a9
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# དཀའ་ངལ་སེལ་ཐབས {#troubleshooting}

དབྱེ་ཚན་འདི་ Iroha དང་གཅིག་ཁར་ལཱ་འབད་བའི་སྐབས་དཀའ་ངལ་འབྱུང་པ་ཅིན་གྲོགས་རམ་འབད་ནི་ལུ་ཨིན། ག་ཅི་ཅིག་ལུ་སྐྱོན་བྱུང་རུང་དང་པ་རང་ [ལྡེ་མིག་ཚུ་ཞིབ་དཔྱད་འབད](#check-the-keys)། དེ་གིས་མ་ཕན་པ་ཅིན་ རིམ་པ་རེ་རེའི་དཀའ་ངལ་སེལ་ཐབས་ཀྱི་བཀོད་རྒྱ་ཚུ་བལྟ:

- [གཞི་བཙུགས་ཀྱི་དཀའ་ངལ](./installation-issues.md)
- [རིམ་སྒྲིག་གི་དཀའ་ངལ](./configuration-issues.md)
- [བཀྲམ་སྤེལ་གྱི་དཀའ་ངལ](./deployment-issues.md)
- [མཉམ་སྦྲེལ་གྱི་དཀའ་ངལ](./integration-issues.md)

ཁྱོད་ལུ་འབྱུང་མི་དཀའ་ངལ་དེ་ནཱ་ལུ་མ་བཤད་པ་ཅིན་ [Telegram](https://t.me/hyperledgeriroha) ལས་ང་བཅས་ལུ་འབྲེལ་བ་འཐབ།

## ལྡེ་མིག་ཚུ་ཞིབ་དཔྱད་འབད། {#check-the-keys}

དཀའ་ངལ་མང་ཤོས་རང་ལྡེ་མིག་མ་མཐུན་མི་ལས་འབྱུངམ་ཨིན། དེ་འབདཝ་ལས་ང་བཅས་ཀྱིས་ལམ་ལུགས་འདི་ལུ་གནས་ཟེར་བསླབ་བྱ་བྱིནམ་ཨིན། **ག་ཅི་ཅིག་ལུ་སྐྱོན་བྱུང་རུང་དང་པ་རང་ལྡེ་མིག་ཚུ་ཞིབ་དཔྱད་འབད།**

མདོར་བསྡུས་ཏེ་བཤད་པ་ཅིན་ མཉམ་རོགས་ཚུའི་ལྡེ་མིག་དང་བློ་གཏད་ཅན་གྱི་མཉམ་རོགས་ཀྱི་ཨེ་རེ་ནང་གི་ལྡེ་མིག་ཚུ་མ་མཐུནམ་ད་ འཛོལ་བའི་འཕྲིན་དོན་སོ་སོ་སྦེ་དབྱེ་སྟེ་སྟོན་མི་ཚུགས། དེ་སྦེ་སྟོན་པ་ཅིན་མཉམ་རོགས་ཚུའི་མི་མང་ལྡེ་མིག་ཕྱི་ཁར་གསལ་འགྱོཝ་ཨིན། གནས་རིམ་མཐོ་སར་འཐུས་ཤོར་འབྱུང་མི་ཚུ་ཞིབ་དཔྱད་མ་འབད་བའི་ཧེ་མ་ མཉམ་རོགས་རེ་རེ་གུ་འོག་གི་གནས་གོང་ཚུ་ག་བསྡུར་རྐྱབ།

- [`public_key`](/dz/reference/peer-config/params.md#param-public-key) དང་མཐུད་མཚམས་ཀྱི་ `secrets/validator.key` ནང་གི་ལྡེ་མིག།
- [`trusted_peers`](/dz/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/dz/reference/peer-config/params.md#param-trusted-peers-pop) ནང་བདེན་དཔྱད་པ་རེ་རེའི་དོན་ལུ་ལྡེ་མིག་རང་ལག་ལུ་ཡོད་པའི་བདེན་ཁུངས་རེ་འོང་དགོ།

`iroha3d --config <file> --check-config` གིས་ `public_key` དང་ཆ་མ་མཐུན་པའི་སྒེར་གྱི་ལྡེ་མིག་ཡོད་པ་ཅིན་སྙན་ཞུ་འབདཝ་ཨིན།

ཐེ་ཚོམ་ཡོད་པ་ཅིན་ [ལྡེ་མིག་ཆ་གཅིག་གསརཔ་བཟོ](/dz/guide/security/generating-cryptographic-keys.md)།
