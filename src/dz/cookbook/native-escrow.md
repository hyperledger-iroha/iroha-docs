---
translation_locale: dz
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+human-reviewed+claude-opus-5-5
---

# རང་ལུགས་རྒྱུ་དངོས་ཀྱི་བར་གཏོགས་བདག་ཉར {#native-asset-escrow}

## གྲུབ་འབྲས {#outcome}

ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་དང་འབྱོར་ས་ངེས་བཟུང་འབད་མི་རྒྱུ་དངོས་བཀག་སྡོམ་གཉིས་ལས་གཅིག་གདམ། Rust ཡང་ན་ Python གྱིས་ད་ལྟོའི་རིགས་ངེས་ཅན་གྱི་འཁོར་རིམ་ལག་བསྟར་འབད། བཀག་སྡོམ་ལུ་ལོག་འབད་རྩོལ་བསྐྱེད་རེ་ལུ་ ཁྱོད་ཀྱིས་དངོས་སུ་མཐོང་མི་ལྷག་ལུས་ཀྱི་འབོར་ཚད་དང་སྦྲེལ། JavaScript ལས་ Kotodama གི་རང་ལུགས་བར་གཏོགས་བདག་ཉར་འབྲེལ་མཐུད་ཕྱོགས་སྒྲིག་འབད།

## སྔོན་དགོས {#prerequisites}

