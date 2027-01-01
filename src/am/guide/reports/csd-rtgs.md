---
translation_locale: am
translation_source: /guide/reports/csd-rtgs.md
translation_source_hash: 7442ba80e6971b0ee73cefc868f845d284f16f02d1e818250dab8c50782c409c
translation_status: machine-validated
translation_engine: gpt-6.3-astra+claude-opus-5-6
---

# በCSD እና RTGS ሒሳብ ማወራረድ {#csd-and-rtgs-settlement}

ማዕከላዊ የዋስትና ሰነዶች ማስቀመጫ (CSD) የአንድ የዋስትና ሰነድ ባለቤት ማን እንደሆነ ይመዘግባል። እያንዳንዱን ሒሳብ ሙሉ በሙሉ በቅጽበት የሚያወራርድ ሥርዓት (RTGS) ለሰነዱ የሚከፈለውን ገንዘብ ያስተላልፋል። ሁለቱ ሥርዓቶች በተለያየ ጊዜ ከሠሩ አንደኛው ወገን ለአደጋ ይጋለጣል። የዋስትና ሰነዱን አስረክቦ ገንዘቡን ላይቀበል ወይም ገንዘቡን ከፍሎ ሰነዱን ላያገኝ ይችላል።

Iroha ሁለቱንም በአንድ ደረጃ በማስተላለፍ ይህን አደጋ ያስቀራል። ዘዴው ከእስያ ልማት ባንክና ከFujitsu ጋር የCSD እና RTGS ሥርዓቶችን በማገናኘት አዋጭነቱን ለማረጋገጥ ተሞክሯል። ይህ ገጽ እንዲህ ያለ ግንኙነት በIroha 3 እንዴት እንደሚገነባ ያብራራል።

## ሁለቱን ሥርዓቶች በሞዴል መወከል {#model-the-two-systems}

