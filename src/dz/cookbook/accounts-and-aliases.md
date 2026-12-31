---
translation_locale: dz
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: gpt-6.3-astra+human-reviewed+claude-opus-5-5+reviewed-supplemental-naming-link
---

# རྩིས་ཐོ་དང་མིང་གཞན {#accounts-and-aliases}

## གྲུབ་འབྲས {#outcome}

མངའ་ཁོངས་མེད་པའི་ཚད་ལྡན་ I105 རྩིས་ཐོའི་ ID དང་ `treasury@payments.universal` བཟུམ་གྱི་ལོགས་སུ་སྦྲེལ་ཡོད་མི་མི་གིས་ལྷག་བཏུབ་པའི་མིང་གཞན་ཚུ་ཉེན་སྲུང་ཐོག་ལས་ལག་ལེན་འཐབ། ཁྱོད་ཀྱིས་ Taira རྩིས་ཐོ་ཚུ་བལྟ་ རང་གི་ཚད་ལྡན་ ID བཏོན་ནི་དང་མིང་གཞན་ལས་རྩིས་ཐོ་འཚོལ་ནི་ཨིན། ས་གནས་ཡོངས་འབྲེལ་གུ་རྩིས་ཐོ་གཉིས་པ་ཅིག་ཐོ་བཀོད་འབད་དེ་ རང་གི་རྩིས་ཐོ་ལུ་མིང་གཞན་ཅིག་ཡང་བཏགས་ནི་ཨིན།

## སྔོན་དགོས {#prerequisites}

- `curl` དང་ `jq` དང་ Python 3.11 ཡང་ན་དེ་ལས་གསར་པའི་ཐོན་རིམ་ དེ་ལས་ད་ལྟོའི་ `iroha` CLI།
- རང་གི་རྩིས་ཐོ་ཞིབ་དཔྱད་འབདཝ་ད་ [Taira ལུ་མཐུད་ནི](./connect-to-taira.md) ལས་ཐོབ་མི་ `taira.client.toml` ཅིག།
- རྩིས་ཐོ་བྱེ་བྲག་ཅིག་གི་གནད་སྡུད་ལྷག་ཚུགས་པའི་རེ་བ་མ་བསྐྱེད་པའི་ཧེ་མ་ Taira གི་ཊོ་ཀེན་བཀྲམ་ས་ཡང་ན་ཡོངས་འབྲེལ་གྱི་གཞུང་སྐྱོང་འོག་གི་གསར་འཛུལ་ལམ་ལས་གྲ་སྒྲིག་འབད་མི་རྩིས་ཐོ་ཅིག།
- འབྲི་ནིའི་རིམ་པ་ཚུ་ལུ་ [Iroha འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལས་ཐོབ་མི་ས་གནས་ཡོངས་འབྲེལ་དང་ `kagami` དང་ `musubi` བཱའི་ན་རི་ཚུ།

## རིམ་པ་ཚུ {#steps}

### 1. Taira གུ་ཚད་ལྡན་རྩིས་ཐོ་ཚུ་ཞིབ་དཔྱད་འབད་ནི {#_1-inspect-canonical-accounts-on-taira}

མི་མང་རྩིས་ཐོའི་ཐོ་གིས་ཨ་རྟག་ར་ཚད་ལྡན་ I105 ID སླར་ལོག་བྱིནམ་ཨིན། མིང་གཞན་ཚུ་གདམ་ཁ་ཅན་ཨིན། `select` ཐོག་ལས་དེ་ཚུ་ཞུ།

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id` ལས་ཐོབ་མི་ ID དེ་དམ་དྲགས་སྦེ་ཞིབ་དཔྱད་འབད་མི་རྩིས་ཐོའི་ས་སྒོ་ཚུ་ལུ་ཆ་གནས་ཡོད། དེ་གི་མཇུག་ལུ་མངའ་ཁོངས་མ་བཙུགས། མིང་གཞན་དེ་ལག་ལེན་པ་གིས་འཚོལ་ནིའི་ལྡེ་མིག་ཨིན། ཚད་ལྡན་ངོ་རྟགས་གཞན་ཅིག་མེན།

### 2. རང་གི་ Taira I105 ID བཏོན་ཏེ་ཚད་ལྡན་བཟོ་ནི {#_2-derive-and-normalize-your-taira-i105-id}

ས་གནས་ཀྱི་རིམ་སྒྲིག་ལས་མི་མང་ལྡེ་མིག་རྐྱངམ་ཅིག་ལྷག། མི་མང་ལྡེ་མིག་གཅིག་རང་ཨིན་རུང་མི་མང་ཡོངས་འབྲེལ་གྱི་གསལ་སྡུད་སོ་སོར་ཨེན་ཀོཌི་འབད་ཐངས་མ་འདྲཝ་ལས་ `taira` གསལ་ཏོག་ཏོ་སྦེ་གདམ་ཁ་རྐྱབ།

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

ཚད་ལྡན་བཟོ་མི་གནས་གོང་དེ་ `TAIRA_ACCOUNT_ID` དང་གཅིག་པ་འོང་དགོ། ID དེ་མི་མང་ལྡེ་མིག་གི་བསྡམས་གནས་གོང་ཨིན། དེ་གིས་རྩིས་ཐོ་ངོས་འཛིན་འབད་རུང་ལྡེ་མིག་ཕྱིར་མི་སྟོན།

### 3. རྩིས་ཐོ་དང་དེའི་རྒྱུ་དངོས་ཚུ་ལྷག་ནི {#_3-read-the-account-and-its-assets}

རྩིས་ཐོ་གྲ་སྒྲིག་འབད་ཞིནམ་ལས་དེ་ལུ་ཐད་ཀར་འདྲི་དཔྱད་འབད་དེ་ གྱངས་ཁ་ལུ་ཚད་བཟོ་ཡོད་པའི་རྒྱུ་དངོས་ཐོ་ཡིག་ཤོག་ལེབ་གཅིག་བཏོན། I105 གནས་གོང་དེ་ལམ་ནང་མ་སྤྱོད་པའི་ཧེ་མ་ URL གྱི་སྒྲིག་ལུགས་ལྟར་ཨེན་ཀོཌི་འབད།

```bash
iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

ENCODED_ACCOUNT_ID="$(
  python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' \
    "$TAIRA_ACCOUNT_ID"
)"

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/accounts/$ENCODED_ACCOUNT_ID/assets?limit=10" \
  | jq '{items, next_cursor}'
