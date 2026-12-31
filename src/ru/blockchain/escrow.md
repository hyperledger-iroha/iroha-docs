---
translation_locale: ru
translation_source: /blockchain/escrow.md
translation_source_hash: 01326ac71c8de8934eb85be9cbea4fce50297f80efce9e1be9168fa29cbbf3b9
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Встроенный эскроу активов {#native-asset-escrow}

Встроенный эскроу — это механизм хранения числовых активов под управлением реестра. Вместо того чтобы отправлять активы на аккаунт приложения и полагаться на то, что код приложения его защитит, инструкции ISI эскроу переводят ценности на детерминированный аккаунт хранения протокола и записывают жизненный цикл эскроу в мировое состояние.

Используйте встроенный эскроу для расчётов на торговых площадках, координации платежей вне реестра по образцу Aitai, поэтапных блокировок и платежей, которые выдаются, когда указанные аккаунты подтверждают выполнение условий. Каждая запись — публичное состояние реестра.

## Основные понятия {#concepts}

| Понятие | Описание |
| --- | --- |
| `EscrowId` | Идентификатор, который выбирает вызывающая сторона; обёртка над хешем. Должен быть уникальным среди всех эскроу и блокировок в сети. |
| `AssetEscrowRecord` | Запись об одном эскроу или одной блокировке. Её вид — `Marketplace`, `Lock` или `Conditional`. |
| Аккаунт хранения | Детерминированный аккаунт протокола, который выводится из ID сети, ID эскроу и определения актива. Ключа от него нет ни у кого. |
| Хеши свидетельств | Хеши свидетельств могут указывать на счета, решения, сообщения, манифесты хранилища и другие свидетельства вне реестра. Само содержимое свидетельства в записи эскроу не хранится. |

Записи содержат продавца, необязательного покупателя, определение актива, общую сумму, аккаунт хранения, статус жизненного цикла, вид поведения, оставшуюся сумму, необязательный аккаунт, уполномоченный выдавать средства, необязательное время истечения, хеши свидетельств, условия, временные метки и необязательные сведения о разрешении спора.

Суммы эскроу должны быть положительными числовыми количествами актива и соответствовать числовой спецификации определения актива. Пока эскроу или блокировка активны, обычные переводы активов не могут опустошить аккаунт хранения; вывести из него средства можно только описанными ниже ISI эскроу. Регистрацию определения актива нельзя отменить, пока его использует активный эскроу.

## Эскроу для торговых площадок {#marketplace-escrow}

Эскроу для торговой площадки согласует выдачу актива в реестре с оплатой или доставкой вне реестра.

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

| ISI | Кто отправляет | Действие |
| --- | --- | --- |
| `OpenAssetEscrow` | Продавец | Блокирует числовой актив продавца на хранении протокола и создаёт запись торговой площадки в состоянии `Open`. |
| `AcceptAssetEscrow` | Покупатель | Записывает покупателя и переводит `Open` в `Accepted`. Продавец не может принять собственный эскроу. |
| `MarkEscrowPaymentSent` | Покупатель, принявший эскроу | Переводит `Accepted` в `PaymentSent`, когда покупатель отправил платёж вне реестра. |
| `ReleaseAssetEscrow` | Продавец | Переводит `PaymentSent` в `Released` и передаёт покупателю всю сумму эскроу. |
| `CancelAssetEscrow` | Продавец | Переводит `Open` или `Accepted` в `Cancelled` и возвращает средства продавцу, пока платёж не отмечен. |
| `OpenEscrowDispute` | Продавец или покупатель, принявший эскроу | Переводит `Accepted` или `PaymentSent` в `Disputed` и добавляет хеши свидетельств. |
| `ResolveEscrowDispute` | Аккаунт с `CanResolveEscrowDispute` | Переводит `Disputed` в `Resolved` и делит сумму между покупателем и продавцом. |

Суммы при разрешении спора должны быть неотрицательными, а `buyer_amount + seller_amount` должно равняться сумме эскроу. Нулевые части допускаются, но в целом распределение должно охватывать весь заблокированный баланс.

### Пример на Rust {#rust-example}

В этом примере предполагается, что аккаунты продавца и покупателя уже существуют, определение актива зарегистрировано как числовое, а у продавца достаточно средств на балансе. Каждый аккаунт сам платит комиссию за свою транзакцию. `submit` возвращает управление, когда транзакция окончательна.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{
            AcceptAssetEscrow, MarkEscrowPaymentSent, OpenAssetEscrow,
            ReleaseAssetEscrow,
        },
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn release_marketplace_escrow(
    seller_client: &Client,
    buyer_client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-marketplace-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    seller_client.submit(
        OpenAssetEscrow::with_evidence_hashes(
            escrow_id,
            asset_definition_id,
            Quantity::from(40_u64),
            vec![Hash::new("invoice:2026-001")],
        ),
        fee.clone(),
    )?;

    buyer_client.submit(AcceptAssetEscrow::new(escrow_id), fee.clone())?;
    buyer_client.submit(MarkEscrowPaymentSent::new(escrow_id), fee.clone())?;
    seller_client.submit(ReleaseAssetEscrow::new(escrow_id), fee)?;

    Ok(())
}
```

Чтобы прочитать результат, см. [Запросы и события](#queries-and-events).

## Обычные блокировки активов {#generic-asset-locks}

Блокировки активов используют тот же тип записи хранения, но это не предложения между покупателем и продавцом. Они блокируют средства для аккаунта назначения и при необходимости требуют, чтобы средства выдавал отдельный уполномоченный аккаунт.

| ISI | Кто отправляет | Действие |
| --- | --- | --- |
| `OpenAssetLock` | Аккаунт-источник | Блокирует положительную сумму, записывает получателя как покупателя и задаёт статус `Locked`. |
| `DrawdownAssetLock` | Аккаунт, уполномоченный выдавать средства, или получатель, если такой аккаунт не задан | Переводит получателю часть оставшихся на хранении средств или их все. |
| `CancelAssetLock` | Аккаунт, создавший блокировку | Отменяет активную блокировку и возвращает оставшуюся сумму этому аккаунту. |
| `ExpireAssetLock` | Любой полномочный аккаунт транзакции после крайнего срока | Завершает блокировку по истечении срока, когда время блока достигает `expires_at_ms`, и возвращает оставшуюся сумму создавшему её аккаунту. Блокировка без `expires_at_ms` не может истечь. |

`DrawdownAssetLock` и `CancelAssetLock` содержат оставшуюся сумму, которую ожидает подписант. Если другая транзакция изменила блокировку раньше, суммы не совпадут и инструкция завершится ошибкой. Поэтому повторная попытка не может привести к двойной выплате.

`DrawdownAssetLock` оставляет запись в состоянии `Locked`, пока остаётся хоть какая-то сумма. Когда остаток достигает нуля, статус меняется на `DrawnDown`, и запись закрывается.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{CancelAssetLock, DrawdownAssetLock, OpenAssetLock},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn drawdown_and_cancel_asset_lock(
    opener_client: &Client,
    release_authority_client: &Client,
    asset_definition_id: AssetDefinitionId,
    destination: AccountId,
    release_authority: AccountId,
) -> eyre::Result<()> {
    let lock_id = EscrowId::new(Hash::new("docs-asset-lock-trusted"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    // Lock 40 units for the destination, without an expiry time.
    opener_client.submit(
        OpenAssetLock::with_options(
            lock_id,
            asset_definition_id,
            destination,
            Quantity::from(40_u64),
            Some(release_authority),
            None,
            vec![Hash::new("milestone-plan-v1")],
        ),
        fee.clone(),
    )?;

    // Pay 15 of the 40 units. The lock keeps 25.
    release_authority_client.submit(
        DrawdownAssetLock::new(lock_id, Quantity::from(15_u64), Quantity::from(40_u64)),
        fee.clone(),
    )?;

    // Refund the remaining 25 units to the opener.
    opener_client.submit(
        CancelAssetLock::new(lock_id, Quantity::from(25_u64)),
        fee,
    )?;

    Ok(())
}
```

Чтобы задать блокировке крайний срок, передайте `Some(expires_at_ms)` при её создании. После этого времени любой аккаунт может отправить `ExpireAssetLock::new(lock_id)`.

## Условный эскроу {#conditional-escrow}

Условный эскроу блокирует средства, пока указанные подтверждающие аккаунты не подтвердят список условий. Никому не нужно выдавать средства вручную: последнее подходящее подтверждение выплачивает бенефициару всю сумму.

| ISI | Кто отправляет | Действие |
| --- | --- | --- |
| `OpenConditionalEscrow` | Исходный аккаунт | Блокирует положительную сумму и записывает бенефициара, условия и время истечения. Статус — `Locked`. |
| `AttestEscrowCondition` | Подтверждающий аккаунт, указанный в условии | Записывает значение для следующего условия. Последнее условие выдаёт бенефициару всю сумму и устанавливает `Released`. |
| `ExpireConditionalEscrow` | Любой полномочный аккаунт транзакции после крайнего срока | Возвращает всю сумму открывшему эскроу аккаунту и устанавливает `Expired`. |

<FlowScene name="conditionalEscrow">

1. Открывающий аккаунт блокирует средства на аккаунте хранения, за который никто не может подписать.
2. Подтверждающие аккаунты по очереди подтверждают свои условия.
3. Последнее подтверждение выплачивает бенефициару всю сумму.
4. Если крайний срок наступает раньше, любой может инициировать возврат средств открывшему аккаунту.

</FlowScene>

Есть два вида условий:

- `Oracle` указывает один подтверждающий аккаунт, порядковый номер и проверку. Проверка — это либо `Equals`, которая сравнивает логическое значение, текст или количество, либо `QuantityAtMost`, которая принимает количество не выше предела.
- `Within` задаёт временное окно, отсчитываемое от блока, который открывает эскроу. В одном эскроу может быть не более одного такого условия.

Действуют следующие правила:

- В эскроу от 1 до 64 условий с уникальными ID, и хотя бы одно из них — `Oracle`. Эскроу может содержать до 64 хешей свидетельств.
- Порядковые номера начинаются с 1 и идут без пропусков. Подтверждающие аккаунты должны действовать в этом порядке.
- Подтверждение со значением, которое не проходит проверку, отклоняется и ничего не меняет.
- Крайний срок — это `expires_at_ms` или конец окна `Within`, смотря что наступит раньше. После него подтверждения отклоняются.
- Открывший аккаунт не может отменить или изменить эскроу.

В этом примере склад подтверждает доставку, а затем инспектор сообщает о температуре не выше 8 градусов:

```rust
use std::num::NonZeroU32;

use iroha::{
    blocking::Client,
    data_model::{
        escrow::{
            ConditionalEscrowCondition, ConditionalEscrowOracleCondition,
            ConditionalEscrowPredicate, ConditionalEscrowValue,
        },
        isi::escrow::{AttestEscrowCondition, OpenConditionalEscrow},
        prelude::*,
        transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn pay_on_delivery(
    buyer_client: &Client,
    warehouse_client: &Client,
    inspector_client: &Client,
    warehouse: AccountId,
    inspector: AccountId,
    supplier: AccountId,
    asset_definition_id: AssetDefinitionId,
    expires_at_ms: u64,
) -> eyre::Result<()> {
    let escrow_id = EscrowId::new(Hash::new("docs-conditional-escrow-001"));
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    let conditions = vec![
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "delivered".parse()?,
            attestor: warehouse,
            predicate: ConditionalEscrowPredicate::Equals(ConditionalEscrowValue::Bool(true)),
            sequence: NonZeroU32::new(1).expect("nonzero"),
        }),
        ConditionalEscrowCondition::Oracle(ConditionalEscrowOracleCondition {
            id: "max_temperature".parse()?,
            attestor: inspector,
            predicate: ConditionalEscrowPredicate::QuantityAtMost(Quantity::from(8_u64)),
            sequence: NonZeroU32::new(2).expect("nonzero"),
        }),
    ];

    buyer_client.submit(
        OpenConditionalEscrow::new(
            escrow_id,
            asset_definition_id,
            supplier,
            Quantity::from(500_u64),
            conditions,
            expires_at_ms,
        ),
        fee.clone(),
    )?;

    warehouse_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "delivered".parse()?,
            ConditionalEscrowValue::Bool(true),
            Some(Hash::new("delivery-note-778")),
        ),
        fee.clone(),
    )?;

    // The last condition passes, so the supplier receives 500 units.
    inspector_client.submit(
        AttestEscrowCondition::new(
            escrow_id,
            "max_temperature".parse()?,
            ConditionalEscrowValue::Quantity(Quantity::from(6_u64)),
            None,
        ),
        fee,
    )?;

    Ok(())
}
```

Условный эскроу может быть и одной из частей атомарного расчёта. См. [Финансовые инструменты](/ru/blockchain/financial-instruments.md#settlement).

## Блокировки под управлением контракта {#contract-controlled-locks}

Смарт-контракт может держать блокировку, средства которой может переместить только он сам. Плательщик подписывает вызов контракта, и контракт создаёт блокировку в той же транзакции. После этого ни плательщик, ни получатель не могут напрямую получить средства, отменить блокировку или завершить её по истечении срока: каждое изменение должно исходить от того же развёрнутого контракта.

Контракты Kotodama используют такие функции:

| Функция | Действие |
| --- | --- |
| `ledger::asset_lock::open` | Блокирует сумму под ключом, который выбирает контракт. |
| `ledger::asset_lock::drawdown` | Выплачивает получателю часть оставшейся суммы или её всю. |
| `ledger::asset_lock::cancel` | Возвращает оставшуюся сумму плательщику. |
| `ledger::asset_lock::expire` | Возвращает оставшуюся сумму после `expires_at_ms`. |

`release_until_ms` задаёт последний момент, когда контракт может выплатить средства. `cancel_not_before_ms` задаёт первый момент, когда он может отменить блокировку. Оба значения фиксируются при создании блокировки. Соответствующие ISI, например `OpenControlledAssetLockV1`, отклоняются, если аккаунт отправляет их вне вызова контракта.

## Споры {#disputes}

Эскроу торговой площадки может перейти к спору из `Accepted` или `PaymentSent`. Открыть спор могут только записанные продавец или покупатель. Для разрешения спора нужно `CanResolveEscrowDispute`, выданное аккаунту арбитра напрямую или полученное через роль.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::{OpenEscrowDispute, ResolveEscrowDispute},
        prelude::*,
        transaction::FeePaymentIntent,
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
    let fee = FeePaymentIntent::authority(Vec::new(), None);

    admin_client.submit(
        Grant::account_permission(Permission::from(CanResolveEscrowDispute), court),
        fee.clone(),
    )?;

    buyer_client.submit(
        OpenEscrowDispute::with_evidence_hashes(
            escrow_id,
            vec![Hash::new("buyer-payment-receipt")],
        ),
        fee.clone(),
    )?;

    // Split the 40 units: 30 to the buyer and 10 to the seller.
    court_client.submit(
        ResolveEscrowDispute::with_evidence_hashes(
            escrow_id,
            Quantity::from(30_u64),
            Quantity::from(10_u64),
            vec![Hash::new("court-judgement-001")],
        ),
        fee,
    )?;

    Ok(())
}
```

## Использование SDK {#sdk-usage}

SDK охватывают разные части встроенного эскроу. Полная типизированная модель данных есть в Rust.

| SDK | Что использовать | Возможности |
| --- | --- | --- |
| [Rust](#rust-sdk) | `iroha::data_model::isi::escrow` | Все инструкции, запросы и события эскроу и блокировок. |
| [Python](#python-asset-locks) | Методы `TransactionDraft` и вспомогательные методы клиента `*_and_wait` | Обычные блокировки активов и условный эскроу, а также запросы записей. |
| [JavaScript / TypeScript](#javascript-and-typescript-kotodama) | Функции `build*Instruction` и `compileKotodamaProgram` из `@iroha/iroha-js/kotodama-compiler` | Условный эскроу, отмена блокировок активов и вызовы эскроу внутри контрактов Kotodama. |
| [Kotlin / JVM](#kotlin-and-jvm) | Классы `InstructionTemplate` в `org.hyperledger.iroha.sdk.core.model.instructions` | Эскроу для торговых площадок. |
| [Swift / iOS](#swift-and-ios) | `NativeEscrowInstructionBuilders` и вспомогательные методы `IrohaSDK.build*Escrow*` | Эскроу для торговых площадок и отмена блокировок активов. |

Примеры ниже посвящены построению инструкций. Пополнение аккаунта, управление подписями и отправка транзакций выполняются как обычно для каждого SDK.

### Rust SDK {#rust-sdk}

Используйте SDK для Rust, если вам нужны все нативные возможности или поддержка запросов и событий. Примеры выше показывают выдачу средств на торговой площадке, выплату из обычной блокировки, выдачу по условиям и разрешение спора с помощью `iroha::data_model::isi::escrow`.

```rust
use iroha::{
    blocking::Client,
    data_model::{
        isi::escrow::OpenAssetEscrow, prelude::*, transaction::FeePaymentIntent,
    },
};
use iroha_crypto::Hash;

fn open_and_read(
    client: &Client,
    asset_definition_id: AssetDefinitionId,
) -> eyre::Result<AssetEscrowRecord> {
    let escrow_id = EscrowId::new(Hash::new("docs-rust-sdk-escrow"));

    client.submit(
        OpenAssetEscrow::new(escrow_id, asset_definition_id, Quantity::from(10_u64)),
        FeePaymentIntent::authority(Vec::new(), None),
    )?;

    Ok(client
        .client()
        .query_single(FindAssetEscrowById::new(escrow_id))?)
}
```

Для `FindAssetEscrowById` нужно разрешение `CanReadAllLedgerData`. Продавец или покупатель без этого разрешения может получить собственные записи с помощью `FindAssetEscrowsBySeller` или `FindAssetEscrowsByBuyer`.

### Блокировки активов на Python {#python-asset-locks}

SDK для Python предоставляет полноценные вспомогательные методы для обычных блокировок активов. Используйте их для поэтапных платежей, выплат по решению аккаунта, уполномоченного выдавать средства, отмены аккаунтом, создавшим блокировку, и возврата средств по истечении срока. Сеть выбирается в конфигурации клиента, а `fee_payment` задаёт, кто платит комиссию.

```python
client.open_asset_lock_and_wait(
    authority="<source-account-id>",
    private_key_hex="<source-private-key-hex>",
    escrow_id="merchant-lock-001",
    asset_definition_id="<asset-definition-base58>",
    destination="<destination-account-id>",
    amount="2500",
    release_authority="<trusted-release-account-id>",
    expires_at_ms=1_893_456_000_000,
    fee_payment=fee_payment,
)

client.drawdown_asset_lock_and_wait(
    authority="<trusted-release-account-id>",
    private_key_hex="<trusted-release-private-key-hex>",
    escrow_id="merchant-lock-001",
    amount="1000",
    expected_remaining_amount="2500",
    fee_payment=fee_payment,
)

client.expire_asset_lock_and_wait(
    authority="<any-account-id>",
    private_key_hex="<any-private-key-hex>",
    escrow_id="merchant-lock-001",
    fee_payment=fee_payment,
)
```

Для блокировки с двумя сторонами не указывайте `release_authority`; тогда `drawdown_asset_lock` сможет отправить аккаунт получателя. Если в выплате не указать `expected_remaining_amount`, клиент сначала читает запись и использует её текущее значение. Для `cancel_asset_lock_and_wait` этот аргумент нужен всегда.

Для условного эскроу используйте `open_conditional_escrow_and_wait`, `attest_escrow_condition_and_wait` и `expire_conditional_escrow_and_wait`. Условия создавайте с помощью `OracleCondition` и `DeadlineCondition` из `iroha_python.settlement`.

### Kotodama для JavaScript и TypeScript {#javascript-and-typescript-kotodama}

SDK для JavaScript напрямую строит инструкции условного эскроу:

```js
import {
  buildAttestEscrowConditionInstruction,
  buildOpenConditionalEscrowInstruction,
  newEscrowId,
} from "@iroha/iroha-js";

const escrowId = newEscrowId("order-778");

const open = buildOpenConditionalEscrowInstruction({
  escrowId,
  assetDefinitionId: "<asset-definition-base58>",
  beneficiary: "<supplier-account-id>",
  amount: "500",
  conditions: [
    { id: "delivered", attestor: "<warehouse-account-id>", equals: true },
  ],
  expiresAtMs: 1_893_456_000_000,
});

const attest = buildAttestEscrowConditionInstruction({
  escrowId,
  conditionId: "delivered",
  value: true,
});
```

`buildExpireConditionalEscrowInstruction` строит инструкцию возврата средств после крайнего срока, а `buildCancelAssetLockInstruction` отменяет обычную блокировку актива.

Для эскроу на торговой площадке скомпилируйте контракт Kotodama, который вызывает `ledger::escrow`:

```js
import { compileKotodamaProgram } from "@iroha/iroha-js/kotodama-compiler";

const source = `seiyaku MarketplaceEscrow {
    permission Admin;

    kotoage fn open_offer(
        Name offer,
        AssetDefinitionId asset_definition,
        quantity amount,
    ) authorize(Admin) {
        ledger::escrow::open_offer(
            offer: offer,
            asset_definition: asset_definition,
            amount: amount,
            // Optional here, in open_dispute, and in resolve_dispute:
            // evidence: <bytes with Norito-encoded evidence hashes>,
        );
    }

    kotoage fn release(Name offer) authorize(Admin) {
        ledger::escrow::release(offer: offer);
    }
}
`;

const result = await compileKotodamaProgram(source, {
  sourceName: "escrow.ko",
});

if (!result.ok) {
  throw new Error(result.diagnostics.map((item) => item.message).join("\n"));
}
```

Остальные функции — `ledger::escrow::accept`, `mark_payment_sent`, `cancel`, `open_dispute` и `resolve_dispute`. [Пример встроенного эскроу](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_lang/src/samples/native_escrow.ko) охватывает весь жизненный цикл сделки на торговой площадке.

Компилятор формирует метаданные доступа каждой точки входа на основе её операций, поэтому исходный код не содержит указаний доступа. Каждая точка входа `kotoage` указывает политику `authorize(...)`. Вызов точки входа не предоставляет разрешений реестра, необходимых для каждой операции эскроу; они проверяются отдельно.

### Kotlin и JVM {#kotlin-and-jvm}

SDK для Kotlin/JVM представляет встроенный эскроу как шаблоны пользовательских инструкций. Каждый шаблон проверяет обязательные поля и предоставляет канонический набор аргументов, который использует построитель транзакций.

```kotlin
import org.hyperledger.iroha.sdk.core.model.escrow.NativeEscrowPermissions
import org.hyperledger.iroha.sdk.core.model.instructions.AcceptAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.MarkEscrowPaymentSentInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.OpenAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ReleaseAssetEscrowInstruction
import org.hyperledger.iroha.sdk.core.model.instructions.ResolveEscrowDisputeInstruction

val escrowId = "<escrow-id>"

val open = OpenAssetEscrowInstruction(
    escrowId = escrowId,
    assetDefinition = "<asset-definition-base58>",
    amount = "42.5",
    evidenceHashes = listOf("<invoice-hash>"),
)
val accept = AcceptAssetEscrowInstruction(escrowId)
val paid = MarkEscrowPaymentSentInstruction(escrowId)
val release = ReleaseAssetEscrowInstruction(escrowId)
val resolve = ResolveEscrowDisputeInstruction(
    escrowId = escrowId,
    buyerAmount = "30",
    sellerAmount = "12.5",
    evidenceHashes = listOf("<judgement-hash>"),
)

println(open.arguments)
println(NativeEscrowPermissions.CAN_RESOLVE_ESCROW_DISPUTE)
```

В Java на Android можно использовать соответствующие функции построения `NativeEscrowInstructions.*` из артефакта для Android.

### Swift и iOS {#swift-and-ios}

SDK для Swift строит инструкции эскроу как полезные нагрузки Norito JSON. Используйте `NativeEscrowInstructionBuilders` напрямую или вызывайте соответствующую вспомогательную функцию `IrohaSDK.build*Escrow*`, если в приложении уже есть экземпляр `IrohaSDK`.

```swift
import IrohaSwift

let escrowId = "<escrow-id>"

let open = try NativeEscrowInstructionBuilders.openAssetEscrow(
    escrowId: escrowId,
    assetDefinition: "<asset-definition-base58>",
    amount: "42.5",
    evidenceHashes: ["<invoice-hash>"]
)
let accept = try NativeEscrowInstructionBuilders.acceptAssetEscrow(
    escrowId: escrowId
)
let paid = try NativeEscrowInstructionBuilders.markEscrowPaymentSent(
    escrowId: escrowId
)
let release = try NativeEscrowInstructionBuilders.releaseAssetEscrow(
    escrowId: escrowId
)
let resolve = try NativeEscrowInstructionBuilders.resolveEscrowDispute(
    escrowId: escrowId,
    buyerAmount: "30",
    sellerAmount: "12.5",
    evidenceHashes: ["<judgement-hash>"]
)
```

`NativeEscrowInstructionBuilders.cancelAssetLock` отменяет обычную блокировку актива. Токен разрешения арбитра доступен как `NativeEscrowPermissions.canResolveEscrowDispute`.

## Запросы и события {#queries-and-events}

Используйте запросы эскроу для страниц статуса, заданий сверки и инструментов поддержки:

| Запрос | Назначение | Кто может его выполнить |
| --- | --- | --- |
| `FindAssetEscrowById` | Прочитать один эскроу или одну блокировку по `EscrowId`. | Держатель `CanReadAllLedgerData` |
| `FindAssetEscrows` | Получить список записей эскроу и блокировок. | Держатель `CanReadAllLedgerData` |
| `FindAssetEscrowsByStatus` | Получить список записей по `AssetEscrowStatus`. | Держатель `CanReadAllLedgerData` |
| `FindAssetEscrowsBySeller` | Получить список записей, открытых продавцом или аккаунтом, создавшим блокировку. | Этот продавец |
| `FindAssetEscrowsByBuyer` | Получить список эскроу торговых площадок, принятых покупателем, либо блокировок и условных эскроу с выплатой указанному получателю. | Этот покупатель |
| `FindAssetEscrowsByAssetDefinitionV1` | Получить список всех эскроу, в которых хранится актив с указанным определением. | Владелец определения актива |

Перед первым запросом `FindAssetEscrowsByAssetDefinitionV1` владелец один раз отправляет `InitializeAssetEscrowReadScopeV1` для этого определения актива.

`EscrowEventFilter` позволяет подписаться на события эскроу и блокировок по ID эскроу, продавцу, покупателю, статусу и маске набора событий. Семейство событий включает `Opened`, `Accepted`, `PaymentSent`, `Released`, `Cancelled`, `Expired`, `Disputed`, `Attested` и `Resolved`. Выплата из блокировки порождает событие `Released`.

## Рекомендации по эксплуатации {#operational-notes}

- Храните большие счета, журналы переписки, решения и комплекты материалов аудита вне записи эскроу и прикрепляйте их хеши как свидетельства.
- Выводите `EscrowId` в приложениях одним и тем же способом, чтобы повторные попытки не создавали дубликаты эскроу для одного предложения.
- Выдавайте `CanResolveEscrowDispute` только аккаунтам или ролям, которые ведут процесс разрешения споров.
- Считайте проверку платежей вне реестра политикой приложения. Iroha записывает хранение и переходы жизненного цикла; сама она не проверяет фиатные платежи и внешние платёжные системы.
