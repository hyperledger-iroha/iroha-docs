---
translation_locale: az
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Daxili aktiv eskrousu {#native-asset-escrow}

## Nəticə {#outcome}

Ticarət meydançası eskrousu ilə təyinat hesabına bağlı aktiv kilidi arasında seçim edin, cari tipləşdirilmiş həyat dövrünü Rust və ya Python ilə icra edin, kilidlə bağlı hər təkrar cəhdi faktiki müşahidə etdiyiniz qalan məbləğə bağlayın və Kotodama-nın daxili eskrou interfeysini JavaScript-dən kompilyasiya edin.

## İlkin şərtlər {#prerequisites}

- Ədədi aktiv tərifi və kifayət qədər miqdara malik olan kilidi yaradan/satıcı.
- Addım göndərən hər tərəf üçün bir açarla idarə olunan, vəsaiti olan I105 hesabı. Hər tərəf öz tranzaksiyalarının şəbəkə komissiyasını ödəyir.
- Iroha-nın `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` kommitindən cari Rust və ya Python SDK-sı.
- JavaScript kompilyator nümunəsi üçün Node.js 24, həmçinin lokal yığılmış `@iroha/iroha-js` paketi və onun nativ `iroha_js_host` modulu; [JavaScript SDK-sının mənbədən yığılması](/az/guide/tutorials/javascript.md#build-from-source) addımlarına əməl edin. Brauzer yığmaları nativ modulu yükləmək əvəzinə `compilerUrl` təqdim etməlidir.
- [Iroha-nın işə salınması](/az/get-started/launch-iroha.md) səhifəsindəki yaradılmış lokal şəbəkə və ya tərəflərin aktivə malik olduğu başqa şəbəkə. Aktiv siyasəti icazə verirsə, aktiv sahibləri adi həyat dövründən istifadə edə bilər. Mübahisənin həlli üçün qlobal `CanResolveEscrowDispute` icazəsi lazımdır.

Ticarət meydançası eskrousu satıcını, alıcını, zəncirdənkənar ödənişi və vəsaitin buraxılmasını modelləşdirir. Ümumi kilidlər təyinat hesabını və istəyə bağlı olaraq vəsaiti buraxan ayrıca səlahiyyətli hesabı göstərir; onlar qismən çıxarışı, ləğvi və müddətin bitməsini dəstəkləyir.

## Addımlar {#steps}

### 1. Rust ilə ticarət meydançası eskrousunu tamamlayın {#_1-complete-a-marketplace-escrow-with-rust}

Bu funksiya həqiqi tipləşdirilmiş ID-ləri və müştəriləri qəbul edir. O, 40 vahid üçün eskrou yaradır, alıcının onu qəbul etməsinə və zəncirdənkənar ödənişi qeyd etməsinə, sonra isə satıcının vəsaiti buraxmasına imkan verir. Hər göndərmə komissiyanı ödəyən səlahiyyətli hesabı `FeePaymentIntent` ilə göstərir və `submit` tranzaksiya Applied olduqdan sonra nəticə qaytarır.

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

`EscrowId::new(Hash::new("your-offer-name"))` addan eskrou ID-si törədir. Kastodi hesabını reyestr idarə edir. Adi aktiv köçürmə tokeninin verilməsi aktiv kastodidəki vəsaitin eskrou həyat dövründən kənarda çıxarılmasına imkan vermir.

### 2. Python ilə ümumi kilid yaradın və ondan qismən çıxarış edin {#_2-open-and-partially-draw-a-generic-lock-with-python}

Vəsaiti buraxan səlahiyyətli hesab kiliddən çıxarışdan əvvəl daxili qeydi imzalanmış sorğu ilə oxuyur. Məhz həmin `remaining_amount` dəyərinin ötürülməsi optimist paralellik nəzarətini təmin edir: köhnəlmiş paralel sorğu kastodidən iki dəfə vəsait silmək əvəzinə rədd edilir.

[Python dərsliyində](/az/guide/tutorials/python.md) olduğu kimi, müştərini dəqiq bir şəbəkə üçün yaradın:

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

Funksiya həmin müştərini, tərəflərin hesab ID-lərini və şəxsi açarlarının xam baytlarını qəbul edir. SDK `escrow_id` mətnini heşləyərək reyestrdəki eskrou ID-sini törədir.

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

`fee_payment` ötürməsəniz, komissiyanı imzalayan hesab ödəyir.

`expected_remaining_amount` göstərilmədikdə Python SDK-sı avtomatik sorğu göndərə bilər, lakin müşahidə edilmiş dəyərin ötürülməsi imzalanmış iqtisadi ilkin şərti tətbiqin kodunda görünən edir.

Rust kilid axınlarında cari konstruktorlar müşahidə edilmiş məbləği də tələb edir:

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

`DrawdownAssetLock::new` üç, `CancelAssetLock::new` isə iki dəyər qəbul edir. Kiliddəki məbləğ fərqli olduqda hər ikisi sorğunu rədd edir.

### 3. Kotodama eskrou interfeysini JavaScript-dən kompilyasiya edin {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript-in tipsiz daxili təlimatlar uydurmasına ehtiyac yoxdur. Cari kompilyator reyestrin escrow daxili funksiyalarını Kotodama-ya təqdim edir; yerləşdirmə daha sonra [Ağıllı müqavilə yaradın və yerləşdirin](./smart-contracts.md) bələdçisinə uyğun aparılır. `open_offer` giriş nöqtəsi `authorize(Admin)` kimi elan olunub, buna görə icraçı onu çağıranın yerləşdirilmiş ünvan və `permission: "Admin"` üçün `CanUseContractPermission` icazəsinə malik olmasını tələb edir.

Bunu `native_escrow.ko` adı ilə saxlayın:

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

Aşağıdakını `compile-native-escrow.mjs` adı ilə saxlayın və ondan məhz həmin mənbəni Node.js-dən kompilyasiya etmək üçün istifadə edin:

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

Onu ilkin tələblərdə təsvir edilən, mənbədən yığılmış paket mühitindən icra edin:

```bash
node ./compile-native-escrow.mjs
```

## Yoxlama {#verify}

Ticarət meydançası eskrousu üçün vəsait buraxıldıqdan sonra `FindAssetEscrowById` sorğusunu və hər iki tərəfin aktiv balanslarını sorğulayın. Qeyd `Released` statusunda olmalı, qəbul edən alıcını göstərməli və kastodidə qalıq göstərməməlidir. Yuxarıdakı Python kilidi üçün qaytarılan ID-ni saxlayın və imzalanmış sorğunu təkrarlayın:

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

Təyinat hesabının aktiv balansını da sorğulayın və onun dörd vahid artdığını təsdiqləyin. Eskrou qeydi və təyinat hesabının son vəziyyəti olmadan tranzaksiya qəbzi natamam yoxlamadır.

## Problemlərin həlli {#troubleshooting}

- Yaratma zamanı `Not permitted` adətən səlahiyyətli hesabın seçilmiş aktivi kastodiyə köçürə bilmədiyini bildirir. Mübahisənin həlli üçün ayrıca qlobal `CanResolveEscrowDispute` icazəsi tələb olunur.
- `asset lock remaining amount changed since the drawdown was prepared` (və ya `...since the cancellation was prepared`) optimist paralellik münaqişəsidir. Qeydi yenidən sorğulayın, digər çıxarmanın/ləğvin nəzərdə tutulub-tutulmadığına qərar verin və yalnız yeni vəziyyət məqbuldursa, yeni təlimatı imzalayın.
- Etibarlı kiliddən yalnız vəsaiti buraxmaq üçün təyin edilmiş səlahiyyətli hesab çıxarış edə bilər. Təyinat hesabı sadəcə vəsaiti alacağı üçün onu buraxa bilməz.
- Ticarət meydançasında vəsaitin buraxılması yalnız qəbuldan və ödənişin göndərildiyi vəziyyətdən sonra mümkündür; ləğv isə həyat dövrünün daha erkən vəziyyətləri ilə məhdudlaşır.
- Müddətin bitməsi reyestrin mötəbər vaxtından istifadə edir. Lokal saatla ölçülən vaxt aşımını `ExpireAssetLock` təlimatının uğurlu olacağının sübutu saymayın.
- Komissiya xətası həyat dövrünün həmin addımını göndərən tərəfə aiddir. Alıcını, satıcını/kilidi yaradanı və buraxılış səlahiyyəti olan hesabı ayrı-ayrılıqda maliyyələşdirin.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə daxili eskrou təlimatlarının modeli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Bərkidilmiş kommitdə daxili eskrounun inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Bərkidilmiş kommitdə Python müştərisinin eskrou metodları](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Bərkidilmiş kommitdə Kotodama daxili eskrou nümunəsi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Daxili aktiv eskrousu](/az/blockchain/escrow.md)
- [Əvəzolunan aktivlər](./fungible-assets.md)
- [İcazələr və rollar](./permissions-and-roles.md)
