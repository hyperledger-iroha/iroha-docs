---
translation_locale: dz
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed
---

# CLI བརྒྱུད་དེ་ Iroha 3 བཀོལ་སྤྱོད་འབད་ནི {#operate-iroha-3-via-cli}

`iroha` བཱའི་ན་རི་འདི་ Iroha 3 གི་བརྡ་བཀོད་གྲལ་ཐིག་གི་ཞབས་ཏོག་ལེན་མི་ཨིན། རྩིས་དེབ་ཀྱི་གནས་སྟངས་འདྲི་དཔྱད་འབད་ནི་དང་ ཚོང་འབྲེལ་གཏང་ནི་དང་ བཀོལ་སྤྱོད་པའི་མཐུད་ས་ཚུ་ཞིབ་དཔྱད་འབད་ནི་ལུ་དེ་ལག་ལེན་འཐབ།

## 1. སྔོན་དགོས {#_1-prerequisites}

དང་པ་ས་གནས་ཡོངས་འབྲེལ་ཅིག་འགོ་བཙུགས:

- [Iroha 3 འགོ་བཙུགས་ནི](./launch-iroha.md)

གཤམ་གྱི་དཔེ་ཚུ་ནང་ `iroha` འདི་ཁྱོད་ཀྱི་ `PATH` ནང་ཡོདཔ་སྦེ་ཆ་བཞག་སྟེ་ [Iroha 3 འགོ་བཙུགས་ནི](./launch-iroha.md) ནང་བཟོ་མི་ས་གནས་ཡོངས་འབྲེལ་ལས་བཟོ་བཏོན་འབད་མི་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ལག་ལེན་འཐབ་ཨིན།

```bash
./localnet/client.toml
```

## 2. CLI གི་གཞི་རྩའི་གཞི་སྒྲིག {#_2-basic-cli-setup}

གོང་རིམ་གྱི་གྲོགས་རམ་སྟོན:

```bash
iroha --help
```

སྡེ་ཚན་དང་བརྡ་བཀོད་རེ་རེ་ལུ་རང་སོའི་གྲོགས་རམ་ཡོད། དཔེར་ན་ `iroha ledger asset --help` བཟུམ་ཨིན། CLI འདི་གཤམ་གསལ་གྱི་གོང་རིམ་བརྡ་བཀོད་སྡེ་ཚན་ཚུ་ནང་དབྱེ་ཡོད།

| སྡེ་ཚན | ལག་ལེན |
| --- | --- |
| `account` | རྩིས་ཐོ་ཚུ་དང་དེ་ཚུ་གི་མེ་ཊ་ཌེ་ཊ་ འགན་ཁུར་ གནང་བ་དང་ལོ་རྒྱུས |
| `ledger` | མངའ་ཁོངས་ རྒྱུ་དངོས་ NFT འགན་ཁུར་ ཚད་བཟུང་ མིང་རྟགས་སྣ་མང་གི་རྩིས་ཐོ་ སྡེབ་ཚན་དང་འབྱུང་རྐྱེན |
| `tx` | ཚོང་འབྲེལ་གྱི་གནས་ཚད་དང་སྡེ་ཚན་ ཚོང་འབྲེལ་གྲོགས་རམ་ལག་ཆས |
| `explorer` | ཚགས་མ་དང་ཤོག་ལེབ་སྦེ་དབྱེ་ནིའི་གདམ་ཁ་ཡོད་པའི་འཚོལ་ཞིབ་ལག་ཆས་ཀྱི་གནད་སྡུད་རྒྱུན |
| `trigger` | སྐུལ་རྟེན་ཐོ་བཀོད་དང་ཞིབ་དཔྱད་འབད་ནི་ གཡོག་བཀོལ་ནི |
| `contract` | གན་རྒྱའི་ཀོཌི་དང་མིང་གཞན་ འབོད་ནི་ ལྷག་རྐྱང་ལས་འགན་དང་ས་གནས་ཀྱི་སྐྱོན་སེལ |
| `app` | མིང་གཞན་སྒྲིག་ནི་དང་གཞུང་སྐྱོང་བཟུམ་གྱི་གློག་རིམ་ API གྲོགས་རམ་ལག་ཆས |
| `dataspace` | གནད་སྡུད་ས་ཁོངས་ཀྱི་ངེས་འཛིན་འཆར་བཀོད་དང་ལག་བསྟར་ ཞིབ་དཔྱད་འབད་ནི |
| `ops` | བཀོལ་སྤྱོད་པའི་སྐྱོན་བརྟག |
| `taira` | Taira བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་སྐྱོན་བརྟག་ བརྟག་དཔྱད་ཊོ་ཀེན་བཀྲམ་ས་དང་གསར་ཞུགས |
| `tools` | ཁ་བྱང་གཞི་བསྒྱུར་ ལྡེ་མིག་གྲོགས་རམ་ལག་ཆས་དང་གོང་འཕེལ་པའི་ལག་ཆས་གཞན་ཚུ |
| `offline`, `soracloud`, `sccp` | ཡོངས་འབྲེལ་མེད་པར་ཨེན་ཀོཌི་འབད་ནིའི་ལག་ཆས་དང་སྙན་ཞུ་ SoraCloud གློག་རིམ་ཞབས་ཏོག་ SORA སྡེབ་ཐག་བར་གྱི་སྤོ་སོར་དང་བདེན་ཁུངས |

