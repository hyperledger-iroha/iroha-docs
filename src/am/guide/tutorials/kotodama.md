---
translation_locale: am
translation_source: /guide/tutorials/kotodama.md
translation_source_hash: 83878998fdefbaba16d090eb6d1e0549824f3b3c041b9fc9c4afc61bfb45cda0
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# የKotodama ቋንቋ ጉብኝት {#kotodama-language-tour}

Kotodama የ`.ko` ምንጭን ለIroha ምናባዊ ማሽን (IVM) ወደ `.to` ባይትኮድ ያጠናቅራል። `seiyaku` ስም የተሰጣቸው ይፋዊ መግቢያ ነጥቦች፣ ዘላቂ ሁኔታ እና ግልጽ የመዳረሻ ደንቦች ያሉት የተሰማራ ኮንትራት ነው። `module` አንድ ጥቅል ወደ ውጭ ሊልካቸው የሚችሉ እንደገና ጥቅም ላይ የሚውሉ የምንጭ መግለጫዎችን ይይዛል።

ለነጠላ የምንጭ ክፍሎች የ`koto` አቀናባሪን፣ `Musubi.toml`፣ ጥገኝነቶች እና በርካታ ኢላማዎች ላሏቸው ፕሮጀክቶች ደግሞ [Musubi](./musubi.md)ን ይጠቀሙ። ABI V1 እና የጋዝ ደንቦቻቸው እንዲስማሙ አቀናባሪውን፣ SDK እና ኖዱን ከተመሳሳይ የምንጭ ክለሳ ይገንቡ። በIroha ቅጂ ውስጥ አቀናባሪውን እንደ `cargo run -p kotodama_toolchain --bin koto --` ያሂዱ፤ ወይም ከታች ያሉት ትዕዛዞች እንደሚገምቱት የተገነባውን `koto` ባይነሪ በእርስዎ `PATH` ላይ ያስቀምጡ።

## የተሟላ ውል {#a-complete-contract}

ይህንን `counter.ko` ብለው ያስቀምጡ:

```kotodama file=counter.ko
seiyaku Counter {
    permission Increment;

    error enum CounterError {
        ZeroStep = 1,
    }

    event Incremented {
        int step,
        int total,
    }

    state int count;

    hajimari() {
        count = 0;
    }

    kotoage fn increment(int step) authorize(Increment) {
        require(step > 0, CounterError::ZeroStep);
        count = count + step;
        emit Incremented {
            step: step,
            total: count,
        };
    }

    view fn current() authorize(anyone) -> int {
        return count;
    }
}
```

ይፈትሹ፣ ቅርጸት ያስይዙ፣ ያጠናቅሩ እና ይፋዊ በይነገጹን ይመርምሩ፦

```sh
koto check counter.ko
koto fmt counter.ko
koto build counter.ko
koto doc counter.ko
koto doc --builtins
```

ነባሪው የግንባታ መገለጫ `dev` ነው፤ ውጤቶች በ`target/kotodama/dev` ስር ይቀመጣሉ፦ `counter.to`፣ `counter.manifest.json` እና የምንጭ ካርታውን የሚያካትቱ በሃሽ ቁልፍ የተሰየሙ ተጓዳኝ ፋይሎች። የ`.to` አርቲፋክት ኖዱ የሚቀበለውን በይነገጽ ያስራል። ማኒፌስቱ እና የምንጭ ካርታው መሣሪያዎች ጥሪዎችን እንዲያዘጋጁ እና ውድቀቶችን ከዚያው ትክክለኛ አርቲፋክት አንጻር እንዲያብራሩ ያስችላሉ።

