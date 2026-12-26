---
translation_locale: am
translation_source: /blockchain/financial-instruments.md
translation_source_hash: d2f2eaf42c0f53d9fcb6c655a1dc894687359ed08b9b5edbe573a336a98cd2a4
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# የፋይናንስ መሣሪያዎች {#financial-instruments}

Iroha ለተለመዱ የፋይናንስ የሥራ ሂደቶች አብሮገነብ ትእዛዞች አሉት። ሁለት ንብረቶችን በአስተማማኝ ሁኔታ መለዋወጥ፣ ቦንድ ማውጣት፣ ንብረት በመያዣነት አስይዘው ገንዘብ መበደር፣ የደንበኝነት ምዝገባ ክፍያ መጠየቅ ወይም አንድ መለያ ሊልክ የሚችለውን መገደብ ይችላሉ። ደንቦቹን መዝገቡ ራሱ ስለሚያስከብር ለዚህ ስማርት ውል አያስፈልግዎትም።

| የፋይናንስ መሣሪያ | አገልግሎት | በነባሪው አስፈጻሚ ላይ |
| --- | --- | --- |
| [ሒሳብ ማወራረድ](#settlement) | በርካታ ቀሪ ሒሳቦችን አንድ ላይ ያስተላልፋል ወይም አንዱንም አያስተላልፍም | ይገኛል |
| [ቦንዶች](#bonds) | የዕዳ ሰነድ ያወጣል፣ ወለዱንና ዋናውን ገንዘብ ይከፍላል | ይገኛል |
| [የመልሶ ግዥ ስምምነቶች](#repurchase-agreements) | መያዣ ተቀብሎ እስከ ተወሰነ ቀን ድረስ ገንዘብ ያበድራል | ይገኛል |
| [የንብረት ዝውውር መቆጣጠሪያዎች](#asset-transfer-controls) | አንድ መለያ ንብረቱን እንዳይጠቀም ያግዳል ወይም የሚጠቀመውን መጠን ይገድባል | ይገኛል |
| [የችርቻሮ ዕለታዊ ገደቦች](#retail-daily-limits) | አንድ ሰው ከሁሉም መለያዎቹ በድምሩ በቀን ሊያወጣ የሚችለውን መጠን ይገድባል | ይገኛል |
| [የደንበኝነት ምዝገባዎች](#subscriptions) | በመርሐ ግብር መሠረት ከመለያ ክፍያ ይጠይቃል | ይገኛል |
| [የNFT የሽያጭ አቅርቦቶች](#nft-offers) | NFT በተወሰነ ዋጋ ይሸጣል | ውድቅ ይሆናል |
| [የDeFi መዝገቦች](#defi-records) | የንብረት ካዝናዎችን፣ የገበያዎችንና የድርጊት ዕቅዶችን ግቤቶች ያከማቻል | ውድቅ ይሆናል |
| [የግል የምንዛሬ ልውውጥ](#private-swaps) | ሁለት የግል ምንዛሬዎችን በስብስቡ ዋጋ ይለዋወጣል | ማንቃት ያስፈልጋል |

«ውድቅ ይሆናል» ማለት አውታረ መረቡ ትእዛዞቹን የሚቀበል [አስፈጻሚ](/am/blockchain/permissions.md#runtime-validators) መጫን አለበት ማለት ነው። «ማንቃት ያስፈልጋል» ማለት ደግሞ አውታረ መረቡ ባህሪውን በጀነሲስ ብሎክ ላይ መምረጥ ወይም በአስተዳደር ሂደት ማንቃት አለበት ማለት ነው። ገንዘብን ከአንድ ወገን ጋር ለመቆለፍ ወይም ቅድመ ሁኔታ እስኪሟላ ድረስ ቆልፎ ለማቆየት [አብሮገነብ የንብረት ኤስክሮ](/am/blockchain/escrow.md) የሚለውን ይመልከቱ።

## ሒሳብ ማወራረድ {#settlement}

ሒሳብ ሲወራረድ ቀሪ ሒሳቦች በአንድ የማይነጣጠል ደረጃ ይለዋወጣሉ። ዝውውሮቹ ወይ ሁሉም ይሳካሉ ወይም አንዱም አይሳካም። የትኛውም ወገን አስቀድሞ ልኮ በሌላው ወገን እምነት መጣል አያስፈልገውም።

| ትእዛዝ | አገልግሎት |
| --- | --- |
| `DvpIsi` | ክፍያ ሲፈጸም ንብረትን ማስረከብ (DvP)፣ እንደ ቦንድ ያለ አንድ ንብረት በጥሬ ገንዘብ መለወጥ |
| `PvpIsi` | ክፍያን በክፍያ መለዋወጥ (PvP)፣ አንድን ምንዛሬ በሌላ ምንዛሬ መለወጥ |
| `SettleAtomic` | በአንድ ደረጃ እስከ 255 ዝውውሮችንና እስከ 16 [በቅድመ ሁኔታ የሚሠሩ ኤስክሮዎችን](/am/blockchain/escrow.md#conditional-escrow) ማከናወን |

### ፈቃደኝነት {#consent}

ሒሳብ ለማወራረድ የሚፈርመው አንድ መለያ ነው። በDvP ወይም በPvP ይህ መለያ በሒሳብ ማወራረጃ ሂደቱ የመጀመሪያ ክፍል ላይ ላኪው ነው። ክፍያ የሚፈጽም እያንዳንዱ ሌላ መለያ አስቀድሞ በስምምነቱ ዝርዝር ውሎች ላይ መስማማት አለበት። ፈቃደኝነቱን የሚገልጸው የሚከተሉትን በሚጠቅሰው የ`CanExecuteSettlement` ፈቃድ ነው፦

- ሒሳብ ሲወራረድ ገንዘብ ሊቀነስበት የሚችለውን ቀሪ ሒሳብ
- የሒሳብ ማወራረጃውን ID
- የሙሉውን የሒሳብ ማወራረጃ ሃሽ

ማንኛውም መጠን፣ መለያ ወይም ንብረት ከተለወጠ ሃሹም ይለወጣል፣ ፈቃዱም ከእንግዲህ አይዛመድም። የሒሳብ ማወራረጃ ID የባለቤቱን መለያና ማጣቀሻ ይይዛል። በዚያ መታወቂያ ሒሳብ በተሳካ ሁኔታ ማወራረድ የሚቻለው አንድ ጊዜ ብቻ ነው።

### የግዥና ሽያጭ ሒሳብ ማወራረድ {#settle-a-trade}

<FlowScene name="settlement">

1. ገዢውና ሻጩ በውሉ ዝርዝር ላይ ይስማማሉ። ሁለቱም ከዚያው ዝርዝር ተመሳሳይ ሃሽ ያሰላሉ።
2. ገዢው ለዚያ ሃሽ የ`CanExecuteSettlement` ፈቃድ ይሰጣል።
3. ሻጩ የሒሳብ ማወራረጃውን ፈርሞ ያስገባል።
4. ሰነደ ሙዓለ ንዋዩና ጥሬ ገንዘቡ በአንድ ደረጃ ከአንዱ ባለቤት ወደ ሌላው ይተላለፋሉ። የሒሳብ ማወራረጃ ሂደቱ አንዱ ክፍል ካልተሳካ ሁለቱም አይተላለፉም።

</FlowScene>

በዚህ ምሳሌ ሻጩ 10 ዩኒት ሰነደ ሙዓለ ንዋይ አስረክቦ 1,000 ዩኒት ጥሬ ገንዘብ ይቀበላል። ገዢው ፈቃደኝነቱን ይገልጻል፣ ከዚያም ሻጩ ሒሳቡን ያወራርዳል፦

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::settlement::{DvpIsi, SettlementId, SettlementLeg, SettlementPlan},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::permission::settlement::CanExecuteSettlement,
};

fn deliver_versus_payment(
    seller_client: &Client,
    buyer_client: &Client,
    seller: AccountId,
    buyer: AccountId,
    security: AssetDefinitionId,
    cash: AssetDefinitionId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);
    let settlement_id = SettlementId {
        owner: seller.clone(),
        reference: "trade-2026-001".parse()?,
    };
    let trade = DvpIsi::new(
        settlement_id.clone(),
        SettlementLeg::new(security, Quantity::from(10_u64), seller.clone(), buyer.clone()),
        SettlementLeg::new(cash.clone(), Quantity::from(1_000_u64), buyer.clone(), seller.clone()),
        SettlementPlan::default(),
    );

    // The buyer agrees to these exact terms.
    let consent = CanExecuteSettlement {
        debited_asset: AssetId::new(cash, buyer),
        settlement_id,
        intent_hash: trade.intent_hash(),
    };
    buyer_client.submit(
        Grant::account_permission(Permission::from(consent), seller),
        fee.clone(),
    )?;

    // Both legs move in this transaction.
    seller_client.submit(trade, fee)?;
    Ok(())
}
```

በነባሪው ዕቅድ መሠረት በመጀመሪያ የሚፈጸመው ንብረቱን የማስረከብ ክፍል ነው። የሒሳብ ማወራረጃ ሂደቱ ሁልጊዜ የማይነጣጠል ስለሆነ ወይ ሁሉም ክፍሎች ይፈጸማሉ ወይም አንዱም አይፈጸምም። CLI የ`iroha app settlement dvp` እና የ`iroha app settlement pvp` ትእዛዞች አሉት። ደረሰኙን በኋላ ለማንበብ የ`FindSettlementReceiptById` [የንባብ ጥያቄ](/am/reference/queries.md) ይጠቀሙ።

### የFX ክፍያ መስመሮች {#fx-corridors}

የFX ክፍያ መስመር መለያዎች በሰንሰለቱ ላይ ካለ የዋጋ መረጃ ምንጭ በሚገኝ ተመን ሁለት ምንዛሬዎችን እንዲለዋወጡ ያስችላል። ኦፕሬተሩ በ`SetFxCorridorPolicy` ፖሊሲ ይወስናል፣ በ`FundFxCorridorEscrow` ወደ ኤስክሮው ገንዘብ ያስገባል፣ መለያዎችም በ`SettleFxCorridor` ሒሳብ ያወራርዳሉ። ነባሪው አስፈጻሚ እነዚህን ትእዛዞች ይቀበላል፣ ተመኑን ይፋ የሚያደርጉትን የኦራክል ትእዛዞች ግን ውድቅ ያደርጋል። ስለዚህ አውታረ መረቡ የክፍያ መስመሩን ለመጠቀም አስቀድሞ የኦራክል ትእዛዞችን የሚቀበል አስፈጻሚ ሊኖረው ይገባል።

## ቦንዶች {#bonds}

ቦንድ የክፍያ መርሐ ግብር ያለው፣ በቁጥር የሚገለጽ ንብረት ነው። የንብረት ዓይነቱ መግለጫ ሰነደ ሙዓለ ንዋዩን ይወክላል፣ እያንዳንዱ ሙሉ ዩኒትም አንድ የዕዳ ሰነድ ነው። `RegisterBond` የቦንዱን ውሎች ያያይዛል። እነዚህም አውጪው፣ የክፍያ ወኪሉ፣ ክፍያው የሚፈጸምበት ንብረት፣ የእያንዳንዱ ዩኒት ስመ ዋጋ፣ የወለድ ምጣኔ፣ ቦንዱ የሚወጣበት ቀን፣ ዋናው ገንዘብ ሊመለስ የሚገባበት ቀን እንዲሁም እስከ 400 የገንዘብ ፍሰቶች ናቸው።

አውጪው ቦንዱን ለማዘጋጀት የንብረት ዓይነት መግለጫ ይመዘግባል። በመግለጫው ውስጥ ከአስርዮሽ ነጥብ በኋላ የሚኖሩትን አሃዞች ብዛት ዜሮ ያደርጋል፣ ቀሪ ሒሳቦቹም በመላው አውታረ መረብ ደረጃ እንዲያዙ ይወስናል። በስርጭት ላይ የሚውሉትን አዲስ ዩኒቶች በሙሉ በራሱ መለያ ውስጥ ይፈጥራል። ከምዝገባው በኋላ ማንም ተጨማሪ ዩኒቶችን መፍጠር አይችልም።

ለእያንዳንዱ የወለድ ክፍያና በመጨረሻም ዋናውን ገንዘብ ለመመለስ ተመሳሳይ ደረጃዎች ይከተላሉ፦

| ደረጃ | ትእዛዝ | የሚፈጽመው | ጊዜ |
| --- | --- | --- | --- |
| ባለቦንዶችን መመዝገብ | `RecordBondCashflow` | ማንኛውም መለያ | ከምዝገባው ቀን ጀምሮ። እያንዳንዱ ጥሪ እስከ 512 ግቤቶችን ይሸፍናል። ሁኔታው `Recorded` እስኪሆን ድረስ ጥሪውን ይድገሙ። |
| ገንዘቡን ማስገባት | `FundBondCashflow` | የክፍያ ወኪሉ ወይም አውጪው | ከምዝገባ በኋላ። መጠኑ ሊከፈል ከሚገባው ጠቅላላ ድምር ጋር እኩል መሆን አለበት። |
| ለባለቦንድ መክፈል | `ClaimBondCashflow` | ባለቦንዱ ወይም በባለቦንዱ ስም የክፍያ ወኪሉ | ከክፍያው ቀን ጀምሮ። |
| መዝጋት | `CloseBondCashflow` | የክፍያ ወኪሉ | ከክፍያው ቀን ጀምሮ። ክፍያውን ያልጠየቀ ባለቦንድ በኋላም መጠየቅ ይችላል። |

ከምዝገባው ቀን ጀምሮ ባለቦንዶቹ ተመዝግበው እስኪያልቁ ድረስ ዩኒቶችን ማስተላለፍ አይቻልም። በኤስክሮ የተያዙ ዩኒቶች የሚቆጠሩት ኤስክሮውን ለከፈተው መለያ ነው። አውጪው ለያዛቸው ዩኒቶች ምንም ክፍያ አያገኝም። ዋናው ገንዘብ እንዲመለስ ሲጠየቅ የባለቦንዱ ዩኒቶች ከስርጭት ይወጣሉ።

ለልዩ ሁኔታዎች ሌሎች ትእዛዞች ያገለግላሉ፦

- `CallBond` ውሉ የሚፈቅድ ከሆነ አውጪው የመክፈያ ጊዜው ሳይደርስ ዋናውን ገንዘብ እንዲመልስ ያስችለዋል።
- `DeclareBondDefault` የክፍያ ወኪሉ የእፎይታ ጊዜው ካለፈ በኋላ ያልተፈጸመ ክፍያ እንዲመዘግብ ያስችለዋል።
- `ReplaceBondPayingAgent` አውጪው ሌላ የክፍያ ወኪል እንዲመርጥ ያስችለዋል።
- `RetireBondTreasuryUnits` አውጪው በእጁ ያሉትን ዩኒቶች በቋሚነት ከስርጭት እንዲያስወጣ ያስችለዋል።

የቦንዱ ውሎች እንደ ISIN ያሉ መታወቂያዎችንና የሕጋዊ ሰነዱን ሃሽ ሊይዙም ይችላሉ። የቀናት አቆጣጠር ዘዴው በስም ብቻ ይጠቀሳል። መዝገቡ በመርሐ ግብሩ የተወሰኑትን መጠኖች ይከፍላል እንጂ ወለድ አያሰላም።

የቦንዶችን መረጃ በ`FindBondById` እና በ`FindBonds` ወይም በ`GET /v1/bonds`፣ በ`GET /v1/bonds/{bond_id}` እና በ`GET /v1/bonds/{bond_id}/entitlements` በኩል ያንብቡ።

## የመልሶ ግዥ ስምምነቶች {#repurchase-agreements}

በመልሶ ግዥ ስምምነት (ሬፖ) አንድ መለያ ጥሬ ገንዘብ ይበደራል፣ ንብረትም በመያዣነት ያስረክባል። የመክፈያ ጊዜው ሲደርስ ገንዘቡን ከነወለዱ ይመልሳል፣ መያዣውንም መልሶ ያገኛል። መያዣው በአበዳሪው እጅ ወይም በአደራ በሚጠብቀው ሦስተኛ መለያ ዘንድ ሊቆይ ይችላል።

| ትእዛዝ | የሚፈጽመው | ውጤት |
| --- | --- | --- |
| `RepoIsi` | ተበዳሪው (*ሂደቱን የሚያስጀምረው*) | ጥሬ ገንዘቡንና መያዣውን አንድ ላይ ያስተላልፋል፣ ስምምነቱንም ይመዘግባል |
| `RepoMarginCallIsi` | ማንኛውም ተሳታፊ | የመያዣው ዋጋ በቂ መሆን አለመሆኑን ለማወቅ የተደረገውን ፍተሻ ይመዘግባል። ምንም ገንዘብ አያስተላልፍም። |
| `ReverseRepoIsi` | የመክፈያ ጊዜው ከደረሰ ጀምሮ ማንኛውም ተሳታፊ፣ ውሉ ከፈቀደም ከዚያ በፊት ተበዳሪው | ገንዘቡን ከነወለዱ ይከፍላል፣ መያዣውንም ይመልሳል |

ተበዳሪው ሂደቱን ከማስጀመሩ በፊት ሁለት የ`CanExecuteSettlement` ፈቃዶች ያስፈልጉታል። አንዱን ለጥሬ ገንዘቡ ከአበዳሪው፣ ሌላውን ደግሞ መያዣው በኋላ እንዲለቀቅ መያዣውን ከሚይዘው መለያ ያገኛል።

ለወለድ ስሌቱ አንድ ዓመት 360 ቀናት እንዳሉት ተቆጥሮ እስከ መክፈያ ጊዜው ድረስ በተጨባጭ ያለፉት ቀናት ብዛት ይወሰዳል። ውጤቱም ወደ ታች ይጠጋጋል። ከመያዣው ዋጋ ላይ የሚቀነሰው መጠን፣ የመያዣው ብቃት የሚፈተሽበት ድግግሞሽና ጊዜው ሳይደርስ ብድሩን መክፈል የስምምነቱ አካል ናቸው። የስምምነት ID አንድ ጊዜ ብቻ ያገለግላል፣ በስምምነቱ ጊዜ ውስጥም መያዣውን በሌላ መተካት አይቻልም።

የCLI ትእዛዞቹ `iroha app repo initiate`፣ `unwind`፣ `margin`፣ `list` እና `get` ናቸው። መተግበሪያዎች `GET /v1/repo/agreements` ማንበብ ይችላሉ።

## የንብረት ዝውውር መቆጣጠሪያዎች {#asset-transfer-controls}

የንብረት ዓይነት መግለጫው ባለቤት አንድ መለያ ንብረቱን የሚጠቀምበትን መንገድ መገደብ ይችላል፦

| ትእዛዝ | ውጤት | ለሌላ መለያ የሚሰጥ ቶከን |
| --- | --- | --- |
| `SetAssetTransferAvailability` | ወደ መለያው የሚገቡና ከመለያው የሚወጡ ዝውውሮችን ያነቃል ወይም ያሰናክላል | `CanSetAssetTransferAvailability` |
| `SetAssetTransferBlacklist` | ከመለያው የሚወጡ ዝውውሮችን ያግዳል ወይም ይፈቅዳል | የለም |
| `SetAssetTransferControl` | በቀን፣ በሳምንት ወይም በወር ከመለያው የሚወጣውን መጠን ይገድባል | `CanSetAssetTransferDailyLimit`፣ ለዕለታዊ ገደብ ብቻ |
| `SetAssetHoldingLimit` | መለያው ሊይዘው የሚችለውን ከፍተኛ ቀሪ ሒሳብ ይወስናል | `CanSetAssetHoldingLimit` |

`SetAssetTransferControl` የመለያውን ገደቦች በሙሉ ስለሚተካ በላኩ ቁጥር ሙሉውን ዝርዝር ይላኩ። የጊዜ ክልሎቹ በUTC ይሰላሉ። ቀን የሚጀምረው እኩለ ሌሊት ላይ፣ ሳምንት ደግሞ ሰኞ ነው።

`SetAssetTransferAvailability` ከ0 የሚጀምር የክለሳ ቁጥር ይይዛል። ሌላ ለውጥ ቀድሞ ከተደረገ የክለሳ ቁጥሩ ስለሚለያይ ትእዛዙ አይሳካም። ይህ ቅንብር አዲስ ዩኒቶችን በመፍጠርም ሆነ ዩኒቶችን ከስርጭት በማስወጣት ላይ ተጽዕኖ የለውም።

የቶከኖቹን ይዘት ለማወቅ [የፈቃድ ቶከኖችን](/am/reference/permissions.md) ይመልከቱ።

## የችርቻሮ ግብይት ዕለታዊ ገደቦች {#retail-daily-limits}

በአንድ መለያ ላይ የሚጣል ዕለታዊ ገደብ ብዙ መለያዎች ያሉትን ሰው አይገድብም። የችርቻሮ ግብይት ዕለታዊ ገደብ ግን የሚመለከተው ግለሰቡን ነው። በUTC አቆጣጠር ለእያንዳንዱ ቀን የተወሰነውን መጠን ሁሉም መለያዎቹ ይጋራሉ።

1. `ActivateRetailDailyLimitV1` አዲስ የንብረት ዓይነት መግለጫን ከገደቡ፣ ከማንነት ማረጋገጫ ሰጪውና ገንዘብ ከሚያወጣው መለያ ጋር ይመዘግባል። ገደቡ በUTC አቆጣጠር ከማግስቱ ጀምሮ ተፈጻሚ ይሆናል።
2. የማንነት ማረጋገጫ ሰጪው መለያው የአንድ ግለሰብ መሆኑን የሚገልጽ ሰነድ ይፈርማል። `BindRetailIdentityV1` ሰነዱን ይመዘግባል። ይህን ትስስር በኋላ መቀየር አይቻልም።
3. `RetailMonetaryMovementV1` ለመጠባበቂያው አዲስ ዩኒቶችን ይፈጥራል፣ ወደ ችርቻሮ መለያ ገንዘብ ያስገባል፣ ገንዘብ መልሶ ይወስዳል ወይም የመጠባበቂያውን ዩኒቶች ከስርጭት ያስወጣል።

የንብረቱ ቀሪ ሒሳቦች በየውሂብ ቦታው የተገደቡ መሆን አለባቸው። ንብረቱ ከአስርዮሽ ነጥብ በኋላ ሁለት አሃዞችን መጠቀም አለበት። የሚሠራውም በፖሊሲው በተጠቀሰው የግል የውሂብ ቦታ ብቻ ነው።

ንብረቱ የችርቻሮ ግብይት ደንቦችን ሳይጠቀምም ሁሉንም የአንድ ሰው መለያዎች የሚመለከት ፖሊሲ ሊኖረው ይችላል። በ[ትእዛዞች ማጣቀሻ](/am/reference/instructions.md#assets) ውስጥ `SetAssetUidPolicyV1`ን ይመልከቱ።

## የደንበኝነት ምዝገባዎች {#subscriptions}

በደንበኝነት ምዝገባ መሠረት በተወሰኑ ጊዜያት ከደንበኛው ክፍያ ይሰበሰባል። ምዝገባው የሚዋቀረው ከተለመዱ የመዝገብ አካላት ነው፦

- *ዕቅድ* በንብረት ዓይነት መግለጫ ውስጥ በ`subscription_plan` ቁልፍ ሥር የሚቀመጥ ሜታዳታ ነው።
- *የደንበኝነት ምዝገባ* በይዘቱ ውስጥ የ`subscription` ቁልፍ ያለው NFT ነው።
- [የጊዜ ቀስቅሴ](/am/blockchain/triggers.md#time-triggers) የክፍያ ሒሳቡን ያስኬዳል፣ ውጤቱንም በ`subscription_invoice` ቁልፍ ሥር ይጽፋል።

ይህ ዕቅድ በየወሩ መጀመሪያ 120 ዩኒቶችን ያስከፍላል፦

```json
{
  "provider": "<provider-account-id>",
  "billing": {
    "cadence": {
      "kind": "monthly_calendar",
      "detail": { "anchor_day": 1, "anchor_time_ms": 0 }
    },
    "bill_for": { "period": "next_period", "value": null },
    "retry_backoff_ms": 86400000,
    "max_failures": 3,
    "grace_ms": 604800000
  },
  "pricing": {
    "kind": "fixed",
    "detail": { "amount": "120", "asset_definition": "<asset-definition-base58>" }
  }
}
```

የክፍያ ድግግሞሹ `fixed_period` ሊሆንም ይችላል። ዋጋው በአጠቃቀም መጠን የሚወሰን ከሆነ `pricing.kind`ን `usage` ያድርጉና `unit_price`፣ `unit_key` እና `asset_definition` ይግለጹ። ከዚያ አቅራቢው በዚያ ጊዜ ውስጥ ያለውን አጠቃቀም ይመዘግባል።

የደንበኝነት ምዝገባ ሁኔታ `active`፣ `paused`፣ `past_due`፣ `canceled` ወይም `suspended` ይሆናል። ክፍያ መሰብሰብ ካልተሳካ Iroha ለ`retry_backoff_ms` ያህል ጠብቆ እንደገና ይሞክራል። ያልተሳኩ ሙከራዎች ብዛት `max_failures` ሲደርስ የደንበኝነት ምዝገባውን ያግዳል።

መተግበሪያዎች እነዚህን የTorii መስመሮች ይጠቀማሉ፦

| መስመር | ዓላማ |
| --- | --- |
| `/v1/subscriptions/plans` | ዕቅድ መፍጠር ወይም ዕቅዶችን መዘርዘር |
| `/v1/subscriptions` | የደንበኝነት ምዝገባ መፍጠር ወይም ምዝገባዎችን መዘርዘር |
| `/v1/subscriptions/{subscription_id}` | አንድ የደንበኝነት ምዝገባ ማንበብ |
| `/v1/subscriptions/{subscription_id}/pause`, `/resume`, `/cancel`, `/keep`, `/usage`, `/charge-now` | የደንበኝነት ምዝገባ መቀየር ወይም ክፍያ ማስላት |

`POST` ያልተፈረመ ግብይት ይመልሳል። በደንበኛው በኩል ይፈርሙበትና ያስገቡት። Torii የግል ቁልፍ ፈጽሞ አይቀበልም። የCLI ትእዛዞች በ`iroha app subscriptions` ሥር ይገኛሉ።

## የNFT የሽያጭ አቅርቦቶች {#nft-offers}

በNFT የሽያጭ አቅርቦት አንድ [NFT](/am/blockchain/nfts.md) በተወሰነ ዋጋ ይሸጣል። ነባሪው አስፈጻሚ እነዚህን ትእዛዞች ውድቅ ያደርጋል።

| ትእዛዝ | የሚፈጽመው | ውጤት |
| --- | --- | --- |
| `OfferNftV1` | የNFT ባለቤት | NFT-ውን በአደራ እንዲጠብቀው ለፕሮቶኮሉ ያስተላልፋል። ዋጋውን፣ የአቅርቦቱ ጊዜ የሚያበቃበትን ከፍታና ካለም አቅርቦቱ የተያዘለትን ገዢ ይፋ ያደርጋል። |
| `BuyNftV1` | ገዢ | ዋጋውን ከፍሎ NFT-ውን በአንድ እርምጃ ይቀበላል። ውሎቹ ከአቅርቦቱ ጋር በትክክል መዛመድ አለባቸው። |
| `CancelNftOfferV1` | ሻጩ፣ ወይም የአቅርቦቱ ጊዜ ካበቃ በኋላ ማንኛውም ሰው | NFT-ውን ለሻጩ ይመልሳል። |

ለሽያጭ ቀርቦ እያለ የNFT ይዘት ሊቀየር አይችልም። Iroha የጨረታ ትእዛዝ የለውም። `GET /v1/nft-offers/capabilities` የሚመልሰው `qualified: false` ነው። ይህም በዚህ ልቀት ባህሪው ለተጨባጭ ሥራ ዝግጁ እንደሆነ አለመቆጠሩን ያሳያል።

## የDeFi መዝገቦች {#defi-records}

`DeFiInstructionBox` የብድር ካዝናዎችን፣ በዋስትና ብድር የሚገበያዩባቸውን ገበያዎች፣ የግብይት ፍላጎት መግለጫዎችንና መሰል ምርቶችን የሚመለከቱ መዝገቦችን በመለያ ሜታዳታ ውስጥ ያከማቻል። መዝገቦቹ ንብረት አያስተላልፉም፣ አይቆልፉም፣ አዲስ ዩኒቶችንም አይፈጥሩም። ነባሪው አስፈጻሚ ትእዛዙን ውድቅ ያደርጋል። Iroha አብሮት የሚመጣ ለሕዝብ ክፍት የሆነ የልውውጥ ስብስብ የለውም። እንዲህ ያለ ስብስብ ለመገንባት [ስማርት ውል](/am/blockchain/smart-contracts.md) ይጻፉ።

## የግል የምንዛሬ ልውውጥ {#private-swaps}

ሁለት ምንዛሬዎች እያንዳንዳቸው በአውጪያቸው የግል የውሂብ ቦታ ውስጥ መቆየት ሲኖርባቸው በግል የምንዛሬ ልውውጥ ይለዋወጣሉ። የስብስቡ ባለቤት ሁለቱንም ምንዛሬዎች ያቀርባል፣ ዋጋውንም ይወስናል። ከፋዩ በአንዱ የውሂብ ቦታ ይከፍላል፣ ተቀባዩ ደግሞ በሁለተኛው ቦታ ሌላውን ምንዛሬ ይቀበላል። ታዛቢዎች ለልውውጡ በስም የተጠቀሰው ስብስብ ጥቅም ላይ መዋሉንና ልውውጡ ያለፈባቸውን የዋጋ ደረጃዎች ያያሉ። የተለዋወጡትን መጠኖችም ሆነ የስብስቡን መጠባበቂያ ገንዘብ ግን አያዩም።

በነባሪ ይህ ባህሪ የተሰናከለ ነው። አዲስ አውታረ መረብ በጀነሲስ ብሎኩ ውስጥ ሊመርጠው ይችላል። ሥራ ላይ ያለ አውታረ መረብ ደግሞ በአስተዳደር ሂደት ሊያነቃው ይችላል። [የግል የምንዛሬ ልውውጥ ዝርዝር መግለጫን](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/private_swap.md) ይመልከቱ።

## ተዛማጅ ሰነዶች {#related-docs}

- [ንብረቶች](/am/blockchain/assets.md)
- [አብሮገነብ የንብረት ኤስክሮ](/am/blockchain/escrow.md)
- [የትእዛዞች ማጣቀሻ](/am/reference/instructions.md#financial-instruments)
- [የንባብ ጥያቄዎች ማጣቀሻ](/am/reference/queries.md)
- [የፈቃድ ቶከኖች](/am/reference/permissions.md)
