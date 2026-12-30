---
translation_locale: am
translation_source: /blockchain/escrow.md
translation_source_hash: 6098908ecd247e630a7b71014bf8b305ec5ca5b5db569658ce39a4bae1c95cac
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# ቤተኛ ንብረት Escrow {#native-asset-escrow}

ቤተኛ escrow በብሎክቼይን መዝገብ ለሚተዳደሩ የቁጥር ንብረቶች የጥበቃ ዘዴ ነው። ንብረቶችን ወደ መተግበሪያው ባለቤትነት የተያዘ መለያ ከመላክ እና በ ላይ ከመተማመን ይልቅ ያንን መለያ ለመጠበቅ የመተግበሪያ ኮድ፣ escrow ISIs እሴትን ወደ ዲተርሚኒስቲክ የፕሮቶኮል ጥበቃ መለያ ያንቀሳቅሱ እና በአለም ሁኔታ ውስጥ ያለውን የ escrow የሕይወት ዑደት ይመዝግቡ።

በብሎክቼይን መዝገብ ውስጥ የሚታይ የህይወት ኡደት ሁኔታን የሚጠይቁ ለገበያ ቦታ የፋይናንሺያል ግብይት ማጠናቀቂያ፣ የአይታይ አይነት ከሰንሰለት ውጪ የክፍያ ቅንጅት፣ ወሳኝ መቆለፊያዎች እና ከምስክር ሰጪዎች ጋር የተሳሰሩ ሁኔታዊ የንብረት መለቀቆች ቤተኛ escrow ይጠቀሙ።

## ጽንሰ-ሐሳቦች {#concepts}

|ጽንሰ-ሐሳብ|መግለጫ|
| --- | --- |
|`EscrowId`|ሃሽን የሚያጠቃልል በጠሪው የተመረጠ መለያ። በሁሉም የescrow መዝገቦች መካከል ልዩ መሆን አለበት።|
|`AssetEscrowRecord`|ግልጽ የቁጥር ንብረት ማስያዣ ወይም የመቆለፊያ መዝገብ።|
|የማሳደጊያ መለያ|ከሰንሰለት መታወቂያ፣ የዋስትና መታወቂያ እና የንብረት ፍቺ የተገኘ ዲተርሚኒስቲክ ፕሮቶኮል መለያ።|
|ማስረጃ ምስጠራ ሃሽዎች|ማስረጃ ምስጠራ ሃሽ ደረሰኞችን፣ ፍርዶችን፣ መልዕክቶችን፣ የማከማቻ ቴክኒካል ማኒፌስቶችን ወይም ሌሎች ከሰንሰለት ውጪ ማስረጃዎችን መለየት ይችላል። የማስረጃው ጭነት ራሱ በ escrow መዝገብ ውስጥ አይከማችም።|

ግልጽ መዝገቦች ሻጩን፣ አማራጭ ገዢውን፣ የንብረት ፍቺን፣ ጠቅላላ መጠን፣ የጥበቃ ሂሳብን፣ የህይወት ኡደት ሁኔታን፣ የባህሪ አይነትን፣ የቀረውን መጠን፣ አማራጭ የመልቀቂያ ፍቃድ ርእሰ መምህራን፣ አማራጭ የማብቂያ ጊዜ ማህተም፣ ማስረጃ ምስጠራ ሃሽዎችን፣ የጊዜ ማህተሞችን እና አማራጭ የመፍትሄ ዝርዝሮችን ይይዛሉ።

የማስያዣ መጠኖች አወንታዊ የቁጥር ንብረት መጠኖች መሆን አለባቸው እና ከንብረቱ ፍቺ የቁጥር ዝርዝር መግለጫ ጋር መዛመድ አለባቸው። ማስያዣ ወይም መቆለፊያ ንቁ በሚሆንበት ጊዜ፣ አጠቃላይ የንብረት ዝውውሮች የጥበቃ ሂሳቡን ማፍሰስ አይችሉም። የጥበቃ መውጫ መንገዶች ከዚህ በታች የተገለጹት escrow ISIs ናቸው።

