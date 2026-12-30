---
translation_locale: am
translation_source: /cookbook/submit-and-verify-transactions.md
translation_source_hash: 271660a3ff1cbecd2c53fd4416b21718addc1c11accd0d33f488bfd71be7f98c
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-5
---

# ግብይቶችን ማስገባትና ማረጋገጥ {#submit-and-verify-transactions}

## ውጤት {#outcome}

የTaira ግብይትን አስቀድመው ይፈትሹ፣ የቀረበውን የአገልግሎት ክፍያ ግምት እንዳለ ይቀበሉ፣ ግብይቱን ይፈርሙና ያስገቡ። Applied የሚል የመጨረሻ ውሳኔ እስኪያገኝ ይጠብቁና የጸደቀውን ግብይት በሃሹ ያረጋግጡ።

<FlowScene name="feeQuote">

1. ደንበኛው ያልተፈረመውን ግብይት ወደ Torii ይልክና የአገልግሎት ክፍያ ግምት ይጠይቃል።
2. Torii ትክክለኛውን የአገልግሎት ክፍያ መጠን ይመልሳል።
3. ደንበኛው ግምቱን በግብይቱ ላይ ይጨምርና ግብይቱን ይፈርማል።
4. ደንበኛው የተፈረመውን ግብይት አንድ ጊዜ ያስገባል።
5. አረጋጋጮች ግብይቱን በብሎክ ውስጥ ያጸድቁታል።
6. ደንበኛው `Applied` እስኪያነብ ድረስ ሁኔታውን ይጠይቃል።

</FlowScene>

## ቅድመ ሁኔታዎች {#prerequisites}

- [ከTaira ጋር መገናኘት](./connect-to-taira.md) በሚለው መመሪያ መሠረት ገንዘብ ለገባበት መለያ የተዘጋጁ `taira.client.toml` እና `TAIRA_ACCOUNT_ID`።
- የአሁኑ `iroha` CLI እና `jq`።
- ለዚህ ሙከራ ብቻ የሚያገለግል የTaira ፈራሚ። ቁልፉንም ሆነ እነዚህን የመጻፊያ ትእዛዞች በMinamoto ላይ ደግመው አይጠቀሙ።

## ደረጃዎች {#steps}

### 1. የግንኙነት ነጥቡን፣ ኃላፊነት ያለበትን መለያና ለአገልግሎት ክፍያ ያለውን ቀሪ ሒሳብ አስቀድመው ይፈትሹ {#_1-preflight-the-endpoint-authority-and-fee-balance}

መጀመሪያ የወረፋውን የአንድ ጊዜ ሁኔታ ቅጂ ያንብቡ። ከዚያ ኃላፊነት ያለበት መለያ ለአገልግሎት ክፍያ ያለው ቀሪ ሒሳብ እንደሚታይ ያረጋግጡ።

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, queue_size, txs_approved, txs_rejected}'

iroha --config ./taira.client.toml account get \
  --id "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition-alias xor#universal \
  --account "$TAIRA_ACCOUNT_ID"
```

መለያው ወይም ለአገልግሎት ክፍያ የሚውል ቀሪ ሒሳብ ከሌለ ያቁሙ። ኃላፊነት ያለበት መለያ መክፈል ካልቻለ ትክክለኛ ትእዛዝም ቢሆን የአገልግሎት ክፍያ መስፈርቱን አያልፍም።

### 2. የአገልግሎት ክፍያ ግምት ያግኙ፣ ይፈርሙና አንድ ጊዜ ብቻ ያስገቡ {#_2-quote-sign-and-submit-once}

CLI የአገልግሎት ክፍያ ግምት ለማግኘት ያልተፈረመውን ይዘት እንዳለ ይልካል። ተቀባይነት ያገኘውን የክፍያ ዓላማ ከግብይቱ ጋር ያስራል፣ ግብይቱንም ፈርሞ ያስገባል። በJSON ሁነታ የግብይቱን ሃሽ፣ የተፈረመውን ግብይትና ተቀባይነት ያገኘውን ግምት አንድ ላይ ይመልሳል።

```bash
iroha --config ./taira.client.toml \
  --machine \
  --fee-payer authority \
  tx ping --msg 'cookbook-submit-verify' \
  > taira-submission.json

