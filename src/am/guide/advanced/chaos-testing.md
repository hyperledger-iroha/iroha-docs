---
translation_locale: am
translation_source: /guide/advanced/chaos-testing.md
translation_source_hash: 456f768fa98afb0c0ac8d40089c9a7bcf7297f8b1b9870de2fc4f570edac89fd
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# በIzanami ሆን ብሎ ብልሽት በመፍጠር መሞከር {#chaos-testing-with-izanami}

Izanami በዋናው የIroha የኮድ ማከማቻ ውስጥ የሚገኝ፣ ሆን ተብሎ ብልሽት በመፍጠር ሥርዓትን የሚፈትሽ መሣሪያ ነው። ከሙከራ በኋላ የሚወገድ የአካባቢ Iroha ኖዶች ስብስብ ያስነሳል፣ ሊዋቀር የሚችል የሥራ ጫና ያቀርባል፣ በተመረጡ አቻዎች ላይም ብልሽቶችን ይፈጥራል። በዚህም ኦፕሬተሮች በቁጥጥር ሥር ያለ ብልሽት ሲከሰት አውታረ መረቡ ሥራውን ማራመዱን እንደሚቀጥል መፈተሽ ይችላሉ።

ሥርዓቱ ወደ ሥራ ከመግባቱ በፊት ብልሽትን የመቋቋም አቅሙን ለመፈተሽ፣ በለውጥ ምክንያት የተከሰተ ችግርን መልሶ ለማሳየትና የስምምነት ቅንብሮችን ለማስተካከል Izanami ይጠቀሙ። በተጨባጭ ሥራ ላይ ካለ አውታረ መረብ ጋር አያገናኙት። መሣሪያው የሚያስነሳቸውን አቻዎች ሙሉ በሙሉ እንዲቆጣጠር ተደርጎ የተሠራ ነው። ይህም አቻዎችን እንደገና ማስጀመርን፣ የማከማቻውን ይዘት ማጥፋትን፣ የታመኑ አቻዎችን ለጊዜው መለያየትንና በአካባቢው CPU ወይም ዲስክ ላይ ጫና መፍጠርን ያካትታል።

## ቅድመ ሁኔታዎች {#prerequisites}

