---
translation_locale: dz
translation_source: /cookbook/metadata.md
translation_source_hash: d4c7b77be004e905f43e26ecc6f0f0ccf7528a82d1d1f34f53351c53e96c87a4
translation_status: machine-validated
translation_engine: gpt-6.3-astra+human-reviewed+claude-opus-5-5
---

# མེ་ཊ་ཌེ་ཊ {#metadata}

## གྲུབ་འབྲས {#outcome}

Taira གུ་མེ་ཊ་ཌེ་ཊ་ལྷག་སྟེ་ འཐུས་སྤྲོད་ནི་གསལ་ཏོག་ཏོ་སྦེ་བཀོད་མི་ཚོང་འབྲེལ་ཅིག་གིས་རྩིས་ཐོའི་མེ་ཊ་ཌེ་ཊ་གནས་གོང་གཅིག་བཀོད་དེ་ཞིབ་དཔྱད་འབད། དེ་ལས་གནས་གོང་དེ་ལོག་བཏོན། མེ་ཊ་ཌེ་ཊ་དེ་རྩིས་ཐོ་དང་ མངའ་ཁོངས་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ NFT ཡང་ན་སྐུལ་རྟེན་གུ་གསོག་འཇོག་འབད་མི་ JSON གནས་གོང་ཚུ་གི་འབྲེལ་ཐོ་ཆུང་ཀུ་ཅིག་ཨིན།

## སྔོན་དགོས {#prerequisites}

- `curl` དང་ `jq` དང་ Python 3.11 ཡང་ན་དེ་ལས་གསར་པའི་ཐོན་རིམ་ དེ་ལས་ད་ལྟོའི་ `iroha` CLI།
- [Taira ལུ་མཐུད་ནི](./connect-to-taira.md) ལས་ཐོབ་མི་དངུལ་བཙུགས་ཡོད་པའི་རྩིས་ཐོའི་ `taira.client.toml` ཅིག།
- དམིགས་གཏད་རྩིས་ཐོའི་མེ་ཊ་ཌེ་ཊ་བསྒྱུར་ནིའི་དབང་ཚད། དཔེ་འདི་ནང་རིམ་སྒྲིག་འབད་མི་འགན་འཁུར་མི་རྩིས་ཐོ་རང་ལུ་དམིགསཔ་ཨིན། རྩིས་ཐོ་གཞན་ཅིག་ཨིན་པ་ཅིན་དེ་ལུ་ཏག་ཏག་འོས་པའི་གནང་བ་དགོ།

## རིམ་པ་ཚུ {#steps}

### 1. མིང་རྟགས་བཀོད་མི་མེད་པར་མེ་ཊ་ཌེ་ཊ་ལྷག། {#_1-read-metadata-without-a-signer}

མེ་ཊ་ཌེ་ཊ་འདི་ ཞིབ་དཔྱད་འབད་མི་ `Name` དང་ JSON གནས་གོང་གི་ཆ་སྒྲིག་ཐོ་ཨིན། ཆ་སྒྲིག་ཐོ་སྟོངམ་དང་ཚགས་མ་བཙུགས་ཤུལ་གྱི་ཕྱིར་འདོན་སྟོངམ་གཉིས་ཆ་རང་ནུས་ལྡན་གྱི་གྲུབ་འབྲས་ཨིན།

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata // {} | length) > 0)
    | {id, name, metadata}'

curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

འགྲེལ་བཤད་དང་ཟུར་ཐོ་བཟོ་ནིའི་ས་སྒོ་ཆུང་ཀུ་ཚུ་ལུ་མེ་ཊ་ཌེ་ཊ་ལག་ལེན་འཐབ། ནང་དོན་གནད་སྡུད་སྦོམ་ཚུ་རྩིས་དེབ་ཀྱི་ཕྱི་ཁར་བཞག་སྟེ་ དེའི་ཚབ་ལུ་བསྡུས་རྟགས་ URI ཡང་ན་ SoraFS གཞི་བསྟུན་གསོག་འཇོག་འབད།

### 2. དམིགས་གཏད་རྩིས་ཐོ་རྩིས་བཏོན། {#_2-derive-the-target-account}

