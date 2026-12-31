---
translation_locale: am
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: 7cd6f924a63bf3075b7534d1a79092305ade45b33ffe40607aff9744e5ee9486
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6
---

# ለግል የውሂብ ቦታ የአገልግሎት ክፍያዎችን መሸፈን {#sponsor-fees-for-a-private-dataspace}

የአገልግሎት ክፍያቸውን ስፖንሰር ሲሸፍንላቸው ተጠቃሚዎች XOR ሳይኖራቸው ግብይት ማስገባት ይችላሉ። አሁንም ግብይቱን የሚፈርመው ተጠቃሚው ነው። በተፈረመው የአገልግሎት ክፍያ ክፍል ውስጥ የስፖንሰሩ ፕሮግራም ይጠቀሳል። መዝገቡም ክፍያውን ስፖንሰሩ በዚያ ፕሮግራም ውስጥ ካስቀመጠው ቀሪ ሒሳብ ይቀንሳል።

የስፖንሰር ፕሮግራም ባለቤቱ አንድ መለያ የሆነ በሰንሰለቱ ላይ የሚቀመጥ የመዝገብ ግቤት ነው። የሚከተሉትን ይይዛል፦

1. ክለሳ፣ ማለትም ቋሚ የደንቦችና የወጪ ገደቦች ስብስብ
2. ካዝና፣ ማለትም ለዚህ ፕሮግራም ብቻ የተመደበ ቀሪ ሒሳብ
3. የአገልግሎት ክፍያቸውን በፕሮግራሙ ማስከፈል የሚችሉ የተመዘገቡ ተጠቃሚዎች

ደንበኛው አንድ የተወሰነ ፕሮግራምና ክለሳ ይመርጣል፦

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

ስፖንሰሩ መክፈል ካልቻለ ግብይቱ ውድቅ ይሆናል። መዝገቡ በስፖንሰሩ ምትክ ተጠቃሚውን በፍጹም አያስከፍልም።

ይህ ገጽ ሁለት የተለመዱ አሠራሮችን ያሳያል፦

- **ለተጠቃሚው ነፃ የሆኑ የመጻፍ ክዋኔዎች**፦ ስፖንሰሩ XOR ይከፍላል፣ ተጠቃሚው ምንም አይከፍልም።
- **በአካባቢው ቶከን የሚከፈሉ የአገልግሎት ክፍያዎች**፦ ተጠቃሚው ለስፖንሰሩ በመተግበሪያው ቶከን ይከፍላል፣ ስፖንሰሩ ደግሞ ለአውታረ መረቡ በXOR ይከፍላል።

::: warning ስፖንሰር ክፍያን መሸፈን የሚችለው በአውታረ መረቡ የጋራ መዝገብ ላይ ብቻ ነው
የራሱን የመዝገብ ሥር የሚያስኬድ የግል የውሂብ ቦታ አሁንም ከ SORA Nexus ጋር የተገናኘ ነው፤ ነገር ግን በዚያው ቦታ ውስጥ ብቻ የሚኖር የራሱን የአገልግሎት ክፍያ ምንዛሬ ይወስናል፣ የስፖንሰር ፕሮግራሞችንም ውድቅ ያደርጋል። ተጠቃሚዎቹ ያንን ምንዛሬ መያዝ አለባቸው።
:::

ስፖንሰርነትን መጀመሪያ በ Taira ወይም በግል የሙከራ መረብ ላይ ይሞክሩ። አዲስ የግል የውሂብ ቦታ ለመፍጠር ኦፕሬተሩና አስተዳደሩ በ SORA Nexus ላይ ለውጥ ማድረግ አለባቸው። በደንበኛ ውቅር አይፈጠርም።

## የምሳሌ እሴቶች {#example-values}

ከዚህ በታች ያሉት ትእዛዞች እነዚህን ቦታ ያዦች ይጠቀማሉ፦

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

በሥርዓትዎ ውስጥ ለእነዚሁ መለያዎች በሥራ ላይ ያሉ ተለዋጭ ስሞች ከሌሉ መደበኛ የI105 መለያ ID ይጠቀሙ።

## 1. የውሂብ ቦታውን ያዘጋጁ {#_1-prepare-the-dataspace}

በ[ከSORA Nexus የውሂብ ቦታዎች ጋር መገናኘት](/am/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace) ውስጥ ከተገለጸው የግል የውሂብ ቦታዎች ካታሎግና የመስመረ ዝውውር ዝግጅት ይጀምሩ። ለኦፕሬተሩ የሚቀርበው የውቅር ክፍል ይህን ይመስላል፦

