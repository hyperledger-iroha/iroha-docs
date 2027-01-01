---
translation_locale: fr
translation_source: /blockchain/iroha-explained.md
translation_source_hash: 6fa79c912ae7a67424b0d7b40ec91724a9542d81d177e49fd16be352f15f4f04
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Présentation d’Iroha {#iroha-explained}

Iroha 3 est la première version publiée de la plateforme Hyperledger Iroha. Le même noyau prend en charge les réseaux que vous hébergez vous-même et le modèle d’exécution SORA Nexus, avec ses espaces de données et son routage sur plusieurs voies.

Iroha tient un registre partagé de comptes, d’actifs et d’autres objets. Les clients le modifient avec des transactions signées, et un groupe de validateurs se met d’accord sur chaque modification. Cette page nomme les composants principaux, suit une transaction à travers eux et montre comment le registre est divisé en espaces de données.

## Éléments de base {#core-building-blocks}

- **`iroha3d`** fait fonctionner les pairs
- **Torii** est la passerelle des clients et des opérateurs
- **Sumeragi** assure le consensus
- **Norito** est le [format binaire canonique](/fr/reference/norito.md)
- **IVM** exécute les contrats intelligents portables et le bytecode
- **Kotodama** compile les contrats `.ko` de haut niveau en bytecode IVM `.to`
- **Kagami** prépare les clés, la genèse, les profils et les réseaux locaux
- **Les plans de services SORA Nexus** ajoutent Soracloud, Inrou, SoraNet, SoraFS et SoraDNS pour l’hébergement d’applications, le transport confidentiel, le stockage et le nommage

## Modèle d’exécution {#execution-model}

Toute modification de l’état mondial passe par des transactions. Les transactions contiennent des instructions, des appels de contrat ou du bytecode IVM, et Torii est le principal moyen pour les clients de les soumettre ou d’observer leurs effets.

<FlowScene name="transaction">

1. Un client signe une transaction et l’envoie à Torii sur n’importe quel pair.
2. Le pair la vérifie, la place dans sa file d’attente et la partage avec les autres pairs.
3. Le leader Sumeragi en cours la place dans un bloc et envoie ce bloc aux autres validateurs. Chacun exécute le bloc et vote pour le résultat qu’il a calculé.
4. Lorsqu’un quorum est d’accord, le bloc est définitif. Chaque pair le stocke dans Kura et met à jour son état mondial.
5. Le client apprend le résultat par le statut de la transaction ou par un événement.

</FlowScene>

Une transaction s’applique entièrement ou pas du tout. Si une instruction échoue, la transaction est rejetée et aucune de ses instructions ne prend effet.

- Les espaces de données séparent les noms, les soldes et les politiques au sein d’un même modèle de registre
- Les voies certifient les transactions en parallèle avant que la chaîne globale ne les exécute
- Le routage détermine la voie et l’espace de données qui traitent une transaction

## Architecture à plusieurs espaces de données {#multi-dataspace-architecture}

Un espace de données est un environnement de SORA Nexus doté de ses propres noms, soldes, permissions et politiques. La plupart des espaces de données vivent à l’intérieur de la chaîne globale : ils partagent un même `World`, et chaque validateur global exécute leurs transactions. Un espace de données peut aussi avoir une finalité locale, avec sa propre genèse signée, ses propres validateurs et son propre état mondial. Il reste rattaché à SORA Nexus : sa genèse désigne la chaîne globale comme parente. [Voies et espaces de données](/fr/blockchain/lanes-and-dataspaces.md) compare les deux.

Lors de l'exécution du logiciel, un espace de données est représenté par un `DataSpaceId` numérique et des métadonnées du catalogue. `DataSpaceId::UNIVERSAL` est réservé en tant que `0` ; le catalogue par défaut contient l'espace de données `universal`. Chaque espace de données configuré possède :

- un ID numérique unique
- un alias unique tel que `universal` ou un nom institutionnel explicitement enregistré
- une description facultative pour les interfaces des opérateurs
- une valeur `fault_tolerance` non nulle, qui sert à dimensionner les comités de l’espace de données et de relais

`DataSpaceCatalog` définit les espaces de données, tandis que `LaneCatalog` définit les voies. Chaque voie référence exactement un espace de données par `dataspace_id` ; un espace de données peut contenir plusieurs voies. `DataSpaceId` et `LaneId` sont des identités distinctes, et un alias de voie ne crée pas un autre espace de données.

La configuration du nœud contient aussi un catalogue de voies. Une entrée de voie comporte un `LaneId`, le `DataSpaceId` qu’elle dessert, un alias, une visibilité (`public` ou `restricted`), un profil de stockage (`full_replica`, `commitment_only` ou `split_replica`), un schéma de preuve et des métadonnées facultatives de gouvernance, de règlement et d’ordonnancement. Une entrée de catalogue définit la politique applicable à une catégorie de travaux. Elle ne démarre pas de voie de certification distincte : il faut pour cela le paramètre `sumeragi_lane_policy`, inscrit sur la chaîne.

Le routage suit ce chemin :

1. La configuration construit un `DataSpaceCatalog`, un `LaneCatalog` et une `LaneRoutingPolicy` validés.
2. La file d’attente des transactions demande au routeur de voies actif une `RoutingDecision` qui contient un ID de voie et un ID d’espace de données.
3. Pour l’exécution globale, les lots complets du plan de contrôle et les coordinateurs entre espaces de données utilisent la voie `0`. Les cibles précises non universelles d’instruction ou d’adresse de contrat sélectionnent une voie fixe admise, avec l’espace de données et le comité correspondants, avant l’application des règles de compte ou d’étiquette d’instruction. Les autres opérations suivent les règles explicites validées et le partitionnement par défaut ; les cibles universelles précises restent sur les voies universelles.
4. La route résolue est vérifiée par rapport aux deux catalogues. Les voies inconnues, les espaces de données inconnus et les discordances entre voie et espace de données sont des erreurs de routage déterministes. Une transaction qui touche deux espaces de données différents est rejetée avant d’entrer dans la file d’attente. Utilisez pour cela un [protocole atomique entre espaces de données](/fr/blockchain/lanes-and-dataspaces.md#atomic-transactions-across-data-spaces).
5. La télémétrie garde cette affectation visible sous forme d’activité et de transactions en attente par voie et par espace de données.

C’est pourquoi les identifiants d’objets sont importants. L’ID d’un domaine contient l’alias de l’espace de données, par exemple `payments.universal`, ce qui permet de router les écritures propres au domaine. Les comptes restent canoniques et sans domaine ; un même compte peut donc être lié à différents périmètres applicatifs sans que son `AccountId` change. Une définition d’actif peut avoir un domaine propriétaire ou un espace de données d’attache, ce qui permet aux opérations sur l’actif d’hériter de la bonne route d’espace de données.

Par défaut, le nœud utilise une seule voie dans `universal`. Le profil SORA fourni, que `iroha3d --sora` sélectionne, définit trois voies dans ce même espace de données (`DataSpaceId::UNIVERSAL == 0`) :

| Voie | ID | Visibilité de la voie | Charge de travail |
| --- | --- | --- | --- |
| `core` | 0 | `public` | Trafic ordinaire du registre et routage par défaut. |
| `governance` | 1 | `public` | Instructions de gouvernance. |
| `zk` | 2 | `public` | Pièces jointes à divulgation nulle de connaissance et déploiement de contrats. |

`DataSpaceId::UNIVERSAL == 0` est la valeur de base réservée. Les noms `governance` et `zk` ci-dessus désignent des voies et non des espaces de données distincts. Des frontières institutionnelles différentes nécessitent des entrées explicites d’espaces de données ; un espace de données qui exécute ses propres transactions a en outre besoin de sa propre racine signée, rattachée à SORA Nexus.

Toutes les voies d’un espace de données ont la même visibilité, et `universal` est toujours public. Les transactions destinées à un espace de données `restricted` ne sont partagées qu’avec les pairs autorisés à les recevoir. La visibilité à elle seule ne rend pas les données confidentielles.

Ces relations sont fixées, à la révision épinglée, par les [constructeurs de profils](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/actual.rs), [l’implémentation des voies](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs) et [le contrat des racines indépendantes](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md).

Sumeragi utilise toujours la disponibilité des données. Elle fait partie du protocole de consensus d’Iroha 3 et aucun profil de déploiement ne peut la désactiver.

Le comportement à l’exécution provient des fichiers de configuration et des paramètres sur la chaîne. Les variables d’environnement ne servent pas à activer des fonctions en production.

## À lire ensuite {#read-next}

- [Consensus](/fr/blockchain/consensus.md)
- [Voies et espaces de données](/fr/blockchain/lanes-and-dataspaces.md)
- [Services SORA Nexus](/fr/blockchain/sora-nexus-services.md)
- [Lancer Iroha 3](/fr/get-started/launch-iroha.md)
- [Monde, WSV et stockage Kura](/fr/blockchain/world.md)
- [Référence de la genèse](/fr/reference/genesis.md)
- [Points de terminaison Torii](/fr/reference/torii-endpoints.md)