```

ཤོག་ལེབ་མཇུག་མམ་ནང་ `next_cursor` དེ་ `null` ཨིན། དེ་མེན་པ་ཅིན་དེ་ `cursor` སྦེ་ལོག་སྤྲོད།

### 4. རྩིས་ཐོ་ལུ་སྦྲེལ་མི་མིང་གཞན་ཚུ་འཚོལ་ནི {#_4-look-up-aliases-bound-to-the-account}

ཕྱིར་ལོག་ཐབས་ཤེས་འདི་གིས་ ཚད་ལྡན་རྩིས་ཐོ་ཨའི་ཌི་གཅིག་ངེས་བདེན་ངོས་ལེན་འབདཝ་ཨིན། མི་མང་གནད་སྡུད་ས་སྟོང་གྲལ་ཐིག་ཚུ་ ཞུ་བ་-མིང་རྟགས་མགོ་ཡིག་ཚུ་མེད་པར་ལྷག་ཚུགས། བཀག་ཆ་འབད་ཡོད་པའི་གནད་སྡུད་ས་སྒོ་ཚུ་ལུ་ དབང་སྤྲོད་ཡོད་པའི་མིང་རྟགས་བཀོད་ཡོད་པའི་ཞུ་བ་དགོཔ་ཨིན།

```bash
jq -nc --arg account_id "$TAIRA_ACCOUNT_ID" \
  '{account_id: $account_id}' > alias-by-account.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  --data-binary @alias-by-account.json \
  https://taira.sora.org/v1/aliases/by-account \
  | tee alias-bindings.json \
  | jq '{account_id, total, items}'