የተሰማራው ኢንስታንስ የ`hajimari` መንጠቆው እስኪጠናቀቅ ድረስ በመጠባበቅ ላይ ይቆያል፤ መንጠቆውን የሚያሂደው መለያ በተሰማራው ኮንትራት አድራሻና በመንጠቆው ትክክለኛ መራጭ የተገደበውን [`CanInvokeContractEntrypoint`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/permission.rs) ፈቃድ ይፈልጋል። የኢንስታንሱ የአሁኑ የመለያ ባለቤት `increment`ን ሊጠሩ ለሚችሉ መለያዎች `Increment`ን ለተሰማራው አድራሻ እንደ `CanUseContractPermission` ሊሰጥ ይችላል። ይህንኑ ፈቃድ ያገኘ መለያም ለሌላ መለያ ሊሰጠው ይችላል። መግለጫው `authorize(anyone)` ብሎ በግልጽ ስለሚገልጽ ማንም ሰው `current`ን ሊጠራ ይችላል። ለአንድ የተሰማራ አድራሻ የተሰጠ ፈቃድ ሁለቱም ተመሳሳይ ባይትኮድ ቢያሄዱም እንኳ ሌላ አድራሻ አይከፍትም።

## የምርት ስም ያላቸው ቁልፍ ቃላት {#the-branded-keywords}

እያንዳንዱ የሮማጂ እና የካንጂ ጥንድ አንድ ቁልፍ ቃል ነው። አጻጻፎቹን በነፃነት ያቀላቅሉ፤ ቅርጸት ማስያዝ የጻፉትን አጻጻፍ ይጠብቃል።

|ሮማጂ |ካንጂ |በውል ውስጥ ትርጉም |
| ---------- | -------- | ------------------------------- |
|`seiyaku` |`誓約` |የውል መግለጫ |
|`kotoage` |`言挙げ` |የሕዝብ ለውጥ መግቢያ ነጥብ |
| `hajimari` | `始まり` | የመጀመሪያ ማንቂያ መንጠቆ |
| `kaizen` | `改善` | የተተኪ ኮድ ፍልሰት መንጠቆ |

ለይፋዊ ንባብ `view fn`ን፣ ለግል ረዳት ደግሞ `fn`ን ይጠቀሙ። የእይታ ንጽሕና በረዳት ጥሪዎች በኩል ይፈተሻል። የሕይወት ዑደት መንጠቆዎች በሩጫ ጊዜ የሚቆጣጠር ፈቃድ ይጠቀማሉ፤ በምንጩ ውስጥ የ`authorize` አንቀጽ የላቸውም።

አርታዒው ሁለቱንም አጻጻፎች ያብራራል። ተርሚናሉ ተመሳሳዩን የቃላት መፍቻ ይሰጣል፦

```sh
koto explain kotoage
koto explain 言挙げ
```

## መግለጫዎች እና ጥሪዎች {#declarations-and-calls}

መግለጫዎች ዓይነቱን አስቀድመው ያስቀምጣሉ፦ `int amount`። ጥሪዎች ነጋሪ እሴትን በታወጀው የመለኪያ መለያ ስሙ ይሰይማሉ፦ `amount: 30`። የግል ተግባር ጥሪዎች በቦታ ላይ የተመሰረቱ ነጋሪ እሴቶችንም ይቀበላሉ፤ ወደ ሌላ ኮንትራት የሚደረጉ ጥሪዎች እያንዳንዱን መለያ ስም ይፈልጋሉ። የፈቃድ አንቀጹ ከመመለሻ ዓይነቱ በፊት ይመጣል፤ ለምሳሌ `authorize(anyone) -> int`።

```kotodama
seiyaku Quotes {
    fn double(int amount) -> int {
        return amount * 2;
    }

    view fn quote(int amount) authorize(anyone) -> int {
        return double(amount: amount);
    }
}
```

`let` የማይለወጥ ትስስር ይፈጥራል፤ `var` መመደብን ይፈቅዳል። ከሁኔታ የተነበበን የአካባቢ መዝገብ ማዘመን በራስ-ሰር አያስቀምጠውም። የዘመነውን መዝገብ ወደ ስካላር የሁኔታ ቦታው ወይም ወደ `StateMap` ግቤቱ መልሰው ይጻፉ።

