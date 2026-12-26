---
translation_locale: am
translation_source: /blockchain/metadata.md
translation_source_hash: 9a257b40ec61c39183709a700f935ddd828c0fde2b375e97b126e78686058500
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# ሜታዳታ {#metadata}

ሜታዳታ ከመዝገብ አካላት ጋር የሚያያዝ፣ ትክክለኛነቱ የሚፈተሽ የቁልፍና የእሴት ጥንዶች ስብስብ ነው። ቁልፎቹ የ`Name` እሴቶች፣ እሴቶቹ ደግሞ የJSON (`Json`) ይዘቶች ናቸው።

የሚከተሉት የመዝገብ አካላት ሜታዳታ ሊይዙ ይችላሉ፦

- ጎራዎች
- መለያዎች
- የንብረት ቀሪ ሒሳቦች
- የንብረት ዓይነት መግለጫዎች
- NFT
- RWA
- ቀስቅሴዎች
- ግብይቶች

በመዝገቡ ሁኔታ ውስጥ መካተት ለሚገባቸው አነስተኛ ገላጭ ወይም መረጃ ጠቋሚ መስኮች ሜታዳታ ይጠቀሙ። ትልልቅ ይዘቶችን ከWSV ውጭ ያስቀምጡና በሃሽ ውጤት፣ በURI ወይም በSoraFS ዱካ ይጠቅሷቸው።

ከሜታዳታ፣ ከንብረቶች፣ ከNFT፣ ከRWA ወይም ከሰንሰለቱ ውጭ ካለ ማከማቻ መካከል ለመምረጥ [ሜታዳታና በመዝገቡ ላይ የማከማቻ አማራጮች](/am/guide/configure/metadata-and-store-assets.md) ይመልከቱ።

## በTaira ላይ ይሞክሩት {#try-it-on-taira}

ሜታዳታ በመደበኛ የሀብት ንባብ ክዋኔዎች ይታያል። ይህ ትእዛዝ በአሁኑ ጊዜ ሜታዳታ ያላቸውን የTaira የንብረት ዓይነት መግለጫዎች ይዘረዝራል፦

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=100' \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ለጎራዎችና ለመለያዎችም ይህንኑ አሠራር ይጠቀሙ፦

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'

curl -fsS 'https://taira.sora.org/v1/accounts?limit=20' \
  | jq '.items[] | select((.metadata // {} | length) > 0)'
```

ባዶ ውጤትም ትክክለኛ እንደሆነ ይቁጠሩት። ይህ ማለት በአሁኑ ገጽ ያሉት የTaira አካላት ሜታዳታ አልያዙም ማለት እንጂ የግንኙነት ነጥቡ አልሠራም ማለት አይደለም።

## ሜታዳታ ማዘመን {#updating-metadata}

ሜታዳታ የሚቀየረው በIroha ልዩ ትእዛዞች ነው፦

- [`SetKeyValue`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) ቁልፍ ያስገባል ወይም ይተካል
- [`RemoveKeyValue`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) ቁልፍ ያስወግዳል

ሁለቱም በጎራዎች፣ በመለያዎች፣ በንብረት ዓይነት መግለጫዎች፣ በNFT፣ በRWA እና በቀስቅሴዎች ላይ ይሠራሉ። የንብረት ቀሪ ሒሳብ የራሱ ጥንድ ትእዛዞች አሉት። እነሱም `SetAssetKeyValue` እና `RemoveAssetKeyValue` ናቸው። የግብይት ሜታዳታ የተፈረመው ግብይት አካል ስለሆነ በኋላ ሊቀየር አይችልም።

በነባሪ በአንድ ግብይት ውስጥ የሜታዳታ እሴቶችን አንዱን በሌላው ውስጥ እስከ 8 ደረጃ ጥልቀት ድረስ ማስገባት ይቻላል። ገደቡን የሚወስነው በሰንሰለቱ ላይ ያለው `max_metadata_depth` ግቤት ነው። እንደ ንብረት የማስተላለፍ ቁጥጥሮችን የሚያከማቸው ቁልፍ ያሉ አንዳንድ የመለያ ቁልፎች ለመዝገቡ ብቻ ስለተመደቡ በእነሱ ላይ የመጻፍ ጥያቄ ውድቅ ይሆናል።

ግብይቱን የሚያስገባው ኃላፊነት ያለበት መለያ በሥራ ላይ ያለው የራንታይም አረጋጋጭ የሚጠይቀው ፈቃድ ሊኖረው የግድ ነው። ነባሪዎቹን ፈቃዶች ለማወቅ [የፈቃድ ቶከኖች](/am/reference/permissions.md) ይመልከቱ።

## የJSON ግብዓት ለCLI {#json-input-for-the-cli}

`meta set` እሴቱን ከመደበኛው ግብዓት ያነባል። የሚቀበለውም በመደበኛው የJSON ቅርጽ ሲቀርብ ብቻ ነው፦

- የኦብጀክቱ ቁልፎች በፊደል ቅደም ተከተል ይቀመጣሉ
- በክፍሎቹ መካከል ክፍተት ወይም የመስመር መቀየሪያ አይኖርም
- ከእሴቱ በኋላ የመስመር መቀየሪያ አይኖርም

አለበለዚያ ትእዛዙ `Json payload is valid but not in canonical lexical form` ብሎ ይቆማል። `echo` የመስመር መቀየሪያ ስለሚጨምር በ`echo` ምትክ `printf`ን ይጠቀሙ። `jq -cSj .` አብዛኞቹን ነባር የJSON ፋይሎች ወደዚህ ቅርጽ ይቀይራል፦

```bash
jq -cSj . profile.json |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ACCOUNT" --key profile
```

ይኸው ደንብ በፈቃድ `payload` ላይም ይሠራል። በዙሪያው ያለው JSON ክፍተቶችና የመስመር መቀየሪያዎች ሊኖሩት ይችላሉ።

## ክስተቶች {#events}

ሜታዳታ ሲለወጥ የውሂብ ክስተቶች ይመነጫሉ። አጠቃላይ የክስተት ይዘቱ `MetadataChanged<Id>` ነው፦

```mermaid
classDiagram

