---
translation_locale: am
translation_source: /guide/tutorials/musubi.md
translation_source_hash: 6dd64043891b0b87953a5b5eb7e1e6bd73bc99a56ffd23de645480b8069d5f6a
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+reviewed-supplemental-naming-link
---

# የMusubi Kotodama ጥቅሎች {#musubi-kotodama-packages}

Musubi የIroha ስማርት ውል መጻፊያ ቋንቋ ለሆነው Kotodama የሚያገለግል የጥቅል አስተዳዳሪና የውል መሣሪያ ነው። በኮምፒውተርዎ ላይ ውል ይፈጥራል፣ በኮምፓይለር ያቀናብራል፣ ይፈትሻል። ከዚያም ውሉን በአውታረ መረብ ላይ ያሰማራል፣ ይጠራዋል።

Musubi የጋራ ላይብረሪዎችንም ያስተዳድራል። በሰንሰለቱ ላይ ስሪቶቹ በትክክል የተወሰኑበትን የጥገኝነት ግራፍ ያዘጋጃል፣ የSoraFS ምንጭ ኮድ ማህደሮችን ትክክለኛነት ያረጋግጣል፣ መደበኛ የCAR ማህደሮችን ይገነባል፣ በIroha አማካይነትም ሊለወጡ የማይችሉ ልቀቶችን ያትማል።

የሚከተሉትን ማድረግ ሲያስፈልግዎት Musubi ይጠቀሙ፦

- የKotodama ውል መፍጠር፣ መፈተሽ፣ ማሰማራትና መጥራት
- ለተጠናቀረ ኮንትራት ዓይነት ያላቸው የTypeScript፣ Swift ወይም Kotlin ደንበኞችን ያመንጩ
- እንደገና ጥቅም ላይ ሊውሉ የሚችሉ የKotodama ቤተ-መጻሕፍትን ያትሙ
- ቀጥተኛና ተዘዋዋሪ ጥገኝነቶችን የሚያካትተውን ግራፍ በ`Musubi.lock` ውስጥ በትክክል ወስኖ ማስቀመጥ
- ጥቅሉ የሚመሠረትባቸውን ጥቅሎች ምንጭ ኮድ የመጨረሻ ውሳኔ ካገኙ የSoraFS ማህደር የምስጠራ ማሰሪያ እሴቶች መልሶ መገንባት
- አንድ ጥቅል ወይም በርካታ ጥቅሎችን የያዘ ስብስብ መገንባትና መፈተሽ
- በሰንሰለቱ ላይ ባለው የጥቅል መዝገብ በኩል ጥቅሎችን መመርመር፣ ማተም፣ ማግለል፣ መንከባከብ ወይም ተለዋጭ ስም መስጠት

## Musubi መጫን {#install-musubi}

ከIroha ኮድ ማከማቻ ሥር ማውጫ ሆነው ትእዛዙን ይገንቡ፦

```bash
cargo build --release --locked -p musubi
export PATH="$PWD/target/release:$PATH"
musubi --help
```

## ውል መፍጠርና መፈተሽ {#create-and-test-a-contract}

`musubi new` ወዲያውኑ የሚሠራ ጥቅል ይፈጥራል። ጥቅሉ የቆጣሪ ውል፣ አራት ሙከራዎች፣ README እና `.gitignore` ይዟል።

```bash
musubi new counter
cd counter

musubi check
musubi test
musubi build
```

`check` ስህተቶችን ያገኛል፣ `test` በኮምፒውተርዎ ላይ በሚገኘው Iroha Virtual Machine ውስጥ ሙከራዎቹን ያስኪዳል፣ `build` ደግሞ ባይትኮዱን በ`target/kotodama/local/counter/dev/counter.to` ውስጥ ይጽፋል። ከእነዚህ ትእዛዞች አንዳቸውም አውታረ መረብ ወይም የኪስ ቦርሳ አይፈልጉም።

የ`Counter` seiyaku የኢንቲጀር ቆጣሪ፣ የ`hajimari` ማንቂያ መንጠቆ፣ በታወጀው `Increment` ፈቃድ የሚጠበቅ የ`increment` መግቢያ ነጥብ እና ይፋዊ የ`current` እይታ አለው። አራት ሙከራዎች ማንቃትን፣ የተሳኩ ዝመናዎችን፣ የስም ዓይነት ያለው የኮንትራት ስህተትን እና ያልተፈቀደለት ጠሪ ውድቅ መደረጉን ይሸፍናሉ። የእነሱ የሙከራ ውሂብ የኢንስታንስ ፈቃዱን እና የሕይወት ዑደት ፈቃዱን በግልጽ ይሰጣል፤ ስለዚህ የአካባቢ ሙከራዎች ቦርሳ፣ መዝገብ ቤት ወይም የሚሠራ አውታረ መረብ አያስፈልጋቸውም።

አንድ ሙከራ ለማስኬድ `musubi test --filter owner_raises_the_count --exact` ይጠቀሙ። ቀድሞ በነበረ ማውጫ ውስጥ ጥቅል ለመፍጠር `musubi init` ይጠቀሙ።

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

የአካባቢ `check`፣ `build` እና `test` በነባሪ የመለያ-አድራሻ ሰንሰለት መለያያ `753`ን ይጠቀማሉ። የሥራ ቦታ የአውታረ መረብ ትስስር፣ እንደ `--network taira` ያለ አብሮ የተሰራ መገለጫ፣ በ`--config` የቀረበ የደንበኛ ውቅር ወይም ግልጽ `--chain-discriminant` ሌላ እሴት ሊመርጥ ይችላል። `--zk` ለተመረጡት ኮንትራቶች እና ሙከራዎች የKotodama ZK ገጽታን ያነቃል፤ የአርታዒው አገልጋይ ተመሳሳዩን አማራጭ ይቀበላል።

