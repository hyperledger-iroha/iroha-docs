---
translation_locale: my
translation_source: /guide/configure/client-configuration.md
translation_source_hash: 2dd233665d54608ccaa8030c0671df8af9f716f2bf8f00a841a6569abe698cd9
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက် {#client-configuration}

[`iroha` · `iroha3d` · `kagami`](/my/reference/binaries.md)

Iroha CLI နှင့် SDK ကလိုင်းယင့်များက TOML ပြင်ဆင်သတ်မှတ်ချက်ကို သုံးသည်။ မူရင်းကုဒ်သိုလှောင်ရာတွင် လက်ရှိ မူလသတ်မှတ်ချက်ကို `defaults/client.toml` ၌ ထည့်ပေးထားသည်။ စက်တွင်းကွန်ရက်များ ဖန်တီးရာတွင်လည်း ကိုက်ညီသည့် `client.toml` ကို ရလဒ်ဖိုင်တွဲတွင် ရေးသွင်းသည်။

::: details ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက် ပုံစံဖိုင်

<<< @/snippets/client.template.toml

:::

## ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက် ဖန်တီးခြင်း {#build-a-client-configuration}

ကွန်ရက်တစ်ခုကို ရွေးချယ်ပြီး စတင်သည့် ပုံစံကို ဒေါင်းလုဒ်လုပ်ပါ။ သင့်ကိုယ်ပိုင်စက်တွင် နေရာချထားသူများကို အစားထိုးပါ။ အော်ပရေတာဖြင့် ကွင်းဆက်နှင့် ကွန်ရက်သတ်မှတ်ခြင်းများကို အတည်ပြုပါ။ သီးသန့်သော့ကို သီးခြားဖိုင်တွင် ထားပါ။

<ClientTemplate />

## အဓိကအကွက်များ {#core-fields}

ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်တွင် အနည်းဆုံး ချိန်း၊ ကွန်ရက်၊ Torii ဆက်သွယ်ရာလိပ်စာနှင့် လက်မှတ်ထိုးသည့် အကောင့်ကို ဖော်ပြသည်။

```toml
chain = "00000000-0000-0000-0000-000000000000"
network_id_file = "genesis.expected_hash"
torii_url = "http://127.0.0.1:8080"

[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key_file = "secrets/operator.key"
```

- `chain` က တင်သွင်းသည့် ထရန်ဇက်ရှင်များနှင့် သက်ဆိုင်သည့် ချိန်းကို ရွေးပေးသည်။
- `network_id_file` က လက်မှတ်ပါ မူလဘလောက်ဖိုင်နှင့် တစ်နေရာတည်းတွင် Kagami ရေးသွင်းသည့် `genesis.expected_hash` ဖိုင်ကို ညွှန်းသည်။ တန်ဖိုးကို ပြင်ဆင်သတ်မှတ်ချက်ဖိုင်ထဲ တိုက်ရိုက်ရေးရန် `network_id = "hash:..."` ကို သုံးပါ။ နှစ်ခုအနက် တစ်ခုတည်းကိုသာ သတ်မှတ်ပါ။ ကွန်ရက် ID ကို မူလဘလောက်မှ ရသဖြင့် ချိန်း ID တူသည့် ကွန်ရက်နှစ်ခုကို ခွဲခြားနိုင်သည်။
- `network_id` သည် genesis မှ ဆင်းသက်ရယူသော ကွန်ရက် identity ဖြစ်ပြီး လက်မှတ်ထိုးထားသော တောင်းဆိုမှုတိုင်းနှင့် ချည်နှောင်ထားသည်။ `network_id` သို့မဟုတ် `network_id_file` နှစ်ခုအနက် တစ်ခုအတိအကျကို သတ်မှတ်ပါ။ နိုဒ်သည် တန်ဖိုးကို `GET /v1/accounts/capabilities` တွင် ဖော်ပြသည်။
- `torii_url` က peer ၏ Torii HTTP API ကို ညွှန်သည်။
- `[account].chain_discriminant` က [I105 အကောင့်လိပ်စာများ](/my/reference/i105.md) ၏ ကွန်ရက်ရှေ့ဆက်စာသားကို ရွေးသည်။ အများသုံး SORA ကွန်ရက်အတွက် `profile = "taira"` သို့မဟုတ် `profile = "minamoto"` ဟု အစားထိုးရေးနိုင်သည်။
- `[account].public_key` နှင့် ၎င်း၏ လျှို့ဝှက်ကီးဖြင့် ထရန်ဇက်ရှင်များကို လက်မှတ်ထိုးသည်။ `private_key_file` နှင့် `private_key` တို့အနက် တစ်ခုတည်းကိုသာ သတ်မှတ်ပါ။ ကီးဖိုင်သည် ပိုင်ရှင်သာ ဖတ်နိုင်သည့် ပုံမှန်ဖိုင် ဖြစ်ရမည်။

မသိသည့်ကီးများကို ငြင်းပယ်သည်။ အကောင့် ID တွင် ဒိုမိန်းမပါသဖြင့် `[account]` ၌ `domain` အကွက် မရှိပါ။

အကောင့်သည် ချိန်းပေါ်တွင် ရှိနှင့်ပြီး ဖြစ်ရမည်။ မူလသတ်မှတ်ချက်အတိုင်း သုံးသည့် စက်တွင်းကွန်ရက်အတွက် ပူးတွဲပါ မူလဘလောက် အကြောင်းအရာဖော်ပြချက်ဖိုင်က ယင်းကို ဆောင်ရွက်ပေးသည်။

## အသုံးပြုသူအမည်နှင့် စကားဝှက်ဖြင့် အတည်ပြုခြင်း {#basic-authentication}

လိုလျှင် ထည့်နိုင်သည့် `[basic_auth]` အပိုင်းက ကလိုင်းယင့် တောင်းဆိုချက်များတွင် HTTP `Authorization` ခေါင်းစီး ထည့်ပေးသည်။ Iroha peer များက ဤအထောက်အထားများကို တိုက်ရိုက်ဖတ်ယူစစ်ဆေးခြင်း မပြုပါ။ Torii ကို Nginx ကဲ့သို့ ပြောင်းပြန်ပရောက်စီတစ်ခု၏ နောက်တွင် ထားသည့်အခါ ၎င်းတို့ကို သုံးပါ။

```toml
[basic_auth]
web_login = "mad_hatter"
password = "ilovetea"
```

## ထရန်ဇက်ရှင် ဆက်တင်များ {#transaction-settings}

ထရန်ဇက်ရှင် အလုပ်လုပ်ပုံကို `[transaction]` အပိုင်းတွင် ပြင်ဆင်သတ်မှတ်သည်:

```toml
[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

- `time_to_live_ms` သည် မီလီစက္ကန့်ဖြင့် ဖော်ပြသည့် ထရန်ဇက်ရှင်သက်တမ်း ဖြစ်သည်။
- `status_timeout_ms` က ထရန်ဇက်ရှင်အခြေအနေကို ကလိုင်းယင့်က မည်မျှကြာကြာ စောင့်မည်ကို ထိန်းချုပ်သည်။
- `nonce = true` ဖြင့် ထပ်လုပ်သည့် ထရန်ဇက်ရှင်များအတွက် ဟက်ရှ် မတူစေရန် ကလိုင်းယင့်အား တစ်ကြိမ်သုံးတန်ဖိုး ထည့်ခိုင်းသည်။

ပြထားသည့် တန်ဖိုးများမှာ မူလသတ်မှတ်ချက်များ ဖြစ်သည်။ `time_to_live_ms` သည် အနည်းဆုံး 1000 ဖြစ်ရပြီး `status_timeout_ms` သည် `time_to_live_ms` ထက် မကြာရပါ။

ထရန်ဇက်ရှင် ဝန်ဆောင်ခများကို မည်သူပေးမည်ဟု ပြင်ဆင်သတ်မှတ်ချက်တွင် မဖော်ပြပါ။ CLI သုံးလျှင် ထရန်ဇက်ရှင် တင်သွင်းသည့် ကွန်မန်းတစ်ခုစီတွင် ဥပမာ `--fee-payer authority` ဖြင့် ပေးချေမည့်သူကို ရွေးပါ။

## ပတ်ဝန်းကျင်ကိန်းရှင်ဖြင့် အစားထိုးသတ်မှတ်ချက်များ {#environment-overrides}

SDK နှင့် CLI က အောက်ပါ ကိန်းရှင်များကို ဖတ်သည်။ ကိန်းရှင်တစ်ခု သတ်မှတ်ထားလျှင် ဖိုင်ထဲမှတန်ဖိုးထက် ၎င်းကို ဦးစားပေးသည်။

| ကိန်းရှင် | အကွက် |
| ------------------------------------------------- | ------------------------------------------------- |
| `CHAIN` | `chain` |
| `NETWORK_ID` | `network_id` |
| `TORII_URL` | `torii_url` |
| `ACCOUNT_PROFILE` | `account.profile` |
| `ACCOUNT_CHAIN_DISCRIMINANT` | `account.chain_discriminant` |
| `ACCOUNT_PUBLIC_KEY` | `account.public_key` |
| `ACCOUNT_PRIVATE_KEY`, `ACCOUNT_PRIVATE_KEY_FILE` | `account.private_key`, `account.private_key_file` |

## Connect တန်းစီစာရင်း ဆက်တင်များ {#connect-queue-settings}

`iroha` CLI က စက်တွင်း တန်းစီစာရင်း အခြေအနေအတွက် ရွေးချယ်ထည့်နိုင်သည့် `[connect]` အပိုင်းကိုလည်း ဖတ်သည်။

```toml
[connect]
# A relative path starts at the directory that contains this file.
queue_root = "./queue"
```

CLI က [Iroha Connect](/my/cookbook/wallet-connect.md) တန်းစီစာရင်း၏ ပြဿနာရှာဖွေစစ်ဆေးမှု အချက်အလက်များကို ကြည့်ရှုရန်နှင့် ထုတ်ယူရန် ဤဖိုင်တွဲကို သုံးသည်။ မူလသတ်မှတ်ချက်မှာ `~/.iroha/connect` ဖြစ်သည်။ ဤအပိုင်းသည် CLI အတွက်သာဖြစ်၍ ဖိုင်တစ်ခုတည်းကို Rust SDK ဖြင့် ဖတ်တင်မည့် ပရိုဂရမ်က ယင်းအပိုင်းကို ဦးစွာဖယ်ရမည်။

## ပြင်ဆင်သတ်မှတ်ချက်များ ထုတ်လုပ်ခြင်း {#generating-configurations}

ယာယီသုံးပြီး ဖျက်ပစ်မည့် စက်တွင်းကွန်ရက်များအတွက် Kagami ကို ဦးစားပေးသုံးပါ။ ၎င်းက အချင်းချင်း ကိုက်ညီသည့် Iroha 3 ပြင်ဆင်သတ်မှတ်ချက်ဖိုင်များ၊ မူလဘလောက်၊ စခရစ်များနှင့် README ကို ရေးပေးသည်:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

peer များကို `bash ./localnet/start.sh` ဖြင့် စတင်ပြီးနောက် ထုတ်ပေးထားသည့် `./localnet/client.toml` ကို CLI နှင့် သုံးပါ။

```bash
iroha --config ./localnet/client.toml ledger domain list
```

စက်သီးခြားစီပေါ်ရှိ ကွန်ရက်အတွက် `kagami network create` က အော်ပရေတာအကောင့်၏ `client.toml` ကို ရေးသွင်းသည်။ [ကွန်ရက် တပ်ဆင်လည်ပတ်ရန် ကီးများ](/my/guide/configure/keys-for-network-deployment.md) ကို ကြည့်ပါ။
