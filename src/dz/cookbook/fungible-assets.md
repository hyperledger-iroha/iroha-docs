---
translation_locale: dz
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed+claude-opus-5-5+reviewed-supplemental-naming-link
---

# ཕན་ཚུན་བརྗེ་སོར་འབད་བཏུབ་པའི་རྒྱུ་དངོས {#fungible-assets}

## གྲུབ་འབྲས {#outcome}

རང་གི་ཊོ་ཀེན་ཅིག་བཟོ། Taira གུ་ད་ལྟོ་ཡོད་མི་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཚུ་བལྟ་ཞིནམ་ལས་ བཟོ་ཡོད་མི་ས་གནས་ཡོངས་འབྲེལ་གུ་རྒྱུ་དངོས་ཅིག་ཐོ་བཀོད་ གསར་བཏོན་ སྤོ་སོར་འབད་དེ་རྩ་མེད་གཏང་ དེ་ལས་ལྷག་ལུས་ཚུ་ཞིབ་དཔྱད་འབད། ལག་ལེན་དཔེ་མཚོན་འདི་ནང་སྔོན་རྟགས་མེད་པའི་ཚད་ལྡན་ Base58 རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་ ID དང་ མངའ་ཁོངས་བཀོད་པའི་མིང་གཞན་ མངའ་ཁོངས་མེད་པའི་ I105 རྩིས་ཐོའི་ ID དང་གསལ་ཏོག་ཏོ་སྦེ་བཀོད་པའི་འཐུས་སྤྲོད་ལག་ལེན་འཐབ་ཨིན།

## སྔོན་དགོས {#prerequisites}

