---
translation_locale: am
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 7c07af7d7ab690e9fc9902af5c283e56502367be04be12280bbbb68a44022bd6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-supplemental-naming-link+reviewed-delta
---
# Musubi Kotodama ጥቅሎች {#musubi-kotodama-packages}

Musubi ለKotodama ምንጭ ጥቅሎች የመጀመሪያው ልቀት የጥቅል አስተዳዳሪ ነው። በሰንሰለት ላይ ያለ ትክክለኛ የጥገኝነት ግራፍ ይፈታል፣ የSoraFS ምንጭ ማህደሮችን ያረጋግጣል፣ የተመረጠውን የሥራ ቦታ ያጠናቅራል እና ይፈትሻል፣ ቀኖናዊ CAR ማህደሮችን ይገነባል፣ እንዲሁም የማይለወጡ ልቀቶችን በIroha በኩል ያትማል። የኮንትራት ኢላማዎችንም ያሰማራል፣ ያነቃቸዋል፣ መግቢያ ነጥቦቻቸውንም ይጠራል። ስለ ቋንቋው ራሱ [የKotodama ቋንቋ ጉብኝት](/am/guide/tutorials/kotodama.md)ን ይመልከቱ።

በሚፈልጉበት ጊዜ Musubi ይጠቀሙ -

- የKotodama ኮንትራት ፕሮጀክት ይፍጠሩ፣ ይፈትሹ፣ ያሰማሩ እና ይጥሩ
- ለተጠናቀረ ኮንትራት ዓይነት ያላቸው የTypeScript፣ Swift ወይም Kotlin ደንበኞችን ያመንጩ
- እንደገና ጥቅም ላይ ሊውሉ የሚችሉ የKotodama ቤተ-መጻሕፍትን ያትሙ
- ትክክለኛውን መሸጋገሪያ ግራፍ በ `Musubi.lock` ውስጥ ይሰኩ
- የጥገኝነት ምንጭን ከተጠናቀቀው SoraFS ማህደር ክሪፕቶግራፊያዊ ኮሚትመንቶችን እንደገና ይገንቡ
- አንድ ጥቅል ወይም ባለብዙ ጥቅል የስራ ቦታ ይገንቡ እና ይሞክሩ
- በሰንሰለት መዝገብ ቤት በኩል ፓኬጆችን ይፈትሹ፣ ያትሙ፣ ያንክኑ፣ ያቆዩ ወይም ተለዋጭ ስም ያግኙ

## የጥቅል ስሞች {#package-names}

ነጠላ ፕሮቶኮል-መደበኛ ጥቅል መራጮች የሚከተሉትን ይጠቀማሉ

```text
namespace/package
```

ትክክለኛው የመልቀቂያ መለያዎች ስሪት ያክላሉ -

```text
namespace/package@version
```

ከስም ቦታ በፊት ምንም መሪ `@` የለም። የስም ቦታ እንደ `universal` ያለ የውሂብ ቦታ ሥር ወይም እንደ `dex.universal` ያለ በጎራ የተገለጸ የስም ቦታ ነው። የብሎክቼይን መዝገብ ጥቅል ከመጠየቁ በፊት ያንን መዋቅራዊ የስም ቦታ ከአንድ የተረጋጋ የቤት የውሂብ ቦታ ጋር ያገናኛል።

## የቴክኒክ ማኒፌስት እና የመቆለፊያ ፋይል {#manifest-and-lockfile}

አንድ ጥቅል የተዘጋውን የመጀመሪያ ልቀት `Musubi.toml` እቅድ ይጠቀማል። ቴክኒካል ማኒፌስት `manifest-version = 1`፣ Kotodama እትም `"1"` እና IVM ABI ስሪት `1` ማወጅ አለበት። ተለዋጭ ቴክኒካዊ ማኒፌስት ወይም ABI ሁነታ የለም።

```toml
manifest-version = 1

[package]
namespace = "dex.universal"
name = "swap-core"
version = "0.1.0"
edition = "1"
abi-version = 1

[lib]
source-dir = "src"
exports = ["quote"]

[dependencies.math]
package = "std.universal/math"
version = "^1.0.0"
```

ጥገኞች ትክክለኛ ስሪቶችን፣ የእንክብካቤ ወይም የቲልዴ መስፈርቶችን፣ እንደ `1.*` ያሉ የዱር ካርዶችን እና በነጠላ ሰረዝ የተለዩ የንፅፅር ስብስቦችን እንደ `>=1.0.0,<2.0.0` መጠቀም ይችላሉ። የጥገኝነት ሰንጠረዥ ቁልፍ የወላጅ-አካባቢያዊ አስመጪ ተለዋጭ ስም ነው; . `package` ሁልጊዜ ነጠላ ፕሮቶኮል-መደበኛ የመመዝገቢያ መራጭ ነው።.

