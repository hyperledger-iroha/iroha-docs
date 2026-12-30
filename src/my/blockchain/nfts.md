---
translation_locale: my
translation_source: /blockchain/nfts.md
translation_source_hash: 00f69bf39aa9d175b33d38185ddff568e8503e27755eede8284694f510aa8ddd
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# NFT {#nfts}

[`iroha` · `iroha3d` · `kagami`](/my/reference/binaries.md)

Iroha NFT သည် ပိုင်ရှင်တစ်ဦးသာရှိသည့် ထပ်တူမရှိသော လယ်ဂျာအော့ဘ်ဂျက်ဖြစ်သည်။ မှတ်တမ်းတစ်ခုအတွက် ကိုယ်ပိုင်အမှတ်အသား၊ မက်တာဒေတာ၊ သက်တမ်းအဆင့်ဆိုင်ရာ ဖြစ်ရပ်များနှင့် ပိုင်ဆိုင်ခွင့် လွှဲပြောင်းပုံ စည်းမျဉ်းများ လိုအပ်သော်လည်း ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် လက်ကျန် မလိုအပ်လျှင် NFT များကို သုံးပါ။

ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် [ပိုင်ဆိုင်မှု](/my/blockchain/assets.md) နှင့် မတူဘဲ NFT တွင် ကိန်းဂဏန်းတိကျမှု၊ အသစ်ထုတ်ဝေနိုင်မှု သို့မဟုတ် အကောင့်အလိုက် ပမာဏများ မရှိပါ။ NFT သည် မှတ်ပုံတင်ထားသည့် အော့ဘ်ဂျက်တစ်ခုတည်းအဖြစ် တည်ရှိပြီး ပိုင်ဆိုင်ခွင့်ကို ထိုအော့ဘ်ဂျက်ပေါ်တွင် တိုက်ရိုက် မှတ်တမ်းတင်ထားသည်။

## ဖွဲ့စည်းပုံ {#structure}

မှတ်ပုံတင်ထားသည့် `Nft` တစ်ခုတွင် အောက်ပါတို့ ပါဝင်သည်:

- `id`: `NftId` တစ်ခု
- `content`: NFT အကြောင်း ဖော်ပြသည့် မက်တာဒေတာ
- `owned_by`: NFT ကို ပိုင်ဆိုင်သည့် အကောင့်

`content` အကွက်သည် `Metadata` အတွဲစာရင်းဖြစ်သည်။ အရွယ်အစား သေးငယ်စေရန် ဖော်ပြချက်အကွက်များ၊ မပြောင်းလဲသည့် ရည်ညွှန်းချက်များ၊ ဟက်ရှ်များ၊ URI သို့မဟုတ် SoraFS လမ်းကြောင်းများကိုသာ ထိုနေရာတွင် သိမ်းပါ။ စာရွက်စာတမ်းကြီးများ၊ မီဒီယာဖိုင်များ သို့မဟုတ် မကြာခဏ ပြောင်းလဲသည့် အက်ပ်အခြေအနေကို ချိန်းပြင်ပတွင် သိမ်းပြီး NFT ပေါ်တွင် စစ်ဆေးအတည်ပြုနိုင်သည့် ရည်ညွှန်းချက်ကိုသာ ထားပါ။

## Taira တွင် စမ်းကြည့်ခြင်း {#try-it-on-taira}

အများသုံး Taira စမ်းသပ်ကွန်ရက်တွင် လောလောဆယ် NFT မှတ်တမ်းများ ရှိမရှိ စစ်ဆေးပါ:

```bash
curl -fsS 'https://taira.sora.org/v1/nfts?limit=5&include_total=true' \
  | jq '{total, nft_ids: [.items[].id]}'
```

