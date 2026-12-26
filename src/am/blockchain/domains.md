---
translation_locale: am
translation_source: /blockchain/domains.md
translation_source_hash: 0ebd1040ca40b2613236ce7796b09f40b905d7d752f571c16afbf879b526e76f
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# ጎራዎች {#domains}

ጎራዎች በ`World` ውስጥ የተመዘገቡና የየራሳቸው ስም ያላቸው የስም ክልሎች ናቸው። አንድ ጎራ በሚገኝበት የውሂብ ቦታ ተለይቶ ስለሚታወቅ መደበኛ መታወቂያው የሚከተለውን ቅርጽ ይይዛል፦

```text
domain.dataspace
```

ለምሳሌ `payments.universal` በ`universal` የውሂብ ቦታ ውስጥ ያለውን የ`payments` ጎራ ይጠቅሳል።

## መዋቅር {#structure}

የተመዘገበ `Domain` የሚከተሉትን ይይዛል፦

- `id`፦ የውሂብ ቦታውን ስም የሚያካትተው `DomainId`
- `logo`፦ ለጎራው አርማ የሚያገለግል አማራጭ የ`SoraFS` URI
- `metadata`፦ ማንኛውም የቁልፍና የእሴት ጥንዶችን የያዘ ሜታዳታ
- `owned_by`፦ የጎራው ባለቤት የሆነው መለያ፣ በተለምዶ ጎራውን የመዘገበው መለያ

ሥርዓቱ ሲነሳ ጎራ ለመፍጠር የሚያገለግለው ይዘት `NewDomain` ነው። `id`፣ አማራጩን `logo` እና የመነሻ `metadata` ይይዛል። ራንታይሙ `owned_by`ን ኃላፊነት ካለበት መለያ ይሞላል። መደበኛ ደንበኞች ይህን ይዘት በቀጥታ አያስገቡም።

## ምዝገባ {#registration}

በመደበኛው የጎራ አፈጣጠር ሂደት ተለዋጭ ስም የሚዋቀረው የሚፈለገውን ውጤት በመግለጽ ነው። በዚህም የSNS ኪራይ፣ የባለቤቱ መብቶች፣ የዋጋ ግምት መጠበቂያውና የጎራው ረድፍ በአንድ የማይነጣጠል የ`EnsureAlias` ግብይት ውስጥ ይካተታሉ። `Register::Domain` የሚሠራው በጀነሲስ ብሎክ ውስጥ ብቻ ነው፣ የ`ledger domain` ትእዛዝም `register` የሚባል ንዑስ ትእዛዝ የለውም።

በSDK ወይም በተጠቃሚዎች ማስጀመሪያ አገልግሎት ሚስጥር የማይዝ የ`AliasSetupPlanRequestV1` የድርጊት ዕቅድ ይፍጠሩ። ከዚያ CLI በወቅቱ ባለው ሁኔታ መሠረት የአፈጻጸም ዕቅድ እንዲያዘጋጅና ያንኑ ዕቅድ ሳይለውጥ እንዲያስገባ ያድርጉ፦

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./payments-domain.intent.json \
  --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./payments-domain.plan.json

iroha --config ./localnet/client.toml ledger domain list
```

የድርጊት ዕቅዱ `payments.universal`ን፣ የውሂብ ቦታውን ቁጥር፣ ባለቤቱን በመደበኛው የI105 አድራሻ፣ የሚከራይበትን ጊዜና የአሁኑን ፖሊሲና የክፍያ ግምት መጠበቂያ ይለያል። የዕቅድ ማዘጋጃው የግንኙነት ነጥብ `POST /v1/aliases/setup/plan` ነው። የሚመልሰው ዕቅድ ከአውታረ መረቡ፣ ኃላፊነት ካለበት መለያ፣ ከሁኔታውና ከጊዜ ገደቡ ጋር የታሰረ ነው። ጎራን ለማስወገድ አሁንም [`Unregister`](/am/blockchain/instructions.md#un-register) ያገለግላል።

የጎራው ባለቤት ጎራውን ማስወገድ፣ ወደ ሌላ መለያ ማስተላለፍ እንዲሁም በውስጡ የንብረት ዓይነት መግለጫዎችንና NFT መመዝገብ ይችላል። ሌሎች መለያዎች እንደ `CanUnregisterDomain` ያለ [የፈቃድ ቶከን](/am/reference/permissions.md) ያስፈልጋቸዋል። ባለቤቱ ወይም `CanModifyDomainMetadata` ያለው መለያ [`SetKeyValue` እና `RemoveKeyValue`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue) ተጠቅሞ የጎራውን ሜታዳታ ማዘመን ይችላል።

## በTaira ላይ ይሞክሩት {#try-it-on-taira}

በይፋዊው የTaira የሙከራ መረብ ላይ አሁን የሚታዩትን ጎራዎች ይዘርዝሩ፦

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=20' \
  | jq -r '.items[].id'
```

