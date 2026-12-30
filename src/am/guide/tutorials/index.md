---
translation_locale: am
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6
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
6. ኮንትራቶችን ለመጻፍ [የKotodama ቋንቋ ጉብኝት](/am/guide/tutorials/kotodama.md)ን ይጀምሩ፤ ከዚያም በሰንሰለት ላይ ካለው መዝገብ የተሰኩ ጥገኝነቶች ላሏቸው እንደገና ጥቅም ላይ ሊውሉ የሚችሉ የKotodama ምንጭ ቤተ-መጻሕፍት [የMusubi ጥቅሎችን](/am/guide/tutorials/musubi.md) ይጠቀሙ።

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
5. የአዲሱ ተቀባይ ቀሪ ሒሳብ `1 XOR` መሆኑን ያረጋግጡ።

ግብይት ለየትኛው አውታረ መረብ እንደታሰበ ይገልጻል። ስለዚህ ለደንበኛው ከግንኙነት ነጥቡ በተጨማሪ ሦስት እሴቶች ያስፈልጉታል። እነሱም የአውታረ መረቡ ID፣ የግል ቁልፍና በዚያ ቁልፍ የሚተዳደረው መለያ ናቸው። የአውታረ መረቡ ID የዚያ አውታረ መረብ የጀነሲስ ብሎክ ሃሽ ነው። በደንበኛው ውቅር ውስጥ ያለው የ`chain` UUID አይደለም።

### ዝውውሩን ያከናውኑ {#run-the-transfer}

መጀመሪያ SDK ይገንቡ። ለ JavaScript የአገርኛው ክፍል ግንባታ ያልተቀየረውን ምንጭ እንዲመዘግብ ለውጥ ያልተደረገበትን የማከማቻውን ቅጂ ይጠቀሙ። CLI የሚጠቀሙ ከሆነ SDK መገንባት ይዝለሉ።

[የፈጠሩትን አውታረ መረብ](/am/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network) ያስነሱ። ማህደሩን በ Iroha ማከማቻ ዋና አቃፊ ውስጥ ያስቀምጡ።

[ፕሮጀክቶቹን ከምንጭ ኮዳቸው ጋር ያውርዱ](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

የአንድ ትር ትዕዛዞችን በ Python 3.11 ወይም በኋላ በወጣ ስሪት ያሂዱ። በእያንዳንዱ ጊዜ ለአዲስ ተቀባይ `1 XOR` ይላካል።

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

የመጨረሻዎቹን ሁለት መስመሮች ይፈትሹ። ቀሪ ሒሳቡን በተናጠል ለማረጋገጥ `<RECIPIENT>` በታየው አድራሻ ይተኩ።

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

### የአካባቢ አውታረ መረብ ማዘጋጀት {#prepare-a-local-network}

የሚከተለው ቅንብር የሚያስፈልገው የኮድ ክፍሎችን ለየብቻ ለማስኬድ ብቻ ነው።

[የአካባቢ አውታረ መረብ ይፍጠሩና ያስጀምሩ](/am/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network)። ከዚያ የተቀባዩን ቁልፍ ይፍጠሩና ምሳሌዎቹ የሚያነቧቸውን እሴቶች በአካባቢ ተለዋዋጮች አማካይነት ለፕሮግራሞቹ እንዲገኙ ያድርጉ። የተፈጠረው ደንበኛ የEd25519 ቁልፍ ያለው ሲሆን በቀሪ ሒሳቡ ውስጥም XOR ገብቶለታል፦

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
- [በKotodama ውስጥ ዲተርሚኒዝም እና የዘፈቀደነት](/am/guide/tutorials/randomness.md)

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
