---
translation_locale: my
translation_source: /get-started/launch-iroha.md
translation_source_hash: db0f6f898e6da00ed80dc4c628403b0087c8f94b6ba144661828a082882f4ea9
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# လွှတ်တင်ခြင်း Iroha 3 {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/my/reference/binaries.md)

ဤစာမျက်နှာသည် Iroha 3 အတွက် လက်ရှိ ဒေသတွင်းကွန်ရက် စီးဆင်းမှုကို Upstream သိုလှောင်ရုံမှ အလိုအလျောက် workspace အရင်းအမြစ်များကိုအသုံးပြုခြင်းဖြင့် ဖြတ်သန်းသည်။

## (၁) ဒေသတွင်း အထက်တန်းစား ကွန်ယက်ကို ဖန်တီးခြင်း {#_1-generate-a-local-multi-peer-network}

လက်ရှိ Kagami ကုဒ်မှ ၄- ဆုံမှတ်ပါ ဒေသတွင်းကွန်ရက် ကိုထုတ်လုပ်ပါ

```bash
kagami localnet --peers 4 --out-dir ./localnet
```

ရလဒ်ဖိုင်တွဲ မှာ Network peer config တွေနဲ့ ကိုက်ညီတဲ့ `genesis.json`, `genesis.signed.nrt`, `client.toml` နဲ့ helper script တွေ ပါပါတယ်။

ဒေသတွင်း မီးခိုးစမ်းသပ်မှုအတွက် ဖန်တီးထားတဲ့ ကွန်ရက်တူညီသူတွေကို တိုက်ရိုက်စတင်ပါ။

```bash
./localnet/start.sh
```

ကွန်တိန်နာအတွင်း လုပ်ဆောင်မှု အတွက် ဒေသတွင်းကွန်ရက်ဖိုင်တွဲ တစ်ခုတည်းမှ Compose ကို ဖန်တီးပါ။

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml \
  --force

docker compose -f ./docker-compose.yml up
```

အလိုအလျောက်ဖန်တီးထားတဲ့ stack က:

- ကွန်ရက်အဖော်စက်များအတွက် P2P ပေါက်နံပါတ် `1337` မှ `1340` အထိ
- Torii HTTP ဆိပ်ကမ်း `8080` သို့ `8083`
- `./localnet/client.toml` အမည်ဖြင့် အသင့်ရှိသော အသုံးပြုသူဘက် ဆက်တင်

## (၂) ကွန်ရက်ကို ဖွင့်ထားတာကို စစ်ဆေးပါ။ {#_2-verify-that-the-network-is-up}

အဆင့် API အဆုံးမှတ်ကို ပထမဆုံးကွန်ရက် peer မှာစစ်ပါ။

```bash
curl http://127.0.0.1:8080/status
```

ပုံမှန် ကျန်းမာရေး စစ်ဆေးမှုတွေမှာလည်း သုံးပါတယ်။

```bash
curl http://127.0.0.1:8080/status/blocks
```

CLI ကို ချက်ချင်း ချိတ်ဆက်ထားတဲ့ အသုံးပြုသူဘက် ဆက်တင် ကို ညွှန်ပြနိုင်ပါတယ်။

```bash
iroha --config ./localnet/client.toml ledger domain list all
```

## (၃) Nexus ပုံစံ {#_3-nexus-profile}

SORA Nexus ကို ဦးတည်တဲ့ ဆက်တင်ပုံစံ တစ်ခုကိုလည်း `defaults/nexus/` အောက်မှာ တင်ပေးပါတယ်။

Nexus ပုံစံ နဲ့ native network peer ကို run လုပ်ဖို့:

```bash
iroha3d --sora --config ./defaults/nexus/config.toml
```

CLI သို့ ဝင်ရောက်ရန်အတွက် `defaults/nexus/client.toml` ကို အသုံးပြုပါ။

## (၄) ဒေသတွင်းကွန်ရက်ကို ရပ်ဆိုင်းပါ။ {#_4-stop-the-local-network}

ဒေသတွင်းထုတ်လုပ်သော Localnet အတွက်:

```bash
./localnet/stop.sh
```

ထုတ်လုပ်သော Compose stack အတွက်:

```bash
docker compose -f ./docker-compose.yml down
```

ကွန်ရက်အလုပ်လုပ်ပြီးနောက် [Iroha 3 ကို CLI မှတစ်ဆင့် လည်ပတ်ပါ။](/my/get-started/operate-iroha-via-cli.md) ကို ဆက်လုပ်ပါ။
