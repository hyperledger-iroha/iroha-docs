---
translation_locale: am
translation_source: /guide/advanced/metrics.md
translation_source_hash: 56ee8f65049625c1541eddcc079237aea261c5d3744205fb81deca0c55c85ff1
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-6
---

# አፈጻጸምና መለኪያዎች {#performance-and-metrics}

የIroha አፈጻጸም በሥራ ጫናው፣ በአረጋጋጮች አደረጃጀት፣ በአውታረ መረቡ ሁኔታና በስምምነት ቅንብሮች ይወሰናል። ስለዚህ አንድ የTPS ቁጥር ጠቃሚ የሚሆነው በቋሚ ውቅር ከተካሄደ የአፈጻጸም ሙከራ ጋር ሲያያዝ ብቻ ነው።

የሚያስፈልገውን አቅም ሲያቅዱ አፈጻጸምን በሚከተሉት የሥራ ገደቦች ይመዝኑ፦

- አውታረ መረቡ በተጠየቀው ፍጥነት ግብይቶችን ይቀበላል
- የማጽደቂያ ጊዜ፣ ማለትም የውሳኔ ሐሳብ ከተፈጸመበት እስከ ብሎኩ መጽደቅ ድረስ የሚፈጀው ጊዜ፣ ከታለመው ገደብ አይበልጥም
- የግብይት ወረፋዎች ከገደብ አያልፉም
- ስምምነቱ በተደጋጋሚ የስምምነት ሙከራ ለውጦች ወይም በመልሶ ማግኘት ሂደቶች ላይ አይመሠረትም

ለተወሰነ የኖድ ብዛት፣ የአውታረ መረብ መዘግየት ገደብና የታለመ TPS የተሰማራው ሥርዓት አፈጻጸም ከፍተኛ፣ መካከለኛ ወይም ዝቅተኛ መሆኑን ለመገመት ይህን ገጽ ይጠቀሙ።

## ምን እንደሚለካ {#what-to-measure}

