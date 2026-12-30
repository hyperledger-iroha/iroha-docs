---
translation_locale: am
translation_source: /get-started/operate-iroha-via-cli.md
translation_source_hash: db27ebb5b45b64258ef64bfbd303100b5660f532cc1ff0ca06ce1569cf1168bb
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# Iroha 3 በCLI ማስኬድ {#operate-iroha-3-via-cli}

የ`iroha` ሁለትዮሽ ፋይል የIroha 3 የትእዛዝ መስመር ደንበኛ ነው። የመዝገቡን ሁኔታ ለማንበብ ጥያቄ ለማቅረብ፣ ግብይቶችን ለማስገባትና የኦፕሬተር የግንኙነት ነጥቦችን ለመፈተሽ ይጠቀሙበት።

## 1. ቅድመ ሁኔታዎች {#_1-prerequisites}

መጀመሪያ የአካባቢ አውታረ መረብ ያስጀምሩ፦

- [Iroha 3 ማስጀመር](./launch-iroha.md)

ከታች ያሉት ምሳሌዎች `iroha` በ`PATH` ላይ እንደሚገኝ ይገምታሉ። በ[Iroha 3 ማስጀመር](./launch-iroha.md) ለፈጠሩት የአካባቢ አውታረ መረብ የመነጨውን የደንበኛ ውቅር ይጠቀማሉ፦

```bash
./localnet/client.toml
```

## 2. መሠረታዊ የCLI ቅንብር {#_2-basic-cli-setup}

የዋናውን ትእዛዝ የእገዛ ጽሑፍ ያሳዩ፦

```bash
iroha --help
```

እያንዳንዱ ቡድንና ትእዛዝ የራሱ የእገዛ መረጃ አለው። ለምሳሌ `iroha ledger asset --help` ያስኪዱ። CLI በሚከተሉት ዋና ዋና የትእዛዝ ቡድኖች ተደራጅቷል፦

| ቡድን | አገልግሎት |
| --- | --- |
| `account` | መለያዎችና የእነሱ ሜታዳታ፣ ሚናዎች፣ ፈቃዶችና ታሪክ |
| `ledger` | ጎራዎች፣ ንብረቶች፣ NFT፣ ሚናዎች፣ ግቤቶች፣ ባለብዙ ፊርማ መለያዎች፣ ብሎኮችና ክስተቶች |
| `tx` | የግብይት ሁኔታ፣ ጥቅሎችና የግብይት አጋዥ መሣሪያዎች |
| `explorer` | ማጣሪያና ውጤቶችን በገጽ የመከፋፈል አማራጭ ያላቸው የመዝገብ አሳሽ የመረጃ ፍሰቶች |
| `trigger` | ቀስቅሴዎችን መመዝገብ፣ መፈተሽና ማስኬድ |
| `contract` | የውል ኮድ፣ ተለዋጭ ስሞች፣ ጥሪዎች፣ ለንባብ ብቻ የሚያገለግሉ ተግባራትና በአካባቢው ስህተቶችን ፈልጎ ማረም |
| `app` | እንደ ተለዋጭ ስም ማዋቀርና አስተዳደር ያሉ ተግባራትን የሚያግዙ የመተግበሪያ API መሣሪያዎች |
| `dataspace` | የውሂብ ቦታ መግለጫን ማቀድ፣ መተግበርና መፈተሽ |
| `ops` | የኦፕሬተር ችግር መለያ ፍተሻዎች |
| `taira` | የTaira የሙከራ መረብ ችግር መለያ ፍተሻዎች፣ የሙከራ ቶከን ማከፋፈያና አዲስ ተጠቃሚዎችን ማስጀመር |
| `tools` | የአድራሻ ቅርጸት መቀየሪያ፣ ለቁልፎች የሚያገለግሉ አጋዥ መሣሪያዎችና ሌሎች የገንቢ መሣሪያዎች |
| `offline`፣ `soracloud`፣ `sccp` | ከመስመር ውጭ የሚሠሩ ወደ ኮድ መቀየሪያዎችና ሪፖርቶች፣ የSoraCloud መተግበሪያ አገልግሎቶች፣ በሰንሰለቶች መካከል የሚካሄዱ የSORA ዝውውሮችና ማስረጃዎች |

ለሁሉም ቡድኖች የሚሠሩ አማራጮችን ከቡድኑ ስም በፊት ያስቀምጡ፦

