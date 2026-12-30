---
translation_locale: dz
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed
---

# རང་ལུགས་རྒྱུ་དངོས་ཀྱི་བར་གཏོགས་བདག་ཉར {#native-asset-escrow}

རང་ལུགས་བར་གཏོགས་བདག་ཉར་འདི་ རྩིས་དེབ་ཀྱིས་འཛིན་སྐྱོང་འཐབ་མི་ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་བདག་ཉར་འབད་ཐངས་ཅིག་ཨིན། རྒྱུ་དངོས་ཚུ་གློག་རིམ་གྱི་རྩིས་ཐོ་ཅིག་ལུ་བཏང་སྟེ་ རྩིས་ཐོ་དེ་སྲུང་ནི་ལུ་གློག་རིམ་གྱི་ཀོཌི་ལུ་མ་བརྟེན་པར་ བར་གཏོགས་བདག་ཉར་གྱི་ ISI ཚུ་གིས་རིན་ཐང་དེ་གནས་སྤེལ་ལམ་ལུགས་ཀྱི་གྲུབ་འབྲས་ངེས་གཏན་ཅན་གྱི་བདག་ཉར་རྩིས་ཐོ་ཅིག་ལུ་སྤོཝ་ཨིན། བར་གཏོགས་བདག་ཉར་གྱི་འཁོར་རིམ་ཚུ་རྩིས་དེབ་ཀྱི་ད་ལྟོའི་གནས་སྟངས་ནང་ཐོ་བཀོད་འབདཝ་ཨིན།

ཚོང་ཁྲོམ་གྱི་རྩིས་སྤྲོད་དང་ Aitai བཟུམ་གྱི་སྡེབ་ཐག་ཕྱིའི་དངུལ་སྤྲོད་མཉམ་འབྲེལ་ ལཱ་གི་གོ་རིམ་བཞིན་དངུལ་བཀག་སྡོམ་འབད་ནི་ དེ་ལས་མིང་བཀོད་མི་རྩིས་ཐོ་ཚུ་གིས་ཆ་རྐྱེན་ཚང་བའི་དཔང་པོ་འབདཝ་ད་གཏང་མི་དངུལ་སྤྲོད་ལུ་ རང་ལུགས་བར་གཏོགས་བདག་ཉར་ལག་ལེན་འཐབ། ཐོ་ཆ་མཉམ་མི་མང་གིས་མཐོང་ཚུགས་པའི་རྩིས་དེབ་ཀྱི་གནས་སྟངས་ཨིན།

## གོ་དོན་གཙོ་བོ་ཚུ {#concepts}

| གོ་དོན | འགྲེལ་བཤད |
| --- | --- |
| `EscrowId` | འབོད་མི་གིས་གདམ་མི་ཧེཤ་བསྒྲིལ་བའི་ངོ་རྟགས། ཡོངས་འབྲེལ་གུའི་བར་གཏོགས་བདག་ཉར་དང་བཀག་སྡོམ་ག་དང་ཡང་འདྲ་མི་ཆོག། |
| `AssetEscrowRecord` | བར་གཏོགས་བདག་ཉར་ཡང་ན་བཀག་སྡོམ་གཅིག་གི་ཐོ། རིགས་འདི་ `Marketplace` དང་ `Lock` ཡང་ན་ `Conditional` ཨིན། |
| བདག་ཉར་རྩིས་ཐོ | ཡོངས་འབྲེལ་གྱི་ ID དང་བར་གཏོགས་བདག་ཉར་གྱི་ ID དེ་ལས་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ལས་བཟོ་མི་གྲུབ་འབྲས་ངེས་གཏན་ཅན་གྱི་གནས་སྤེལ་ལམ་ལུགས་རྩིས་ཐོ། དེའི་ལྡེ་མིག་ག་གིས་ཡང་མི་འཆང་། |
| སྒྲུབ་བྱེད་ཀྱི་ཧེཤ | སྒྲུབ་བྱེད་ཀྱི་ཧེཤ་གིས་ རྩིས་ཤོག་དང་ ཁྲིམས་འདུན་གྱི་ཁྲིམས་བཅད་ འཕྲིན་དོན་ གསོག་འཇོག་གི་ཁ་གསལ་ཡིག་སྣོད་ཡང་ན་སྡེབ་ཐག་ཕྱིའི་སྒྲུབ་བྱེད་གཞན་ཚུ་ངོས་འཛིན་འབད་ཚུགས། སྒྲུབ་བྱེད་ཀྱི་ནང་དོན་གནད་སྡུད་ངོ་མ་བར་གཏོགས་བདག་ཉར་གྱི་ཐོ་ནང་གསོག་འཇོག་མི་འབད། |

ཐོ་ནང་བཙོང་མི་དང་ གདམ་ཁ་ཅན་གྱི་ཉོ་མི་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ འབོར་བསྡོམས་ བདག་ཉར་རྩིས་ཐོ་ འགོ་ལས་མཇུག་ཚུན་གྱི་གོ་རིམ་ནང་གི་གནས་ཚད་ བྱ་སྤྱོད་རིགས་ ལྷག་ལུས་འབོར་ཚད་ གདམ་ཁ་ཅན་གྱི་དངུལ་གཏང་དབང་ཡོད་མི་རྩིས་ཐོ་དང་དུས་ཡོལ་ཆུ་ཚོད་རྟགས་ སྒྲུབ་བྱེད་ཀྱི་ཧེཤ་ ཆ་རྐྱེན་ ཆུ་ཚོད་རྟགས་དང་གདམ་ཁ་ཅན་གྱི་ཐག་གཅོད་ཁ་གསལ་ཚུ་ཡོད།

