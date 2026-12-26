---
translation_locale: dz
translation_source: /blockchain/escrow.md
translation_source_hash: 6098908ecd247e630a7b71014bf8b305ec5ca5b5db569658ce39a4bae1c95cac
translation_status: machine-validated
translation_engine: human-reviewed+reviewed-delta
---
# རང་སོའི་རྒྱུ་དངོས་ཚུ་གི་ ཉེན་སྲུང་འབད་ཐབས། {#native-asset-escrow}

ནང་སྐྱེས བར་གཏོགས་བདག་ཉར འདི་ཨང་གྲངས་རྩིས་ཀྱི་ རྒྱུ་དངོས་ཚུ་གི་དོན་ལུ་ ལེ་ཇར་གིས་ འཛིན་སྐྱོང་འབད་ཡོད་པའི་ བདག་འཛིན་ལམ་ལུགས་ཅིག་ཨིན། དེ་ཚབ་ལུ་ ལག་ལེན་གྱི་བདག་དབང་གི་རྩིས་ཐོ་ལུ་ རྒྱུ་དངོས་ཚུ་བཏང་ནི་དང་ ཐབས་ཤེས་ལག་ལེན་ཡིག་ཚང་ལུ་ བློ་གཏད་ནི་དེ་རྩིས་ཐོ་སྲུང་ནིའི་དོན་ལུ་ཨིན། བར་གཏོགས་བདག་ཉར ISIs གིས་ གནས་གོང་འདི་ གཏན་འཁེལ་ཅན གནས་སྤོ་ལམ་ལུགས བདག་ཉར རྩིས་ཐོ ལུ་སྤོ་བཤུད་འབད་ཞིནམ་ལས་ འཛམ་གླིང་གནས་སྟངས་ནང་ བར་གཏོགས་བདག་ཉར གི་ཚེ་རིང་སླར་ལོག་འབདཝ་ཨིན།

ནང་སྐྱེས བར་གཏོགས་བདག་ཉར འདི་ ཚོང་ར རྩིས་རྒྱག, Aitai-བཟོ་རྣམ སྡེབ་ཐག་ཕྱི་ཁར དངུལ་སྤྲོད མཐུན་སྒྲིག, དམིགས་ཚད་གནས བཀག་སྡོམ དང་ རྩིས་དེབ ནང་མཐོང་ཚུགས་པའི་ ཚེ་རིམ གནས་སྟངས དགོ་པའི་ ངོས་སྦྱོར་འབད་མི་དང་འབྲེལ་བའི་ ཆ་རྐྱེན་ཅན་གྱི་ བཏོན་གཏང་ནི་ཚུ་ལུ་ལག་ལེན་འཐབ།

## བསམ་འཆར་ཚུ་ {#concepts}

| བསམ་གཞི་ | འགྲེལ་བཤད། |
| --- | --- |
| `EscrowId` | འབོད་མི་གིས་སེལ་འཐུ་འབད་ཡོད་པའི་ངོས་འཛིན་འདི་གིས་ ཧེཤ་ཅིག་བསྡམ་བཞགཔ་ཨིན། བར་གཏོགས་བདག་ཉར་གྱི་ཐོ་བཀོད་ཆ་མཉམ་གྱི་བར་ན་ ཁྱད་པར་ཅན་ཅིག་འོང་དགོ། |
|`AssetEscrowRecord` |དྭངས་འཕྲོས་སྦེ་མཐོང་མི་ ཨང་གྲངས་ཅན་གྱི་ རྒྱུ་དངོས་གི་ གཏན་འཁེལ་ ཡང་ན་བཀག་སྡོམ་རྩིས་ཐོ་ |
| བདག་འཛིན་རྩིས་ཐོ་ | རིམ་སྒྲིག་ཨའི་ཌི་དང་ ཨེསི་ཀོརོ་ཨའི་ཌི་ དེ་ལས་ རྒྱུ་དངོས་ངེས་ཚིག་ལས་ འབྱུང་མི་ གཏན་འབེབས་མཐུན་སྒྲིག་རྩིས་ཐོ། |
| སྒྲུབ་བྱེད་ བསྡུས་རྟགས་ཚུ | སྒྲུབ་བྱེད་ཀྱི་ཧ་ཤི་ཚུ་གིས་ བྱུང་འཛིན་དང་ ཐག་བཅད་ བརྡ་འཕྲིན་ གསོག་འཇོག་གསལ་བསྒྲགས་ ཡང་ན་ གཞན་མི་རྒྱུན་རིམ་མེད་པའི་སྒྲུབ་བྱེད་ཚུ་ངོས་འཛིན་འབད་ཚུགས། སྒྲུབ་བྱེད་ཀྱི་ནང་དོན་གནད་སྡུད་འདི་རང་ ཨེསི་ཀོརོ་དྲན་ཐོ་ནང་ གསོག་འཇོག་འབད་དེ་མེདཔ་ཨིན། |

