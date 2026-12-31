---
translation_locale: am
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra
---

# አብሮገነብ የንብረት ኤስክሮ {#native-asset-escrow}

አብሮገነብ ኤስክሮ በቁጥር የሚገለጹ ንብረቶችን በአደራ ለመጠበቅ መዝገቡ የሚያስተዳድረው ዘዴ ነው። ንብረቶችን መተግበሪያው ወደሚይዘው መለያ ልኮ መለያውን ለመጠበቅ በመተግበሪያው ኮድ ላይ ከመተማመን ይልቅ የኤስክሮ ISI ንብረቱን ወደ ፕሮቶኮሉ የአደራ መለያ ያስተላልፋሉ። ለተመሳሳይ ግብዓት ሁልጊዜ ተመሳሳይ መለያ ይመነጫል። የኤስክሮው የሕይወት ዑደትም በመዝገቡ ወቅታዊ ሁኔታ ውስጥ ይመዘገባል።

በገበያ መድረክ ላይ ሒሳብ ለማወራረድ፣ እንደ Aitai ከሰንሰለቱ ውጭ የሚፈጸሙ ክፍያዎችን ለማስተባበር፣ የተወሰነ የሥራ ደረጃ እስኪጠናቀቅ ገንዘብ ለመቆለፍና የተሰየሙ መለያዎች ቅድመ ሁኔታዎቹ መሟላታቸውን ሲመሰክሩ ለሚፈጸሙ ክፍያዎች አብሮገነቡን ኤስክሮ ይጠቀሙ። እያንዳንዱ ግቤት የመዝገቡ ይፋዊ ሁኔታ አካል ነው።

## ጽንሰ ሐሳቦች {#concepts}

| ጽንሰ ሐሳብ | መግለጫ |
| --- | --- |
| `EscrowId` | ጠሪው የሚመርጠው፣ ሃሽ የሚይዝ መታወቂያ። በአውታረ መረቡ ላይ ካሉ ሁሉም ኤስክሮዎችና መቆለፊያዎች መታወቂያዎች የተለየ መሆን አለበት። |
| `AssetEscrowRecord` | የአንድ ኤስክሮ ወይም መቆለፊያ መዝገብ ግቤት። ዓይነቱ `Marketplace`፣ `Lock` ወይም `Conditional` ነው። |
| የአደራ መለያ | ከአውታረ መረቡ ID፣ ከኤስክሮው ID እና ከንብረት ዓይነት መግለጫው የሚመነጭ የፕሮቶኮል መለያ። ለተመሳሳይ ግብዓቶች ሁልጊዜ ተመሳሳይ መለያ ይገኛል። ቁልፉን የሚይዝ ማንም የለም። |
| የማስረጃ ሃሾች | የማስረጃ ሃሾች የክፍያ መጠየቂያዎችን፣ ፍርዶችን፣ መልእክቶችን፣ የማከማቻ ገላጭ ፋይሎችን ወይም ሌሎች ከሰንሰለቱ ውጭ ያሉ ማስረጃዎችን ለይተው ሊያመለክቱ ይችላሉ። የማስረጃው ይዘት ራሱ በኤስክሮው የመዝገብ ግቤት ውስጥ አይቀመጥም። |

የመዝገብ ግቤቶቹ ሻጩን፣ የንብረት ዓይነት መግለጫውን፣ ጠቅላላ መጠኑን፣ የአደራ መለያውን፣ ሂደቱ የደረሰበትን ደረጃ፣ የአሠራር ዓይነቱን፣ ቀሪውን መጠን፣ የማስረጃ ሃሾችን፣ ቅድመ ሁኔታዎችንና የጊዜ ማኅተሞችን ይይዛሉ። በአማራጭነትም ገዢውን፣ ገንዘቡ እንዲለቀቅ የሚፈቅደውን መለያ፣ የማብቂያ ጊዜ ማኅተምና የመፍትሔውን ዝርዝር ሊይዙ ይችላሉ።

