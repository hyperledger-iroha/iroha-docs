---
translation_locale: am
translation_source: /reference/iroha3d-cli.md
translation_source_hash: df4940ea13eb53b7eb98ac6edc7d327635f2f49ca6147cfbed99bfffb0a9f6d6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# `iroha3d` CLI {#iroha3d-cli}

[`iroha` · `iroha3d` · `kagami`](/am/reference/binaries.md)

`iroha3d` መደበኛው የIroha 3 አቻ የጀርባ አገልግሎት ነው። የCargo ጥቅሉ ስም `irohad` ስለሆነ ሁለትዮሽ ፋይሉን ከምንጭ ኮዱ የሥራ ቅጂ እንዲህ ያስኪዱ፦

```shell
cargo run --locked -p irohad --bin iroha3d -- --config path/to/config.toml
# With the built binary on your PATH:
iroha3d --config path/to/config.toml
```

ይህ ገጽ ኦፕሬተሮች ኖድን ለማስነሳት፣ ለመፈተሽና መልሰው ለማግኘት የሚጠቀሙባቸውን አማራጮች ይዘረዝራል።

ለይፋዊው የTaira የሙከራ መረብ የልቀቱ ኢሜጅ `iroha3d_taira` ይጠቀማል። ተመሳሳዩን CLI ይቀበላል፣ በተጨማሪም ለTaira ሰንሰለት፣ አረጋጋጭ፣ ማከማቻና የራንታይም ፈራሚ የተወሰነው መደበኛ መገለጫ እንዲከበር ያስገድዳል። በአፈጻጸም ጊዜ የሚያስፈልጉትን የማንነት ማረጋገጫዎች ሳይከፍቱ የTaira ውቅርን እንዲህ ይፈትሹ፦

```shell
iroha3d_taira --sora \
  --config /etc/iroha/taira/config.toml \
  --check-config
```

ኦፕሬተሩ እሴቶቹን የሞላበትን ቀኖናዊ የTaira መገለጫ ይጠቀሙ፤ በማከማቻው ያለው አብነት አሁንም የስምሪት ጊዜያዊ እሴቶችን ይዟል። በTaira ላይ ሲሞክሩ በአጠቃላይ የSORA Nexus ወይም በእውነተኛ ሥራ አካባቢ የSoraFS ቅንብሮች አይተኩት።

## `--config` {#arg-config}

- **ዓይነት፦** የፋይል ዱካ
- **ተለዋጭ ስም፦** `-c`

[የአቻ ውቅር](/am/reference/peer-config/index.md) ፋይል የሚገኝበት ዱካ።

## `--genesis-manifest-json` {#arg-genesis-manifest-json}

- **ዓይነት፦** የፋይል ዱካ

ስምምነትን ለመፈተሽ የሚያገለግል አማራጭ የጀነሲስ ገላጭ ፋይል በJSON ቅርጽ።

## `--check-config` {#arg-check-config}

በሥራ ላይ የሚውለውን ውቅርና የሚገኘውን የጀነሲስ ውሂብ ትክክለኛነት ያረጋግጡ። ከዚያም የአውታረ መረብ ሶኬቶችን ከአድራሻ ጋር ሳያያይዙ ይውጡ። ውቅሩና ጀነሲሱ ትክክል ከሆኑ የጀርባ አገልግሎቱ `Ready` ያሳያል። ውቅሩ ትክክል ሆኖ የጀነሲስ ብሎክ በአካባቢው ካልተገኘ ደግሞ `Pending` ያሳያል። ልክ ኖዱ ለሥራ ሲነሳ እንደሚደረገው፣ የSoraNet ማጓጓዣ ወይም የዥረት ስርጭት ማንነት ከጎደለ በቅድሚያ ይፈጠራል።

የግንባታውንና የውቅሩን ተኳኋኝነት የሚያመለክቱ እሴቶችን በአንድ የJSON ኦብጀክት ውስጥ ለማሳየት `--json` ያክሉ።

## `--check-storage` {#arg-check-storage}

