---
translation_locale: am
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-5+reviewed-supplemental-naming-link
---

# ስማርት ውል መገንባትና ማሰማራት {#build-and-deploy-a-smart-contract}

## ውጤት {#outcome}

አጭር የKotodama ውል ይጻፉ፣ በኮምፒውተርዎ ላይ ይሞክሩት፣ በአካባቢ አውታረ መረብ ላይ ያሰማሩትና ይጥሩት። ውሉ የሰላምታዎችን ብዛት በመዝገቡ ሁኔታ ውስጥ ይቆጥራል።

## ቅድመ ሁኔታዎች {#prerequisites}

- በ`ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` ክለሳ ላይ ያለ የIroha ምንጭ ኮድ የሥራ ቅጂ፣ እንዲሁም ከአንድ ግንባታ የተገኙ `kagami`፣ `iroha3d` እና `iroha` በእርስዎ `PATH` ውስጥ። [Iroha መጫን](/am/get-started/install-iroha.md) ይመልከቱ።
- ከዚያው ገጽ የሚገኘው የ`koto` ኮምፓይለር።
- `jq`.

ገንዘብ ያለው መለያ አያስፈልግዎትም። ውሉን ሲያሰማሩ `kagami` ገንዘብ ያለው የገንቢ መለያ የያዘ የአካባቢ አውታረ መረብ ይፈጥራል።

ሥራውን የሚከፋፈሉት መሣሪያዎች እነዚህ ናቸው፦

| መሣሪያ | ጥቅም |
| --- | --- |
| `koto` | የKotodama ፋይሎችን በተናጠል ለመፈተሽ፣ ለመሞከር፣ ቅርጽ ለማስተካከልና በኮምፓይለር ለማዘጋጀት |
| `kagami contract` | ውሎችን በአካባቢ አውታረ መረብ ላይ ለማሰማራትና ለመጥራት |
| `musubi` | ውልን እንደ ጥቅል ለማስተዳደርና በTaira ወይም በሌላ መረብ ላይ ለማሰማራት |
| `iroha contract` | በአካባቢዎ የባይትኮድ ስህተቶችን ለመፈለግና ለማረም፣ በማንኛውም መረብ ላይ ውሎችን ለማንበብ |

## ደረጃዎች {#steps}

### 1. ውሉን ይጻፉ {#_1-write-the-contract}

በGit ኮድ ማከማቻዎ ውስጥ ማውጫ ይፍጠሩና ይህን ፋይል በ`contracts/hello.ko` ስም ያስቀምጡ። ይህ ከIroha ኮድ ማከማቻ የተወሰደው [የ`hello` ምሳሌ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) ነው፦

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| ቁልፍ ቃል | ትርጉም |
| --- | --- |
| `seiyaku` | ውል |
| `state` | መዝገቡ በጥሪዎች መካከል የሚያቆየው እሴት |
| `hajimari` | የመነሻ ሁኔታውን የሚወስን ተግባር። አንድ ጊዜ ይሠራል |
| `kotoage fn` | ግብይት የሚጠራው ይፋዊ ተግባር። ሁኔታን መቀየር ይችላል |
| `view fn` | ሁኔታን የሚያነብ ብቻ የሆነ ይፋዊ ተግባር። ግብይት አያስፈልገውም |
| `authorize(anyone)` | ተግባሩን ማን መጥራት እንደሚችል። እያንዳንዱ ይፋዊ ተግባር ይህን መግለጽ አለበት |

የKotodama ኮድ በኮምፓይለር ለIroha ምናባዊ ማሽን (IVM) ወደሚሆን ባይትኮድ ይቀየራል። የWASM ወይም የEVM ምንጭ ኮድ መጻፊያ ቋንቋ አይደለም።

### 2. ውሉን ይሞክሩ {#_2-test-it}

ሙከራዎቹ የውሉን ስም በሚጠቅስ የተለየ ሞጁል ውስጥ ይቀመጣሉ። ይህን ፋይል በ`tests/hello.test.ko` ስም ያስቀምጡ፦

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