བར་གཏོགས་བདག་ཉར་གྱི་འབོར་ཚད་འདི་ ཀླད་ཀོར་ལས་མཐོ་བའི་ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་འབོར་ཚད་ཨིན་དགོཔ་དང་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ནང་གི་ཨང་གྲངས་ཁྱད་ཚད་དང་མཐུན་དགོ། བར་གཏོགས་བདག་ཉར་ཡང་ན་བཀག་སྡོམ་ལག་ལེན་ཐོག་ཡོད་རིང་ སྤྱིར་བཏང་རྒྱུ་དངོས་སྤོ་སོར་གྱིས་བདག་ཉར་རྩིས་ཐོ་ལས་དངུལ་བཏོན་མི་ཚུགས། བཏོན་ས་འདི་འོག་ལུ་བཤད་མི་བར་གཏོགས་བདག་ཉར་གྱི་ ISI ཚུ་ཨིན། བར་གཏོགས་བདག་ཉར་ཤུགས་ལྡན་ཅིག་གིས་ལག་ལེན་འཐབ་རིང་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཐོ་ལས་བཏོན་མི་ཚུགས།

## ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར {#marketplace-escrow}

ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་གྱིས་ སྡེབ་ཐག་གུ་རྒྱུ་དངོས་གློད་ནི་དང་སྡེབ་ཐག་ཕྱི་ཁར་དངུལ་སྤྲོད་ནི་ཡང་ན་ཅ་ཆས་རྩིས་སྤྲོད་འབད་ནིའི་ལཱ་གི་རྒྱུན་རིམ་མཉམ་འབྲེལ་འབདཝ་ཨིན།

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

| ISI | གཏང་མི | གྲུབ་འབྲས |
| --- | --- | --- |
| `OpenAssetEscrow` | བཙོང་མི | བཙོང་མིའི་ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་གནས་སྤེལ་ལམ་ལུགས་ཀྱི་བདག་ཉར་ནང་བཀག་སྡོམ་འབད་དེ་ ཚོང་ཁྲོམ་གྱི་ཐོ་ `Open` ཅིག་བཟོཝ་ཨིན། |
| `AcceptAssetEscrow` | ཉོ་མི | ཉོ་མི་ཐོ་བཀོད་འབད་དེ་ `Open` ལས་ `Accepted` ལུ་བསྒྱུརཝ་ཨིན། བཙོང་མི་གིས་རང་གི་བར་གཏོགས་བདག་ཉར་རང་གིས་ངོས་ལེན་འབད་མི་ཚུགས། |
| `MarkEscrowPaymentSent` | ངོས་ལེན་གྲུབ་པའི་ཉོ་མི | ཉོ་མི་གིས་སྡེབ་ཐག་ཕྱི་ཁར་དངུལ་བཏང་ཚརཝ་ད་ `Accepted` ལས་ `PaymentSent` ལུ་བསྒྱུརཝ་ཨིན། |
| `ReleaseAssetEscrow` | བཙོང་མི | `PaymentSent` ལས་ `Released` ལུ་བསྒྱུར་ཏེ་ བར་གཏོགས་བདག་ཉར་ནང་གི་འབོར་ཚད་ཆ་ཚང་ཉོ་མི་ལུ་སྤོ་སོར་འབདཝ་ཨིན། |
| `CancelAssetEscrow` | བཙོང་མི | དངུལ་བཏང་བའི་རྟགས་མ་བཀལ་བའི་ཧེ་མ་ `Open` ཡང་ན་ `Accepted` ལས་ `Cancelled` ལུ་བསྒྱུར་ཏེ་བཙོང་མི་ལུ་དངུལ་སླར་སྤྲོད་འབདཝ་ཨིན། |
| `OpenEscrowDispute` | བཙོང་མི་ཡང་ན་ངོས་ལེན་གྲུབ་པའི་ཉོ་མི | `Accepted` ཡང་ན་ `PaymentSent` ལས་ `Disputed` ལུ་བསྒྱུར་ཏེ་སྒྲུབ་བྱེད་ཀྱི་ཧེཤ་ཚུ་མཇུག་ལུ་བཙུགསཔ་ཨིན། |
| `ResolveEscrowDispute` | `CanResolveEscrowDispute` ཡོད་མི་རྩིས་ཐོ | `Disputed` ལས་ `Resolved` ལུ་བསྒྱུར་ཏེ་འབོར་ཚད་དེ་ཉོ་མི་དང་བཙོང་མིའི་བར་ན་བགོཝ་ཨིན། |

རྩོད་རྙོགས་སེལ་སྐབས་བགོ་མི་འབོར་ཚད་ཚུ་ཀླད་ཀོར་ལས་ཉུང་མི་ཆོགཔ་དང་ `buyer_amount + seller_amount` འདི་བར་གཏོགས་བདག་ཉར་གྱི་འབོར་ཚད་དང་འདྲན་འདྲ་དགོ། ཆ་ཤས་རེའི་གནས་གོང་ཀླད་ཀོར་འབད་ཆོག་རུང་ བཀག་སྡོམ་འབད་མི་ལྷག་ལུས་ཆ་ཚང་བགོ་དགོ།

### Rust གི་དཔེ {#rust-example}

དཔེ་འདི་ནང་བཙོང་མི་དང་ཉོ་མིའི་རྩིས་ཐོ་ཧེ་མ་ལས་ཡོདཔ་དང་ རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཨང་གྲངས་ཅན་སྦེ་ཐོ་བཀོད་ཡོདཔ་ བཙོང་མི་ལུ་ལྷག་ལུས་ལངམ་ཡོདཔ་སྦེ་ཆ་བཞགཔ་ཨིན། རྩིས་ཐོ་རེ་རེ་གིས་རང་གི་ཚོང་འབྲེལ་འཐུས་རང་གིས་སྤྲོདཔ་ཨིན། `submit` འདི་ཚོང་འབྲེལ་མཐའ་བཅད་ཚར་ཞིནམ་ལས་སླར་ལོགཔ་ཨིན།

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