- **ዓይነት፦** የትእዛዝ መስመር ምልክት
- **አብሮ መጠቀም የማይቻልበት አማራጭ፦** `--check-config`

የቆመ ኖድ የብሎክ ማከማቻን ሳይቀይሩ ያንብቡ። በመጨረሻ የተከማቸውን ብሎክ በአንድ የJSON ኦብጀክት መልክ ያሳዩ። አንድን ብሎክ ማንበብ ካልተቻለ ስህተት በመመለስ ይውጡ። ማከማቻውን በሥራ ላይ ያለ ኖድ ከያዘው ፍተሻው አይካሄድም።

## `--check-replay` {#arg-check-replay}

- **ዓይነት፦** የትእዛዝ መስመር ምልክት
- **አብሮ መጠቀም የማይቻልባቸው አማራጮች፦** `--check-config`፣ `--check-storage`

የቆመ ኖድ ማከማቻን ወደ ጊዜያዊ ማውጫ ይቅዱ። በዚያ ማውጫ ውስጥ የቅርቡን የአንድ ጊዜ ሁኔታ ቅጂ መልሰው ይጫኑና ከዚያ በኋላ ያለውን እያንዳንዱን ብሎክ እንደገና ያስኪዱ። ትእዛዙ ውጤቱን በአንድ የJSON ኦብጀክት መልክ ያሳያል። የአንድ ብሎክ ውጤት ቀድሞ ከተረጋገጠለት ውጤት ጋር ካልተመሳሰለ ስህተት መልሶ ይወጣል። ኖድን ከማሻሻልዎ በፊት ትእዛዙን በአዲሱ የ`iroha3d` ግንባታ ያስኪዱ።

## `--sumeragi-assert-fresh-key` {#arg-sumeragi-assert-fresh-key}

- **ዓይነት፦** የትእዛዝ መስመር ምልክት

የዚህ ኖድ የስምምነት ቁልፎች በዚህ ሰንሰለት ላይ ለመፈረም ፈጽሞ ጥቅም ላይ ውለው እንደማያውቁ ይግለጹ። Sumeragi ለእያንዳንዱ ቁልፍ የደህንነት መዝገብ ይይዛል። መዝገቡ እንዳልጠፋ እስኪያረጋግጥ ድረስ በምንም ነገር ላይ አይፈርምም። ይህን አማራጭ ኖዱን በአዲስ ቁልፍ ለመጀመሪያ ጊዜ ሲያስነሱ አንድ ጊዜ ብቻ ያስተላልፉ። ውሂብ ከጠፋ በኋላ ፈጽሞ አያስተላልፉት።

## `--sumeragi-storage-restored` {#arg-sumeragi-storage-restored}

- **ዓይነት፦** የትእዛዝ መስመር ምልክት
- **አብሮ መጠቀም የማይቻልባቸው አማራጮች፦** `--sumeragi-assert-fresh-key` እና የፍተሻ አማራጮቹ

ኖዱ ከመፈረሙ በፊት ታሪኩን ከሌሎች አረጋጋጮች ጋር እንዲያጣራ መልሰው የጫኗቸውን የደህንነት መዝገቦች ለይተው ያስቀምጡ። መዝገቦቹን የያዘ የዲስክ ምስል መልሰው ከጫኑ ወይም ከቀዱ በኋላ፣ ወይም እርግጠኛ ካልሆኑ፣ ይህን አማራጭ አንድ ጊዜ ያስተላልፉ። `3f + 1` አባላት ካሉት ኮሚቴ ውስጥ በአንድ ጊዜ መልሰው ወደ ሥራ የሚያስገቧቸው አረጋጋጮች ብዛት ከ`f` አይብለጥ።

## የራንታይም ፍተሻ ነጥቦች {#runtime-checkpoints}

የፍተሻ ነጥብ ጥቅል አዲስ ኖድ ሰንሰለቱን በሙሉ ማስኬድ ሳያስፈልገው ከቅርብ ጊዜ ሁኔታ ተነስቶ ሥራ እንዲጀምር ያስችለዋል።

