---
translation_locale: my
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# CLI ဖြင့် Iroha 3 ကို အသုံးပြုခြင်း {#operate-iroha-3-via-cli}

`iroha` ဘိုင်နရီသည် Iroha 3 အတွက် ကွန်မန်းလိုင်းကလိုင်းယင့် ဖြစ်သည်။ လယ်ဂျာအခြေအနေကို တောင်းဖတ်ရန်၊ ထရန်ဇက်ရှင်များ တင်သွင်းရန်နှင့် အော်ပရေတာ ဆက်သွယ်ရာလိပ်စာများကို စစ်ဆေးရန် သုံးပါ။

## 1. ကြိုတင်လိုအပ်ချက်များ {#_1-prerequisites}

ဦးစွာ စက်တွင်းကွန်ရက်တစ်ခုကို စတင်ပါ:

- [Iroha 3 စတင်လည်ပတ်ခြင်း](./launch-iroha.md)

အောက်ပါနမူနာများတွင် `iroha` ကို သင့် `PATH` တွင် ထည့်ထားသည်ဟု ယူဆပြီး [Iroha 3 စတင်လည်ပတ်ခြင်း](./launch-iroha.md) တွင် ဖန်တီးခဲ့သည့် စက်တွင်းကွန်ရက်မှ ထုတ်ပေးထားသော ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်ကို သုံးထားသည်။

```bash
./localnet/client.toml
```

## 2. CLI အခြေခံ ပြင်ဆင်သတ်မှတ်ခြင်း {#_2-basic-cli-setup}

ထိပ်ဆုံးအဆင့် အသုံးပြုနည်းကို ဖော်ပြပါ:

```bash
iroha --help
```

အုပ်စုနှင့် ကွန်မန်းတိုင်းတွင် ကိုယ်ပိုင်အကူအညီရှိသည်။ ဥပမာ `iroha ledger asset --help` ဖြစ်သည်။ CLI ကို အောက်ပါ ထိပ်ဆုံးအဆင့် ကွန်မန်းအုပ်စုများဖြင့် ဖွဲ့စည်းထားသည်။

| အုပ်စု | အသုံးပြုရာ |
| --- | --- |
| `account` | အကောင့်များ၊ ၎င်းတို့၏ မက်တာဒေတာ၊ အခန်းကဏ္ဍများ၊ ခွင့်ပြုချက်များနှင့် မှတ်တမ်း |
| `ledger` | ဒိုမိန်းများ၊ ပိုင်ဆိုင်မှုများ၊ NFT၊ အခန်းကဏ္ဍများ၊ ပါရာမီတာများ၊ လက်မှတ်များစွာသုံး အကောင့်များ၊ ဘလောက်များနှင့် ဖြစ်ရပ်များ |
| `tx` | ထရန်ဇက်ရှင်အခြေအနေ၊ ထရန်ဇက်ရှင်အသုတ်များနှင့် အထောက်အကူပြု လုပ်ဆောင်ချက်များ |
| `explorer` | စစ်ထုတ်ကိန်းများနှင့် စာမျက်နှာခွဲစနစ်ပါသည့် ရှာဖွေကြည့်ရှုရာ ဒေတာစီးကြောင်းများ |
| `trigger` | ထရစ်ဂါများ မှတ်ပုံတင်ခြင်း၊ စစ်ဆေးခြင်းနှင့် လုပ်ဆောင်ခြင်း |
| `contract` | စာချုပ်ကုဒ်၊ အမည်ပွားများ၊ ခေါ်သုံးမှုများ၊ ဖတ်ရန်သီးသန့် လုပ်ဆောင်ချက်များနှင့် စက်တွင်း အမှားရှာခြင်း |
| `app` | အမည်ပွားသတ်မှတ်ခြင်းနှင့် အုပ်ချုပ်မှုကဲ့သို့သော အက်ပ် API အထောက်အကူပြု လုပ်ဆောင်ချက်များ |
| `dataspace` | ဒေတာနေရာ သတ်မှတ်ချက်ကို စီစဉ်ခြင်း၊ အသုံးချခြင်းနှင့် စစ်ဆေးခြင်း |
| `ops` | အော်ပရေတာအတွက် ပြဿနာစစ်ဆေးခြင်း |
| `taira` | Taira စမ်းသပ်ကွန်ရက်အတွက် ပြဿနာစစ်ဆေးခြင်း၊ စမ်းသပ်တိုကင် ထုတ်ပေးသည့်စနစ်နှင့် စတင်အသုံးပြုရန် ပြင်ဆင်ခြင်း |
| `tools` | လိပ်စာပြောင်းခြင်း၊ ကီးဆိုင်ရာ အထောက်အကူပြုလုပ်ဆောင်ချက်များနှင့် အခြားဆော့ဖ်ဝဲရေးသားရေး ကိရိယာများ |
| `offline`၊ `soracloud`၊ `sccp` | အော့ဖ်လိုင်း ကုဒ်သွင်းစနစ်များနှင့် အစီရင်ခံစာများ၊ SoraCloud အက်ပ်ဝန်ဆောင်မှုများ၊ SORA ချိန်းများကြား လွှဲပြောင်းမှုများနှင့် သက်သေများ |

