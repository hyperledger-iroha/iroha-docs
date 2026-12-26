---
translation_locale: ru
translation_source: /guide/tutorials/rust.md
translation_source_hash: 0e9585d13512b957064a1d15f6160d1d238194e3c29782a071eace7c4039760b
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Rust {#rust}

[Выполнить перевод](/ru/guide/tutorials/index.md#run-the-transfer)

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
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Затем [подготовьте локальную сеть](/ru/guide/tutorials/index.md#prepare-a-local-network) и выведите список её доменов, используя сгенерированную конфигурацию клиента:

```bash
cargo run --release -p iroha_cli --bin iroha -- \
  --config ./localnet/client.toml ledger domain list
```

## Попробуйте Taira в режиме только для чтения {#try-taira-read-only}

Из той же рабочей копии рабочего пространства попробуйте вспомогательную программу диагностики публичной Taira:

```bash
cargo run --bin iroha -- taira doctor \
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

Когда вы создадите `taira.client.toml`, тот же бинарный файл сможет выполнять в Taira подписанные проверочные команды. Держите их отдельно от обычных модульных тестов: для них нужны аккаунт, пополненный из крана, и доступность работающей тестовой сети.

## Использование клиентского крейта Rust {#using-the-rust-client-crate}

Закрепите ревизию Git репозитория Iroha, которую использует ваша сеть:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "a75648058b70af6a961af0570ed8142520aeca8b", package = "iroha" }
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

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Крейт также поддерживает приватные расчёты, надёжные платёжные операции с сохранением состояния, платёжные QR-коды, запросы пакетов Musubi и [звонки Kaigi](/ru/guide/tutorials/kaigi.md).

О процессах эскроу под управлением реестра см. [Встроенный эскроу активов](/ru/blockchain/escrow.md#rust-sdk). Сейчас модель данных Rust полнее всего охватывает типами эскроу торговой площадки, обычные блокировки активов, анонимный эскроу, запросы и события.

Чтобы записать полный справочник CLI в файл, выполните:

```bash
cargo run --release -p iroha_cli --bin iroha -- tools markdown-help > iroha-cli.md
```