དྭངས་གསལ་གྱི་ཐོ་བཀོད་ཚུ་གིས་ བཙོང་མི་དང་ གདམ་ཁ་ཅན་ཉོ་མི་ རྒྱུ་དངོས་ངེས་ཚིག་ དངུལ་འབོར་ཡོངས་བསྡོམས་ བདག་འཛིན་རྩིས་ཐོ་ མི་ཚེ་འཁོར་རིམ་གནས་རིམ་ སྤྱོད་ལམ་གྱི་རིགས་ ལྷག་ལུས་དངུལ་འབོར་ གདམ་ཁ་ཅན་གྱི་གསར་བཏོན་དབང་ཚད་ གདམ་ཁ་ཅན་གྱི་དུས་ཚོད་རྫོགས་པའི་དུས་ཚོད་ སྒྲུབ་བྱེད་ཀྱི་ཧ་ཤི་ དུས་ཚོད་ཀྱི་རྟགས་མཚན་ དེ་ལས་ གདམ་ཁ་ཅན་གྱི་གྲོས་ཆོད་ཚུ་ འབག་འོང་།

བར་གཏོགས་བདག་ཉར འབོར༌ཚད༌ ཚུ་ ཕན་ཐོགས་ཡོད་པའི་ ཨང་གྲངས རྒྱུ་དངོས འབོར་ཚད་ ཨིན་དགོ་ དེ་ལས་ རྒྱུ་དངོས ངེས་ཚིག་ གི་ ཨང་གྲངས གསལ་བསྒྲགས དང་མཐུན་དགོ། བར་གཏོགས་བདག་ཉར ཡང་ན་ ལྡེ༌མིག༌ ཤུགས་ལྡན་སྦེ་ཡོདཔ་ད་ སྤྱིར་བཏང་ རྒྱུ་དངོས གནས་སོར་ གིས་ བདག་ཉར རྩིས་ཐོ སྟོངམ་བཏོན་མི་ཚུགས། བདག་ཉར ལས་ཐོན་ནིའི་ལམ་ཚུ་ འོག་ལུ་བཤད་པའི་ བར་གཏོགས་བདག་ཉར ISIs ཚུ་ཨིན།

## ཚོང་འབྲེལ་ས་ཁོངས་གི་དངུལ་ཁང་ {#marketplace-escrow}

ཁྲོམ་སྡེའི་ བཀག་ཆ་གིས་ རྒྱུན་རིམ་ནང་ རྒྱུ་དངོས་བཏོན་མི་འདི་ རྒྱུན་རིམ་ཕྱི་ཁར་ དངུལ་སྤྲོད་ནི་དང་ ཡང་ན་ སྐྱེལ་འདྲེན་གྱི་ ལཱ་གི་རྒྱུན་རིམ་དང་གཅིག་ཁར་ མཉམ་འབྲེལ་འབདཝ་ཨིན།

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

| ISI | ག་གིས་ཕུལ་ཡི་ག་ | ནུས་པ། |
| --- | --- | --- |
|`OpenAssetEscrow` |ཚོང་བཙོང་པ་ |ཚོང་པ་གི་ཨང་གྲངས་ཅན་གྱི་ རྒྱུ་དངོས་ཚུ་ ཐོ་བཀོད་ལམ་ལུགས་ནང་བཞག་ཞིནམ་ལས་ `Open` ཚོང་ཁྲོམ་གྱི་ཐོ་ཡིག་བཟོ་ཡོདཔ་ཨིན།|
| `AcceptAssetEscrow` | ཉོ་མཁན། | ཉོ་མི་འདི་དྲན་ཐོ་བཀོད་ཞིནམ་ལས་ `Open` འདི་ `Accepted` ལུ་སྤོ་བཤུད་འབདཝ་ཨིན། བཙོང་མི་གིས་ ཁོང་རའི་ བཀག་ཆ་འདི་ ངོས་ལེན་འབད་མི་ཚུགས། |
|`MarkEscrowPaymentSent` |ངོས་ལེན་འབད་མི་ཉོ་མི་ |`Accepted`ལུ་ `PaymentSent`སྦེ་སྤོ་བཤུད་འབད་ཞིནམ་ལས་ ཉོ་མི་གིས་ གྲལ་ཐིག་གི་ཕྱི་ཁར་སྤྲོད་དེ་བཏང་ཚར་བའི་ཤུལ་ལས་ཨིན། |
| `ReleaseAssetEscrow` | བཙོང་མཁན། | `PaymentSent` འདི་ `Released` ལུ་སྤོ་བཤུད་འབདཝ་ཨིནམ་དང་ ཉོ་མི་ལུ་ བཀག་ཆ་འབད་ཡོད་པའི་དངུལ་བསྡོམས་འདི་སྤོ་བཤུད་འབདཝ་ཨིན། |
| `CancelAssetEscrow` | བཙོང་མཁན། | `Open` ཡང་ན་ `Accepted` འདི་ `Cancelled` ལུ་སྤོ་བཤུད་འབདཝ་ཨིནམ་དང་ གླ་ཆ་རྟགས་མ་བཀལ་བའི་ཧེ་མ་ བཙོང་མི་ལུ་ དངུལ་ལོག་སྤྲོདཔ་ཨིན། |
| `OpenEscrowDispute` | བཙོང་པའམ་ཡང་ན་ངོས་ལེན་བྱས་པའི་ཉོ་མཁན། | `Accepted` ཡང་ན་ `PaymentSent` འདི་ `Disputed` ལུ་སྤོ་བཤུད་འབདཝ་ཨིནམ་དང་ སྒྲུབ་བྱེད་ཧ་ཤི་ཚུ་མཉམ་སྦྲགས་འབདཝ་ཨིན། |
|`ResolveEscrowDispute` |`CanResolveEscrowDispute` དང་གཅིག་ཁར་རྩིས་སྤྲོད་འབདཝ་ཨིན།|`Disputed`ལུ་ `Resolved`སྦེ་སྤོ་བཤུད་འབད་ཞིནམ་ལས་ ཉོ་མི་དང་བཙོང་མི་གི་བར་ན་ བགོ་བཀྲམ་འབད་འབདཝ་ཨིན། |