ለተፈተሹ ኢንቲጀሮች `int`ን፣ ምልክት ላላቸው የአስርዮሽ እሴቶች `decimal`ን እና አሉታዊ ላልሆኑ ብዛቶች `quantity`ን ይጠቀሙ። ስሌት በጭራሽ በጸጥታ አይጠቀለልም ወይም ወደ ተንሳፋፊ ነጥብ አይቀየርም። የ`int` ክፍፍል ውጤቱን ወደ ዜሮ ይቆርጣል። ትክክለኛ ውጤቱ ሊወከል የማይችል የ`decimal` ወይም የ`quantity` ክፍፍል ዓይነት ባለው የቁጥር ስህተት ይቋረጣል፤ ማጠጋጋት የመተግበሪያ ደንቡ አካል ሲሆን ግልጽ የማጠጋጋት ክዋኔ ይጠቀሙ። በJSON API ወሰኖች ላይ እነዚህ የቁጥር እሴቶች የአስርዮሽ ሕብረቁምፊዎች ናቸው።

## ስም-ተኮር የዝርዝር ዓይነቶች {#nominal-enums}

ለተወሰነ የመተግበሪያ እሴት ተራ `enum` ይጠቀሙ። እያንዳንዱ ተለዋጭ ግልጽ ዜሮ ያልሆነ ኮድ አለው፤ የመግለጫ ቅደም ተከተል ማንነቱን አይወስንም። የማዛመጃ አገላለጽ እያንዳንዱን ተለዋጭ በትክክል አንድ ጊዜ መሸፈን አለበት።

```kotodama
seiyaku StatusCodes {
    enum Status {
        Active = 1,
        Paused = 7,
    }

    view fn priority(Status status) authorize(anyone) -> int {
        return match status {
            Status::Active => 10,
            Status::Paused => 0,
        };
    }
}
```

ከተለያዩ መግለጫዎች የመጡ ዓይነቶች የተለዋጭ ስሞቻቸው እና ኮዶቻቸው ቢዛመዱም የተለያዩ ሆነው ይቆያሉ። የዝርዝር ዓይነት እሴቶች በመዝገቦች፣ በአማራጮች፣ በውጤቶች፣ በተገደቡ ዝርዝሮች እና በተከማቸ ሁኔታ ውስጥ ሊታዩ ይችላሉ። የJSON ጥሪዎች ትክክለኛውን የተለዋጭ ስም ይጠቀማሉ፤ ለምሳሌ `{"status":"Paused"}`፤ የቁጥር ኮድን ወይም ብቁ የምንጭ አገላለጽን ውድቅ ያደርጋሉ። የተፈረመው ማኒፌስት ተራ የዝርዝር ዓይነቶችን በ`enum_types` ውስጥ ይመዘግባል፤ የመተግበሪያ ስህተቶች የራሳቸው ካታሎግ አላቸው።

## የጎደሉ እሴቶች እና የመተግበሪያ ስህተቶች {#missing-values-and-application-errors}

`Option<T>` አለመኖርን ግልጽ ያደርጋል። `StateMap.get(key)` አማራጭ ይመልሳል፤ በመተግበሪያው ደንብ መሠረት የማዛመጃ አገላለጽን፣ ግልጽ ነባሪን ወይም `.expect(Error::Variant)`ን ይጠቀሙ። `Option::none` ከሚገኝ የአሃድ እሴት የተለየ ነው። የ`.unwrap_or(value)` ነባሪ ነጋሪ እሴት ወዲያውኑ ይገመገማል፤ `.expect(error)` ግን የስህተት አገላለጹን የሚገመግመው ሲከሽፍ ብቻ ነው።

`error enum` ስም ያላቸውን የመተግበሪያ ውድቀቶች ግልጽ በሆኑ ዜሮ ያልሆኑ ኮዶች ያውጃል። `require(condition, Error::Variant)` ሁኔታው ሐሰት ከሆነ ያቋርጣል። ውድቅ ማድረጉ ትክክለኛውን የስህተት ዓይነት እና ተለዋጭ ይለያል። `Result<T, E>` መግቢያ ነጥብ ሊስተካከል የሚችል የመተግበሪያ ስህተት እንዲመልስ ያስችላል። የስህተት ይዘቱ ተራ የዝርዝር ዓይነትን ጨምሮ ማንኛውም የሚደገፍ የእሴት ዓይነት ሊሆን ይችላል። በ`require` ወይም በ`.expect` ውድቅ ማድረግን ማስነሳት የ`error enum` ተለዋጭ ይፈልጋል።