གྲུབ་འབྲས་ལྷག་ནི་ལུ་ [འདྲི་དཔྱད་དང་འབྱུང་རྐྱེན](#queries-and-events) ལུ་བལྟ།

## རྒྱུ་དངོས་བཀག་སྡོམ་སྤྱིར་བཏང་ {#generic-asset-locks}

རྒྱུ་དངོས་བཀག་སྡོམ་ལུ་བདག་ཉར་གྱི་ཐོ་རིགས་གཅིག་རང་ལག་ལེན་འཐབ་རུང་ འདི་ཚུ་ཉོ་མི་དང་བཙོང་མིའི་བར་གྱི་ཚོང་བསྒྲིགས་ཀྱི་གྲོས་འཆར་མེན། དེ་ཚུ་གིས་འབྱོར་སའི་རྩིས་ཐོ་ཅིག་གི་དོན་ལུ་མ་དངུལ་བཀག་སྡོམ་འབདཝ་ཨིན། གདམ་ཁ་རྐྱབ་སྟེ་མ་དངུལ་བཏོན་ནི་ལུ་དངུལ་གཏང་དབང་ཡོད་མི་རྩིས་ཐོ་སོ་སོ་ཅིག་དགོཔ་བཟོ་ཆོག།

| ISI | གཏང་མི | གྲུབ་འབྲས |
| --- | --- | --- |
| `OpenAssetLock` | འབྱུང་སའི་རྩིས་ཐོ | ཀླད་ཀོར་ལས་མཐོ་བའི་འབོར་ཚད་ཅིག་བཀག་སྡོམ་འབད་དེ་ འབྱོར་སའི་རྩིས་ཐོ་ཉོ་མི་སྦེ་ཐོ་བཀོད་འབད་ཞིནམ་ལས་གནས་ཚད་ `Locked` ལུ་བཀོདཔ་ཨིན། |
| `DrawdownAssetLock` | དངུལ་གཏང་དབང་ཡོད་མི། དེ་མ་བཀོད་པ་ཅིན་འབྱོར་སའི་རྩིས་ཐོ | བདག་ཉར་ནང་ལུས་མི་ལས་ཆ་ཤས་ཅིག་ཡང་ན་ཆ་ཚང་འབྱོར་སའི་རྩིས་ཐོ་ལུ་སྤོ་སོར་འབདཝ་ཨིན། |
| `CancelAssetLock` | བཀག་སྡོམ་འགོ་བཙུགས་མི་རྩིས་ཐོ | ཆ་གནས་ཡོད་པའི་བཀག་སྡོམ་ཆ་མེད་བཏང་སྟེ་ ལྷག་ལུས་རྩིས་ཐོ་དེ་ལུ་དངུལ་སླར་སྤྲོད་འབདཝ་ཨིན། |
| `ExpireAssetLock` | དུས་ཚད་འདས་ཤུལ་ལུ་ཚོང་འབྲེལ་གྱི་འགན་འཁུར་མི་རྩིས་ཐོ་ག་འབད་རུང་ | སྡེབ་ཚན་གྱི་དུས་ཚོད་ `expires_at_ms` ལུ་ལྷོདཔ་ད་བཀག་སྡོམ་དུས་ཡོལ་བཟོ་སྟེ་ལྷག་ལུས་དངུལ་བཀག་སྡོམ་འགོ་བཙུགས་མི་རྩིས་ཐོ་ལུ་སླར་སྤྲོད་འབདཝ་ཨིན། `expires_at_ms` མེད་མི་བཀག་སྡོམ་དུས་ཡོལ་མི་འགྱོ། |

`DrawdownAssetLock` དང་ `CancelAssetLock` གཉིས་ཆ་ར་ནང་ མིང་རྟགས་བཀོད་མི་གིས་རེ་བ་བསྐྱེད་མི་ལྷག་ལུས་འབོར་ཚད་ཡོད། ཚོང་འབྲེལ་གཞན་ཅིག་གིས་ཧེ་མ་བཀག་སྡོམ་སོར་ཡོད་པ་ཅིན་ འབོར་ཚད་མ་འདྲཝ་ལས་བཀོད་རྒྱ་མཐར་མི་འཁྱོལ། དེ་འབདཝ་ལས་ལོག་འབད་རྩོལ་བསྐྱེད་རུང་དངུལ་ཐེངས་གཉིས་སྤྲོད་མི་ཚུགས།

འབོར་ཚད་ཨ་ཙི་རང་ལུས་རུང་ `DrawdownAssetLock` གིས་ཐོ་དེ་ `Locked` ནང་བཞགཔ་ཨིན། ལྷག་ལུས་ཀླད་ཀོར་ལུ་ལྷོདཔ་ད་གནས་ཚད་ `DrawnDown` ལུ་འགྱུར་ཏེ་ཐོ་དེ་སྒོ་བསྡམ་ཨིན།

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

དུས་ཚད་ཅན་གྱི་བཀག་སྡོམ་འགོ་བཙུགསཔ་ད་ `Some(expires_at_ms)` སྤྲོད། དུས་ཚོད་དེ་འདས་ཤུལ་ལུ་རྩིས་ཐོ་ག་གིས་ཡང་ `ExpireAssetLock::new(lock_id)` ཕུལ་ཆོག།

## ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར {#conditional-escrow}

ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་གྱིས་ དཔང་འཛིན་པ་ཟེར་མི་མིང་བཀོད་རྩིས་ཐོ་ཚུ་གིས་ཐོ་ནང་གི་ཆ་རྐྱེན་ཚུ་ངེས་གཏན་མ་བཟོ་ཚུན་དངུལ་བཀག་སྡོམ་འབདཝ་ཨིན། ཕྱོགས་ག་གིས་ཡང་ལག་ཐོག་ལས་དངུལ་གཏང་མི་དགོ། མཐུན་པའི་ངེས་གཏན་དཔང་ཡིག་མཇུག་མམ་གྱིས་ཁེ་ཕན་ཐོབ་མི་ལུ་འབོར་ཚད་ཧྲིལ་བུ་སྤྲོདཔ་ཨིན།

| ISI | གཏང་མི | གྲུབ་འབྲས |
| --- | --- | --- |
| `OpenConditionalEscrow` | འབྱུང་ཁུངས་རྩིས་ཐོ | ཀླད་ཀོར་ལས་མཐོ་བའི་འབོར་ཚད་བཀག་སྡོམ་འབད་དེ་ ཁེ་ཕན་ཐོབ་མི་དང་ཆ་རྐྱེན་ དུས་ཡོལ་དུས་ཚོད་ཐོ་བཀོདཔ་ཨིན། གནས་ཚད་ `Locked` ཨིན། |
| `AttestEscrowCondition` | ཆ་རྐྱེན་ནང་མིང་བཀོད་མི་དཔང་འཛིན་པ | ཆ་རྐྱེན་ཤུལ་མམ་གྱི་གནས་གོང་ཐོ་བཀོདཔ་ཨིན། ཆ་རྐྱེན་མཇུག་མམ་གྱིས་ཁེ་ཕན་ཐོབ་མི་ལུ་དངུལ་ཆ་ཚང་བཏང་སྟེ་ `Released` བཟོཝ་ཨིན། |
| `ExpireConditionalEscrow` | དུས་ཚད་འདས་ཤུལ་ལུ་ཚོང་འབྲེལ་གྱི་འགན་འཁུར་མི་རྩིས་ཐོ་ག་འབད་རུང་ | ཁ་ཕྱེ་མི་ལུ་དངུལ་ཆ་ཚང་སླར་སྤྲོད་འབད་དེ་ `Expired` བཟོཝ་ཨིན། |

<FlowScene name="conditionalEscrow">

1. བཀག་སྡོམ་འགོ་བཙུགས་མི་གིས་ག་གིས་ཡང་མིང་རྟགས་བཀོད་མ་ཚུགས་པའི་བདག་ཉར་རྩིས་ཐོ་ནང་དངུལ་བཀག་སྡོམ་འབདཝ་ཨིན།
2. དཔང་འཛིན་པ་རེ་རེ་གིས་གོ་རིམ་བཞིན་རང་གི་ཆ་རྐྱེན་ངེས་གཏན་བཟོཝ་ཨིན།
3. ངེས་གཏན་མཇུག་མམ་བཟོཝ་ད་ཁེ་ཕན་ཐོབ་མི་ལུ་དངུལ་ཧྲིལ་བུ་སྤྲོདཔ་ཨིན།
4. དེའི་ཧེ་མ་དུས་ཚད་འདས་པ་ཅིན་ ག་གིས་ཡང་ཁ་ཕྱེ་མི་ལུ་དངུལ་སླར་སྤྲོད་འབད་བཅུག་ཚུགས།

</FlowScene>

ཆ་རྐྱེན་རིགས་གཉིས་ཡོད།

- `Oracle` གིས་དཔང་འཛིན་པ་གཅིག་དང་གོ་རིམ་ཨང་ བརྟག་དཔྱད་ཅིག་བཀོདཔ་ཨིན། བརྟག་དཔྱད་འདི་ Boolean དང་ཚིག་ཡིག་ཡང་ན་འབོར་ཚད་ཀྱི་གནས་གོང་ག་བསྡུར་རྐྱབ་མི་ `Equals` ཡང་ན་ ཚད་བཀག་ཚུན་གྱི་འབོར་ཚད་ངོས་ལེན་འབད་མི་ `QuantityAtMost` ཨིན།
- `Within` གིས་བར་གཏོགས་བདག་ཉར་འགོ་བཙུགས་མི་སྡེབ་ཚན་ལས་བརྩིས་ཏེ་དུས་ཡུན་བཟོཝ་ཨིན། བར་གཏོགས་བདག་ཉར་རེ་ལུ་མང་ཤོས་གཅིག་རེ་ཡོད་ཆོག།

ལམ་ལུགས་འདི་ཚུ་འཇུགཔ་ཨིན།

- བར་གཏོགས་བདག་ཉར་རེ་ལུ་ ID མ་འདྲ་བའི་ཆ་རྐྱེན་ 1 ལས་ 64 ཚུན་ཡོདཔ་དང་ ཉུང་ཤོས་གཅིག་ `Oracle` ཨིན་དགོ། སྒྲུབ་བྱེད་ཀྱི་ཧེཤ་ 64 ཚུན་བཀོད་ཆོག།
- གོ་རིམ་ཨང་ 1 ལས་འགོ་བཙུགས་ཏེ་བར་ན་མི་ཆད། དཔང་འཛིན་པ་ཚུ་གིས་གོ་རིམ་དེ་ལྟར་འབད་དགོ།
- གནས་གོང་བརྟག་དཔྱད་ལས་མ་འཐར་མི་ངེས་གཏན་དཔང་ཡིག་ངོས་ལེན་མི་འབད་ལ་ ག་ནི་ཡང་མི་སོར།
- དུས་ཚད་འདི་ `expires_at_ms` དང་ `Within` གྱི་དུས་ཡུན་མཇུག་གཉིས་ལས་ཧེ་མ་ག་ཨིན་མི་དེ་ཨིན། དེ་ལས་ཕར་ངེས་གཏན་དཔང་ཡིག་ངོས་ལེན་མི་འབད།
- འགོ་བཙུགས་མི་གིས་བར་གཏོགས་བདག་ཉར་ཆ་མེད་གཏང་ནི་དང་སོར་ནི་མི་འོང་།

དཔེ་འདི་ནང་མཛོད་ཁང་ཅིག་གིས་ཅ་ཆས་སྤྲོད་ཚར་བའི་ངེས་གཏན་བཟོ་ཞིནམ་ལས་ ཞིབ་དཔྱད་པ་ཅིག་གིས་དྲོད་ཚད་ཌི་གི་རི་ 8 ལས་མ་བརྒལ་བའི་སྙན་ཞུ་འབདཝ་ཨིན།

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

ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་འདི་ ཁ་དབྱེ་མ་བཏུབ་པའི་རྩིས་སྤྲོད་ཀྱི་ཆ་ཤས་གཅིག་ཡང་འོང་ཆོག། [དངུལ་འབྲེལ་ཡིག་ཆ](/dz/blockchain/financial-instruments.md#settlement) ལུ་བལྟ།

## གན་རྒྱ་གིས་ཚད་འཛིན་འབད་མི་བཀག་སྡོམ {#contract-controlled-locks}

རིག་རྩལ་གན་རྒྱ་ཅིག་གིས་རང་གིས་རྐྱངམ་ཅིག་སྤོ་ཆོག་པའི་བཀག་སྡོམ་འཆང་ཚུགས། དངུལ་སྤྲོད་མི་གིས་གན་རྒྱ་འབོད་ནི་ལུ་མིང་རྟགས་བཀོདཔ་དང་ གན་རྒྱ་གིས་ཚོང་འབྲེལ་དེ་ནང་ར་བཀག་སྡོམ་འགོ་བཙུགསཔ་ཨིན། དེ་ལས་ཕར་དངུལ་སྤྲོད་མི་དང་འབྱོར་ས་གཉིས་ཆ་ར་གིས་བཀག་སྡོམ་ལས་ཐད་ཀར་དངུལ་བཏོན་ནི་ ཆ་མེད་གཏང་ནི་དང་དུས་ཡོལ་བཟོ་ནི་མི་འོང་། བསྒྱུར་བཅོས་རེ་རེ་བཀྲམ་སྤེལ་འབད་མི་གན་རྒྱ་དེ་ར་ལས་འོང་དགོ།

Kotodama གན་རྒྱ་ཚུ་གིས་ལས་འགན་འདི་ཚུ་ལག་ལེན་འཐབ་ཨིན།

| ལས་འགན | གྲུབ་འབྲས |
| --- | --- |
| `ledger::asset_lock::open` | གན་རྒྱ་གིས་གདམ་མི་འཚོལ་རྟགས་འོག་ལུ་དངུལ་འབོར་ཅིག་བཀག་སྡོམ་འབདཝ་ཨིན། |
| `ledger::asset_lock::drawdown` | ལྷག་ལུས་ལས་ཆ་ཤས་ཅིག་ཡང་ན་ཆ་ཚང་འབྱོར་ས་ལུ་སྤྲོདཔ་ཨིན། |
| `ledger::asset_lock::cancel` | དངུལ་སྤྲོད་མི་ལུ་ལྷག་ལུས་དངུལ་སླར་སྤྲོད་འབདཝ་ཨིན། |
| `ledger::asset_lock::expire` | `expires_at_ms` འདས་ཤུལ་ལུ་ལྷག་ལུས་དངུལ་སླར་སྤྲོད་འབདཝ་ཨིན། |

`release_until_ms` གིས་གན་རྒྱ་གིས་དངུལ་སྤྲོད་ཆོག་པའི་དུས་ཚོད་མཇུག་མམ་དང་ `cancel_not_before_ms` གིས་ཆ་མེད་གཏང་ཆོག་པའི་དུས་ཚོད་དང་པ་བཟོཝ་ཨིན། གཉིས་ཆ་ར་བཀག་སྡོམ་འགོ་བཙུགསཔ་ད་གཏན་འཁེལ་བཟོཝ་ཨིན། རྩིས་ཐོ་ཅིག་གིས་གན་རྒྱ་འབོད་ནིའི་ཕྱི་ཁ་ལས་ `OpenControlledAssetLockV1` བཟུམ་གྱི་དེ་ཚུ་དང་ཆ་མཐུན་པའི་ ISI ཕུལ་བ་ཅིན་ངོས་ལེན་མི་འབད།

## རྩོད་རྙོགས་ཚུ {#disputes}

ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་ཅིག་ `Accepted` ཡང་ན་ `PaymentSent` ལས་རྩོད་རྙོགས་ལུ་འགྱོ་ཚུགས། ཐོ་ནང་བཀོད་མི་བཙོང་མི་ཡང་ན་ཉོ་མི་གིས་རྐྱངམ་ཅིག་རྩོད་རྙོགས་བཙུགས་ཆོག། རྩོད་རྙོགས་སེལ་ནི་ལུ་ སེལ་མིའི་རྩིས་ཐོ་ལུ་ཐད་ཀར་སྤྲོད་མི་ཡང་ན་འགན་ཁུར་བརྒྱུད་དེ་ཐོབ་མི་ `CanResolveEscrowDispute` དགོ།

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

## SDK ལག་ལེན {#sdk-usage}

SDK ཚུ་གིས་རང་ལུགས་བར་གཏོགས་བདག་ཉར་གྱི་ཆ་ཤས་སོ་སོ་ལུ་རྒྱབ་སྐྱོར་འབདཝ་ཨིན། Rust ལུ་རིགས་ངེས་ཅན་གྱི་གནད་སྡུད་དཔེ་གཞི་ཆ་ཚང་ཡོད།

| SDK | ལག་ལེན་འཐབ་དགོ་པའི་འབྲེལ་མཐུད | ཁྱབ་ཚད |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | བར་གཏོགས་བདག་ཉར་དང་བཀག་སྡོམ་གྱི་བཀོད་རྒྱ་ འདྲི་དཔྱད་དང་འབྱུང་རྐྱེན་ཆ་མཉམ། |
| [Python](#python-asset-locks) | `TransactionDraft` གི་ཐབས་ལམ་དང་ཞབས་ཏོག་ལེན་མིའི་ `*_and_wait` གྲོགས་རམ་ལས་འགན | སྤྱིར་བཏང་རྒྱུ་དངོས་བཀག་སྡོམ་དང་ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་ དེ་ལས་ཐོའི་འདྲི་དཔྱད། |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | `build*Instruction` ལས་འགན་དང་ `@iroha/iroha-js/kotodama-compiler` ནང་གི་ `compileKotodamaProgram` | ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་ རྒྱུ་དངོས་བཀག་སྡོམ་ཆ་མེད་གཏང་ནི་དང་ Kotodama གན་རྒྱ་ནང་བར་གཏོགས་བདག་ཉར་འབོད་ནི། |
| [Kotlin / JVM](#kotlin-and-jvm) | `org.hyperledger.iroha.sdk.core.model.instructions` ནང་གི་ `InstructionTemplate` དབྱེ་རིགས | ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར། |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` དང་ `IrohaSDK.build*Escrow*` གྲོགས་རམ་ལས་འགན | ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་དང་རྒྱུ་དངོས་བཀག་སྡོམ་ཆ་མེད་གཏང་ནི། |

གཤམ་གྱི་དཔེ་ཚུ་ནང་བཀོད་རྒྱ་བཟོ་ཐངས་གཙོ་བོར་སྟོནམ་ཨིན། རྩིས་ཐོ་ནང་མ་དངུལ་བཙུགས་ནི་དང་ མིང་རྟགས་འཛིན་སྐྱོང་དང་ཚོང་འབྲེལ་གཏང་ནི་ཚུ་ SDK རེ་རེའི་རྒྱུན་རིམ་སྤྱིར་བཏང་ལྟར་འབདཝ་ཨིན།

### Rust SDK {#rust-sdk}

རང་ལུགས་ལཱ་ཆ་ཚང་ཡང་ན་ འདྲི་དཔྱད་དང་འབྱུང་རྐྱེན་གྱི་རྒྱབ་སྐྱོར་དགོཔ་ད་ Rust SDK ལག་ལེན་འཐབ། གོང་གི་དཔེ་ཚུ་ནང་ `iroha::data_model::isi::escrow` གིས་ཚོང་ཁྲོམ་གྱི་དངུལ་གཏང་ནི་དང་ སྤྱིར་བཏང་བཀག་སྡོམ་ལས་དངུལ་བཏོན་ནི་ ཆ་རྐྱེན་ལྟར་དངུལ་གཏང་ནི་དང་རྩོད་རྙོག་སེལ་ཐངས་སྟོན་ཏེ་ཡོད།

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

`FindAssetEscrowById` ལུ་ `CanReadAllLedgerData` གནང་བ་དགོ། དེ་མེད་མི་བཙོང་མི་ཡང་ན་ཉོ་མི་གིས་རང་གི་ཐོའི་དོན་ལུ་ `FindAssetEscrowsBySeller` ཡང་ན་ `FindAssetEscrowsByBuyer` ལག་ལེན་འཐབ་ཚུགས།

### Python རྒྱུ་དངོས་བཀག་སྡོམ {#python-asset-locks}

Python SDK གིས་སྤྱིར་བཏང་རྒྱུ་དངོས་བཀག་སྡོམ་གྱི་དོན་ལུ་ཐད་ཀར་ལག་ལེན་འཐབ་ཚུགས་པའི་གྲོགས་རམ་ལས་འགན་བྱིནམ་ཨིན། ལཱ་གི་གོ་རིམ་ལྟར་དངུལ་སྤྲོད་ནི་ དངུལ་གཏང་དབང་ཡོད་མི་རྩིས་ཐོ་གིས་དངུལ་བཏོན་ནི་ ཁ་ཕྱེ་མི་གིས་ཆ་མེད་གཏང་ནི་དང་དུས་ཡོལ་སྐབས་དངུལ་སླར་སྤྲོད་ལུ་དེ་ཚུ་ལག་ལེན་འཐབ། ཞབས་ཏོག་ལེན་མིའི་རིམ་སྒྲིག་གིས་ཡོངས་འབྲེལ་གདམ་ཁ་རྐྱབ་ཨིནམ་དང་ `fee_payment` གིས་འཐུས་ག་གིས་སྤྲོད་ནི་ཨིན་ན་ཐག་བཅདཔ་ཨིན།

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

ཕྱོགས་གཉིས་ཀྱི་བཀག་སྡོམ་ལུ་ `release_authority` མ་བཙུགས། དེ་ལས་འབྱོར་སའི་རྩིས་ཐོ་གིས་ `drawdown_asset_lock` ཕུལ་ཚུགས། དངུལ་བཏོནམ་ད་ `expected_remaining_amount` མ་བཙུགས་པ་ཅིན་ ཞབས་ཏོག་ལེན་མི་གིས་དང་པ་ཐོ་ལྷག་སྟེ་ད་ལྟོའི་གནས་གོང་ལག་ལེན་འཐབ་ཨིན། `cancel_asset_lock_and_wait` ལུ་ནང་འཇུག་གནས་གོང་དེ་ཨ་རྟག་ར་དགོ།

ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་ལུ་ `open_conditional_escrow_and_wait` དང་ `attest_escrow_condition_and_wait` དེ་ལས་ `expire_conditional_escrow_and_wait` ལག་ལེན་འཐབ། `iroha_python.settlement` ནང་གི་ `OracleCondition` དང་ `DeadlineCondition` གིས་ཆ་རྐྱེན་ཚུ་བཟོ།

### JavaScript དང་ TypeScript གི་ Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK གིས་ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་གྱི་བཀོད་རྒྱ་ཐད་ཀར་བཟོཝ་ཨིན།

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

`buildExpireConditionalEscrowInstruction` གིས་དུས་ཚད་འདས་ཤུལ་གྱི་དངུལ་སླར་སྤྲོད་བཟོཝ་དང་ `buildCancelAssetLockInstruction` གིས་སྤྱིར་བཏང་རྒྱུ་དངོས་བཀག་སྡོམ་ཆ་མེད་གཏངམ་ཨིན།

ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་ལུ་ `ledger::escrow` འབོད་མི་ Kotodama གན་རྒྱ་ཅིག་ཕྱོགས་སྒྲིག་འབད།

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

ལས་འགན་གཞན་ཚུ་ `ledger::escrow::accept` དང་ `mark_payment_sent`, `cancel`, `open_dispute` དེ་ལས་ `resolve_dispute` ཨིན། [རང་ལུགས་བར་གཏོགས་བདག་ཉར་གྱི་དཔེ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) ནང་ཚོང་ཁྲོམ་གྱི་བྱ་རིམ་འགོ་ལས་མཇུག་ཚུན་སྟོནམ་ཨིན།

ཀོམ་པའི་ལར་གྱིས་ འཛུལ་སྒོ་རེ་རེའི་འཛུལ་སྤྱོད་ཀྱི་ མེ་ཊ་ཌེ་ཊ་འདི་ དེ་གིས་འབད་མི་ལཱ་ཚུ་ནང་ལས་ བཟོ་བཏོན་འབདཝ་ཨིན། དེ་འབདཝ་ལས་ འབྱུང་ཁུངས་ནང་ འཛུལ་སྤྱོད་ཀྱི་བརྡ་སྟོན་ག་ནི་ཡང་མེད། `kotoage` འཛུལ་སྒོ་རེ་རེ་གིས་ `authorize(...)` སྲིད་བྱུས་གཅིག་ གསལ་བཀོད་འབདཝ་ཨིན། འཛུལ་སྒོ་འདི་འབོ་མི་དེ་གིས་ བར་གཏོགས་བདག་ཉར་གྱི་ལཱ་རེ་རེ་ལུ་དགོ་པའི་ རྩིས་དེབ་ཀྱི་གནང་བ་ཚུ་ མི་བྱིན། གནང་བ་དེ་ཚུ་ སོ་སོ་སྦེ་ བརྟག་ཞིབ་འབདཝ་ཨིན།

### Kotlin དང་ JVM {#kotlin-and-jvm}

Kotlin/JVM SDK གིས་རང་ལུགས་བར་གཏོགས་བདག་ཉར་འདི་རང་བཟོའི་བཀོད་རྒྱའི་དཔེ་གཞི་སྦེ་བཀོདཔ་ཨིན། དཔེ་གཞི་རེ་གིས་ངེས་པར་དགོ་པའི་ས་སྒོ་ཚུ་བདེན་དཔྱད་འབད་དེ་ ཚོང་འབྲེལ་བཟོ་མི་གིས་ལག་ལེན་འཐབ་མི་ནང་འཇུག་གི་མིང་དང་གནས་གོང་སྦྲེལ་བའི་ཐོ་ཚད་ལྡན་སྟོནམ་ཨིན།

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

Android Java ལས་འབོད་མི་ཚུ་གིས་ Android བཟོ་སྐྲུན་གྲུབ་ཆས་ནང་གི་འབྲེལ་ཡོད་ `NativeEscrowInstructions.*` བཟོ་ཆས་ཚུ་ལག་ལེན་འཐབ་ཚུགས།

### Swift དང་ iOS {#swift-and-ios}

Swift SDK གིས་བར་གཏོགས་བདག་ཉར་གྱི་བཀོད་རྒྱ་ཚུ་ Norito JSON ནང་དོན་གནད་སྡུད་སྦེ་བཟོཝ་ཨིན། `NativeEscrowInstructionBuilders` ཐད་ཀར་ལག་ལེན་འཐབ། ཡང་ན་ ཁྱོད་ཀྱི་གློག་རིམ་ལུ་ `IrohaSDK` དངོས་པོ་ཅིག་ཧེ་མ་ལས་ཡོད་པ་ཅིན་ དེ་དང་ལཱ་གཅིག་འབད་མི་ `IrohaSDK.build*Escrow*` གྲོགས་རམ་ལས་འགན་འབོད།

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

`NativeEscrowInstructionBuilders.cancelAssetLock` གིས་སྤྱིར་བཏང་རྒྱུ་དངོས་བཀག་སྡོམ་ཆ་མེད་གཏངམ་ཨིན། རྩོད་རྙོག་སེལ་མིའི་གནང་བའི་ཊོ་ཀེན་འདི་ `NativeEscrowPermissions.canResolveEscrowDispute` སྦེ་ཐོབ་ཚུགས།

## འདྲི་དཔྱད་དང་འབྱུང་རྐྱེན {#queries-and-events}

གནས་ཚད་ཀྱི་ཤོག་ལེབ་དང་ མཐུན་སྒྲིག་ལཱ་དང་ རྒྱབ་སྐྱོར་ལག་ཆས་ཚུ་ལུ་བར་གཏོགས་བདག་ཉར་གྱི་འདྲི་དཔྱད་ལག་ལེན་འཐབ:

| འདྲི་དཔྱད | དམིགས་དོན | གཡོག་བཀོལ་ཆོག་མི |
| --- | --- | --- |
| `FindAssetEscrowById` | `EscrowId` གིས་བར་གཏོགས་བདག་ཉར་ཡང་ན་བཀག་སྡོམ་གཅིག་ལྷག་ནི། | `CanReadAllLedgerData` འཆང་མི |
| `FindAssetEscrows` | བར་གཏོགས་བདག་ཉར་དང་བཀག་སྡོམ་ཚུའི་ཐོ་བཏོན་ནི། | `CanReadAllLedgerData` འཆང་མི |
| `FindAssetEscrowsByStatus` | `AssetEscrowStatus` ལྟར་ཐོ་ཚུ་བཏོན་ནི། | `CanReadAllLedgerData` འཆང་མི |
| `FindAssetEscrowsBySeller` | བཙོང་མི་གིས་ཡང་ན་ བཀག་སྡོམ་འགོ་བཙུགས་མི་རྩིས་ཐོ་གིས་བཟོ་མི་ཐོ་ཚུ་བཏོན་ནི། | བཙོང་མི་དེ |
| `FindAssetEscrowsByBuyer` | ཉོ་མི་གིས་ངོས་ལེན་འབད་མི་ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་ ཡང་ན་འབྱོར་ས་ལུ་དངུལ་སྤྲོད་མི་བཀག་སྡོམ་དང་ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་ཚུའི་ཐོ་བཏོན་ནི། | ཉོ་མི་དེ |
| `FindAssetEscrowsByAssetDefinitionV1` | རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གཅིག་འཆང་མི་བར་གཏོགས་བདག་ཉར་ག་རའི་ཐོ་བཏོན་ནི། | རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་གྱི་ཇོ་བདག |

`FindAssetEscrowsByAssetDefinitionV1` འདྲི་དཔྱད་དང་པའི་ཧེ་མ་ ཇོ་བདག་གིས་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་དེའི་དོན་ལུ་ `InitializeAssetEscrowReadScopeV1` ཐེངས་གཅིག་ཕུལཝ་ཨིན།

`EscrowEventFilter` གིས་བར་གཏོགས་བདག་ཉར་གྱི་ ID དང་ བཙོང་མི་ ཉོ་མི་ གནས་ཚད་དང་འབྱུང་རྐྱེན་སྡེ་ཁག་གི་བིཊི་གདམ་རྟགས་ལྟར་ བར་གཏོགས་བདག་ཉར་དང་བཀག་སྡོམ་གྱི་འབྱུང་རྐྱེན་ཐོབ་ནིའི་ཐོ་བཀོད་འབད་ཚུགས། འབྱུང་རྐྱེན་རིགས་འདི་ནང་ `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` དང་ `Resolved` ཚུ་ཚུདཔ་ཨིན། བཀག་སྡོམ་ལས་དངུལ་བཏོནམ་ད་ `Released` བཏོནམ་ཨིན།

## བཀོལ་སྤྱོད་ཀྱི་དྲན་འཛིན {#operational-notes}

- རྩིས་ཤོག་སྦོམ་ཚུ་དང་ ཁ་བརྡའི་དྲན་ཐོ་ ཁྲིམས་བཅད་ཡང་ན་རྩིས་ཞིབ་ཀྱི་ཆག་པ་ཚུ་བར་གཏོགས་བདག་ཉར་གྱི་ཐོ་ལས་ཕྱི་ཁར་གསོག་འཇོག་འབད་དེ་ དེ་ཚུ་གི་ཧེཤ་སྒྲུབ་བྱེད་སྦེ་སྦྲགས།
- གྲོས་འཆར་གཅིག་ལུ་ལོག་འབད་རྩོལ་བསྐྱེདཔ་ད་བར་གཏོགས་བདག་ཉར་བསྐྱར་ཟློས་སྦེ་བཟོ་མི་ཚུགས་ནིའི་དོན་ལུ་ གློག་རིམ་ནང་ `EscrowId` བཏོན་ཐངས་བརྟན་ཏོག་ཏོ་ལག་ལེན་འཐབ།
- `CanResolveEscrowDispute` འདི་རྩོད་རྙོགས་ཀྱི་བྱ་རིམ་འཛིན་སྐྱོང་འཐབ་མི་རྩིས་ཐོ་ཡང་ན་འགན་ཁུར་ཚུ་ལུ་རྐྱངམ་ཅིག་སྤྲོད།
- སྡེབ་ཐག་ཕྱིའི་དངུལ་སྤྲོད་ཞིབ་དཔྱད་འདི་གློག་རིམ་གྱི་སྲིད་བྱུས་སྦེ་བརྩི། Iroha གིས་བདག་ཉར་དང་འཁོར་རིམ་འགྱུར་བ་ཚུ་ཐོ་བཀོད་འབདཝ་ཨིན། དེ་གིས་རང་སོར་ གཞུང་གིས་བཏོན་མི་དངུལ་རིགས་ཡང་ན་ཕྱིའི་དངུལ་སྤྲོད་མ་ལག་ཚུ་ཞིབ་དཔྱད་མི་འབད།