## የገበያ ቦታ Escrow {#marketplace-escrow}

የገበያ ቦታ escrow በሰንሰለት ላይ ያለውን የንብረት መለቀቅ ከሰንሰለት ውጪ ክፍያ ወይም የመላኪያ የስራ ሂደት ጋር ያስተባብራል።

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

|ISI|ማን ያቀርበዋል|ውጤት|
| --- | --- | --- |
|`OpenAssetEscrow`|ሻጭ|የሻጩን የቁጥር ንብረት በፕሮቶኮል ጥበቃ ውስጥ ይቆልፋል እና `Open` የገበያ ቦታ መዝገብ ይፈጥራል።|
|`AcceptAssetEscrow`|ገዢ|ገዢውን ይመዘግባል እና `Open` ወደ `Accepted` ይንቀሳቀሳል። ሻጩ የራሱን መያዣ መቀበል አይችልም።|
|`MarkEscrowPaymentSent`|ተቀባይነት ያለው ገዢ|ገዢው ከሰንሰለት ውጪ ክፍያውን ከላከ በኋላ `Accepted` ወደ `PaymentSent` ይንቀሳቀሳል።|
|`ReleaseAssetEscrow`|ሻጭ|`PaymentSent` ወደ `Released` ያንቀሳቅሳል እና ሙሉውን የተያዘውን መጠን ለገዢው ያስተላልፋል።|
|`CancelAssetEscrow`|ሻጭ|`Open` ወይም `Accepted` ወደ `Cancelled` ይንቀሳቀሳል እና ክፍያ ምልክት ከመደረጉ በፊት ሻጩን ይመልሳል።|
|`OpenEscrowDispute`|ሻጭ ወይም ተቀባይነት ያለው ገዢ|`Accepted` ወይም `PaymentSent` ወደ `Disputed` ያንቀሳቅሳል እና ማስረጃ ምስጠራ hashs ያያይዛል።|
|`ResolveEscrowDispute`|መለያ ከ `CanResolveEscrowDispute`|`Disputed` ወደ `Resolved` ያንቀሳቅሳል እና መጠኑን በገዢ እና በሻጭ መካከል ይከፋፍላል።|

የክርክር አፈታት መጠኖች አሉታዊ ያልሆኑ መሆን አለባቸው፣ እና `buyer_amount + seller_amount` ከ escrow መጠን ጋር እኩል መሆን አለበት። ዜሮ ዋጋ ያላቸው የፋይናንስ ማስተላለፊያ ክፍሎች ይፈቀዳሉ፣ ነገር ግን አጠቃላይ ክፍፍሉ የተቆለፈውን ቀሪ ሂሳብ ግምት ውስጥ ማስገባት አለበት።

### Rust ምሳሌ {#rust-example}

ይህ ምሳሌ የሻጩ እና የገዢ መለያዎች ቀድሞውኑ እንዳሉ ይገምታል፣ የንብረቱ ፍቺ እንደ ቁጥር ተመዝግቧል፣ እና ሻጩ በቂ ቀሪ ሂሳብ አለው።

```rust
use iroha::{
    client::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));

    seller_client.submit_blocking(OpenAssetEscrow::with_evidence_hashes(
        escrow_id,
        asset_definition_id,
        Numeric::from(40_u64),
        vec![Hash::new("invoice:2026-001")],
    ))?;

    buyer_client.submit_blocking(AcceptAssetEscrow::new(escrow_id))?;
    buyer_client.submit_blocking(MarkEscrowPaymentSent::new(escrow_id))?;
    seller_client.submit_blocking(ReleaseAssetEscrow::new(escrow_id))?;

    let record = seller_client.query_single(FindAssetEscrowById::new(escrow_id))?;
    assert_eq!(record.status, AssetEscrowStatus::Released);
    assert_eq!(record.remaining_amount, Numeric::zero());

    Ok(())
}
```