ከይፋዊ የለውጥ መግቢያ ነጥብ ውጫዊ `Result::err` መመለስ የዚያን ጥሪ ሁኔታ እና ወረፋ ላይ ያሉ ውጤቶችን፣ የተሳኩ የተካተቱ ጥሪዎችን ጨምሮ፣ ይመልሳል። የስህተት እሴቱ፣ ጥቅም ላይ የዋለው ጋዝ እና የንባብ ጥገኝነቶች ይቀራሉ። በሌላ የተመለሰ እሴት ውስጥ ያለ `Result` ተራ ውሂብ ነው። የግል ረዳቶች ተራ የእሴት ትርጉምን ይይዛሉ።

## ሥልጣን እና ጥበቃ {#authority-and-custody}

የመግቢያ ነጥብ ፈቃድ መግቢያ ነጥቡን ማን ሊጠራ እንደሚችል ይቆጣጠራል። የመዝገብ ሥራዎችም በሚያስፈጽመው የኮንትራት አካል ላይ የራሳቸውን ፈቃዶች ይፈትሻሉ። `Increment`ን መስጠት ገንዘብ ለማስተላለፍ ወይም የሌላ ሰውን ሜታዳታ ለመቀየር ፈቃድ አይሰጥም።

`context::authority()` ቀጥተኛውን ጠሪ ይለያል። በተካተተ የኮንትራት ጥሪ ውስጥ ጠሪው የሚጠራው ኮንትራት አካል ነው። ለአሁኑ ኮንትራት የራሱ አካል `context::seiyaku_subject()`ን ይጠቀሙ። የሩጫ ጊዜው እይታዎችን ጨምሮ አስቀድሞ ንቁ ወደሆነ የኮንትራት አድራሻ የሚደረጉ ጥሪዎችን ውድቅ ያደርጋል፤ መደራረብንም በ32 ጥሪዎች ይገድባል።

ለመተግበሪያ ሚናዎች የታወጁ የኢንስታንስ ፈቃዶችን ይጠቀሙ። መተግበሪያው ሲያስፈልገው ግልጽ `import permission` የጋራ የሰንሰለት ፈቃድን ያስራል፤ የዘፈቀደ ሕብረቁምፊ የፈቃድ ፖሊሲ አይደለም።

## ዓይነት ያላቸው የኮንትራት ጥሪዎች እና ክስተቶች {#typed-contract-calls-and-events}

ሊጠሩት ያሰቡትን ኮንትራት ሙሉ የ`.to` አርቲፋክት ያስመጡ። የማስመጫ ዱካው ከምንጭ ፋይሉ አንጻራዊ ነው፤ በጥቅሉ ባለቤትነት በተያዘው የምንጭ ዝርዝር ውስጥም ይቆያል። ለምሳሌ `pool.to` ከምንጩ አጠገብ ተይዞ ሳለ በሚጠራው `seiyaku` ውስጥ `import seiyaku "pool.to" as Pool;` ብለው ያውጁ። ሁኔታ በሚቀይር ተግባር ውስጥ አድራሻውን ያስሩ እና የመጣውን ዘዴ ይጥሩ፦

```text
let pool = Pool::at(address: pool_address);
let received = pool.swap(amount_in: amount, min_out: minimum);
```

አቀናባሪው የዘዴ ስሞችን፣ መለያ ስሞችን፣ የነጋሪ እሴት ዓይነቶችን እና የመመለሻ ዓይነቶችን ከዚያ ተቀባይነት ካገኘ አርቲፋክት አንጻር ይፈትሻል። በሩጫ ጊዜ አድራሻው ወደ ተመሳሳዩ ኮድ ሃሽ እና መግቢያ ነጥብ መፈታት አለበት። ስለዚህ የተጠሪውን ኮድ መተካት ጠሪዎችን ከአዲሱ አርቲፋክቱ አንጻር እንደገና መገንባትን ይጠይቃል። ማጣቀሻው ግልጽ ያልሆነ ነው፤ ዓይነት ከሌለው መራጭ ወይም ከJSON ይዘት ይልቅ ተቀባይነት ያገኙ ዘዴዎቹን ይጠቀሙ።

