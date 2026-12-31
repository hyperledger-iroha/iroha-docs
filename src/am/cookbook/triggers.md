---
translation_locale: am
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-5
---

# ቀስቅሴዎች {#triggers}

## ውጤት {#outcome}

አጭር ፕሮግራም በመዝገቡ ላይ ያስቀምጡና በኋላ ያስኪዱት። ሦስት ጊዜ ሊሠራ የሚችል ቀስቅሴ ይመዘግባሉ፣ አንድ ጊዜ ያስፈጽሙታል፣ ግብይቱ Applied የሚል የመጨረሻ ውሳኔ እስኪያገኝ ይጠብቃሉ። ቀስቅሴው በስኬት መጠናቀቁንም ከጸደቁት ብሎኮች ታሪክ ያረጋግጣሉ።

## ቅድመ ሁኔታዎች {#prerequisites}

- በ[Iroha ማስጀመር](/am/get-started/launch-iroha.md) የተፈጠረ የአካባቢ አውታረ መረብ ከ`./localnet/client.toml` ጋር፣ እንዲሁም የአሁኑ የ`iroha` CLI ስሪት።
- የማጠናቀቂያ ታሪኩን ለማንበብ የመረቡ ኦፕሬተር ቁልፍ። የተፈጠረው መረብ ቁልፉን በ`./localnet/runtime/operator-signer.key` ያስቀምጣል።

መለያው የራሱን ቀስቅሴዎች ያለ ልዩ ፈቃድ መመዝገብ፣ ማስኬድና ማስወገድ ይችላል። የኮድ ምሳሌውን በTaira ላይ ለማስኬድ `taira.client.toml` ይጠቀሙና በደረጃ 3 እንደተገለጸው የማጠናቀቂያ ውጤቱን ያንብቡ።

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## ደረጃዎች {#steps}

### 1. ትእዛዝ የሚፈጽም ቀስቅሴ ይመዝግቡ {#_1-register-an-instruction-backed-trigger}

