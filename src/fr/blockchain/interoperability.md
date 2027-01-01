---
translation_locale: fr
translation_source: /blockchain/interoperability.md
translation_source_hash: f5c05637d8f0c83256bb4a5d606dec6ece652172189c5510d82a333a5c44bf19
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Interopérabilité {#interoperability}

Iroha peut prouver ses blocs à d’autres systèmes et transférer de la valeur vers d’autres blockchains ou depuis celles-ci. Il existe deux couches :

- Les **preuves de finalité** permettent à tout programme de vérifier qu’un bloc Iroha est définitif, sans faire confiance au nœud qui l’a fourni. Utilisez-les pour les ponts, les clients légers, les plateformes d’échange et les auditeurs.
- **SCCP**, le protocole interchaînes de SORA (SORA Cross-Chain Protocol), utilise cette preuve pour transférer des actifs entre le réseau Taira et Ethereum, BNB Smart Chain et TON. Aucun opérateur de pont ne détient les fonds ni ne signe les transferts.

::: warning
SCCP est mis en œuvre mais n’est pas qualifié pour la production, et il ne transporte aucune valeur par défaut. Un réseau démarre sans aucune route. Le Parlement doit enregistrer une route avant que quiconque puisse effectuer un transfert, et cette version ne contient pas le système de scrutin approuvé dont le Parlement a besoin pour cela. Voir [Ce que la gouvernance doit activer](#what-governance-must-activate).
:::

## Vérifier la finalité d’Iroha {#verify-iroha-finality}

Un bloc est définitif lorsque plus des deux tiers des validateurs le signent. Iroha réunit ces signatures dans un unique certificat de finalisation. Un client léger est un programme qui vérifie les certificats au lieu d’exécuter un nœud.

### Obtenir une preuve {#get-a-proof}

| Route | Renvoie |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `GET /v1/bridge/finality/{height}` | La preuve de finalité d’un bloc |
| `GET /v1/bridge/finality/interval/{from}/{to}` | Les preuves de 64 blocs consécutifs au plus |
| `GET /v1/bridge/finality/bundle/{height}` | Une preuve accompagnée de l’ID de réseau |
| `GET /v1/bridge/finality/attestation/{height}` | Une déclaration sur le bloc le plus récent, signée par ce nœud |
| `GET /v1/bridge/finality/attestation/latest` | La même déclaration, pour le bloc le plus récent quel qu’il soit |

Une `SumeragiFinalityProof` comporte trois parties : l’en-tête du bloc, le bloc signé complet avec son certificat de finalisation et ses résultats, et le comité de validateurs de cette hauteur avec la preuve de possession de la clé de chaque validateur. Les réponses sont en Norito par défaut, ou en JSON si vous le demandez avec l’en-tête `Accept`.

Une attestation exige un nouveau défi de 32 octets, en hexadécimal minuscule, dans l’en-tête `X-Iroha-Finality-Challenge`. Elle vous indique ce que voit un seul nœud. Elle ne remplace pas une preuve de finalité.

::: warning
Ces preuves contiennent des blocs complets. Sur un réseau public, n’importe qui peut les lire sans compte, y compris les entrées qui appartiennent à des espaces de données restreints. Activez `torii.require_api_token` sur les nœuds où cela n’est pas acceptable. Un espace de données privé à finalité locale exige toujours son jeton.
:::

### Vérifier la preuve {#check-the-proof}

Une preuve désigne son propre comité ; une preuve seule ne suffit donc pas. Partez d’un élément auquel vous faites confiance et progressez vers l’avant :

1. Obtenez le bloc de genèse signé auprès d’une source de confiance, et non du nœud que vous vérifiez. Transmettez-le à `SumeragiFinalityVerifier::new` avec l’ID de chaîne et les validateurs de genèse.
2. Vérifiez la preuve du bloc 1, puis celle du bloc 2, et ainsi de suite. Le vérificateur n’accepte que la hauteur suivante. Pour chaque bloc, il contrôle le lien avec le parent, le comité que le parent a programmé et la signature combinée.
3. Utilisez `verify_committed_transaction` pour confirmer qu’une transaction et son résultat positif figurent dans un bloc vérifié.

Le client Rust récupère et vérifie la preuve suivante en un seul appel. Ici, `client` est un `iroha::blocking::Client` et `verifier` est le `SumeragiFinalityVerifier` de l’étape 1 :

```rust
let proof = client
    .client()
    .get_next_sumeragi_finality_proof(height, &mut verifier)?;
```

`get_sumeragi_finality_proof` ne vérifie que la structure de la preuve. Cette fonction n’authentifie pas le comité.

Pour éviter de repartir chaque fois de la genèse, enregistrez un point de contrôle avec `export_checkpoint` et chargez-le avec `from_trusted_checkpoint`. Un point de contrôle est un nouveau point de départ de la confiance. Ne chargez qu’un point de contrôle que vous avez créé ou obtenu de façon indépendante, jamais un point de contrôle fourni par le nœud que vous vérifiez.

## Transférer des actifs avec SCCP {#move-assets-with-sccp}

SCCP relie Taira aux réseaux suivants :

| Nom du réseau | Chaîne | Actif | Jeton sur cette chaîne |
| ------------------ | ----------------------- | ----- | --------------------------- |
| `ethereum-mainnet` | Ethereum, ID de chaîne 1 | XOR | ERC-20, pont intégré |
| `bsc-mainnet` | BNB Smart Chain, ID 56 | XOR | BEP-20, pont intégré |
| `ton-mainnet` | TON | XOR | Jetton, pont intégré |
| `ton-testnet` | réseau de test TON | XOR | Jetton, pont intégré |
| `ton-testnet-kusd` | réseau de test TON | KUSD | Jetton, pont intégré |

Aucun autre réseau ni aucun autre actif n’est pris en charge.

SCCP verrouille et émet. Le registre verrouille l’actif d’origine dans un compte séquestre que seul le protocole peut débiter, et le contrat de l’autre chaîne émet la même quantité d’un jeton enveloppé. Dans l’autre sens, le contrat détruit le jeton et le registre libère l’actif d’origine. Chaque contrat a un plafond d’offre fixe et n’a ni propriétaire ni clé d’administration.

### Envoyer de Taira vers une autre chaîne {#send-from-taira-to-another-chain}

<FlowScene name="bridge">

1. L’expéditeur signe `RecordSccpMessage`, et le registre verrouille le montant.
2. Le bloc est finalisé. Son certificat couvre la racine de tous les messages interchaînes.
3. N’importe qui peut récupérer la preuve auprès de Torii.
4. Cette personne soumet la preuve au contrat de l’autre chaîne. Le contrat vérifie la signature des validateurs, le chemin du message, le nonce et l’échéance.
5. Le contrat émet le même montant au profit du destinataire.

</FlowScene>

1. L’expéditeur signe `RecordSccpMessage` avec le réseau, la révision de la route, le montant et l’adresse du destinataire. Le registre verrouille le montant et enregistre un message avec un nonce unique et une échéance.
2. Le bloc est finalisé. Son certificat couvre un petit en-tête qui contient la racine de tous les messages interchaînes ; la preuve existe donc immédiatement.
3. N’importe qui lit la preuve avec `GET /v1/sccp/messages/{message_id}/proof` et la soumet au contrat.
4. Le contrat vérifie la signature combinée des validateurs, le chemin du message à la racine signée et que le nonce n’a pas encore été utilisé. Il émet ensuite les jetons au profit du destinataire.

Le destinataire et le montant font partie du message signé ; la personne qui soumet la preuve ne peut donc pas les modifier.

Si personne ne soumet la preuve avant l’échéance, fixée à 7 jours par défaut, le contrat ne peut plus émettre les jetons correspondants. N’importe qui peut alors invalider le nonce sur l’autre chaîne et prouver cette invalidation sur Taira avec `SubmitSccpOutboundVoidV1`. Le registre rembourse l’expéditeur.

Un transfert dont les jetons ont été émis est irréversible. Vérifiez soigneusement l’adresse du destinataire.

### Rapatrier des actifs vers Taira {#bring-assets-back-to-taira}

1. Le détenteur appelle `transferToTaira` sur le contrat Ethereum ou BNB Smart Chain, ou détruit le Jetton sur TON, et indique le destinataire Taira.
2. L’autre chaîne finalise la destruction.
3. N’importe qui rassemble les éléments de preuve et soumet `SubmitSccpInboundMessageV1` sur Taira.
4. Chaque validateur Taira contrôle les éléments de preuve à l’aide d’un client léger de l’autre chaîne, stocké dans le registre lui-même. S’ils sont valides, le registre libère l’actif au profit du destinataire.

Si une route est suspendue, une réclamation prouvée reste en attente à l’état `Pending`. N’importe qui peut la relancer plus tard avec `SettleSccpV1`, sans nouvelle preuve. Soumettez rapidement les éléments de preuve de la destruction : chaque client léger ne les accepte que pendant une durée limitée.

Un destinataire qui n’a pas de XOR pour les frais peut effectuer seul sa réclamation. Une réclamation valide faite pour soi-même ne paie aucuns frais de transaction. Le registre prélève de faibles frais, par défaut 0,01 unité de l’actif, sur le montant qu’il libère.

### Comment Taira vérifie les autres chaînes {#how-taira-checks-the-other-chains}

Le registre stocke un client léger pour chaque chaîne source :

| Chaîne | Ce que vérifie le client léger |
| --------------- | ------------------------------------------------------------------------------------ |
| Ethereum | Les signatures d’au moins deux tiers du comité de synchronisation sur un bloc finalisé |
| BNB Smart Chain | Les votes de finalité rapide d’au moins deux tiers de l’ensemble des validateurs |
| TON | Les signatures de plus des deux tiers du poids des validateurs sur un bloc de la masterchain |

À partir du bloc définitif, un chemin de Merkle mène à l’événement de destruction lui-même. Les clients légers deviennent obsolètes si personne ne les met à jour. N’importe qui peut en faire avancer un avec `AdvanceSccpLightClientV1`, qui contient sa propre preuve.

### Ce que font les relayeurs {#what-relayers-do}

Un relayeur est quiconque transmet une preuve d’une chaîne à l’autre : l’expéditeur, le destinataire ou un service. Les relayeurs n’ont besoin ni de permission, ni de mise, ni de clé particulière. Ils paient les frais sur la chaîne où ils soumettent la preuve. Un relayeur peut être lent ou absent, mais il ne peut ni falsifier, ni détourner, ni rejouer un transfert.

Les nœuds validateurs exécutent aussi par défaut un processus de maintenance (keeper). Il met à jour les clients légers, veille à ce que les réseaux inactifs continuent de produire les blocs dont SCCP a besoin et surveille les contrats pour y repérer des certificats que Taira n’a jamais produits. Il utilise des points de terminaison publics des autres chaînes et une clé qui n’a pas besoin de fonds. Il n’achemine pas vos transferts. Configurez-le sous `[sccp.keeper]` et `[sccp.light_client_keeper]`.

### À qui vous faites confiance {#what-you-trust}

- **Depuis Taira :** le contrat fait confiance aux validateurs de Taira. Un validateur qui est parti possède toujours son ancienne clé ; sa mise reste donc bloquée et peut être pénalisée tant qu’un contrat peut encore accepter cette clé. N’importe qui peut signaler un certificat falsifié avec `SubmitSccpForgeryEvidenceV1`. Chaque contrat fait confiance à un comité pendant 14 jours par défaut. Si personne ne lui fournit à temps un comité plus récent, il cesse d’émettre, et les transferts en attente peuvent être invalidés et remboursés.
- **Vers Taira :** le registre fait confiance à la finalité de la chaîne source, aux validateurs de Taira et au point de départ du client léger que le Parlement a approuvé.
- **Gouvernance :** le Parlement contrôle les routes et les clients légers.

Si un certificat falsifié est un jour utilisé sur un contrat, le Parlement peut mettre cette route en quarantaine. Les réclamations sont alors payées sur ce qu’il reste, ce qui peut être inférieur à leur pleine valeur.

### Ce que la gouvernance doit activer {#what-governance-must-activate}

SCCP n’existe sur un réseau que si sa genèse contient `InitializeSccpV1`. Cette instruction définit les paramètres et crée les comptes séquestres, mais aucune route. Le [Parlement SORA](/fr/blockchain/governance.md) doit ensuite promulguer chacune des étapes suivantes au moyen d’une proposition de route SCCP :

| Étape | Action |
| -------------------------------- | ---------------------------- |
| Installer le client léger de la chaîne source | `InitializeLightClient` |
| Enregistrer le contrat déployé | `RegisterRoute` |
| Ouvrir la route aux transferts | `ActivateRevision` |

Une nouvelle route commence à l’état `Staged` et ne peut transporter aucune valeur avant d’être activée. Le Parlement peut aussi suspendre une route, la remplacer, arrêter les nouveaux transferts sortants, la retirer ou geler un client léger. Un groupe de citoyens plus restreint peut suspendre rapidement un réseau. Il ne peut rien faire d’autre, et sa suspension prend fin d’elle-même, après 10 jours par défaut.

`RegisterRoute` est soumise à deux conditions supplémentaires : un système de scrutin post-quantique qualifié pour le Parlement et une comptabilité qualifiée pour les routes en quarantaine. Cette version ne contient d’approbation pour aucune des deux ; le registre refuse donc d’enregistrer une route sur un réseau de production. La seule exception est un réseau de test dont la genèse désigne un opérateur dans `sccp_test_network_operator`. Ce compte unique prend alors la place du Parlement ; un tel réseau ne bénéficie donc pas de la protection décrite sur cette page. Pour y activer une route, il faut aussi que la comptabilité des risques SCCP soit sélectionnée dans la genèse.

Vérifiez l’état d’un réseau avant de développer dessus :

```bash
iroha --config client.toml sccp info
iroha --config client.toml sccp routes
iroha --config client.toml sccp governance readiness
iroha --config client.toml sccp light-client status
```

### Effectuer un transfert avec la CLI {#transfer-with-the-cli}

`iroha sccp` couvre l’ensemble du processus : `send`, `finalize`, `burn`, `claim`, `void`, `refund` et `status`. La commande vérifie le réseau à l’aide d’une genèse signée et d’une copie certifiée de l’état du registre que vous fournissez, et non d’après ce qu’affirme un nœud. Enregistrez cette copie avec `iroha sccp export-cut`. Chaque transfert a un ID de flux. Réutilisez-le après un plantage pour poursuivre le même transfert.

Les routes de lecture se trouvent sous `/v1/sccp/*` et ne nécessitent aucun compte. Voir [Points de terminaison Torii](/fr/reference/torii-endpoints.md#nexus-bridges-and-storage).

## Instructions de pont génériques {#generic-bridge-instructions}

Le modèle de données définit aussi `SubmitBridgeProof` et `RecordBridgeReceipt` pour d’autres conceptions de pont. Le registre n’a pas de vérificateur pour leurs formats de preuve et rejette toute soumission. Ne vous appuyez pas dessus. Pour connecter une autre chaîne, utilisez les preuves de finalité du côté Iroha de votre pont.

## Pages connexes {#related-pages}

- [Consensus](/fr/blockchain/consensus.md)
- [Gouvernance](/fr/blockchain/governance.md)
- [Paiements](/fr/blockchain/payments.md)
- [Spécification de la finalité des ponts](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/bridge_finality.md)
- [Spécification SCCP](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sccp.md)
- [Contrat EVM](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/contracts/evm/sccp/SccpTairaXor.sol)
