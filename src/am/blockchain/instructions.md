---
translation_locale: am
translation_source: /blockchain/instructions.md
translation_source_hash: 44b94b9bc18250406873ff94c86d5f69036c0dc08efa65bf3137a5b0b8c2cde5
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-6
---

# የIroha ልዩ ትእዛዞች {#iroha-special-instructions}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

ስለ [Iroha አሠራር](/am/blockchain/iroha-explained) ስንነጋገር የIroha ልዩ ትእዛዞች (ISI) የመዝገቡን ወቅታዊ ሁኔታ እንደሚቀይሩ ጠቅሰናል። ስማርት ውሎችም ሁኔታውን የሚቀይሩት በእነዚሁ ትእዛዞች ነው። በዚህ ደረጃ በደረጃ በሚሰጥ ትምህርት ውስጥ ለየፕሮግራም ቋንቋው የተዘጋጁትን መመሪያዎች ካነበቡ `Register<Account>` እና `Mint<Quantity, Asset>` የተባሉትን ሁለት ትእዛዞች አስቀድመው አይተዋል።

ይህ ገጽ አብዛኞቹ መተግበሪያዎች የሚጠቀሙባቸውን ትእዛዞች ያብራራል። [የትእዛዞች ማጣቀሻው](/am/reference/instructions.md) ሁሉንም ትእዛዞች ይዘረዝራል፣ አውታረ መረብ በነባሪ የሚቀበላቸውንም ይጠቁማል።

