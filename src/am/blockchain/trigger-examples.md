---
translation_locale: am
translation_source: /blockchain/trigger-examples.md
translation_source_hash: 6f9f1486ea263d24b9f8a6e8b7cc60ac4cc2809de153aa1f6cc6e9dd7d33cc71
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# የክስተት ቀስቅሴ ምሳሌ {#event-trigger-example}

ይህ ምሳሌ የውሂብ ቀስቅሴን እንዴት ማቀድ እንደሚቻል ደረጃ በደረጃ ያሳያል። የውሂብ ቀስቅሴ በመዝገቡ ውስጥ ያለ አካል ሲለወጥ ክዋኔ ያስፈጽማል። በምሳሌው ያሉት የመለያ ID ጎራ አያካትቱም።

አንድ አውታረ መረብ የሚከተሉት እንዳሉት እንውሰድ፦

- በAlice ቁልፍ የሚተዳደር መደበኛ መለያ
- በMad Hatter ቁልፍ የሚተዳደር መደበኛ መለያ
- በ`wonderland.universal` ሥር በ`tea` ስም የሚታይ የንብረት ዓይነት መግለጫ
- እያንዳንዱ መለያ የያዘው የዚያ ንብረት ቀሪ ሒሳብ

ዓላማው የAliceን የሻይ ቀሪ ሒሳብ የሚከታተልና ከማጣሪያው ጋር የሚዛመድ የውሂብ ክስተት ሲወጣ ከMad Hatter መለያ ሻይ የሚያስተላልፍ ቀስቅሴ መመዝገብ ነው።

## 1. መለያዎችንና ንብረቶችን ያዘጋጁ {#_1-prepare-accounts-and-assets}

በመጀመሪያ ተሳታፊ መለያዎቹንና የንብረት ዓይነት መግለጫውን ይመዝግቡ። የመለያ ID የሚገኘው እንደ ቁልፍ ካለ የመለያው ተቆጣጣሪ ነው። ጎራዎች የ`domain.dataspace` ቅርጽ ይጠቀማሉ፦

```text
domain: wonderland.universal
asset definition projection: tea in wonderland.universal
holder accounts: AccountId(controller=alice_key), AccountId(controller=mad_hatter_key)
```

የንብረት ፍቺው አሁንም ካኖኒካል እና ግልጽ ያልሆነ አድራሻ አለው። ከምዝገባ በኋላ ያንን አድራሻ ያከማቹ ወይም ይጠይቁ እና በቀስቅሴው እርምጃ ውስጥ ይጠቀሙበት።

## 2. ለቀስቅሴው ኃላፊነት ያለበትን መለያ ይምረጡ {#_2-choose-the-trigger-authority}

ለቀስቅሴው ኃላፊነት ያለበት መለያ ቀስቅሴው በስሙ የሚሠራበት መለያ ነው። ለውሂብ ቀስቅሴ ይህ መለያ ቀስቅሴው ምን ሊከታተል እንደሚችልም ይወስናል። መለያው ማጣሪያው በስም የሚጠቅሰው የዚያው አካል ባለቤት መሆን አለበት።

የAliceን የሻይ ቀሪ ሒሳብ ለመከታተል ኃላፊነት ያለበት መለያ ከሚከተሉት አንዱ ሊሆን ይችላል፦

- ቀሪ ሒሳቡን የያዘው የAlice መለያ
- የ`tea` መግለጫ ባለቤት የሆነው መለያ