འཁྲུན་ཆོད་ཀྱི་གནས་ཚད་འདི་ མེད་ཆ མེན་དགོཔ་ཨིན་ དེ་ལས་ `buyer_amount + seller_amount` གིས་ གཏན་འཁེལ་གྱི་གནས་གོང་དང་འདྲན་འདྲ་ཨིན། ཟད་འགྲོ་བཏང་མི་རྐ་ཚུ་ ཆ་འཇོག་འབད་ཡོདཔ་ཨིན་རུང་ དབྱེ་བ་ཆ་མཉམ་གྱིས་ ཟམ་བཞག་ཡོད་པའི་ལྷག་ལུས་ལུ་རྩིས་དགོཔ་ཨིན་མས།

### Rust དཔེ་སྟོན་འབདཝ་ཨིན། {#rust-example}

དཔེ་འདི་གིས་ བཙོང་མི་དང་ཉོ་མི་གི་རྩིས་ཐོ་ཚུ་ཧེ་མ་ལས་ཡོདཔ་སྦེ་ བསམ་ཞིབ་འབདཝ་ཨིན་ རྒྱུ་དངོས་ངེས་ཚིག་འདི་ཨང་གྲངས་སྦེ་ཐོ་བཀོད་འབད་ཡོདཔ་དང་ བཙོང་མི་ལུ་ལྷག་ལུས་ལངམ་སྦེ་ཡོདཔ་ཨིན།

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

## སྤྱིར་བཏང་ རྒྱུ་དངོས་ཀྱི་བཀག་སྡོམ་ཚུ་ {#generic-asset-locks}

ཨེསི་ཀྲེཊི་ ལོཀསི་ (རྒྱུ་དངོས བཀག་སྡོམ་ཚུ) གིས་ བདག་འཛིན་གྱི་ཐོ་ཡིག་གི་དབྱེ་བ་དེ་ ལག་ལེན་འཐབ་དོ་ཡོདཔ་ཨིན་རུང་ ཁོང་ཉོ་མི་དང་བཙོང་མི་གིས་ གྲོས་འདེབས་མ་འབད་བར་སྡོད་ཡོདཔ་ཨིན། ཁོང་གིས་ འོང་སའི་རྩིས་ཐོ་གི་དོན་ལུ་ མ་དངུལ་ཚུ་ལྡོག་སྟེ་བཞག་དོ་ཡོདཔ་མ་ཚད་ མ་དངུལ་བཏོན་ནིའི་དོན་ལུ་ རང་སོའི་དབང་འཛིན་ཅིག་ལུ་ དགོངས་ཞུ་འབད་དགོཔ་ཨིན།