| አማራጭ | ውጤት |
| --- | --- |
| `--config <PATH>` | የደንበኛውን ውቅር ይመርጣል |
| `--fee-payer authority` | የግብይቱን የአገልግሎት ክፍያ የሚከፍለው ፈራሚው መለያ ነው። ለሚገባ እያንዳንዱ ግብይት ከፋዩ በግልጽ መጠቀስ አለበት |
| `--output-format text` ወይም `json` | የውጤቱን ቅርጸት ይመርጣል። ነባሪው በተርሚናል ላይ ጽሑፍ፣ ወደ ሌላ ትእዛዝ ሲተላለፍ ደግሞ JSON ነው |
| `--machine` | ጥብቅ የአውቶሜሽን ሁነታ። ውጤቱ JSON ነው፣ መጠባበቂያ ውቅር አይጠቀምም |

በምትኩ ስፖንሰር እንዲከፍል `--fee-payer sponsor`ን ከስፖንሰሩ `--fee-program` እና `--fee-program-revision` ጋር ይጠቀሙ።

## 3. ይፋዊውን የTaira የሙከራ መረብ ይሞክሩ {#_3-try-the-public-taira-testnet}

የአካባቢ አቻ ከማስኬድዎ ወይም ፈራሚ ከመፍጠርዎ በፊት በTaira ላይ ለንባብ ብቻ የሆኑ ፍተሻዎችን መሞከር ይችላሉ። እነዚህ ትእዛዞች ይፋዊ የTorii JSON መስመሮችን ይጠቀማሉ፣ የሙከራ መረብ XOR አያስወጡም።

የTaira ሁኔታን ይፈትሹ፦

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'
```

ማረጋገጫ ለሌለው አንባቢ የሚታዩትን ጎራዎች ዘርዝሩ፦

```bash
curl -fsS 'https://taira.sora.org/v1/domains?limit=10' \
  | jq -r '.items[].id'
```

ጥቂት የንብረት ዓይነት መግለጫዎችንና በአሁኑ ጊዜ በስርጭት ላይ ያለውን የእያንዳንዱን መጠን ይዘርዝሩ፦

```bash
curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=10' \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

የአሁኑ የ`iroha` ሁለትዮሽ ፋይል ካለዎት የTaira ችግር መመርመሪያ አጋዥ ፕሮግራምን ያስኪዱ፦

```bash
iroha taira doctor --public-root https://taira.sora.org --json
```

`taira.client.toml`ን የሚፈጥሩት የተፈረሙ ትእዛዞችን ለመሞከር ሲዘጋጁ ብቻ ይሁን። ለውቅሩ [ከSORA Nexus የውሂብ ቦታዎች ጋር መገናኘት](/am/get-started/sora-nexus-dataspaces.md) የሚለውን፣ ለሙከራ ቶከን ማከፋፈያው ደግሞ [በTaira ላይ የሙከራ መረብ XOR ማግኘት](/am/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) የሚለውን ይመልከቱ። ማከፋፈያው ለመለያው ገንዘብ እስኪያስገባ ድረስ በTaira ላይ የመጻፍ ትእዛዞችን አያስኪዱ።

ቀሪ ሒሳቡ ከታየ በኋላ አነስተኛ ግብይት ይላኩ፦

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  tx ping --msg "hello from taira"
```

## 4. መሠረታዊ የመዝገብ ትእዛዞች {#_4-basic-ledger-commands}

ሁሉንም ጎራዎች ይዘርዝሩ፦

```bash
iroha --config ./localnet/client.toml ledger domain list --all
```

ዝርዝር የሚያሳዩ ትእዛዞች ሁሉ `--filter`፣ `--sort`፣ `--select`፣ `--limit` እና `--cursor` የሚሉትን አማራጮች ይጋራሉ። ለምሳሌ ከንብረት ዓይነት መግለጫዎች ሁለት መስኮችን ብቻ ያሳዩ፦

```bash
iroha --config ./localnet/client.toml \
  ledger asset definition list --select id,name --limit 10
```

በደንበኛው መለያ ያለውን የXOR ቀሪ ሒሳብ ያንብቡ፦

```bash
ACCOUNT="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' ./localnet/client.toml)")"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal --account "$ACCOUNT"
```

ቀላል የፒንግ ግብይት ይላኩ፦

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

ግብይት የሚያስገባ ትእዛዝ የአገልግሎት ክፍያውን ይገምታል፣ ግብይቱን ፈርሞ ያስገባል፣ እስኪተገበርም ይጠብቃል። ደረሰኙ የግብይቱን `hash` ይይዛል። ግብይቱን እንደገና ለማፈላለግ ይጠቀሙበት፦

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
```

በቅርቡ የተፈጠረ ብሎክ ያንብቡ ወይም የብሎክ ክስተቶች እንዲደርሱዎት ይመዝገቡ፦

```bash
iroha --config ./localnet/client.toml ledger blocks 1 --timeout 30s
iroha --config ./localnet/client.toml ledger events block
```

