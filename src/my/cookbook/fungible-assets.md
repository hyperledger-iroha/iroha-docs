---
translation_locale: my
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# အချင်းချင်း အစားထိုးလဲလှယ်နိုင်သော ပိုင်ဆိုင်မှုများ {#fungible-assets}

## ရရှိမည့်ရလဒ် {#outcome}

ကိုယ်ပိုင်တိုကင်တစ်ခု ဖန်တီးပါ။ Taira ပေါ်ရှိ လက်ရှိပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်များကို စစ်ဆေးပါ။ ထို့နောက် ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက်တွင် ပိုင်ဆိုင်မှုတစ်မျိုးကို မှတ်ပုံတင်၊ အသစ်ထုတ်ဝေ၊ လွှဲပြောင်း၊ ဖျက်သိမ်းပြီး လက်ကျန်များကို စစ်ဆေးပါ။ ဤလက်တွေ့နမူနာတွင် ရှေ့ဆက်မပါသော စံ Base58 ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် ID များ၊ ဒိုမိန်းပါသော အမည်ပွားများ၊ ဒိုမိန်းမပါသော I105 အကောင့် ID များနှင့် ဝန်ဆောင်ခပေးချေမှုကို အတိအလင်း သတ်မှတ်သည့်နည်းကို သုံးသည်။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- `curl`၊ `jq`၊ Node.js 24 နှင့် လက်ရှိ `iroha`၊ `kagami`၊ `musubi` ဘိုင်နရီများ။
- Taira သို့ ဖတ်ရန်သက်သက် ဝင်ရောက်ခွင့်။
- အဆင့်ဆင့် ရေးသွင်းသည့် နမူနာအတွက် [Iroha စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md) မှ ထုတ်ထားသည့် စက်တွင်းကွန်ရက်။ ၎င်းတွင် `./localnet/client.toml` ရှိပြီး Torii ကို `http://127.0.0.1:8080` တွင် လည်ပတ်ထားရမည်။

## အဆင့်များ {#steps}

### 1. လက်မှတ်ထိုးသူမလိုဘဲ Taira ရှိ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်များကို ကြည့်ခြင်း {#_1-inspect-taira-definitions-without-a-signer}

အရင်းအမြစ်အဓိပ္ပါယ်ဖွင့်ဆိုချက်များတွင် ပွင့်လင်းမြင်သာမှုမရှိသော Base58 ID၊ ပြသမည့်အမည်၊ ထုတ်ပေးနိုင်မှုမူဝါဒ၊ ကိန်းဂဏန်း scale၊ ရွေးချယ်နိုင်သော alias၊ ပိုင်ရှင်၊ ရွေးချယ်နိုင်သော ပိုင်ရှင်ဒိုမင် သို့မဟုတ် ဒေတာနေရာ၊ လက်ကျန်မူဝါဒနှင့် စုစုပေါင်းပမာဏတို့ ပါဝင်သည်။ တိကျသော လက်ကျန်တွင် ၎င်းကို ကိုင်ဆောင်ထားသည့် အကောင့်နှင့် ရွေးချယ်နိုင်သော ဒေတာနေရာ နယ်ပယ်လည်း ပါဝင်သည်။

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

JavaScript ပုံစံကို `node taira-assets.mjs` ဖြင့် လုပ်ဆောင်ပါ။ အများမြင်နိုင်သည့် ပိုင်ဆိုင်မှု ID များသည် Base58 တန်ဖိုးသက်သက် ဖြစ်သည်။ `cookbook_credit#docs.universal` ကဲ့သို့ လူဖတ်လွယ်သည့် တန်ဖိုးမှာ ထို ID များထဲမှ တစ်ခုကို ညွှန်းသည့် အမည်ပွားဖြစ်သည်။

### 2. စက်တွင်းကွန်ရက်ရှိ လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်နှင့် လက်ခံမည့်အကောင့်ကို ပြင်ဆင်ခြင်း {#_2-prepare-the-local-authority-and-destination}

ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်တိုင်းသည် ဖန်တီးသူပိုင် ဒိုမိန်းတစ်ခုအောက်တွင် ရှိသည်။ စက်တွင်းကလိုင်းယင့်အကောင့်အတွက် ဒိုမိန်းတစ်ခု ရယူပါ။

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

ကလိုင်းယင့်၏ အများသုံးကီးမှ ၎င်း၏ အကောင့် ID ကို တွက်ထုတ်ပြီး ပိုင်ဆိုင်မှုလက်ခံမည့် ဒုတိယအကောင့်ကို ဖန်တီးပါ။ လျှို့ဝှက်ကီးကို ရေးထုတ်မပြပါ။

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

ဤကွန်ရက်တွင် အခြားလက်တွေ့နမူနာကို လုပ်ဆောင်ပြီးသားဆိုလျှင် `musubi`၊ `kagami` နှင့် `account register` ကွန်မန်းများကို ကျော်ပြီး ကိန်းရှင်များကိုသာ သတ်မှတ်ပါ။