ይፋዊ መግቢያ ነጥቦቹ `crypto::private_input` ላይ ሊደርሱ የሚችሉ ኮንትራት ጥሬ የግል ምስክሮችን የሚያቀርብ የማረጋገጫ አመንጪ ወይም የአካባቢ የሙከራ አስተናጋጅ ያስፈልገዋል። ግንባታዎች `W_PROVER_PRIVATE_INPUT`ን ከተጎዱት መግቢያ ነጥቦች ጋር ሪፖርት ያደርጋሉ፤ Musubi ደግሞ የምርት የጋራ መግባባት አስተናጋጆች እነዚያን ምስክሮች ማቅረብ ስለማይችሉ አርቲፋክቱን ለማሰማራት እምቢ ይላል። `--zk` ብቻውን ይህንን አያስነሳም። ማረጋገጫዎችን ከጋራ መግባባት አስተናጋጁ ውጭ ያመንጩ፤ ይፋዊ ማረጋገጫዎችን የሚያረጋግጥ ኮንትራትም ያሰማሩ። ለዲተርሚኒስቲክ የጊዜ ገደቦች፣ ለይፋዊ የዘመን የዘር እሴቶች እና ለሙሉ የኮሚትመንት ምሳሌ [ዲተርሚኒዝም እና የዘፈቀደነት](/am/guide/tutorials/randomness.md)ን ይመልከቱ።

## የደንበኛ ኮድ ማመንጨት {#generate-client-code}

`musubi bindgen` በኮምፓይለር የተቀናበረ ውል ያነባል። ለመተግበሪያውም የውሂብ ዓይነት የተወሰነላቸውን የጥያቄ መገንቢያዎችና የውጤት ኮድ መፍቻዎች ይጽፋል፦

```bash
mkdir -p bindings
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language typescript --out bindings/Counter.ts
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language swift --out bindings/Counter.swift
musubi bindgen target/kotodama/local/counter/dev/counter.to \
  --language kotlin --out bindings/Counter.kt
```

እያንዳንዱን ፋይል ከተዛማጁ የIroha SDK ጋር ይጠቀሙ። ማመንጨቱ አርቲፋክቱን ያረጋግጣል፤ የተረጋገጡ የነጋሪ እሴት እና የመመለሻ ንድፎቹንም ያነባል፤ ለብቻው ያለ ማኒፌስት ተቀባይነት የለውም። ከተለያዩ ጥቅሎች የመጡ የስም ዓይነቶች የተለያዩ ሆነው ይቆያሉ። እያንዳንዱ የመነጨ ገንቢ ትክክለኛውን ኮድ ሃሽ፣ መግቢያ ነጥብ እና ንድፎች ይይዛል፤ የተረጋገጠ የውጤት መፍቻ ያለው የተለየ የእይታ፣ የጥሪ፣ የማንቃት (`hajimari`) ወይም የማሻሻያ (`kaizen`) የጥያቄ ዓይነት ይመልሳል።

ገንቢዎቹ አይፈርሙም፣ ክፍያዎችን አይመርጡም፣ የማሰማራት አድራሻም አይመርጡም። ተዛማጁን የSDK ክዋኔ ይምረጡ፤ የኢላማው ንቁ ኮድ ሃሽ ከመነጨው ደንበኛ ጋር መዛመዱንም ያረጋግጡ። የKotodama `int`፣ አስርዮሽ እና የብዛት እሴቶች የSDKs ኪሳራ የሌላቸውን የቁጥር ዓይነቶች ይጠቀማሉ፤ ወደ ተንሳፋፊ ነጥብ ቁጥሮች አይቀይሯቸው። የTypeScript JSON ማስተላለፊያ `DataSpaceId`ን የሚቀበለው በJavaScript ደህንነቱ የተጠበቀ የኢንቲጀር ክልል ውስጥ ብቻ ነው፤ Swift እና Kotlin ግን ሙሉውን ያልተፈረመ 64-ቢት ክልል ይጠብቃሉ።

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

## ውል ማሰማራትና መጥራት {#deploy-and-call-a-contract}

