---
translation_locale: am
translation_source: /help/integration-issues.md
translation_source_hash: 64c69b60c2c638813de354f7dea848895260e8ba914c49cf3d68884a2a4359ed
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6+codex
---

# የውህደት ችግሮችን መፍታት {#troubleshooting-integration-issues}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

[ግብይቴ ቆሟል](./overview.md#transaction-stuck) · [የሂሳቤ ቀሪ ገንዘብ አልተለወጠም](./overview.md#balance-unchanged) · [የTaira የሙከራ ገንዘብ ጥያቄ አልተሳካም](./overview.md#faucet-failed)

## ደንበኛው መገናኘት አይችልም {#client-cannot-connect}

የደንበኛው ውቅር ወደ አቻው የTorii አድራሻ እንደሚጠቁም ይፈትሹ፦

```toml
torii_url = "http://127.0.0.1:8080/"
```

በCLI ሲፈትሹ ያንኑ ፋይል በግልጽ ጠቅሰው ያስተላልፉ፦

```bash
iroha --config ./localnet/client.toml ledger domain list
```

አቻው በDocker ወይም በKubernetes ውስጥ የሚሠራ ከሆነ የደንበኛው ሂደት ሊደርስበት የሚችለውን የአስተናጋጅ ኮምፒውተሩን ወይም የአገልግሎቱን አድራሻ ይጠቀሙ። በኮንቴይነር ውስጥ `127.0.0.1` አስተናጋጅ ኮምፒውተሩን አያመለክትም።

::: details ፈጣን ፍተሻዎች · Torii

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/livez` ሂደቱ ምላሽ ይሰጥ እንደሆነ ለማወቅ ብቻ ይጠቀሙበት። የመረብ ትራፊክ ይቀበል እንደሆነ ለመወሰን `/readyz` ይጠቀሙ። ምላሹ `Ready` ወይም `503` ምክንያቱን ከማይገልጽ የ`service_unavailable` ስህተት ጋር ይሆናል። `503` ከተመለሰ `/status`ን እና የአቻውን የክንውን መዝገብ ይመልከቱ።

:::

በይፋዊው Taira ላይ ሙከራ ሲያደርጉ መጀመሪያ ወደ ግንኙነት ነጥቡ ያልተፈረመ የሙከራ ጥያቄ ይላኩ፦

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/domains?limit=5' \
  | jq -r '.items[].id'
```

እነዚህ ትእዛዞች በ`502`፣ በTLS፣ በDNS ወይም በመጠበቂያ ጊዜ ማብቃት ስህተት ካልተሳኩ በመለያ ቁልፎች ወይም በግብይት ይዘቶች ላይ ስህተት መፈለግ ከመጀመርዎ በፊት የአውታረ መረብ ግንኙነቱን ያስተካክሉ ወይም የይፋዊው የሙከራ መረብ የግንኙነት ነጥብ ተደራሽ እስኪሆን ይጠብቁ።

**ማረጋገጥ**

ምርመራዎቹን መተግበሪያው ከሚሠራበት ኮምፒውተር ያድርጉ። URL ያስተካክሉ፣ `Ready` ይጠብቁና በSDK እንደገና ያንብቡ።

## ግብይቶች ውድቅ ይደረጋሉ {#transactions-are-rejected}

አብዛኛውን ጊዜ ግብይቶች የማይሳኩት ማንነቱ ወይም ፈቃዱ ከሚፈለገው ጋር ሳይዛመድ ሲቀር ነው፦

- ደንበኛው የሌላ አውታረ መረብ `chain` ወይም `network_id` ይጠቀማል። ለምሳሌ አዲስ የአካባቢ አውታረ መረብ ካመነጩ በኋላ ይህ ሊከሰት ይችላል
- መለያው በጀነሲስ ብሎክም ሆነ በቀደመ ግብይት አልተመዘገበም
- መለያው አስፈጻሚው የሚጠይቀው የፈቃድ ቶከን ወይም ሚና የለውም
- መለያው የግብይቱን የአገልግሎት ክፍያ መክፈል አይችልም
- የጎራ ID እንደ `domain.dataspace` ያለ የውሂብ ቦታ መለያ ይጎድለዋል

[ግብይቶች ውድቅ ይደረጋሉ](./overview.md#transaction-rejected)

## የንባብ ጥያቄዎች ባዶ ውጤት ይመልሳሉ {#queries-return-empty-results}

የንባብ ጥያቄ ባዶ ውጤት ሲመልስ ሁልጊዜ ጥያቄው አልተሳካም ማለት አይደለም። የሚከተሉትን ይፈትሹ፦

- የሚፈልጉትን የመዝገብ አካል መፍጠር የነበረበት ግብይት መጽደቁን
- በንባብ ጥያቄው የተጠቀሰው የጎራ፣ የንብረት ዓይነት መግለጫ ወይም የመለያ ID መደበኛ መሆኑን
- የሚጠብቁት ረድፍ ውጤቶችን በገጽ በመከፋፈል ወይም በማጣሪያዎች ምክንያት ከውጤቱ እንዳልቀረ
- ደንበኛው የተገናኘው ካሰቡት አውታረ መረብ ጋር እንጂ ከሌላ የአካባቢ አውታረ መረብ ጋር አለመሆኑን

ጎራዎችን ሲፈትሹ ከሁሉም የሰፋ ወሰን ባለው የንባብ ጥያቄ ይጀምሩ፦

```bash
iroha --config ./localnet/client.toml ledger domain list
```

[የሂሳቤ ቀሪ ገንዘብ አልተለወጠም](./overview.md#balance-unchanged)

## የክስተት ወይም የብሎክ ዥረቶች ቀድመው ይቋረጣሉ {#event-or-block-streams-stop-early}

የብሎክና የክስተት ዥረት ምሳሌዎች በTorii የዥረት ግንኙነት ነጥቦች ላይ የተመሠረቱ ናቸው። አቻው አሁንም እየሠራ መሆኑን ያረጋግጡና የመጠበቂያ ጊዜውን ገድበው ይሞክሩ፦

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events --timeout 30s block
```

ክስተቶች መድረሳቸውን ቢቀጥሉም `--timeout` የተወሰነው ጊዜ ሲያበቃ የደንበኝነት ምዝገባውን በሙሉ ያቋርጣል። ለ`ledger blocks` የ`CanReadAllLedgerData` ፈቃድ ያለው መለያ ያስፈልጋል። ለአካባቢ አውታረ መረቡ የተመነጨው ደንበኛ ይህ ፈቃድ አለው።

[የክስተት ወይም የብሎክ ዥረቶች ቀድመው ይቋረጣሉ](./overview.md#event-stream)

በHTTP አማካይነት ስርዓቶችን ሲያገናኙ የግንኙነት ነጥቦችዎን ዱካዎች ከወቅታዊው [የTorii የግንኙነት ነጥቦች ማጣቀሻ](/am/reference/torii-endpoints.md) ጋር ያነጻጽሩ።