### 3. ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် မှတ်ပုံတင်ခြင်း {#_3-register-a-numeric-definition}

`cookbook_credit#docs.universal` ကဲ့သို့ အမည်ပွားများကြောင့် Base58 ID အစား လူဖတ်လွယ်သည့် အမည်ကို သုံးနိုင်သည်။ ဒိုမိန်းပိုင်ရှင်က ထိုဒိုမိန်းရှိ ပိုင်ဆိုင်မှုအမည်ပွားများကို စီမံရန် ခွင့်ပြုချက်ကို မိမိကိုယ်တိုင် ပေးအပ်နိုင်သည်။

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI က `payload` ကို နေရာလွတ်မပါသည့် [စံအဖြစ် သတ်မှတ်ထားသော JSON](/my/blockchain/metadata.md#json-input-for-the-cli) ပုံစံဖြင့်သာ လက်ခံသည်။

ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ကို မှတ်ပုံတင်ပါ။ ဒဿမနေရာကို `2` ဟု သတ်မှတ်လျှင် ဒဿမနောက်တွင် ဂဏန်းနှစ်လုံး ထည့်နိုင်သည်။ `--mint-once` ကို ချန်ထားလျှင် မူလသတ်မှတ်ချက်ဖြစ်သည့် `Infinitely` မူဝါဒအတိုင်း ရှိနေမည်။

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

ဤ ID သည် သီးသန့်ကွန်ရက်အတွက် နမူနာဖြစ်သည်။ Taira ရှိ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်အတွက် ကိုယ်ပိုင် ID နှင့် ထိုကွန်ရက်တွင် သင့်အကောင့်က ငှားရမ်းထားသည့် ဒိုမိန်း လိုအပ်သည်။ Rust တွင် `AssetDefinitionId::derive_from_components(domain, name)` က သင့်ဒိုမိန်းနှင့် ပိုင်ဆိုင်မှုအမည်မှ မှန်ကန်သော ID ကို တွက်ထုတ်ပေးသည်။

### 4. အသစ်ထုတ်ဝေခြင်း၊ လွှဲပြောင်းခြင်းနှင့် ဖျက်သိမ်းခြင်း {#_4-mint-transfer-and-burn}

ဒေတာရေးသွင်းသည့် ကွန်မန်းအားလုံးက လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်ကို ဝန်ဆောင်ခပေးသူအဖြစ် အတိအလင်း ရွေးထားသည်။ CLI က လက်မှတ်မထိုးမီ ထိုထရန်ဇက်ရှင်အတိအကျအတွက် ဝန်ဆောင်ခ ခန့်မှန်းချက်ကို ရယူပြီး မူလသတ်မှတ်ချက်အရ ရလဒ်ကို စောင့်သည်။

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

ဖျက်သိမ်းပြီးနောက် မူလအကောင့်လက်ကျန် `64.50`၊ လက်ခံအကောင့်လက်ကျန် `25.50` နှင့် စုစုပေါင်းပမာဏ `90.00` ဖြစ်သင့်သည်။

::: warning ခွင့်ပြုချက် အကျုံးဝင်သည့် နယ်ပယ်

Taira တွင် ရေးသွင်းမှုတိုင်းအတွက် `--fee-payer authority` ကို အသုံးပြုပါ။ CLI သည် လက်မှတ်မထိုးမီ Taira ၏ အခွန်အရင်းအမြစ်ဖြင့် တိကျသော အခွန်ကို ခန့်မှန်းတွက်ချက်ပြသသည်။ မှတ်ပုံတင်ရန် အဓိပ္ပါယ်ဖွင့်ဆိုချက်၏ `--domain` ကို ပိုင်ဆိုင်ရန် လိုအပ်ပြီး alias အတွက် `CanManageAssetDefinitionAlias` လည်း လိုအပ်သည်။ ထုတ်ပေးရန် အဓိပ္ပါယ်ဖွင့်ဆိုချက်ကို ပိုင်ဆိုင်ခြင်း သို့မဟုတ် `CanMintAssetWithDefinition` သို့မဟုတ် `CanMintAssetToAccount` ကို ကိုင်ဆောင်ထားခြင်း လိုအပ်သည်။ လွှဲပြောင်းခြင်းနှင့် ဖျက်ဆီးခြင်းအတွက် ပေးပို့သည့် လက်ကျန်အပေါ် အခွင့်အာဏာ လိုအပ်သည်။ faucet မှ ငွေထည့်ထားသော အကောင့်သည် အလိုအလျောက် ထုတ်ပေးသူ မဖြစ်ပါ။

:::

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

သက်ဆိုင်ရာ လက်ကျန်နှစ်ခုစလုံးကို ဖတ်ပြီးနောက် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ကို ဖတ်ပါ။ လုပ်ဆောင်ပြီးနောက် အခြေအနေကို သိရန် ပို့သည့် ဤဒေတာဖတ်ရန် တောင်းဆိုချက်များ၏ ရလဒ်ဖြင့် အောင်မြင်မှုကို ဆုံးဖြတ်သည်။ တင်သွင်းမှု အတည်ပြုမှတ်တမ်းတစ်ခုတည်းဖြင့် မလုံလောက်ပါ။ နောက်ဆုံးကွန်မန်းက ကိုင်ဆောင်သူအားလုံးကို စာရင်းပြသည်။

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

အက်ပ်တွင် မှန်မမှန် စစ်ဆေးရာ၌ ဂဏန်းတန်ဖိုးများကို နှစ်အခြေခံ ဒဿမအမှတ်ရွေ့ကိန်းများအဖြစ် မနှိုင်းယှဉ်ဘဲ ဒဿမနေရာ ပုံသေထားသည့် ဆယ်အခြေခံကိန်းများအဖြစ် နှိုင်းယှဉ်သင့်သည်။ အကောင့်အပြင် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်၏ ID ကိုလည်း စစ်ဆေးအတည်ပြုသင့်သည်။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- `#` ပါသော ID သည် အမည်ပွား သို့မဟုတ် လက်ကျန်တစ်ခုကို တိုက်ရိုက်ညွှန်းသည့် တန်ဖိုးဖြစ်ပြီး စံပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် ID မဟုတ်ပါ။ `--definition` တွင် Base58 တန်ဖိုးသက်သက်ကို သုံးပါ သို့မဟုတ် `--definition-alias` တွင် ချိတ်ထားသည့် အမည်ပွားကို ထည့်ပါ။
- `Scale` အမှားသည် ပမာဏတစ်ခုတွင် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်က ခွင့်ပြုသည်ထက် ဒဿမနောက်ရှိ ဂဏန်းအရေအတွက် ပိုများနေကြောင်း ဖော်ပြသည်။
- `Mintability` ကြောင့် ငြင်းပယ်ခံရလျှင် `Once`၊ `Not` သို့မဟုတ် `Limited(n)` မူဝါဒအရ အသစ်ထုတ်ဝေခွင့် ကုန်သွားခြင်း သို့မဟုတ် အသစ်ထုတ်ဝေခွင့် မရှိခြင်း ဖြစ်သည်။ ယခင်မှတ်တမ်းများကို ပြန်မရေးပါနှင့်။ ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်ကို ဖတ်ရန် တောင်းဆိုရာမှ ပြန်ရသည့် မူဝါဒကို သုံးပါ။
- မူလသတ်မှတ်ချက်အရ မှတ်ပုံမတင်ထားသည့် အကောင့် ID သို့ လွှဲပြောင်းလျှင် ထိုအကောင့်ကို ဖန်တီးပေးသည်။ ကွန်ရက်က ဤလုပ်ဆောင်ချက်ကို ပိတ်ထားနိုင်သဖြင့် အဆင့် 2 တွင် လက်ခံမည့်အကောင့်ကို အရင်မှတ်ပုံတင်သည်။
- `Can't register asset definition` ဆိုလျှင် လက်မှတ်ထိုးသူက `--domain` ပါ ဒိုမိန်းကို မပိုင်ပါ။ `CanManageAssetDefinitionAlias` ဆိုင်ရာ အမှားပြလျှင် အမည်ပွားအတွက် ခွင့်ပြုချက် ပေးအပ်မထားပါ။
- ဝန်ဆောင်ခကြောင့် ငြင်းပယ်ခြင်းသည် ညွှန်ကြားချက် မလုပ်ဆောင်မီ ဖြစ်ပေါ်သည်။ ဝန်ဆောင်ခပေးသူကို ရွေးပြီး ၎င်း၏ XOR လက်ကျန်ကို စစ်ဆေးပါ။
- ယခင်က လုပ်ဆောင်ခဲ့သဖြင့် စက်တွင်း၌ အသေသတ်မှတ်ထားသည့် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် ရှိပြီးသားဆိုလျှင် စက်တွင်းကွန်ရက်အသစ် ထုတ်လုပ်၍ စတင်ပါ သို့မဟုတ် ရှိပြီးသားအခြေအနေမှ ဆက်လုပ်ပါ။ Base58 ID နေရာတွင် ပုံစံမမှန်သည့် ကျပန်းစာသားတွဲကို မည်သည့်အခါမျှ အစားမထိုးပါနှင့်။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ပိုင်ဆိုင်မှုသက်တမ်းတစ်လျှောက် ပေါင်းစပ်စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [ပုံသေသတ်မှတ်ထားသည့် ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Rust ဖြင့် ပိုင်ဆိုင်မှု တည်ဆောက်သည့် နမူနာများ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [ပိုင်ဆိုင်မှုများ](/my/blockchain/assets.md)
- [ညွှန်ကြားချက်များ](/my/blockchain/instructions.md)
- [ခွင့်ပြုချက်တိုကင်များ](/my/reference/permissions.md)
- [JavaScript နှင့် TypeScript](/my/guide/tutorials/javascript.md)
