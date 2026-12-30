---
translation_locale: dz
translation_source: /blockchain/domains.md
translation_source_hash: 8605a98701c7741baca2853dcf8c60075fa66e8d97cbd3c9a3e49bfc055f169f
translation_status: machine-validated
translation_engine: human-reviewed
---
# ས་ཁོངས་ཚུ་ {#domains}

[`iroha` · `iroha3d` · `kagami`](/dz/reference/binaries.md)

མངའ་ཁོངས ཚུ་ `World` ནང་ཐོ་བཀོད་འབད་ཡོད་པའི་ མིང་ཡོད་པའི་ མིང་ས་ཁོངས ཨིན། ད་ལྟོའི་ Iroha 3 གནད་སྡུད དཔེ་ཚད ནང་ མངའ་ཁོངས འདི་ དེའི་ རྩ་བའི གནད་སྡུད་ས་སྟོང གིས་ཁྱད་ཚད་བཀོདཔ་ལས་ ཚད་ལྡན ངོ་རྟགས འདི་:

```text
domain.dataspace
```

དཔེར་ན་ `payments.universal` གིས་ `payments` གནད་སྡུད་ས་སྒོ་ནང་ལུ་ `universal` མངའ་ཁོངས་ལུ་མིང་བཏགསཔ་ཨིན།

གནས་སྡུད་ས་སྒོ་གཅིག་ནང་ དངུལ་ཁང་གཉིས་ཀྱིས་ཌོ་མེན་སོ་སོ་རེ་བདག་བཟུང་འབད་ཚུགས། ཡན་ལག་དངུལ་ཁང་ཚུ་གིས་ཡང་དེ་སྦེ་འབད་ཚུགས། མཉམ་རུབ་ཀྱི་གསོལ་རས་ལས་རིམ་ཅིག་གིས་རང་གི་ཌོ་མེན་གྱི་འགན་འཁྲི་རྩིས་ཁྲ་གཅིག་ལུ་སྤྲོད་ཚུགས། མིང་གཞན་རེ་རེ་གིས་རྩིས་ཁྲ་ག་འདི་སྟོནམ་ཨིན་ན་སོ་སོར་འཚོལ། ས་གནས་ཀྱི་མིང་ཅོག་འཐདཔ་ཙམ་གྱིས་རྩིས་ཁྲ་གཅིག་ར་ཨིནམ་སྒྲུབ་མི་ཚུགས།

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## བཟོ་བཀོད་ {#structure}

ཐོ་བཀོད་འབད་ཡོད་པའི་ `Domain` འདི་ནང་:

- `id`: གནད་སྡུད་ས་སྟོང་-ཤེས་ཚད་ཅན་གྱི་ `DomainId` འདི་ཨིན།
- `logo`: ཌོ་མེནརྟགས་མཚན་གི་དོན་ལུ་ གདམ་ཁ་རྐྱབ་མི་ `SoraFS` URI
- `metadata`: གང་བྱུང་ལྡེ་མིག་གནས་གོང་མེ་ཊ་ཌེ་ཊ།
- `owned_by`: མངའ་ཁོངས་ཀྱི་བདག་དབང་ཡོད་པའི་རྩིས་ཐོ། སྤྱིར་བཏང་ལུ་ཐོ་བཀོད་འབད་མི་རྩིས་ཐོ།

མངའ་ཁོངས་ཅིག་དངོས་པོ་བཟོ་ནི་ལུ་ལག་ལེན་འཐབ་མི་ བུཊི་སི་ཊརཔ་ནང་དོན་གནད་སྡུད་འདི་ `NewDomain` ཨིན། འདི་གིས་ `id` དང་ གདམ་ཁ་ཅན་གྱི་ `logo` དེ་ལས་ འགོ་ཐོག་ `metadata` ཚུ་འབག་འོང་། ལག་བསྟར་མཉེན་ཆས་འདི་གིས་ དབང་འཛིན་ལས་ `owned_by` བཀངམ་ཨིན། སྤྱིར་བཏང་གི་ཚོང་མགྲོན་པ་ཚུ་གིས་ འབབ་ཁུངས་འདི་ཐད་ཀར་དུ་མི་བཙུགས།

## ཐོ་བཀོད་འབད་ {#registration}