በኤስክሮ የሚያዙ የንብረት መጠኖች ከዜሮ በላይ በሆኑ ቁጥሮች መገለጽና በንብረት ዓይነቱ መግለጫ ከተወሰኑት የቁጥር መስፈርቶች ጋር መጣጣም አለባቸው። ኤስክሮው ወይም መቆለፊያው በሥራ ላይ እያለ በአጠቃላይ የንብረት ዝውውር ትእዛዞች ከአደራ መለያው ገንዘብ ማውጣት አይቻልም። ከመለያው ማውጣት የሚቻለው ከታች በተገለጹት የኤስክሮ ISI ነው። በሥራ ላይ ያለ ኤስክሮ የሚጠቀምበትን የንብረት ዓይነት መግለጫ ከምዝገባ መሰረዝ አይቻልም።

## የገበያ ቦታ ኤስክሮ {#marketplace-escrow}

የገበያ መድረክ ኤስክሮ በሰንሰለቱ ላይ ንብረት የመልቀቅ ክዋኔን ከሰንሰለቱ ውጭ ከሚከናወን የክፍያ ወይም የርክክብ ሂደት ጋር ያስተባብራል።

```mermaid
stateDiagram-v2
    [*] --> Open: OpenAssetEscrow
    Open --> Accepted: AcceptAssetEscrow
    Open --> Cancelled: CancelAssetEscrow
    Accepted --> PaymentSent: MarkEscrowPaymentSent
    Accepted --> Cancelled: CancelAssetEscrow
    Accepted --> Disputed: OpenEscrowDispute
    PaymentSent --> Released: ReleaseAssetEscrow
    PaymentSent --> Disputed: OpenEscrowDispute
    Disputed --> Resolved: ResolveEscrowDispute
```