```toml
[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

መስመር `public` ወይም `restricted` ይሆናል። የውሂብ ቦታው ID ከ`manifest_hash` ይገኛል። የመስመር ምርጫ ደንብ ከአንድ የተወሰነ መለያ፣ ከትእዛዝ ስም ወይም ከሁለቱም ጋር ይዛመዳል።

የውሂብ ቦታ ካታሎግ ግቤት በተናጠል የተፈረመ ሥር አይፈጥርም። የራሱ ሥር ያለው የውሂብ ቦታ ከ SORA Nexus ጋር እንደተገናኘ ይቆያል፤ ነገር ግን የራሱ commit የተደረገ የክፍያ ምንዛሬና ፖሊሲ አለው፤ ክፍት የስፖንሰር ካዝናዎች የግል ሥሩን ክፍያዎች መፍቀድ አይችሉም። ስፖንሰርሺፕን ከመንደፍዎ በፊት የአፈጻጸም ሥሩን ያቋቁሙ።

ወደ ተጠቃሚዎች ግብይት ከማለፍዎ በፊት የሚከተሉትን ያረጋግጡ፦

- የግል መስመሩ በኖዱ `/status` ምላሽ ውስጥ መታየቱን
- የግል ተጠቃሚ ማስጀመሪያ ሂደትዎ የተጠቃሚ መለያዎቹን መቀበሉን
- የስፖንሰሩ መለያ መኖሩን
- የአውታረ መረቡ የአገልግሎት ክፍያ ፖሊሲ የስፖንሰሮችን ገንዘብ በአደራ የሚጠብቅ መለያ ይጠቅሳል (ደረጃ 5)

## 2. በውሂብ ቦታው ውስጥ ንብረቶችን ይመዝግቡ {#_2-register-assets-in-the-dataspace}

ተጠቃሚዎች በግል የውሂብ ቦታው ውስጥ ለሚይዟቸው ንብረቶች የሚያገለግሉትን የንብረት ዓይነት መግለጫዎች ከመተግበሪያው አመክንዮ ጋር ከማገናኘትዎ በፊት ይመዝግቡ። በአካባቢው ቶከን የአገልግሎት ክፍያ የሚከፈልበትን አሠራር ለማሳየት ይህ ደረጃ በደረጃ የሚሰጥ ትምህርት `usage#billing.team`ን ይጠቀማል፦

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

መጀመሪያ የንብረቱን የስም ክልል የሚይዙትን ጎራና የSNS ሊዝ ያዘጋጁ። ለ`$BILLING_DOMAIN` ሚስጥር የማይዝ የ`AliasSetupPlanRequestV1` የድርጊት ዕቅድ ይፍጠሩ። የ`team` የውሂብ ቦታ ቁጥራዊ ID፣ መደበኛው የባለቤት መለያ፣ የሊዝ ጊዜውና የአሁኑ የዋጋ ግምት መጠበቂያ በዕቅዱ ውስጥ ይካተቱ፦

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

ከዚያ የንብረት ዓይነት መግለጫውን ይመዝግቡ። መደበኛው `--id` በአውታረ መረቡ ደረጃ የሚያገለግለው የንብረት ዓይነት መግለጫ ID ነው። ገንቢዎችና የመጨረሻ ተጠቃሚዎች በውሂብ ቦታው ኮድ ውስጥ መጠቀም ያለባቸው ተለዋጭ ስሙን ነው፦

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

ተጠቃሚውን ወደ ሥርዓቱ ሲያስገቡ የአካባቢውን ቶከን አዲስ ዩኒቶች ይፍጠሩለት ወይም ቶከኑን ያስተላልፉለት፦

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

የተጠቃሚውን ቀሪ ሒሳብ ይፈትሹ፦

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

በውሂብ ቦታው ውስጥ ላሉ የመተግበሪያ ንብረቶችም ይህንኑ አሠራር ይከተሉ። ለእያንዳንዱ ቶከን አንድ የንብረት ዓይነት መግለጫ ይመዝግቡ፣ ለእያንዳንዱም በውሂብ ቦታው የሚያገለግል ተለዋጭ ስም ይስጡ። መደበኛ የንብረት ዓይነት መግለጫ ID በSDK ኮድ ውስጥ በቋሚነት ከመጻፍ ይልቅ ተለዋጭ ስሙን ይጥቀሱ።

## 3. የተጠቃሚዎችን ተለዋጭ ስሞች ይመዝግቡ {#_3-register-user-aliases}

መለያዎች አሁንም በመደበኛ የI105 መለያ ID ይለያሉ። ለተጠቃሚዎች የሚታዩት ስሞች የመለያ ተለዋጭ ስሞች ናቸው። ተለዋጭ ስሞቹ እንደ `alice@team` ወይም `alice@members.team` ያሉ ሚስጥራዊ መረጃ የማይገልጹ ማጣቀሻዎች ሊሆኑ ይገባል። የስልክ ቁጥሮችን ወይም የኢሜይል አድራሻዎችን እንደ ተለዋጭ ስም አይጠቀሙ። እነዚህን ለማስተናገድ በሚቀጥለው ክፍል የተገለጸው የግል መታወቂያ ሂደት ያገለግላል።