ཡོངས་ཁྱབ་གདམ་ཁ་ཚུ་སྡེ་ཚན་གྱི་མིང་གི་ཧེ་མ་བཙུགས།

| གདམ་ཁ | ནུས་པ |
| --- | --- |
| `--config <PATH>` | ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་གདམ་ཁ་རྐྱབ་ཨིན། |
| `--fee-payer authority` | མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་གིས་ཚོང་འབྲེལ་འཐུས་སྤྲོདཔ་ཨིན། གཏང་མི་ཚོང་འབྲེལ་རེ་རེ་ནང་འཐུས་སྤྲོད་མི་ཁ་གསལ་སྦེ་བཀོད་དགོ། |
| `--output-format text` ཡང་ན་ `json` | ཕྱིར་འདོན་གྱི་རྩ་སྒྲིག་གདམ་ཁ་རྐྱབ་ཨིན། སྔོན་སྒྲིག་འདི་ཊར་མི་ནལ་ནང་ཡིག་འབྲུ་དང་ པའིཔ་ནང་ JSON ཨིན། |
| `--machine` | རང་འགུལ་དམ་དྲགས་ཀྱི་ཐབས་ལམ། ཕྱིར་འདོན་ JSON ཨིནམ་དང་ རིམ་སྒྲིག་གི་ཐབས་ལམ་འོག་མ་མེད། |

རང་གི་ཚབ་ལུ་ཚབ་སྤྲོད་པ་ཅིག་གིས་འཐུས་སྤྲོད་ནི་ཨིན་པ་ཅིན་ ཚབ་སྤྲོད་པའི་ `--fee-program` དང་ `--fee-program-revision` དང་གཅིག་ཁར་ `--fee-payer sponsor` ལག་ལེན་འཐབ།

## 3. མི་མང་གི་ Taira བརྟག་དཔྱད་ཡོངས་འབྲེལ་ལག་ལེན་འཐབ་སྟེ་བལྟ་ནི {#_3-try-the-public-taira-testnet}

ས་གནས་ཀྱི་མཉམ་རོགས་གཡོག་མ་བཀོལ་བའི་ཧེ་མ་ཡང་ན་མིང་རྟགས་བཀོད་མི་མ་བཟོ་བའི་ཧེ་མ་ Taira གུ་ལྷག་རྐྱང་གི་ཞིབ་དཔྱད་འབད་བལྟ་ཚུགས། བརྡ་བཀོད་འདི་ཚུ་གིས་མི་མང་གི་ Torii JSON ལམ་ཚུ་ལག་ལེན་འཐབ་ཨིནམ་དང་ བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་ XOR ཟད་འགྲོ་མི་གཏང་།

Taira གི་གནས་ཚད་ཞིབ་དཔྱད་འབད:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

ངོ་སྤྲོད་བདེན་དཔྱད་མ་འབད་བའི་ ལྷག་མི་ལུ་ མཐོང་ཚུགས་པའི་ མངའ་ཁོངས་ཚུའི་ཐོ་སྟོན་:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་དག་པ་ཅིག་དང་དེ་ཚུ་གི་ད་ལྟོའི་བཀྲམ་ཚད་ཀྱི་ཐོ་བཏོན:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

ཁྱོད་ལུ་ད་ལྟོའི་ `iroha` བཱའི་ན་རི་ཡོད་པ་ཅིན་ Taira གི་སྐྱོན་བརྟག་ལས་རོགས་གཡོག་བཀོལ:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

མིང་རྟགས་ཅན་གྱི་བརྡ་བཀོད་ཚུ་བརྟག་དཔྱད་འབད་ནི་ལུ་གྲ་སྒྲིག་འགྱོཝ་ད་རྐྱངམ་ཅིག་ `taira.client.toml` བཟོ། རིམ་སྒྲིག་གི་དོན་ལུ་ [SORA Nexus གནད་སྡུད་ས་ཁོངས་ཚུ་ལུ་མཐུད་ནི](/dz/get-started/sora-nexus-dataspaces.md) དང་ བརྟག་དཔྱད་ཊོ་ཀེན་བཀྲམ་སའི་དོན་ལུ་ [Taira གུ་བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་ XOR ལེན་ནི](/dz/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) ལུ་བལྟ། ཊོ་ཀེན་བཀྲམ་ས་ལས་རྩིས་ཐོ་ནང་མ་དངུལ་མ་བཙུགས་ཚུན་ Taira གུ་འབྲི་ནིའི་བརྡ་བཀོད་ཚུ་གཡོག་མ་བཀོལ།

