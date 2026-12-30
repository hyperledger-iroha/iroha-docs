---
translation_locale: my
translation_source: /cookbook/accounts-and-aliases.md
translation_source_hash: cb08d5d300af9c9335687282b6334ffc94bd6eff0722613d9a596a73f7b01101
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# အကောင့်များနှင့် အမည်ပွားများ {#accounts-and-aliases}

## ရရှိမည့်ရလဒ် {#outcome}

ဒိုမိန်းမပါသော စံ I105 အကောင့် ID များနှင့် `treasury@payments.universal` ကဲ့သို့ သီးခြားချိတ်ထားသည့် လူဖတ်လွယ်သော အမည်ပွားများကို လုံခြုံစွာ သုံးပါ။ Taira အကောင့်များကို စစ်ဆေးပြီး ကိုယ်ပိုင် စံ ID ကို တွက်ထုတ်ကာ အမည်ပွားများက ညွှန်းသည့် အကောင့်များကို ရှာဖွေရမည်။ စက်တွင်းကွန်ရက်တွင် ဒုတိယအကောင့်တစ်ခုကိုလည်း မှတ်ပုံတင်ပြီး မိမိအကောင့်ကို အမည်ပွား ပေးရမည်။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- `curl`၊ `jq`၊ Python 3.11 သို့မဟုတ် နောက်ပိုင်းဗားရှင်းနှင့် လက်ရှိ `iroha` CLI။
- မိမိအကောင့်ကို စစ်ဆေးသည့်အခါ [Taira သို့ ချိတ်ဆက်ခြင်း](./connect-to-taira.md) မှ `taira.client.toml` ဖိုင်။
- အကောင့်တစ်ခုနှင့် သက်ဆိုင်သည့် ဒေတာကို အောင်မြင်စွာ ဖတ်နိုင်ရန် Taira စမ်းသပ်တိုကင် ထုတ်ပေးသည့်စနစ်မှဖြစ်စေ၊ ကွန်ရက်၏ အုပ်ချုပ်မှုစည်းမျဉ်းအရ အဖွဲ့ဝင်သစ် လက်ခံသည့် လမ်းကြောင်းမှဖြစ်စေ ကြိုတင်ဖွင့်ထားသည့် အကောင့်တစ်ခု။
- ဒေတာရေးသွင်းသည့် အဆင့်များအတွက် [Iroha စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md) မှ စက်တွင်းကွန်ရက်နှင့် `kagami`၊ `musubi` ဘိုင်နရီများ။

## အဆင့်များ {#steps}

### 1. Taira ရှိ စံအကောင့်များကို စစ်ဆေးခြင်း {#_1-inspect-canonical-accounts-on-taira}