| ISI | ག་གིས་ཕུལ་ཡི་ག་ | ནུས་པ། |
| --- | --- | --- |
|`OpenAssetLock` |གཞི་རྟེན་རྩིས་ཐོ་ |གྲུབ་འབྲས་ཐོན་པའི་དངུལ་ཕོགས་འབད། ཐོ་བཀོད་འབད་སའི་ས་ཁོངས་འདི་ གཏན་འཁེལ་གྱི་ཉོ་མི་སྦེ་རྩིས་རྐྱབ་ཞིནམ་ལས་ གནས་སྟངས་དེ་ `Locked` ལུ་ གཞི་སྒྲིག་འབདཝ་ཨིན།|
| `DrawdownAssetLock` | བཏོན་གཏང་དབང་ཚད་ ཡང་ན་ བཏོན་གཏང་དབང་ཚད་གཞི་སྒྲིག་མ་འབད་བའི་སྐབས་ འགྲོ་ཡུལ་ | ལྷག་ལུས་བདག་འཛིན་གྱི་ཆ་ཤས་ཡང་ན་ཆ་མཉམ་ འགྲོ་ཡུལ་ལུ་སྤོ་བཤུད་འབདཝ་ཨིན། |
|`CancelAssetLock` |ལོགསི་སྒོ་ཕྱེ་པ་ |ལཱ་འབད་ཡོད་པའི་བཀག་སྡོམ་ཅིག་ ཆ་མེད་གཏང་ནི་དང་ ལྷག་ལུས་ཡོད་མི་དེ་ སྒོ་ཕྱེ་མི་ལུ་ལོག་གཏངམ་ཨིན། |
|`ExpireAssetLock` |ཚོང་འབྲེལ་གྱི་དབང་འཛིན་ཚུ་ དུས་ཡུན་ཚང་བའི་ཤུལ་ལས་ |ཧེ་མ་ `expires_at_ms` ལུ་བཀག་སྡོམ་བཙུགས་ཏེ་བཞག་མི་དེ་མཇུག་བསྡུ་ཞིནམ་ལས་ ལྷག་ལུས་ཀྱི་དངུལ་དེ་ སྒོ་ཕྱེ་མི་ལུ་ལོག་གཏངམ་ཨིན། |

`DrawdownAssetLock` གིས་ཐོ་ཡིག་འདི་ `Locked` ལུ་བཞག་དོ་ཡོདཔ་ད་ གནས་གོང་ཅིག་ར་ བཞག་ཡོདཔ་ཨིན། ལྷག་ལུས་ཡོད་མི་དེ་ ༠ ལུ་ལྷོད་པའི་བསྒང་ལས་ གནས་སྟངས་དེ་ `DrawnDown` སྦེ་འགྱུར་ཏེ་ ཐོ་བཀོད་འབད་ཚར་འོང་།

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

