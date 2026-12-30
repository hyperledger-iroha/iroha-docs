---
translation_locale: my
translation_source: /cookbook/nfts.md
translation_source_hash: 500114598aa1575c4b15ea2b8963ae796a7ee104997e4d267d41e8cf4bc89fc2
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# NFT {#nfts}

## ရရှိမည့်ရလဒ် {#outcome}

Taira ရှိ NFT အခြေအနေကို စစ်ဆေးပါ။ ထို့နောက် ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက်တွင် တစ်မူထူးခြားသည့် NFT တစ်ခုကို မှတ်ပုံတင်၊ မွမ်းမံ၊ လွှဲပြောင်းပြီး ၎င်း၏ဒေတာကို ဖတ်ရန် တောင်းဆိုပါ။ ဤလုပ်ငန်းစဉ်တွင် `name$domain.dataspace` ပုံစံအပြည့်အစုံဖြင့် ရေးထားသော NFT ID နှင့် ပိုင်ရှင်များအတွက် စံအဖြစ် သတ်မှတ်ထားသော I105 ID များကို သုံးသည်။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- `curl`၊ `jq` နှင့် လက်ရှိ `iroha`၊ `kagami`၊ `musubi` ဘိုင်နရီများ။
- Taira သို့ ဖတ်ရန်သက်သက် ဝင်ရောက်ခွင့်။
- ရေးသွင်းရန်အတွက် [Iroha စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md) အတိုင်း ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက်။ `./localnet/client.toml` ပါရှိပြီး Torii သည် `http://127.0.0.1:8080` တွင် လည်ပတ်နေသည်။

## အဆင့်များ {#steps}

### 1. Taira ရှိ အများသုံးစုစည်းမှုကို ကြည့်ခြင်း {#_1-inspect-the-public-taira-collection}

စာမျက်နှာအလွတ် ပြန်ရလျှင် ဒေတာဖတ်ခြင်း အောင်မြင်သည်။ တောင်းဆိုထားသော စာမျက်နှာတွင် မြင်နိုင်သည့် NFT များ မရှိဟု ဆိုလိုသည်။

```bash
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/nfts?limit=5' \
  | jq '{nfts: [.items[] | {id, owned_by, metadata}], next_cursor}'
```

NFT များသည် တစ်ခုနှင့်တစ်ခု မတူညီသော မှတ်တမ်းများဖြစ်ပြီး ကိန်းဂဏန်းဖြင့် ပြသည့် လက်ကျန်များ မဟုတ်ပါ။ တစ်ခုစီတွင် ID တစ်ခု၊ ပိုင်ရှင်တစ်ဦးနှင့် ကီးအလိုက် စုထားသော JSON တန်ဖိုးအစုငယ်တစ်ခု ရှိသည်။ ထိုတန်ဖိုးအစုကို ဒေတာအစုတွင် `metadata` ဟု ခေါ်ပြီး NFT မှတ်တမ်းနှင့် `iroha` CLI တွင် `content` ဟု ခေါ်သည်။

### 2. စက်တွင်းကွန်ရက်ရှိ ပိုင်ရှင် ID များ ပြင်ဆင်ခြင်း {#_2-prepare-local-owner-ids}

NFT တစ်ခုသည် ဒိုမိန်းတစ်ခုအောက်တွင် ရှိပြီး ဒိုမိန်းပိုင်ရှင်က ထိုဒိုမိန်းတွင် NFT များကို မှတ်ပုံတင်နိုင်သည်။ စက်တွင်းကလိုင်းယင့်အကောင့်အတွက် ဒိုမိန်းတစ်ခု ရယူပါ။

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

ကလိုင်းယင့်၏ လျှို့ဝှက်ကီးကို မဖော်ပြဘဲ အကောင့် ID ကို တွက်ထုတ်ပြီး NFT လက်ခံမည့် ဒုတိယအကောင့်ကို ဖန်တီးပါ။