## አጠቃላይ የንብረት መቆለፊያዎች {#generic-asset-locks}

የንብረት መቆለፊያዎች አንድ አይነት የጥበቃ መዝገብ አይነት ይጠቀማሉ፣ ነገር ግን የገዢ-ሻጭ ቅናሾች አይደሉም። ለመድረሻ መለያ ገንዘቦችን ይቆልፋሉ እና እንደ አማራጭ ገንዘቦችን ወደ ታች ለማውጣት የተለየ የመልቀቂያ የፈቃድ ባለቤት ያስፈልጋቸዋል።

|ISI|ማን ያቀርበዋል|ውጤት|
| --- | --- | --- |
|`OpenAssetLock`|የምንጭ መለያ|አወንታዊ መጠንን ይቆልፋል፣ መድረሻውን እንደ ሪከርድ ገዢ ይመዘግባል እና ሁኔታን ወደ `Locked` ያዘጋጃል።|
|`DrawdownAssetLock`|የመልቀቂያ ፈቃድ ዋና ወይም መድረሻ ምንም የመልቀቂያ ፍቃድ ዋና ካልተዘጋጀ|የቀረውን የጥበቃ ክፍል ወይም በሙሉ ወደ መድረሻው ያስተላልፋል።|
|`CancelAssetLock`|የመቆለፊያ መክፈቻ|ገባሪ መቆለፊያን ይሰርዛል እና የቀረውን መጠን ወደ መክፈቻው ይመልሳል።|
|`ExpireAssetLock`|ማንኛውም የግብይት ፈቃድ ከቀነ-ገደቡ በኋላ ዋና|ከዚህ በፊት ከ `expires_at_ms` ጋር መቆለፊያ ጊዜው ያበቃል እና የቀረውን ገንዘብ ወደ መክፈቻው ይመልሳል።|

`DrawdownAssetLock` የተወሰነ መጠን ሲቀር መዝገቡን በ `Locked` ውስጥ ያስቀምጣል። ቀሪው መጠን ዜሮ ሲደርስ ሁኔታው `DrawnDown` ይሆናል እና መዝገቡ ይዘጋል።

```rust
use iroha::{
    client::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, ExpireAssetLock, OpenAssetLock},
        prelude::*,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_close_asset_locks(
    opener_client: &Client,
    destination_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let trusted_lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));

    opener_client.submit_blocking(OpenAssetLock::with_options(
        trusted_lock_id,
        asset_definition_id.clone(),
        destination.clone(),
        Numeric::from(40_u64),
        Some(release_authority),
        None,
        vec![Hash::new("milestone-plan-v1")],
    ))?;

    release_authority_client.submit_blocking(DrawdownAssetLock::new(
        trusted_lock_id,
        Numeric::from(15_u64),
    ))?;

    let partially_drawn =
        opener_client.query_single(FindAssetEscrowById::new(trusted_lock_id))?;
    assert_eq!(partially_drawn.status, AssetEscrowStatus::Locked);
    assert_eq!(partially_drawn.remaining_amount, Numeric::from(25_u64));

    opener_client.submit_blocking(CancelAssetLock::new(trusted_lock_id))?;
    let cancelled = opener_client.query_single(FindAssetEscrowById::new(trusted_lock_id))?;
    assert_eq!(cancelled.status, AssetEscrowStatus::Cancelled);

    let expiring_lock_id = EscrowId::new(Hash::new("docs-asset-lock-expiring"));
    opener_client.submit_blocking(OpenAssetLock::with_options(
        expiring_lock_id,
        asset_definition_id,
        destination,
        Numeric::from(10_u64),
        None,
        Some(0),
        Vec::new(),
    ))?;

    destination_client.submit_blocking(ExpireAssetLock::new(expiring_lock_id))?;
    let expired = opener_client.query_single(FindAssetEscrowById::new(expiring_lock_id))?;
    assert_eq!(expired.status, AssetEscrowStatus::Expired);

    Ok(())
}
```

