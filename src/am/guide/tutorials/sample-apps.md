---
translation_locale: am
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: f15030557db9fa15a2d35acdae124d9456e36b23683e73f2bf3544b673050c29
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+reviewed-supplemental-naming-link
---

# ናሙናዎችና የኮድ ምሳሌዎች {#samples-and-recipes}

[ዝውውሩን ያከናውኑ](/am/guide/tutorials/index.md#run-the-transfer)

በIroha ምንጭ ኮድ ማከማቻ ውስጥ ኖዱ ከሚጠቀምበት የምንጭ ኮድ ክለሳ ጋር የሚዘምኑ የSDK ኮድ ምሳሌዎችና የሙከራ ስብስቦች አሉ።

## የRust ምሳሌዎች {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples) ሁለት ፕሮግራሞችን ይዟል። `tutorial.rs` መለያና የንብረት ዓይነት መግለጫ ይመዘግባል። ከዚያ የንብረቱን አዲስ ዩኒቶች ይፈጥራል፣ ዩኒቶችንም ከስርጭት ያስወጣል። `nexus_app_transfer.rs` መተግበሪያ የኪስ ቦርሳን በማስተላለፍ ግብይት ላይ እንዲፈርም እንዴት እንደሚጠይቅ ያሳያል። ለዚህም የኪስ ቦርሳንና ኖድን አስመስለው የሚሠሩ ፕሮግራሞችን ይጠቀማል።

## የJavaScript የኮድ ምሳሌዎች {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes) ለዲተርሚኒስቲክ ግብይት ባች ያተኮሩ ምሳሌዎችን ይዟል፣ SORA Nexus የመተግበሪያ ዝውውሮች ፣ NFT እና የመለያ ድግግሞሽ፣ ISO ድልድይ ፍሰቶች, እና Torii በዥረት መልቀቅ. እያንዳንዱ የተግባር መመሪያ ከመስመር ውጭ የሚሰራ ወይም የቀጥታ ግንኙነት የሚፈልግ መሆኑን ይመዘግባል Torii API የመጨረሻ ነጥብ.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/walletless-follow-game) ቋሚ የድር ገጽ ነው። በአሳሹ ውስጥ የክፍለ ጊዜ ቁልፍ ይፈጥርና የአገልግሎት ክፍያውን የሚሸፍነው መለያ በJavaScript SDK ፈርሞ የሚያስገባውን ግብይት ያዘጋጃል።

## Swift እና iOS {#swift-and-ios}

ከአሁኑ የSwift SDK ጋር ተፈትሸው የተረጋገጡ ምሳሌዎችን ለማግኘት `IrohaSwift/Tests/IrohaSwiftTests` ይጠቀሙ። ጥቅሉንና ድልድዩን ለማዘጋጀት [Swift እና iOS](/am/guide/tutorials/swift.md) ይመልከቱ።

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/ios) የናሙና መተግበሪያዎችን ይዟል። `ConnectMinimalApp` ከኪስ ቦርሳ ጋር ለመገናኘት ዝግጅት ያደርጋል። `NoritoDemo` እና `NoritoDemoXcode` የSwiftUI መተግበሪያዎች ናቸው።

## Android {#android}

ለአዲስ የAndroid ሥራ በ[Kotlin፣ Android እና Java](/am/guide/tutorials/kotlin-java.md) የተገለጹትን፣ በዋናነት ለKotlin የተዘጋጁትን `core-jvm`፣ `client-android` እና `kagemusha-wallet-android` ሞጁሎች ይጠቀሙ። ለAndroid ተጠቃሚዎች መደበኛው መነሻ Kotlin SDK ነው።

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/android) Kotlin SDK የሚጠቀሙ ሁለት መተግበሪያዎችን ይዟል። እነሱም የኦፕሬተር መቆጣጠሪያና ከመረብ ውጭ በተፈረሙ ግብይቶች የሚሠራ የችርቻሮ የኪስ ቦርሳ ናቸው።

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/csharp/samples) ሁለት የኮንሶል ፕሮግራሞችን ይዟል። አንዱ ከኖድ ያነብና የአገልግሎት ክፍያው በተገመተ የማስተላለፍ ግብይት ላይ ይፈርማል። ሌላው ሚስጥራዊ ኖቶችን ወደ ይፋዊው ቀሪ ሒሳብ ይመልሳል። ለማዋቀር [C# እና .NET](/am/guide/tutorials/csharp.md) ይመልከቱ።

## የKotodama ውሎች {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/coffee-club) ሙሉ የ[Musubi](/am/guide/tutorials/musubi.md) ጥቅል ነው። የሽልማት ነጥቦችን የሚያሰላ ውልና አራት ሙከራዎችን ይዟል። ከጎኑ ያሉት `hello`፣ `map`፣ `nft` እና `transfer` ማውጫዎች እያንዳንዳቸው አንድ አጭር ውልና በኮምፓይለር የተዘጋጀውን ባይትኮድ ይዘዋል።
