---
translation_locale: fr
translation_source: /blockchain/transactions.md
translation_source_hash: 4a8623105d3a3852421bdfeca9a8cdae90aa1b0668afc5601b63eba4dbd8947b
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Transactions {#transactions}

Une transaction est une requête signée pour exécuter un travail sur la blockchain. La charge exécutable peut être une séquence ordonnée de [instructions](./instructions.md), un appel de contrat, du bytecode IVM, ou une exécution prouvée IVM. Voir [Contrats intelligents](./smart-contracts.md) pour le modèle d'exécution des contrats actuel.

Les transactions effectuent des travaux modifiant l'état ou exécutables. L'inspection en lecture seule utilise des requêtes signées ou des points de terminaison publics en lecture API et ne crée pas de transaction.

Une transaction admise dans un bloc confirmé est stockée avec son résultat d'exécution, y compris un rejet d'exécution. Les requêtes rejetées avant l'admission dans le bloc, telles qu'un conteneur de données invalide ou une transaction refusée par la file d'attente, ne sont pas stockées dans un bloc.

Pour le déplacement d'actifs préservant la confidentialité, voir [Transactions anonymes](./anonymous-transactions.md). Les transactions anonymes utilisent des notes d'actifs protégées, des engagements, des nullificateurs et des preuves à divulgation nulle de connaissance au lieu de modifications de solde de compte à compte publiques.

Pour des preuves sur les effets d'exécution transparents sélectionnés, voir [FastPQ](./fastpq.md). FastPQ consomme les témoins d'exécution après l'exécution normale des transactions et construit des lots de preuves déterministes pour les transitions d'état prises en charge.

Avec trois feuilles, le dernier hachage remonte sans modification. Le vérificateur a besoin d’un seul hachage frère et doit authentifier la racine et le nombre de feuilles. La mise en cache des hachages intermédiaires réduit le travail pour les preuves suivantes. Vérifiez séparément le résultat de l’exécution.

En mémoire, `MerkleTree` représente les nœuds absents par `None`. Même un emplacement vide occupe de la mémoire. L’arbre ne remplace jamais un nœud absent par un hachage composé de zéros. Si les deux enfants sont absents, le hachage du nœud parent n’est pas calculé.

```text
       H(AB, C)
        /    \
 AB = H(A, B)  C
      /  \     |
     A    B    C

leaf_count = 3
proof(C) = [None, Left(AB)]
```

## Essayez-le sur Taira {#try-it-on-taira}

Utilisez les itinéraires de l'explorateur pour inspecter les blocs publics récents Taira et les statuts des transactions sans compte de signature :

```bash
curl -fsS 'https://taira.sora.org/v1/explorer/blocks?page=1&per_page=3' \
  | jq '{pagination, blocks: [.items[] | {height, hash, transactions_total, transactions_rejected}]}'

curl -fsS 'https://taira.sora.org/v1/explorer/transactions?page=1&per_page=5' \
  | jq '{pagination, txs: [.items[] | {hash, block, status, executable}]}'
```

Pour suivre une transaction que votre application a soumise précédemment, copiez le `hash` de la liste et inspectez le détail du parcours dans l'explorateur :

```bash
TX_HASH='<transaction-hash>'

curl -fsS "https://taira.sora.org/v1/explorer/transactions/$TX_HASH" \
  | jq '{hash, block, status, authority, executable}'
```

Cette opération reste en lecture seule. La soumission d'une transaction exige une enveloppe Norito signée, les bons identifiants de chaîne et de réseau, un payeur de frais explicite et un compte Taira alimenté par le faucet.

Pour les exemples soumis à des frais sur Taira, alimentez le compte signataire avec la procédure de faucet décrite dans [Obtenir des XOR de test sur Taira](/fr/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira), puis vérifiez le solde de l'actif utilisé pour les frais :

```bash
export TAIRA_ACCOUNT_ID='<TAIRA_I105_ACCOUNT_ID>'
export TAIRA_FEE_ASSET="$(
  curl -fsS https://taira.sora.org/v1/accounts/faucet/policy \
    | jq -er '.asset_definition_id'
)"

iroha --config ./taira.client.toml ledger asset get \
  --definition "$TAIRA_FEE_ASSET" \
  --account "$TAIRA_ACCOUNT_ID"
```

Si une route du faucet renvoie `502`, attendez et réessayez avant de déboguer la transaction elle-même.

Sélectionnez ensuite le payeur des frais lors de la soumission de la transaction. Avec `--fee-payer authority`, le compte signataire paie, et la CLI calcule les frais exacts dans l'actif de frais de Taira avant la signature :

```bash
iroha --config ./taira.client.toml \
  --fee-payer authority \
  tx ping --msg "faucet-funded taira transaction"
```

## Transactions hors ligne {#offline-transactions}

Iroha a deux flux de travail de transaction hors ligne :

- La signature hors ligne crée une transaction signée normale tandis que le dispositif de signature est déconnecté. La transaction n'est pas traitée tant qu'un client en ligne ne soumet pas le conteneur de données signé à Torii, elle nécessite donc toujours l'ID de chaîne correct, le principal d'autorisation, les permissions, les frais, et durée de vie de la transaction.
- **Le paiement en espèces hors ligne Kagemusha** charge de la valeur dans un portefeuille inscrit et protégé par du matériel lorsqu'il est en ligne, permet des paiements entre deux portefeuilles tous deux hors ligne, puis décharge la valeur restante vers un compte du registre lorsque le portefeuille est de nouveau en ligne.

Torii expose une seule route Kagemusha de modification, `POST /v1/kagemusha/enrollment`. Elle accepte des trames d'inscription `application/x-norito` authentifiées par le compte et renvoie des réponses privées qui ne doivent pas être mises en cache. Les routes de lecture SDK signées par le compte sous `/v1/kagemusha/{scheme}/wallets/{wallet}/` renvoient les reçus Load et les preuves de finalité pour les Load ainsi que pour les tentatives Activate et Unload de l'appelant ; elles ne figurent pas dans `/openapi.json`. Une réponse seule n'établit pas la finalité : le cœur de portefeuille natif partagé par les SDKs Swift et Android vérifie le certificat de validation Sumeragi par rapport à sa genèse et à ses époques de validateurs, authentifiées de manière indépendante, avant d'utiliser un Load ou de confirmer une tentative. La partie du cycle de vie gérée par le registre utilise des transactions signées ordinaires contenant une instruction `KagemushaWalletLedgerV1` :

| Action | Objectif |
| --- | --- |
| `Activate` | Activer un portefeuille inscrit ; la vérification native de l'amorçage est obligatoire |
| `IssueLoad` | Débiter le payeur et enregistrer atomiquement le prochain Load du portefeuille |
| `Unload` | Payer une demande Unload complète à son compte lié, au plus une fois |
| `ClaimFee` | Payer une demande de frais complète à son bénéficiaire fixe |
| `Abandon` | Abandonner une inscription inutilisée |

Le flux typique est :

1. Inscrivez le portefeuille via `/v1/kagemusha/enrollment` à l'aide d'un portefeuille typé Swift ou Android, puis activez-le.
2. Soumettez une transaction `IssueLoad`. L'exécution vérifie le numéro d'ordre attendu du prochain Load et l'identifiant de requête non nul ; une nouvelle tentative périmée ou modifiée échoue donc. Si la réponse est perdue, consultez le reçu du Load initial au lieu de signer un autre Load.
3. Échangez et vérifiez les paiements localement entre les portefeuilles hors ligne, et enregistrez durablement l'état du portefeuille avant d'accuser réception de chaque transfert.
4. Lorsque le portefeuille est de nouveau en ligne, soumettez sa demande Unload et attendez la finalité.

Un Send validé débite définitivement le payeur. Il n'existe ni remboursement, ni annulation, ni annulation automatique à l'expiration d'un délai ; après la perte d'un accusé de livraison, le payeur peut seulement présenter de nouveau les mêmes octets de Payment au destinataire lié. Avec Receive, la valeur devient durablement la propriété du destinataire, sans rapprochement ni règlement ultérieur. Le destinataire peut la dépenser à son tour hors ligne dès que sa preuve de lignée locale atteint l'état actuel de son portefeuille ; cette preuve ne nécessite ni réseau ni contrepartie. Un Payment canonique fait au plus 10 034 octets, indépendamment de l'historique des paiements. Les contrôles réglementaires facultatifs, comme les plafonds journaliers ou mensuels et l'expiration de l'attestation, sont désactivés par défaut, et seul un contrôle activé peut obliger un portefeuille hors ligne à se reconnecter.

Ces garanties supposent l'application de portefeuille publiée, exécutée sur le système d'exploitation (OS) d'origine et non compromis d'un téléphone. Les clés de paiement adossées au matériel protègent la garde des clés de signature, tandis que l'état logiciel durable de l'application fait respecter les soldes et la protection contre le rejeu. Consultez la version épinglée de la [conception de Kagemusha](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_single_design_proposal.md).

Kagemusha n'est pas qualifié pour une version publiée : la qualification monétaire sur le réseau réel, l'examen de l'argument composé de confidentialité des preuves, la durabilité et la restauration de l'état sur iOS, ainsi que l'enregistrement des téléphones, l'activation et le paiement sur des appareils physiques restent en suspens. Consultez la version épinglée des [objectifs de qualification](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/kagemusha_first_release_goals.md).

Voici un exemple de création d'une nouvelle transaction avec l'instruction `Grant`. Dans cette transaction, Mouse accorde à Alice le rôle spécifié (`role_id`). Vérifiez [l'exemple complet](./permissions.md#register-a-new-role).

```rust
let grant_role = Grant::account_role(role_id, alice_id);
// `network_id` is the target network's `NetworkId`; the fee intent is bound
// into the signature (use the intent returned by a fee quote).
let grant_role_tx = TransactionBuilder::new(
    network_id,
    mouse_id,
    FeePaymentIntent::authority(Vec::new(), None),
)
.with_instructions([grant_role])
.sign(&mouse_private_key);
```