| ትእዛዝ | መግለጫዎች |
| --------------------------------------------------------- | ------------------------------------------------ |
| [መመዝገብና ምዝገባን መሰረዝ](#un-register) | በብሎክ ሰንሰለቱ ላይ ለአዲስ አካል ID መስጠት። |
| [Mint/Burn](#mint-burn) | በቁጥር ለሚለኩ ንብረቶች አዲስ ዩኒቶችን መፍጠር ወይም ከስርጭት ማስወጣት፣ የቀስቅሴ ድግግሞሽን መጨመር ወይም መቀነስ። |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | የመዝገብ አካላትን ሜታዳታ ማዘመን። |
| [SetParameter](#setparameter) | በመላው ሰንሰለት ላይ የሚሠራ ግቤት ማቀናበር። |
| [Grant/Revoke](#grant-revoke) | ፈቃዶችንና ሚናዎችን መስጠት ወይም መሻር። |
| [Transfer](#transfer) | ባለቤትነትን ወይም የንብረት መጠንን ማስተላለፍ። |
| [አብሮገነብ ኤስክሮና የንብረት መቆለፊያዎች](#native-escrow-and-asset-locks) | በቁጥር የሚለኩ ንብረቶችን በፕሮቶኮሉ አደራ ሥር መቆለፍ። |
| [የፋይናንስ ትእዛዞች](#financial-instructions) | የግብይት ሒሳብ ማወራረድ፣ ቦንዶችንና የመልሶ ግዥ ስምምነቶችን ማስኬድ፣ ገደቦችን መወሰን። |
| [የግል ሒሳብን በአንድ የማይከፋፈል ክዋኔ ማወራረድ](#atomic-private-settlement) | ሚስጥራዊ ስብስቦችንና በአንድ የማይከፋፈል ክዋኔ የሚፈጸሙ ጥቅሎችን ማስተዳደር። |
| [ExecuteTrigger](#executetrigger) | ቀስቅሴዎችን ማስፈጸም። |
| [Log/Custom/Upgrade](#other-instructions) | የራንታይሙን አሠራር በክንውን መዝገብ መያዝ፣ ማስፋት ወይም ማሻሻል። |

መጀመሪያ የIroha ልዩ ትእዛዞችን ባጭሩ እንመልከት። እያንዳንዱ ትእዛዝ ለየትኞቹ ነገሮች እንደሚጠራና ለእያንዳንዱ ነገር የትኞቹ ትእዛዞች እንዳሉ እናያለን።

## ማጠቃለያ {#summary}

እያንዳንዱ ትእዛዝ ሊፈጸምባቸው የሚችሉ ነገሮች ዝርዝር አለው። ለምሳሌ የማስተላለፍ ትእዛዝ ዓይነቶች ባለቤት ሊኖራቸው ለሚችሉ የመዝገብ ነገሮችና በቁጥር ለሚለኩ ንብረቶች ያገለግላሉ። አዲስ ዩኒቶችን የመፍጠር ትእዛዝ ደግሞ በቁጥር ለሚለኩ ንብረቶችና ለቀስቅሴ ድግግሞሾች ይሠራል።

ለአንዳንድ ትእዛዞች መድረሻውን መግለጽ ያስፈልጋል። ለምሳሌ ንብረት ሲያስተላልፉ ወደ የትኛው መለያ እንደሚያስተላልፉ ሁልጊዜ መግለጽ አለብዎት። ለምዝገባ ግን የሚያስፈልግዎት መመዝገብ የሚፈልጉት ነገር ብቻ ነው።

| ትእዛዝ | ነገሮች | መድረሻ |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------- |
| [EnsureAlias](#ensurealias) | መደበኛ የጎራ፣ የውሂብ ቦታ ተለዋጭ ስምና የመለያ ተለዋጭ ስም ዝግጅት | |
| [መመዝገብና ምዝገባን መሰረዝ](#un-register) | መለያዎች፣ የንብረት ዓይነት መግለጫዎች፣ NFT፣ ሚናዎች፣ ቀስቅሴዎች፣ አቻዎች፣ ጎራን ከምዝገባ መሰረዝ | |
| [Mint/Burn](#mint-burn) | በቁጥር የሚለኩ ንብረቶች፣ የቀስቅሴ ድግግሞሾች | መለያዎች ወይም ቀስቅሴዎች |
| [SetKeyValue/RemoveKeyValue](#setkeyvalue-removekeyvalue) | [ሜታዳታ](./metadata.md) ያላቸው ነገሮች፦ ጎራዎች፣ መለያዎች፣ የንብረት ዓይነት መግለጫዎች፣ NFT፣ RWA፣ ቀስቅሴዎች | |
| [SetParameter](#setparameter) | የሰንሰለቱ ግቤቶች | |
| [Grant/Revoke](#grant-revoke) | [ሚናዎች፣ የፈቃድ ቶከኖች](/am/blockchain/permissions.md) | መለያዎች ወይም ሚናዎች |
| [Transfer](#transfer) | ጎራዎች፣ የንብረት ዓይነት መግለጫዎች፣ በቁጥር የሚለኩ ንብረቶች፣ NFT | መለያዎች |
| [አብሮገነብ ኤስክሮና የንብረት መቆለፊያዎች](#native-escrow-and-asset-locks) | በቁጥር የሚለኩ ንብረቶች ኤስክሮ፣ የንብረት መቆለፊያዎች፣ ቅድመ ሁኔታ ያላቸው ኤስክሮዎች | ገዢዎች፣ መዳረሻዎች ወይም በክርክር ውሳኔ መሠረት የሚደረግ ክፍፍል |
| [የፋይናንስ ትእዛዞች](#financial-instructions) | የሒሳብ ማወራረጃ ሂደቱ ክፍሎች፣ ቦንዶች፣ የመልሶ ግዥ ስምምነቶች፣ የንብረት ማስተላለፍ ቁጥጥሮች | መለያዎች |
| [የግል ሒሳብን በአንድ የማይከፋፈል ክዋኔ ማወራረድ](#atomic-private-settlement) | ለአንድ መስመረ ዝውውር የተወሰኑ ሚስጥራዊ ስብስቦች፣ ፖሊሲዎችን በአዲስ መተካት፣ የተጠናቀቁ ጥቅሎችና የማቋረጫ ምልክቶች | |
| [ExecuteTrigger](#executetrigger) | ቀስቅሴዎች | |
| [Log/Custom/Upgrade](#other-instructions) | የክንውን መዛግብት፣ ለየአስፈጻሚው የተዘጋጁ ይዘቶች፣ የአስፈጻሚ ማሻሻያዎች | |

ISI የሚሠሩባቸውን የመዝገብ ነገሮች መሠረት በማድረግም ትእዛዞቹን መመልከት ይቻላል፦

| ዒላማ | ትእዛዞች |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| መለያ | መለያዎችን መመዝገብ/ምዝገባ መሰረዝ፣ ንብረቶችን መቀበል፣ የመለያ ሜታዳታን ማዘመን፣ ፈቃዶችንና ሚናዎችን መስጠት/መሻር |
| ጎራ | ጎራው መዘጋጀቱን ማረጋገጥ፣ ጎራዎችን ከምዝገባ መሰረዝ፣ የጎራ ባለቤትነትን ማስተላለፍ፣ የጎራ ሜታዳታን ማዘመን |
| የንብረት ዓይነት መግለጫ | መግለጫዎችን መመዝገብ/ምዝገባ መሰረዝ፣ ባለቤትነትን ማስተላለፍ፣ ሜታዳታን ማዘመን |
| ንብረት | በቁጥር የተወሰኑ አዲስ ዩኒቶችን መፍጠር/ከስርጭት ማስወጣት፣ የተወሰነ መጠን ማስተላለፍ |
| ኤስክሮ | አብሮ በተገነባው የአደራ ጥበቃ ሥርዓት ውስጥ መዝገቦችን መክፈት፣ መቀበል፣ ክፍያ መላኩን ምልክት ማድረግ፣ መልቀቅ፣ መሰረዝ፣ ክርክር ማንሳት፣ መፍታት፣ ምስክርነት መስጠት፣ ከተያዘው መውሰድ ወይም ጊዜውን ማብቃት |
| NFT | NFT መመዝገብ/ምዝገባ መሰረዝ፣ ባለቤትነትን ማስተላለፍ፣ ሜታዳታን ማዘመን |
| RWA | ጥቅሎችን መመዝገብ፣ የተወሰነ መጠን ማስተላለፍ፣ ይዞ ማቆየት/መልቀቅ፣ ማገድ/እገዳ ማንሳት፣ መዋጀት፣ ማዋሃድ፣ ሜታዳታንና መቆጣጠሪያዎችን ማዘመን |
| ቀስቅሴ | መመዝገብ/ምዝገባ መሰረዝ፣ የቀስቅሴ ድግግሞሽን መጨመር/መቀነስ፣ ቀስቅሴውን ማስፈጸም፣ የቀስቅሴ ሜታዳታን ማዘመን |
| የመዝገቡ ወቅታዊ ሁኔታ | አቻዎችንና ሚናዎችን መመዝገብ/ምዝገባ መሰረዝ፣ ግቤቶችን ማቀናበር፣ አስፈጻሚውን ማሻሻል |

## የCLI ምሳሌዎች {#cli-examples}

በዚህ ገጽ ያሉት ምሳሌዎች የ`iroha` ሁለትዮሽ ፋይልንና የ[አካባቢ አውታረ መረብ](/am/get-started/launch-iroha.md) የደንበኛ ውቅርን ይጠቀማሉ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority <command>
```

ግብይት የሚያስገባ እያንዳንዱ ትእዛዝ `--fee-payer` ያስፈልገዋል። `authority` የሚለው እሴት የአገልግሎት ክፍያውን የሚከፍለው የሚፈርመው መለያ መሆኑን ያመለክታል። ከታች ያሉትን ቦታ ያዥዎች በአውታረ መረብዎ እሴቶች ይተኩ፦

```bash
export ALICE="<ALICE_ACCOUNT_I105>"
export BOB="<BOB_ACCOUNT_I105>"
export ASSET_DEF="<ASSET_DEFINITION_BASE58>"
export PEER_KEY="<BLS_PUBLIC_KEY_MULTIHASH>"
export PEER_POP="<PROOF_OF_POSSESSION_HEX>"
```

ምሳሌዎቹን ለሕዝብ ክፍት በሆነው የTaira የሙከራ መረብ ላይ ለማስኬድ የTaira ደንበኛ ውቅር ይጠቀሙና በቅድሚያ የሙከራ መረብ XOR ይጠይቁ። [በTaira ላይ የሙከራ መረብ XOR ማግኘት](/am/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) የሚለውን ይመልከቱ።

## EnsureAlias {#ensurealias}

`EnsureAlias` ጎራዎችንና በSora Name Service (SNS) የሚያገኟቸውን የሊዝ ውሎች ይፈጥራል። ትክክለኛውን የውሂብ ቦታ፣ ባለቤቱን፣ የሊዝ ጊዜውንና የዋጋ ግምት መጠበቂያውን በግልጽ ገልጾ ያስተሳስራል። ከዚያ የሚያስፈልገውን ሁኔታ በሙሉ በአንድ የማይከፋፈል ክዋኔ ይፈጥራል ወይም ይጠግናል። ማንነት የሚረጋገጥበትን `POST /v1/aliases/setup/plan` የግንኙነት ነጥብ ወይም ተጓዳኙን የCLI የሥራ ሂደት ይጠቀሙ፦

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./domain.intent.json \
  --plan-file ./domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./domain.plan.json
```

የፍላጎት መግለጫውም ሆነ ዕቅዱ ሚስጥራዊ መረጃ አይዙም። የመተግበሪያው ደረጃ ግን በውቅሩ በተመረጠው መለያ መደበኛ ግብይት ፈርሞ ያስገባል። ዕቅዱ ከአውታረ መረቡ፣ ኃላፊነት ካለበት መለያ፣ ከወቅታዊው ሁኔታ መነሻ ነጥብና ከጊዜ ገደቡ ጋር የተሳሰረ ነው። በሌላ አውታረ መረብ ላይ ፈጽሞ እንደገና አይጠቀሙበት።

## መመዝገብና ምዝገባን መሰረዝ {#un-register}

በብሎክ ሰንሰለቱ ላይ ለአዲስ አካል ID ለመስጠት የሚያገለግሉት የመመዝገብና ምዝገባ የመሰረዝ ትእዛዞች ናቸው።

ሊመዘገብ የሚችል ነገር ሁሉ `Registrable` እና `Identifiable` ነው። `Identifiable` የሆነ ሁሉ ግን `Registrable` አይደለም። አብዛኞቹ ነገሮች በቀጥታ ይመዘገባሉ፣ በአንዳንድ ጊዜ ግን በብሎክ ሰንሰለቱ ላይ የሚቀመጠው ቅርጻቸው እጅግ የበዛ ተጨማሪ ውሂብ ይይዛል። ለደህንነትና ለአፈጻጸም ሲባል እንደ `NewAccount` ላሉ የውሂብ መዋቅሮች ገንቢዎችን እንጠቀማለን። አቻ ለመመዝገብም የቁልፍ ባለቤትነት ማስረጃ የሚቀበል የተለየ ትእዛዝ አለ። በአጠቃላይ ሊመዘገብ የሚችል ነገር ሁሉ ከምዝገባም ሊሰረዝ ይችላል፣ ሆኖም ከዚህ ደንብ የሚለዩ ሁኔታዎች አሉ።

መለያዎችን፣ የንብረት ዓይነት መግለጫዎችን፣ NFT፣ አቻዎችን፣ ሚናዎችንና ቀስቅሴዎችን መመዝገብ ይችላሉ። ጎራ ለማዘጋጀት `EnsureAlias` ያገለግላል። ጥሬው የ`Register::Domain` ይዘት ለጀነሲስ ብሎክና ለመነሻ ዝግጅት ብቻ የተያዘ ነው። አቻ ለመመዝገብ የአቻውን ቁልፍ የባለቤትነት ማስረጃ የያዘው `RegisterPeerWithPop` ያገለግላል። በአካላት ስሞች ላይ የተጣሉትን ገደቦች ለማወቅ [የስያሜ ደንቦች](/am/reference/naming.md) ይመልከቱ።

የRWA ጥቅሎች ለዚሁ በተዘጋጀው `RegisterRwa` ትእዛዝ ይፈጠራሉ። `UnregisterRwa` የሚባል ትእዛዝ የለም። የተወከለውን መጠን ከስርጭት ለማስወጣት `RedeemRwa`ን ይጠቀሙ። ነባሪው አስፈጻሚ የRWA ትእዛዞችን ውድቅ ስለሚያደርግ አውታረ መረቡ የሚቀበላቸውን አስፈጻሚ መጫን አለበት። [የገሃዱ ዓለም ንብረቶችን](/am/blockchain/rwas.md) ይመልከቱ።

::: info

ማንኛውም የተመዘገበ መለያ ሌላ መለያ መመዝገብ ይችላል። Iroha መለያው ለመጀመሪያ ጊዜ ንብረት ሲቀበልም ሊፈጥረው ይችላል። ይህ ይደረግ እንደሆነ፣ አንድ ግብይት ስንት መለያዎችን ሊፈጥር እንደሚችልና ምን የአገልግሎት ክፍያ እንደሚጠየቅ የሚወስነው የመረቡ የመለያ አቀባበል ፖሊሲ ነው። [መለያዎችን](/am/blockchain/accounts.md) ይመልከቱ።

:::

::: info

በመጀመሪያው የታመኑ አቻዎች ስብስብ ውስጥ ያልነበረን አቻ ለማከል ይመዝግቡት።

:::

የብሎክ ሰንሰለቱን ነገሮች ለመመዝገብ ለሚጠቀሙበት የፕሮግራም ቋንቋ የተዘጋጀውን መመሪያ ይከተሉ፦

| ቋንቋ | መመሪያ |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| CLI | ጎራዎችን ለማዘጋጀትና መለያዎችንና ንብረቶችን ለመመዝገብ [Iroha CLI](/am/get-started/operate-iroha-via-cli.md) ይጠቀሙ። |
| Rust | [Rust](/am/guide/tutorials/rust.md) የሚለውን ደረጃ በደረጃ የሚሰጥ ትምህርት ይከተሉ። |
| Kotlin/Java | [Kotlin/Java](/am/guide/tutorials/kotlin-java.md) የሚለውን ደረጃ በደረጃ የሚሰጥ ትምህርት ይከተሉ። |
| Python | [Python](/am/guide/tutorials/python.md) የሚለውን ደረጃ በደረጃ የሚሰጥ ትምህርት ይከተሉ። |
| JavaScript/TypeScript | [ደረጃ በደረጃ የሚሰጠውን የJavaScript/TypeScript ትምህርት](/am/guide/tutorials/javascript.md) ይጠቀሙ። |

የተለመደውን የጎራ ዝግጅት ያቅዱና ይተግብሩ። ጎራው ከዚያ በኋላ ሳያስፈልግዎት ሲቀር ከምዝገባ ይሰርዙት፦

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain unregister --id docs.universal
```

መለያዎችን ይመዝግቡ ወይም ምዝገባቸውን ይሰርዙ። የ`BOB`ን ምዝገባ ለመሰረዝ ፈራሚው ለዚያ መለያ `CanUnregisterAccount` ያስፈልገዋል። ፈቃዱን `BOB` ሊሰጥ ይችላል። [ምዝገባና ፈቃዶችን](/am/blockchain/accounts.md#registration-and-permissions) ይመልከቱ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account register --id "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  account unregister --id "$BOB"
```

የንብረት ዓይነት መግለጫዎችን ይመዝግቡ ወይም ምዝገባቸውን ይሰርዙ። በጎራው ውስጥ መግለጫ መመዝገብ የሚችለው የጎራው ባለቤት ብቻ ነው፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEF" \
  --domain docs.universal \
  --name docs_token \
  --alias docs_token#docs.universal \
  --scale 0

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition unregister --id "$ASSET_DEF"
```

NFT ይመዝግቡና ምዝገባቸውን ይሰርዙ። NFT ሲመዘገብ የይዘቱ JSON ከመደበኛው ግብዓት ይነበባል፦

```bash
printf '{"kind":"badge","level":"intro"}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft register --id 'badge$docs.universal'

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft unregister --id 'badge$docs.universal'
```

ሚናዎችን ይመዝግቡና ምዝገባቸውን ይሰርዙ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role register --id operators

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role unregister --id operators
```

ቀስቅሴዎችን ይመዝግቡ ወይም ምዝገባቸውን ይሰርዙ። ለቀስቅሴ ምዝገባ በኮምፓይለር የተዘጋጀ የIVM ባይትኮድ ወይም ወደ ተከታታይ ውሂብ የተቀየረ የትእዛዝ ዝርዝር ያስፈልጋል። ይህ ምሳሌ በCLI የ`Log` ትእዛዝ ገንብቶ ውጤቱን በቀጥታ ለቀስቅሴ ምዝገባ እንደ ግብዓት ያስተላልፋል። ቀስቅሴው በየሰዓቱ አንድ ጊዜ፣ በድምሩ 24 ጊዜ ይነሳል፦

```bash
iroha --config ./localnet/client.toml --emit-instructions \
  tx ping --log-level INFO --msg "hourly cleanup" |
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger register --id hourly_cleanup \
  --instructions-stdin \
  --repeats 24 \
  --filter time \
  --time-start 5m \
  --time-period-ms 3600000

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger unregister --id hourly_cleanup
```

አቻዎችን ይመዝግቡ ወይም ምዝገባቸውን ይሰርዙ። ፈራሚው `CanManagePeers` ያስፈልገዋል። ይህን ፈቃድ ሊሰጥ የሚችለው ጀነሲስ ብቻ ነው፣ በመነጨ የአካባቢ አውታረ መረብም ውስጥ አይካተትም። የBLS ቁልፍና PoP አስቀድመው ከሌልዎት በ`kagami` ያመንጯቸው፦

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./peer-key
PEER_KEY=$(tr -d '\n' < ./peer-key/public.key)
PEER_POP=$(tr -d '\n' < ./peer-key/pop.hex)

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer register --key "$PEER_KEY" --pop "$PEER_POP"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger peer unregister --key "$PEER_KEY"
```

## አዲስ ዩኒቶችን መፍጠርና ከስርጭት ማስወጣት {#mint-burn}

አዲስ ዩኒቶችን መፍጠርና ዩኒቶችን ከስርጭት ማስወጣት በቁጥር ለሚለኩ ንብረቶችና የድግግሞሽ ብዛታቸው ለተገደበ ቀስቅሴዎች ይሠራል። የንብረት ዓይነት መግለጫው ለንብረቱ አዲስ ዩኒቶችን ያለገደብ፣ አንድ ጊዜ ወይም ለተወሰነ የድግግሞሽ ብዛት ብቻ መፍጠር ይቻል እንደሆነ ወይም ጨርሶ እንደማይቻል ይወስናል።

የንብረት ዓይነት መግለጫው ባለቤትም ሆነ [አዲስ ዩኒቶችን የመፍጠር ፈቃድ](/am/reference/permissions.md) ያለው መለያ ለማንኛውም መለያ አዲስ ዩኒቶችን መፍጠር ይችላል። ቀሪ ሒሳቡን የያዘው መለያ፣ የመግለጫው ባለቤት ወይም ዩኒቶችን ከስርጭት የማስወጣት ፈቃድ ያለው መለያ ዩኒቶቹን ከስርጭት ማስወጣት ይችላል። የንብረት መጠን ከዜሮ ስለማያንስ `$-1.0` ያህል ንብረት መያዝም ሆነ አሉታዊ መጠን ከስርጭት በማስወጣት አዲስ ዩኒቶችን መፍጠር ፈጽሞ አይቻልም።

ለብሎክ ሰንሰለቱ ንብረቶች አዲስ ዩኒቶችን ለመፍጠር ለሚጠቀሙበት የፕሮግራም ቋንቋ የተዘጋጀውን መመሪያ ይከተሉ፦

- [CLI](/am/get-started/operate-iroha-via-cli.md)
- [Rust](/am/guide/tutorials/rust.md)
- [Kotlin/Java](/am/guide/tutorials/kotlin-java.md)
- [Python](/am/guide/tutorials/python.md)
- [JavaScript/TypeScript](/am/guide/tutorials/javascript.md)

የንብረት ዩኒቶችን ከስርጭት የማስወጣት ምሳሌዎች እነሆ፦

- [CLI](/am/get-started/operate-iroha-via-cli.md)
- [Rust](/am/guide/tutorials/rust.md)

በቁጥር ለሚለኩ ንብረቶች አዲስ ዩኒቶችን ይፍጠሩና ዩኒቶችን ከስርጭት ያስወጡ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 100

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --quantity 10
```

ቀስቅሴው የሚደገምበትን ብዛት ይጨምሩና ይቀንሱ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger mint --id hourly_cleanup --repetitions 5

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger burn --id hourly_cleanup --repetitions 1
```

## ማስተላለፍ {#transfer}

ዝውውሮች ባለቤትነትን ወይም እሴትን ከአንድ መለያ ወደ ሌላ ያስተላልፋሉ። አጠቃላይ የዝውውር ትእዛዝ ዓይነቶች ጎራዎችን፣ የንብረት ዓይነት መግለጫዎችን፣ በቁጥር የሚለኩ ንብረቶችንና NFT ያካትታሉ። የRWA መጠን ለማስተላለፍ በ[የገሃዱ ዓለም ንብረቶች](/am/blockchain/rwas.md) የተገለጹት `TransferRwa` እና `ForceTransferRwa` የተባሉት ልዩ ትእዛዞች ያገለግላሉ።

መለያ የራሱን ቀሪ ሒሳቦች ማስተላለፍ ይችላል። ሌላ መለያ የያዘውን ቀሪ ሒሳብ ለማስተላለፍ [የማስተላለፍ ፈቃድ](/am/reference/permissions.md) ያስፈልገዋል። በ[CLI](/am/get-started/operate-iroha-via-cli.md) ወይም በ[Rust](/am/guide/tutorials/rust.md) ንብረት እንዴት እንደሚያስተላልፉ የሚያሳየውን ምሳሌ ይመልከቱ።

በቁጥር የሚለኩ ንብረቶችን ያስተላልፉ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEF" \
  --account "$ALICE" \
  --to "$BOB" \
  --quantity 25
```

የጎራ፣ የንብረት ዓይነት መግለጫና የNFT ባለቤትነትን ያስተላልፉ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain transfer --id docs.universal --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition transfer --id "$ASSET_DEF" --from "$ALICE" --to "$BOB"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft transfer --id 'badge$docs.universal' --from "$ALICE" --to "$BOB"
```

## አብሮገነብ ኤስክሮና የንብረት መቆለፊያዎች {#native-escrow-and-asset-locks}

አብሮገነብ የኤስክሮ ትእዛዞች በቁጥር የሚለኩ ንብረቶችን መዝገቡ በሚያስተዳድረው የፕሮቶኮሉ የአደራ ማቆያ ውስጥ ይቆልፋሉ። በገበያ ሥርዓት ሒሳብ ለማወራረድ፣ ለአጠቃላይ የንብረት መቆለፊያዎችና ቅድመ ሁኔታ ላላቸው ክፍያዎች ያገለግላሉ።

የገበያ ኤስክሮ `OpenAssetEscrow`፣ `AcceptAssetEscrow`፣ `MarkEscrowPaymentSent`፣ `ReleaseAssetEscrow`፣ `CancelAssetEscrow`፣ `OpenEscrowDispute` እና `ResolveEscrowDispute`ን ይጠቀማል። አጠቃላይ የንብረት መቆለፊያዎች `OpenAssetLock`፣ `DrawdownAssetLock`፣ `CancelAssetLock` እና `ExpireAssetLock`ን ይጠቀማሉ። ቅድመ ሁኔታ ያለው ኤስክሮ `OpenConditionalEscrow`፣ `AttestEscrowCondition` እና `ExpireConditionalEscrow`ን ይጠቀማል።

CLI ለእነዚህ ISI የውሂብ ዓይነታቸው የተገለጸ ትእዛዞች የሉትም። ዓይነታቸው የተገለጸ የSDK መገንቢያዎችን ወይም ወደ ተከታታይ ውሂብ የተቀየሩ የትእዛዝ ይዘቶችን ይጠቀሙ። ለሕይወት ዑደቱ ዝርዝር፣ ለፈቃዶች፣ ለንባብ ጥያቄዎች፣ ለክስተቶችና ለRust ምሳሌዎች [አብሮገነቡን የንብረት ኤስክሮ](/am/blockchain/escrow.md) ይመልከቱ።

## የፋይናንስ ትእዛዞች {#financial-instructions}

Iroha ለተለመዱ የፋይናንስ የሥራ ሂደቶች አብረውት የተገነቡ ትእዛዞች አሉት፦

- `DvpIsi`፣ `PvpIsi` እና `SettleAtomic` በርካታ ቀሪ ሒሳቦችን በአንድ እርምጃ ይለዋወጣሉ። በሁሉም የሒሳብ ማወራረጃ ሂደቱ ክፍሎች ዝውውር ይፈጸማል ወይም በአንዱም አይፈጸምም።
- `RepoIsi` እና ተጓዳኝ ትእዛዞቹ የመልሶ ግዥ ስምምነቶችን ይከፍታሉ፣ ይፈትሻሉ፣ ይዘጋሉ።
- `RegisterBond` እና ተጓዳኝ ትእዛዞቹ ቦንድ ያወጣሉ፣ ወቅታዊ ወለዱንና የመዋጃ ዋጋውንም ይከፍላሉ።
- `SetAssetTransferAvailability`፣ `SetAssetTransferControl` እና `SetAssetHoldingLimit` ንብረት አውጪው የመለያን ዝውውሮች ለጊዜው እንዲያቆም፣ መለያው በቀን፣ በሳምንት ወይም በወር የሚያስተላልፈውን መጠን ወይም ቀሪ ሒሳቡን እንዲገድብ ያስችሉታል።

የእያንዳንዱን የሕይወት ዑደትና የፈቃድ አሰጣጥ ለማወቅ [የፋይናንስ መሣሪያዎችን](/am/blockchain/financial-instruments.md) ይመልከቱ።

## የግል ሒሳብን በአንድ የማይከፋፈል ክዋኔ ማወራረድ {#atomic-private-settlement}

በአስተዳደር ሥር ያሉት የግል ሒሳብን በአንድ የማይከፋፈል ክዋኔ የማወራረጃ ትእዛዞች ከግልጹ Native AMX የተለዩ ናቸው። `ActivatePrivateSettlementPoolV1` ሚስጥራዊ ክፍሎቹ ከተሰወሩበት የአስተዳደር ውሂብ ቅንጫቢና ከመደበኛ የመነሻ ምስጠራ ማሰሪያ እሴቶች ለአንድ መስመረ ዝውውር ብቻ የሚያገለግል አንድ ሚስጥራዊ ስብስብ ይፈጥራል። `RegisterAtomicPrivateSettlementPrepareV1` ኮሚቴዎቹ የተዘጋጀውን ጥቅል ለማጽደቅ ድምፅ ከመስጠታቸው በፊት ጥቅሉ የሚጠቀምበትን ሁኔታ ይቆልፋል። `FinalizeAtomicPrivateSettlementV1` ኮሚቴው ያረጋገጠውን አንድ ሙሉ ጥቅል ሳይከፋፍል ይተገብራል። `AbortAtomicPrivateSettlementV1` ግን ስፖንሰሩ የፈቀደውን ይፋዊ የማብቂያ ምልክት ብቻ ያትማል።

`RotatePrivateSettlementPoolPolicyV1`ን መጠቀም የሚችለው የግላዊነት አስተዳደር ብቻ ነው። ትእዛዙ ትክክለኛውን ወቅታዊ የአስተዳደር ሃሽ ውጤት ይፈልጋል። መስመረ ዝውውሩን፣ ስብስቡን፣ ንብረቱን የሚያስረውን የምስጠራ ማሰሪያ እሴት፣ የሁኔታውን የመጨረሻ ወሰን፣ እንደገና የማስኬጃ ስብስቦችንና የመጨረሻ ውሳኔ ያገኙ ደረሰኞችን እንዳሉ ያቆያል። ይፋዊውን የክለሳ ቁጥር በአንድ ይጨምራል፣ ከቀድሞው የበለጠ አዲስ የኦዲተር ቁልፍ ዘመንም ይጠቀማል። የፖሊሲ ለውጡ የሚነቃው በተካተተበት ከፍታ ሲሆን በዚያው ከፍታ ለዚያው መስመረ ዝውውርና ስብስብ ደረሰኝ መካተት አይችልም። ይፋዊው የክለሳ ታሪክ ከለውጡ በፊት የመጨረሻ ውሳኔ ያገኙ ደረሰኞች ሥርዓቱ ዳግም ሲነሳ ጸንተው እንዲቆዩ ያደርጋል፤ የእንዲህ ዓይነቱ ደረሰኝ ትክክለኛ ድጋሚ ማስኬድ ግን ሁኔታውን ሳይቀይር ውድቅ ይደረጋል። በስብስቡ ላይ የተዘጋጀ ጥቅል ተመዝግቦ እያለ የፖሊሲ ለውጥ ውድቅ ይደረጋል። ኦፕሬተሮች ለተከማቹ ካፕሱሎች የቆዩትን ምስጠራ መፍቻ ቁልፎች ማቆየት ወይም ቁልፎቹን ከማጥፋታቸው በፊት ካፕሱሎቹን በአዲስ መጠቅለያ የማሸግ ሂደትን በአስተዳደር መወሰንና መሞከር አለባቸው።

አስተዳደሩ በእያንዳንዱ የውሂብ ቦታ የሒሳብ ማወራረጃ ስብስብ እስኪያነቃ ድረስ ይህ ሂደት ምንም አይሠራም። ለተጨባጭ ሥራ ብቁ መሆኑም አልተረጋገጠም። ውቅርን፣ ኃላፊነት ያለበትን መለያ፣ ኦዲትን፣ መልሶ ማግኘትንና ልቀትን የሚመለከቱ መስፈርቶችን ለማወቅ [በውሂብ ቦታዎች መካከል የግል ሒሳብን በአንድ የማይከፋፈል ክዋኔ ማወራረድ](/am/get-started/atomic-private-settlement) ይመልከቱ።

## መስጠትና መሻር {#grant-revoke}

የመስጠትና የመሻር ትእዛዞች የመለያን [ፈቃዶችና ሚናዎች](permissions.md) ለማስተዳደር ያገለግላሉ።

`Grant` ለመለያ አንድ ፈቃድ ወይም የፈቃዶች ስብስብ («ሚና») ይሰጣል። የተሰጠው ፈቃድ በ`Revoke` ትእዛዝ እስኪሻር ወይም በፈቃዱ የተጠቀሰው አካል ምዝገባ እስኪሰረዝ ድረስ ይጸናል። ፈቃዶችን በጥንቃቄ ይስጡ።

ለመለያ ሚና ይስጡና ይሻሩ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  account role grant --id "$BOB" --role operators

iroha --config ./localnet/client.toml --fee-payer authority \
  account role revoke --id "$BOB" --role operators
```

የፈቃድ ቶከኖችን ይስጡና ይሻሩ። የፈቃድ ትእዛዞች የፈቃድ ውሂብ አካልን ከመደበኛው ግብዓት ያነባሉ፦

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission grant --id "$BOB"

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account permission revoke --id "$BOB"
```

ለአንድ ሚና ፈቃዶችን ይስጡና ይሻሩ፦

```bash
printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission grant --id operators

printf '{"name":"CanSetParameters","payload":null}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger role permission revoke --id operators
```

## `SetKeyValue`/`RemoveKeyValue` {#setkeyvalue-removekeyvalue}

እነዚህ ትእዛዞች የመዝገብ አካላትን [ሜታዳታ](/am/blockchain/metadata.md) ያዘምናሉ። የሜታዳታ ግቤት ለማከል ወይም ለመተካት `SetKeyValue`፣ ለመሰረዝ ደግሞ `RemoveKeyValue` ይጠቀሙ።

የሜታዳታ `set` ትእዛዞች የJSON እሴቱን ከመደበኛው ግብዓት ያነባሉ፦

```bash
printf '"production"' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta set --id docs.universal --key environment

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger domain meta remove --id docs.universal --key environment
```

ይኸው አሠራር ለመለያዎች፣ ለንብረት ዓይነት መግለጫዎች፣ ለNFT፣ ለRWA እና ለቀስቅሴዎችም ይሠራል፦

```bash
printf '{"display_name":"Alice"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  account meta set --id "$ALICE" --key profile

printf '{"issuer":"docs"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset definition meta set --id "$ASSET_DEF" --key issuer

printf '{"color":"blue"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger nft meta set --id 'badge$docs.universal' --key traits

printf '{"owner":"ops"}' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  trigger meta set --id hourly_cleanup --key owner
```

## `SetParameter` {#setparameter}

`SetParameter` በሥራ ላይ ያሉት የውሂብ ሞዴልና አስፈጻሚ የሚያቀርቧቸውን በመላው ሰንሰለት ላይ የሚሠሩ ግቤቶች ይቀይራል።

ግቤት ለመወሰን ግቤቱን የሚገልጽ አንድ የJSON ኦብጀክት በመደበኛው ግብዓት በኩል ያስተላልፉ። ኦብጀክቱ የግቤቶቹን ቡድንና በውስጡ ያለ አንድ ግቤት በስም ይጠቅሳል። ይህ ምሳሌ የአንድ ብሎክ ግብይቶች ከ512 እንዳይበልጡ ይገድባል፦

```bash
printf '{"Block":{"MaxTransactions":512}}\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  ledger parameter set
```

## `ExecuteTrigger` {#executetrigger}

ይህ ትእዛዝ [ቀስቅሴዎችን](./triggers.md) ለማስፈጸም ያገለግላል።

በዚህ መንገድ ሊፈጸም የሚችለው `ExecuteTrigger` ማጣሪያ ያለው፣ በጥሪ የሚነሳ ቀስቅሴ ብቻ ነው። የJSON ኦብጀክትን እንደ ጥሪ ግብዓት ማስተላለፍ ይችላሉ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger execute my_trigger --args-json '{"amount":5}'

iroha --config ./localnet/client.toml \
  ledger events --timeout 30s trigger-execute
```

## ሌሎች ትእዛዞች {#other-instructions}

Iroha ከራንታይሙና ከአስፈጻሚው ጋር ለማዋሃድ የሚያገለግሉ የዝቅተኛ ደረጃ ትእዛዞችንም ያቀርባል፦

- `Log`፦ በአፈጻጸም ጊዜ በክንውን መዝገብ ውስጥ ግቤት መጻፍ
- `CustomInstruction`፦ ለተወሰነ አስፈጻሚ የተዘጋጁ የJSON ይዘቶችን ይይዛል። ነባሪው አስፈጻሚ የሚቀበለው የራሱን ባለብዙ ፊርማ ይዘቶች ብቻ ነው።
- `Upgrade`፦ በኮምፓይለር ወደ IVM ባይትኮድ የተቀየረ [አስፈጻሚ](/am/blockchain/executor.md#replace-the-executor) ይጭናል። መለያው `CanUpgradeExecutor` ያስፈልገዋል።

በፒንግ አጋዥ ተግባር የ`Log` ትእዛዝ ያስገቡ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --log-level INFO --msg "hello from docs"
```

ለጫኑት አስፈጻሚ ብጁ ትእዛዝ ወደ ተከታታይ ውሂብ በተቀየረ `InstructionBox` መልክ ያስገቡ። የይዘቱ ቅርጽ እንደ አስፈጻሚው ስለሚለያይ ትእዛዙን በተጓዳኙ SDK ወይም በአስፈጻሚው መሣሪያዎች ያመንጩ፦

```bash
printf '["<BASE64_CUSTOM_INSTRUCTION_BOX>"]\n' |
  iroha --config ./localnet/client.toml --fee-payer authority \
  tx stdin
```

በኮምፓይለር ከተዘጋጀ የIVM ባይትኮድ ፋይል አስፈጻሚውን ያሻሽሉ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./target/ivm/executor.ivm
```
