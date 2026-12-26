---
translation_locale: am
translation_source: /help/configuration-issues.md
translation_source_hash: f351249e7285c7dda7568a2ac4c0baf00e04eba62b246634e6974040d2d84ed5
translation_status: machine-validated
translation_engine: gpt-6.3-astra+codex
---

# የውቅር ችግሮችን መፍታት {#troubleshooting-configuration-issues}

መጀመሪያ በስተጀርባ የሚሠራው ፕሮግራም ውቅሩን እንዲፈትሽ ያድርጉ። ያገኘውን የመጀመሪያ ችግር ያሳውቃል፣ ኖዱንም አያስነሳም፦

```bash
iroha3d --config node/config.toml --check-config
```

በሥራ ላይ የሚውለውን ውቅርና የሚገኘውን የጀነሲስ ውሂብ ትክክለኛነት ያረጋግጡ። ከዚያም የአውታረ መረብ ሶኬቶችን ከአድራሻ ጋር ሳያያይዙ ይውጡ። ውቅሩና ጀነሲሱ ትክክል ከሆኑ የጀርባ አገልግሎቱ `Ready` ያሳያል። ውቅሩ ትክክል ሆኖ የጀነሲስ ብሎክ በአካባቢው ካልተገኘ ደግሞ `Pending` ያሳያል። ልክ ኖዱ ለሥራ ሲነሳ እንደሚደረገው፣ የSoraNet ማጓጓዣ ወይም የዥረት ስርጭት ማንነት ከጎደለ በቅድሚያ ይፈጠራል።