በኖዱ ይፋዊ የአንድ ጊዜ ሁኔታ ቅጂና በPrometheus በተሰበሰበ የመለኪያ ውሂብ ይጀምሩ። ከዚያ የኦፕሬተር ማንነት ማረጋገጫ የሚፈልገውን የስምምነት ሁኔታ ለማየት CLI ይጠቀሙ። ዒላማው ኖድ የኦፕሬተሩን ቁልፍ የፈቀደ መሆን አለበት፣ ቁልፉም የሚጫነው ፕሮግራሙ ሲሠራ ብቻ ነው። ዱካው ሙሉ መሆን አለበት፣ ፋይሉንም ማንበብ የሚፈቀደው ለባለቤቱ ብቻ ነው። በ`kagami localnet generate` የተፈጠረ የአካባቢ አውታረ መረብ ለአገልግሎት ዝግጁ የሆነ ቁልፍ አለው፦

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` ለእያንዳንዱ የስምምነት መስመር ተመሳሳይ የሁኔታ መረጃ ያሳያል፣ `ops sumeragi evidence list` ደግሞ የተመዘገቡ የአረጋጋጮች ጥሰቶችን ያሳያል።

ይፋዊው Taira ማንነትን የማይገልጹ የኖድ የአንድ ጊዜ ሁኔታ ቅጂዎችን አወቃቀር ለማወቅ ይጠቅማል። የኦፕሬተር ምርመራ መረጃው ያለ Taira ኦፕሬተር ቁልፍ እንዳይገኝ ሆን ተብሎ ተደርጓል፦

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

በይፋዊ የሙከራ መረብ ላይ የታዘቡትን ውጤት የራስዎ ሥርዓት በተጨባጭ ሥራ ላይ እንደሚኖረው አቅም መለኪያ አይጠቀሙ።

ኖድ የሚያሳየው መረጃ በኖዱ ፋይል ውስጥ ባለው `telemetry_profile` ይወሰናል፦

| መገለጫ | `/status` | ፊርማ ያላቸው የሁኔታ፣ የመስመርና የችግር መለያ መረጃዎች | `/metrics` | ፊርማ ያላቸው የስምምነት ግቤቶች |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | አይ | አይ | አይ | አይ |
| `operator` (ነባሪ) | አዎ | አዎ | አይ | አይ |
| `extended` | አዎ | አዎ | አዎ | አይ |
| `developer` | አዎ | አዎ | አይ | አዎ |
| `full` | አዎ | አዎ | አዎ | አዎ |

```toml
telemetry_profile = "full"
```

`/status` እና `/metrics` ፊርማ ስለማይፈልጉ ያለ መዳረሻ ቁጥጥር በበይነመረብ ላይ ተደራሽ አያድርጓቸው። የተፈጠሩ የአካባቢ አውታረ መረቦች `extended` ይጠቀማሉ። እዚያ `full` እስኪመርጡ ድረስ `ops sumeragi params` ውድቅ ይደረጋል፣ `iroha ledger parameter list all` ግን በሰንሰለቱ ላይ ያሉትን እነዚያኑ ግቤቶች ያነባል።

## የአፈጻጸም ደረጃዎች {#performance-bands}

የታለመው የግብይት ፍጥነት `Y` TPS፣ የተፈቀደው የመዘግየት ጊዜ ደግሞ `L` ሚሊሰከንድ በሆነበት ሙከራ የታዘቡትን ውጤት በእነዚህ ደረጃዎች ይመዝኑ። የዝግጅት ጊዜን፣ የተረጋጋ ሁኔታንና የሚጠበቀው ከፍተኛ ጫና ቢያንስ አንድ ጊዜ የሚከሰትበትን ወቅት ለማካተት ለሚበቃ ጊዜ የሥራ ጫናውን ያስኪዱ።

| ደረጃ | ሁኔታዎች | ትርጉም |
| --- | --- | --- |
| ከፍተኛ | የግብይት ቅበላ ፍጥነት ከ`Y` ጋር እኩል ወይም ከዚያ በላይ ነው፣ የp95 ማጽደቂያ ጊዜ ከ`0.8 * L` ያንሳል፣ ወረፋዎቹ ከአቅማቸው 10% በታች ይቆያሉ፣ የስምምነት ሙከራ ለውጥና የመልሶ ማግኘት ቆጣሪዎች አይጨምሩም | የተሰማራው ሥርዓት የተጠየቀውን የሥራ ጫና ተቋቁሞ ተጨማሪ አቅም ይቀረዋል |
| መካከለኛ | የግብይት ቅበላ ፍጥነት ለ`Y` ይቀርባል፣ የp95 ማጽደቂያ ጊዜ ከ`L` ያንሳል፣ ወረፋዎቹ ከአቅማቸው 50% በታች ተረጋግተው ይቆያሉ፣ የስምምነት ሙከራ የሚለወጠው አልፎ አልፎ ነው | የተሰማራው ሥርዓት ይሠራል፣ ድንገተኛ የጫና ጭማሪን የመቋቋም አቅሙ ግን ውስን ነው |
| ዝቅተኛ | የግብይት ቅበላ ፍጥነት ከ`Y` ያንሳል፣ የp95 ማጽደቂያ ጊዜ ከ`L` ይበልጣል፣ በሙከራው ወቅት ወረፋዎች ያድጋሉ ወይም የስምምነት ሙከራ ለውጥ ወይም እንደ ተቀባዩ አቅም የፍሰት ፍጥነት መገደብ ቆጣሪዎች ያለማቋረጥ ይጨምራሉ | የተጠየቀው የሥራ ጫና ቢያንስ በአንድ የሥርዓቱ ክፍል ከአቅም በላይ ነው |

ዋናው መመዘኛ የወረፋው የለውጥ አቅጣጫ ነው። የሚገቡ ግብይቶች TPS ከሚጸድቁ ግብይቶች TPS በልጦ ወረፋው እያደገ ከቀጠለ፣ የአጭር ጊዜ ናሙናዎች ጥሩ ቢመስሉም የተሰማራው ሥርዓት ከአቅሙ በላይ ጫና አለበት።

## የኖዶች ብዛትና ምልአተ ጉባኤ {#node-count-and-quorum}

የአረጋጋጮች ብዛት ሲጨምር ብልሽትን የመቋቋም አቅም ይሻሻላል፣ የማስተባበር፣ የፊርማና በመረቡ ላይ ለብዙ አቻዎች የማሰራጨት ወጪም ይጨምራል። የመጀመሪያው ልቀት የSumeragi ፕሮቶኮል የሚከተሉትን ይጠይቃል፦

- የአባላቱ ብዛት በትክክል `n = 3f + 1` የሆነ ድምፅ ሰጪ ኮሚቴ
- `4 <= n <= 31`፣ ስለዚህ የሚፈቀዱት ብዛቶች 4፣ 7፣ 10 ወዘተ ናቸው
- ብሎኩን ለማጽደቅ የ`2f + 1` ምልአተ ጉባኤ
- ታዛቢ አቻዎች ብሎኮችን ያመሳስላሉ፣ ድምፅ ግን አይሰጡም፣ የውሳኔ ሐሳብም አያቀርቡም

| አረጋጋጮች | ሊቋቋሙት የሚችሉት የብልሽት ብዛት | የማጽደቂያ ምልአተ ጉባኤ | ስለ አቅም |
| --- | --- | --- | --- |
| 4 | 1 | 3 | አንድ ብልሽት ለመቋቋም በተለምዶ የሚፈለገው ዝቅተኛ ብዛት |
| 7 | 2 | 5 | ብልሽትን የመቋቋም አቅሙ የተሻለ ነው፣ የድምፅና የመልእክት ስርጭት ፍሰትም ይጨምራል |
| 10 | 3 | 7 | የማስተባበር ወጪው ከፍ ይላል። የመረብና የገቢ ፍሰት ቅንብሮችን ማስተካከል ይበልጥ አስፈላጊ ይሆናል |
| 31 | 10 | 21 | በመጀመሪያው ልቀት የሚፈቀደው ትልቁ ኮሚቴ። የማስተባበርና የፊርማ ወጪን በአፈጻጸም ሙከራ በጥንቃቄ ይለኩ |

መስፈርቱን የማያሟላ የኮሚቴ አባላት ብዛት ጀነሲስ ሲመነጭና ሥርዓቱ ሲነሳ በሚደረገው ፍተሻ ውድቅ ይሆናል። ልቀቱ በማይቀበለው አደረጃጀት የአፈጻጸም ሙከራ አያድርጉ።

«X ኖዶች» ሲገመግሙ ድምፅ የሚሰጡ አረጋጋጮችን ከታዛቢዎች ይለዩ። ታዛቢዎችን መጨመር በአብዛኛው አረጋጋጮችን ከመጨመር ያነሰ ወጪ አለው። ሆኖም ታዛቢዎችም ለብሎክ ቅብብልና ማመሳሰል የሚውል አቅም፣ ዲስክና የአውታረ መረብ የማስተላለፍ አቅም ይጠቀማሉ።

## በአፈጻጸም ላይ ተጽዕኖ የሚያሳድሩ ምክንያቶች {#factors-that-influence-performance}

### የሥራ ጫና ቅርጽ {#workload-shape}

እያንዳንዱ ግብይት በሚያከናውነው ሥራ መሠረት ተመሳሳይ TPS አነስተኛ ወይም ከፍተኛ ወጪ ሊጠይቅ ይችላል። የሚከተሉትን ይመዝግቡ፦

- በየግብይቱ ያሉ ትእዛዞች ብዛት
- የፊርማዎች ብዛትና የመፈረሚያ ስልተ ቀመሮች
- የግብይቱ መጠን በባይትና ጭምቁ ከተፈታ በኋላ የይዘቱ መጠን
- የንባብና የጽሕፈት ጥምርታ
- የሜታዳታ መጠንና የንብረት ክዋኔዎች
- የስማርት ውል፣ የቀስቅሴና የIVM አፈጻጸም ወጪ
- በእነዚያው አቻዎች ላይ የሚፈጸሙ የንባብ ጥያቄዎች ጫና

ትናንሽ የዝውውር ግብይቶች ውሎችን ወይም ሜታዳታን በብዛት የሚጠቀሙ የሥራ ጫናዎችን አይወክሉም።

### የስምምነት ሂደቱ የጊዜ ክፍተት {#consensus-cadence}

በሥራ ላይ ያሉት የSumeragi ግቤቶች የአንድ ጊዜ ሁኔታ ቅጂ የተፈረመውንና ሊለወጥ የማይችለውን የብሎክ ጊዜ ክፍተት እንዲሁም የሰዓት ልዩነት ገደቡን ይይዛል፦

- `block_cadence_ms`
- `max_clock_drift_ms`

እነዚህን ለመመርመር የሚከተለውን ይጠቀሙ፦

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

የ`block_cadence_ms` እሴት በተፈረመው የጀነሲስ ብሎክ የጸደቀ ስለሆነ ሊቀየር አይችልም። አውታረ መረቡ እየሠራ ሳለ የሚስተካከል ቅንብር አይደለም። የተፈረሙ የጀነሲስ ግብዓቶቻቸው የሚለያዩ አውታረ መረቦችን ለየብቻ እንደተካሄዱ የአፈጻጸም ሙከራዎች ብቻ ያነጻጽሩ። የስምምነት ሙከራ ለውጦች፣ የጎደለ ይዘት የማምጣት ጥያቄዎች ወይም እንደ ተቀባዩ አቅም የፍሰቱን ፍጥነት መገደብ ከታዩ በኋላ የብሎኮችን የጊዜ ክፍተት ማሳጠር ብዙውን ጊዜ በቋሚነት ሊከናወን የሚችለውን የሥራ መጠን ከመጨመር ይልቅ ከአቅም በላይ የሆነውን ጫና ይበልጥ ያጎላዋል።

### የእጩ ብሎኮችና የገቢ ውሂብ ገደቦች {#candidate-and-ingress-bounds}

የብሎክ መጠን በሰንሰለቱ ላይ ያለ ግቤት ስለሆነ ሁሉም አረጋጋጮች ተመሳሳይ ገደቦችን ያስከብራሉ። እነሱም ከፍተኛው የግብይቶች ብዛት (በብሎክ ግቤቶች ውስጥ `max_transactions`) እና ከፍተኛው የይዘት መጠን (በSumeragi ግቤቶች ውስጥ `max_block_bytes`) ናቸው።

ነባሪውን የጊዜ ቅንብር የሚተኩ እሴቶች ለየኖዱ የተለዩ ናቸው። በመለኪያ ችግር ካልታየ በስተቀር እሴት ሳይሰጡ ይተዋቸው። እያንዳንዱ ቅንብር ከአረጋጋጮች ብዛት ጋር የሚስማማ ነባሪ እሴት ይወስዳል፦

| የኖድ ቅንብር | የሚቆጣጠረው |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | ኖዱ መሪውን መጠበቅ ከማቆሙ በፊት የሚያሳልፈው ጊዜ (2000 ms፣ ከ10 አረጋጋጮች ጀምሮ 3000 ms) |
| `sumeragi.view_timeout_max_ms` | ከተደጋጋሚ ውድቀቶች በኋላ ረጅሙ የመጠበቂያ ጊዜ (30000 ms) |
| `sumeragi.build_timeout_ms` | መሪ ብሎክ ለመገንባት ሊያውለው የሚችለው ጊዜ |
| `sumeragi.rebroadcast_interval_ms` | ኖድ የስምምነት ሁኔታውን በየስንት ጊዜው ደግሞ እንደሚልክ |
| `sumeragi.fetch_retry_ms` | የጎደለውን የብሎክ አካል ሌላ አቻ ከመጠየቅ በፊት የሚጠበቅበት ጊዜ |
| `sumeragi.sync_batch`፣ `sumeragi.sync_retry_ms` | የቀሩ ብሎኮችን ለማሟላት የሚቀርቡ ጥያቄዎች መጠንና እንደገና የመሞከሪያ ጊዜ |
| `sumeragi.max_observers` | ኖድ የሚከታተላቸው ታዛቢዎች ብዛት (64) |

ኖዱ ሲነሳ እነዚህን እሴቶች በአንድ ላይ ይፈትሻል፣ ሥራው እንዳይቀጥል ሊያደርግ የሚችል ጥምረትንም ውድቅ ያደርጋል። እሴቶቹን አንድ በአንድ ከመቀየርዎ በፊት የችግር መለያ ውሂቡን የአንድ ጊዜ ሁኔታ ቅጂ ከሂደቱ የማህደረ ትውስታ አጠቃቀምና ከታች ካሉት የSumeragi መለኪያዎች ጋር ያነጻጽሩ፦

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### የአውታረ መረብ ሁኔታዎች {#network-conditions}

በስምምነት አፈጻጸም ላይ ከፍተኛ ተጽዕኖ የሚያሳድሩት፦

- በአረጋጋጮች መካከል ያለው RTT
- የመዘግየት ጊዜ መዋዠቅና የውሂብ ፓኬቶች መጥፋት
- ለብሎክ ይዘቶች የሚያስፈልግ የውሂብ ማስተላለፊያ አቅም። መሪው እያንዳንዱን ይዘት የጠፋ ውሂብ መልሶ መገንቢያ ኮድ (Reed-Solomon፣ RS16) በመጠቀም ወደ ክፍሎች ስለሚከፋፍለው አረጋጋጮች ብሎኩ ከያዘው በላይ ባይቶችን ይልካሉ
- በክልሎች መካከል በሁለቱ አቅጣጫዎች የሚለያዩ ግንኙነቶች
- የአቻዎችን ግንኙነት የሚያዘገይ የNAT፣ የፋየርዎል ወይም የተቀብሎ ማስተላለፍ አሠራር

ሲያቅዱ ለመዘግየት የሚፈቅዱት ጊዜ በአረጋጋጮች መካከል መልእክቶች ብዙ ጊዜ ደርሰው እንዲመለሱ፣ ለአፈጻጸምና በዲስክ ላይ በቋሚነት ለመጻፍ እንዲበቃ ያድርጉ። የመረቡ p95 RTT አስቀድሞ ለሚፈለገው የp95 ማጽደቂያ ጊዜ የቀረበ ከሆነ ግቡ በተግባር ሊደረስበት አይችልም።

### ወረፋዎችና የመቀበያ ገደቦች {#queues-and-admission-limits}

የቅበላና የወረፋ ቅንብሮች አንድ አቻ ምን ያህል ድንገተኛ ጫና መቋቋም እንደሚችል ይወስናሉ፦

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- በጀነሲስ የተወሰኑ የግብይት ገደቦች፣ ለምሳሌ ከፍተኛው የፊርማዎች፣ የትእዛዞች፣ የባይቶችና ጭምቁ ከተፈታ በኋላ የሚገኙ ባይቶች ብዛት
- እንደ `network.p2p_queue_cap_high` እና `network.p2p_queue_cap_low` ያሉ የP2P ወረፋ ገደቦች

ከፍተኛ የወረፋ አቅም ከመጠን ያለፈ ጫናን ለጊዜው ሊሰውር ይችላል፣ በቋሚነት ሊከናወን የሚችለውን የሥራ መጠን ግን አይጨምርም። የተረጋጋ ወረፋ የጤናማ አሠራር ምልክት ነው። እያደገ የሚሄድ ወረፋ ደግሞ ሥራ እየተከማቸ መሆኑን ያሳያል።

### ሃርድዌርና ማከማቻ {#hardware-and-storage}

መሪውን ብቻ ሳይሆን እያንዳንዱን አረጋጋጭ ይለኩ፦

- ትክክለኛነትን ሲፈትሹ፣ ፊርማ ሲያረጋግጡና ትእዛዞችን ሲፈጽሙ የCPU አቅም ምን ያህል እንደሚሟጠጥ
- ወረፋዎች፣ የአንድ ጊዜ ሁኔታ ቅጂዎችና ይዘትን መልሶ ለማግኘት የሚያገለግሉ ጊዜያዊ ማከማቻዎች በማህደረ ትውስታ ላይ የሚፈጥሩት ጫና
- ብሎኮችንና የአንድ ጊዜ ሁኔታ ቅጂዎችን በዲስክ ላይ ለመጻፍ የሚፈጀው ጊዜ
- የአውታረ መረቡ የመላክና የመቀበል አቅም ምን ያህል እንደሚሟጠጥ
- የሥራ ጫናው የሚጠቀምባቸው ከሆነ አማራጭ የሃርድዌር ማፋጠኛ ቅንብሮች

ድምፅ ከሚሰጡት አረጋጋጮች ሁሉ ዘገምተኛ የሆነው አረጋጋጭ በአውታረ መረቡ ላይ ከሁሉ የሚዘገዩ ጥያቄዎችን የምላሽ ጊዜ ሊወስን ይችላል።

## የPrometheus መለኪያዎች {#prometheus-signals}

የመለኪያ ስሞች የሚገኙት በኮድ ማከማቻው ውስጥ ከተመዘገበው [የቴሌሜትሪ ዝርዝር](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv) ነው። የመለኪያ ተከታታዮች መገኘትና ናሙና አወሳሰድ አሁንም በግንባታው ባህሪያትና በ`telemetry_profile` ላይ ስለሚመሠረቱ ዳሽቦርድ ከመገንባትዎ በፊት በታለመው ኖድ ላይ `/metrics` ይፈትሹ።

የSumeragi ተከታታዮች የ`lane` መለያ ምልክት አላቸው። እሴቱ ለዋናው ሰንሰለት `global` ሲሆን ለመስመር ደግሞ የመስመሩ ቁጥር ነው።

የተለመዱት አመልካቾች የሚከተሉትን ያካትታሉ፦

| አመልካች | የPrometheus ምሳሌዎች | የሚከታተሉት |
| --- | --- | --- |
| የግብይት ቅበላ ፍጥነት | `sum(rate(txs{type="accepted"}[5m]))` | ሥራው ሲረጋጋ ከታለመው TPS ጋር እኩል ወይም ከዚያ በላይ ሊሆን ይገባል |
| ውድቅ የሆኑ ግብይቶች | `sum(rate(txs{type="rejected"}[5m]))` | ምክንያቱን በሙከራው ዕቅድ ማስረዳት ሊቻል ይገባል |
| የማጽደቂያ ጊዜ | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | p95/p99 ከተፈቀደው የመዘግየት ጊዜ ጋር ያነጻጽሩ |
| ተግባራዊ ለማድረግ የሚፈጀው ጊዜ | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | ከመጽደቅ እስከ ቋሚ ማከማቻ ድረስ የሚፈጀው ጊዜ፣ ዝግ ያሉ ዲስኮች ያረዝሙታል |
| የሥራ ሂደት | `sumeragi_committed_height`፣ `sumeragi_applied_height` | የሥራ ጫና ሲኖር ሁለቱም አብረው ማደግ ይገባቸዋል |
| የወረፋ ርዝመት | `queue_size`፣ `sumeragi_tx_queue_depth` | ጫናው ከፍተኛ ሲሆንም ከገደብ ማለፍ የለበትም |
| የወረፋ አቅም መሟጠጥ | `sumeragi_tx_queue_saturated` | እሴቶቹ ያለማቋረጥ ከዜሮ የተለዩ ከሆኑ ጫናው ከአቅም በላይ ነው |
| የስምምነት ሙከራ ለውጦች | `view_changes`፣ `rate(sumeragi_view_changes_total[5m])`፣ `rate(sumeragi_timeout_votes_total[5m])` | እሴቶቹ እየጨመሩ ከሄዱ በጊዜ አጠባበቅ፣ በኖዶች አደረጃጀት፣ በይዘት ወይም በአውታረ መረብ ላይ ችግር እንዳለ ያመለክታሉ |
| የተጣሉ መልእክቶች | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`፣ `p2p_dropped_posts`፣ `p2p_dropped_broadcasts` | በሥራ ጫና ወቅት መልእክቶች መጣላቸው አብዛኛውን ጊዜ የመዘግየቱን ድንገተኛ ጭማሪ ያብራራል |
| የቀሩ ብሎኮችን ማሟላትና የጎደሉ የብሎክ አካላት | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | መጠኑ ቋሚ ከሆነ ኖዱ ብሎኮች (`sync`) ወይም የብሎክ አካላት (`body`) በተደጋጋሚ ይጎድሉታል |
| የቆመ የስምምነት ሂደት | `sumeragi_halted` | እሴቱ 1 በሆነ ቁጥር ኦፕሬተር ያስፈልጋል። የ`reason` መለያ ምልክት ምክንያቱን ይገልጻል |
| መፈረም | `sumeragi_signer_present`፣ `sumeragi_abstaining`፣ `sumeragi_unanchored` | ይህ ኖድ ድምፅ ይሰጥ እንደሆነ ያሳያል። ቁልፉ ከማረጋገጫ መሠረቱ ጋር ያልተሳሰረ አረጋጋጭ አይፈርምም |

