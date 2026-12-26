---
translation_locale: fr
translation_source: /blockchain/transactions.md
translation_source_hash: 7381d8d8b210157ea5e9e4689570f44a5a83682dfd5f7768fe8c8a632ba559e4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Transactions {#transactions}

Une **transaction** est une demande signée d’exécution d’un travail sur la blockchain. La charge utile exécutable prend l’une des formes suivantes :

| Variante de `Executable` | Contenu |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Instructions` | Une suite ordonnée d’[instructions](./instructions.md) |
| `ContractCall` | Un appel à un point d’entrée d’un contrat déployé |
| `Batch` | Une suite ordonnée d’instructions et d’appels de contrat |
| `Ivm` | Du bytecode IVM qui s’exécute une fois et n’est pas déployé |
| `IvmProved` | Du bytecode IVM accompagné d’une preuve de son exécution. Le réseau ne l’accepte pas : la file d’attente rejette toute transaction de ce type |

Voir [Contrats intelligents](./smart-contracts.md) pour le modèle actuel d’exécution des contrats.

Une transaction est atomique. Toutes ses instructions et tous ses appels de contrat prennent effet ensemble, dans l’ordre, ou aucun ne prend effet.

Les transactions effectuent un travail qui modifie l’état ou qui est exécutable. La consultation en lecture seule utilise des requêtes signées ou des points de terminaison de lecture publics et ne crée pas de transaction.

Une transaction admise dans un bloc finalisé est stockée avec son résultat d’exécution, y compris un rejet à l’exécution. Les demandes rejetées avant l’admission dans un bloc, comme une enveloppe non valide ou une transaction refusée par la file d’attente, ne sont pas stockées dans un bloc.

## Contenu d’une transaction {#what-a-transaction-contains}

L’expéditeur signe tous ces champs ; personne ne peut donc les modifier en cours de route :

| Champ | Signification |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain` | Le `NetworkId`, dérivé du bloc de genèse. Une transaction signée pour un réseau n’est valide sur aucun autre, même si les deux utilisent le même ID de chaîne |
| `authority` | Le compte qui envoie la transaction et dont les permissions s’appliquent |
| `creation_time_ms` | Le moment où le client a créé la transaction |
| `time_to_live_ms` | La durée pendant laquelle la transaction peut attendre. Passé ce délai, elle expire. Obligatoire, et d’un jour au plus par défaut |
| `nonce` | Un nombre facultatif qui distingue deux transactions par ailleurs identiques |
| `instructions` | La charge utile exécutable |
| `fee_payment` | Qui paie les frais, et le montant maximal que le payeur accepte |
| `metadata` | [Métadonnées](./metadata.md) facultatives |
| `attachments` | Preuves facultatives utilisées par les instructions |

`fee_payment` désigne soit l’autorité, soit un programme de sponsoring inscrit au registre. Ce champ peut fixer un montant maximal pour chaque type de frais, et il contient la limite de gaz, obligatoire lorsque la transaction exécute un contrat ou du bytecode IVM. La signature couvre cette limite ; une transaction ne peut donc jamais coûter plus que ce que son expéditeur a accepté. Les clés de métadonnées `fee_sponsor`, `gas_limit` et `gas_asset_id` sont rejetées.

Un compte contrôlé par une seule clé signe une fois. Un compte doté d’une politique de multisignature porte les signatures d’assez de membres pour satisfaire la politique.

Le réseau limite la taille de chaque transaction. Les valeurs par défaut sont des paramètres de la chaîne que la gouvernance peut modifier :

| Paramètre | Valeur par défaut |
| --------------------- | ------- |
| `max_signatures` | 16 |
| `max_instructions` | 100,000 |
| `ivm_bytecode_size` | 4 MiB |
| `max_tx_bytes` | 10 MiB |
| `max_metadata_depth` | 8 |
| `max_time_to_live_ms` | 1 jour |

## Ce que devient une transaction {#what-happens-to-a-transaction}

<FlowScene name="transactionStatus">

1. Un pair accepte la transaction et la place en file d’attente.
2. Un validateur la prend dans la file d’attente et la place dans un bloc.
3. Si toutes les instructions réussissent, la transaction est approuvée.
4. Si une instruction échoue, la transaction est rejetée et ne modifie rien, à l’exception des frais éventuels.
5. Si elle attend plus longtemps que sa durée de vie, elle expire et n’est jamais exécutée.

</FlowScene>

| Statut | Signification |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Queued` | Un pair a accepté la transaction, qui attend un bloc |
| `Expired` | Elle a attendu plus longtemps que sa durée de vie et ne sera pas exécutée |
| `Approved` | Elle s’est exécutée avec succès dans un bloc |
| `Rejected` | Elle s’est exécutée dans un bloc et a échoué. Elle n’a rien modifié, à l’exception des frais éventuels, et la raison est stockée |

Une transaction est définitive lorsque son bloc est finalisé, et les requêtes voient ses effets lorsque le bloc est appliqué. La méthode `submit_transaction_and_wait` du client Rust et la commande `iroha tx status --wait` attendent toutes deux ce moment. Une requête HTTP acceptée signifie seulement qu’un pair a placé la transaction en file d’attente.

Pour les mouvements d’actifs qui préservent la confidentialité, voir [Transactions anonymes](./anonymous-transactions.md). Les transactions anonymes utilisent des notes d’actifs protégées, des engagements, des nullificateurs et des preuves à divulgation nulle de connaissance au lieu de changements publics de solde d’un compte à l’autre.

Pour des preuves portant sur certains effets d’exécution transparents, voir [FastPQ](./fastpq.md). FastPQ traite les témoins d’exécution après l’exécution normale des transactions et construit des lots de preuves déterministes pour les transitions d’état prises en charge.

## Essayer sur Taira {#try-it-on-taira}

Utilisez les routes de l’explorateur pour examiner les blocs publics récents de Taira et le statut des transactions sans compte signataire :

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?limit=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?limit=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

L’explorateur écrit un hash sous la forme `hash:<HEX>#<CHECKSUM>`. La route de détail ne prend que la partie hexadécimale, qui est aussi celle qu’affichent la CLI et les SDK :

```bash
TX_HASH='<HEX>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Tout cela reste en lecture seule. Pour soumettre une transaction, il faut une enveloppe Norito signée pour le réseau Taira, un paiement des frais et un compte Taira financé par le faucet.

Pour les exemples sur Taira qui paient des frais, enregistrez l’utilitaire de faucet décrit dans [Obtenir des XOR de test sur Taira](/fr/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira) sous le nom `taira_faucet_claim.py`, puis approvisionnez d’abord le signataire par le faucet public :

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET=6TEAJqbb8oEPmLncoNiMRbLEK6tw

curl -fsS https://taira.sora.org/v1/accounts/faucet/puzzle | jq .
python3 taira_faucet_claim.py "$TAIRA_ACCOUNT_ID"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

Si la route de l’énigme ou de la réclamation du faucet renvoie `502`, patientez et réessayez avant de déboguer la transaction elle-même.

Soumettez ensuite une petite transaction. `--fee-payer authority` indique que le compte signataire paie les frais. La CLI demande un devis au nœud, signe la transaction et attend qu’elle soit appliquée :

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

Voir [Soumettre et vérifier des transactions](/fr/cookbook/submit-and-verify-transactions.md) pour la recette complète.

## Transactions hors ligne {#offline-transactions}

Iroha propose deux parcours de transaction hors ligne :

- La **signature hors ligne** crée une transaction signée normale pendant que l’appareil de signature est déconnecté. La transaction n’est pas traitée tant qu’un client en ligne n’a pas soumis l’enveloppe signée à Torii ; elle doit donc toujours comporter l’ID de réseau, l’autorité, les permissions, les frais et la durée de vie corrects.
- L’**argent liquide hors ligne Kagemusha** charge des fonds dans un portefeuille pendant qu’il est en ligne, permet à deux portefeuilles de se payer mutuellement alors que les deux sont hors ligne, puis renvoie les fonds au registre plus tard. Le registre ne peut pas voir un paiement hors ligne tant qu’un portefeuille n’est pas revenu en ligne. Ce processus est mis en œuvre, mais il n’est pas encore qualifié pour de l’argent réel. Voir [Payer hors ligne](/fr/blockchain/payments.md#pay-offline).

## Créer une transaction {#create-a-transaction}

Voici un exemple de création d’une transaction avec l’instruction `Grant`. Dans cette transaction, Mouse accorde à Alice le rôle indiqué (`role_id`). Consultez [l’exemple complet](./permissions.md#register-a-new-role).

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// Mouse pays the fee. Get charge limits from a fee quote on a fee-paying network.
let fee_payment = FeePaymentIntent::authority(Vec::new(), None);
let grant_role_tx = TransactionBuilder::new(network_id, mouse_id, fee_payment)
    .with_instructions([grant_role])
    .sign(&mouse_private_key);
```

`network_id` provient de la configuration du client. Dans une application, utilisez le client du [tutoriel Rust](/fr/guide/tutorials/rust.md), qui demande aussi le devis des frais et soumet la transaction.