በይፋዊው የመስመሮች ካታሎግ ያሉትን ግቤቶች ከውሂብ ቦታዎቹ ተለዋጭ ስሞች ጋር ያዛምዱ፦

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

መተግበሪያው አንድ ጎራ መኖሩን መፈተሽ ሲያስፈልገው የመጀመሪያውን ትእዛዝ ይጠቀሙ። የውሂብ ቦታው ይፋዊ መሆኑን፣ መዳረሻው የተገደበ መሆኑን ወይም ከዋናው መስመር ወደኋላ መቅረቱን ለማረጋገጥ የመስመሮችን ካታሎግ ይጠቀሙ።

ጎራ ማዋቀር የአገልግሎት ክፍያ የሚጠይቅ የመጻፍ ክዋኔ ነው። በTaira ላይ ከመሞከርዎ በፊት [በTaira ላይ የሙከራ መረብ XOR ማግኘት](/am/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) በሚለው ገጽ እንደተገለጸው በቶከን ማከፋፈያው በኩል ለፈራሚው ገንዘብ ያስገቡ፦

```bash
iroha --config ./taira.client.toml \
  app alias setup plan \
  --intent-file ./taira-domain.intent.json \
  --plan-file ./taira-domain.plan.json

iroha --config ./taira.client.toml --fee-payer authority \
  app alias setup apply --plan-file ./taira-domain.plan.json
```

በሙከራ መረቡ ላይ ደጋግመው ሲያስኪዱ በእያንዳንዱ ሙከራ ላልተደገመ የጎራ ስም የድርጊት ዕቅድ ይገንቡ። የTaira ወቅታዊ ፖሊሲንና ለአገልግሎት ክፍያ ለሚውለው ንብረት የተዘጋጀውን የዋጋ ግምት መጠበቂያ ይጠቀሙ። ለአካባቢ አውታረ መረብ ወይም ለMinamoto የተዘጋጀ ዕቅድ መልሰው አይጠቀሙ።

## ከሌሎች አካላት ጋር ያለው ግንኙነት {#relationship-to-other-entities}

ጎራዎች የመዝገቡን አካላት በቡድን ያደራጃሉ፣ በጎራው ወሰን ውስጥ ላለው ውሂብም የስም ክልል ይሰጣሉ። የንብረት ዓይነት መግለጫ የአንድ ጎራ ሊሆን ይችላል፣ የNFT እና የRWA መታወቂያዎች ጎራ ይይዛሉ፣ በንባብ ጥያቄዎችም ጎራዎችን መዘርዘር ወይም በአንድ ጎራ ወሰን ውስጥ ያሉ አካላትን ማግኘት ይቻላል። የመለያ መታወቂያዎች ጎራ አይይዙም። ሆኖም መለያዎች የጎራዎች ባለቤት መሆንና የዓይነት መግለጫቸው በጎራዎች ሥር የሚገኝ ንብረቶችን መያዝ ይችላሉ።

እነዚህንም ይመልከቱ፦

- [የመዝገቡ ወቅታዊ ሁኔታ](/am/blockchain/world.md)
- [ንብረቶች](/am/blockchain/assets.md)
- [ሜታዳታ](/am/blockchain/metadata.md)
- [የስያሜ ደንቦች](/am/reference/naming.md)