ሌላ ማንኛውም መለያ፣ ለምሳሌ ለቴክኒክ ሥራ ብቻ የተመደበ መለያ፣ ይህን ቀሪ ሒሳብ መከታተል አይችልም። ከዚህ ገደብ ነፃ የሆነው ፓርላማው `CanRegisterGlobalDataTrigger` የሰጠው ለቀስቅሴው ኃላፊነት ያለበት መለያ ብቻ ነው። [የውሂብ ቀስቅሴ ወሰንን](/am/blockchain/triggers.md#data-trigger-scope-and-capacity) ይመልከቱ።

ይህ ምሳሌ የ`tea` መግለጫውን ባለቤት ይጠቀማል። ይህ መለያ የMad Hatterን ሻይ ስለማይዝ ለማስተላለፍ ፈቃድ ያስፈልገዋል። Mad Hatter ለቀስቅሴው ኃላፊነት ላለበት መለያ ለዚያው ቀሪ ሒሳብ የሚያገለግል `CanTransferAsset` ይሰጣል።

## 3. የሚፈጸመውን ፕሮግራም ይግለጹ {#_3-define-the-executable}

የሚፈጸመው ኮድ ክስተቱ ከማጣሪያው ጋር ሲዛመድ ቀስቅሴው የሚያስገባቸው ተከታታይ ትእዛዞች ናቸው። በዚህ ምሳሌ አንድ የማስተላለፍ ትእዛዝ ይዟል፦

```text
Transfer(
  source = AssetId(tea_definition, mad_hatter_account),
  value = Quantity(1),
  destination = alice_account
)
```

የግብይቱን የመጨረሻ ይዘት ለማዘጋጀት የውሂብ ዓይነት የተወሰነላቸውን የSDK መገንቢያዎች ይጠቀሙ። የሚፈጸመውን ይዘት ከመገንባትዎ በፊት መደበኛዎቹን ID በአገባባቸው ይተንትኑ ወይም በንባብ ጥያቄ ያግኙ።

## 4. የክስተት ማጣሪያውን ይግለጹ {#_4-define-the-event-filter}

ከሚፈልጉት የመዝገብ አካል ጋር የተያያዙ ክስተቶችን ብቻ የሚመርጥ የውሂብ ክስተት ማጣሪያ ይጠቀሙ፦

```text
EventFilterBox::Data(
  DataEventFilter for asset changes involving
  AssetId(tea_definition, alice_account)
)
```

ማጣሪያው የሚያስፈልግዎትን ክስተት ብቻ፣ ለምሳሌ ንብረት መጨመርን ወይም መቀነስን፣ እንዲያዛምድ ያድርጉ። ይህ ዝውውር ራሱ የAliceን ቀሪ ሒሳብ ይለውጣል። ማጣሪያው ከዚህ ለውጥ ጋርም ከተዛመደ ቀስቅሴው የጥልቀት ገደቡ ላይ እስኪደርስ ደጋግሞ ይነሳል፣ ግብይቱም በሙሉ አይሳካም። እዚህ ሻይ የሚጨምረው ዝውውር ከማጣሪያው ጋር እንዳይዛመድ ንብረት ሲቀነስ ብቻ እንዲዛመድ ያድርጉ።

ከሁሉም የውሂብ ክስተቶች ጋር ለሚዛመድ ማጣሪያ `CanRegisterGlobalDataTrigger` ያስፈልጋል።

## 5. ቀስቅሴውን ይመዝግቡ {#_5-register-the-trigger}

ቀስቅሴውን ከሚከተሉት ጋር ይመዝግቡ፦

- የማይለወጥ `TriggerId`
- የሚፈጸሙት ተከታታይ ትእዛዞች
- `Repeats::Indefinitely` ወይም `Repeats::Exactly(n)`
- ለቀስቅሴው ኃላፊነት ያለበት መለያ
- የክስተት ማጣሪያው
- እንደ አስፈላጊነቱ ሜታዳታ

የቀስቅሴ ምዝገባ ራሱ መደበኛ ግብይት ነው። ለቀስቅሴው ኃላፊነት ያለበት መለያ ሊፈርምበት ይችላል። ሌላ መለያ ለመፈረም ለዚያ ኃላፊነት ላለበት መለያ የሚያገለግል `CanRegisterTrigger` ያስፈልገዋል።

## የአፈጻጸም ቅደም ተከተል {#execution-order}

የውሂብ ቀስቅሴ የሚሠራው ክስተቱን ባስከተለው ግብይት ውስጥ ነው፦

1. የግብይቱ ትእዛዞች ተፈጽመው የውሂብ ክስተቶችን ያመነጫሉ።
2. እያንዳንዱ ክስተት ከተመዘገቡት የውሂብ ቀስቅሴዎች ጋር መዛመዱ ይፈተሻል።
3. የተዛመደ ቀስቅሴ ወዲያውኑ ይሠራል። ትእዛዞቹ ተጨማሪ ክስተቶችን ሊያመነጩ፣ እነዚያም ሌሎች ቀስቅሴዎችን ሊያስነሱ ይችላሉ። በነባሪ የዚህ ሰንሰለት ጥልቀት እስከ ሦስት ቀስቅሴዎች ሊደርስ ይችላል።
4. ግብይቱና ሁሉም ቀስቅሴዎች አብረው ይሳካሉ ወይም አብረው ይከሽፋሉ። ለMad Hatter ምንም ሻይ ካልቀረው ቀስቅሴው ይከሽፋል፣ የAliceን ቀሪ ሒሳብ የለወጠው ግብይትም አይሳካም።

ቀስቅሴው `Repeats::Exactly(n)` የሚጠቀም ከሆነ Iroha ከመጨረሻው አፈጻጸም በኋላ ያስወግደዋል። ከዚያ በፊት ተጨማሪ የድግግሞሽ ዩኒቶችን ይፍጠሩ ወይም ቀስቅሴውን እንደገና ይመዝግቡ።
