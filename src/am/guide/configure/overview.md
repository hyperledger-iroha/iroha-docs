---
translation_locale: am
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# ውቅርና አስተዳደር {#configuration-and-management}

የIroha ውቅር አሠራሩን የሚወስኑ ሦስት ደረጃዎች አሉት፦

- **የተፈረመ የጀነሲስ ብሎክ** የሰንሰለቱን ማንነት፣ የመጀመሪያዎቹን አረጋጋጮችና ለሁሉም አቻዎች አንድ መሆን ያለባቸውን የስምምነት ቅንብሮች በቋሚነት ይወስናል
- **የአካባቢ አቻና ደንበኛ ውቅር**፣ በTOML ፋይሎች የሚቀመጥና ሂደቱ ሲጀምር የሚነበብ
- በግብይቶች በ[`SetParameter`](/am/blockchain/instructions.md#setparameter) አማካይነት የሚለወጥ **በሰንሰለቱ ላይ ያለ ውቅር**

ለኖድ ማንነት፣ ለአድራሻዎች፣ ለክንውን ምዝገባ፣ ለማከማቻና ለደንበኛ ፊርማ ቁልፎች የአካባቢ ውቅር ይጠቀሙ። አውታረ መረቡ ሊስማማባቸው ለሚገቡና እንደገና ሲያስኬዷቸው ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ ውጤት መስጠት ላለባቸው እሴቶች በሰንሰለቱ ላይ ያለውን ውቅር ይጠቀሙ።

በተግባራዊ አገልግሎት ላይ የሥርዓቱን አሠራር መወሰን ያለባቸው እነዚህ የውቅር ደረጃዎች ናቸው። `--config` ሲያስተላልፉ `iroha3d` የውቅር እሴቶችን ከአካባቢ ተለዋዋጮች አያነብም። የደንበኛ ፕሮግራሞች ግን [በአካባቢ ተለዋዋጮች የሚተኩ ጥቂት እሴቶችን](/am/guide/configure/client-configuration.md#environment-overrides) ይቀበላሉ።

## የኖድ ፋይል ይዘት {#what-goes-in-a-node-file}

የኖድ ፋይል የሚፈልገው ከኖድ ወደ ኖድ የሚለያዩ እሴቶችን ብቻ ነው። `kagami node init` የተሟላ ፋይል ይጽፋል፦

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

- `extends` በመጀመሪያ ሌላ የTOML ፋይል ይጭናል። ቅድሚያ የሚሰጠው በአሁኑ ፋይል ውስጥ ላሉት እሴቶች ነው።
- `data_dir` የኖዱ ማውጫ ነው። የግል ቁልፎች ከ`<data_dir>/secrets/` ይነበባሉ፣ የመዝገቡ ሁኔታ ደግሞ በ`<data_dir>/state/` ሥር ይከማቻል።
- `network.toml` በሁሉም ኖዶች ላይ አንድ ዓይነት ፋይል ነው። `kagami network create` ፋይሉን ሲጽፍ የሰንሰለቱን ID፣ የአረጋጋጭ ቡድኑን የአባላት ዝርዝር፣ የጀነሲስ ቅንብሮችንና የተፈረመው የጀነሲስ ብሎክ በቋሚነት የሚወስናቸውን ቅንብሮች በሙሉ ያካትታል።

የቀሩት ቅንብሮች በሙሉ ነባሪ እሴት አላቸው። ያልታወቁ ቁልፎች ውድቅ ስለሚደረጉ በስህተት የተጻፈ የቅንብር ስም ችላ አይባልም፣ ኖዱን ያስቆመዋል።

<FlowScene name="configLayers">

1. ኖዱ የሚጀምረው በ`iroha3d` ውስጥ አብረው በተካተቱት ነባሪ እሴቶች ነው።
2. `network.toml` ለሁሉም ኖዶች የጋራ የሆኑትን እሴቶች ይጨምራል።
3. `config.toml` የዚህን ኖድ እሴቶች ይጨምራል፣ ከሁለቱም ቅድሚያ ያገኛል።
4. ኖዱ ውጤቱን ከተፈረመው የጀነሲስ ብሎክ ጋር ያነጻጽራል።
5. ከተስማሙ ኖዱ ይነሳል። ካልተስማሙ ሳይነሳ ይቀራል፣ ልዩነቱንም ይጠቅሳል።

</FlowScene>

## የጀነሲስ ብሎክ በቋሚነት የሚወስናቸው ቅንብሮች {#settings-fixed-by-genesis}

የተፈረመው የጀነሲስ ብሎክ `chain`ን እና በ`nexus`፣ `gov` እና `oracle` ክፍሎች ያሉትን የስምምነት ቅንብሮች በቋሚነት ይወስናል። የኖዱ ፋይል ከእነዚህ ለአንዱ የተለየ እሴት ከሰጠ ኖዱ አይነሳም። ብሎኮች የሚመነጩበት የጊዜ ክፍተትና የስምምነት ሁነታም የሚገኙት ከጀነሲስ ብሎክ ነው። ለሁለቱም የኖድ ቅንብር የለም።

ኖዱን ከማስነሳትዎ በፊት ፋይሉን ይፈትሹ፦

```bash
iroha3d --config node/config.toml --check-config
```

`nexus-amx-context.v1.bin` ከተፈረመው የጀነሲስ ፋይል አጠገብ ሲኖር ሪፖርቱ ልዩነት ያለበትን እያንዳንዱን የ`nexus` መስክ በስም ይጠቅሳል፣ ሁለቱንም እሴቶች ያሳያል፦

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## ቅንብሮችን መቀየር {#changing-settings}

| የሚቀየረው | የሚያደርጉት |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| አድራሻዎች፣ ማከማቻ፣ የክንውን መዝገብ አያያዝ፣ ወረፋዎች | የኖዱን ፋይል ያስተካክሉ፣ `--check-config` ያስኪዱና ያንን ኖድ እንደገና ያስነሱ |
| በሰንሰለቱ ላይ ያሉ ግቤቶች | `CanSetParameters` ካለው መለያ [`SetParameter`](/am/blockchain/instructions.md#setparameter) ያስገቡ |
| የሰንሰለት ID፣ የጀነሲስ አረጋጋጮች፣ የብሎክ ማመንጫ የጊዜ ክፍተት | አዲስ የተፈረመ የጀነሲስ ብሎክ በመጠቀም አዲስ አውታረ መረብ ይፍጠሩ |

ዋና ዋናዎቹ የውቅር መግቢያ ነጥቦች እነዚህ ናቸው፦

- [የጀነሲስ ብሎክ](/am/guide/configure/genesis.md)
- [የደንበኛ ውቅር](/am/guide/configure/client-configuration.md)
- [አውታረ መረብ ለማሰማራት የሚያስፈልጉ ቁልፎች](/am/guide/configure/keys-for-network-deployment.md)
- [የአቻዎች አስተዳደር](/am/guide/configure/peer-management.md)
- [በቀጥታ በኮምፒውተር ላይ ማስኬድ](/am/guide/advanced/running-iroha-on-bare-metal.md)
- [የአቻ ውቅር ማጣቀሻ](/am/reference/peer-config/index.md)
