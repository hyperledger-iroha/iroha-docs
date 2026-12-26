---
translation_locale: my
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra
---

# နမူနာများနှင့် လက်တွေ့နမူနာများ {#samples-and-recipes}

[လွှဲပြောင်းမှုကို လုပ်ဆောင်ရန်](/my/guide/tutorials/index.md#run-the-transfer)

Iroha မူရင်းကုဒ်သိုလှောင်ရာတွင် နုဒ်နှင့် ကုဒ်ဗားရှင်းတူအောင် လိုက်လံမွမ်းမံထားသည့် SDK လက်တွေ့နမူနာများနှင့် စမ်းသပ်မှုအစုများ ပါဝင်သည်။

## Rust နမူနာများ {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) တွင် ပရိုဂရမ်နှစ်ခု ပါရှိသည်။ `tutorial.rs` က အကောင့်တစ်ခုနှင့် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်တစ်ခုကို မှတ်ပုံတင်ပြီး ပိုင်ဆိုင်မှုကို အသစ်ထုတ်ဝေကာ ဖျက်သိမ်းသည်။ `nexus_app_transfer.rs` က ဝေါလက်နှင့် နုဒ်အတုကို သုံး၍ အက်ပ်က လွှဲပြောင်းမှုတစ်ခုအတွက် လက်မှတ်ထိုးပေးရန် ဝေါလက်ကို မည်သို့တောင်းဆိုကြောင်း ပြထားသည်။

## JavaScript လက်တွေ့နမူနာများ {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) တွင် အဝင်တူလျှင် ရလဒ်အမြဲတူသော ထရန်ဇက်ရှင်များ တစ်သုတ်စီစုခြင်း၊ Nexus အက်ပ်မှ လွှဲပြောင်းခြင်း၊ NFT များနှင့် အကောင့်များကို တစ်ခုစီ လှည့်ပတ်ဖတ်ခြင်း၊ ISO ချိန်းချင်းချိတ်ဆက်သည့် တံတားဆိုင်ရာ လုပ်ငန်းစဉ်များနှင့် Torii မှ ဒေတာဆက်တိုက်ရယူခြင်းတို့အတွက် သီးသန့်နမူနာများ ပါရှိသည်။ လက်တွေ့နမူနာတစ်ခုစီတွင် အော့ဖ်လိုင်းဖြင့် လုပ်ဆောင်နိုင်သလား၊ လက်ရှိအလုပ်လုပ်နေသော Torii ဆက်သွယ်ရာလိပ်စာ လိုအပ်သလား ဖော်ပြထားသည်။

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) သည် အကြောင်းအရာအသေ သတ်မှတ်ထားသော ဝဘ်စာမျက်နှာဖြစ်သည်။ ဘရောက်ဇာထဲတွင် ဆက်သွယ်မှုကီးတစ်ခု ဖန်တီးပြီး ဝန်ဆောင်ခ ကျခံပေးသည့် အကောင့်က JavaScript SDK ဖြင့် လက်မှတ်ထိုး၍ တင်သွင်းမည့် ထရန်ဇက်ရှင်ကို ပြင်ဆင်ပေးသည်။

## Swift နှင့် iOS {#swift-and-ios}

လက်ရှိ Swift SDK ဖြင့် စစ်ဆေးအတည်ပြုထားသည့် နမူနာများအတွက် `IrohaSwift/Tests/IrohaSwiftTests` ကို သုံးပါ။ ပက်ကေ့ချ်နှင့် ချိတ်ဆက်မော်ဂျူး ပြင်ဆင်သတ်မှတ်ပုံကို [Swift နှင့် iOS](/my/guide/tutorials/swift.md) တွင် ကြည့်ပါ။

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) တွင် နမူနာအက်ပ်များ ပါရှိသည်။ `ConnectMinimalApp` က ဝေါလက်ချိတ်ဆက်မှုကို ပြင်ဆင်ပေးပြီး `NoritoDemo` နှင့် `NoritoDemoXcode` တို့မှာ SwiftUI အက်ပ်များ ဖြစ်သည်။

## Android {#android}

Android အတွက် အသစ်ရေးသားရာတွင် [Kotlin၊ Android နှင့် Java](/my/guide/tutorials/kotlin-java.md) ၌ ဖော်ပြထားသည့် Kotlin ကို ဦးစားပေးသော `core-jvm`၊ `client-android` နှင့် `kagemusha-wallet-android` မော်ဂျူးများကို သုံးပါ။ Android တွင် ထည့်သွင်းသုံးစွဲသူများအတွက် Kotlin SDK သည် စံအဖြစ် သတ်မှတ်ထားသော အစပြုရာဖြစ်သည်။

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) တွင် Kotlin SDK ကို သုံးထားသည့် အက်ပ်နှစ်ခု ပါဝင်သည်။ တစ်ခုမှာ အော်ပရေတာသုံး ကွန်ဆိုးလ်ဖြစ်ပြီး နောက်တစ်ခုမှာ အော့ဖ်လိုင်းတွင် လက်မှတ်ထိုးထားသော ထရန်ဇက်ရှင်များကို သုံးနိုင်သည့် လက်လီသုံး ဝေါလက်ဖြစ်သည်။

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) တွင် ကွန်ဆိုးလ်ပရိုဂရမ်နှစ်ခု ပါရှိသည်။ တစ်ခုက နုဒ်မှ ဒေတာဖတ်ပြီး ဝန်ဆောင်ခ ခန့်မှန်းချက်ရထားသော လွှဲပြောင်းမှုကို လက်မှတ်ထိုးသည်။ နောက်တစ်ခုက လျှို့ဝှက်တိုကင်မှတ်တမ်းများကို ပြန်လည်လဲယူသည်။ ပြင်ဆင်နည်းအတွက် [C# နှင့် .NET](/my/guide/tutorials/csharp.md) ကို ကြည့်ပါ။

## Kotodama စာချုပ်များ {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) သည် ဆုကြေးအမှတ်များ တွက်ချက်သည့် စာချုပ်တစ်ခုနှင့် စမ်းသပ်ချက်လေးခုပါသော [Musubi](/my/guide/tutorials/musubi.md) ပက်ကေ့ချ်အပြည့်အစုံ ဖြစ်သည်။ ဘေးရှိ `hello`၊ `map`၊ `nft` နှင့် `transfer` ဖိုင်တွဲတစ်ခုစီတွင် စာချုပ်အတိုတစ်ခုနှင့် ၎င်းကို ကွန်ပိုင်လုပ်ထားသည့် ဘိုက်ကုဒ် ပါရှိသည်။
