---
translation_locale: fr
translation_source: /blockchain/anonymous-transactions.md
translation_source_hash: 2039ee0429d6b59537fc90b4208ad9ff9bf9a813d9fffc2a409466adced8b455
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Transactions anonymes {#anonymous-transactions}

Iroha peut tenir les détails d’un paiement à l’écart du registre public grâce à des pools privés. Un pool contient des notes chiffrées au lieu de soldes de compte, et chaque transfert porte une preuve à divulgation nulle de connaissance attestant que les entrées et les sorties des notes masquées s’équilibrent. Cette page indique quels pools existent, ce que chacun masque et ce qui reste public.

::: warning Non qualifié pour la production
Un pool n’existe sur un réseau qu’une fois créé par la gouvernance de celui-ci. Les protocoles ci-dessous sont mis en œuvre dans le nœud, mais leur présence dans une version compilée ne constitue ni un audit de sécurité ni une affirmation qu’un déploiement est prêt. Ne vous appuyez pas sur elle pour les utiliser avec de la valeur réelle.
:::

## Pools privés {#private-pools}

Un portefeuille prouve un transfert localement et le soumet avec `SubmitPrivacyProofV1`. Le nœud choisit le vérificateur compilé du protocole indiqué, applique les limites éventuelles que la gouvernance a inscrites au registre, vérifie la preuve, puis met à jour le pool : il enregistre les nullificateurs des notes dépensées et ajoute les nouveaux engagements de note. Un nullificateur est un marqueur à usage unique qui empêche de dépenser deux fois une note sans montrer de quelle note il s’agit.

| Identifiant du protocole | Comment la valeur entre et sort | Conçu pour masquer |
| ------------------------------ | ---------------------------------------------------------- | ---------------------------------------------- |
| `orchard-halo2-actions-v1` | Dépôt et retrait publics par la réserve du pool | Le montant, l’expéditeur et le destinataire à l’intérieur du pool |
| `iroha-ivm-private-note-stark-v1` | Dépôt et retrait publics par la réserve du pool | Le montant, l’expéditeur et le destinataire à l’intérieur du pool |
| `monero-fcmp-plus-plus-v1` | Aucune entrée ni sortie. La gouvernance définit les notes à la création | L’expéditeur |
| `pq-masp-stark-v1` | Aucune entrée ni sortie. La gouvernance définit les notes à la création | Le montant, l’expéditeur et le destinataire |
| `anonymous-pgc-k-out-of-n-v1` | Aucune entrée ni sortie. La gouvernance définit les comptes chiffrés à la création | L’expéditeur et le destinataire au sein d’un ensemble de comptes publié |

`ironwood-halo2-actions-v1` est un pool supplémentaire du type Orchard. Il utilise sa propre instruction, `SubmitPrivacyIronwoodProofV1`, et reste inactif jusqu’à ce qu’une mise à niveau de l’environnement d’exécution décidée par la gouvernance et prise en charge par tous les validateurs l’active.

Un pool doté d’une réserve déplace la valeur de trois façons :

1. **Dépôt** : le compte qui soumet verse un montant d’un actif ordinaire dans la réserve et reçoit des notes privées. Le montant est public.
2. **Transfert privé** : des notes sont dépensées et créées à l’intérieur du pool. Aucun montant n’est publié.
3. **Retrait** : des notes sont dépensées et la réserve paie le compte qui soumet. Le montant est public.

La réserve est vide au départ ; un pool ne peut donc jamais verser plus que ce qui a été déposé.

La création d’un pool exige la permission `CanEnactGovernance`. Les instructions sont `BootstrapPrivacyOrchardPoolV1`, `BootstrapPrivacyIronwoodPoolV1`, `BootstrapPrivacyPgcAccountsV1` et, pour les trois autres protocoles, `BootstrapPrivacyProofManagedPoolV1`.

`SubmitPrivacyProofV1` transporte aussi des preuves qui ne modifient aucun solde : preuves d’intervalle, engagements polynomiaux et présentations de justificatifs anonymes.

### Ce qui reste public {#what-stays-public}

Pour chaque transaction de pool privé, les informations suivantes figurent dans le registre :

- le compte qui signe et soumet la transaction, ainsi que ses frais de réseau
- le protocole, le pool et la définition d’actif
- l’heure de la transaction et la racine du pool par rapport à laquelle la preuve a été établie
- le nombre d’entrées et de sorties et, lorsque le protocole les utilise, les nullificateurs, les nouveaux engagements de note et les notes chiffrées
- le montant et le sens d’un dépôt ou d’un retrait, ainsi que le solde de la réserve

Certains protocoles en publient davantage :

- Les pools de notes privées, FCMP++ et PQ-MASP publient une clé de destinataire avec chaque note chiffrée. Un destinataire qui réutilise une clé relie ces paiements entre eux.
- PQ-MASP publie une empreinte de la clé d’autorisation. Réutiliser cette clé relie les dépenses effectuées avec elle.
- PGC publie l’ensemble complet des comptes candidats et le nombre de destinataires. L’expéditeur et les destinataires ne sont masqués que parmi ces comptes.

Toute personne qui peut lire le registre voit ces informations, y compris les validateurs et les auditeurs. Soumettre plusieurs transactions depuis un même compte les relie entre elles, tout comme des montants de dépôt et de retrait identiques. Les protocoles ne masquent pas le trafic réseau : un nœud qui accepte une requête peut toujours observer d’où elle provient.

### Vérifier ce qu’un nœud prend en charge {#check-what-a-node-supports}

`GET /v1/privacy/capabilities` renvoie les protocoles exacts de la version en cours d’exécution et indique pour chacun s’il est disponible ou non, avec un motif. La requête doit être signée par un compte. `Available` décrit le vérificateur compilé. Cette valeur ne montre ni qu’un pool existe ni que le protocole a été audité.

Méthodes des SDK :

| SDK | Méthode |
| ---------- | ----------------------------------------- |
| Rust | `get_privacy_capabilities` |
| Python | `ToriiClient.privacy_capabilities_v1` |
| JavaScript | `getPrivacyExact12CapabilityManifestV1` |
| Swift | `getPrivacyExact12CapabilityManifestV1` |
| Kotlin | `HttpClientTransport.getPrivacyCapabilities` |

Pour les règlements privés entre espaces de données, voir [Règlement privé atomique](/fr/get-started/atomic-private-settlement).

## Preuves du portefeuille {#wallet-proofs}

Les SDK contiennent aussi un prouveur local distinct pour les notes confidentielles. Le modèle de données n’a pas d’instruction `Shield`, `ZkTransfer` ni `Unshield` ; ces preuves n’autorisent donc aucune modification du registre. Les définitions d’actifs peuvent porter un mode de politique de confidentialité (`TransparentOnly`, `Convertible` ou `ShieldedOnly`), mais aucune instruction ne crée ni ne dépense de notes sous ce régime.

Créez `iroha_core_zk::confidential::ConfidentialProver` avec un `NetworkId` typé, un `AssetDefinitionId` et une clé de dépense `Zeroizing<[u8; 32]>` dont vous cédez la propriété. Déplacez une ou deux ouvertures de notes réelles dans `prove_transfer` ou `prove_unshield`.

Utilisez `ConfidentialTree::Paths` avec une racine authentifiée et exactement un chemin d’appartenance par entrée réelle. Aucune note ni aucun chemin factices ne sont nécessaires. Les directions du chemin doivent correspondre à l’index de feuille de l’entrée.

Pour `prove_unshield`, `None` sélectionne la reconversion complète ; `Some(change)` fournit le reste privé exact. Le prouveur sélectionne les circuits et les clés canoniques et vérifie la preuve localement. La clé de dépense et les ouvertures dont il a la propriété sont effacées lorsque l’objet est détruit (drop). Traitez les échecs avec `ConfidentialProverError`.

Pour JavaScript, voir l’[exemple de portefeuille du SDK](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/README.md#native-privacy-bridge), qui crée des preuves locales avec `ConfidentialProver`, `proveTransfer()` et `proveRedemption()`.

Pour Python, voir l’[exemple de portefeuille](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/python/iroha_python/examples/confidential_redemption.py) : `ConfidentialProver` fournit `prove_transfer` et `prove_unshield` pour créer des preuves locales sans soumettre de transaction.

Enregistrez de façon sûre l’ouverture de la note privée de monnaie rendue avant de générer la preuve. Après avoir authentifié son nouvel index de feuille, reconstruisez l’ouverture enregistrée et utilisez l’un de ces utilitaires : `ConfidentialUnshieldOutputV3::into_input` (Rust), `ConfidentialChange.to_input` (Python), `ConfidentialChange.asInput` (Swift), `ConfidentialChangeNote.toInput` (Kotlin), `ConfidentialChangeNote.ToInput` ([C#](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/csharp/README.md#local-confidential-wallet-proofs)), `confidentialChangeToInput` (JavaScript). Ils utilisent le diversificateur par défaut du portefeuille, qui peut différer de celui de l’entrée consommée.

## Exemple local {#local-example}

Exécutez l’exemple depuis le dépôt de l’implémentation. Il utilise l’aléa du système d’exploitation et crée une preuve locale sans soumettre de transaction :

```bash
cargo run -p iroha_core_zk --example confidential_redemption
```

## Limites de la confidentialité {#privacy-limits}

Cette section s’applique aux preuves locales du portefeuille. Les engagements d’entrée sont publics et relient une dépense aux notes qu’elle consomme. Les preuves masquent les montants des notes, les nonces, les clés de dépense et les chemins de Merkle ; les montants reconvertis en solde public restent visibles. Elles n’assurent ni l’impossibilité de relier les transactions, ni l’anonymat des comptes, ni l’anonymat du réseau.

Une application doit utiliser une opération de registre qui appartient au protocole, est réellement mise en œuvre et effectue ses propres contrôles d’autorisation et d’état. Une preuve vérifiée localement ne suffit ni à approuver une dépense ni à créer une entrée dans le registre.
