---
translation_locale: fr
translation_source: /blockchain/filters.md
translation_source_hash: 6b8b0a14462a55363db2caefd19a1adef0db426c250f1356b164bf59ee287536
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Filtres {#filters}

Les filtres restreignent les flux d’événements et les conditions des déclencheurs. Un abonné en utilise un pour ne recevoir que les événements dont il a besoin. Un déclencheur en utilise un pour indiquer ce qui le lance. Le filtre d’événements de premier niveau est `EventFilterBox`, qui peut correspondre aux familles d’événements suivantes :

- `Pipeline`
- `Data`
- `Time`
- `ExecuteTrigger`
- `TriggerCompleted`

Utilisez le filtre le plus étroit qui correspond au parcours. Les filtres larges comme `DataEventFilter::Any` sont utiles aux diagnostics, mais ils imposent à chaque événement le coût de la mise en correspondance avec les déclencheurs ou les abonnés.

## Filtres d’événements de données {#data-event-filters}

`DataEventFilter` correspond aux événements de données du registre. Il possède les variantes suivantes :

| Variante | Famille d’événements |
| --- | --- |
| `Any` | Tout événement de données |
| `Peer` | Événements du cycle de vie des pairs |
| `Domain` | Événements du cycle de vie et des métadonnées des domaines |
| `Account` | Événements du cycle de vie, des métadonnées, des alias et de l’identité des comptes |
| `Asset` | Événements de solde et de métadonnées des actifs |
| `AssetDefinition` | Événements du cycle de vie, de la politique et des métadonnées des définitions d’actifs |
| `Nft` | Événements du cycle de vie et des métadonnées des NFT |
| `Rwa` | Événements du cycle de vie des actifs du monde réel |
| `Trigger` | Événements du cycle de vie et des métadonnées des déclencheurs |
| `Role` | Événements du cycle de vie des rôles |
| `Configuration` | Événements de configuration sur la chaîne |
| `Executor` | Événements de l’exécuteur de l’environnement d’exécution |
| `Proof` | Événements du cycle de vie de la vérification des preuves |
| `VerifyingKey` | Événements du registre des clés de vérification |
| `RuntimeUpgrade` | Événements de mise à niveau de l’environnement d’exécution |
| `Soradns` | Événements de gouvernance de l’annuaire des résolveurs |
| `Sorafs` | Événements de conformité des passerelles SoraFS |
| `Musubi` | Événements du registre de paquets de contrats |
| `SpaceDirectory` | Événements du cycle de vie des manifestes de l’annuaire des espaces |
| `Escrow` | Événements du cycle de vie du séquestre natif transparent d’actifs |
| `Oracle` | Événements des flux d’oracle |
| `Social` | Événements d’incitation virale |
| `Bridge` | Événements de pont |
| `Governance` | Événements de gouvernance |
| `GameSession` | Événements de session de jeu, pour une session ou pour toutes |
| `Sccp` | Événements de messages entre chaînes |
| `KagemushaLoadCommitted` | Chargements d’espèces hors ligne inscrits au registre, pour un reçu ou pour tous |
| `Bond` | Événements du cycle de vie des obligations, pour une obligation ou pour toutes |

Les événements du cycle de vie des contrats intelligents n’ont pas de filtre propre. Seul `Any` leur correspond.

La plupart des filtres concrets acceptent aussi une condition facultative sur l’ID et un masque d’ensemble d’événements. Par exemple, un filtre d’actif peut correspondre à un seul actif ou à une seule classe d’événements d’actif, tandis qu’un filtre de déclencheur peut correspondre à un ID de déclencheur et à un ensemble d’événements de déclencheur.

Ce filtre correspond à chaque paiement d’un actif donné qui crédite un compte donné :

```rust
let payments = DataEventFilter::Asset(
    AssetEventFilter::new()
        .for_asset_definition(asset_definition_id)
        .for_transfer_destination_account(account_id)
        .for_events(AssetEventSet::Transferred),
);
```

## Filtres de pipeline {#pipeline-filters}

Les filtres de pipeline correspondent aux événements de traitement : événements de transaction, de bloc et de témoin. Utilisez-les pour les abonnements d’exploitation, les tableaux de bord de traitement des blocs et les déclencheurs qui réagissent à l’état du pipeline plutôt qu’aux objets de données du registre.

| Filtre | Conditions facultatives |
| ------------- | ------------------------------------------------------ |
| `Transaction` | Hash, hauteur de bloc, ID de voie, ID d’espace de données et statut |
| `Block` | Hauteur et statut |
| `Witness` | Hash du bloc, hauteur et vue |

Ce filtre suit une seule transaction :

```rust
let filter = TransactionEventFilter::default().for_hash(transaction_hash);
```

## Filtres de déclencheurs {#trigger-filters}

Les déclencheurs stockent leur condition sous la forme d’un `EventFilterBox`. L’action d’un déclencheur stocke aussi :

- un exécutable
- une politique de répétition
- un compte autorité
- une politique facultative de nouvelles tentatives pour les déclencheurs temporels
- des métadonnées

Tous les validateurs doivent voir les mêmes conditions de déclenchement ; un déclencheur ne peut donc utiliser que des événements identiques sur tous les pairs. Dans un déclencheur, un filtre de pipeline doit sélectionner le statut de transaction `Approved` ou `Rejected`, ou le statut de bloc `Approved`. Un déclencheur ne peut pas utiliser de filtre `TriggerCompleted`. Les abonnements n’ont pas ces limites.

L’autorité du déclencheur doit posséder les permissions exigées par l’exécutable. Préférez des comptes techniques dédiés pour les déclencheurs de longue durée.

## Filtres de requêtes {#query-filters}

Les filtres de requête sont distincts des filtres d’événements. Les requêtes itérables peuvent prendre en charge des prédicats et des sélecteurs. Utilisez les filtres typés propres à chaque requête, fournis par le SDK, afin que l’entrée du filtre corresponde au type de sortie de la requête.

Voir aussi :

- [Événements](/fr/blockchain/events.md)
- [Séquestre natif d’actifs](/fr/blockchain/escrow.md#queries-and-events)
- [Déclencheurs](/fr/blockchain/triggers.md)
- [Requêtes](/fr/blockchain/queries.md)
- [Référence des requêtes](/fr/reference/queries.md)