```

རྩིས་ཐོ་ཅིག་ལུ་མིང་གཞན་ངེས་པར་དུ་མི་དགོཝ་ལས་ `total: 0` འདི་ནུས་ལྡན་ཨིན། སྦྲེལ་བ་ཡོད་པ་ཅིན་ ཁ་གསལ་ཆ་ཚང་ཚུད་མི་མིང་གཞན་དེ་རང་ལས་རྩིས་ཐོ་ངོས་འཛིན་འབད་དེ་ ལོག་ཐོབ་མི་རྩིས་ཐོའི་ ID ག་བསྡུར་རྐྱབ:

```bash
ALIAS_WAS_RESOLVED=false
if TAIRA_ALIAS="$(jq -er '.items[0].alias' alias-bindings.json)"; then
  jq -nc --arg alias "$TAIRA_ALIAS" \
    '{alias: $alias}' > alias-resolve.json

  curl -fsS -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @alias-resolve.json \
    https://taira.sora.org/v1/aliases/resolve \
    | tee alias-resolution.json \
    | jq '{alias, account_id, source}'
  ALIAS_WAS_RESOLVED=true
else
  printf '%s\n' 'No visible alias is bound to this account.'
fi
```

### 5. ས་གནས་ཡོངས་འབྲེལ་གུ་རྩིས་ཐོ་ཐོ་བཀོད་འབད་ནི {#_5-register-an-account-on-a-local-network}

Kagami གིས་ལྡེ་མིག་གསརཔ་དང་བཅས་པའི་ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་བཟོ་ཚུགས། འདི་གིས་ `alice` ལུ་ `./localnet/clients/alice.toml` ནང་རིམ་སྒྲིག་ཅིག་བཟོཝ་ཨིན། ཕྱིར་འདོན་སྣོད་ཐོ་གསརཔ་ཡང་ན་སྟོངམ་འོང་དགོཔ་ལས་ ཤུལ་ལས་རིམ་སྒྲིག་ཁ་སྐོང་བཟོཝ་ད་ `--out-dir` གཞན་ཅིག་ལག་ལེན་འཐབ།

```bash
kagami advanced client-configs \
  --base-config ./localnet/client.toml --names alice

ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/clients/alice.toml)"
ALICE="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config ./localnet/client.toml \
  --machine \
  --fee-payer authority \
  account register --id "$ALICE"

iroha --config ./localnet/client.toml account get --id "$ALICE"
```

`753` དེ་བཟོ་ཡོད་མི་ས་གནས་ཡོངས་འབྲེལ་གྱི་ཁ་བྱང་སྔོན་རྟགས་ཨིན། སྒེར་གྱི་ལྡེ་མིག་བཀོ་བཏང་མི་ ID ཐོ་བཀོད་འབད་བ་ཅིན་ལག་ལེན་འཐབ་མ་བཏུབ་པའི་རྩིས་ཐོ་ཅིག་བཟོཝ་ལས་ `alice.toml` དེ་རང་གི་ས་གནས་ལྡེ་མིག་གཞན་ཚུ་དང་གཅིག་ཁར་བཞག།

### 6. ས་གནས་ཡོངས་འབྲེལ་གུ་མིང་གཞན་སྦྲེལ་ནི {#_6-bind-an-alias-on-a-local-network}

མིང་གཞན་དེ་མངའ་ཁོངས་བཟུམ་སྦེ་གླ་ཁར་ལེན་པའི་མིང་ཅིག་ཨིན། དེ་བཞག་ནི་ལུ་ཧེ་མ་མངའ་ཁོངས་ཅིག་ལེན།

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

དེ་ལས་ཞབས་ཏོག་ལེན་མིའི་རྩིས་ཐོ་ལུ་མིང་གཞན་ `treasury@docs.universal` གི་ཁ་གསལ་བཀོད། སྔོན་རྩིས་སྲུང་ཐབས་ཀྱིས་གླ་ཆའི་ཚད་མཐོ་ཤོས་བཀོད་དེ་ཁྱོད་ཀྱིས་ངོས་ལེན་འབད་མི་གོང་ཚད་སྲིད་བྱུས་ཀྱི་མིང་སྟོནམ་ཨིན།

```bash
OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)"
OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

curl -fsS -H 'Accept: application/json' \
  http://127.0.0.1:8080/v1/sns/policies/4097 > alias-policy.json

