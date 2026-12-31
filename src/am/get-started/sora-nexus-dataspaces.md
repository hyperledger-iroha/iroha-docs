---
translation_locale: am
translation_source: /get-started/sora-nexus-dataspaces.md
translation_source_hash: dcd795e6003dbe77c02aa0ff3bcf30e40d11b6d8150f6e5667c4f00cc92feed0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6
---

# በTaira እና Minamoto በመጠቀም በSORA Nexus ላይ መገንባት {#build-on-sora-3-taira-and-minamoto}

SORA Nexus በIroha 3 ላይ ይሠራል። መተግበሪያዎን መጀመሪያ በTaira ላይ ይገንቡ እና ይፈትሹ። ለዋናው አውታረ መረብ የተለዩ ቁልፎች፣ ለክፍያ የሚሆን እውነተኛ XOR እና በምርት አካባቢ የመሥራት ፈቃድ ሲኖርዎት ብቻ ተመሳሳዩን የደንበኛ ውቅር ወደ Minamoto ያዛውሩ።

ይህ መመሪያ ለሁለቱ የ SORA Nexus ይፋዊ አውታረ መረቦች የIroha ደንበኛን እንዴት ማዋቀር እንደሚቻል ያሳያል።

- የTaira የሙከራ መረብ በ`https://taira.sora.org`
- የMinamoto ዋና መረብ በ`https://minamoto.sora.org`

የሥርዓት ክፍሎች አብረው መሥራታቸውን ለመፈተሽ፣ ከሙከራ ቶከን ማከፋፈያው በተገኘ ገንዘብ የመጻፍ ክዋኔዎችን ለመሞከርና የማሰማራት ልምምድ ለማድረግ Taira ይጠቀሙ። Minamoto የሚጠቀሙት ለተጨባጭ ሥራ ዝግጁ ለሆኑ የዋናው መረብ ክዋኔዎች ብቻ ይሁን። ሁለቱም አውታረ መረቦች የአገልግሎት ክፍያ በXOR ያስከፍላሉ፦

- Taira ከይፋዊው የሙከራ ቶከን ማከፋፈያ የሚገኝ የሙከራ መረብ XOR ይጠቀማል።
- Minamoto እውነተኛ XOR ይጠቀማል። ለMinamoto የቶከን ማከፋፈያ የለም።

## የገንቢው የሥራ ቅደም ተከተል {#builder-path}

| ደረጃ | የTaira የሙከራ መረብ | የMinamoto ዋና መረብ |
| --------------------------- | ------------------------------------------------------------ | -------------------------------------------------- |
| የአውታረ መረቡን ሁኔታ ማንበብ መጀመር | ያለ ቁልፍ ለ`/status` የንባብ ጥያቄ ያቅርቡ | ያለ ቁልፍ ለ`/status` የንባብ ጥያቄ ያቅርቡ |
|የውሂብ ቦታ ይምረጡ|መተግበሪያዎ የራሱ የሚተዳደር የውሂብ ቦታ ካልፈለገ በስተቀር ይፋዊ `universal` ይጠቀሙ|ተመሳሳዩን የውሂብ ቦታ ከዋና ኔት ፈቃድ በኋላ ብቻ ይጠቀሙ|
| ለአገልግሎት ክፍያ ንብረት ማግኘት | ይፋዊውን የTaira የሙከራ ቶከን ማከፋፈያ ይጠቀሙ | ገንዘብ ካለው የMinamoto መለያ ወይም በጸደቀ የግምጃ ቤት ሂደት XOR ይቀበሉ |
| የሙከራ ክዋኔዎች | በገንዘብ አገልግሎቱ የተሞላ የሙከራ XOR ይጠቀሙ | የሙከራ መሣሪያ አይጠቀሙ፤ ክዋኔዎቹ እውነተኛ XOR ያወጣሉ |
| ወደ ተጨባጭ ሥራ ማሸጋገር | እንደገና የመሞከሪያ አመክንዮውን፣ ክትትሉንና የፈራሚ አያያዙን እንዳሉ ያቆዩ | የተለዩ ቁልፎች፣ ገንዘብና የልቀት መቆጣጠሪያዎች ይጠቀሙ |

በተግባር የሚከተሉት ሂደት ይህ ነው፦

1. ደንበኛውን ለTaira ይገንቡ፣ ክፍቱን `universal` የውሂብ ቦታ ይጠቀሙ።
2. ፈራሚ ያክሉና በTaira የሙከራ ቶከን ማከፋፈያ በኩል ገንዘብ ያስገቡለት።
3. ብልሽቶች የተለመዱና በቀላሉ የሚታዩ እስኪሆኑ ድረስ የመተግበሪያዎን አመክንዮ በTaira ላይ ይሞክሩ።
4. ለMinamoto የተለየ ፈራሚ ይፍጠሩ፣ እውነተኛ XOR ያስገቡለት፣ ተሞክረው የተረጋገጡትን እነዚያኑ ክዋኔዎች ብቻ ወደ ዋናው መረብ ያሸጋግሩ።

## በኮድ ምሳሌዎች መመሪያው ይቀጥሉ {#continue-with-the-cookbook}

አውታረ መረብ ለመምረጥ፣ ፈራሚ ለማዋቀርና ለአገልግሎት ክፍያ ገንዘብ ለማስገባት ይህን መመሪያ ይጠቀሙ። ከዚያ መተግበሪያዎ እንዲያከናውን ከሚፈልጉት ተግባር ጋር ወደሚዛመደው የኮድ ምሳሌ ይቀጥሉ፦

| ግብ | የኮድ ምሳሌ |
| --- | --- |
| Taira መፈተሽና ደንበኛ ማዋቀር | [ከTaira ጋር መገናኘት](/am/cookbook/connect-to-taira.md) |
| የመጀመሪያውን የመጻፍ ክዋኔ መላክና ውጤቱን ማረጋገጥ | [ግብይቶችን ማስገባትና ማረጋገጥ](/am/cookbook/submit-and-verify-transactions.md) |
| ንብረት መመዝገብ፣ አዲስ ዩኒቶችን መፍጠርና ማስተላለፍ | [እርስ በርስ የሚተካኩ ንብረቶች](/am/cookbook/fungible-assets.md) |
| ተጣርቶ የቀረበ የመተግበሪያ ሁኔታን ማንበብ | [የመዝገቡን ሁኔታ መጠየቅ](/am/cookbook/query-ledger-state.md) |
| ለጸደቁ ለውጦች ምላሽ መስጠት | [ክስተቶችን በዥረት መቀበል](/am/cookbook/stream-events.md) |

የኮድ ምሳሌዎች መመሪያው እያንዳንዱን የሥራ ሂደት በተግባሩ ላይ ያተኩራል። በTaira ላይ ገንዘብ ማስገባት ወይም ስለ SORA Nexus አውታረ መረብ መረጃ ማግኘት ሲያስፈልግ ወደዚህ ገጽ የሚመልስ አገናኝ ይሰጣል።

## 1. የሚያዘጋጁት ምን እንደሆነ ይረዱ {#_1-understand-what-you-are-setting-up}