Python གིས་ ད་ལྟོ་ སྤྱིར་བཏང་བཀག་སྡོམ་ཚུ་གི་དོན་ལུ་ མཐོ་རིམ་གྱི་རོགས་རམ་ལས་རིམ་ཚུ་ བྱིནམ་ཨིན་: `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, དང་ `expire_asset_lock`། Python ལས་ ཚོང་ར་དང་ ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་གྱི་དོན་ལུ་ SDK གི་ JSON ཐར་ཐབས་ལམ་བརྒྱུད་དེ་ ཚད་ལྡན་ `InstructionBox` JSON ལག་ལེན་འཐབ། ཡང་ན་ བར་གཏོགས་བདག་ཉར་གྱི་བཟོ་བྱེད་ཨང་དང་པ་ཚུ་བྱིན་མི་ SDK ཅིག་བརྒྱུད་དེ་ ཕུལ།

## འཐབ་འཛིང་ {#disputes}

ཚོང་འབྲེལ་ས་ཁོངས་གི་གཏའ་མ་གིས་ རྩོད་གཞི་འདི་ `Accepted` ཡང་ན་ `PaymentSent` ལས་བཙུགས་ཚུགས། ཐོ་བཀོད་འབད་མི་བཙོང་མི་དང་ཉོ་མི་རྐྱངམ་གཅིག་གིས་ རྩོད་གཞི་དེ་ཕྱེ་ཚུགས། གྲོས་ཐག་བཅད་ནི་ལུ་ དགོཔ་ཨིན། `CanResolveEscrowDispute` འདི་ ཡང་ཅིན་ སེལ་བྱེདརྩིས་ཐོ་ལུ་ཐད་ཀར་དུ་བྱིན་པའམ། ཡང་ན་འགན་ཁུར་གྱི་ཐོག་ལས་ཐོབ་ཡོདཔ་ཨིན།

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

## ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་ {#conditional-escrow}

ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་གྱིས་ ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་ཅིག་ ཁེ་ཕན་ལེན་མི་ཅིག་གི་དོན་ལུ་ བཀག་སྡོམ་འབད་དེ་ ཆ་རྐྱེན་རེ་རེ་ གོ་རིམ་བཞིན་དུ་ གྲུབ་པའི་ཤུལ་ལས་རྐྱངམ་ཅིག་ བཏོན་གཏངམ་ཨིན། ཆ་རྐྱེན་རེ་རེ་གིས་ ངོས་སྦྱོར་འབད་མིའི་རྩིས་ཐོ་དང་ རྩིས་དེབ་ཀྱིས་ དཔྱད་ཞིབ་འབད་མི་ བརྟག་ཚད་ཅིག་ (དབྱེ་བ་ཅན་གྱི་གནས་གོང་ཅིག་ལུ་ `Equals` ཡང་ན་ མཐའ་ཚད་ཅིག་ལུ་ `QuantityAtMost`) དེ་ལས་ གཅིག་ལས་འགོ་བཙུགས་པའི་ གོ་རིམ་ཨང་ཚུ་ བཀོདཔ་ཨིན། གདམ་ཁ་ཅན་གྱི་ རྩིས་དེབ་དུས་ཚོད་ཀྱི་བར་མཚམས་ཅིག་གིས་ ངོས་སྦྱོར་ཆ་མཉམ་ལུ་ ཚད་འཛིན་འབདཝ་ཨིན།

| ISI | འབོད་མི | ནུས་པ། |
| --- | --- | --- |
| `OpenConditionalEscrow` | ཁ་ཕྱེ་མི | འགྱུར་མེད་ཆ་རྐྱེན་ཚུ་དང་ ངེས་གཏན་གྱི་དུས་ཡོལ་ཅིག་དང་གཅིག་ཁར་ དངུལ་འབོར་འདི་ བྱ་རིམ་བདག་ཉར་ནང་ བཀག་སྡོམ་འབདཝ་ཨིན། |
| `AttestEscrowCondition` | ཆ་རྐྱེན་གྱི་ངོས་སྦྱོར་འབད་མི | ཆ་རྐྱེན་ཤུལ་མའི་དོན་ལུ་ `Bool`, `Text`, ཡང་ན་ `Quantity` གནས་གོང་ཅིག་ བྱིནམ་ཨིན། ཆ་རྐྱེན་མཐའ་མ་ གྲུབ་པའི་སྐབས་ བར་གཏོགས་བདག་ཉར་འདི་ ཁེ་ཕན་ལེན་མི་ལུ་ བཏོན་གཏངམ་ཨིན། |
| `ExpireConditionalEscrow` | རྩིས་ཐོ་གང་རུང་ | བར་གཏོགས་བདག་ཉར་འདི་ བཏོན་གཏང་མ་འབད་བ་ཅིན་ དུས་ཡོལ་བའི་ཤུལ་ལས་ ཁ་ཕྱེ་མི་ལུ་ དངུལ་སླར་སྤྲོདཔ་ཨིན། |

## SDK ལག་ལེན་འཐབ་ནི་ {#sdk-usage}

བར་གཏོགས་བདག་ཉར རྒྱབ་སྐྱོར འདི་ SDKs སོ་སོ་ནང་མ་འདྲཝ་སྦེ་བཏོནམ་ཨིན། Rust ལུ་ ཚད་ལྡན དབྱེ་བ་ཅན གནད་སྡུད དཔེ་ཚད ཡོད། Python གིས་ ད་ལྟོ་ སྤྱིར་བཏང རྒྱུ་དངོས-བཀག་སྡོམ རོགས་ལས་རིམ ཚུ་བཏོནམ་ཨིན། JavaScript དང་ TypeScript གིས་ Kotodama བར་གཏོགས་བདག་ཉར མགྲོན་སྐྱོང་གློག་འཕྲུལ ལས་རིམ་འབོད ལག་ལེན་འཐབ། Kotlin/JVM དང་ Swift གིས་ ཚོང་ར བར་གཏོགས་བདག་ཉར ལུ་ དབྱེ་བ་ཅན ནང་དོན་གནད་སྡུད བཟོ་བྱེད སྤྲོདཔ་ཨིན།

| SDK | ཁ་ཐོག་འདི་ལག་ལེན་འཐབ། | ཁྱབ་ཁོངས། |
| --- | --- | --- |
| [Rust](#rust-sdk) |`iroha::data_model::isi::escrow` |ཚོང་ཁང་གི་བར་གཏོགས་བདག་ཉར་ཐོ་བཀོད་, སྤྱིར་བཏང་བཀག་སྡོམ་ཚུ་, ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་, དྲི་བཀོད་དང་ བྱུང་རྐྱེན་ཚུ། |
| [Python](#python-asset-locks) |`Instruction.open_asset_lock`, `TransactionDraft.open_asset_lock`, དེ་ལས་མགྲོན་པ་ `*_and_wait` ཚུ་གི་ཆ་རོགས་འབད་མི་ཚུ་ |སྤྱིར་བཏང་གི་རྒྱུ་དངོས་ཀྱི་བཀག་སྡོམ་ཚུ། ཚོང་འབྲེལ་ས་ཁོངས་དང་ ཆ་རྐྱེན་ཅན་གྱི་བར་གཏོགས་བདག་ཉར་གྱི་རོགས་རམ་ལས་རིམ་ཚུ་ ད་ལྟོ་ཚུན་ Python གི་ཨང་དང་པའི་ཐབས་ལམ་ཚུ་ མེན། |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) |`compileKotodamaProgram` ལས་ `@iroha/iroha-js/kotodama-compiler` |Kotodama ལས་བྱེདཔ་ཚུ་གི་ནང་འཁོད་ལུ་ བར་གཏོགས་བདག་ཉར འགོ་འདྲེན་འཐབ་མི་ གྱི་ཁ་འབད། |
| [Kotlin / JVM](#kotlin-and-jvm) |`org.hyperledger.iroha.sdk.core.model.instructions` ནང་གི་ `InstructionTemplate` དབྱེ་བ་ཚུ་ |ཚོང་ཁང་གི་བར་གཏོགས་བདག་ཉར་གྱི་ སྲོལ་སྒྲིག་བཀོད་རྒྱའི་ཚད་ཡིག་ཚུ་ ཨིན།|
| [Swift / iOS](#swift-and-ios) |`NativeEscrowInstructionBuilders`དང་ `IrohaSDK.build*Escrow*` ཆ་རོགས་འབད་མི་ཚུ་|ཚོང་འབྲེལ་ས་ཁོངས་ཀྱི་བར་གཏོགས་བདག་ཉར་གྱི་ Norito JSON བཀོད་རྒྱའི་ནང་དོན་གནད་སྡུད་ཚུ། |

འོག་གི་དཔེ་སྟོན་འདི་ བརྡ་བཀོད་བཟོ་སྐྲུན་ལུ་ གཙོ་བོར་བཏོན་དོ་ཡོདཔ་ཨིན། རྩིས་ཐོ་དངུལ་, ལག་ལེན་འཛིན་སྐྱོང་དང་ བྱ་སྟབས་མ་བདེཝ་ཚུ་ བཏབ་ནི་དེ་ SDK གྱི་ཐད་ཁར་ རང་བཞིན་གནས་སྟངས་དང་འཁྲིལ་ཏེ་ཨིན་མས།

### Rust SDK {#rust-sdk}

ཁྱོད་ལུ་ རང་བཞིན་གྱི་ཁྱབ་ཚད་ཆ་ཚང་ ཡང་ན་ དྲི་བ་/དོན་རྐྱེན་ཚུ་གི་ རྒྱབ་སྐྱོར་དགོ་པའི་སྐབས་ Rust SDK ལག་ལེན་འཐབ། གོང་གི་དཔེ་ཚུ་གིས་ `iroha::data_model::isi::escrow` དང་གཅིག་ཁར་ ཚོང་ར་གི་བཏོན་གཏང་ནི་དང་ སྤྱིར་བཏང་བཀག་སྡོམ་ལས་དངུལ་བཏོན་ནི་ དེ་ལས་ རྩོད་རྙོགས་སེལ་ཐབས་ཚུ་ སྟོནམ་ཨིན།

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

### Python རྒྱུ་དངོས་ཀྱི་བཀག་སྡོམ་ཚུ་ {#python-asset-locks}

Python SDK གིས་ ཨང་དང་པ་གི་ རྒྱབ་སྐྱོར་ཚུ་ལུ་ སྤྱིར་བཏང་ནོར་གྱི་བཀག་སྡོམ་ཚུ་གི་དོན་ལུ་ གསལ་སྟོན་འབདཝ་ཨིན། འདི་ཚུ་ མཚམས་འཇོག་དབང་འཛིན་གྱིས་བཏོན་མི་དངུལ་ཕོགས་དང་ སྒོ་བསྡམ་མི་ཚུ་གིས་ ཆ་མེད་གཏང་ནི་དང་ དུས་ཡུན་ཚང་བའི་རྒྱབ་སྐྱོར་ཚུ་གི་དོན་ལུ་ ལག་ལེན་འཐབ་དགོ།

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

ཐོ་བཀོད་རྒྱབ་སྐྱོར་གྱི་དོན་ལུ་ `release_authority` བཏོན་གཏང་། ཤུལ་མའི་རྩིས་ཐོ་དེ་ `drawdown_asset_lock` ཕུལ་ཚུགས།

### JavaScript དང་TypeScript Kotodama {#javascript-and-typescript-kotodama}

JavaScript SDK གིས་ ད་རེས་ ཐད་ཀར་དུ་ རང་སོའི་བར་གཏོགས་བདག་ཉར གི་ཚོང་འབྲེལ་བཟོ་སྐྲུན་འབད་མི་ཚུ་ལུ་ གསལ་སྟོན་མ་འབདཝ་ཨིན། JavaScript ཡང་ན་ TypeScript གི་ལག་ལེན་ཚུ་གི་དོན་ལུ་ Kotodama ཀྱི་འཆིང་ཡིག་ཚུ་སྤེལ་འབད་ནིའི་དོན་ལས་ Kotodama སྒྲིག་སྒྲོམ་དང་གཅིག་ཁར་བར་གཏོགས་བདག་ཉར གི་མགྲོན་པོ་གི་འབོ་ནི་ཚུ་ བསྡུ་སྒྲིག་འབད།

ཀོམ་པའི་ལར་གྱིས་ འཛུལ་སྒོ་རེ་རེའི་འཛུལ་སྤྱོད་ཀྱི་ མེ་ཊ་ཌེ་ཊ་འདི་ དེ་གིས་འབད་མི་ལཱ་ཚུ་ནང་ལས་ བཟོ་བཏོན་འབདཝ་ཨིན། དེ་འབདཝ་ལས་ འབྱུང་ཁུངས་ནང་ འཛུལ་སྤྱོད་ཀྱི་བརྡ་སྟོན་ག་ནི་ཡང་མེད། `kotoage` འཛུལ་སྒོ་རེ་རེ་གིས་ `authorize(...)` སྲིད་བྱུས་གཅིག་ གསལ་བཀོད་འབདཝ་ཨིན། འཛུལ་སྒོ་འདི་འབོ་མི་དེ་གིས་ བར་གཏོགས་བདག་ཉར་གྱི་ལཱ་རེ་རེ་ལུ་དགོ་པའི་ རྩིས་དེབ་ཀྱི་གནང་བ་ཚུ་ མི་བྱིན། གནང་བ་དེ་ཚུ་ སོ་སོ་སྦེ་ བརྟག་ཞིབ་འབདཝ་ཨིན།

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

ཚོང་ར་གི་འབོད་བརྡ་གཞན་ཚུ་ `ledger::escrow::accept(offer: offer)`, `ledger::escrow::mark_payment_sent(offer: offer)`, `ledger::escrow::release(offer: offer)`, `ledger::escrow::cancel(offer: offer)`, `ledger::escrow::open_dispute(offer: offer)` དང་ `ledger::escrow::resolve_dispute(offer: offer, buyer_amount: buyer_amount, seller_amount: seller_amount)` ཚུ་ཨིན། `open_offer`, `open_dispute` དང་ `resolve_dispute` གིས་ Norito གིས་ཨང་སྒྲིག་འབད་ཡོད་པའི་ སྒྲུབ་བྱེད་ཧེཤ་ཚུ་ཡོད་པའི་ གདམ་ཁ་ཅན་གྱི་ `evidence` ནང་འཇུག་གནས་གོང་ཡང་ ངོས་ལེན་འབདཝ་ཨིན། འབོད་བརྡ་རེ་རེ་གིས་ མཐུན་སྒྲིག་ཅན་གྱི་ཚོང་ར་ ISI འདི་ གྲལ་རིམ་ནང་བཙུགསཔ་ཨིན། གོང་གི་ཚེ་རིམ་གྱི་ལམ་ལུགས་ཚུ་ བསྒྱུར་བཅོས་མེད་པར་ ལག་ལེན་འཐབ་ཨིན།

### Kotlin དང་ JVM {#kotlin-and-jvm}

Kotlin/JVM SDK གིས་ རང་བཞིན་གྱི་བཀོད་རྒྱ་ཊེམ་པེལེཊི་སྦེ་ ས་གནས་ཀྱི་ཨེསི་ཀོརོ་འདི་ དཔེ་སྟོན་འབདཝ་ཨིན། ཊེམ་པེལེཊི་རེ་རེ་གིས་ དགོས་མཁོའི་ས་སྒོ་ཚུ་ བདེན་དཔྱད་འབདཝ་ཨིནམ་དང་ བརྗེ་སོར་བཟོ་བསྐྲུན་པ་གིས་ལག་ལེན་འཐབ་མི་ ཚད་ལྡན་སྒྲུབ་བྱེད་སབ་ཁྲ་འདི་ གསལ་སྟོན་འབདཝ་ཨིན།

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

### Swift དང་ iOS {#swift-and-ios}

འདི་ཚུ་ Swift SDK སྦ་སྒོའི་བཀོད་རྒྱ་ཚུ་བཟོ་ནི་ཨིནམ་ད་ Norito JSON ནང་དོན་གནད་སྡུད་གྱི་ཡོ་ཆས་ཚུ་ ལག་ལེན་འཐབ་ནི་ `NativeEscrowInstructionBuilders` ཐད་ཀར་དུ་ ཡང་ན་ དེ་དང་འདྲན་འདྲ་སྦེ་འབོ་འབད། `IrohaSDK.build*Escrow*` གྲོགས་རམ་འབད་ཐབས། ཁྱོད་ཀྱི་ལག་ལེན་འདི་ ལག་ལེན་འཐབ་ཡོད་པའི་བསྒང་ལས་ `IrohaSDK` གནད་དོན་འདི་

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

རྩོད་རྙོགས་སེལ་ཐབས་གནང་བ་རྟགས་མཚན་འདི་ `NativeEscrowPermissions.canResolveEscrowDispute` བཟུམ་སྦེ་འཐོབ་ཚུགས།

## དྲི་བཀོད་དང་བྱུང་རྐྱེན་ཚུ་ {#queries-and-events}

གནས་ཚད་ཤོག་ལེབ་དང་ མཐུན་སྒྲིག་ལཱ་ཚུ་ དེ་ལས་ རྒྱབ་སྐྱོར་ལག་ཆས་ཚུ་གི་དོན་ལུ་ ཨེསི་ཀོརོ་འདྲི་དཔྱད་ཚུ་ལག་ལེན་འཐབ།

| འདྲི་དཔྱད་ | དམིགས་ཡུལ། |
| --- | --- |
|`FindAssetEscrowById` |`EscrowId` ལུ་ གསལ་ཏོག་ཏོ་གི་བར་གཏོགས་བདག་ཉར་ ཡང་ན་བཀག་སྡོམ་ཅིག་བཀླག་དགོ། |
|`FindAssetEscrows` |དྭངས་འཕྲོས་འཕྲོས་སྦེ་ཡོད་མི་ གཏན་འཁེལ་གྱི་ཐོ་ཡིག་དང་ལྡནམ་སྦེ་བཏོན་ཐབས།|
|`FindAssetEscrowsBySeller` |ཚོང་པ་ ཡང་ན་བཀག་སྡོམ་ཕྱེ་མི་གིས་སྒོ་ཕྱེས་པའི་ཐོ་ཡིག་ཚུ་བཏོན་དགོ། |
|`FindAssetEscrowsByBuyer` |ཚོང་ཁང་གི་ཚོང་ཁང་ནང་ཉོ་མི་གིས་ཁས་ལེན་འབད་ཡོད་པའི་བར་གཏོགས་བདག་ཉར་ཚུ་ ཡོངས་བསྡོམས་རྐྱབས། ཡང་ན་ དམིགས་ཡུལ་ཅིག་ལུ་དམིགས་ཏེ་ ལྕགས་ཐག་འབད། |
| `FindAssetEscrowsByStatus` | `AssetEscrowStatus` གིས་ཐོ་བཀོད་ཐོ་བཀོད་འབད། |

`EscrowEventFilter` གིས་ བར་གཏོགས་བདག་ཉར་གྱི་ངོས་འཛིན་ བཙོང་མི་ ཉོ་མི་ གནས་ཚད་ དེ་ལས་ བྱུང་རྐྱེན་ཆ་ཚན་གྱི་གདོང་ཁེབས་ཚུ་གི་ཐོག་ལས་ དྭངས་གསལ་གྱི་ ནང་སྐྱེས་བར་གཏོགས་བདག་ཉར་དང་ བཀག་སྡོམ་གྱི་བྱུང་རྐྱེན་ཚུ་ལུ་ མིང་ཐོ་བཀོད་ཚུགས། བྱུང་རྐྱེན་གྱི་རིགས་ཚན་འདི་ནང་ `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, དང་ `Resolved` ཚུ་ཚུདཔ་ཨིན།

