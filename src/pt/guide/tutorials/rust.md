---
translation_locale: pt
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[Executar a transferência](/pt/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/pt/reference/binaries.md)

O SDK para Rust é o crate `iroha`. Ele usa os mesmos tipos de dados que o próprio nó. Use-o para ler o estado do livro-razão, montar e assinar transações, aguardar o resultado definitivo e receber eventos em tempo real em uma aplicação Rust.

## O que você recebe {#what-you-get}

O repositório upstream expõe atualmente:

- o crate cliente Rust `iroha`, com um cliente assíncrono e um cliente bloqueante
- a CLI `iroha`, uma aplicação completa criada com esse crate
- crates compartilhados de modelo de dados, criptografia e Norito usados pela camada do SDK

## Ponto de partida recomendado {#recommended-starting-point}

Clone o workspace, faça checkout do commit que a sua rede executa e compile a CLI. O repositório fixa seu toolchain Rust em `rust-toolchain.toml`:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Em seguida, [prepare uma rede local](/pt/guide/tutorials/index.md#prepare-a-local-network) e liste os domínios dela com a configuração de cliente gerada:

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Experimentar a Taira em modo somente leitura {#try-taira-read-only}

No mesmo checkout do workspace, experimente o utilitário público de diagnóstico da Taira:

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Para verificações no nível das rotas, use diretamente a API JSON do Torii:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

Depois que você criar `taira.client.toml`, o mesmo binário pode integrar e financiar uma conta com `iroha taira account` e enviar comandos comuns e assinados do livro-razão contra Taira. Mantenha-os separados dos testes unitários comuns, pois eles exigem uma conta financiada na testnet e disponibilidade da testnet ao vivo.

## Usar o crate de cliente Rust {#using-the-rust-client-crate}

Fixe a revisão do Git do Iroha usada pela sua rede:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

Para um checkout local, use `iroha = { path = "/path/to/iroha/crates/iroha" }`.

Os exemplos abaixo usam o cliente bloqueante em `iroha::blocking`. Em uma aplicação assíncrona, use `iroha::client::Client::builder(config).build()?` e adicione `.await` às chamadas de rede. O cliente bloqueante retorna um erro quando você o chama dentro de um ambiente de execução assíncrono.

### Conectar {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

O arquivo de configuração indica a URL do Torii, o ID da rede e a conta com sua chave privada. O cliente assina todas as transações com essa chave.

Para criar um ID de conta para uma nova chave:

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` cria uma chave ML-DSA-65.

### Ler {#read}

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

`list` solicita a próxima página quando o laço chega a ela. `list_page` lê uma página. `Collection` indica cada lista, como `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` e `Transactions`.

### Enviar e confirmar {#submit-and-confirm}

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

O argumento da taxa indica que a conta que assina paga. `submit` monta a transação, pede ao Torii a taxa exata dela, adiciona os limites retornados, assina, envia e aguarda até que a transação esteja `Applied`. `submit_all` coloca várias instruções em uma única transação.

Para armazenar o hash antes de enviar, execute você mesmo as mesmas etapas:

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

### Receber eventos em tempo real {#stream-events}

::: warning
Abra o stream antes de enviar. Ele é apenas em tempo real: não se reconecta nem reproduz eventos passados. Após uma interrupção, leia o status da transação.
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

`account.blocks().subscribe(height)` transmite blocos completos. A conta precisa da permissão `CanReadAllLedgerData`.

### Tratar erros {#handle-errors}

As leituras e os streams retornam `iroha::Error`:

| Variante | Significado |
| --- | --- |
| `Api` | O Torii rejeitou a requisição. `code()` retorna o código do erro. |
| `InvalidListQuery` | A consulta é inválida. O SDK não a enviou. |
| `Http` | A resposta tem um status de erro sem um erro estruturado. |
| `Transport`, `Timeout` | A requisição falhou ou demorou demais. |
| `StreamClosed`, `StreamProtocol` | O stream de eventos terminou com um erro. |

`submit` retorna um `eyre::Report`. Faça o downcast dele para encontrar a causa. `TransactionRejectionReason` contém o motivo de uma rejeição. `TransactionDispatchOutcomeUnknownError` significa que a transação ainda pode ser bem-sucedida: verifique o hash dela e não envie uma nova transação.

## Encontrar mais exemplos {#find-more-examples}

Para ver como as interfaces Rust são usadas na prática, examine:

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

O crate também abrange liquidação privada, operações de pagamento duráveis, códigos QR de pagamento, consultas de pacotes do Musubi e [chamadas do Kaigi](/pt/guide/tutorials/kaigi.md).

Para fluxos de trabalho de escrow gerenciados em razão, veja [Custódia de Ativo Nativo](/pt/blockchain/escrow.md#rust-sdk). O modelo de dados Rust atualmente possui a cobertura tipada mais completa para escrow em marketplaces, bloqueios genéricos de ativos, escrow condicional, consultas e eventos.

Para gravar a referência completa da CLI em um arquivo, execute:

```bash
iroha tools markdown-help > iroha-cli.md
```