`Musubi.lock` ግራፉን ከትክክለኛው የጀነሲስ የተገኘ `NetworkId` እና ከተጠናቀቀው የመመዝገቢያ ቅጽበታዊ ገጽ እይታ ጋር ያገናኛል። የተመረጡትን የስራ ቦታ ሥሮች እና የማይለወጡ የመልቀቂያ አንጓዎችን ይመዘግባል፣ መለቀቅ፣ ምንጭ፣ በይነገጽ፣ ማህደር፣ ABI እና ትክክለኛ ጥገኝነት-ጠርዝ ክሪፕቶግራፊያዊ ኮሚትመንቶችን ጨምሮ። የተፈታው ግራፍ በሚፈልግበት ጊዜ ትይዩ ስሪቶች ይፈቀዳሉ።

## የውል ፕሮጀክት ይፍጠሩ {#create-a-contract-project}

የኮንትራት ምሳሌዎቹ ከተመሳሳዩ የIroha ክለሳ የተገነቡ `musubi`፣ `koto` እና `iroha` ፈጻሚ ፋይሎችን ይጠራሉ። ከታች ያሉት የጥቅል ምሳሌዎች እንደሚያደርጉት `cargo run --manifest-path /path/to/iroha/Cargo.toml -p musubi -- <command>` ያንኑ የMusubi CLI ከማንኛውም ማውጫ ያሂዳል።

```bash
musubi new counter
cd counter
musubi check
musubi test
musubi build
```

ነባሪው የኮንትራት አብነት የሚከተሉትን ይፈጥራል፦

```text
counter/
  Musubi.toml
  contracts/counter.ko
  tests/counter.test.ko
  README.md
  .gitignore
```

የ`Counter` seiyaku የኢንቲጀር ቆጣሪ፣ የ`hajimari` ማንቂያ መንጠቆ፣ በታወጀው `Increment` ፈቃድ የሚጠበቅ የ`increment` መግቢያ ነጥብ እና ይፋዊ የ`current` እይታ አለው። አራት ሙከራዎች ማንቃትን፣ የተሳኩ ዝመናዎችን፣ የስም ዓይነት ያለው የኮንትራት ስህተትን እና ያልተፈቀደለት ጠሪ ውድቅ መደረጉን ይሸፍናሉ። የእነሱ የሙከራ ውሂብ የኢንስታንስ ፈቃዱን እና የሕይወት ዑደት ፈቃዱን በግልጽ ይሰጣል፤ ስለዚህ የአካባቢ ሙከራዎች ቦርሳ፣ መዝገብ ቤት ወይም የሚሠራ አውታረ መረብ አያስፈልጋቸውም።

ለነባር ማውጫ `musubi init .` ይጠቀሙ፤ ነባር የምንጭ ፋይሎችን ይጠብቃል። `--name` ከማውጫው የተገመተውን የጥቅል ስም ይሽራል። የመነጨው ማኒፌስት የሚከተለው ነው፦

