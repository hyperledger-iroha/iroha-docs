---
translation_locale: am
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: 6f023150bc7e1b726eb3ce865e3216600bd70e9521060ec1762cf656c9548a55
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# አውታረ መረብ ለማሰማራት የሚያስፈልጉ ቁልፎች {#keys-for-network-deployment}

ለእያንዳንዱ አውታረ መረብ ለደንበኞች፣ ለአረጋጋጮች፣ ለአቻዎች ግንኙነትና የጀነሲስ ብሎክን ለመፈረም የተለያዩ ቁልፎች ያስፈልጋሉ። ይህ ገጽ ቁልፎቹን፣ እያንዳንዳቸው የሚቀመጡበትን ቦታና አፈጣጠራቸውን ይዘረዝራል።

## ቁልፎች ጥቅም ላይ የሚውሉባቸው ቦታዎች {#where-keys-are-used}

| ቁልፍ | ስልተ ቀመር | የግል ቁልፍ መገኛ | የይፋዊ ቁልፍ መገኛ |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| የአረጋጋጭ ማንነት | BLS-normal ወይም ML-DSA-65 | `<data_dir>/secrets/validator.key` | በኖዱ ፋይል ውስጥ `public_key`፣ በ`network.toml` ውስጥ `trusted_peers` |
| የውሂብ ማጓጓዣ ማንነት | Ed25519 | `<data_dir>/secrets/transport.key` | ከግል ቁልፉ የሚገኝ |
| የዥረት ማንነት | Ed25519 | `<data_dir>/secrets/streaming.key` | ከግል ቁልፉ የሚገኝ |
| የጀነሲስ መፈረሚያ ቁልፍ | ML-DSA-65 ወይም Ed25519 | በተፈጠረው አውታረ መረብ ውስጥ `secrets/genesis.private_key` | በ`network.toml` ውስጥ `[genesis].public_key` |
| የደንበኛ መለያ ቁልፍ | አውታረ መረቡ የሚፈቅደው ማንኛውም ስልተ ቀመር | በ`client.toml` ውስጥ `private_key_file` ወይም `private_key` | `[account].public_key` እና በሰንሰለቱ ላይ የተመዘገበው መለያ |

የኖድ ፋይል የግል ቁልፎችን አይይዝም። `iroha3d` የቁልፍ ፋይልን የሚቀበለው አንድ አገናኝ ያለውና ባለቤቱ ብቻ ሊያነበው የሚችል መደበኛ ፋይል ከሆነ ብቻ ነው። ለመጀመሪያ ጊዜ ሲነሳ የውሂብ ማጓጓዣ ወይም የዥረት ቁልፍ ከጎደለ ይፈጥራል። `validator.key`ን ግን ፈጽሞ አይፈጥርም፣ አይተካም።

እያንዳንዱ አረጋጋጭ በ`trusted_peers_pop` ውስጥ የቁልፍ ይዞታ ማስረጃም አለው። ይህ ማስረጃ የአረጋጋጩ የግል ቁልፍ በኦፕሬተሩ እጅ እንዳለ ያረጋግጣል። በሁለቱም የስምምነት ሁነታዎች ለእያንዳንዱ አረጋጋጭ አንድ ማስረጃ ያስፈልጋል፦

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

ማስረጃ የሌለው የታመነ አቻ ታዛቢ ነው። ዝርዝሩ ባዶ ከሆነ አረጋጋጮች የሉም።

## የአካባቢ አውታረ መረቦች {#local-networks}

በአካባቢዎ ወይም ለሙከራ ሲያሰማሩ Kagami እነዚህን ፋይሎች በሙሉ በአንድ ጊዜ እንዲያመነጭ ያድርጉ፦

```bash
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
```

## በተለያዩ ኮምፒውተሮች ላይ የሚሠሩ አውታረ መረቦች {#networks-on-separate-machines}

የእያንዳንዱን አረጋጋጭ ቁልፎች በሚጠቀምባቸው ኮምፒውተር ላይ ይፍጠሩ። በእያንዳንዱ አስተናጋጅ ኮምፒውተር ላይ የሚከተለውን ያስኪዱ፦

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

ይህ ትእዛዝ ሦስቱን የኖድ ቁልፎች በ`./node/secrets/` ውስጥ ይጽፋል፣ ለመነሻ የሚሆን `./node/config.toml` ያዘጋጃል። ነባር ቁልፎችን አይተካም። ከውጤቱ የመጨረሻ መስመሮች መካከል ይፋዊ እሴቶችን ብቻ የያዘ የ`validator:` መስመር ይገኛል። ይህን መስመር አውታረ መረቡን ለሚፈጥረው ሰው ይላኩ። እሱም ቀጥሎ የሚከተለውን ያስኬዳል፦

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

