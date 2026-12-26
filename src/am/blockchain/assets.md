---
translation_locale: am
translation_source: /blockchain/assets.md
translation_source_hash: 2ed64cf36a3d8b4ba0fbe7523de6954ab76aac2f30f2632842430af44583defe
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# ንብረቶች {#assets}

በIroha ውስጥ ንብረት ማለት በመለያ የተያዘ በቁጥር የሚገለጽ ቀሪ ሒሳብ ነው። እያንዳንዱ ቀሪ ሒሳብ ወደ አንድ `AssetDefinition` ይጠቁማል። መግለጫው ንብረቱ እንዴት እንደሚሰየም፣ አዲስ ዩኒቶች እንዴት እንደሚፈጠሩለት፣ እንዴት እንደሚታይና እንደሚከፋፈል ይገልጻል።

## የንብረት ዓይነት መግለጫ {#asset-definition}

`AssetDefinition` የሚከተሉትን ይይዛል፦

- `id`፦ የንብረት ዓይነት መግለጫው መደበኛ አድራሻ
- `name`፦ ሰው በቀላሉ ሊያነበው የሚችል የማሳያ ስም
- `description`፦ ሰው በቀላሉ ሊያነበው የሚችል አማራጭ መግለጫ
- `alias`፦ በ`<name>#<domain>.<dataspace>` ወይም በ`<name>#<dataspace>` ቅርጽ የሚሰጥ አማራጭ ተለዋጭ ስም
- `spec`፦ ለቀሪ ሒሳቦች የተወሰኑ የቁጥር ትክክለኛነት ደረጃና ገደቦች
- `mintable`፦ አዲስ ዩኒቶችን የመፍጠር ፖሊሲ
- `logo`፦ አማራጭ የ`SoraFS` URI
- `metadata`፦ ማንኛውም የቁልፍና የእሴት ጥንዶችን የያዘ ሜታዳታ
- `balance_scope_policy`፦ ቀሪ ሒሳቦች በመላው አውታረ መረብ የሚያገለግሉ ወይም በውሂብ ቦታ የተገደቡ መሆናቸውን ይወስናል
- `owning_domain`፣ መግለጫው የሚገኝበት ጎራ ካለ ያንን ያመለክታል
- `owned_by`፦ መግለጫውን የመዘገበው ወይም ባለቤት የሆነው መለያ
- `total_quantity`፦ ጠቅላላ የወጣው መጠን
- `confidential_policy`፦ ዝርዝራቸው ለተሰወረ የንብረት ክዋኔዎች የሚሠራ ፖሊሲ

የንብረት ዓይነት መግለጫ ID ዝርዝራቸው የማይታይ መደበኛ አድራሻዎች ናቸው። መግለጫው ከጎራና ከስም ሲገነባ Iroha ለUX እና ለንባብ ጥያቄዎች ያንን የጎራና የስም ውህድ ሊያቆይ ይችላል። መደበኛው የጽሑፍ ቅርጽ ግን የመነጨው አድራሻ ነው።

## የንብረት ቀሪ ሒሳብ {#asset-balance}

`Asset` የሚከተሉትን ይይዛል፦

- `id`፦ የንብረት ፍቺውን፣ የያዡን መለያ እና አማራጭ የቀሪ ሒሳብ ወሰን የሚያጣምር `AssetId`
- `value`፣ አሉታዊ ሊሆን የማይችል የ`Quantity` ቀሪ ሒሳብ

ንብረቱን የያዘው መለያ መደበኛና ጎራ የሌለው ነው። የንብረት ዓይነት መግለጫው የውሂብ ቦታውን ስም ባካተተ ጎራ ሥር፣ ለምሳሌ በ`payments.universal` ሥር፣ ሊታይ ይችላል።

## አዲስ ዩኒቶችን የመፍጠር ችሎታ {#mintability}

የንብረት ዓይነት መግለጫዎች አዲስ ዩኒቶችን ለመፍጠር የሚከተሉትን አማራጮች ይደግፋሉ፦

| አማራጭ | ትርጉም |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | በስርጭት ላይ ያለው መጠን ተለዋዋጭ ነው። አዲስ የንብረት ዩኒቶችን መፍጠርና ዩኒቶችን ከስርጭት ማስወጣት በተደጋጋሚ ይቻላል። |
| `Once` | የአቅርቦቱ መጠን ቋሚ የሆነ ቶከን ነው። አዲስ ዩኒቶችን አንድ ጊዜ ብቻ መፍጠርና ከዚያ በኋላ ዩኒቶችን ከስርጭት ማስወጣት ይቻላል። |
| `Not` | የአቅርቦቱ መጠን ቋሚ የሆነ ቶከን ነው። ዩኒቶችን ከስርጭት ማስወጣት ይቻላል፣ እንደገና አዲስ ዩኒቶችን መፍጠር ግን አይቻልም። |
| `Limited(n)` | ፖሊሲው አዲስ የንብረት ዩኒቶችን ለመፍጠር የሚፈቅደው በተወሰነ ቁጥር ተጨማሪ ክዋኔዎች ብቻ ነው። |

በስርጭት ላይ ያለው መጠናቸው ለሚለዋወጥ መደበኛ ንብረቶች `Infinitely`፣ መጠናቸው ቋሚ ወይም የተገደበ ለሆነ ንብረቶች ደግሞ `Once` ወይም `Limited(n)` ይጠቀሙ። የንብረቱ አቅርቦት አስቀድሞ ካልተመሠረተ በስተቀር `Not`ን እንደ መነሻ ፖሊሲ አይጠቀሙ።

