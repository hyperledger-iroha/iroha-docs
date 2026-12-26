---
translation_locale: am
translation_source: /blockchain/data-model.md
translation_source_hash: be003770b5613f83003fafc6e31fa3bb9c33538c1e01cca72c228aa49404ea48
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የውሂብ ሞዴል {#data-model}

Iroha የመዝገቡን ሁኔታ በ`World` ውስጥ ያከማቻል። ይህ ገጽ መዝገቡ የትኞቹን ነገሮች እንደሚይዝ፣ እርስ በርስ እንዴት እንደሚጠቋቆሙና ሰው ሊያነባቸው የሚችላቸው ተለዋጭ ስሞች ከትክክለኛዎቹ መታወቂያዎች ጋር እንዴት እንደሚዛመዱ ያሳያል። የመጀመሪያው ልቀት የውሂብ ሞዴል የሚከተሉትን መደበኛ ማንነቶችና አካላት ይጠቀማል፦

- የጎራ ስሞች የውሂብ ቦታውን ስም ያካትታሉ፣ ለምሳሌ `payments.universal`
- መለያዎች መደበኛና ጎራ የሌላቸው ናቸው። የመለያው ID ከመለያው ተቆጣጣሪ ይመነጫል
- የንብረት ዓይነት መግለጫዎች ስም አላቸው፣ ባለቤት የሆነ ጎራም ሊኖራቸው ይችላል። መደበኛው በጽሑፍ የሚቀርበው አድራሻቸው ግን ዝርዝሩ የማይታይ የBase58 መታወቂያ ነው
- ንብረቶች መለያዎች ለአንድ የተወሰነ የንብረት ዓይነት መግለጫ የሚይዟቸው ቀሪ ሒሳቦች ናቸው። ለመላው መዝገብ በአንድነት ወይም ለእያንዳንዱ የውሂብ ቦታ ለየብቻ ይያዛሉ
- NFT እያንዳንዳቸው አንድ ብቻ ባለቤት ያላቸውና የጎራውን ስም የሚያካትቱ ID እና የሜታዳታ ይዘት የሚይዙ የመዝገብ ግቤቶች ናቸው
- RWA ከሰንሰለቱ ውጭ ያሉ ንብረቶችን የሚወክሉና ID የሚመነጭላቸው ጥቅሎች ናቸው። የአሁኑን ባለቤት፣ መጠኑን፣ የንብረቱን ምንጭና ታሪክ፣ ሜታዳታን፣ ተይዘው የቆዩ መጠኖችን፣ በጥቅሉ ላይ የተጣሉ እገዳዎችንና የሕይወት ዑደት መቆጣጠሪያዎችን ይይዛሉ

```mermaid
classDiagram

class World
class Domain {
  id: DomainId
  logo: Option<SorafsUri>
  metadata: Metadata
  owned_by: AccountId
}
class Account {
  id: AccountId
  metadata: Metadata
  label: Option<AccountAlias>
  uaid: Option<UniversalAccountId>
  opaque_ids: Vec<OpaqueAccountId>
}
class AccountController {
  key
  multisig policy
}
class AssetDefinition {
  id: AssetDefinitionId
  name
  alias: Option<AssetDefinitionAlias>
  spec
  mintable
  total_quantity
  owning_domain: Option<DomainId>
  owned_by: AccountId
  metadata
}
class Asset {
  id: AssetId
  value: Quantity
}
class Nft {
  id: NftId
  content: Metadata
  owned_by: AccountId
}
class Rwa {
  id: RwaId
  owned_by: AccountId
  quantity
  spec
  primary_reference
  status
  metadata
  parents
  controls
  is_frozen
  held_quantity
}

World *-- Domain : registers
World *-- Account : registers
World *-- AssetDefinition : registers
World *-- Asset : stores balances
World *-- Nft : registers
World *-- Rwa : registers lots
Account --> AccountController : authorized by
Domain --> Account : owned_by
AssetDefinition --> Domain : optional owning_domain
AssetDefinition --> Account : owned_by
Asset --> AssetDefinition : definition
Asset --> Account : held by
Nft --> Domain : scoped by
Nft --> Account : owned_by
Rwa --> Account : owned_by
```

## ምሳሌ {#example}

በIroha 3 አውታረ መረብ ላይ `wonderland.universal` በ`universal` የውሂብ ቦታ ውስጥ ያለ ጎራ ነው። በዚህ ምሳሌ ያሉት መደበኛ መለያዎች የሚተዳደሩት በቁልፎቻቸው ወይም በፖሊሲዎቻቸው ሲሆን ጎራ በማይዙ የI105 መለያ ID መልክ በኮድ ይቀመጣሉ። እንደ `alice@wonderland.universal` ያሉ ለንባብ የሚመቹ ስያሜዎች ከእነዚያ ID ጋር የተያያዙ የተለዩ ተለዋጭ ስሞች ናቸው። `rose` የሚባለው የንብረት ዓይነት መግለጫ የ`wonderland.universal` ነው። መደበኛው ID የBase58 አድራሻ ነው፣ ግብይቶች የሚይዙትም ያንኑ አድራሻ ነው።

```mermaid
classDiagram

class domain_wonderland {
  id = "wonderland.universal"
}
class account_alice {
  id = "AccountId(controller=alice_key)"
  label = "alice"
}
class account_rabbit {
  id = "AccountId(controller=rabbit_key)"
  label = "rabbit"
}
class asset_rose {
  name = "rose"
  owning_domain = "wonderland.universal"
}

domain_wonderland --> account_alice : owned_by
asset_rose --> domain_wonderland : owning_domain
account_alice --> asset_rose : holds balance
account_rabbit --> asset_rose : may receive balance
```

## ተለዋጭ ስሞች {#aliases}

ተለዋጭ ስሞች ሰዎች በቀላሉ እንዲጠቀሙባቸው ከመዝገቡ መደበኛ መታወቂያዎች ጋር የሚያያዙ ስሞች ናቸው። በAPI፣ በCLI፣ በኪስ ቦርሳና በመዝገብ አሳሽ መገናኛዎች ላይ ይጠቅማሉ። ቅርጸታቸው በጥብቅ በተወሰነ የመዝገብ መስኮች ውስጥ በቋሚነት የሚቀመጡት መታወቂያዎች ግን እንደቀድሞው መደበኛ ID ናቸው።

| ዒላማ | መደበኛ ዒላማ | የተለዋጭ ስም አጻጻፍ | መሠረታዊ ሞዴል |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| የተጠቃሚ መለያ | በI105 አድራሻ ቅርጸት የተጻፈ ጎራ የሌለው `AccountId` | `name@domain.dataspace` ወይም `name@dataspace` | `AccountAlias`። ዋናው ተለዋጭ ስም `Account.label` ነው፣ ተጨማሪዎቹ በትስስር ይቀመጣሉ |
| የንብረት ዓይነት መግለጫ | መደበኛ የ`AssetDefinitionId` Base58 አድራሻ | `name#domain.dataspace` ወይም `name#dataspace` | ከንብረት ዓይነት መግለጫ ጋር የተያያዘ `AssetDefinitionAlias` |
| ውል | መደበኛ የBech32m `ContractAddress` | `name::domain.dataspace` ወይም `name::dataspace` | ከተሰማራ ውል አድራሻ ጋር የተያያዘ `ContractAlias` |
| የጎራ ስም | በ`domain.dataspace` ቅርጽ የተጻፈ `DomainId` | `domain.dataspace` | በSNS የ`domain` ስም ክልል የተመዘገበ ግቤት |
| የውሂብ ቦታ ስም | በሥራ ላይ ካለው የNexus ካታሎግ የሚገኝ ቁጥራዊ `DataSpaceId` | እንደ `universal`፣ `paynet` ወይም `zk` ያለ የውሂብ ቦታ ተለዋጭ ስም | በSNS የ`dataspace` ስም ክልል የተመዘገበ ግቤትና በሥራ ላይ ያለው የውሂብ ቦታዎች ካታሎግ |

የመለያ ተለዋጭ ስሞች ለተጠቃሚዎች የሚታዩ የመለያ ስሞች ናቸው። ተለዋጭ ስሙ በመዝገቡ ወቅታዊ ሁኔታ ጠቋሚዎችና በመለያ ቁልፍ ለውጥ መዛግብት በኩል በሥራ ላይ ያለውን የመለያ ID ስለሚጠቁም የመለያው ቁልፍ ቢቀየርም ስሙ ይቆያል። የመለያ ተለዋጭ ስም ከSORA Name Service (SNS) ለተወሰነ ጊዜ ይከራያል። የሚከተሉት ትእዛዞች ስሙን ለማስተዳደር ያገለግላሉ፦

| ትእዛዝ | አገልግሎት |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| `EnsureAlias` | በተስማሙበት ዋጋ ተለዋጭ ስም መከራየትና ከመለያ ጋር ማያያዝን በአንድ ደረጃ ማከናወን |
| `RenewAliasLease` | የኪራይ ጊዜው ከማብቃቱ በፊት ማራዘም |
| `ConfigureAliasAutoRenew` | መዝገቡ ኪራዩን በራስ-ሰር እንዲያድስ ማድረግ |
| `RebindAccountAlias` | በእጅዎ ያለ ተለዋጭ ስም ወደ ሌላ መለያ እንዲጠቁም ማድረግ |
| `CompareAndSetPrimaryAccountAlias` | የመለያው ዋና ተለዋጭ ስም አሁንም የጠበቁት እሴት ካለው ዋናውን ተለዋጭ ስም መምረጥ |

ተለዋጭ ስሞችን በ`FindAccountByAlias` ወይም በ`FindAliasesByAccountId` ያንብቡ።

የንብረት ተለዋጭ ስሞች የሚሰይሙት የንብረት ዓይነት መግለጫዎችን እንጂ የየመለያውን ቀሪ ሒሳብ አይደለም። የንብረትና የውል ተለዋጭ ስሞች ለንባብ የሚመች ስምን ከነባር መደበኛ መድረሻ ጋር በቀጥታ ያገናኛሉ። የንብረት ተለዋጭ ስሞች በ`SetAssetDefinitionAlias` ይወሰናሉ። በተለዋጭ ስሙ ውስጥ ለስም የተመደበው ክፍል ከንብረት ዓይነት መግለጫው `name` ጋር መዛመድ አለበት። የውል ተለዋጭ ስሞች በ`SetContractAlias` ይወሰናሉ። የተለዋጭ ስሙ የውሂብ ቦታ በውሉ አድራሻ ውስጥ በኮድ ከተቀመጠው የውሂብ ቦታ ጋር መዛመድ አለበት። ሁለቱም ግንኙነቶች `lease_expiry_ms` ሊይዙ ይችላሉ። የኪራይ ጊዜው ካበቃ በኋላ የ369 ሰዓት የእፎይታ ጊዜ ሲያልፍ ስሞቹ ወደ መድረሻዎቻቸው መጠቆማቸውን ያቆማሉ፣ ከመዝገቡ ወቅታዊ ሁኔታ ጠቋሚዎችም ይወገዳሉ።

ጎራዎች የተለየ የ`DomainAlias` ነገር የላቸውም። የጎራ መታወቂያ ራሱ እንደ `payments.universal` ያለ የውሂብ ቦታውን ስም የሚያካትት ስም ነው። SNS በ`domain` የስም ክልል ውስጥ የጎራ ስሞችን፣ በ`dataspace` የስም ክልል ውስጥ ደግሞ የውሂብ ቦታ ተለዋጭ ስሞችን የሊዝ ባለቤትነት ይከታተላል። አስቀድሞ የተያዘው `universal` የተባለው የውሂብ ቦታ ተለዋጭ ስም ሁልጊዜ ተገልጾ መቆየት አለበት።

## ተዛማጅ ሰነዶች {#related-docs}

| ርዕስ | ለዝርዝር መረጃ |
| -------------------------------------- | ------------------------------------------- |
| ጎራዎች | [ጎራዎች](/am/blockchain/domains.md) |
| መለያዎች | [መለያዎች](/am/blockchain/accounts.md) |
| ንብረቶች | [ንብረቶች](/am/blockchain/assets.md) |
|NFT|[NFT](/am/blockchain/nfts.md)|
| የገሃዱ ዓለም ንብረቶች | [የገሃዱ ዓለም ንብረቶች](/am/blockchain/rwas.md) |
| ሜታዳታ | [ሜታዳታ](/am/blockchain/metadata.md) |
| የምዝገባና የማስተላለፍ ትእዛዞች | [ትእዛዞች](/am/blockchain/instructions.md) |
| የራንታይም ፈቃዶች | [ፈቃዶች](/am/blockchain/permissions.md) |
| የስያሜ ደንቦች | [የስያሜ ደንቦች](/am/reference/naming.md) |
