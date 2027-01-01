---
translation_locale: fr
translation_source: /blockchain/consensus.md
translation_source_hash: 42e9deadbe64ad512db0212961a51cd96874e637f777dd99d7ca999cc6ff1c58
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Consensus {#consensus}

Les transactions entrent dans une file d’attente avant que Sumeragi ne les propose dans un bloc. Les validateurs valident et exécutent la proposition de façon indépendante, puis ne signent que la transition d’état qu’ils peuvent reproduire. Un bloc est finalisé une fois que le quorum de validateurs requis s’accorde sur ce résultat et que la charge utile correspondante est disponible.

Tous les réseaux Iroha 3 utilisent des manifestes et des fragments RS16 signés pour la disponibilité des données, ainsi que la récupération de corps de bloc certifiés. La disponibilité des données est une exigence du consensus, pas une fonction de déploiement facultative.

Cette page explique comment les validateurs se mettent d’accord sur un bloc, ce qu’ils font lorsqu’un leader ou une charge utile manque, et comment observer ce processus sur un réseau en fonctionnement.

## Sumeragi {#sumeragi}

Sumeragi est le moteur de consensus d’Iroha, tolérant aux pannes byzantines. Il prend des transactions dans la file d’attente, amène les pairs validateurs à s’accorder sur le même bloc ordonné et ne finalise ce bloc qu’une fois que suffisamment de validateurs ont reproduit le même résultat et signé le certificat Commit.

### De la proposition à la finalisation {#proposal-and-commit-path}

Sumeragi fait avancer le registre d’une hauteur de bloc à la fois. À chaque hauteur, un validateur joue le rôle de leader pour la vue en cours. Le leader prélève les transactions admissibles dans la file d’attente, construit un bloc candidat et annonce la proposition à l’ensemble des validateurs actifs.

Les propositions suivent le travail à effectuer. Un leader ne propose jamais de bloc vide ; un réseau inactif reste donc à la même hauteur jusqu’à ce qu’il y ait une transaction à inclure.

Chaque tour, c’est-à-dire une vue d’une hauteur donnée, place le comité dans un ordre que tous les validateurs calculent eux-mêmes :

| Rôle | Qui | Tâche |
| ---------- | ---------------------------------------------- | ------------------------------------------------------- |
| Leader | Le premier validateur de l’ordre | Construit le bloc et l’envoie à tous les autres membres |
| Ensemble A | Les `2f + 1` premiers validateurs, leader compris | Vote dans le cas normal |
| Collecteur de votes (proxy tail) | Le dernier validateur de l’ensemble A | Recueille les votes et diffuse chaque certificat |
| Ensemble B | Les `f` validateurs restants | Vérifie et stocke le bloc, et vote si l’ensemble A est lent |

La position de leader passe au validateur suivant à chaque hauteur, puis de nouveau après chaque vue qui échoue. Un validateur dont le tour a été sauté dans des blocs finalisés récents est placé derrière les autres pendant un certain temps, 128 blocs par défaut.

<CommitteeBloom controls />

Mettez un validateur hors ligne pour voir comment les autres réagissent. Le comité continue de fonctionner tant qu’au moins `2f + 1` validateurs sont en ligne.

Le même pipeline Sumeragi sert dans les déploiements à permissions et dans les déploiements en preuve d’enjeu avec nomination (Nominated Proof-of-Stake, NPoS) :

1. Le leader signe une proposition et l’envoie à tous les autres membres, avec les fragments signés de la charge utile.
2. Chaque membre reconstruit la charge utile, la vérifie, la stocke durablement et exécute les transactions sur le même état mondial.
3. Les membres de l’ensemble A envoient un vote Prepare au collecteur de votes. Le vote indique le hash du bloc et le résultat d’exécution.
4. Le collecteur de votes combine `2f + 1` votes concordants en un certificat Prepare et le diffuse.
5. Les membres de l’ensemble A qui détiennent le certificat Prepare envoient un vote Commit au collecteur de votes.
6. Le collecteur de votes combine `2f + 1` votes concordants en un certificat Commit et le diffuse. Le bloc est définitif.
7. Chaque membre écrit le bloc dans son stockage de blocs, met à jour son état mondial et commence la hauteur suivante.

Si les certificats n’arrivent pas à temps, d’autres validateurs interviennent avant que la vue ne soit abandonnée. D’abord, l’ensemble B envoie lui aussi ses votes au collecteur. Si cela ne suffit pas, chaque membre diffuse ses votes à tout le comité, et n’importe quel membre peut construire le certificat.

Les validateurs ne signent que des données qu’ils peuvent reproduire localement. Avant de voter, un validateur vérifie que la proposition appartient à la chaîne, à la hauteur et à la vue attendues, qu’elle provient du leader de cette vue, que la charge utile correspond à son manifeste signé, et que les signatures et les limites des transactions sont valides. La proposition n’indique pas le résultat attendu. Chaque validateur calcule le résultat et le place dans son propre vote. Des votes pour des résultats différents ne s’additionnent jamais en un même certificat ; un validateur qui calcule autre chose ne peut donc pas changer l’issue.

Les votes sont de petits messages de consensus signés. Ils désignent l’instance du réseau, l’époque, la hauteur, la vue, le hash du bloc, le résultat d’exécution et le validateur. Les signatures vérifiées forment les certificats de quorum Prepare et Commit. Un certificat Commit est la preuve durable qu’un nombre suffisant de validateurs a observé le même résultat pour le même bloc.

Tous les membres d’un comité signent avec le même algorithme. Iroha en prend en charge deux pour les clés de consensus, et la genèse fixe ce choix :

| Algorithme | Nom dans `kagami` | Certificat |
| ---------------------- | ------------- | -------------------------------------------------------------- |
| BLS-normal (BLS12-381) | `bls_normal` | Les signatures sont combinées en une seule valeur de 96 octets |
| ML-DSA-65 | `ml-dsa` | Post-quantique ; contient une signature de 3 309 octets par signataire |

Tous deux exigent une preuve de possession, c’est-à-dire une signature qui prouve que l’opérateur détient la clé privée. Un comité qui mélange les deux algorithmes est rejeté. Un réseau NPoS démarré avec BLS-normal peut passer à ML-DSA-65 à une limite d’époque, au moyen du paramètre `validator_voting_upgrade_v1` contrôlé par la gouvernance. Ce passage est irréversible.

### Quorum et observateurs {#quorum-and-observers}

Le protocole de la première version n’admet qu’un comité votant d’exactement `3f + 1` membres, de 4 à 31 validateurs. Les tailles valides sont donc 4, 7, 10, et ainsi de suite jusqu’à 31. Pour `n = 3f + 1`, le nombre de défaillances byzantines tolérées est `f` et le quorum de Commit est `2f + 1`. Chaque validateur dispose d’un vote de même poids, quelle que soit sa mise. La génération de la genèse et la validation au démarrage rejettent toute autre composition de comité.

Les pairs observateurs peuvent synchroniser les blocs finalisés, mais ils ne proposent pas, ne votent pas et ne comptent pas dans le quorum de Commit. Utilisez des observateurs lorsqu’un déploiement a besoin de capacité de requête locale, d’indexation, de supervision ou de réplication régionale des blocs sans augmenter le nombre de validateurs votants. Définissez `sumeragi.role = "observer"` dans la configuration du nœud. Par défaut, un validateur maintient des connexions avec 64 observateurs au plus ; modifiez `sumeragi.max_observers` pour relever cette limite.

Ajoutez un observateur avec sa propre clé, son stockage, le bloc de genèse signé d’origine et des pairs de confiance. Dans un réseau `permissioned`, les validateurs doivent aussi indiquer l’observateur dans `trusted_peers` ; voir [Faire accepter l’observateur par les validateurs](/fr/guide/configure/peer-management.md#let-the-validators-accept-it). Choisissez un mode de démarrage. Avec quatre validateurs, il faut toujours trois voix. Avant de servir les lectures, comparez la hauteur appliquée et le hachage du bloc à ceux d’un validateur.

```toml
[sumeragi]
role = "observer"
```

```bash
iroha3d --config "$OBSERVER_CONFIG" --check-config
iroha3d --config "$OBSERVER_CONFIG"
```

```bash
docker run -d --name iroha-observer --network "$PEER_NETWORK" \
  -v "$OBSERVER_CONFIG_DIR:/config:ro" -v "$OBSERVER_DATA_DIR:/node" \
  --entrypoint iroha3d "$IROHA_IMAGE" --config /config/observer.toml
docker logs --tail 50 iroha-observer
```

```bash
# Optional: an observer runs without registration. Register the key only if the
# peer should be able to become a validator candidate on an NPoS network.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer register \
  --key "$PEER_KEY" --pop "$PEER_POP"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

L’enregistrement exige une autorisation et ne donne pas le droit de vote. Avant le retrait, terminez les lectures en cours, vérifiez les compositions actuelle et prévue du comité puis arrêtez l’observateur. Conservez ses données pour la reprise. Le retrait d’un validateur actif exige au préalable une transition autorisée du comité.

```bash
# Only if you registered the key.
iroha --config "$ADMIN_CONFIG" --fee-payer authority ledger peer unregister --key "$PEER_KEY"
iroha --config "$ADMIN_CONFIG" ledger peer list all
```

### Changements de vue et récupération {#view-changes-and-recovery}

Une vue est une tentative de Sumeragi pour finaliser une hauteur avec un leader et un calendrier donnés. Si la progression de la proposition, de la charge utile, des votes ou de la finalisation se bloque, le régulateur de rythme (pacemaker) peut faire passer la hauteur à une vue ultérieure. Un changement de vue ne réécrit pas un bloc finalisé. Il change la façon dont les validateurs tentent de terminer la hauteur non finalisée, en reprenant la preuve de quorum ou de Commit la plus élevée connue, afin que les pairs ne finalisent pas de blocs contradictoires.

Les validateurs déclenchent le changement avec des votes d’expiration (Timeout) signés. Chacun d’eux transporte le certificat Prepare le plus élevé que le validateur a vu. `2f + 1` de ces votes forment un certificat d’expiration, qui lance la vue suivante avec le leader suivant. Si le certificat d’expiration contient un certificat Prepare, le nouveau leader doit proposer de nouveau ce même bloc. Sinon, il peut en proposer un nouveau.

Le délai d’expiration de la première vue est de 2 secondes pour quatre validateurs et de 3 secondes pour les comités plus grands. Il augmente de moitié à chaque vue qui échoue, jusqu’à 30 secondes. Définissez `sumeragi.view_timeout_base_ms` et `sumeragi.view_timeout_max_ms` pour modifier ces valeurs.

La récupération de la charge utile est distincte de la décision de finalité. Un pair peut recevoir un certificat de quorum ou un certificat Commit avant de disposer de la charge utile complète du bloc. Dans ce cas, il demande des fragments RS16 signés de la charge utile ou un corps certifié, vérifie les octets récupérés par rapport aux hashs annoncés et n’applique qu’ensuite le bloc à l’état mondial et à Kura.

Chaque validateur conserve aussi un petit enregistrement de sûreté de ce qu’il a signé, afin qu’un redémarrage ne puisse jamais lui faire signer deux votes contradictoires. Cet enregistrement est stocké à côté du stockage de blocs, dans `<store directory>-sumeragi-records`.

::: warning Ne restaurez jamais les enregistrements de sûreté depuis une sauvegarde

Excluez les enregistrements de sûreté des sauvegardes et ne les copiez jamais sur un autre hôte. Si vous restaurez une image disque qui les contient, démarrez le nœud une fois avec `iroha3d --sumeragi-storage-restored`.

:::

### Modes de consensus {#consensus-modes}

Le mode sélectionné détermine la formation et le fonctionnement de l’ensemble des validateurs. Il est déclaré dans la genèse signée au moyen de [`consensus_mode`](/fr/reference/genesis.md) et figé dans le contexte de chaque hauteur. La configuration locale `[sumeragi]` sélectionne le rôle du nœud, la garde des clés de signature, les chemins des enregistrements de sûreté ainsi que les dérogations documentées aux délais et à la synchronisation. Les limites de blocs et de transactions, le mode de consensus et la cadence proviennent de la genèse signée et de l’état validé. Les validateurs doivent partager la même genèse signée, la même topologie, les mêmes données de pairs de confiance et les mêmes paramètres Sumeragi effectifs.

| Mode | Usage le plus adapté | Ensemble de validateurs | Priorité d’exploitation |
| ------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| À permissions | Réseaux privés, de consortium ou gérés par des opérateurs | Les validateurs listés dans la genèse signée. Ils ne changent pas | Garder tous les validateurs sur la même genèse signée et les mêmes pairs de confiance, clés de pair et paramètres Sumeragi |
| NPoS | Réseaux publics ou orientés SORA Nexus où la validation dépend d’une politique de nomination et de mise | La genèse liste les premiers validateurs. Les époques suivantes les élisent parmi les candidats enregistrés dont la mise propre est suffisante | Garder alignés sur tout le réseau les instantanés de mise, les entrées signées d’époque et d’élection, les PoPs des validateurs et la cadence immuable des blocs |

::: tip Mode à permissions

Utilisez le mode à permissions lorsque la liste des validateurs est un choix d’exploitation explicite. C’est le point de départ habituel des réseaux Iroha que vous hébergez vous-même. Les validateurs font partie de la genèse signée ; utiliser d’autres validateurs revient donc à créer un nouveau réseau. Enregistrer un autre pair ne lui donne jamais de droit de vote. Tous les validateurs doivent fonctionner avec la même genèse signée et les mêmes paramètres Sumeragi. Un validateur dont la genèse est différente appartient à un autre réseau et ses votes ne comptent pas.

:::

::: tip Mode NPoS

Utilisez le mode NPoS lorsque le profil de déploiement prévoit que la participation des validateurs dépend de l’état des nominations et des mises. Les déploiements publics de SORA Nexus utilisent NPoS, et leurs profils générés contiennent les identités des validateurs, les preuves de possession, les réglages d’époque et les paramètres NPoS de Sumeragi nécessaires au démarrage. Un changement d’époque peut remplacer l’ensemble actif de validateurs à des hauteurs définies ; les opérateurs doivent donc superviser à la fois la santé du consensus et l’état des mises ou des nominations qui détermine la prochaine liste.

:::

### Époques et élections {#epochs-and-elections}

Une époque est un nombre fixe de blocs, 3 600 par défaut, pendant lequel le comité NPoS reste le même. Au dernier bloc de l’époque `E`, le réseau élit le comité de l’époque `E + 2`, ce qui laisse une époque entière aux validateurs élus pour se préparer. La mise détermine qui peut être élu. Elle ne donne pas plus de votes à un validateur.

Les validateurs actuels certifient chaque changement de comité. Si les validateurs élus ne sont pas tous prêts à la limite d’époque, le changement est annulé et le comité actuel continue. Le réseau ne s’arrête pas.

Un validateur qui signe deux messages contradictoires crée un élément de preuve contre lui-même. Les leaders incluent ces éléments dans les blocs, à raison de huit signalements au plus par bloc, et `iroha ops sumeragi evidence list` les affiche. En mode NPoS, le registre applique une pénalité sur la mise après un délai.

[Validateurs et staking](/fr/blockchain/staking.md) explique les élections, les récompenses, les pénalités et les réglages sur la chaîne. La rotation des validateurs entre époques n’est pas encore qualifiée pour les réseaux de production.

## Consensus multivoie {#multilane-consensus}

Les espaces de données définissent les environnements des données, de l’autorité, des politiques et des applications. Leurs voies ajoutent de la capacité de diffusion et de certification. Les catalogues sont distincts : `nexus.dataspace_catalog` définit les espaces de données et `nexus.lane_catalog` définit les voies, chacune référençant un espace de données. Plusieurs voies peuvent partager le même espace de données.

Chaque réseau possède une voie `0`, que la chaîne globale séquence elle-même. Une chaîne peut aussi faire fonctionner des voies supplémentaires lorsque le paramètre de chaîne `sumeragi_lane_policy`, contrôlé par la gouvernance, les définit. Chaque voie supplémentaire est une instance Sumeragi distincte, avec son propre comité, ses propres hauteurs et ses propres certificats.

Une voie certifie des lots de transactions. Elle ne modifie jamais l’état mondial. La chaîne globale désigne les prochains blocs de voie certifiés dans son propre bloc, et chaque validateur global exécute ensuite leurs transactions l’une après l’autre, dans le même ordre. C’est le certificat Commit global qui rend définitive une transaction de voie.

Les voies ajoutent donc de la capacité pour accepter, propager et certifier des transactions. Elles n’ajoutent pas de capacité d’exécution : la chaîne globale exécute toujours tout.

Un espace de données à finalité locale possède sa propre racine signée : une frontière d’exécution distincte, avec son propre état. La racine reste rattachée à SORA Nexus, car sa genèse désigne la chaîne globale comme parente. Enregistrer une entrée au catalogue des espaces de données ne crée pas cette racine. L’atomicité entre racines utilise le protocole AMX distinct. La qualification monétaire et celle du réseau complet pour cette voie restent à établir pour le candidat épinglé.

[Voies et espaces de données](/fr/blockchain/lanes-and-dataspaces.md) explique comment les transactions atteignent une voie, comment la chaîne globale fusionne les blocs de voie, quand les voies s’ouvrent et se ferment, et comment les espaces de données à finalité locale font évoluer la capacité d’exécution.

Consultez, à la révision épinglée, [l’implémentation des voies](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/sumeragi/lanes/mod.rs), [le contrat des voies](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_lanes.md), [le contrat des espaces de données indépendants](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi.md) et [l’état de qualification](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/sumeragi_goals.md).

## Disponibilité des données et récupération des charges utiles {#data-availability-and-payload-recovery}

Avant de voter, un validateur doit détenir la charge utile du bloc. Le leader découpe la charge utile en lignes et ajoute des lignes de parité avec RS16, un code d’effacement de Reed-Solomon : tout sous-ensemble de lignes assez grand suffit pour reconstruire la charge utile.

La disposition recommandée utilise des lignes de 256 KiB, groupées en bandes de quatre lignes de données et deux lignes de parité. Quatre lignes quelconques d’une bande suffisent à la reconstruire ; en perdre deux est donc sans conséquence. Une charge utile peut atteindre 16 MiB.

<ShardRecovery />

Le leader signe le `PayloadManifest` et chaque `PayloadChunk`, puis les envoie à tous les autres membres : d’abord les lignes de données, puis les lignes de parité. Un validateur ne peut émettre un vote Prepare qu’après avoir reconstruit le corps canonique, validé le manifeste et les hashs des fragments, stocké le corps durablement et terminé la validation déterministe. Un membre à qui il manque encore des lignes les demande aux autres membres.

Un certificat prouve qu’un quorum s’est mis d’accord. Il ne transporte pas la charge utile. Un pair qui apprend la finalité avant d’avoir reçu le corps, par exemple un pair qui était hors ligne, récupère les certificats et les lignes signées, les vérifie et applique les blocs dans l’ordre des hauteurs.

## Superviser le consensus {#monitor-consensus}

Demandez à un pair sa vision du consensus. Ces commandes lisent des routes d’opérateur et exigent donc une clé d’opérateur acceptée par le nœud :

| Commande | Affiche |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `iroha ops sumeragi status` | La hauteur, la vue, l’étape, le leader, le collecteur de votes, les hauteurs finalisée et appliquée, et la raison pour laquelle le nœud ne signe pas |
| `iroha ops sumeragi lanes` | L’enregistrement sur la chaîne de chaque voie supplémentaire et l’état de l’instance propre à la voie |
| `iroha ops sumeragi diagnostics` | Des détails sur la file d’attente, le pipeline et NPoS pour le dépannage ; ces valeurs ne prouvent pas la finalité |
| `iroha ops sumeragi params` | Les paramètres Sumeragi de la chaîne ; le nœud doit utiliser le profil de télémétrie `developer` ou `full` |
| `iroha ops sumeragi evidence list` | Les signalements enregistrés de signatures contradictoires |

```bash
iroha --config ./client.toml \
  --operator-private-key-file /absolute/path/operator.key \
  --output-format text ops sumeragi status
```

Dans le statut, `halted` signifie que le nœud s’est arrêté pour préserver la sûreté, par exemple parce que son enregistrement de sûreté est endommagé ou parce qu’il a calculé un résultat différent du résultat certifié. Un nœud arrêté nécessite l’intervention d’un opérateur.

Prometheus présente le même état dans le temps. À l’exception de la file d’attente, chaque série porte une étiquette `lane` : `global` pour la chaîne globale, ou le numéro de la voie.

| Métrique | Utilisez-la pour voir |
| --------------------------------------------------------- | --------------------------------------------------------------------- |
| `sumeragi_committed_height`, `sumeragi_applied_height` | La progression, et le retard de l’application sur la finalité |
| `sumeragi_round_view`, `sumeragi_view_changes_total` | Les leaders ou les liens défaillants |
| `sumeragi_round_stage` | Les tours où l’ensemble B ou tout le comité a dû intervenir |
| `sumeragi_commit_latency_ms`, `sumeragi_apply_latency_ms` | Le temps jusqu’à la finalité et le temps de mise à jour de l’état |
| `sumeragi_fetch_requests_total` | Les demandes de blocs (`kind="sync"`) ou de corps (`kind="body"`) manquants |
| `sumeragi_tx_queue_depth`, `sumeragi_tx_queue_saturated` | Une file d’attente qui se remplit plus vite que les blocs ne la vident |
| `sumeragi_halted` | Un nœud arrêté, avec la raison `reason` |

Voir [Performances et métriques](/fr/guide/advanced/metrics.md) pour savoir comment collecter et lire les métriques.