སྤྱིར་བཏང་མངའ་ཁོངས་གསར་བསྐྲུན་གྱིས་ གསལ་བསྒྲགས་མིང་གཞན་གཞི་སྒྲིག་རྒྱུན་རིམ་ལག་ལེན་འཐབ་ཨིན། འདི་གིས་ SNS གླ་ཁར་ལེན་མི་དང་ ཇོ་བདག་གི་ནུས་ཤུགས་ ཚིག་བརྗོད་སྲུང་སྐྱོབ་ དེ་ལས་ མངའ་ཁོངས་གྲལ་ཐིག་ཚུ་ རྡུལ་ཕྲན་ `EnsureAlias` ཚོང་འབྲེལ་གཅིག་ནང་བཞགཔ་ཨིན། `Register::Domain` འདི་ རིགས་མཚན་/བུཊི་སི་ཊརཔ་ཁ་ཐོག་ཅིག་སྦེ་ལུས་ཡོདཔ་དང་ `ledger domain` བརྡ་བཀོད་ལུ་ `register` ཡན་ལག་བརྡ་བཀོད་མེདཔ་ཨིན།

SDK ཡང་ན་ འཛུལ་ཞུགས་ཞབས་ཏོག་དང་གཅིག་ཁར་ གསང་བ་མེད་པའི་ དགོངས་དོན `AliasSetupPlanRequestV1` བཟོ་ཞིནམ་ལས་ CLI གི་འཆར་གཞི་འདི་ ཐད་ཀར གནས་སྟངས དང་ཕྱདཔ་ད་བཙུགས་ཏེ་ འཆར་གཞི་ངོ་མ་དེ་ ཕུལ་:

```bash
iroha --config ./defaults/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./defaults/client.toml \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./defaults/client.toml ledger domain list all
```