## ལག་ལེན་གྱི་ཐོ་ཚུ་ {#operational-notes}

- བྱུང་འཛིན་སྦོམ་དང་ ཁ་སླབ་དྲན་ཐོ་ འཁྲུན་ཆོད་ ཡང་ན་ རྩིས་ཞིབ་བང་སྒྲིག་ཚུ་ ཨེསི་ཀོརོ་ཐོ་བཀོད་ཀྱི་ཕྱི་ཁར་ གསོག་འཇོག་འབད་དེ་ དེ་ཚུ་གི་ཧ་ཤི་ཚུ་ སྒྲུབ་བྱེད་སྦེ་ མཉམ་སྦྲགས་འབད།
- གྲོས་འདེབས་ཚུ་ནང་ `EscrowId` ཡུན་བརྟན་སྦེ་བཏོན་ནི་དེ་ ལག་ལེན་འཐབ་ཡོདཔ་ལས་ བསྐྱར་ཞིབ་འབད་ནི་དེ་གིས་ གྲོས་འདེབས་གཅིག་གི་དོན་ལུ་ ཨེབ་ལྡོག་བཟོ་མི་ཚུགས།
- `CanResolveEscrowDispute` འདི་ རྩོད་གཞི་བྱ་རིམ་ལག་ལེན་འཐབ་མི་ རྩིས་ཐོ་ཡང་ན་འགན་ཁུར་ཚུ་ལུ་རྐྱངམ་ཅིག་བྱིན།
- རིམ་སྒྲིག་ལས་ཕྱི་ཁའི་དངུལ་སྤྲོད་བདེན་དཔྱད་འདི་ ཞུ་ཡིག་སྲིད་བྱུས་སྦེ་བརྩི་དགོ། Iroha གིས་ བདག་འཛིན་དང་ མི་ཚེའི་འཁོར་རིམ་གྱི་ འགྱུར་བ་ཚུ་ ཐོ་བཀོད་འབདཝ་ཨིན། དེ་གིས་ ཕིཊི་ཡང་ན་ ཕྱིའི་དངུལ་སྤྲོད་ཀྱི་ རེ་ལི་ཚུ་ རང་སོའི་ཐོག་ལས་ བདེན་དཔྱད་མི་འབད།
