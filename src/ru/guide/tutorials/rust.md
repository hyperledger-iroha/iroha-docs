---
translation_locale: ru
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[Выполнить перевод](/ru/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/ru/reference/binaries.md)

Rust SDK — это крейт `iroha`. Он использует те же типы данных, что и сам узел. Используйте его, чтобы читать состояние реестра, собирать и подписывать транзакции, ждать окончательности и получать события потоком в приложении на Rust.

## Что вы получаете {#what-you-get}

Сейчас исходный репозиторий предоставляет:

- клиентский крейт Rust `iroha` с асинхронным и блокирующим клиентами
- `iroha` CLI — полноценное приложение, построенное на этом крейте
- общие крейты модели данных, криптографии и Norito, которые использует слой SDK

## С чего начать {#recommended-starting-point}

Клонируйте рабочее пространство, переключитесь на коммит, на котором работает ваша сеть, и соберите CLI. Репозиторий закрепляет набор инструментов Rust в `rust-toolchain.toml`:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Затем [подготовьте локальную сеть](/ru/guide/tutorials/index.md#prepare-a-local-network) и выведите список её доменов, используя сгенерированную конфигурацию клиента:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Попробуйте Taira в режиме только для чтения {#try-taira-read-only}

Из той же рабочей копии рабочего пространства попробуйте вспомогательную программу диагностики публичной Taira:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Для проверок на уровне маршрутов обращайтесь напрямую к JSON API Torii:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

После того как вы создадите `taira.client.toml`, тот же бинарный файл может подключить и пополнить аккаунт с помощью `iroha taira account` и отправлять обычные подписанные команды реестра в Taira. Держите их отдельно от обычных модульных тестов, так как они требуют аккаунта с финансированием в тестовой сети и наличия рабочей тестовой сети.

## Использование клиентского крейта Rust {#using-the-rust-client-crate}

Закрепите ревизию Git репозитория Iroha, которую использует ваша сеть:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

Для локальной рабочей копии используйте `iroha = { path = "/path/to/iroha/crates/iroha" }`.

В примерах ниже используется блокирующий клиент из `iroha::blocking`. В асинхронном приложении используйте `iroha::client::Client::builder(config).build()?` и добавляйте `.await` к сетевым вызовам. Блокирующий клиент возвращает ошибку, если вызвать его внутри асинхронной среды выполнения.

### Подключение {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

В файле конфигурации указаны URL Torii, ID сети и аккаунт с его закрытым ключом. Этим ключом клиент подписывает каждую транзакцию.

Чтобы создать ID аккаунта для нового ключа:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` создаёт ключ ML-DSA-65.

### Чтение {#read}

```rust
use iroha::{
    collections::{Collection, ListQuery, field},
    data_model::prelude::AssetDefinitionId,
};

let me = client.client().account().clone();
let xor: AssetDefinitionId = "6TEAJqbb8oEPmLncoNiMRbLEK6tw".parse()?;

let query = ListQuery::new()
    .filter(field("asset").eq(xor.to_string()))
    .limit(10);
for balance in client.list(Collection::AccountAssets(me.clone()), query) {
    println!("{:?}", balance?.get("quantity"));
}
```

`list` запрашивает следующую страницу, когда до неё доходит цикл. `list_page` читает одну страницу. `Collection` перечисляет все списки, например `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` и `Transactions`.

### Отправка и подтверждение {#submit-and-confirm}

```rust
use iroha::data_model::{
    prelude::{AccountId, AssetId, Transfer},
    transaction::FeePaymentIntent,
};

let recipient = AccountId::parse_encoded(&std::env::var("IROHA_RECIPIENT")?)?;
let transfer = Transfer::asset_quantity(AssetId::new(xor, me), 1_u32, recipient);

let hash = client.submit(transfer, FeePaymentIntent::authority(Vec::new(), None))?;
println!("Applied: {hash}");
```

Аргумент комиссии означает, что платит подписывающий аккаунт. `submit` собирает транзакцию, запрашивает у Torii её точную комиссию, добавляет полученные лимиты, подписывает, отправляет и ждёт, пока транзакция не получит статус `Applied`. `submit_all` помещает несколько инструкций в одну транзакцию.

Чтобы сохранить хеш до отправки, выполните те же шаги самостоятельно:

```rust
use iroha::{
    client::{AccountTransactionDraft, FeeQuoteRequest},
    data_model::prelude::InstructionBox,
};

let account = client.account_client();
let instructions: Vec<InstructionBox> = vec![transfer.into()];
let mut payload = account.prepare_transaction(AccountTransactionDraft::new(
    instructions,
    FeePaymentIntent::authority(Vec::new(), None),
    Default::default(),
))?;
let quote = client.quote_fees(FeeQuoteRequest::AccountSignature { payload: &payload })?;
payload.fee_payment = quote.intent;

let transaction = account.sign_transaction(payload)?;
println!("Submitting {}", transaction.hash());
client.submit_transaction_and_wait(&transaction)?;
```

### Потоковое получение событий {#stream-events}

::: warning
Откройте поток до отправки. Он передаёт только текущие события: не подключается повторно и не воспроизводит прошлые. После прерывания прочитайте статус транзакции.
:::

```rust
use iroha::{
    blocking::AccountClient,
    data_model::events::{
        EventBox,
        pipeline::{PipelineEventBox, TransactionEventFilter},
    },
};
use std::time::Duration;

let events = AccountClient::from_client(client.account_client().clone())?;
let mut stream = events
    .events()
    .subscribe([TransactionEventFilter::default().for_hash(transaction.hash())])?;

while let Some(event) = stream.recv(Some(Duration::from_secs(60)))? {
    if let EventBox::Pipeline(PipelineEventBox::Transaction(event)) = event {
        println!("{:?}", event.status());
    }
}
```

`account.blocks().subscribe(height)` передаёт потоком полные блоки. Аккаунту нужно разрешение `CanReadAllLedgerData`.

### Обработка ошибок {#handle-errors}

Операции чтения и потоки возвращают `iroha::Error`:

| Вариант | Значение |
| --- | --- |
| `Api` | Torii отклонил запрос. `code()` возвращает код ошибки. |
| `InvalidListQuery` | Запрос недействителен. SDK его не отправил. |
| `Http` | Ответ имеет статус ошибки, но не содержит структурированной ошибки. |
| `Transport`, `Timeout` | Запрос завершился сбоем или занял слишком много времени. |
| `StreamClosed`, `StreamProtocol` | Поток событий завершился с ошибкой. |

`submit` возвращает `eyre::Report`. Чтобы найти причину, приведите его к конкретному типу. `TransactionRejectionReason` содержит причину отклонения. `TransactionDispatchOutcomeUnknownError` означает, что транзакция ещё может пройти успешно: проверьте её хеш и не отправляйте новую транзакцию.

## Другие примеры {#find-more-examples}

Чтобы увидеть, как интерфейсы Rust применяются на практике, посмотрите:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Крейт также поддерживает приватные расчёты, надёжные платёжные операции с сохранением состояния, платёжные QR-коды, запросы пакетов Musubi и [звонки Kaigi](/ru/guide/tutorials/kaigi.md).

Для управления рабочими процессами эскроу с помощью распределённого реестра блокчейн см. [Эскроу для родных активов](/ru/blockchain/escrow.md#rust-sdk). Модель данных Rust в настоящее время имеет самое полное типизированное покрытие для эскроу на рынке, блокировок универсальных активов, условного эскроу, запросов и событий.

Чтобы записать полный справочник CLI в файл, выполните:

```bash
iroha tools markdown-help > iroha-cli.md
```
