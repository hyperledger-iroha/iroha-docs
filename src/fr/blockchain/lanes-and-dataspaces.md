---
translation_locale: fr
translation_source: /blockchain/lanes-and-dataspaces.md
translation_source_hash: f0e70842053f7b6067dc9f074e8b7d256330527a5693a393a90370858d3afd72
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Voies et espaces de données {#lanes-and-data-spaces}

Iroha divise le travail de deux façons différentes. Un **espace de données** répond à la question « à qui appartient cet environnement ? ». Il a ses propres noms, soldes, permissions et politiques. Une **voie** répond à la question « quels validateurs certifient d’abord cette transaction ? ». C’est un chemin parallèle vers la chaîne.

Utilisez cette page pour déterminer ce dont vous avez besoin, pour comprendre comment une transaction parcourt une voie et pour voir comment les paiements entre espaces de données restent atomiques.

| Question | Espace de données | Voie |
| --------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Qu’est-ce que c’est ? | Un environnement pour les données, l’autorité et les politiques | Un chemin qui certifie des lots de transactions |
| Comment est-ce identifié ? | `DataSpaceId`, un nombre, plus un alias tel que `universal` | `LaneId`, un nombre |
| Quel est le lien entre les deux ? | Un espace de données peut avoir plusieurs voies | Une voie appartient à un seul espace de données |
| Est-ce que cela contient un état ? | Des soldes et des domaines lui appartiennent. Il peut aussi avoir son propre état mondial | Non. Une voie ne modifie jamais l’état mondial |
| Qu’est-ce que cela met à l’échelle ? | L’exécution, lorsqu’il a une finalité locale | L’acceptation, la diffusion et la certification des transactions, mais pas leur exécution |

## Espaces de données {#data-spaces}

Chaque espace de données est rattaché à SORA Nexus. L’ID `0` est réservé à `universal`, l’espace de données de la chaîne globale elle-même. Les autres espaces de données ont un ID et un alias uniques. L’alias fait partie des noms de domaine : le domaine `payments.universal` se trouve dans `universal`. Un ID de compte n’est pas lié à un espace de données ; un même compte peut donc agir dans plusieurs d’entre eux.

Un espace de données prend l’une de ces deux formes. Toutes deux sont rattachées à SORA Nexus :

- **À l’intérieur de la chaîne globale.** Ses domaines, ses soldes et ses règles sont tenus à part, mais il partage l’état mondial et l’historique des blocs de la chaîne globale. Tous les validateurs globaux exécutent ses transactions.
- **Avec une finalité locale.** Il a sa propre genèse signée, son comité, son état mondial et son stockage de blocs, et il finalise ses propres blocs. Sa genèse désigne la chaîne globale comme parente. Ses transactions ne coûtent rien à la chaîne globale. Voir [Espaces de données à finalité locale](#data-spaces-with-their-own-chain).

Les voies d’un espace de données sont toutes `public` ou toutes `restricted`, jamais un mélange des deux. L’espace de données `universal` est toujours public. Un espace de données restreint limite les pairs qui reçoivent ses transactions pendant qu’elles attendent. À elle seule, cette limite ne chiffre rien : utilisez des [actifs confidentiels](/fr/blockchain/anonymous-transactions.md) lorsque les montants doivent rester cachés.

## Fonctionnement d’une voie {#how-a-lane-works}

La voie `0` fait partie de la chaîne globale : le leader global prend ses transactions directement dans la file d’attente. Toute autre voie est une instance distincte du protocole [Sumeragi](/fr/blockchain/consensus.md), avec son propre comité, son leader, ses hauteurs et ses certificats.

<FlowScene name="lanes">

1. Chaque transaction est routée vers une voie. La voie `0` appartient à la chaîne globale.
2. Toutes les autres voies certifient des lots de transactions sans les exécuter.
3. Le leader global désigne dans son propre bloc les prochains blocs de voie certifiés.
4. Tous les validateurs globaux les exécutent dans le même ordre, et le résultat est définitif.

</FlowScene>

Une transaction sur la voie 3 passe par les étapes suivantes :

1. Le nœud route la transaction vers la voie 3 et la partage avec cette voie.
2. Le leader de la voie 3 la place dans un lot. Le lot désigne aussi un bloc finalisé récent de la chaîne globale, appelé **ancre**.
3. Le comité de la voie vérifie l’ID de réseau, la signature, l’absence de doublon et l’ancre. Il n’exécute pas la transaction et ne lit pas les soldes. Un quorum certifie le bloc de voie.
4. Le leader de la chaîne globale désigne dans son propre bloc les prochains blocs de voie certifiés. C’est une **fusion**.
5. Chaque validateur global charge ces blocs de voie depuis son stockage local et exécute leurs transactions dans le même ordre que tous les autres.
6. Le certificat Commit global rend le résultat définitif.

Un certificat de voie prouve donc qu’une transaction a été acceptée dans une voie. Il ne prouve pas que la transaction a été exécutée. Attendez la chaîne globale avant de considérer un paiement comme définitif.

### Ancres et fraîcheur {#anchors-and-freshness}

L’ancre limite la durée pendant laquelle un bloc de voie reste utilisable. Chaque voie a une limite de fraîcheur `A`, de 16 blocs globaux par défaut. Un bloc de voie ancré à la hauteur `a` est périmé dans un bloc global de hauteur `h` lorsque `a + A < h`.

Un bloc de voie périmé est quand même fusionné, ce qui permet à la voie d’avancer, mais ses transactions ne sont pas exécutées et ne coûtent rien. Elles restent dans la file d’attente et sont proposées de nouveau.

### Comment la chaîne globale fusionne les voies {#how-the-global-chain-merges-lanes}

Un bloc global peut prendre les prochains blocs certifiés de chaque voie, sans trou, jusqu’à `max_merge_blocks` par voie. Les transactions s’exécutent dans un ordre fixe unique :

1. Les transactions propres au bloc global.
2. Les blocs de voie fusionnés, du plus petit numéro de voie au plus grand.
3. À l’intérieur d’une voie, de la plus petite hauteur de voie à la plus grande.
4. À l’intérieur d’un bloc de voie, dans l’ordre des lots.

Grâce à cet ordre unique, aucun protocole entre voies n’est nécessaire. Deux transactions sur des voies différentes peuvent toucher le même compte, et c’est le bloc global qui décide laquelle s’exécute en premier.

Une transaction fusionnée est écartée, sans effet ni frais, si elle a été envoyée par la mauvaise voie, si c’est un doublon, si elle a expiré ou si elle n’est pas admissible pour une autre raison. Le leader global change à tour de rôle la voie qu’il sert en premier ; une voie très sollicitée ne peut donc pas priver les autres de service.

### Voie empruntée par une transaction {#which-lane-a-transaction-takes}

La chaîne détermine la route à partir de l’état inscrit au registre. Les règles sont vérifiées dans cet ordre :

1. Les opérations de contrôle à l’échelle de la chaîne vont à la voie `0` : les lots qui ne font que définir des paramètres, gérer des alias ou transporter des messages interchaînes, ainsi que les bulletins de vote privés de gouvernance.
2. Une transaction qui cible un espace de données autre que `universal` va à la première voie fixe active de cet espace de données. S’il n’y en a pas, elle est rejetée.
3. Les `routes` explicites de la politique des voies, dans l’ordre. Une route correspond à un compte, à un type d’instruction ou aux deux.
4. Tout le reste est réparti par compte entre la voie `0` et les voies élastiques actives. Les transactions d’un même compte restent sur une seule voie ; elles conservent donc leur ordre tant que l’ensemble des voies ne change pas.

Si une transaction attend trop longtemps sur une voie qui ne progresse pas, la chaîne globale peut l’exécuter directement.

### Ouverture et fermeture des voies {#when-lanes-open-and-close}

Une voie **fixe** est inscrite dans la politique avec son comité. Une voie **élastique** s’ouvre et se ferme d’elle-même en fonction de la charge. Le réseau forme son comité à partir des validateurs globaux.

Chaque fois qu’une voie est créée, elle reçoit une nouvelle **incarnation** : un nouvel ID d’instance avec son propre comité et ses propres réglages. Une incarnation n’est jamais réutilisée ; un certificat d’une ancienne voie est donc sans valeur pour une nouvelle voie portant le même numéro.

| Événement | Ce qui se passe |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Voie créée | Elle devient active deux blocs globaux plus tard |
| La charge augmente | À partir de `scale_out_permille`, une voie élastique s’ouvre |
| La charge diminue | En dessous de `scale_in_permille`, la voie élastique de numéro le plus élevé se ferme |
| La voie se ferme | Elle n’accepte plus de nouvelles ancres. Une fois la limite de fraîcheur dépassée, elle est retirée |
| La voie se bloque | Si du travail attend et que rien n’est fusionné pendant `stall_window` blocs globaux, la voie se ferme. Une voie fixe est recréée |

Un bloc global contient au plus un changement automatique, et `cooldown` blocs doivent s’écouler entre deux changements. Chaque validateur calcule la même décision à partir de la charge inscrite au registre ; aucune action de l’opérateur n’est donc nécessaire.

### Ce que les voies mettent à l’échelle {#what-lanes-scale}

Un plus grand nombre de voies permet au réseau d’accepter et de certifier davantage de transactions en même temps. Cela n’augmente pas le nombre de transactions que la chaîne globale peut exécuter, car chaque validateur global les exécute toutes, l’une après l’autre.

Trois valeurs fixent le plafond : les emplacements d’entrée d’un bloc, la limite de gaz du bloc et la cadence, à raison d’un bloc par intervalle. La mise à l’échelle élastique respecte ce plafond et n’ouvre jamais une voie dont la charge cible dépasserait ce que la chaîne globale peut exécuter. Pour exécuter davantage, donnez à une charge de travail un espace de données à finalité locale.

## Configurer les voies {#configure-lanes}

Les voies n’existent que si le paramètre de la chaîne `sumeragi_lane_policy` les définit. Sans lui, la chaîne n’a que la voie `0`. Placez la politique dans la genèse avec `kagami genesis generate --lane-policy <PATH>`, ou modifiez-la plus tard avec `SetParameter`, qui exige la permission `CanSetParameters`.

| Champ | Signification |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `da_layout` | Lignes de charge utile et lignes de parité des nouvelles voies |
| `anchor_freshness` | Limite de fraîcheur `A` des nouvelles voies |
| `max_merge_blocks` | Blocs de voie qu’un bloc global fusionne pour chaque voie |
| `stall_window` | Blocs globaux sans progression avant la fermeture d’une voie en attente |
| `lane_params` | Paramètres de consensus des nouvelles voies |
| `fixed` | Voies fixes : numéro, espace de données et comité avec preuves de possession |
| `routes` | Règles de routage par compte ou par type d’instruction |
| `autoscale` | Plage, taille du comité, charge cible, seuils et délai entre changements des voies élastiques. Si ce champ est absent, il n’y a pas de voies élastiques |

Un comité de voie suit la même règle de taille que le comité global : `3f + 1` membres, de 4 à 31, avec des clés BLS-normal. Une voie conserve les réglages avec lesquels elle a été créée. Les changements de politique s’appliquent aux voies créées par la suite.

::: warning Deux réglages aux noms similaires

La configuration du nœud a ses propres `nexus.lane_catalog`, `nexus.dataspace_catalog` et `nexus.routing_policy`. Ces éléments décrivent les espaces de données et les voies logiques pour les manifestes de gouvernance, la confidentialité, la conformité, les frais et la propagation des transactions. Y ajouter une entrée ne démarre pas de voie de certification. Seule `sumeragi_lane_policy` le fait.

:::

## Espaces de données à finalité locale {#data-spaces-with-their-own-chain}

Un espace de données peut finaliser ses propres blocs. Ses validateurs n’exécutent que ses propres transactions et atteignent la finalité sans attendre la chaîne globale. C’est ainsi que SORA Nexus met l’exécution à l’échelle : deux espaces de données travaillent en même temps.

La finalité locale ne fait pas de l’espace de données un réseau séparé. Sa genèse signée désigne la chaîne globale de SORA Nexus comme parente, et l’espace de données est enregistré sur cette chaîne. La chaîne parente ne peut pas être changée par la suite : un réseau que vous avez démarré séparément ne peut donc pas devenir un espace de données.

La chaîne globale stocke un petit enregistrement pour chaque espace de données enregistré. Cet enregistrement lui permet de vérifier qu’un certificat provient réellement de cet espace de données ; il est mis à jour chaque fois que l’espace de données change de comité.

::: warning Maturité

Les espaces de données à finalité locale et les transactions atomiques décrites ci-dessous sont mis en œuvre et testés dans le code source, mais ils ne sont pas encore qualifiés pour la production. Ne les utilisez pas pour de la valeur réelle.

:::

## Transactions atomiques entre espaces de données {#atomic-transactions-across-data-spaces}

Une transaction atomique entre espaces de données, ou **AMX**, modifie plusieurs espaces de données à finalité locale de sorte que tous appliquent leur part ou qu’aucun ne le fasse. Par exemple, Alice paie des yens dans l’espace de données d’une banque pendant que Bob paie des dollars dans un autre.

La chaîne globale joue le rôle de coordinateur. Elle ne détient jamais les fonds.

<FlowScene name="amx">

1. La chaîne globale finalise Begin, qui désigne la part de chaque participant.
2. Chaque participant place son montant sous séquestre et enregistre `Yes`, ou bien enregistre `No`.
3. Les réponses certifiées reviennent à la chaîne globale.
4. La chaîne globale enregistre Commit si toutes les réponses sont `Yes`, sinon Abort.
5. Chaque participant verse le montant sous séquestre ou le restitue.

</FlowScene>

1. **Begin.** La chaîne globale finalise `BeginAmxV1`. Cette instruction énumère les participants, la part que chacun doit exécuter, appelée volet, et une échéance exprimée en hauteur globale.
2. **Préparation.** Chaque participant vérifie une preuve de Begin et exécute `PrepareAmxV1`. Il place le montant sous séquestre et enregistre `Yes`, ou bien enregistre `No`.
3. **Relais.** La réponse certifiée de chaque participant est transmise à la chaîne globale avec `RelayAmxPreparedV1`.
4. **Décision.** La chaîne globale enregistre Commit si chaque participant a répondu `Yes` avant l’échéance. Sinon, elle enregistre Abort.
5. **Règlement.** Chaque participant vérifie une preuve de la décision et exécute `SettleAmxV1`. Commit verse le montant sous séquestre au destinataire. Abort le restitue.

Dès qu’un participant a répondu `Yes`, seule la décision enregistrée peut libérer le séquestre. Un participant temporairement hors ligne effectue le règlement à son retour, et une expiration de son côté ne peut pas annuler un paiement que les autres ont mené à terme.

Le propriétaire d’un compte débité doit d’abord accorder `CanPrepareAmx`, qui approuve cette transaction exacte. La permission de transférer l’actif ne suffit pas.

| Limite | Valeur |
| ----------------------------------- | ------------------------------- |
| Participants | 2 à 16 |
| Taille d’un volet | 64 KiB |
| Échéance | Jusqu’à 7 200 blocs globaux plus tard |
| Transactions en attente d’une décision | 4 096 |
| Espaces de données à finalité locale | 256 |

Une transaction ordinaire ne peut pas faire cela. Un nœud rejette une transaction dont les instructions appartiennent à plusieurs espaces de données. Pour un règlement privé entre des espaces de données qui partagent la chaîne globale, voir [Exécuter un règlement privé atomique entre espaces de données](/fr/get-started/atomic-private-settlement.md).

## Superviser les voies {#monitor-lanes}

Comparez la hauteur finalisée de chaque voie à la hauteur que la chaîne globale a fusionnée. Un écart croissant signifie que la chaîne globale ne suit pas le rythme ou que les blocs de la voie deviennent périmés.

- `iroha ops sumeragi lanes` affiche l’enregistrement de chaque voie sur la chaîne et l’état de son instance. La route HTTP est `GET /v1/sumeragi/lanes`.
- `sumeragi_committed_height{lane="3"}` est la hauteur que la voie 3 a certifiée.
- `sumeragi_global_work_merged_frames_total` compte les blocs de voie fusionnés, par voie.
- `sumeragi_global_work_inputs_total` compte les transactions exécutées, par voie. La voie `0` représente le travail propre à la chaîne globale.
- `sumeragi_global_work_block_inputs`, comparée à `sumeragi_global_work_input_slots`, montre le taux de remplissage des blocs globaux. Lorsqu’ils restent pleins, ajouter des voies ne sert à rien.

## À lire ensuite {#read-next}

- [Consensus](/fr/blockchain/consensus.md)
- [Présentation d’Iroha](/fr/blockchain/iroha-explained.md)
- [Monde, WSV et stockage Kura](/fr/blockchain/world.md)
- [Référence de la genèse](/fr/reference/genesis.md)