ውሉን ይፈትሹ፣ ከዚያም ሙከራውን ያስኪዱ። ሙከራው በኮምፓይለር የተዘጋጀውን ውል ያለ መረብ በአካባቢው IVM ውስጥ ያስኬዳል፦

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. ወደ ባይትኮድ ይቀይሩና ይመርምሩ {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` ውሉን በኮምፓይለር ያዘጋጅልዎታል። የግንባታውን ውጤት በትክክል ለመመርመር ወይም አንድ የመግቢያ ነጥብ በስህተት መፈለጊያው ለማስኬድ ሲፈልጉ ፋይሉን ራስዎ ይገንቡ፦

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

የ`.to` ፋይሉ ባይትኮዱ ነው። ገላጭ ፋይሉ የመግቢያ ነጥቦቹን፣ ግቤቶቻቸውንና ማን ሊጠራቸው እንደሚችል ይዘረዝራል። በኋላ ሁለቱም ፋይሎች ከምንጭ ኮዱ ጋር አሁንም እንደሚዛመዱ ለማረጋገጥ ትእዛዙን በ`--verify` ይድገሙ። ምንም አይጽፍም።

### 4. ውሉን በአካባቢ አውታረ መረብ ላይ ያሰማሩ {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` ምንጭ ኮዱን በኮምፓይለር ያዘጋጃል፣ ባይትኮዱን ይሰቅላል፣ ገላጭ ፋይሉን ይመዘግባል፣ የውሉንም ተግባራዊ ቅጂ ይፈጥራል። እያንዳንዱን ግብይት በኮምፒውተርዎ ላይ ይፈርምና Applied እስኪሆን ይጠብቃል። ውሉ `Hello::universal` የሚል ተለዋጭ ስም ያገኛል። ይህ በ`universal` የውሂብ ቦታ ውስጥ ያለው ስሙ ነው።

ማሰማራቱ በመካከል ከተቋረጠ `kagami contract saved` የሂደቱን መዝገብ ይዘረዝራል። በእነዚያው የተፈረሙ ግብይቶች ለመቀጠል `kagami contract deploy --resume <JOURNAL>` ያስኪዱ።

### 5. የመነሻ ሁኔታውን ያዘጋጁና ውሉን ይጥሩ {#_5-initialize-and-call-it}

ውሉን ማሰማራት `hajimari`ን አያስኬድም። እርስዎ እስኪያስኬዱት ድረስ ውሉ ሌሎች ጥሪዎችን በሙሉ ውድቅ ያደርጋል፦

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

እያንዳንዱ ጥሪ የአገልግሎት ክፍያ የሚከፈልበት ግብይት ነው። `--max-fee` ለመክፈል የሚስማሙበትን ከፍተኛ መጠን ይወስናል። ነባሪው መረቡ ለአገልግሎት ክፍያ ከሚጠቀምበት ንብረት 1000 ዩኒቶች ነው። `--readback` ጥሪው Applied ከሆነ በኋላ ሁኔታን የሚያነብ ተግባር ያስኬድና ውጤቱን ያትማል።

ግቤቶቹን በአንድ የJSON ኦብጀክት ያስተላልፉ። የ`int` እሴቶችን እንደ አስርዮሽ ሕብረቁምፊዎች ይጻፉ፣ ለምሳሌ `--args '{"step":"2"}'`።

### 6. በTaira ላይ ያሰማሩ {#_6-deploy-to-taira}

`kagami` የራስዎን መረቦች ያስተዳድራል። ለTaira ውሉን በMusubi ጥቅል ውስጥ ያስገቡ። ጥቅሉ ውሉን ከኪስ ቦርሳና በራስዎ ጎራ ውስጥ ካለ የውል ተለዋጭ ስም ጋር ያያይዘዋል፦

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

ገንዘብ ያለው ተራ መለያ ውል ማሰማራት ይችላል። ከኦፕሬተር ፈቃድ ማግኘት አያስፈልግም። ለጎራ ዓመታዊ ኪራይ ስለሚከፈል የዋጋ ግምቱን ያንብቡ። ስለ ጥሪዎች፣ ሁኔታን ስለሚያነቡ ተግባሮችና ስለ ማሻሻያዎች [የMusubi ጥቅሎች](/am/guide/tutorials/musubi.md) ይመልከቱ።

## ማረጋገጥ {#verify}

ቆጣሪውን ያለ ግብይት ያንብቡ፦

```bash
kagami contract view Hello::universal --entrypoint count
```

ከአንድ ሰላምታ በኋላ ውጤቱ `"1"` ነው። ከዚያ ከማንኛውም መረብና የደንበኛ ውቅር ጋር በሚሠራው `iroha` CLI ያንኑ ውል ያንብቡ፦

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

በተለዋጭ ስሙ የሚገኘው አድራሻ በ`build/deployment.json` ውስጥ ያለው መሆን አለበት። መረቡን በ`kagami localnet down` ያቁሙ። መዝገቡ እንዳለ ይቆያል።

## ችግሮችን መፍታት {#troubleshooting}

- `koto` ከእያንዳንዱ የኮምፓይለር ስህተት ጋር ኮድ ያሳያል። `koto explain <CODE>` ትርጉሙንና እንዴት ማረም እንደሚቻል ያሳያል።
- የመነሻ ሁኔታው ከመዘጋጀቱ በፊት ጥሪ ውድቅ ከተደረገ `hajimari` አልተካሄደም ማለት ነው። ትክክለኛው ትእዛዝ በማሰማራቱ ውጤት ላይ ይታተማል።
- የመግቢያ ነጥቡ እንደ `authorize(Increment)` ያለ ፈቃድ ሲገልጽ ፈቃዱ የሌለው ጠሪ ውድቅ ይደረጋል። የውሉ ባለቤት ፈቃዱን በ`CanUseContractPermission` ይሰጣል። [ስማርት ውሎች](/am/blockchain/smart-contracts.md) ይመልከቱ።
- ንብረት የሚያስተላልፍ ወይም ሌሎች የመዝገብ አካላትን የሚቀይር ውል በራሱ መለያ ይሠራል። የሚያስፈልጉትን ፈቃዶችና ቀሪ ሒሳቦች ለዚያ መለያ ይስጡ፣ ለጠሪው አይስጡ።
- `kagami` እና `iroha3d` ከአንድ ግንባታ የተገኙ መሆን አለባቸው። እንደገና ከገነቡ በኋላ `localnet up` የተከማቸውን መዝገብ ውድቅ ካደረገ `kagami localnet reset local` ያስኪዱ።
- `deployment authority lacks CanManageAccountAlias`፣ ወይም የአስፈፃሚው `authority is not permitted to manage contract alias`፣ ማለት መለያው ያንን ተለዋጭ ስም ማሰር አይችልም ማለት ነው። በባለቤትነት በያዙት ጎራ ውስጥ ያለ ተለዋጭ ስም ይጠቀሙ፣ ወይም ትክክለኛውን የተለዋጭ ስም የፈቃድ ስጦታ ወይም የጎራውን ወይም የውሂብ ቦታውን የፈቃድ ስጦታ ከዚያ ወሰን ባለቤት ያግኙ፤ በlocalnet ላይ በጀነሲስ ውስጥ ይስጡት።
- ቴክኒካል ማኒፌስት ወይም ABI አለመመጣጠን ማለት የባይት ኮድ፣ ቴክኒካል ማኒፌስት እና የኖድ ሶፍትዌር ማስፈጸሚያ አካባቢ አንድ አይነት አርቲፋክት አይገልጹም ማለት ነው። በተሰካው የምንጭ-ኮድ ክለሳ እንደገና ይገንቡ፣ ከዚያም ግንባታውን በ`--verify` እንደገና ያሂዱ።
- መረብ የስም ክልልን ሊጠብቅ ይችላል። በዚያ ክልል ውሎች የሚሰማሩት በጸደቀ የአስተዳደር የውሳኔ ሐሳብ ሲሆን በቀጥታ የማሰማራት ጥያቄ ውድቅ ይደረጋል።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የውል ምሳሌዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የKotodama መሣሪያዎች ስብስብ ትእዛዝ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የKagami መመሪያ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የውል ማሰማሪያ ዝርዝር መግለጫ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የውሎች የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [ስማርት ውሎች](/am/blockchain/smart-contracts.md)
- [የCLI ማጣቀሻ](/am/get-started/operate-iroha-via-cli.md)
