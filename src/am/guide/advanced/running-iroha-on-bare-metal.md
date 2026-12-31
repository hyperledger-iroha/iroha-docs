---
translation_locale: am
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# Iroha በቀጥታ በኮምፒውተር ላይ ማስኬድ {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

አቻዎችን በDocker Compose በኩል ከማስኬድ ይልቅ በቀጥታ በአስተናጋጅ ኮምፒውተሮች ላይ ማስኬድ ሲፈልጉ ይህን የሥራ ሂደት ይጠቀሙ። Kagami እርስ በርሳቸው የሚዛመዱ የጀነሲስ ብሎክ፣ የአቻ ውቅሮች፣ የደንበኛ ውቅርና ማስነሻና ማቆሚያ ስክሪፕቶች ይጽፋል።

## 1. ሁለትዮሽ ፋይሎቹን ይገንቡ {#_1-build-the-binaries}

ከዋናው የIroha የኮድ ማከማቻ ውስጥ፦

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

ይህ የሚከተሉትን ያመነጫል፦

- ለአቻው የጀርባ አገልግሎት `target/release/iroha3d`
- ለCLI `target/release/iroha`
- `target/release/kagami` ቁልፍ፣ የጀነሲስ ብሎክ፣ የአካባቢ አውታረ መረብና ሌሎች አውታረ መረቦች ለመፍጠር

## 2. የአካባቢ አውታረ መረብ ይፍጠሩ {#_2-generate-a-local-network}

አራት አቻዎች ያሉት የIroha 3 የአካባቢ አውታረ መረብ ይፍጠሩ፦

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

የውጤት ማውጫው አዲስ ወይም ባዶ መሆን አለበት። ከዚያ በውስጡ የተፈጠሩት `genesis.json`፣ `genesis.signed.nrt`፣ ለእያንዳንዱ አቻ አንድ `peerN.toml` ፋይል፣ `client.toml`፣ አጋዥ ስክሪፕቶችና ለዚያ ጥቅል ትክክለኛዎቹን ትእዛዞች የያዘ የተፈጠረ `README.md` ይገኛሉ። የእያንዳንዱ አቻ ቁልፎችና ሁኔታ በ`nodes/peerN/` ውስጥ ይገኛሉ።

አቻ `0` የTorii አገልግሎትን በፖርት 8080፣ የP2P አገልግሎትን ደግሞ በፖርት 1337 ይሰጣል። እያንዳንዱ ተከታይ አቻ ቀጣዩን ፖርት ይጠቀማል። ፖርቶቹን ለመቀየር `--base-api-port` እና `--base-p2p-port` ይጠቀሙ።

::: tip

`kagami localnet up` አራት አረጋጋጮች ያሉትን አውታረ መረብ ፈጥሮ ያስነሳል። Kagami አውታረ መረቡን ያስተዳድርልዎታል። በአንድ አፈጻጸምና በሚቀጥለው መካከል መዝገቡን ያቆያል። ለማንቀሳቀስ `kagami localnet status`፣ `logs` እና `down`፣ ከአገልግሎት ለማውጣት ደግሞ `kagami localnet reset <NAME>` ይጠቀሙ።

:::

## 3. አቻዎችን ያስነሱ {#_3-start-peers}

ጊዜያዊ የአካባቢ አውታረ መረብ ከፈጠሩ አብሮ የተፈጠረውን ስክሪፕት ይጠቀሙ፦

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

ስክሪፕቱ የሚያስነሳውን የ`iroha3d` ሁለትዮሽ ፋይል ለመምረጥ `IROHAD_BIN` ያዋቅሩ። እያንዳንዱ አቻ የክንውን መዝገቡን በ`peerN.log` ውስጥ ይጽፋል።

እያንዳንዱን አቻ እንደ systemd ካለ የሂደት አስተዳዳሪ ጋር ማገናኘት ካስፈለገዎት እያንዳንዱን በ`iroha3d --config <file>` ያስነሱ። ለየአቻው የተለዩ የውቅር ፋይል፣ የግል ቁልፎች፣ የማከማቻ ማውጫና ፖርቶች ይጠቀሙ።

