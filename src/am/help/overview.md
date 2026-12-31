---
translation_locale: am
translation_source: /help/overview.md
translation_source_hash: 47edf202241be38f9ce63774d6d0dada77e1dae748c0e17b702a0e0175c472a1
translation_status: machine-validated
translation_engine: gpt-6.3-astra+claude-opus-5-6+codex
---

# ችግሮችን መፍታት {#troubleshooting}

የአንድ አውታረ መረብ URL እና የደንበኛ ውቅር ይጠቀሙ። በ`<…>` ውስጥ ያሉትን እሴቶች ይቀይሩ።

[ክፍያዬ ደርሷል?](/am/get-started/using-iroha.md#did-my-payment-arrive) · [Iroha 3 ማስጀመር](/am/get-started/launch-iroha.md) · [የአሠራር መመሪያዎች](/am/guide/best-practices/operations.md#runbooks) · [ድጋፍ ማግኘት](./index.md#community)

<DiagnosticGuide />

## ግብይቴ ቆሟል {#transaction-stuck}

ግብይቱን ሲያስገቡ ሃሽ ከተመለሰ በኋላ የመጠበቂያ ጊዜው ካበቃ ሌላ ግብይት ከመገንባትዎ በፊት በዚያ ሃሽ የንባብ ጥያቄ ያቅርቡ። ሳያጣሩ እንደገና ማስገባት የአገልግሎት ክፍያው የተገመተና የተፈረመ አዲስ ይዘት ይፈጥራል።

::: details ፈጣን ፍተሻዎች · tx status

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

የመጨረሻው ትእዛዝ የሚሳካው ግብይቱ `Applied` ወደሚለው የማጠናቀቂያ ሁኔታ ከደረሰ በኋላ ብቻ ነው። ሃሹን ከሙከራው ማስረጃ ጋር ያቆዩ። የግል ቁልፉንም ሆነ ሙሉ የደንበኛ ውቅሩን ከሃሹ ጋር ፈጽሞ አያስቀምጡ።

:::

HTTP `202` ወይም ግብይቱ ወረፋ መግባቱን የሚያሳይ ሁኔታ የሚያረጋግጠው ግብይቱ ተቀባይነት ማግኘቱን ብቻ ነው። ውጤቱ Applied፣ Rejected ወይም Expired እስኪሆን ወይም የተወሰነው የመጠበቂያ ጊዜ እስኪያበቃ ድረስ የውሂብ ዓይነቱ የተወሰነለትን ሁኔታ በየጊዜው መጠየቅዎን ይቀጥሉ።

[ግብይቶችን ማስገባትና ማረጋገጥ](/am/cookbook/submit-and-verify-transactions.md#verify)

## ግብይቶች ውድቅ ይደረጋሉ {#transaction-rejected}

`Rejected` ማለት አፈጻጸሙ አልተሳካም ማለት ነው። ትእዛዙን፣ ፈቃዶቹን፣ የአገልግሎት ክፍያ አከፋፈሉን ወይም ትእዛዙ የሚመሠረትበትን ሁኔታ ከመቀየርዎ በፊት ውድቅ የተደረገበትን ምክንያት ያንብቡ።

::: details ፈጣን ፍተሻዎች · tx get

```bash
iroha --config ./localnet/client.toml tx get --hash '<TX_HASH_HEX>'
```

የአገልግሎት ክፍያ ግምት ከመፈረም በፊት ውድቅ ሊደረግ ይችላል። `--fee-payer authority` ን፣ ኃላፊነት ያለበትን መለያ የXOR ቀሪ ሒሳብና የመረቡን ID ይፈትሹ።

:::

**ማረጋገጥ**

የተጠቀሰውን ችግር ያስተካክሉ። አዲስ ሙከራ ከተፈቀደ በአዲሱ ሃሽ `Applied` መሆኑን ያረጋግጡ።

[ግብይቶች ውድቅ ይደረጋሉ](./integration-issues.md#transactions-are-rejected)

## የሂሳቤ ቀሪ ገንዘብ አልተለወጠም {#balance-unchanged}

አውታረ መረቡን፣ ተቀባዩንና ንብረቱን ያረጋግጡ። ከ`Applied` በኋላ ቀሪውን ገንዘብ ከተጠበቀው መጠን ጋር ያነጻጽሩ። ምሳሌው የXOR ቀሪ ገንዘብን ያነባል።

::: details ፈጣን ፍተሻዎች · XOR

```bash
iroha --config ./localnet/client.toml tx status \
  --hash '<TX_HASH_HEX>' --wait --timeout-ms 60000
```

```bash
iroha --config ./localnet/client.toml ledger asset get \
  --definition-alias xor#universal --account '<RECIPIENT_I105>'
```

:::

ግብይቱ Applied ከሆነ ወዲያውኑ አሳሹ `404` ከመለሰ የተገናኙት ኖድ በአንድ ብሎክ ወደኋላ ቀርቶ ሊሆን ይችላል። እንደገና ለማንበብ ይሞክሩ፣ ግብይቱን ደግመው አያስገቡ።

[የንባብ ጥያቄዎች ባዶ ውጤት ይመልሳሉ](./integration-issues.md#queries-return-empty-results)

## SDK መገናኘት አልቻለም {#sdk-connection}

ምርመራዎቹን መተግበሪያው ከሚሠራበት ኮምፒውተር ያድርጉ። URL ያስተካክሉ፣ `Ready` ይጠብቁና በSDK እንደገና ያንብቡ።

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

አቻው በDocker ወይም በKubernetes ውስጥ የሚሠራ ከሆነ የደንበኛው ሂደት ሊደርስበት የሚችለውን የአስተናጋጅ ኮምፒውተሩን ወይም የአገልግሎቱን አድራሻ ይጠቀሙ። በኮንቴይነር ውስጥ `127.0.0.1` አስተናጋጅ ኮምፒውተሩን አያመለክትም።

[ደንበኛው መገናኘት አይችልም](./integration-issues.md#client-cannot-connect)

## የTaira የሙከራ ገንዘብ ጥያቄ አልተሳካም {#faucet-failed}

ለሙከራ ቶከን ማከፋፈያው ጥያቄ `503` ከ`account_faucet_disabled` ኮድ ጋር ከተመለሰ በዚህ በተሰማራው ሥርዓት ላይ ማከፋፈያ የለም ማለት ነው። `502` ከተመለሰ ወይም የመጠበቂያ ጊዜው ካበቃ አገልግሎቱ እስኪያገግም ይጠብቁ። `submit` ከተቋረጠ ሌላ ጥያቄ ከማዘጋጀትዎ በፊት `taira account faucet resume --journal ./taira-faucet-journal` በማስኬድ የነበረውን ጥያቄ ይቀጥሉ።

::: details ፈጣን ፍተሻዎች · Taira

```bash
curl -fsS -H 'Accept: application/json' \
  https://taira.sora.org/v1/accounts/faucet/policy \
  | jq '{authority, asset_definition_id, amount}'
```

ፖሊሲው አውጪውን፣ ንብረቱንና መጠኑን ይገልጻል። `prepare` እና `submit` ትእዛዞችን ካስኬዱ በኋላ የጠየቁት መጠን በሂሳብዎ ቀሪ ገንዘብ ላይ መጨመሩን ያረጋግጡ።

```bash
iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal --account '<TAIRA_I105>'
```

:::

[የሙከራ መረብ XOR ይጠይቁ](/am/cookbook/connect-to-taira.md#_4-claim-testnet-xor)

## የክስተት ወይም የብሎክ ዥረቶች ቀድመው ይቋረጣሉ {#event-stream}

የ`stream_error` ክስተት አገልጋዩ ወደኋላ መቅረትን ወይም ዥረቱን የሚያቋርጥ ሌላ ሁኔታ ማወቁን ያሳያል። Torii ክስተቱን አንድ ጊዜ ልኮ ዥረቱን ይዘጋል።

::: details ፈጣን ፍተሻዎች · SSE

```bash
curl -sS -N --max-time 15 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

የክስተት ዥረት ይጠይቁ፣ ለስህተት ምላሾችም JSON እንደ መጠባበቂያ አማራጭ ይምረጡ። curl ውሂብን ለጊዜው አከማችቶ ማውጣቱን ያሰናክሉ። ትእዛዙ ከ15 ሰከንድ በኋላ ይጠናቀቃል። ክስተት በሌለበት ጊዜ ግንኙነቱ መቀጠሉን የሚያሳዩ አስተያየቶች ብቻ ቢደርሱዎ መደበኛ ነው።

:::

`Last-Event-ID` አይላኩ። የTorii SSE የግንኙነት ነጥብ ክስተቶችን ሲከሰቱ ለብዙ ተቀባዮች የሚያሰራጭ ዥረት ነው። ያለፉ ክስተቶችን እንደገና ለመላክ የሚያገለግል የክንውን መዝገብ ስላልሆነ እንደገና የመላክ ጥያቄዎችን ውድቅ ያደርጋል።

አዲስ ዥረት ይክፈቱና ክፍተቱን ለመሙላት የመዝገቡን ወቅታዊ ሁኔታ ይጠይቁ። ቀጣዩን ክስተት ያንኑ ዓባል በቀጥታ በማንበብ ከተገኘው ውጤት ጋር ያነጻጽሩ።

[ክስተቶችን በዥረት መቀበል](/am/cookbook/stream-events.md#verify)

## ኖዴ ብሎኮችን አይፈጥርም {#no-blocks}

`blocks` የመዝገቡን ከፍታ ያሳያል፣ `peers` የተገናኙትን አቻዎች ይቆጥራል፣ `queue_size` ደግሞ በተጠባባቂነት ላይ ያሉትን ግብይቶች ይቆጥራል። አረጋጋጮች ባዶ ብሎኮችን ስለማይፈጥሩ እንቅስቃሴ በሌለበት አውታረ መረብ ላይ ከፍታው አለመለወጡ የተለመደ ነው።

::: details ፈጣን ፍተሻዎች · /status

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

:::

ሥራ ወረፋ ላይ እያለ ቁመቱ በሁሉም ኖዶች ላይ ከቆመ ምልዓተ ጉባኤውን ይፈትሹና ግንኙነቱን ይመልሱ። ብሎኮች መረጋገጥ ካልጀመሩ ለተረኛው ቡድን ያሳውቁ።

[የቆመ የስምምነት ሂደት](/am/guide/best-practices/operations.md#stalled-consensus) · [የወረፋ አቅም መሟጠጥ](/am/guide/best-practices/operations.md#queue-saturation) · [አዲሱ አውታረ መረብ ብሎኮችን አይፈጥርም](./deployment-issues.md#new-network-creates-no-blocks)

## ቁልፎቹን መፈተሽ {#check-the-keys}

`iroha3d --config <file> --check-config` ከ`public_key` ጋር የማይዛመድ የግል ቁልፍ ካለ ያሳውቃል።

::: details ፈጣን ፍተሻዎች · iroha3d

```bash
iroha3d --config node/config.toml --check-config
```

በሥራ ላይ የሚውለውን ውቅርና የሚገኘውን የጀነሲስ ውሂብ ትክክለኛነት ያረጋግጡ። ከዚያም የአውታረ መረብ ሶኬቶችን ከአድራሻ ጋር ሳያያይዙ ይውጡ። ውቅሩና ጀነሲሱ ትክክል ከሆኑ የጀርባ አገልግሎቱ `Ready` ያሳያል። ውቅሩ ትክክል ሆኖ የጀነሲስ ብሎክ በአካባቢው ካልተገኘ ደግሞ `Pending` ያሳያል። ልክ ኖዱ ለሥራ ሲነሳ እንደሚደረገው፣ የSoraNet ማጓጓዣ ወይም የዥረት ስርጭት ማንነት ከጎደለ በቅድሚያ ይፈጠራል።

:::

- [`public_key`](/am/reference/peer-config/params.md#param-public-key) እና በኖዱ `secrets/validator.key` ውስጥ ያለው ቁልፍ
- [`trusted_peers`](/am/reference/peer-config/params.md#param-trusted-peers)
- [`trusted_peers_pop`](/am/reference/peer-config/params.md#param-trusted-peers-pop)፣ ለእያንዳንዱ አረጋጋጭ ቁልፉን መያዙን የሚያሳይ ማስረጃ መያዝ አለበት

[የውቅር ችግሮችን መፍታት](./configuration-issues.md)