jq --arg owner "$OWNER" \
  --argjson until "$(( ($(date +%s) + 600) * 1000 ))" '{
    schema_version: 1,
    intents: [{
      intent: {kind: "account_alias", intent: {
        alias: {
          canonical_name: {
            label: "treasury", domain: "docs", dataspace: "universal"
          },
          dataspace_id: 0
        },
        target_account: $owner,
        provision: {kind: "existing", value: null},
        role: {kind: "primary", value: null}
      }},
      acquisition: {term_years: 1, pricing_class_hint: null},
      quote_guard: {
        expected_policy_version: .policy_version,
        expected_payment_asset: .payment_asset_id,
        max_amount: "1",
        valid_until_ms: $until
      }
    }]
  }' alias-policy.json > alias.intent.json
```

`4097` དེ་རྩིས་ཐོའི་མིང་གཞན་གྱི་གོང་ཚད་སྲིད་བྱུས་ཀྱི་ ID ཨིན། བསྒྱུར་བཅོས་ཀྱི་འཆར་གཞི་བརྩམས་ སྔོན་རྩིས་ཀྱི་གླ་ཆ་བལྟ་སྟེ་སྐར་མ་གཅིག་གི་ནང་འཁོད་ལུ་འཆར་གཞི་ལག་བསྟར་འབད།

```bash
iroha --config ./localnet/client.toml app alias setup plan \
  --intent-file ./alias.intent.json --plan-file ./alias.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./alias.plan.json

curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"alias":"treasury@docs.universal"}' \
  http://127.0.0.1:8080/v1/aliases/resolve | jq '{alias, account_id}'
```

མིང་གཞན་ལས་འཚོལ་ཐོབ་མི་ `account_id` དེ་ `OWNER` གི་གནས་གོང་ཨིན།

::: warning གནང་བའི་ཁྱབ་ཁོངས

Taira གི་ཊོ་ཀེན་བཀྲམ་ས་གིས་ཞུ་མིའི་རྩིས་ཐོ་བཟོ་བྱིན་ཚུགས་རུང་ དེ་གིས་སྤྱིར་བཏང་རྩིས་ཐོ་ཐོ་བཀོད་ཡང་ན་མིང་གཞན་འཛིན་སྐྱོང་འཐབ་ནིའི་དབང་ཆ་མི་སྤྲོད། རྩིས་ཐོ་གཞན་ཅིག་ཐོ་བཀོད་འབད་ནི་ལུ་ `CanRegisterAccount` དགོ་སྲིད། མིང་གཞན་ལུ་ཤུགས་ལྡན་གྱི་གླ་ཁའི་གན་རྒྱ་དང་དེ་གི་མངའ་ཁོངས་ཡང་ན་གནད་སྡུད་ས་ཁོངས་ལུ་དབང་ཆ་ཡང་དགོ།

:::

## བདེན་དཔྱད་འབད་ནི {#verify}

རིམ་སྒྲིག་ནང་གི་མི་མང་ལྡེ་མིག་དང་ I105 ཨེན་ཀོཌི་འབད་མི་ མིང་གཞན་གྱི་སྦྲེལ་བ་གསུམ་ཆ་ར་ལས་ཚད་ལྡན་རྩིས་ཐོའི་ ID གཅིག་རང་ཐོབ་ཨིནམ་སྒྲུབ་སྟོན:

```bash
NORMALIZED_ACCOUNT_ID="$(
  printf '%s\n' "$TAIRA_ACCOUNT_ID" \
    | iroha tools address normalize --profile taira
)"
test "$NORMALIZED_ACCOUNT_ID" = "$TAIRA_ACCOUNT_ID"

if test "${ALIAS_WAS_RESOLVED:-false}" = true; then
  test "$(jq -r '.account_id' alias-resolution.json)" = "$TAIRA_ACCOUNT_ID"