```toml
manifest-version = 1

[package]
namespace = "local"
name = "counter"
version = "0.1.0"
edition = "1"
abi-version = 1

[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

እያንዳንዱ የኮንትራት ኢላማ አንድ የ`.ko` ምንጭ ፋይል ይሰይማል፤ አንድ አርቲፋክትም ያመርታል። የሙከራ ኢላማ የሙከራ ፋይልን ወይም የሙከራ ፋይሎችን ማውጫ ይሰይማል። የመነሻ አብነቱ የሙከራ ሞጁል ኮንትራቱን በ`koto_test { target: "../contracts/counter.ko" }` ይመርጣል፤ ጥሪዎቹም እንደ `arguments: { step: 2 }` ያሉ ዓይነት ያላቸው የነጋሪ እሴት መዝገቦችን ያስተላልፋሉ።

የአካባቢ ግንባታዎች የ`dev` መገለጫን ይጠቀማሉ፤ አርቲፋክቱን፣ ማኒፌስቱን እና ይፋዊ በይነገጹን በ`target/kotodama/local/counter/dev/` ስር ይጽፋሉ። `--profile NAME` ሌላ የውጤት ማውጫ ይመርጣል፤ ማሰማራት እና ጥሪዎች በ`production` ይገነባሉ። የቦታ ያዥ የስም ቦታው `local` ለአካባቢ ሥራ ነው፦ `[package] namespace` እንዲያትሙ የተፈቀደልዎትን የመዝገብ ቤት የስም ቦታ እስኪሰይም ድረስ `musubi publish` አይቀበለውም።

## ይፈትሹ፣ ይሞክሩ እና ይመርምሩ {#check-test-and-inspect}

```bash
musubi test --contract counter --filter owner_raises_the_count --exact
musubi metadata
musubi tree
musubi --format json check
musubi --format sarif check
```

በሥራ ቦታ ውስጥ `--workspace` እያንዳንዱን አባል ይመርጣል፤ `-p namespace/package` ደግሞ አንድ ጥቅል ይመርጣል። `--manifest-path PATH` የላይኛውን ማውጫ ከመፈለግ ይልቅ ግልጽ ማኒፌስት ይሰይማል። `--format json` አንድ ስሪት ያለው ሰነድ ያወጣል፤ `--format sarif` ለ`check`፣ `build` እና `test` ይተገበራል፤ ተመሳሳዮቹን የKotodama ምርመራዎችም ይይዛል።

የKotodama የጥራት ፍተሻዎች በነባሪ ማስጠንቀቂያ ይሰጣሉ። የ`[lints]` ሰንጠረዥ ለእያንዳንዱ የፍተሻ ስም ደረጃ ያዘጋጃል፦

```toml
[lints]
unused-local = "deny"
exact-division = "allow"
deny-warnings = false
```

የራሱ ሰንጠረዥ የሌለው ጥቅል የሥራ ቦታው ሥር ሰንጠረዥን ይጠቀማል። `musubi check`፣ `build` እና `test` ለአንድ ሩጫ `--deny-warnings` ይቀበላሉ። `koto explain --list` የምርመራ ኮዶችን እና የጥራት ፍተሻዎችን ይዘረዝራል፤ `koto explain K5013` ደግሞ አንዱን ያብራራል፤ [የKotodama ምርመራዎችን](/am/reference/kotodama-diagnostics.md)ም ይመልከቱ።

የቋንቋ አገልጋይ ፕሮቶኮልን ለሚደግፍ አርታዒ የሚከተለውን ያስጀምሩ፦

```bash
musubi lsp --manifest-path Musubi.toml
```

አገልጋዩ እንደ ግንባታዎች ተመሳሳይ የጥቅል እና የመቆለፊያ መረጃ ይጠቀማል። የኮንትራት እና የቤተ-መጻሕፍት ኢላማዎችን፣ ያልተቀመጡ የምንጭ እና የማኒፌስት ማቆያዎችን፣ ምርመራዎችን፣ አሰሳን እና የሙከራ ሌንሶችን ያገለግላል። የጋራ ምንጭ የበርካታ ኮንትራቶች ከሆነ የትርጉም ኢላማውን በ`--contract NAME` ይምረጡ። ዳግም መጫኖች ጥገኝነቶችን ፈጽሞ አይቀይሩም፦ የጥገኝነት ለውጦችን ያስቀምጡ እና አርታዒውን እንደገና ከመጫንዎ በፊት `musubi check` ያሂዱ።

የአካባቢ `check`፣ `build` እና `test` በነባሪ የመለያ-አድራሻ ሰንሰለት መለያያ `753`ን ይጠቀማሉ። የሥራ ቦታ የአውታረ መረብ ትስስር፣ እንደ `--network taira` ያለ አብሮ የተሰራ መገለጫ፣ በ`--config` የቀረበ የደንበኛ ውቅር ወይም ግልጽ `--chain-discriminant` ሌላ እሴት ሊመርጥ ይችላል። `--zk` ለተመረጡት ኮንትራቶች እና ሙከራዎች የKotodama ZK ገጽታን ያነቃል፤ የአርታዒው አገልጋይ ተመሳሳዩን አማራጭ ይቀበላል።

## ዓይነት ያላቸው ደንበኞችን ያመንጩ {#generate-typed-clients}

ከ`musubi build` በኋላ ከሙሉው አርቲፋክት ደንበኛ ያመንጩ፦

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to --language kotlin --out bindings/Counter.kt
```

እያንዳንዱን ፋይል ከተዛማጁ የIroha SDK ጋር ይጠቀሙ። ማመንጨቱ አርቲፋክቱን ያረጋግጣል፤ የተረጋገጡ የነጋሪ እሴት እና የመመለሻ ንድፎቹንም ያነባል፤ ለብቻው ያለ ማኒፌስት ተቀባይነት የለውም። ከተለያዩ ጥቅሎች የመጡ የስም ዓይነቶች የተለያዩ ሆነው ይቆያሉ። እያንዳንዱ የመነጨ ገንቢ ትክክለኛውን ኮድ ሃሽ፣ መግቢያ ነጥብ እና ንድፎች ይይዛል፤ የተረጋገጠ የውጤት መፍቻ ያለው የተለየ የእይታ፣ የጥሪ፣ የማንቃት (`hajimari`) ወይም የማሻሻያ (`kaizen`) የጥያቄ ዓይነት ይመልሳል።

ገንቢዎቹ አይፈርሙም፣ ክፍያዎችን አይመርጡም፣ የማሰማራት አድራሻም አይመርጡም። ተዛማጁን የSDK ክዋኔ ይምረጡ፤ የኢላማው ንቁ ኮድ ሃሽ ከመነጨው ደንበኛ ጋር መዛመዱንም ያረጋግጡ። የKotodama `int`፣ አስርዮሽ እና የብዛት እሴቶች የSDKs ኪሳራ የሌላቸውን የቁጥር ዓይነቶች ይጠቀማሉ፤ ወደ ተንሳፋፊ ነጥብ ቁጥሮች አይቀይሯቸው። የTypeScript JSON ማስተላለፊያ `DataSpaceId`ን የሚቀበለው በJavaScript ደህንነቱ የተጠበቀ የኢንቲጀር ክልል ውስጥ ብቻ ነው፤ Swift እና Kotlin ግን ሙሉውን ያልተፈረመ 64-ቢት ክልል ይጠብቃሉ።