အများဖတ်နိုင်သည့် အကောင့်စာရင်းက စံအဖြစ် သတ်မှတ်ထားသော I105 ID များကို အမြဲပြန်ပေးသည်။ အမည်ပွားများ ပါရန် မလိုအပ်ပါ။ ရယူလိုလျှင် `select` ဖြင့် တောင်းပါ။

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/accounts?select=id,aliases&limit=5' \
  | jq -r '.items[]
    | [.id, (first(.aliases[]? | select(.is_primary) | .alias) // "-")]
    | @tsv'
```

`.id` မှရသည့် ID ကို ပုံစံအတိအကျ စစ်ဆေးသည့် အကောင့်အကွက်များတွင် သုံးနိုင်သည်။ နောက်တွင် ဒိုမိန်း မထည့်ပါနှင့်။ အမည်ပွားသည် အသုံးပြုသူက ရှာဖွေရန် သုံးသည့်ကီးဖြစ်ပြီး အခြားစံအမှတ်အသားတစ်ခု မဟုတ်ပါ။

### 2. သင်၏ Taira I105 ID ကို တွက်ယူပြီး စံပုံစံသို့ ပြောင်းခြင်း {#_2-derive-and-normalize-your-taira-i105-id}

စက်တွင်း ပြင်ဆင်သတ်မှတ်ချက်မှ အများသုံးကီးကိုသာ ဖတ်ပါ။ အများသုံးကီး တစ်ခုတည်းကိုပင် အများသုံးကွန်ရက် ပရိုဖိုင်အလိုက် ကုဒ်သွင်းပုံ ကွဲပြားသဖြင့် `taira` ကို အတိအလင်း ရွေးပါ။

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"

printf '%s\n' "$TAIRA_ACCOUNT_ID" \
  | iroha tools address normalize --profile taira
```

စံပုံစံသို့ ပြောင်းပြီးသော တန်ဖိုးသည် `TAIRA_ACCOUNT_ID` နှင့် ထပ်တူဖြစ်သင့်သည်။ ID သည် အများသုံးကီး၏ ချည်နှောင်တန်ဖိုးဖြစ်သဖြင့် ကီးကို မဖော်ပြဘဲ အကောင့်ကို ခွဲခြားသတ်မှတ်ပေးသည်။

### 3. အကောင့်နှင့် ၎င်း၏ ပိုင်ဆိုင်မှုများကို ဖတ်ခြင်း {#_3-read-the-account-and-its-assets}

အကောင့်ဖွင့်ပြီးနောက် ထိုအကောင့်၏ ဒေတာကို တိုက်ရိုက်တောင်းဖတ်ပြီး အရေအတွက် ကန့်သတ်ထားသည့် ပိုင်ဆိုင်မှုစာရင်း တစ်မျက်နှာကို ဖော်ပြပါ။ လမ်းကြောင်းတွင် မသုံးမီ I105 တန်ဖိုးကို URL ပုံစံဖြင့် ကုဒ်သွင်းပါ။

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

နောက်ဆုံးစာမျက်နှာတွင် `next_cursor` သည် `null` ဖြစ်သည်။ ထိုသို့မဟုတ်လျှင် `cursor` အဖြစ် ပြန်ထည့်ပေးပါ။

### 4. အကောင့်နှင့် ချိတ်ထားသည့် အမည်ပွားများ ရှာဖွေခြင်း {#_4-look-up-aliases-bound-to-the-account}

Reverse Resolver သည် ပရိုတိုကောတစ်ခုတည်းသော စံစံညွှန်းစာရင်း ID ကိုလက်ခံသည်။ အများပြည်သူ ဒေတာစေးတန်းများကို request-signature ခေါင်းစဉ်များမပါဘဲဖတ်ရှုနိုင်ပါသည်။ ကန့်သတ်ထားသောဒေတာစေးများသည် ခွင့်ပြုချက်ဖြင့် လက်မှတ်ထိုးထားသောတောင်းဆိုမှုလိုအပ်သည်။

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

အကောင့်တစ်ခုတွင် အမည်ပွား မရှိလည်းရသဖြင့် `total: 0` သည် မှန်ကန်သော ရလဒ်ဖြစ်သည်။ ချိတ်ထားသည်ဆိုလျှင် အမည်ပွားအပြည့်အစုံကို အတိအကျသုံး၍ ရှာပြီး ပြန်ရလာသည့် အကောင့် ID ကို နှိုင်းယှဉ်ပါ။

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

### 5. စက်တွင်းကွန်ရက်တွင် အကောင့်မှတ်ပုံတင်ခြင်း {#_5-register-an-account-on-a-local-network}

Kagami ဖြင့် ကီးအသစ်များပါသည့် ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်ဖိုင်များ ဖန်တီးနိုင်သည်။ အောက်ပါကွန်မန်းက `alice` အတွက် `./localnet/clients/alice.toml` တွင် ဖိုင်တစ်ခု ဖန်တီးသည်။ အထွက်ဖိုင်တွဲသည် အသစ် သို့မဟုတ် အလွတ် ဖြစ်ရမည်။ ထို့ကြောင့် နောက်ထပ်ဖိုင်များ ဖန်တီးလျှင် အခြား `--out-dir` တစ်ခု သုံးပါ။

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

`753` သည် ထုတ်လုပ်ထားသည့် စက်တွင်းကွန်ရက်၏ လိပ်စာရှေ့ဆက်ဖြစ်သည်။ လျှို့ဝှက်ကီးကို စွန့်ပစ်ထားသည့် ID ဖြင့် မှတ်ပုံတင်လျှင် သုံးမရသည့် အကောင့် ဖြစ်လာမည်။ ထို့ကြောင့် `alice.toml` ကို အခြားစက်တွင်းကီးများနှင့်အတူ သိမ်းထားပါ။

### 6. စက်တွင်းကွန်ရက်တွင် အမည်ပွား ချိတ်ဆက်ခြင်း {#_6-bind-an-alias-on-a-local-network}

အမည်ပွားသည် ဒိုမိန်းကဲ့သို့ ငှားရမ်းသုံးစွဲရသည့် အမည်ဖြစ်သည်။ ယင်းကို ထားရန် ဒိုမိန်းတစ်ခု ဦးစွာ ရယူပါ။

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

ထို့နောက် ကလိုင်းယင့်အကောင့်အတွက် `treasury@docs.universal` အမည်ပွား၏ အသေးစိတ်ကို ဖော်ပြပါ။ ဈေးနှုန်းခန့်မှန်းချက်အတွက် အကာအကွယ်သတ်မှတ်ချက်က အများဆုံးငှားရမ်းခကို ကန့်သတ်ပြီး သင်လက်ခံသည့် ဈေးနှုန်းမူဝါဒကို ဖော်ပြသည်။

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

`4097` သည် အကောင့်အမည်ပွားအတွက် ဈေးနှုန်းမူဝါဒ၏ ID ဖြစ်သည်။ ပြောင်းလဲမှုအတွက် အစီအစဉ် ရေးဆွဲပြီး ခန့်မှန်းငှားရမ်းခကို ကြည့်ကာ တစ်မိနစ်အတွင်း အစီအစဉ်ကို အကောင်အထည်ဖော်ပါ။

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

ရှာဖွေတွေ့ရှိသည့် `account_id` သည် `OWNER` ၏ တန်ဖိုးဖြစ်သည်။

::: warning ခွင့်ပြုချက် အကျုံးဝင်သည့် နယ်ပယ်

Taira စမ်းသပ်တိုကင် ထုတ်ပေးသည့်စနစ်က တောင်းခံသူ၏ အကောင့်ကို ဖန်တီးပေးနိုင်သည်။ ထိုသို့ ဖန်တီးပေးရုံဖြင့် အကောင့်များကို လွတ်လပ်စွာ မှတ်ပုံတင်ခွင့် သို့မဟုတ် အမည်ပွားများကို လွတ်လပ်စွာ စီမံခွင့် မရပါ။ အခြားအကောင့်ကို မှတ်ပုံတင်ရန် `CanRegisterAccount` လိုအပ်နိုင်သည်။ အမည်ပွားအတွက်လည်း သက်တမ်းရှိသည့် ငှားရမ်းခွင့်နှင့် ၎င်း၏ ဒိုမိန်း သို့မဟုတ် ဒေတာနေရာကို စီမံခွင့် လိုအပ်သည်။

:::

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

ပြင်ဆင်သတ်မှတ်ချက်ပါ အများသုံးကီး၊ I105 ကုဒ်သွင်းပုံနှင့် အမည်ပွားချိတ်ဆက်မှု သုံးမျိုးစလုံးက စံအဖြစ် သတ်မှတ်ထားသော အကောင့် ID တစ်ခုတည်းကို ညွှန်းကြောင်း သက်သေပြပါ။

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

စံအဖြစ် သတ်မှတ်ထားသော အကောင့် ID ကို သိမ်းပါ။ လက်မှတ်များ၊ ခွင့်ပြုချက်များနှင့် ထရန်ဇက်ရှင် ညွှန်ကြားချက်များအတွက် စံအဖြစ် သတ်မှတ်ထားသော ID ကို သုံးပါ။ အက်ပ်နှင့် ဆက်သွယ်သည့်နေရာတွင် အမည်ပွားနှင့် သက်ဆိုင်သော အကောင့်လိပ်စာကို ရှာဖွေသတ်မှတ်ပါ။ လုပ်ဆောင်ချက်တွင် သုံးခဲ့သည့် စံအကောင့် ID ကို သိမ်းထားပါ။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- ဖတ်ခွဲရာတွင် သို့မဟုတ် ရှေ့ဆက်အပိုင်းတွင် အမှားဖြစ်လျှင် အများအားဖြင့် လိပ်စာကို အခြားကွန်ရက်ပရိုဖိုင်အတွက် ကုဒ်သွင်းထားခြင်း ဖြစ်သည်။ `--profile taira` ဖြင့် ပုံစံညှိပြီး မကိုက်ညီသည့် တန်ဖိုးများကို ငြင်းပယ်ပါ။
- အကောင့်အတွက် `404` ရလျှင် အကောင့် မရှိသေးပါ။ ဒေတာရေးသွင်းရန် တောင်းဆိုချက် မပို့မီ စမ်းသပ်တိုကင် တောင်းခံမှုကို အပြီးလုပ်ဆောင်ပါ။
- အမည်ပွားကို ပြန်ရှာပေးသည့်စနစ်မှ `total: 0` ပြန်ရလျှင် မိမိမြင်နိုင်သည့် အမည်ပွားတစ်ခုမျှ ချိတ်ဆက်ထားခြင်း မရှိဟု ဆိုလိုသည်။ အကောင့်ရှာဖွေမှု မအောင်မြင်ခြင်း မဟုတ်ပါ။
- Alias လမ်းကြောင်းမှ `401` သို့မဟုတ် `403` ပြန်လာခြင်းသည် ကန့်သတ်ထားသော data space သို့မဟုတ် အတိအကျဖြေရှင်းရှာဖွေခွင့် မလုံလောက်ခြင်းကို ညွှန်သည်။ အစားထိုးနည်းအဖြစ် ကျယ်ပြန့်သော ရှေ့ဆက်အမည်ရှာဖွေမှုကို မသုံးပါနှင့်။
- စံအဖြစ် သတ်မှတ်ထားသော I105 ID လိုအပ်သည့် နေရာတိုင်းတွင် လူဖတ်လွယ်သည့် `name@domain.dataspace` တန်ဖိုးကို လက်ခံသည် မဟုတ်ပါ။ သက်ဆိုင်ရာ လိပ်စာကို ဦးစွာ ရှာဖွေသတ်မှတ်ပါ။
- စက်တွင်း၌ အကောင့်မှတ်ပုံတင်မှု အောင်မြင်သော်လည်း Taira က ငြင်းပယ်လျှင် ကွာခြားချက်မှာ လုပ်ပိုင်ခွင့် ဖြစ်သည်။ `CanRegisterAccount` ကို ရယူပါ။ စစ်ဆေးအတည်ပြုမှုကို ကျော်လွှားရန် အကောင့် ID ကို မပြောင်းပါနှင့်။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [ပုံသေသတ်မှတ်ထားသည့် ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ စံအကောင့်လိပ်စာ အကောင်အထည်ဖော်ကုဒ်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/account/address.rs)
- ပုံသေသတ်မှတ်ထားသော commit ရှိ [အကောင့် endpoint Torii smoke စမ်းသပ်မှုများ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/tests/accounts_endpoints.rs) နှင့် [alias route စမ်းသပ်မှုများ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/tests/lib_tests/part_2.rs)
- [အကောင့်များ](/my/blockchain/accounts.md)
- [ဒေတာမော်ဒယ် အမည်ပွားများ](/my/blockchain/data-model.md#aliases)
- [အမည်ပေးစည်းမျဉ်းများ](/my/reference/naming.md)
- [ခွင့်ပြုချက်တိုကင်များ](/my/reference/permissions.md)