| ISI | የሚያስገባው ወገን | ውጤት |
| --- | --- | --- |
| `OpenAssetEscrow` | ሻጭ | በቁጥር የሚገለጸውን የሻጩን ንብረት በፕሮቶኮሉ የአደራ መለያ ውስጥ ይቆልፋል፣ ሁኔታው `Open` የሆነ የገበያ መድረክ ግቤትም ይፈጥራል። |
| `AcceptAssetEscrow` | ገዢ | ገዢውን ይመዘግባል፣ ሁኔታውንም ከ`Open` ወደ `Accepted` ይቀይራል። ሻጩ የራሱን ኤስክሮ መቀበል አይችልም። |
| `MarkEscrowPaymentSent` | ሐሳቡን የተቀበለው ገዢ | ገዢው ከሰንሰለቱ ውጭ ክፍያውን ከላከ በኋላ ሁኔታውን ከ`Accepted` ወደ `PaymentSent` ይቀይራል። |
| `ReleaseAssetEscrow` | ሻጭ | ሁኔታውን ከ`PaymentSent` ወደ `Released` ይቀይራል፣ በኤስክሮ የተያዘውንም ሙሉ መጠን ለገዢው ያስተላልፋል። |
| `CancelAssetEscrow` | ሻጭ | ክፍያው መላኩ ከመመዝገቡ በፊት ሁኔታውን ከ`Open` ወይም ከ`Accepted` ወደ `Cancelled` ይቀይራል፣ ገንዘቡንም ለሻጩ ይመልሳል። |
| `OpenEscrowDispute` | ሻጭ ወይም ተቀባይነት ያገኘው ገዢ | ሁኔታውን ከ`Accepted` ወይም ከ`PaymentSent` ወደ `Disputed` ይቀይራል፣ የማስረጃ ሃሾችንም ይጨምራል። |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` ያለው መለያ | ሁኔታውን ከ`Disputed` ወደ `Resolved` ይቀይራል፣ ገንዘቡንም ለገዢውና ለሻጩ ያከፋፍላል። |

ክርክሩ ሲፈታ ለእያንዳንዱ ወገን የሚመደበው መጠን ከዜሮ ማነስ የለበትም፣ `buyer_amount + seller_amount` ደግሞ በኤስክሮ ከተያዘው መጠን ጋር እኩል መሆን አለበት። የአንዱ ክፍል ድርሻ ዜሮ ሊሆን ይችላል፣ የድርሻዎቹ ድምር ግን የተቆለፈውን ቀሪ ሒሳብ በሙሉ መሸፈን አለበት።

### የRust ምሳሌ {#rust-example}

ይህ ምሳሌ የሻጩና የገዢው መለያዎች አስቀድመው እንደተፈጠሩ፣ የንብረት ዓይነቱ መግለጫ በቁጥር እንደሚገለጽ ሆኖ እንደተመዘገበና ሻጩ በቂ ቀሪ ሒሳብ እንዳለው ይገምታል። እያንዳንዱ መለያ የራሱን የግብይት አገልግሎት ክፍያ ይከፍላል። `submit` የሚመለሰው ግብይቱ የመጨረሻ ውሳኔ ካገኘ በኋላ ነው።

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

ውጤቱን ለማንበብ [የንባብ ጥያቄዎችና ክስተቶች](#queries-and-events) የሚለውን ይመልከቱ።

## አጠቃላይ የንብረት መቆለፊያዎች {#generic-asset-locks}

የንብረት መቆለፊያዎች ያንኑ የአደራ መዝገብ ግቤት ዓይነት ይጠቀማሉ፣ ሆኖም በገዢና በሻጭ መካከል የሚቀርቡ የግብይት አቅርቦቶች አይደሉም። ለተቀባይ መለያ ገንዘብ ይቆልፋሉ። እንደ አማራጭም ገንዘቡን ለማውጣት የመልቀቅ ሥልጣን ያለው የተለየ መለያ እንዲያስፈልግ ሊደረግ ይችላል።

| ISI | የሚያስገባው ወገን | ውጤት |
| --- | --- | --- |
| `OpenAssetLock` | ምንጭ መለያ | ከዜሮ የሚበልጥ መጠን ይቆልፋል፣ ተቀባዩን መለያ በግቤቱ ውስጥ እንደ ገዢ ይመዘግባል፣ ሁኔታውንም `Locked` ያደርጋል። |
| `DrawdownAssetLock` | ገንዘቡን የመልቀቅ ሥልጣን ያለው መለያ፣ ካልተመደበ ደግሞ ተቀባዩ መለያ | በአደራ ከቀረው ገንዘብ ከፊሉን ወይም ሙሉውን ለተቀባዩ ያስተላልፋል። |
| `CancelAssetLock` | መቆለፊያውን የፈጠረው መለያ | በሥራ ላይ ያለውን መቆለፊያ ይሰርዛል፣ ቀሪውንም መጠን ለዚያው መለያ ይመልሳል። |
| `ExpireAssetLock` | ጊዜው ካለፈ በኋላ ለግብይት ኃላፊነት ያለበት ማንኛውም መለያ | የብሎኩ ሰዓት `expires_at_ms` ላይ ሲደርስ የመቆለፊያውን ጊዜ ያበቃል፣ ቀሪውንም መጠን መቆለፊያውን ለፈጠረው መለያ ይመልሳል። `expires_at_ms` የሌለው መቆለፊያ ጊዜው ሊያበቃ አይችልም። |

`DrawdownAssetLock` እና `CancelAssetLock` ሁለቱም ፈራሚው እንደሚቀር የጠበቀውን መጠን ይይዛሉ። ሌላ ግብይት ቀድሞ መቆለፊያውን ከቀየረ መጠኖቹ ይለያያሉ፣ ትእዛዙም አይሳካም። ስለዚህ እንደገና ቢሞክሩም ክፍያው ሁለት ጊዜ ሊፈጸም አይችልም።

ቀሪ ገንዘብ እስካለ ድረስ `DrawdownAssetLock` የግቤቱን ሁኔታ በ`Locked` ያቆያል። ቀሪው መጠን ዜሮ ሲደርስ ሁኔታው `DrawnDown` ይሆናል፣ ግቤቱም ይዘጋል።

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

የጊዜ ገደብ ያለው መቆለፊያ ሲፈጥሩ `Some(expires_at_ms)` ያስተላልፉ። ያ ጊዜ ካለፈ በኋላ ማንኛውም መለያ `ExpireAssetLock::new(lock_id)` ማስገባት ይችላል።

## በቅድመ ሁኔታ የሚሠራ ኤስክሮ {#conditional-escrow}

በቅድመ ሁኔታ የሚሠራ ኤስክሮ መስካሪ ተብለው የተሰየሙ መለያዎች የተዘረዘሩትን ቅድመ ሁኔታዎች መሟላት እስኪያረጋግጡ ድረስ ገንዘቡን ይቆልፋል። ማንኛውም ወገን ገንዘቡን በእጅ መልቀቅ አያስፈልገውም። የመጨረሻው ተዛማጅ ምስክርነት ሲሰጥ ሙሉው ገንዘብ ለተጠቃሚው ይከፈላል።

| ISI | የሚያስገባው ወገን | ውጤት |
| --- | --- | --- |
| `OpenConditionalEscrow` | ገንዘቡ የሚወጣበት መለያ | ከዜሮ በላይ የሆነ መጠን ይቆልፋል፣ ተጠቃሚውን፣ ቅድመ ሁኔታዎቹንና የማብቂያ ጊዜውን ይመዘግባል። ሁኔታው `Locked` ነው። |
| `AttestEscrowCondition` | በቅድመ ሁኔታው የተሰየመው መስካሪ | ለቀጣዩ ቅድመ ሁኔታ እሴት ይመዘግባል። የመጨረሻው ቅድመ ሁኔታ ሲሟላ ሙሉው ገንዘብ ለተጠቃሚው ይለቀቃል፣ ሁኔታውም `Released` ይሆናል። |
| `ExpireConditionalEscrow` | ጊዜው ካለፈ በኋላ ለግብይት ኃላፊነት ያለበት ማንኛውም መለያ | ሙሉውን ገንዘብ ኤስክሮውን ለከፈተው መለያ ይመልሳል፣ ሁኔታውንም `Expired` ያደርጋል። |

<FlowScene name="conditionalEscrow">

1. ኤስክሮውን የሚከፍተው መለያ ገንዘቡን ማንም ሊፈርምለት በማይችል የአደራ መለያ ውስጥ ይቆልፋል።
2. እያንዳንዱ መስካሪ በተራው የራሱን ቅድመ ሁኔታ መሟላት ያረጋግጣል።
3. የመጨረሻው ማረጋገጫ ሲሰጥ ሙሉው ገንዘብ ለተጠቃሚው ይከፈላል።
4. ከዚያ በፊት የጊዜ ገደቡ ካለፈ ማንኛውም ሰው ገንዘቡ ኤስክሮውን ለከፈተው መለያ እንዲመለስ ሂደቱን ሊያስጀምር ይችላል።

</FlowScene>

ሁለት ዓይነት ቅድመ ሁኔታዎች አሉ፦

- `Oracle` አንድ መስካሪ፣ የቅደም ተከተል ቁጥርና የፍተሻ ዘዴ ይጠቅሳል። ፍተሻው የእውነት ወይም ሐሰት፣ የጽሑፍ ወይም የመጠን እሴትን የሚያነጻጽረው `Equals` ወይም እስከተወሰነው ገደብ ያለ መጠን የሚቀበለው `QuantityAtMost` ነው።
- `Within` ኤስክሮውን ከከፈተው ብሎክ ጀምሮ የሚቆጠር የጊዜ ክልል ይወስናል። አንድ ኤስክሮ ቢበዛ አንድ እንዲህ ያለ ቅድመ ሁኔታ ሊይዝ ይችላል።

የሚከተሉት ደንቦች ይሠራሉ፦

- አንድ ኤስክሮ የተለያዩ ID ያሏቸው ከ1 እስከ 64 ቅድመ ሁኔታዎች አሉት። ቢያንስ አንዱ `Oracle` ነው። እስከ 64 የማስረጃ ሃሾችን ሊይዝ ይችላል።
- የቅደም ተከተል ቁጥሮች ከ1 ይጀምራሉ፣ በመካከላቸውም የሚዘለል ቁጥር የለም። መስካሪዎቹ ይህንኑ ቅደም ተከተል ጠብቀው ምስክርነታቸውን መስጠት አለባቸው።
- በምስክርነቱ የቀረበው እሴት ፍተሻውን ካላለፈ ምስክርነቱ ውድቅ ይሆናል፣ ምንም ለውጥም አያመጣም።
- የጊዜ ገደቡ በ`expires_at_ms` ከተጠቀሰው ጊዜና ከ`Within` የጊዜ ክልል ማብቂያ ቀድሞ የሚደርሰው ነው። ከዚያ በኋላ የሚቀርብ ምስክርነት ውድቅ ይሆናል።
- ኤስክሮውን የከፈተው መለያ ሊሰርዘውም ሆነ ሊለውጠው አይችልም።

በዚህ ምሳሌ መጋዘኑ ዕቃው መድረሱን ያረጋግጣል። ከዚያም ተቆጣጣሪው የሙቀት መጠኑ ከ8 ዲግሪ እንደማይበልጥ ሪፖርት ያደርጋል፦

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

በቅድመ ሁኔታ የሚሠራ ኤስክሮ የማይነጣጠል የሒሳብ ማወራረጃ ሂደት አንዱ ክፍል ሊሆንም ይችላል። [የፋይናንስ መሣሪያዎች](/am/blockchain/financial-instruments.md#settlement) የሚለውን ይመልከቱ።

## በውል የሚተዳደሩ መቆለፊያዎች {#contract-controlled-locks}

ስማርት ውል እሱ ብቻ ሊቆጣጠረው የሚችል መቆለፊያ ሊይዝ ይችላል። ከፋዩ በውል ጥሪው ላይ ይፈርማል፣ ውሉም በዚያው ግብይት ውስጥ መቆለፊያውን ይፈጥራል። ከዚያ በኋላ ከፋዩም ሆነ ተቀባዩ በቀጥታ ከመቆለፊያው ገንዘብ ማውጣት፣ መቆለፊያውን መሰረዝ ወይም ጊዜውን ማብቃት አይችሉም። ማንኛውም ለውጥ መደረግ ያለበት በዚያው በተሰማራው ውል በኩል ነው።

የKotodama ውሎች የሚከተሉትን ተግባራት ይጠቀማሉ፦

| ተግባር | ውጤት |
| --- | --- |
| `ledger::asset_lock::open` | ውሉ በሚመርጠው ቁልፍ የተወሰነ መጠን ይቆልፋል። |
| `ledger::asset_lock::drawdown` | ቀሪውን ገንዘብ በከፊል ወይም በሙሉ ለተቀባዩ ይከፍላል። |
| `ledger::asset_lock::cancel` | ቀሪውን ገንዘብ ለከፋዩ ይመልሳል። |
| `ledger::asset_lock::expire` | `expires_at_ms` ካለፈ በኋላ ቀሪውን ገንዘብ ይመልሳል። |

`release_until_ms` ውሉ ክፍያ ሊፈጽም የሚችልበትን የመጨረሻ ጊዜ ይወስናል። `cancel_not_before_ms` ደግሞ ውሉ መቆለፊያውን መሰረዝ የሚችልበትን የመጀመሪያ ጊዜ ይወስናል። ሁለቱም መቆለፊያው ሲፈጠር ይወሰናሉ፣ ከዚያም አይለወጡም። አንድ መለያ እንደ `OpenControlledAssetLockV1` ያሉትን ተዛማጅ ISI ከውል ጥሪ ውጭ ካስገባቸው ውድቅ ይሆናሉ።

## ክርክሮች {#disputes}

የገበያ መድረክ ኤስክሮ ሁኔታው `Accepted` ወይም `PaymentSent` ሲሆን ወደ ክርክር ሊገባ ይችላል። ክርክሩን ሊከፍቱ የሚችሉት የተመዘገቡት ሻጭ ወይም ገዢ ብቻ ናቸው። ክርክሩን ለመፍታት `CanResolveEscrowDispute` ያስፈልጋል። ይህ ፈቃድ ክርክሩን ለሚፈታው መለያ በቀጥታ ሊሰጥ ወይም በሚና በኩል ሊተላለፍለት ይችላል።

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;
use iroha_executor_data_model::permission::escrow::CanResolveEscrowDispute;

fn resolve_disputed_escrow(
    admin_client: &Client,
    buyer_client: &Client,
    court_client: &Client,
    court: AccountId,
    escrow_id: EscrowId,
) -> eyre::Result<()> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## የSDK አጠቃቀም {#sdk-usage}

SDK የአብሮገነቡን ኤስክሮ የተለያዩ ክፍሎች ይደግፋሉ። Rust የእያንዳንዱ ውሂብ ዓይነት የተገለጸበት ሙሉ የውሂብ ሞዴል አለው።

| SDK | የሚጠቀሙበት መገናኛ | ወሰን |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | ሁሉም የኤስክሮና የመቆለፊያ ትእዛዞች፣ የንባብ ጥያቄዎችና ክስተቶች። |
| [Python](#python-asset-locks) | የ`TransactionDraft` ዘዴዎችና የደንበኛው `*_and_wait` አጋዥ ተግባራት | አጠቃላይ የንብረት መቆለፊያዎች፣ በቅድመ ሁኔታ የሚሠራ ኤስክሮና ግቤቶችን የማንበቢያ ጥያቄዎች። |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | የ`build*Instruction` ተግባራትና በ`@iroha/iroha-js/kotodama-compiler` ውስጥ ያለው `compileKotodamaProgram` | በቅድመ ሁኔታ የሚሠራ ኤስክሮ፣ የንብረት መቆለፊያ መሰረዝና በKotodama ውሎች ውስጥ የሚደረጉ የኤስክሮ ጥሪዎች። |
| [Kotlin / JVM](#kotlin-and-jvm) | በ`org.hyperledger.iroha.sdk.core.model.instructions` ውስጥ ያሉ የ`InstructionTemplate` ክላሶች | የገበያ መድረክ ኤስክሮ። |
| [Swift / iOS](#swift-and-ios) | የ`NativeEscrowInstructionBuilders` እና የ`IrohaSDK.build*Escrow*` አጋዥ ተግባራት | የገበያ መድረክ ኤስክሮና የንብረት መቆለፊያ መሰረዝ። |

ከታች ያሉት ምሳሌዎች ትእዛዞችን በመገንባት ላይ ያተኩራሉ። ወደ መለያ ገንዘብ ማስገባት፣ ፊርማዎችን ማስተዳደርና ግብይቶችን ማስገባት ለእያንዳንዱ SDK የተለመደውን ሂደት ይከተላሉ።

### Rust SDK {#rust-sdk}

ሁሉንም የአብሮገነቡን ኤስክሮ ባህሪያት መጠቀም ሲፈልጉ ወይም ለንባብ ጥያቄዎችና ለክስተቶች ድጋፍ ሲያስፈልግዎ የRust SDK ይጠቀሙ። ከላይ ያሉት ምሳሌዎች `iroha::data_model::isi::escrow` በመጠቀም በገበያ መድረክ ላይ ገንዘብ እንዴት እንደሚለቅቁ፣ ከአጠቃላይ መቆለፊያ ገንዘብ እንዴት እንደሚያወጡ፣ ቅድመ ሁኔታ ሲሟላ ገንዘብ እንዴት እንደሚለቀቅና ክርክርን እንዴት እንደሚፈቱ ያሳያሉ።

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

`FindAssetEscrowById` የ`CanReadAllLedgerData` ፈቃድ ይጠይቃል። ይህ ፈቃድ የሌለው ሻጭ ወይም ገዢ የራሱን ግቤቶች ለማንበብ `FindAssetEscrowsBySeller` ወይም `FindAssetEscrowsByBuyer` መጠቀም ይችላል።

### የንብረት መቆለፊያዎች በPython {#python-asset-locks}

የPython SDK ለአጠቃላይ የንብረት መቆለፊያዎች የተዘጋጁ አጋዥ ተግባራትን በቀጥታ ያቀርባል። እያንዳንዱ የሥራ ደረጃ ሲጠናቀቅ ክፍያ ለመፈጸም፣ ገንዘቡ እንዲለቀቅ የሚፈቅደው መለያ ገንዘብ እንዲያወጣ፣ መቆለፊያውን የፈጠረው መለያ እንዲሰርዘውና ጊዜው ሲያበቃ ገንዘቡ እንዲመለስ ይጠቀሙባቸው። የደንበኛው ውቅር አውታረ መረቡን ይመርጣል፣ `fee_payment` ደግሞ የአገልግሎት ክፍያውን ማን እንደሚከፍል ይወስናል።

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

ሁለት ወገኖች ብቻ ላሉት መቆለፊያ `release_authority` አያስገቡ። በዚህ ጊዜ የተቀባዩ መለያ `drawdown_asset_lock` ማስገባት ይችላል። ገንዘብ ሲያወጡ `expected_remaining_amount` ካላስገቡ ደንበኛው መጀመሪያ የመዝገብ ግቤቱን አንብቦ ወቅታዊ እሴቱን ይጠቀማል። ለ`cancel_asset_lock_and_wait` ግን ይህን ነጋሪ እሴት ሁልጊዜ ማስገባት ያስፈልጋል።

በቅድመ ሁኔታ ለሚሠራ ኤስክሮ `open_conditional_escrow_and_wait`፣ `attest_escrow_condition_and_wait` እና `expire_conditional_escrow_and_wait` ይጠቀሙ። ቅድመ ሁኔታዎቹን በ`iroha_python.settlement` ውስጥ ባሉት `OracleCondition` እና `DeadlineCondition` ይገንቡ።

### Kotodama በJavaScript እና TypeScript {#javascript-and-typescript-kotodama}

የJavaScript SDK በቅድመ ሁኔታ ለሚሠራ ኤስክሮ ትእዛዞችን በቀጥታ ይገነባል፦

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` የጊዜ ገደቡ ካለፈ በኋላ ገንዘቡን የሚመልሰውን ትእዛዝ ይገነባል፣ `buildCancelAssetLockInstruction` ደግሞ አጠቃላይ የንብረት መቆለፊያን ይሰርዛል።

