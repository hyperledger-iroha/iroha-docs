---
translation_locale: ru
translation_source: /cookbook/native-escrow.md
translation_source_hash: 35364aa01ed8ab70a5a59da244701d31ff440d3958d2c4e47eac88957f8dbb05
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Встроенный эскроу активов {#native-asset-escrow}

## Результат {#outcome}

Выберите эскроу торговой площадки или блокировку активов с заданным получателем, пройдите текущий типизированный жизненный цикл на Rust или Python, привязывайте каждую повторную попытку по блокировке к оставшейся сумме, которую вы действительно прочитали, и скомпилируйте встроенный интерфейс эскроу Kotodama из JavaScript.

## Предварительные требования {#prerequisites}

- Числовое определение актива и аккаунт, открывающий эскроу (продавец), у которого достаточно актива.
- Аккаунт I105 со средствами и одним ключом для каждой стороны, которая отправляет шаг. Каждая сторона платит сетевую комиссию за собственные транзакции.
- Текущий SDK для Rust или Python из коммита Iroha `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`.
- Для примера с компилятором JavaScript — Node.js 24, а также локально собранный пакет `@iroha/iroha-js` и его нативный модуль `iroha_js_host`; следуйте разделу [Сборка JavaScript SDK из исходного кода](/ru/guide/tutorials/javascript.md#build-from-source). Сборки для браузера должны указывать `compilerUrl`, а не загружать нативный хост.
- Сгенерированная локальная сеть из раздела [Запуск Iroha](/ru/get-started/launch-iroha.md) или другая сеть, в которой стороны держат актив. Владельцы актива могут использовать обычный жизненный цикл, если это допускает политика актива. Для разрешения спора нужно глобальное разрешение `CanResolveEscrowDispute`.

Эскроу торговой площадки моделирует продавца, покупателя, платёж вне реестра и выдачу средств. В обычной блокировке указывается получатель и, при необходимости, отдельный аккаунт, уполномоченный выдавать средства; такие блокировки поддерживают частичную выплату, отмену и истечение срока.

## Шаги {#steps}

### 1. Завершите эскроу торговой площадки с помощью Rust {#_1-complete-a-marketplace-escrow-with-rust}

Эта функция получает настоящие типизированные ID и клиенты. Она открывает эскроу на 40 единиц, позволяет покупателю принять предложение и отметить платёж вне реестра, а затем продавцу — выдать средства с хранения. В каждой отправке через `FeePaymentIntent` указано, что комиссию платит полномочный аккаунт, а `submit` возвращает управление после того, как транзакция получает статус Applied.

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

`EscrowId::new(Hash::new("your-offer-name"))` выводит ID эскроу из имени. Аккаунтом хранения управляет реестр. Даже если выдать обычный токен разрешения на перевод актива, средства с действующего хранения нельзя вывести в обход жизненного цикла эскроу.

### 2. Создайте обычную блокировку и частично выдайте средства с помощью Python {#_2-open-and-partially-draw-a-generic-lock-with-python}

Перед выплатой из блокировки аккаунт, уполномоченный выдавать средства, запрашивает подписанным запросом запись реестра. Передача точного значения `remaining_amount` обеспечивает оптимистичный контроль параллельного доступа: устаревший параллельный запрос отклоняется, а средства на хранении не списываются дважды.

Создайте клиент для одной точно указанной сети, как в [практическом руководстве по Python](/ru/guide/tutorials/python.md):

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

Функция принимает этот клиент, ID аккаунтов сторон и необработанные байты их закрытых ключей. SDK выводит ID эскроу в реестре, хешируя текст `escrow_id`.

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

Комиссию платит подписывающий аккаунт, если не передать `fee_payment`.

Если параметр `expected_remaining_amount` не указан, Python SDK может запросить значение автоматически, но при передаче прочитанного значения подписанное экономическое предусловие видно в коде приложения.

В сценариях блокировки на Rust текущие конструкторы также требуют прочитанную сумму:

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

`DrawdownAssetLock::new` принимает три значения, а `CancelAssetLock::new` — два. Оба отклоняют запрос, если в блокировке находится другая сумма.

### 3. Скомпилируйте интерфейс эскроу Kotodama из JavaScript {#_3-compile-the-kotodama-escrow-surface-from-javascript}

JavaScript не нужно изобретать нетипизированные нативные инструкции. Текущий компилятор предоставляет Kotodama встроенные функции эскроу распределённого реестра; затем развертывание выполняется по руководству [Создать и развернуть смарт-контракт](./smart-contracts.md). Точка входа `open_offer` объявлена как `authorize(Admin)`, поэтому исполнитель требует, чтобы вызывающая сторона имела `CanUseContractPermission` для развернутого адреса и `permission: "Admin"`.

Сохраните этот код как `native_escrow.ko`:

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

Сохраните следующий код как `compile-native-escrow.mjs` и скомпилируйте с его помощью именно этот исходный файл из Node.js:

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

Запустите его в среде собранного из исходного кода пакета, описанной в предварительных требованиях:

```bash
node ./compile-native-escrow.mjs
```

## Проверка {#verify}

Для эскроу торговой площадки после выдачи средств запросите `FindAssetEscrowById` и балансы актива обеих сторон. В записи должно быть состояние `Released`, указан принявший предложение покупатель и не должно оставаться средств на хранении. Для блокировки из примера на Python сохраните возвращённый ID и повторите подписанный запрос:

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

Запросите также баланс актива у получателя и убедитесь, что он вырос на четыре единицы. Квитанция о транзакции без записи эскроу и итогового состояния получателя — неполная проверка.

## Устранение неполадок {#troubleshooting}

- Ошибка `Not permitted` при открытии обычно означает, что полномочный аккаунт не может перевести выбранный актив на хранение. Чтобы урегулировать спор, нужно отдельное глобальное разрешение `CanResolveEscrowDispute`.
- `asset lock remaining amount changed since the drawdown was prepared` (или `...since the cancellation was prepared`) — это конфликт оптимистичного управления параллелизмом. Повторно запросите запись, определите, было ли другое списание/отмена намеренным действием, и подпишите новую инструкцию только в том случае, если новое состояние приемлемо.
- Выплату из доверенной блокировки может сделать только настроенный аккаунт, уполномоченный выдавать средства. Получатель не может выдать средства только потому, что они предназначены ему.
- Выдача в эскроу торговой площадки действительна только после принятия и отметки об отправке платежа; отмена возможна только в более ранних состояниях жизненного цикла.
- Истечение срока определяется по достоверному времени реестра. Не считайте локальный тайм-аут по системному времени доказательством того, что инструкция `ExpireAssetLock` пройдёт.
- Ошибка комиссии относится к стороне, которая отправляет этот шаг жизненного цикла. Отдельно пополните аккаунты покупателя, продавца (аккаунта, открывшего блокировку) и аккаунта, уполномоченного выдавать средства.

## Исходный код и связанные документы {#source-and-related-docs}

- [Модель инструкций встроенного эскроу на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_data_model/src/isi/escrow.rs)
- [Интеграционные тесты встроенного эскроу на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/native_escrow.rs)
- [Методы клиента Python для эскроу на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/python/iroha_python/src/iroha_python/client.py)
- [Пример встроенного эскроу на Kotodama на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko)
- [Встроенный эскроу активов](/ru/blockchain/escrow.md)
- [Взаимозаменяемые активы](./fungible-assets.md)
- [Разрешения и роли](./permissions-and-roles.md)