```bash
LOCAL_CONFIG='./localnet/client.toml'
NFT_ID='cookbook_badge$docs.universal'

OWNER_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
CURRENT_OWNER="$(iroha tools address convert --network-prefix 753 "$OWNER_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/nft-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/nft-accounts/alice.toml)"
NEW_OWNER="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$NEW_OWNER"
```

ဤကွန်ရက်တွင် အခြားလက်တွေ့နမူနာကို လုပ်ဆောင်ပြီးသားဆိုလျှင် `musubi`၊ `kagami` နှင့် `account register` ကွန်မန်းများကို ကျော်ပြီး ကိန်းရှင်များကိုသာ သတ်မှတ်ပါ။

`$` ခြားနားသင်္ကေတသည် NFT စာသားပုံစံ၏ အစိတ်အပိုင်းဖြစ်သည်။ ဒိုမိန်းနှင့် ဒေတာနေရာပါသည့် `docs.universal` နောက်ဆက်ကို အပြည့်အစုံ ထားပါ။

### 3. ကနဦးအကြောင်းအရာဖြင့် NFT ကို မှတ်ပုံတင်ခြင်း {#_3-register-the-nft-with-initial-content}

CLI က ကနဦး JSON အော့ဘ်ဂျက်ကို စံအဝင်မှ ဖတ်သည်။ လက်ရှိ လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်က ပိုင်ရှင်ဖြစ်လာသည်။

```bash
printf '%s\n' \
  '{"kind":"course_badge","level":"intro","issuer":"iroha-docs"}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft register --id "$NFT_ID"
```

### 4. အကြောင်းအရာ ကီးနှင့်တန်ဖိုးအတွဲများကို ပြင်ဆင်ခြင်း {#_4-update-the-content-map}

မက်တာဒေတာတန်ဖိုးများသည် JSON ဖြစ်သည်။ ကီးတစ်ခု သတ်မှတ်လျှင် ထိုကီးနှင့်သက်ဆိုင်သည့် အချက်အလက်တစ်ခုတည်းကို ထည့်သွင်းသည် သို့မဟုတ် အစားထိုးသည်။ NFT မှတ်တမ်းတစ်ခုလုံးကို အစားမထိုးပါ။

```bash
printf '%s' '{"color":"blue","version":1}' \
  | iroha --config "$LOCAL_CONFIG" \
      --machine --fee-payer authority \
      ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$LOCAL_CONFIG" ledger nft meta get \
  --id "$NFT_ID" --key traits
```

### 5. ပိုင်ဆိုင်ခွင့် လွှဲပြောင်းခြင်း {#_5-transfer-ownership}

စံအဖြစ် သတ်မှတ်ထားသော I105 အကောင့် ID နှစ်ခုလုံးကို ထည့်ပေးပါ။ အမည်ပွားကို `--from` သို့မဟုတ် `--to` အဖြစ် မသုံးမီ ၎င်းက ညွှန်းသည့် အကောင့်ကို ရှာဖွေရမည်။

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger nft transfer \
  --id "$NFT_ID" \
  --from "$CURRENT_OWNER" \
  --to "$NEW_OWNER"
