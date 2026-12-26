---
translation_locale: am
translation_source: /reference/genesis.md
translation_source_hash: fb7cbad1e213e189266d3ed34a21fe60677d1c10c9b892cb3d985044b1e48d61
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የጀነሲስ ማጣቀሻ {#genesis-reference}

በአሁኑ የIroha 3 የሥራ ሂደት የ`genesis.json` ገላጭ ፋይል መረቡ ሲጀምር በሥራ ላይ የሚውሉትን የመጀመሪያ ግብይቶችና ግቤቶች ይገልጻል።

ለአቻዎች የሚሰራጨው የተፈረመ ውጤት `kagami genesis sign` የሚያመነጨው በNorito ወደ ኮድ የተቀየረ የ`.nrt` ፋይል ነው።

ይህ ገጽ የገላጭ ፋይሉን መስኮች ይዘረዝራል፣ የጀነሲስ ብሎክን በእጅ እንዴት ማመንጨት፣ መፈረምና ማሰራጨት እንደሚቻልም ያሳያል። ለሶፍትዌር ማበልጸጊያ መረብ `kagami localnet up` ይህን ሁሉ ያከናውንልዎታል። በተለያዩ ኮምፒውተሮች ላይ ለሚሠሩ አረጋጋጮች [የጀነሲስ መመሪያው](/am/guide/configure/genesis.md) እንደሚገልጸው `kagami node init` እና `kagami network create` ይጠቀሙ።

## ዋና መስኮች {#main-fields}

የጀነሲስ ገላጭ ፋይል የሚከተሉትን ሊወስን ይችላል፦

- `chain` ለሰንሰለቱ መታወቂያ
- `chain_discriminant` በገላጭ ፋይሉ ውስጥ ላሉት የመለያ ID [የI105 መረብ ቅድመ ቅጥያ](/am/reference/i105.md) ያገለግላል
- `executor` ለአማራጭ የአስፈጻሚ ማሻሻያ ባይትኮድ ዱካ
- `ivm_dir` ቀስቅሴዎችና ማሻሻያዎች ለሚጠቀሙባቸው የIVM ላይብረሪዎች
- `consensus_mode` መረቡ የሚጠቀምበትን የስምምነት ዘዴ፣ `Permissioned` ወይም `Npos`፣ ይገልጻል
- `wire_protocol_version` የስምምነት ፕሮቶኮሉን ስሪት ይገልጻል። እሴቱ `1` ነው
- `consensus_fingerprint` እንደ አማራጭ የስምምነት ግቤቶቹን ልዩ አሻራ ይይዛል
- `sumeragi_context` ሁሉም ኖዶች በጋራ መጠቀም ያለባቸውን የስምምነት ቅንብሮችን፣ ለምሳሌ የውሂብ ተገኝነት አቀማመጥንና የፖሊሲ ሃሾችን ይይዛል
- `transactions` በቅደም ተከተል ለሚቀመጡ የግቤት ዝመናዎች፣ ትእዛዞች፣ ቀስቅሴዎችና የመረብ አወቃቀር
- `crypto_admission_policy` መለያዎች ለመፈረም እንዲጠቀሙባቸው የተፈቀዱትን ስልተ ቀመሮች ይገልጻል። ይህ መስክ ግዴታ ነው

በ`transactions` ውስጥ የመረብ አወቃቀር ግቤቶች የአቻዎችን መታወቂያዎች ከየራሳቸው PoPs ጋር ያጣምራሉ፦

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

PoP ወይም የቁልፍ ይዞታ ማስረጃ አቻው ከአረጋጋጭ ማንነቱ ጋር የሚዛመደውን የግል ቁልፍ መያዙን ያሳያል። ገላጭ ፋይሉን ሲያርትዑ ማስረጃው ላይኖር ይችላል፣ ከመፈረምዎ በፊት ግን መኖር አለበት። በመረቡ አወቃቀር ውስጥ የአረጋጋጮች ብዛት በትክክል `3f + 1` መሆንና ከ4 እስከ 31 መካከል መዋል አለበት።

## ገላጭ ፋይል ማመንጨት {#generate-a-manifest}

አብነት ለማመንጨት Kagami ይጠቀሙ፦

```bash
cargo run -p iroha_kagami -- genesis generate \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

በፖሊሲው ውስጥ ላለ እያንዳንዱ ስልተ ቀመር `--allowed-signing` ይድገሙ። Kagami እርስዎ ያልጠቀሱትን ምንም አይጨምርም። የታወቀ መረብ የሰንሰለት ID፣ የብሎክ ጊዜ ቅንብርና የስምምነት ዘዴ ለመምረጥ `--profile`ን ከ`iroha3-dev`፣ `iroha3-taira` ወይም `iroha3-nexus` ጋር ይጠቀሙ።

ለይፋዊው የSORA Nexus የውሂብ ቦታ የሚጠበቀው የስምምነት ሁነታ `npos` ነው። በሌሎች የIroha 3 ማሰማሪያዎች እንደ ታለመው መገለጫ በፈቃድ ላይ የተመሠረተ ሁነታ ወይም NPoS መጠቀም ይቻላል።

## ገላጭ ፋይሉን መፈረም {#sign-the-manifest}

JSON-ን ካርትዑና ትክክለኛነቱን ካረጋገጡ በኋላ ፈርመው ለማሰማራት ዝግጁ ወደሆነ የ`.nrt` ብሎክ ይቀይሩት፦

```bash
cargo run -p iroha_kagami -- genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` የጀነሲስ ይፋዊ ቁልፍን ከገላጭ ፋይሉ ያነባል። ለማሰማራት ዝግጁ የሆነውን የተፈረመ ብሎክ ለማመንጨት በባለቤቱ እጅ ካለ አንድ አገናኝ ብቻ ካለው መደበኛ ፋይል የግል ቁልፉን ወስዶ ይጠቀማል። ፋይሉ አንድ መደበኛ የግል ቁልፍ መልቲሃሽና ወዲያው የሚከተለውን የአዲስ መስመር ምልክት መያዝ አለበት። Kagami ምሳሌያዊ አገናኞችንና ከ`0600` ውጭ ያሉ የፋይል ፈቃድ ሁነታዎችን ውድቅ ያደርጋል። ጥሬ የግል ቁልፎች በትእዛዝ መስመሩ ላይ ተቀባይነት የላቸውም። አቻዎች በውቅራቸው ውስጥ መጥቀስ ያለባቸው በውጤት የተገኘውን ፋይል ነው።

`genesis.expected_hash` የመረቡን ID ይዟል። ይህም የተፈረመው የጀነሲስ ብሎክ የተፈተሸ ሃሽ ነው። ለኖድ ኦፕሬተሮችና ለደንበኛ ሶፍትዌር ተጠቃሚዎች በሚያምኑት የግንኙነት ዘዴ ይላኩላቸው። ይህ እያንዳንዳቸው የጀነሲስ ብሎኩ የታሰበው መረብ ብሎክ መሆኑን እንዲያረጋግጡ ያስችላል።

## `iroha3d` ማዋቀር {#configure-iroha3d}

የጀርባ አገልግሎቱ የተፈረመውን የጀነሲስ ብሎክ እንዲጠቀም ዱካውን ይግለጹ፦

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

ኖዱ የተፈረመውን ፋይል ቢይዝም የሚጠበቀው ሃሽ ያስፈልጋል። `expected_hash_file` ወይም `expected_hash` ያዋቅሩ። ደንበኞች ያንኑ ፋይል እንደ `network_id_file` ይጠቀማሉ።

## ተዛማጅ መሣሪያዎች {#related-tools}

| ትእዛዝ | ዓላማ |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | ገላጭ ፋይልን መፈተሽና ልክ ያልሆኑ መታወቂያዎችን ማሳወቅ |
| `kagami genesis validate-prepared` | ገላጭ ፋይሉ፣ የተፈረመው ብሎክ፣ ፈራሚውና የመረቡ ID እርስ በርስ መዛመዳቸውን መፈተሽ |
| `kagami genesis normalize` | ገላጭ ፋይሉን በዝርዝር መዘርጋትና ግብይቶቹን በመጨረሻ ቅደም ተከተላቸው ማሳየት |
| `kagami genesis embed-pop` | በገላጭ ፋይል ላይ የቁልፍ ይዞታ ማስረጃዎችን መጨመር |
| `kagami genesis materialize` | የNPoS አረጋጋጮች በዋስትና የሚያስይዙትን ንብረት ጨምሮ መነሻ አብነቱን ማሟላት |
| `kagami verify` | ገላጭ ፋይልን በስም ከተጠቀሰ መገለጫ ጋር ማመሳከር |
| `kagami localnet generate` | የተፈረመ የጀነሲስ ብሎክ ያለው ሙሉ የአካባቢ ጥቅል ማመንጨት |
| `cargo xtask kagami-profiles` | በስም ለተጠቀሱት መገለጫዎች ጥቅሎችን ማመንጨት |

ስለ አመንጪው አተገባበርና ስለ ትእዛዞቹ ዝርዝር መረጃ ለማግኘት [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_kagami/README.md) ይመልከቱ።