- `--receive-runtime-checkpoint-from <URL>` ከሌላ ኖድ የTorii አድራሻ ጥቅል ያወርዳል፣ ትክክለኛነቱን ያረጋግጣል፣ በቅጂው ላይም የሚቀጥለውን ብሎክ እንደገና ያስኬዳል።
- `--runtime-checkpoint-output <NEW_DIRECTORY>` ለጥቅሉ አዲስ የግል ማውጫ ይመርጣል።
- `--runtime-checkpoint-api-token-file <PRIVATE_FILE>` ሌላኛው ኖድ የAPI ቶከን የሚጠይቅ ከሆነ ቶከኑን ያቀርባል።
- `--check-replay --export-runtime-checkpoint <HEIGHT>` ይህ ኖድ ካቆየው የፍተሻ ነጥብ ጥቅል ይፈጥራል።

እነዚህ ትእዛዞች ኖዱን አያስነሱም።

## `--trace-config` {#arg-trace-config}

- **ዓይነት፦** የትእዛዝ መስመር ምልክት
- **አካባቢ፦** `TRACE_CONFIG`

የውቅር ንብርብሮቹ ሲነበቡና ሲተነተኑ ዝርዝር የክትትል ክንውን መዝገቦችን ያንቁ።

## `--config-blake3` {#arg-config-blake3}

- **ዓይነት፦** ባለ64 አሃዝ ሄክሳዴሲማል የBLAKE3 ሃሽ ውጤት
- **የሚያስፈልገው፦** `--config`

ከውቅር ፋይሉ ባይቶች የሚሰላው ሃሽ ከቀረበው የሃሽ ውጤት ጋር እንዲዛመድ ያስገድዱ። ይዘቱ እንዳልተቀየረ በሃሽ የሚረጋገጥ ፋይል ሁሉንም የውቅር ንብርብሮች በአንድ ላይ አዋሕዶ መያዝ አለበት። `extends` ሊይዝ አይችልም።

## `--terminal-colors` {#arg-terminal-colors}

- **ዓይነት፦** በ`--terminal-colors=true` ወይም በ`--terminal-colors=false` መልክ የሚተላለፍ ቡሊያን
- **ነባሪ፦** የተርሚናሉን አቅም በራስ ሰር መለየት
- **አካባቢ፦** `TERMINAL_COLORS`

ውጤቱ በANSI ቀለሞች መታየቱን ይቆጣጠሩ።

## `--language` {#arg-language}

- **ዓይነት፦** ሕብረቁምፊ

ለጀርባ አገልግሎቱ መልእክቶች በሥርዓቱ ቋንቋ ፈንታ ሌላ ቋንቋ ይምረጡ።

## `--sora` {#arg-sora}

- **ዓይነት፦** የትእዛዝ መስመር ምልክት
- **አካባቢ፦** `IROHA_SORA_PROFILE`

SoraFS፣ የSoraNet የግንኙነት መክፈቻ ልውውጥና ባለብዙ መስመር ስምምነት የሚጠቀሙበትን የSORA Nexus መገለጫ ያንቁ። በውቅሩ ውስጥ በግልጽ የገለጹት የSORA Nexus መረብ አወቃቀር እንዳለ ይቆያል። የTaira ማስነሻ ሁልጊዜ ከዚህ አማራጭ ጋር ይጠራል።

## የFastPQ ቅንብሮችን መተካት {#fastpq-overrides}

`--fastpq-execution-mode <MODE>` እና `--fastpq-poseidon-mode <MODE>` የሚቀበሉት `cpu` ወይም `gpu` ብቻ ነው። የቀሩት አማራጮች የቴሌሜትሪ መለያ ጽሑፎችን ይተካሉ፦

- `--fastpq-device-class <LABEL>`
- `--fastpq-chip-family <LABEL>`
- `--fastpq-gpu-kind <LABEL>`

ለምሳሌ፦

```shell
iroha3d --fastpq-execution-mode gpu \
  --fastpq-poseidon-mode cpu \
  --fastpq-device-class apple-m4 \
  --fastpq-chip-family m4 \
  --fastpq-gpu-kind integrated
```

