---
translation_locale: am
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+reviewed-first-release-source-amendment
---

# የጀነሲስ ብሎክ {#genesis}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

የጀነሲስ ብሎክ የሰንሰለቱን መነሻ ሁኔታ ይወስናል። ሊስተካከል የሚችለው ምንጭ የJSON ገላጭ ፋይል ሲሆን የIroha 3 ኖድ የሚጠቀመው ፊርማ ያለውን የNorito ፋይል ነው። የአውታረ መረቡ ID በተፈረመው ፋይል ውስጥ ያለው ብሎክ ሃሽ ነው። ስለዚህ የተለያዩ የጀነሲስ ፋይሎች ያሏቸው ሁለት አውታረ መረቦች ተመሳሳይ የሰንሰለት ID ቢጠቀሙም የተለያዩ አውታረ መረቦች ናቸው።

::: details ነባሪ የጀነሲስ ምንጭ አብነት (defaults/genesis.template.json)

<<< @/snippets/genesis.json

:::

## ፋይሎች {#files}

ዋናው የኮድ ማከማቻ በ`defaults/genesis.template.json` ያልተሟላ የምንጭ አብነት ያቀርባል። የ`.template.json` ፋይልን ትክክለኛነት ማረጋገጥ፣ መፈረም ወይም በኖድ ላይ መጠቀም አይቻልም። Kagami አውታረ መረቦችን ሲፈጥር የተሟላ ገላጭ ፋይልና የተፈረመውን ፋይል በውጤት ማውጫው ውስጥ ይጽፋል፦

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

`kagami localnet generate` እና `kagami network create` ሁለቱም የሚከተሉትን ፋይሎች ይጽፋሉ፦

| ፋይል | ይዘት | የሚያስፈልገው አካል |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | ሊስተካከል የሚችል ገላጭ ፋይል | አውታረ መረቡን የሚፈጥረው ሰው |
| `genesis.signed.nrt` | ፊርማ ያለው የጀነሲስ ብሎክ | ሁሉም ኖዶች |
| `genesis.expected_hash` | የአውታረ መረብ ID በአንድ መስመር | ሁሉም ኖዶችና ደንበኞች |
| `genesis.public_key` | የጀነሲስ ፊርማን የሚያረጋግጥ ቁልፍ | ሁሉም ኖዶች በ`[genesis]` በኩል |
| `nexus-amx-context.v1.bin` | ፊርማው የሚያካትታቸው የSORA Nexus ቅንብሮች | ሁሉም ኖዶች፣ ለመረዳት ቀላል ለሆኑ የስህተት መልእክቶች |
| `genesis.private_key` | የመፈረሚያ ቁልፍ፣ ለ`network create` በ`secrets/` ውስጥ ይገኛል | አውታረ መረቡን የፈጠረው ሰው ብቻ፣ ከመረብ ውጭ ያስቀምጡት |

በዚያ ማውጫ ውስጥ የሚፈጠረው `README.md` ለተመረጠው መገለጫ የሚያስፈልጉትን ፋይሎችና የማስጀመሪያ ትእዛዞች በትክክል ይዘረዝራል።

## የአቻ ውቅር {#peer-configuration}

አቻዎች በ`[genesis]` ክፍል ውስጥ የተፈረመውን የጀነሲስ ፋይል ይጠቁማሉ። በ`kagami network create` ለተፈጠረ አውታረ መረብ ይህ ክፍል በጋራው `network.toml` ውስጥ ይገኛል፦

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

እሴቱን በፋይሉ ውስጥ በቀጥታ ለመጻፍ `expected_hash = "hash:..."` ይጠቀሙ። የተሳሳተ የጀነሲስ ፋይል ያለው ኖድ አይነሳም።

በአውታረ መረቡ ያሉ አቻዎች በሙሉ በተፈረመው የጀነሲስ ፋይል፣ ከፋይሉ በሚጠበቀው ሃሽና በጀነሲስ ይፋዊ ቁልፍ ላይ መስማማት አለባቸው።

## የጀነሲስ ብሎክ በቋሚነት የሚወስናቸው ነገሮች {#what-genesis-fixes}

ጀነሲስ እንደ ብሎክ 1 አንድ ጊዜ ብቻ ይፈጸማል። የሚከተሉትን ይይዛል፦