နုဒ်က ဖွင့်ပေးထားသည့် NFT လမ်းကြောင်းများကို လက်ရှိလည်ပတ်နေသည့် စနစ်၏ OpenAPI စာတမ်းတွင် စစ်ဆေးပါ:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/nfts") or startswith("/v1/explorer/nfts"))'
```

အများသုံး စမ်းသပ်ကွန်ရက်တွင် `items` အာရေး ဗလာဖြစ်ခြင်းသည် မှန်ကန်သည့် တုံ့ပြန်ချက်တစ်ခုဖြစ်သည်။ လက်ရှိစာမျက်နှာတွင် NFT များ မရှိဟုသာ ဆိုလိုသည်။ NFT ညွှန်ကြားချက်များကို သုံး၍မရဟု မဆိုလိုပါ။

## NFT အထောက်အထားများ {#nft-ids}

`NftId` ကို အောက်ပါစာသားပုံစံဖြင့် ရေးသည်:

```text
name$domain
name$domain.dataspace
```

ဥပမာ `badge$docs.universal` သည် `docs.universal` ဒိုမိန်းရှိ `badge` NFT ကို ညွှန်းသည်။ ဒေတာနေရာကို ချန်ထားလျှင် စာသားခွဲခြမ်းဖတ်သည့် ပရိုဂရမ်က `universal` ဒေတာနေရာကို သုံးသဖြင့် `badge$docs` ကို `badge$docs.universal` ဟု သတ်မှတ်သည်။

NFT ID များအတွက် မပြောင်းလဲသည့် အမည်များကို သုံးပါ။ ညွှန်ကြားချက်များ၊ ဒေတာဖတ်ရန် တောင်းဆိုချက်များ၊ ခွင့်ပြုချက်များ၊ ဖြစ်ရပ်စစ်ထုတ်ကိန်းများနှင့် အက်ပ်မှ ရည်ညွှန်းချက်များတွင် အော့ဘ်ဂျက်ကို ခွဲခြားသတ်မှတ်ရန် ထို ID ကို သုံးသည်။

## စတင်ချိန်မှ အဆုံးသတ်ချိန်အထိ အဆင့်များ {#lifecycle}

NFT သက်တမ်းအဆင့်အလိုက် လုပ်ဆောင်ချက်များအတွက် Iroha အထူးညွှန်ကြားချက်များကို သုံးသည်:

- [`Register`](/my/blockchain/instructions.md#un-register) က ကနဦး `content` ဖြင့် NFT ကို ဖန်တီးသည်။ လက်မှတ်ထိုးသည့် အကောင့်က ပိုင်ရှင်ဖြစ်လာသည်။
- [`Unregister`](/my/blockchain/instructions.md#un-register) က NFT ကို ဖယ်ရှားသည်။
- [`Transfer`](/my/blockchain/instructions.md#transfer) က `owned_by` ကို ပြောင်းလဲသည်။
- [`SetKeyValue` နှင့် `RemoveKeyValue`](/my/blockchain/instructions.md#setkeyvalue-removekeyvalue) တို့က NFT မက်တာဒေတာကို ပြင်ဆင်သည်။

## မိမိစက်တွင် စမ်းကြည့်ခြင်း {#try-it-locally}

ဤနမူနာများတွင် စက်တွင်းကွန်ရက်ကို စတင်လည်ပတ်ထားပြီး [CLI လမ်းညွှန်](/my/get-started/operate-iroha-via-cli.md) အတိုင်း ထုတ်ပေးထားသည့် ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက် ရှိပြီးဖြစ်သည်ဟု ယူဆထားသည်။ ထရန်ဇက်ရှင် တင်သွင်းသည့် ကွန်မန်းများတွင် ဝန်ဆောင်ခ ပေးမည့်သူကို `--fee-payer authority` ဖြင့် သတ်မှတ်သည်။

```bash
export IROHA_CONFIG=./localnet/client.toml
export NFT_DOMAIN='<OWNED_DOMAIN>.universal'
export NFT_ID="badge_intro\$$NFT_DOMAIN"
```

ထုတ်လုပ်ထားသော localnet သည် ၎င်း၏ client အတွက် အက်ပ်သုံး domain ကို မှတ်ပုံမတင်ပေးပါ။ `NFT_DOMAIN` ကို လက်မှတ်ထိုးသည့် အကောင့်က ပိုင်ဆိုင်သော သို့မဟုတ် `CanRegisterNft` ခွင့်ပြုချက် ရှိသော domain အဖြစ် သတ်မှတ်ပါ။ အသစ်ဖန်တီးရန် [Domains](/my/blockchain/domains.md#registration) တွင် ဖော်ပြထားသည့် လိုချင်သောအခြေအနေကို ကြေညာသတ်မှတ်သည့် `app alias setup plan` နှင့် `app alias setup apply` လုပ်ငန်းစဉ်ကို သုံးပါ။

NFT တစ်ခုကို မှတ်ပုံတင်ပါ။ မှတ်ပုံတင်ရာတွင် ကနဦးအကြောင်းအရာပါ JSON ကို စံအဝင်မှ ဖတ်သည်:

```bash
printf '{"kind":"badge","level":"intro","issuer":"docs"}\n' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft register --id "$NFT_ID"
```

NFT ကို တိုက်ရိုက်စစ်ဆေးပြီးနောက် NFT အားလုံးကို စာရင်းပြပါ။

```bash
iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"