## ከመረብ ውጭ ውሂብ ማውጣትና በሙከራ ማስኬድ {#offline-exports-and-rehearsals}

እነዚህ አማራጮች ለአውታረ መረብ ኦፕሬተሮችና ለኦዲተሮች ያገለግላሉ። አንዳቸውም ኖዱን አያስነሱም። በሰንጠረዡ ላይ በተለየ መልኩ ካልተገለጸ በስተቀር ከ`--check-replay` ጋር ይሠራሉ። ይህም የቆመ ኖድን ማከማቻ ቅጂ ይጠቀማል።

| አማራጭ | ውጤት |
| --- | --- |
| `--export-taira-history` | የTaira ዳግም ማስኬጃ መረጃ ጠቋሚና ዋናዎቹ ብሎኮች በአዲስ የግል ማውጫ ውስጥ |
| `--attest-runtime-floor <HEIGHT>` | ስለተቀመጠ የፍተሻ ነጥብ የተፈረመ አንድ መግለጫ። ይህ የተለየ ክዋኔ ስለሆነ ከ`--check-replay` ጋር ማስኬድ አይቻልም። |
| `--rehearse-sorafs-repair`፣ `--repair-execution-time-ms` | የተፈረመ የSoraFS ጥገና ግብይትን በጊዜያዊው ሁኔታ ላይ ያስኬዳል |
| `--rehearse-taira-activation`፣ `--rehearse-taira-sponsor-stage`፣ `--rehearse-taira-keyed-state` | ከሙከራው በኋላ በሚወገዱ ቁልፎች ተጠቅሞ ጊዜ የተመደበላቸውን የTaira ለውጦች በጊዜያዊው ሁኔታ ላይ ያስኬዳል |
| `--recover-stock-row`፣ `--stock-row-output` | የአንድ የStock ክፍለ ጊዜ ይፋዊ ማስረጃ |
| `--runtime-addition-review-request`፣ `--runtime-addition-review-output` | ለSoraFS ኃላፊነት ባለበት መለያ ላይ የሚደረግን ማሻሻያ ለመፈተሽ የሚያገለግል ጥቅል |
| `--world-payout-export-request`፣ `--world-payout-export-output` | ነባር የአገልግሎት ክፍያ መዝገብ ግቤት ሁኔታውንና የመጨረሻ ውሳኔ ማግኘቱን ከሚያረጋግጡ ማስረጃዎች ጋር |
| `--ironwood-context-export-request`፣ `--ironwood-context-export-output` | የIronwood የሁኔታ መዝገቦች በዋናው መልካቸው፣ ለኦፕሬተሩ ብቻ |
| `--fee-evidence-anchor-range`፣ `--fee-evidence-anchor`፣ `--fee-evidence-anchor-sha256`፣ `--fee-evidence-output` | የእምነት መሠረት ወይም ከተረጋገጡ የአገልግሎት ክፍያ መዝገቦች የተዘጋጀ ማስረጃ |
| `--require-genesis-inrou-deployment-authority <ACCOUNT_ID>` | ከ`--check-config` ጋር ሲሠራ መለያው ከጀነሲስ በኋላ የSoraCloud አገልግሎቶችን ማሰማራት እንደሚችል ያረጋግጣል |

የሙከራ ሂደቱ ያደረጋቸውን ለውጦች ያስወግዳል። በማንኛውም ብሎክ ላይ አይፈርምም፣ ምንም ነገርም ይፋ አያደርግም።

## የተመነጨ የእገዛ ጽሑፍ {#generated-help}

ለተወሰነው የ`iroha3d` ግንባታ የተዘጋጀው ሙሉ የእገዛ ጽሑፍ ይህ ነው፦

::: details `iroha3d --help`

<!--@include: @/snippets/iroha3d-help.md-->

:::

ለራስዎ የምንጭ ኮድ የሥራ ቅጂ የተዘጋጀውን የእገዛ ጽሑፍ ለማየት ይህን ያስኪዱ፦

```shell
iroha3d --help
```