- `curl`, `jq`, Node.js 24 དང་ད་ལྟོའི་ `iroha`, `kagami` དང་ `musubi` བཱའི་ན་རི་ཚུ།
- Taira ལུ་ལྷག་ནི་རྐྱངམ་ཅིག་གི་འཛུལ་སྤྱོད།
- འབྲི་ཐངས་རིམ་པ་བཞིན་དུ་སྦྱང་ནི་ལུ་ [Iroha འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལས་བཟོ་མི་ས་གནས་ཡོངས་འབྲེལ་ཅིག་དགོ། དེ་ནང་ `./localnet/client.toml` ཡོདཔ་དང་ Torii འདི་ `http://127.0.0.1:8080` གུ་གཡོག་བཀོལ་ཏེ་ཡོད་དགོ།

## རིམ་པ་ཚུ {#steps}

### 1. མིང་རྟགས་བཀོད་མི་མེད་པར་ Taira གི་རིགས་ངེས་འཛིན་ཚུ་ཞིབ་དཔྱད་འབད། {#_1-inspect-taira-definitions-without-a-signer}

རྒྱུ་དངོས་ངེས་ཚིག་ཚུ་ནང་ ནང་དོན་མི་མངོན་པའི་ Base58 ID དང་ བཀྲམ་སྟོན་མིང་ བཏོན་སྤེལ་ཆོག་ཚད་ཀྱི་སྲིད་བྱུས་ ཨང་གྲངས་ཚད་འཇལ་ གདམ་ཁ་ཅན་གྱི་མིང་གཞན་ ཇོ་བདག་ གདམ་ཁ་ཅན་གྱི་ བདག་དབང་མངའ་ཁོངས་ ཡང་ན་ གནད་སྡུད་ས་སྟོང་ ལྷག་ལུས་སྲིད་བྱུས་ དེ་ལས་ བསྡོམས་འབོར་ཚུ་ ཚུདཔ་ཨིན། ངེས་གཏན་ལྷག་ལུས་ནང་ཡང་ དེ་འཛིན་མི་རྩིས་ཐོ་དང་ གདམ་ཁ་ཅན་གྱི་ གནད་སྡུད་ས་སྟོང་ཁྱབ་ཚད་ ཚུདཔ་ཨིན།

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript རྣམ་པ་དེ་ `node taira-assets.mjs` གིས་གཡོག་བཀོལ། མི་མང་རྒྱུ་དངོས་ཀྱི་ ID ཚུ་ Base58 གནས་གོང་རྐྱང་པ་ཨིན། `cookbook_credit#docs.universal` བཟུམ་གྱི་ལྷག་བཏུབ་མི་གནས་གོང་དེ་ ID དེ་ཚུ་ལས་གཅིག་འཚོལ་ཐོབ་པའི་མིང་གཞན་ཨིན།

### 2. ས་གནས་ཀྱི་འགན་འཁུར་མི་རྩིས་ཐོ་དང་འབྱོར་ས་གྲ་སྒྲིག་འབད། {#_2-prepare-the-local-authority-and-destination}

རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་རེ་རེ་ དེ་བཟོ་མི་ལུ་དབང་མི་མངའ་ཁོངས་ཅིག་གི་ནང་ཚུདཔ་ཨིན། ས་གནས་ཞབས་ཏོག་ལེན་མིའི་རྩིས་ཐོ་ལུ་མངའ་ཁོངས་ཅིག་ལེན།

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

ཞབས་ཏོག་ལེན་མིའི་མི་མང་ལྡེ་མིག་ལས་དེ་གི་རྩིས་ཐོའི་ ID བཏོན་ཏེ་ རྒྱུ་དངོས་ལེན་མི་རྩིས་ཐོ་གཉིས་པ་ཅིག་བཟོ། སྒེར་གྱི་ལྡེ་མིག་ག་ནི་ཡང་མི་བཏོན།

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

ཡོངས་འབྲེལ་འདི་གུ་ཧེ་མ་ལས་ལག་ལེན་དཔེ་མཚོན་གཞན་ཅིག་གཡོག་བཀོལ་ཡོད་པ་ཅིན་ `musubi` དང་ `kagami` དེ་ལས་ `account register` བརྡ་བཀོད་ཚུ་གཡོག་མ་བཀོལ་བར་ འགྱུར་ཅན་ཚུ་གི་གནས་གོང་རྐྱངམ་ཅིག་བཀོད།

### 3. ཨང་གྲངས་ཀྱི་རིགས་ངེས་འཛིན་ཅིག་ཐོ་བཀོད་འབད། {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` བཟུམ་གྱི་མིང་གཞན་གྱིས་མི་ཚུ་ལུ་ Base58 ID གི་ཚབ་ལུ་ལྷག་བཏུབ་པའི་མིང་ཅིག་ལག་ལེན་འཐབ་བཅུགཔ་ཨིན། མངའ་ཁོངས་ཀྱི་ཇོ་བདག་གིས་མངའ་ཁོངས་དེ་ནང་རྒྱུ་དངོས་ཀྱི་མིང་གཞན་ཚུ་འཛིན་སྐྱོང་འཐབ་ནིའི་གནང་བ་རང་ལུ་ར་སྤྲོད་ཚུགས།

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI གིས་ `payload` དེ་བར་སྟོང་མེད་པའི་ [ཚད་ལྡན་ JSON](/dz/blockchain/metadata.md#json-input-for-the-cli) སྦེ་རྐྱངམ་ཅིག་ངོས་ལེན་འབདཝ་ཨིན།

རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཐོ་བཀོད་འབད། བཅུ་ཚག་ཚད་ `2` ཀྱིས་ཚག་གི་ཤུལ་ལུ་ཨང་ཡིག་གཉིས་བཙུགས་བཅུགཔ་ཨིན། `--mint-once` མ་བཙུགས་པ་ཅིན་སྔོན་སྒྲིག་ `Infinitely` སྲིད་བྱུས་རང་འཇགས་བཞགཔ་ཨིན།

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

ID དེ་སྒེར་གྱི་ཡོངས་འབྲེལ་ལུ་དཔེ་ཅིག་ཨིན། Taira གུ་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཅིག་ལུ་རང་གི་ ID དང་ཁྱོད་ཀྱི་རྩིས་ཐོ་གིས་དེ་ཁར་གླ་ཁར་ལེན་མི་མངའ་ཁོངས་ཅིག་དགོ། Rust ནང་ `AssetDefinitionId::derive_from_components(domain, name)` གིས་ཁྱོད་ཀྱི་མངའ་ཁོངས་དང་རྒྱུ་དངོས་ཀྱི་མིང་ལས་ཆ་གནས་ཡོད་པའི་ ID བཏོནམ་ཨིན།

### 4. གསར་བཏོན་འབད་ སྤོ་སོར་འབད་ དེ་ལས་རྩ་མེད་གཏང་། {#_4-mint-transfer-and-burn}

འབྲི་ནིའི་བརྡ་བཀོད་ག་ར་གིས་ འགན་འཁུར་མི་རྩིས་ཐོ་དེ་འཐུས་སྤྲོད་མི་སྦེ་ཁ་གསལ་གདམ་ཨིན། CLI གིས་མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ ཚོང་འབྲེལ་དེ་རང་གི་འཐུས་ཀྱི་སྔོན་རྩིས་ལེནམ་ཨིན། སྔོན་སྒྲིག་ལྟར་དུ་བསྒུགཔ་ཨིན།

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

རྩ་མེད་བཏང་ཚརཝ་ད་ གཏང་སའི་ལྷག་ལུས་ `64.50` དང་ འབྱོར་སའི་ལྷག་ལུས་ `25.50` དེ་ལས་འབོར་ཚད་བསྡོམས་ `90.00` འོང་དགོ།

::: warning གནང་བའི་ཁྱབ་ཁོངས

Taira གུ་ འབྲི་ནིའི་ཚོང་འབྲེལ་རེ་རེ་གི་དོན་ལུ་ `--fee-payer authority` ལག་ལེན་འཐབ། CLI གིས་ མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་ Taira གི་འཐུས་རྒྱུ་དངོས་ནང་ འཐུས་ངེས་བདེན་གྱི་ གོང་ཚད་བཀོདཔ་ཨིན། ཐོ་བཀོད་འབད་ནི་ལུ་ ངེས་ཚིག་གི་ `--domain` ལུ་ བདག་དབང་ དགོཔ་ཨིན། མིང་གཞན་ཅིག་ལུ་ཡང་ `CanManageAssetDefinitionAlias` དགོཔ་ཨིན། བཏོན་སྤེལ་འབད་ནི་ལུ་ ངེས་ཚིག་ལུ་ བདག་དབང་ ཡང་ན་ `CanMintAssetWithDefinition` ཡང་ན་ `CanMintAssetToAccount` འཛིན་ནི་ དགོཔ་ཨིན། སྤོ་བཤུད་དང་ མེདཔ་བཟོ་ནི་ལུ་ འབྱུང་ཁུངས་ལྷག་ལུས་གུ་ དབང་ཚད་ དགོཔ་ཨིན། བརྟག་དཔྱད་ཊོ་ཀེན་ཞབས་ཏོག་གིས་ མ་དངུལ་བཙུགས་ཡོད་པའི་ རྩིས་ཐོ་ཅིག་ རང་བཞིན་གྱིས་ བཏོན་སྤེལ་པ་ མེན།

:::

## བདེན་དཔྱད་འབད་ནི {#verify}

ལྷག་ལུས་ངོ་མ་གཉིས་ཆ་ར་ལྷག་ཞིནམ་ལས་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ལྷག། མཐར་འཁྱོལ་མ་འཁྱོལ་ཐག་བཅད་ནིའི་ཁྱད་ཚད་དེ་ལཱ་ཚར་བའི་ཤུལ་གྱི་གནས་སྟངས་འདྲི་དཔྱད་འདི་ཚུ་ཨིན། ཕུལ་བའི་འཛིན་ཤོག་རྐྱངམ་ཅིག་གིས་མི་ལང་། བརྡ་བཀོད་མཇུག་མམ་གྱིས་འཆང་མི་ག་རའི་ཐོ་སྟོནམ་ཨིན།

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

གློག་རིམ་ནང་བདེན་དཔྱད་འབདཝ་ད་ ཨང་གྲངས་ཀྱི་གནས་གོང་ཚུ་བཱའི་ན་རི་ཚག་སྤོ་ཅན་སྦེ་མེན་པར་ བཅུ་ཚག་གཏན་འཇགས་ཅན་སྦེ་ག་བསྡུར་འབད་དགོ། རྩིས་ཐོ་དང་སྦྲགས་ རིགས་ངེས་འཛིན་གྱི་ ID ཡང་ཞིབ་དཔྱད་འབད་དགོ།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- `#` ཡོད་མི་ ID འདི་མིང་གཞན་ཡང་ན་ལྷག་ལུས་དངོས་མཚོན་པའི་ཡིག་རྒྱུན་ཨིན། རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་ ID ཚད་ལྡན་མེན། `--definition` དང་གཅིག་ཁར་ Base58 གནས་གོང་རྐྱངམ་ཅིག་ལག་ལེན་འཐབ་ ཡང་ན་ `--definition-alias` དང་གཅིག་ཁར་སྦྲེལ་བཞག་མི་མིང་གཞན་བྱིན།
- `Scale` འཛོལ་བ་འཐོན་པ་ཅིན་ འབོར་ཚད་ཀྱི་བཅུ་ཚག་རྒྱབ་ལུ་ རིགས་ངེས་འཛིན་གྱིས་ཆོག་མི་ལས་ཨང་མངམ་ཡོདཔ་ཨིན།
- `Mintability` ལུ་བརྟེན་ཏེ་ངོས་ལེན་མ་འབད་མི་འདི་ `Once`, `Not` ཡང་ན་ `Limited(n)` སྲིད་བྱུས་ལྟར་གསར་བཏོན་འབད་ཆོགཔ་ག་ར་འབད་ཚར་མི་ལས་ ཡང་ན་གསར་བཏོན་འབད་མ་ཆོགཔ་ལས་ཨིན། ཧེ་མའི་ཐོ་ལོག་མ་འབྲི། རིགས་ངེས་འཛིན་གྱི་འདྲི་དཔྱད་ལས་ཐོབ་མི་སྲིད་བྱུས་ལག་ལེན་འཐབ།
- སྔོན་སྒྲིག་ལྟར་ཐོ་བཀོད་མ་འབད་མི་རྩིས་ཐོའི་ ID ཅིག་ལུ་སྤོ་སོར་འབདཝ་ད་རྩིས་ཐོ་དེ་བཟོཝ་ཨིན། ཡོངས་འབྲེལ་གྱིས་འདི་བཀག་ཚུགསཔ་ལས་ རིམ་པ་ 2 པ་ནང་ཧེ་མ་རྒྱུ་དངོས་ཐོབ་མི་རྩིས་ཐོ་དེ་ཐོ་བཀོད་འབདཝ་ཨིན།
- `Can't register asset definition` ཟེར་མི་འདི་ `--domain` ནང་གི་མངའ་ཁོངས་དེ་མིང་རྟགས་བཀོད་མི་ལུ་མ་དབངམ་ཨིན། `CanManageAssetDefinitionAlias` སྐོར་གྱི་འཛོལ་བ་དེ་མིང་གཞན་གྱི་གནང་བ་མ་སྤྲོད་པར་ཡོདཔ་ཨིན།
- འཐུས་ངོས་ལེན་མ་འབད་མི་དེ་བཀོད་རྒྱ་གཡོག་མ་བཀོལ་བའི་ཧེ་མ་འབྱུངམ་ཨིན། འཐུས་སྤྲོད་མི་གདམ་སྟེ་དེ་གི་ XOR ལྷག་ལུས་བལྟ།
- ཧེ་མ་གཡོག་བཀོལཝ་ད་ལས་ས་གནས་ཀྱི་རིགས་ངེས་འཛིན་གཏན་འཇགས་དེ་ཡོད་པ་ཅིན་ ས་གནས་ཡོངས་འབྲེལ་གསརཔ་ཅིག་བཟོ་སྟེ་འགོ་བཙུགས་ ཡང་ན་ད་ལྟོའི་གནས་སྟངས་ཐོག་ལས་འཕྲོ་མཐུད། Base58 ID གི་ཚབ་ལུ་བཟོ་རྣམ་འཛོལ་བའི་ཡིག་རྒྱུན་གང་བྱུང་རྩ་ལས་མ་བཙུགས།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་རྒྱུ་དངོས་ཀྱི་འཁོར་རིམ་གྱི་མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Rust ནང་རྒྱུ་དངོས་བཟོ་ཐངས་ཀྱི་དཔེ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [རྒྱུ་དངོས་ཚུ](/dz/blockchain/assets.md)
- [བཀོད་རྒྱ་ཚུ](/dz/blockchain/instructions.md)
- [གནང་བའི་ཊོ་ཀེན](/dz/reference/permissions.md)
- [JavaScript དང་ TypeScript](/dz/guide/tutorials/javascript.md)