እይታ ሌላ እይታን ሊጠራ ይችላል። ሁኔታ የሚቀይር መግቢያ ነጥብ እይታን ወይም ለውጥን ሊጠራ ይችላል። እያንዳንዱ የተካተተ ጥሪ የተጠሪውን የሕይወት ዑደት እና የፈቃድ ደንቦች ያስፈጽማል። የተጠቃሚ ዓይነቶች ሙሉ የስም ማንነታቸውን በወሰኑ ላይ ይይዛሉ። በ`Pool` ራሱ ለታወጀ ይፋዊ ዓይነት `Pool::Receipt`ን፣ በ`Data` ሞጁሉ ለታወጀ አሻሚ ያልሆነ ይፋዊ ዓይነት ደግሞ `Pool::Data::Receipt`ን ይጠቀሙ። ለሚጋጩ የጥገኝነት ስሪቶች ትክክለኛውን ማንነት በግልጽ ያስሩ፦

```text
import type "dex.universal/data@1.0.0::Data::Receipt" from Pool as OldReceipt;
```

ከላይ ያለው ቆጣሪ `Incremented`ን ያውጃል፤ ከተሳካ ዝመና በኋላም ያወጣዋል። የተፈረመው በይነገጽ የክስተቱን ንድፍ ይወስናል። እያንዳንዱ ኮሚት የተደረገ የክስተት ውጤት የኮንትራቱን አድራሻ፣ ኮድ ሃሽ፣ መግቢያ ነጥብ፣ ጠሪ እና ከንድፉ ጋር የታሰረ ይዘት በውጤት ቅደም ተከተል ይመዘግባል። ያልተሳካ ወይም የተመለሰ ጥሪ ከሚያወጣቸው ክስተቶች አንዱንም አያትምም።

## ኮንትራቱን ይሞክሩ {#test-the-contract}

ይህንን ከ`counter.ko` አጠገብ `counter.test.ko` ብለው ያስቀምጡ፦

```kotodama file=counter.test.ko test
module CounterTests {
    koto_test { target: "counter.ko" }

    fixture people {
        actor("owner");
        actor("stranger");
        grant_seiyaku_lifecycle_permission("owner", "hajimari");
        grant_seiyaku_permission("owner", "Increment");
    }

    #[test(fixture = "people")]
    fn counts_authorized_updates() {
        test::invoke_kotoage_as(actor: "owner", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "owner", kotoage: "increment", arguments: { step: 3 });
        let value = test::invoke_kotoage(kotoage: "current", arguments: {});
        test::assert_eq(actual: value, expected: 3);
        test::expect_reject_as(
            actor: "stranger",
            kotoage: "increment",
            arguments: { step: 1 },
            expected: test::Rejection::PermissionDenied,
        );
        test::expect_reject_as(
            actor: "owner",
            kotoage: "increment",
            arguments: { step: 0 },
            expected: CounterError::ZeroStep,
        );
    }
}
```

```sh
koto test counter.test.ko
koto test coverage counter.test.ko
koto test trace counter.test.ko
```

የሙከራ ነጋሪ እሴቶች ተራ ዓይነት ያላቸው እሴቶች ናቸው፦ `step: 3` ኢንቲጀር ነው፤ ጠቋሚ ወይም ስም ያለው መዝገብ በጥሪው ውስጥ ዓይነቱን ይይዛል። አቀናባሪው ሙከራዎችን ከማስኬዱ በፊት የጎደሉ፣ ተጨማሪ፣ የተሳሳተ ዓይነት ያላቸው ወይም በስህተት የተጻፉ ነጋሪ እሴቶችን ውድቅ ያደርጋል። በሙከራ ሞጁሉ ውስጥ ያሉ የግል ረዳት ተግባራትም `test::` አብሮ የተሰሩ ተግባራትን ሊጠሩ ይችላሉ፤ ስለዚህ ዝግጅቱ ሊጋራ ይችላል፤ የኮንትራቱ የራሱ ረዳቶች ግን አይችሉም።