```

::: warning ခွင့်ပြုချက် အကျုံးဝင်သည့် နယ်ပယ်

ထိုကွန်မန်းများကိုပင် Taira တွင် `taira.client.toml` နှင့် ထိုကွန်ရက်၌ သင့်အကောင့်က ငှားရမ်းထားသော ဒိုမိန်းဖြင့် သုံးနိုင်သည်။ ဒိုမိန်း သို့မဟုတ် NFT ကို မပိုင်သည့် အကောင့်သည် သက်ဆိုင်ရာခွင့်ပြုချက် အတိအကျဖြစ်သော `CanRegisterNft`၊ `CanTransferNft`၊ `CanUnregisterNft` သို့မဟုတ် `CanModifyNftMetadata` ကို ရထားရမည်။

:::

### 6. စာချုပ်တစ်ခုတွင် NFT သုံးခြင်း {#_6-use-nfts-in-a-contract}

စာချုပ်က ပိုင်ဆိုင်စီမံသည့် လုပ်ငန်းစဉ်များအတွက် Kotodama တွင် ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် NFT ဆိုင်ရာ ရန်းတိုင်မ်လုပ်ဆောင်ချက်များကို ခေါ်သုံးနိုင်သည်။ ဤနမူနာတွင် NFT တစ်ခုကို မှတ်ပုံတင်၊ လွှဲပြောင်း၊ အကြောင်းအရာပြင်ဆင်ပြီး ဖယ်ရှားသည်။

```kotodama
seiyaku NftFlow {
    permission NftAuthority;
    kotoage fn nft_issue_and_transfer() authorize(NftAuthority) {
        let owner = AccountId::parse(
            "soraQｺUS3ｷaaｶヰﾛRkﾃgyYﾚMQｱFQ3ｶﾚﾁbPKﾔﾁﾕuﾕ98FJFｾzｽﾍﾙr4jWNKヰHｦfAﾒvgDDU8SJ",
        );
        let nft = NftId::parse("n0$wonderland.universal");
        ledger::nft::mint(nft: nft, owner: owner);
        let to = AccountId::parse(
            "soraQﾌaHｲﾇｷﾀZQMｻDA6aﾔｸ7ｹｾBCBwL87ﾂﾋyﾙ8vDﾚAmrbXP4QﾙｻSｹｦﾗxﾅS56rVb7KCP25P",
        );
        ledger::nft::transfer(source: owner, nft: nft, destination: to);
        ledger::nft::set_metadata(
            nft: nft,
            key: Name::parse("issued"),
            value: Json::parse("{\"issued\":\"demo\"}"),
        );
        ledger::nft::burn(nft: nft);
    }
}
```

အသေသတ်မှတ်ထားသည့် အကောင့် ID နှစ်ခုမှာ စမ်းသပ်တန်ဖိုးများ ဖြစ်သည်။ CLI အဆင့်ဆင့်ရှင်းလင်းချက်ပါ `CURRENT_OWNER` နှင့် `NEW_OWNER` တို့ မဟုတ်ပါ။ အက်ပ်သုံးစာချုပ်တွင် အကောင့်များကို အာဂျူမန့်အဖြစ် လက်ခံပြီး [စမတ်စာချုပ်များ](./smart-contracts.md) တွင် ပြထားသည့်အတိုင်း ကွန်ပိုင်လုပ်၊ စမ်းသပ်၊ တပ်ဆင်လည်ပတ်ကာ ခေါ်သုံးပါ။ စာချုပ်သည် ကိုယ်ပိုင်လယ်ဂျာအကောင့်အဖြစ် လုပ်ဆောင်သဖြင့် ထိုအကောင့်တွင် ဒိုမိန်းနှင့် NFT ကို စီမံခွင့်ရှိရမည်။

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

NFT ကို တိုက်ရိုက်ဖတ်ပြီး ပိုင်ရှင်ပြောင်းသွားသော်လည်း အကြောင်းအရာသည် မူလအတိုင်း တွဲပါနေဆဲဖြစ်ကြောင်း စစ်ဆေးအတည်ပြုပါ:

```bash
iroha --config "$LOCAL_CONFIG" --machine ledger nft get --id "$NFT_ID" \
  > cookbook-nft.json

jq -e --arg owner "$NEW_OWNER" \
  '.owned_by == $owner and .content.traits.version == 1' \
  cookbook-nft.json
```

အကောင့်တစ်ခု ပိုင်ဆိုင်သည့် NFT အားလုံးကို ရှာရန် ဒေတာအစုကို စစ်ထုတ်ပါ။

```bash
iroha --config "$LOCAL_CONFIG" ledger nft list \
  --filter "owned_by = \"$NEW_OWNER\""