[ቁልፎቹን መፈተሽ](./overview.md#check-the-keys)

## በDocker Compose ቅንብር ላይ ያለ ጊዜው ያለፈበት የጀነሲስ ብሎክ {#outdated-genesis-on-a-docker-compose-setup}

የIroha የDocker Compose ስሪትን ሲጠቀሙ ከአቻ ኮንቴይነሮቹ አንዱ `Error occurred while reading genesis block` ወይም `Signed genesis policy mismatch` በሚል ስህተት ሥራ ሊያቆም ይችላል። ይህ ብዙውን ጊዜ አቻው፣ የተፈረመው የጀነሲስ ፋይልና የተመነጨው ውቅር ከተለያዩ የIroha ክለሳዎች ወይም Kagami በተለያዩ ጊዜያት በማስኬድ እንደተዘጋጁ ያመለክታል።

ብልሽቱን ለመመርመር እነዚህን ደረጃዎች ይከተሉ፦

1. በአሁኑ ጊዜ እየሠሩ ያሉትን ኮንቴይነሮች ለማየት `docker ps` ይጠቀሙ። እንደ ተመነጨው መገለጫ ቢለያይም ብዙውን ጊዜ የሚያዩት `hyperledger/iroha:dev` ኮንቴይነሮችን ነው። ነባሪው የDocker Compose መገለጫ አራት የአቻ ኮንቴይነሮችን ይዟል። ለእርስዎ የተመነጨው `docker-compose.yml` ግን ሊለይ ይችላል።

2. የክንውን መዝገቦቹን ይፈትሹና ከእነዚህ ስህተቶች አንዱ እንዳለ ይፈልጉ። Iroha በ`docker compose up -d` ትእዛዝ በስተጀርባ እንዲሠራ ካስነሱት `docker compose logs` ትእዛዝን ይጠቀሙ።

ችግሩን የሚፈቱበት መንገድ እንደ Iroha አጠቃቀምዎ ይለያያል። ይህ ለቀላል ማሳያ ብቻ ከሆነና የአቻዎቹን ውሂብ ማቆየት ካላስፈለገዎት በአንድነት የሚሠሩትን አገልግሎቶች ያቁሙ፣ የቀድሞውን ጥቅል ከሁኔታ ውሂቡ ጋር ይሰርዙና በKagami ተዛማጅ ጥቅል ያመንጩ። የመያዣውን ምስልና Kagami ከአንድ የIroha ክለሳ ይገንቡ፦

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

ከዚያ እንደገና ያስነሱና ዳግም የተመነጨውን `./localnet/client.toml` ይጠቀሙ።

መዝገቡን ማቆየት ካስፈለገዎት የጀነሲስ ፋይሎችን አይንኩ። አውታረ መረቡ ሲፈጠር ጥቅም ላይ የዋሉትን `genesis.signed.nrt`፣ `genesis.expected_hash` እና የአቻውን ውቅር እንደነበሩ ይመልሱና አቻውን እንደገና ያስነሱ። የአቻውን `state` ማውጫ አይሰርዙ።

::: info

በሥራ ላይ ባለ አውታረ መረብ ላይ የጀነሲስ ብሎክን መተካት አይችሉም። የተለየ የተፈረመ የጀነሲስ ብሎክ ሌላ አውታረ መረብ ይፈጥራል።

:::

## የተፈረመው የጀነሲስ ብሎክ ፖሊሲ አለመዛመድ {#signed-genesis-policy-mismatch}

ይህ ስህተት በኖዱ ፋይል ውስጥ ያለ የስምምነት ቅንብር እሴት በተፈረመው የጀነሲስ ብሎክ ውስጥ ካለው እሴት እንደሚለይ ያሳያል። የትኛው ቅንብር እንደሆነ ኖዱን ይጠይቁ፦

```bash
iroha3d --config node/config.toml --check-config
```

`nexus-amx-context.v1.bin` ከተፈረመው የጀነሲስ ፋይል ጋር በአንድ ማውጫ ውስጥ ካለ ሪፖርቱ እሴቱ የሚለይበትን እያንዳንዱን የ`nexus` መስክ በስም ይጠቅሳል። ከአውታረ መረቡ ጋር የመጣውን የጋራ `network.toml` ፋይል እንደነበረ ይመልሱ። ሪፖርቱ ምንም የ`nexus` መስክ ካልጠቀሰ `chain`፣ `gov` እና `oracle` ይፈትሹ።

## የማይታወቁ ግቤቶች {#unknown-parameters}

`iroha3d` የማያውቃቸውን ቁልፎች ውድቅ ያደርጋል። አጻጻፉን ያስተካክሉ ወይም ቁልፉን ያስወግዱ። እያንዳንዱ እሴት ከየትኛው ፋይል እንደመጣ ለማየት `--trace-config` ያክሉ።

## የግልና የይፋዊ ቁልፎች መልቲሃሽ ቅርጸት {#multihash-format-of-private-and-public-keys}

[የደንበኛ ውቅር](/am/guide/configure/client-configuration.md) የሚለውን ገጽ ሲመለከቱ ቁልፎቹ በ[መልቲሃሽ ቅርጸት](https://github.com/multiformats/multihash) እንደተሰጡ ያስተውላሉ።

ቁልፉን Kagami ወይም CLI እንዳተመው ሳይቀይሩ ይቅዱ። የመጀመሪያዎቹ ቁምፊዎች ስልተ ቀመሩንና የቁልፉን ርዝመት ስለሚያመለክቱ አያስወግዷቸው፦

| ቅድመ ቅጥያ | የይፋዊ ቁልፍ ስልተ ቀመር |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

በብዛት የሚከሰቱት ስህተቶች እነዚህ ናቸው፦

- **ሕብረቁምፊውን በራስዎ መፍታት።** ጽሑፉን ለSDK የቁልፍ ተንታኝ ያስተላልፉ። ከቅድመ ቅጥያው በኋላ ያሉት የአሥራ ስድስትዮሽ አሃዞች ጥሬው ቁልፍ ናቸው፣ ተንታኙ ግን ቅድመ ቅጥያው ያስፈልገዋል።
- **ሁለቱን ቁልፎች ማምታታት።** የግል ቁልፍ ቅድመ ቅጥያ የዚያው ስልተ ቀመር ይፋዊ ቁልፍ ካለው ቅድመ ቅጥያ ይለያል።
- **ጥንድ ያልሆኑ ቁልፎችን መጠቀም።** ደንበኞችና ኖዶች ውቅሩን ሲጭኑ ሁለቱን ቁልፎች ያነጻጽራሉ። ካልተዛመዱ አይነሱም።

ተንታኙ ቅርጸቱ ትክክል የሆነ ማንኛውንም ቁልፍ ይቀበላል። ቁልፉ የሌላ መለያ መሆኑን ሊነግርዎት አይችልም። ቁልፎቹ ቢጫኑም ግብይቶች ውድቅ የሚደረጉ ከሆነ መለያው በዚህ አውታረ መረብ ላይ መመዝገቡን ያረጋግጡ።