እያንዳንዱ ሙከራ ከራሱ የሙከራ ውሂብ ይጀምራል። `actor("owner")` ከተለዋጭ ስሙ እና ከተመረጠው የሰንሰለት መለያያ የሙከራ መለያን በዲተርሚኒስቲክ መንገድ ያወጣል። እነዚህ መለያዎች የአካባቢ የሙከራ ውሂብ ናቸው። ማንቃት ግልጽ ነው፦ `hajimari` ከመጠናቀቁ በፊት የሚደረጉ ተራ ጥሪዎች የሕይወት ዑደት ውድቅ ማድረግን ሪፖርት ያደርጋሉ። የሙከራ ሪፖርቶች የጋዝ እና የዑደት ቆጠራዎችን እና የምንጭ ቦታዎችን ያካትታሉ። ያልተሳካ `test::assert_eq` ሊቀርቡ በሚችሉበት ጊዜ ትክክለኛውን እና የሚጠበቀውን እሴቶችም ሪፖርት ያደርጋል። ዱካዎች የተቀየሩ ሬጅስተሮችን እና የመግለጫ ቦታዎችን፣ ከውስጠ-መስመር ማካተት በኋላ የረዳት መነሻዎችን ጨምሮ ያሳያሉ።

የሙከራ ውሂብ መቆጣጠሪያዎቹ የሚከተሉት ናቸው፦

|እርምጃ |ዓላማ|
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `actor(alias[, account[, seed]])` | ዲተርሚኒስቲክ ወይም በግልጽ የተለየ የሙከራ ተዋናይ ይመዝግቡ። |
| `caller(account)` | የመጀመሪያውን ጠሪ ይምረጡ፤ የተዋናይ ተለዋጭ ስም ተቀባይነት አለው። |
| `register_account(account)` | ቀኖናዊ የመለያ ማንነትን ያስገቡ። |
| `register_account_alias(alias, account[, dataspace])` | ተለዋጭ ስምን ከመለያው ጋር ያስሩ፤ አስፈላጊ ከሆነ የሙከራ ውሂብ መለያውን ይፍጠሩ። |
| `register_domain(domain)` | ጎራ ያስገቡ። |
| `register_asset_definition(asset_definition[, mintability])` | የንብረት ፍቺ ያስገቡ። |
| `set_balance(account, asset_definition, amount)` | በሙከራ ውሂብ ውስጥ ለመለያ ገንዘብ ይስጡ። |
| `set_account_metadata(account, key, value)` | የመለያ ሜታዳታ ያስገቡ። |
| `grant_permission([account,] permission)` | ለመለያው ወይም ለመጀመሪያው ጠሪ የመዝገብ ፈቃድ ይስጡ። |
| `grant_seiyaku_permission(account, permission)` | የኢላማውን ኢንስታንስ አንድ የታወጀ ፈቃድ ይስጡ። |
| `grant_seiyaku_lifecycle_permission(account, hook)` | ለአንድ የታወጀ የሕይወት ዑደት መንጠቆ መዳረሻ ይስጡ። |
| `grant_seiyaku_effect_permission(permission)` | ለኢላማው የኮንትራት አካል የመዝገብ ፈቃድ ይስጡ። |
| `grant_seiyaku_transfer_effect_permission(account, asset_definition[, dataspace])` | የኢላማው አካል ያንን የንብረት ቀሪ ሒሳብ እንዲያስተላልፍ ይፍቀዱ፤ በመላው አውታረ መረብ ለሚያገለግለው ቀሪ ሒሳብ `dataspace`ን አይጥቀሱ። |
| `state_set(path, value)` | በኢላማው ኢንስታንስ ስር አንድ የተቀመጠ ዘላቂ እሴት ያስገቡ። |
| `upgrade_from("previous.to")` | የገባውን የቀድሞ ሁኔታ ያረጋግጡ፤ የአሁኑን ኢላማ እንደ ተተኪ ኮድ ያዘጋጁ። |
| `vrf_epoch_seed(epoch, seed)` | ለአንድ ትክክለኛ ዘመን የ32 ባይት VRF የዘር እሴት ያዘጋጁ፤ የዘር እሴት ያልተሰጣቸው ዘመኖች እንደሌሉ ይቆያሉ። |
| `public_input(name, value)` | የተቀመጠ የይፋዊ ግብዓት ኤንቨሎፕ ያቅርቡ። |