ይፋዊ መግቢያ ነጥቦቹ `crypto::private_input` ላይ ሊደርሱ የሚችሉ ኮንትራት ጥሬ የግል ምስክሮችን የሚያቀርብ የማረጋገጫ አመንጪ ወይም የአካባቢ የሙከራ አስተናጋጅ ያስፈልገዋል። ግንባታዎች `W_PROVER_PRIVATE_INPUT`ን ከተጎዱት መግቢያ ነጥቦች ጋር ሪፖርት ያደርጋሉ፤ Musubi ደግሞ የምርት የጋራ መግባባት አስተናጋጆች እነዚያን ምስክሮች ማቅረብ ስለማይችሉ አርቲፋክቱን ለማሰማራት እምቢ ይላል። `--zk` ብቻውን ይህንን አያስነሳም። ማረጋገጫዎችን ከጋራ መግባባት አስተናጋጁ ውጭ ያመንጩ፤ ይፋዊ ማረጋገጫዎችን የሚያረጋግጥ ኮንትራትም ያሰማሩ። ለዲተርሚኒስቲክ የጊዜ ገደቦች፣ ለይፋዊ የዘመን የዘር እሴቶች እና ለሙሉ የኮሚትመንት ምሳሌ [ዲተርሚኒዝም እና የዘፈቀደነት](/am/guide/tutorials/randomness.md)ን ይመልከቱ።

## የምንጭ ቤተ-መጻሕፍትን እንደገና ይጠቀሙ {#reuse-source-libraries}

ከኮንትራት ፕሮጀክቱ አጠገብ ግልጽ ይፋዊ በይነገጽ ያለው ቤተ-መጻሕፍት ይፍጠሩ፦

```bash
cd ..
musubi new arithmetic --template library --export twice
```

የቤተ-መጻሕፍቱ ማኒፌስት የሚከተሉትን ይዟል፦

```toml
[lib]
source-dir = "src"
exports = ["twice"]
```

በ`arithmetic/src/lib.ko` ውስጥ ያለውን የመነጨውን TODO ተግባር ይተኩ፦

```kotodama
module Library {
    export fn twice(int value) -> int {
        value + value
    }
}
```

ቤተ-መጻሕፍት `module` ነው። ተግባራትን፣ ቋሚዎችን፣ መዋቅሮችን፣ የዝርዝር ዓይነቶችን እና የስህተት ዝርዝር ዓይነቶችን ወደ ውጭ ሊልክ ይችላል፤ ሌሎች መግለጫዎች የግል ሆነው ይቆያሉ። የሞጁል እና የጥቅል ማንነቶች የስም ዓይነት ማንነት አካል ሆነው ይቆያሉ። ዘላቂ ሁኔታ እና የሕይወት ዑደት መንጠቆዎች የ`seiyaku` ኮንትራት ኢላማ ውስጥ ይገባሉ።

ወደ ኮንትራት ፕሮጀክቱ ይመለሱ እና የአካባቢውን ጥገኝነት ያክሉ፦

```bash
cd counter
musubi add arithmetic --path ../arithmetic --create-workspace
musubi check
```

የዱካ ጥገኝነቶች ከአንድ የሥራ ቦታ ሥር በታች መቆየት አለባቸው። ለሁለት ራሳቸውን የቻሉ ጎን ለጎን ያሉ ጥቅሎች `--create-workspace` ሁለቱንም እንደ አባላት የሚዘረዝር የወላጅ `Musubi.toml` ይጽፋል። ቀድሞውኑ የአውታረ መረብ ትስስሮችን፣ የማሰማራት ወይም የጥሪ መዝገቦችን ወይም የህትመት ሁኔታን የያዙ ጥቅሎችን እምቢ ይላል፤ የሥራ ቦታው ከእንግዲህ የማያነበውን የትኛውንም የአባል `Musubi.lock` ይዘረዝራል፤ በዚህም ሊሰርዙት ይችላሉ። የሥራ ቦታ ቀድሞ ካለ ሁለቱንም ጥቅሎች በ`members` ውስጥ ይዘርዝሩ፤ `--create-workspace`ን ይተዉት።

