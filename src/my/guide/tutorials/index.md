---
translation_locale: my
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6
---

# SDK အဆင့်ဆင့် လေ့ကျင့်ခန်းများ {#sdk-tutorials}

ဤစာမျက်နှာများတွင် ပင်မလုပ်ငန်းခွင်ဖိုင်တွဲမှ ဖြန့်ချိသည့် Iroha 3 ကလိုင်းယင့်ကို စတင်ခေါ်သုံးရာနေရာများအကြောင်း အကျဉ်းချုပ် ဖော်ပြထားသည်။ စံအဖြစ် သတ်မှတ်ထားသော ပက်ကေ့ချ်အမည်များ၊ ထည့်သွင်းရမည့် လမ်းကြောင်းများနှင့် စတင်သုံးရန် အနည်းဆုံး လိုအပ်ချက်များ ပါဝင်သည်။

## အကြံပြုထားသည့် အစဉ် {#recommended-order}

1. [Iroha 3 ထည့်သွင်းခြင်း](/my/get-started/install-iroha.md)
2. [Iroha 3 စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md)
3. SDK တစ်ခု ရွေးပါ:
   - [Rust](/my/guide/tutorials/rust.md)
   - [Python](/my/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/my/guide/tutorials/javascript.md)
   - [Kotlin၊ Android နှင့် Java](/my/guide/tutorials/kotlin-java.md)
   - [Swift နှင့် iOS](/my/guide/tutorials/swift.md)
   - [C# နှင့် .NET](/my/guide/tutorials/csharp.md)
4. ကလိုင်းယင့်အက်ပ် အပြည့်အစုံကို ကိုးကားလိုသည့်အခါ [နမူနာအက်ပ်များ](/my/guide/tutorials/sample-apps.md) ကို လေ့လာပါ။
5. သက်သေနှင့် ချည်နှောင်ထားသည့် အစည်းအဝေး သက်တမ်းအဆင့်အလိုက် လုပ်ဆောင်ချက်များကို စစ်မှန်ကြောင်း အတည်ပြုထားသော လယ်ဂျာအခြေအနေနှင့် ချိတ်ဆက်ရန် [Kaigi အသုံးပြုခွင့် စစ်ဆေးခြင်း](/my/guide/tutorials/kaigi.md) ကို သုံးပါ။
6. စာချုပ်များ ရေးသားရန် [Kotodama ဘာသာစကား လမ်းညွှန်ခရီး](/my/guide/tutorials/kotodama.md) ကို စတင်ပါ။ ထို့နောက် ကွင်းဆက်ပေါ်ရှိ registry dependency များကို ပုံသေသတ်မှတ်ထားသည့် ပြန်လည်အသုံးပြုနိုင်သော Kotodama source စာကြည့်တိုက်များအတွက် [Musubi ပက်ကေ့ချ်များ](/my/guide/tutorials/musubi.md) ကို အသုံးပြုပါ။

## SDK ရွေးချယ်ခြင်း {#choose-an-sdk}

SDK တစ်ခုစီကို မိမိချိတ်ဆက်မည့် နုဒ်နှင့် တူညီသော မူရင်းကုဒ်မူကွဲမှ တည်ဆောက်ပါ။

| SDK | ပက်ကေ့ချ် | လိုအပ်ချက် | လက်မှတ်ထိုးရန် ကီးအယ်လ်ဂိုရစ်သမ်များ |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | `iroha` တည်ဆောက်ရာတွင် ဖွင့်ထားသမျှ |
| Python | `iroha-python` | Python 3.10 သို့မဟုတ် နောက်ပိုင်း | ဝန်ဆောင်ခ ခန့်မှန်းချက်ပါ ထရန်ဇက်ရှင်များအတွက် Ed25519၊ ကုဒ်ဝှက်ရေး အကူကိရိယာများမှတစ်ဆင့် အခြားအယ်လ်ဂိုရစ်သမ်များ |
| JavaScript | `@iroha/iroha-js` | Node.js 24၊ ESM | မူလသတ်မှတ်ချက် ML-DSA-65၊ Ed25519 နှင့် အခြားအမျိုးအစားများ |
| Kotlin နှင့် Java | `core-jvm`၊ `client-android` | Java 8 API အဆင့် သို့မဟုတ် Android API 24 | ML-DSA-65၊ Ed25519 နှင့် အခြားအမျိုးအစားများ |
| Swift | `IrohaSwift` | iOS 15 သို့မဟုတ် macOS 12၊ Swift ကိရိယာများ 5.9 | မူလသတ်မှတ်ချက် ML-DSA-65၊ Ed25519 နှင့် အခြားအမျိုးအစားများ |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Ed25519 သာ |

Rust crate မှလွဲ၍ SDK တိုင်းက အကောင့်ဆိုင်ရာ လုပ်ငန်းများ၊ ကုဒ်ပြောင်းခြင်းနှင့် လက်မှတ်ထိုးခြင်းတို့၏ အချို့ သို့မဟုတ် အားလုံးအတွက် Iroha မူရင်းကုဒ်မှ တည်ဆောက်သည့် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် လိုက်ဘရီကို သုံးသည်။ ယင်းကို လိုအပ်သည့် လုပ်ဆောင်ချက်များကို စာမျက်နှာတစ်ခုစီတွင် ဖော်ပြထားသည်။

## အားလုံးအတွက် တူညီသည့် နမူနာ {#the-shared-example}

SDK စာမျက်နှာတိုင်းတွင် အောက်ပါ ပရိုဂရမ်ငယ် တစ်ခုတည်းကို သုံးသည်။

1. Torii ဆက်သွယ်ရာလိပ်စာတစ်ခုသို့ ချိတ်ဆက်ပါ။
2. နုဒ်အခြေအနေနှင့် အကောင့်တစ်ခု၏ လက်ကျန်များကို ဖတ်ပါ။
3. ပိုင်ဆိုင်မှုတစ်မျိုးမှ တစ်ယူနစ် လွှဲပြောင်းပါ။
4. ထရန်ဇက်ရှင် `Applied` ဖြစ်သည်အထိ စောင့်ပါ။
5. လက်ခံသူအသစ်ထံတွင် `1 XOR` ရှိကြောင်း စစ်ဆေးပါ။

ထရန်ဇက်ရှင်တွင် သက်ဆိုင်ရာ ကွန်ရက်ကို ဖော်ပြသဖြင့် ကလိုင်းယင့်အတွက် ဆက်သွယ်ရာလိပ်စာအပြင် တန်ဖိုးသုံးခု လိုသည်။ ယင်းတို့မှာ ကွန်ရက် ID၊ လျှို့ဝှက်ကီးနှင့် ထိုကီးက ထိန်းချုပ်သည့် အကောင့်တို့ ဖြစ်သည်။ ကွန်ရက် ID သည် ကွန်ရက်၏ မူလဘလောက် ဟက်ရှ် ဖြစ်သည်။ ကလိုင်းယင့် ပြင်ဆင်သတ်မှတ်ချက်ရှိ `chain` UUID မဟုတ်ပါ။

### လွှဲပြောင်းမှုကို လုပ်ဆောင်ရန် {#run-the-transfer}

ဦးစွာ SDK ကို တည်ဆောက်ပါ။ JavaScript အတွက် မူရင်းကုဒ်၏ မပြောင်းလဲသေးသော အခြေအနေကို native အစိတ်အပိုင်း တည်ဆောက်ချိန်တွင် မှတ်တမ်းတင်နိုင်ရန် ပြင်ဆင်ထားခြင်းမရှိသော သိုလှောင်ရုံမိတ္တူကို သုံးပါ။ CLI ကို သုံးလျှင် SDK အဆင့်ကို ကျော်ပါ။

[ဖန်တီးထားသော ကွန်ရက်](/my/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)ကို စတင်ပါ။ ဖိုင်ကို Iroha သိုလှောင်ရုံ၏ ပင်မဖိုင်တွဲတွင် သိမ်းပါ။

[မူရင်းကုဒ်ပါ ပရောဂျက်များကို ဒေါင်းလုဒ်လုပ်ရန်](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Python 3.11 သို့မဟုတ် ပိုသစ်သော ဗားရှင်းဖြင့် တက်ဘ်တစ်ခုမှ ညွှန်ကြားချက်များကို လုပ်ဆောင်ပါ။ တစ်ကြိမ်လုပ်တိုင်း လက်ခံသူအသစ်ထံ `1 XOR` ပို့ပါသည်။

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

နောက်ဆုံး စာကြောင်းနှစ်ကြောင်းကို စစ်ဆေးပါ။ လက်ကျန်ကို သီးခြားစစ်ဆေးရန် `<RECIPIENT>` နေရာတွင် ပြသထားသော လိပ်စာကို ထည့်ပါ။

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### စက်တွင်းကွန်ရက် ပြင်ဆင်ခြင်း {#prepare-a-local-network}

အောက်ပါ ပြင်ဆင်မှုသည် ကုဒ်အပိုင်းများကို တစ်ခုချင်းစီ လုပ်ဆောင်ရန်အတွက်သာ လိုအပ်ပါသည်။

[စက်တွင်းကွန်ရက်ကို ဖန်တီးပြီး စတင်ပါ](/my/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)။ ထို့နောက် လက်ခံသူကီးကို ဖန်တီးပြီး နမူနာများက ဖတ်မည့် တန်ဖိုးများကို ထုတ်ပေးပါ။ ဖန်တီးပေးထားသည့် ကလိုင်းယင့်တွင် Ed25519 ကီးနှင့် ငွေဖြည့်ထားသည့် XOR လက်ကျန် ရှိသည်။

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

ပြင်ဆင်သတ်မှတ်ချက်တွင် `802620` က Ed25519 လျှို့ဝှက်ကီးဖြစ်ကြောင်း ပြပြီး `ed0120` က Ed25519 အများသုံးကီးဖြစ်ကြောင်း ပြသည်။ ရှေ့ဆက်ကိန်းတစ်ခုစီနောက်ရှိ ဆယ့်ခြောက်အခြေခံ ဂဏန်း 64 လုံးသည် SDK က လက်ခံသည့် မူရင်းကီး ဖြစ်သည်။ ပိုင်ဆိုင်မှုမှာ XOR ဖြစ်ပြီး ဤကွန်ရက်၏ ဝန်ဆောင်ခကိုလည်း ၎င်းဖြင့်ပင် ပေးသည်။ မူလအကောင့်မူဝါဒအရ လွှဲပြောင်းမှုက လက်ခံသူအကောင့်ကို ဖန်တီးပေးသည်။

::: warning
ပတ်ဝန်းကျင်ကိန်းရှင်များတွင် သုံးပြီးစွန့်ပစ်မည့် ကီးများသာ သုံးပါ။ လက်တွေ့သုံးအက်ပ်က ကီးသိုလှောင်ရာ သို့မဟုတ် လျှို့ဝှက်ဒေတာစီမံစနစ်မှ ကီးကို ဖတ်တင်သည်။
:::

### “ပြီးစီးသည်” ဟူသော အဓိပ္ပာယ် {#what-done-means}

HTTP တောင်းဆိုချက်ကို လက်ခံခြင်းသည် ထရန်ဇက်ရှင် ပြီးစီးခြင်း မဟုတ်ပါ။ နုဒ်၏ ကွန်ရက်တစ်ဝန်းဆိုင်ရာ အခြေအနေတွင် ထရန်ဇက်ရှင်ကို ဘလောက်တစ်ခုအတွင်း `Applied` ဟု ပြပြီးမှသာ SDK အားလုံးက အောင်မြင်ကြောင်း ဖော်ပြသည်။ `Rejected` နှင့် `Expired` တို့သည် အပြီးသတ် မအောင်မြင်သည့် အခြေအနေများ ဖြစ်သည်။

တင်သွင်းပြီးမှ ချိတ်ဆက်မှုပြတ်လျှင် ရလဒ် မသိရသေးပါ။ ထရန်ဇက်ရှင်ဟက်ရှ်ကို သိမ်းထားပြီး ၎င်း၏ အခြေအနေကို မေးပါ။ ဒုတိယထရန်ဇက်ရှင် တည်ဆောက်၍ မပို့ပါနှင့်။ နှစ်ခုလုံး အကျိုးသက်ရောက်သွားနိုင်သည်။

## နမူနာများ {#samples}

ပင်မအလုပ်နေရာတွင် JavaScript လက်တွေ့နမူနာများ၊ Swift/iOS နှင့် Android နမူနာပရောဂျက်များ၊ C# ကွန်ဆိုးလ်နမူနာများ ပါသည်။

- [နမူနာအက်ပ်များ ခြုံငုံဖော်ပြချက်](/my/guide/tutorials/sample-apps.md)
- [JavaScript အက်ပ်တွင် Kaigi အသုံးပြုခွင့် စစ်ဆေးခြင်း](/my/guide/tutorials/kaigi.md)
- [Kotodama တွင် အဝင်တူလျှင် ရလဒ်အမြဲတူခြင်းနှင့် ကျပန်းတန်ဖိုးများ](/my/guide/tutorials/randomness.md)

## အတည်ပြုကိုးကားရမည့် မူလရင်းမြစ် {#source-of-truth}

ဤနေရာရှိ SDK စာမျက်နှာအားလုံးကို လက်ရှိ မူလလုပ်ငန်းခွင်ဖိုင်တွဲအပေါ် အခြေခံ၍ ရေးသားထားသည်:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (Kotlin ကို ဦးစားပေးထားသည့် Android လုပ်ဆောင်ချက်များနှင့် အလားတူ Java မူကွဲ)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

မသေချာလျှင် ထိုဖိုင်တွဲများရှိ README နှင့် ပက်ကေ့ချ် မက်တာဒေတာကို ဦးစားပေးပါ။ ၎င်းတို့က သင်တည်ဆောက်နေသည့် မူရင်းကုဒ်ဗားရှင်းကို ဖော်ပြထားသည်။