དམིགས་ཡུལ གིས་ `payments.universal`, དེའི ཨང་གྲངས གནད་སྡུད་ས་སྟོང, ཚད་ལྡན I105 ཇོ་བདག་, གླ་ཁར་བཏང་ནི་ ཐོབ་པ་ དུས་ཡུན་ དང་ ད་ལྟོ་ སྲིད་བྱུས/དངུལ༌ཕོགས ལུང༌དྲང༌ སྲུང༌རྒྱབ༌ ཚུ་ངོས་འཛིན་འབདཝ་ཨིན། འཆར་གཞི་བཟོ་མི API མཐའ་མཚམས འདི་ `POST /v1/aliases/setup/plan` ཨིནམ་ད་ ལོག་ཐོབ་མི་ འཆར༌གཞི༌ འདི་ སྡེབ་ཐག, དབང་ཚད, གནས་སྟངས དང་ ཞག་དུས་ ལུ་བཅིངས་ཡོདཔ་ཨིན། མངའ་ཁོངས བཏོན་གཏང་ནི་གིས་ ད་རུང་ [`Unregister`](/dz/blockchain/instructions.md#un-register) ལག་ལེན་འཐབ་ཨིན།

མངའ་ཁོངས་ཅིག་གསར་བསྐྲུན་འབད་ནི་ཡང་ན་བཏོན་གཏང་ནི་ལུ་ ཤུགས་ལྡན་མཉེན་ཆས་ལག་བསྟར་མཉེན་ཆས་བདེན་དཔྱད་འབད་མི་འོག་ལུ་ འོས་འབབ་ཅན་གྱི་མངའ་ཁོངས་-འཛིན་སྐྱོང་གནང་བ་དགོཔ་ཨིན། དབང་སྤྲོད་འགོ་དཔོན་ལུ་ མངའ་ཁོངས་དེ་ལེགས་བཅོས་འབད་ནི་གི་གནང་བ་ཡོད་པའི་སྐབས་ མངའ་ཁོངས་མེ་ཊ་ཌེ་ཊ་འདི་ [`SetKeyValue` དང་ `RemoveKeyValue`](/dz/blockchain/instructions.md#setkeyvalue-removekeyvalue) དང་ཅིག་ཁར་དུས་མཐུན་བཟོ་ཚུགས།

## Taira ལུ་ བརྟག་དཔྱད་རྐྱབས། {#try-it-on-taira}

མི་མང་གི་ Taira བརྟག་དཔྱད་དྲ་ལམ་ནང་ལུ་ ད་རེས་མཐོང་ཚུགས་པའི་ ས་ཁོངས་ཚུ་ཐོ་འགོད་འབད་:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

མི་མང་ལམ་གྱི་ཐོ་གཞུང་འདི་ གནད་སྡུད་ས་སྟོང་མིང་གཞན་ཚུ་ལུ་ལོག་སབ་ཁྲ་བཟོ།

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

གློག་རིམ་ཅིག་གིས་ མངའ་ཁོངས་ཅིག་ཡོདཔ་ཨིན་ན་མེན་ན་ བརྟག་ཞིབ་འབད་དགོཔ་ད་ བརྡ་བཀོད་དང་པ་འདི་ལག་ལེན་འཐབ། གནད་སྡུད་ས་སྟོང་ཅིག་ མི་མང་དང་ བཀག་ཆ་འབད་ཡོདཔ་ ཡང་ན་ གཞི་རྟེན་ལམ་གྱི་རྒྱབ་ཁར་ ལུས་ཡོདཔ་ཨིན་ན་ ངེས་དཔྱད་འབད་དགོཔ་ད་ ལམ་ཐོ་ཡིག་འདི་ལག་ལེན་འཐབ།

མངའ་ཁོངས གཞི་སྒྲིག འདི་ གླ་ཡོན-སྤྲོད་དགོ་པའི འབྲི ཅིག་ཨིན། Taira གུ་བརྟག་དཔྱད་མ་འབད་བའི་ཧེ་མ་ [Taira གུ་ལས་ བརྟག་དཔྱད་དྲ་རྒྱ XOR ལེན་ཐངས་](/dz/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) ནང་གི བརྟག་དཔྱད་ཊོ་ཀེན་ཞབས་ཏོག རོགས་ལས་རིམ འདི་ `taira_faucet_claim.py` སྦེ་བསགས་བཞག་སྟེ་ མི་མང བརྟག་དཔྱད་ཊོ་ཀེན་ཞབས་ཏོག ཐོག་ལས མིང་རྟགས་འགོད་མི ལུ་དངུལ་བཙུགས་ དེ་ལས་ གླ་ཡོན ཟུར་གནས་གནད་སྡུད མཐུད།

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"
printf '{"gas_asset_id":"%s"}\n' "$TAIRA_FEE_ASSET" > taira.tx-metadata.json

iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml \
  --metadata ./taira.tx-metadata.json \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

ཐད་ཀར་དུ་ བརྟག་དཔྱད་འབད་ཡོད་པའི་དྲ་ལམ་ནང་ ཁྱད་པར་ཅན་ ཌོ་མེནམིང་གི་དོན་གྱི་དམིགས་གཏད་བཟོ་ནི་ དེ་ལས་ Taira གི་གནས་སྐབས་ཀྱི་ སྲིད་བྱུས་དང་འཐུས་ཅན་གྱི་ རྒྱུ་དངོས་ཚུ་གི་ཐོ་ཡིག་སྲུང་བ་འདི་ལག་ལེན་འཐབ་དགོ། ས་གནས་བརྟག་དཔྱད་དྲ་རྒྱ ཡང་ན་ Minamoto གི་དོན་ལུ་ བཟོ་སྐྲུན་འབད་མི་འཆར་གཞི་དེ་ ལོག་སྟེ་ལག་ལེན་འཐབ་མ་བཅུག།

## ལས་སྡེ་གཞན་ཚུ་དང་འབྲེལ་བའི་འབྲེལ་བ་ {#relationship-to-other-entities}

མངའ་ཁོངས་ཚུ་གིས་ ལེ་ཇར་དངོས་པོ་ཚུ་སྡེ་ཚན་བཟོཝ་ཨིནམ་དང་ མངའ་ཁོངས་ཁྱབ་ཚད་ཡོད་པའི་གནད་སྡུད་ཀྱི་དོན་ལུ་ མིང་གནས་ཅིག་བྱིནམ་ཨིན། རྒྱུ་དངོས་ངེས་ཚིག་ཚུ་གིས་ མངའ་ཁོངས་ཤེས་ཚད་ངོས་འཛིན་འབད་མི་ཚུ་ལག་ལེན་འཐབ་ཨིནམ་དང་ འདྲི་དཔྱད་ཚུ་གིས་ མངའ་ཁོངས་ཚུ་ཐོ་བཀོད་འབད་ཚུགས་ནི་དང་ ཡང་ན་ མངའ་ཁོངས་ཅིག་ལུ་ཁྱབ་ཚད་ཡོད་པའི་དངོས་པོ་ཚུ་འཚོལ་ཚུགས། ད་ལྟོའི་གནས་སྡུད་དཔེ་ཚད་ནང་ལུ་ རྩིས་ཐོ་ཚུ་ མངའ་ཁོངས་མེདཔ་ཨིན་རུང་ རྩིས་ཐོ་ཚུ་གིས་ མངའ་ཁོངས་ཚུ་ བདག་དབང་འབད་ཚུགས་ནི་ཨིནམ་མ་ཚད་ ངེས་ཚིག་ཚུ་ མངའ་ཁོངས་འོག་ལུ་སྡོད་མི་ རྒྱུ་དངོས་ཚུ་ཡང་ བདག་འཛིན་འཐབ་ཚུགས་ནི་ཨིན་མས།

ད་དུང་གཟིགས།

- [འཛམ་གླིང་](/dz/blockchain/world.md)
- [རྒྱུ་དངོས་ཚུ་](/dz/blockchain/assets.md)
- [ཟུར་གནས་གནད་སྡུད](/dz/blockchain/metadata.md)
- [མིང་བཏགས་ཐོ་བཀོད་གི་ལམ་ལུགས་](/dz/reference/naming.md)