- ཨང་གྲངས་ཅན་གྱི་རྒྱུ་དངོས་ཀྱི་རིགས་ངེས་འཛིན་ཅིག་དང་ འབོར་ཚད་ལངམ་སྦེ་ཡོད་མི་ཁ་ཕྱེ་མི་/བཙོང་མི་ཅིག།
- རིམ་པ་ཕུལ་མི་རྩ་ཕན་རེ་ལུ་དངུལ་བཙུགས་ཡོད་པའི་ལྡེ་མིག་རྐྱང་པའི་ I105 རྩིས་ཐོ་རེ། རྩ་ཕན་རེ་རེ་གིས་རང་སོའི་ཚོང་འབྲེལ་གྱི་ཡོངས་འབྲེལ་འཐུས་སྤྲོདཔ་ཨིན།
- Iroha ཀོ་མིཊི་ `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` ལས་ད་ལྟོའི་ Rust ཡང་ན་ Python SDK།
- JavaScript ཕྱོགས་སྒྲིག་པའི་དཔེ་ལུ་ Node.js 24 དང་ ས་གནས་ལུ་བཟོ་སྐྲུན་འབད་མི་ `@iroha/iroha-js` ཐུམ་སྒྲིལ་དང་དེའི་རང་ལུགས་ `iroha_js_host` དགོ། [JavaScript SDK འབྱུང་ཁུངས་ལས་བཟོ་སྐྲུན་འབད་ནིའི་གཞི་སྒྲིག](/dz/guide/tutorials/javascript.md#build-from-source) ལྟར་འབད། བརྡ་འཚོལ་པའི་དོན་ལུ་བཟོ་སྐྲུན་འབདཝ་ད་ རང་ལུགས་ཧོསཊི་མངོན་གསལ་འབད་ནིའི་ཚབ་ལུ་ `compilerUrl` བྱིན་དགོ།
- [Iroha འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལས་བཟོ་མི་ས་གནས་ཡོངས་འབྲེལ་ཡང་ན་རྩ་ཕན་ཚུ་གིས་རྒྱུ་དངོས་འཆང་སའི་ཡོངས་འབྲེལ་གཞན་ཅིག། རྒྱུ་དངོས་ཀྱི་སྲིད་བྱུས་ལས་གནང་བ་ཡོད་པ་ཅིན་ཇོ་བདག་ཚུ་གིས་འཁོར་རིམ་སྤྱིར་བཏང་ལག་ལེན་འཐབ་ཚུགས། རྩོད་ཉོགས་སེལ་ནི་ལུ་ཡོངས་ཁྱབ་ `CanResolveEscrowDispute` གནང་བ་དགོ།

ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་གྱི་དཔེ་གཞི་ནང་ བཙོང་མི་ ཉོ་མི་ སྡེབ་ཐག་གི་ཕྱི་ཁར་དངུལ་སྤྲོད་ནི་དང་བདག་ཉར་ལས་གཏང་ནི་ཚུ་ཚུདཔ་ཨིན། སྤྱིར་བཏང་བཀག་སྡོམ་ནང་འབྱོར་ས་བཀོདཔ་ཨིནམ་དང་ དགོ་པ་ཅིན་གཏང་དབང་ཡོད་མི་རྩིས་ཐོ་སོ་སོ་ཅིག་བཀོད་ཆོག། ཆ་ཤས་ཅིག་བཏོན་ནི་ ཆ་མེད་གཏང་ནི་དང་དུས་ཡུན་རྫོགས་ནི་ཚུ་ལུ་རྒྱབ་སྐྱོར་ཡོད།

## རིམ་པ་ཚུ {#steps}

### 1. Rust གིས་ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་མཇུག་བསྡུ། {#_1-complete-a-marketplace-escrow-with-rust}

ལས་འགན་འདི་གིས་རིགས་ངེས་ཅན་གྱི་ ID དང་ཞབས་ཏོག་ལེན་མི་ངོ་མ་ཚུ་ལེནམ་ཨིན། ཆ་ཕྲན་ 40 གི་བར་གཏོགས་བདག་ཉར་ཁ་ཕྱེ་ ཉོ་མི་ལུ་ངོས་ལེན་འབད་བཅུག་སྟེ་སྡེབ་ཐག་ཕྱི་ཁར་དངུལ་སྤྲོད་ཡོད་པའི་རྟགས་བཀལ་བཅུག་ཞིནམ་ལས་ བཙོང་མི་ལུ་བདག་ཉར་ལས་གློད་བཅུགཔ་ཨིན། ཕུལ་ཐེངས་རེ་ལུ་ `FeePaymentIntent` ཐོག་ལས་འགན་འཁུར་མི་རྩིས་ཐོ་དེ་འཐུས་སྤྲོད་མི་སྦེ་བཀོདཔ་དང་ ཚོང་འབྲེལ་ Applied འགྱོ་ཞིནམ་ལས་ `submit` ལས་ལན་ཐོབ་ཨིན།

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

`EscrowId::new(Hash::new("your-offer-name"))` གིས་མིང་ཅིག་ལས་བར་གཏོགས་བདག་ཉར་གྱི་ ID བཏོནམ་ཨིན། བདག་ཉར་རྩིས་ཐོ་དེ་རྩིས་དེབ་ཀྱིས་འཛིན་སྐྱོང་འཐབ་ཨིན། རྒྱུ་དངོས་སྤོ་སོར་སྤྱིར་བཏང་གི་གནང་བའི་ཊོ་ཀེན་སྤྲོད་རུང་ བར་གཏོགས་བདག་ཉར་གྱི་འཁོར་རིམ་ཕྱི་ཁ་ལས་ད་ལྟོ་བདག་ཉར་འོག་ལུ་ཡོད་མི་རྒྱུ་དངོས་བཏོན་འབག་མི་ཚུགས།

### 2. Python གྱིས་སྤྱིར་བཏང་རྒྱུ་དངོས་བཀག་སྡོམ་ཅིག་འགོ་བཙུགས་ཏེ་ཆ་ཤས་ཅིག་བཏོན། {#_2-open-and-partially-draw-a-generic-lock-with-python}

དངུལ་གཏང་དབང་ཡོད་མི་རྩིས་ཐོ་གིས་དངུལ་མ་བཏོན་པའི་ཧེ་མ་ མིང་རྟགས་བཀོད་པའི་རང་ལུགས་ཐོ་ལུ་འདྲི་དཔྱད་འབདཝ་ཨིན། `remaining_amount` དེ་རང་བྱིནམ་ད་ གདོང་ཐུག་མི་འབྱུང་བའི་རེ་བ་ཐོག་ལས་ལཱ་མཉམ་གཅིག་འབད་ཚུགས། བདག་ཉར་ལས་ཚར་གཉིས་བཏོག་ནིའི་ཚབ་ལུ་ མཉམ་གཅིག་འོང་མི་ཞུ་བ་གནས་སྟངས་རྙིངམ་ཅན་དེ་ངོས་ལེན་མི་འབད།

[Python སྦྱོང་ཚན](/dz/guide/tutorials/python.md) ནང་བཟུམ་སྦེ་ཡོངས་འབྲེལ་ངེས་བཟུང་གཅིག་ལུ་ཞབས་ཏོག་ལེན་མི་བཟོ།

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

ལས་འགན་དེ་གིས་ཞབས་ཏོག་ལེན་མི་དེ་དང་རྩ་ཕན་ཚུ་གི་རྩིས་ཐོའི་ ID དང་སྒེར་གྱི་ལྡེ་མིག་གི་བཱའིཊི་རྗེན་པ་ཚུ་ལེནམ་ཨིན། SDK གིས་ `escrow_id` ཡི་གུ་ཧེཤ་འབད་དེ་རྩིས་དེབ་གུའི་བར་གཏོགས་བདག་ཉར་གྱི་ ID བཏོནམ་ཨིན།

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

`fee_payment` མ་སྤྲོད་པ་ཅིན་མིང་རྟགས་བཀོད་མི་རྩིས་ཐོ་གིས་འཐུས་སྤྲོདཔ་ཨིན།

`expected_remaining_amount` མ་བྱིན་པ་ཅིན་ Python SDK གིས་རང་བཞིན་གྱིས་འདྲི་དཔྱད་འབད་ཚུགས། དེ་འབདཝ་ད་ མཐོང་མི་གནས་གོང་བྱིན་པ་ཅིན་མིང་རྟགས་བཀོད་མི་དཔལ་འབྱོར་གྱི་སྔོན་འགྲོའི་ཆ་རྐྱེན་དེ་གློག་རིམ་ཀོཌི་ནང་མཐོང་ཚུགས།

Rust གི་བཀག་སྡོམ་བྱ་རིམ་ནང་ ད་ལྟོའི་བཟོ་ཆས་ཚུ་ལུ་ཡང་མཐོང་མི་འབོར་ཚད་དགོ:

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

`DrawdownAssetLock::new` གིས་གནས་གོང་གསུམ་དང་ `CancelAssetLock::new` གིས་གཉིས་ལེནམ་ཨིན། བཀག་སྡོམ་འབད་མི་འབོར་ཚད་སོ་སོ་ཨིན་པ་ཅིན་གཉིས་ཆ་ར་གིས་ཞུ་བ་ངོས་ལེན་མི་འབད།

### 3. JavaScript ལས་ Kotodama གི་བར་གཏོགས་བདག་ཉར་འབྲེལ་མཐུད་ཕྱོགས་སྒྲིག་འབད། {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript གིས་ དབྱེ་བ་མ་བཀོད་པའི་ རང་སོའི་བཀོད་རྒྱ་ཚུ་ གསརཔ་ བཟོ་མི་དགོ། ད་ལྟོའི་ བསྡུ་སྒྲིག་མཉེན་ཆས་ཀྱིས་ རྩིས་དེབ་ཀྱི་ བར་གཏོགས་བདག་ཉར་གྱི་ ནང་བཙུགས་ལས་འགན་ཚུ་ Kotodama ལུ་ ལག་ལེན་འཐབ་ཚུགསཔ་བཟོཝ་ཨིན། དེ་ལས་ བཀྲམ་སྤེལ་འདི་ [རིག་རྩལ་ཅན་གྱི་ཆིངས་ཡིག་ བཟོ་ནི་དང་ བཀྲམ་སྤེལ་འབད་ནི་](./smart-contracts.md) ལུ་ བརྟེན་ཏེ་ འབདཝ་ཨིན། `open_offer` འཛུལ་སྒོ་འདི་ `authorize(Admin)` ཨིནམ་ལས་ ལག་བསྟར་པ་ (executor) གིས་ དེ་ལུ་འབོད་མི་འདི་གིས་ བཀྲམ་སྤེལ་འབད་ཡོད་པའི་ཁ་བྱང་གི་དོན་ལུ་ `CanUseContractPermission` དང་ `permission: "Admin"` འཛིན་དགོཔ་ཨིན།

འདི་ `native_escrow.ko` སྦེ་སྲུངས:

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

གཤམ་གསལ་འདི་ `compile-native-escrow.mjs` སྦེ་སྲུང་སྟེ་ དེ་ལག་ལེན་འཐབ་ཐོག་ལས་ Node.js ནང་འབྱུང་ཁུངས་ཀོཌི་དེ་རང་ཕྱོགས་སྒྲིག་འབད:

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

སྔོན་མཁོ་ནང་བཤད་མི་འབྱུང་ཁུངས་ལས་བཟོ་སྐྲུན་འབད་བའི་ཐུམ་སྒྲིལ་གྱི་མཐའ་འཁོར་ལས་གཡོག་བཀོལ:

```bash
node ./compile-native-escrow.mjs
```

## བདེན་དཔྱད་འབད་ནི {#verify}

ཚོང་ཁྲོམ་གྱི་བར་གཏོགས་བདག་ཉར་ཨིན་པ་ཅིན་ བདག་ཉར་ལས་བཏང་ཤུལ་ལས་ `FindAssetEscrowById` དང་ཕྱོགས་གཉིས་ཆ་རང་གི་རྒྱུ་དངོས་འཆང་ཚད་འདྲི་དཔྱད་འབད། ཐོ་འདི་ `Released` ཨིནམ་དང་ ངོས་ལེན་འབད་མི་ཉོ་མིའི་མིང་བཀོད་དེ་ བདག་ཉར་ལུ་ག་ནི་ཡང་མ་ལུསཔ་སྟོན་དགོ། གོང་གི་ Python བཀག་སྡོམ་ལུ་ སླར་ལོག་ཐོབ་མི་ ID བཞག་སྟེ་མིང་རྟགས་བཀོད་མི་འདྲི་དཔྱད་དེ་ལོག་འབད:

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

འབྱོར་སའི་རྒྱུ་དངོས་འཆང་ཚད་ཡང་འདྲི་དཔྱད་འབད་དེ་ ཆ་ཕྲན་བཞི་ཡར་སེང་སོང་ཡོདཔ་ངེས་གཏན་བཟོ། བར་གཏོགས་བདག་ཉར་གྱི་ཐོ་དང་འབྱོར་སའི་ཤུལ་མའི་གནས་སྟངས་མེད་པར་ ཚོང་འབྲེལ་འཛིན་ཤོག་རྐྱངམ་ཅིག་གིས་ཞིབ་དཔྱད་མི་ཚང་།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- འགོ་བཙུགསཔ་ད་ `Not permitted` འཐོན་མི་འདི་མང་ཤོས་རང་ འགན་འཁུར་མི་རྩིས་ཐོ་གིས་གདམ་མི་རྒྱུ་དངོས་དེ་བདག་ཉར་ལུ་སྤོ་སོར་འབད་མ་ཚུགསཔ་ལས་ཨིན། རྩོད་ཉོགས་སེལ་ནི་ལུ་ཡོངས་ཁྱབ་གནང་བ་ `CanResolveEscrowDispute` སོ་སོར་ཞིབ་དཔྱད་འབདཝ་ཨིན།
- `asset lock remaining amount changed since the drawdown was prepared` (ཡང་ན་ `...since the cancellation was prepared`) འདི་ རེ་བ་བཟང་པོའི་ དུས་མཉམ་ཚད་འཛིན་གྱི་ འགལ་བ་ཅིག་ཨིན། ཐོ་ཡིག་འདི་ ལོག་སྟེ་ དྲི་དཔྱད་འབད་ཞིནམ་ལས་ འཐེན་བཏོན་/ཆ་མེད་ གཞན་དེ་ དམིགས་ཡུལ་བཟུང་སྟེ་ འབད་ཡོདཔ་ཨིན་ན་མེན་ན་ ཐག་བཅད། གནས་སྟངས་གསརཔ་འདི་ ངོས་ལེན་འབད་ཚུགས་པ་ཅིན་རྐྱངམ་ཅིག་ བཀོད་རྒྱ་གསརཔ་ཅིག་ལུ་ མིང་རྟགས་བཀོད།
- བློ་གཏད་ཅན་གྱི་བཀག་སྡོམ་ལས་དངུལ་བཏོན་ཚུགས་མི་འདི་ རིམ་སྒྲིག་འབད་མི་གཏང་དབང་ཡོད་པའི་རྩིས་ཐོ་རྐྱངམ་ཅིག་ཨིན། འབྱོར་ས་ལུ་དངུལ་ཐོབ་ནི་ཨིནམ་ཙམ་གྱིས་བཀག་སྡོམ་ལས་གཏང་མི་ཚུགས།
- ཚོང་ཁྲོམ་ནང་ངོས་ལེན་འབད་དེ་དངུལ་བཏང་ཚར་བའི་གནས་སྟངས་ལུ་ལྷོད་ཤུལ་ལས་རྐྱངམ་ཅིག་བདག་ཉར་ལས་གཏང་ཆོག། ཆ་མེད་གཏང་ནི་འདི་བྱ་རིམ་གྱི་ཧེ་མའི་གནས་སྟངས་ཚུ་ལུ་རྐྱངམ་ཅིག་ཆོག།
- དུས་ཡུན་རྫོགས་མ་རྫོགས་རྩིས་དེབ་ཀྱི་དུས་ཚོད་ཁུངས་ལྡན་ལུ་བསྟུནམ་ཨིན། ས་གནས་ཀྱི་ཆེ་འཁོར་ལྟར་དུས་ཚོད་ཚང་མི་འདི་ `ExpireAssetLock` མཐར་འཁྱོལ་ནིའི་བདེན་ཁུངས་སྦེ་མ་བརྩི།
- འཐུས་སྤྲོད་མ་ཚུགས་མི་དེ་འཁོར་རིམ་གྱི་རིམ་པ་དེ་ཕུལ་མི་རྩ་ཕན་གྱི་དཀའ་ངལ་ཨིན། ཉོ་མི་དང་ བཙོང་མི་/ཁ་ཕྱེ་མི་ དེ་ལས་གློད་ནིའི་འགན་འཁུར་མི་རྩིས་ཐོ་ཚུ་ལུ་སོ་སོ་སྦེ་དངུལ་བཙུགས།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་རང་ལུགས་བར་གཏོགས་བདག་ཉར་གྱི་བཀོད་རྒྱའི་དཔེ་གཞི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་རང་ལུགས་བར་གཏོགས་བདག་ཉར་གྱི་མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Python བར་གཏོགས་བདག་ཉར་ཞབས་ཏོག་ལེན་མིའི་ཐབས་ལམ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Kotodama རང་ལུགས་བར་གཏོགས་བདག་ཉར་གྱི་དཔེ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [རང་ལུགས་རྒྱུ་དངོས་ཀྱི་བར་གཏོགས་བདག་ཉར](/dz/blockchain/escrow.md)
- [ཕན་ཚུན་བརྗེ་སོར་འབད་བཏུབ་པའི་རྒྱུ་དངོས](./fungible-assets.md)
- [གནང་བ་དང་འགན་ཁུར](./permissions-and-roles.md)