ተለዋጭ ስምም ሆነ ጎራ ለማዘጋጀት የሚያገለግለው የሚፈለገውን ሁኔታ በመግለጽ የሚሠራው ያው የዕቅድ አዘጋጅ ነው። SDK ወይም የተጠቃሚዎች ማስጀመሪያ አገልግሎቱ ሚስጥር የማይዝ የ`AliasSetupPlanRequestV1` የድርጊት ዕቅድ እንዲፈጥር ያድርጉ። የመለያ ተለዋጭ ስም ግቤቱ `$USER`ን ዒላማ ያደርጋል፣ ዋናውን ሚና ይመርጣል፣ የውሂብ ቦታውን ቁጥራዊ ID አስቀድሞ ይወስናል፣ የአሁኑንም የሊዝ ዋጋ ግምት መጠበቂያ ይይዛል። ከዚያ የአፈጻጸም ዕቅዱን ያዘጋጁና በአንድ የማይከፋፈል ግብይት ይተግብሩት፦

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

ተጠቃሚው XOR መክፈል ከሌለበት የዝግጅት ግብይቱን ለመገንባትና ለማስገባት ስፖንሰርን የሚደግፈውን የጸደቀ የተጠቃሚዎች ማስጀመሪያ አገልግሎት ይጠቀሙ። ሊዝ ማግኘትንና ተለዋጭ ስም ማያያዝን ራሳቸውን በቻሉ የመተግበሪያ ግብይቶች አይከፋፍሉ።

ተለዋጭ ስሙ ከተያያዘ በኋላ በCLI ያረጋግጡት፦

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

አዲስ መለያ ሲፈጥሩ ቋሚ `uaid` እና ካስፈለገም የመነሻ `label` በመጠቀም `NewAccount` የሚገነባ የተጠቃሚዎች ማስጀመሪያ አገልግሎት ቢመርጡ ይሻላል። ቀላሉ የ`account register --id` ትእዛዝ የሚመዘግበው መደበኛውን የመለያ ID ብቻ ነው።

## 4. የስልክ ቁጥሮችንና የኢሜይል አድራሻዎችን በሚስጥር ይያዙ {#_4-keep-phone-numbers-and-email-addresses-private}

የመለያ ተለዋጭ ስም ይፋዊ ማጣቀሻ ነው። የግል ስልክ ቁጥር ወይም የኢሜይል አድራሻ መያዝ የለበትም። የግል መገኛ መረጃዎችን በግብይት ሜታዳታ፣ በክንውን መዛግብትና በመዝገቡ ወቅታዊ ሁኔታ ውስጥ አያካትቱ።

