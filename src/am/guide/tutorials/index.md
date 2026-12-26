---
translation_locale: am
translation_source: /guide/tutorials/index.md
translation_source_hash: 7b03f761853e79b8608351173ca23e03e0ed18b7e0cba1fe38f951c711c9a341
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# ደረጃ በደረጃ የሚሰጡ የSDK ትምህርቶች {#sdk-tutorials}

እነዚህ ገጾች ከዋናው የኮድ ማከማቻ የሚቀርቡትን የIroha 3 ደንበኛ መግቢያ ነጥቦች በአጭሩ ያብራራሉ። መደበኛ የጥቅል ስሞችን፣ የመጫኛ ዱካዎችንና ለመጀመር የሚያስፈልገውን ዝቅተኛ ዝግጅት ያካትታሉ።

## የሚመከረው ቅደም ተከተል {#recommended-order}

1. [Iroha 3 መጫን](/am/get-started/install-iroha.md)
2. [Iroha 3 ማስጀመር](/am/get-started/launch-iroha.md)
3. SDK ይምረጡ፦
   - [Rust](/am/guide/tutorials/rust.md)
   - [Python](/am/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/am/guide/tutorials/javascript.md)
   - [Kotlin፣ Android እና Java](/am/guide/tutorials/kotlin-java.md)
   - [Swift እና iOS](/am/guide/tutorials/swift.md)
   - [C# እና .NET](/am/guide/tutorials/csharp.md)
4. የተሟላ የደንበኛ መተግበሪያ ማጣቀሻ ሲፈልጉ [ናሙና መተግበሪያዎቹን](/am/guide/tutorials/sample-apps.md) ይመልከቱ።
5. በስብሰባው የሕይወት ዑደት ውስጥ የሚከናወኑና ከማስረጃ ጋር የተሳሰሩ ድርጊቶችን ከተረጋገጠ የመዝገብ ሁኔታ ጋር ለማዋሃድ [የKaigi ፈቃድ አሰጣጥ](/am/guide/tutorials/kaigi.md) ይጠቀሙ።
6. ደጋግመው ሊጠቀሙባቸው የሚችሉና የሚመሠረቱባቸው ጥቅሎች ስሪት በሰንሰለቱ ላይ ባለው የጥቅል መዝገብ የተወሰነላቸው የምንጭ ኮድ ላይብረሪዎች ሲያስፈልጉዎት [የMusubi Kotodama ጥቅሎች](/am/guide/tutorials/musubi.md) ይጠቀሙ።

## SDK መምረጥ {#choose-an-sdk}

እያንዳንዱን SDK የሚገናኙበት ኖድ ከተገነባበት የምንጭ ኮድ ክለሳ ይገንቡ።

| SDK | ጥቅል | የሚያስፈልገው | ለፊርማ የሚያገለግሉ የቁልፍ ስልተ ቀመሮች |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | በ`iroha` ግንባታ የነቁ በሙሉ |
| Python | `iroha-python` | Python 3.10 ወይም ከዚያ በኋላ የወጣ ስሪት | የአገልግሎት ክፍያ ግምት ላገኙ ግብይቶች Ed25519፣ ለሌሎች ስልተ ቀመሮች የምስጠራ አጋዥ ተግባራት |
| JavaScript | `@iroha/iroha-js` | Node.js 24፣ ESM | ML-DSA-65 (ነባሪ)፣ Ed25519 እና ሌሎች |
| Kotlin እና Java | `core-jvm`፣ `client-android` | የJava 8 API ደረጃ ወይም Android API 24 | ML-DSA-65፣ Ed25519 እና ሌሎች |
| Swift | `IrohaSwift` | iOS 15 ወይም macOS 12፣ የSwift መሣሪያዎች 5.9 | ML-DSA-65 (ነባሪ)፣ Ed25519 እና ሌሎች |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | Ed25519 ብቻ |

ከRust ክሬት በስተቀር እያንዳንዱ SDK ከመለያ፣ ከውሂብ ቅየራ እና ከፊርማ ጋር ለተያያዙ ሥራዎቹ በከፊል ወይም በሙሉ ከIroha ምንጭ ኮድ ለሥርዓቱ በቀጥታ የተገነባ ላይብረሪ ይጠቀማል። ላይብረሪው ለየትኞቹ ሥራዎች እንደሚያስፈልግ በየገጹ ተዘርዝሯል።

## የጋራ ምሳሌ {#the-shared-example}

ሁሉም የSDK ገጾች የሚከተሉትን እርምጃዎች የሚያስፈጽም አንድ ትንሽ ፕሮግራም ይጠቀማሉ፦

1. ከአንድ የTorii ግንኙነት ነጥብ ጋር ይገናኙ።
2. የኖዱን ሁኔታና የአንድን መለያ ቀሪ ሒሳቦች ያንብቡ።
3. ከአንድ ንብረት አንድ ዩኒት ያስተላልፉ።
4. የግብይቱ ሁኔታ `Applied` እስኪሆን ይጠብቁ።
5. የግብይቱን ክስተቶች ይከታተሉ።

ግብይት ለየትኛው አውታረ መረብ እንደታሰበ ይገልጻል። ስለዚህ ለደንበኛው ከግንኙነት ነጥቡ በተጨማሪ ሦስት እሴቶች ያስፈልጉታል። እነሱም የአውታረ መረቡ ID፣ የግል ቁልፍና በዚያ ቁልፍ የሚተዳደረው መለያ ናቸው። የአውታረ መረቡ ID የዚያ አውታረ መረብ የጀነሲስ ብሎክ ሃሽ ነው። በደንበኛው ውቅር ውስጥ ያለው የ`chain` UUID አይደለም።

### የአካባቢ አውታረ መረብ ማዘጋጀት {#prepare-a-local-network}

[የአካባቢ አውታረ መረብ ይፍጠሩና ያስጀምሩ](/am/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)። ከዚያ የተቀባዩን ቁልፍ ይፍጠሩና ምሳሌዎቹ የሚያነቧቸውን እሴቶች በአካባቢ ተለዋዋጮች አማካይነት ለፕሮግራሞቹ እንዲገኙ ያድርጉ። የተፈጠረው ደንበኛ የEd25519 ቁልፍ ያለው ሲሆን በቀሪ ሒሳቡ ውስጥም XOR ገብቶለታል፦

```bash
kagami keys --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert "$(cat ./recipient/public.key)" --format i105
)"
```

በውቅሩ ውስጥ `802620` የEd25519 የግል ቁልፍን፣ `ed0120` ደግሞ የEd25519 ይፋዊ ቁልፍን ያመለክታል። ከእያንዳንዱ ቅድመ ቅጥያ ቀጥለው የሚመጡት 64 ባለመሠረት 16 አሃዞች SDK የሚቀበሉት ጥሬ ቁልፍ ናቸው። ንብረቱ XOR ሲሆን በዚህ አውታረ መረብ ላይ የአገልግሎት ክፍያውም በዚሁ ንብረት ይከፈላል። በነባሪው የመለያ ፖሊሲ መሠረት ንብረት ሲተላለፍ የተቀባዩ መለያ ይፈጠራል።

::: warning
በአካባቢ ተለዋዋጮች ውስጥ ተጠቅመው የሚጥሏቸውን ቁልፎች ብቻ ይጠቀሙ። ለተጨባጭ ሥራ የዋለ መተግበሪያ ቁልፉን ከቁልፍ ማከማቻ ወይም ከሚስጥር አስተዳዳሪ ይጭናል።
:::

### «ተጠናቀቀ» ምን ማለት ነው? {#what-done-means}

የHTTP ጥያቄ ተቀባይነት ማግኘቱ ግብይቱ ተጠናቅቋል ማለት አይደለም። ሁሉም SDK ግብይቱ መሳካቱን የሚያሳውቁት በኖዱ አጠቃላይ ሁኔታ ውስጥ ግብይቱ በአንድ ብሎክ ላይ `Applied` ሆኖ ከታየ በኋላ ብቻ ነው። `Rejected` እና `Expired` ግብይቱ ሳይሳካ መቅረቱን የሚያመለክቱ የመጨረሻ ውጤቶች ናቸው።

ግብይቱን ካስገቡ በኋላ ግንኙነቱ ቢቋረጥ ውጤቱ አይታወቅም። የግብይቱን ሃሽ ያስቀምጡና ስለ ግብይቱ ሁኔታ ይጠይቁ። ሁለቱም ግብይቶች ሊፈጸሙ ስለሚችሉ ሁለተኛ ግብይት ገንብተው አይላኩ።

## ናሙናዎች {#samples}

ዋናው የኮድ ማከማቻ የJavaScript ኮድ ምሳሌዎችን፣ የSwift/iOS እና የAndroid ናሙና ፕሮጀክቶችንና የC# ኮንሶል ምሳሌዎችን ይዟል።

- [የናሙና መተግበሪያዎች አጠቃላይ መግለጫ](/am/guide/tutorials/sample-apps.md)
- [የKaigi ፈቃድ አሰጣጥ በJavaScript መተግበሪያ ውስጥ](/am/guide/tutorials/kaigi.md)

## ዋናው የመረጃ ምንጭ {#source-of-truth}

እዚህ ያሉት ሁሉም የSDK ገጾች የተዘጋጁት ከወቅታዊው ዋና የኮድ ማከማቻ ነው፦

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (በቅድሚያ ለKotlin የተዘጋጀው የAndroid መገናኛ የJava አቻ)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

ጥርጣሬ ሲኖርዎት በእነዚያ ማውጫዎች ውስጥ ላሉት README እና የጥቅል ሜታዳታ ቅድሚያ ይስጡ። የሚገነቡትን የምንጭ ኮድ ክለሳ ይገልጻሉ።