ለገበያ መድረክ ኤስክሮ `ledger::escrow` የሚጠራ የKotodama ውል በኮምፓይለር ያቀናብሩ፦

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

ሌሎቹ ተግባራት `ledger::escrow::accept`፣ `mark_payment_sent`፣ `cancel`፣ `open_dispute` እና `resolve_dispute` ናቸው። [የአብሮገነብ ኤስክሮ ምሳሌው](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) በገበያ መድረክ ላይ ያለውን ሙሉ ሂደት ከመጀመሪያ እስከ መጨረሻ ያሳያል።

አቀናባሪው የእያንዳንዱን መግቢያ ነጥብ የመዳረሻ ሜታዳታ ከሚያከናውናቸው ሥራዎች ያመነጫል፤ ስለዚህ ምንጩ ምንም የመዳረሻ ፍንጭ አይይዝም። እያንዳንዱ `kotoage` መግቢያ ነጥብ አንድ የ`authorize(...)` ፖሊሲ ይሰይማል። መግቢያ ነጥቡን መጥራት እያንዳንዱ የማስያዣ ሥራ የሚያስፈልገውን የመዝገብ ፈቃዶች አይሰጥም፤ እነዚያ ፈቃዶች ለብቻቸው ይፈተሻሉ።

### Kotlin እና JVM {#kotlin-and-jvm}