## 4. አውታረ መረቡን ያስኪዱ {#_4-operate-the-network}

የተፈጠረውን የደንበኛ ውቅር ይጠቀሙ፦

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

የተፈጠረውን የአካባቢ አውታረ መረብ በሚከተለው ያቁሙ፦

```bash
bash ./localnet/stop.sh
```

## 5. አቻዎችን በተለያዩ አስተናጋጅ ኮምፒውተሮች ላይ ያስኪዱ {#_5-run-peers-on-separate-hosts}

የአካባቢ አውታረ መረብ ሁሉንም ቁልፎች በአንድ ኮምፒውተር ላይ ስለሚያስቀምጥ ለሶፍትዌር ልማት ብቻ ይጠቀሙበት። ለተለያዩ አስተናጋጅ ኮምፒውተሮች `kagami node init` በእያንዳንዳቸው ላይ ያስኪዱ፣ `kagami network create` ደግሞ አንድ ጊዜ ያስኪዱ። ምንም የግል ቁልፍ ከአስተናጋጅ ኮምፒውተሩ አይወጣም። [የመጀመሪያዎቹን አረጋጋጮች መፍጠር](/am/guide/configure/peer-management.md#create-the-first-validators) የሚለውን ይከተሉ።

አዲስ አውታረ መረብ ለመጀመሪያ ጊዜ ሲነሳ አንድ ተጨማሪ የትእዛዝ አማራጭ ያስፈልጋል፦

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

ይህን አማራጭ በsystemd አሃድ ውስጥ አያካትቱ። በቀጣይ በሚያስነሱበት ጊዜ ሁሉ የሚከተለውን ብቻ ይጠቀሙ፦

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. ለተጨባጭ ሥራ የሚጠቅሙ ማስታወሻዎች {#_6-production-notes}

- ለምርት አካባቢ አዲስ የግል ቁልፎችን ያመንጩ እና ከኮድ ማከማቻው ውጭ ያከማቹ።
- አቻዎች በአረጋጋጮችና በቁልፍ ይዞታ ማስረጃዎቻቸው ላይ እንዲስማሙ ለሁሉም ተመሳሳይ `network.toml` እና የተፈረመ የጀነሲስ ፋይል ይስጡ።
- ፋይሉን ከቀየሩ በኋላ ኖዱን በሚያስነሱ ቁጥር በቅድሚያ `iroha3d --config <file> --check-config` ያስኪዱ።
- የስምምነት ደህንነት መዝገቦችን (በሁኔታ ውሂብ ማውጫ ውስጥ ያለውን `kura-sumeragi-records`) በመጠባበቂያ ቅጂዎች ውስጥ አያካትቱ። የቆየ መዝገብ መልሶ መጫን አረጋጋጭ ሁለት ጊዜ ድምፅ እንዲሰጥ ሊያስችል ይችላል።
- የማዳመጫ አድራሻዎቹን ከአስተናጋጅ ኮምፒውተሩ ውስጣዊ መገናኛዎች ጋር የሚያስተሳስሩት ሌሎች ኮምፒውተሮች አቻውን ማግኘት የሌለባቸው ሲሆን ብቻ ይሁን።
- Torii-ን ለተጠቃሚዎች ለመክፈት፣ ለመሠረታዊ የማንነት ማረጋገጫ፣ ለTLS እና የጥያቄ ፍጥነትን ለመገደብ ተገላቢጦሽ ፕሮክሲ ወይም ፋየርዎል ይጠቀሙ።
- በአንድ አቻ ላይ ብቻ የጀነሲስ ብሎኩን ወይም የአረጋጋጮችን ዝርዝር አይቀይሩ። አውታረ መረቡ እስካለ ድረስ ሁለቱም ቋሚ ናቸው።

በአካባቢዎ ኮንቴይነር ተጠቅመው መተግበሪያ ሲያለሙ በ[Iroha 3 ማስጀመር](../../get-started/launch-iroha.md) የተገለጸውን የDocker Compose የሥራ ሂደት ይጠቀሙ።