በSORA Nexus ውስጥ የውሂብ ቦታ ለአንድ ተቋም ወይም መተግበሪያ ሁኔታ፣ ሥልጣን፣ አስተዳደር፣ የግላዊነት እና የመዳረሻ ፖሊሲ እንዲሁም መተግበሪያዎች የሚያገለግል አካባቢ ነው። መስመር ለአንድ የውሂብ ቦታ የግብይት ስብስቦችን ያስተላልፋል፣ ያሰራጫል እና ያረጋግጣል። የውሂብ ቦታ ካታሎጉ የውሂብ ቦታዎችን ይገልጻል። የመስመር ካታሎጉ መስመሮችን ለብቻው ይገልጻል፦ እያንዳንዱ መስመር የአንድ የውሂብ ቦታ ነው (የእሱ `LaneConfig.dataspace_id`)፣ አንድ የውሂብ ቦታም ብዙ መስመሮች ሊኖሩት ይችላል። `LaneId` እና `DataSpaceId` የተለያዩ መታወቂያዎች ናቸው። ዓለም አቀፉ ሰንሰለት መስመር `0`ን በቀጥታ በቅደም ተከተል ያስቀምጣል፤ ሌሎች ንቁ ይፋዊ መስመሮች ዓለም አቀፉ ሰንሰለት የሚያዋህዳቸውን እና በጋራ ሁኔታ ላይ የሚያስፈጽማቸውን ቅደም ተከተል ያላቸው ስብስቦች ያረጋግጣሉ። የራሱ የተፈረመ ጀነሲስ፣ ሁኔታ (State)፣ የጋራ መግባባት ኢንስታንስ እና የአካባቢ መጨረሻነት ያለው ለብቻው የተፈረመ የውሂብ ቦታ ሥር የተለየ የአፈጻጸም ወሰን ነው፤ የካታሎግ ግቤት ወይም መስመር ብቻውን እንዲህ ያለውን ሥር አይፈጥርም። [መዝገበ ቃላቱን](/am/reference/glossary.md#data-space) ይመልከቱ።

ደንበኛ `client.toml`ን በመለወጥ ብቻ አዲስ ይፋዊ የውሂብ ቦታ አይፈጥርም። የደንበኛ ማዋቀር ሁለት ነገሮችን ያደርጋል፦

1. ደንበኛው ወደ ትክክለኛው የTorii የግንኙነት ነጥብ እንዲያመራ ያደርጋል
2. የአውታረ መረቡን ID እና ፈራሚውን መለያ አስቀድሞ ይወስናል

የመለያ ID ከጎራም ሆነ ከውሂብ ቦታ ጋር አይታሰርም። በ`client.toml` ውስጥም ለሁለቱም ቅንብር የለም። የውሂብ ቦታውን የሚመርጡት በሚጠቀሙባቸው ስሞች ውስጥ ነው። ለአብዛኛዎቹ መተግበሪያዎች በይፋዊው የ`universal` የውሂብ ቦታ ይጀምሩ። የጎራ ስም ቅርጹ `domain.dataspace` ነው። ከዚህ በታች ምሳሌ ይመልከቱ፦

```text
wonderland.universal
```

ለድርጅትዎ አዲስ የውሂብ ቦታ ካስፈለገዎት የውሂብ ቦታ መግለጫ ያቅዱና ይተግብሩ። ከታች [አዲስ የውሂብ ቦታ ማዘጋጀት](#_8-provision-a-new-dataspace) የሚለውን ይመልከቱ።

## 2. ይፋዊውን የTorii የግንኙነት ነጥብ ይፈትሹ {#_2-check-the-public-torii-endpoint}

ፈራሚ ከማዋቀርዎ በፊት የሚጠቀሙበት የግንኙነት ነጥብ ምላሽ እንደሚሰጥ ያረጋግጡ።

ለTaira፦

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

ለMinamoto፦

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

ኖዱ የሚያቀርበውን የውሂብ ቦታና የመስመር እይታ ይመርምሩ:

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.teu_lane_commit[] | {lane_id, alias, dataspace_id, dataspace_alias, visibility}'
```

ለዋናው መረብ ያንኑ ትእዛዝ ከ`https://minamoto.sora.org/status` ጋር ይጠቀሙ።

## Taira MCP ለAI ወኪሎች {#taira-mcp-for-agents}

Taira ወኪሎችን ለሚያስኬዱ ፕሮግራሞች በTorii ውስጥ አብሮ የተገነባ የModel Context Protocol (MCP) ድልድይም ያቀርባል። ወኪሉ አስቀድሞ የራሱን የTorii ደንበኛ ሳይገነባ ከሚሠራው የሙከራ መረብ ማንበብ፣ በስክሪፕት ምርመራ ማካሄድ ወይም በጥብቅ ግምገማ ሥር የመጻፍ ክዋኔዎችን መለማመድ ሲያስፈልገው ድልድዩን ይጠቀሙ።

| ቅንብር | እሴት |
| --- | --- |
| የMCP የግንኙነት ነጥብ | `https://taira.sora.org/v1/mcp` |
| የአውታረ መረቡ ሥር | `https://taira.sora.org` |
| የታሰበለት አገልግሎት | ከTaira የሙከራ መረብ ማንበብና ከቶከን ማከፋፈያው በተገኘ ገንዘብ የመጻፍ ክዋኔዎችን መለማመድ |
| የፕሮቶኮል ስሪት | `2026-07-28`፣ በጥያቄዎች መካከል ሁኔታን አያስቀምጥም። የግንኙነት ነጥቡ `POST` ብቻ ይቀበላል |
| ለተጨባጭ ሥራ የሚያገለግለው አቻ | Minamoto `https://minamoto.sora.org/v1/mcp` ይጠቀማል። የልቀት ቁጥጥር ሂደትዎ መጻፍን እስኪፈቅድ ድረስ ለንባብ ብቻ የሚያገለግል የተለየ ግቤት አድርገው ያቆዩት |

ለፊርማ የሚያስፈልገውን መረጃ ከማከልዎ በፊት ድልድዩን ይፈትሹ፦

```bash
curl -fsS https://taira.sora.org/v1/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "example-client",
          "version": "1.0.0"
        }
      }
    }
  }' \
  | jq '.result | {supportedVersions, capabilities}'
```

`404` ማለት በተሰማራው ሥርዓት ላይ MCP አልነቃም ማለት ነው።

ወኪሉ በሚሠራበት ፕሮግራም ውስጥ URL-ን ለዚያ ተጠቃሚ ብቻ የሚያገለግል የMCP አገልጋይ አድርገው ያዋቅሩ። የወኪሉን የMCP ውቅር፣ የAPI ቶከኖችን፣ የተላለፉ የማንነት ማረጋገጫ ራስጌዎችን፣ የ`authority` ወይም የ`private_key` እሴቶችን በዚህ የሰነዶች ማከማቻ ወይም በመተግበሪያ ማከማቻ የምንጭ ኮድ ክለሳ ውስጥ አያካትቱ።

ለወኪሉ መመሪያ ሲጽፉ በTaira ላይ ጥሩ ውጤት የሚሰጡ ደንቦች፦

- መሣሪያዎቹን ከመጥራትዎ በፊት ዝርዝራቸውን ከMCP አገልጋይ ያግኙ። እያንዳንዱን አዲስ የሥራ ሂደት ከመጀመርዎ በፊትም ዝርዝሩን እንደገና ይጠይቁ። አገልጋዩ የመሣሪያ ለውጦችን በራሱ አይልክም።
- ከጥሬዎቹ የ`torii.*` መሣሪያዎች ይልቅ ተመርጠው የተዘጋጁትን የ`iroha.*` መሣሪያዎች ይምረጡ።
- በንባብ ብቻ ይጀምሩ። የመጻፍ ክዋኔዎችን ከመጠቆምዎ በፊት ሁኔታውን፣ መለያዎችን፣ ንብረቶችን፣ ተለዋጭ ስሞችን፣ ብሎኮችን፣ የአስተዳደሩን ሁኔታና የግብይቱን ሁኔታ ይመርምሩ።
- በሥራ ላይ ባለው የሙከራ መረብ ላይ ለውጥ ከማድረግዎ በፊት ከሰው የተሰጠ ግልጽ ትእዛዝ ይጠይቁ። የግብይት መልእክት መያዣዎች አስቀድመው ከተፈረሙ ወኪሉ ግብይቱን አስገብቶ ብቻ እንዳያቆምና ውጤቱን እንዲጠብቅ `iroha.transactions.submit_and_wait` ይጠቀሙ።
- በወኪሉ ምላሽ ውስጥ የግብይቶቹን ሃሾች፣ የመጨረሻውን ሁኔታና አገልጋዩ በማረጋገጥ ሂደት ያገኛቸውን ስህተቶች በአጭሩ ያቅርቡ።

### ከወኪሎች ጋር የሚከናወን የልማት ሥራ ሂደት {#development-workflow-with-agents}

የIroha ደንበኞችን፣ ግብይት ገንቢዎችን፣ የምርመራ ስክሪፕቶችንና የሙከራ መረብ የሥራ ማስኬጃ መመሪያዎችን ሲያዘጋጁ ወኪል ፕሮግራሞችን እንደ ረዳት ይጠቀሙ። የወኪሉን ሥልጣን ይገድቡ። ኮድ መመርመር፣ የTaira ሁኔታን ማንበብ፣ ለውጦችን መጠቆምና በራስዎ ኮምፒውተር ላይ ሙከራዎችን ማስኬድ ይችላል። አንድ ሰው ሊፈጸም የታሰበውን ያንኑ ክዋኔ እስኪያጸድቅ ድረስ ግን በሥራ ላይ ያለን አውታረ መረብ መቀየር የለበትም።

በተግባር ሊከተሉት የሚችሉት የሥራ ሂደት ይህ ነው፦

1. ወኪሉ ኮድ ከመጻፉ በፊት የሚመለከታቸውን ሰነዶች፣ የSDK ኮድ፣ የCLI ትእዛዝ ወይም የMCP መሣሪያ የውሂብ መዋቅር መግለጫ እንዲመረምር ይጠይቁት።
2. ወኪሉ መጀመሪያ እንደ ሁኔታ መፈተሽ፣ መለያ መፈለግ፣ ተለዋጭ ስም የሚያመለክተውን መለያ ለይቶ ማግኘት ወይም ቀሪ ሒሳብ ማየት ላለ በጣም አነስተኛ የደንበኛ ክዋኔ ኮድ እንዲጽፍ ያድርጉ።
3. ግብይት የሚገነባ ኮድ የሚያክሉት የንባብ ብቻ ጥሪዎች በTaira ላይ ከሠሩ በኋላ ብቻ ይሁን።
4. በሥራ ላይ ያለውን አውታረ መረብ የሚጠቀሙ ሙከራዎች በግልጽ ሲመረጡ ብቻ፣ ለምሳሌ `TAIRA_LIVE=1` ሲቀናበር፣ እንዲሄዱ ያድርጉ። በዚህ መንገድ መደበኛ የነጠላ ክፍል ሙከራ የሙከራ መረብ ገንዘብ ፈጽሞ አያወጣም፣ የአውታረ መረቡ መገኘትም አያስፈልገውም።
5. ወኪሉ ማንኛውንም ግብይት ከማስገባቱ በፊት የአውታረ መረቡን ሥር፣ ሰንሰለቱን፣ ኃላፊነት ያለበትን መለያ፣ የትእዛዞቹን ማጠቃለያ፣ የአገልግሎት ክፍያ የሚከፈልበትን ንብረትና የሚጠበቀውን የሁኔታ ለውጥ እንዲያቀርብ ያስገድዱ።
6. የመነጨውን ኮድ ወደ CI ወይም ወደ ዋናው መረብ የሥራ ሂደቶች ከማሸጋገርዎ በፊት ሚስጥሮችን እንዴት እንደሚይዝ፣ እንዴት እንደገና እንደሚሞክር፣ ክዋኔው ቢደገምም ተጨማሪ ለውጥ እንደማያመጣና ጥያቄ ውድቅ ሲሆን እንዴት እንደሚያስተናግድ ይገምግሙ።

ለልማት የሚጠቅሙ የንባብ ብቻ የMCP መሣሪያዎች የመለያ ንብረቶችን መፈለግ፣ ተለዋጭ ስም የሚያመለክተውን መለያ ለይቶ ማግኘት፣ ብሎክና ግብይት መፈለግ፣ ግብይቶችን መዘርዘርና የተከታታይ የሥራ ሂደቱን ሁኔታ መፈተሽ ያስችላሉ። ማንኛውንም የተፈረመ ይዘት ከማስገባትዎ በፊት ሁሉም በትክክል እየሠራ መሆኑን በእነዚህ መሣሪያዎች ያረጋግጡ።

```text
Use Taira MCP as a read-only inspector while developing this Iroha feature.
Inspect available iroha.* tools, verify the target account and asset state,
then update the client code. Do not submit transactions unless I explicitly
say "submit this transaction".
```

### በወኪሎች በኩል የሚከናወን የግብይት ሥራ ሂደት {#transaction-workflow-through-agents}

የMCP ድልድይ የተፈረመ የIroha ግብይት ሊያስገባ ይችላል። የተለመዱትን የግብይት መስፈርቶች ግን አያስቀርም። ለግብይቱ አሁንም ኃላፊነት ያለበት ትክክለኛ መለያ፣ ተገቢ ፈቃዶች፣ የአገልግሎት ክፍያ አፈጻጸም ምርጫ፣ የአውታረ መረብ ID እና ፊርማ ያስፈልጋሉ።

ለጥሬ የIroha ግብይቶች መጀመሪያ በSDK ወይም በCLI የግብይቱን መልእክት መያዣ ይገንቡና ይፈርሙ። ከዚያ ለወኪሉ የሚሰጡት በ`body_base64` ቅርጸት የተቀየሩትን የተፈረመው ግብይት መደበኛ ባይቶች ብቻ ይሁን። ወኪሉ መያዣውን በ`iroha.transactions.submit_and_wait` ማስገባት ወይም በ`iroha.transactions.submit` አስገብቶ በ`iroha.transactions.wait` ውጤቱን በየጊዜው መጠየቅ ይችላል።

የግል ቁልፎችን ለወኪሉ በሚሰጡት መመሪያ ውስጥ ቀድተው አይለጥፉ። ወኪሉ ግብይት መገንባት ካስፈለገው ሚስጥሮችን ፕሮግራሙ ከሚሠራበት የተጠቃሚው አካባቢ፣ ከቁልፍ ሰንሰለት፣ ከሃርድዌር ፈራሚ ወይም የስሪት ቁጥጥር ከማይከታተለው የሙከራ መረብ ውቅር ፋይል ወደሚያነብ በኮምፒውተርዎ ላይ ያለ ኮድ ይምሩት። ወኪሉ የቁልፍ መረጃን በMarkdown፣ በሙከራ ውሂብ፣ በክንውን መዛግብት ወይም በምንጭ ኮድ ክለሳዎች ውስጥ ፈጽሞ መጻፍ የለበትም።

ግብይት ከማስገባቱ በፊት ወኪሉ አጭር የግብይት ዕቅድ እንዲያዘጋጅ ያድርጉ፦

- `network`፣ የTaira የሙከራ መረብ ሥርና የአውታረ መረብ ID
- `authority`፦ የሚፈርመውና የአገልግሎት ክፍያዎችን የሚከፍለው መለያ
- `instructions`፦ የምዝገባ፣ አዲስ ዩኒቶችን የመፍጠር፣ ዩኒቶችን ከስርጭት የማስወጣት፣ የማስተላለፍ፣ የሜታዳታ፣ የፈቃድ ወይም የውል ጥሪ ትእዛዞች ማጠቃለያ
- `fee asset`፦ በTaira ላይ የአገልግሎት ክፍያው የሚቀነስበት ንብረት
- `preflight reads`፦ አስቀድመው የተከናወኑ የመለያ፣ የንብረት ቀሪ ሒሳብ፣ የፈቃድ፣ የተለዋጭ ስም ወይም የብሎክ ፍተሻዎች
- `expected result`፦ ግብይቱ ከተረጋገጠ በኋላ መታየት ያለበት ሁኔታ
- `idempotency`፦ ያው ጥያቄ እንደገና ቢሞከር ምን እንደሚሆን

ግብይቱን ካስገባ በኋላ ወኪሉ የመጨረሻውን ሁኔታ እንዲጠብቅና ከዚያም የሁኔታ ለውጡን በንባብ ጥያቄ እንዲያረጋግጥ ያድርጉ። ጠቃሚ የማጠናቀቂያ ሪፖርት የሚከተሉትን ያካትታል፦

- የግብይቱ ሃሽ
- የመጨረሻ ሁኔታ፣ `Applied`፣ `Rejected` ወይም `Expired`
- ሲገኝ የብሎኩ ወይም የመዝገብ አሳሹ ዝርዝር መረጃ
- ለማረጋገጥ የተደረጉ ንባቦች ውጤት
- ጥያቄው ውድቅ መሆኑን የሚገልጽ መልእክትና የችግሩ መንስኤ ፈቃድ፣ የአገልግሎት ክፍያ፣ የማረጋገጥ ሂደት፣ ያረጀ የሁኔታ መረጃ ወይም የግንኙነት ነጥቡ አለመገኘት የሚመስል መሆኑን የሚያሳይ መረጃ

ገደቦችን ያካተተ የመመሪያ ምሳሌ፦

```text
Prepare a Taira transaction plan, but do not submit yet. Use MCP reads to
verify the authority account, fee balance, target asset or alias, and current
transaction status if a hash already exists. Show the exact instructions and
expected post-state. Wait for my explicit "submit" message before calling
iroha.transactions.submit_and_wait.
```

የተፈረመው የመልእክት መያዣ አስቀድሞ ከተዘጋጀ፦

```text
Submit this pre-signed Taira transaction envelope with
iroha.transactions.submit_and_wait. Use the provided body_base64 only; do not
ask for private keys. Wait for a terminal status, then verify the resulting
state with read-only iroha.* tools and report the hash, status, and
verification result.
```

Taira MCP ይፋዊ የሙከራ መረብ መቆጣጠሪያ እንደሆነ ይቁጠሩ። የTaira ቁልፎች፣ የሙከራ መረብ XOR፣ የቶከን ማከፋፈያ መለያዎችና የሙከራ ፈራሚዎች ከሙከራ በኋላ ሊወገዱ የሚችሉ ናቸው። ከMinamoto ቁልፎችና ለተጨባጭ ሥራ ከሚዘጋጁ ልቀቶች የሥራ ሂደት ተለይተው መቆየት አለባቸው።

## አሁኑኑ ሊሞክሯቸው የሚችሉ ቀላል ምሳሌዎች {#toy-examples-you-can-try-now}

በሌላ መልኩ ካልተገለጸ በስተቀር እነዚህ ምሳሌዎች ለንባብ ብቻ ናቸው። ቁልፎችን ከማመንጨትዎ በፊትም ይሠራሉ፣ በሁለቱም ይፋዊ አውታረ መረቦች ላይ ያለ ስጋት ሊያስኬዷቸው ይችላሉ።

የTaira የሙከራ መረብንና የMinamoto ዋና መረብን የሥራ ሁኔታ ያነጻጽሩ፦

```bash
for network in taira minamoto; do
  root="https://$network.sora.org"
  printf '\n%s\n' "$network"
  curl -fsS "$root/status" \
    -H 'Accept: application/json' \
    | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
done
```

እያንዳንዱን የTaira መስመር ከውሂብ ቦታው እና ከታይነቱ ጋር ዘርዝሩ፦

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

የዋናውን መረብ እይታ ሲፈልጉ ያንኑ ትእዛዝ በMinamoto ላይ ያስኪዱ፦

```bash
curl -fsS https://minamoto.sora.org/status \
  -H 'Accept: application/json' \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .storage_profile, .block_height]
    | @tsv'
```

ለመቆጣጠሪያ ሰሌዳ፣ ለቦት ወይም ለማሰማራት ፍተሻ የሚያገለግል አነስተኛ የNode.js ሁኔታ መፈተሻ ይገንቡ፦

```bash
node --input-type=module <<'EOF'
const roots = {
  taira: 'https://taira.sora.org',
  minamoto: 'https://minamoto.sora.org',
};

for (const [name, root] of Object.entries(roots)) {
  const status = await fetch(`${root}/status`, {
    headers: { Accept: 'application/json' },
  }).then((res) => res.json());
  const publicLanes = status.teu_lane_commit
    .filter((lane) => lane.visibility === 'public')
    .map((lane) => `${lane.alias}@${lane.dataspace_alias}:${lane.block_height}`)
    .join(', ');

  console.log(
    `${name}: ${status.blocks} blocks, ${status.queue_size} queued, public lanes ${publicLanes}`,
  );
}
EOF
```

የመጀመሪያው ቀላል የመጻፍ ክዋኔ የ Taira የቴስትኔት ገንዘብ ድጋፍ ጥያቄ መሆን አለበት። የቴስትኔት XOR ይጠቀማል እና ፈጽሞ ወደ Minamoto መጠቆም የለበትም።

## 3. የTaira ደንበኛ ውቅር ይፍጠሩ {#_3-create-a-taira-client-config}

ፈጣኑ መንገድ የMusubi የኪስ ቦርሳ መጠቀም ነው። ቁልፍ ይፈጥራል፣ የአውታረ መረቡን ID ከTaira ያነባል፣ ለአገልግሎት ዝግጁ የሆነ የደንበኛ ውቅርም ከፕሮጀክትዎ ውጭ ያስቀምጣል፦

```bash
musubi wallet create
musubi wallet fund
musubi wallet balance
```

የተቀመጠውን ውቅር ለ`iroha` ደንበኛ ያስተላልፉ፦

```bash
TAIRA_CONFIG="$(musubi --format json wallet show | jq -r '.data.config_path')"
iroha --config "$TAIRA_CONFIG" ledger domain list --limit 5
```

በራስዎ የሚያስተዳድሩትን የውቅር ፋይል ከፈለጉ የቁልፍ ጥንድ ያመንጩ፦

```bash
kagami keys --algorithm ed25519 --out-dir ./taira-client-key
cat ./taira-client-key/public.key
```

የቁልፎቹ ማውጫ ባለበት ደረጃ `taira.client.toml`ን ይፍጠሩ፦

```toml
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"
torii_url = "https://taira.sora.org/"

[account]
profile = "taira"
public_key = "<PUBLIC_KEY>"
private_key_file = "./taira-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

| ቅንብር | ትርጉም |
| --- | --- |
| `chain` | የTaira ሰንሰለት ID |
| `network_id` | የTaira ጀነሲስ ብሎክ ሃሽ። እያንዳንዱ ፊርማ ከዚህ ሃሽ ጋር ይታሰራል |
| `[account].profile` | የTaira አድራሻ ቅርጸትን ይመርጣል። የሰንሰለቱ ID ወይም የአስተናጋጁ ስም ቅርጸቱን አይመርጥም |
| `public_key` | የ`public.key` ይዘት |

Taira ወደ መነሻ ሁኔታው ሲመለስ የአውታረ መረቡ ID ይቀየራል። ያለዎትን እሴት አውታረ መረቡ ከሚያሳየውና ኦፕሬተሩ ካስታወቀው ጋር ያመሳክሩ፦

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

ለንባብ ብቻ የሆነ ፍተሻ ያስኪዱ፦

```bash
iroha --config ./taira.client.toml ledger domain list --limit 5
```

ከመጻፍ ሙከራዎች በፊት ይፋዊ የTaira ምርመራዎችን ያስኪዱ፦

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

ግብይቶችን ከመላክዎ በፊት በቶከን ማከፋፈያው በኩል ወደ Taira መለያዎ ገንዘብ ያስገቡ። [በTaira ላይ የሙከራ መረብ XOR ማግኘት](#_4-get-testnet-xor-on-taira) የሚለውን ይመልከቱ።

ገንዘቡ ወደ መለያው ከገባ በኋላ አነስተኛ የሙከራ ግብይት ይላኩ፦

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

ትእዛዙ የአገልግሎት ክፍያውን ይገምታል፣ ግብይቱን ፈርሞ ያስገባል፣ እስኪተገበርም ይጠብቃል። Taira በጋራ የሚጠቀሙበት ይፋዊ የሙከራ መረብ ስለሆነ የግብይት ወረፋው ከሞላ ግብይቱ ሊዘገይ ወይም ውድቅ ሊሆን ይችላል። `taira doctor` ወረፋው እንደሞላ ካሳየ ችግሩ የውቅር ስህተት ነው ብለው ከመደምደምዎ በፊት ይጠብቁ። የDNS፣ የTLS እና የ`status = "fail"` የፍተሻ ውጤቶች የወረፋ ችግሮችን አያመለክቱም።

## የSORA Nexus መለያ ID ማመንጨት {#generate-a-sora-nexus-account-id}

የSORA Nexus መለያ ID መደበኛ የI105 አድራሻ ነው። የመለያውን ይፋዊ ቁልፍ የሚያስር የምስጠራ እሴት ከታለመው አውታረ መረብ ቅድመ ቅጥያ ጋር በኮድ ስለሚይዝ ቁልፉን አይገልጥም። አንድ ይፋዊ ቁልፍ በTaira እና በMinamoto ላይ የተለያዩ ID ይሰጣል። ለተጨባጭ ሥራ የሚጠቀሙበት ሰዎች ለMinamoto የተለየ የቁልፍ ጥንድ ማመንጨት ይገባቸዋል።

መለያውን የሚቆጣጠረውን የEd25519 ቁልፍ ጥንድ ያመንጩ ወይም ከማከማቻ ይጫኑ፦

```bash
kagami keys --algorithm ed25519 --out-dir ./nexus-account-key
```

ይፋዊ ቁልፉን ወደ Taira መለያ ID ይቀይሩ፦

```bash
iroha tools address convert --profile taira <PUBLIC_KEY>
```

የዋናውን መረብ ቅድመ ቅጥያ በመጠቀም የMinamoto ይፋዊ ቁልፍን ይቀይሩ፦

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

የSORA Nexus API ወይም CLI ትዕዛዝ ቀኖናዊ የመለያ ID በጠየቀበት ሁሉ የተገኘውን መለያ ID ይጠቀሙ፣ ለምሳሌ በቀሪ ሒሳብ ጥያቄዎች፣ በጥብቅ የመለያ መስኮች ወይም በተለዋጭ ስም ትስስሮች። ተዛማጁን የግል ቁልፍ በደንበኛ ውቅርዎ ያቆዩ፣ ያንኑ ክፍት አውታረ መረብም በ`[account].profile = "taira"` ወይም `[account].profile = "minamoto"` ይምረጡ።

ID ማመንጨት ብቻውን በሰንሰለቱ ላይ ገንዘብ ያለበት መለያ አይፈጥርም። በTaira ላይ የሙከራ ቶከን ማከፋፈያው መለያውን ፈጥሮ በሙከራ መረቡ ላይ ለመጻፍ ገንዘብ ሊያስገባለት ይችላል። በMinamoto ላይ ለዋናው መረብ የጸደቀ የተጠቃሚዎች ማስጀመሪያ ወይም የግምጃ ቤት ሂደት ይጠቀሙ።

### የቁልፍ ማከማቻና መጠባበቂያ ቅጂ {#key-storage-and-backup}

የመለያውን ID እና ይፋዊ ቁልፉን ለሌሎች ማጋራት ይቻላል። ተጓዳኙ የግል ቁልፍ፣ የይለፍ ሐረግ፣ መነሻ እሴትና መልሶ ለማግኘት የሚያስፈልገው መረጃ በሚስጥር መጠበቅ አለባቸው።

ለSORA Nexus መለያዎች እነዚህን አሠራሮች ይከተሉ፦

- የግል ቁልፎችን በተመሰጠረ የይለፍ ቃል አስተዳዳሪ፣ በሃርድዌር በሚጠበቅ የቁልፍ ማከማቻ ወይም ለፊርማ ብቻ በተዘጋጀ አገልግሎት ውስጥ ያስቀምጡ። ቁልፎችን በምንጭ ኮድ ክለሳ ውስጥ አያካትቱ። ለተጨባጭ ሥራ የሚያገለግሉ ቁልፎችን በሼል ትእዛዞች ታሪክ፣ በክንውን መዛግብት፣ በውይይት መልእክቶች፣ በትኬቶች ወይም ባልተመሰጠሩ መጠባበቂያ ቅጂዎች ውስጥ አይተዉ።
- ለእያንዳንዱ የሚስጥር ማከማቻ ወይም ለተጨባጭ ሥራ የሚያገለግል ፈራሚ ልዩና ከፍተኛ የዘፈቀደነት ደረጃ ያለው የይለፍ ሐረግ ይጠቀሙ። የይለፍ ሐረጎችን በይለፍ ቃል አስተዳዳሪ ውስጥ ያስቀምጡ ወይም ጥበቃቸውን ለተለያዩ ሰዎች ያከፋፍሉ። ከተመሰጠረው የግል ቁልፍ ጋር በአንድ ፋይል ወይም በአንድ የመጠባበቂያ ቅጂ ጥቅል ውስጥ አያስቀምጧቸው።
- የTaira እና የMinamoto ቁልፎችን ለያይተው ያስቀምጡ። የTaira ቁልፎችን ከሙከራ በኋላ ሊወገዱ እንደሚችሉ የሙከራ መረብ ግብዓቶች፣ የMinamoto ቁልፎችን ደግሞ በእውነተኛ ገንዘብ ላይ ሥልጣን እንደሚሰጡ ቁልፎች ይያዙ።
- የግል ቁልፉን፣ ይፋዊ ቁልፉን፣ የመለያውን ID፣ የመለያውን መገለጫ በመጠባበቂያ ቅጂ ያስቀምጡ። መለያውን መልሶ ስለማግኘት ወይም ቁልፉን ስለመጠበቅ ከተጻፉ ማስታወሻዎች መካከል ፈራሚውን ወደነበረበት ለመመለስ የሚያስፈልጉትን ሁሉ በቅጂው ያካትቱ። የግል ቁልፉ የየትኛው አውታረ መረብ እንደሆነ ካልታወቀ መልሶ በማግኘት ሂደት ውስጥ በስህተት መጠቀም ቀላል ነው።
- ለተጨባጭ ሥራ ለሚያገለግሉ ፈራሚዎች ቢያንስ አንድ የተመሰጠረ መጠባበቂያ ቅጂ ከአውታረ መረብ ውጭ፣ ሌላ አንድ የተመሰጠረ መጠባበቂያ ቅጂ ደግሞ በሌላ መልክዓ ምድራዊ አካባቢ ያስቀምጡ። በቅጂው ከመተማመንዎ በፊት ለንባብ ብቻ በሚያገለግል አነስተኛ ክዋኔ መልሶ ማግኘትን ይሞክሩ።
- የግል ቁልፉ፣ የይለፍ ሐረጉ፣ የመጠባበቂያ ቅጂው ማከማቻ ወይም ፊርማ የሚፈጸምበት አስተናጋጅ ኮምፒውተር ላልተፈቀደለት ወገን ተጋልጦ ሊሆን ይችላል ብለው ከጠረጠሩ የፈራሚውን ቁልፎች በአዲስ ይተኩ ወይም ፈራሚውን ይቀይሩ።

ለተጨማሪ ዝርዝር [የምስጠራ ቁልፎችን ማስቀመጥ](/am/guide/security/storing-cryptographic-keys.md) እና [የይለፍ ቃል ደህንነት](/am/guide/security/password-security.md) ይመልከቱ።

## 4. በTaira ላይ የሙከራ መረብ XOR ያግኙ {#_4-get-testnet-xor-on-taira}

የTaira ቶከን ማከፋፈያ የሙከራ መረብ XOR ወደ መለያዎ ይልካል። መለያው ከሌለ ይፈጥረዋል፣ የግብይቱን የአገልግሎት ክፍያዎችም ይከፍላል።

የMusubi የኪስ ቦርሳ ሲጠቀሙ አንድ ትእዛዝ ሁሉንም ይፈጽማል፦

```bash
musubi wallet fund
musubi wallet balance
```

ትእዛዙ ከተቋረጠ የሂደቱን መዝገብ ዱካ ያሳያል። ሁለተኛ ጥያቄ ሳያቀርቡ ያንኑ ጥያቄ ለመከታተል ዱካውን ለ`musubi wallet fund --resume <JOURNAL>` ያስተላልፉ።

በ`taira.client.toml` ውስጥ ላለው መለያ በቀጥታ ገንዘብ ለማስገባት እንዲህ ያድርጉ፦

1. የቶከን ማከፋፈያውን ፖሊሲ ያንብቡ።
2. የገንዘብ ማግኛ ጥያቄውን ያዘጋጁና ይፈርሙ። CLI የማከፋፈያውን የሥራ ማስረጃ እንቆቅልሽ ይፈታል።
3. ጥያቄውን ያስገቡና ውጤቱን ይጠብቁ።

```bash
curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
  -H 'Accept: application/json' \
  | tee ./taira-faucet-policy.json \
  | jq '{authority, authority_public_key, asset_definition_id, amount}'

iroha --config ./taira.client.toml --fee-payer authority \
  taira account faucet prepare \
  --issuer "$(jq -er .authority ./taira-faucet-policy.json)" \
  --issuer-public-key "$(jq -er .authority_public_key ./taira-faucet-policy.json)" \
  --asset-definition "$(jq -er .asset_definition_id ./taira-faucet-policy.json)" \
  --amount "$(jq -er .amount ./taira-faucet-policy.json)" \
  --journal ./taira-faucet-journal

iroha --config ./taira.client.toml \
  taira account faucet submit --journal ./taira-faucet-journal
```

ፖሊሲው ገንዘቡን ማን እንደሚሰጥና መጠኑ ስንት እንደሆነ ይገልጻል። ጥያቄ ከማዘጋጀትዎ በፊት የሰጪውን ማንነት የአውታረ መረቡ ኦፕሬተር ይፋ ካደረገው ጋር ያመሳክሩ። `503` ከ`account_faucet_disabled` ኮድ ጋር ከተመለሰ የተሰማራው ሥርዓት የቶከን ማከፋፈያ እንደሌለው ያሳያል።

ፖሊሲው ያልተፈረመ የማግኛ ውሂብ ነው። አውቶሜሽን እያንዳንዱን ምላሽ ከማመን ይልቅ የሚጠብቀውን ፈቃድ ያለው አካል፣ የንብረት ትርጉምና መጠን አስቀድሞ መወሰን አለበት። `prepare` ከሰጧቸው እሴቶች የሚለይ የተዘጋጀ ግብይት አይቀበልም።

የሂደቱ መዝገብ ማውጫ አዲስ መሆን አለበት። የተፈረመውን የገንዘብ ማግኛ ጥያቄ ስለሚይዝ ሂደቱ ቢቋረጥ ሁለተኛ ጥያቄ ሳያስፈልግ ከቆመበት ሊቀጥል ይችላል፦

```bash
iroha --config ./taira.client.toml \
  taira account faucet resume --journal ./taira-faucet-journal
```

ግብይቶችን ከመላክዎ በፊት ቀሪ ሒሳቡን ያረጋግጡ፦

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account <TAIRA_I105_ACCOUNT_ID>
```

ጥያቄው ከተተገበረ ግን ንብረቱ ገና ካልታየ ሁኔታን የሚቀይሩ ክዋኔዎችን ከመላክዎ በፊት ይጠብቁና ንባቡን እንደገና ይሞክሩ።

የቶከን ማከፋፈያው ይፋዊ አገልግሎት ነው። ለጥያቄዎ `502` ከተመለሰ ወይም የመጠበቂያ ጊዜው ካበቃ ቁልፎችዎን ወይም ውቅርዎን ከመቀየርዎ በፊት ይጠብቁ።

ማከፋፈያው ለTaira የሙከራ መረብ ገንዘብ ብቻ ያገለግላል። የሙከራ መረብ XOR፣ የማከፋፈያ መለያዎችን ወይም የTaira የሙከራ ፈራሚዎችን በMinamoto የሥራ ሂደቶች ውስጥ አይጠቀሙ።

## 5. የMinamoto ደንበኛ ውቅር ይፍጠሩ {#_5-create-a-minamoto-client-config}

Minamotoን ከመጠቀምዎ በፊት የዋናውን አውታረ መረብ አገልግሎት አድራሻ ከኦፕሬተሩ ጋር ያረጋግጡ፤ የTLS ምስክር ወረቀቱ ከአስተናጋጁ ስም ጋር መዛመዱንም ይፈትሹ።

ለMinamoto የተለየ የቁልፍ ጥንድ ይጠቀሙ። የTaira ቁልፎችን ለዋናው መረብ መልሰው አይጠቀሙ።

`minamoto.client.toml`ን ይፍጠሩ፦

```toml
chain = "00000000-0000-0000-0000-000000000753"
network_id = "<MINAMOTO_NETWORK_ID>"
torii_url = "https://minamoto.sora.org/"

[account]
profile = "minamoto"
public_key = "<PUBLIC_KEY>"
private_key_file = "./minamoto-client-key/private.key"

[transaction]
time_to_live_ms = 120000
status_timeout_ms = 100000
nonce = false
```

በላይኛው ደረጃ ያለው `chain` የSORA Nexus ዋና መረብ ሰንሰለት ID ነው። `[account].profile = "minamoto"` የMinamoto I105 ሰንሰለት መለያ ቁጥርን ይመርጣል። የግንኙነት ነጥቡ አስተናጋጅ ስምም ሆነ የሰንሰለቱ ID በተዘዋዋሪ አይመርጡትም።

የአውታረ መረቡን ID ከዋናው መረብ ኦፕሬተሮች በሚያምኑት የመገናኛ ዘዴ ያግኙ። የግንኙነት ነጥቡም በ`/v1/accounts/capabilities` ያሳየዋል። የግንኙነት ነጥብ የራሱን ማንነት በራሱ ማስረዳት ስለማይችል ያንን ምላሽ ለማመሳከር ብቻ ይጠቀሙበት።

የዋናውን መረብ ቅድመ ቅጥያ በመጠቀም የMinamoto ይፋዊ ቁልፍን ወደ መደበኛው የI105 መለያ ID ይቀይሩ፦

```bash
iroha tools address convert --profile minamoto <PUBLIC_KEY>
```

በዋናው መረብ የተጠቃሚዎች ማስጀመሪያ ወይም የአስተዳደር ሂደት መለያው ተዘጋጅቶ ገንዘብ እስኪገባለት ድረስ የንባብ ፍተሻዎችን ብቻ ያስኪዱ፦

```bash
iroha --config ./minamoto.client.toml ledger domain list --limit 5
```

የTaira ቶከን ማከፋፈያ ትእዛዞችን በMinamoto ላይ አያስኪዱ።

## 6. ወደ Minamoto መለያ XOR ያስገቡ {#_6-fund-a-minamoto-account-with-xor}

የMinamoto የአገልግሎት ክፍያዎች በእውነተኛ XOR ይከፈላሉ፣ Minamoto ደግሞ ይፋዊ የቶከን ማከፋፈያ የለውም። ባዋቀሩት መለያ ውስጥ ለዋናው መረብ በጸደቀ የተጠቃሚዎች ማስጀመሪያ ሂደት ወይም ከግምጃ ቤት በሚደረግ ዝውውር ገንዘብ ያስገቡ፣ ወይም ገንዘብ ካለው ነባር የMinamoto መለያ XOR ይቀበሉ።

የመጻፍ ጥያቄ ከማስገባትዎ በፊት መደበኛውን የመለያ ID እና ገንዘብ መግባቱን በንባብ ብቻ ያረጋግጡ። የMinamoto XOR እንደ እውነተኛ ገንዘብ ይያዙ። መጀመሪያ ያንኑ ክዋኔ በTaira ላይ ይለማመዱ፣ ለተጨባጭ ሥራ የተለዩ ቁልፎች ይያዙ፣ በዋናው መረብ ላይ የተፈጸመን ግብይት ወደ ቀድሞ ሁኔታው መመለስ ይቻላል ብለውም አይገምቱ።

Taira XOR የ Minamoto ክፍያዎችን አይከፍልም። የሙከራ መረብ ቀሪ ሂሳቦችና የገንዘብ ጥያቄዎች ወደ Minamoto አይተላለፉም።

## 7. በነባር የውሂብ ቦታ ውስጥ ይሥሩ {#_7-work-inside-an-existing-dataspace}

በውሂብ ቦታ ውስጥ ለሚኖሩ የመዝገብ ነገሮች ሙሉ የተገለጹ የጎራ ስሞችን ይጠቀሙ። ለምሳሌ በክፍት የውሂብ ቦታ ያለ የፕሮጀክት ጎራ ይህን መጠቀም አለበት:

```text
apps.universal
```

ጎራ በኪራይ ይገኛል። ገንዘብ ያለበት መለያ የአንድ ዓመት ኪራይና የግብይት አገልግሎት ክፍያዎችን በመክፈል ያልተያዘ ስም ማግኘት ይችላል። የMusubi የኪስ ቦርሳ ኪራዩን ገምቶ ጎራውን በአንድ ደረጃ ይመዘግባል፦

```bash
musubi wallet namespace <YOUR_NAME>.universal
```

ሳያስገቡ ለመፈረም `--prepare` ያክሉ፣ ከዚያም የታየውን የሂደት መዝገብ ዱካ ለ`--submit` ያስተላልፉ።

መጀመሪያ ዕቅዱን በፋይል መልክ ለመገምገም ጎራውን በJSON የድርጊት ዕቅድ ውስጥ ይግለጹና የ`iroha` ዕቅድ ማዘጋጃውን ይጠቀሙ። [የSNS መዝጋቢ API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) የድርጊት ዕቅዱን መስኮች ይገልጻል፦

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-apps-domain.intent.json \
  --plan-file ./taira-apps-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-apps-domain.plan.json
```

ዕቅዱን በአንድ ደቂቃ ውስጥ ይተግብሩ ወይም እንደገና ይፍጠሩት። ዕቅዱ ከአውታረ መረቡ፣ ኃላፊነት ካለበት መለያና ሲዘጋጅ መሠረት ካደረገው የመዝገብ ሁኔታ ጋር የታሰረ ስለሆነ የTaira ዕቅድ በMinamoto ላይ አይሠራም። `minamoto.client.toml` ተጠቅመው ለዋናው መረብ የተለየ ዕቅድ ያመንጩና ያጽድቁ።

የመለያ ተለዋጭ ስሞች ያንኑ የውሂብ ቦታ ድህረ ቅጥያ ይጠቀማሉ:

```text
alice@apps.universal
alice@universal
```

ቅርጸታቸው በጥብቅ የተወሰነ የመለያ መስኮች አሁንም መደበኛ የI105 መለያ ID ይጠቀማሉ። ተለዋጭ ስሞችን ሰው በቀላሉ ሊያነባቸው የሚችልና ወደ መደበኛ የመለያ ID የሚያመለክቱ ማሰሪያዎች አድርገው ይዩ።

## 8. አዲስ የውሂብ ቦታ ያቋቁሙ {#_8-provision-a-new-dataspace}

አዲስ የውሂብ ቦታ በሚያስተናግደው አውታረ መረብ ላይ ለውጥ ስለሚያመጣ የዚያ አውታረ መረብ ኦፕሬተርና የውሂብ ቦታው ባለቤት ሁለቱም ይሳተፋሉ። የውሂብ ቦታውን በአነስተኛ የTOML ፋይል ውስጥ ይገልጻሉ። የ`iroha dataspace` ትእዛዞች ደግሞ ዕቅዱን ያዘጋጃሉ፣ ይተገብራሉ፣ ይፈትሻሉ። አዲሱን የውሂብ ቦታ የሚያስኬዱት የአስተናጋጁ አውታረ መረብ አረጋጋጮች ናቸው።

አዲስ የውሂብ ቦታ በወላጅ አውታረ መረቡ ላይ ኮሚት የሚደረግ የካታሎግ ለውጥ ነው እንጂ የደንበኛ ቅንብር አይደለም። የሚደገፈው ትዕዛዝ `iroha dataspace plan|apply|status` ነው። ለግል መተግበሪያ አንድ የውሂብ ቦታን በወላጅ አውታረ መረቡ ነባር አረጋጋጮች ላይ ያስመዘግባል። ይህ አፈጻጸም ከተፈረመው የጀነሲስ ዝርዝር ጋር የሚዛመዱ አራት የአሁን NPoS አረጋጋጮች ያሉት HTTPS ወላጅ ይፈልጋል፤ በባለቤቱ የሚቀርቡ ኮሚቴዎችን፣ የSSH ወይም የጠርዝ ዝግጅትን እና የ`[monitor]` ቅንብሮችን ውድቅ ያደርጋል። የወላጁ አረጋጋጮች በአዲሱ የውሂብ ቦታ መስመር ላይ ያሉ ብሎኮችን ያረጋግጣሉ፤ ዓለም አቀፉ ሰንሰለት እነዚያን ብሎኮች በማጣቀሻ ያዋህዳል፣ ግብይቶቻቸውንም በጋራ ሁኔታ ላይ ያስፈጽማል፤ ስለዚህ የውሂብ ቦታው ለብቻው የተፈረመ የውሂብ ቦታ ሥር አይደለም። የተገደበ ታይነት የTorii ንባቦችን እና የአቻ ለአቻ ስርጭትን ያጣራል፤ ነገር ግን እያንዳንዱ የወላጅ አረጋጋጭ እና ታዛቢ የዚያን መስመር ውሂብ አሁንም ያስፈጽማል እና ያከማቻል፦ የተገደበ ማለት ሚስጥራዊ ማለት አይደለም።

ይህ የሥራ ሂደት ለተጨባጭ ሥራ በሚውሉ አውታረ መረቦች ላይ ለመጠቀም ብቁ መሆኑ አልተረጋገጠም። በሙከራ መረብ ላይ ይለማመዱት።

### ቅድመ ሁኔታዎች {#prerequisites}

| ተሳታፊ | የሚያስፈልገው |
| --- | --- |
| የአስተናጋጁ አውታረ መረብ ኦፕሬተር | በዋስትና የተያዘ ንብረት ማስረጃ የሚጠቀሙና Torii በHTTPS የሚያቀርቡ አራት አረጋጋጮች። ለእያንዳንዳቸው የ`Committee` ማንነት ማረጋገጫ መመዝገብ አለበት |
| የአስተናጋጁ አውታረ መረብ ኦፕሬተር | አውታረ መረቡንና አረጋጋጮቹን የሚለይ፣ በሚያምኑት የመገናኛ ዘዴ የተላከልዎት የእምነት መገለጫ ፋይል |
| የውሂብ ቦታው ባለቤት | ገንዘብ ያለበትና ለውሂብ ቦታ ምዝገባ የሚያስፈልገውን `CanSetParameters` ፈቃድ የያዘ መለያ |
| የውሂብ ቦታው ባለቤት | ማንነትን ማረጋገጥ ለሚጠይቁ የንባብ ጥያቄዎች አረጋጋጮቹ የሚቀበሉት የኦፕሬተር ቁልፍ። ይህ የባለቤቱ ቁልፍ አይደለም |

ትዕዛዞቹ ይፋዊ የእምነት መገለጫም ይፈልጋሉ። የአውታረ መረቡ ኦፕሬተር ለእያንዳንዱ ወላጅ አውታረ መረብ መገለጫውን በ`iroha dataspace export-profile` ከተፈረመው ጀነሲስ፣ ከጀነሲስ የሕዝብ ቁልፍ፣ ከአራቱ የአረጋጋጭ አቻ መዝገቦች እና ለብቻቸው ከተመረጡት የአውታረ መረብ መታወቂያ፣ የሰንሰለት መታወቂያ እና የመለያ አድራሻ መለያያ እሴት ያወጣል። መገለጫውን ከኦፕሬተሩ በታመነ መንገድ ያግኙ፦ የአንድ መገናኛ ነጥብ የራሱ ምላሾች የእምነት ሥሩን ሊመርጡ አይችሉም። የአረጋጋጮቹ ማንነቶች እና የግንባታ እና የውቅር አሻራዎቻቸው እስከተዛመዱ ድረስ መገለጫውን በዚያ ወላጅ ላይ ለሚደረጉ አዳዲስ ማሰማራቶች እንደገና ይጠቀሙ። የተረጋገጡ የአውታረ መረብ ንባቦች የተመረጡት አረጋጋጮች በፈቃድ ዝርዝራቸው ውስጥ ማካተት ያለባቸውን የተለየ የኦፕሬተር ምስክርነት ይፈልጋሉ፤ ከባለቤቱ ቁልፍ ለይተው ያስቀምጡት።

### የውሂብ ቦታውን መግለጽ {#describe-the-dataspace}

`dataspaces/payments.toml`ን ይፍጠሩ፦

```toml
[dataspace]
name = "payments"
network = "https://taira.sora.org"
owner_key = "~/.iroha/keys/payments-owner.key"
account_alias = "admin"
max_fee = "25000"
```

`max_fee` ለስም ኪራዮችና ለሁሉም ግብይቶች የሚከፍሉትን ጠቅላላ መጠን ይገድባል። የባለቤቱን ቁልፍ ፋይል ማንበብ የሚችሉት እርስዎ ብቻ መሆን አለብዎት። በነባሪነት የውሂብ ቦታ የግል ነው፣ ስሙም ለአንድ ዓመት ይከራያል።

### ማቀድ፣ መተግበርና መፈተሽ {#plan-apply-and-check}

```bash
iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace plan dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace apply dataspaces/payments.toml --trust /PRIVATE/network-profile.json

iroha --operator-private-key-file /PRIVATE/operator.key \
  dataspace status dataspaces/payments.toml --trust /PRIVATE/network-profile.json
```

- `plan` አረጋጋጮቹን፣ ፈቃዶችዎንና ያለዎትን ገንዘብ ይፈትሻል። ከዚያም ለግምገማ የሚቀርብ ዕቅድ ያስቀምጣል። ግብይት አይልክም።
- `apply` የውሂብ ቦታውን ይመዘግባል፣ የባለቤትነት መብቱን ይሰጣል፣ ስሙንም ይከራያል።
- `status` ውጤቱን ከአውታረ መረቡ ያነባል። ግብይት በፍጹም አያስገባም።

ትእዛዞቹ የደንበኛ ውቅር አይቀበሉም። ሁኔታቸውን በ`~/.iroha-dataspaces` ውስጥ ያስቀምጣሉ። ማውጫውን ያቆዩት። የመጠበቂያ ጊዜው ካበቃ በኋላ ያንኑ ትእዛዝ እንደገና ሲያስኪዱ ያንኑ ክዋኔ ከቆመበት ይቀጥላል።

የክዋኔው ማንነት ከአውታረ መረቡ፣ ከባለቤቱ እና ከውሂብ ቦታው ስም ይመነጫል፤ ስለዚህ እንደ Minamoto ባለ ሌላ ወላጅ ላይ ያለ የውሂብ ቦታ የራሱን ፍቺ፣ የእምነት መገለጫ እና ክዋኔ ይፈልጋል፤ የTaira ክዋኔ ወደዚያ ሊሸጋገር አይችልም። ለሙሉ የዕቅድ እና የመልሶ ማግኛ ደንቦች [የማሰማራት ውሉን](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) ይመልከቱ።

`status` የ`deployment_complete` እሴት `true` መሆኑን ሲያሳይ ክዋኔው ተጠናቋል። ከዚያም አዲሱ የውሂብ ቦታ በይፋዊው ካታሎግ ውስጥም ይታያል፦

```bash
curl -fsS https://taira.sora.org/status \
  -H 'Accept: application/json' \
  | jq '.dataspace_catalog[] | select(.alias == "payments")'
```

[የውሂብ ቦታ ማሰማሪያ ዝርዝር መግለጫው](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/source/taira_dataspace_deploy.md) የእምነት መገለጫውን፣ መልሶ የማግኘትና የማረጋገጥ ሂደቶችን በዝርዝር ያብራራል። ኦፕሬተሮች እያንዳንዱ መስመር ገላጭ ፋይሉ እንዳለውም መፈተሽ ይችላሉ፦

```bash
iroha --config ./operator.client.toml \
  --operator-private-key-file /PRIVATE/operator.key \
  app nexus lane-report --summary
```

## ተዛማጅ ገጾች {#related-pages}

- [Iroha 3 መጫን](/am/get-started/install-iroha.md)
- [Iroha 3 በCLI ማስኬድ](/am/get-started/operate-iroha-via-cli.md)
- [ለግል የውሂብ ቦታ ክፍያዎችን በስፖንሰር ይሸፍኑ](/am/get-started/private-dataspace-fee-sponsor.md)
- [የTorii የግንኙነት ነጥቦች](/am/reference/torii-endpoints.md)
- [የጀነሲስ ማጣቀሻ](/am/reference/genesis.md)
- [የSORA Nexus ቴክኒካዊ ሰነድ](/downloads/sora-nexus-whitepaper.pdf) (PDF፣ በእንግሊዝኛ)