በእነዚህ ደረጃዎች ውስጥ በ`../localnet` የሚገኘውን [የአካባቢ አውታረ መረብ](/am/guide/tutorials/index.md#prepare-a-local-network) እንጠቀማለን። መጀመሪያ ለMusubi የኪስ ቦርሳ ይስጡና ለውሉ ስም የሚያገለግል ጎራ ያግኙ፦

```bash
musubi wallet import --wallet local --config ../localnet/client.toml
musubi wallet namespace --wallet local docs.universal
```

Musubi የኪስ ቦርሳዎችን ከፕሮጀክትዎ ውጭ ባለ የግል ማውጫ ውስጥ ያስቀምጣል። ለይፋዊው የሙከራ መረብ ግን `musubi wallet create` እና `musubi wallet fund` ይጠቀሙ። እነዚህ ትእዛዞች በTaira ላይ መለያ ይፈጥራሉ፣ ከቶከን ማከፋፈያውም ቶከኖችን ወደ መለያው ያስገባሉ።

ጥቅሉን ከአውታረ መረቡ ጋር ያስተሳስሩና ለውሉ በሰንሰለቱ ላይ የሚያገለግል ስም ይስጡት። ከዚያ ውሉን ያሰማሩ፦

```bash
musubi network configure localnet --wallet local \
  --contract counter --alias counter::docs.universal
musubi deploy --activate \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
```

`network configure` የ`Musubi.networks.toml` ፋይልን ይጽፋል። የአውታረ መረቡን ID እና የኪስ ቦርሳውን ውቅር ዱካ ያስቀምጣል። ቁልፍ ፈጽሞ አያስቀምጥም።

`deploy` ውሉን በ`production` መገለጫ እንደገና ይገነባል፣ የአገልግሎት ክፍያዎቹን ያሳያል፣ ግብይቶቹን ይልካል፣ ሁኔታቸውም `Applied` እስኪሆን ይጠብቃል። ቆጣሪው የመጀመሪያ ሁኔታውን የሚወስን `hajimari` የተባለ የማስጀመሪያ ተግባር ይገልጻል። ያ ተግባር እስኪፈጸም ድረስ ውሉ ሌሎች ጥሪዎችን በሙሉ ውድቅ ያደርጋል። `--activate` ውሉ ከተሰማራ በኋላ ተግባሩን ያስኪዳል።

`--max-fee` ለማስጀመሪያ ተግባሩ ለመክፈል የተስማሙበት ከፍተኛው መጠን ሲሆን የሚገለጸው `--max-fee-asset` በሚጠቅሰው ንብረት ነው። ከላይ ያለው ID በተፈጠረ የአካባቢ አውታረ መረብ ላይ XORን ይወክላል። የውል ጥሪ መጀመሪያ ለጠቅላላው የጋዝ ገደብ የሚበቃ የአገልግሎት ክፍያ ይይዛል። በዚያ አውታረ መረብ ላይ ይህ ወደ 75 XOR ይሆናል። በመጨረሻ የሚከፍለው ግን ለተጠቀመበት ጋዝ ብቻ ሲሆን ለዚህ ውል ከ1 XOR ያንሳል።

ቆጣሪው እንዲቀይሩት የሚፈቅደው የ`Increment` ፈቃዱ ላላቸው ብቻ ነው። `deploy` ያተመውን የውል አድራሻ ተጠቅመው ይህን ፋይል በ`increment.json` ስም ያስቀምጡ፦

```json
{
  "name": "CanUseContractPermission",
  "payload": {"contract":"<CONTRACT_ADDRESS>","permission":"Increment"}
}
```

`payload` ያለ ክፍተት በአንድ መስመር ላይ ይቆይ። CLI የሚቀበለው በ[መደበኛ JSON](/am/blockchain/metadata.md#json-input-for-the-cli) ቅርጽ ብቻ ነው።

ፈቃዱን ለመለያዎ ይስጡ፣ ውሉን ይጥሩና ውጤቱን ያንብቡ፦

```bash
iroha --config ../localnet/client.toml --fee-payer authority \
  account permission grant --id "<YOUR_ACCOUNT_ID>" < increment.json

musubi call --entrypoint increment --args '{"step":"1"}' \
  --max-fee-asset 6TEAJqbb8oEPmLncoNiMRbLEK6tw --max-fee 100
musubi view --contract counter --entrypoint current
```

የ`int` ነጋሪ እሴቶችን እንደ `"1"` ባሉ የአስርዮሽ ሕብረቁምፊዎች ይጻፉ። `call` ከመፈረሙ በፊት ጥሪውን በማስመሰል ይሞክራል፣ ሙከራው ካልተሳካም ይቆማል። `view` ሁኔታውን ያነባል፣ ምንም አያስከፍልም።

የጠሪ ፈቃዶች እና የኮንትራቱ የራሱ የውጤት ፈቃዶች የተለያዩ ናቸው። ለጠሪ የታወጀ ፈቃድ መስጠት የኮንትራት መለያው የመዝገብ ሥራዎችን እንዲያከናውን አያስችለውም፤ እነዚያ ውጤቶች በኮንትራቱ ራሱ የተያዙ ፈቃዶችን ይፈልጋሉ።

### የተቋረጠ የማሰማራት ሂደትን መቀጠል {#recover-an-interrupted-deployment}

`deploy` እና `call` የተፈረሙትን ግብይቶች ከመላካቸው በፊት በ`target/` ሥር ባለ የሂደት መዝገብ ውስጥ ያስቀምጣሉ። ትእዛዙ ከቆመ የዚያን መዝገብ ዱካ ተጠቅመው ይቀጥሉ፦

```bash
musubi deploy --resume '<JOURNAL>'
musubi call --resume '<JOURNAL>'
```

Musubi ከዚያ እነዚያኑ ግብይቶች ይከታተላል። አዲስ ግብይቶችን አይፈርምም። `--prepare` ግብይቶቹን ሳይልክ የሂደት መዝገቡን ይፈጥራል፣ `--cancel <JOURNAL>` ደግሞ ፈጽሞ ያልተላከን ዕቅድ ይሰርዛል።

## አውታረ መረብ ያስሩ እና ያሰማሩ {#bind-a-network-and-deploy}

የደንበኛ ውቅሩ ከፕሮጀክቱ ውጭ የሚገኝ በገንዘብ የተደገፈ መለያ እና ሊያስተዳድረው የሚችለውን ተለዋጭ ስም ይጠቀሙ። በ[ስማርት ኮንትራት ይገንቡ እና ያሰማሩ](/am/cookbook/smart-contracts.md#troubleshooting) እንደተገለጸው፣ አስፈጻሚው ለትክክለኛው ተለዋጭ ስም ወይም ለወላጅ ወሰኑ `CanManageAccountAlias` ይፈልጋል። አውታረ መረቡን እና የኮንትራት ኢላማውን ተለዋጭ ስም ያስሩ፦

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

ሁኔታ የሚቀይሩ ጥሪዎች የተወሰነ የድምር ክፍያ ፈቃድ ይፈልጋሉ። ከላይ ያለው የአውታረ መረብ ትስስር የክፍያ ከፋይን ይመዘግባል፤ ነገር ግን የክፍያ ከፍተኛ ገደቦችን አይመዘግብም፤ ስለዚህ የክፍያ ጣሪያ አማራጮቹን ያስተላልፉ፦ `FEE_ASSET`ን ወደሚከፈልበት የንብረት ፍቺ መታወቂያ፣ `MAX_FEE`ን ደግሞ ጥሪውን እና ማንኛውንም የሕይወት ዑደት ራስን የመስጠት ፈቃድ የሚሸፍን አዎንታዊ የድምር ጣሪያ ያዘጋጁ። `musubi call` ከመፈረሙ በፊት በአሁኑ ሁኔታ ላይ ያስመስላል፤ የጋዝ ገደቡንም ከተመሰለው ጋዝ በተጨማሪ ትርፍ ቦታ ያወጣል፤ `--gas-limit` በግልጽ ያዘጋጀዋል። በመጀመሪያ የራሱን የሕይወት ዑደት ፈቃድ የሚሰጥ ጥሪ አስቀድሞ ሊመሰል አይችልም፤ `--gas-limit` ካልተሰጠ 1,500,000 ጋዝ ይጠቀማል።

```bash
musubi call --contract counter --entrypoint hajimari \
  --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"
```

የJSON `int` ነጋሪ እሴቶች ቀኖናዊ የአስርዮሽ ሕብረቁምፊዎች ናቸው፤ ስለዚህ `step` `"1"` ነው። `--args-file PATH` ተመሳሳዩን በስም የተሰየመ የነጋሪ እሴት ነገር ከፋይል ያነባል። የተዋቀረው ጠሪ ፈቃዱን እስካሁን ካልያዘ የማንቃት ጥሪው በመጀመሪያ ለ`hajimari` ትክክለኛውን የ`CanInvokeContractEntrypoint` ራስን የመስጠት ፈቃድ ያዘጋጃል፤ የጥሪው የሥራ ሂደት `Increment`ን ፈጽሞ አይሰጥም። `musubi deploy --activate --max-fee-asset "$FEE_ASSET" --max-fee "$MAX_FEE"` በአንድ ትዕዛዝ ያሰማራል እና ያነቃል። ለዚህ የመነሻ አብነት የ`Increment` ፈቃድ ማንቃትን ተከትሎ ሊሰጥ ይችላል።

## የጥቅል ስሞች {#package-names}

መደበኛ የጥቅል መምረጫዎች ይህን ቅርጽ ይጠቀማሉ፦

```text
namespace/package
```

የተወሰነ ልቀትን የሚለዩ መታወቂያዎች ስሪቱንም ይጨምራሉ፦

```text
namespace/package@version
```

ከስም ክልሉ በፊት `@` አይጻፍም። የስም ክልል እንደ `universal` ያለ የውሂብ ቦታ ሥር ወይም እንደ `dex.universal` ያለ በጎራ ስም የተለየ የውሂብ ቦታ ነው። የጥቅል ባለቤትነት ከመጠየቁ በፊት መዝገቡ በዚህ መልክ የተዋቀረውን የስም ክልል ከአንድ ቋሚ መነሻ የውሂብ ቦታ ጋር ያስተሳስራል።

## ገላጭ ፋይልና ስሪቶችን የሚወስነው ፋይል {#manifest-and-lockfile}

ጥቅሉ በመጀመሪያው ልቀት የተወሰነውንና ተጨማሪ መስኮች የማይቀበለውን የ`Musubi.toml` የውሂብ መዋቅር መግለጫ ይጠቀማል። ገላጭ ፋይሉ `manifest-version = 1`፣ የKotodama እትም `"1"` እና የIVM ABI ስሪት `1` መግለጽ አለበት። ለገላጭ ፋይሉም ሆነ ለABI ሌላ የአሠራር ሁነታ የለም።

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

ይህ ምሳሌ ላይብረሪ ነው። አንድ ጥቅል ውሎችንና ሙከራዎችንም ሊገልጽ ይችላል፦

```toml
[[contract]]
name = "counter"
path = "contracts/counter.ko"

[[test]]
name = "counter"
path = "tests/counter.test.ko"
```

እያንዳንዱ የኮንትራት ኢላማ አንድ የ`.ko` ምንጭ ፋይል ይሰይማል፤ አንድ አርቲፋክትም ያመርታል። የሙከራ ኢላማ የሙከራ ፋይልን ወይም የሙከራ ፋይሎችን ማውጫ ይሰይማል። የመነሻ አብነቱ የሙከራ ሞጁል ኮንትራቱን በ`koto_test { target: "../contracts/counter.ko" }` ይመርጣል፤ ጥሪዎቹም እንደ `arguments: { step: 2 }` ያሉ ዓይነት ያላቸው የነጋሪ እሴት መዝገቦችን ያስተላልፋሉ።

የ`[lints]` ሰንጠረዥ ለእያንዳንዱ የኮምፓይለር ኮድ ፍተሻ ደንብ ደረጃ ይወስናል። ለምሳሌ `unused-local = "deny"`። `koto explain --list` የፍተሻ ደንቦቹን ይዘረዝራል። በርካታ ጥቅሎችን በአንድነት ለመገንባት በአንድ ማውጫ ሥር ያስቀምጧቸው። በዚያ ማውጫ የሚገኘው `Musubi.toml` ፋይል `members` የያዘ የ`[workspace]` ሰንጠረዥ ሊኖረው ይገባል።

ለጥገኝነቶች የተወሰኑ ስሪቶችን፣ በካሬት ወይም በቲልዳ ምልክት የሚገለጹ መስፈርቶችን፣ እንደ `1.*` ያሉ ተተኪ ምልክቶችንና እንደ `>=1.0.0,<2.0.0` ያሉ በኮማ የተለዩ የንጽጽር ሁኔታዎች ስብስቦችን መጠቀም ይቻላል። የጥገኝነት ሰንጠረዡ ቁልፍ ጥገኝነቱን የሚያስመጣው ጥቅል ብቻ የሚጠቀምበት ተለዋጭ ስም ነው። `package` ሁልጊዜ የጥቅል መዝገቡ መደበኛ መምረጫ ነው።

`Musubi.lock` ግራፉን ከጀነሲስ ብሎኩ ከተገኘው ትክክለኛ `NetworkId` እና የመጨረሻ ውሳኔ ካገኘው የጥቅል መዝገቡ የአንድ ጊዜ ሁኔታ ቅጂ ጋር ያስተሳስራል። የተመረጡትን የጥቅሎች ስብስብ ሥሮችና ሊለወጡ የማይችሉትን የልቀት ኖዶች ይመዘግባል። እነዚህም የልቀቱን፣ የምንጭ ኮዱን፣ የበይነገጹን፣ የማህደሩን፣ የABI እና የእያንዳንዱን የተወሰነ የጥገኝነት ትስስር የምስጠራ ማሰሪያ እሴቶች ያካትታሉ። የጥገኝነት ግራፉ ሲዘጋጅ አስፈላጊ ሆኖ ከተገኘ በርካታ ስሪቶችን በትይዩ መጠቀም ይፈቀዳል።

## ከTaira SoraFS ማምጣትን ማዋቀር {#configure-taira-sorafs-fetching}

ይህ ክፍል የሚያስፈልግዎ ጥቅሉ ከጥቅል መዝገቡ በሚገኝ ላይብረሪ ላይ የተመሠረተ ከሆነ ብቻ ነው።

ለዚህ የሥራ ሂደት የሚያገለግለው ይፋዊ የሙከራ መረብ Taira ነው። በኮድ ማከማቻው የተካተተውን ሰንሰለትና ከጀነሲስ ብሎኩ ተገኝቶ አሁን ለአገልግሎት የተወሰነውን የመረብ ማንነት በያዘ የTaira ደንበኛ ውቅር ይጀምሩ። ከዚያም ከታች የተዘረዘሩትን ለየአቅራቢው የተለዩ ትስስሮች ያክሉ። እነዚህ ትስስሮች ማንነትን በማረጋገጥ ውሂብ ለማምጣት ያገለግላሉ። Taira ከመነሻው እንደገና ሲዘጋጅ `NetworkId` ሊለወጥ ይችላል። ከማይለወጠው የሰንሰለት UUID ከመገመት ይልቅ ከተፈረመው የማሰማሪያ መገለጫ ያድሱት። የመለያ ፊርማ ውሂብና የአቅራቢዎች ኦፕሬተር ቁልፎች ባለቤቱ ብቻ ሊደርስባቸው በሚችልባቸውና በአፈጻጸም ጊዜ በሚነበቡ ፋይሎች ውስጥ መቆየት አለባቸው።

```toml
torii_url = "https://taira.sora.org/"
chain = "fc56984b-2be7-431d-840e-21514d1883f0"
network_id = "<TAIRA_NETWORK_ID>"

[musubi.fetch]
network_id = "<TAIRA_NETWORK_ID>"
client_id = "musubi-taira"
request_timeout_ms = 30000

[[musubi.fetch.provider_gateways]]
provider_id = "REPLACE_WITH_ADMITTED_PROVIDER_ID_HEX"
url = "REPLACE_WITH_ADVERTISED_PROVIDER_HTTPS_ORIGIN"
operator_public_key = "REPLACE_WITH_PROVIDER_AUTHORIZED_OPERATOR_PUBLIC_KEY"
operator_private_key_file = "./secrets/taira-sorafs-provider.key"
```

Taira ወደ መነሻ ሁኔታው ሲመለስ የአውታረ መረቡ ID ይቀየራል። ያለዎትን እሴት አውታረ መረቡ ከሚያሳየውና ኦፕሬተሩ ካስታወቀው ጋር ያመሳክሩ፦

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

በTaira ላይ የተፈቀደላቸውን አቅራቢዎች ከይፋዊው የሙከራ መረብ መነሻ አድራሻ ያግኙ፦

```bash
export TAIRA_ROOT=https://taira.sora.org
curl -fsS "$TAIRA_ROOT/v1/sorafs/providers?limit=20" | jq '.providers'
```

የአቅራቢዎች ካታሎግ የአቅራቢዎቹን ማንነቶችና ይፋ ያደረጓቸውን የግንኙነት ነጥቦች ያቀርባል። ከመረጡት አቅራቢ ተዛማጁን የኦፕሬተር ፈቃድ ያግኙ። ራንታይሙ ያንን ቁልፍ ተጠቅሞ የአጠቃቀም ገደብ ያላቸውን የዥረት ቶከኖች ይጠይቃል። ቶከኖቹ የCLI ነጋሪ እሴቶች አይደሉም፣ ስሪቶችን በሚወስነው ፋይል ውስጥም አይካተቱም።

ውሂብ እንዳይወገድ ለማስያዝ የሚያገለግለውን የTaira አረጋጋጭ URL ለ`url` አይመድቡ። በኮድ ማከማቻው ውስጥ በተካተቱት አረጋጋጮች ላይ አብሮ የተገነባው የSoraFS ማከማቻ እንዳይሠራ ተደርጓል። የ`https://taira-validator-{1,2,3,4}.sora.org` ግንኙነት ነጥቦቻቸው ውሂብን እንዳይወገድ የማስያዣ ምዝገባ ይቀበላሉ። ማህደሮችን ለማንበብ ግን ከተፈቀደላቸው አቅራቢዎች መካከል የተመረጠው አቅራቢ የHTTPS መነሻ አድራሻ ጥቅም ላይ ይውላል።

## በአካባቢዎ የሚከናወን የሥራ ሂደት {#local-workflow}

የላይብረሪ ጥቅል ይፍጠሩ፣ ጥቅሉ የሚመሠረትበትን ሌላ ጥቅል ያክሉና ከላይ ባለው ክፍል የተገለጸውን የደንበኛ ውቅር ተጠቅመው እያንዳንዱን ደረጃ ያስፈጽሙ፦

```bash
mkdir swap-core
cd swap-core

musubi init . --template library \
  --namespace dex.universal --name swap-core --export quote
musubi add std.universal/math --version '^1.0.0' --rename math

musubi fetch --config client.toml
musubi check --config client.toml
musubi build --config client.toml
musubi test --config client.toml
musubi package --config client.toml
```

`fetch` የመጨረሻ ውሳኔ ባገኘው የጥቅል መዝገብ መሠረት የጥገኝነት ግራፉን ያዘጋጃል፣ ሲፈቀድለት `Musubi.lock`ን ያድሳል፣ ሊለወጥ የማይችለውንም የአካባቢ መሸጎጫ ትክክለኛነታቸው ከተረጋገጠ የSoraFS መገኛዎች በሚያመጣው ውሂብ ይሞላል። `check`፣ `build`፣ `test` እና `package` የራሳቸውን ሥራ ከመጀመራቸው በፊት እነዚሁን የግራፍና የመሸጎጫ ፍተሻዎች ያካሂዳሉ።

ስሪቶችን በሚወስነው ፋይል ላይ ማንኛውም ለውጥ ውድቅ እንዲደረግ `--locked` ይጠቀሙ። `--offline` የሚጠቀሙት የጥቅል መዝገቡ ጠቋሚም ሆነ ሁሉም አስፈላጊ ማህደሮች አስቀድመው በመሸጎጫው ውስጥ ሲገኙ ብቻ ይሁን። `--frozen` ሁለቱንም ገደቦች ያጣምራል። ከመስመር ውጭ ሲሠሩ የሚፈለገው ውሂብ በመሸጎጫው ውስጥ ካልተገኘ ክዋኔው አይሳካም። Musubi የጥገኝነት ስሪቶች ሳይወሰኑ የስሪት መወሰኛ ፋይል ፈጽሞ አይጽፍም።

የጥገኝነት ምንጮች እንደ `math::add()` ያሉ ብቁ ጥሪዎችን ወደ ዲተርሚኒስቲክ ውስጣዊ የKotodama ስሞች እንደገና በመጻፍ ይገናኛሉ። ወደ ውጭ ያልተላከ ስም የሚጠራ የጥገኝነት ጥሪ ውድቅ ይደረጋል። የሚመጡ ቤተ-መጻሕፍት የታወጁትን ወደ ውጭ የሚላኩ ስሞቻቸውን ብቻ ያጋልጣሉ፤ የአካባቢ `[[contract]]` እና `[[test]]` ኢላማዎች ግልጽ የጥቅል ኢላማዎች ሆነው ይቆያሉ።

## መሸጎጫን ማረጋገጥና መጠገን {#cache-verification-and-repair}

ይፋዊዎቹ የመሸጎጫ ትእዛዞች የሚሠሩት በጥቅል መዝገቡ ላይ በጸደቁና ሊለወጡ በማይችሉ ማህደሮች ላይ ነው፦

```bash
musubi cache verify --all --config client.toml

musubi cache repair --config client.toml

musubi cache prune --dry-run --config client.toml
```

`cache repair` የተበላሹ ታማኝ ወራሾችን ለይቶ ያቆያል፣ እና የተጠናቀቀ የአቅራቢ ማስረጃ ሲፈቅድ ትክክለኛዎቹን ማህደሮች እንደገና ያመጣል። ባዶ ያልሆነ ቀጥታ ለውጥ ሲኖር መከርከሙ ሆን ተብሎ በመዘጋት ይከሽፋል፤ የተመደቡትን እጩዎች ለመመርመር `--dry-run`ን ይጠቀሙ።

## ማሸግና ማተም {#packaging-and-publishing}

ማህደሩን ከመጻፍዎ በፊት ተጣርተው እንዲካተቱ የተመረጡትን ፋይሎች ይመርምሩ፣ ከዚያም መደበኛውን ጥቅል ይገንቡ፦

```bash
musubi package --list --locked --config client.toml

musubi package --locked --config client.toml
```

`package` የሚጽፈው `target/package/<namespace>-<name>-<version>.car` ነው። CAR መደበኛውን የጥቅል ገላጭ ፋይል፣ የልቀቱን ትርጉማዊ ገላጭ ፋይል፣ ለማረጋገጫ የሚያገለግለውን ትክክለኛ የስሪት መወሰኛ ፋይል፣ የምንጭ ኮዱን ዛፋዊ መዋቅር፣ የበይነገጹን የሃሽ ውጤትና የSoraFS ማህደር የምስጠራ ማሰሪያ እሴት ያስተሳስራል። በመጀመሪያው ልቀት CLI ውስጥ `pack`፣ `--car-out`፣ `--sorafs-manifest-out` ወይም `--source-plan-out` የሚባሉ የተለዩ ትእዛዞች የሉም።

ጥቅል ማተም በአውታረ መረብ ላይ በፊርማ የሚከናወን ሂደት ሲሆን ቢቋረጥ ከቆመበት መቀጠል ይቻላል። የተመረጠው `client.toml` ከመለያውና ከTaira አውታረ መረብ ውቅር በተጨማሪ አስፈላጊዎቹን የ`[musubi.publication]` ትስስሮች መያዝ አለበት፦

| ቁልፍ | እሴት |
| --- | --- |
| `seed_ingress_url` | ማህደሩን የሚቀበለው አገልግሎት የHTTPS አድራሻ |
| `storage_coordinator_url` | ማህደሩን እንዳይወገድ የሚይዘውና ቅጂዎቹን የሚያባዛው አገልግሎት የHTTPS አድራሻ |
| `ingress_broker` | ፈቃድ ያገኘው የውሂብ መቀበያ አገልግሎት የመለያ ID |
| `seed_provider` | የመጀመሪያው የSoraFS ማከማቻ አቅራቢ ID |
| `expected_policy_revision` | የሚጠብቁት የጥቅል መዝገቡ ፖሊሲ ክለሳ |
| `provider_gateways` | ለእያንዳንዱ አቅራቢ `provider_id`፣ `url` እና `attestation_url` |
| `request_timeout_ms` | የጥያቄው መጠበቂያ ጊዜ የሚያበቃበት ገደብ (አማራጭ) |
| `namespace_delegation_file` | የስም ክልሉ ባለቤት እንዲያትሙ የፈቀደልዎ መሆኑን የሚያሳይ ማስረጃ (አማራጭ) |

እነዚህን እሴቶች ከጥቅል መዝገቡ ኦፕሬተር ያግኙ። የጥቅሉ የስም ክልል በብሎክቼይኑ መዝገብ ላይ የተመዘገበ መሆን አለበት። `musubi publish` ለቦታ ያዥነት የገባውን `local` የስም ክልል አይቀበልም። ከጥቅሎች ስብስቡ አባላት አንድ ብቻ ወደ ጥቅል ይቀይሩ፦

```bash
musubi publish -p dex.universal/swap-core --locked --config client.toml
```

የክዋኔው መዝገብና የመጀመሪያው የማህደር ቅበላ ወሰን በቋሚ ማከማቻ ላይ እንደተቀመጡ ወደ ጠሪው ለመመለስ `--detach` ይጠቀሙ። በቋሚነት የተመዘገበን ክዋኔ ከቆመበት ለመቀጠል `publish --resume <operation-id> --config client.toml` ይጠቀሙ። ይበልጥ ውስን የሆነው `--recover <operation-id>` የሚሠራው ማህደሩን መቀበል ሳይጀመር መዝገቡ እንደተፈጠረ ካለ ብቻ ነው። ይህም ከማይለወጡት አጃቢ ፋይሎች ውስጥ የጎደሉትን ብቻ መልሶ ይገነባል። ለሕትመት `--dry-run` ወይም ለሁሉም ክፍት የሆነ አጠቃላይ የመስቀያ መጠባበቂያ አማራጭ የለም። በራስዎ ኮምፒውተር ላይ ቅድመ ፍተሻ ለማድረግ `package --list` እና `package` ያስኪዱ።

## የጥቅል መዝገብ የንባብ ጥያቄዎችና የሕይወት ዑደት {#registry-queries-and-lifecycle}

ያንኑ የTaira ደንበኛ ውቅር ተጠቅመው የመጨረሻ ውሳኔ ባገኘው የጥቅል መዝገብ ውስጥ ይፈልጉና ይመርምሩ፦

```bash
musubi search swap --config client.toml
musubi info dex.universal/swap-core --config client.toml
musubi versions dex.universal/swap-core --config client.toml
musubi alias resolve swap --config client.toml
```

የማይለወጥ ልቀትን ማግለል የጥቅሎች ጥገኝነት እንደ አዲስ ሲወሰን ያ ልቀት እንዳይመረጥ ያደርጋል። ሆኖም ቀድሞ የተወሰኑ ትክክለኛ ስሪቶችን ተጠቅሞ ተመሳሳይ ውጤት እንደገና ማግኘት ይቻላል። መጀመሪያ የአሁኑን የማግለል ክለሳ ያንብቡ። ከዚያም ክለሳውን አነጻጽሮ ሲዛመድ ብቻ እሴቱን የሚቀይር ጥያቄ ያቅርቡ። ክለሳው የሚገኘው በ`/v1/musubi/queries/exact-release` የንባብ ጥያቄ ውጤት ውስጥ በ`revisions.yank` ነው፦

```bash
: "${EXPECTED_YANK_REVISION:?set the current non-zero yank revision}"

musubi yank dex.universal/swap-core 0.1.0 \
  --expected-revision="$EXPECTED_YANK_REVISION" \
  --reason="bad archive" \
  --config client.toml
```

ያንን ሁኔታ ለመቀልበስ `unyank`ን ከዚያው ጥቅልና ስሪት እንዲሁም አሁን ካነበቡት ክለሳ ጋር ይጠቀሙ። ማተምን፣ ማግለልን፣ ሜታዳታንና የማህደር መገኛዎችን የሚመለከቱ ፈቃዶች የሚወሰኑት በጥቅሉ ባለቤትነትና በጥቅሉ ተንከባካቢዎች ሚና ነው። አጠቃላይ ተለዋጭ ስሞች የራሳቸው ክፍያ ያለው ምዝገባ፣ የዒላማ ለውጥ ታሪክና የአሁኑ ክለሳ ከሚጠበቀው ጋር ሲዛመድ ብቻ የሚቀየሩ ክለሳዎች አሏቸው። የጥቅል ባለቤትነት ለማግኘት እንደ አቋራጭ አያገለግሉም።

`musubi owner` የጥቅሉን አባላት ያስተዳድራል። `invite` ሚና እንዲይዙ ይጋብዛል፣ `accept` ሚናውን ይቀበላል፣ `list`፣ `set-role` እና `remove` ደግሞ አባላትን ያስተዳድራሉ። ባለቤቱ ሁሉንም ነገር ይቆጣጠራል። ጥቅሉን የሚንከባከብ ሰው ከአራቱ ፈቃዶች ማናቸውንም ሊያገኝ ይችላል። እነሱም `--publish`፣ `--yank`፣ `--metadata` እና `--archive-locations` ናቸው።

## የኮድ አርታዒዎችና ስክሪፕቶች {#editors-and-scripts}

የቋንቋ አገልጋይ ፕሮቶኮልን ለሚደግፍ አርታዒ የሚከተለውን ያስጀምሩ፦

```bash
musubi lsp --manifest-path Musubi.toml
```

አገልጋዩ እንደ ግንባታዎች ተመሳሳይ የጥቅል እና የመቆለፊያ መረጃ ይጠቀማል። የኮንትራት እና የቤተ-መጻሕፍት ኢላማዎችን፣ ያልተቀመጡ የምንጭ እና የማኒፌስት ማቆያዎችን፣ ምርመራዎችን፣ አሰሳን እና የሙከራ ሌንሶችን ያገለግላል። የጋራ ምንጭ የበርካታ ኮንትራቶች ከሆነ የትርጉም ኢላማውን በ`--contract NAME` ይምረጡ። ዳግም መጫኖች ጥገኝነቶችን ፈጽሞ አይቀይሩም፦ የጥገኝነት ለውጦችን ያስቀምጡ እና አርታዒውን እንደገና ከመጫንዎ በፊት `musubi check` ያሂዱ።

ለስክሪፕቶች `--format json` አንድ የJSON ሰነድ ወደ መደበኛው ውጤት መውጫ ይጽፋል። `check`፣ `build` እና `test` ኮድ ለሚቃኙ መሣሪያዎች `--format sarif` ንም ይቀበላሉ። የመውጫ ሁኔታው የብልሽቱን ዓይነት ያመለክታል፦

| ሁኔታ | ትርጉም |
| --- | --- |
| 0 | ተሳክቷል |
| 2 | የተሳሳተ አጠቃቀም፣ ገላጭ ፋይል ወይም የጥቅሎች ስብስብ |
| 3 | ስሪቶችን በሚወስነው ፋይል ላይ ያለ ችግር |
| 4 | የጥገኝነት ችግር ወይም ከመረብ ውጭ በሚሠራ ሁነታ የጎደለ ፋይል |
| 5 | የጥቅል መዝገብ ወይም የአውታረ መረብ ብልሽት |
| 6 | ፈቃድ የለም |
| 7 | ትክክለኛ ያልሆነ ጥቅል፣ ማህደር ወይም መሸጎጫ |
| 8 | የኮምፓይለር ስህተት |
| 9 | ማተም አልተሳካም |
| 10 | የፋይል ስህተት |
| 11 | አንድ ሙከራ አልተሳካም |
| 70 | ውስጣዊ ስህተት |

## ከIroha ጋር የሚያገናኙ ክፍሎች {#iroha-surfaces}

Musubi በመጀመሪያው ልቀት የቀረቡትን የV1 ትእዛዞችና የንባብ ጥያቄዎች ይጠቀማል፦

| መገናኛ | ዓላማ |
| ---------------------------------------------------- | -------------------------------------------------------------- |
|`RegisterMusubiNamespaceBindingV1`|የስም ቦታን ከተረጋጋው የቤት ዳታ ቦታ ጋር ያያይዙ።|
| `RegisterMusubiArchiveV1` | ትክክለኛነቱ የተረጋገጠና ሊለወጥ የማይችል የምንጭ ኮድ ማህደር የምስጠራ ማሰሪያ እሴት ይመዝግቡ። |
| `RegisterMusubiProviderBundleAttestationV1` | አንድ የማከማቻ አቅራቢ ማህደሩን እንደያዘ የሚያሳይ ማስረጃ ይመዝግቡ። |
| `AddMusubiArchiveLocationV1` | ማስረጃ የቀረበለትን የSoraFS ማህደር መገኛ ያክሉ ወይም ያድሱ። |
| `RetireMusubiArchiveLocationV1` | የማህደር መገኛን ከአገልግሎት ያውጡ። |
| `PublishMusubiReleaseV1` | የጥቅል ባለቤትነት ይጠይቁ ወይም ጥቅሉን ያድሱ፣ አንድ ሊለወጥ የማይችል ልቀትም ያትሙ። |
| `SetMusubiReleaseYankV1` | የተወሰነ ልቀት ክለሳን አነጻጽረው ሲዛመድ ብቻ የማግለል ሁኔታውን ይቀይሩ። |
| `SetMusubiPackageMetadataV1` | ሊለወጥ የሚችለውን የጥቅል ሜታዳታ ይቀይሩ። |
| `InviteMusubiPackageMaintainerV1` | አንድ ሰው በጥቅሉ ላይ ሚና እንዲይዝ ግልጽ ግብዣ የማቅረብ ሂደቱን ይጀምሩ። |
| `RecoverMusubiPackageV1` | በአስተዳደር ውሳኔ ጥቅሉን የመቆጣጠር ሥልጣን መልሰው ያግኙ። |
| `RegisterMusubiAliasV1` / `RetargetMusubiAliasV1` | በአስተዳደር ሥር ያለ አጠቃላይ ተለዋጭ ስም ይመዝግቡ ወይም ዒላማውን ይቀይሩ። |
| `SetMusubiArtifactTakedownV1` | በአስተዳደር ውሳኔ የግንባታ ውጤትን ያግዱ ወይም እገዳውን ያንሱ። |
| `AssertMusubiReleaseDigestV1` | ትክክለኛውን የማይለወጥ የልቀት ሃሽ ውጤት ያረጋግጡ። |
| `FindMusubiExactPackageV1` | አንድ የተወሰነ ጥቅልና ክለሳዎቹን ያንብቡ። |
| `FindMusubiExactReleaseV1` | የአንድ የተወሰነ ልቀት የአንድ ጊዜ ሁኔታ ቅጂ ያንብቡ። |
| `FindMusubiResolverIndexV1` / `FindMusubiVersionsV1` | የመጨረሻ ውሳኔ ካገኙ ዕጩ ልቀቶች ውስጥ ተስማሚውን ይምረጡ ወይም ዕጩዎቹን ይዘርዝሩ። |
| `FindMusubiMaintainersV1` | የጥቅሉን አባላት ይዘርዝሩ። |
| `FindMusubiArchiveLocationsV1` | አቅራቢዎች የሚያስተናግዷቸውንና የመጨረሻ ውሳኔ ያገኙትን የማህደር መገኛዎች ያንብቡ። |
| `FindMusubiAliasV1` / `FindMusubiAliasHistoryV1` | የተለዋጩን ስም ወቅታዊ ዒላማ ወይም ሊለወጥ የማይችለውን ታሪኩን ያንብቡ። |
| `FindMusubiOrderedPrefixV1` | ጥቅሎችን በስማቸው መነሻ ፊደላት መሠረት ይዘርዝሩ። |

Torii የመተግበሪያውን ተዛማጅ መስመሮች በ`/v1/musubi/*` ሥር ያቀርባል። የMCP መሣሪያዎች አሁን በሥራ ላይ ያሉትን `iroha.musubi.queries.*` እና `iroha.musubi.instructions.*` ስሞች ይጠቀማሉ። ስለ API አጠቃላይ አወቃቀር ለማወቅ [የTorii የግንኙነት ነጥቦች](/am/reference/torii-endpoints.md) እና [የንባብ ጥያቄ ማጣቀሻ](/am/reference/queries.md) ይመልከቱ።