Izanami-ን ከ[Iroha ምንጭ ኮድ ማከማቻ](https://github.com/hyperledger-iroha/iroha) ያስኪዱ። ከዚህ የሰነዶች ማከማቻ አያስኪዱት፦

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

ሁለትዮሽ ፋይሉ በአውታረ መረብ የተገናኙ አቻዎችን እንዲፈጥርና እንዲቆጣጠር በግልጽ መፈቀድ አለበት። ያለ TUI ባስኬዱ ቁጥር `--allow-net` ያስተላልፉ ወይም በTUI ውስጥ `allow_net`ን ያንቁ።

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

ሙከራውን በመስተጋብር ለማዋቀር፦

```bash
cargo run -p izanami -- --tui --allow-net
```

Izanami የእያንዳንዱን ሙከራ ቅንብሮች በተጠቃሚው የውቅር ማውጫ ውስጥ ያስቀምጣል። TUI የሚጀምረው በተቀመጡት ቅንብሮች ሲሆን የሚያስተላልፏቸው የትእዛዝ አማራጮች እነዚህን ይተካሉ። ያለ `--tui` የሚካሄዱ ሙከራዎች አማራጮቹንና ነባሪ እሴቶቻቸውን ብቻ ይጠቀማሉ። ሙከራ ከመጀመርዎ በፊት የሚታዩትን ቅንብሮች ይከልሱ።

## የመነሻ ማነጻጸሪያ ሙከራ {#baseline-run}

ከባድ ብልሽቶችን ከመጨመርዎ በፊት ደግመው ሊያካሂዱት በሚችሉት አንድ የመነሻ ሙከራ ይጀምሩ፦

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --target-blocks 100 \
  --progress-interval 15s \
  --progress-timeout 120s \
  --latency-p95-threshold 2s \
  --tps 15 \
  --max-inflight 32 \
  --submitters 1 \
  --seed 42
```

`--peers` የሚወስነው የአረጋጋጮች ቡድን `3f + 1` አቻዎችን በመያዝ መስፈርቱን ማሟላት አለበት። ብዛቱ 4፣ 7፣ 10 እያለ እስከ 31 ይደርሳል። `--faulty` ከ`f` መብለጥ ስለማይችል በአራት አቻዎች ሙከራ አንድ አቻ ብቻ ብልሽት ሊኖርበት ይችላል።

ይህ ሙከራ የሚሳካው የኖዶቹ ስብስብ ከተጠየቀው የብሎክ ብዛት ላይ ከደረሰ፣ የመጠበቂያ ጊዜው ሳያበቃ ሥራውን ማራመዱን ከቀጠለና የp95 የብሎክ ጊዜ ክፍተት ገደብ ከተወሰነ ከዚያ ገደብ በታች ከቆየ ብቻ ነው።

ትእዛዙን፣ መነሻ እሴቱን፣ የIroha ምንጭ ኮድ ክለሳን፣ የአቻዎችን ብዛት፣ ብልሽት ያለባቸው አቻዎችን ብዛት፣ የሥራ ጫና መገለጫውን፣ የታለመውን TPS እና የመዘግየት ገደቡን ከክንውን መዝገቦቹ ጋር ይመዝግቡ። ያለእነዚህ እሴቶች ሌላ ኦፕሬተር ተመሳሳይ የብልሽት ቅደም ተከተል እንደገና ማስኬድ አይችልም።

## የሥራ ጫና መገለጫዎች {#workload-profiles}

Izanami ሁለት የሥራ ጫና መገለጫዎች አሉት፦

| መገለጫ | አጠቃቀም | ማስታወሻ |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | የረጅም ጊዜ ጫና ሙከራዎችና ሊደገሙ የሚችሉ የአፈጻጸም ፍተሻዎች | ያለ ችግር ለሚፈጸሙ የተዘጋጁ ክዋኔዎች ቅድሚያ ይሰጣል |
| `chaos` | ብልሽት ሲከሰት የሚከተሉትን ሂደቶች ለመፈተሽ | ሆን ተብሎ ልክ እንዳይሆኑ የተደረጉ ክዋኔዎችን ያካትታል |

መጀመሪያ የተረጋጋውን መገለጫ ይጠቀሙ፦

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

የመነሻውን ውጤት ከተረዱ በኋላ ወደ ብልሽት መፍጠሪያው መገለጫ ይቀይሩ፦

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

በተረጋጋው መገለጫ ሲያስኪዱ ውል የሚያሰማሩ የተዘጋጁ ክዋኔዎች በግልጽ ካልተፈቀዱ በስተቀር አይሠሩም፦

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

ሙከራው በዋናው የኮድ ማከማቻ ውስጥ የተካተቱትን የSORA Nexus ነባሪ እሴቶች እንዲጠቀም `--nexus` ይጠቀሙ። እነዚህ ነባሪ እሴቶች ለስምምነት NPoS ይመርጣሉ።

የአቻዎቹን የችግር መለያ ውሂብ ቅጂ ለማቆየት `--diagnostic-dir <DIR>` ያስተላልፉ። ሙከራው ሲያበቃ Izanami የኖዶቹን ስብስብ ይሰርዛል።

## የብልሽት መቆጣጠሪያዎች {#fault-controls}

`--faulty` ከዜሮ ሲበልጥ ቢያንስ አንድ የብልሽት ሙከራ እንዲሠራ መደረግ አለበት። የብልሽት ማብሪያና ማጥፊያዎች በነባሪ በርተው ይቆያሉ። እውነት ወይም ሐሰት የሚቀበሉ የትእዛዝ አማራጮችን በ`=false` ማጥፋት ይቻላል። Izanami በብልሽቶች መካከል ከ5 እስከ 20 ሰከንዶች ይጠብቃል። ክልሉን ለመቀየር `--fault-interval-min` እና `--fault-interval-max` ይጠቀሙ።

| ብልሽት | የCLI አማራጭ | የሚፈተሸው |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| በድንገት ማቋረጥና እንደገና ማስጀመር | `--fault-enable-crash-restart` | የአቻ ሂደት መቋረጥና መልሶ መሥራት |
| የማከማቻውን ይዘት ማጥፋትና እንደገና ማስጀመር | `--fault-enable-wipe-storage` | የአካባቢውን ሁኔታ ሲጠፋ መልሶ ማግኘት |
| ልክ ያልሆኑ ግብይቶችን በገፍ መላክ | `--fault-enable-spam-invalid-transactions` | የቅበላና ውድቅ የማድረግ ሂደቶች |
| የአውታረ መረብ መዘግየት | `--fault-enable-network-latency` | በአቻዎች መካከል የመረጃ ቅብብሎሹን ማዘግየት |
| የአውታረ መረብ መከፋፈል | `--fault-enable-network-partition` | የታመኑ አቻዎች ለጊዜው መነጣጠል |
| በCPU ላይ ጫና መፍጠር | `--fault-enable-cpu-stress` | በአካባቢው ማረጋገጫና የሥራ መርሐ ግብር አወጣጥ ላይ የሚደርስ ጫና |
| የዲስኩን አቅም አሟጦ መጠቀም | `--fault-enable-disk-saturation` | በአካባቢው ማከማቻ ላይ የሚደርስ ጫና |

የአውታረ መረብ መከፋፈልን ብቻ ለመሞከር፦

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --fault-window-start 60s \
  --fault-window-end 180s \
  --tps 15 \
  --submitters 1 \
  --max-inflight 32 \
  --fault-enable-crash-restart=false \
  --fault-enable-wipe-storage=false \
  --fault-enable-spam-invalid-transactions=false \
  --fault-enable-network-latency=false \
  --fault-enable-network-partition=true \
  --fault-enable-cpu-stress=false \
  --fault-enable-disk-saturation=false \
  --seed 42
```

ብልሽቱን ከመፍጠርዎ በፊትና በኋላ ሥርዓቱ ለተወሰነ ጊዜ በተረጋጋ ሁኔታ እንዲሠራ `--fault-window-start` እና `--fault-window-end` ይጠቀሙ። ይህ በጅምር ላይ የሚታዩ መዋዠቆችን ከብልሽቱ ተጽዕኖ ለመለየት ያቀላል።

## የሙከራ ሁኔታዎች ቅርጽ {#scenario-shapes}

በዋናው የኮድ ማከማቻ ያለው [የIzanami የሙከራ ሁኔታዎች ዝርዝር](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md) በብሎክቼይን ላይ የተለመዱ የግንኙነት ብልሽት ዓይነቶችን ከCLI መገለጫዎች ጋር ያዛምዳል። በእነዚያው የትእዛዝ አማራጮች ሁኔታዎቹን አስመስለው መሞከር ይችላሉ፦

| የሙከራ ሁኔታ | የተለመደ አወቃቀር |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| የታለመ ጫና | `--faulty 0`፣ ከፍተኛ `--tps`፣ አንድ ግብይት አስገቢ፣ ከፍተኛ `--max-inflight` |
| ጊዜያዊ ብልሽት | በድንገት ማቋረጥና እንደገና ማስጀመርን ለብልሽቱ በተወሰነው ጊዜ ውስጥ ብቻ ያንቁ |
| ማቆምና መልሶ ማግኘት | በአቻዎቹ ብዛት የሚፈቀደውን ከፍተኛውን የ`--faulty` እሴት ከድንገተኛ መቋረጥና እንደገና መነሳት ጋር ይጠቀሙ |
| መሪውን ማግለል | ብልሽት ያለበት አንድ አቻ ብቻ ይጠቀሙ። ብልሽቱም የአውታረ መረብ መከፋፈል ብቻ ይሁን። Izanami የSumeragi መሪ ቴሌሜትሪን ይከታተላል |

Izanami የአውታረ መረብ ፓኬቶችን መጣል ስለማይችል ፓኬቶች የሚጠፉባቸውን ሁኔታዎች መልሶ አይፈጥርም።

ሁሉንም ሙከራዎች ለማስኬድ በምንጭ ኮዱ የማውጫ መዋቅር ውስጥ ያለውን የማትሪክስ ስክሪፕት ይጠቀሙ፦

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

በአንድ ጊዜ አንድ ተለዋዋጭ ብቻ ይቀይሩ። የአቻዎችን ብዛት፣ የሥራ ጫና መገለጫን፣ ብልሽት የሚፈጠርበትን የጊዜ ክልልና TPSን በአንድ ሙከራ ውስጥ ከቀየሩ ውጤቱን መተርጎም አስቸጋሪ ይሆናል።

## ሊከታተሏቸው የሚገቡ ምልክቶች {#what-to-watch}

ሙከራው ሲካሄድ አፈጻጸሙን ለማረጋገጥ የሚጠቀሙባቸውን እነዚሁን አመልካቾች ይከታተሉ፦

- በሥራ ላይ ባለ እያንዳንዱ አቻ የብሎክ ከፍታ መጨመር
- የገቡ፣ ተቀባይነት ያገኙ፣ ውድቅ የተደረጉና የመጠበቂያ ጊዜያቸው ያበቃ ግብይቶች
- የወረፋው ርዝመት፣ ወረፋው ምን ያህል እንደሞላና በግንኙነት ነጥቡ ላይ እንደ ተቀባዩ አቅም የፍሰቱን ፍጥነት መገደብ
- የስምምነት ሙከራ ለውጦችና የመጠበቂያ ጊዜ ማብቃት ድምፆች
- ለጎደሉ ብሎኮችና የብሎክ አካላት የሚቀርቡ ጥያቄዎች
- አቻዎቹን በሚያስኬደው አስተናጋጅ ኮምፒውተር ላይ የCPU፣ የማህደረ ትውስታ፣ የዲስክና የአውታረ መረብ አቅም ምን ያህል እንደተሟጠጠ

በክንውን መዝገቡ የመጨረሻው የ`izanami::summary` መስመር የሙከራውን ውጤት ያሳያል። ስለ Izanami የራሱ እንቅስቃሴ ተጨማሪ መረጃ ለማየት በ`--log-filter` ወይም `RUST_LOG` የክንውን መዝገቡን የዝርዝር ደረጃ ከፍ ያድርጉ፦

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

የጊዜ ቅንብሮችን ከመቀየርዎ በፊት የp95 የብሎክ ጊዜ ክፍተቶችን ከ`sumeragi_commit_latency_ms`፣ ከስምምነት ሙከራ ለውጥ ቆጣሪዎችና ከወረፋ ጫና ጋር ያነጻጽሩ። [አፈጻጸምና መለኪያዎች](./metrics.md#prometheus-signals) ይመልከቱ።

## ውጤቶቹን መረዳት {#interpreting-results}

የተመረጡት አቻዎች በሙሉ ብሎኮችን ማጽደቃቸውን ከቀጠሉ፣ የተከማቸው ሥራ ያለገደብ ካላደገና ለብልሽቶቹ የተዋቀረው ጊዜ ካለቀ በኋላ ብልሽቶቹ አዲስ የመልሶ ማግኘት ሥራ ማስነሳቸውን ካቆሙ ሙከራው በአግባቡ እንደሚካሄድ ይቁጠሩ።

ከሚከተሉት አንዱ ሲከሰት ሙከራው እንዳልተሳካ ይቁጠሩ፦

- የብሎክ ከፍታው ከ`--progress-timeout` ለሚበልጥ ጊዜ ሳይጨምር ሲቀር
- የአቻዎች ከፍታዎች ተለያይተው እንደገና ሳይመሳሰሉ ሲቀሩ
- የp95 መዘግየት ከ`--latency-p95-threshold` ሲበልጥ
- ለብልሽቱ የተወሰነው ጊዜ ካለቀ በኋላ እስከ ሙከራው መጨረሻ ድረስ ወረፋዎች እያደጉ ሲሄዱ
- ግብይቶች ውድቅ የሆኑበትን ወይም የመጠበቂያ ጊዜያቸው ያበቃበትን ምክንያት በተመረጠው የሥራ ጫና ማስረዳት ሳይቻል ሲቀር
- አቻን ዳግም ካስጀመሩ፣ የማከማቻውን ይዘት ካጠፉ ወይም የተከፋፈለውን መረብ መልሰው ካገናኙ በኋላ በእጅ ማጽዳት ሲያስፈልግ

ሙከራው ካልተሳካ አንድ የብልሽት ዓይነት ቀንሰው በዚያው መነሻ እሴት እንደገና ያስኪዱት። በዚህ መንገድ የሥራ ጫናውንና የጊዜ አወሳሰኑን እንዳሉ መድገምና የሚመረመሩትን የውድቀት ምክንያቶች መቀነስ ይቻላል።

## ተዛማጅ ገጾች {#related-pages}

- [አፈጻጸምና መለኪያዎች](./metrics.md)
- [Iroha በቀጥታ በኮምፒውተር ላይ ማስኬድ](./running-iroha-on-bare-metal.md)
- [የTorii የግንኙነት ነጥቦች](../../reference/torii-endpoints.md)
