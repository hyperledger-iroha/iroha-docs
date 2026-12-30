---
translation_locale: es
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[Ejecutar la transferencia](/es/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/es/reference/binaries.md)

El SDK de Rust es el crate `iroha`. Usa los mismos tipos de datos que el propio nodo. Úsalo para leer el estado del libro mayor, construir y firmar transacciones, esperar la finalidad y recibir eventos en tiempo real desde una aplicación de Rust.

## Qué incluye {#what-you-get}

El repositorio original expone actualmente:

- el crate de cliente de Rust `iroha`, con un cliente asíncrono y un cliente bloqueante
- la CLI `iroha`, una aplicación completa construida sobre ese crate
- crates compartidos del modelo de datos, criptografía y Norito que usa la capa del SDK

## Punto de partida recomendado {#recommended-starting-point}

Clona el espacio de trabajo, cambia al commit que ejecuta tu red y compila la CLI. El repositorio fija su cadena de herramientas de Rust en `rust-toolchain.toml`:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Después, [prepara una red local](/es/guide/tutorials/index.md#prepare-a-local-network) y enumera sus dominios con la configuración del cliente generada:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Probar Taira en modo de solo lectura {#try-taira-read-only}

Desde la misma copia de trabajo, prueba la utilidad pública de diagnóstico de Taira:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Para comprobaciones de rutas concretas, usa directamente la API JSON de Torii:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

Después de crear `taira.client.toml`, el mismo binario puede incorporar y financiar una cuenta con `iroha taira account` y enviar comandos firmados ordinarios del libro mayor contra Taira. Mantén esos separados de las pruebas unitarias ordinarias porque requieren una cuenta financiada en la red de prueba y la disponibilidad de la red de prueba en vivo.

## Usar el crate de cliente de Rust {#using-the-rust-client-crate}

Fija la revisión de Git de Iroha que usa tu red:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

Para una copia de trabajo local, usa `iroha = { path = "/path/to/iroha/crates/iroha" }`.

Los ejemplos siguientes usan el cliente bloqueante de `iroha::blocking`. En una aplicación asíncrona, usa `iroha::client::Client::builder(config).build()?` y añade `.await` a las llamadas de red. El cliente bloqueante devuelve un error si lo llamas dentro de un entorno de ejecución asíncrono.

### Conectarse {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

El archivo de configuración indica la URL de Torii, el ID de red y la cuenta con su clave privada. El cliente firma todas las transacciones con esa clave.

Para crear un ID de cuenta para una clave nueva:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` crea una clave ML-DSA-65.

### Leer {#read}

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

`list` solicita la página siguiente cuando el bucle llega a ella. `list_page` lee una página. `Collection` da nombre a cada lista, como `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` y `Transactions`.

### Enviar y confirmar {#submit-and-confirm}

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

El argumento de la comisión indica que paga la cuenta firmante. `submit` construye la transacción, pide a Torii su comisión exacta, añade los límites devueltos, firma, envía y espera hasta que la transacción esté en `Applied`. `submit_all` incluye varias instrucciones en una sola transacción.

Para guardar el hash antes de enviar, realiza tú mismo esos pasos:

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

### Recibir eventos en tiempo real {#stream-events}

::: warning
Abre el flujo antes de enviar. Es solo en vivo: no se reconecta ni reproduce eventos pasados. Después de una interrupción, lee el estado de la transacción.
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

`account.blocks().subscribe(height)` transmite bloques completos. La cuenta necesita el permiso `CanReadAllLedgerData`.

### Gestionar errores {#handle-errors}

Las lecturas y los flujos devuelven `iroha::Error`:

| Variante | Significado |
| --- | --- |
| `Api` | Torii rechazó la solicitud. `code()` devuelve el código de error. |
| `InvalidListQuery` | La consulta no es válida. El SDK no la envió. |
| `Http` | La respuesta tiene un estado de error sin un error estructurado. |
| `Transport`, `Timeout` | La solicitud falló o tardó demasiado. |
| `StreamClosed`, `StreamProtocol` | El flujo de eventos terminó con un error. |

`submit` devuelve un `eyre::Report`. Haz un downcast para encontrar la causa. `TransactionRejectionReason` contiene el motivo de un rechazo. `TransactionDispatchOutcomeUnknownError` significa que la transacción aún puede completarse correctamente: comprueba su hash y no envíes una transacción nueva.

## Buscar más ejemplos {#find-more-examples}

Para ver cómo se usan en la práctica las interfaces de Rust, examina:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

El crate también cubre la liquidación privada, las operaciones de pago duraderas, los códigos QR de pago, las consultas de paquetes de Musubi y las [llamadas de Kaigi](/es/guide/tutorials/kaigi.md).

Para los flujos de trabajo de depósito en garantía gestionados por libro mayor, consulte [Custodia de Activos Nativos](/es/blockchain/escrow.md#rust-sdk). El modelo de datos Rust actualmente tiene la cobertura tipada más completa para depósitos en garantía de mercado, bloqueos de activos genéricos, depósitos en garantía condicionales, consultas y eventos.

Para escribir la referencia completa de la CLI en un archivo, ejecuta:

```bash
iroha tools markdown-help > iroha-cli.md
```