ለፍልሰት ሙከራ ከ`upgrade_from` በፊት የድሮዎቹን ስካላር እሴቶች ያስገቡ፤ የቀደመውን ሙሉ አርቲፋክትም በሙከራው የምንጭ ዝርዝር ውስጥ ይያዙ። ከዚያም በተተኪው ላይ `kaizen`ን ይጥሩ። የማይጣጣሙ የተከማቹ ንድፎች ውድቅ ይደረጋሉ፤ ያልተሳኩ ፍልሰቶች በመጠባበቅ ላይ ያለውን ሽግግር ይይዛሉ፤ ውጤቶቻቸውንም ይመልሳሉ፤ ስለዚህ ሙከራው የተስተካከለ ድጋሚ ሙከራን ሊፈትሽ ይችላል።

## ዘላቂ ለውጦችና ምርመራዎች {#durable-changes-and-diagnostics}

ኮድ መተካት የተከማቸ ሁኔታን ይጠብቃል። የማሻሻያ ፍተሻው የተወገዱ ወይም ዓይነታቸው የተቀየረ የተከማቹ መስኮችን ውድቅ ያደርጋል። አዲስ የተጨመሩ ካርታዎች ባዶ ሆነው ይጀምራሉ፤ አዲስ የተጨመረ ስካላር ሁኔታ ፍልሰቱ ከመጠናቀቁ በፊት `kaizen`ን እና ትክክለኛ የተጀመረ እሴትን ይፈልጋል። ያልተሳካ ፍልሰት ሽግግሩን ለድጋሚ ሙከራ በመጠባበቅ ላይ ያቆያል። ከማሰማራትዎ በፊት ተተኪውን ከቀደመው ሙሉ አርቲፋክት አንጻር ይፈትሹ፦

```sh
koto build --upgrade-from previous.to counter.ko
```

አቀናባሪው የምርመራ ኮድን ከምንጭ ክልሉ ጋር፣ ማስተካከያ ሲኖርም ከማስተካከያው ጋር ሪፖርት ያደርጋል። ለማብራሪያ `koto explain CODE` ይጠቀሙ። የLSP ምርመራዎች፣ የትዕዛዝ መስመር ፍተሻዎች እና የሙከራ ማጠናቀር አቀናባሪውን ይጋራሉ።

የሩጫ ጊዜ ስህተቶች የተዘጋ የስህተት ዓይነት፣ ኮድ ሃሽ፣ የመግቢያ ነጥብ ማንነት እና የአፈጻጸም ቦታ ይይዛሉ። ተዛማጅ የምንጭ ካርታ የመመሪያ ማካካሻን ወደ ምንጭ ይፈታል። የተካተቱ ውድቀቶች የመነሻውን ኮንትራት ቦታ ይይዛሉ። ስም ያላቸው የመተግበሪያ ውድቅ ማድረጎች ከVM ስህተቶች ለብቻቸው ይቆያሉ።

መደበኛው ማጣቀሻ የተሰካው [የKotodama V1 ቋንቋ ዝርዝር መግለጫ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/kotodama_grammar.md) ነው፤ `koto --help` እና `koto <command> --help` እያንዳንዱን አማራጭ ይዘረዝራሉ። በ[Musubi ጥቅሎች](./musubi.md)፣ በ[ዲተርሚኒዝም እና የዘፈቀደነት መማሪያ](./randomness.md) እና በ[የስማርት ኮንትራት የሕይወት ዑደት](../../blockchain/smart-contracts.md) ይቀጥሉ።