```

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- NFT ID ကို `name$domain.dataspace` ပုံစံအပြည့်အစုံဖြင့် အမြဲရေးပါ။ ရှဲလ်တွင် `$` ကို ကိန်းရှင်တန်ဖိုးဖြင့် အစားမထိုးစေရန် မျက်တောင်တစ်ထပ်အတွင်း ထည့်ရေးပါ။
- မှတ်ပုံတင်ပြီးသား NFT ID ကို ထပ်မံမှတ်ပုံတင်လျှင် ငြင်းပယ်သည်။ စက်တွင်းကွန်ရက်အသစ်ကို သုံးပါ သို့မဟုတ် သီးခြားမှတ်တမ်းအတွက် အမြဲတမ်းသုံးမည့် ID အသစ်ကို ရွေးပါ။
- မက်တာဒေတာအဝင်သည် စံအဝင်မှ ပေးပို့သည့် မှန်ကန်သော JSON ဖြစ်ရမည်။ JSON မျက်တောင်အဖွင့်အပိတ် မပါသည့် ရှဲလ်စာသားတွဲသည် မက်တာဒေတာတန်ဖိုး မဟုတ်ပါ။
- လက်ရှိပိုင်ရှင်မဟုတ်သော အကောင့်တစ်ခုက လက်မှတ်ထိုးထားသော လွှဲပြောင်းမှုအတွက် NFT ၏ ဒိုမင်ကို ပိုင်ဆိုင်ခြင်း သို့မဟုတ် တိကျသော `CanTransferNft` ခွင့်ပြုချက်ပေးအပ်ထားမှု လိုအပ်သည်။ `--from` ကို ပြောင်းလဲခြင်းသည် လက်မှတ်ထိုးသူကို မပြောင်းလဲပါ။
- လွှဲပြောင်းခြင်းသည် `owned_by` ကိုသာ ပြောင်းလဲသည်။ metadata ပြင်ဆင်မှုများနှင့် မှတ်ပုံတင်မှုဖျက်သိမ်းခြင်းသည် ဒိုမင်ပိုင်ရှင် သို့မဟုတ် ထို NFT အတွက် `CanModifyNftMetadata` သို့မဟုတ် `CanUnregisterNft` ကို ကိုင်ဆောင်ထားသော အကောင့်ထံတွင်သာ ရှိနေသည်။ ပိုင်ရှင်အသစ်သည် ၎င်းကို ဆက်လက်လွှဲပြောင်းနိုင်သည်။
- Taira က NFT အစုအလွတ်ကို ပြန်ပေးနိုင်သည်။ `items: []` ကို NFT ညွှန်ကြားချက်များ အသုံးမပြုနိုင်ကြောင်း သက်သေအဖြစ် မယူဆပါနှင့်။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ NFT ပေါင်းစပ်စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/nft.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Kotodama ၏ NFT ဆိုင်ရာ ရန်းတိုင်မ်လုပ်ဆောင်ချက် ခေါ်သုံးမှု စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_pointer_roundtrips.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Kotodama ဖြင့် NFT သက်တမ်းတစ်လျှောက် စမ်းသပ်ရာတွင် သုံးသည့် စမ်းသပ်ဒေတာအတိအကျ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/docs/examples/12_nft_flow.ko)
- [ပုံသေသတ်မှတ်ထားသော commit ရှိ Kotodama documentation ဥပမာ စမ်းသပ်မှုများ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/ivm/tests/kotodama_documentation_examples.rs)
- [NFT](/my/blockchain/nfts.md)
- [မက်တာဒေတာ](/my/blockchain/metadata.md)
- [ညွှန်ကြားချက်များ](/my/blockchain/instructions.md)
- [ခွင့်ပြုချက်တိုကင်များ](/my/reference/permissions.md)