class MetadataChanged~Id~ {
  target: Id
  key: Name
  value: Json
}

class AccountMetadataChanged
class AssetMetadataChanged
class AssetDefinitionMetadataChanged
class DomainMetadataChanged
class NftMetadataChanged
class RwaMetadataChanged
class TriggerMetadataChanged

MetadataChanged --> AccountMetadataChanged
MetadataChanged --> AssetMetadataChanged
MetadataChanged --> AssetDefinitionMetadataChanged
MetadataChanged --> DomainMetadataChanged
MetadataChanged --> NftMetadataChanged
MetadataChanged --> RwaMetadataChanged
MetadataChanged --> TriggerMetadataChanged
```

ቁልፍ ሲጨመር ወይም ሲተካ ክስተቱ `MetadataInserted`፣ ሲሰረዝ ደግሞ `MetadataRemoved` ይሆናል።

ለውህደቱ አስፈላጊ የሆነውን የአካል ዓይነት ወይም የአካል ID የሚመለከቱ የሜታዳታ ክስተቶች ብቻ እንዲደርሱዎት [የውሂብ ክስተት ማጣሪያዎች](/am/blockchain/filters.md#data-event-filters) ተጠቅመው ይመዝገቡ።

## የንባብ ጥያቄዎች {#queries}

ሜታዳታ በንባብ ጥያቄው ከተጠየቀው የመዝገብ አካል ጋር ተካትቶ ይመለሳል። ለምሳሌ [`FindAccountById`](/am/reference/queries.md#accounts-and-permissions)፣ [`FindDomainById`](/am/reference/queries.md#domains-and-peers) ወይም [`FindAssetDefinitionById`](/am/reference/queries.md#assets-nfts-and-rwas) ይጠቀሙ። ለNFT [`FindNfts`](/am/reference/queries.md#assets-nfts-and-rwas) ወይም [`FindNftsByAccountId`](/am/reference/queries.md#assets-nfts-and-rwas)፣ ለRWA ጥቅሎች ደግሞ [`FindRwas`](/am/reference/queries.md#assets-nfts-and-rwas) ይጠቀሙ። ከዚያ የዚያን አካል የሜታዳታ መስክ ያንብቡ። የNFT የንባብ ጥያቄ ምላሾች የNFT `content` ካርታን እንደ ግቤቱ ሜታዳታ ያቀርባሉ።

የሜታዳታ ቁልፎች የመዝገቡ ሁኔታ አካል ስለሆኑ ቋሚ አድርገው ያቆዩዋቸው። ስሪቱን በJSON እሴት ውስጥ በግልጽ ማስቀመጥ ከተቻለ የመተግበሪያው ስሪት በተለወጠ ቁጥር የቁልፉን ስም አይቀይሩ።