`ledger events` እያንዳንዱን ክስተት በBase64 ኮድ ወደተቀየረ የNorito ቅርጸት አድርጎ ያሳያል። ክስተቶችን በJSON ለማንበብ [የክስተት ዥረት መዳረሻ መስመሩን](/am/cookbook/stream-events.md) ይጠቀሙ።

### ጎራ መፍጠር {#create-a-domain}

ጎራ በኪራይ የሚገኝ ስም ስለሆነ `ledger domain` የ`register` ትእዛዝ የለውም። የMusubi የኪስ ቦርሳ የአንድ ዓመት ኪራይ ይገምታል፣ ኪራዩን ይከፍላል፣ ጎራውንም በመለያዎ ይመዘግባል፦

```bash
musubi wallet import --wallet local --config ./localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

`import` ፈራሚውን ወደ Musubi የግል የኪስ ቦርሳ ማከማቻ በ`local` ስም ይቀዳል። `--wallet` ካልተጠቀሙ ሁለቱም ትእዛዞች `default` የተባለውን የኪስ ቦርሳ ይጠቀማሉ።

የ`iroha` ደንበኛ አስቀድመው የሚገመግሙትን የJSON የድርጊት ዕቅድ ተጠቅሞ ይህንኑ ማድረግ ይችላል። [የSNS መዝጋቢ API](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sns/registrar_api.md) የድርጊት ዕቅዱን ይገልጻል። ዕቅዱን በአንድ ደቂቃ ውስጥ ይተግብሩ ወይም እንደገና ይፍጠሩት፦

```bash
iroha --config ./localnet/client.toml \
  app alias setup plan \
  --intent-file ./docs-domain.intent.json \
  --plan-file ./docs-domain.plan.json

iroha --config ./localnet/client.toml --fee-payer authority \
  app alias setup apply --plan-file ./docs-domain.plan.json
```

የድርጊት ዕቅዱ የውሂብ ቦታውን ID፣ የባለቤቱን መደበኛ መለያ፣ የኪራይ ጊዜውንና የአሁኑን የዋጋ ግምት መጠበቂያ አስቀድሞ ይወስናል። የመጠበቂያ እሴቶችን ከሌላ አውታረ መረብ በእጅ አይቅዱ።

## 5. የኦፕሬተር ትእዛዞች {#_5-operator-commands}

ለስምምነት የሚያገለግሉ የኦፕሬተር ትእዛዞች አረጋጋጮቹ የሚቀበሉትን ቁልፍ ይፈልጋሉ። ቁልፉን በ`client.toml` ውስጥ አያስቀምጡ። ባለቤቱ ብቻ ሊደርስበት የሚችለውን ፋይል በግልጽ ጠቅሰው ያስተላልፉ። ዱካው ከሥር ማውጫው የሚጀምር ሙሉ ዱካ መሆን አለበት። የመነጨው የአካባቢ አውታረ መረብ እንዲህ ያለ ቁልፍ ይዟል፦

```bash
OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi status
```

እንደ ወሳኝ ማረጋገጫ የማያገለግሉ የወረፋ፣ የተከታታይ የሥራ ሂደት፣ የምርጫና የመስመር ምርመራዎች፦

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi diagnostics
```

የስምምነት መስመሮችና በእያንዳንዱ ላይ የዚህ ኖድ ሁኔታ፦

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi lanes
```

የአረጋጋጮችን ጥፋት የሚያሳይ የተመዘገበ ማስረጃ፦

```bash
iroha \
  --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format text ops sumeragi evidence list
```

እንደ `ops sumeragi params` ያሉ አንዳንድ የኦፕሬተር ትእዛዞች `developer` ወይም `full` [የቴሌሜትሪ መገለጫ](/am/reference/torii-endpoints.md#telemetry-profiles) ያለው ኖድም ይፈልጋሉ። የመነጨው የአካባቢ አውታረ መረብ `extended` ይጠቀማል። በሰንሰለቱ ላይ ያሉትን ግቤቶች ያለ ኦፕሬተር ቁልፍ ለማንበብ ይህን ይጠቀሙ፦

```bash
iroha --config ./localnet/client.toml ledger parameter list all
```

## 6. ቀጥሎ ወዴት እንደሚሄዱ {#_6-where-to-go-next}

- [የኮድ ምሳሌዎች መመሪያ](/am/cookbook/)
- [ደረጃ በደረጃ የሚሰጡ የSDK ትምህርቶች](/am/guide/tutorials/)
- [የTorii የግንኙነት ነጥቦች](/am/reference/torii-endpoints.md)
- [የIroha ሁለትዮሽ ፋይሎችን መጠቀም](/am/reference/binaries.md)
- [CLI README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/README.md)

የትእዛዞቹን ሙሉ ማጣቀሻ በMarkdown ፋይል ለመጻፍ ይህን ያስኪዱ፦

```bash
iroha tools markdown-help > ./iroha-cli.md
```