Python በአሁኑ ጊዜ ከፍተኛ ደረጃ ረዳቶችን ለአጠቃላይ መቆለፊያዎች ያጋልጣል፦ `open_asset_lock`፣ `drawdown_asset_lock`፣ `cancel_asset_lock` እና `expire_asset_lock`። ለገበያ ቦታ እና ሁኔታዊ escrow ከ Python፣ ነጠላ ፕሮቶኮል-ስታንዳርድ `InstructionBox` JSON በ SDK JSON የማምለጫ መፈልፈያ ይጠቀሙ ወይም አንደኛ ደረጃ escrow ግንበኞችን በሚያጋልጥ SDK በኩል ያስገቡ።

## አለመግባባቶች {#disputes}

የገበያ ቦታ ማስያዣ ከ`Accepted` ወይም `PaymentSent` ክርክር ውስጥ ሊገባ ይችላል። አለመግባባቱን መክፈት የሚችለው የተመዘገበው ሻጭ ወይም ገዢ ብቻ ነው። መፍትሄው `CanResolveEscrowDispute`ን ይጠይቃል፣ ወይ በቀጥታ ለመፍትሔው መለያ የተሰጠ ወይም በሚና የተወረሰ።

```rust
use iroha::{
    client::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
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
    admin_client.submit_blocking(Grant::account_permission(
        Permission::from(CanResolveEscrowDispute),
        court,
    ))?;

    buyer_client.submit_blocking(OpenEscrowDispute::with_evidence_hashes(
        escrow_id,
        vec![Hash::new("buyer-payment-receipt")],
    ))?;

    court_client.submit_blocking(ResolveEscrowDispute::with_evidence_hashes(
        escrow_id,
        Numeric::from(30_u64),
        Numeric::from(10_u64),
        vec![Hash::new("court-judgement-001")],
    ))?;

    let record = admin_client.query_single(FindAssetEscrowById::new(escrow_id))?;
    assert_eq!(record.status, AssetEscrowStatus::Resolved);
    assert_eq!(
        record.resolution.as_ref().map(|resolution| resolution.buyer_amount.clone()),
        Some(Numeric::from(30_u64)),
    );

    Ok(())
}
```

## ሁኔታዊ Escrow {#conditional-escrow}

ሁኔታዊ escrow የቁጥር ንብረትን ለተጠቃሚ ይቆልፋል፣ እያንዳንዱ ሁኔታ በቅደም ተከተል ካለፈ በኋላ ብቻ ይለቀዋል። እያንዳንዱ ሁኔታ የምስክር ሰጪውን መለያ፣ የብሎክቼይን መዝገቡ የሚገመግመውን ቅድመ ሁኔታ (`Equals` ከተተየበ እሴት ጋር ወይም `QuantityAtMost` ከወሰን ጋር) እና ከአንድ የሚጀምር ተራ ቁጥሩን ይገልጻል። አማራጭ የብሎክቼይን መዝገብ የጊዜ መስኮት ሁሉንም ምስክርነቶች ይገድባል።

|ISI|ጠሪ|ውጤት|
| --- | --- | --- |
|`OpenConditionalEscrow`|ከፋች|መጠኑን በማይለወጡ ሁኔታዎች እና በፍጹም የማብቂያ ጊዜ በፕሮቶኮል ጥበቃ ውስጥ ይቆልፋል።|
|`AttestEscrowCondition`|የሁኔታው ምስክር ሰጪ|ለቀጣዩ ሁኔታ `Bool`፣ `Text` ወይም `Quantity` እሴት ያቀርባል። የመጨረሻው ሁኔታ ሲያልፍ escrow ለተጠቃሚው ይለቀቃል።|
|`ExpireConditionalEscrow`|ማንኛውም መለያ|escrow ካልተለቀቀ ከማብቂያ ጊዜው በኋላ ገንዘቡን ለከፋቹ ይመልሳል።|

## SDK አጠቃቀም {#sdk-usage}