ከ [`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3) በተገነቡ ኖዶች ላይ የ `torii_websocket_connections_active` መለኪያ ፕሮቶኮሉ በተሳካ ሁኔታ ከተቀየረበት ጊዜ ጀምሮ ግንኙነቱ እስኪቋረጥ ድረስ የ WebSocket ግንኙነቶችን ይቆጥራል። ለ `/v1/blocks/stream` የ `stream="blocks"` ምርጫን፣ ለ `/v1/events/ws` ደግሞ የ `stream="events"` ምርጫን ይጠቀሙ። ይህ መመሪያ የተመሠረተበት የ `ccca3ef0fa` ስሪት ይህን መለኪያ አያቀርብም።

እንደ አሁኑ መሪ ያለ እሴት በ`/v1/sumeragi/status` ውስጥ ብቻ ሲገኝ የJSON የአንድ ጊዜ ሁኔታ ቅጂውን በPrometheus የተሰበሰበው ውሂብ በተቀመጠባቸው የዚያው ሙከራ ውጤት ፋይሎች ውስጥ ያስቀምጡ።

በምንጭ ኮዱ የማውጫ መዋቅር ውስጥ ለእነዚህ ተከታታዮች የተዘጋጁ የGrafana ዳሽቦርድ [`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json) እና የPrometheus ማንቂያዎች [`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml) ይገኛሉ። ማንቂያዎቹ የስምምነት ሂደቱ ሲቆም፣ ብሎኮችን ማጽደቅ ሲስተጓጎል፣ ኖድ ብሎክን ተግባራዊ ለማድረግ ሲጠብቅና ቁልፍ ከማረጋገጫ መሠረቱ ጋር ሳይታሰር ሲቀር ያሳውቃሉ።

ያለ Prometheus ፈጥነው ለማየት `iroha_monitor` የአንድ ወይም ከአንድ በላይ ኖዶችን ሁኔታ በተርሚናል ላይ ያሳያል፦

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## የግምት አወጣጥ ሂደት {#estimation-workflow}

1. የሙከራውን ሁኔታ ይወስኑ፦
   - የአረጋጋጮችና የታዛቢዎች ብዛት
   - የስምምነት ሁነት
   - የታለመው TPS
   - ለp95 እና p99 የተፈቀዱ የማጽደቂያ ጊዜ ገደቦች
   - የግብይት ዓይነቶችና ድርሻቸው
   - የሚጠበቀው የመረብ RTT፣ የመዘግየት ጊዜ መዋዠቅና የማስተላለፍ አቅም
2. በሥራ ላይ ያለውን ውቅር ይመዝግቡ፦

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. የሥራ ጫናውን በታለመው TPS ያስኪዱ።
4. ሙከራው ሲጀምር፣ መካከል ላይና ሲያልቅ ሁኔታውንና መለኪያዎቹን ይመዝግቡ።
5. በአፈጻጸም ደረጃዎች ሰንጠረዥ መሠረት ሙከራውን ይመድቡ።
6. ደረጃው መካከለኛ ወይም ዝቅተኛ ከሆነ በአንድ ጊዜ አንድ ተለዋዋጭ ብቻ ቀይረው ሙከራውን ይድገሙ።

## የአፈጻጸም ሙከራ ሪፖርት አብነት {#benchmark-report-template}

የአፈጻጸም ቁጥሮችን እንደገና ለማግኘት የሚያስችል በቂ አውድ ሲኖር ብቻ ያትሙ፦

- የIroha ምንጭ ኮድ ክለሳ፣ ልቀትና ባህሪያትን የማንቂያ አማራጮች
- የአረጋጋጮችና የታዛቢዎች ብዛት
- የስምምነት ሁነታና በፊርማ የተረጋገጠው የብሎክ ማመንጫ የጊዜ ክፍተት
- በትክክል `3f + 1` አባላት ያሉት ኮሚቴ፣ ምልአተ ጉባኤና የታዛቢዎች ዝርዝር
- በሰንሰለቱ ላይ ያሉ የብሎክ ገደቦች፣ የ`sumeragi` ነባሪ የጊዜ ቅንብሮችን የሚተኩ እሴቶችና የ`network` እና `queue` ገደቦች
- የቴሌሜትሪ መገለጫ
- የሃርድዌር፣ የማከማቻና የOS ዝርዝሮች
- ስለ መረቡ RTT፣ የመዘግየት ጊዜ መዋዠቅ፣ የፓኬት መጥፋትና የማስተላለፍ አቅም የተያዙ ግምቶች
- የግብይት ዓይነቶች፣ ድርሻቸውና የይዘታቸው መጠን
- የቀረበው TPS እና የሙከራው ቆይታ
- ተቀባይነት ያገኙና ውድቅ የሆኑ ግብይቶች TPS
- የp50/p95/p99 ማጽደቂያ ጊዜ
- የወረፋ ርዝመትና የአቅም መሟጠጥ
- የስምምነት ሙከራ ለውጦች፣ የተጣሉ መልእክቶችና የቀሩ ብሎኮችን የማሟያ ጥያቄዎች
- በየአረጋጋጩ የCPU፣ የማህደረ ትውስታ፣ የዲስክና የመረብ አጠቃቀም

ያለእነዚህ ዝርዝሮች የTPS ቁጥርን እንደ አንድ አጋጣሚ ትዝብት ብቻ መውሰድ ይገባል።

## ተዛማጅ ገጾች {#related-pages}

- [በIzanami ሆን ብሎ ብልሽት በመፍጠር መሞከር](./chaos-testing.md)
- [የTorii የግንኙነት ነጥቦች](../../reference/torii-endpoints.md)
- [Iroha 3 በCLI ማስኬድ](../../get-started/operate-iroha-via-cli.md)
- [የአቻ ውቅር ማጣቀሻ](../../reference/peer-config/params.md)