ቀስቅሴ የሚፈጸም ድርጊት፣ መቼ እንደሚፈጸም የሚወስን ማጣሪያ፣ የድግግሞሽ ብዛትና ኃላፊነት ያለበት መለያ አለው። `--emit-instructions` የአንድን ትእዛዝ የመዝገብ ክዋኔዎች ከማስገባት ይልቅ ስለሚያትም ማንኛውንም የCLI መጻፊያ ክዋኔ እንደ ድርጊት መጠቀም ይችላሉ። ይህ ምሳሌ አጭር እንዲሆን ለክንውን መዝገብ የሚሆን መልእክት ይጠቀማል፦

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` የሚፈጥረው አንድ ሰው ሲጠራው ብቻ የሚሠራ ቀስቅሴ ነው። ሌሎቹ ማጣሪያዎች የመጀመሪያ ጊዜና እንደ አማራጭ የድግግሞሽ ጊዜ ለመወሰን የሚያገለግለው `time` እና እንደ መለያ ወይም ንብረት ለውጥ ላሉ የመዝገብ ክስተቶች የሚያገለግለው `data` ናቸው።

ለቀስቅሴው ኃላፊነት ያለበት መለያ በድርጊቱ ውስጥ ያሉትን ትእዛዞች እንዲፈጸሙ ይፈቅዳል። `--authority` ካላስተላለፉ በስተቀር ይህ መለያ ፈራሚው ነው።

### 2. ከመፈጸሙ በፊት መግለጫውን ይመርምሩ {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

ሌላ ክፍያ ከማውጣትዎ በፊት የ I105 የፈቃድ ባለቤትን፣ የማስፈጸሚያ ማጣሪያውን፣ የተቀሩትን ድግግሞሾች እና በ`executable` ውስጥ በኮድ የተቀመጠውን ነጠላ መመሪያ ያረጋግጡ።

### 3. ያስፈጽሙና የሁለቱንም ደረጃዎች ውጤት ይጠብቁ {#_3-execute-and-wait-for-both-layers}

ግብይቱና የቀስቅሴው ድርጊት የተለያዩ ውጤቶች አሏቸው። `--wait` ግብይቱ Applied እስኪሆን ይጠብቃል። `--trace` በተጨማሪ የቀስቅሴውን የማጠናቀቂያ ውጤት ከብሎክ ታሪክ ያነባል። ለዚህ የኦፕሬተሩ ቁልፍ ያስፈልጋል፦

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

የመረቡ ኦፕሬተር ካልሆኑ ቁልፉንና `--trace`ን ይተዉ። ቀስቅሴውን ከማስፈጸምዎ በፊት ይህን ትእዛዝ በሁለተኛ ተርሚናል ያስጀምሩ፦

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

የRust ደንበኞች እነዚሁን የውሂብ ዓይነታቸው የተወሰነላቸውን ሁለት ትእዛዞች ይገነባሉ። እዚህ `client` በ`authority` ውስጥ ባለው `AccountId` ስም የሚፈርም `iroha::blocking::Client` ነው፦

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## ማረጋገጥ {#verify}

የማጠናቀቂያ ውጤቱን ከጸደቁት ብሎኮች ታሪክ ያንብቡና የቀነሰውን የድግግሞሽ ብዛት ይፈትሹ፦

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

ቢያንስ አንድ የማጠናቀቂያ ማሳወቂያ ክዋኔው መሳካቱን ማሳየት አለበት። ቀስቅሴው ንቁ ሆኖ መቆየት አለበት፣ የቀሩት የአፈጻጸም ጊዜያትም ሁለት መሆን አለባቸው። ቀስቅሴው ተሳክቶ መጠናቀቁ ካልተረጋገጠ ግብይቱ በተሳካ ሁኔታ መግባቱ ብቻ ለማረጋገጫ አይበቃም።

ሲጨርሱ ቀስቅሴውን ያስወግዱ፦

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## ችግሮችን መፍታት {#troubleshooting}

- `Can't register trigger owned by another account` ከታየ `--authority` ከፈራሚው ሌላ መለያ ይጠቅሳል። ለዚህ በተጠቀሰው መለያ ላይ የሚሠራ `CanRegisterTrigger` ያስፈልጋል። ሌላ መለያ የእርስዎን ቀስቅሴ ለማስኬድ `CanExecuteTrigger`፣ ለማስወገድ ደግሞ `CanUnregisterTrigger` ያስፈልገዋል።
- ግብይቱ Applied ቢሆንም የቀስቅሴው ድርጊት እንዳልተሳካ ሊዘግብ ይችላል። ሲጠናቀቅ የተመዘገበውን ውጤትና ስህተቱን ያንብቡ። ከዚያ ለቀስቅሴው ኃላፊነት ያለበት መለያ በውስጡ ለተካተተ እያንዳንዱ ትእዛዝ ያለውን ፈቃድ ይፈትሹ።
- ቀስቅሴው ካልተገኘ ምዝገባው ውድቅ ተደርጓል ወይም ሌላ መረብ እየተጠቀሙ ነው።
- ስለ ኦፕሬተር ሥልጣን ስህተት ከታየ የቁልፍ ፋይሉ የለም፣ ዱካው ሙሉ አይደለም ወይም ኖዱ ቁልፉን አይቀበልም።
- የድግግሞሽ ብዛቱ ዜሮ ሲደርስ መረቡ ቀስቅሴውን ያስወግዳል። ከዚያ በፊት በ`trigger mint --id "$TRIGGER_ID" --repetitions 3` ተጨማሪ ድግግሞሾችን ያክሉ ወይም ቀስቅሴውን እንደገና ይመዝግቡ።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት በጥሪ የሚነሱ ቀስቅሴዎች የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የክስተቶችና የቀስቅሴዎች የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የቀስቅሴ ትእዛዞች አፈጻጸም ኮድ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [ቀስቅሴዎች](/am/blockchain/triggers.md)
- [የክስተት ቀስቅሴ ምሳሌ](/am/blockchain/trigger-examples.md)
- [ክስተቶች](./stream-events.md)