የKotlin/JVM SDK አብሮገነቡን ኤስክሮ ለዚሁ በተዘጋጁ የትእዛዝ አብነቶች ይወክላል። እያንዳንዱ አብነት አስፈላጊዎቹን መስኮች ይፈትሻል፣ ግብይት ገንቢው የሚጠቀመውንም መደበኛ የነጋሪ እሴቶች ካርታ ያቀርባል።

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

በAndroid ላይ ከJava ጥሪ የሚያደርጉ ፕሮግራሞች በAndroid የግንባታ ውጤት ውስጥ ያሉትን ተዛማጅ የ`NativeEscrowInstructions.*` መገንቢያዎች መጠቀም ይችላሉ።

### Swift እና iOS {#swift-and-ios}

የSwift SDK የኤስክሮ ትእዛዞችን በNorito JSON ይዘት መልክ ይገነባል። `NativeEscrowInstructionBuilders`ን በቀጥታ ይጠቀሙ ወይም መተግበሪያዎ አስቀድሞ የ`IrohaSDK` ቅጂ ካለው ተመጣጣኙን የ`IrohaSDK.build*Escrow*` አጋዥ ተግባር ይጥሩ።

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` አጠቃላይ የንብረት መቆለፊያን ይሰርዛል። ክርክርን የመፍታት ፈቃድ የሚሰጠው ቶከን `NativeEscrowPermissions.canResolveEscrowDispute` በሚል ስም ይገኛል።

## የንባብ ጥያቄዎችና ክስተቶች {#queries-and-events}

ለሁኔታ ማሳያ ገጾች፣ ለሒሳብ ማመሳከሪያ ሥራዎችና ለድጋፍ መሣሪያዎች የኤስክሮ የንባብ ጥያቄዎችን ይጠቀሙ፦

| የንባብ ጥያቄ | ዓላማ | ማስኬድ የሚችለው |
| --- | --- | --- |
| `FindAssetEscrowById` | አንድ ኤስክሮ ወይም መቆለፊያ በ`EscrowId` ማንበብ። | የ`CanReadAllLedgerData` ፈቃድ ያለው መለያ |
| `FindAssetEscrows` | የኤስክሮና የመቆለፊያ ግቤቶችን መዘርዘር። | የ`CanReadAllLedgerData` ፈቃድ ያለው መለያ |
| `FindAssetEscrowsByStatus` | ግቤቶችን በ`AssetEscrowStatus` መዘርዘር። | የ`CanReadAllLedgerData` ፈቃድ ያለው መለያ |
| `FindAssetEscrowsBySeller` | ሻጩ ወይም መቆለፊያውን የፈጠረው መለያ የከፈታቸውን ግቤቶች መዘርዘር። | ያው ሻጭ |
| `FindAssetEscrowsByBuyer` | ገዢው የተቀበላቸውን የገበያ መድረክ ኤስክሮዎች ወይም ለተቀባዩ ክፍያ የሚፈጽሙ መቆለፊያዎችንና በቅድመ ሁኔታ የሚሠሩ ኤስክሮዎችን መዘርዘር። | ያው ገዢ |
| `FindAssetEscrowsByAssetDefinitionV1` | በአንድ የንብረት ዓይነት መግለጫ የተገለጸውን ንብረት የያዙ ኤስክሮዎችን በሙሉ መዘርዘር። | የንብረት ዓይነት መግለጫው ባለቤት |

ባለቤቱ የመጀመሪያውን የ`FindAssetEscrowsByAssetDefinitionV1` የንባብ ጥያቄ ከማቅረቡ በፊት ለዚያ የንብረት ዓይነት መግለጫ `InitializeAssetEscrowReadScopeV1` አንድ ጊዜ ያስገባል።

በ`EscrowEventFilter` የኤስክሮና የመቆለፊያ ክስተቶች እንዲደርሱዎ በኤስክሮ ID፣ በሻጭ፣ በገዢ፣ በሁኔታና በክስተት ስብስብ ማስክ መመዝገብ ይችላሉ። ይህ የክስተት ቡድን `Opened`፣ `Accepted`፣ `PaymentSent`፣ `Released`፣ `Cancelled`፣ `Expired`፣ `Disputed`፣ `Attested` እና `Resolved` ያካትታል። ከመቆለፊያ ገንዘብ ሲወጣ የ`Released` ክስተት ይላካል።

## የአሠራር ማስታወሻዎች {#operational-notes}

- ትልልቅ የክፍያ መጠየቂያዎችን፣ የውይይት መዛግብትን፣ ፍርዶችን ወይም የኦዲት ጥቅሎችን ከኤስክሮ ግቤቱ ውጭ ያስቀምጡና ሃሾቻቸውን እንደ ማስረጃ ያያይዙ።
- እንደገና ሲሞክሩ ለአንድ የግብይት አቅርቦት ተደጋጋሚ ኤስክሮዎች እንዳይፈጠሩ በመተግበሪያዎች ውስጥ ለተመሳሳይ አቅርቦት ሁልጊዜ ያንኑ `EscrowId` የሚያመነጭ ዘዴ ይጠቀሙ።
- `CanResolveEscrowDispute`ን የሚሰጡት የክርክር ሂደቱን ለሚያስኬዱ መለያዎች ወይም ሚናዎች ብቻ ይሁን።
- ከሰንሰለቱ ውጭ የተፈጸመን ክፍያ ማረጋገጥ የመተግበሪያው ፖሊሲ አካል ይሁን። Iroha ንብረቱ በአደራ መያዙንና በሕይወት ዑደቱ የሚከሰቱ የሁኔታ ለውጦችን ይመዘግባል። በመንግሥት በወጣ ገንዘብ ወይም በውጭ የክፍያ ሥርዓቶች የተፈጸመን ክፍያ በራሱ አያረጋግጥም።
