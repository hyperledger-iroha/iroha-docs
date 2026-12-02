---
translation_locale: my
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: cb6275659f3917d54adc7ee692dc88d2ff724650e27144765ad2ead17286737a
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---
# Taira နှင့် Minamoto ကို အသုံးပြု၍ SORA Nexus ပေါ်တွင် တည်ဆောက်ခြင်း {#build-on-sora-3-taira-and-minamoto}

SORA Nexus သည် Iroha 3 ပေါ်တွင် အလုပ်လုပ်သည်။ အက်ပ်ကို Taira ပေါ်တွင် ဦးစွာ တည်ဆောက်၍ စမ်းသပ်ပါ။ ပင်မကွန်ရက်အတွက် သီးခြားသော့များ၊ ဝန်ဆောင်ခပေးရန် XOR အစစ်နှင့် လက်တွေ့အသုံးပြုခွင့် အတည်ပြုချက် ရရှိပြီးမှ ထိုကလိုင်းယင့်ဆက်တင်များကို Minamoto သို့ ပြောင်းသုံးပါ။

ဤလမ်းညွှန်တွင် SORA Nexus ၏ အများသုံးကွန်ရက်နှစ်ခုအတွက် Iroha ကလိုင်းယင့်ကို မည်သို့ သတ်မှတ်ရမည်ကို ရှင်းပြထားသည်။

- Taira testnet ကို `https://taira.sora.org` တွင်
- Minamoto အဓိကရထား `https://minamoto.sora.org`

Taira ကို ပေါင်းစပ်မှု စမ်းသပ်ချက်များ၊ testnet မှ ရင်းနှီးမြှုပ်နှံထားသော စာရေးနည်းပြများနှင့် ဖြန့်ချိမှု လေ့ကျင့်ခန်းများအတွက် အသုံးပြုပါ။ Minamoto ကို ထုတ်လုပ်ရန် အသင့်ရှိသည့် အဓိကကွန်ရက် လှုပ်ရှားမှုအတွက်သာ အသုံးပြုပါ။ ကွန်ရက်နှစ်ခုစလုံးသည် XOR တွင် အခွန်ကောက်ခံသည်။

- Taira သည် testnet XOR ကို အများပြည်သူ testnet ဘဏ္ဍာရေးဝန်ဆောင်မှုမှ အသုံးပြုသည်။
- Minamoto သည် အမှန်တကယ် XOR ကို သုံးသည်။ Minamoto အတွက် faucet မရှိပါ။

## ဆောက်လုပ်ရေး လမ်းကြောင်း {#builder-path}

|အဆင့် |Taira Testnet |Minamoto Mainnet |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| ကွန်ရက်အခြေအနေကို စစ်ဆေးခြင်း | သော့မသုံးဘဲ `/status` မှ ဒေတာကို ရယူပါ | ဝန်ဆောင်မှုလိပ်စာနှင့် TLS လက်မှတ်ကို ဦးစွာ အတည်ပြုပါ |
| Data space ကို ရွေးချယ်ပါ | သင့် app တွင် ကိုယ်ပိုင် အုပ်ချုပ်ထားသော data space မလိုအပ်ပါက အများသုံး `universal` ကို သုံးပါ | Mainnet အတည်ပြုချက် ရပြီးမှသာ တူညီသော data space ကို သုံးပါ |
|အခွန်အရင်းအမြစ်ရယူပါ။|အများပြည်သူ Taira testnet ထောက်ပံ့မှု ဝန်ဆောင်မှုကို အသုံးပြုပါ။ |ငွေကြေးထောက်ပံ့ထားတဲ့ Minamoto အကောင့်မှ (သို့) ခွင့်ပြုထားသော ဘဏ္ဍာငွေစီးဆင်းမှုမှ XOR ကိုရယူခြင်း |
|Test က ရေးထားတယ်|testnet မှ ရင်းနှီးမြှုပ်နှံသည့် စမ်းသပ်မှု XOR ကို အသုံးပြုပါ။ |စမ်းသပ်မှု tooling ကိုမသုံးပါနဲ့; စာရင်းအင်းစရိတ်စစ်မှန် XOR |
| နောက်အဆင့်သို့ ပြောင်းသုံးခြင်း | ပြန်ကြိုးပမ်းမှု logic၊ စောင့်ကြည့်မှုနှင့် လက်မှတ်ထိုးသူ ကိုင်တွယ်မှုကို ထိန်းသိမ်းပါ | သီးခြားကီးများ၊ ငွေဖြည့်မှုနှင့် ထုတ်ဝေမှုထိန်းချုပ်ချက်များကို သုံးပါ |

လက်တွေ့ စီးဆင်းမှုဟာ-

1. Client ကို Taira နှင့် ချိတ်ဆက်တည်ဆောက်ပြီး အများသုံး `universal` data space ကို သုံးပါ။
2. လက်မှတ်ထိုးသူတစ်ဦး ထည့်ပြီး Taira faucet ဖြင့် ငွေဖြည့်ပါ။
3. Taira ကို ဆန့်ကျင်ပြီး သင့်ရဲ့ app logic ကို လေ့ကျင့်ပါ၊ ပျက်ကွက်မှုတွေဟာ ငြီးငွေ့စရာဖြစ်ပြီး လေ့လာလို့ရတဲ့ အထိပါ။
4. သီးခြား Minamoto လက်မှတ်ထိုးသူတစ်ဦးကို ဖန်တီးပြီး အမှန်တကယ်တန်ဖိုးရှိသော XOR ဖြည့်ပေးပါ။ စမ်းသပ်အတည်ပြုပြီးဖြစ်သည့် တူညီသောလုပ်ဆောင်မှုများကိုသာ mainnet သို့ ပြောင်းရွှေ့ပါ။

## Cookbook ကို ဆက်သုံးပါ {#continue-with-the-cookbook}

ကွန်ရက်ရွေးချယ်ခြင်း၊ လက်မှတ်ထိုးသူ ပြင်ဆင်သတ်မှတ်ခြင်းနှင့် အခကြေးငွေအတွက် ငွေဖြည့်ခြင်းတို့အတွက် ဤလမ်းညွှန်ကို သုံးပါ။ ထို့နောက် သင်တည်ဆောက်လိုသော အက်ပ်အပြုအမူနှင့် ကိုက်ညီသည့် နည်းလမ်းကို ဆက်လက်လုပ်ဆောင်ပါ။

|ရည်မှန်းချက်|ချက်ပြုတ်ချက်|
| --- | --- |
|Taira ကို စစ်ဆေးပြီး ဖောက်သည်ကို ညွှန်ပြပါ။ |[Taira သို့ ချိတ်ဆက်ပါ။](/my/cookbook/connect-to-taira.md) |
| ပထမ ရေးသားမှုကို ပို့ပြီး ရလဒ်ကို စစ်ဆေးခြင်း | [Transaction များ တင်သွင်း၍ စစ်ဆေးခြင်း](/my/cookbook/submit-and-verify-transactions.md) |
|မှတ်ပုံတင်၊ ထုတ်လွှင့်၊ ရွှေ့တန်ဖိုး |[ဖောင်ဂျီတယ် အရင်းအမြစ်များ](/my/cookbook/fungible-assets.md) |
|Filtered application status ကို ဖတ်ပါ။|[မေးမြန်းချက် blockchain ledger ပြည်နယ်](/my/cookbook/query-ledger-state.md) |
|အပြီးသတ်ပြောင်းလဲမှုများကို တုံ့ပြန်ခြင်း |[အဖြစ်အပျက်များကို Stream](/my/cookbook/stream-events.md) |

ချက်ပြုတ်စာအုပ်က အလုပ်ဖြစ်စဉ်တိုင်းကို အာရုံစိုက်ထားပြီး Taira ထောက်ပံ့မှု (သို့) SORA Nexus ကွန်ရက် အခြေအနေလိုအပ်တဲ့အခါ ဒီနေရာကို ပြန်လည် link လုပ်တယ်။

## (၁) သင်ဘာကို သတ်မှတ်နေမှန်း နားလည်ပါ {#_1-understand-what-you-are-setting-up}

