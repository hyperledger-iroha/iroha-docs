---
translation_locale: am
translation_source: /blockchain/domains.md
translation_source_hash: 6c0e5978c44bf2f61651a499dc7294d38eb513e87188c3455d46659bd89af565
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# ጎራዎች {#domains}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

ጎራዎች በ`World` ውስጥ የተመዘገቡና የየራሳቸው ስም ያላቸው የስም ክልሎች ናቸው። አንድ ጎራ በሚገኝበት የውሂብ ቦታ ተለይቶ ስለሚታወቅ መደበኛ መታወቂያው የሚከተለውን ቅርጽ ይይዛል፦

```text
domain.dataspace
```

ለምሳሌ `payments.universal` በ`universal` የውሂብ ቦታ ውስጥ ያለውን `payments` ጎራ ይሰይማል።

በአንድ የውሂብ ቦታ ውስጥ ሁለት ባንኮች የተለያዩ ጎራዎች ባለቤት ሊሆኑ ይችላሉ። ቅርንጫፎችም እንዲሁ ማድረግ ይችላሉ። የጋራ የሽልማት መርሐ ግብር ጎራውን የማስተዳደር ኃላፊነት ለአንድ መለያ ሊሰጥ ይችላል። እያንዳንዱ ተለዋጭ ስም የሚጠቁመውን መለያ ለየብቻ ይፈልጉ። የአካባቢ ስሞቹ መመሳሰላቸው ብቻ መለያዎቹ አንድ መሆናቸውን አያረጋግጥም።

```text
north.paynet    → north_bank_id
east.paynet     → east_branch_id
south.paynet    → south_bank_id
rewards.paynet  → program_id

sam@north.paynet    → AccountId A
sam@south.paynet    → AccountId B
sam@rewards.paynet  → AccountId A
```

## መዋቅር {#structure}

የተመዘገበ `Domain` የሚከተሉትን ይይዛል፦

- `id`፦ በውሂብ ቦታ የተለየው `DomainId`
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

ክፍቱን የመስመር ካታሎግ ከውሂብ ቦታ ተለዋጭ ስሞች ጋር ያዛምዱ:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq -r '.teu_lane_commit[]
    | [.lane_id, .alias, .dataspace_alias, .visibility, .block_height, .finality_lag_slots]
    | @tsv'
```

መተግበሪያ ጎራ መኖሩን ለማረጋገጥ ሲፈልግ የመጀመሪያውን ትዕዛዝ ይጠቀሙ። ከውሂብ ቦታ ጋር የተያያዙ መስመሮችን፣ የእያንዳንዱን ክፍት ወይም የተገደበ ታይነት እና ከዋናው መስመር አንጻር ያላቸውን የማመሳሰል ሁኔታ ለማየት የመስመር ካታሎጉን ይጠቀሙ።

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
