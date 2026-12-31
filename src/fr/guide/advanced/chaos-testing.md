---
translation_locale: fr
translation_source: /guide/advanced/chaos-testing.md
translation_source_hash: 456f768fa98afb0c0ac8d40089c9a7bcf7297f8b1b9870de2fc4f570edac89fd
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Tests de chaos avec Izanami {#chaos-testing-with-izanami}

Izanami est un outil de test de chaos fourni dans l’espace de travail Iroha en amont. Il démarre un cluster Iroha local et jetable, soumet une charge de travail configurable et injecte des pannes dans les pairs sélectionnés. Les opérateurs peuvent ainsi vérifier si le réseau continue de progresser en présence de défaillances contrôlées.

Utilisez Izanami pour les contrôles de résilience avant la production, la reproduction de régressions et le réglage du consensus. Ne le dirigez pas vers un réseau de production : l’outil est conçu pour posséder les pairs qu’il démarre, ce qui comprend leur redémarrage, l’effacement de leur stockage, des partitions temporaires entre pairs de confiance et une pression locale sur le CPU ou le disque.

## Prérequis {#prerequisites}

Exécutez Izanami depuis le [dépôt des sources d’Iroha](https://github.com/hyperledger-iroha/iroha), et non depuis ce dépôt de documentation :

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

Le binaire doit être explicitement autorisé à créer et à manipuler des pairs en réseau. Passez `--allow-net` à chaque exécution sans TUI, ou activez `allow_net` dans la TUI.

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

Pour configurer l’exécution de façon interactive :

```bash
cargo run -p izanami -- --tui --allow-net
```

Izanami enregistre les paramètres de chaque exécution dans le répertoire de configuration de l’utilisateur. La TUI démarre avec les paramètres enregistrés, et les options que vous passez les remplacent. Les exécutions sans `--tui` n’utilisent que les options et leurs valeurs par défaut. Vérifiez les paramètres affichés avant de lancer une exécution.

## Exécution de référence {#baseline-run}

Commencez par une exécution de référence reproductible avant d’ajouter des pannes graves :

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --target-blocks 100 \
  --progress-interval 15s \
  --progress-timeout 120s \
  --latency-p95-threshold 2s \
  --tps 15 \
  --max-inflight 32 \
  --submitters 1 \
  --seed 42
```

`--peers` doit correspondre à un groupe de validateurs valide de `3f + 1` pairs : 4, 7, 10, et ainsi de suite jusqu’à 31. `--faulty` ne peut pas dépasser `f` ; une exécution à quatre pairs admet donc un seul pair défaillant.

Cette exécution ne réussit que si le cluster atteint la hauteur de bloc demandée, continue de progresser dans le délai imparti et reste sous le seuil facultatif d’intervalle entre blocs au p95.

Consignez avec les journaux la commande, la graine, le commit d’Iroha, le nombre de pairs, le nombre de pairs défaillants, le profil de charge, le TPS cible et le seuil de latence. Sans ces valeurs, un autre opérateur ne peut pas reproduire le même enchaînement de pannes.

## Profils de charge de travail {#workload-profiles}

Izanami propose deux profils de charge :

| Profil | À utiliser pour | Remarques |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | Les longs tests d’endurance et les contrôles de performance reproductibles | Privilégie les recettes dont l’exécution est sûre |
| `chaos` | La couverture des chemins d’échec | Comprend des recettes volontairement non valides |

Utilisez d’abord le profil stable :

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

Passez au profil chaos lorsque vous comprenez déjà l’exécution de référence :

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

Les recettes de déploiement de contrats sont désactivées dans les exécutions stables, sauf autorisation explicite :

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

Utilisez `--nexus` lorsque l’exécution doit employer les valeurs par défaut SORA Nexus intégrées à l’espace de travail en amont. Ces valeurs par défaut sélectionnent aussi le consensus NPoS.

Passez `--diagnostic-dir <DIR>` pour conserver une copie des diagnostics des pairs. Izanami supprime le cluster à la fin de l’exécution.

## Contrôle des pannes {#fault-controls}

Lorsque `--faulty` est supérieur à zéro, au moins un scénario de panne doit être activé. Les options de panne sont activées par défaut, et les options booléennes peuvent être désactivées avec `=false`. Izanami attend entre 5 et 20 secondes entre deux pannes ; modifiez cet intervalle avec `--fault-interval-min` et `--fault-interval-max`.

| Panne | Option CLI | Ce qu’elle éprouve |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| Arrêt brutal et redémarrage | `--fault-enable-crash-restart` | Perte et récupération d’un processus de pair |
| Effacement du stockage et redémarrage | `--fault-enable-wipe-storage` | Récupération après la perte de l’état local |
| Envoi massif de transactions non valides | `--fault-enable-spam-invalid-transactions` | Chemins d’admission et de rejet |
| Latence réseau | `--fault-enable-network-latency` | Gossip lent entre les pairs |
| Partition du réseau | `--fault-enable-network-partition` | Isolement temporaire de pairs de confiance |
| Charge CPU | `--fault-enable-cpu-stress` | Pression locale sur la validation et l’ordonnancement |
| Saturation du disque | `--fault-enable-disk-saturation` | Pression sur le stockage local |

Pour une exécution limitée à une partition du réseau :

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --fault-window-start 60s \
  --fault-window-end 180s \
  --tps 15 \
  --submitters 1 \
  --max-inflight 32 \
  --fault-enable-crash-restart=false \
  --fault-enable-wipe-storage=false \
  --fault-enable-spam-invalid-transactions=false \
  --fault-enable-network-latency=false \
  --fault-enable-network-partition=true \
  --fault-enable-cpu-stress=false \
  --fault-enable-disk-saturation=false \
  --seed 42
```

Utilisez `--fault-window-start` et `--fault-window-end` pour conserver une période contrôlée de régime stable avant et après la panne injectée. Vous distinguez ainsi plus facilement le bruit du démarrage de l’effet de la panne.

## Types de scénarios {#scenario-shapes}

Le [catalogue de scénarios Izanami](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md) en amont associe les formes courantes de défaillance de communication dans une blockchain à des profils de la CLI. Vous pouvez les modéliser avec les mêmes options :

| Scénario | Forme type |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Charge ciblée | `--faulty 0`, `--tps` élevé, un seul émetteur, `--max-inflight` élevé |
| Défaillance transitoire | Activer l’arrêt brutal avec redémarrage uniquement dans une fenêtre de panne bornée |
| Arrêt et récupération | Utiliser la plus grande valeur de `--faulty` que permet le nombre de pairs, avec arrêt brutal et redémarrage |
| Isolement du leader | Utiliser exactement un pair défaillant, avec la seule panne de partition du réseau ; Izanami suit la télémétrie du leader Sumeragi |

Izanami ne peut pas supprimer de paquets réseau ; il ne reproduit donc pas les scénarios de perte de paquets.

Pour exécuter l’ensemble complet, utilisez le script de matrice de l’arborescence des sources :

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

Changez une seule variable à la fois. Si vous modifiez le nombre de pairs, le profil de charge, la fenêtre de panne et le TPS dans la même exécution, le résultat est difficile à interpréter.

## Éléments à surveiller {#what-to-watch}

Pendant l’exécution, surveillez les mêmes signaux que pour la validation des performances :

- progression de la hauteur de bloc sur tous les pairs en cours d’exécution
- transactions soumises, acceptées, rejetées et expirées
- profondeur et saturation des files d’attente, et contre-pression des points de terminaison
- changements de vue et votes d’expiration
- requêtes de blocs et de corps de bloc manquants
- saturation du CPU, de la mémoire, du disque et du réseau sur l’hôte qui exécute les pairs

La dernière ligne de journal `izanami::summary` indique le résultat de l’exécution. Pour voir davantage l’activité propre à Izanami, augmentez le niveau de journalisation avec `--log-filter` ou `RUST_LOG` :

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

Comparez les intervalles entre blocs au p95 avec `sumeragi_commit_latency_ms`, les compteurs de changements de vue et la pression sur les files d’attente avant de modifier les paramètres temporels. Voir [Performances et métriques](./metrics.md#prometheus-signals).

## Interpréter les résultats {#interpreting-results}

Considérez une exécution comme saine lorsque tous les pairs sélectionnés continuent de finaliser des blocs, que l’arriéré ne croît pas sans limite et que les pannes cessent de provoquer de nouvelles récupérations après la fin de la fenêtre configurée.

Considérez une exécution comme un échec lorsque :

- la progression des blocs s’arrête plus longtemps que `--progress-timeout`
- les hauteurs des pairs divergent et ne convergent pas de nouveau
- la latence au p95 dépasse `--latency-p95-threshold`
- les files d’attente croissent jusqu’à la fin de l’exécution après la fermeture d’une fenêtre de panne
- la charge de travail sélectionnée n’explique pas les transactions rejetées ou expirées
- la récupération après un redémarrage de pair, un effacement du stockage ou une partition exige un nettoyage manuel

Après un échec, relancez avec la même graine et un type de panne en moins. La charge de travail et le calendrier restent ainsi reproductibles, tandis que la cause possible de l’échec se précise.

## Pages connexes {#related-pages}

- [Performances et métriques](./metrics.md)
- [Exécuter Iroha directement sur la machine hôte](./running-iroha-on-bare-metal.md)
- [Points de terminaison Torii](../../reference/torii-endpoints.md)