jq '{hash, fee_quote}' taira-submission.json
TAIRA_TX_HASH="$(jq -er '.hash' taira-submission.json)"
```

በዚህ የኮድ ምሳሌ `--no-wait` አይጠቀሙ። ትእዛዙ ግብይቱ መሳካቱን የሚያሳይ ደረሰኝ ከመጻፉ በፊት ማረጋገጫ ይጠብቃል።

### 3. የተከታታይ የሥራ ሂደቱ የመጨረሻ ሁኔታ እስኪደርስ ይጠብቁ {#_3-wait-for-terminal-pipeline-state}

ግብይቱ በHTTP ወይም በወረፋው ተቀባይነት ስላገኘ ብቻ ተሳክቷል ብለው አይደምድሙ። የውሂብ ዓይነቱ የተወሰነለትን የሁኔታ አጋዥ ተግባር ይጠቀሙ። በ`--wait` ትእዛዙ መላውን መረብ ይጠይቃል፣ የሚሳካውም ግብይቱ Applied ሲሆን ብቻ ነው።

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx status \
  --hash "$TAIRA_TX_HASH" \
  --wait \
  --timeout-ms 60000 \
  > taira-final-status.json

jq . taira-final-status.json
```

`Rejected` እና `Expired` ግብይቱ ሳይሳካ እንዳበቃ ያሳያሉ። እንደገና መሞከር የሚቻልባቸው የስኬት ሁኔታዎች አይደሉም። ግብይቱን ከመቀየርዎ ወይም እንደገና ከመገንባትዎ በፊት ምክንያቱን ይመዝግቡ።

### 4. የተከማቸውን ግብይት ያንብቡ {#_4-read-the-stored-transaction}

የተከታታይ የሥራ ሂደቱ ሁኔታ የግብይቱ ሂደት ማለቁን ወይም አለማለቁን ያሳያል። የግብይት የንባብ ጥያቄ ደግሞ ተቀባይነት ያገኘው ግብይት በዚያው ሃሽ መከማቸቱን ያረጋግጣል።

```bash
iroha --config ./taira.client.toml \
  --machine \
  tx get --hash "$TAIRA_TX_HASH" \
  > taira-transaction.json

jq . taira-transaction.json
```

የመዝገብ አሳሹ ያንኑ ግብይት ለንባብ ብቻ የሚያቀርብ ሁለተኛ የማሳያ ዘዴ ነው። ሃሹን በትልልቅ ፊደላት ከማረጋገጫ ድምር ጋር በ`hash:<HEX>#<CHECKSUM>` ቅርጽ ይጽፋል።

```bash
curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

የራስዎን ትእዛዞች ለመላክ ትእዛዞቹን የያዘውን የJSON ድርድር ከአንድ ፕሮግራም ውጤት መውጫ በቀጥታ ወደ `tx stdin` ያስተላልፉ። `--emit-instructions` ሲጨምሩ ማንኛውም የCLI መጻፊያ ትእዛዝ የመዝገብ ትእዛዞቹን ከማስገባት ይልቅ ያትማል። `--stdin-instructions` በመደበኛ ግቤት የመጡትን ትእዛዞች ከራሱ ትእዛዞች በፊት ያስቀምጣል። ይህ ምሳሌ ሁለት ትእዛዞችን በአንድ የማይከፋፈል ግብይት ይልካል፦

```bash
iroha --config ./taira.client.toml --emit-instructions \
  tx ping --msg 'first' \
  | iroha --config ./taira.client.toml --machine \
    --stdin-instructions --fee-payer authority \
    tx ping --msg 'second'
```

ሁኔታን የሚቀይር ትእዛዝ ከሆነ በመጨረሻ የተቀየረውን ኦብጀክት በንባብ ጥያቄ ይፈትሹ። የ[ሜታዳታ](./metadata.md)፣ [እርስ በርስ የሚተካኩ ንብረቶች](./fungible-assets.md) እና [NFT](./nfts.md) የኮድ ምሳሌዎች ከክዋኔው በኋላ ያለውን ሁኔታ የሚያነቡ ጥያቄዎችን ያካትታሉ።

## ማረጋገጥ {#verify}

ሦስቱም መዝገቦች በተመሳሳይ ምስጠራ ሃሽ ላይ መስማማታቸውን እና አሳሹ `Rejected` ሳይሆን `Committed` ሪፖርት ማድረጉን ያረጋግጡ፦

```bash
jq -e --arg hash "$TAIRA_TX_HASH" \
  '.hash == $hash and .terminal_kind == "Applied"' taira-final-status.json

