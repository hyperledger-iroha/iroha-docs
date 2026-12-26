---
translation_locale: am
translation_source: /help/integration-issues.md
translation_source_hash: 8af9be88715f52240cfdc442ceaad143ac1ff5fb2cb44617cab4330c3e4ce5b5
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# የውህደት ችግሮችን መፍታት {#troubleshooting-integration-issues}

ይህ ክፍል Iroha 3 ከሌሎች ሥርዓቶች ጋር ሲያዋህዱ የሚያጋጥሙ ችግሮችን ለመፍታት የሚረዱ ምክሮችን ይሰጣል። ያጋጠመዎት ችግር እዚህ ካልተገለጸ በ[Telegram](https://t.me/hyperledgeriroha) ያግኙን።

## ደንበኛው መገናኘት አይችልም {#client-cannot-connect}

የደንበኛው ውቅር ወደ አቻው የTorii አድራሻ እንደሚጠቁም ይፈትሹ፦

```toml
torii_url = "http://127.0.0.1:8080/"
```

በCLI ሲፈትሹ ያንኑ ፋይል በግልጽ ጠቅሰው ያስተላልፉ፦

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

አቻው በDocker ወይም በKubernetes ውስጥ የሚሠራ ከሆነ የደንበኛው ሂደት ሊደርስበት የሚችለውን የአስተናጋጅ ኮምፒውተሩን ወይም የአገልግሎቱን አድራሻ ይጠቀሙ። በኮንቴይነር ውስጥ `127.0.0.1` አስተናጋጅ ኮምፒውተሩን አያመለክትም።

በይፋዊው Taira ላይ ሙከራ ሲያደርጉ መጀመሪያ ወደ ግንኙነት ነጥቡ ያልተፈረመ የሙከራ ጥያቄ ይላኩ፦

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

እነዚህ ትእዛዞች በ`502`፣ በTLS፣ በDNS ወይም በመጠበቂያ ጊዜ ማብቃት ስህተት ካልተሳኩ በመለያ ቁልፎች ወይም በግብይት ይዘቶች ላይ ስህተት መፈለግ ከመጀመርዎ በፊት የአውታረ መረብ ግንኙነቱን ያስተካክሉ ወይም የይፋዊው የሙከራ መረብ የግንኙነት ነጥብ ተደራሽ እስኪሆን ይጠብቁ።

## ግብይቶች ውድቅ ይደረጋሉ {#transactions-are-rejected}

አብዛኛውን ጊዜ ግብይቶች የማይሳኩት ማንነቱ ወይም ፈቃዱ ከሚፈለገው ጋር ሳይዛመድ ሲቀር ነው፦

- ደንበኛው የሌላ አውታረ መረብ `chain` ወይም `network_id` ይጠቀማል። ለምሳሌ አዲስ የአካባቢ አውታረ መረብ ካመነጩ በኋላ ይህ ሊከሰት ይችላል
- መለያው በጀነሲስ ብሎክም ሆነ በቀደመ ግብይት አልተመዘገበም
- መለያው አስፈጻሚው የሚጠይቀው የፈቃድ ቶከን ወይም ሚና የለውም
- መለያው የግብይቱን የአገልግሎት ክፍያ መክፈል አይችልም
- የጎራው ID የውሂብ ቦታውን ስም አላካተተም። ሙሉ ስሙ ለምሳሌ `domain.dataspace` የሚል ቅርጽ ይኖረዋል

የሙከራ ግብይት ይላኩ። ግብይት ለሚያስገባ ማንኛውም የCLI ትእዛዝ `--fee-payer` ያስፈልጋል። ስህተቶችን በቀላሉ ማንበብ እንዲችሉ ችግሩን በሚመረምሩበት ጊዜ `--output-format text` ይጠቀሙ፦

```bash
cargo run --bin iroha -- --config ./localnet/client.toml \
  --fee-payer authority --output-format text tx ping --msg "hello"
```

## የንባብ ጥያቄዎች ባዶ ውጤት ይመልሳሉ {#queries-return-empty-results}

የንባብ ጥያቄ ባዶ ውጤት ሲመልስ ሁልጊዜ ጥያቄው አልተሳካም ማለት አይደለም። የሚከተሉትን ይፈትሹ፦

- የሚፈልጉትን የመዝገብ አካል መፍጠር የነበረበት ግብይት መጽደቁን
- በንባብ ጥያቄው የተጠቀሰው የጎራ፣ የንብረት ዓይነት መግለጫ ወይም የመለያ ID መደበኛ መሆኑን
- የሚጠብቁት ረድፍ ውጤቶችን በገጽ በመከፋፈል ወይም በማጣሪያዎች ምክንያት ከውጤቱ እንዳልቀረ
- ደንበኛው የተገናኘው ካሰቡት አውታረ መረብ ጋር እንጂ ከሌላ የአካባቢ አውታረ መረብ ጋር አለመሆኑን

ጎራዎችን ሲፈትሹ ከሁሉም የሰፋ ወሰን ባለው የንባብ ጥያቄ ይጀምሩ፦

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger domain list
```

## የክስተት ወይም የብሎክ ዥረቶች ቀድመው ይቋረጣሉ {#event-or-block-streams-stop-early}

የብሎክና የክስተት ዥረት ምሳሌዎች በTorii የዥረት ግንኙነት ነጥቦች ላይ የተመሠረቱ ናቸው። አቻው አሁንም እየሠራ መሆኑን ያረጋግጡና የመጠበቂያ ጊዜውን ገድበው ይሞክሩ፦

```bash
cargo run --bin iroha -- --config ./localnet/client.toml ledger blocks 1 --timeout 30s
cargo run --bin iroha -- --config ./localnet/client.toml ledger events --timeout 30s block
```

ክስተቶች መድረሳቸውን ቢቀጥሉም `--timeout` የተወሰነው ጊዜ ሲያበቃ የደንበኝነት ምዝገባውን በሙሉ ያቋርጣል። ለ`ledger blocks` የ`CanReadAllLedgerData` ፈቃድ ያለው መለያ ያስፈልጋል። ለአካባቢ አውታረ መረቡ የተመነጨው ደንበኛ ይህ ፈቃድ አለው።

በHTTP አማካይነት ስርዓቶችን ሲያገናኙ የግንኙነት ነጥቦችዎን ዱካዎች ከወቅታዊው [የTorii የግንኙነት ነጥቦች ማጣቀሻ](/am/reference/torii-endpoints.md) ጋር ያነጻጽሩ።
