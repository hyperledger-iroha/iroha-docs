---
translation_locale: am
translation_source: /guide/security/generating-cryptographic-keys.md
translation_source_hash: bfb533793974c711a7283ca957cab05d3c0357f09174d12cae214f0ef7ecacdb
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የምስጠራ ቁልፎችን ማመንጨት {#generating-cryptographic-keys}

ለIroha 3 የደንበኛ፣ የአቻና የአረጋጋጭ ቁልፎችን ለማመንጨት `kagami keys` ይጠቀሙ። ሙሉ ኖድ ለማዘጋጀት በምትኩ `kagami node init` ይጠቀሙ። ይህ ትእዛዝ የአረጋጋጭ፣ የውሂብ ማጓጓዣና የዥረት ቁልፎችን ከመነሻ ውቅር ጋር ይፈጥራል። [አውታረ መረብ ለማሰማራት የሚያስፈልጉ ቁልፎችን](/am/guide/configure/keys-for-network-deployment.md) ይመልከቱ።

## መሠረታዊ አጠቃቀም {#basic-usage}

ከIroha ምንጭ ኮድ የሥራ ቅጂ ውስጥ፦

```bash
cargo run --bin kagami -- keys --algorithm ed25519 --out-dir ./client-key
```

ወላጅ ማውጫው አስቀድሞ መኖር አለበት፣ ዒላማው ማውጫ ግን መኖር የለበትም። Kagami ማውጫውን እርስዎ ብቻ መክፈት እንዲችሉ አድርጎ ይፈጥራል። `kagami` በፈቃድ ሁነታ `0600` የ`public.key` እና `private.key` ፋይሎችን ይጽፋል፣ የቁልፍ ውሂብንም በውጤቱ ላይ አያሳይም። `--pop` ሲሰጠው `pop.hex` ደግሞ ይጽፋል።

መዳረሻን ለባለቤቱ ብቻ የሚፈቅዱትን እነዚህን የፋይል ሥርዓት ደንቦች Kagami ማስከበር በማይችልባቸው መድረኮች ላይ `--out-dir` ጥያቄውን ውድቅ ያደርጋል። የግል ቁልፍ ፋይሉ ሳይመሰጠር ወደ ውጭ የወጣ ቅጂ ነው። የሃርድዌር ፈራሚ ወይም ቁልፉን ወደ ውጭ ማውጣት የማይቻልበት የተጨባጭ ሥራ ፈራሚ አይደለም። ቁልፉን በደህንነት ለመጠበቅ ወደተፈቀደው ክልል ያስገቡና ወደ ውጭ ያወጡትን ቅጂ በተሰማራው ሥርዓት አሠራር መሠረት ያስወግዱ።

## ስልተ ቀመሮች {#algorithms}

`--algorithm` ካልተሰጠ Kagami የML-DSA-65 ቁልፍ ይፈጥራል። በብዛት ጥቅም ላይ የሚውሉት አማራጮች የሚከተሉት ናቸው፦

| `--algorithm` | ስም | የሚያገለግልበት |
| ------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `ml-dsa` | ML-DSA-65 | በኳንተም ኮምፒውተሮች የሚሰነዘር ጥቃትን መቋቋም ላለባቸው መለያዎችና አረጋጋጮች። ቁልፎቹና ፊርማዎቹ በመጠን እጅግ ይበልጣሉ |
| `ed25519` | Ed25519 | ለደንበኛ መለያዎችና ለእያንዳንዱ ኖድ የውሂብ ማጓጓዣና የዥረት ማንነቶች |
| `secp256k1` | secp256k1 | ይህ ኤሊፕቲክ ጥምዝ ለሚያስፈልጋቸው የደንበኛ መለያዎች፣ ለምሳሌ ነባር የኪስ ቦርሳዎችን እንደገና ለመጠቀም |
| `bls_normal` | BLS-normal | ለአረጋጋጮች። ይህ የ`kagami node init` ነባሪ ምርጫ ነው |

Kagami በተጨማሪም `ml-dsa-87`፣ `aigis-sig2-sm3`፣ `bls_small` እና የGOST R 34.10-2012 ግቤት ስብስቦችን ያቀርባል። የSM2 ቁልፎችን አያመነጭም።

ቁልፍ የሚሠራው ስልተ ቀመሩን በሚፈቅድ አውታረ መረብ ላይ ብቻ ነው። ለመለያዎች የተፈቀዱት ስልተ ቀመሮች ዝርዝር በጀነሲስ ብሎክ የሚወሰን፣ በሰንሰለቱ ላይ ያለ `crypto_admission_policy_v1` የተባለ ግቤት ነው። ከማንኛውም ኖድ ያንብቡት። ምላሹ ስልተ ቀመሮቹን በ`allowed_signing` ውስጥ ይዘረዝራል፦

```bash
curl -fsS "$TORII/v1/accounts/capabilities"
```

ግንባታዎ የሚደግፋቸውን ስልተ ቀመሮች በትክክል ለማወቅ የሚከተለውን ይጠቀሙ፦

```bash
cargo run --bin kagami -- keys --help
```

## ሁልጊዜ ተመሳሳይ ሆነው የሚመነጩ የልማት ቁልፎች {#deterministic-development-keys}

ተመሳሳይ የሙከራ ውሂብ ደጋግመው ለማመንጨት በ64 የአሥራ ስድስትዮሽ ቁምፊዎች የተጻፈ ባለ32 ባይት መነሻ እሴት ያስተላልፉ። እንደ አማራጭ `0x` ቅድመ ቅጥያ መጠቀም ይቻላል፦

```bash
cargo run --bin kagami -- keys --algorithm ed25519 \
  --seed-hex 1111111111111111111111111111111111111111111111111111111111111111 \
  --out-dir ./fixture-client-key
```

መነሻ እሴቱ የግል ቁልፍ ውሂብ ነው። ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት የሚሰጡ መነሻ እሴቶችን ለአካባቢ ልማትና ለሙከራ ብቻ ይጠቀሙ። ለተጨባጭ ሥራ የሚውል ቁልፍ በሥርዓተ ክወናው የዘፈቀደ ቁጥር ማመንጫ ለመፍጠር `--seed-hex`ን ይተዉት።

## የBLS የስምምነት ቁልፎችና የቁልፍ ይዞታ ማስረጃዎች {#bls-consensus-keys-and-proofs-of-possession}

አረጋጋጮች የBLS-normal ወይም የML-DSA-65 ቁልፎችን ይጠቀማሉ፣ በአንድ አውታረ መረብ ያሉ አረጋጋጮችም በሙሉ አንድ ዓይነት ስልተ ቀመር ይጠቀማሉ። የቁልፍ ይዞታ ማስረጃ (PoP) የግል ቁልፉ በኦፕሬተሩ እጅ እንዳለ ያሳያል። የBLS-normal ቁልፍና ተጓዳኙን PoP ለማመንጨት የሚከተለውን ይጠቀሙ፦

```bash
cargo run --bin kagami -- keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

`--pop` የሚሠራው ከ`bls_normal` እና `ml-dsa` ጋር ብቻ ነው። ቁልፎች ወደሚጠበቁበት ማውጫ `pop.hex` ይጨምራል። የተፈረመ የጀነሲስ ብሎክ ድምፅ ለሚሰጥ እያንዳንዱ አረጋጋጭ ከቁልፉ ጋር የሚዛመድ PoP ይፈልጋል። በአቻ ውቅር ውስጥ `trusted_peers_pop` አረጋጋጮቹንና የየራሳቸውን PoPs ይዘረዝራል። በዚያ ዝርዝር ውስጥ የሌሉ የታመኑ አቻዎች ታዛቢዎች ናቸው። ዝርዝሩ ባዶ ከሆነ አረጋጋጮች የሉም። ኖድ ትክክለኛ ያልሆነ፣ የተደገመ ወይም ላልታመነ አቻ የቀረበ PoP ውድቅ ያደርጋል።

## በአደራ የሚጠበቁ የውጤት ፋይሎች {#custody-output}

`kagami keys` የ`--out-dir` አማራጭን ይጠይቃል፣ የግል ቁልፍ ውሂብንም ወደ መደበኛው ውጤት ፈጽሞ አይጽፍም። `public.key`፣ `private.key` እና ካለም `pop.hex` ከተፈጠረው ማውጫ ያንብቡ። እያንዳንዱ ፋይል አንድ መደበኛ እሴትና ከእሱ ቀጥሎ የአዲስ መስመር ምልክት ይይዛል። ይህም ፋይሎቹን በግልጽ ጠቅሶ ሥራውን በራስ ሰር ለማከናወን ያቀላል፦

```bash
PUBLIC_KEY=$(tr -d '\n' < ./client-key/public.key)
```

ሙሉውን የKagami እገዛ በMarkdown ቅርጽ ለማግኘት፦

```bash
cargo run --bin kagami -- advanced markdown-help
```
