---
translation_locale: dz
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Taira ལུ་མཐུད་ནི {#connect-to-taira}

## གྲུབ་འབྲས {#outcome}

Taira ལུ་མཐུད་ཚུགསཔ་ངེས་གཏན་བཟོ་ ས་གནས་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ལས་ཚད་ལྡན་ I105 རྩིས་ཐོའི་ ID བཏོན་ མིང་རྟགས་བཀོད་མི་ལུ་བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་ XOR བཙུགས་ཏེ་ འཐུས་ཀྱི་སྔོན་རྩིས་ཅན་གྱི་བརྟག་དཔྱད་ཚོང་འབྲེལ་གཅིག་ཕུལ། ལག་ལེན་དཔེ་མཚོན་འདི་གིས་ Minamoto ལུ་འབྲི་ནིའི་ཞུ་བ་ནམ་ཡང་མི་གཏང་།

## སྔོན་དགོས {#prerequisites}

- `curl`, `jq`, Python 3.11 ཡན་ཆད་དང་ [Iroha 3 གཞི་བཙུགས་འབད་ནི](/dz/get-started/install-iroha.md) ལས་ཐོབ་མི་ `iroha` དང་ `kagami` བཱའི་ན་རི་ཚུ།
- Taira སྡེབ་ཐག་དང་ ཡོངས་འབྲེལ་གྱི་ ID མཐུད་ས་ རྩིས་ཐོའི་གསལ་སྡུད་དང་བརྟག་དཔྱད་ཡོངས་འབྲེལ་ལུ་ཟུར་བཞག་མི་ལྡེ་མིག་གིས་བཟོ་མི་ `taira.client.toml` ཅིག། [Taira ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་བཟོ་ནི](/dz/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) ལྟར་འབད་དེ་ ཡིག་སྣོད་དང་དེ་གི་ལྡེ་མིག་འབྱུང་ཁུངས་ཀོཌི་ཚད་འཛིན་ནང་མ་བཙུགས།

## རིམ་པ་ཚུ {#steps}

### 1. གཡོག་བཀོལ་དོ་ག་དང་ལཱ་ངོས་ལེན་འབད་ནི་ལུ་གྲ་སྒྲིག་ཨིན་ན་སོ་སོར་ཕྱེ་ནི {#_1-separate-liveness-from-readiness}

`/livez` དང་ `/readyz` གཉིས་ཡི་གུ་རྐྱང་པའི་བརྟག་ཆས་ཨིནམ་དང་ `/status` གིས་ JSON སླར་ལོག་བྱིནམ་ཨིན། གཡོག་བཀོལ་བཞིན་ཡོད་མི་མཐུད་མཚམས་ཀྱིས་ད་ཚུན་མོས་མཐུན་ནང་བཅའ་མར་གཏོགས་མ་ཚུགས་པ་ཅིན་ `/readyz` ལས་ `503` ལོག་བྱིན་མི་དེ་འོས་འབབ་ཅན་ཨིན།

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

ལས་སྦྱོར་གྱིས་ལན་བྱིནམ་ཨིན་ན་མེན་ན་ཐག་བཅད་ནི་ལུ་རྐྱངམ་ཅིག་ `/livez` ལག་ལེན་འཐབ། ཡོངས་འབྲེལ་འགྲུལ་རྒྱུན་ལེན་ནི་ལུ་ `/readyz` ལག་ལེན་འཐབ། དེ་གིས་ `Ready` ཡང་ན་རྒྱུ་མཚན་བཀོད་པའི་བརྗོད་ཚིག་གཅིག་དང་བཅས་པའི་ `503` གི་ལན་བྱིནམ་ཨིན།

### 2. མི་མང་གི་སྐྱོན་བརྟག་གཡོག་བཀོལ་ནི {#_2-run-the-public-diagnostics}

ཞིབ་དཔྱད་འདི་ལྷག་ནི་རྐྱངམ་ཅིག་ཨིནམ་དང་མིང་རྟགས་བཀོད་མིའི་རིམ་སྒྲིག་ནང་ལེན་མི་འབད:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

སྐྱོན་བརྟག་ལག་ཆས་ཀྱིས་ DNS དང་ TLS དང་སྡེབ་ཐག་ཡང་ན་མཐུད་ས་ལུ་འཐུས་ཤོར་ཚབས་ཆེན་ཡོདཔ་སྙན་ཞུ་འབད་བ་ཅིན་ འཕྲོ་མཐུད་དེ་འབྲི་ལཱ་མ་འབད། མི་མང་གི་གྱལ་རིམ་གང་མི་འདི་གནས་སྐབས་ཅིག་ཨིནམ་ལས་ བསྒུགས་ཏེ་ཚད་མཚམས་ཅན་གྱི་སྲིད་བྱུས་ལྟར་ལོག་འབད་རྩོལ་བསྐྱེད།

### 3. གསང་བ་ག་ནི་ཡང་མ་སྟོན་པར་ Taira རྩིས་ཐོའི་ ID བཏོན་ནི {#_3-derive-the-taira-account-id-without-printing-a-secret}

རིམ་སྒྲིག་ནང་ལས་མི་མང་ལྡེ་མིག་རྐྱངམ་ཅིག་ལྷག་སྟེ་ Taira I105 གསལ་སྡུད་ཐོག་ལས་ཨེན་ཀོཌི་འབད། རྩིས་ཐོའི་ ID ནང་མངའ་ཁོངས་མི་ཚུད།

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

ཕྱིར་འདོན་འདི་མངའ་ཁོངས་མེད་པའི་ཚད་ལྡན་ I105 ཁ་བྱང་ཅིག་ཨིན། `wallet@payments.universal` བཟུམ་གྱི་མིང་ཚུ་མིང་གཞན་ཨིནམ་ལས་ རྩིས་ཐོའི་རྣམ་པ་དམ་དམ་སྦེ་ཞིབ་དཔྱད་འབད་མི་ས་སྒོ་ཚུ་ནང་མ་སྤྱོད་པའི་ཧེ་མ་ མིང་གཞན་དེ་ཚུ་ལས་རྩིས་ཐོ་ངོས་འཛིན་འབད་དགོ།

### 4. བརྟག་དཔྱད་ཡོངས་འབྲེལ་གྱི་ XOR ཞུ་ལེན་འབད་ནི {#_4-claim-testnet-xor}

Taira གིས་འཐུས་ XOR (`xor#universal`) ནང་ལེནམ་ཨིན། ཊོ་ཀེན་བཀྲམ་སའི་སྲིད་བྱུས་ལྷག་ མིང་རྟགས་ཅན་གྱི་ཐོབ་བརྗོད་གྲ་སྒྲིག་འབད་དེ་ཕུལ། ཊོ་ཀེན་བཀྲམ་ས་གིས་ཁྱོད་ཀྱི་རྩིས་ཐོ་མེད་པ་ཅིན་བཟོ་བྱིནམ་དང་ ཐོབ་བརྗོད་ཀྱི་འཐུས་ཚུ་སྤྲོདཔ་ཨིན།

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy > taira-faucet-policy.json
jq '{authority, authority_public_key, asset_definition_id, amount}' \
  taira-faucet-policy.json

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id taira-faucet-policy.json)" \
  --amount "$(jq -er .amount taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

`prepare` གིས་ཊོ་ཀེན་བཀྲམ་སའི་ལཱ་གི་བདེན་ཁུངས་ལུ་དགོ་པའི་རྩིས་ཀྱི་དྲི་བ་བཀྲོལ་ཏེ་ མིང་རྟགས་ཅན་གྱི་ཐོབ་བརྗོད་སྣོད་ཐོ་གསརཔ་ཅིག་ནང་ཉར་བཞགཔ་ཨིན། `submit` གིས་དེ་བཏང་སྟེ་གྲུབ་འབྲས་ལུ་བསྒུགཔ་ཨིན། དེ་ལས་ལྷག་ལུས་ལྷག།

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` གི་ཤུལ་ལས་ `musubi wallet fund` གཡོག་བཀོལ་བ་ཅིན་ Musubi གིས་འཛིན་སྐྱོང་འཐབ་མི་ལྡེ་མིག་ཅིག་གིས་བརྡ་བཀོད་གཉིས་ནང་ལཱ་དེ་ར་འབདཝ་ཨིན།

## བདེན་དཔྱད་འབད་ནི {#verify}

དྲན་ཐོའི་བཀོད་རྒྱ་ཅིག་ཕུལ་ JSON འཛིན་ཤོག་ཉར་བཞག་སྟེ་ Applied མཐའ་བཅད་ཚུན་བསྒུག། ཁྱོད་ཀྱིས་མིང་རྟགས་བཀོད་མི་ནང་ `--fee-payer authority` གསལ་ཏོག་ཏོ་སྦེ་གདམ་མི་དེ་ཚུདཔ་དང་ CLI གིས་མིང་རྟགས་མ་བཀོད་པའི་ཧེ་མ་འཐུས་ཀྱི་སྔོན་རྩིས་ཏག་ཏག་ལེནམ་ཨིན། `--no-wait` མ་བཙུགས་པ་ཅིན་ཕུལ་སྐབས་ངེས་གཏན་མ་བཟོ་ཚུན་བསྒུགཔ་ཨིན། གནས་ཚད་དངོས་སུ་ལྷག་མི་དེ་གིས་ལཱ་གི་རྒྱུན་རིམ་གྱི་མཐའ་བཅད་ཡོད་པའི་གནས་སྟངས་ལུ་བདེན་ཁུངས་བཀལཝ་ཨིན།

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-connect' \
  > taira-connect-submission.json

jq '{hash, fee_quote}' taira-connect-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-connect-submission.json)"

iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000
```

ཚོང་འབྲེལ་མཇུག་གི་གནས་སྟངས་ `Applied` ལུ་ལྷོད་ཞིནམ་ལས་རྐྱངམ་ཅིག་བརྡ་བཀོད་མཇུག་མམ་དེ་མཐར་འཁྱོལཝ་ཨིན། ཧེཤ་དེ་བརྟག་དཔྱད་སྒྲུབ་བྱེད་ནང་ཉར་བཞག། དེ་དང་གཅིག་ཁར་སྒེར་གྱི་ལྡེ་མིག་ཡང་ན་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་ཆ་ཚང་ནམ་ཡང་མ་བཞག།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- `/livez` དང་ `/status` གིས་ལཱ་འབད་རུང་ `/readyz` ལས་ `503` ལོག་འོང་སྲིད། མཐུད་མཚམས་ལུ་བསྒུག། ལྡེ་མིག་ལོག་བཟོ་རུང་དེ་གི་གྲ་སྒྲིག་གནས་སྟངས་མི་འགྱུར།
- ཊོ་ཀེན་བཀྲམ་སའི་ `404` ཟེར་མི་འདི་བཀྲམ་སྤེལ་དེ་ནང་ཊོ་ཀེན་བཀྲམ་ས་མེདཔ་ཨིན། `502` ཡང་ན་དུས་ཚོད་ཚང་ནི་དེ་མི་མང་ཞབས་ཏོག་འཐུས་ཤོར་ཨིནམ་ལས་ཤུལ་ལས་ལོག་འབད་རྩོལ་བསྐྱེད། `submit` བར་ན་ཆད་སོང་པ་ཅིན་ཐོབ་བརྗོད་གཞན་ཅིག་གྲ་སྒྲིག་མ་འབད་བའི་ཧེ་མ་ `taira account faucet resume --journal ./taira-faucet-journal` གཡོག་བཀོལ།
- ཡོངས་འབྲེལ་གྱི་ ID འཛོལ་བ་འཐོན་མི་འདི་ Taira ལོག་འགོ་ཐོག་གནས་སྟངས་ལུ་བཀོད་ཡོདཔ་ཡང་ན་རིམ་སྒྲིག་དེ་ཡོངས་འབྲེལ་གཞན་ལུ་ཨིནམ་ལས་ཨིན། `network_id` དེ་བཀོལ་སྤྱོད་པ་གིས་དཔར་བསྐྲུན་འབད་མི་གནས་གོང་དང་ག་བསྡུར་རྐྱབ།
- I105 སྔོན་རྟགས་ཀྱི་འཛོལ་བ་ཐོན་མི་འདི་མི་མང་ལྡེ་མིག་དེ་གསལ་སྡུད་མ་མཐུན་མི་ཅིག་སྤྱད་དེ་ཨེན་ཀོཌི་འབད་ཡོདཔ་ཨིན། `iroha tools address convert --profile taira` ལོག་གཡོག་བཀོལ།
- འཐུས་ཀྱི་སྔོན་རྩིས་ངོས་ལེན་མ་འབད་མི་དེ་ མང་ཤོས་ཅིག་འགན་འཁུར་མི་རྩིས་ཐོ་ལུ་ XOR མེདཔ་ཡང་ན་འཐུས་སྤྲོད་མི་གསལ་ཏོག་ཏོ་སྦེ་མ་གདམ་པར་ཨིན།
- བརྟག་དཔྱད་འདི་མཐར་འཁྱོལ་རུང་ཐོ་བཀོད་དང་གསར་བཏོན་འབད་ནི་ཡང་ན་མིང་གི་ས་ཁོངས་འཛིན་སྐྱོང་འཐབ་ནི་ངོས་ལེན་མི་འབད་སྲིད། བྱ་བ་དེ་ཚུ་ལུ་གཡོག་བཀོལ་མ་ལག་གི་གནང་བ་སོ་སོ་དགོ། Taira འཛུལ་སྤྱོད་གནང་བ་མ་སྤྲོད་པ་ཅིན་བཟོ་ཡོད་མི་ས་གནས་ཡོངས་འབྲེལ་གུ་དེ་ཚུ་སྦྱང་བ་འབད།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Taira CLI སྐྱོན་བརྟག་དང་ཊོ་ཀེན་བཀྲམ་སའི་འབྱུང་ཁུངས་ཀོཌི](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་འཐུས་ཁ་གསལ་སྦེ་གདམ་ནི་དང་ CLI ལས་ཕུལ་ནིའི་འབྱུང་ཁུངས་ཀོཌི](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Taira རྩིས་ཐོ་དང་བརྟག་དཔྱད་དངུལ་བཀྲམ་སའི་ལམ་སྟོན](/dz/get-started/sora-nexus-dataspaces.md)
- [ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག](/dz/guide/configure/client-configuration.md)
- [ཚོང་འབྲེལ་ཚུ](/dz/blockchain/transactions.md)