Taira རིམ་སྒྲིག་ལས་མི་མང་ལྡེ་མིག་རྐྱངམ་ཅིག་ལྷག་སྟེ་ མངའ་ཁོངས་མེད་པའི་ I105 བཟོ་རྣམ་ཚད་ལྡན་ལུ་བསྒྱུར།

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"
export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
```

### 3. JSON གནས་གོང་གཅིག་གཞི་སྒྲིག་འབད། {#_3-set-one-json-value}

ཚད་ལྡན་ནང་འཇུག་ལས་ལྷག་མི་ JSON དེ་རྩིས་ཐོའི་ `cookbook_profile` གནས་གོང་ལུ་འགྱུརཝ་ཨིན། འདི་ [ཚད་ལྡན་ JSON](/dz/blockchain/metadata.md#json-input-for-the-cli) འོང་དགོ། ལྡེ་མིག་ཚུ་གོ་རིམ་བསྒྲིགས་ཏེ་ བར་སྟོང་དང་མཇུག་ལུ་གྲལ་ཐིག་བརྗེ་རྟགས་མེདཔ་འོང་དགོ། ཡོངས་ཁྱབ་གདམ་ཁ་ `--metadata <PATH>` དེ་སོ་སོ་ཨིན། དེ་གིས་འབྲེལ་ཐོ་ཅིག་རྩིས་ཐོ་ལུ་མེན་པར་ཚོང་འབྲེལ་རང་ལུ་སྦྲགསཔ་ཨིན།

```bash
printf '%s' \
  '{"display_name":"Cookbook signer","tier":"testnet","version":1}' \
  | iroha --config ./taira.client.toml \
      --machine \
      --fee-payer authority \
      account meta set \
      --id "$TAIRA_ACCOUNT_ID" \
      --key cookbook_profile
```

CLI གིས་ མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ Taira གི་འཐུས་རྒྱུ་དངོས་ནང་ འཐུས་ངེས་བདེན་གྱི་ གོང་ཚད་བཀོད་ཞིནམ་ལས་ ཚོང་འབྲེལ་འདི་ ཕུལ་ཏེ་ བཀའ་རྒྱ་འདི་ མཇུག་མ་བསྡུ་བའི་ཧེ་མ་ Applied མཐར་ཐུག་གནས་སྟངས་ལུ་ ལྷོདཔ་ཚུན་ སྒུགཔ་ཨིན།

::: warning གནང་བའི་ཁྱབ་ཁོངས

དངོས་པོ་རེ་རེ་ལུ་ག་གིས་བསྒྱུར་བཅོས་འབད་ཆོག་ག་དེ་ ཡོངས་འབྲེལ་གྱི་ལག་བསྟར་འབད་མི་གིས་ཐག་བཅདཔ་ཨིན། སྤྱིར་བཏང་ལུ་ རྩིས་ཐོ་གཞན་ཅིག་དུས་མཐུན་བཟོ་ནི་ལུ་ `CanModifyAccountMetadata` དགོ། མངའ་ཁོངས་དང་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ NFT དང་ སྐུལ་རྟེན་ཚུ་གི་ཐད་ལུ་ དམིགས་ས་རེ་རེ་ལུ་མེ་ཊ་ཌེ་ཊ་བསྒྱུར་བཅོས་འབད་ནིའི་གནང་བ་སོ་སོ་ཡོད། རང་གི་གློག་རིག་གུ་སྦྱང་བ་འབད་ནི་ལུ་ `./localnet/client.toml` དང་ རྩིས་ཐོ་དེ་གི་ I105 ID ཚད་ལྡན་ལག་ལེན་འཐབ་སྟེ་ བརྡ་བཀོད་དེ་ཚུ་རང་གཡོག་བཀོལ།

:::

### 4. ལྡེ་མིག་བཏོན་གཏང་། {#_4-remove-the-key}

དང་པ་གཏན་འཁེལ་བཟོ་མི་གནས་གོང་ལྷག་ དེ་ལས་བཏོན་གཏང་ནིའི་ཚོང་འབྲེལ་སོ་སོ་ཅིག་ཕུལ།

```bash
iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile \
  | tee cookbook-profile.json

jq -e '.version == 1' cookbook-profile.json

iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  account meta remove \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile
```

Python གློག་རིམ་ཚུ་ལུ་འདི་དང་མཐུན་མི་རིགས་ངེས་ཅན་གྱི་བཟོ་ཆས་གཉིས་ `Instruction.set_account_key_value` དང་ `Instruction.remove_account_key_value` ཨིན། [Python སྦྱོང་ཚན](/dz/guide/tutorials/python.md#shared-setup) ནང་གི་བསྒུག་ནིའི་གྲོགས་རམ་གྱིས་དེ་ཚུ་ཕུལ།

## བདེན་དཔྱད་འབད་ནི {#verify}

གཞི་སྒྲིག་གི་ཚོང་འབྲེལ་ཚར་ཞིནམ་ལས་ `meta get` གིས་ `version: 1` ཡོད་མི་དངོས་པོ་དེ་སླར་ལོག་བྱིན་དགོ། བཏོན་བཏང་ཤུལ་ལས་ཐད་ཀར་འཚོལཝ་ད་གནས་གོང་ཐོབ་མི་ཆོག:

```bash
iroha --config ./taira.client.toml --machine account get \
  --id "$TAIRA_ACCOUNT_ID" > /dev/null

if iroha --config ./taira.client.toml --machine account meta get \
  --id "$TAIRA_ACCOUNT_ID" \
  --key cookbook_profile; then
  printf '%s\n' 'metadata key still exists' >&2
  exit 1
else
  printf '%s\n' 'metadata key removed'