fi
```

ཚད་ལྡན་རྩིས་ཐོའི་ ID གསོག་འཇོག་འབད། མིང་རྟགས་དང་གནང་བ་ ཚོང་འབྲེལ་བཀོད་རྒྱ་ཚུ་ལུ་ཚད་ལྡན་ ID ལག་ལེན་འཐབ། གློག་རིམ་གྱི་མཚམས་ལུ་མིང་གཞན་ལས་རྩིས་ཐོ་ངོས་འཛིན་འབད། བྱ་བ་དེ་ལུ་སྤྱད་མི་ཚད་ལྡན་རྩིས་ཐོའི་ ID ཉར་བཞག།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- དབྱེ་དཔྱད་ཡང་ན་སྔོན་རྟགས་ཀྱི་འཛོལ་བ་ཐོན་པ་ཅིན་ སྤྱིར་བཏང་ལུ་ཁ་བྱང་དེ་ཡོངས་འབྲེལ་གསལ་སྡུད་གཞན་ཅིག་གི་དོན་ལུ་ཨེན་ཀོཌི་འབད་ཡོདཔ་ཨིན། `--profile taira` སྤྱད་དེ་ཚད་ལྡན་བཟོ་ཞིནམ་ལས་མ་མཐུན་མི་ཚུ་ངོས་ལེན་མ་འབད།
- རྩིས་ཐོའི་ `404` ཟེར་མི་འདི་རྩིས་ཐོ་ད་ཚུན་མེདཔ་ཨིན། འབྲི་ནིའི་ཞུ་བ་མ་གཏང་བའི་ཧེ་མ་ཊོ་ཀེན་བཀྲམ་ས་ལས་ཞུ་ལེན་འབད་ཚར་དགོ།
- རྩིས་ཐོ་ལས་ཕྱིར་ལོག་མིང་གཞན་འཚོལ་མི་ལས་ `total: 0` ཐོབ་མི་འདི་ མཐོང་ཚུགས་པའི་མིང་གཞན་ག་ནི་ཡང་སྦྲེལ་ཏེ་མེདཔ་ཨིན། རྩིས་ཐོ་འཚོལ་ནི་མཐར་མ་འཁྱོལཝ་མེན།
- `401` ཡང་ན་ `403` མིང་གཞན་འགྲུལ་ལམ་ལས་ བཀག་ཆ་འབད་ཡོད་པའི་ གནད་སྡུད་ས་སྟོང་ ཡང་ན་ ཏག་ཏག་ཐབས་ཤེས་གནང་བ་ལངམ་སྦེ་མེདཔ་སྦེ་སྟོནམ་ཨིན། རྒྱ་ཆེ་བའི་སྔོན་སྒྲིག་འཚོལ་ཞིབ་འདི་ ཕོལབེཀ་སྦེ་ལག་ལེན་མ་འཐབ།
- ཚད་ལྡན་ I105 ID དགོ་ས་ག་ར་ལུ་མི་གིས་ལྷག་བཏུབ་པའི་ `name@domain.dataspace` གནས་གོང་ངོས་ལེན་འབདཝ་མེན། ཧེ་མ་དེ་ལས་རྩིས་ཐོ་ངོས་འཛིན་འབད།
- ས་གནས་ལུ་རྩིས་ཐོ་ཐོ་བཀོད་འབད་ཚུགས་རུང་ Taira གིས་ངོས་ལེན་མ་འབད་བ་ཅིན་ ཁྱད་པར་འདི་དབང་ཆ་སྤྲོད་ཐངས་ལུ་ཡོད། `CanRegisterAccount` ལེན། ཞིབ་དཔྱད་ལས་གཡོལ་ནི་ལུ་རྩིས་ཐོའི་ ID མ་སོར།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་བཞག་མི་ཀོ་མིཊི་ནང་གི་ཚད་ལྡན་རྩིས་ཐོའི་ཁ་བྱང་ལག་བསྟར་ཀོཌི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- གཏན་སྦྱར་ཡོད་པའི་ Git commit ནང་གི་ [རྩིས་ཐོའི་མཐའ་མཇུག་ས་ཚིགས་ཀྱི་ Torii མགྱོགས་དཔྱད་ཚུ་](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) དང་ [མིང་གཞན་ལམ་གྱི་ བརྟག་དཔྱད་ཚུ་](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [རྩིས་ཐོ](/dz/blockchain/accounts.md)
- [གནད་སྡུད་དཔེ་གཞིའི་མིང་གཞན་ཚུ](/dz/blockchain/data-model.md#aliases)
- [མིང་བཏགས་ཐངས་ཀྱི་ལམ་ལུགས](/dz/reference/naming.md)
- [གནང་བའི་ཊོ་ཀེན](/dz/reference/permissions.md)
