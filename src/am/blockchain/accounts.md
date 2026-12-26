---
translation_locale: am
translation_source: /blockchain/accounts.md
translation_source_hash: 69b907f86a37311116f259ff4f3309fce4729a5e5d3e4bae8d2fac1c4ce7226c
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# መለያዎች {#accounts}

መለያ ግብይቶችን የመፈረምና የመዝገብ ሁኔታ ባለቤት የመሆን ሥልጣንና ኃላፊነት አለው። `AccountId` መደበኛ ሲሆን ጎራ አይይዝም። ከመለያው ተቆጣጣሪ የሚገኝ ሲሆን በመደበኛው የ[I105](/am/reference/i105.md) ቅርጸት ይቀመጣል። ሰው ሊያነበው የሚችለው የጎራና የውሂብ ቦታ መረጃ መለያውን ከተለዋጭ ስሞች ጋር በሚያገናኙ የተለዩ ግቤቶች ውስጥ ይቀመጣል።

## መዋቅር {#structure}

የተመዘገበ `Account` የሚከተሉትን ይይዛል፦

- `id`፦ መደበኛው `AccountId`
- `metadata`፦ ማንኛውም የመለያ ሜታዳታ
- `label`፦ እንደ አማራጭ የሚሰጥ ቋሚ ተለዋጭ ስም
- `uaid`፦ በNexus የሥራ ሂደቶች የሚያገለግል አማራጭ ሁሉን አቀፍ የመለያ ID
- `opaque_ids`፦ ከመለያው UAID ጋር የተያያዙ ዝርዝራቸው የማይታይ መታወቂያዎች

መለያ ለመፍጠር የሚያገለግለው የግብይት ይዘት `NewAccount` ነው። የተመዘገበው መለያ የሚጠቀምባቸውን የማንነት፣ የሜታዳታ፣ የስያሜ፣ የUAID እና ዝርዝሩ የማይታይ የID መስኮች እንዲሁም አማራጭ የሆነ `controller` ይይዛል።

