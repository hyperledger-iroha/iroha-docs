---
translation_locale: my
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-5
---

# ပိုင်ဆိုင်မှုများအတွက် စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု {#native-asset-escrow}

## ရရှိမည့်ရလဒ် {#outcome}

ဈေးကွက်သုံး ကြားခံအပ်နှံမှုနှင့် လက်ခံမည့်အကောင့်ကို ပုံသေချည်နှောင်ထားသည့် ပိုင်ဆိုင်မှု သော့ခတ်ခြင်းတို့အနက် တစ်ခုကို ရွေးပါ။ လက်ရှိ ဒေတာအမျိုးအစား သတ်မှတ်ထားသည့် လုပ်ငန်းအဆင့်များကို Rust သို့မဟုတ် Python ဖြင့် လုပ်ဆောင်ပါ။ သော့ခတ်ထားသည့် ပိုင်ဆိုင်မှုအတွက် ထပ်မံကြိုးစားတိုင်း မိမိအမှန်တကယ် ဖတ်ရရှိသည့် လက်ကျန်ပမာဏနှင့် ချည်နှောင်ပါ။ စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှုအတွက် Kotodama လုပ်ဆောင်ချက်များကို JavaScript မှ ကွန်ပိုင်လုပ်ပါ။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- ကိန်းဂဏန်းဖြင့် ဖော်ပြသည့် ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက်နှင့် လုံလောက်သည့် ပမာဏကို ပိုင်ဆိုင်သော ကြားခံအပ်နှံမှု ဖွင့်လှစ်သူ သို့မဟုတ် ရောင်းသူ။
- အဆင့်တစ်ခုကို တင်သွင်းသည့် အဖွဲ့အစည်း သို့မဟုတ် လူပုဂ္ဂိုလ်တိုင်းအတွက် ငွေဖြည့်ထားသည့် ကီးတစ်ခုတည်းသုံး I105 အကောင့်တစ်ခုစီ။ တစ်ဖက်စီက မိမိထရန်ဇက်ရှင်များအတွက် ကွန်ရက်ဝန်ဆောင်ခကို ကိုယ်တိုင်ပေးရသည်။
- Iroha ကုဒ်ပြင်ဆင်မှုမှတ်တမ်း `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` မှ လက်ရှိ Rust သို့မဟုတ် Python SDK။
- JavaScript ကွန်ပိုင်လာ နမူနာအတွက် Node.js 24 အပြင် စက်တွင်း၌ တည်ဆောက်ထားသည့် `@iroha/iroha-js` ပက်ကေ့ချ်နှင့် ၎င်း၏ စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် `iroha_js_host` လိုသည်။ [JavaScript SDK ကို မူရင်းကုဒ်မှ တည်ဆောက်ရန် ပြင်ဆင်နည်း](/my/guide/tutorials/javascript.md#build-from-source) အတိုင်း လိုက်လုပ်ပါ။ ဘရောက်ဇာအတွက် တည်ဆောက်ရာတွင် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် လက်ခံပရိုဂရမ်ကို ဖတ်တင်မည့်အစား `compilerUrl` ကို ပေးရမည်။
- [Iroha စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md) မှ ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက် သို့မဟုတ် သက်ဆိုင်သူများက ပိုင်ဆိုင်မှုကို ကိုင်ဆောင်ထားသည့် အခြားကွန်ရက်တစ်ခု။ ပိုင်ဆိုင်မှုမူဝါဒက ခွင့်ပြုလျှင် ပိုင်ရှင်များသည် ပုံမှန်လုပ်ငန်းအဆင့်များအတိုင်း လုပ်ဆောင်နိုင်သည်။ အငြင်းပွားမှုဖြေရှင်းရန် စနစ်တစ်ခုလုံးအတွက် `CanResolveEscrowDispute` ခွင့်ပြုချက် လိုအပ်သည်။

ဈေးကွက်သုံး ကြားခံအပ်နှံမှုတွင် ရောင်းသူ၊ ဝယ်သူ၊ ချိန်းပြင်ပ ငွေပေးချေမှုနှင့် ပိုင်ဆိုင်မှု ထုတ်ပေးခြင်းတို့ကို ပုံစံရေးဆွဲထားသည်။ ယေဘုယျသုံး သော့ခတ်မှုများတွင် လက်ခံမည့်အကောင့်နှင့် လိုလျှင် ထုတ်ပေးခွင့်ရှိသည့် သီးခြားအကောင့်ကို သတ်မှတ်သည်။ တစ်စိတ်တစ်ပိုင်း ထုတ်ယူခြင်း၊ ပယ်ဖျက်ခြင်းနှင့် သက်တမ်းကုန်ခြင်းတို့ကို ပံ့ပိုးသည်။

## အဆင့်များ {#steps}

### 1. Rust ဖြင့် ဈေးကွက်သုံး ကြားခံအပ်နှံမှုကို အပြီးသတ်ခြင်း {#_1-complete-a-marketplace-escrow-with-rust}

ဤဖန်ရှင်က ဒေတာအမျိုးအစား သတ်မှတ်ထားသော ID အစစ်များနှင့် ကလိုင်းယင့်များကို လက်ခံသည်။ ယူနစ် 40 ဖြင့် ကြားခံအပ်နှံမှု စတင်ဖွင့်လှစ်ပြီး ဝယ်သူကို လက်ခံခွင့်နှင့် ချိန်းပြင်ပတွင် ငွေပေးချေပြီးကြောင်း မှတ်သားခွင့်ပေးသည်။ ထို့နောက် ရောင်းသူကို ကိုယ်စား ထိန်းသိမ်းပေးထားသည့် ပမာဏ ထုတ်ပေးခွင့်ပြုသည်။ တင်သွင်းမှုတိုင်းတွင် `FeePaymentIntent` ဖြင့် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်ကို ဝန်ဆောင်ခပေးသူအဖြစ် သတ်မှတ်ပြီး ထရန်ဇက်ရှင်အခြေအနေ Applied ဖြစ်ပြီးမှ `submit` က ရလဒ်ပြန်ပေးသည်။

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

`EscrowId::new(Hash::new("your-offer-name"))` က အမည်တစ်ခုမှ ကြားခံအပ်နှံမှု ID ကို တွက်ထုတ်သည်။ ကိုယ်စား ထိန်းသိမ်းပေးမှုအတွက် အကောင့်ကို လယ်ဂျာက စီမံသည်။ ပုံမှန် ပိုင်ဆိုင်မှုလွှဲပြောင်းခွင့် တိုကင်ပေးအပ်ထားသော်လည်း ထိန်းသိမ်းပေးနေဆဲ ပိုင်ဆိုင်မှုကို ကြားခံအပ်နှံမှု လုပ်ငန်းအဆင့်များမှလွဲ၍ အခြားနည်းဖြင့် ထုတ်ယူ၍ မရပါ။

### 2. Python ဖြင့် ယေဘုယျသုံး သော့ခတ်မှု စတင်ပြီး တစ်စိတ်တစ်ပိုင်း ထုတ်ယူခြင်း {#_2-open-and-partially-draw-a-generic-lock-with-python}

ထုတ်ပေးခွင့်ရှိသည့် အကောင့်က မထုတ်ယူမီ စနစ်တွင်း လက်မှတ်ပါ မှတ်တမ်းကို တောင်းဖတ်သည်။ ဖတ်ရသည့် `remaining_amount` အတိအကျကို ထည့်ပေးခြင်းဖြင့် တစ်ပြိုင်နက် တောင်းဆိုမှုများကို ကြိုတင်ပိတ်ပင်စရာမလိုဘဲ ကိုင်တွယ်နိုင်သည်။ အခြေအနေဟောင်းကို အခြေခံသည့် တစ်ပြိုင်နက် တောင်းဆိုချက်ကြောင့် ကိုယ်စား ထိန်းသိမ်းပေးထားသည့် ပမာဏမှ နှစ်ကြိမ်နုတ်မိမည့်အစား ထိုတောင်းဆိုချက်ကို ငြင်းပယ်သည်။

[Python အဆင့်ဆင့် လေ့ကျင့်ခန်း](/my/guide/tutorials/python.md) တွင် ပြထားသည့်အတိုင်း ကွန်ရက်တစ်ခုကို အတိအကျ သတ်မှတ်၍ ကလိုင်းယင့် ဖန်တီးပါ။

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

ဖန်ရှင်က ထိုကလိုင်းယင့်၊ သက်ဆိုင်သူများ၏ အကောင့် ID များနှင့် လျှို့ဝှက်ကီး၏ ဘိုက်အကြမ်းများကို လက်ခံသည်။ SDK က `escrow_id` စာသား၏ ဟက်ရှ်ကို တွက်၍ လယ်ဂျာရှိ ကြားခံအပ်နှံမှု ID ကို ရယူသည်။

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

`fee_payment` မထည့်ပေးလျှင် လက်မှတ်ထိုးသည့် အကောင့်က ဝန်ဆောင်ခ ပေးရသည်။

`expected_remaining_amount` ကို ချန်ထားလျှင် Python SDK က အလိုအလျောက် တောင်းဖတ်နိုင်သည်။ သို့သော် မိမိဖတ်ရရှိသည့် တန်ဖိုးကို ထည့်ပေးလျှင် လက်မှတ်ထိုးအတည်ပြုသည့် ငွေကြေးဆိုင်ရာ ကြိုတင်သတ်မှတ်ချက်ကို အက်ပ်ကုဒ်တွင် မြင်နိုင်သည်။

Rust ဖြင့် သော့ခတ်မှုဆိုင်ရာ လုပ်ငန်းစဉ်များကို ဆောင်ရွက်ရာတွင် လက်ရှိ အော့ဘ်ဂျက် တည်ဆောက်ပေးသည့် ဖန်ရှင်များအတွက်လည်း မိမိဖတ်ရရှိသည့် ပမာဏ လိုအပ်သည်:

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

`DrawdownAssetLock::new` က တန်ဖိုးသုံးခု လက်ခံပြီး `CancelAssetLock::new` က နှစ်ခု လက်ခံသည်။ သော့ခတ်ထားသည့်ပမာဏနှင့် မတူလျှင် နှစ်ခုလုံးက တောင်းဆိုချက်ကို ငြင်းပယ်သည်။

### 3. JavaScript မှ Kotodama ကြားခံအပ်နှံမှု လုပ်ဆောင်ချက်များကို ကွန်ပိုင်လုပ်ခြင်း {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript သည် untyped native ညွှန်ကြားချက်များကို တီထွင်ရန် မလိုအပ်ပါ။ လက်ရှိ compiler သည် ledger escrow built-in များကို Kotodama သို့ ထုတ်ဖော်ပေးထားပြီး ထို့နောက် ဖြန့်ချိခြင်းသည် [Smart Contract ကို ဆောက်လုပ်ပြီး ဖြန့်ချိပါ](./smart-contracts.md) အတိုင်း ဆက်လက်လုပ်ဆောင်သည်။ `open_offer` entrypoint သည် `authorize(Admin)` ဖြစ်သောကြောင့် executor သည် ၎င်း၏ခေါ်ဆိုသူအား ဖြန့်ချိထားသော လိပ်စာနှင့် `permission: "Admin"` အတွက် `CanUseContractPermission` ကို ကိုင်ဆောင်ထားရန် လိုအပ်သည်။

ဤကုဒ်ကို `native_escrow.ko` အဖြစ် သိမ်းပါ:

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

အောက်ပါကုဒ်ကို `compile-native-escrow.mjs` အဖြစ် သိမ်းပြီး ထိုဖိုင်ကို သုံး၍ အထက်တွင် သိမ်းထားသည့် မူရင်းကုဒ် အတိအကျကို Node.js မှ ကွန်ပိုင်လုပ်ပါ:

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

ကြိုတင်လိုအပ်ချက်များတွင် ဖော်ပြထားသည့် မူရင်းကုဒ်မှ တည်ဆောက်ထားသော ပက်ကေ့ချ်၏ လုပ်ငန်းပတ်ဝန်းကျင်တွင် လုပ်ဆောင်ပါ:

```bash
node ./compile-native-escrow.mjs
```

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

ဈေးကွက်သုံး ကြားခံအပ်နှံမှုတွင် ပိုင်ဆိုင်မှု ထုတ်ပေးပြီးနောက် `FindAssetEscrowById` ဖြင့် မှတ်တမ်းကို တောင်းဖတ်ပြီး နှစ်ဖက်စလုံးက လက်ဝယ်ကိုင်ဆောင်ထားသည့် ပိုင်ဆိုင်မှုပမာဏများကိုလည်း တောင်းဖတ်ပါ။ မှတ်တမ်း၏ အခြေအနေမှာ `Released` ဖြစ်ရမည်။ လက်ခံခဲ့သည့် ဝယ်သူကို ဖော်ပြပြီး ကိုယ်စား ထိန်းသိမ်းပေးထားသည့် ပမာဏ မကျန်တော့ကြောင်း ပြရမည်။ အထက်ပါ Python သော့ခတ်မှုအတွက် ပြန်ရသည့် ID ကို သိမ်းပြီး လက်မှတ်ထိုးထားသည့် ဒေတာဖတ်ရန် တောင်းဆိုချက်ကို ထပ်ပို့ပါ:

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

လက်ခံသူ ကိုင်ဆောင်ထားသည့် ပိုင်ဆိုင်မှုပမာဏကိုလည်း ဖတ်ပြီး လေးယူနစ် တိုးလာကြောင်း အတည်ပြုပါ။ ကြားခံအပ်နှံမှုမှတ်တမ်းနှင့် လုပ်ဆောင်ပြီးနောက် လက်ခံသူဘက်ရှိ အခြေအနေ မပါဘဲ ထရန်ဇက်ရှင် အတည်ပြုမှတ်တမ်းတစ်ခုတည်းဖြင့် စစ်ဆေးခြင်းသည် မပြည့်စုံပါ။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- စတင်ဖွင့်လှစ်ချိန်တွင် `Not permitted` ပြလျှင် အများအားဖြင့် လက်မှတ်ထိုးခွင့်ရှိသည့် အကောင့်က ရွေးထားသည့် ပိုင်ဆိုင်မှုကို ကိုယ်စား ထိန်းသိမ်းပေးရန် လွှဲပြောင်းခွင့် မရှိခြင်း ဖြစ်သည်။ အငြင်းပွားမှု ဖြေရှင်းရန် စနစ်တစ်ခုလုံးအတွက် သီးခြား `CanResolveEscrowDispute` ခွင့်ပြုချက် လိုသည်။
- `asset lock remaining amount changed since the drawdown was prepared` (သို့မဟုတ် `...since the cancellation was prepared`) သည် optimistic-concurrency ပဋိပက္ခ ဖြစ်သည်။ မှတ်တမ်းကို ပြန်လည်မေးမြန်းပါ၊ အခြား drawdown/cancel ကို ရည်ရွယ်ထားခြင်း ရှိမရှိ ဆုံးဖြတ်ပါ၊ အခြေအနေသစ်ကို လက်ခံနိုင်မှသာ ညွှန်ကြားချက်အသစ်တစ်ခုကို လက်မှတ်ထိုးပါ။
- ယုံကြည်အပ်နှံ၍ သော့ခတ်ထားသော ပမာဏကို ထုတ်ပေးခွင့်ရှိသူအဖြစ် သတ်မှတ်ထားသည့် အကောင့်ကသာ ထုတ်ယူနိုင်သည်။ လက်ခံသူက ငွေလက်ခံရမည့်သူ ဖြစ်ရုံဖြင့် ထိုပမာဏကို ထုတ်ပေး၍ မရပါ။
- ဈေးကွက်သုံး ကြားခံအပ်နှံမှုတွင် ဝယ်သူက လက်ခံပြီး ငွေပို့ပြီးကြောင်း မှတ်သားထားသည့် အခြေအနေသို့ ရောက်မှသာ ပိုင်ဆိုင်မှု ထုတ်ပေးခြင်း အကျုံးဝင်သည်။ ပယ်ဖျက်ခြင်းကို ထိုမတိုင်မီ လုပ်ငန်းအဆင့်များတွင်သာ ပြုလုပ်နိုင်သည်။
- သက်တမ်းကုန်ချိန်အတွက် လယ်ဂျာက အတည်ယူသည့် အချိန်ကို သုံးသည်။ စက်တွင်းနာရီအရ သတ်မှတ်ချိန်ကျော်လွန်ခြင်းကို `ExpireAssetLock` အောင်မြင်မည်ဖြစ်ကြောင်း သက်သေအဖြစ် မယူဆပါနှင့်။
- ဝန်ဆောင်ခကြောင့် မအောင်မြင်လျှင် ထိုအဆင့်ကို တင်သွင်းသူ၏ ပြဿနာဖြစ်သည်။ ဝယ်သူ၊ ရောင်းသူ/စတင်ဖွင့်သူနှင့် ထုတ်ပေးခွင့်ရှိသည့် အကောင့်တို့ကို သီးခြားစီ ငွေဖြည့်ပါ။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု ညွှန်ကြားချက်မော်ဒယ်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု ပေါင်းစပ်စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Python ကလိုင်းယင့်၏ ကြားခံအပ်နှံမှုဆိုင်ရာ မက်သဒ်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှုအတွက် Kotodama နမူနာ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [ပိုင်ဆိုင်မှုများအတွက် စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု](/my/blockchain/escrow.md)
- [အချင်းချင်း အစားထိုးလဲလှယ်နိုင်သော ပိုင်ဆိုင်မှုများ](./fungible-assets.md)
- [ခွင့်ပြုချက်များနှင့် အခန်းကဏ္ဍများ](./permissions-and-roles.md)
