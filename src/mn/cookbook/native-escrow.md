---
translation_locale: mn
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Хөрөнгийн нэйтив эскроу {#native-asset-escrow}

## Үр дүн {#outcome}

Худалдааны талбарын эскроу болон хүлээн авах тал нь тогтсон хөрөнгийн түгжээний аль нэгийг сонгож, одоогийн төрөлжүүлсэн амьдралын мөчлөгийг Rust эсвэл Python-оор гүйцэтгэж, түгжээний дахин оролдлого бүрийг өөрийн бодитоор ажигласан үлдсэн дүнтэй холбож, Kotodama-ийн нэйтив эскроу интерфейсийг JavaScript-ээс эмхэтгэнэ үү.

## Урьдчилсан шаардлага {#prerequisites}

- Тоон хөрөнгийн тодорхойлолт, мөн хангалттай тоо хэмжээ эзэмшдэг түгжээг үүсгэсэн данс/худалдагч.
- Алхам илгээдэг тал бүрд санхүүжүүлсэн, нэг түлхүүртэй I105 данс. Тал бүр өөрийн гүйлгээний сүлжээний хураамжийг төлнө.
- Iroha-ийн `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` коммитын одоогийн Rust эсвэл Python SDK.
- JavaScript компиляторын жишээнд Node.js 24, мөн дотооддоо бүтээсэн `@iroha/iroha-js` багц, түүний нэйтив `iroha_js_host`; [JavaScript SDK-г эх кодоос бүтээх тохиргоо](/mn/guide/tutorials/javascript.md#build-from-source)-г дагана уу. Хөтчийн билд нэйтив модулийг ачаалахын оронд `compilerUrl` өгөх ёстой.
- [Iroha-г эхлүүлэх](/mn/get-started/launch-iroha.md) хуудсаар үүсгэсэн дотоод сүлжээ, эсвэл талууд хөрөнгийг эзэмшдэг өөр сүлжээ. Хөрөнгийн бодлого нь зөвшөөрвөл хөрөнгө эзэмшигчид энгийн амьдралын мөчлөгийг ашиглаж болно. Маргаан шийдвэрлэхэд глобал `CanResolveEscrowDispute` зөвшөөрөл шаардлагатай.

Худалдааны талбарын эскроу худалдагч, худалдан авагч, гинжээс гадуурх төлбөр, суллалтыг загварчилна. Ерөнхий түгжээ нь хүлээн авах тал болон заавал биш, тусдаа суллах эрхтэй дансыг нэрлэнэ; хэсэгчилсэн олголт, цуцлалт, хугацаа дуусалтыг дэмжинэ.

## Алхмууд {#steps}

### 1. Rust-аар худалдааны талбарын эскроуг гүйцээх {#_1-complete-a-marketplace-escrow-with-rust}

Энэ функц бодит төрөлжүүлсэн ID ба клиентүүдийг авна. Энэ нь 40 нэгжээр эскроу үүсгэж, худалдан авагчид хүлээн зөвшөөрч, гинжээс гадуурх төлбөрийг тэмдэглэх боломж өгөөд, дараа нь худалдагчид хариуцан хадгалсан хөрөнгийг суллуулна. Илгээлт бүр хураамж төлөгч эрх бүхий дансыг `FeePaymentIntent`-ээр нэрлэх бөгөөд `submit` нь гүйлгээ Applied болсны дараа буцна.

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

`EscrowId::new(Hash::new("your-offer-name"))` эскроугийн ID-г нэрээс гаргана. Хариуцан хадгалах дансыг бүртгэл удирддаг. Хөрөнгө шилжүүлэх энгийн зөвшөөрлийн токен олгосон ч идэвхтэй эскроу дахь хөрөнгийг эскроугийн амьдралын мөчлөгөөс гадуур авах боломжгүй.

### 2. Python-аар ерөнхий түгжээ үүсгэж, хэсэгчлэн олгох {#_2-open-and-partially-draw-a-generic-lock-with-python}

Суллах эрхтэй данс түгжээнээс олгохоос өмнө нэйтив бичлэгийг гарын үсэгтэй хүсэлтээр лавлана. Яг тэр `remaining_amount`-ыг дамжуулах нь зэрэгцээ хандалтын оптимистик хяналтыг хангана: хуучирсан зэрэгцээ хүсэлт хариуцан хадгалж буй дүнгээс хоёр удаа хасахын оронд татгалзагдана.

[Python хичээл](/mn/guide/tutorials/python.md)-д үзүүлсэнчлэн яг нэг тодорхой сүлжээнд клиент үүсгэнэ үү:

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

Функц тэр клиент, талуудын дансны ID, хувийн түлхүүрийн түүхий байтуудыг авна. SDK `escrow_id` текстийг хэшлэж, бүртгэл дэх эскроугийн ID-г гаргана.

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

`fee_payment` дамжуулаагүй бол гарын үсэг зурж буй данс хураамжийг төлнө.

`expected_remaining_amount`-ыг орхивол Python SDK автоматаар лавлаж чадна. Гэхдээ ажигласан утгыг дамжуулбал гарын үсэг зурсан эдийн засгийн урьдчилсан нөхцөл аппликейшний кодод ил харагдана.

Rust-ийн түгжээний урсгалд одоогийн конструкторууд ажигласан дүнг мөн шаарддаг:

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

`DrawdownAssetLock::new` гурван утга, `CancelAssetLock::new` хоёр утга авна. Түгжээнд өөр дүн байвал хоёулаа хүсэлтээс татгалзана.

### 3. Kotodama эскроуг JavaScript-ээс эмхэтгэх {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript-д төрөлгүй уугуул заавар зохиох шаардлагагүй. Одоогийн компилятор блокчэйн дэвтрийн эскроугийн суурилагдсан функцуудыг Kotodama-д нээж өгдөг; дараа нь байрлуулалт [Ухаалаг гэрээг бүтээж, байрлуулах](./smart-contracts.md) зааврыг дагана. `open_offer` орох цэг нь `authorize(Admin)` тул гүйцэтгэгч түүний дуудагчаас байрлуулсан хаяг болон `permission: "Admin"`-д зориулсан `CanUseContractPermission`-ийг эзэмшсэн байхыг шаарддаг.

Үүнийг `native_escrow.ko` нэрээр хадгална уу:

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

Дараахыг `compile-native-escrow.mjs` нэрээр хадгалж, яг тэр эх кодыг Node.js-ээс эмхэтгэхэд ашиглана уу:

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

Үүнийг урьдчилсан шаардлагад тайлбарласан, эх кодоос бүтээсэн багцын орчноос ажиллуулна уу:

```bash
node ./compile-native-escrow.mjs
```

## Шалгах {#verify}

Худалдааны талбарын эскроуд суллалтын дараа `FindAssetEscrowById` болон хоёр талын эзэмшиж буй хөрөнгийг лавлана уу. Бичлэг `Released` төлөвтэй, хүлээн зөвшөөрсөн худалдан авагчийг нэрлэсэн, хариуцан хадгалж буй үлдэгдэлгүй байх ёстой. Дээрх Python түгжээний хувьд буцаж ирсэн ID-г хадгалж, гарын үсэгтэй лавлах хүсэлтийг давтана уу:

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

Мөн хүлээн авах талын эзэмшиж буй хөрөнгийг лавлаж, дөрвөн нэгжээр нэмэгдсэнийг батална уу. Эскроугийн бичлэг болон хүлээн авах талын дараах төлөвгүйгээр гүйлгээний баримт дангаараа бүрэн шалгалт болохгүй.

## Асуудал шийдвэрлэх {#troubleshooting}

- Үүсгэх үеийн `Not permitted` нь ихэвчлэн эрх бүхий данс сонгосон хөрөнгийг хариуцан хадгалалтад шилжүүлж чадахгүй гэсэн үг. Маргаан шийдвэрлэхэд тусдаа, глобал `CanResolveEscrowDispute` зөвшөөрөл шаардлагатай.
- `asset lock remaining amount changed since the drawdown was prepared` (эсвэл `...since the cancellation was prepared`) нь оптимист зэрэгцээ хяналтын зөрчил юм. Бичлэгийг дахин асууж, нөгөө татан авалт/цуцлалт санаатай байсан эсэхийг шийдээд, шинэ төлөв хүлээн зөвшөөрөгдөхүйц бол л шинэ зааварт гарын үсэг зур.
- Зөвхөн тохируулсан суллах эрхтэй данс итгэмжлэгдсэн түгжээнээс олгож чадна. Хүлээн авах тал хөрөнгийг авах гэж байгаа төдийгөөр түүнийг суллаж чадахгүй.
- Худалдааны талбарын суллалт зөвхөн хүлээн зөвшөөрч, төлбөр илгээсэн төлөвийн дараа хүчинтэй; цуцлалт амьдралын мөчлөгийн түүнээс өмнөх төлөвүүдээр хязгаарлагдана.
- Хугацаа дуусалт бүртгэлийн албан ёсны цагийг ашиглана. Дотоод цагаар хугацаа хэтэрснийг `ExpireAssetLock` амжилттай болохын нотолгоо гэж бүү үз.
- Хураамжийн алдаа амьдралын мөчлөгийн тухайн алхмыг илгээж буй талд хамаарна. Худалдан авагч, худалдагч/түгжээг үүсгэсэн данс, суллах эрхтэй дансыг тус тусад нь санхүүжүүлнэ үү.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь нэйтив эскроугийн зааврын загвар](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Бэхэлсэн коммит дахь нэйтив эскроугийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Бэхэлсэн коммит дахь Python эскроу клиентийн методууд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Бэхэлсэн коммит дахь Kotodama нэйтив эскроугийн жишээ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Хөрөнгийн нэйтив эскроу](/mn/blockchain/escrow.md)
- [Орлуулагдах хөрөнгө](./fungible-assets.md)
- [Зөвшөөрөл ба үүрэг](./permissions-and-roles.md)