`uaid` መደበኛውን `AccountId` ያሟላል፣ አይተካውም። የNexus አገልግሎቶች በተለያዩ የውሂብ ቦታዎች የሚያገለግል ቋሚ የተጠቃሚ ወይም የድርጅት ማጣቀሻ፣ ግላዊነትን የሚጠብቅ ምዝገባ ወይም የአገልግሎት አቅም ፍለጋ ሲያስፈልጋቸው ይጠቀሙበት። ራንታይሙ እያንዳንዱን UAID ከአንድ መለያ ጋር አንድ ለአንድ የሚያዛምድ መረጃ ጠቋሚ ይይዛል። ዝርዝራቸው የማይታይ መታወቂያዎች በUAID በኩል እንዲያያዙ ይጠይቃል፣ ከእነዚህም መካከል የተደገሙትን ወይም የሚጋጩትን ውድቅ ያደርጋል። በNexus የአገልግሎት ንብርብር ያለውን ሂደት ለማየት [FHE እና UAID](/am/blockchain/sora-nexus-services.md#fhe-and-uaid) ይመልከቱ።

## የመለያ ተቆጣጣሪዎች {#account-controllers}

ተቆጣጣሪው መለያው ለድርጊቶች ፈቃድ የሚሰጥበትን መንገድ ይወስናል። ሁለት ዓይነት ተቆጣጣሪዎች አሉ፦

| ተቆጣጣሪ | አፈራረም |
| --- | --- |
| ነጠላ ቁልፍ | ለመለያው በአንድ የቁልፍ ጥንድ ይፈረማል። ነባሪው የደንበኛ ውቅር Ed25519 ይጠቀማል። |
| ባለብዙ ፊርማ | በብዙ ቁልፎች ይፈረማል። እያንዳንዱ ቁልፍ ክብደት አለው። ለግብይት የፊርማዎቹ ክብደት ድምር የሚፈለገውን ዝቅተኛ መጠን መድረስ አለበት። |

የመለያው ID የተቆጣጣሪው የምስጠራ ማሰሪያ እሴት ነው። ይህ ቋሚ ርዝመት ያለው እሴት ቁልፉን ወይም ፖሊሲውን ይፋ ሳያደርግ ይለያል። ባለነጠላ ቁልፍ መለያ ለመጀመሪያ ጊዜ ሲፈርም አውታረ መረቡ ቁልፉን ይመዘግባል። ባለብዙ ፊርማ መለያ ሲመዘገብ ፖሊሲውን መግለጽ አለበት። [ባለብዙ ፊርማ መለያዎች](/am/cookbook/multisig.md) የሚለውን ይመልከቱ።

የደንበኛ ውቅሩ ለፊርማ ኃላፊነት ያለበትን መለያ ከአቻው ውቅር ለይቶ ያስቀምጣል፦

```toml
[account]
chain_discriminant = 753
public_key = "ed0120..."
private_key = "802620..."
```

ስለ ቁልፎች ቅርጸት [የደንበኛ ውቅር](/am/guide/configure/client-configuration.md) እና [ቁልፍ ማመንጨት](/am/guide/security/generating-cryptographic-keys.md) የሚሉትን ይመልከቱ።

መለያው የራሱን የቁጥጥር ሥርዓትም ሊቀይር ይችላል፦

- `AddSignatory`፣ `RemoveSignatory` እና `SetAccountQuorum` የባለብዙ ፊርማ ፖሊሲን ይቀይራሉ። የሚፈርምባቸው መለያው ራሱ ነው።
- `SetAccountRecoveryPolicy` ተለዋጭ ስም ላለው መለያ ጠባቂዎችን ይሰይማል። ባለቤቱ ቁልፉን ካጣ በቂ ቁጥር ያላቸው ጠባቂዎች አዲስ ቁልፍ ሊያጸድቁ ይችላሉ። ለውጡ በሥራ ላይ የሚውለው የመጠበቂያ ጊዜ ካለፈ በኋላ ነው። መለያው በዚህ ጊዜ ውስጥ ለውጡን ሊሰርዝ ይችላል።
- `SetAccountSigningKeyV1` የAPI ጥያቄዎችን የሚፈርም፣ ግብይቶችን ግን ፈጽሞ የማይፈርም ሁለተኛ ቁልፍ ይጨምራል። አውታረ መረቡ መጀመሪያ ይህን ባህሪ ማንቃት አለበት።

[የትእዛዞችን ማጣቀሻ](/am/reference/instructions.md#accounts-and-aliases) ይመልከቱ።

## በTaira ላይ ይሞክሩት {#try-it-on-taira}

ከይፋዊው የTaira የሙከራ መረብ ጥቂት መደበኛ የመለያ ID ይዘርዝሩ፦

```bash
curl -fsS 'https://taira.sora.org/v1/accounts?limit=5' \
  | jq -r '.items[] | [.id, (.primary_alias // "-")] | @tsv'
```

የመለያ ንብረቶችን ለመመርመር ከመጀመሪያው ጥሪ ውጤት የመለያ ID ይቅዱና በዱካው ውስጥ ከማስገባትዎ በፊት ወደ URL ቅርጸት ይቀይሩት። ይህ የPython ኮድ ቅንጫቢ በዝርዝሩ መጀመሪያ ላለው መለያ ይህንኑ ያደርጋል፦

```bash
python3 - <<'PY'
import json
import urllib.parse
import urllib.request

root = "https://taira.sora.org"
accounts = json.load(urllib.request.urlopen(f"{root}/v1/accounts?limit=1"))["items"]
account_id = accounts[0]["id"]
encoded = urllib.parse.quote(account_id, safe="")
assets = json.load(
    urllib.request.urlopen(f"{root}/v1/accounts/{encoded}/assets?limit=5")
)

print(json.dumps({"account_id": account_id, "assets": assets["items"]}, indent=2))
PY
```

እነዚህ ለሁሉም ክፍት የሆኑ የንባብ ክዋኔዎች ናቸው። መለያ መፍጠር ወይም ማዘመን የተፈረመ ግብይት ስለሆነ በ[ከSORA Nexus የውሂብ ቦታዎች ጋር መገናኘት](/am/get-started/sora-nexus-dataspaces.md) ውስጥ እንደተገለጸው ከሙከራ ቶከን ማከፋፈያው ገንዘብ የገባለት የTaira አካባቢ ማዘጋጀት ያስፈልጋል።

## ምዝገባና ፈቃዶች {#registration-and-permissions}

መለያዎችን ለመመዝገብና ምዝገባቸውን ለመሰረዝ አጠቃላይ የሆኑት [`Register` እና `Unregister`](/am/blockchain/instructions.md#un-register) ትእዛዞች ያገለግላሉ። በነባሪነት ማንኛውም የተመዘገበ መለያ ሌላ መለያ መመዝገብ ይችላል።

የመለያውን ምዝገባ መሰረዝ የሚችለው መለያው ራሱ ወይም ለዚያ መለያ የ`CanUnregisterAccount` ፈቃድ ያለው ሌላ መለያ ብቻ ነው። መለያ ሲሰረዝ ለክፍያ የሚውለው ቀሪ ሒሳቡም አብሮ ስለሚወገድ ለራሱ መሰረዝ የአገልግሎት ክፍያ መክፈል አይችልም። ክፍያውን የሚሸፍን ስፖንሰር ይጠቀሙ ወይም ለሌላ መለያ `CanUnregisterAccount` ይስጡና ያ መለያ ትእዛዙን እንዲልክ ያድርጉ።

አንድ መለያ ለመጀመሪያ ጊዜ ንብረት ወይም NFT ሲቀበል Iroha መለያውን ሊፈጥረውም ይችላል። ይህን የሚቆጣጠረው የሰንሰለቱ ግቤት `iroha:default_account_admission_policy` ነው፦

| ቅንብር | ትርጉም | ነባሪ |
| --- | --- | --- |
| `mode` | `ImplicitReceive` መለያዎችን የሚፈጥረው ለመጀመሪያ ጊዜ ንብረት ሲቀበሉ ነው። `ExplicitOnly` ምዝገባ ይጠይቃል። | `ImplicitReceive` |
| `max_implicit_creations_per_tx` | አንድ ግብይት በዚህ መንገድ ሊፈጥራቸው የሚችላቸው መለያዎች ከፍተኛ ቁጥር | 16 |
| `max_implicit_creations_per_block` | አንድ ብሎክ በዚህ መንገድ ሊፈጥራቸው የሚችላቸው መለያዎች ከፍተኛ ቁጥር | ገደብ የለም |
| `implicit_creation_fee` | በዚህ መንገድ ለሚፈጠር እያንዳንዱ መለያ የሚከፈል የአገልግሎት ክፍያ | የለም |
| `min_initial_amounts` | ለእያንዳንዱ የንብረት ዓይነት መግለጫ በመጀመሪያው ዝውውር መቀበል ያለበት ዝቅተኛ መጠን | የለም |
| `default_role_on_create` | አዲሱ መለያ የሚያገኘው ሚና | የለም |

መለያ ከተመዘገበ በኋላ የሚከተሉትን ማድረግ ይችላል፦

- ግብይቶችን መፈረም
- ንብረቶችንና NFT መያዝ
- የጎራዎች፣ የንብረት ዓይነት መግለጫዎች፣ የቀስቅሴዎችና የውሎች ባለቤት መሆን
- ሚናዎችንና የፈቃድ ቶከኖችን መቀበል
- ሜታዳታ ማከማቸት
- የተለዋጭ ስም፣ የቁልፍ ለውጥ፣ መልሶ የማግኘትና የNexus ማንነት አገልግሎቶች ሲነቁ በሂደቶቻቸው መሳተፍ

## የማንነት ችግሮችን መፍታት {#troubleshooting-identity-issues}

ሳይጠብቁት ግብይት ውድቅ ከሆነ የሚከተሉትን ያረጋግጡ፦

- የደንበኛው ይፋዊ ቁልፍ ለፊርማ ካገለገለው የግል ቁልፍ ጋር መዛመዱን
- መለያው መኖሩን፣ ማለትም መመዝገቡን ወይም ንብረት መቀበሉን
- ኃላፊነት ያለበት መለያ ትእዛዙ የሚጠይቃቸው ፈቃዶች እንዳሉት
- ቅርጸታቸው በጥብቅ የተወሰነ የመለያ መስኮች መደበኛውን የI105 መለያ ID መጠቀማቸውንና ሰው በቀላሉ የሚያነባቸው ስሞች የሚያመለክቷቸው መለያዎች በሥራ ላይ ባለ የተለዋጭ ስም ትስስር በኩል ተለይተው መገኘታቸውን

እነዚህንም ይመልከቱ፦

- [ፈቃዶች](/am/blockchain/permissions.md)
- [ሜታዳታ](/am/blockchain/metadata.md)
- [የደንበኛ ውቅር](/am/guide/configure/client-configuration.md)
- [የSORA Nexus የውሂብ ቦታዎች](/am/get-started/sora-nexus-dataspaces.md)