အုပ်စုအားလုံးနှင့်ဆိုင်သည့် ရွေးချယ်စရာများကို အုပ်စုအမည်ရှေ့တွင် ထည့်ပါ။

| ရွေးချယ်စရာ | အကျိုးသက်ရောက်မှု |
| --- | --- |
| `--config <PATH>` | ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်ကို ရွေးသည် |
| `--fee-payer authority` | လက်မှတ်ထိုးသည့် အကောင့်က ထရန်ဇက်ရှင်ဝန်ဆောင်ခ ပေးသည်။ တင်သွင်းသည့် ထရန်ဇက်ရှင်တိုင်းတွင် ဝန်ဆောင်ခပေးသူကို အတိအလင်း ဖော်ပြရမည် |
| `--output-format text` သို့မဟုတ် `json` | အထွက်ပုံစံ ရွေးသည်။ မူလသတ်မှတ်ချက်မှာ တာမီနယ်တွင် စာသားဖြစ်ပြီး အခြားကွန်မန်းသို့ ဆက်ပို့လျှင် JSON ဖြစ်သည် |
| `--machine` | တင်းကျပ်သည့် အလိုအလျောက်လုပ်ဆောင်မှုစနစ်။ JSON ဖြင့် ထုတ်ပေးပြီး အစားထိုး ပြင်ဆင်သတ်မှတ်ချက် မသုံးပါ |

အခြားသူအား ဝန်ဆောင်ခ ကျခံစေရန် `--fee-payer sponsor` ကို ကျခံပေးသူ၏ `--fee-program` နှင့် `--fee-program-revision` တို့နှင့်အတူ သုံးပါ။

## 3. အများသုံး Taira စမ်းသပ်ကွန်ရက်ကို စမ်းသုံးခြင်း {#_3-try-the-public-taira-testnet}

စက်တွင်း၌ peer တစ်ခု မလည်ပတ်မီ သို့မဟုတ် လက်မှတ်ထိုးသူတစ်ဦး မဖန်တီးမီ Taira တွင် ဖတ်ရန်သီးသန့် စစ်ဆေးမှုများကို စမ်းလုပ်နိုင်သည်။ ဤကွန်မန်းများက အများသုံး Torii JSON လမ်းကြောင်းများကို သုံးပြီး စမ်းသပ်ကွန်ရက်သုံး XOR ကို မသုံးစွဲပါ။

Taira ၏ အခြေအနေကို စစ်ဆေးပါ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

အထောက်အထား မစစ်ရသေးသော ဖတ်ရှုသူတစ်ဦး မြင်နိုင်သော domain များကို စာရင်းပြုပါ:

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်အချို့နှင့် ၎င်းတို့၏ လက်ရှိထုတ်ဝေထားသည့် ပမာဏကို စာရင်းပြပါ:

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

လက်ရှိ `iroha` ဘိုင်နရီ ရှိလျှင် Taira ပြဿနာရှာဖွေစစ်ဆေးရေး အကူပရိုဂရမ်ကို လုပ်ဆောင်ပါ:

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

