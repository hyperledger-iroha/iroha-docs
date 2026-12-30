---
translation_locale: kk
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Активтерге арналған кіріктірілген эскроу {#native-asset-escrow}

## Нәтиже {#outcome}

Маркетплейс эскроуы мен алушысы бекітілген актив құлпының бірін таңдаңыз, ағымдағы типтелген өмірлік циклді Rust немесе Python арқылы орындаңыз, құлып бойынша әр қайталау әрекетін өзіңіз нақты көрген қалған сомаға байлаңыз және Kotodama тілінің кіріктірілген эскроу интерфейсін JavaScript арқылы компиляциялаңыз.

## Алғышарттар {#prerequisites}

- Сандық актив анықтамасы және жеткілікті мөлшерге ие сатушы немесе құлыпты жасайтын аккаунт.
- Қадам жіберетін әрбір тарап үшін қаржыландырылған, бір кілтті I105 аккаунты. Әр тарап өз транзакцияларының желілік комиссиясын өзі төлейді.
- Iroha репозиторийінің `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76` коммитінен алынған ағымдағы Rust немесе Python SDK.
- JavaScript компиляторының мысалы үшін Node.js 24, сондай-ақ жергілікті құрастырылған `@iroha/iroha-js` пакеті және оның нативті `iroha_js_host` модулі; [JavaScript SDK құралын бастапқы кодтан құрастыру баптауын](/kk/guide/tutorials/javascript.md#build-from-source) орындаңыз. Браузерге арналған құрастырылымдар нативті хост модулін жүктеудің орнына `compilerUrl` беруі тиіс.
- [Iroha желісін іске қосу](/kk/get-started/launch-iroha.md) бетінен алынған, жасалған жергілікті желі немесе тараптар активті ұстайтын басқа желі. Актив саясаты рұқсат етсе, актив иелері кәдімгі өмірлік циклді пайдалана алады. Дауды шешуге жаһандық `CanResolveEscrowDispute` рұқсаты қажет.

Маркетплейс эскроуы сатушыны, сатып алушыны, блокчейннен тыс төлемді және босатуды модельдейді. Жалпылама құлыптар алушыны және қалауыңызша босату құқығы бар бөлек аккаунтты атайды; олар ішінара төлеуді, күшін жоюды және мерзімнің өтуін қолдайды.

## Қадамдар {#steps}

### 1. Rust арқылы маркетплейс эскроуын аяқтау {#_1-complete-a-marketplace-escrow-with-rust}

Бұл функция нақты типтелген ID мәндерін және клиенттерді алады. Ол 40 бірлікке эскроу ашады, сатып алушыға қабылдап, блокчейннен тыс төлемді белгілеуге, содан кейін сатушыға сақтаудағы активті босатуға мүмкіндік береді. Әр жіберуде комиссия төлеуші ретінде уәкілетті аккаунт `FeePaymentIntent` арқылы көрсетіледі, ал `submit` транзакция Applied болғаннан кейін қайтады.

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

`EscrowId::new(Hash::new("your-offer-name"))` эскроу ID-ін атаудан алады. Кастодиандық аккаунтты тізілім басқарады. Активті аударудың кәдімгі рұқсат токенін беру белсенді кастодиандық қаражатты эскроу өмірлік циклінен тыс шығарып алуға мүмкіндік бермейді.

### 2. Python арқылы жалпылама құлып жасау және одан ішінара төлеу {#_2-open-and-partially-draw-a-generic-lock-with-python}

Босату құқығы бар аккаунт ішінара төлеуден бұрын қол қойылған сұраумен кіріктірілген жазбаны оқиды. Дәл сол `remaining_amount` мәнін беру оптимистік параллельдікті қамтамасыз етеді: ескірген параллель сұраныс сақтаудағы қаражатты екі рет шегерудің орнына қабылданбайды.

[Python практикалық сабағындағыдай](/kk/guide/tutorials/python.md), клиентті нақты бір желі үшін жасаңыз:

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

Функция сол клиентті, тараптардың аккаунт ID мәндерін және өңделмеген жеке кілт байттарын алады. SDK тізілімдегі эскроу ID-ін `escrow_id` мәтінін хэштеу арқылы алады.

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

`fee_payment` берілмесе, комиссияны қол қоятын аккаунт төлейді.

`expected_remaining_amount` берілмесе, Python SDK оны автоматты түрде сұрай алады, бірақ көрген мәніңізді беру қол қойылған экономикалық алғышартты қолданба кодында көрнекі етеді.

Rust тіліндегі құлып процестерінде ағымдағы конструкторлар да көрілген соманы талап етеді:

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

`DrawdownAssetLock::new` үш мән, ал `CancelAssetLock::new` екі мән алады. Құлыптағы сома өзгеше болса, екеуі де сұранысты қабылдамайды.

### 3. JavaScript арқылы Kotodama эскроу интерфейсін компиляциялау {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript-ке типтелмеген төл нұсқауларды ойлап табудың қажеті жоқ. Ағымдағы компилятор тізілімнің эскроу кірістірілген функцияларын Kotodama-ға ұсынады; орналастыру одан кейін [Смарт-келісімшартты құрастыру және орналастыру](./smart-contracts.md) нұсқаулығына сәйкес жүргізіледі. `open_offer` кіру нүктесі `authorize(Admin)` болып жарияланған, сондықтан орындаушы оны шақырушыдан орналастырылған мекенжай мен `permission: "Admin"` үшін `CanUseContractPermission` рұқсатын талап етеді.

Мұны `native_escrow.ko` атауымен сақтаңыз:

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

Мына кодты `compile-native-escrow.mjs` атауымен сақтап, дәл сол бастапқы кодты Node.js арқылы компиляциялау үшін пайдаланыңыз:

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

Оны алғышарттарда сипатталған, бастапқы кодтан құрастырылған пакет ортасынан іске қосыңыз:

```bash
node ./compile-native-escrow.mjs
```

## Тексеру {#verify}

Маркетплейс эскроуында босатудан кейін `FindAssetEscrowById` нәтижесін және екі тараптың актив баланстарын сұраңыз. Жазба `Released` мәртебесінде болуы, қабылдаған сатып алушыны атауы және сақтауда қаражат қалмағанын көрсетуі тиіс. Жоғарыдағы Python құлпы үшін қайтарылған ID-ді сақтап, қол қойылған сұрауды қайталаңыз:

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

Алушының актив балансын да сұрап, оның төрт бірлікке көбейгенін растаңыз. Эскроу жазбасы мен алушының операциядан кейінгі күйінсіз транзакция түбіртегінің өзі толық тексеру болып саналмайды.

## Ақауларды жою {#troubleshooting}

- Ашу кезіндегі `Not permitted` әдетте уәкілетті аккаунт таңдалған активті сақтауға аудара алмайтынын білдіреді. Дауды шешу үшін бөлек жаһандық `CanResolveEscrowDispute` рұқсаты қажет.
- `asset lock remaining amount changed since the drawdown was prepared` (немесе `...since the cancellation was prepared`) — оптимистік параллельдік қақтығысы. Жазбаны қайта сұраңыз, басқа алу/болдырмау әрекеті әдейі жасалғанын шешіңіз және жаңа күй қолайлы болса ғана жаңа нұсқауға қол қойыңыз.
- Сенімді құлыптан қаражатты тек конфигурацияда көрсетілген босату құқығы бар аккаунт төлей алады. Алушы қаражат өзіне түсетіндіктен ғана құлыпты босата алмайды.
- Маркетплейсте босату тек ұсыныс қабылданып, төлем жіберілген күйге жеткеннен кейін жарамды; күшін жоюға өмірлік циклдің одан ерте күйлерінде ғана рұқсат етіледі.
- Мерзімнің өтуі тізілімнің сенімді уақыты бойынша анықталады. Жергілікті жүйелік сағат бойынша тайм-аутты `ExpireAssetLock` өтетінінің дәлелі деп қарамаңыз.
- Комиссия қатесі өмірлік циклдің сол қадамын жіберген тарапқа қатысты. Сатып алушыны, сатушыны/құлыпты жасаған аккаунтты және босату құқығы бар аккаунтты бөлек-бөлек қаржыландырыңыз.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі кіріктірілген эскроу нұсқауларының моделі](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Бекітілген коммиттегі кіріктірілген эскроудың интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Бекітілген коммиттегі Python эскроу клиентінің әдістері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Бекітілген коммиттегі Kotodama кіріктірілген эскроу үлгісі](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Активтерге арналған кіріктірілген эскроу](/kk/blockchain/escrow.md)
- [Өзара алмастырылатын активтер](./fungible-assets.md)
- [Рұқсаттар мен рөлдер](./permissions-and-roles.md)