የ Escrow ድጋፍ በ SDKs ላይ በተለየ መንገድ ተጋልጧል። Rust ነጠላ ፕሮቶኮል-መደበኛ የተተየበ የውሂብ ሞዴል አለው። Python በአሁኑ ጊዜ አጠቃላይ የንብረት-መቆለፊያ ረዳቶችን ያጋልጣል። JavaScript እና TypeScript Kotodama escrow አስተናጋጅ-ተግባር ጥሪዎችን ይጠቀማሉ። Kotlin/JVM እና Swift ለገበያ ቦታ escrow የተተየቡ ጭነት ግንበኞችን ያቀርባሉ።

|SDK|ይህን ገጽ ተጠቀም|አድማስ|
| --- | --- | --- |
|[Rust](#rust-sdk)|`iroha::data_model::isi::escrow`|የገበያ ቦታ escrow፣ አጠቃላይ መቆለፊያዎች፣ ሁኔታዊ escrow፣ መጠይቆች እና ክስተቶች።|
|[Python](#python-asset-locks)|`Instruction.open_asset_lock`፣ `TransactionDraft.open_asset_lock` እና ደንበኛ `*_and_wait` ረዳቶች|አጠቃላይ የንብረት መቆለፊያዎች። የገበያ ቦታ እና ሁኔታዊ escrow ረዳቶች ገና አንደኛ ደረጃ Python ዘዴዎች አይደሉም።|
|[JavaScript / TypeScript](#javascript-and-typescript-kotodama)|`compileKotodamaProgram` ከ `@iroha/iroha-js/kotodama-compiler`|በ Kotodama ኮንትራቶች ውስጥ የማስያዣ አስተናጋጅ-ተግባር ጥሪዎች።|
|[Kotlin / JVM](#kotlin-and-jvm)|`InstructionTemplate` ክፍሎች በ `org.hyperledger.iroha.sdk.core.model.instructions`|የገበያ ቦታ escrow ብጁ መመሪያ አብነቶች።|
|[Swift / iOS](#swift-and-ios)|`NativeEscrowInstructionBuilders` እና `IrohaSDK.build*Escrow*` ረዳቶች|የገበያ ቦታ escrow Norito JSON የመመሪያ ጭነቶች።|

ከዚህ በታች ያሉት ምሳሌዎች በመመሪያ ግንባታ ላይ ያተኩራሉ. የመለያ የገንዘብ ድጋፍ፣ የፊርማ አስተዳደር እና የግብይት ማስረከብ ለእያንዳንዱ SDK መደበኛውን ፍሰት ይከተላሉ።

### Rust SDK {#rust-sdk}

ሙሉ ቤተኛ ሽፋን ወይም የጥያቄ/የክስተት ድጋፍ ሲፈልጉ Rust SDK ን ይጠቀሙ። ከላይ ያሉት ምሳሌዎች የገበያ ቦታ መለቀቅን፣ ከአጠቃላይ መቆለፊያ ገንዘብ ማውጣትን እና የክርክር አፈታትን ከ`iroha::data_model::isi::escrow` ጋር ያሳያሉ።

```rust
use iroha::{
    client::Client,
    data_model::{isi::escrow::OpenAssetEscrow, prelude::*},
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit_blocking(OpenAssetEscrow::new(
        escrow_id,
        asset_definition_id,
        Numeric::from(10_u64),
    ))?;

    client.query_single(FindAssetEscrowById::new(escrow_id))
}
```

### Python የንብረት መቆለፊያዎች {#python-asset-locks}

Python SDK ለአጠቃላይ የንብረት መቆለፊያዎች አንደኛ ደረጃ ረዳቶችን ይሰጣል። ለወሳኝ ክፍያዎች፣ ለመልቀቂያ የፈቃድ ባለቤት ውድቀቶች፣ በመክፈቻው መሰረዝ እና ጊዜው ያለፈበት ተመላሽ ገንዘብ ይጠቀሙባቸው።

```python
client.open_asset_lock_and_wait(
    chain_id="dev-chain",
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_704_000_000_000,
)

client.drawdown_asset_lock_and_wait(
    chain_id="dev-chain",
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
)

client.expire_asset_lock_and_wait(
    chain_id="dev-chain",
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
)
```

ለሁለት ወገን መቆለፊያ `release_authority`ን ይተዉት; የመድረሻ መለያው `drawdown_asset_lock` ማስገባት ይችላል።

### JavaScript እና TypeScript Kotodama {#javascript-and-typescript-kotodama}

የ JavaScript SDK በአሁኑ ጊዜ ቀጥተኛ ቤተኛ escrow ግብይት ገንቢዎችን አያጋልጥም። ለ JavaScript ወይም TypeScript የሚያሰማሩ መተግበሪያዎች Kotodama ኮንትራቶች፣ የ ESCROW አስተናጋጅ-ተግባር ጥሪዎችን ከ ጋር ያጠናቅቁ Kotodama አቀናባሪ።

አቀናባሪው የእያንዳንዱን መግቢያ ነጥብ የመዳረሻ ሜታዳታ ከሚያከናውናቸው ሥራዎች ያመነጫል፤ ስለዚህ ምንጩ ምንም የመዳረሻ ፍንጭ አይይዝም። እያንዳንዱ `kotoage` መግቢያ ነጥብ አንድ የ`authorize(...)` ፖሊሲ ይሰይማል። መግቢያ ነጥቡን መጥራት እያንዳንዱ የማስያዣ ሥራ የሚያስፈልገውን የመዝገብ ፈቃዶች አይሰጥም፤ እነዚያ ፈቃዶች ለብቻቸው ይፈተሻሉ።

```js
import { compileKotodamaProgram } from '@iroha/iroha-js/kotodama-compiler'

const source = `seiyaku MarketplaceEscrow {
    permission OpenEscrow;

    kotoage fn open(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(OpenEscrow) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
        );
    }
}
`

const compiled = await compileKotodamaProgram(source, {
  sourceName: 'escrow.ko',
})

if (!compiled.ok) {
  throw new Error(JSON.stringify(compiled.diagnostics, null, 2))
}
```

ሌሎቹ የገበያ ቦታ ጥሪዎች `ledger::escrow::accept(offer: offer)`፣ `ledger::escrow::mark_payment_sent(offer: offer)`፣ `ledger::escrow::release(offer: offer)`፣ `ledger::escrow::cancel(offer: offer)`፣ `ledger::escrow::open_dispute(offer: offer)` እና `ledger::escrow::resolve_dispute(offer: offer, buyer_amount: buyer_amount, seller_amount: seller_amount)` ናቸው። `open_offer`፣ `open_dispute` እና `resolve_dispute` በNorito ቅርጸት የተቀመጡ የማስረጃ ሃሾችን የያዘ አማራጭ `evidence` ነጋሪ እሴትም ይቀበላሉ። እያንዳንዱ ጥሪ ተዛማጁን የገበያ ቦታ ISI ወረፋ ውስጥ ያስገባል፤ ከላይ የተገለጹት የሕይወት ዑደት ደንቦችም ሳይለወጡ ይተገበራሉ።

### Kotlin እና JVM {#kotlin-and-jvm}

የ Kotlin/JVM SDK ቤተኛ escrow እንደ ብጁ መመሪያ አብነቶች ሞዴሎች። እያንዳንዱ አብነት የሚፈለጉትን መስኮች ያረጋግጣል እና በግብይት ገንቢው ጥቅም ላይ የሚውለውን ነጠላ ፕሮቶኮል-መደበኛ የክርክር ካርታ ያጋልጣል።

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val open = OpenAssetEscrowInstruction(
    escrowId = "escrow-hash",
    assetDefinition = "xor#wonderland",
    amount = "42.5",
    evidenceHashes = listOf("invoice-hash"),
)
val accept = AcceptAssetEscrowInstruction("escrow-hash")
val paid = MarkEscrowPaymentSentInstruction("escrow-hash")
val release = ReleaseAssetEscrowInstruction("escrow-hash")
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = "escrow-hash",
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("judgement-hash"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

### Swift እና iOS {#swift-and-ios}

የ Swift SDK የዋስትና መመሪያዎችን እንደ Norito JSON ጭነቶች ይገነባል። `NativeEscrowInstructionBuilders`ን በቀጥታ ይጠቀሙ ወይም መተግበሪያዎ አስቀድሞ የ`IrohaSDK` ምሳሌ ሲይዝ ተመጣጣኝ `IrohaSDK.build*Escrow*` ረዳት ይጥራ።

```swift
import IrohaSwift

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: "escrow-hash",
    assetDefinition: "xor#wonderland",
    amount: "42.5",
    evidenceHashes: ["invoice-hash"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: "escrow-hash"
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: "escrow-hash"
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: "escrow-hash"
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: "escrow-hash",
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["judgement-hash"]
)
```

የክርክር ፈቺ ፍቃድ ቶከን እንደ `NativeEscrowPermissions.canResolveEscrowDispute` ይገኛል።

## ጥያቄዎች እና ኩነቶች {#queries-and-events}

ለሁኔታ ገፆች፣ የማስታረቅ ስራዎች እና የድጋፍ መሳሪያዎች የዋስትና መጠይቆችን ይጠቀሙ -

|መጠይቅ|ዓላማ|
| --- | --- |
|`FindAssetEscrowById`|አንድ ግልጽ escrow ወይም መቆለፊያ በ`EscrowId` ያንብቡ።|
|`FindAssetEscrows`|ግልጽ የ ማስያዣ እና የመቆለፊያ መዝገቦችን ይዘርዝሩ።|
|`FindAssetEscrowsBySeller`|በሻጭ ወይም በመቆለፊያ መክፈቻ የተከፈቱ መዝገቦችን ይዘርዝሩ።|
|`FindAssetEscrowsByBuyer`|በገዢ ተቀባይነት ያላቸውን የገበያ ቦታ ማስያዣዎች ወይም መድረሻን ያነጣጠሩ መቆለፊያዎችን ይዘርዝሩ።|
|`FindAssetEscrowsByStatus`|መዝገቦችን በ `AssetEscrowStatus` ይዘርዝሩ።|

`EscrowEventFilter` ግልጽ የቤተኛ escrow እና የመቆለፊያ ክስተቶችን በescrow መታወቂያ፣ በሻጭ፣ በገዢ፣ በሁኔታ እና በክስተት-ስብስብ ጭንብል ለመከታተል መመዝገብ ይችላል። የክስተቱ ቤተሰብ `Opened`፣ `Accepted`፣ `PaymentSent`፣ `Released`፣ `Cancelled`፣ `Expired`፣ `Disputed` እና `Resolved` ያካትታል።

## የአሠራር ማስታወሻዎች {#operational-notes}

- ትላልቅ ደረሰኞችን፣ የውይይት ምዝግብ ማስታወሻዎችን፣ ፍርዶችን ወይም የኦዲት ጥቅሎችን ከ escrow መዝገብ ውጭ ያከማቹ እና ምስጠራ ሃሽዎቻቸውን እንደ ማስረጃ ያያይዙ።
- በመተግበሪያዎች ውስጥ የተረጋጋ `EscrowId` አመጣጥን ይጠቀሙ ስለዚህ ድጋሚ ሙከራዎች ለተመሳሳይ አቅርቦት የተባዙ escrows መፍጠር አይችሉም።
- `CanResolveEscrowDispute` የክርክር ሂደቱን ለሚያካሂዱ መለያዎች ወይም ሚናዎች ብቻ ይስጡ።
- ከሰንሰለት ውጪ የክፍያ ማረጋገጫን እንደ ማመልከቻ ፖሊሲ ይያዙ። Iroha የጥበቃ እና የህይወት ኡደት ሽግግሮችን ይመዘግባል; የ fiat ወይም የውጭ ክፍያ ሀዲዶችን በራሱ አያረጋግጥም።