လက်မှတ်ထိုးထားသည့် ကွန်မန်းများကို စမ်းသပ်ရန် အသင့်ဖြစ်မှသာ `taira.client.toml` ကို ဖန်တီးပါ။ ပြင်ဆင်သတ်မှတ်ချက်အတွက် [SORA Nexus ဒေတာနေရာများနှင့် ချိတ်ဆက်ခြင်း](/my/get-started/sora-nexus-dataspaces.md)၊ စမ်းသပ်တိုကင် ထုတ်ပေးသည့်စနစ်အတွက် [Taira တွင် စမ်းသပ်ကွန်ရက်သုံး XOR ရယူခြင်း](/my/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) ကို ကြည့်ပါ။ ထိုစနစ်က အကောင့်ထဲ ငွေမဖြည့်ပေးမချင်း Taira တွင် ဒေတာရေးသည့် ကွန်မန်းများ မလုပ်ဆောင်ပါနှင့်။

လက်ကျန်ကို မြင်ရပြီးနောက် ပမာဏနည်းသည့် ထရန်ဇက်ရှင်တစ်ခု ပို့ပါ။

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. အခြေခံ လယ်ဂျာကွန်မန်းများ {#_4-basic-ledger-commands}

ဒိုမိန်းအားလုံးကို စာရင်းပြပါ:

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

စာရင်းပြသည့် ကွန်မန်းအားလုံးတွင် `--filter`၊ `--sort`၊ `--select`၊ `--limit` နှင့် `--cursor` ဟူသော ရွေးချယ်စရာများ တူညီစွာ ပါဝင်သည်။ ဥပမာ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်များမှ အကွက်နှစ်ခုသာ ပြပါ။

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

ကလိုင်းယင့်အကောင့်၏ XOR လက်ကျန်ကို ဖတ်ပါ။

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

တုံ့ပြန်မှုကို စမ်းရန် ရိုးရှင်းသည့် ping ထရန်ဇက်ရှင်တစ်ခု ပို့ပါ:

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

ထရန်ဇက်ရှင်တင်သွင်းသည့် ကွန်မန်းက ဝန်ဆောင်ခ ခန့်မှန်းချက်ကို ရယူပြီး လက်မှတ်ထိုးကာ တင်သွင်း၍ ထရန်ဇက်ရှင် အကျိုးသက်ရောက်သည်အထိ စောင့်သည်။ အတည်ပြုမှတ်တမ်းတွင် ၎င်း၏ `hash` ပါသည်။ ထရန်ဇက်ရှင်ကို ပြန်ရှာရန် ထိုတန်ဖိုးကို သုံးပါ။

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

မကြာသေးမီက ဘလောက်တစ်ခုကို ဖတ်ပါ သို့မဟုတ် ဘလောက်ဖြစ်ရပ်များ လက်ခံရယူရန် စာရင်းသွင်းပါ:

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` သည် ဖြစ်ရပ်တစ်ခုစီကို Base64 ဖြင့် ကုဒ်သွင်းထားသော Norito ပုံစံဖြင့် ပြသည်။ ဖြစ်ရပ်များကို JSON အဖြစ် ဖတ်ရန် [ဖြစ်ရပ်များ ဆက်တိုက်ရယူရာ လမ်းကြောင်း](/my/cookbook/stream-events.md) ကို သုံးပါ။

### ဒိုမိန်း ဖန်တီးခြင်း {#create-a-domain}

ဒိုမိန်းသည် ငှားရမ်းသုံးရသည့် အမည်ဖြစ်သဖြင့် `ledger domain` တွင် `register` ကွန်မန်း မရှိပါ။ Musubi ဝေါလက်က တစ်နှစ်စာ ငှားရမ်းခ ခန့်မှန်းချက်ကို ရယူကာ ငွေပေးချေပြီး ဒိုမိန်းကို သင့်အကောင့်အမည်ဖြင့် မှတ်ပုံတင်ပေးသည်။

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` က လက်မှတ်ထိုးသူကို Musubi ၏ သီးသန့်ဝေါလက် သိုလှောင်ရာတွင် `local` ဟူသော အမည်ဖြင့် ကူးထည့်သည်။ `--wallet` မပါလျှင် ကွန်မန်းနှစ်ခုစလုံးက `default` အမည်ရှိ ဝေါလက်ကို သုံးသည်။

`iroha` ကလိုင်းယင့်ကလည်း သင်ကြိုတင်စစ်ဆေးထားသည့် JSON လုပ်ဆောင်လိုချက်မှ အလားတူ လုပ်ဆောင်နိုင်သည်။ [SNS မှတ်ပုံတင်ဝန်ဆောင်မှု API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) တွင် ထိုလုပ်ဆောင်လိုချက်ကို ဖော်ပြထားသည်။ အစီအစဉ်ကို တစ်မိနစ်အတွင်း အသုံးချပါ သို့မဟုတ် ပြန်ဖန်တီးပါ။

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

လုပ်ဆောင်လိုချက်တွင် ဒေတာနေရာ ID၊ စံပုံစံ ပိုင်ရှင်အကောင့်၊ ငှားရမ်းကာလနှင့် လက်ရှိငှားရမ်းခ ခန့်မှန်းချက်ကို စစ်ဆေးရန် တန်ဖိုးများကို ပုံသေသတ်မှတ်ထားသည်။ အခြားကွန်ရက်မှ စစ်ဆေးရေးတန်ဖိုးများကို ကိုယ်တိုင်ကူးမထည့်ပါနှင့်။

## 5. အော်ပရေတာ ကွန်မန်းများ {#_5-operator-commands}

အများသဘောတူညီမှုဆိုင်ရာ အော်ပရေတာကွန်မန်းများအတွက် အတည်ပြုသူများ လက်ခံသည့်ကီး လိုအပ်သည်။ ၎င်းကို `client.toml` တွင် မထည့်ဘဲ ပိုင်ရှင်သာ သုံးခွင့်ရှိသည့် ဖိုင်ကို အတိအလင်း ညွှန်းပေးပါ။ ဖိုင်လမ်းကြောင်းအပြည့်အစုံ ဖြစ်ရမည်။ ထုတ်ပေးထားသော စက်တွင်းကွန်ရက်တွင် ထိုကဲ့သို့သော ကီးတစ်ခု ပါသည်။

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

တန်းစီစာရင်း၊ အဆင့်ဆင့် လုပ်ဆောင်သည့် လုပ်ငန်းစဉ်၊ ရွေးကောက်မှုနှင့် လုပ်ဆောင်မှုလမ်းကြောင်းတို့အတွက် အတည်အဖြစ် မယူသင့်သည့် စစ်ဆေးချက်များ:

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

အများသဘောတူညီမှု လုပ်ဆောင်သည့် လမ်းကြောင်းများနှင့် လမ်းကြောင်းတစ်ခုစီရှိ ဤနုဒ်၏ အခြေအနေ

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

အတည်ပြုသူ၏ စည်းကမ်းချိုးဖောက်မှုအတွက် မှတ်တမ်းတင်ထားသည့် အထောက်အထား

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

`ops sumeragi params` ကဲ့သို့ အော်ပရေတာကွန်မန်းအချို့အတွက် `developer` သို့မဟုတ် `full` [အဝေးမှ စုဆောင်းသည့် လည်ပတ်မှုဒေတာ ပရိုဖိုင်](/my/reference/torii-endpoints.md#telemetry-profiles) သုံးသည့် နုဒ်လည်း လိုအပ်သည်။ ထုတ်ပေးထားသည့် စက်တွင်းကွန်ရက်က `extended` ကို သုံးသည်။ အော်ပရေတာကီးမပါဘဲ ချိန်းပေါ်ရှိ ပါရာမီတာများ ဖတ်ရန် အောက်ပါအတိုင်း သုံးပါ။

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. ဆက်လက်လုပ်ဆောင်ရန် {#_6-where-to-go-next}

- [လက်တွေ့နမူနာများ စုစည်းမှု](/my/cookbook/)
- [SDK အဆင့်ဆင့် လေ့ကျင့်ခန်းများ](/my/guide/tutorials/)
- [Torii ဆက်သွယ်ရာလိပ်စာများ](/my/reference/torii-endpoints.md)
- [Iroha ဘိုင်နရီများ အသုံးပြုခြင်း](/my/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

ကွန်မန်းကိုးကားချက် အပြည့်အစုံကို Markdown ဖိုင်တွင် ရေးရန် အောက်ပါကွန်မန်းကို လုပ်ဆောင်ပါ။

```bash
iroha tools markdown-help > ./iroha-cli.md
```
