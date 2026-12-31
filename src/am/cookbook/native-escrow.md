---
translation_locale: am
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-5
---

# አብሮገነብ የንብረት ኤስክሮ {#native-asset-escrow}

## ውጤት {#outcome}

ከገበያ ቦታ ኤስክሮና ተቀባዩ አስቀድሞ ከተወሰነ የንብረት መቆለፊያ አንዱን ይምረጡ። የውሂብ ዓይነታቸው የተወሰነላቸውን የአሁኑን ሂደት ደረጃዎች በRust ወይም በPython ያስኪዱ። የመቆለፊያ ክዋኔን እንደገና በሞከሩ ቁጥር ጥያቄውን ከመዝገቡ ካነበቡት ትክክለኛ ቀሪ መጠን ጋር ያስሩ። የKotodama አብሮገነብ የኤስክሮ ተግባራትን ከJavaScript ኮምፓይል ያድርጉ።

## ቅድመ ሁኔታዎች {#prerequisites}

- መጠኑ በቁጥር የሚገለጽ የንብረት ዓይነት መግለጫና በቂ ንብረት ያለው ኤስክሮ ከፋች/ሻጭ።
- አንድን ደረጃ ለማስፈጸም ግብይት ለሚያስገባ እያንዳንዱ ወገን ገንዘብ ያለው ባለአንድ ቁልፍ የI105 መለያ። እያንዳንዱ ወገን ለራሱ ግብይቶች የመረቡን የአገልግሎት ክፍያ ይከፍላል።
- በIroha የምንጭ ኮድ ክለሳ `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` የሚገኘው የአሁኑ የRust ወይም የPython SDK።
- ለJavaScript ኮምፓይለር ምሳሌ Node.js 24፣ በራስዎ ኮምፒውተር ላይ የተገነባው የ`@iroha/iroha-js` ጥቅልና በሥርዓቱ ላይ በቀጥታ የሚሠራው `iroha_js_host` ያስፈልጋሉ። [JavaScript SDK-ን ከምንጭ ኮድ ለመገንባት የሚደረገውን ዝግጅት](/am/guide/tutorials/javascript.md#build-from-source) ይከተሉ። ለአሳሽ የተዘጋጁ ግንባታዎች በሥርዓቱ ላይ በቀጥታ የሚሠራውን አስተናጋጅ ከመጫን ይልቅ `compilerUrl` ማቅረብ አለባቸው።
- በ[Iroha ማስጀመር](/am/get-started/launch-iroha.md) የተፈጠረ የአካባቢ አውታረ መረብ ወይም ወገኖቹ ንብረቱን የያዙበት ሌላ መረብ። የንብረቱ ፖሊሲ ከፈቀደ የንብረት ባለቤቶች የተለመደውን ሂደት ከጅምሩ እስከ ፍጻሜው መከተል ይችላሉ። ክርክር ለመፍታት አጠቃላዩ የ`CanResolveEscrowDispute` ፈቃድ ያስፈልጋል።

የገበያ ቦታ ኤስክሮ ሞዴል ሻጩን፣ ገዢውን፣ ከሰንሰለቱ ውጭ የሚፈጸመውን ክፍያና ንብረቱን መልቀቅን ያካትታል። በአጠቃላይ የንብረት መቆለፊያዎች ላይ ተቀባዩ ይገለጻል፣ ከተፈለገም ንብረቱን ለመልቀቅ ኃላፊነት ያለበት የተለየ መለያ ይጠቀሳል። ንብረቱን በከፊል ማውጣት፣ መቆለፊያውን መሰረዝ ወይም ጊዜው እንዲያበቃ ማድረግ ይቻላል።

## ደረጃዎች {#steps}

### 1. በRust የገበያ ቦታ ኤስክሮ ያጠናቅቁ {#_1-complete-a-marketplace-escrow-with-rust}

ይህ ተግባር የውሂብ ዓይነታቸው የተወሰነላቸውን እውነተኛ ID እና ደንበኞችን ይቀበላል። በ40 ዩኒቶች ኤስክሮ ይከፍታል። ገዢው የቀረበውን የሽያጭ ሐሳብ ተቀብሎ ከሰንሰለቱ ውጭ ክፍያ መፈጸሙን እንዲያመለክት፣ ከዚያም ሻጩ በአደራ የተጠበቀውን ንብረት እንዲለቅ ያስችላል። በእያንዳንዱ ግብይት የአገልግሎት ክፍያውን የሚከፍለው ኃላፊነት ያለበት መለያ መሆኑ በ`FeePaymentIntent` ይገለጻል። `submit` የሚመለሰው ግብይቱ Applied ከሆነ በኋላ ነው።

```rust
use eyre::{Result, ensure};
use iroha::{
    blocking::Client,
    crypto::Hash,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};

fn complete_marketplace_escrow(
    seller: &Client,
    buyer: &Client,
    escrow_id: EscrowId,
    asset_definition: AssetDefinitionId,
) -> Result<AssetEscrowRecord> {
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition,
            Quantity::from(40_u64),
            vec![Hash::new("cookbook-fiat-invoice")],
        ),
        fee.clone(),
    )?;
    buyer.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    let record = seller
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?;
    ensure!(record.status == AssetEscrowStatus::Released);
    Ok(record)
}
```

`EscrowId::new(Hash::new("your-offer-name"))` ከስም የኤስክሮ ID ያመነጫል። በአደራ የመጠበቂያ መለያውን መዝገቡ ያስተዳድራል። መደበኛ የንብረት ማስተላለፊያ ቶከን ቢሰጥም ገና በአደራ እየተጠበቀ ያለውን ንብረት ከኤስክሮ ሂደቱ ውጭ ማውጣት አይቻልም።

### 2. በPython አጠቃላይ መቆለፊያ ይፍጠሩና በከፊል ገንዘብ ያውጡ {#_2-open-and-partially-draw-a-generic-lock-with-python}

ንብረቱን ለመልቀቅ ኃላፊነት ያለበት መለያ ንብረቱን ከማውጣቱ በፊት የተፈረመውን የመዝገቡን አብሮገነብ ግቤት በንባብ ጥያቄ ያገኛል። ያንኑ የ`remaining_amount` እሴት ማስተላለፍ ጥያቄዎችን በትይዩ እያስኬዱ ግጭት መኖሩን በአፈጻጸም ጊዜ ለመፈተሽ ያስችላል። በአደራ ከተያዘው ንብረት ሁለት ጊዜ ከመቀነስ ይልቅ በቀድሞው ሁኔታ ላይ የተመሠረተው ትይዩ ጥያቄ ውድቅ ይደረጋል።

[ደረጃ በደረጃ በሚሰጠው የPython ትምህርት](/am/guide/tutorials/python.md) እንደተገለጸው ደንበኛውን ለአንድ የተወሰነ መረብ ይፍጠሩ፦

```python
import os

from iroha_python import LocalSigningContext, NetworkId, create_torii_client

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    chain_discriminant=753,
)
```

ተግባሩ ያንን ደንበኛ፣ የወገኖቹን መለያ ID እና የግል ቁልፎቻቸውን ጥሬ ባይቶች ይቀበላል። SDK የ`escrow_id` ጽሑፍን ሃሽ በማስላት የመዝገቡን የኤስክሮ ID ያመነጫል።

```python
import secrets
import time
from decimal import Decimal


def escrow_status(record):
    status = record["status"]
    if isinstance(status, dict):
        return status.get("status", status.get("kind"))
    return str(status)


def open_and_draw_lock(
    *,
    client,
    network_id,
    opener,
    opener_private_key,
    release_authority,
    release_private_key,
    destination,
    asset_definition_id,
):
    escrow_id = f"cookbook_lock_{secrets.token_hex(12)}"

    client.open_asset_lock_and_wait(
        authority=opener,
        private_key=opener_private_key,
        escrow_id=escrow_id,
        asset_definition_id=asset_definition_id,
        destination=destination,
        amount="10",
        release_authority=release_authority,
        expires_at_ms=int(time.time() * 1000) + 3_600_000,
        wait=True,
    )

    before = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )
    client.drawdown_asset_lock_and_wait(
        authority=release_authority,
        private_key=release_private_key,
        escrow_id=escrow_id,
        amount="4",
        expected_remaining_amount=before["remaining_amount"],
        wait=True,
    )
    after = client.get_asset_escrow(
        escrow_id=escrow_id,
        network_id=network_id,
        authority=release_authority,
        private_key=release_private_key,
    )

    assert escrow_status(before) == "Locked"
    assert Decimal(str(before["remaining_amount"])) == Decimal("10")
    assert escrow_status(after) == "Locked"
    assert Decimal(str(after["remaining_amount"])) == Decimal("6")
    return escrow_id, after
```

`fee_payment` ካላስተላለፉ በስተቀር የአገልግሎት ክፍያውን የሚከፍለው ፈራሚው መለያ ነው።

`expected_remaining_amount` ካልተሰጠ የPython SDK የንባብ ጥያቄውን በራሱ ማቅረብ ይችላል። ያነበቡትን እሴት ሲያስተላልፉ ግን በፊርማው የተካተተው የንብረቱን መጠን የሚመለከት ቅድመ ሁኔታ በመተግበሪያው ኮድ ውስጥ በግልጽ ይታያል።

በRust የመቆለፊያ ሂደቶች ውስጥም የአሁኖቹ ገንቢ ተግባራት ያነበቡትን መጠን ይፈልጋሉ፦

```rust
let before = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
release_authority.submit(
    DrawdownAssetLock::new(
        lock_id,
        Quantity::from(4_u64),
        before.remaining_amount,
    ),
    FeePaymentIntent::authority(Vec::new(), None),
)?;

let current = opener
    .client()
    .query_single(FindAssetEscrowById::new(lock_id))?;
opener.submit(
    CancelAssetLock::new(lock_id, current.remaining_amount),
    FeePaymentIntent::authority(Vec::new(), None),
)?;
```

`DrawdownAssetLock::new` ሦስት እሴቶችን፣ `CancelAssetLock::new` ደግሞ ሁለት ይቀበላል። የተቆለፈው መጠን የተለየ ከሆነ ሁለቱም ጥያቄውን ውድቅ ያደርጋሉ።

### 3. ከJavaScript የKotodama ኤስክሮ ኮድን ኮምፓይል ያድርጉ {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript ዓይነታቸው ያልተገለጸ ቤተኛ መመሪያዎችን መፈልሰፍ አያስፈልገውም። የአሁኑ አቀናባሪ የብሎክቼይን መዝገብ escrow አብሮገነብ ተግባራትን ለ Kotodama ያጋልጣል፤ ማሰማራት ከዚያ [ብልጥ ውል ይገንቡ እና ያሰማሩ](./smart-contracts.md) የሚለውን ይከተላል። የ`open_offer` የመግቢያ ነጥብ `authorize(Admin)` ነው፣ ስለዚህ አስፈፃሚው ጠሪው ለተሰማራው አድራሻ እና ለ`permission: "Admin"` `CanUseContractPermission` እንዲይዝ ይፈልጋል።

ይህን ኮድ በ`native_escrow.ko` ስም ያስቀምጡ፦

```kotodama
seiyaku NativeEscrowAitai {
    permission Admin;
    error enum EscrowError {
        NonPositiveAmount = 1,
    }

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        require(amount > 0, EscrowError::NonPositiveAmount);
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
```

የሚከተለውን በ`compile-native-escrow.mjs` ስም ያስቀምጡና ያንኑ ምንጭ ኮድ ከNode.js ኮምፓይል ለማድረግ ይጠቀሙበት፦

```js
import { readFile } from 'node:fs/promises'
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = await readFile('./native_escrow.ko', 'utf8')

const result = await compileKotodamaProgram(source, {
  sourceName: 'native_escrow.ko',
})
if (!result.ok) {
  throw new Error(JSON.stringify(result.diagnostics, null, 2))
}
console.log({
  codeHashHex: result.output.codeHashHex,
  entrypoints: result.output.manifest.entrypoints.map(({ name }) => name),
})
```

በቅድመ ሁኔታዎቹ ሥር እንደተገለጸው ከምንጭ ኮድ በተገነባው ጥቅል አካባቢ ያስኪዱት፦

```bash
node ./compile-native-escrow.mjs
```

## ማረጋገጥ {#verify}

ለገበያ ቦታ ኤስክሮ፣ ንብረቱ ከተለቀቀ በኋላ የ`FindAssetEscrowById` የንባብ ጥያቄ ያቅርቡ፣ ሁለቱ ወገኖች የያዙትንም የንብረት መጠን ይጠይቁ። የኤስክሮ መዝገቡ ሁኔታ `Released` መሆን አለበት። ሐሳቡን የተቀበለውን ገዢ መጥቀስና በአደራ የቀረ ንብረት አለመኖሩንም ማሳየት አለበት። ከላይ ለተጠቀሰው የPython መቆለፊያ የተመለሰውን ID ያስቀምጡና የተፈረመውን የንባብ ጥያቄ ይድገሙ፦

```python
record = client.get_asset_escrow(
    escrow_id=escrow_id,
    network_id=network_id,
    authority=release_authority,
    private_key=release_private_key,
)
assert escrow_status(record) == "Locked"
assert Decimal(str(record["remaining_amount"])) == Decimal("6")
```

ተቀባዩ የያዘውንም የንብረት መጠን በንባብ ጥያቄ ያግኙና በአራት ዩኒቶች መጨመሩን ያረጋግጡ። የኤስክሮ መዝገቡንና ከግብይቱ በኋላ ያለውን የተቀባዩን ሁኔታ ሳይፈትሹ የግብይት ደረሰኙን ብቻ ማየት ለሙሉ ማረጋገጫ አይበቃም።

## ችግሮችን መፍታት {#troubleshooting}

- ሲከፍቱ `Not permitted` ከተመለሰ ብዙውን ጊዜ ኃላፊነት ያለበት መለያ የተመረጠውን ንብረት በአደራ እንዲጠበቅ ማስተላለፍ አይችልም ማለት ነው። ክርክር ለመፍታት የተለየ አጠቃላይ የ`CanResolveEscrowDispute` ፈቃድ ያስፈልጋል።
- `asset lock remaining amount changed since the drawdown was prepared` (ወይም `...since the cancellation was prepared`) የብሩህ ተስፋ የተመሳሳይ ጊዜ ቁጥጥር (optimistic concurrency) ግጭት ነው። መዝገቡን እንደገና ይጠይቁ፣ ሌላኛው የመሳብ/የመሰረዝ ክዋኔ የታሰበ መሆኑን ይወስኑ፣ እና አዲሱ ሁኔታ ተቀባይነት ያለው ከሆነ ብቻ አዲስ መመሪያ ይፈርሙ።
- ከታመነ መቆለፊያ ንብረት ማውጣት የሚችለው ንብረቱን ለመልቀቅ በውቅሩ ኃላፊነት የተሰጠው መለያ ብቻ ነው። ተቀባዩ ገንዘቡ የሚደርሰው ለእሱ ስለሆነ ብቻ ሊለቅቀው አይችልም።
- በገበያ ቦታ ኤስክሮ ንብረቱን መልቀቅ የሚፈቀደው ገዢው የሽያጭ ሐሳቡን ከተቀበለና ክፍያው መላኩ ከተመዘገበ በኋላ ብቻ ነው። መሰረዝ የሚቻለው በቀደሙት የሂደቱ ደረጃዎች ብቻ ነው።
- ጊዜው ማብቃቱ የሚወሰነው መዝገቡ በሚያሳየው ጊዜ ነው። በራስዎ ኮምፒውተር ሰዓት የመጠበቂያ ጊዜው ማብቃቱን `ExpireAssetLock` እንደሚሳካ የሚያሳይ ማስረጃ አድርገው አይውሰዱ።
- የአገልግሎት ክፍያ ካልተሳካ ችግሩ የዚያን ደረጃ ግብይት ያስገባውን ወገን ይመለከታል። ለገዢው፣ ለሻጩ/ኤስክሮውን ለከፈተው ወገንና ንብረቱን ለመልቀቅ ኃላፊነት ላለበት መለያ ለየብቻ ገንዘብ ያስገቡ።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የአብሮገነብ ኤስክሮ የትእዛዝ ሞዴል](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የአብሮገነብ ኤስክሮ የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የPython ደንበኛ የኤስክሮ ዘዴዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የKotodama አብሮገነብ ኤስክሮ ናሙና](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [አብሮገነብ የንብረት ኤስክሮ](/am/blockchain/escrow.md)
- [እርስ በርስ የሚተካኩ ንብረቶች](./fungible-assets.md)
- [ፈቃዶችና ሚናዎች](./permissions-and-roles.md)
