---
translation_locale: uz
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Aktivlar uchun o‘rnatilgan eskrou {#native-asset-escrow}

## Natija {#outcome}

Savdo maydonchasi eskrousi yoki oluvchisi oldindan belgilangan aktiv qulfini tanlang, joriy tiplangan hayot siklini Rust yoki Python yordamida bajaring, qulf bo‘yicha har bir qayta urinishni o‘zingiz haqiqatda ko‘rgan qolgan summaga bog‘lang va o‘rnatilgan Kotodama eskrou interfeysini JavaScript yordamida kompilyatsiya qiling.

## Dastlabki talablar {#prerequisites}

- Sonli aktiv ta’rifi va yetarli miqdorga ega sotuvchi yoki qulfni yaratadigan hisob.
- Qadam yuboradigan har bir tomon uchun mablag‘ kiritilgan, bitta kalitli I105 hisobi. Har bir tomon o‘z tranzaksiyalarining tarmoq komissiyasini to‘laydi.
- Iroha-ning `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` kommitidagi joriy Rust yoki Python SDK.
- JavaScript kompilyatori misoli uchun Node.js 24 hamda mahalliy yig‘ilgan `@iroha/iroha-js` paketi va uning nativ `iroha_js_host` moduli; [JavaScript SDK to‘plamini manba kodidan yig‘ish](/uz/guide/tutorials/javascript.md#build-from-source) bo‘limiga amal qiling. Brauzer yig‘malari nativ xostni yuklash o‘rniga `compilerUrl` ni berishi shart.
- [Iroha-ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasida yaratilgan mahalliy tarmoq yoki tomonlarda aktiv bor boshqa tarmoq. Aktiv siyosati ruxsat bersa, aktiv egalari odatdagi hayot siklidan foydalanishi mumkin. Nizoni hal qilish uchun global `CanResolveEscrowDispute` ruxsati kerak.

Savdo maydonchasi eskrousi sotuvchi, xaridor, zanjirdan tashqari to‘lov va mablag‘ni chiqarishni modellashtiradi. Umumiy qulflarda oluvchi va ixtiyoriy ravishda alohida chiqarish vakolatiga ega hisob ko‘rsatiladi; ular qisman yechib olish, bekor qilish va muddat tugashini qo‘llab-quvvatlaydi.

## Qadamlar {#steps}

### 1. Rust yordamida savdo maydonchasi eskrousini yakunlash {#_1-complete-a-marketplace-escrow-with-rust}

Bu funksiya haqiqiy tiplangan identifikatorlar va mijozlarni qabul qiladi. U 40 birlik uchun eskrou ochadi, xaridorga uni qabul qilish va zanjirdan tashqaridagi to‘lovni belgilash imkonini beradi, so‘ngra sotuvchi saqlanayotgan mablag‘ni chiqaradi. Har bir yuborishda komissiyani vakolatli hisob to‘lashi `FeePaymentIntent` orqali ko‘rsatiladi, `submit` esa tranzaksiya Applied holatiga o‘tgandan keyin qaytadi.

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

`EscrowId::new(Hash::new("your-offer-name"))` nomdan eskrou identifikatorini hosil qiladi. Saqlovchi hisobni reyestr boshqaradi. Oddiy aktiv o‘tkazish ruxsatini berish faol saqlanayotgan mablag‘ni eskrou hayot siklidan tashqarida yechib olish imkonini bermaydi.

### 2. Python yordamida umumiy qulf yaratish va undan qisman yechib olish {#_2-open-and-partially-draw-a-generic-lock-with-python}

Chiqarish vakolatiga ega hisob mablag‘ yechib olishdan oldin o‘rnatilgan qulf yozuvini imzolangan so‘rov bilan o‘qiydi. Aynan shu `remaining_amount` qiymatini berish optimistik parallellik nazoratini ta’minlaydi: eskirgan parallel so‘rov saqlanayotgan mablag‘ni ikki marta yechib olish o‘rniga rad etiladi.

[Python o‘quv qo‘llanmasida](/uz/guide/tutorials/python.md) ko‘rsatilganidek, aynan bitta tarmoq uchun mijoz yarating:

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

Funksiya shu mijozni, tomonlarning hisob identifikatorlarini va maxfiy kalitlarning xom baytlarini qabul qiladi. SDK `escrow_id` matnini xeshlab, reyestrdagi eskrou identifikatorini hosil qiladi.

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

`fee_payment` berilmasa, komissiyani imzolovchi hisob to‘laydi.

`expected_remaining_amount` ko‘rsatilmasa, Python SDK qiymatni avtomatik so‘rab olishi mumkin, lekin o‘zingiz ko‘rgan qiymatni berish imzolangan iqtisodiy dastlabki shartni ilova kodida ko‘rinadigan qiladi.

Rust qulf jarayonlarida joriy konstruktorlar ham ko‘rilgan summani talab qiladi:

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

`DrawdownAssetLock::new` uchta, `CancelAssetLock::new` esa ikkita qiymat oladi. Qulfda boshqa miqdor turgan bo‘lsa, ikkalasi ham so‘rovni rad etadi.

### 3. JavaScript orqali Kotodama eskrou interfeysini kompilyatsiya qilish {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript turlanmagan mahalliy ko‘rsatmalarni o‘zi tuzishi shart emas. Joriy kompilyator reyestr eskrousining ichki funksiyalarini Kotodama’ga taqdim etadi; joylashtirish esa [Aqlli shartnomani yaratish va joylashtirish](./smart-contracts.md) bo‘yicha bajariladi. `open_offer` kirish nuqtasi `authorize(Admin)` bilan belgilangan, shuning uchun ijrochi uni chaqiruvchidan joylashtirilgan manzil va `permission: "Admin"` uchun `CanUseContractPermission` ruxsatiga ega bo‘lishni talab qiladi.

Buni `native_escrow.ko` nomida saqlang:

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

Quyidagini `compile-native-escrow.mjs` nomida saqlang va undan aynan shu manba kodini Node.js yordamida kompilyatsiya qilish uchun foydalaning:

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

Uni dastlabki talablarda tavsiflangan, manba kodidan yig‘ilgan paket muhitida ishga tushiring:

```bash
node ./compile-native-escrow.mjs
```

## Tekshirish {#verify}

Savdo maydonchasi eskrousi uchun mablag‘ chiqarilgandan keyin `FindAssetEscrowById` ni va ikkala tomonning aktiv balanslarini so‘rang. Yozuv `Released` holatida bo‘lishi, taklifni qabul qilgan xaridorni ko‘rsatishi va saqlashda mablag‘ qolmaganini bildirishi shart. Yuqoridagi Python qulfi uchun qaytarilgan identifikatorni saqlab qo‘ying va imzolangan so‘rovni takrorlang:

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

Oluvchining aktiv balansini ham so‘rang va u to‘rt birlikka oshganini tasdiqlang. Eskrou yozuvi va oluvchining amaldan keyingi holatisiz tranzaksiya kvitansiyasining o‘zi to‘liq tekshiruv emas.

## Muammolarni bartaraf etish {#troubleshooting}

- Ochish paytidagi `Not permitted` odatda vakolatli hisob tanlangan aktivni saqlashga o‘tkaza olmasligini bildiradi. Nizoni hal qilish uchun alohida global `CanResolveEscrowDispute` ruxsati kerak.
- `asset lock remaining amount changed since the drawdown was prepared` (yoki `...since the cancellation was prepared`) xatosi optimistik parallel bajarish ziddiyatidir. Yozuvni qayta so‘rang, boshqa yechish yoki bekor qilish mo‘ljallanganligini aniqlang va yangi holat maqbul bo‘lsagina yangi ko‘rsatmani imzolang.
- Ishonchli qulfdan faqat sozlangan chiqarish vakolatiga ega hisob mablag‘ yechib olishi mumkin. Oluvchi mablag‘ni o‘zi olishi sababli uni chiqara olmaydi.
- Savdo maydonchasida mablag‘ni chiqarish faqat taklif qabul qilingan va “to‘lov yuborildi” holati belgilangandan keyin mumkin; bekor qilish esa faqat hayot siklining oldingi holatlarida mumkin.
- Muddat tugashi reyestrning ishonchli vaqtiga qarab aniqlanadi. Mahalliy tizim soati bo‘yicha taym-autni `ExpireAssetLock` muvaffaqiyatli bajarilishining isboti deb hisoblamang.
- Komissiya xatosi hayot siklining shu qadamini yuborgan tomonga tegishli. Xaridor, sotuvchi (qulfni yaratgan hisob) va chiqarish vakolatiga ega hisobga alohida-alohida mablag‘ kiriting.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi o‘rnatilgan eskrou ko‘rsatmalari modeli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Qat’iy belgilangan kommitdagi o‘rnatilgan eskrou integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Qat’iy belgilangan kommitdagi Python eskrou mijozi metodlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Qat’iy belgilangan kommitdagi Kotodama o‘rnatilgan eskrou namunasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Aktivlar uchun o‘rnatilgan eskrou](/uz/blockchain/escrow.md)
- [O‘zaro almashtiriladigan aktivlar](./fungible-assets.md)
- [Ruxsatlar va rollar](./permissions-and-roles.md)
