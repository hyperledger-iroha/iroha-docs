---
translation_locale: am
translation_source: /cookbook/fungible-assets.md
translation_source_hash: 47472fee2a30c391514e7f0dd2018d5bc332986b809feaf637fd090b1f980eea
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# እርስ በርስ የሚተካኩ ንብረቶች {#fungible-assets}

## ውጤት {#outcome}

የራስዎን ቶከን ይፍጠሩ። በTaira ላይ አሁን ያሉትን የንብረት ዓይነት መግለጫዎች ይመርምሩ። ከዚያ በተፈጠረው የአካባቢ አውታረ መረብ ላይ ንብረት ይመዝግቡ፣ አዲስ ዩኒቶችን ይፍጠሩ፣ ያስተላልፉ፣ ከስርጭት ያስወጡና ቀሪ ሒሳቦቹን ይፈትሹ። የኮድ ምሳሌው ቅድመ ቅጥያ የሌላቸውን መደበኛ የBase58 የንብረት ዓይነት መግለጫ ID፣ ጎራቸው የተገለጸ ተለዋጭ ስሞችን፣ ጎራ የሌላቸውን የI105 መለያ ID እና በግልጽ የተመረጠ የአገልግሎት ክፍያ አከፋፈል ይጠቀማል።

## ቅድመ ሁኔታዎች {#prerequisites}

- `curl`፣ `jq`፣ Node.js 24 እና የአሁኑ ስሪት የ`iroha`፣ `kagami` እና `musubi` ሁለትዮሽ ፋይሎች።
- ለንባብ ብቻ የሚያገለግል የTaira መዳረሻ።
- የመጻፍ ሂደቱን ደረጃ በደረጃ ለመከተል በ[Iroha ማስጀመር](/am/get-started/launch-iroha.md) የተፈጠረ የአካባቢ አውታረ መረብ፣ `./localnet/client.toml` እና በ`http://127.0.0.1:8080` ላይ የሚሠራ Torii።

## ደረጃዎች {#steps}

### 1. ያለ ፈራሚ በTaira ላይ ያሉ የንብረት ዓይነት መግለጫዎችን ይመርምሩ {#_1-inspect-taira-definitions-without-a-signer}

