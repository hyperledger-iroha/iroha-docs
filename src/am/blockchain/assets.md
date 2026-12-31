---
translation_locale: am
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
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
- `balance_scope_policy`፦ ቀሪ ሒሳቦች አጠቃላይ ወይም በውሂብ ቦታ የተገደቡ መሆናቸውን ይወስናል
- `owning_domain`፣ መግለጫው የሚገኝበት ጎራ ካለ ያንን ያመለክታል
- `owned_by`፦ መግለጫውን የመዘገበው ወይም ባለቤት የሆነው መለያ
- `total_quantity`፦ ጠቅላላ የወጣው መጠን
- `confidential_policy`፦ ዝርዝራቸው ለተሰወረ የንብረት ክዋኔዎች የሚሠራ ፖሊሲ

የንብረት ዓይነት መግለጫ ID ዝርዝራቸው የማይታይ መደበኛ አድራሻዎች ናቸው። መግለጫው ከጎራና ከስም ሲገነባ Iroha ለUX እና ለንባብ ጥያቄዎች ያንን የጎራና የስም ውህድ ሊያቆይ ይችላል። መደበኛው የጽሑፍ ቅርጽ ግን የመነጨው አድራሻ ነው።

## የንብረት ቀሪ ሒሳብ {#asset-balance}

`Asset` የሚከተሉትን ይይዛል፦

- `id`፦ የንብረት ፍቺውን፣ የያዡን መለያ እና አማራጭ የቀሪ ሒሳብ ወሰን የሚያጣምር `AssetId`
- `value`፣ አሉታዊ ሊሆን የማይችል የ`Quantity` ቀሪ ሒሳብ

የንብረቱ ያዥ መለያ ቀኖናዊ እና ጎራ የሌለው ነው። የንብረቱ ፍቺ በውሂብ ቦታው በተለየ ጎራ፣ ለምሳሌ `payments.universal`፣ ስር ሊወከል ይችላል።

መጀመሪያ የንብረቱ ትርጉም ባለቤት ያስመዘገበው መለያ ነው። በመነሻ ብሎኩ ውስጥ የንብረቱን ትርጉም ለግምጃ ቤቱ፣ ጎራውን ደግሞ ለባለአደራው ይመድቡ። ከመነሻ ብሎኩ በኋላም ግምጃ ቤቱ የማውጣት ሥልጣኑን ይይዛል። ጎራውን ማስተላለፍ አዲስ የንብረት አሃድ የመፍጠር መብት አይሰጥም፣ የደንበኞችንም ቀሪ ሂሳብ አያንቀሳቅስም።

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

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
- `DataspaceRestricted`፦ ቀሪ ሒሳቦች በውሂብ ቦታ አውድ መሠረት ይከፈላሉ

ተመሳሳይ የንብረት ፍቺ በበርካታ የSORA Nexus ውሂብ ቦታዎች ሲጠቀም ነገር ግን ቀሪ ሒሳቦቹ ተለይተው መቆየት ሲኖርባቸው፣ በውሂብ ቦታ የተገደቡ ቀሪ ሒሳቦች ጠቃሚ ናቸው።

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

ሦስቱም ምሳሌዎች የንባብ ክዋኔዎች ናቸው። በTaira ላይ ንብረቶችን ለማውጣት፣ ለማቃጠል ወይም ለማስተላለፍ ከፋውሴት ገንዘብ የተሞላለት መለያ እና [በTaira እና Minamoto በመጠቀም በSORA Nexus ላይ መገንባት](/am/get-started/sora-nexus-dataspaces.md) በሚለው ገጽ ያለውን የተጠበቀ ሂደት ይጠቀሙ።

በTaira ላይ ክፍያ ለሚፈልግ የንብረት ምሳሌ፣ በመጀመሪያ በ[በTaira ላይ የሙከራ አውታረ መረብ XOR ማግኘት](/am/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) ያለውን ቀድሞ የማዘጋጀት ፋውሴት ሂደት ተጠቅመው የፈራሚውን መለያ ይሙሉ። ከዚያ በ`ledger asset mint`፣ `ledger asset burn` እና `ledger asset transfer` ትዕዛዞች ላይ `--fee-payer authority` ይስጡ፤ CLI ከመፈረም በፊት ትክክለኛውን ክፍያ በTaira የክፍያ ንብረት ያስላል:

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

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