## የቀሪ ሒሳብ ወሰን {#balance-scope}

`balance_scope_policy` ቀሪ ሒሳቦች እንዴት እንደሚመደቡ ይወስናል፦

- `Global`፦ ለእያንዳንዱ የመለያና የንብረት ዓይነት መግለጫ ጥንድ አንድ የቀሪ ሒሳብ ምድብ
- `DataspaceRestricted`፦ ቀሪ ሒሳቦች እንደየውሂብ ቦታቸው ይከፋፈላሉ

አንድ የንብረት ዓይነት መግለጫ በበርካታ የNexus የውሂብ ቦታዎች ውስጥ ሲያገለግልና ቀሪ ሒሳቦቹ ግን ተለያይተው መቆየት ሲኖርባቸው ቀሪ ሒሳቦችን በውሂብ ቦታ መገደብ ይጠቅማል።

## በTaira ላይ ይሞክሩት {#try-it-on-taira}

እነዚህ ለንባብ ብቻ የሚያገለግሉ ጥሪዎች በይፋዊው የTaira የሙከራ መረብ ላይ በእርግጥ የሚገኙ የንብረት ዓይነት መግለጫዎችን ያሳያሉ፦

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

በአሁኑ ጊዜ በTaira ላይ ለአገልግሎት ክፍያ የሚያገለግለውን የXOR የንብረት ዓይነት መግለጫ ይፈልጉ፦

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

ሜታዳታ የያዙ መግለጫዎችን ይፈልጉ፦

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

ሦስቱም ምሳሌዎች የንባብ ክዋኔዎች ናቸው። በTaira ላይ አዲስ የንብረት ዩኒቶችን ለመፍጠር፣ ዩኒቶችን ከስርጭት ለማስወጣት ወይም ንብረት ለማስተላለፍ ከሙከራ ቶከን ማከፋፈያው ገንዘብ የገባለት መለያና በ[ከSORA Nexus የውሂብ ቦታዎች ጋር መገናኘት](/am/get-started/sora-nexus-dataspaces.md) ውስጥ የተገለጸውን የጥንቃቄ እርምጃዎች ያካተተ ሂደት ይጠቀሙ።

እያንዳንዱ የ`ledger asset mint`፣ የ`burn` እና የ`transfer` ትእዛዝ የአገልግሎት ክፍያ ከፋይ ይፈልጋል። ከፈራሚው መለያ ለመክፈል `--fee-payer authority` ይጠቀሙ።

## ትእዛዞች {#instructions}

የIroha ልዩ ትእዛዞችን በመጠቀም ንብረቶችን መመዝገብ፣ አዲስ ዩኒቶችን መፍጠር፣ ዩኒቶችን ከስርጭት ማስወጣትና ንብረቶችን ማስተላለፍ ይቻላል፦

- [`Register` እና `Unregister`](/am/blockchain/instructions.md#un-register)
- [`Mint` እና `Burn`](/am/blockchain/instructions.md#mint-burn)
- [`Transfer`](/am/blockchain/instructions.md#transfer)
- [`SetKeyValue` እና `RemoveKeyValue`](/am/blockchain/instructions.md#setkeyvalue-removekeyvalue)

በነባሪነት የሚከተሉት ደንቦች ይሠራሉ፦

| ድርጊት | ማን ሊፈጽመው ይችላል? | ለሌሎች መለያዎች የሚያስፈልጉ የፈቃድ ቶከኖች |
| --- | --- | --- |
| በጎራ ውስጥ መግለጫ መመዝገብ | የጎራው ባለቤት | የለም |
| አዲስ ዩኒቶችን መፍጠር | የመግለጫው ባለቤት | `CanMintAssetWithDefinition`፣ `CanMintAssetToAccount` |
| ዩኒቶችን ከስርጭት ማስወጣት | የቀሪ ሒሳቡ ወይም የመግለጫው ባለቤት | `CanBurnAsset`፣ `CanBurnAssetWithDefinition` |
| ቀሪ ሒሳብ ማስተላለፍ | የቀሪ ሒሳቡ ባለቤት | `CanTransferAsset`፣ `CanTransferAssetWithDefinition` |

የመግለጫው ባለቤት በመለያዎች ላይ ገደብ ሊጥልም ይችላል። ዝውውሮችን ሊከለክል፣ በተወሰነ ጊዜ ውስጥ ሊወጣ የሚችለውን መጠን ወይም የቀሪ ሒሳቡን መጠን ሊገድብ ይችላል። [የንብረት ዝውውር መቆጣጠሪያዎች](/am/blockchain/financial-instruments.md#asset-transfer-controls) የሚለውን ይመልከቱ።

እነዚህንም ይመልከቱ፦

- [የCLI መመሪያ](/am/get-started/operate-iroha-via-cli.md)
- [ደረጃ በደረጃ የሚሰጥ የRust ትምህርት](/am/guide/tutorials/rust.md)
- [ደረጃ በደረጃ የሚሰጥ የPython ትምህርት](/am/guide/tutorials/python.md)
- [ደረጃ በደረጃ የሚሰጥ የJavaScript/TypeScript ትምህርት](/am/guide/tutorials/javascript.md)
- [የውሂብ ሞዴል](/am/blockchain/data-model.md)
- [NFT](/am/blockchain/nfts.md)
- [አብሮገነብ የንብረት ኤስክሮ](/am/blockchain/escrow.md)
- [የፋይናንስ መሣሪያዎች](/am/blockchain/financial-instruments.md)
