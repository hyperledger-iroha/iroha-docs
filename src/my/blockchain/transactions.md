---
translation_locale: my
translation_source: /blockchain/transactions.md
translation_source_hash: cf34d264da6c6ae74f2bf215633cc2eec024f92bb15e689b5ac1be8ebad00e4b
translation_status: machine-validated
translation_engine: nllb-200-ct2
---

# ငွေပေးချေမှု {#transactions}

ငွေပေးချေမှုသည် blockchain တွင်လုပ်ဆောင်ရန် လက်မှတ်ရေးထိုးထားသောတောင်းဆိုချက်တစ်ခုဖြစ်သည်။ လုပ်ဆောင်နိုင်သည့် အသုံးဝင်ဝန်ပိုးသည် [ညွှန်ကြားချက်](./instructions.md) ၏ အမိန့်ချိထားသောအတန်း၊ စာချုပ်နည်းပညာခေါ်ယူခြင်း, IVM ဘိုက်ကုတ် (သို့မဟုတ်) သက်သေပြထားသော IVM အကောင်အထည်ဖော်မှုဖြစ်နိုင်တယ်။ လက်ရှိစာချုပ် အကောင်အ ထည်ဖော်မှုပုံစံအတွက် [အသိဉာဏ်ရှိတဲ့ စာချုပ်များ](./smart-contracts.md) ကိုကြည့်ပါ။

Transaction များသည် အခြေအနေပြောင်းလဲမှု သို့မဟုတ် executable အလုပ်ကို လုပ်ဆောင်သည်။ ဖတ်ရှုရုံ စစ်ဆေးမှုသည် လက်မှတ်ထိုးထားသော query များ သို့မဟုတ် အများသုံး ဖတ်ရှုမှု endpoint များကို သုံးပြီး transaction မဖန်တီးပါ။

Commit လုပ်ထားသော ဘလော့ခ်ထဲ ဝင်ခွင့်ရသော transaction ကို ၎င်း၏ လုပ်ဆောင်မှုရလဒ်နှင့်အတူ သိမ်းသည်။ လုပ်ဆောင်မှုအတွင်း ငြင်းပယ်ခံရသည့် ရလဒ်လည်း ပါဝင်သည်။ မမှန်သော envelope သို့မဟုတ် တန်းစီစာရင်းက လက်မခံသော transaction ကဲ့သို့ ဘလော့ခ်ဝင်ခွင့် မရမီ ငြင်းပယ်ခံရသည့် တောင်းဆိုမှုများကို ဘလော့ခ်ထဲ မသိမ်းပါ။

ပုဂ္ဂလိကဘဝကို ထိန်းသိမ်းတဲ့ အရင်းအမြစ် လှုပ်ရှားမှုအတွက် [အမည်မသိ ငွေပေးချေမှု](./anonymous-transactions.md) ကိုကြည့်ပါ။ အမည်မဲ့ ငွေကြေးလုပ်ငန်းတွေမှာ အများပိုင်စာရင်းကနေ စာရင်းဆီက ဘားလန်အပြောင်းအစား ကာကွယ်ထားတဲ့ အရင်းအမြတ်မှတ်စုတွေ၊ cryptographic commitment တန်ဖိုးတွေ၊ nullifiers နဲ့ zero knowledge proof တွေ သုံးပါတယ်။

ရွေးချယ်ထားတဲ့ ပွင့်လင်းမြင်သာတဲ့ အကောင်အထည်ဖော်မှု သက်ရောက်မှုအပေါ် သက်သေခံသက်သေများအတွက် [FastPQ](./fastpq.md) ကိုကြည့်ပါ။ FastPQ သည် ပုံမှန် ငွေကြေးဆောင်ရွက်မှု အကောင်အ ထည်ဖော်ပြီးနောက် အကောင်အတာသက်သေများကို စားသုံးပြီး ထောက်ပံ့ state transitions များအတွက် deterministic proof batches တွေကို တည်ဆောက်တယ်။