| በገበያው ያለው ሚና | በመዝገቡ ላይ |
| --- | --- |
| የዋስትና ሰነድ | ባለቤቱ የሰነዶች ማስቀመጫው የሆነ የንብረት ዓይነት መግለጫ። መዝገቡ በየጊዜው ወለድም መክፈል ካለበት [ቦንድ](/am/blockchain/financial-instruments.md#bonds) ይጠቀሙ። |
| ገንዘብ | ባለቤቱ ማዕከላዊ ባንኩ ወይም ወኪሉ የሆነ የንብረት ዓይነት መግለጫ |
| ተሳታፊ | ሁለቱንም ንብረቶች የሚይዝ መለያ |
| እንደ ISIN ያለ መታወቂያ | በዋስትና ሰነዱ የንብረት ዓይነት መግለጫ ላይ የሚሰፍር ሜታዳታ |
| ማን መያዝ ወይም መላክ እንደሚችል የሚወስኑ ደንቦች | [ፈቃዶች](/am/blockchain/permissions.md) እና [የዝውውር መቆጣጠሪያዎች](/am/blockchain/financial-instruments.md#asset-transfer-controls) |

## የግዥና ሽያጭ ሒሳብ ማወራረድ {#settle-a-trade}

ክፍያ ሲፈጸም ሰነድ የማስረከብ ዘዴ (DvP) ሁለት የሒሳብ ማወራረጃ ሂደት ክፍሎች ያሉትን አንድ ትእዛዝ `DvpIsi` ይጠቀማል፦

<FlowScene name="settlement">

1. ገዢውና ሻጩ በውሉ ዝርዝር ላይ ይስማማሉ። ሁለቱም ከዚያው ዝርዝር ተመሳሳይ ሃሽ ያሰላሉ።
2. ገዢው ለዚያ ሃሽ የ`CanExecuteSettlement` ፈቃድ ይሰጣል።
3. ሻጩ የሒሳብ ማወራረጃውን ፈርሞ ያስገባል።
4. ሰነደ ሙዓለ ንዋዩና ጥሬ ገንዘቡ በአንድ ደረጃ ከአንዱ ባለቤት ወደ ሌላው ይተላለፋሉ። የሒሳብ ማወራረጃ ሂደቱ አንዱ ክፍል ካልተሳካ ሁለቱም አይተላለፉም።

</FlowScene>

በRust የተጻፈ ሙሉ ምሳሌ ለማየት [ሒሳብ ማወራረድ](/am/blockchain/financial-instruments.md#settlement) ይመልከቱ። ሻጩ ከትእዛዝ መስመሩ ሒሳብ የሚያወራርደው እንዲህ ነው፦

```bash
iroha --config ./seller.client.toml --fee-payer authority \
  app settlement dvp \
  --settlement-id "trade-2026-001\$$SELLER" \
  --delivery-asset "$SECURITY" --delivery-quantity 10 \
  --delivery-from "$SELLER" --delivery-to "$BUYER" \
  --payment-asset "$CASH" --payment-quantity 1000 \
  --payment-from "$BUYER" --payment-to "$SELLER" \
  --delivery-instrument-id "$ISIN" \
  --iso-xml-out ./settlement.sese.023.xml
```

የሒሳብ ማወራረጃው ID ማጣቀሻዎንና የባለቤቱን መለያ በ`$` ያገናኛል። በዚህ መታወቂያ ሒሳብ ማወራረድ የሚሳካው አንድ ጊዜ ብቻ ስለሆነ ጥያቄውን ደግሞ ማስገባት ሒሳቡን ሁለት ጊዜ አያወራርድም። የመጨረሻዎቹ ሁለት አማራጮች የISO 20022 መልእክቶችን ለሚጠቀሙ ሥርዓቶች የሒሳብ ማወራረጃውን ቅድመ እይታ በ`sese.023` ቅርጽ ይጽፋሉ። የመዝገቡን አሠራር አይቀይሩም።

ሁለት ምንዛሬዎችን ለመለዋወጥ ክፍያ በክፍያ የመለዋወጫ ዘዴውን (PvP) ከ`iroha app settlement pvp` ጋር ይጠቀሙ።

## ሁለቱን ሥርዓቶች ለየብቻ ማቆየት {#keep-the-two-systems-apart}

የሰነዶች ማስቀመጫና ማዕከላዊ ባንክ ብዙውን ጊዜ አንድ መዝገብ መጋራት አይችሉም። ለእያንዳንዳቸው በ SORA Nexus ላይ የራሱ ደንቦችና ቀሪ ሒሳቦች ያሉት [የውሂብ ቦታ](/am/blockchain/lanes-and-dataspaces.md) ይስጡ። ይህም ሆኖ ሁለቱንም በአንድ ጊዜ ሒሳብ ማወራረድ ይቻላል፦

- [የግል ሒሳብን በአንድ የማይከፋፈል ክዋኔ ማወራረድ](/am/get-started/atomic-private-settlement.md) በተለያዩ የግል የውሂብ ቦታዎች ያሉትን የሒሳብ ማወራረጃ ሂደት ክፍሎች ያጠናቅቃል፣ መጠኖቹንም በሚስጥር ይጠብቃል።
- [መስመሮችና የውሂብ ቦታዎች](/am/blockchain/lanes-and-dataspaces.md) አንድ ግብይት በርካታ የውሂብ ቦታዎችን በአንድ ጊዜ እንዴት ሊቀይር እንደሚችል ያብራራል።

## ነባር ሥርዓቶችን ማገናኘት {#connect-existing-systems}

Torii የ`securities-csd` መገለጫ ያለው የISO 20022 ድልድይ አለው። ድልድዩ የሚከተሉትን የዋስትና ሰነድ መልእክቶች ይቀበላል፦

| መልእክት | ዓላማ |
| --- | --- |
| `sese.023` | የሒሳብ ማወራረጃ ትእዛዝ |
| `sese.024` | የሒሳብ ማወራረጃ ሁኔታ |
| `sese.025` | ሒሳብ መወራረዱን ማረጋገጥ |
| `colr.012` | መያዣ መተካት |

ድልድዩ እያንዳንዱን መልእክት ኦፕሬተሩ ከሚያቀርበው የማጣቀሻ ውሂብ ጋር ያመሳክራል። የፋይናንስ መሣሪያው፣ ግብይቱ የሚካሄድበት ገበያና የሒሳብ ማወራረጃ መለያዎች የዚህ ውሂብ ምሳሌዎች ናቸው። መልእክቱንና ሁኔታውን ይመዘግባል፣ በራሱ ግን ከCSD ወይም RTGS መረብ ጋር አይገናኝም። ግንኙነቱን ኦፕሬተር ማስኬድ አለበት። [የISO 20022 ድልድይ](/am/reference/torii-endpoints.md#iso-20022-bridge) ይመልከቱ።

## አገልግሎት ከመጀመርዎ በፊት {#before-you-go-live}

- የሒሳብ ማወራረጃ ሂደቱ የክፍያ ክፍል ሳይሳካ ሲቀር የሚከሰተውን ይሞክሩና የዋስትና ሰነዱ አለመተላለፉን ያረጋግጡ።
- ፈቃደኝነት ሳይገለጽ ሲቀርና መጠኑ ሲቀየር የሚከሰተውን ይሞክሩ። በሁለቱም ሁኔታዎች ሒሳብ ማወራረድ መክሸፍ አለበት።
- ሁለቱንም ንብረቶች ከCSD እና ከRTGS ሥርዓቱ መዛግብት ጋር ያመሳክሩ።
- መለያን ማን ማገድ እንደሚችል ይወስኑ፣ ቁጥጥሩንም ይሞክሩ።
- [ለልቀት ዝግጁ መሆን](/am/guide/best-practices/release-readiness.md) ላይ የተገለጹትን ደረጃዎች ያጠናቅቁ።