ལྷག་ལུས་མཐོང་ཚུགསཔ་ད་ འབོར་ཚད་ཉུང་སུ་ཅིག་གི་ཚོང་འབྲེལ་གཏང་།

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. རྩིས་དེབ་ཀྱི་གཞི་རྩའི་བརྡ་བཀོད་ཚུ {#_4-basic-ledger-commands}

མངའ་ཁོངས་ཆ་མཉམ་གྱི་ཐོ་བཏོན:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

ཐོ་བཏོན་ནིའི་བརྡ་བཀོད་ཆ་མཉམ་ལུ་ `--filter` དང་ `--sort` དེ་ལས་ `--select` དང་ `--limit` དང་ `--cursor` གི་གདམ་ཁ་ཅོག་འཐདཔ་སྦེ་ཡོད། དཔེར་ན་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཚུ་གི་ས་སྒོ་གཉིས་རྐྱངམ་ཅིག་སྟོན།

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

ཞབས་ཏོག་ལེན་མིའི་རྩིས་ཐོ་གི་ XOR ལྷག་ལུས་ལུ་བལྟ།

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

པིང་ཚོང་འབྲེལ་འཇམ་སམ་ཅིག་གཏང་:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

ཚོང་འབྲེལ་གཏང་མི་བརྡ་བཀོད་ཀྱིས་ འཐུས་ཀྱི་སྔོན་རྩིས་བཏོན་ཏེ་མིང་རྟགས་བཀོད་ཞིནམ་ལས་ ཚོང་འབྲེལ་བཏང་སྟེ་ལག་བསྟར་མ་འབད་ཚུན་བསྒུགཔ་ཨིན། འཛིན་ཤོག་ནང་དེའི་ `hash` ཡོད། དེ་ལག་ལེན་འཐབ་སྟེ་ཚོང་འབྲེལ་དེ་ལོག་འཚོལ།

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

འཕྲལ་ཁམས་ཀྱི་སྡེབ་ཚན་ཅིག་ལྷག་ ཡང་ན་སྡེབ་ཚན་གྱི་འབྱུང་རྐྱེན་ཐོབ་ནིའི་ཐོ་བཀོད་འབད:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` གིས་ འབྱུང་རྐྱེན་རེ་རེ་ Base64 གིས་ཨེན་ཀོཌི་འབད་ཡོད་པའི་ Norito སྦེ་སྟོནམ་ཨིན། འབྱུང་རྐྱེན་ཚུ་ JSON སྦེ་ལྷག་ནི་ལུ་ [འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་གྱི་འགྲུལ་ལམ](/dz/cookbook/stream-events.md) ལག་ལེན་འཐབ།

### མངའ་ཁོངས་ཅིག་བཟོ་ནི {#create-a-domain}

མངའ་ཁོངས་འདི་གླ་ཁར་ལེན་མི་མིང་ཅིག་ཨིནམ་ལས་ `ledger domain` ལུ་ `register` བརྡ་བཀོད་མེད། Musubi དངུལ་ཁུག་གིས་ལོ་གཅིག་གི་གླ་ཆ་སྔོན་རྩིས་བཏོན་ཏེ་སྤྲོད་ཞིནམ་ལས་ མངའ་ཁོངས་དེ་ཁྱོད་ཀྱི་རྩིས་ཐོའི་མིང་ཐོག་ལུ་ཐོ་བཀོད་འབདཝ་ཨིན།

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` གིས་ མིང་རྟགས་བཀོད་མི་འདི་ `local` ཟེར་བའི་མིང་ཐོག་ལུ་ Musubi གི་སྒེར་གྱི་དངུལ་ཁུག་མཛོད་ནང་འདྲ་བཤུས་རྐྱབ་ཨིན། `--wallet` མེད་པ་ཅིན་ བརྡ་བཀོད་གཉིས་ཆ་ར་གིས་ `default` ཟེར་མི་དངུལ་ཁུག་ལག་ལེན་འཐབ་ཨིན།

ཁྱོད་ཀྱིས་ཧེ་མ་བསྐྱར་ཞིབ་འབད་མི་ JSON དམིགས་དོན་ཡིག་ཆ་ལས་ `iroha` ཞབས་ཏོག་ལེན་མི་གིས་ཡང་ལཱ་དེ་ར་འབད་ཚུགས། [SNS ཐོ་བཀོད་པའི་ API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) ནང་དམིགས་དོན་ཡིག་ཆའི་སྐོར་ལས་བཤད་ཡོད། སྐར་མ་གཅིག་གི་ནང་འཁོད་ལུ་འཆར་གཞི་དེ་ལག་བསྟར་འབད་ ཡང་ན་ལོག་བཟོ།

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

དམིགས་དོན་ཡིག་ཆ་གིས་ གནད་སྡུད་ས་ཁོངས་ཀྱི་ ID དང་ ཇོ་བདག་གི་རྩིས་ཐོ་ཚད་ལྡན་ གླ་ཁར་ལེན་པའི་དུས་ཡུན་དང་ད་ལྟོའི་སྔོན་རྩིས་སྲུང་བའི་ཆ་རྐྱེན་ཚུ་གཏན་འཁེལ་བཟོཝ་ཨིན། ཡོངས་འབྲེལ་གཞན་ཅིག་ལས་སྲུང་བའི་ཆ་རྐྱེན་གྱི་གནས་གོང་ཚུ་ལག་ཐོག་ལས་འདྲ་བཤུས་མ་རྐྱབ།

## 5. བཀོལ་སྤྱོད་པའི་བརྡ་བཀོད་ཚུ {#_5-operator-commands}

མོས་མཐུན་བཀོལ་སྤྱོད་པའི་བརྡ་བཀོད་ཚུ་ལུ་ བདེན་དཔྱད་པ་ཚུ་གིས་ངོས་ལེན་འབད་མི་ལྡེ་མིག་ཅིག་དགོ། དེ་ `client.toml` ནང་མ་བཙུགས། ཇོ་བདག་རྐྱངམ་ཅིག་གིས་འཛུལ་སྤྱོད་འབད་ཚུགས་པའི་ཡིག་སྣོད་དེ་གསལ་ཏོག་ཏོ་སྦེ་སྤྲོད། ཡིག་སྣོད་ལམ་དེ་རྩ་བ་ལས་ཆ་ཚང་འོང་དགོ། བཟོ་བཏོན་འབད་མི་ས་གནས་ཡོངས་འབྲེལ་ནང་དེ་བཟུམ་མའི་ལྡེ་མིག་ཅིག་ཡོད།

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

གྱལ་རིམ་དང་ ལཱ་གི་རྒྱུན་རིམ་ བཙག་འཐུ་དང་ ལམ་ཕྲན་གྱི་སྐྱོན་བརྟག་གྲུབ་འབྲས་ཁུངས་གཏུགས་ས་མེན་མི་ཚུ:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

མོས་མཐུན་གྱི་ལམ་ཕྲན་ཚུ་དང་ དེ་ཚུ་རེ་རེ་ནང་མཐུད་མཚམས་འདིའི་གནས་སྟངས།

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

བདེན་དཔྱད་པའི་བྱ་སྤྱོད་མ་འོས་པའི་སྒྲུབ་བྱེད་ཐོ་བཀོད་འབད་ཡོད་མི།

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

`ops sumeragi params` བཟུམ་གྱི་བཀོལ་སྤྱོད་པའི་བརྡ་བཀོད་ལ་ལུ་ལུ་ `developer` ཡང་ན་ `full` [རྒྱང་འཇལ་གནད་སྡུད་ཀྱི་གསལ་སྡུད](/dz/reference/torii-endpoints.md#telemetry-profiles) ཡོད་པའི་མཐུད་མཚམས་ཅིག་ཡང་དགོ། བཟོ་བཏོན་འབད་མི་ས་གནས་ཡོངས་འབྲེལ་གྱིས་ `extended` ལག་ལེན་འཐབ་ཨིན། བཀོལ་སྤྱོད་པའི་ལྡེ་མིག་མེད་པར་སྡེབ་ཐག་གུ་ཡོད་མི་ཚད་བཟུང་ཚུ་ལྷག་ནི་ལུ་ གཤམ་གསལ་ལག་ལེན་འཐབ།

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. འདི་གི་ཤུལ་ལས་ག་ཅི་འབད་ནི་ཨིན་ན {#_6-where-to-go-next}

- [ལག་ལེན་དཔེ་མཚོན་ཕྱོགས་བསྡུས](/dz/cookbook/)
- [SDK སྦྱོང་ཚན་ཚུ](/dz/guide/tutorials/)
- [Torii མཐུད་ས་ཚུ](/dz/reference/torii-endpoints.md)
- [Iroha གི་བཱའི་ན་རི་ཚུ་ལག་ལེན་འཐབ་ཐངས](/dz/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

བརྡ་བཀོད་ཀྱི་གཞི་བསྟུན་ཆ་ཚང་ Markdown ཡིག་སྣོད་ཅིག་ནང་འབྲི་ནི་ལུ་ གཤམ་གསལ་གཡོག་བཀོལ།

```bash
iroha tools markdown-help > ./iroha-cli.md
```