အရွက်သုံးရွက်ရှိလျှင် နောက်ဆုံးဟက်ရှ်တန်ဖိုးသည် မပြောင်းလဲဘဲ အထက်အဆင့်သို့ ရောက်သွားသည်။ စစ်ဆေးသူသည် အဆင့်တူ တွဲဖက်အဆစ်၏ ဟက်ရှ်တန်ဖိုးတစ်ခု လိုအပ်ပြီး အမြစ်နှင့် အရွက်အရေအတွက် နှစ်ခုလုံး၏ စစ်မှန်မှုကို အတည်ပြုရမည်။ ကြားအဆင့် ဟက်ရှ်တန်ဖိုးများကို ယာယီမှတ်ဉာဏ်တွင် သိမ်းခြင်းဖြင့် နောက်ပိုင်းသက်သေများအတွက် တွက်ချက်ရမှု လျော့နည်းသည်။ လုပ်ဆောင်ချက်ရလဒ်ကို သီးခြားစစ်ဆေးပါ။

မှတ်ဉာဏ်ထဲတွင် `MerkleTree` သည် မရှိသောအဆစ်များကို `None` ဖြင့် မှတ်သားသည်။ နေရာလွတ်တစ်ခုသည်လည်း မှတ်ဉာဏ်ထဲတွင် နေရာယူသည်။ မရှိသောအဆစ်အစား သုညများသာပါသော ဟက်ရှ်တန်ဖိုးကို သစ်ပင်က မသုံးပါ။ အောက်အဆင့်ရှိ အဆစ်နှစ်ခုလုံး မရှိလျှင် မိခင်အဆစ်၏ ဟက်ရှ်တန်ဖိုးကို မတွက်ချက်ပါ။

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## Taira တွင် ဤအလုပ်ခွင်ကို run လုပ်ပါ။ {#try-it-on-taira}

လတ်တလော အများပြည်သူ Taira ဘလော့ခ်များနှင့် ငွေပေးချေမှုအခြေအနေများကို လက်မှတ်ရေးထိုးစာရင်းမပါဘဲ စစ်ဆေးရန် Explorer လမ်းကြောင်းများကို အသုံးပြုပါ။

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?page=1&per_page=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?page=1&per_page=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

သင့် app က အရင်က တင်ပြခဲ့တဲ့ ငွေပေးချေမှုကို လိုက်နာဖို့ စာရင်းထဲက `hash` ကို ကူးယူပြီး explorer ရဲ့ အသေးစိတ် လမ်းကြောင်းကို စစ်ဆေးပါ။

```bash
TX_HASH='<transaction-hash>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

စာရွက်စာတမ်းတင်ရန်အတွက် လက်မှတ်ရေးထိုးထားသော Norito ဒေတာ ကွန်တိန်နာ၊ မှန်ကန်သော ကွင်းဆက် ID၊ အခွန်မီတာဒေတာများနှင့် testnet မှထောက်ပံ့သည့် Taira အကောင့်ကို လိုအပ်သည်။

Taira တွင် အခကြေးငွေပေးရသည့် ဥပမာများအတွက် [Taira တွင် စမ်းသပ်ကွန်ရက်သုံး XOR ရယူရန်](/my/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) မှ ကူညီရေးပရိုဂရမ်ကို `taira_faucet_claim.py` အဖြစ် သိမ်းပါ။ ထို့နောက် အများသုံး စမ်းသပ်ငွေဖြည့်ဝန်ဆောင်မှုမှတစ်ဆင့် လက်မှတ်ထိုးသူအတွက် ငွေကို ဦးစွာဖြည့်ပါ။

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

curl -fsS https://taira.sora.org/v1/accounts/faucet/puzzle | jq .
python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

testnet ငွေကြေးထောက်ပံ့မှု ဝန်ဆောင်မှု ပဟေဠိ (သို့) တောင်းဆိုချက် လမ်းကြောင်း `502` ကိုပြန်ပို့ပါက၊ ငွေပေးချေမှုကိုကိုယ်၌ debugging မလုပ်ခင် စောင့်ပြီး ထပ်မံစမ်းသပ်ပါ။

Taira အခွန်အရင်းအမြစ် မီတာဒေတာကို ငွေပေးချေမှု တင်ပြရာတွင် ချိတ်ဆက်ပါ

```bash
printf '{"gas_asset_id":"%s"}\n' "$TAIRA_FEE_ASSET" > taira.tx-metadata.json

