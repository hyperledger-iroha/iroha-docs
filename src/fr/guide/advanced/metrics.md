---
translation_locale: fr
translation_source: /guide/advanced/metrics.md
translation_source_hash: 56ee8f65049625c1541eddcc079237aea261c5d3744205fb81deca0c55c85ff1
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Performances et métriques {#performance-and-metrics}

Les performances d’Iroha dépendent de la charge de travail, de la topologie des validateurs, de l’état du réseau et des réglages de consensus. Un simple chiffre de TPS n’est donc utile que s’il se rapporte à une exécution de benchmark avec une configuration fixe.

Pour planifier la capacité, considérez les performances comme un domaine de fonctionnement :

- le réseau accepte le débit de transactions demandé
- la latence de finalisation, c’est-à-dire le temps entre l’exécution d’une proposition et la finalisation de son bloc, reste dans le budget cible
- les files d’attente de transactions restent bornées
- le consensus ne dépend pas de changements de vue répétés ni des chemins de récupération

Utilisez cette page pour estimer si un déploiement se trouve à un niveau de performance élevé, moyen ou faible pour un nombre de nœuds, un seuil de latence réseau et un TPS cible donnés.

## Ce qu’il faut mesurer {#what-to-measure}

Commencez par l’instantané public du nœud et la collecte Prometheus, puis utilisez la CLI pour obtenir l’état du consensus, réservé aux opérateurs authentifiés. La clé d’opérateur doit être autorisée par le nœud cible et n’est chargée qu’à l’exécution. Son chemin doit être absolu, et seul son propriétaire peut avoir le droit de lire le fichier. Un réseau local créé avec `kagami localnet generate` en contient une prête à l’emploi :

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` affiche le même statut pour chaque voie de consensus, et `ops sumeragi evidence list` affiche les comportements fautifs enregistrés des validateurs.

Le réseau public Taira est utile pour découvrir la forme des instantanés de nœud anonymes. Ses diagnostics d’opérateur sont volontairement indisponibles sans clé d’opérateur Taira :

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

N’utilisez pas les observations faites sur un réseau de test public comme chiffres de capacité de production pour votre propre déploiement.

Ce qu’un nœud expose dépend de `telemetry_profile` dans son fichier de nœud :

| Profil | `/status` | Statut, voies et diagnostics signés | `/metrics` | Paramètres de consensus signés |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | non | non | non | non |
| `operator` (par défaut) | oui | oui | non | non |
| `extended` | oui | oui | oui | non |
| `developer` | oui | oui | non | oui |
| `full` | oui | oui | oui | oui |

```toml
telemetry_profile = "full"
```

`/status` et `/metrics` n’exigent aucune signature ; ne les exposez donc pas sur Internet sans contrôle d’accès. Les réseaux locaux générés utilisent `extended`. Avec ce profil, `ops sumeragi params` est refusé tant que vous n’avez pas sélectionné `full`, mais `iroha ledger parameter list all` lit les mêmes paramètres sur la chaîne.

## Plages de performances {#performance-bands}

Utilisez ces niveaux pour une exécution observée à un débit cible de `Y` TPS et avec un budget de latence de `L` millisecondes. Exécutez la charge de travail assez longtemps pour inclure la montée en régime, le régime stable et au moins une période de pointe attendue.

| Niveau | Conditions | Signification |
| --- | --- | --- |
| Élevé | Le débit accepté est supérieur ou égal à `Y`, la latence de finalisation au p95 est inférieure à `0.8 * L`, les files d’attente restent sous 10 % de leur capacité et les compteurs de changements de vue et de récupération sont stables | Le déploiement dispose d’une marge pour la charge demandée |
| Moyen | Le débit accepté est proche de `Y`, la latence de finalisation au p95 est inférieure à `L`, les files d’attente sont stables sous 50 % de leur capacité et les changements de vue sont rares | Le déploiement fonctionne, mais tolère peu les pics |
| Faible | Le débit accepté est inférieur à `Y`, la latence de finalisation au p95 dépasse `L`, les files d’attente croissent pendant l’exécution ou les compteurs de changements de vue et de contre-pression augmentent sans cesse | La charge demandée dépasse au moins un goulot d’étranglement |

La règle essentielle est le sens d’évolution de la file d’attente. Si le TPS soumis est supérieur au TPS finalisé et que la file continue de croître, le déploiement est surchargé, même si de courts échantillons paraissent sains.

## Nombre de nœuds et quorum {#node-count-and-quorum}

Un plus grand nombre de validateurs améliore la tolérance aux pannes, mais augmente les coûts de coordination, de signature et de diffusion sur le réseau. Le protocole Sumeragi de la première version exige :

- un comité votant d’exactement `n = 3f + 1` membres
- `4 <= n <= 31` ; les tailles valides sont donc 4, 7, 10, et ainsi de suite
- un quorum de Commit de `2f + 1`
- les pairs observateurs synchronisent les blocs, mais ne votent pas et ne proposent pas de blocs

| Validateurs | Pannes tolérées | Quorum de Commit | Remarque sur la capacité |
| --- | --- | --- | --- |
| 4 | 1 | 3 | Minimum courant pour tolérer une panne |
| 7 | 2 | 5 | Plus résilient, avec davantage de trafic de vote et de propagation |
| 10 | 3 | 7 | Coût de coordination plus élevé ; le réglage du réseau et des entrées compte davantage |
| 31 | 10 | 21 | Comité maximal de la première version ; mesurez avec soin le coût de coordination et de signature |

La génération de la genèse et la validation au démarrage rejettent les tailles de comité non conformes ; n’évaluez pas une topologie que cette version ne peut pas admettre.

Lorsque vous évaluez « X nœuds », distinguez les validateurs votants des observateurs. Ajouter des observateurs coûte généralement moins qu’ajouter des validateurs, mais les observateurs consomment tout de même des ressources pour la propagation et la synchronisation des blocs, ainsi que du disque et de la bande passante.

## Facteurs qui influencent les performances {#factors-that-influence-performance}

### Forme de la charge de travail {#workload-shape}

Un même TPS peut coûter peu ou beaucoup selon ce que fait chaque transaction. Consignez :

- le nombre d’instructions par transaction
- le nombre de signatures et les algorithmes de signature
- la taille des transactions en octets et la taille de la charge utile décompressée
- le rapport entre lectures et écritures
- la taille des métadonnées et les opérations sur les actifs
- le coût d’exécution des contrats intelligents, des déclencheurs et de l’IVM
- la charge de requêtes exécutée sur les mêmes pairs

De petites transactions de transfert ne sont pas représentatives des charges riches en contrats ou en métadonnées.

### Cadence du consensus {#consensus-cadence}

L’instantané des paramètres Sumeragi effectifs contient la cadence de bloc signée et immuable ainsi que la limite de dérive d’horloge :

- `block_cadence_ms`
- `max_clock_drift_ms`

Examinez-les avec :

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

`block_cadence_ms` est fixé par la genèse signée et ne peut pas changer ; ce n’est pas un réglage modifiable à chaud. Ne comparez des réseaux dont les données de genèse signées diffèrent que comme des scénarios de benchmark distincts. Dès qu’apparaissent des changements de vue, des récupérations de charges utiles manquantes ou une contre-pression, une cadence plus courte rend en général la surcharge plus visible au lieu d’augmenter le débit soutenable.

### Limites des blocs candidats et du trafic entrant {#candidate-and-ingress-bounds}

La taille d’un bloc est un paramètre sur la chaîne ; tous les validateurs appliquent donc les mêmes limites : le nombre maximal de transactions (`max_transactions` dans les paramètres de bloc) et la charge utile maximale (`max_block_bytes` dans les paramètres Sumeragi).

Les réglages temporels personnalisés sont propres à chaque nœud. Ne les définissez pas, sauf si une mesure révèle un problème. Chacun prend une valeur par défaut adaptée au nombre de validateurs :

| Paramètre du nœud | Ce qu’il contrôle |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | Attente avant qu’un nœud renonce à un leader (2000 ms, ou 3000 ms à partir de 10 validateurs) |
| `sumeragi.view_timeout_max_ms` | Attente la plus longue après des échecs répétés (30000 ms) |
| `sumeragi.build_timeout_ms` | Temps dont dispose un leader pour construire un bloc |
| `sumeragi.rebroadcast_interval_ms` | Fréquence à laquelle un nœud renvoie son état de consensus |
| `sumeragi.fetch_retry_ms` | Délai avant de demander à un autre pair un corps de bloc manquant |
| `sumeragi.sync_batch`, `sumeragi.sync_retry_ms` | Taille et délai de nouvelle tentative des requêtes de rattrapage |
| `sumeragi.max_observers` | Nombre d’observateurs qu’un nœud suit (64) |

Le nœud vérifie la cohérence de ces valeurs au démarrage et refuse une combinaison qui pourrait bloquer la progression. Comparez l’instantané de diagnostic avec la mémoire du processus et les métriques Sumeragi ci-dessous avant de modifier les valeurs, une seule à la fois :

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### Conditions du réseau {#network-conditions}

Les performances du consensus sont sensibles :

- au RTT entre les validateurs
- à la gigue et à la perte de paquets
- la bande passante pour les charges utiles des blocs. Le leader découpe chaque charge utile en morceaux protégés par un code d’effacement (Reed-Solomon, RS16) ; les validateurs envoient donc plus d’octets que le bloc n’en contient
- aux liaisons asymétriques entre régions
- au comportement du NAT, des pare-feu ou des relais, lorsqu’il retarde la connexion entre pairs

Pour la planification, fixez un budget de latence assez élevé pour couvrir plusieurs allers-retours entre validateurs, plus le temps d’exécution et d’écriture sur disque. Si le RTT du réseau au p95 est déjà proche de la latence de finalisation souhaitée au p95, l’objectif n’est pas réaliste.

### Files d’attente et limites d’admission {#queues-and-admission-limits}

Les réglages d’admission et de file d’attente déterminent la pression de pointe qu’un pair peut absorber :

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- les limites de transaction de la genèse, comme le nombre maximal de signatures, d’instructions, d’octets et d’octets décompressés
- les plafonds des files d’attente P2P, comme `network.p2p_queue_cap_high` et `network.p2p_queue_cap_low`

Une grande capacité de file d’attente peut masquer une surcharge pendant un certain temps, mais elle n’augmente pas le débit soutenable. Une file stable est saine ; une file qui croît est un arriéré.

### Matériel et stockage {#hardware-and-storage}

Mesurez chaque validateur, pas seulement le leader :

- la saturation du CPU pendant la validation, la vérification des signatures et l’exécution
- la pression mémoire due aux files d’attente, aux instantanés et aux tampons de récupération des charges utiles
- la latence d’écriture sur disque pour le stockage des blocs et les instantanés
- la saturation du réseau en émission et en réception
- les réglages facultatifs d’accélération matérielle, lorsque la charge de travail les utilise

Le validateur votant le plus lent peut déterminer la latence de queue du réseau.

## Signaux Prometheus {#prometheus-signals}

Les noms des métriques proviennent du [catalogue de télémétrie](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv) versionné dans le dépôt. La disponibilité des séries et l’échantillonnage dépendent tout de même des fonctionnalités de compilation et de `telemetry_profile` ; examinez donc `/metrics` sur le nœud cible avant de construire un tableau de bord.

Les séries Sumeragi portent un label `lane`. Sa valeur est `global` pour la chaîne principale, ou le numéro d’une voie.

Les signaux courants comprennent :

| Signal | Exemples Prometheus | Points à surveiller |
| --- | --- | --- |
| Débit accepté | `sum(rate(txs{type="accepted"}[5m]))` | Doit atteindre ou dépasser le TPS cible en régime stable |
| Rejets | `sum(rate(txs{type="rejected"}[5m]))` | Doivent s’expliquer par le plan de test |
| Latence de finalisation | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | Comparer p95/p99 au budget de latence |
| Latence d’application | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | Temps entre la finalisation et le stockage durable ; des disques lents l’augmentent |
| Progression | `sumeragi_committed_height`, `sumeragi_applied_height` | Les deux doivent augmenter ensemble sous charge |
| Profondeur de la file d’attente | `queue_size`, `sumeragi_tx_queue_depth` | Doit rester bornée pendant la charge de pointe |
| Saturation de la file d’attente | `sumeragi_tx_queue_saturated` | Des valeurs durablement non nulles signifient une surcharge |
| Changements de vue | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Des valeurs en hausse signalent un problème de réglage temporel, de topologie, de charge utile ou de réseau |
| Messages abandonnés | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`, `p2p_dropped_posts`, `p2p_dropped_broadcasts` | Les abandons sous charge expliquent en général les pics de latence |
| Rattrapage et corps manquants | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | Un taux constant signifie qu’il manque sans cesse au nœud des blocs (`sync`) ou des corps de bloc (`body`) |
| Consensus arrêté | `sumeragi_halted` | Toute valeur égale à 1 exige l’intervention d’un opérateur ; le label `reason` en donne la raison |
| Signature | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Indique si ce nœud vote. Un validateur dont la clé n’est pas ancrée ne signe pas |

Sur les nœuds compilés à partir de [`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3), la jauge `torii_websocket_connections_active` compte les connexions WebSocket depuis la réussite du changement de protocole jusqu’à la déconnexion. Sélectionnez `stream="blocks"` pour `/v1/blocks/stream` et `stream="events"` pour `/v1/events/ws`. La révision `ccca3ef0fa` qui sert de référence à ce guide ne fournit pas cette jauge.

Lorsqu’une valeur n’existe que dans `/v1/sumeragi/status`, comme le leader actuel, enregistrez l’instantané JSON dans les mêmes artefacts d’exécution que la collecte Prometheus.

L’arborescence des sources comprend, pour ces séries, un tableau de bord Grafana, [`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json), et des alertes Prometheus, [`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml). Les alertes couvrent l’arrêt du consensus, le blocage des finalisations, un nœud en attente d’appliquer un bloc et une clé non ancrée.

Pour un aperçu rapide sans Prometheus, `iroha_monitor` affiche dans le terminal une vue d’un ou de plusieurs nœuds :

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## Méthode d’estimation {#estimation-workflow}

1. Définissez le scénario :
   - nombre de validateurs et d’observateurs
   - mode de consensus
   - TPS cible
   - budgets de latence de finalisation au p95 et au p99
   - répartition des types de transaction
   - RTT, gigue et bande passante attendus du réseau
2. Consignez la configuration effective :

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. Exécutez la charge de travail au TPS cible.
4. Relevez le statut et les métriques au début, au milieu et à la fin de l’exécution.
5. Classez l’exécution à l’aide du tableau des niveaux de performance.
6. Si le niveau est Moyen ou Faible, modifiez un seul facteur à la fois et recommencez.

## Modèle de rapport de test de performances {#benchmark-report-template}

Ne publiez des chiffres de performance qu’avec assez de contexte pour pouvoir les reproduire :

- commit, version et options de compilation d’Iroha
- nombres de validateurs et d’observateurs
- mode de consensus et cadence de bloc signée
- comité exact de `3f + 1` membres, quorum et liste des observateurs
- limites de bloc sur la chaîne, réglages temporels `sumeragi` personnalisés et bornes de `network` et `queue`
- profil de télémétrie
- détails du matériel, du stockage et de l’OS
- hypothèses de RTT, de gigue, de perte et de bande passante du réseau
- répartition des types de transaction et tailles des charges utiles
- TPS proposé et durée de l’exécution
- TPS accepté et rejeté
- latence de finalisation aux p50/p95/p99
- profondeur et saturation des files d’attente
- changements de vue, messages abandonnés et requêtes de rattrapage
- utilisation du CPU, de la mémoire, du disque et du réseau par validateur

Sans ces détails, un chiffre de TPS doit être considéré comme anecdotique.

## Pages connexes {#related-pages}

- [Tests de chaos avec Izanami](./chaos-testing.md)
- [Points de terminaison Torii](../../reference/torii-endpoints.md)
- [Exploiter Iroha 3 avec la CLI](../../get-started/operate-iroha-via-cli.md)
- [Référence de la configuration des pairs](../../reference/peer-config/params.md)