iroha --config "$IROHA_CONFIG" \
  ledger nft list --all
```

မက်တာဒေတာကီးတစ်ခု ထည့်ပြီး NFT ကို ထပ်ဖတ်ပါ။

```bash
printf '{"color":"blue","rarity":"tutorial"}' |
  iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta set --id "$NFT_ID" --key traits

iroha --config "$IROHA_CONFIG" \
  ledger nft get --id "$NFT_ID"
```

မက်တာဒေတာကီးကို ဖယ်ရှားပါ။

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft meta remove --id "$NFT_ID" --key traits
```

လိုအပ်ပါက NFT ကို လွှဲပြောင်းပါ။ လက်ရှိပိုင်ရှင်ကို `owned_by` မှ ဖတ်ရှုရန် `ledger nft get` ကို သုံးပြီး လက်ခံမည့် အကောင့် ID ကို ရှာရန် `account list --all` ကို သုံးပါ။

```bash
iroha --config "$IROHA_CONFIG" \
  account list --all

export CURRENT_OWNER='<account-id-from-owned_by>'
export NEW_OWNER='<destination-account-id>'

iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft transfer --id "$NFT_ID" --from "$CURRENT_OWNER" --to "$NEW_OWNER"
```

အဆင့်လိုက် လုပ်ဆောင်ပြီးလျှင် နမူနာ NFT ကို ဖယ်ရှားပါ။ အခြားအကောင့်သို့ လွှဲပြောင်းပြီးနောက်တွင်ပင် ထို NFT ၏ ဒိုမိန်းပိုင်ရှင်က ၎င်းကို ဖယ်ရှားနိုင်သည်။

```bash
iroha --config "$IROHA_CONFIG" --fee-payer authority \
  ledger nft unregister --id "$NFT_ID"
```

## ဒေတာဖတ်ရန် တောင်းဆိုချက်များနှင့် ဖြစ်ရပ်များ {#queries-and-events}