ተጠቃሚዎችን በስልክ ቁጥር ወይም በኢሜይል አድራሻ ማግኘት አስፈላጊ ከሆነ [የRAM-LFE መታወቂያ ባለቤትነት ጥያቄ](/am/blockchain/ram-lfe.md#claim-an-identifier) ይጠቀሙ። በመዝገቡ ላይ የሚቀመጠው ዝርዝሩ የማይታይ መታወቂያ ብቻ ነው። የፖሊሲው ባለቤትና ጥያቄውን የሚያስተናግደው ኖድ ግን ዋናውን እሴት ያያሉ። በተመሰጠረ ግብዓት ላይ የባለቤትነት ጥያቄ ማቅረብ አይቻልም። ስፖንሰር የአገልግሎት ክፍያ ለመሸፈን ይህን ደረጃ አይፈልግም።

## 5. የአገልግሎት ክፍያ ፖሊሲውን ይፈትሹ {#_5-check-the-fee-policy}

የአገልግሎት ክፍያዎች የሰንሰለቱ ሁኔታ አካል ናቸው። በኖድ ውቅር አይወሰኑም። ጀነሲስ `root_fees_v1` የተባለ አንድ ልዩ ግቤት ያዘጋጃል፦

| መስክ | ትርጉም |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | የአገልግሎት ክፍያ ምንዛሬ። በጋራ መዝገቡ ላይ ይህ የአውታረ መረቡ XOR ነው |
| `fee_sink_account_id` | ከስርጭት ከመውጣት ይልቅ የሚተላለፉ የአገልግሎት ክፍያዎችን የሚቀበል መለያ |
| `sponsor_vault_custody_account_id` | የሁሉንም የስፖንሰር ፕሮግራሞች ቀሪ ሒሳብ በአደራ የሚጠብቅ መለያ |
| `successful_claim_fee_exempt_authorities` | ይፋዊ የXOR ማግኛ ጥያቄያቸው ሲሳካ የአገልግሎት ክፍያ የማይከፍሉ መለያዎች |
| `base_fee` | ለእያንዳንዱ መደበኛ ግብይት የሚከፈል መጠን |
| `per_byte_fee` | በተፈረመው ግብይት ውስጥ ለእያንዳንዱ ባይት የሚከፈል መጠን |
| `per_instruction_fee` | ለእያንዳንዱ አብሮገነብ ትእዛዝ የሚከፈል መጠን |
| `per_gas_unit_fee` | በአፈጻጸም ወቅት ለተለካ እያንዳንዱ የጋዝ ዩኒት የሚከፈል መጠን |

የSORA Nexus ጀነሲስ አብነት ለ`per_instruction_fee` የ`0.001`፣ ለ`per_gas_unit_fee` የ`0.00005`፣ ለቀሪዎቹ ሁለት ተመኖች ደግሞ የ`0` እሴት ይሰጣል። አስተዳደሩ ተመኖቹንና ክፍያ ተቀባዩን መለያ ሊቀይር ይችላል። ለውጡ ከቀጣዩ ብሎክ ጀምሮ ይሠራል። ከጀነሲስ በኋላ ምንዛሬውንም ሆነ የስፖንሰሮችን ገንዘብ በአደራ የሚጠብቀውን መለያ መቀየር አይቻልም።

ለአውታረ መረብ አገልግሎት የተከፈለው ገንዘብ በቋሚነት ከስርጭት ይወጣል። ለተሳካ ግብይት ክፍያው በተሠራው ሥራ ልክ ነው። በፊርማ ከጸደቀው ገደብ በጭራሽ አይበልጥም። በሚፈጸምበት ወቅት ውድቅ ለተደረገ ግብይትም በተሠራው ሥራ ልክ ይከፈላል። ገና በመቀበያው ላይ ውድቅ ለተደረገ ግብይት ግን ምንም አይከፈልም።

## 6. ስፖንሰሩን ይፍጠሩና ገንዘብ ያስገቡለት {#_6-create-and-fund-the-sponsor}

ካስፈለገ ለስፖንሰሩ የቁልፍ ጥንድ ያመንጩ፦

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

ይፋዊ ቁልፉን ወደ አውታረ መረብዎ የመለያ ቅርጸት ይቀይሩ፦

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

የስፖንሰር መለያውን በግል የመመዝገቢያ ፍሰትዎ በኩል ይመዝግቡ፦

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

ከግምጃ ቤት፣ ከገንዘብ መጠየቂያ መለያ ወይም ገንዘብ ካለበት ሌላ መለያ ለስፖንሰሩ XOR ይላኩ፦

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

የስፖንሰር ካዝና ንብረቶች `Global` የቀሪ ሒሳብ ፖሊሲ መጠቀም አለባቸው። የስፖንሰሩን መደበኛ መለያ ብቻ መሙላት የተለየውን የፕሮግራም ካዝና አይሞላም፣ አንድ ፕሮግራምም የሌላውን ቀሪ ሒሳብ መጠቀም አይችልም።

በTaira ላይ ለሚያደርጓቸው ልምምዶች [በTaira ላይ የሙከራ መረብ XOR ማግኘት](/am/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) በሚለው ገጽ እንደተገለጸው ይፋዊውን የሙከራ ቶከን ማከፋፈያ ይጠቀሙ።

### ክለሳውን መጻፍ {#write-the-revision}

ደንቦቹንና ገደቦቹን በ`revision.json` ስም ያስቀምጡ። ይህ ክለሳ የመተግበሪያውን ቶከን ለማስተላለፍና ለክንውን መዝገብ መልእክቶች የሚከፈለውን ይሸፍናል። ይህም ለተመዘገቡ ተጠቃሚዎች ብቻ ነው፦

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- ደንብ ክዋኔዎችን በትክክል ለይቶ ይዘረዝራል። ማንኛውንም ክዋኔ የሚወክል ምልክት የለም። ከክዋኔው ጋር የሚዛመድ የክልከላ ደንብ ካለ ከፈቃድ ደንብ ይቀድማል። መራጮች የተሰማራ ውልን ከኮዱ ሃሽና ከመግቢያ ነጥቦቹ ጋር፣ የተወሰነ የIVM ፕሮግራም ሃሽ ወይም ባለብዙ ፊርማ ክዋኔዎችንም ሊጠቅሱ ይችላሉ።
- `per_transaction` አንድ ግብይት ሊያስወጣ የሚችለው ከፍተኛ መጠን ነው። ሌሎቹ ገደቦች በአንድ ብሎክ፣ በጠቅላላው ፕሮግራምና በ`epoch_length_blocks` ብሎኮች በሚቆይ አንድ ዘመን ውስጥ በአንድ ተጠቃሚ ላይ ይሠራሉ። አራቱም ከዜሮ መብለጥ አለባቸው።
- `reserve_floor` ስፖንሰሩ ለክፍያ ሽፋን ሊጠቀምበት የማይፈቀድለት ቀሪ ሒሳብ ነው።
- ክለሳን ማርትዕ አይቻልም። ደንብ ወይም ገደብ ለመቀየር ክለሳ 2ን ለሥራ ያዘጋጁ።

### ፕሮግራሙን መፍጠር፣ ገንዘብ ማስገባትና ማንቃት {#create-fund-and-activate-the-program}

ስፖንሰሩ እነዚህን አምስት ትእዛዞች በዚሁ ቅደም ተከተል ይፈርማል። CLI ለዚህ የተለየ ትእዛዝ ስለሌለው ይህ ምሳሌ Python SDK ይጠቀማል፦

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

ከካዝናው የሚወጣን ገንዘብ መቀበል የሚችለው `payout_account_id` የሚያመለክተው መለያ ብቻ ነው። መለያው የተመዘገበ መሆን አለበት፣ በኋላም ሊቀየር አይችልም። `activate_at_height` ክለሳው በሥራ ላይ ሊውል የሚችልበት የመጀመሪያው ብሎክ ነው። ፕሮግራሙ እንዲነቃ ቢያንስ አንድ የተመዘገበ ተጠቃሚ ሊኖረው ወይም የውሂብ ቦታው ነባሪ ፕሮግራም ሊሆን ይገባል። በሁለቱም ሁኔታዎች ካዝናው ቢያንስ የ`reserve_floor` እና የ`per_transaction` ድምር ያህል ገንዘብ ሊይዝ ይገባል። እነዚህ መስፈርቶች ካልተሟሉ የማንቃት ጥያቄው ውድቅ ይሆናል።

ስፖንሰሩ ለዚህ ሥራ ሌላ መለያ ሊወክል ይችላል። `CanManageFeeSponsorProgram` ሌላ መለያ የአንድን ስፖንሰር ፕሮግራሞች በሙሉ እንዲያስተዳድር ይፈቅዳል። `CanEnrollFeeSponsorProgram` አንድ መለያ በአንድ ፕሮግራም ውስጥ ተጠቃሚዎችን እንዲመዘግብና እንዲያስወጣ ይፈቅዳል። ገንዘብ ማውጣት የሚችለው ግን ስፖንሰሩ ራሱ ብቻ ነው።

## 7. ተጠቃሚ ይመዝግቡ {#_7-enroll-a-user}

የእያንዳንዱን ተጨማሪ ተጠቃሚ መለያ በፕሮግራሙ ይመዝግቡ። ለምሳሌ ይህን ከተጠቃሚዎች ማስጀመሪያ አገልግሎትዎ ማድረግ ይችላሉ፦

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

መለያው ከመፈጠሩ በፊት የመለያውን ID በፕሮግራሙ መመዝገብ ይችላሉ። ደንቡ የምዝገባ ትእዛዙን የሚፈቅድ ከሆነ ስፖንሰሩ ክፍያውን የሚሸፍነው የመጀመሪያው ግብይት መለያውን ሊመዘግበው ይችላል። በፕሮግራሙ መመዝገብ ምንም ዓይነት ትእዛዝ የማስኬድ ፈቃድ አይሰጥም።

ግብይታቸው ወደ ውሂብ ቦታዎ ለሚመራ ተጠቃሚዎች ሁሉ ክፍያውን ለመሸፈን የክለሳውን የብቁነት ሁነታ `enrolled_or_route_default` ያድርጉና ኦፕሬተሮቹ ፕሮግራሙን በውሂብ ቦታዎች ካታሎግ ውስጥ እንዲጠቅሱ ያድርጉ፦

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

የክልከላ ደንብ ከፈቃድ ደንብ ቅድሚያ አለው። የውሂብ ቦታ `fee_sponsor_program_id` የመንገድ-ነባሪ ብቁነት የሚሰጠው ንቁው ስሪት ሲፈቅደው ብቻ ነው፤ ግብይቱ አሁንም ትክክለኛውን ፕሮግራምና ስሪት መሰየም አለበት። ከቀድሞው ስሪት ያሉ ያልተጠናቀቁ ምደባዎች ጊዜያቸው እስኪያልፍ ድረስ ማንቃት ሊዘገይ ይችላል።

ለተጠቃሚዎች ማስጀመሪያ አገልግሎቶች የሚከተሉትን በክንውን መዝገብ ያስፍሩ፦

- የተጠቃሚ መለያ
- የስፖንሰሩን ፕሮግራምና ክለሳ
- የውሂብ ቦታ ወይም መተግበሪያ
- የማጽደቂያ ትኬት ወይም የአስተዳደር ውሳኔ

## 8. ስፖንሰር ክፍያውን የሚሸፍነውን ግብይት ያስገቡ {#_8-submit-a-sponsored-transaction}

ለሁሉም ትእዛዞች የሚሠሩትን የአገልግሎት ክፍያ አማራጮች ተጠቅመው ፕሮግራሙን ይምረጡ፦

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

ግብይት በገባ ቁጥር የሚከተለው ቅደም ተከተል አንድ ነው። CLI እና የSDK አጋዥ መሣሪያዎች እነዚህን ደረጃዎች ይፈጽሙልዎታል፦

1. ፕሮግራሙንና ክለሳውን አካትተው የሚፈለገውን ግብይት በትክክል ያለ ፊርማ ይገንቡ።
2. በተጠቃሚው ቁልፍ `POST /v1/fees/quote`ን ይፈርሙ። ኖዱ የሚከፈሉትን መጠኖች፣ የፕሮግራሙን ቀሪ አቅምና የእያንዳንዱን ክፍያ ከፍተኛ ገደብ ይመልሳል።
3. እነዚያን ከፍተኛ ገደቦች በግብይቱ ውስጥ ያስቀምጡ፣ ግብይቱንም ፈርመው ያስገቡ።

የክፍያ ግምት ገንዘብ አስቀድሞ አይይዝም። ኖዱ ግብይቱን ሲቀበል እንደገና ይፈትሻል። ከዚያም ብሎኩ የመጨረሻ ውሳኔ እስኪያገኝ ድረስ በፊርማ የጸደቀውን ከፍተኛ መጠን ለይቶ ይይዛል።

| SDK | ስፖንሰር መምረጥ | ግምት ማግኘትና መፈረም | ፕሮግራሙን ማንበብ |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

የአገልግሎት ክፍያ ቅንብሮችን በግብይት ሜታዳታ ውስጥ አያስቀምጡ። `fee_sponsor`፣ `gas_asset_id` እና `gas_limit` የሚሉት ቁልፎች ውድቅ ይደረጋሉ።

## ስልት 1፦ ተጠቃሚዎች የአገልግሎት ክፍያ አይከፍሉም {#pattern-1-users-pay-no-fees}

የአውታረ መረቡን የአገልግሎት ክፍያዎች በሙሉ መተግበሪያው ወይም ኦፕሬተሩ ሲሸፍን ይህን አሠራር ይጠቀሙ።

የገንቢዎች የፍተሻ ዝርዝር፦

1. የተጠቃሚውን የተለመደ የግብይት ይዘት ሳይቀይሩ ያቆዩ።
2. የስፖንሰሩን ፕሮግራምና ክለሳ እንደ አገልግሎት ክፍያ ከፋይ ይምረጡ።
3. የክፍያ ግምት ያግኙ፣ ከዚያም እንደ ተጠቃሚው ይፈርሙ።
4. ግብይቱን በግል የውሂብ ቦታው መስመረ ዝውውር በኩል ያስገቡ።

የተጠቃሚው መለያ የXOR ቀሪ ሒሳብ አያስፈልገውም። የፕሮግራሙ ካዝና ከ`reserve_floor` በላይ ለአገልግሎት ክፍያዎቹ የሚበቃ XOR መያዝ አለበት።

## ስልት 2፦ ተጠቃሚዎች በአካባቢያዊ ቶከን ይከፍላሉ {#pattern-2-users-pay-a-local-token}

ተጠቃሚዎች XOR መያዝ ሳይኖርባቸው በውሂብ ቦታው ውስጥ ግን የመተግበሪያውን ውስጣዊ የአገልግሎት ክፍያ መክፈል፣ ከተሰጣቸው ክሬዲት ላይ ወጪ ማድረግ ወይም የኮታ ቶከን መጠቀም ሲያስፈልጋቸው ይህን አሠራር ይጠቀሙ።

በዚህ አሠራር የአካባቢው ቶከን ለመተግበሪያው ክፍያ ያገለግላል። የአውታረ መረቡ የአገልግሎት ክፍያ የሚከፈልበት ንብረት አይደለም። ስፖንሰሩ እንደቀድሞው የአውታረ መረቡን የአገልግሎት ክፍያ በXOR ይከፍላል።

ለምሳሌ በግል የውሂብ ቦታው ውስጥ የአካባቢውን ቶከን ይጠቀሙ፦

```text
usage#billing.team
```

ተጠቃሚዎችን ወደ ሥርዓቱ ሲያስገቡ፣ የደንበኝነት ምዝገባቸውን ሲያድሱ ወይም ኮታ ሲመድቡላቸው `usage#billing.team` ወደ መለያቸው ያስገቡ። ከዚያ የተጠቃሚው ግብይት የሚከተሉትን በአንድ የማይከፋፈል ክዋኔ እንዲያከናውን ያድርጉ፦

1. የአካባቢውን ቶከኖች ከተጠቃሚው ወደ ስፖንሰሩ ማስተላለፍ
2. የተጠየቀውን የመተግበሪያ ክዋኔ መፈጸም
3. ስፖንሰሩ በXOR እንዲከፍል የስፖንሰሩን ፕሮግራም ይምረጡ

ለመሠረታዊ የCLI ፍተሻ የአገልግሎት ክፍያውን ስፖንሰሩ በXOR የሚሸፍንበትን የአካባቢ ቶከን ዝውውር ብቻ መሞከር በቂ ነው፦

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

በተጨባጭ ሥራ ላይ በሚውል መተግበሪያ ውስጥ በአካባቢው ቶከን የሚከፈለውን ክፍያ መፈጸሙ ዋስትና በሌለው የተለየ ግብይት አያስገቡ። ክፍያውንና የሥራ ትእዛዙን አብሮ የሚይዝ አንድ የተፈረመ ግብይት ይገንቡ፣ ወይም የሥራ ክዋኔውን ከመፈጸሙ በፊት የአካባቢውን ቶከን የሚሰበስብ የውል መግቢያ ነጥብ ያቅርቡ።

የልወጣ ፖሊሲውን በመተግበሪያዎ ወይም በውልዎ ውስጥ ያስቀምጡ፦

- እያንዳንዱ ክዋኔ ስንት የአካባቢ ቶከን ዩኒቶች እንደሚያስከፍል
- በሚገባው የአካባቢ ቶከን መጠን መሠረት ለስፖንሰሩ ምን ያህል XOR እንደሚጨመር
- የተጠቃሚው ቀሪ ሒሳብ ሳይበቃ ሲቀር ምን እንደሚሆን
- በፕሮግራሙ ካዝና ያለው ገንዘብ ወይም በጀቱ ሲያልቅ ምን እንደሚሆን

የቶከን ዝውውሩን ጨምሮ በግብይቱ ውስጥ ያለ እያንዳንዱ ትእዛዝ በፕሮግራሙ ክለሳ ውስጥ ካለ የፈቃድ ደንብ ጋር መዛመድ አለበት።

## ስፖንሰር ክፍያቸውን የሚሸፍንላቸውና ያልተሳኩ ግብይቶችን መመርመር {#debug-failed-sponsored-transactions}

ጥያቄ ውድቅ ሲሆን ምላሹ ቋሚ ኮድ፣ እንደገና መሞከር ሊጠቅም ይችል እንደሆነ የሚገልጽ መረጃ፣ የመዝገቡን ከፍታ፣ ፕሮግራሙንና ክለሳውን ይይዛል፦

| ኮድ | የሚፈትሹት ነገር |
| --- | --- |
| `program_not_found`፣ `revision_not_found` | በጥያቄው ውስጥ ያለውን የፕሮግራም ID ወይም የክለሳ ቁጥር ይፈትሹ። |
| `program_not_active`፣ `revision_not_active` | ፕሮግራሙ ተዘጋጅቶ ይጠብቃል፣ ለጊዜው ቆሟል፣ በመዘጋት ላይ ነው ወይም ሌላ ክለሳ በሥራ ላይ ነው። |
| `beneficiary_not_eligible` | ተጠቃሚው አልተመዘገበም፣ ለመስመረ ዝውውሩም የሚዛመድ ነባሪ ፕሮግራም የለም። |
| `operation_not_allowed`፣ `operation_denied` | ከአንድ ትእዛዝ ጋር የሚዛመድ የፈቃድ ደንብ የለም ወይም የሚዛመድ የክልከላ ደንብ አለ። |
| `fee_asset_not_covered` | ክለሳው ለአገልግሎት ክፍያው ምንዛሬ በጀት የለውም። |
| `program_transaction_limit_exceeded` | የአገልግሎት ክፍያው ከ`per_transaction` ይበልጣል። |
| `program_block_budget_exhausted` | ቀጣዩን ብሎክ ይጠብቁ። |
| `program_epoch_budget_exhausted`፣ `beneficiary_epoch_budget_exhausted` | ቀጣዩን ዘመን ይጠብቁ ወይም ከፍ ያለ ገደብ ያለውን ክለሳ ያንቁ። |
| `vault_insufficient` | ለፕሮግራሙ ገንዘብ ያስገቡ። ቀሪ ሒሳቡ ሁልጊዜ ከ`reserve_floor` በላይ መሆን አለበት። |
| `invalid_gas_limit`፣ `signed_limit_exceeded` | የgas ገደብና የተፈረሙ ከፍተኛ መጠኖች ከአዲስ የክፍያ ግምት ጋር። |
| `invalid_program_configuration` | የውሂብ ቦታው የራሱን የመዝገብ ሥር ያስኬዳል ወይም የፕሮግራሙ መዝገብ ግቤት ልክ አይደለም። |

ውጤቱ ግልጽ ያልሆነ መላክን ሲመረምሩ ዋናውን የግብይት ሃሽና የክፍያ እምቢታ ዝርዝሮች ያቆዩ። ምትክ ከመገንባትዎ በፊት ሁኔታውን ያረጋግጡ።

በአሠራር 2 ላይ ስህተት ሲፈልጉ ካዝናውን መልሰው ለመሙላት የሚያገለግለውን የስፖንሰሩን ለሌላ ያልተመደበ XOR እና የተጠቃሚውን የቶከን ቀሪ ሒሳብም ይፈትሹ፦

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## የስፖንሰሩን ሥራ ማስተዳደር {#operate-the-sponsor}

የስፖንሰሩን መለያ እንደ ግምጃ ቤት መለያ ይያዙት፦

- ለሙከራ መረብ፣ ለቅድመ ልቀት አካባቢና ለዋናው መረብ የተለያዩ የስፖንሰር ቁልፎችን ይያዙ
- የካዝናው ቀሪ ሒሳብ `reserve_floor` ላይ ከመድረሱ በፊት ማንቂያ እንዲላክ ያድርጉ
- ከተለካው የግብይት ፍሰት ጋር የሚጣጣሙ ገደቦችን ያዘጋጁ፣ ለ`per_beneficiary_epoch` ዝቅተኛ እሴት ይስጡ
- ስፖንሰሩ ክፍያቸውን የሚሸፍንላቸውን የመጻፍ ክዋኔዎች ብዛት በጊዜ ክፍል በመተግበሪያዎ ወይም በመግቢያ በርዎ ላይ ይገድቡ
- ተጠቃሚዎች ከውሂብ ቦታው ሲወጡ ከፕሮግራሙ ምዝገባ ይሰርዟቸው
- በእያንዳንዱ ግብይት ውጤት ውስጥ የተጠቃሚ ግብይቶችን ሃሾች፣ በአካባቢው ቶከን የተፈጸሙ ክፍያዎችንና የአገልግሎት ክፍያ ደረሰኙን ያመሳክሩ

ለአንድ ተጠቃሚ ብቻ የክፍያ ሽፋኑን ለማቆም `UnenrollFeeSponsorBeneficiary` ይጠቀሙ። ሙሉ ፕሮግራሙን ለማቆም `PauseFeeSponsorProgram` ይጠቀሙ፦

| ትእዛዝ | ውጤት |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | አዲስ የክፍያ ሽፋን ጥያቄዎችን ውድቅ ያደርጋል። ከካዝናው ገንዘብ ማውጣት ይቻላል |
| `BeginCloseFeeSponsorProgram` | ለጊዜው የቆመን ፕሮግራም የመዝጋት ሂደት ይጀምራል |
| `WithdrawFeeSponsorProgram` | ለጊዜው የቆመ ወይም በመዘጋት ላይ ያለ ፕሮግራም የካዝና ቀሪ ሒሳብን ወደ ክፍያ ተቀባዩ መለያ ይልካል |
| `CloseFeeSponsorProgram` | ፕሮግራሙን በቋሚነት ይዘጋል። ስሙን መልሶ መጠቀም አይቻልም |

Python SDK ለእያንዳንዱ ትእዛዝ እንደ `Instruction.pause_fee_sponsor_program` ያለ መገንቢያ አለው።

## ተዛማጅ ገጾች {#related-pages}

- [ከSORA Nexus የውሂብ ቦታዎች ጋር መገናኘት](/am/get-started/sora-nexus-dataspaces.md)
- [Iroha 3 በCLI ማስኬድ](/am/get-started/operate-iroha-via-cli.md)
- [ንብረቶች](/am/blockchain/assets.md)
- [ፈቃዶች](/am/blockchain/permissions.md)
- [የፈቃድ ቶከኖች](/am/reference/permissions.md)
- [የክፍያ ፖሊሲ፣ የፕሮግራም የሕይወት ዑደት እና የግምት ፕሮቶኮል](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/nexus_fee_model.md)
- [አይነት ያላቸው የስፖንሰር ፕሮግራም መመሪያዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/nexus.rs)
