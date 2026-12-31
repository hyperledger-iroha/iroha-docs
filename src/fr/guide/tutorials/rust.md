---
translation_locale: fr
translation_source: /guide/tutorials/rust.md
translation_source_hash: fee40b11d34a1fcf7754cbe18363844cfe32c3653db466aa236f1518efc958ec
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Rust {#rust}

[Exécuter le transfert](/fr/guide/tutorials/index.md#run-the-transfer)

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Le SDK Rust est le crate `iroha`. Il utilise les mêmes types de données que le nœud lui-même. Utilisez-le pour lire l’état du registre, construire et signer des transactions, attendre la finalité et suivre les événements en continu depuis une application Rust.

## Ce que vous obtenez {#what-you-get}

Le dépôt en amont expose actuellement :

- le crate client Rust `iroha`, avec un client asynchrone et un client bloquant
- la CLI `iroha`, une application complète construite sur ce crate
- des crates partagés pour le modèle de données, la cryptographie et Norito, utilisés par la couche SDK

## Point de départ recommandé {#recommended-starting-point}

Clonez l’espace de travail, extrayez le commit qu’exécute votre réseau et compilez la CLI. Le dépôt épingle sa chaîne d’outils Rust dans `rust-toolchain.toml` :

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build --locked --release -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/release:$PATH"
```

Ensuite, [préparez un réseau local](/fr/guide/tutorials/index.md#prepare-a-local-network) et listez ses domaines avec la configuration de client générée :

```bash
iroha --config ./localnet/client.toml ledger domain list
```

## Essayer Taira en lecture seule {#try-taira-read-only}

Depuis la même copie de travail de l’espace de travail, essayez l’utilitaire public de diagnostic de Taira :

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

Pour vérifier des routes précises, utilisez directement l’API JSON de Torii :

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .mintable] | @tsv'
```

Après avoir créé `taira.client.toml`, le même binaire peut inscrire et approvisionner un compte avec `iroha taira account` et soumettre des commandes de registre signées ordinaires sur Taira. Gardez-les séparées des tests unitaires ordinaires car elles nécessitent un compte financé sur le testnet et la disponibilité du testnet en direct.

## Utiliser le crate client Rust {#using-the-rust-client-crate}

Épinglez la révision Git d’Iroha utilisée par votre réseau :

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76", package = "iroha" }
eyre = "0.6"
```

Pour une copie de travail locale, utilisez `iroha = { path = "/path/to/iroha/crates/iroha" }`.

Les exemples ci-dessous utilisent le client bloquant de `iroha::blocking`. Dans une application asynchrone, utilisez `iroha::client::Client::builder(config).build()?` et ajoutez `.await` aux appels réseau. Le client bloquant renvoie une erreur si vous l’appelez dans un environnement d’exécution asynchrone.

### Se connecter {#connect}

```rust
use iroha::{blocking::Client, config::Config};

let config = Config::load_file("localnet/client.toml")?;
let client = Client::new(config)?;

let status = client.status().get()?;
println!("{} peers, {} blocks", status.peers, status.blocks);
```

Le fichier de configuration indique l’URL Torii, l’ID de réseau et le compte avec sa clé privée. Le client signe chaque transaction avec cette clé.

Pour créer un ID de compte à partir d’une nouvelle clé :

```rust
use iroha::{
    crypto::{Algorithm, KeyPair},
    data_model::prelude::AccountId,
};

let key_pair = KeyPair::try_random_with_algorithm(Algorithm::Ed25519)?;
let new_account = AccountId::new(key_pair.public_key().clone());
```

`KeyPair::try_random()` crée une clé ML-DSA-65.

### Lire {#read}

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

`list` demande la page suivante lorsque la boucle l’atteint. `list_page` lit une page. `Collection` désigne chaque liste, comme `Domains`, `Accounts`, `AssetDefinitions`, `Nfts` et `Transactions`.

### Soumettre et confirmer {#submit-and-confirm}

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

L’argument de frais indique que le compte signataire paie. `submit` construit la transaction, demande ses frais exacts à Torii, ajoute les limites renvoyées, signe, envoie et attend que la transaction soit `Applied`. `submit_all` place plusieurs instructions dans une seule transaction.

Pour enregistrer le hash avant l’envoi, effectuez vous-même les mêmes étapes :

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

### Suivre les événements en continu {#stream-events}

::: warning
Ouvrez le flux avant de soumettre. Il est uniquement en direct : il ne se reconnecte pas et ne rejoue pas les événements passés. Après une interruption, lisez le statut de la transaction.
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

`account.blocks().subscribe(height)` diffuse en continu les blocs complets. Le compte doit avoir la permission `CanReadAllLedgerData`.

### Gérer les erreurs {#handle-errors}

Les lectures et les flux renvoient `iroha::Error` :

| Variante | Signification |
| --- | --- |
| `Api` | Torii a rejeté la requête. `code()` renvoie le code d’erreur. |
| `InvalidListQuery` | La requête est invalide. Le SDK ne l’a pas envoyée. |
| `Http` | La réponse a un statut d’erreur sans erreur structurée. |
| `Transport`, `Timeout` | La requête a échoué ou a duré trop longtemps. |
| `StreamClosed`, `StreamProtocol` | Le flux d’événements s’est terminé par une erreur. |

`submit` renvoie un `eyre::Report`. Convertissez-le vers son type concret (downcast) pour trouver la cause. `TransactionRejectionReason` contient la raison d’un rejet. `TransactionDispatchOutcomeUnknownError` signifie que la transaction peut encore réussir : vérifiez son hash et n’envoyez pas de nouvelle transaction.

## Trouver d’autres exemples {#find-more-examples}

Pour voir comment les interfaces Rust s’utilisent en pratique, examinez :

- [`crates/iroha/README.md`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/README.md)
- [`crates/iroha/examples/tutorial.rs`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- `crates/iroha_cli`

Le crate couvre aussi le règlement privé, les opérations de paiement durables, les codes QR de paiement, les requêtes sur les paquets Musubi et les [appels Kaigi](/fr/guide/tutorials/kaigi.md).

Pour les flux de travail d'entiercement gérés par grand livre, voir [Compte séquestre d'actifs natifs](/fr/blockchain/escrow.md#rust-sdk). Le modèle de données Rust possède actuellement la couverture typée la plus complète pour l'entiercement de marché, les verrous d'actifs génériques, le séquestre conditionnel, les requêtes et les événements.

Pour écrire la référence complète de la CLI dans un fichier, exécutez :

```bash
iroha tools markdown-help > iroha-cli.md
```