የንብረት ፍቺዎች ግልጽ ያልሆነ Base58 መታወቂያ፣ የማሳያ ስም፣ የንብረት አሰጣጥ ፖሊሲ፣ የቁጥር ልኬት፣ አማራጭ ተለዋጭ ስም፣ ባለቤት፣ አማራጭ ባለቤት ጎራ ወይም የውሂብ ቦታ፣ የቀሪ ሒሳብ ፖሊሲ እና አጠቃላይ ብዛት ይይዛሉ። ተጨባጩ ቀሪ ሒሳብ እንዲሁም የያዢውን መለያ እና አማራጭ የውሂብ ቦታ ወሰን ያካትታል።

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' \
  'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[]
    | [.id, .name, .mintable, (.spec.scale // "unconstrained"), .total_quantity]
    | @tsv'
```

```js [Node.js]
const response = await fetch(
  'https://taira.sora.org/v1/assets/definitions?limit=10',
  { headers: { Accept: 'application/json' } },
)
if (!response.ok) throw new Error(`Taira returned HTTP ${response.status}`)

const { items } = await response.json()
for (const definition of items) {
  console.log({
    id: definition.id,
    name: definition.name,
    mintable: definition.mintable,
    total: definition.total_quantity,
  })
}
```

:::

የJavaScript ምሳሌውን በ`node taira-assets.mjs` ያስኪዱ። ይፋዊ የንብረት ID ቅድመ ቅጥያ የሌላቸው የBase58 እሴቶች ናቸው። እንደ `cookbook_credit#docs.universal` ያለ ለንባብ ቀላል እሴት ከእነዚህ ID አንዱን ለማግኘት የሚያገለግል ተለዋጭ ስም ነው።

### 2. በአካባቢዎ ኃላፊነት ያለበትን መለያና ተቀባዩን ያዘጋጁ {#_2-prepare-the-local-authority-and-destination}

እያንዳንዱ የንብረት ዓይነት መግለጫ የሚመዘገበው የፈጠረው መለያ ባለቤት በሆነበት ጎራ ውስጥ ነው። ለአካባቢው ደንበኛ መለያ ጎራ ያግኙ፦

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

ከደንበኛው ይፋዊ ቁልፍ የመለያውን ID ያመንጩ፣ ከዚያም ንብረቱን የሚቀበል ሁለተኛ መለያ ይፍጠሩ። የግል ቁልፍ አይታተምም።

```bash
LOCAL_CONFIG='./localnet/client.toml'

SOURCE_KEY="$(awk -F'"' '/^public_key/ {print $2}' "$LOCAL_CONFIG")"
SOURCE_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$SOURCE_KEY")"

kagami advanced client-configs --base-config "$LOCAL_CONFIG" \
  --out-dir ./localnet/asset-accounts --names alice
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/asset-accounts/alice.toml)"
DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account register --id "$DESTINATION_ACCOUNT"
```

በዚህ መረብ ላይ ሌላ የኮድ ምሳሌ አስኪደው ከሆነ የ`musubi`፣ `kagami` እና `account register` ትእዛዞችን ይዝለሉና የተለዋዋጮቹን እሴቶች ብቻ ይወስኑ።

### 3. በቁጥር የሚለካ የንብረት ዓይነት መግለጫ ይመዝግቡ {#_3-register-a-numeric-definition}

እንደ `cookbook_credit#docs.universal` ያለ ተለዋጭ ስም ሰዎች በBase58 ID ፋንታ ለንባብ ቀላል ስም እንዲጠቀሙ ያስችላል። የጎራው ባለቤት በጎራው ውስጥ የንብረት ተለዋጭ ስሞችን ለማስተዳደር ለራሱ ፈቃድ መስጠት ይችላል፦

```bash
printf '%s' '{
  "name": "CanManageAssetDefinitionAlias",
  "payload": {"scope":{"scope":"domain","value":"docs.universal"}}
}' | iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  account permission grant --id "$SOURCE_ACCOUNT"
```

CLI የሚቀበለው `payload` ያለ ክፍተት በ[መደበኛ JSON](/am/blockchain/metadata.md#json-input-for-the-cli) ቅርጽ ሲቀርብ ብቻ ነው።

መግለጫውን ይመዝግቡ። የልኬት እሴት `2` ከአስርዮሽ ነጥቡ በኋላ ሁለት አሃዞችን ይፈቅዳል። `--mint-once` ካልጨመሩ ነባሪው የ`Infinitely` ፖሊሲ ይጸናል።

```bash
ASSET_DEFINITION_ID='66owaQmAQMuHxPzxUN3bqZ6FJfDa'
ASSET_ALIAS='cookbook_credit#docs.universal'

iroha --config "$LOCAL_CONFIG" \
  --machine \
  --fee-payer authority \
  ledger asset definition register \
  --id "$ASSET_DEFINITION_ID" \
  --domain docs.universal \
  --name cookbook_credit \
  --description 'Local cookbook credit' \
  --alias "$ASSET_ALIAS" \
  --scale 2
```

ይህ ID ለግል መረብ የቀረበ ምሳሌ ነው። በTaira ላይ የሚመዘገብ መግለጫ የራሱ ID እና መለያዎ በዚያው በኪራይ የያዘው ጎራ ያስፈልገዋል። በRust ውስጥ `AssetDefinitionId::derive_from_components(domain, name)` ከጎራዎና ከንብረቱ ስም ትክክለኛ ID ያመነጫል።

### 4. አዲስ ዩኒቶችን ይፍጠሩ፣ ያስተላልፉና ከስርጭት ያስወጡ {#_4-mint-transfer-and-burn}

ሁሉም የመጻፍ ትእዛዞች ለግብይቱ ኃላፊነት ያለበትን መለያ የአገልግሎት ክፍያውን እንዲከፍል በግልጽ ይመርጣሉ። CLI ከመፈረሙ በፊት ለዚያው ግብይት የአገልግሎት ክፍያ ግምት ያገኛል፣ በነባሪም ውጤቱን ይጠብቃል።

```bash
iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset mint \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 100.00

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset transfer \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --to "$DESTINATION_ACCOUNT" \
  --quantity 25.50

iroha --config "$LOCAL_CONFIG" \
  --machine --fee-payer authority \
  ledger asset burn \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT" \
  --quantity 10.00
```

ዩኒቶቹን ከስርጭት ካስወገዱ በኋላ የላኪው ቀሪ ሒሳብ `64.50`፣ የተቀባዩ ቀሪ ሒሳብ `25.50` እና ጠቅላላ መጠኑ `90.00` እንዲሆን ይጠብቁ።

::: warning የፈቃድ ወሰን

በ Taira ላይ ለእያንዳንዱ የመጻፍ ክዋኔ `--fee-payer authority` ይጠቀሙ፤ CLI ከመፈረሙ በፊት ትክክለኛውን ክፍያ በ Taira የክፍያ ንብረት የሚገልጽ የክፍያ ዋጋ ግምት ያቀርባል። ምዝገባ የፍቺውን `--domain` በባለቤትነት መያዝን ይጠይቃል፣ ተለዋጭ ስም ደግሞ `CanManageAssetDefinitionAlias` ያስፈልገዋል። ማውጣት ፍቺውን በባለቤትነት መያዝን ወይም `CanMintAssetWithDefinition` ወይም `CanMintAssetToAccount` መያዝን ይጠይቃል፤ ማስተላለፍ እና ማጥፋት በምንጩ ቀሪ ሂሳብ ላይ የፍቃድ ዋና ያስፈልጋቸዋል። በቴስትኔት የተደገፈ መለያ በራስ-ሰር ሰጪ አይደለም።

:::

## ማረጋገጥ {#verify}

ሁለቱንም ተጨባጭ ቀሪ ሒሳቦች ያንብቡ፣ ከዚያም መግለጫውን ያንብቡ። ስኬቱ የሚረጋገጠው ከግብይቱ በኋላ ያለውን ሁኔታ በሚያሳዩት በእነዚህ የንባብ ጥያቄዎች ነው። ግብይቱ መግባቱን የሚያሳይ ደረሰኝ ብቻውን በቂ አይደለም። የመጨረሻው ትእዛዝ ንብረቱን የያዙትን ሁሉ ይዘረዝራል፦

```bash
iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$SOURCE_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset get \
  --definition "$ASSET_DEFINITION_ID" \
  --account "$DESTINATION_ACCOUNT"

iroha --config "$LOCAL_CONFIG" ledger asset definition get \
  --id "$ASSET_DEFINITION_ID"

iroha --config "$LOCAL_CONFIG" ledger asset holders \
  --definition-alias "$ASSET_ALIAS" --select account_id,quantity
```

የመተግበሪያው ማረጋገጫ ፍተሻዎች ቁጥራዊ እሴቶችን ማነጻጸር ያለባቸው ነጥባቸው ቋሚ በሆነ የአስርዮሽ ቅርጽ እንጂ ነጥባቸው በሚንቀሳቀስ ሁለትዮሽ ቅርጽ አይደለም። ከመለያው በተጨማሪ የንብረት ዓይነት መግለጫውን ID ማረጋገጥም ይገባቸዋል።

## ችግሮችን መፍታት {#troubleshooting}

- `#` የያዘ ID ተለዋጭ ስም ወይም የተወሰነ ቀሪ ሒሳብን በቀጥታ የሚገልጽ ጽሑፍ እንጂ መደበኛ የንብረት ዓይነት መግለጫ ID አይደለም። የBase58 እሴቱን ብቻ ከ`--definition` ጋር ይጠቀሙ ወይም ከመግለጫው ጋር የተያያዘውን ተለዋጭ ስም በ`--definition-alias` ያስተላልፉ።
- የ`Scale` ስህተቶች በመጠኑ ውስጥ ከአስርዮሽ ነጥቡ በኋላ ያሉት አሃዞች መግለጫው ከሚፈቅደው በላይ መሆናቸውን ያሳያሉ።
- ጥያቄው በ`Mintability` ምክንያት ውድቅ ከሆነ የ`Once`፣ የ`Not` ወይም የ`Limited(n)` ፖሊሲ አዲስ ዩኒቶችን ለመፍጠር ያስቀመጠው ገደብ ላይ ተደርሷል ወይም ፖሊሲው አዲስ ዩኒቶችን መፍጠር ይከለክላል ማለት ነው። ታሪኩን መልሰው አይጻፉ። የንብረት ዓይነት መግለጫው የንባብ ጥያቄ የመለሰውን ፖሊሲ ይጠቀሙ።
- በነባሪ ወዳልተመዘገበ የመለያ ID ንብረት ሲያስተላልፉ መለያው ይፈጠራል። መረቡ ይህን ሊያሰናክል ስለሚችል በደረጃ 2 መጀመሪያ የመድረሻው መለያ ይመዘገባል።
- `Can't register asset definition` ማለት ፈራሚው በ`--domain` የተገለጸው ጎራ ባለቤት አይደለም ማለት ነው። `CanManageAssetDefinitionAlias` የሚጠቅስ ስህተት ከታየ ተለዋጭ ስም የማስተዳደር ፈቃድ አልተሰጠም።
- የአገልግሎት ክፍያው ውድቅ የሚደረገው ትእዛዙ ከመፈጸሙ በፊት ነው። ከፋዩን ይምረጡና የXOR ቀሪ ሒሳቡን ይፈትሹ።
- በአካባቢዎ ለመጠቀም የተወሰነው የንብረት ዓይነት መግለጫ ቀደም ሲል ባደረጉት ሙከራ ተፈጥሮ አሁንም ካለ አዲስ የአካባቢ አውታረ መረብ ፈጥረው ያስጀምሩ ወይም ባለው ሁኔታ ይቀጥሉ። በBase58 ID ምትክ ቅርጹ የተዛባ የዘፈቀደ ሕብረቁምፊ ፈጽሞ አያስገቡ።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የንብረት የሕይወት ዑደት የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/asset.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት በRust ንብረቶችን የመፍጠር ምሳሌዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [ንብረቶች](/am/blockchain/assets.md)
- [ትእዛዞች](/am/blockchain/instructions.md)
- [የፈቃድ ቶከኖች](/am/reference/permissions.md)
- [JavaScript እና TypeScript](/am/guide/tutorials/javascript.md)
