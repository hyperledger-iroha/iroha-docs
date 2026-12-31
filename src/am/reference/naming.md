---
translation_locale: am
translation_source: /reference/naming.md
translation_source_hash: 85cec4577e63b6c2cfcf7e4fe72c7cc31905c42b9d5ba033a2353da50e7858d6
translation_status: machine-validated
translation_engine: gpt-6.3-astra+claude-opus-5-6
---

# የስያሜ ደንቦች {#naming-conventions}

ለመለያዎች፣ ለጎራዎች፣ ለንብረቶችና ለሌሎች አካላት ተመሳሳይ የስያሜ ደንቦች ይሠራሉ። ይህ ገጽ አንድ ስም ሊይዛቸው የሚችላቸውን ቁምፊዎች ይዘረዝራል። በተጨማሪም ስሞች ተጣምረው ተለዋጭ ስሞችና መታወቂያዎች እንዴት እንደሚፈጥሩ ያሳያል።

## የስያሜ ደንቦች {#rules-for-a-name}

ማንኛውም ስም የሚከተሉትን መስፈርቶች ማሟላት አለበት፦

- በUTF-8 ሲጻፍ መጠኑ ቢያንስ 1 ባይት፣ ቢበዛ 255 ባይት መሆን አለበት።
- ባዶ ቦታን የሚወክሉ ቁምፊዎችን፣ የቁጥጥር ቁምፊዎችን ወይም የጽሑፉን አቅጣጫ የሚቀይሩ ቁምፊዎችን መያዝ የለበትም።
- ለተለየ ዓላማ ከተያዙት `@`፣ `#` እና `$` ቁምፊዎች አንዱንም መያዝ የለበትም።
- ከመነሻው በተዋሐደው የUnicode ቅርጸት NFC የተጻፈ መሆን አለበት። Iroha ከ`e` ቀጥሎ ከፊደሉ ጋር የሚጣመር የአነባበብ ምልክት ከመጣ ውድቅ ያደርገዋል፣ ነጠላውን ቁምፊ `é` ግን ይቀበላል። ጽሑፉን አይቀይርልዎትም።

በስሞች ውስጥ ዐቢይና ንዑስ ፊደላት እንደተለያዩ ይቆጠራሉ።

የጎራና የውሂብ ቦታ ስያሜዎች ይበልጥ ጥብቅ ደንቦች አሏቸው። የእያንዳንዱ ስያሜ ርዝመት 1–63 ቁምፊዎች ነው። ስያሜው ንዑስ የASCII ፊደላትን፣ አሃዞችን፣ አጫጭር ሰረዞችንና የስር ሰረዞችን ብቻ ይይዛል። ዓለም አቀፍ ስምን በቅድሚያ ወደ `xn--` ቅርጹ ይቀይሩ።

## መለያያዎች {#separators}

መለያያዎች ስሞችን በማገናኘት ረዘም ያለ መታወቂያ ይፈጥራሉ፦

| መለያያ | አገልግሎት | ቅርጽ | ምሳሌ |
| --------- | ---------------------------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `.` | በውሂብ ቦታ ውስጥ ያለ ጎራ | `domain.dataspace` | `wonderland.universal` |
| `@` | የመለያ ተለዋጭ ስም | `name@dataspace` ወይም `name@domain.dataspace` | `alice@wonderland.universal` |
| `#` | የንብረት ዓይነት መግለጫ ተለዋጭ ስም | `name#dataspace` ወይም `name#domain.dataspace` | `usd#wonderland.universal` |
| `#` | በአንድ መለያ ውስጥ ያለ የአንድ ንብረት ቀሪ ሒሳብ | `definition#account`፤ ቀሪ ሒሳቡ የአንድ የውሂብ ቦታ ከሆነ `#dataspace:<id>` ይጨመራል | [ንብረቶችን](/am/blockchain/assets.md) ይመልከቱ |
| `$` | NFT | `name$domain.dataspace` | `ticket$wonderland.universal` |
| `$` | በአንድ ላይ የሚያዝ የገሃዱ ዓለም ንብረት መጠን | `hash$domain.dataspace` | [RWA](/am/blockchain/rwas.md) ይመልከቱ |
| `::` | የውል ተለዋጭ ስም | `name::dataspace` ወይም `name::domain.dataspace` | `router::dex.universal` |

ተለዋጭ ስም ወደ አንድ አካል የሚጠቁምና ለማንበብ ቀላል የሆነ መለያ ጽሑፍ ነው። ጽሑፉ ወደ ሌላ አካል እንዲጠቁም ማድረግ ይቻላል፤ መደበኛው ID ግን ሊቀየር አይችልም፦

- የመለያ ID [የI105 አድራሻ](./i105.md) ነው፤ ስም አይደለም።
- የንብረት ዓይነት መግለጫ ID የBase58 ሕብረቁምፊ ነው።

ክፍያ ወይም ፈቃድ በመደበኛው ID ላይ የተመሠረተ ከሆነ ያንን መታወቂያ ያከማቹ። ከአንድ ሰው ተለዋጭ ስም በተቀበሉ ቁጥር ስሙ የሚጠቁምበትን ነገር እንደገና ፈልገው ይለዩ።

## በTaira ላይ ይሞክሩት {#try-it-on-taira}

ይፋዊ የንብረት ተለዋጭ ስም የሚወክለውን መደበኛ የንብረት ዓይነት መግለጫ ID ያግኙ፦

```bash
curl -fsS https://taira.sora.org/v1/assets/aliases/resolve \
  -H 'content-type: application/json' \
  -d '{"alias":"usd#wonderland"}' \
  | jq '{alias, asset_definition_id, asset_name, status: .alias_binding.status}'
```

ውጤቱን ከንብረት ዓይነት መግለጫዎች ዝርዝር ጋር ያነጻጽሩ፦

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=20' \
  | jq -r '.items[] | select(.alias != null) | [.alias, .id, .name] | @tsv'
```

Taira ውስጥ ያ ተለዋጭ ስም ያለው ንብረት ከሌለ የመጀመሪያው ትእዛዝ ስህተት ይመልሳል። ከሁለተኛው ዝርዝር ተለዋጭ ስም መርጠው እንደገና ይሞክሩ።
