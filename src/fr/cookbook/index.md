---
translation_locale: fr
translation_source: /cookbook/index.md
translation_source_hash: 1fc8744cf7d610659380c2922cd158e0a41ab88ee955976d9eb3c0a04bd593f5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Recettes d’applications pour Iroha 3 {#iroha-3-application-cookbook}

Développez avec Iroha 3 à l’aide de recettes courtes et vérifiables. Les lectures utilisent le réseau de test public Taira. La plupart des écritures s’exécutent sur un réseau local que vous générez sur votre propre machine, où le compte client dispose de fonds et de la plupart des permissions nécessaires. Les commandes utilisent des ID de compte I105, une sélection explicite des frais et le comportement versionné au commit [`a75648058b70af6a961af0570ed8142520aeca8b`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b) d’Iroha.

Commencez par [Lancer Iroha](/fr/get-started/launch-iroha.md) pour obtenir un réseau local et son `./localnet/client.toml`. Pour envoyer des transactions au réseau de test, suivez [Se connecter à Taira](./connect-to-taira.md), qui crée `taira.client.toml`.

## Niveaux d’accès {#access-levels}

- **Lecture publique** — s’exécute sur Taira sans signataire.
- **Écriture sur Taira** — nécessite un compte Taira approvisionné par le faucet.
- **Réseau local** — s’exécute sur un réseau local généré. Les mêmes commandes fonctionnent sur Taira lorsque votre compte détient le domaine, la permission ou le solde que la recette indique ; une réussite locale ne confère aucun droit sur Taira.

Aucune recette du recueil n’envoie d’écriture sur Minamoto.

## Démarrer et soumettre {#start-and-submit}

| Recette | Niveau d’accès | Ce que vous obtenez |
| --------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------ |
| [Se connecter à Taira](./connect-to-taira.md) | Écriture sur Taira | Un compte I105 approvisionné et une transaction de test appliquée |
| [Soumettre et vérifier des transactions](./submit-and-verify-transactions.md) | Écriture sur Taira | Une transaction avec devis, un résultat final du pipeline et un reçu conservé |

## État du registre {#ledger-state}

| Recette | Niveau d’accès | Ce que vous obtenez |
| ------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| [Comptes et alias](./accounts-and-aliases.md) | Lecture publique, puis réseau local | Un compte I105 et un alias lisible qui peut être résolu |
| [Actifs fongibles](./fungible-assets.md) | Lecture publique, puis réseau local | Une définition enregistrée, un solde émis et un transfert vérifié |
| [NFT](./nfts.md) | Lecture publique, puis réseau local | Un NFT enregistré, sa propriété transférée et une requête sur l’état obtenu |
| [Métadonnées](./metadata.md) | Lecture publique, puis écriture sur Taira | Une écriture de métadonnées suivie d’une lecture exacte |
| [Interroger l’état du registre](./query-ledger-state.md) | Lecture publique | Des résultats paginés et filtrés, sans écriture |

## Accès et automatisation {#access-and-automation}

| Recette | Niveau d’accès | Ce que vous obtenez |
| --------------------------------------------------- | ------------- | --------------------------------------------------------------------- |
| [Permissions et rôles](./permissions-and-roles.md) | Réseau local | Une permission à portée limitée utilisée par un autre compte, puis regroupée dans un rôle |
| [Suivre les événements en continu](./stream-events.md) | Lecture publique | Un consommateur SSE qui se reconnecte et effectue un rapprochement après une déconnexion |
| [Déclencheurs](./triggers.md) | Réseau local | Un déclencheur à la demande, un reçu d’exécution et un événement d’achèvement |
| [Multisignature](./multisig.md) | Réseau local | Un compte multisignature pondéré et une proposition approuvée par le quorum |

## Modèles d’application {#application-patterns}

| Recette | Niveau d’accès | Ce que vous obtenez |
| --------------------------------------- | ------------------------------- | --------------------------------------------------------------- |
| [Contrats intelligents](./smart-contracts.md) | Réseau local, puis écriture sur Taira | Un contrat Kotodama testé, son déploiement et un appel de contrat |
| [Wallet Connect](./wallet-connect.md) | Réseau local | Un transfert d’actif approuvé par le portefeuille et son hash de transaction |
| [Séquestre natif](./native-escrow.md) | Réseau local | Un verrou natif ou un séquestre de place de marché, avec son état final interrogé |

## Interfaces des exemples vérifiés {#verified-example-surfaces}

Les marques ci-dessous décrivent les exemples de chaque recette, et non tous les SDK qui peuvent accéder à la fonctionnalité.

| Recette | HTTP / curl | CLI | Rust | JavaScript | Python | Kotodama |
| --------------------- | :---------: | :-: | :--: | :--------: | :----: | :------: |
| Se connecter à Taira | ✓ | ✓ | — | — | — | — |
| Soumettre et vérifier | ✓ | ✓ | — | — | — | — |
| Comptes et alias | ✓ | ✓ | — | — | — | — |
| Actifs fongibles | ✓ | ✓ | — | ✓ | — | — |
| NFT | ✓ | ✓ | — | — | — | ✓ |
| Métadonnées | ✓ | ✓ | — | — | — | — |
| Interroger l’état du registre | ✓ | ✓ | ✓ | ✓ | — | — |
| Permissions et rôles | — | ✓ | ✓ | — | — | — |
| Suivre les événements en continu | ✓ | ✓ | — | ✓ | — | — |
| Déclencheurs | — | ✓ | ✓ | — | — | — |
| Multisignature | — | ✓ | ✓ | — | — | — |
| Contrats intelligents | — | ✓ | — | — | — | ✓ |
| Wallet Connect | — | ✓ | ✓ | ✓ | — | — |
| Séquestre natif | — | — | ✓ | ✓ | ✓ | ✓ |

Chaque recette renvoie vers les recommandations d’architecture de production, d’exploitation, de SDK et d’API. La recette elle-même montre un seul parcours réussi. Elle comprend aussi les vérifications nécessaires pour prouver le résultat.
