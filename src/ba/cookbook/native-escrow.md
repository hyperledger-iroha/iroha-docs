---
translation_locale: ba
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-5
---

# Активтар өсөн реестрҙағы эскроу {#native-asset-escrow}

## Һөҙөмтә {#outcome}

Сауҙа майҙансығы эскроуын йәки активты билдәле бер алыусы өсөн бикләүҙе һайлағыҙ. Rust йәки Python ярҙамында хәҙерге йәшәү циклының типтары билдәләнгән ғәмәлдәрен үтәгеҙ. Бикләү менән бәйле ғәмәлде ҡабатлап ҡараған һайын уны үҙегеҙ уҡыған ысын ҡалдыҡҡа бәйләгеҙ. JavaScript аша Kotodama-ның реестрҙағы эскроу интерфейсын компиляциялағыҙ.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- Һанлы актив билдәләмәһе һәм ошо активтың етерлек берәмегенә эйә булған эскроу асыусы йәки һатыусы.
- Аҙымдарҙың береһен үтәү өсөн транзакция ебәргән һәр яҡҡа бер асҡыслы, балансы тулыландырылған I105 аккаунты кәрәк. Һәр яҡ үҙ транзакциялары өсөн селтәр комиссияһын үҙе түләй.
- Iroha репозиторийының `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` коммитындағы Rust йәки Python SDK-ның ағымдағы версияһы.
- JavaScript компиляторы миҫалы өсөн — Node.js 24, локаль рәүештә йыйылған `@iroha/iroha-js` пакеты һәм уның платформаға хас `iroha_js_host` хосты. [JavaScript SDK-ны сығанаҡ кодтан йыйыуға әҙерлек](/ba/guide/tutorials/javascript.md#build-from-source) бүлегендәге күрһәтмәләрҙе үтәгеҙ. Браузер өсөн йыйылмаларҙа платформа хостын тейәү урынына `compilerUrl` ҡиммәтен бирергә кәрәк.
- [Iroha-ны эшләтеп ебәреү](/ba/get-started/launch-iroha.md) бүлеге буйынса булдырылған локаль селтәр йәки яҡтар активҡа эйә булған башҡа селтәр. Актив сәйәсәте рөхсәт итһә, хужалар ғәҙәти йәшәү циклын ҡуллана ала. Бәхәсте хәл итеү өсөн глобаль `CanResolveEscrowDispute` рөхсәте кәрәк.

Сауҙа майҙансығы эскроуы моделендә һатыусы, һатып алыусы, блокчейндан тыш түләү һәм активты яуаплы һаҡлауҙан сығарыу ҡаралған. Дөйөм тәғәйенләнешле бикләүҙә алыусы һәм, кәрәк булһа, активты һаҡлауҙан сығарырға вәкәләтле айырым аккаунт күрһәтелә. Бикләнгән активты өлөшләтә алырға, бикләүҙе ғәмәлдән сығарырға йәки мөҙҙәте үткәс тамамларға мөмкин.

## Аҙымдар {#steps}

### 1. Rust телендә сауҙа майҙансығы эскроуын тамамлау {#_1-complete-a-marketplace-escrow-with-rust}

Был функция типтары билдәләнгән ысын ID ҡиммәттәрен һәм клиенттарҙы ҡабул итә. Ул 40 берәмеккә эскроу аса, һатып алыусыға тәҡдимде ҡабул итеп, блокчейндан тыш түләү башҡарылғанын билдәләргә, шунан һатыусыға активты яуаплы һаҡлауҙан сығарырға мөмкинлек бирә. Һәр ебәреүҙә `FeePaymentIntent` аша комиссияны түләүсе итеп вәкәләтле аккаунт күрһәтелә, ә `submit` транзакцияның статусы Applied булғас эшен тамамлай.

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

`EscrowId::new(Hash::new("your-offer-name"))` исем буйынса эскроу ID-һын иҫәпләп сығара. Яуаплы һаҡлау аккаунты менән реестр идара итә. Активты күсереү өсөн ғәҙәти рөхсәт токенын биреү эскроуҙың йәшәү циклынан тыш яуаплы һаҡлауҙағы активтарҙы сығарып алырға мөмкинлек бирмәй.

### 2. Python телендә дөйөм бикләү булдырыу һәм аҡсаның бер өлөшөн алыу {#_2-open-and-partially-draw-a-generic-lock-with-python}

Активты һаҡлауҙан сығарырға вәкәләтле аккаунт уны алыр алдынан реестрҙағы ҡултамғалы яҙманы һорай. Тап шул `remaining_amount` ҡиммәтен тапшырыу параллель ғәмәлдәрҙе оптимистик ысул менән контролдә тоторға мөмкинлек бирә. Яуаплы һаҡлауҙағы сумманы ике тапҡыр алыу урынына иҫкергән мәғлүмәтле параллель һорау кире ҡағыла.

[Python буйынса аҙымлап өйрәнеү ҡулланмаһында](/ba/guide/tutorials/python.md) күрһәтелгәнсә, бер аныҡ селтәр өсөн клиент булдырығыҙ:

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

Функция ошо клиентты, яҡтарҙың аккаунт ID ҡиммәттәрен һәм йәшерен асҡыстарының эшкәртелмәгән байттарын ҡабул итә. SDK `escrow_id` тексының хешын иҫәпләп, реестрҙағы эскроу ID-һын таба.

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

`fee_payment` тапшырмаһағыҙ, комиссияны ҡул ҡуйыусы аккаунт түләй.

`expected_remaining_amount` күрһәтелмәһә, Python SDK ҡалдыҡты автоматик рәүештә һорай ала. Әммә үҙегеҙ уҡыған ҡиммәтте тапшырһағыҙ, ҡултамға менән раҫланған иҡтисади тәүшарт ҡушымта кодында асыҡ күренә.

Rust телендә бикләү менән эшләгәндә лә хәҙерге конструкторҙарға үҙегеҙ уҡыған сумманы тапшырырға кәрәк:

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

`DrawdownAssetLock::new` өс ҡиммәт ҡабул итә, ә `CancelAssetLock::new` — ике. Бикләнгән сумма башҡаса булһа, икеһе лә һорауҙы кире ҡаға.

### 3. JavaScript аша Kotodama эскроу интерфейсын компиляциялау {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript-ҡа протоколға индерелгән типһыҙ инструкциялар уйлап сығарырға кәрәкмәй. Хәҙерге компилятор реестрҙың эскроу өсөн эсенә ҡоролған функцияларын Kotodama-ға аса; артабан урынлаштырыу [Аҡыллы килешеү төҙөү һәм урынлаштырыу](./smart-contracts.md) битендәгесә бара. `open_offer` инеү нөктәһе `authorize(Admin)` булып тора, шуға күрә башҡарыусы (executor) уны саҡырыусынан урынлаштырылған адрес һәм `permission: "Admin"` өсөн `CanUseContractPermission` рөхсәте булыуын талап итә.

Был кодты `native_escrow.ko` исеме менән һаҡлағыҙ:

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

Түбәндәге кодты `compile-native-escrow.mjs` исеме менән һаҡлағыҙ һәм уның ярҙамында тап ошо сығанаҡ кодты Node.js аша компиляциялағыҙ:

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

Уны алдан үтәлергә тейешле шарттар бүлегендә тасуирланған, пакет сығанаҡ кодтан йыйылған мөхиттә эшләтеп ебәрегеҙ:

```bash
node ./compile-native-escrow.mjs
```

## Тикшереү {#verify}

Сауҙа майҙансығы эскроуында активты һаҡлауҙан сығарғас, `FindAssetEscrowById` уҡыу һорауын ебәрегеҙ һәм ике яҡтың да актив баланстарын һорағыҙ. Яҙманың статусы `Released` булырға, унда тәҡдимде ҡабул иткән һатып алыусы күрһәтелергә һәм яуаплы һаҡлауҙа бер нәмә лә ҡалмауы күренергә тейеш. Юғарылағы Python миҫалында бикләү өсөн ҡайтарылған ID-ны һаҡлағыҙ һәм ҡултамғалы уҡыу һорауын ҡабатлағыҙ:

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

Алыусының актив балансын да һорағыҙ һәм уның дүрт берәмеккә артыуын раҫлағыҙ. Эскроу яҙмаһын һәм ғәмәлдән һуң алыусының торошон тикшермәйенсә, транзакция квитанцияһы буйынса ғына тулы тикшереү үткәреп булмай.

## Проблемаларҙы хәл итеү {#troubleshooting}

- Эскроу асҡанда `Not permitted` яуабы килһә, ғәҙәттә, вәкәләтле аккаунт һайланған активты яуаплы һаҡлауға күсерә алмай. Бәхәстәрҙе хәл итеү өсөн `CanResolveEscrowDispute` глобаль рөхсәте айырым тикшерелә.
- `asset lock remaining amount changed since the drawdown was prepared` (йәки `...since the cancellation was prepared`) хатаһы — оптимистик конкуренция конфликты. Яҙманы ҡабат һорап алығыҙ, икенсе өлөшләтә төшөрөү/юҡҡа сығарыу ниәтләнгәнме икәнен хәл итегеҙ һәм яңы торош ҡабул ителерлек булғанда ғына яңы инструкцияға ҡул ҡуйығыҙ.
- Активты сығарыу ышанып тапшырылған осраҡта бикләнгән активты конфигурацияла күрһәтелгән вәкәләтле аккаунт ҡына ала ала. Алыусының был аҡсаны аласағы ғына уға активты һаҡлауҙан сығарыу хоҡуғын бирмәй.
- Сауҙа майҙансығында активты тәҡдим ҡабул ителеп, түләү ебәрелгән тигән торошҡа күскәс кенә һаҡлауҙан сығарырға мөмкин. Ғәмәлдән сығарыу йәшәү циклының унан алдағы тороштарында ғына рөхсәт ителә.
- Мөҙҙәттең үтеүе реестрҙағы ваҡыт буйынса билдәләнә. Локаль сәғәт буйынса көтөү ваҡытының үтеүен `ExpireAssetLock` ғәмәленең уңышлы үтәләсәгенә иҫбатлау тип ҡабул итмәгеҙ.
- Комиссия түләү хатаһы йәшәү циклының шул аҙымында транзакция ебәргән яҡҡа ҡағыла. Һатып алыусының, һатыусының йәки эскроу асыусының һәм активты һаҡлауҙан сығарырға вәкәләтле аккаунттың баланстарын айырым-айырым тулыландырығыҙ.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммитта реестрҙағы эскроу инструкциялары моделе](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Беркетелгән коммитта реестрҙағы эскроу өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Беркетелгән коммитта Python клиентының эскроу менән эшләү методтары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Беркетелгән коммитта Kotodama телендә реестрҙағы эскроу миҫалы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Активтар өсөн реестрҙағы эскроу](/ba/blockchain/escrow.md)
- [Үҙ-ара алмаштырыла торған активтар](./fungible-assets.md)
- [Рөхсәттәр һәм ролдәр](./permissions-and-roles.md)