SORA Nexus တွင် data space ဆိုသည်မှာ အဖွဲ့အစည်းတစ်ခု သို့မဟုတ် အက်ပ်တစ်ခု၏ အခြေအနေ (state)၊ authority၊ အုပ်ချုပ်မှု၊ ကိုယ်ရေးလုံခြုံမှုနှင့် ဝင်ရောက်ခွင့် မူဝါဒနှင့် အက်ပ်များအတွက် ပတ်ဝန်းကျင် ဖြစ်သည်။ Lane တစ်ခုသည် data space တစ်ခုအတွက် transaction batch များကို လမ်းကြောင်းပို့ဆောင်ခြင်း၊ ဖြန့်ဝေခြင်းနှင့် အသိအမှတ်ပြုခြင်း ပြုလုပ်သည်။ Data space ကတ်တလောက်က data space များကို သတ်မှတ်သည်။ Lane ကတ်တလောက်က lane များကို သီးခြားသတ်မှတ်သည်- lane တစ်ခုစီသည် data space တစ်ခု (`LaneConfig.dataspace_id`) နှင့် သက်ဆိုင်ပြီး data space တစ်ခုတွင် lane အများအပြား ရှိနိုင်သည်။ `LaneId` နှင့် `DataSpaceId` တို့သည် ကွဲပြားသော identifier များ ဖြစ်သည်။ Global chain သည် lane `0` ကို တိုက်ရိုက် အစီအစဉ်ချသည်။ အခြား အသက်ဝင်နေသော အများသုံး lane များသည် global chain က ပေါင်းစည်းပြီး မျှဝေထားသော အခြေအနေ (state) အပေါ်တွင် လုပ်ဆောင်သည့် အစီအစဉ်ချထားသော batch များကို အသိအမှတ်ပြုသည်။ ကိုယ်ပိုင် လက်မှတ်ထိုးထားသော genesis၊ State၊ consensus instance နှင့် ဒေသတွင်း finality ပါရှိသော သီးခြားလက်မှတ်ထိုးထားသည့် data space root သည် သီးခြား လုပ်ဆောင်မှု နယ်နိမိတ်တစ်ခု ဖြစ်သည်။ ကတ်တလောက် entry သို့မဟုတ် lane တစ်ခုတည်းဖြင့် ၎င်းကို မဖန်တီးနိုင်ပါ။ [ဝေါဟာရစာရင်း](/my/reference/glossary.md#data-space) ကို ကြည့်ပါ။

Client သည် `client.toml` ကို ပြောင်းရုံဖြင့် အများသုံး data space အသစ်ကို မဖန်တီးနိုင်ပါ။ Client ပြင်ဆင်တည်ဆောက်မှုသည် အရာနှစ်ခုကို လုပ်သည်:

1. client ကို မှန်ကန်သော Torii ၏ endpoint သို့ ညွှန်ပြသည်
2. ၎င်း၏ စံအကောင့်အတွက် ကွန်ရက် context နှင့် လက်မှတ်ထိုးကီးကို ရွေးချယ်သည်

`AccountId` သည် အမြဲ စံပုံစံဖြစ်ပြီး domain မပါဝင်ပါ။ `client.toml` တွင် domain သတ်မှတ်ချက် မရှိပါ။ `[account].profile` သည် ကွန်ရက်၏ I105 ရှေ့ဆက်ကိုသာ ရွေးချယ်သည်။ Domain ဆိုင်ရာ အကြောင်းအရာသည် alias များနှင့် domain ပိုင် object များတွင် ရှိသည်။ အက်ပ်အများစုအတွက် အများသုံး `universal` data space မှ စတင်ပါ။ Domain ဆိုင်ရာ အကြောင်းအရာသည် `domain.dataspace` ပုံစံကို သုံးသည်၊ ဥပမာ:

```text
wonderland.universal
```

သီးသန့်အက်ပ်တစ်ခုအတွက် data space အသစ် လိုအပ်ပါက client ပြင်ဆင်သတ်မှတ်မှုကို ပြောင်းမည့်အစား data space သတ်မှတ်ချက်ဖိုင်ဖြင့် ၎င်းကို မှတ်ပုံတင်ပါ။ အောက်ပါ [Data space အသစ် ဖန်တီးပြင်ဆင်ခြင်း](#_8-provision-a-new-dataspace) ကို ကြည့်ပါ။

## 2. အများသုံး Torii ၏ Endpoint ကို စစ်ဆေးခြင်း {#_2-check-the-public-torii-endpoint}

`curl` နှင့် `jq` ကို သုံးပြီး Taira စမ်းသပ်ကွန်ရက်၏ အခြေအနေကို စစ်ဆေးပါ။ ဤစစ်ဆေးမှုအတွက် သော့ သို့မဟုတ် ကိုယ်ပိုင်ကွန်ရက်ဆုံမှတ် မလိုပါ။

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

နိုဒ်က ဖော်ပြသော data space နှင့် lane မြင်ကွင်းကို စစ်ဆေးပါ:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

Minamoto ကို အသုံးမပြုမီ ပင်မကွန်ရက်ဝန်ဆောင်မှု၏ လိပ်စာကို ကွန်ရက်စီမံသူထံမှ အတည်ပြုပြီး TLS လက်မှတ်သည် ဆာဗာ၏ အမည်နှင့် ကိုက်ညီကြောင်း စစ်ဆေးပါ။

## Taira MCP Agents များအတွက် {#taira-mcp-for-agents}

Taira သည် agent software အကောင်အထည်ဖော်မှု ပတ်ဝန်းကျင်များအတွက် Torii-native Model Context Protocol (MCP) တံတားကိုလည်းဖေါ်ပြထားသည်။ ပထမဆုံး custom Torii client ကိုမတည်ဆောက်ဘဲ live testnet readings, scripted diagnostics သို့မဟုတ် ကျယ်ကျယ်ပြန့်စွာစစ်ဆေးသော write rehearsals များလိုအပ်သည့်အခါအသုံးပြုပါ။

|Settings ကို|တန်ဖိုး |
| --- | --- |
| MCP endpoint | `https://taira.sora.org/v1/mcp` |
|ကွန်ရက် root ကို|`https://taira.sora.org` |
|ရည်ရွယ်ချက်များ |Taira testnet စာဖတ်ခြင်းနဲ့ testnet မှ ရင်းနှီးမြှပ်နှံတဲ့ စာရေးမှု လေ့ကျင့်ခန်းများ |
| ထုတ်လုပ်ရေးသုံး ညီမျှမှု | Mainnet MCP endpoint နှင့် ထုတ်ဝေမှုထိန်းချုပ်ချက်များကို တိတိကျကျ ခွင့်မပြုထားပါက ဤစာရင်းကို Minamoto သို့ မညွှန်ပါနှင့် |

တံတားသည် အခြေအနေမထိန်းသိမ်းသော JSON-RPC `POST` တောင်းဆိုမှုများကိုသာ လက်ခံသည်။ လက်မှတ်ထိုးပစ္စည်းများ မထည့်မီ ၎င်း၏ ရှာဖွေတွေ့ရှိမှု metadata ကို စစ်ဆေးပါ:

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}' \
  | jq '{versions: .result.supportedVersions, server: .result._meta["io.modelcontextprotocol/serverInfo"].name, toolset: .result.capabilities.extensions["org.hyperledger.iroha/tools"].toolsetVersion}'
```

agent ၏ runtime တွင် ထို URL ကို အသုံးပြုသူစက်အတွင်းရှိ MCP ဆာဗာအဖြစ် ပြင်ဆင်သတ်မှတ်ပါ။ agent အတွက် MCP ပြင်ဆင်သတ်မှတ်ချက်၊ API token များ၊ တစ်ဆင့်ပို့ထားသော အထောက်အထားစစ်ဆေးရေး header များ၊ `authority` သို့မဟုတ် `private_key` တန်ဖိုးများကို ဤစာတမ်း repository သို့မဟုတ် အက်ပ် repository ထဲသို့ commit မလုပ်ပါနှင့်။

Taira နဲ့ ကောင်းမွန်စွာ အလုပ်လုပ်တဲ့ Agent prompt စည်းမျဉ်းတွေ

- MCP ဆာဗာမှ လုပ်ဆောင်ကိရိယာများကို မခေါ်ယူမီ ရှာဖွေစာရင်းပြုပါ။ ဆာဗာက `listChanged` ဟု အကြောင်းကြားပါက ထပ်မံရှာဖွေစာရင်းပြုပါ။
- `iroha.*` ကိရိယာတွေကို အသားတင် `torii.*` ကိရိယာတွေထက် ပိုနှစ်သက်တယ်။
- ဖတ်ရှုခြင်းသက်သက်ဖြင့် စတင်ပါ။ ဒေတာရေးသားရန် အဆိုမပြုမီ အခြေအနေ၊ အကောင့်များ၊ ပိုင်ဆိုင်မှုများ၊ alias များ၊ ဘလော့ခ်များ၊ အုပ်ချုပ်မှုအခြေအနေနှင့် transaction အခြေအနေတို့ကို စစ်ဆေးပါ။
- Live testnet အပြောင်းအလဲမဖြစ်ခင် လူသားရဲ့ ရှင်းလင်းတဲ့ ညွှန်ကြားချက်တစ်ခု တောင်းဆိုပါ။ ကြိုတင်လက်မှတ်ထိုးထားတဲ့ ငွေကြေးဆိုင်ရာ ဒေတာ ကွန်တိန်နာများအတွက် `iroha.transactions.submit_and_wait` ကို အသုံးပြုပါ၊ ဒီတော့ ကိုယ်စားလှယ်က ရလဒ်ကို တင်ပေးတာအစား စောင့်ကြည့်တယ်။
- Agent တုံ့ပြန်မှုမှာ transaction cryptographic hashes၊ နောက်ဆုံးအခြေအနေနဲ့ server validation error တွေကို စုစည်းပါ။

### ကိုယ်စားလှယ်များနှင့်အတူ ဖွံ့ဖြိုးတိုးတက်ရေး လုပ်ငန်းစဉ် {#development-workflow-with-agents}

Iroha ဖောက်သည်များ၊ ငွေပေးချေမှု တည်ဆောက်သူများ၊ ရောဂါစစ်ဆေးရေး စကရစ်များနှင့် testnet runbooks များအတွက် agent များကို development assistant အဖြစ် အသုံးပြုပါ။ Agent ၏ authorization မူဝါဒကို ကျဉ်းမြောင်းစွာထားပါ: ၎င်းဟာ ကုဒ်ကို စိစစ်နိုင်တယ်၊ Taira အခြေအနေကို ဖတ်နိုင်တယ်၊ အပြောင်းအလဲတွေကို အဆိုပြုနိုင်ပြီး ဒေသတွင်း စမ်းသပ်မှုတွေ လုပ်နိုင်တယ်။ ဒါပေမဲ့ လူသားက တိကျတဲ့ လုပ်ငန်းစဉ်ကို ခွင့်မပြုခင်မှာ သက်ဆိုင်ရာ ကွန်ရက်ကို မပြောင်းလဲသင့်ပါဘူး။

လက်တွေ့ အလုပ်ဖြစ်စဉ်က-

1. SDK ကုဒ်၊ CLI အမိန့်၊ (သို့) MCP ကိရိယာ အစီအစဉ်ကို စာရေးမပေးခင် သက်ဆိုင်ရာ Docs ကို စစ်ဆေးရန် Agent ကိုတောင်းဆိုပါ။
2. အခြေအနေစစ်ဆေးခြင်း၊ အကောင့်ရှာဖွေခြင်း၊ alias ဖြေရှင်းခြင်း သို့မဟုတ် လက်ကျန်ရှာဖွေခြင်းကဲ့သို့ အငယ်ဆုံး client လုပ်ဆောင်လမ်းကြောင်းကို agent အား ဦးစွာရေးခိုင်းပါ။
3. ဖတ်ရှုခြင်းသက်သက် ခေါ်ယူမှုများက Taira နှင့် အလုပ်လုပ်ပြီးမှသာ transaction တည်ဆောက်သည့်ကုဒ်ကို ထည့်ပါ။
4. ပုံမှန်ယူနစ်စမ်းသပ်မှုက testnet ရန်ပုံငွေ မသုံးစွဲစေရန်နှင့် ကွန်ရက်ရရှိနိုင်မှုအပေါ် မမှီခိုစေရန် တိုက်ရိုက်ကွန်ရက် စမ်းသပ်မှုများကို ရွေးချယ်ဖွင့်ထားမှသာ လုပ်ဆောင်စေပါ။ ဥပမာ `TAIRA_LIVE=1` ဖြင့်သာ ဖွင့်နိုင်စေပါ။
5. ငွေပေးချေမှုတစ်ခုခု မတင်မီက ကွန်ရက် root, chain, authorization principal account, instruction summary, fee asset နှင့် expected state change ကို အစီရင်ခံရန် agent ကို တောင်းဆိုပါ။
6. CI သို့မဟုတ် mainnet လုပ်ငန်းစဉ်များတွင် အသုံးမပြုမီ ထုတ်လုပ်ထားသော ကုဒ်၏ လျှို့ဝှက်ချက်ကိုင်တွယ်ပုံ၊ ပြန်ကြိုးပမ်းပုံ၊ ထပ်မံလုပ်ဆောင်လည်း ရလဒ်မပြောင်းသည့် သဘောနှင့် ငြင်းပယ်မှုကိုင်တွယ်ပုံတို့ကို ပြန်လည်သုံးသပ်ပါ။

ဖွံ့ဖြိုးရေးအတွက် အသုံးဝင်သော ဖတ်ရှုခြင်းသက်သက် MCP လုပ်ဆောင်ကိရိယာများတွင် အကောင့်ပိုင်ဆိုင်မှုရှာဖွေခြင်း၊ alias ဖြေရှင်းခြင်း၊ ဘလော့ခ်ရှာဖွေခြင်း၊ transaction ရှာဖွေခြင်း၊ transaction စာရင်းများနှင့် pipeline အခြေအနေစစ်ဆေးခြင်းတို့ ပါဝင်သည်။ လက်မှတ်ထိုးထားသော payload တစ်ခုခုကို မတင်သွင်းမီ ယုံကြည်စိတ်ချမှုရရှိရန် ဤလုပ်ဆောင်ချက်များကို အသုံးပြုပါ။

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### ငွေပေးချေမှု လုပ်ငန်းစဉ်များ Agent များမှတဆင့် {#transaction-workflow-through-agents}

MCP ချိတ်ဆက်စနစ်သည် လက်မှတ်ထိုးထားသော Iroha transaction ကို တင်သွင်းနိုင်သော်လည်း ပုံမှန် transaction လိုအပ်ချက်များကို ပယ်ဖျက်မပေးပါ။ transaction တွင် မှန်ကန်သော authority အကောင့်၊ ခွင့်ပြုချက်များ၊ အခကြေးငွေအတွက် ရန်ပုံငွေ၊ ဘလော့ခ်ချိန်း ID၊ metadata နှင့် လက်မှတ်တို့ လိုအပ်ဆဲဖြစ်သည်။

မူရင်း Iroha transaction များအတွက် transaction envelope ကို SDK သို့မဟုတ် CLI ဖြင့် ဦးစွာတည်ဆောက်၍ လက်မှတ်ထိုးပါ။ ထို့နောက် `body_base64` အဖြစ် ကုဒ်ပြောင်းထားသော စံသတ်မှတ်ပုံစံရှိ လက်မှတ်ထိုးပြီး transaction ဘိုက်များကိုသာ agent အား ပေးပါ။ agent သည် envelope ကို `iroha.transactions.submit_and_wait` ဖြင့် တင်သွင်းနိုင်သည်၊ သို့မဟုတ် `iroha.transactions.submit` ဖြင့် တင်သွင်းပြီး `iroha.transactions.wait` ဖြင့် အခြေအနေကို ထပ်တလဲလဲ စစ်ဆေးနိုင်သည်။

ကိုယ်ပိုင်ကီးများကို agent အားပေးသည့် ညွှန်ကြားစာထဲသို့ ကူးမထည့်ပါနှင့်။ agent က transaction တည်ဆောက်ရန် လိုအပ်ပါက အသုံးပြုသူ၏ runtime ပတ်ဝန်းကျင်၊ keychain၊ ဟာ့ဒ်ဝဲလက်မှတ်ထိုးကိရိယာ သို့မဟုတ် version control မှ ဖယ်ထားသော testnet ပြင်ဆင်သတ်မှတ်ဖိုင်မှ လျှို့ဝှက်ချက်များကို ဖတ်ယူသည့် စက်တွင်းကုဒ်ထံ ညွှန်ပြပါ။ agent သည် ကီးအချက်အလက်များကို Markdown၊ စမ်းသပ်ဒေတာ၊ မှတ်တမ်းများ သို့မဟုတ် commit များထဲသို့ လုံးဝ မရေးသားသင့်ပါ။

transaction ကို မတင်သွင်းမီ agent အား transaction အစီအစဉ်အကျဉ်းတစ်ခု ထုတ်ပေးခိုင်းပါ။

- `network`: Taira testnet root နှင့် chain ID
- `authority`: စာရင်းမှတ်ပုံတင်ပြီး အခွန်ပေးသွင်းတဲ့စာရင်း
- `instructions`: မှတ်ပုံတင်ခြင်း၊ ထုတ်ပေးခြင်း၊ ဖျက်ဆီးခြင်း၊ လွှဲပြောင်းခြင်း၊ မီတာဒေတာများ၊ ခွင့်ပြုချက်များ သို့မဟုတ် စာချုပ်ဆိုင်ရာ နည်းပညာခေါ်ယူမှု အကျဉ်းချုပ်
- `fee asset`: Taira တွင် ငွေကောက်ခံမည့် အရင်းအမြစ်များ
- `preflight reads`: လုပ်ဆောင်ပြီးဖြစ်သော အကောင့်၊ ပိုင်ဆိုင်မှုလက်ကျန်၊ ခွင့်ပြုချက်၊ alias သို့မဟုတ် ဘလော့ခ် စစ်ဆေးမှုများ
- `expected result`: အတည်ပြုပြီးနောက် မြင်ရသင့်သော အခြေအနေ
- `idempotency`: အလားတူတောင်းဆိုချက်ကို ထပ်မံစစ်ဆေးပါက ဘာတွေဖြစ်မလဲ။

စာပို့ပြီးနောက် terminal status ကိုစောင့်ခိုင်းပြီး state change ကို read query ဖြင့် စစ်ဆေးပါ။ အသုံးဝင်ပြီးစီးမှု အစီရင်ခံစာမှာ:

- transaction cryptographic hash
- `Committed`, `Applied`, `Rejected` သို့မဟုတ် `Expired` တို့လို terminal status များ။
- Block (သို့) explorer အသေးစိတ်များရှိပါက
- စစ်ဆေးမှု ဖတ်စာ ရလဒ်များ
- ငြင်းပယ်မက်ဆေ့ချ်နှင့် မအောင်မြင်မှုသည် ခွင့်ပြုချက်၊ အခကြေးငွေ၊ စစ်ဆေးမှု၊ ဟောင်းနေသော အခြေအနေ သို့မဟုတ် endpoint ရရှိနိုင်မှု ပြဿနာဖြစ်ပုံ ရှိမရှိ

နမူနာစောင့်ရှောက်မှု ချက်ချင်း:

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

လက်မှတ်ထိုးထားတဲ့ အချက်အလက် ကွန်တိန်နာကို ကြိုတင်ပြင်ဆင်ထားပါက-

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Taira MCP ကို အများသုံး testnet ထိန်းချုပ်ရေးမျက်နှာပြင်အဖြစ် သဘောထားပါ။ Taira ကီးများ၊ testnet XOR၊ faucet အကောင့်များနှင့် canary လက်မှတ်ထိုးသူများသည် စွန့်ပစ်အစားထိုးနိုင်သော အရာများဖြစ်ပြီး Minamoto ကီးများနှင့် ထုတ်လုပ်သုံးစွဲရေး ထုတ်ဝေမှုလုပ်ငန်းစဉ်များမှ သီးခြားထားရမည်။

## ယခုစမ်းသပ်နိုင်သော ကစားစရာများ {#toy-examples-you-can-try-now}

ဤဥပမာများသည် အကောင့်သော့များမသုံးဘဲ Taira မှ အချက်အလက်များကို ဖတ်ရှုပါသည်။

Taira lane တိုင်းကို ၎င်း၏ data space နှင့် မြင်နိုင်မှုအခြေအနေနှင့်အတူ စာရင်းပြုပါ:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | select(.visibility == "public")
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

ကြည့်ရှုမျက်နှာပြင်၊ bot သို့မဟုတ် ဖြန့်ချိမှုစစ်ဆေးခြင်းအတွက် Node.js အခြေပြု အခြေအနေစမ်းသပ်ကိရိယာငယ်တစ်ခု တည်ဆောက်ပါ။

```bash
node --input-type=module <<'EOF'
const response = await fetch('https://taira.sora.org/status', {
  headers: { Accept: 'application/json' },
});
if (!response.ok) throw new Error(`Taira HTTP ${response.status}`);
const status = await response.json();
const publicLanes = status.teu_lane_commit
  .filter((lane) => lane.visibility === 'public')
  .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
  .join(', ');
console.log(`Taira: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`);
EOF
```

Taira testnet ဘဏ္ဍာရေး ဝန်ဆောင်မှု တောင်းဆိုချက်ဖြစ်သင့်ပြီး Testnet XOR ကို အသုံးပြုပြီး Minamoto သို့ ဘယ်တော့မှ ညွှန်ပြမထားသင့်ပါ။

## 3. Taira client ပြင်ဆင်သတ်မှတ်ချက် ဖန်တီးခြင်း {#_3-create-a-taira-client-config}

လက်ရှိမှာ မရှိဘူးဆိုရင် Keypair ကို Generate လုပ်ပါ။

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
```

`taira.client.toml` ကို ဖန်တီးပါ

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
# The exact `network_id` from https://taira.sora.org/v1/accounts/capabilities
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<ED25519_PUBLIC_KEY_HEX>"
private_key = "<ED25519_PRIVATE_KEY_HEX>"

[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

ထိပ်ဆုံးအဆင့် `chain` သည် Taira transaction ချိန်း ID အတိအကျဖြစ်ပြီး `network_id` သည် လက်မှတ်တိုင်းနှင့် ချည်နှောင်သည့် ကွန်ရက် identity အတိအကျဖြစ်သည်။ `network_id` သို့မဟုတ် `network_id_file` နှစ်ခုအနက် တစ်ခုအတိအကျကို သတ်မှတ်ပါ။ `[account].profile = "taira"` သတ်မှတ်ချက်သည် Taira I105 ချိန်းခွဲခြားတန်ဖိုးကို သီးခြားရွေးချယ်သည်။ ချိန်း ID သည် အကောင့် profile ကို မရွေးချယ်ပါ။

စာဖတ်လို့ရတဲ့ စစ်ဆေးချက်တစ်ခု လုပ်ပါ။

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

စာရေးတဲ့ စမ်းသပ်မှု မလုပ်ခင် အများပြည်သူ Taira ရောဂါစစ်ဆေးမှုကို လုပ်ပါ။

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

အခကြေးငွေပေးရသော ရေးသားမှုများ မလုပ်ဆောင်မီ Taira အကောင့်ကို faucet မှတစ်ဆင့် ငွေဖြည့်ပါ။ ကြိုတင်ပြင်ဆင်သည့် faucet လုပ်ငန်းစဉ်ကို [Taira တွင် Testnet XOR ရယူခြင်း](#_4-get-testnet-xor-on-taira) တွင် ကြည့်ပါ။

အကောင့်ကို ငွေဖြည့်ပြီးနောက် လက်မှတ်ထိုးထားသော log ညွှန်ကြားချက်ကို မဖြစ်မနေမဟုတ်သည့် ရေးသားမှုအခြေခံစမ်းသပ်ချက်အဖြစ် သုံးနိုင်သည်။ တင်သွင်းသော transaction တိုင်းက အခကြေးငွေပေးသူကို အမည်ပေးပြီး CLI သည် လက်မှတ်မထိုးမီ အခကြေးငွေအတိအကျကို တွက်ချက်ဖော်ပြသည်:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "taira smoke test"
```

Command သည် အတည်ပြုချက်ကို စောင့်သည်။ Taira သည် အများသုံး testnet ဖြစ်သောကြောင့် faucet ကိုယ်တိုင် အလုပ်လုပ်သော်လည်း တန်းစီစာရင်းပြည့်နေမှုက ping မအောင်မြင်စေနိုင်သည်။ `taira doctor` က တန်းစီစာရင်းပြည့်နေကြောင်း ပြပါက သို့မဟုတ် ping က `PRTRY:NEXUS_FEE_ADMISSION_REJECTED` ပြန်ပေးပါက client ပြင်ဆင်သတ်မှတ်မှု အမှားဟု မယူဆမီ စောင့်ပြီး ပြန်ကြိုးစားပါ။

လူမကြီးကြပ်သော အခြေခံစမ်းသပ်မှုများအတွက် ping ကို အကြိမ်ရေကန့်သတ်ထားသော ပြန်ကြိုးစားမှု loop ထဲ ထည့်ပါ:

```bash
ok=false
for attempt in 1 2 3 4 5; do
  iroha --config ./taira.client.toml --fee-payer authority \
    tx ping --msg "taira smoke test" && ok=true && break

  sleep 60
done

test "$ok" = true
```

`iroha taira doctor` သည် ပြင်းထန်သော ကျရှုံးမှုများကိုပြသပါက ထပ်မံစမ်းသပ်ခြင်းကိုရပ်ဆိုင်းပါ။ အတန်းအပြည့်အဝခြင်းနှင့် အခွန်လက်ခံမှု ငြင်းပယ်မှုများသည် အများပြည်သူစစ်ဆေးရေးကွန်ရက်၏ ယာယီအခြေအနေဖြစ်သည်; DNS, TLS သို့မဟုတ် `status = "fail"` ရောဂါရှာဖွေမှုများသည်မဟုတ်ပါ။

## SORA Nexus Account ID ကို ဖန်တီးပါ။ {#generate-a-sora-nexus-account-id}

SORA Nexus အကောင့် ID သည် အကောင့်အများသုံးကီးနှင့် ပစ်မှတ်ကွန်ရက်ရှေ့ဆက်မှ ဆင်းသက်ရယူထားသော စံ I105 လိပ်စာဖြစ်သည်။ တူညီသော အများသုံးကီးကို Taira နှင့် Minamoto တွင် မတူသော ID များအဖြစ် ကုဒ်သွင်းပြီး ထုတ်လုပ်ရေးအသုံးပြုသူများသည် Minamoto အတွက် သီးခြားကီးအတွဲ ထုတ်လုပ်သင့်သည်။

Account ကို Control လုပ်ပေးမယ့် Ed25519 Keypair ကို Generate (သို့) load လုပ်ပါ။

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

အများသုံး သော့ကို Taira အကောင့် ID သို့ ပြောင်းပါ။

```bash
iroha tools address convert --profile taira <ED25519_PUBLIC_KEY_HEX>
```

Minamoto အများသုံးကီးကို mainnet ရှေ့ဆက်ကုဒ်ဖြင့် ပြောင်းလဲပါ။

```bash
iroha tools address convert --profile minamoto <ED25519_PUBLIC_KEY_HEX>
```

SORA Nexus ၏ API သို့မဟုတ် CLI command က စံအကောင့် ID တောင်းသည့်နေရာတိုင်းတွင် ရလာသော အကောင့် ID ကို သုံးပါ၊ ဥပမာ လက်ကျန် query များ၊ တင်းကျပ်သော အကောင့် field များ သို့မဟုတ် alias ချိတ်ဆက်မှုများဖြစ်သည်။ ကိုက်ညီသော ကိုယ်ပိုင်ကီးကို client ပြင်ဆင်သတ်မှတ်မှုထဲ ထိန်းသိမ်းပြီး `[account].profile = "taira"` သို့မဟုတ် `[account].profile = "minamoto"` ဖြင့် တူညီသော အများသုံးကွန်ရက်ကို ရွေးချယ်ပါ။

ID ထုတ်လုပ်ခြင်းတစ်ခုတည်းက ရန်ပုံငွေဖြည့်ထားသော on-chain အကောင့်ကို မဖန်တီးပေးပါ။ Taira တွင် faucet က testnet ပေါ် ရေးသားမှုများအတွက် အကောင့်ကို ဖန်တီး၍ ရန်ပုံငွေဖြည့်ပေးနိုင်သည်။ Minamoto တွင် အတည်ပြုပြီး mainnet အသုံးပြုသူအသစ်ထည့်သွင်းရေး သို့မဟုတ် ဘဏ္ဍာရေးလုပ်ငန်းစဉ်ကို သုံးပါ။

### ကီးသိုလှောင်ခြင်းနှင့် အရန်သိမ်းခြင်း {#key-storage-and-backup}

အကောင့် ID နှင့် အများသုံး သော့ကို မျှဝေနိုင်သည်။ လိုက်ဖက်သော ပုဂ္ဂလိက သော့၊ စကားဝှက်စကားစုများ၊ မျိုးစေ့များနှင့် ပြန်လည်ထူထောင်ရေး ပစ္စည်းများကို လျှို့ဝှက်ထားရန် လိုပါသည်။

SORA Nexus စာရင်းများအတွက် ဤနည်းလမ်းများကို အသုံးပြုပါ-

- ကိုယ်ပိုင်ကီးများကို ကုဒ်ဝှက်ထားသော စကားဝှက်စီမံခန့်ခွဲကိရိယာ၊ ဟာ့ဒ်ဝဲအခြေခံ ကီးသိုလှောင်ခန်း သို့မဟုတ် သီးသန့်လက်မှတ်ထိုးဝန်ဆောင်မှုတွင် သိမ်းပါ။ ကီးများကို source control ထဲသို့ commit မလုပ်ပါနှင့်။ ထုတ်လုပ်သုံးစွဲရေးကီးများကို shell မှတ်တမ်း၊ လုပ်ဆောင်မှုမှတ်တမ်းများ၊ စကားပြောခန်း၊ အကူအညီတောင်းခံမှတ်တမ်းများ သို့မဟုတ် ကုဒ်မဝှက်ထားသော အရန်မိတ္တူများတွင် မထားပါနှင့်။
- ဝဲလ် (သို့) ထုတ်ကုန် cryptographic လက်မှတ်ရေးထိုးသူတိုင်းအတွက် ထူးခြားတဲ့ entropy မြင့်သော စကားဝှက်စကားစုကို အသုံးပြုပါ။ စကားဝှက် စီမံခန့်ခွဲမှု သို့မဟုတ် ခွဲဝေထားတဲ့ ထိန်းသိမ်းမှု လုပ်ငန်းစဉ်တွင် စကားဝှက်များကို သိမ်းဆည်းပါ၊ ကုဒ်သွင်းထားသော ပုဂ္ဂလိက သော့နဲ့အတူတူမဟုတ်ဘဲ ဖိုင်တစ်ခုတည်းသို့မဟုတ် Backup ဘက်ဒယ်မှာပါ။
- Taira နဲ့ Minamoto ခလုတ်တွေကို သီးခြားထားပါ။ Taira ခလုတ်ကို တစ်ကြိမ်သုံး စမ်းသပ်ရေးကွန်ရက် ပစ္စည်းအဖြစ်နဲ့ Minamoto ခလုတ်များကို ထုတ်လုပ်မှု ရင်းနှီးမြှုပ်နှံမှု ခွင့်ပြုချက် မူဝါဒအဖြစ် ဆက်ဆံပါ။
- လျှို့ဝှက်လက်မှတ်ရေးထိုးသူကို ပြန်လည်ထူထောင်ရန်လိုအပ်သည့် ပုဂ္ဂလိက သော့၊ အများသုံး သော့၊ အကောင့် ID၊ အကောင့်ပရိုဖိုင်နှင့် အကောင့်ပြန်လည်ထူထောင်ခြင်း (သို့) ထိန်းသိမ်းမှု မှတ်စုများအား Backup လုပ်ပါ။ ကွန်ရက် အခြေအနေမရှိသော ပုဂ္ဂလိက် သော့ကို ပြန်လည်ထည့်သွင်းရာတွင် အလွယ်တကူ မတရားအသုံးပြုနိုင်သည်။
- ထုတ်လုပ်သုံးစွဲရေး လက်မှတ်ထိုးသူများအတွက် ကုဒ်ဝှက်ထားသော အော့ဖ်လိုင်းအရန်မိတ္တူ အနည်းဆုံးတစ်ခုနှင့် ပထဝီအနေအထားအရ သီးခြားနေရာတွင် ကုဒ်ဝှက်ထားသော အရန်မိတ္တူတစ်ခု ထားပါ။ အရန်မိတ္တူကို အားကိုးမသုံးမီ ဖတ်ရှုခြင်းသက်သက် လုပ်ဆောင်မှုငယ်တစ်ခုဖြင့် ပြန်လည်ရယူနိုင်မှုကို စမ်းသပ်ပါ။
- ကိုယ်ပိုင်ကီး၊ လျှို့ဝှက်စကားစု၊ အရန်သိမ်းဆည်းသည့်မီဒီယာ သို့မဟုတ် လက်မှတ်ထိုးသည့် host ပေါက်ကြားသွားနိုင်ပါက လက်မှတ်ထိုးသူကို လဲလှယ်ပါ သို့မဟုတ် အစားထိုးပါ။

အသေးစိတ်အချက်အလက်များအတွက် [Cryptographic Key ကို သိုလှောင်ခြင်း](/my/guide/security/storing-cryptographic-keys.md) နှင့် [စကားဝှက်လုံခြုံမှု](/my/guide/security/password-security.md) ကိုကြည့်ပါ။

## (၄) Testnet XOR ကို Taira သို့ခေါ်ယူပါ။ {#_4-get-testnet-xor-on-taira}

CLI ၏ ကြိုတင်ပြင်ဆင်သည့် faucet လုပ်ငန်းစဉ်ဖြင့် testnet XOR ကို တောင်းခံပါ။ Faucet သည် `taira.client.toml` တွင် သတ်မှတ်ထားသော အကောင့်ကို ငွေဖြည့်ပြီး အကောင့်မရှိသေးပါက ဦးစွာမှတ်ပုံတင်သည်။ လုပ်ငန်းစဉ်မှာ:

1. အများသုံး faucet မူဝါဒကို ဖတ်ပါ။ Faucet authority၊ အခကြေးငွေသုံး ပိုင်ဆိုင်မှုနှင့် ပမာဏတို့ ပါဝင်သည်။
2. တောင်းခံမှုကို ပြင်ဆင်ပါ။ CLI သည် အလုပ်လုပ်ပြီးကြောင်း သက်သေကို ဖြေရှင်းပြီး Torii က ပြင်ဆင်လက်မှတ်ထိုးသော transaction အတိအကျကို စစ်ဆေးကာ မတင်သွင်းဘဲ သီးသန့် journal သိမ်းဆည်းရာ directory ထဲ သိမ်းဆည်းသည်။
3. သိမ်းဆည်းထားသော transaction ကို တစ်ကြိမ်သာ တင်သွင်းပါ။
4. အခကြေးငွေပေးရသော ရေးသားမှုများ မပို့မီ ပိုင်ဆိုင်မှုလက်ကျန်ကို မြင်ရသည်အထိ စောင့်ပါ။

မူဝါဒကို ဖတ်ပါ:

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq .
```

ဒီတုံ့ပြန်မှုက ဒီလိုပုံစံရှိပါတယ်။

```json
{
  "schema_version": 1,
  "network_id": "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774",
  "network_prefix": 369,
  "authority": "<TAIRA_FAUCET_AUTHORITY_I105>",
  "asset_definition_id": "6TEAJqbb8oEPmLncoNiMRbLEK6tw",
  "amount": "25000"
}
```

မူဝါဒသည် လက်မှတ်မထိုးထားသော ရှာဖွေတွေ့ရှိမှုဒေတာဖြစ်သည်။ အလိုအလျောက်စနစ်သည် တုံ့ပြန်ချက်တိုင်းကို ယုံကြည်မည့်အစား မျှော်မှန်းထားသော authority၊ ပိုင်ဆိုင်မှုသတ်မှတ်ချက်နှင့် ပမာဏကို သတ်မှတ်ချည်နှောင်ထားသင့်သည်။ `prepare` သည် သင်ပေးထားသော တန်ဖိုးများနှင့် မတူသည့် ပြင်ဆင်ပြီး transaction ကို ငြင်းပယ်သည်။

တောင်းခံမှုကို ပြင်ဆင်၍ တင်သွင်းပါ:

```bash
export TAIRA_FEE_ASSET="$(
  jq -er '.asset_definition_id' ./taira-faucet-policy.json
)"

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --journal ./taira-faucet \
  --issuer "$(jq -er '.authority' ./taira-faucet-policy.json)" \
  --asset-definition "$TAIRA_FEE_ASSET" \
  --amount "$(jq -er '.amount' ./taira-faucet-policy.json)"

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet
```

`prepare` သည် journal သိမ်းဆည်းရာ directory ကို သီးသန့်ဖန်တီးပြီး ရှိပြီးသားကို အစားထိုးရန် ငြင်းပယ်သောကြောင့် တောင်းခံမှုတစ်ခုစီအတွက် directory အသစ်ကို သုံးပါ။ Faucet သည် အများသုံး testnet ဝန်ဆောင်မှုဖြစ်သည်။ `submit` က `Pending` ဟု ဖော်ပြပါက၊ အချိန်ကုန်သွားပါက သို့မဟုတ် `502` လက်ခံရပါက နောက်တောင်းခံမှု ပြင်ဆင်မည့်အစား တူညီသော ပြင်ဆင်သတ်မှတ်မှုနှင့် journal ဖြင့် `taira account faucet resume` ကို လုပ်ဆောင်ပါ။ အလုပ်လုပ်ပြီးကြောင်း သက်သေ၏ anchor ဟောင်းနေပါက `prepare` မအောင်မြင်ပါ။ Journal သိမ်းဆည်းရာ directory အသစ်တွင် ထပ်မံပြင်ဆင်ပါ။

ပြီးရင် ငွေကြေးထောက်ပံ့ထားတဲ့ အရင်းအမြစ်အတွက် စစ်တမ်းကောက်ယူပြီး သင့်ကိုယ်ပိုင် အခွန်ပေးချေမှုလုပ်ငန်းတွေကို မတင်ခင်:

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account <TAIRA_I105_ACCOUNT_ID>
```

တောင်းခံမှု အသုံးချပြီးသော်လည်း ပိုင်ဆိုင်မှုကို မမြင်ရသေးပါက ရေးသားမှုမပို့မီ စောင့်ပြီး ဖတ်ရှုမှုကို ပြန်ကြိုးစားပါ။

Faucet သည် Taira testnet ငွေအတွက်သာ ဖြစ်သည်။ Minamoto လုပ်ငန်းစဉ်များတွင် testnet XOR၊ faucet အကောင့်များ သို့မဟုတ် Taira canary လက်မှတ်ထိုးသူများကို မသုံးပါနှင့်။

## 5. Minamoto client ပြင်ဆင်သတ်မှတ်ချက် ဖန်တီးခြင်း {#_5-create-a-minamoto-client-config}

Minamoto ကို အသုံးမပြုမီ ပင်မကွန်ရက်ဝန်ဆောင်မှု၏ လိပ်စာကို ကွန်ရက်စီမံသူထံမှ အတည်ပြုပြီး TLS လက်မှတ်သည် ဆာဗာ၏ အမည်နှင့် ကိုက်ညီကြောင်း စစ်ဆေးပါ။

Minamoto အတွက် သီးခြားသော့စုံကို အသုံးပြုပါ။ အဓိကကွန်ရက်အတွက် Taira သော့တွေကို ပြန်မသုံးပါနဲ့။

`minamoto.client.toml` ကို ဖန်တီးပါ

```toml
chain = "00000000-0000-0000-0000-000000000753"
# The exact `network_id` from https://minamoto.sora.org/v1/accounts/capabilities
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<ED25519_PUBLIC_KEY_HEX>"
private_key = "<ED25519_PRIVATE_KEY_HEX>"

[transaction]
time_to_live_ms = 100000
status_timeout_ms = 15000
nonce = false
```

ထိပ်ဆုံးအဆင့် `chain` သည် လက်ရှိ SORA Nexus ၏ mainnet ချိန်း ID ဖြစ်ပြီး `network_id` သည် Minamoto ၏ ကွန်ရက် identity အတိအကျဖြစ်သည်။ ပထမ လက်မှတ်ထိုးလုပ်ဆောင်မှု မပြုမီ capabilities လမ်းကြောင်းမှ ၎င်းကို ဖတ်ပါ။ `[account].profile = "minamoto"` သည် Minamoto I105 ချိန်းခွဲခြားတန်ဖိုးကို ရွေးချယ်သည်။ Endpoint host အမည်နှင့် ချိန်း ID တို့က ၎င်းကို အလိုအလျောက် မရွေးချယ်ပါ။

Minamoto အများသုံးသော့ကို ၎င်း၏ တစ်ခုတည်းသော ပရိုတိုကုတ်စံညွှန်း I105 အကောင့် ID သို့ mainnet ကြိုတင်စာရင်းဖြင့် ပြောင်းပါ။

```bash
iroha tools address convert --profile minamoto <ED25519_PUBLIC_KEY_HEX>
```

mainnet အသုံးပြုသူအသစ်ထည့်သွင်းရေး သို့မဟုတ် အုပ်ချုပ်မှုလုပ်ငန်းစဉ်မှတစ်ဆင့် အကောင့်ကို ပြင်ဆင်ဖန်တီး၍ ရန်ပုံငွေဖြည့်ပြီးသည်အထိ ဖတ်ရှုဘက် စစ်ဆေးမှုများကိုသာ လုပ်ဆောင်ပါ။

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

Taira ၏ faucet သို့မဟုတ် အခြေခံစမ်းသပ်မှု command များကို Minamoto တွင် မလုပ်ဆောင်ပါနှင့်။

## (၆) ရန်ပုံငွေ Minamoto ငွေစာရင်း XOR {#_6-fund-a-minamoto-account-with-xor}

Minamoto အခကြေးကိုထုတ်လုပ်မှု XOR ဖြင့်ပေးဆပ်ခြင်းဖြစ်ပြီး Minamoto တွင် testnet ဘဏ္ဍာရေးဝန်ဆောင်မှုမရှိပါ။ ခွင့်ပြုထားသော mainnet onboarding သို့မဟုတ် treasury transfer များမှတစ်ဆင့် ဖွဲ့စည်းထားသည့်စာရင်းကို ရင်းနှီးမြှုပ်နှံခြင်း၊ (သို့) တည်ရှိပြီးသား ဘဏ္ဍာငွေဖြင့် ရင်းနှီးမြုပ်နှံထားသော Minamoto အကောင့်မှ XOR ကိုရရှိခြင်း။

စာရင်းတင်မပေးမီ ဖတ်နိုင်သည့် စစ်ဆေးချက်များဖြင့် တစ်ကိုယ်ရေ ပရိုတိုကုတ်စံညွှန်းစာရင်း ID နှင့် ငွေကြေးကို စစ်ဆေးပါ။ Minamoto XOR ကို ထုတ်လုပ်မှုငွေအဖြစ်ဆက်ဆံပါ: Taira တွင်ပထမဦးဆုံး လုပ်ဆောင်ချက်တစ်ခုတည်းကိုလေ့ကျင့်ပါ၊ သီးခြားထုတ်လုပ်ရေး သော့တွေကို ထိန်းထားပြီး အဓိကကွန်ရက်ရောင်းဝယ်မှုကို ပြန်လည်စတင်နိုင်တယ်လို့ မထင်ပါနဲ့။

Taira XOR သည် Minamoto အခွန်များကို မပေးနိုင်ပါ။ Testnet ကွင်းဆင်းငွေနှင့် testnet ငွေကြေးထောက်ပံ့မှု ဝန်ဆောင်မှု တောင်းဆိုချက်များသည် Minamoto သို့ လွှဲပြောင်းခြင်းမရှိပေ။

## 7. ရှိပြီးသား Data space အတွင်း လုပ်ဆောင်ခြင်း {#_7-work-inside-an-existing-dataspace}

Data space အတွင်းရှိ လယ်ဂျာ object များအတွက် domain အမည်အပြည့်အစုံကို သုံးပါ။ ဥပမာ အများသုံး data space ရှိ စီမံကိန်း domain သည် အောက်ပါအတိုင်း သုံးသင့်သည်:

```text
apps.universal
```

သင့်အကောင့်မှာ လိုအပ်တဲ့ ခွင့်ပြုချက်တွေရှိပြီးနောက် domain အတွက် လျှို့ဝှက်မဲ့ `AliasSetupPlanRequestV1` ရည်ရွယ်ချက်ကို ဖန်တီးပြီး Declarative Planner ကိုသုံးပါ။

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

Minamoto အတွက် သီးခြား အဓိကကွန်ရက်ရည်ရွယ်ချက်နှင့် အစီအစဉ်ကိုထုတ်လုပ်ပြီး ခွင့်ပြုပါ။ အစီအစဉ်များသည် ၎င်းတို့၏ချိတ်ဆက်မှု၊ ခွင့်ပြုမှု မူဝါဒ၊ လက်ရှိအခြေအနေ ချုံ့ချက်နှင့် နောက်ဆုံးအချိန်နှင့် ကန့်သတ်ထားသည်ဖြစ်၍ Taira အစီအစဉ်ကို တိုးမြှင့်ခြင်း (သို့) ပြန်လည်ကစားခြင်းမရှိပါ။

```bash
iroha --config ./minamoto.client.toml \
  app alias setup plan \
  --intent-file ./minamoto-apps-domain.intent.json \
  --plan-file ./minamoto-apps-domain.plan.json

iroha --config ./minamoto.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./minamoto-apps-domain.plan.json
```

အကောင့် alias များသည် တူညီသော data space နောက်ဆက်ကို သုံးသည်:

```text
alice@apps.universal
alice@universal
```

တိကျသော အကောင့်အမျိုးအစား လိုအပ်သည့် field များတွင် စံ I105 အကောင့် ID များကိုသာ သုံးဆဲဖြစ်သည်။ Alias များကို စံအကောင့် ID သို့ ဖြေရှင်းပေးသော လူဖတ်လွယ် ချည်နှောင်မှုများအဖြစ် သဘောထားပါ။

## 8. Data space အသစ် ဖန်တီးပြင်ဆင်ခြင်း {#_8-provision-a-new-dataspace}

Data space အသစ်သည် client ဆက်တင် မဟုတ်ဘဲ ၎င်း၏ မိခင်ကွန်ရက်ပေါ်တွင် commit လုပ်ထားသော ကတ်တလောက် ပြောင်းလဲမှုတစ်ခု ဖြစ်သည်။ ပံ့ပိုးထားသော command မှာ `iroha dataspace plan|apply|status` ဖြစ်သည်။ ၎င်းသည် မိခင်ကွန်ရက်၏ ရှိပြီးသား validator များပေါ်တွင် သီးသန့်အက်ပ်တစ်ခုအတွက် data space တစ်ခုကို မှတ်ပုံတင်သည်။ ဤ runtime သည် လက်မှတ်ထိုးထားသော genesis စာရင်းနှင့် ကိုက်ညီပြီး NPoS ဖြင့် ရွေးချယ်ထားသော လက်ရှိ validator လေးခုပါသည့် HTTPS မိခင်ကွန်ရက်ကို လိုအပ်ပြီး ပိုင်ရှင်က ပေးသော ကော်မတီများ၊ SSH သို့မဟုတ် edge ပြင်ဆင်ပံ့ပိုးမှုနှင့် `[monitor]` ဆက်တင်များကို ပယ်ချသည်။ မိခင်ကွန်ရက်၏ validator များသည် data space အသစ်၏ lane ပေါ်ရှိ ဘလော့ခ်များကို အသိအမှတ်ပြုသည်။ Global chain သည် ထိုဘလော့ခ်များကို ရည်ညွှန်းချက်ဖြင့် ပေါင်းစည်းပြီး ၎င်းတို့၏ transaction များကို မျှဝေထားသော အခြေအနေ (state) အပေါ်တွင် လုပ်ဆောင်သောကြောင့် ဤ data space သည် သီးခြားလက်မှတ်ထိုးထားသော data space root မဟုတ်ပါ။ ကန့်သတ်ထားသော မြင်နိုင်ခွင့်သည် Torii ဖတ်ရှုမှုများနှင့် gossip ကို filter လုပ်သော်လည်း မိခင်ကွန်ရက်၏ validator နှင့် observer တိုင်းသည် ထို lane ၏ ဒေတာကို ဆက်လက် လုပ်ဆောင်ပြီး သိမ်းဆည်းသည်- ကန့်သတ်ထားခြင်းသည် လျှို့ဝှက်ထားခြင်းဟု မဆိုလိုပါ။

[Repository တွင် ထည့်သွင်းထားသော DPN သတ်မှတ်ချက်](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/dataspaces/dpn.toml) ကို နမူနာယူ၍ `dpn.toml` ကဲ့သို့ သတ်မှတ်ချက်ဖိုင်တစ်ခု ဖန်တီးပါ:

```toml
[dataspace]
name = "dpn"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/dpn-owner.key"
account_alias = "admin"
max_fee = "25000" # Total cap, in the parent's fee asset
```

သတ်မှတ်ချက်ဖိုင်တွင် ပိုင်ရှင်၏ ဆုံးဖြတ်ချက်များသာ ပါဝင်သည်- အမည်၊ မိခင်ကွန်ရက်၊ ပိုင်ရှင်ကီး၊ `admin` ကဲ့သို့ ရွေးချယ်နိုင်သော `account_alias` label (ဤဥပမာတွင် `admin@dpn` အဖြစ် မှတ်ပုံတင်သည်) နှင့် စုစုပေါင်း အခကြေးငွေ ကန့်သတ်ချက်။ ကန့်သတ်ထားသော မြင်နိုင်ခွင့်၊ မိခင်ကွန်ရက်၏ ကော်မတီနှင့် တစ်နှစ်တာ namespace ငှားရမ်းမှုတို့သည် ပုံသေတန်ဖိုးများ ဖြစ်သည်။ ပိုင်ရှင်အကောင့်ကို `owner_key` ရှိ Ed25519 ကီးမှ ဆင်းသက်ရယူသည်။ သတ်မှတ်ချက်ဖိုင်တွင် ကီး၏ လမ်းကြောင်းကိုသာ ထားပြီး ကီးကိုယ်တိုင်ကို ဘယ်သောအခါမျှ မထားပါ။ Unix တွင် ပိုင်ရှင်နှင့် operator ကီးဖိုင်တစ်ခုစီသည် လက်ရှိအသုံးပြုသူ ပိုင်ဆိုင်ပြီး mode အတိအကျ `0600` ရှိသော link တစ်ခုတည်းသာရှိသည့် ပုံမှန်ဖိုင် ဖြစ်ရမည်။ Windows တွင် တစ်ခုစီသည် လက်ရှိအသုံးပြုသူသာ ဝင်ရောက်နိုင်သော ကာကွယ်ထားသည့် ACL လိုအပ်သည်။ `max_fee` သည် namespace ငှားခ အတိအကျများနှင့် ပြန်လည်ရယူမှု အပါအဝင် ဖြန့်ချိမှု transaction သုံးခုလုံးအတွက် မိခင်ကွန်ရက်၏ namespace မူဝါဒက ရွေးချယ်သော အခကြေးငွေ ပိုင်ဆိုင်မှုဖြင့် သတ်မှတ်ထားသော ကန့်သတ်ချက်တစ်ခုတည်း ဖြစ်သည်။ သုည ကန့်သတ်ချက်ကို ပယ်ချသည်။

Command များသည် အများသုံး ယုံကြည်မှု profile တစ်ခုကိုလည်း လိုအပ်သည်။ ကွန်ရက် operator သည် လက်မှတ်ထိုးထားသော genesis၊ genesis အများသုံးကီး၊ validator လေးခု၏ peer မှတ်တမ်းများနှင့် သီးခြားရွေးချယ်ထားသော ကွန်ရက် ID၊ chain ID နှင့် အကောင့် discriminant တို့မှ မိခင်ကွန်ရက်တစ်ခုစီအတွက် `iroha dataspace export-profile` ဖြင့် ၎င်းကို export လုပ်သည်။ ၎င်းကို ယုံကြည်ရသော လမ်းကြောင်းမှတစ်ဆင့် operator ထံမှ ရယူပါ- endpoint တစ်ခု၏ ကိုယ်ပိုင်တုံ့ပြန်မှုများက ၎င်း၏ ယုံကြည်မှု root ကို ရွေးချယ်၍ မရပါ။ Validator များ၏ အထောက်အထားများနှင့် ၎င်းတို့၏ build နှင့် ပြင်ဆင်သတ်မှတ်မှု fingerprint များ ကိုက်ညီနေသေးသမျှ ထိုမိခင်ကွန်ရက်ပေါ်ရှိ ဖြန့်ချိမှုအသစ်များအတွက် profile ကို ပြန်သုံးပါ။ အထောက်အထားစစ်ဆေးထားသော ကွန်ရက်ဖတ်ရှုမှုများသည် ရွေးချယ်ထားသော validator များက allowlist တွင် ထည့်ရမည့် သီးခြား operator credential တစ်ခုကိုလည်း လိုအပ်သည်။ ၎င်းကို ပိုင်ရှင်ကီးနှင့် သီးခြားထားပါ။

အစီအစဉ်မဆွဲမီ မိခင်ကွန်ရက်၏ operator သည် ရွေးချယ်ထားသော validator များအတွက် တူညီသော ကီးများနှင့် ယုံကြည်ရသော ပိုင်ဆိုင်မှုသက်သေများဖြင့် `Committee` credential များကို မှတ်ပုံတင်ပြီး အသက်သွင်းရမည်။ Global `Validator` credential များတစ်ခုတည်းဖြင့် lane လက်မှတ်ထိုးခြင်းကို ခွင့်မပြုပါ။ ပိုင်ရှင်အကောင့်သည် ကတ်တလောက် ရေးသားမှုအတွက် `CanSetParameters` ခွင့်ပြုချက်အတိအကျကိုလည်း လိုအပ်သည်။ အစီအစဉ်ဆွဲခြင်းသည် ကြိုတင်လိုအပ်ချက် နှစ်ခုစလုံးကို စစ်ဆေးသည်။

```bash
iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace plan dpn.toml --trust ./parent-trust.json

iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace apply dpn.toml --trust ./parent-trust.json

iroha --operator-private-key-file ~/.iroha/keys/operator.key \
  dataspace status dpn.toml --trust ./parent-trust.json
```

`plan` သည် validator လေးခုလုံးကို အထောက်အထားစစ်ဆေးပြီး ပိုင်ရှင်ခွင့်ပြုချက်များနှင့် ငွေဖြည့်မှုကို စစ်ဆေးကာ အသုံးမပြုရသေးသော lane တစ်ခုကို ခွဲဝေပေးပြီး ကော်မတီနှင့် alias ဈေးနှုန်းအတိအကျများကို ဆင်းသက်တွက်ချက်ကာ transaction မတင်သွင်းဘဲ ပြန်လည်သုံးသပ်နိုင်သော အစီအစဉ်ကို သိမ်းဆည်းသည်။ `apply` သည် လိုအပ်ပါက အစီအစဉ်ဆွဲပြီး ကတ်တလောက် မှတ်ပုံတင်ခြင်း၊ ပိုင်ဆိုင်ခွင့် ပေးအပ်ခြင်းနှင့် အခပေး namespace မှတ်ပုံတင်ခြင်းကို ဆက်လက်ဆောင်ရွက်သည်။ `status` သည် ဘယ်သောအခါမျှ မတင်သွင်းပါ။ ၎င်းသည် ထိန်းသိမ်းထားသော transaction များကို အထောက်အထားစစ်ဆေးထားသော နောက်ဆုံးအခြေအနေနှင့် တိုက်ဆိုင်စစ်ဆေးသည်။ Client ပြင်ဆင်သတ်မှတ်မှု၊ လက်ဖြင့်ရေးသော manifest သို့မဟုတ် lane ID မလိုအပ်ပါ။

သီးသန့် journal သည် `~/.iroha-dataspaces` အောက်တွင် ရှိသည်။ ၎င်းကို ပြောင်းလဲသတ်မှတ်ပါက command တိုင်းသို့ တူညီသော `--state` ဖိုင်တွဲကို ပေးပြီး လုပ်ငန်းတစ်ခုလုံးအတွက် ၎င်းကို ထိန်းသိမ်းထားပါ။ လက်မှတ်ထိုးထားသော transaction တစ်ခုစီကို မတင်သွင်းမီ သိမ်းဆည်းထားသည်။ အချိန်ကုန်ဆုံးခြင်း သို့မဟုတ် တုံ့ပြန်မှု မရရှိခြင်းဖြစ်ပြီးနောက် တူညီသော သတ်မှတ်ချက်ဖိုင်၊ ယုံကြည်မှု profile နှင့် state တို့ဖြင့် တူညီသော command ကို ထပ်မံလုပ်ဆောင်ပါ- ၎င်းသည် ထို transaction ကို ဆက်လက်စောင့်ကြည့်ပြီး အစားထိုး transaction ကို ဘယ်သောအခါမျှ မတင်သွင်းပါ။ ခေါ်ဆိုမှုတစ်ခုစီသည် `--timeout-ms` ဘတ်ဂျက်တစ်ခုတည်း (ပုံသေ 180000 ms) ကို မျှဝေသုံးသည်။ စစ်ဆေးအတည်ပြုပြီးသော finality သက်သေများကို အစီအစဉ် မရှိသေးမီကပင် သိမ်းဆည်းထားပြီး နောက်တစ်ကြိမ် လုပ်ဆောင်ရာတွင် ဒေသတွင်း၌ ပြန်လည်အထောက်အထားစစ်ဆေးသည်။ သိမ်းဆည်းထားသော အစီအစဉ်သည် ဖြေရှင်းပြီးသော တူညီသည့် လုပ်ငန်း input များနှင့် ယုံကြည်မှု pin များကို လိုအပ်သည်။ သတ်မှတ်ချက်ဖိုင်ကို ရွှေ့ခြင်း သို့မဟုတ် `owner_key` ကို တူညီသောကီးပါသည့် အခြားဖိုင်သို့ ညွှန်ခြင်းသည် ချိတ်ဆက်မှုကို ထိန်းထားသည်။ အစီအစဉ်ကို မသိမ်းဆည်းမီ အစီအစဉ်ဆွဲခြင်း မအောင်မြင်ပါက `max_fee` ကိုသာ ပြင်ပြီး `plan` ကို ထပ်လုပ်ဆောင်ပါ။ စစ်ဆေးပြီးသော သက်သေများကို ဆက်ထိန်းထားသည်။ မည်သည့်အဆင့်ကိုမျှ လက်မှတ်မထိုးမီ namespace ဈေးနှုန်းကမ်းလှမ်းချက်များ သက်တမ်းကုန်သွားပါက `apply` မလုပ်မီ `plan` ကို ထပ်လုပ်ဆောင်ပါ။ အစောပိုင်းအဆင့်တစ်ခုကို လက်မှတ်ထိုးပြီးနောက် `apply` သည် လက်မှတ်မထိုးရသေးသော alias transaction ၏ နောက်ဆုံးသတ်မှတ်ရက်ကို ၎င်း၏ အမည်များ၊ ပိုင်ရှင်၊ စည်းကမ်းချက်များ၊ မူဝါဒနှင့် ငှားခအတိအကျကို ထိန်းသိမ်းလျက် တိုးချဲ့နိုင်သည်။

Lane သည် ကတ်တလောက် transaction ၏ ဘလော့ခ်အမြင့် အပေါင်း နှစ်တွင် အသက်ဝင်သည်။ ကတ်တလောက်၊ ပိုင်ဆိုင်ခွင့်နှင့် namespace transaction များသည် global chain ကို သုံးသည်။ အက်ပ် transaction များသည် data space အသစ်၏ lane အသက်ဝင်ပြီးသည်နှင့် ထို data space ကို ဦးတည်သည်။ Commit လုပ်ထားသော ကတ်တလောက်နှင့် namespace အခြေအနေသည် အစီအစဉ်နှင့် ကိုက်ညီပြီး ရွေးချယ်ထားသော validator တိုင်းက မျှော်မှန်းထားသော အသက်ဝင် lane instance ကို လည်ပတ်နေမှသာ ဖြန့်ချိမှု ပြီးဆုံးသည်။ ကတ်တလောက် entry တစ်ခုတည်းဖြင့် လည်ပတ်နိုင်သော data space ကို မတည်ထောင်နိုင်ပါ။ Validator လေးခုဖြင့် အစမ်းလေ့ကျင့်မှု၊ အပြည့်အစုံ regression လည်ပတ်မှု သို့မဟုတ် ပုံသေကြာချိန်ရှိ soak သည် ရွေးချယ်နိုင်သော ပြဿနာရှာဖွေစစ်ဆေးမှုသာ ဖြစ်ပြီး ဖြန့်ချိမှု၏ ကြိုတင်လိုအပ်ချက် မဟုတ်ပါ။

လုပ်ငန်း၏ အထောက်အထား (identity) ကို ကွန်ရက်၊ ပိုင်ရှင်နှင့် data space အမည်မှ ဆင်းသက်ရယူသောကြောင့် Minamoto ကဲ့သို့ အခြားမိခင်ကွန်ရက်ပေါ်ရှိ data space သည် ၎င်း၏ ကိုယ်ပိုင် သတ်မှတ်ချက်ဖိုင်၊ ယုံကြည်မှု profile နှင့် လုပ်ငန်း လိုအပ်သည်။ Taira လုပ်ငန်းကို နောက်အဆင့်သို့ မြှင့်တင်၍ မရပါ။ အစီအစဉ်ဆွဲခြင်းနှင့် ပြန်လည်ရယူခြင်း စည်းမျဉ်းအပြည့်အစုံအတွက် [ဖြန့်ချိမှု သတ်မှတ်ချက်](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/docs/source/taira_dataspace_deploy.md) ကို ကြည့်ပါ။

## ဆက်စပ် စာမျက်နှာများ {#related-pages}

- [တပ်ဆင်ရန် Iroha 3](/my/get-started/install-iroha.md)
- [Iroha 3 ကို CLI မှတစ်ဆင့် လည်ပတ်ပါ။](/my/get-started/operate-iroha-via-cli.md)
- [သီးသန့် data space အတွက် အခကြေးငွေ ပံ့ပိုးပေးခြင်း](/my/get-started/private-dataspace-fee-sponsor.md)
- [Torii ၏ endpoint များ](/my/reference/torii-endpoints.md)
- [blockchain Genesis ကို ရည်ညွှန်းချက်](/my/reference/genesis.md)