iroha --config ./taira.client.toml \
  --metadata ./taira.tx-metadata.json \
  ledger transaction ping --msg "faucet-funded taira transaction"
```

## Offline ငွေပေးချေမှု {#offline-transactions}

Iroha မှာ offline transaction workflows နှစ်ခုရှိပါတယ်-

- **အင်တာနက်မချိတ်ဘဲ လက်မှတ်ထိုးခြင်း** သည် လက်မှတ်ထိုးစက် ချိတ်ဆက်မှုဖြုတ်ထားစဉ် ပုံမှန် လက်မှတ်ထိုးထားသော transaction ကို ဖန်တီးသည်။ အွန်လိုင်း client တစ်ခုက လက်မှတ်ထိုးထားသော envelope ကို Torii သို့ မတင်သွင်းမချင်း transaction ကို မလုပ်ဆောင်သဖြင့် မှန်ကန်သော chain ID၊ authority အကောင့်၊ ခွင့်ပြုချက်များ၊ အခကြေးငွေနှင့် transaction သက်တမ်းတို့ လိုအပ်နေဆဲဖြစ်သည်။
- Kagemusha Offline Cash သည် အွန်လိုင်းတွင်ရှိစဉ်မှာ ငွေကြေးအိတ်ကို ထိပ်ဆုံးထည့်သွင်းပေးသည်၊ လက်ခံရရှိသူကစတင်သည့် ငွေကြေးမှ ငွေကြေးသို့ လွှဲပြောင်းမှုများကို ပိတ်ပင်ထားပြီး ငွေကြေးနှစ်လုံး offline ရှိစဉ်တွင် ထောက်ပံ့ပေးပြီး လက်ခံရရှိသူများအွန်လိုင်းသို့ ပြန်လာသောအခါ ရလဒ်ဖြစ်သော မှတ်စုအခြေအနေကို redeems လုပ်သည်။

Torii က Kagemusha ရဲ့ သက်တမ်းတစ်လျှောက်လုံးကို `/v1/offline/*` အောက်မှာ ဖော်ပြပါတယ်။

|Method နဲ့ API အဆုံးသတ်မှတ်ချက် |ရည်ရွယ်ချက်|
| --- | --- |
|`GET /v1/offline/readiness` |`asset_definition_id` အတွက် Kagemusha အသင့်ရှိမှုကို အကဲဖြတ်ပါ။ |
|`POST /v1/offline/receiver-lineage` |လက်မှတ်ရေးထိုးထားတဲ့ လက်ခံရရှိသူရဲ့ တောင်းဆိုချက်အတွက် သက်သေခံတဲ့ တက်ကြွတဲ့ မှတ်ပုံတင် အမျိုးအစားကို ဖြေရှင်းပါ။ |
|`POST /v1/offline/top-up` |လက်မှတ်ရေးထိုးထားသော အွန်လိုင်းမှ အွန်လိုင္းသို့ ထပ်မံဖြည့်စွက်မှု တင်ပြပါ |
|`POST /v1/offline/redeem` |လက်မှတ်ထိုးထားတဲ့ Offline ပြန်လည်ဖြည့်စွက်မှု တင်ပြပါ |
|`GET /v1/offline/operations/{operation_id}` |ထပ်မံဖြည့်စွက်ခြင်း (သို့) ပြန်လည်ဝယ်ယူခြင်းရဲ့ Single Protocol Standard Status ကို ဖတ်ပါ။ |

Offline operation ကို မလုပ်ခင် အရင်းအမြစ်အတွက် အသင့်ရှိမှုကို စစ်ဆေးပါ။

```bash
curl -fsS --get https://taira.sora.org/v1/offline/readiness \
  --data-urlencode 'asset_definition_id=<canonical_asset_definition_id>' \
  | jq '{ready, blockers, artifact_set}'
```

အဆင်သင့်ဖြစ်မှုသည် wallet ကို အသက်ဝင် bridge ABI 21 နှင့် စစ်မှန်ကြောင်း အတည်ပြုထားသော V4 artifact အစုတို့နှင့် ချည်နှောင်သည်။ မျိုးဆက်မှတ်တမ်း၊ ငွေဖြည့်မှုနှင့် ပြန်လည်ရွေးနုတ်မှု တောင်းဆိုချက်များသည် အမျိုးအစားသတ်မှတ်ထားသော `application/x-norito` archive များကို သုံးသည်။ ငွေဖြည့်မှုနှင့် ပြန်လည်ရွေးနုတ်မှုတို့သည် လုပ်ဆောင်မှု resource ကို ညွှန်သော `Location` ခေါင်းစီးပါသည့် `202 Accepted` ကို ပြန်ပေးသည်။ ပါဝင်သော သုညမဟုတ်သည့် လုပ်ဆောင်မှု ID က ထပ်လုပ်လည်း ရလဒ်မပြောင်းစေရန် သတ်မှတ်သော ကီးကို ပေးသည်။

ပုံမှန် စီးဆင်းမှုက-

1. `ready` မှားယွင်းတယ် (သို့) တားဆီးမှုတစ်ခုခုရှိရင် အသင့်ဖြစ်မှုကို မေးမြန်းပြီး ရပ်ပါ။
2. Swift (သို့) JVM ကို ရိုက်နှိပ်ထားသော Wallet ကိုသုံးပြီး Single Protocol Standard Top-up Archive ကိုတည်ဆောက်ခြင်း၊ တင်သွင်းခြင်းနှင့် input note state နှင့် operation ID နှစ်ခုစလုံးကိုအဆုံးသတ်ချိတ်ဆက်အခြေအနေသို့ရောက်မချင်း သိမ်းဆည်းပါ။
3. လိုအပ်ပါက လက်ခံသူ မှတ်ပုံတင် မျိုးရိုးစဉ်ကို ဖြေရှင်းရန်၊ ကွန်ရက် peer-sharing တစ်ခုစီကို ဒေသတွင်းတွင် တည်ဆောက်ပြီး စစ်ဆေးရန်နှင့် လွှဲပြောင်းမှုကို အသိအမှတ်ပြုရန်မတိုင်မီ ကုဒ်သွင်းထားသော မှတ်စုအခြေအနေကို ဆက်လက်တည်ရှိပါ။
4. လက်ခံသူက အွန်လိုင်းမှာရှိတဲ့အခါ Single Protocol Standard Redemption Archive ကိုတည်ဆောက်ပြီး တင်ပေးပြီး ၎င်းရဲ့ လုပ်ငန်းအရင်းအမြစ်ကို နောက်ဆုံးအထိ စစ်ဆေးပါ။

အွန်လိုင်းသက်တမ်းကာလအတွင်း မှတ်စုအခြေအနေပြန်မလာခင်အထိ blockchain ledger သည်ပဋိပက္ခဖြစ်နေသော offline လွှဲပြောင်းမှုကို သတိပြုနိုင်ခြင်းမရှိပါ။ ထို့ကြောင့် Wallet နှင့် operator မူဝါဒသည်တန်ဖိုးသတ်မှတ်ချက်များ၊ သက်တမ်းကုန်ဆုံးခြင်း၊ လက်ခံထုတ်လွှင့်သူများ၊ ရေရှည် တည်တံ့သည့် ဒေသတွင်း သိုလှောင်မှုနှင့် ညှိနှိုင်းရေး ပြတင်းပေါက်များကို အကောင်အထည်ဖော်သင့်သည်။

`Grant` ညွှန်ကြားချက်ဖြင့် ငွေပေးချေမှု အသစ်တစ်ခု ဖန်တီးခြင်း၏ ဥပမာကို ဖော်ပြပါသည်- ဤလုပ်ငန်းစဉ်တွင် Mouse သည် Alice ကို သတ်မှတ်ထားသော အခန်းကဏ္ဍ (`role_id`) ကို ပေးအပ်နေသည်။ [အပြည့်အစုံ ဥပမာ](./permissions.md#register-a-new-role) ကို စစ်ဆေးပါ။

```rust
let grant_role = Grant::account_role(role_id, alice_id);
let grant_role_tx = TransactionBuilder::new(chain_id, mouse_id)
    .with_instructions([grant_role])
    .sign(mouse_private_key);
```
