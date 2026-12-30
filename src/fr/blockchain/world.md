---
translation_locale: fr
translation_source: /blockchain/world.md
translation_source_hash: 4caff094cd7c9b066899120b1411573559142f3bab62bccb1fbeaf2e984da46c
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-source-naming-amendment
---

# Monde {#world}

`World` est l’entité globale qui contient les autres entités. Tout ce qu’une requête peut lire et qu’une instruction peut modifier s’y trouve. Cette page explique ce que contient le `World`, comment un bloc finalisé le modifie, et comment un pair stocke les blocs et reconstruit son état après un redémarrage. Le `World` se compose des éléments suivants :

- les paramètres de la chaîne, comme les limites de bloc et de transaction
- les pairs enregistrés et le calendrier du consensus
- les domaines enregistrés
- les [comptes](/fr/blockchain/accounts.md) enregistrés et leurs alias
- les [définitions d’actifs, les soldes](/fr/blockchain/assets.md), les [NFT](/fr/blockchain/nfts.md) et les [RWA](/fr/blockchain/rwas.md)
- les [déclencheurs](/fr/blockchain/triggers.md) enregistrés
- les [rôles](/fr/blockchain/permissions.md#permission-groups-roles) enregistrés
- les [définitions de jetons de permission](/fr/blockchain/permissions.md#permission-tokens) enregistrées
- les jetons de permission de tous les comptes
- [l'exécuteur actif de l'environnement d'exécution](/fr/blockchain/permissions.md#runtime-validators)

Lorsque des domaines, des pairs ou des rôles sont enregistrés ou désenregistrés, le `World` est la cible de l’[instruction](/fr/blockchain/instructions.md) d’enregistrement ou de désenregistrement.

## Vue de l’état mondial (WSV) {#world-state-view-wsv}

La vue de l’état mondial est la représentation en mémoire de l’état actuel de la blockchain. Elle comprend le `World`, les hashs des blocs finalisés, les index de transactions et le comité de validateurs actuel. Les charges utiles complètes des blocs sont fournies par Kura au lieu d’être dupliquées sous forme de données WSV modifiables.

La WSV est l’état que les requêtes lisent et que l’exécution des blocs modifie. Elle n’est pas à elle seule la source de vérité durable. L’historique durable est stocké dans [Kura](#kura-storage), et la WSV peut être reconstruite à partir des blocs Kura, ou chargée depuis un instantané de l’état puis mise à jour par le rejeu des blocs Kura plus récents.

### Ce que suit la WSV {#what-the-wsv-tracks}

La WSV est plus large que l’objet `World`. En pratique, elle contient :

- le `World` : paramètres, pairs, domaines, comptes, actifs, NFT, rôles, permissions, déclencheurs, données de l’exécuteur et autres objets enregistrés du modèle de données
- les hashs des blocs finalisés et la dernière hauteur finalisée
- les index de transaction à bloc utilisés par les requêtes et les reçus
- les topologies de finalisation actuelle et précédente utilisées par le consensus
- les index en mémoire dérivés des blocs finalisés, comme les engagements de disponibilité des données, les curseurs de reçus, les intentions d’épinglage et les marqueurs de projection des requêtes
- vues de données ponctuelles de configuration d'exécution logicielle nécessaires pour l'exécution déterministe des blocs, telles que la cryptographie, la gouvernance, le pipeline de traitement, le contenu, le règlement et les paramètres SORA Nexus

Les requêtes reçoivent normalement une `StateView` en lecture seule sur ces structures. Une vue est un instantané cohérent pour l’exécution de la requête ; elle ne permet pas de modifier directement la WSV.

### Comment la WSV change {#how-the-wsv-changes}

Les changements de la WSV sont préparés avant d’être finalisés. L’exécution d’un bloc crée une couche d’état propre au bloc, et chaque transaction acceptée applique ses instructions dans une couche propre à la transaction. Les déclencheurs de données invoqués par ces transactions s’exécutent dans le même contexte de bloc. Les déclencheurs temporels sont évalués après les effets des transactions du bloc.

Après la finalisation d’un bloc par le consensus, le pair applique les blocs strictement dans l’ordre des hauteurs :

1. Il prépare le nouvel état. En général, il réutilise le résultat calculé avant le vote ; sinon, il exécute de nouveau le bloc.
2. Il compare son résultat à celui du certificat de finalisation.
3. Il écrit durablement le bloc et son certificat dans Kura.
4. Il valide les modifications préparées de la WSV en une seule étape ; les lecteurs n’observent donc jamais un bloc partiellement finalisé.

Si le résultat du pair diffère du résultat certifié, le pair s’arrête au lieu d’appliquer le bloc. `iroha ops sumeragi status` signale alors `apply_diverged`. Les causes habituelles sont un état endommagé ou un build différent du logiciel.

La règle essentielle au consensus est que les pairs doivent parvenir à la même WSV à partir des mêmes blocs finalisés. Des modifications locales directes des données de la WSV contournent les instructions et mettent les pairs en désaccord lors de la validation ou du rejeu.

### Démarrage et rejeu {#startup-and-replay}

Au démarrage, Iroha initialise d’abord Kura et prend connaissance de la hauteur des blocs stockés. Il essaie ensuite de charger un instantané de l’état. Si aucun instantané utilisable n’est disponible, Iroha crée un état initial et rejoue les blocs finalisés depuis Kura. Si un instantané est valide mais en retard sur Kura, seule la plage de hauteurs manquante est rejouée.

Le rejeu vérifie chaque bloc stocké et son certificat de finalisation, l’exécute et compare le résultat à celui qui est certifié. Kura est donc le moyen de récupérer la WSV, tandis que les instantanés sont une optimisation qui évite de rejouer toute la chaîne.

Par défaut, un pair écrit toutes les 10 minutes un instantané signé dans [`snapshot.store_dir`](/fr/reference/peer-config/params.md#param-snapshot-store-dir).

::: info Les instantanés nécessitent l’engagement d’état à clés

Un pair ne peut démarrer à partir d’un instantané que sur un réseau qui a adopté l’engagement d’état à clés, `iroha.keyed-state.radix-blake3.v1`, au moyen d’une mise à niveau de l’environnement d’exécution soumise à la gouvernance. Sur les autres réseaux, le pair ignore les instantanés qui contiennent des données et rejoue la chaîne depuis la genèse ; un redémarrage prend donc plus de temps à mesure que la chaîne grandit.

:::

## Stockage Kura {#kura-storage}

_Kura_ est le stockage persistant des blocs d’Iroha. Il stocke les blocs signés et les métadonnées de récupération. Il ne stocke pas de seconde copie modifiable de la WSV.

La racine du stockage Kura est [`kura.store_dir`](/fr/reference/peer-config/params.md#param-kura-store-dir). Sous cette racine, la chaîne globale et chaque voie certifiée ont leurs propres fichiers :

| Chemin | Contenu |
| --- | --- |
| `blocks/canonical/blocks.data` | Blocs signés contigus, délimités au format Norito, chacun avec son certificat de finalisation. |
| `blocks/canonical/blocks.index` | Entrées `(start, length)` de taille fixe qui associent la hauteur d’un bloc à des octets de `blocks.data`. |
| `blocks/canonical/blocks.hashes` | Hashs des blocs par hauteur, pour une recherche rapide et la validation au démarrage. |
| `blocks/canonical/blocks.count.norito` | Marqueur de finalisation durable qui enregistre le nombre d’entrées d’index de blocs utilisables sans risque. |
| `blocks/canonical/da_blocks/` | Charges utiles de blocs évincées, conservées hors de `blocks.data` lorsque l’application du budget disque retire d’anciens corps du fichier actif. |
| `blocks/canonical/pipeline/sidecars.norito` et `sidecars.index` | Fichiers annexes de récupération du pipeline, indexés par hauteur de bloc. |
| `lanes/<instance>/` | Blocs certifiés d’une incarnation de [voie](/fr/blockchain/lanes-and-dataspaces.md), avec un fichier par hauteur de voie. |

Deux répertoires se trouvent à côté de la racine Kura, et non à l’intérieur :

| Chemin | Contenu |
| --- | --- |
| `<store_dir>-sumeragi-bodies/` | Corps de blocs que le pair a acceptés mais n’a pas encore appliqués. |
| `<store_dir>-sumeragi-records/` | Enregistrements de sûreté de ce que ce validateur a signé. Excluez-les des sauvegardes et ne les copiez jamais ; voir [Changements de vue et récupération](/fr/blockchain/consensus.md#view-changes-and-recovery). |

Kura garde en mémoire un vecteur compact pour la chaîne : chaque hauteur contient le hash du bloc et, éventuellement, le corps du bloc. Le bloc de genèse reste en cache, et les [`kura.blocks_in_memory`](/fr/reference/peer-config/params.md#param-kura-blocks-in-memory) blocs les plus récents, hors genèse, gardent leur corps en mémoire. Les corps des blocs plus anciens sont retirés de la mémoire et rechargés depuis les fichiers Kura en cas de besoin.

Pendant l’initialisation, le mode `strict`, utilisé par défaut, valide chaque bloc stocké et son lien avec le bloc parent. Le mode `fast` est réservé aux urgences : le pair démarre des diagnostics limités à partir d’un instantané signé et ne participe pas au consensus. Revenez ensuite à `strict`. Voir [`kura.init_mode`](/fr/reference/peer-config/params.md#param-kura-init-mode).

Kura écrit les nouveaux blocs avec un processus d’écriture en arrière-plan. Celui-ci ajoute les charges utiles des blocs, les hashs et les entrées d’index, puis fait avancer le marqueur de comptage durable selon la politique fsync configurée : `batched` par défaut, ou `always`. Lorsque l’application du budget disque est active, Kura peut évincer d’anciens corps de blocs vers `da_blocks/` tout en gardant les hashs et les entrées d’index disponibles pour la validation et la recherche. Par défaut, il n’y a pas de limite de disque.
