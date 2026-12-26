---
translation_locale: my
translation_source: /cookbook/connect-to-taira.md
translation_source_hash: 5615c864a05768d34696d1d699896615a328fa958a5b9660a5d63eb5fb736e5a
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Taira သို့ ချိတ်ဆက်ခြင်း {#connect-to-taira}

## ရရှိမည့်ရလဒ် {#outcome}

Taira သို့ ချိတ်ဆက်နိုင်ကြောင်း အတည်ပြုပြီး စက်တွင်းကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်မှ စံ I105 အကောင့် ID ကို တွက်ထုတ်ပါ။ လက်မှတ်ထိုးသူ၏ အကောင့်ကို စမ်းသပ်ကွန်ရက်သုံး XOR ဖြည့်ပေးပြီး ဝန်ဆောင်ခ ခန့်မှန်းချက်ရထားသော စမ်းသပ်ထရန်ဇက်ရှင်တစ်ခု တင်သွင်းပါ။ ဤလက်တွေ့နမူနာက Minamoto သို့ ဒေတာရေးသွင်းရန် တောင်းဆိုချက်ကို မည်သည့်အခါမျှ မပို့ပါ။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- `curl`၊ `jq`၊ Python 3.11 သို့မဟုတ် နောက်ပိုင်းဗားရှင်းနှင့် [Iroha 3 ထည့်သွင်းခြင်း](/my/get-started/install-iroha.md) မှ `iroha` နှင့် `kagami` ဘိုင်နရီများ။
- Taira ချိန်း၊ ကွန်ရက် ID၊ ဆက်သွယ်ရာလိပ်စာ၊ အကောင့်ပရိုဖိုင်နှင့် စမ်းသပ်ကွန်ရက်သီးသန့်ကီးဖြင့် ဖန်တီးထားသော `taira.client.toml` ဖိုင်။ [Taira ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက် ဖန်တီးခြင်း](/my/get-started/sora-nexus-dataspaces.md#_3-create-a-taira-client-config) အတိုင်း လုပ်ဆောင်ပြီး ဖိုင်နှင့် ၎င်း၏ကီးကို မူရင်းကုဒ်ဗားရှင်းထိန်းချုပ်စနစ်ထဲ မထည့်ပါနှင့်။

## အဆင့်များ {#steps}

### 1. လုပ်ငန်းစဉ် လည်ပတ်နေခြင်းနှင့် အသုံးပြုရန် အသင့်ဖြစ်ခြင်းကို ခွဲခြားခြင်း {#_1-separate-liveness-from-readiness}

`/livez` နှင့် `/readyz` သည် ရိုးရိုးစာသားဖြင့် တုံ့ပြန်သည့် စမ်းသပ်ရာလိပ်စာများ ဖြစ်ပြီး `/status` က JSON ပြန်ပေးသည်။ လည်ပတ်နေသော နုဒ်တစ်ခုသည် အများသဘောတူညီမှုရယူရာတွင် မပါဝင်နိုင်သေးလျှင် `/readyz` မှ `503` ပြန်ပေးခြင်းမှာ ပုံမှန်ဖြစ်သည်။

```bash
curl -fsS https://taira.sora.org/livez

curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -sS -w '\nHTTP %{http_code}\n' https://taira.sora.org/readyz
```

ပရိုဂရမ်က တုံ့ပြန်ခြင်းရှိမရှိ ဆုံးဖြတ်ရန်အတွက်သာ `/livez` ကို သုံးပါ။ တောင်းဆိုချက်များ လက်ခံသင့်မသင့် ဆုံးဖြတ်ရန် `/readyz` ကို သုံးပါ။ ၎င်းက `Ready` သို့မဟုတ် `503` နှင့်အတူ အကြောင်းရင်းဖော်ပြသည့် စာကြောင်းတစ်ကြောင်းကို ပြန်ပေးသည်။

### 2. အများသုံး စစ်ဆေးမှုများ လုပ်ဆောင်ခြင်း {#_2-run-the-public-diagnostics}

ဤစစ်ဆေးမှုသည် ဖတ်ရန်သက်သက်ဖြစ်ပြီး လက်မှတ်ထိုးသူ၏ ပြင်ဆင်သတ်မှတ်ချက်ကို မဖတ်တင်ပါ:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

စစ်ဆေးရေးကိရိယာက DNS၊ TLS၊ ချိန်း သို့မဟုတ် ဆက်သွယ်ရာလိပ်စာတွင် အလိုအလျောက် မပြေလည်နိုင်သည့် ချို့ယွင်းမှုရှိကြောင်း ဖော်ပြလျှင် ဒေတာဆက်မရေးပါနှင့်။ အများသုံး တန်းစီစာရင်း ပြည့်နေခြင်းမှာ ယာယီသာဖြစ်သည်။ ခဏစောင့်ပြီး ကန့်သတ်ချက်ပါ မူဝါဒအတိုင်း ထပ်မံကြိုးစားပါ။

### 3. လျှို့ဝှက်ကီးကို ဖော်မပြဘဲ Taira အကောင့် ID တွက်ယူခြင်း {#_3-derive-the-taira-account-id-without-printing-a-secret}

ပြင်ဆင်သတ်မှတ်ချက်မှ အများသုံးကီးကိုသာ ဖတ်ပြီး Taira I105 ပရိုဖိုင်ဖြင့် ကုဒ်သွင်းပါ။ အကောင့် ID တွင် ဒိုမိန်း မပါပါ။

```bash
TAIRA_PUBLIC_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./taira.client.toml)"

export TAIRA_ACCOUNT_ID="$(
  iroha tools address convert --profile taira "$TAIRA_PUBLIC_KEY"
)"
printf '%s\n' "$TAIRA_ACCOUNT_ID"
```

ရလဒ်သည် ဒိုမိန်းမပါသည့် စံအဖြစ် သတ်မှတ်ထားသော I105 လိပ်စာ ဖြစ်သည်။ `wallet@payments.universal` ကဲ့သို့ အမည်များသည် အမည်ပွားများဖြစ်ပြီး အကောင့်လိပ်စာပုံစံကို တင်းကျပ်စွာ စစ်ဆေးသည့် အကွက်များတွင် မသုံးမီ သက်ဆိုင်ရာ လိပ်စာကို ရှာဖွေသတ်မှတ်ရမည်။

### 4. စမ်းသပ်ကွန်ရက်သုံး XOR တောင်းခံခြင်း {#_4-claim-testnet-xor}

Taira က ဝန်ဆောင်ခကို XOR (`xor#universal`) ဖြင့် ကောက်ခံသည်။ စမ်းသပ်တိုကင် ထုတ်ပေးသည့်စနစ်၏ မူဝါဒကို ဖတ်ပြီး လက်မှတ်ပါ တောင်းခံလွှာကို ပြင်ဆင်၍ တင်သွင်းပါ။ ထိုစနစ်က သင့်အကောင့် မရှိသေးလျှင် ဖန်တီးပေးပြီး တောင်းခံမှုအတွက် ဝန်ဆောင်ခများကို ကျခံပေးသည်။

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

`prepare` က စမ်းသပ်တိုကင် ထုတ်ပေးသည့်စနစ်၏ အလုပ်လုပ်ဆောင်ပြီးကြောင်း သက်သေပြရသည့် ပုစ္ဆာကို ဖြေရှင်းပြီး လက်မှတ်ပါ တောင်းခံလွှာကို ဖိုင်တွဲအသစ်တွင် သိမ်းသည်။ `submit` က ယင်းကို ပို့ပြီး ရလဒ်ကို စောင့်သည်။ ထို့နောက် လက်ကျန်ကို ဖတ်ပါ။

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

`musubi wallet create` ပြီးလျှင် `musubi wallet fund` ကို လုပ်ဆောင်ခြင်းဖြင့် Musubi က စီမံသည့်ကီးကို သုံးကာ ကွန်မန်းနှစ်ခုတည်းနှင့် အလားတူ လုပ်ဆောင်နိုင်သည်။

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

လုပ်ဆောင်မှုမှတ်တမ်း ရေးသည့် ညွှန်ကြားချက်တစ်ခု တင်သွင်းပြီး JSON အတည်ပြုမှတ်တမ်းကို သိမ်းကာ Applied အပြီးသတ်အတည်ပြုမှုကို စောင့်ပါ။ `--fee-payer authority` ဟု အတိအလင်း ရွေးချယ်ထားခြင်းသည် သင်လက်မှတ်ထိုးမည့် အကြောင်းအရာတွင် ပါဝင်ပြီး CLI က လက်မှတ်မထိုးမီ ဝန်ဆောင်ခ ခန့်မှန်းချက်အတိအကျကို ရယူသည်။ `--no-wait` ကို ချန်ထားလျှင် တင်သွင်းပြီး အတည်ပြုချက်ကို စောင့်သည်။ အခြေအနေကို သီးခြားဖတ်ခြင်းဖြင့် အဆင့်ဆင့် လုပ်ဆောင်သည့် လုပ်ငန်းစဉ်၏ နောက်ဆုံးအခြေအနေကို သက်သေပြနိုင်သည်။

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

ထရန်ဇက်ရှင်က `Applied` ဟူသည့် အဆုံးသတ်အခြေအနေသို့ ရောက်မှသာ နောက်ဆုံးကွန်မန်း အောင်မြင်သည်။ စမ်းသပ်မှုအထောက်အထားတွင် ဟက်ရှ်ကို သိမ်းထားပါ။ လျှို့ဝှက်ကီး သို့မဟုတ် ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်အပြည့်အစုံကို ၎င်းနှင့်အတူ မည်သည့်အခါမျှ မသိမ်းပါနှင့်။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- `/livez` နှင့် `/status` အလုပ်လုပ်နေစဉ် `/readyz` က `503` ပြန်ပေးနိုင်သည်။ နုဒ်အဆင်သင့်ဖြစ်သည်အထိ စောင့်ပါ။ ကီးများ ထပ်ထုတ်လည်း နုဒ်၏ အဆင်သင့်ဖြစ်မှု မပြောင်းလဲပါ။
- စမ်းသပ်တိုကင်တောင်းရာတွင် `404` ရလျှင် တပ်ဆင်လည်ပတ်ထားသည့် စနစ်တွင် တိုကင်ထုတ်ပေးသည့်ဝန်ဆောင်မှု မရှိပါ။ `502` သို့မဟုတ် သတ်မှတ်ချိန်ကျော်လွန်မှု ဖြစ်လျှင် အများသုံးဝန်ဆောင်မှု ချို့ယွင်းနေသဖြင့် နောက်မှ ထပ်မံကြိုးစားပါ။ `submit` လုပ်ဆောင်မှု ပြတ်တောက်ခဲ့လျှင် တောင်းခံလွှာအသစ် မပြင်ဆင်မီ `taira account faucet resume --journal ./taira-faucet-journal` ကို လုပ်ဆောင်ပါ။
- ကွန်ရက် ID အမှားပြလျှင် Taira ကို အစမှ ပြန်စထားသည် သို့မဟုတ် ပြင်ဆင်သတ်မှတ်ချက်သည် အခြားကွန်ရက်အတွက် ဖြစ်သည်။ `network_id` ကို အော်ပရေတာ ထုတ်ပြန်ထားသည့် တန်ဖိုးနှင့် နှိုင်းယှဉ်ပါ။
- I105 ရှေ့ဆက်အပိုင်း အမှားသည် အများသုံးကီးကို ပရိုဖိုင်မှားသုံး၍ ကုဒ်သွင်းထားကြောင်း ဖော်ပြသည်။ `iroha tools address convert --profile taira` ကို ပြန်လုပ်ပါ။
- ဝန်ဆောင်ခ ခန့်မှန်းချက်ကို ငြင်းပယ်လျှင် များသောအားဖြင့် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်တွင် XOR မရှိခြင်း သို့မဟုတ် ဝန်ဆောင်ခပေးသူကို အတိအလင်း မရွေးထားခြင်းကြောင့် ဖြစ်သည်။
- ဤစမ်းသပ်ချက် အောင်မြင်ပြီးနောက်တွင်လည်း မှတ်ပုံတင်ခြင်း၊ အသစ်ထုတ်ဝေခြင်း သို့မဟုတ် အမည်နယ်ပယ် စီမံခြင်းကို ငြင်းပယ်နိုင်သေးသည်။ ထိုလုပ်ဆောင်ချက်များအတွက် သီးခြားရန်းတိုင်မ်ခွင့်ပြုချက်များ လိုအပ်သည်။ Taira အသုံးပြုခွင့် မရသေးလျှင် ထုတ်လုပ်ထားသည့် စက်တွင်းကွန်ရက်တွင် ကြိုတင်လေ့ကျင့်ပါ။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Taira CLI စစ်ဆေးရေးနှင့် စမ်းသပ်တိုကင်ထုတ်ပေးရေး မူရင်းကုဒ်](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/taira.rs)
- [ပုံသေသတ်မှတ်ထားသည့် ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ဝန်ဆောင်ခ အတိအလင်း ရွေးချယ်ခြင်းနှင့် CLI ဖြင့် တင်သွင်းခြင်းဆိုင်ရာ မူရင်းကုဒ်](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Taira အကောင့်နှင့် စမ်းသပ်တိုကင် ရယူခြင်း လမ်းညွှန်](/my/get-started/sora-nexus-dataspaces.md)
- [ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်](/my/guide/configure/client-configuration.md)
- [ထရန်ဇက်ရှင်များ](/my/blockchain/transactions.md)