- የሰንሰለቱን ID እና የስምምነት ሁነታውን፣ `permissioned` ወይም `npos`
- የመጀመሪያዎቹን አረጋጋጮች፣ እያንዳንዱ ቁልፍ በባለቤቱ እጅ እንዳለ ከሚያሳይ ማስረጃ ጋር
- በኋላ ሊቀየር የማይችለውን የብሎክ ማመንጫ የጊዜ ክፍተት
- የመጀመሪያዎቹን መለያዎች፣ ንብረቶች፣ ፈቃዶችና በሰንሰለቱ ላይ የተቀመጡ ግቤቶች
- በእያንዳንዱ ኖድ `nexus`፣ `gov` እና `oracle` ውቅር ውስጥ ላሉ የስምምነት ቅንብሮች የሚያገለግል የምስጠራ ማሰሪያ እሴት

በአረጋጋጮች ዝርዝር ውስጥ የአቻዎች ብዛት በትክክል `3f + 1` መሆንና ከ4 እስከ 31 ባለው ክልል ውስጥ መገኘት አለበት። ኖድ የራሱን ፋይል ከተፈረመው የጀነሲስ ብሎክ ጋር እንዴት እንደሚያነጻጽር ለማወቅ [ውቅርና አስተዳደር](/am/guide/configure/overview.md) ይመልከቱ።

## የጀነሲስ ብሎክን መፈረም {#signing-genesis}

ገላጭ ፋይልን በእጅ ካስተካከሉ አቻዎችን ከማስጀመርዎ በፊት ትክክለኛነቱን ያረጋግጡና ይፈርሙበት፦

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` ለባለቤቱ ብቻ ተደራሽ የሆነውን የአንድ አረጋጋጭ ኖድ ፋይል ይጠቅሳል። ፊርማው ኖዶችዎ የሚጠቀሙባቸውን ቅንብሮች እንዲያካትት ይህን አማራጭ ያስተላልፉ። ፋይሉ `extends` መጠቀም የለበትም። Kagami የተለየ ID የያዘን `genesis.expected_hash` ለመተካት ስለማይፈቅድ ወደ አዲስ ማውጫ ይጻፉ። ሦስቱንም የውጤት ፋይሎች ወደ እያንዳንዱ ኖድ ይቅዱ፣ ለደንበኞችም `genesis.expected_hash` ይስጡ። እያንዳንዱ ፊርማ የተፈጠረበትን ጊዜ ስለሚይዝ ያንኑ ገላጭ ፋይል እንደገና መፈረም አዲስ የአውታረ መረብ ID ይፈጥራል።

`GENESIS_PRIVATE_KEY_FILE` በባለቤቱ እጅ ያለ፣ የመዳረሻ ሁነቱ `0600` የሆነና አንድ አገናኝ ብቻ ያለው መደበኛ ፋይል መሆን አለበት። አንድ መደበኛ የግል ቁልፍ መልቲሃሽና በመጨረሻው ላይ የአዲስ መስመር ምልክት መያዝ አለበት። Kagami ምሳሌያዊ አገናኞችን ውድቅ ያደርጋል፣ ጥሬ የጀነሲስ የግል ቁልፍንም በትእዛዝ መስመሩ ፈጽሞ አይቀበልም።

በሁለቱም የስምምነት ሁነታዎች ገላጩ ፋይል አረጋጋጮችን ሲዘረዝር እያንዳንዱ ቁልፍ በባለቤቱ እጅ እንዳለ የሚያሳይ ማስረጃ ማካተት አለበት። `kagami localnet generate` እና `kagami network create` እነዚህን ዝርዝሮች በራሳቸው ያሟላሉ።

## የጀነሲስ ብሎክን እንደገና ማጽደቅ {#recommitting-genesis}

አቻ የጀነሲስ ብሎክን የሚያጸድቀው ማከማቻው ባዶ ሲሆን ብቻ ነው። አዲስ የጀነሲስ ብሎክ ለመሞከር አቻዎቹን ያቁሙና በአዲስ ማውጫ ውስጥ አዲስ የአካባቢ አውታረ መረብ ይፍጠሩ። የሁኔታ ውሂብ ማውጫውን ብቻ አይሰርዙ። የተፈጠረ አረጋጋጭ ቁልፉ አዲስ መሆኑን ማወጅ የሚችለው አንድ ጊዜ ብቻ ነው። ከዚያ በኋላ የታሪክ መዝገቡ ባዶ ከሆነ አይነሳም።

እየሠራ ባለ አውታረ መረብ ላይ የጀነሲስ ብሎኩን መተካት አይችሉም። የተፈረመው የጀነሲስ ብሎክ ከተለየ አውታረ መረቡም የተለየ ነው። ኖዶቹ የቀድሞውን አውታረ መረብ ብሎኮችና ግንኙነቶች ውድቅ ያደርጋሉ።