curl -fsS -H 'Accept: application/json' \
  "https://taira.sora.org/v1/explorer/transactions/$TAIRA_TX_HASH" \
  | jq -e --arg hash "$TAIRA_TX_HASH" \
    '(.hash | ascii_downcase | ltrimstr("hash:") | split("#")[0]) == $hash
      and .status == "Committed"'
```

ግብይቱን ሲያስገቡ ያገኙትን ደረሰኝና የመጨረሻውን ሁኔታ ለሙከራው ማስረጃ ያስቀምጡ። የሚይዙት ይፋዊ የግብይት መረጃ ነው፣ የመፈረሚያ ቁልፉን አይይዙም።

## ችግሮችን መፍታት {#troubleshooting}

- HTTP `202` ወይም ግብይቱ ወረፋ መግባቱን የሚያሳይ ሁኔታ የሚያረጋግጠው ግብይቱ ተቀባይነት ማግኘቱን ብቻ ነው። ውጤቱ Applied፣ Rejected ወይም Expired እስኪሆን ወይም የተወሰነው የመጠበቂያ ጊዜ እስኪያበቃ ድረስ የውሂብ ዓይነቱ የተወሰነለትን ሁኔታ በየጊዜው መጠየቅዎን ይቀጥሉ።
- ግብይቱን ሲያስገቡ ሃሽ ከተመለሰ በኋላ የመጠበቂያ ጊዜው ካበቃ ሌላ ግብይት ከመገንባትዎ በፊት በዚያ ሃሽ የንባብ ጥያቄ ያቅርቡ። ሳያጣሩ እንደገና ማስገባት የአገልግሎት ክፍያው የተገመተና የተፈረመ አዲስ ይዘት ይፈጥራል።
- ሁለት ጊዜ መላክ የሌለበትን ክፍያ በ`tx prepare --journal <DIR> < instructions.json` ይፈርሙና በ`tx submit --journal <DIR>` ይላኩ። ሂደቱ ከተቋረጠ `tx resume` ያንኑ የተፈረመ ግብይት ይከታተላል፣ አዲስ ግብይት ፈጽሞ አይልክም።
- የአገልግሎት ክፍያ ግምት ከመፈረም በፊት ውድቅ ሊደረግ ይችላል። `--fee-payer authority` ን፣ ኃላፊነት ያለበትን መለያ የXOR ቀሪ ሒሳብና የመረቡን ID ይፈትሹ።
- `Rejected` ብዙውን ጊዜ ከትእዛዝ ፍተሻ፣ ከፈቃዶች፣ ከአገልግሎት ክፍያዎች ወይም ጊዜው ካለፈበት የሁኔታ መረጃ ጋር የተያያዘ ችግር ያመለክታል። አፈጻጸሙ እንዳልተሳካ የሚያሳይ በመዝገቡ ላይ የጸደቀ ማስረጃ ስለሆነ ውሂብ እንደገና መላክን ከሚጠይቁ ችግሮች ጋር መመደብ የለበትም።
- ግብይቱ Applied ከሆነ ወዲያውኑ አሳሹ `404` ከመለሰ የተገናኙት ኖድ በአንድ ብሎክ ወደኋላ ቀርቶ ሊሆን ይችላል። እንደገና ለማንበብ ይሞክሩ፣ ግብይቱን ደግመው አያስገቡ።
- ልዩ ፈቃድ የሚያስፈልገው ትእዛዝ በፈጠሩት የአካባቢ አውታረ መረብ ላይ ሠርቶ Taira ውድቅ ካደረገው ለትእዛዙ የተወሰነውን የTaira ፈቃድ ያግኙ ወይም በአስተዳደር ሂደት የስም ክልል እንዲመደብልዎ ያድርጉ። በአካባቢዎ ያገኙት ውጤት በይፋዊው መረብ ላይ ሥልጣን አይሰጥዎትም።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የግብይት ማስገቢያና የአገልግሎት ክፍያ ግምት አተገባበር](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የግብይት ማረጋገጫ አተገባበርና ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/client.rs)
- [ግብይቶች](/am/blockchain/transactions.md)
- [የCLI መመሪያ](/am/get-started/operate-iroha-via-cli.md)
- [የTorii የግንኙነት ነጥቦች](/am/reference/torii-endpoints.md)
