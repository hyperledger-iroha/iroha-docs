---
translation_locale: hy
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Ակտիվների ներկառուցված էսքրոու {#native-asset-escrow}

## Արդյունք {#outcome}

Ընտրություն կատարեք առևտրային հարթակի էսքրոուի և նպատակային հաշվին կապված ակտիվի արգելափակման միջև, Rust-ով կամ Python-ով անցեք ընթացիկ տիպավորված կենսացիկլը, արգելափակման յուրաքանչյուր կրկնափորձ կապեք իրականում դիտարկած մնացած գումարի հետ և JavaScript-ից կոմպիլացրեք Kotodama-ի ներկառուցված էսքրոուի ինտերֆեյսը։

## Նախապայմաններ {#prerequisites}

- Ակտիվի թվային սահմանում և էսքրոուն ստեղծող/վաճառող, որն ունի բավարար քանակ։
- Միջոցներ ունեցող, մեկ բանալիով I105 հաշիվ՝ քայլ ուղարկող յուրաքանչյուր կողմի համար։ Յուրաքանչյուր կողմ վճարում է իր գործարքների ցանցային միջնորդավճարը։
- Ընթացիկ Rust կամ Python SDK՝ Iroha-ի `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` քոմիթից։
- JavaScript կոմպիլյատորի օրինակի համար՝ Node.js 24, ինչպես նաև տեղում կառուցված `@iroha/iroha-js` փաթեթը և դրա նատիվ `iroha_js_host`-ը. հետևեք [JavaScript SDK-ի սկզբնական կոդից կառուցման ցուցումներին](/hy/guide/tutorials/javascript.md#build-from-source)։ Դիտարկիչի համար կառուցվածքները նատիվ հոսթը բեռնելու փոխարեն պետք է տրամադրեն `compilerUrl`։
- Գեներացված տեղային ցանց [Iroha-ի գործարկում](/hy/get-started/launch-iroha.md) էջից կամ մեկ այլ ցանց, որտեղ կողմերն ունեն ակտիվը։ Ակտիվի տերերը կարող են օգտագործել սովորական կենսացիկլը, երբ դա թույլ է տալիս իրենց ակտիվի քաղաքականությունը։ Վեճը լուծելու համար պահանջվում է `CanResolveEscrowDispute` գլոբալ թույլտվությունը։

Առևտրային հարթակի էսքրոուն մոդելավորում է վաճառողին, գնորդին, արտաշղթայական վճարումը և ապաարգելափակումը։ Ընդհանուր արգելափակումները նշում են նպատակային հաշիվը և, ըստ ցանկության, ապաարգելափակող առանձին հաշիվ. դրանք աջակցում են մասնակի դուրսբերման, չեղարկման և ժամկետի լրացման։

## Քայլեր {#steps}

### 1. Առևտրային հարթակի էսքրոուի ամբողջական կատարում Rust-ով {#_1-complete-a-marketplace-escrow-with-rust}

Այս ֆունկցիան ստանում է իրական տիպավորված ID-ներ և կլիենտներ։ Այն էսքրոու է բացում 40 միավորի համար, թույլ է տալիս գնորդին ընդունել առաջարկը և նշել արտաշղթայական վճարումը, ապա վաճառողին՝ ապաարգելափակել պահառության տակ գտնվող միջոցները։ Յուրաքանչյուր ուղարկում `FeePaymentIntent`-ի միջոցով նշում է, որ միջնորդավճարը վճարում է լիազորող հաշիվը, իսկ `submit`-ը վերադառնում է, երբ գործարքն արդեն Applied է։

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

`EscrowId::new(Hash::new("your-offer-name"))`-ը անունից ստանում է էսքրոուի ID։ Պահառության հաշիվը կառավարում է մատյանը։ Ակտիվի փոխանցման սովորական թույլտվության թոքեն տրամադրելը հնարավորություն չի տալիս գործող պահառությունից միջոցներ դուրս բերել էսքրոուի կենսացիկլից դուրս։

### 2. Ընդհանուր արգելափակման ստեղծում և մասնակի դուրսբերում Python-ով {#_2-open-and-partially-draw-a-generic-lock-with-python}

Մասնակի դուրսբերումից առաջ ապաարգելափակող հաշիվը ստորագրված հարցումով կարդում է ներկառուցված գրառումը։ Հենց այդ `remaining_amount`-ի փոխանցումն ապահովում է լավատեսական զուգահեռություն. հնացած զուգահեռ հարցումը մերժվում է, և պահառության միջոցները երկու անգամ չեն նվազեցվում։

Կլիենտը ստեղծեք մեկ կոնկրետ ցանցի համար, ինչպես [Python-ի ձեռնարկում](/hy/guide/tutorials/python.md)՝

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

Ֆունկցիան ընդունում է այդ կլիենտը, կողմերի հաշիվների ID-ները և գաղտնի բանալիների չմշակված բայթերը։ SDK-ն մատյանի էսքրոուի ID-ն ստանում է `escrow_id` տեքստը հեշավորելով։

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

Միջնորդավճարը վճարում է ստորագրող հաշիվը, եթե `fee_payment` չեք փոխանցում։

Python SDK-ն կարող է ինքնաբերաբար հարցում կատարել, երբ `expected_remaining_amount`-ը բաց է թողնված, բայց դիտարկված արժեքը փոխանցելիս ստորագրված տնտեսական նախապայմանը տեսանելի է դառնում հավելվածի կոդում։

Rust-ում արգելափակումների հետ աշխատելիս ընթացիկ կոնստրուկտորները նույնպես պահանջում են դիտարկված գումարը՝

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

`DrawdownAssetLock::new`-ն ընդունում է երեք արժեք, իսկ `CancelAssetLock::new`-ը՝ երկու։ Երկուսն էլ մերժում են հարցումը, երբ արգելափակված է այլ գումար։

### 3. Kotodama-ի էսքրոուի ինտերֆեյսի կոմպիլացում JavaScript-ից {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript-ին պետք չէ հորինել անտիպ բնիկ հրահանգներ։ Ընթացիկ կոմպիլյատորը Kotodama-ին տրամադրում է ռեեստրի էսքրոուի ներկառուցված ֆունկցիաները; տեղակայումն այնուհետև հետևում է [Խելացի պայմանագրի կառուցում և տեղակայում](./smart-contracts.md) էջին։ `open_offer` մուտքի կետը `authorize(Admin)` է, ուստի կատարողը պահանջում է, որ այն կանչողն ունենա `CanUseContractPermission` տեղակայված հասցեի և `permission: "Admin"`-ի համար։

Պահպանեք սա որպես `native_escrow.ko`՝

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

Հետևյալը պահպանեք որպես `compile-native-escrow.mjs` և օգտագործեք Node.js-ից հենց այդ սկզբնական կոդը կոմպիլացնելու համար՝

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

Գործարկեք այն նախապայմաններում նկարագրված միջավայրից, որտեղ փաթեթը կառուցված է սկզբնական կոդից՝

```bash
node ./compile-native-escrow.mjs
```

## Ստուգում {#verify}

Առևտրային հարթակի էսքրոուի դեպքում ապաարգելափակումից հետո հարցումով կարդացեք `FindAssetEscrowById`-ը և երկու կողմերի ակտիվների մնացորդները։ Գրառումը պետք է լինի `Released`, նշի առաջարկն ընդունած գնորդին և ցույց տա, որ պահառության տակ ոչինչ չի մնացել։ Վերը բերված Python արգելափակման համար պահպանեք վերադարձված ID-ն և կրկնեք ստորագրված հարցումը՝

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

Հարցումով ստուգեք նաև նպատակային հաշվի ակտիվի մնացորդը և համոզվեք, որ այն ավելացել է չորս միավորով։ Գործարքի անդորրագիրն առանց էսքրոուի գրառման և նպատակային հաշվի՝ գործողությունից հետո ունեցած վիճակի ամբողջական ստուգում չէ։

## Խնդիրների լուծում {#troubleshooting}

- Բացելիս `Not permitted`-ը սովորաբար նշանակում է, որ լիազորող հաշիվը չի կարող ընտրված ակտիվը փոխանցել պահառության։ Վեճերի լուծման համար գործում է առանձին գլոբալ `CanResolveEscrowDispute` սահմանափակումը։
- `asset lock remaining amount changed since the drawdown was prepared` (կամ `...since the cancellation was prepared`) սխալը լավատեսական զուգահեռության կոնֆլիկտ է։ Կրկին հարցումով կարդացեք գրառումը, որոշեք՝ արդյոք մյուս դուրսբերումը/չեղարկումը նախատեսված էր, և նոր հրահանգ ստորագրեք միայն այն դեպքում, եթե նոր վիճակն ընդունելի է։
- Վստահելի արգելափակումից միջոցներ կարող է դուրս բերել միայն կազմաձևված ապաարգելափակող հաշիվը։ Նպատակային հաշիվը չի կարող ապաարգելափակել այն միայն այն պատճառով, որ ստանալու է միջոցները։
- Առևտրային հարթակի էսքրոուի ապաարգելափակումը վավեր է միայն այն բանից հետո, երբ առաջարկն ընդունված է, իսկ վճարումը՝ նշված որպես ուղարկված. չեղարկումը հնարավոր է միայն կենսացիկլի ավելի վաղ վիճակներում։
- Ժամկետի լրանալը որոշվում է մատյանի ժամանակով, և որոշիչը հենց դա է։ Տեղային ժամացույցով ժամանակի սպառումը մի համարեք ապացույց, որ `ExpireAssetLock`-ը կհաջողվի։
- Միջնորդավճարի ձախողումը վերաբերում է կենսացիկլի տվյալ քայլն ուղարկող կողմին։ Գնորդի, վաճառողի կամ էսքրոուն ստեղծողի և ապաարգելափակող հաշվի միջոցները համալրեք առանձին-առանձին։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Ներկառուցված էսքրոուի հրահանգների մոդելը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Ներկառուցված էսքրոուի ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Python կլիենտի էսքրոուի մեթոդները ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Kotodama-ի ներկառուցված էսքրոուի նմուշը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Ակտիվների ներկառուցված էսքրոու](/hy/blockchain/escrow.md)
- [Փոխարինելի ակտիվներ](./fungible-assets.md)
- [Թույլտվություններ և դերեր](./permissions-and-roles.md)
