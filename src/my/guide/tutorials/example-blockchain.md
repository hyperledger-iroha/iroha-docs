---
translation_locale: my
translation_source: /guide/tutorials/example-blockchain.md
translation_source_hash: d8ad1cab49e8bf29214dba74754227513fb1e2d4cdde654b50db8da5bd8ddb30
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# နမူနာကွန်ရက်: အဖွဲ့ဝင်များ၏ ကလပ် {#example-network-a-members-club}

ဤလေ့ကျင့်ခန်းတွင် စက်တွင်းကွန်ရက်ပေါ်၌ သေးငယ်သော်လည်း ပြီးပြည့်စုံသည့် အက်ပ်တစ်ခုကို တည်ဆောက်သည်။ ကလပ်တစ်ခုတွင် အဖွဲ့ဝင်ကြေး ပေးသွင်းသည့် အဖွဲ့ဝင်များ၊ လူနှစ်ဦး ထိန်းချုပ်သည့် ဘုံရန်ပုံငွေနှင့် မည်သူ အဖွဲ့ဝင်ဖြစ်နိုင်ကြောင်း သတ်မှတ်သည့် ကိုယ်ပိုင်စည်းမျဉ်း ရှိသည်။

Iroha ၏ ဤအစိတ်အပိုင်းများကို တွဲဖက်သုံးမည်:

| ကလပ်၏ လိုအပ်ချက် | Iroha ၏ အစိတ်အပိုင်း |
| --- | --- |
| တစ်ယောက်ယောက်က ကလပ်ကို တည်ထောင်ပြင်ဆင်သည် | [စီမံခန့်ခွဲသူ အကောင့်](#_1-start-the-network) |
| မည်သူမျှ တစ်ဦးတည်း ငွေကို မသုံးနိုင်ပါ | [လက်မှတ်များစွာသုံး ဘုံရန်ပုံငွေ](#_3-create-the-treasury) |
| အဖွဲ့ဝင်များက သတိပေးစရာမလိုဘဲ လစဉ် ပေးသွင်းသည် | [အချိန်ထရစ်ဂါပါသည့် စာချုပ်](#_4-collect-the-dues) |
| အဖွဲ့ဝင်များက အချင်းချင်း ယုံကြည်စရာမလိုဘဲ အရောင်းအဝယ်လုပ်သည် | [ခွဲ၍မရသည့် ဖလှယ်မှု](#_5-exchange-two-assets) |
| ကလပ်တွင် ကိုယ်ပိုင် အသုံးပြုခွင့်စည်းမျဉ်း ရှိသည် | [စာချုပ်ခွင့်ပြုချက်](#_6-add-your-own-access-rule) |

ဤဗီဒီယိုသည် အဆင့် 1 မှ 5 အထိကို နှစ်မိနစ်ခွဲအတွင်း ပြသည်။ အသံ မပါဘဲ စာသားများသည် အင်္ဂလိပ်ဘာသာဖြင့် ဖြစ်သည်။

<video controls preload="metadata" src="/videos/example-network.mp4"></video>

`iroha`၊ `iroha3d`၊ `kagami`၊ `musubi` ဘိုင်နရီများနှင့် `jq` လိုအပ်သည်။ [Iroha ထည့်သွင်းခြင်း](/my/get-started/install-iroha.md) ကို ကြည့်ပါ။ ကွန်မန်းအားလုံးကို တာမီနယ်တစ်ခုတည်းနှင့် ဖိုင်တွဲအသစ်တစ်ခုတည်းတွင် လုပ်ဆောင်ပါ။

## 1. ကွန်ရက်ကို စတင်ခြင်း {#_1-start-the-network}

Kagami က အတည်ပြုသူလေးဦးနှင့် ငွေရှိပြီးသား အကောင့်တစ်ခုကို ဖန်တီးသည်။ ဤအကောင့်သည် ကလပ်၏ စီမံခန့်ခွဲသူ ဖြစ်သည်:

```bash
kagami localnet up
ADMIN="$(kagami context show --json | jq -er .client_config)"
```

ကွန်ပျူတာ နှေး၍ အချိန်ပိုလိုလျှင် `kagami localnet up --timeout 600` ကို သုံးပါ။

::: tip ကီးများ ရှိသည့်နေရာ

လယ်ဂျာတွင် လျှို့ဝှက်ကီး လုံးဝ မပါပါ။ ကီးတစ်ခုစီသည် ပိုင်ရှင်၏ ဖိုင် သို့မဟုတ် စက်ထဲတွင်သာ ရှိပြီး ကွန်ရက်က လက်မှတ်များကိုသာ မြင်ရသည်။ ကီး၊ စကားဝှက် သို့မဟုတ် ကိုယ်ရေးကိုယ်တာ စာရွက်စာတမ်းကို [မက်တာဒေတာ](/my/blockchain/metadata.md) ထဲ မထည့်ပါနှင့်။ နုဒ်တိုင်းက ၎င်းကို သိမ်းဆည်းထားပြီး မှတ်တမ်းသမိုင်းမှ ဖယ်ရှား၍ မရပါ။ [ကုဒ်ဝှက်စနစ်သုံး ကီးများ သိမ်းဆည်းခြင်း](/my/guide/security/storing-cryptographic-keys.md) ကို ကြည့်ပါ။

:::

## 2. ပါဝင်သူများ ဖန်တီးခြင်း {#_2-create-the-people}

လူတစ်ဦးစီအတွက် ကလိုင်းယင့်ဖိုင်တစ်ခုစီ ဖန်တီးပါ။ လွှဲပြောင်းမှုက ၎င်းတို့အား ဝန်ဆောင်ခများအတွက် ငွေပေးပြီး ၎င်းတို့၏ အကောင့်များကို မှတ်ပုံတင်ပေးသည်:

```bash
PEOPLE="$PWD/people"

kagami advanced client-configs --base-config "$ADMIN" \
  --out-dir "$PEOPLE" --names alice,bob,carol,dan

key() { awk -F'"' '/^public_key/ {print $2}' "$1"; }
account() { iroha tools address convert --network-prefix 753 "$(key "$1")"; }
as() { local config="$1"; shift; iroha --config "$config" --fee-payer authority "$@"; }

ADMIN_ID="$(account "$ADMIN")"
for person in alice bob carol dan; do
  as "$ADMIN" ledger asset transfer --definition-alias xor#universal \
    --account "$ADMIN_ID" --to "$(account "$PEOPLE/$person.toml")" --quantity 1000
done
```

Alice နှင့် Bob သည် အဖွဲ့ဝင်များ ဖြစ်သည်။ Carol နှင့် Dan က ဘုံရန်ပုံငွေကို ထိန်းသိမ်းစောင့်ရှောက်သည်။

## 3. ဘုံရန်ပုံငွေ ဖန်တီးခြင်း {#_3-create-the-treasury}

ဘုံရန်ပုံငွေသည် [လက်မှတ်များစွာသုံး အကောင့်](/my/cookbook/multisig.md) တစ်ခု ဖြစ်သည်။ ၎င်းတွင် လျှို့ဝှက်ကီး မရှိပါ။ ထိန်းသိမ်းစောင့်ရှောက်သူ နှစ်ဦးစလုံး သဘောတူမှသာ ၎င်းမှ ငွေထွက်နိုင်သည်:

```bash
as "$ADMIN" --output-format text ledger multisig register \
  --signatories "$(key "$PEOPLE/carol.toml")" "$(key "$PEOPLE/dan.toml")" \
  --weights 1 1 --quorum 2 --transaction-ttl 1h | tee treasury.txt

TREASURY="$(sed -n 's/^multisig account id: //p' treasury.txt)"
```

အခန်းကဏ္ဍသည် အလုပ်ခွဲဝေရန် နောက်ထပ်နည်းလမ်းတစ်ခု ဖြစ်သည်။ အခန်းကဏ္ဍတစ်ခုကို ကိုင်ဆောင်သူတိုင်းသည် **တစ်ဦးတည်း** လုပ်ဆောင်နိုင်သည်။ နေ့စဉ်အလုပ်များအတွက် အခန်းကဏ္ဍကို သုံးပြီး လူအများ ပါဝင်ရန် လိုသည့် လုပ်ဆောင်ချက်များအတွက် လက်မှတ်များစွာသုံး အကောင့်ကို သုံးပါ။

## 4. အဖွဲ့ဝင်ကြေး ကောက်ခံခြင်း {#_4-collect-the-dues}

ဤစာချုပ်က အဖွဲ့ဝင်စာရင်းကို ထိန်းသိမ်းသည်။ လုပ်ဆောင်ပုံကို သင် စောင့်ကြည့်နိုင်ရန် အချိန်ထရစ်ဂါက `collect` ကို မိနစ်တိုင်း ခေါ်သုံးသည်။ တကယ့်ကလပ်တစ်ခုဆိုလျှင် ရက် 30 လျှင် တစ်ကြိမ် သတ်မှတ်မည်:

<<< @/public/examples/contracts/dues.ko{kotodama}

အချိန်ထရစ်ဂါသည် ဘလောက်တစ်ခုထဲတွင်သာ လုပ်ဆောင်ပြီး လုပ်စရာမရှိသည့် ကွန်ရက်က ဘလောက် မထုတ်ပါ။ `native_progress_attempts` ကို သတ်မှတ်ထားလျှင် အဖွဲ့ဝင်ကြေး ကောက်ခံချိန် ရောက်သည့်အခါ အတည်ပြုသူများက ဘလောက်တစ်ခု ထုတ်ပေးသည်။ [လုပ်စရာမရှိသည့် ကွန်ရက်ပေါ်မှ အချိန်ဇယားများ](/my/blockchain/triggers.md#schedules-on-an-idle-network) ကို ကြည့်ပါ။

Iroha 3 တွင် အကောင့်သည် မည်သည့်ဒိုမိန်းနှင့်မျှ မသက်ဆိုင်သဖြင့် “ဒိုမိန်းတစ်ခု၏ အကောင့်အားလုံး” ဟူ၍ မရှိပါ။ ထိုအစား စာချုပ်က ကိုယ်ပိုင်စာရင်းကို ထိန်းသိမ်းသည်။ ဤနည်းသည် ပို၍လည်း ဘေးကင်းသည်။ လူတစ်ဦးသည် မိမိကိုယ်တိုင်၏ လက်မှတ်ဖြင့်သာ အဖွဲ့ဝင်ဖြစ်လာသည်။

စာချုပ်ကို `dues.ko` အဖြစ် သိမ်းပါ။ [Musubi](/my/guide/tutorials/musubi.md) က ၎င်းကို တည်ဆောက်ပြီး တပ်ဆင်လည်ပတ်ကာ ၎င်းထံ ခေါ်သုံးမှုများ ပို့သည်။ စာချုပ်တစ်ခု၏ အမည်သည် ဒိုမိန်းတစ်ခုနှင့် သက်ဆိုင်သဖြင့် စီမံခန့်ခွဲသူက ဒိုမိန်းတစ်ခုကို ဦးစွာ ငှားရမ်းသည်။ ဖန်ရှင်နှစ်ခုကြောင့် နောက်ပိုင်းတွင် စာရိုက်ရသည်မှာ သက်သာသည်:

```bash
musubi wallet import --wallet club --config "$ADMIN"
musubi wallet namespace --wallet club club.universal

use() { # contract, person, client file
  (cd "$1" && musubi network configure "$2" --config "$3" \
    --contract "$1" --alias "$1::club.universal")
}
call() { # contract, person, entrypoint, arguments
  (cd "$1" && musubi call --network "$2" --entrypoint "$3" --args "$4" \
    --gas-limit 1500000 --max-fee-asset "$XOR" --max-fee 100)
}
```

ခေါ်သုံးမှုတစ်ကြိမ်စီသည် ၎င်း၏ ဂက်စ်ကန့်သတ်ချက် အပြည့်အတွက် ဝန်ဆောင်ခကို ဦးစွာ သီးသန့်ဖယ်ထားသည်။ ဤနေရာတွင် 75 XOR ခန့် ဖြစ်သည်။ ထို့နောက် အမှန်တကယ် သုံးခဲ့သည့် ဂက်စ်အတွက်သာ ပေးချေပြီး ၎င်းမှာ 1 XOR ထက် နည်းသည်။

စာချုပ်ကို တပ်ဆင်လည်ပတ်ပြီး ၎င်း၏ ကနဦးအခြေအနေကို သတ်မှတ်ပါ:

```bash
XOR="$(as "$ADMIN" ledger asset definition get --alias xor#universal | jq -er .id)"

musubi new dues --namespace club.universal
cp dues.ko dues/contracts/dues.ko
use dues admin "$ADMIN"
(cd dues && musubi deploy --network admin)

call dues admin hajimari "$(jq -cn --arg treasury "$TREASURY" --arg xor "$XOR" \
  '{club_treasury:$treasury, club_currency:$xor, monthly_amount:"5"}')"
```

`musubi new` သည် ၎င်း၏ ကိုယ်ပိုင်နမူနာအတွက် စမ်းသပ်မှုတစ်ခုကိုလည်း ဖန်တီးသည်။ `musubi test` ကို မလုပ်ဆောင်မီ ထိုစမ်းသပ်မှုကို အစားထိုးပါ။

စာချုပ်သည် ၎င်း၏ ကိုယ်ပိုင်အကောင့်အဖြစ် လုပ်ဆောင်သည်။ ၎င်းအတွက် လုပ်ပိုင်ခွင့်နှစ်ခု လိုအပ်ပြီး တစ်ခုစီကို သက်ဆိုင်ရာအရာ၏ ပိုင်ရှင်က ပေးသည်:

```bash
DUES="$(iroha --config "$ADMIN" contract alias resolve dues::club.universal)"
DUES_ID="$(jq -er .contract_subject_account <<< "$DUES")"
DUES_ADDRESS="$(jq -er .contract_address <<< "$DUES")"

# The owner of the contract allows its timer to call collect().
jq -cn --arg contract "$DUES_ADDRESS" \
  '{name:"CanUseContractPermission",payload:{contract:$contract,permission:"Treasurer"}}' |
  as "$ADMIN" account permission grant --id "$DUES_ID"

# Each member allows the contract to take XOR from their account, and joins.
for person in alice bob; do
  jq -cn --arg asset "$XOR#$(account "$PEOPLE/$person.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$person.toml" account permission grant --id "$DUES_ID"
  use dues "$person" "$PEOPLE/$person.toml"
  call dues "$person" join '{}'
done
```

ဤနေရာတွင် လူအားလုံးက တာမီနယ်တစ်ခုတည်းကို မျှသုံးသည်။ တကယ့်ကလပ်တစ်ခုတွင် အဖွဲ့ဝင်တစ်ဦးစီ၌ ပက်ကေ့ချ်၏ ကိုယ်ပိုင်မိတ္တူရှိပြီး မိမိ၏ ကလိုင်းယင့်ဖိုင်တစ်ခုတည်းသာ ရှိသည်။

တစ်မိနစ်ထက် ပိုစောင့်ပြီး ရလဒ်ကို ဖတ်ပါ:

```bash
as "$ADMIN" contract view --contract-alias dues::club.universal --entrypoint status
as "$ADMIN" ledger asset get --definition "$XOR" --account "$TREASURY"
```

`status` က အဖွဲ့ဝင်နှစ်ဦးနှင့် ကောက်ခံမှုအကြိမ်ရေကို ပြသည်။ ထိုအကြိမ်ရေတွင် ပထမဆုံးအဖွဲ့ဝင် မဝင်မီက အကြိမ်များလည်း ပါဝင်သည်။ အဖွဲ့ဝင်နှစ်ဦးရှိလျှင် ဘုံရန်ပုံငွေသည် တစ်ကြိမ်လျှင် 10 XOR တိုးသည်။ ရပ်လိုသည့် အဖွဲ့ဝင်သည် `leave` ကို ခေါ်သုံးပြီး ခွင့်ပြုချက်ကိုလည်း ရုပ်သိမ်းရသည်။

::: warning ကန့်သတ်ချက်မရှိသည့် ခွင့်ပြုချက်

`CanTransferAsset` တွင် အများဆုံးပမာဏ သတ်မှတ်ချက် မရှိပါ။ အဖွဲ့ဝင်များက စာချုပ်၏ ကုဒ်ကို ယုံကြည်ရပြီး စာချုပ်၏ ပိုင်ရှင်က ထိုကုဒ်ကို အစားထိုးနိုင်သည်။ ဤကဲ့သို့သော စာချုပ်၏ ပိုင်ဆိုင်ခွင့်ကို လက်မှတ်များစွာသုံး အကောင့်တစ်ခုထံ ပေးအပ်ပြီး မူရင်းကုဒ်ကို အများသိအောင် ထုတ်ပြန်ပါ။

:::

## 5. ပိုင်ဆိုင်မှုနှစ်မျိုး ဖလှယ်ခြင်း {#_5-exchange-two-assets}

Alice နှင့် Bob သည် ပိုင်ဆိုင်မှုနှစ်မျိုးလုံးကို ကိုင်ထားမည့် တတိယလူ မပါဘဲ အရောင်းအဝယ် လုပ်လိုသည်။ ဤစာချုပ်တွင် `accept` က လွှဲပြောင်းမှုနှစ်ခုလုံးကို ထရန်ဇက်ရှင်တစ်ခုတည်းတွင် လုပ်ဆောင်သည်။ တစ်ခု မအောင်မြင်လျှင် နှစ်ခုလုံး မဖြစ်ပေါ်ပါ:

<<< @/public/examples/contracts/exchange.ko{kotodama}

ဦးစွာ စီမံခန့်ခွဲသူက ဒုတိယပိုင်ဆိုင်မှုဖြစ်သည့် ကလပ်၏ အမှတ်များကို ဖန်တီးပြီး Alice ကို 10 မှတ် ပေးသည်:

```bash
POINTS='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
as "$ADMIN" ledger asset definition register --id "$POINTS" \
  --domain club.universal --name points --scale 0
as "$ADMIN" ledger asset mint --definition "$POINTS" \
  --account "$(account "$PEOPLE/alice.toml")" --quantity 10
```

စာချုပ်ကို `exchange.ko` အဖြစ် သိမ်းပြီး တပ်ဆင်လည်ပတ်ပါ။ ၎င်းတွင် `hajimari` ဖန်ရှင် မပါသဖြင့် ချက်ချင်း သုံးနိုင်သည်။ Alice က 3 မှတ်ကို 6 XOR ဖြင့် ရောင်းသည်။ တစ်ဖက်စီက မိမိပေးမည့် ပိုင်ဆိုင်မှုကိုသာ ရွှေ့ပြောင်းရန် စာချုပ်အား ခွင့်ပြုသည်:

```bash
musubi new exchange --namespace club.universal
cp exchange.ko exchange/contracts/exchange.ko
use exchange admin "$ADMIN"
(cd exchange && musubi deploy --network admin)
EXCHANGE_ID="$(iroha --config "$ADMIN" contract alias resolve exchange::club.universal |
  jq -er .contract_subject_account)"

allow() { # person, asset definition
  jq -cn --arg asset "$2#$(account "$PEOPLE/$1.toml")" \
    '{name:"CanTransferAsset",payload:{asset:$asset}}' |
    as "$PEOPLE/$1.toml" account permission grant --id "$EXCHANGE_ID"
  use exchange "$1" "$PEOPLE/$1.toml"
}
allow alice "$POINTS"
allow bob "$XOR"

call exchange alice offer "$(jq -cn --arg points "$POINTS" --arg xor "$XOR" \
  '{id:"offer1", sells:$points, sells_amount:"3", wants:$xor, wants_amount:"6"}')"
call exchange bob accept '{"id":"offer1"}'
```

ယခု Bob တွင် 3 မှတ်ရှိပြီး Alice တွင် 7 မှတ် ရှိသည်:

```bash
for person in alice bob; do
  as "$ADMIN" ledger asset get --definition "$POINTS" \
    --account "$(account "$PEOPLE/$person.toml")"
done
```

အကာအကွယ်ကို ကြည့်ရန် Alice အား လက်ဝယ်ရှိသည်ထက် ပိုများသည့် အမှတ်များကို ရောင်းရန် ကမ်းလှမ်းစေပါ။ ကွန်ရက်က Bob ၏ `accept` ကို ငြင်းပယ်သည်။ သူ၏ 6 XOR သည် သူ့ထံတွင် ဆက်ရှိနေပြီး အခကြေးငွေကိုသာ ပေးရသည်။ အဖွဲ့အစည်းများအကြား အရောင်းအဝယ်များအတွက် [စာရင်းရှင်းလင်းရေး ညွှန်ကြားချက်များ](/my/blockchain/payments.md#settle-trades) ကို သုံးပါ။ ၎င်းတို့အတွက် စာချုပ် မလိုပါ။

## 6. ကိုယ်ပိုင် အသုံးပြုခွင့်စည်းမျဉ်း ထည့်ခြင်း {#_6-add-your-own-access-rule}

ကလပ်က အဖွဲ့ဝင်များသာ ဝင်နိုင်သည်ဟူသော ကိုယ်ပိုင်စည်းမျဉ်းကို လိုချင်သည်။ ဤအတွက် ကွန်ရက်ကို ပြောင်းလဲစရာ မလိုပါ။ ကိုယ်ပိုင်ခွင့်ပြုချက်ပါသည့် စာချုပ်တစ်ခုဖြင့် လုံလောက်သည်:

<<< @/public/examples/contracts/club.ko{kotodama}

[စာချုပ်တစ်ခုဖြင့် အသုံးပြုခွင့်ကို စီမံခြင်း](/my/blockchain/executor.md#let-a-contract-manage-access) တွင် စာချုပ်က `Member` ကို ပေးအပ်ပုံကို ရှင်းပြထားသည်။ သို့ရာတွင် ကွန်ရက်၏ **ထရန်ဇက်ရှင်တိုင်း** အတွက် စည်းမျဉ်းတစ်ခု သတ်မှတ်ရန် ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်အသစ် လိုအပ်သည်။ [ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်ကို အစားထိုးခြင်း](/my/blockchain/executor.md#replace-the-executor) တွင် ကွန်မန်း၊ အန္တရာယ်များနှင့် စိစစ်ပုံကို ဖော်ပြထားသည်။

## မက်တာဒေတာ သို့မဟုတ် ကီးများ {#metadata-or-keys}

ကလပ်က ဒေတာသုံးမျိုးကို နေရာသုံးခုတွင် သိမ်းသည်:

| ဒေတာ | နေရာ | အကြောင်းရင်း |
| --- | --- | --- |
| လျှို့ဝှက်ကီးများ | လူတစ်ဦးစီ၏ စက် သို့မဟုတ် ဖိုင် | ကီးရှိသူသည် အကောင့်ကို ထိန်းချုပ်သည် |
| အဖွဲ့ဝင်စာရင်း၊ မပြီးဆုံးသေးသည့် ကမ်းလှမ်းချက်များ | စာချုပ်တစ်ခု၏ အခြေအနေဒေတာ | စာချုပ်၏ စည်းမျဉ်းများက ပြောင်းလဲမှုတိုင်းကို ကာကွယ်ရမည် |
| ဖော်ပြရန်အမည်၊ ကလပ်စည်းမျဉ်းများသို့ လင့်ခ် | အကောင့် သို့မဟုတ် ဒိုမိန်း၏ [မက်တာဒေတာ](/my/blockchain/metadata.md) | ၎င်းသည် အော့ဘ်ဂျက်တစ်ခုကို ဖော်ပြပြီး ဖတ်ခွင့်ရှိသူတိုင်း မြင်နိုင်သည် |

## ကွန်ရက်ကို ရပ်ခြင်း {#stop-the-network}

```bash
kagami localnet down
```

လယ်ဂျာသည် ဒစ်ပေါ်တွင် ဆက်ရှိနေသည်။ `kagami localnet up` သည် ရပ်ခဲ့သည့်နေရာမှ ဆက်လုပ်ပြီး `kagami localnet reset local` သည် ဤလယ်ဂျာကို ဆက်မသုံးတော့ဘဲ ဖယ်ထားသည်။

## ဆက်စပ်စာမျက်နှာများ {#related-pages}

- [အလေးချိန်သတ်မှတ်ထားသည့် လက်မှတ်များစွာသုံးစနစ်](/my/cookbook/multisig.md)
- [စမတ်စာချုပ် တည်ဆောက်ပြီး တပ်ဆင်လည်ပတ်ခြင်း](/my/cookbook/smart-contracts.md)
- [ထရစ်ဂါများ](/my/blockchain/triggers.md)
- [ခွင့်ပြုချက်များနှင့် အခန်းကဏ္ဍများ](/my/cookbook/permissions-and-roles.md)