የጥገኝነቱ ተለዋጭ ስም ወደ ውጭ የተላኩ ስሞችን ለኮንትራቱ ያቀርባል፤ ስለዚህ ምንጩ `arithmetic::twice(3)`ን ሊጠራ ይችላል። ወደ ውጭ ያልተላከ ስም መጥራት ውድቅ ይደረጋል። የመዝገብ ቤት ጥገኝነቶች ልክ እንደ [የአካባቢ የሥራ ሂደት](#local-workflow) ቀኖናዊ የጥቅል መራጭ እና የስሪት መስፈርት ይጠቀማሉ።

የተጠናቀረ በይነገጽ ማስመጣት፣ `import seiyaku "./interfaces/pool.to" as Pool;`፣ ሙሉውን የ`.to` አርቲፋክት ከሚያስመጣው ጥቅል ያነባል። Musubi እነዚያን ትክክለኛ ባይቶች በጥቅሉ የምንጭ ዝርዝር እና ኮሚትመንት ውስጥ ያካትታል፤ ለብቻው ያለ የJSON ማኒፌስት አርቲፋክቱን ሊተካ አይችልም። [የቋንቋ ጉብኝቱ](/am/guide/tutorials/kotodama.md#typed-contract-calls-and-events) በሚመጡ በይነገጾች በኩል ዓይነት ያላቸውን ጥሪዎች ያሳያል።

## አውታረ መረብ ያስሩ እና ያሰማሩ {#bind-a-network-and-deploy}

የደንበኛ ውቅሩ ከፕሮጀክቱ ውጭ የሚገኝ በገንዘብ የተደገፈ መለያ እና ሊያስተዳድረው የሚችለውን ተለዋጭ ስም ይጠቀሙ። በ[ስማርት ኮንትራት ይገንቡ እና ያሰማሩ](/am/cookbook/smart-contracts.md#prerequisites) እንደተገለጸው፣ አስፈጻሚው ለትክክለኛው ተለዋጭ ስም ወይም ለወላጅ ወሰኑ `CanManageAccountAlias` ይፈልጋል። አውታረ መረቡን እና የኮንትራት ኢላማውን ተለዋጭ ስም ያስሩ፦

```bash
musubi network configure development \
  --config /absolute/path/client.toml \
  --fee-payer authority \
  --contract counter \
  --alias counter::your-domain.universal
musubi network list
musubi check --network development
musubi deploy --contract counter --locked
```

`counter::your-domain.universal`ን እርስዎ በያዙት ጎራ ውስጥ ባለ ተለዋጭ ስም (`name::domain.dataspace`) ይተኩ። ትስስሩ የአውታረ መረብ ማንነትን፣ የአድራሻ መገለጫን፣ የክፍያ ከፋይን፣ የደንበኛ ውቅር ማጣቀሻን እና የኢላማ ተለዋጭ ስምን ይመዘግባል፤ የሥራ ቦታው ነባሪም ይሆናል። የጥቅል የስም ቦታዎች እና የማሰማራት ተለዋጭ ስሞች ለብቻቸው ይመረጣሉ።

ማሰማራቱ የተቆለፈውን ምንጭ እንደገና ይገነባል፣ መልሶ ሊገኝ የሚችል የተፈረመ የግብይት ዕቅድ ይይዛል፣ የተከማቸውን አርቲፋክት እና ተለዋጭ ስም ካረጋገጠ በኋላ ከኮንትራቱ አድራሻ ጋር ደረሰኝ ያትማል። የመነሻ አብነቱ `hajimari`ን ስለሚያውጅ አዲሱ ኢንስታንስ እስኪነቃ ድረስ ሌላ ማንኛውንም ጥሪ እና እይታ ውድቅ ያደርጋል፤ የማሰማራቱ ውጤትም ከታች የሚታዩትን የክፍያ ጣሪያ አማራጮች የሚያክሉበትን የማንቃት ትዕዛዝ ያትማል።

`increment`ን ከመጥራትዎ በፊት ለጠሪው በኢንስታንስ ወሰን የተገደበውን `Increment` ፈቃድ ይስጡ። አድራሻውን በማሰማራት ደረሰኙ ውስጥ ባለው በመተካት ይህንን JSON እንደ `increment-permission.json` ያስቀምጡ፦

```json
{"name":"CanUseContractPermission","payload":{"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}}
```

የተካተተውን የ`payload` ነገር እንደሚታየው የታመቀ ያድርጉት፤ CLI በቀኖናዊ የJSON ቅርጽ ያልሆነ የፈቃድ ይዘትን ውድቅ ያደርጋል።

የኢንስታንሱ የአሁኑ የመለያ ባለቤት ወይም ያንኑ ትክክለኛ ፈቃድ ቀድሞ የያዘ መለያ ሊሰጠው ይችላል፤ የፓርላማ ባለቤትነት የመስጠት ሥልጣን አያስገኝም። የዚያን ሰጪ የደንበኛ ውቅር እና የጠሪውን ቀኖናዊ የመለያ መታወቂያ ይጠቀሙ፦

```bash
iroha --config /absolute/path/grantor.toml --fee-payer authority \
  account permission grant \
  --id '<CALLER_ACCOUNT_ID>' < increment-permission.json
```

ከዚያም ኮንትራቱን ያንቁ እና ይጠቀሙ፦

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi call --contract counter --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
musubi view --contract counter --entrypoint current
```

የJSON `int` ነጋሪ እሴቶች ቀኖናዊ የአስርዮሽ ሕብረቁምፊዎች ናቸው፤ ስለዚህ `step` `"1"` ነው። `--args-file PATH` ተመሳሳዩን በስም የተሰየመ የነጋሪ እሴት ነገር ከፋይል ያነባል። የተዋቀረው ጠሪ ፈቃዱን እስካሁን ካልያዘ የማንቃት ጥሪው በመጀመሪያ ለ`hajimari` ትክክለኛውን የ`CanInvokeContractEntrypoint` ራስን የመስጠት ፈቃድ ያዘጋጃል፤ የጥሪው የሥራ ሂደት `Increment`ን ፈጽሞ አይሰጥም። `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` በአንድ ትዕዛዝ ያሰማራል እና ያነቃል። ለዚህ የመነሻ አብነት የ`Increment` ፈቃድ ማንቃትን ተከትሎ ሊሰጥ ይችላል።

ሁኔታ የሚቀይሩ ጥሪዎች የተወሰነ የድምር ክፍያ ፈቃድ ይፈልጋሉ። ከላይ ያለው የአውታረ መረብ ትስስር የክፍያ ከፋይን ይመዘግባል፤ ነገር ግን የክፍያ ከፍተኛ ገደቦችን አይመዘግብም፤ ስለዚህ የክፍያ ጣሪያ አማራጮቹን ያስተላልፉ፦ `FEE_ASSET`ን ወደሚከፈልበት የንብረት ፍቺ መታወቂያ፣ `MAX_FEE`ን ደግሞ ጥሪውን እና ማንኛውንም የሕይወት ዑደት ራስን የመስጠት ፈቃድ የሚሸፍን አዎንታዊ የድምር ጣሪያ ያዘጋጁ። `musubi call` ከመፈረሙ በፊት በአሁኑ ሁኔታ ላይ ያስመስላል፤ የጋዝ ገደቡንም ከተመሰለው ጋዝ በተጨማሪ ትርፍ ቦታ ያወጣል፤ `--gas-limit` በግልጽ ያዘጋጀዋል። በመጀመሪያ የራሱን የሕይወት ዑደት ፈቃድ የሚሰጥ ጥሪ አስቀድሞ ሊመሰል አይችልም፤ `--gas-limit` ካልተሰጠ 1,500,000 ጋዝ ይጠቀማል።

የጠሪ ፈቃዶች እና የኮንትራቱ የራሱ የውጤት ፈቃዶች የተለያዩ ናቸው። ለጠሪ የታወጀ ፈቃድ መስጠት የኮንትራት መለያው የመዝገብ ሥራዎችን እንዲያከናውን አያስችለውም፤ እነዚያ ውጤቶች በኮንትራቱ ራሱ የተያዙ ፈቃዶችን ይፈልጋሉ።

`--prepare` የማሰማራት ወይም የጥሪ ዕቅድን ሳያስገባ ይይዛል፤ መዝገቡንም ያትማል። `musubi deploy --resume JOURNAL` ወይም `musubi call --resume JOURNAL` እነዚያን ትክክለኛ የተፈረሙ ግብይቶች እንደገና ሳይገነባ ወይም እንደገና ሳይፈርም መልሶ ያገኛቸዋል።

## አዋቅር Taira SoraFS ማምጣት {#configure-taira-sorafs-fetching}

Taira ለዚህ የስራ ሂደት ይፋዊ የሙከራ መረብ ነው።. ከ Taira ደንበኛ ውቅር በተመዝግቦ በገባው ሰንሰለት እና አሁን በተሰካው የጀነሲስ የተገኘ የአውታረ መረብ መለያ ይጀምሩ፣ ከዚያ አቅራቢ-ተኮር የተረጋገጡ የማምጣት ማሰሪያዎችን ከዚህ በታች ያክሉ። የ Taira ዳግም ማስጀመር `NetworkId`ን ሊለውጠው ይችላል። ከተረጋጋው ሰንሰለት UUID ከመገመት ይልቅ ከተፈረመው የማሰማራት መገለጫ ያድሱት። የመለያ ፊርማ ቁሳቁስ እና የአቅራቢ ኦፕሬተር ቁልፎች በባለቤት-ብቻ የሶፍትዌር ማስፈጸሚያ አካባቢ ፋይሎች ውስጥ መቆየት አለባቸው።

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"

[musubi.fetch]
network_id = "hash:4978D0BD15FC32B834672B27BBD8A03653B1DF060A1EEE7E9374D29AF3886D91#6774"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

የ Taira ተቀባይነት ያላቸውን አቅራቢዎች ከህዝብ የቴስትኔት ስርወ ያግኙ -

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

የአቅራቢው ካታሎግ የአቅራቢ ማንነቶችን እና የማስታወቂያ የመጨረሻ ነጥቦችን ያቀርባል። ከተመረጠው አቅራቢ ተጓዳኝ የኦፕሬተር ፍቃድ ያግኙ። የሶፍትዌር ማስፈጸሚያ አካባቢ የታሰሩ የዥረት ቶከኖችን ለመጠየቅ ያንን ቁልፍ ይጠቀማል; ቶከኖች CLI ክርክሮች ወይም የመቆለፊያ ፋይል ይዘት አይደሉም።

የ Taira አረጋጋጭ ፒን URL ን እንደ `url` አይጠቀሙ። ተመዝግበው የገቡት አረጋጋጮች SoraFS ማከማቻን ተካትተዋል። የእነሱ `https://taira-validator-{1,2,3,4}.sora.org` የመጨረሻ ነጥቦቻቸው የፒን ምዝገባን ይቀበላሉ፣ የማህደር ንባብ ደግሞ የተመረጠውን የተቀበለውን አቅራቢ HTTPS አመጣጥ ይጠቀማሉ።

## አካባቢያዊ የሥራ ፍሰት {#local-workflow}

ከላይኛው ተፋሰስ Iroha የስራ ቦታ ስር፣ የጥቅል ማውጫውን ይፍጠሩ ወይም ያስገቡ እና Musubi ን በጭነት በኩል ያሂዱ -

```bash
mkdir -p examples/swap-core
cd examples/swap-core

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  init . --template library --namespace dex.universal --name swap-core --export quote

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  add std.universal/math --version '^1.0.0' --rename math

cargo run --manifest-path ../../Cargo.toml -p musubi -- fetch --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- check --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- build --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- test --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- package --config client.toml
```

`fetch` የተጠናቀቀውን የመመዝገቢያ ግራፍ ይፈታል፣ ሲፈቀድ `Musubi.lock`ን ያዘምናል፣ እና የማይለወጥ የአካባቢ መሸጎጫ ከተረጋገጡ SoraFS አካባቢዎች ይሞላል። `check`፣ `build`፣ `test` እና `package` ከራሳቸው ስራ በፊት ተመሳሳይ ግራፍ እና መሸጎጫ ፍተሻዎችን ያከናውናሉ።.

ማንኛውንም የመቆለፊያ ፋይል ለውጥ ላለመቀበል `--locked` ይጠቀሙ። `--offline` ሁለቱም የመመዝገቢያ መረጃ ጠቋሚ እና እያንዳንዱ አስፈላጊ ማህደር አስቀድመው ሲሸጎጡ ብቻ ይጠቀሙ። `--frozen` እነዚህን ሁለት ገደቦች ያጣምራል። ከመስመር ውጭ መሸጎጫ ማጣት አልተሳካም፤ Musubi ያልተፈታ የመቆለፊያ ፋይል በጭራሽ አይጽፍም።

የጥገኝነት ምንጮች እንደ `math::add()` ያሉ ብቁ ጥሪዎችን ወደ ዲተርሚኒስቲክ ውስጣዊ የKotodama ስሞች እንደገና በመጻፍ ይገናኛሉ። ወደ ውጭ ያልተላከ ስም የሚጠራ የጥገኝነት ጥሪ ውድቅ ይደረጋል። የሚመጡ ቤተ-መጻሕፍት የታወጁትን ወደ ውጭ የሚላኩ ስሞቻቸውን ብቻ ያጋልጣሉ፤ የአካባቢ `[[contract]]` እና `[[test]]` ኢላማዎች ግልጽ የጥቅል ኢላማዎች ሆነው ይቆያሉ።

## መሸጎጫ ማረጋገጫ እና ጥገና {#cache-verification-and-repair}

የህዝብ መሸጎጫ ትዕዛዞች የማይለወጡ፣ የታተሙ የመመዝገቢያ ማህደሮች ላይ ይሰራሉ -

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache verify --all --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache repair --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  cache prune --dry-run --config client.toml
```

`cache repair` የተበላሹ ታማኝ ወራሾችን ለይቶ ያቆያል፣ እና የተጠናቀቀ የአቅራቢ ማስረጃ ሲፈቅድ ትክክለኛዎቹን ማህደሮች እንደገና ያመጣል። ባዶ ያልሆነ ቀጥታ ለውጥ ሲኖር መከርከሙ ሆን ተብሎ በመዘጋት ይከሽፋል፤ የተመደቡትን እጩዎች ለመመርመር `--dry-run`ን ይጠቀሙ።

## ማሸግ እና ህትመት {#packaging-and-publishing}

ማህደር ከመጻፍዎ በፊት ንፁህ አወንታዊ ፋይልን ይፈትሹ እና ከዚያ ነጠላ ፕሮቶኮል-ደረጃውን የጠበቀ ጥቅል ይገንቡ -

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --list --locked --config client.toml

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  package --locked --config client.toml
```

`package` `target/package/<namespace>-<name>-<version>.car` ይጽፋል። CAR ነጠላ ፕሮቶኮል-ደረጃውን የጠበቀ ጥቅል ቴክኒካል ማኒፌስት፣ የትርጓሜ ልቀት ቴክኒካል ማኒፌስት፣ ትክክለኛ የማረጋገጫ መቆለፊያ፣ የምንጭ ዛፍ፣ በይነገጽ ምስጠራ ዳይጀስት እሴት፣ እና SoraFS ማህደር ክሪፕቶግራፊያዊ ኮሚትመንት። በመጀመሪያው ልቀት CLI ውስጥ ምንም የተለየ `pack`፣ `--car-out`፣ `--sorafs-manifest-out` ወይም `--source-plan-out` ትዕዛዞች የሉም።

ህትመት የተፈረመ፣ ሊጀመር የሚችል የአውታረ መረብ የስራ ፍሰት ነው። የተመረጠው `client.toml` የሚፈለጉትን `[musubi.publication]` ማሰሪያዎች እንዲሁም መለያውን እና Taira የአውታረ መረብ ውቅረትን መያዝ አለበት። በትክክል አንድ የስራ ቦታ አባል ያሽጉ -

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  publish -p dex.universal/swap-core --locked --config client.toml
```

የክዋኔው ጆርናል እና የዘር መግቢያ ድንበር ዘላቂ ከሆኑ በኋላ ለመመለስ `--detach`ን ይጠቀሙ። በ`publish --resume <operation-id> --config client.toml` ዘላቂ ቀዶ ጥገናን ይቀጥሉ። ጠባቡ `--recover <operation-id>` መንገድ እንደገና የሚገነባው ብቻ ነው ለንፁህ ቅድመ-መግቢያ ጆርናል የማይለወጡ ረዳት መዝገቦች ይጎድላሉ። ምንም ህትመት `--dry-run` ወይም አጠቃላይ የህዝብ ሰቀላ ተተኪ አማራጭ የለም; ለአካባቢያዊ ቅድመ በረራ `package --list` እና `package` ያሂዱ።

## የመመዝገቢያ መጠይቆች እና የሕይወት ዑደት {#registry-queries-and-lifecycle}

የተጠናቀቀውን መዝገብ ይፈልጉ እና ይፈትሹ በተመሳሳዩ Taira የደንበኛ ውቅር -

```bash
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  search swap --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  info dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  versions dex.universal/swap-core --config client.toml
cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  alias resolve swap --config client.toml
```

ያንኪንግ ከአዳዲስ ጥራቶች የማይለወጥ ልቀትን አያካትትም አሁን ያሉት ትክክለኛ መቆለፊያዎች ሊባዙ የሚችሉ ሲሆኑ። መጀመሪያ የአሁኑን የያንክ ክለሳ ያንብቡ፣ ከዚያ የንፅፅር እና የማዘጋጀት ሚውቴሽን ያስገቡ -

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

cargo run --manifest-path ../../Cargo.toml -p musubi -- \
  yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

ያንን ሁኔታ ለመቀልበስ `unyank`ን ከተመሳሳይ ጥቅል፣ ስሪት እና አዲስ የተነበበ ክለሳ ጋር ይጠቀሙ። የጥቅል ባለቤትነት እና የጠባቂ ሚናዎች ህትመትን፣ ያንክን፣ ሜታዳታን ይቆጣጠራሉ፣ እና የማህደር-አካባቢ ፈቃዶች። ዓለም አቀፍ ተለዋጭ ስሞች የራሳቸው ዋጋ ያለው ምዝገባ፣ እንደገና ማነጣጠር ታሪክ እና ማወዳደር እና ማሻሻያዎች አሏቸው። የጥቅል ባለቤትነት አቋራጮች አይደሉም።

## Iroha ሽፈኖች {#iroha-surfaces}

Musubi የመጀመሪያ ልቀት V1 መመሪያዎችን እና መጠይቆችን ይጠቀማል -

|ሽፈን|ዓላማ|
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1`|የስም ቦታን ከተረጋጋው የቤት ዳታ ቦታ ጋር ያያይዙ።|
|`RegisterMusubiArchiveV1`|የማይለወጥ የተረጋገጠ የምንጭ ማህደር ክሪፕቶግራፊያዊ ኮሚትመንት ይመዝገቡ።|
|`AddMusubiArchiveLocationV1`|የተረጋገጠ SoraFS ማህደር ቦታ ያክሉ ወይም ያድሱ።|
|`PublishMusubiReleaseV1`|ጥቅል ይጠይቁ ወይም ያዘምኑ እና አንድ የማይለወጥ ልቀት ያትሙ።|
|`SetMusubiReleaseYankV1`|የጨረታ ማስከበሪያ እና የጨረታ ማስከበሪያ|
|`InviteMusubiPackageMaintainerV1`|ግልጽ የሆነውን የጥቅል ሚና ግብዣ ፍሰት ይጀምሩ።|
|`RegisterMusubiAliasV1` / `RetargetMusubiAliasV1`|የሚተዳደር አለምአቀፍ ተለዋጭ ስም ይመዝገቡ ወይም እንደገና ያነጣጠሩ።|
|`AssertMusubiReleaseDigestV1`|ትክክለኛውን የማይለወጥ የመልቀቂያ ምስጠራ ዳይጀስት እሴትን ያረጋግጡ።|
|`FindMusubiExactPackageV1`|አንድ ትክክለኛ ጥቅል እና ክለሳዎቹን ያንብቡ።|
|`FindMusubiExactReleaseV1`|አንድ ትክክለኛ የመልቀቂያ ቅጽበታዊ ገጽ እይታን ያንብቡ።|
|`FindMusubiResolverIndexV1` / `FindMusubiVersionsV1`|የተጠናቀቁ የመልቀቂያ እጩዎችን ይፍቱ ወይም ይዘርዝሩ።|
|`FindMusubiArchiveLocationsV1`|የተጠናቀቁ በአቅራቢ የሚደገፉ የማህደር ቦታዎችን ያንብቡ።|
|`FindMusubiAliasV1` / `FindMusubiAliasHistoryV1`|የአሁኑን ተለዋጭ ስም ኢላማ ወይም የማይለወጥ ታሪኩን ያንብቡ።|

Torii በ`/v1/musubi/*` ስር የመተግበሪያውን መንገድ ቤተሰብ ያጋልጣል። MCP መሳሪያዎች የአሁኑን `iroha.musubi.queries.*` እና `iroha.musubi.instructions.*` ስሞችን ይጠቀማሉ። ለሰፊው API ካርታ [Torii የመጨረሻ ነጥቦች](/am/reference/torii-endpoints.md) እና [የመጠይቅ ማጣቀሻ](/am/reference/queries.md) ይመልከቱ።