ይህ ትእዛዝ በ`./network/secrets/` ውስጥ የጀነሲስ መፈረሚያ ቁልፍና የኦፕሬተር መለያ ቁልፍ ይፈጥራል። ይህን ማውጫ ፈጽሞ አያሰራጩ። ለሁሉም ኖዶች የሚያስፈልጉት ፋይሎች የግል ቁልፎችን አይይዙም። የመጀመሪያውን ማስነሳት ጨምሮ ሙሉውን ሂደት ለማወቅ [የአቻዎች አስተዳደርን](/am/guide/configure/peer-management.md#create-the-first-validators) ይመልከቱ።

ለነባሩ የSora Nexus አውታረ መረብ ታዛቢ ለማዘጋጀት ደረጃ በደረጃ የሚመራዎትን ሂደት ይጠቀሙ፦

```bash
cargo run --bin kagami -- wizard
```

## ነጠላ የቁልፍ ጥንዶችን ማመንጨት {#generate-individual-key-pairs}

ቁልፎችን ለብቻቸው ለማመንጨት `kagami keys` ይጠቀሙ፦

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --out-dir ./client-key
```

`--algorithm` ካልተሰጠ ትእዛዙ የML-DSA-65 ቁልፍ ይፈጥራል።

ለአረጋጋጭ ቁልፎች የቁልፍ ይዞታ ማስረጃ ያካትቱ። `--pop` ከ`bls_normal` እና `ml-dsa` ጋር ይሠራል፦

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

በመተግበሪያ ልማት ወቅት ተመሳሳይ የሙከራ ውሂብ ደጋግመው ለማመንጨት `--seed-hex`ን በአሥራ ስድስትዮሽ ከተጻፈና መጠኑ በትክክል 32 ባይት ከሆነ ሚስጥራዊ እሴት ጋር ብቻ ይጠቀሙ። ለተጨባጭ ሥራ ሲያሰማሩ Kagami የሥርዓተ ክወናውን የዘፈቀደ ቁጥር ማመንጫ እንዲጠቀም ይህን አማራጭ ይተዉት። ከዚያ ሳይመሰጠር የወጣውን የግል ቁልፍ በደህንነት ለመጠበቅ ወደተፈቀደው ክልል ያዛውሩ። ትእዛዙ የግል ቁልፎችን ፈጽሞ አያሳይም።

## የአቻዎች ውቅር ተመሳሳይነት {#peer-consistency}

አረጋጋጮች በሙሉ በተመሳሳይ የተፈረመ የጀነሲስ ብሎክ፣ የታመኑ አቻዎች ይፋዊ ቁልፎችና የአረጋጋጮች የቁልፍ ይዞታ ማስረጃዎች ላይ መስማማት አለባቸው። ለሁሉም ኖዶች አንድ ዓይነት `network.toml` መስጠት ይህን ያረጋግጣል። አንድ የአቻ ቁልፍ እንኳ ቢጎድል ወይም ባይዛመድ አውታረ መረቡ እንዳይነሳ ወይም ስምምነት ላይ እንዳይደርስ ሊያግደው ይችላል።

አውታረ መረብ ቢያንስ አራት አረጋጋጮች ይፈልጋል። ብዛታቸው `3f + 1` መሆን አለበት፤ 4፣ 7፣ 10 እያለ እስከ 31 ይደርሳል። እያንዳንዱ አቻ የራሱ የግል ቁልፍ ሊኖረው ይገባል፣ የሁሉም አቻዎች ውቅር ግን ተመሳሳይ የታመኑ አቻዎች ስብስብ መያዝ አለበት።

## የደንበኛ መለያዎች {#client-accounts}

በ`client.toml` የተጠቀሰው የደንበኛ መለያ ቀድሞውኑ በሰንሰለቱ ላይ መኖር አለበት። በጀነሲስ ገላጭ ፋይል ወይም በኋላ በሚገባ ግብይት ሊመዘገብ ይችላል። ለጀነሲስ ፊርማ የሚያገለግለውን ማንነት ለረጅም ጊዜ እንደ መተግበሪያ መለያ አይጠቀሙበት። የጀነሲስ ልዩ መብቶች የሚሠሩት በጀነሲስ ዙር ብቻ ነው። በተጨባጭ ሥራ ላይ ያሉ ደንበኞች የራሳቸውን መለያዎችና ሚናዎች ሊጠቀሙ ይገባል።