NFT ကို စာရင်းပြရန် [`FindNfts`](/my/reference/queries.md#assets-nfts-and-rwas)၊ တစ်ခုတည်း ဖတ်ရန် [`FindNftById`](/my/reference/queries.md#assets-nfts-and-rwas) နှင့် အကောင့်တစ်ခု ပိုင်ဆိုင်သည့် NFT ကို စာရင်းပြရန် [`FindNftsByAccountId`](/my/reference/queries.md#assets-nfts-and-rwas) ကို သုံးပါ။

NFT မှတ်ပုံတင်ခြင်း၊ ဖျက်ခြင်း၊ လွှဲပြောင်းခြင်းနှင့် မက်တာဒေတာ ပြင်ဆင်ခြင်းတို့က NFT ဒေတာဖြစ်ရပ်များ ထုတ်ပေးသည်။ လယ်ဂျာအပြောင်းအလဲများကို လက်ခံရယူရန် စာရင်းသွင်းသည့်အခါ သို့မဟုတ် NFT သက်တမ်းအဆင့်ဆိုင်ရာ ဖြစ်ရပ်များကို တုံ့ပြန်မည့် ထရစ်ဂါများ တည်ဆောက်သည့်အခါ `Nft` ဒေတာဖြစ်ရပ် စစ်ထုတ်ကိန်းကို သုံးပါ။

## ခွင့်ပြုချက်များ {#permissions}

ဒိုမိန်းပိုင်ရှင်က ထိုဒိုမိန်းထဲရှိ NFT ကို ထိန်းချုပ်သည်။ NFT ပိုင်ရှင်က ၎င်းကို လွှဲပြောင်းနိုင်သော်လည်း တိုကင်မရှိလျှင် ၎င်း၏ အကြောင်းအရာကို ပြောင်းခြင်း သို့မဟုတ် ၎င်းကို ဖယ်ရှားခြင်း မပြုနိုင်ပါ။

| လုပ်ဆောင်ချက် | မူလသတ်မှတ်ချက်အရ လုပ်နိုင်သူ | အခြားအကောင့်အတွက် တိုကင် |
| --- | --- | --- |
| NFT တစ်ခု မှတ်ပုံတင်ခြင်း | ဒိုမိန်းပိုင်ရှင် | `CanRegisterNft` |
| NFT တစ်ခုကို မှတ်ပုံတင်မှ ပယ်ဖျက်ခြင်း | ဒိုမိန်းပိုင်ရှင် | `CanUnregisterNft` |
| NFT တစ်ခု လွှဲပြောင်းခြင်း | NFT ပိုင်ရှင် သို့မဟုတ် ဒိုမိန်းပိုင်ရှင် | `CanTransferNft` |
| NFT အကြောင်းအရာ ပြောင်းခြင်း | ဒိုမိန်းပိုင်ရှင် | `CanModifyNftMetadata` |

ကွန်ရက်၏ [ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်](/my/blockchain/permissions.md#runtime-validators) က ဤစည်းမျဉ်းများကို လိုက်နာစေသဖြင့် ကွန်ရက်က ၎င်းကို အဆင့်မြှင့်၍ လုပ်ဆောင်ခွင့်ကို စိတ်ကြိုက်သတ်မှတ်နိုင်သည်။ မူလသတ်မှတ်ထားသော တိုကင်စာရင်းအတွက် [ခွင့်ပြုချက်တိုကင်များ](/my/reference/permissions.md) ကို ကြည့်ပါ။

## NFT ရောင်းချခြင်း {#selling-nfts}

ရိုးရိုးလွှဲပြောင်းမှုတွင် ငွေကောက်ခံခြင်း မရှိပါ။ ဒေတာမော်ဒယ်တွင် ပုံသေဈေးဖြင့် ရောင်းချသည့် နည်းလမ်းလည်း ပါသည်။ ရောင်းသူက NFT တစ်ခုကို ဈေးသတ်မှတ်၍ ကမ်းလှမ်းပြီး ဝယ်သူက တစ်ဆင့်တည်းတွင် ငွေပေးချေကာ ၎င်းကို ရယူသည်။ မူလသတ်မှတ်ထားသော ညွှန်ကြားချက် လုပ်ဆောင်ပေးသည့် ပရိုဂရမ်က ဤညွှန်ကြားချက်များကို ငြင်းပယ်သည်။ [NFT ရောင်းချရန် ကမ်းလှမ်းချက်များ](/my/blockchain/financial-instruments.md#nft-offers) ကို ကြည့်ပါ။

## NFT ကို ရွေးသုံးသင့်သည့် အခြေအနေများ {#choosing-nfts}

ထပ်တူမရှိခြင်းနှင့် ပိုင်ဆိုင်ခွင့်တို့ အရေးပါသည့် အောက်ပါမှတ်တမ်းများအတွက် NFT ကို သုံးပါ:

- အသိအမှတ်ပြုလက်မှတ်များ၊ တံဆိပ်များ၊ လိုင်စင်များနှင့် မှန်ကန်ကြောင်း ထောက်ခံချက်များ
- အဖွဲ့ဝင်ဖြစ်မှု သို့မဟုတ် ဝင်ရောက်ခွင့်မှတ်တမ်းများ
- မည်သူမည်ဝါဖြစ်ကြောင်း အထောက်အထားနှင့် ချိတ်ထားသည့် သို့မဟုတ် အကောင့်တစ်ခုက ပိုင်ဆိုင်သည့် အက်ပ်မှတ်တမ်းများ
- ချိန်းပြင်ပရှိ မီဒီယာဖိုင်များ၊ စာရွက်စာတမ်းများ သို့မဟုတ် အကြောင်းအရာဖော်ပြချက်ဖိုင်များအတွက် ရည်ညွှန်းချက်များ

အချင်းချင်း အစားထိုးလဲလှယ်နိုင်သော လက်ကျန်များအတွက် ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် ပိုင်ဆိုင်မှုကို သုံးပါ။ ဒေတာသည် ရှိပြီးသား လယ်ဂျာအော့ဘ်ဂျက်၏ ဂုဏ်သတ္တိတစ်ခုကို ဖော်ပြသည့် အချက်အလက်အကျဉ်းသာဖြစ်လျှင် ရိုးရိုး [မက်တာဒေတာ](/my/blockchain/metadata.md) ကို သုံးပါ။

ဆက်လက်ကြည့်ရှုရန်:

- [ပိုင်ဆိုင်မှုများ](/my/blockchain/assets.md)
- [မက်တာဒေတာ](/my/blockchain/metadata.md)
- [ညွှန်ကြားချက်များ](/my/blockchain/instructions.md)
- [ဒေတာဖတ်ရန် တောင်းဆိုချက်များ](/my/blockchain/queries.md)
