---
translation_locale: am
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# ናሙናዎችና የኮድ ምሳሌዎች {#samples-and-recipes}

[ዝውውሩን ያከናውኑ](/am/guide/tutorials/index.md#run-the-transfer)

በIroha ምንጭ ኮድ ማከማቻ ውስጥ ኖዱ ከሚጠቀምበት የምንጭ ኮድ ክለሳ ጋር የሚዘምኑ የSDK ኮድ ምሳሌዎችና የሙከራ ስብስቦች አሉ።

## የRust ምሳሌዎች {#rust-examples}

[`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) ሁለት ፕሮግራሞችን ይዟል። `tutorial.rs` መለያና የንብረት ዓይነት መግለጫ ይመዘግባል። ከዚያ የንብረቱን አዲስ ዩኒቶች ይፈጥራል፣ ዩኒቶችንም ከስርጭት ያስወጣል። `nexus_app_transfer.rs` መተግበሪያ የኪስ ቦርሳን በማስተላለፍ ግብይት ላይ እንዲፈርም እንዴት እንደሚጠይቅ ያሳያል። ለዚህም የኪስ ቦርሳንና ኖድን አስመስለው የሚሠሩ ፕሮግራሞችን ይጠቀማል።

## የJavaScript የኮድ ምሳሌዎች {#javascript-recipes}

[`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት በሚሰጥ መንገድ ግብይቶችን በጥቅል የማደራጀት፣ በNexus መተግበሪያ የማስተላለፍ፣ NFT እና መለያዎችን በየተራ የማንበብ፣ የISO ድልድይ ሂደቶችንና የTorii ዥረቶችን የመጠቀም ምሳሌዎችን ለየብቻ ያቀርባል። እያንዳንዱ የኮድ ምሳሌ ከመረብ ውጭ እንደሚሠራ ወይም በሥራ ላይ ያለ የTorii የግንኙነት ነጥብ እንደሚያስፈልገው ይገልጻል።

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) ቋሚ የድር ገጽ ነው። በአሳሹ ውስጥ የክፍለ ጊዜ ቁልፍ ይፈጥርና የአገልግሎት ክፍያውን የሚሸፍነው መለያ በJavaScript SDK ፈርሞ የሚያስገባውን ግብይት ያዘጋጃል።

## Swift እና iOS {#swift-and-ios}

ከአሁኑ የSwift SDK ጋር ተፈትሸው የተረጋገጡ ምሳሌዎችን ለማግኘት `IrohaSwift/Tests/IrohaSwiftTests` ይጠቀሙ። ጥቅሉንና ድልድዩን ለማዘጋጀት [Swift እና iOS](/am/guide/tutorials/swift.md) ይመልከቱ።

[`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) የናሙና መተግበሪያዎችን ይዟል። `ConnectMinimalApp` ከኪስ ቦርሳ ጋር ለመገናኘት ዝግጅት ያደርጋል። `NoritoDemo` እና `NoritoDemoXcode` የSwiftUI መተግበሪያዎች ናቸው።

## Android {#android}

ለአዲስ የAndroid ሥራ በ[Kotlin፣ Android እና Java](/am/guide/tutorials/kotlin-java.md) የተገለጹትን፣ በዋናነት ለKotlin የተዘጋጁትን `core-jvm`፣ `client-android` እና `kagemusha-wallet-android` ሞጁሎች ይጠቀሙ። ለAndroid ተጠቃሚዎች መደበኛው መነሻ Kotlin SDK ነው።

[`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) Kotlin SDK የሚጠቀሙ ሁለት መተግበሪያዎችን ይዟል። እነሱም የኦፕሬተር መቆጣጠሪያና ከመረብ ውጭ በተፈረሙ ግብይቶች የሚሠራ የችርቻሮ የኪስ ቦርሳ ናቸው።

## C# {#c}

[`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) ሁለት የኮንሶል ፕሮግራሞችን ይዟል። አንዱ ከኖድ ያነብና የአገልግሎት ክፍያው በተገመተ የማስተላለፍ ግብይት ላይ ይፈርማል። ሌላው ሚስጥራዊ ኖቶችን ወደ ይፋዊው ቀሪ ሒሳብ ይመልሳል። ለማዋቀር [C# እና .NET](/am/guide/tutorials/csharp.md) ይመልከቱ።

## የKotodama ውሎች {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) ሙሉ የ[Musubi](/am/guide/tutorials/musubi.md) ጥቅል ነው። የሽልማት ነጥቦችን የሚያሰላ ውልና አራት ሙከራዎችን ይዟል። ከጎኑ ያሉት `hello`፣ `map`፣ `nft` እና `transfer` ማውጫዎች እያንዳንዳቸው አንድ አጭር ውልና በኮምፓይለር የተዘጋጀውን ባይትኮድ ይዘዋል።