fi
```

རྩིས་ཐོ་སོ་སོར་ལྷག་པ་ཅིན་ མེ་ཊ་ཌེ་ཊའི་ལྡེ་མིག་མེདཔ་ཨིན་ན་ ཡོངས་འབྲེལ་ཡང་ན་རྩིས་ཐོ་ལུ་སྐྱོན་ཡོདཔ་ཨིན་ན་དབྱེ་བ་ཕྱེ་ཚུགས། ལག་ལེན་ངོ་མའི་ཀོཌི་གིས་ JSON གནས་གོང་གཞི་སྒྲིག་འབད་ཚརཝ་ད་ གནས་གོང་ཧྲིལ་བུ་ཡང་ཞིབ་དཔྱད་འབད་དགོ།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- ཚད་ལྡན་ནང་འཇུག་ནང་ JSON གནས་གོང་ནུས་ལྡན་གཅིག་ཡོད་དགོ། ཡིག་རྒྱུན་ལུ་ JSON འདྲེན་རྟགས་དགོ། དངོས་པོ་དང་ཨེ་རེ་ཚུ་བཟོ་རྣམ་ཚུལ་མཐུན་སྦེ་ཡོད་དགོ།
- མེ་ཊ་ཌེ་ཊའི་ལྡེ་མིག་ཚུ་ `Name` གནས་གོང་ཨིནམ་ལས་ དབྱེ་དཔྱད་འབད་ཤུལ་ལས་ཡི་གུ་ཆེ་ཆུང་གི་ཁྱད་པར་ཕྱེཝ་ཨིན། གནད་སྡུད་བཀོད་རིས་བསྒྱུར་རེ་ལུ་ཐོན་རིམ་ཅན་གྱི་ལྡེ་མིག་གསརཔ་བཟོ་མ་བཞག་པར་ ལྡེ་མིག་གི་མིང་ཚུ་གཏན་འཇགས་སྦེ་བཞག།
- `--metadata` འདི་ཚོང་འབྲེལ་གྱི་མེ་ཊ་ཌེ་ཊ་ཨིན། འདི་གིས་རྩིས་དེབ་ཀྱི་དངོས་པོའི་མེ་ཊ་ཌེ་ཊ་གཞི་སྒྲིག་མི་འབད། དེའི་དོན་ལུ་དངོས་པོ་དེའི་ཡན་ལག་བརྡ་བཀོད་ `meta set` ལག་ལེན་འཐབ།
- བྲིས་མ་ཐག་གནས་གོང་རྙིངམ་སྟོན་པ་ཅིན་ ལྷག་ནིའི་ཞུ་བ་སྡེབ་ཚན་གཅིག་རྒྱབ་ཁར་ལུས་མི་མཐུད་མཚམས་ཅིག་ལུ་ལྷོད་ཡོདཔ་འོང་སྲིད། ལོག་མ་ཕུལ་བའི་ཧེ་མ་འདྲི་དཔྱད་ལུ་ལོག་འབད་རྩོལ་བསྐྱེད།
- གནང་བ་ལུ་བརྟེན་ཏེ་ངོས་ལེན་མ་འབདཝ་ད་ དམིགས་གཏད་དངོས་པོ་དང་དབང་ཚད་ཀྱི་མཚམས་སྟོནམ་ཨིན། ས་གནས་ལུ་སྦྱང་བ་འབད་ ཡང་ན་དགོ་པའི་ཊོ་ཀེན་དེ་རང་ཞུ། འཛུལ་སྤྱོད་ཚད་འཛིན་ལས་ཐར་ནི་ལུ་གློག་རིམ་གྱི་སྒེར་དོན་གནད་སྡུད་ཚུ་མི་མང་གི་མེ་ཊ་ཌེ་ཊའི་ས་སྒོ་ནང་མ་སྤོ།
- མེ་ཊ་ཌེ་ཊ་ནང་སྒེར་གྱི་ལྡེ་མིག་ མ་བསྒྱུར་བའི་མི་ངོ་རང་སོའི་ངོ་རྟགས་ འཛུལ་སྤྱོད་ཀྱི་ཊོ་ཀེན་ཡང་ན་ཡིག་ཆ་སྦོམ་ཚུ་རྩ་ལས་མ་བཞག།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་མེ་ཊ་ཌེ་ཊ་འདྲི་དཔྱད་ཀྱི་མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/queries/metadata.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Python SDK གི་ཚོང་འབྲེལ་བཟོ་ཆས](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/README.md)
- [མེ་ཊ་ཌེ་ཊ](/dz/blockchain/metadata.md)
- [མེ་ཊ་ཌེ་ཊ་དང་རྩིས་དེབ་གསོག་འཇོག་གི་གདམ་ཁ](/dz/guide/configure/metadata-and-store-assets.md)
- [བཀོད་རྒྱའི་གཞི་བསྟུན](/dz/reference/instructions.md)
- [གནང་བའི་ཊོ་ཀེན](/dz/reference/permissions.md)
