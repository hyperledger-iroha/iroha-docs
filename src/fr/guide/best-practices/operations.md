---
translation_locale: fr
translation_source: /guide/best-practices/operations.md
translation_source_hash: 08b7cd72ef330f75260c2d29121e61be5cdcf44bd0121ef4f629bab2677c04ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex+reviewed-first-release-source-amendment
---

# Exploitation {#operations}

Être prêt pour l’exploitation signifie que le réseau peut être observé, modifié, sauvegardé et récupéré sans dépendre d’un accès improvisé aux hôtes des validateurs.

## Observabilité {#observability}

- Choisissez délibérément le profil de télémétrie. Le profil par défaut, `operator`, sert `/status`, ainsi que les routes de statut Sumeragi pour les requêtes signées par une clé d’opérateur. Utilisez `extended` lorsque `/metrics` est nécessaire, et `full` pendant les campagnes de test qui ont aussi besoin des routes de développement.
- Affichez dans des tableaux de bord le débit accepté, le débit rejeté, la latence de finalisation, la profondeur et la saturation des files d’attente, les changements de vue, les messages de consensus abandonnés et la pression sur le stockage.
- Gardez les instantanés de statut, les collectes de métriques, les journaux et la configuration du déploiement dans le même jeu d’artefacts d’incident ou de test de performance.
- Déclenchez des alertes en cas de croissance soutenue de la file d’attente, de pics de rejets inattendus, de hauteur de bloc bloquée, de changements de vue à répétition et de changements d’état des pairs.

Voir [Performances et métriques](/fr/guide/advanced/metrics.md).

## Procédures d’exploitation {#runbooks}

- Rédigez des runbooks pour le redémarrage des pairs du réseau, la dégradation Torii, la compromission de clé, les erreurs de permission, l'épuisement du sponsor de frais, les files d'attente bloquées et les symptômes de partition du réseau.
- Indiquez les vérifications exactes en lecture seule à effectuer avant les opérations d’écriture, surtout pour l’enregistrement de pairs, l’octroi de permissions et les changements de paramètres.
- Gardez les contacts d’urgence et les règles d’escalade hors du dépôt de documentation s’ils contiennent des données opérationnelles privées.
- Révisez les procédures d’exploitation après chaque incident, répétition ou mise à niveau majeure.

Voir [Sécurité opérationnelle](/fr/guide/security/operational-security.md).

Comparez plusieurs relevés sur différents nœuds. Les exemples utilisent un réseau local.

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

### Consensus arrêté {#stalled-consensus}

`blocks` est la hauteur du registre, `peers` compte les pairs connectés et `queue_size` compte les transactions en attente. Les validateurs ne créent pas de blocs vides ; il est donc normal que la hauteur ne change pas sur un réseau inactif.

Si la file contient des transactions et que la hauteur stagne partout, vérifiez le quorum et rétablissez la connectivité. Alertez l’équipe d’astreinte si les validations ne reprennent pas.

::: details Vérifications rapides · Sumeragi

Commencez par l’instantané public du nœud et la collecte Prometheus, puis utilisez la CLI pour obtenir l’état du consensus, réservé aux opérateurs authentifiés. La clé d’opérateur doit être autorisée par le nœud cible et n’est chargée qu’à l’exécution. Son chemin doit être absolu, et seul son propriétaire peut avoir le droit de lire le fichier. Un réseau local créé avec `kagami localnet generate` en contient une prête à l’emploi :

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -fsS -H 'Accept: application/json' "$TORII/status" | jq .
curl -fsS "$TORII/metrics" | grep -E '^sumeragi_(halted|committed_height|applied_height)'

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

:::

| Signal | Exemples Prometheus | Points à surveiller |
| --- | --- | --- |
| Progression | `sumeragi_committed_height`, `sumeragi_applied_height` | Les deux doivent augmenter ensemble sous charge |
| Changements de vue | `view_changes`, `rate(sumeragi_view_changes_total[5m])`, `rate(sumeragi_timeout_votes_total[5m])` | Des valeurs en hausse signalent un problème de réglage temporel, de topologie, de charge utile ou de réseau |
| Consensus arrêté | `sumeragi_halted` | Toute valeur égale à 1 exige l’intervention d’un opérateur ; le label `reason` en donne la raison |

[Nombre de nœuds et quorum](/fr/guide/advanced/metrics.md#node-count-and-quorum) · [Ce qu’il faut mesurer](/fr/guide/advanced/metrics.md#what-to-measure)

### Torii est lent ou indisponible {#torii-degraded}

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

`/readyz` renvoie `Ready` lorsque l’admission au consensus est disponible. Il renvoie `503` lorsque le pilote de consensus est absent ou arrêté, lorsque le nœud s’exécute en mode d’urgence Fast ou lorsqu’un pont ISO 20022 activé ne peut pas conserver ses enregistrements d’audit. Utilisez `/readyz` pour ouvrir ou fermer l’accès au trafic et `/livez` pour décider des redémarrages.

**Vérifier**

Écartez les nœuds qui ne sont pas prêts. Si seules les lectures externes échouent, vérifiez le proxy. Rétablissez le trafic après une réponse `Ready` et une lecture réussie.

### Saturation de la file d’attente {#queue-saturation}

La règle essentielle est le sens d’évolution de la file d’attente. Si le TPS soumis est supérieur au TPS finalisé et que la file continue de croître, le déploiement est surchargé, même si de courts échantillons paraissent sains.

::: details Vérifications rapides · /metrics

```bash
curl -fsS --max-time 10 http://127.0.0.1:8080/metrics | grep -E '^(queue_size|sumeragi_tx_queue_(depth|saturated))'
```

| Profil | `/status` | Statut, voies et diagnostics signés | `/metrics` | Paramètres de consensus signés |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | non | non | non | non |
| `operator` (par défaut) | oui | oui | non | non |
| `extended` | oui | oui | oui | non |
| `developer` | oui | oui | non | oui |
| `full` | oui | oui | oui | oui |

:::

| Signal | Exemples Prometheus | Points à surveiller |
| --- | --- | --- |
| Profondeur de la file d’attente | `queue_size`, `sumeragi_tx_queue_depth` | Doit rester bornée pendant la charge de pointe |
| Saturation de la file d’attente | `sumeragi_tx_queue_saturated` | Des valeurs durablement non nulles signifient une surcharge |

**Vérifier**

Ralentissez les envois et les nouvelles tentatives. Reprenez progressivement quand la file se vide, que la saturation disparaît et que les blocs progressent.

### Rétablir un validateur {#validator-recovery}

Si le stockage est intact, corrigez les erreurs de configuration et redémarrez normalement. En cas de perte de données, suivez la procédure de restauration ci-dessous.

```bash
iroha3d --config node/config.toml --check-config
```

Valide la configuration résolue et les éléments de genèse disponibles, puis se termine sans ouvrir de socket réseau. Le démon affiche `Ready` lorsque la configuration et la genèse sont valides, ou `Pending` lorsque la configuration est valide mais que le bloc de genèse n’est pas disponible localement. Comme lors d’un démarrage réel, une identité de transport SoraNet ou de streaming manquante est d’abord créée.

::: warning `--sumeragi-assert-fresh-key`
N’utilisez jamais cette option pour un validateur qui a perdu ses données. Un tel validateur ne signe rien tant que les pairs en service n’ont pas de nouveau enregistré sa clé. Dans un ensemble généré par `kagami localnet generate`, créez le fichier vide `nodes/peerN/state/sumeragi-reanchor` pour démarrer une fois le validateur de cette façon.
:::

**Vérifier**

Avant d’intervenir sur un autre validateur, vérifiez que le nœud a rattrapé ses pairs et recommencé à voter.

| Signal | Exemples Prometheus | Points à surveiller |
| --- | --- | --- |
| Progression | `sumeragi_committed_height`, `sumeragi_applied_height` | Les deux doivent augmenter ensemble sous charge |
| Signature | `sumeragi_signer_present`, `sumeragi_abstaining`, `sumeragi_unanchored` | Indique si ce nœud vote. Un validateur dont la clé n’est pas ancrée ne signe pas |

### Restaurer une sauvegarde {#restore-backup}

Arrêtez le validateur d’origine. Vérifiez la copie restaurée hors ligne. Si l’un des contrôles échoue, laissez le validateur à l’arrêt et alertez l’équipe d’astreinte.

Validez les restaurations sur des hôtes hors production. Le nœud étant arrêté, exécutez `iroha3d --config <file> --check-storage` pour confirmer que les blocs sont lisibles, et `--check-replay` pour les exécuter de nouveau et comparer les résultats à ceux qui ont été certifiés.

```bash
iroha3d --config node/config.toml --check-storage && \
  iroha3d --config node/config.toml --check-replay
```

Après avoir restauré ou cloné les données d’un validateur, démarrez-le une fois avec `--sumeragi-storage-restored`. Restaurez au plus `f` validateurs à la fois.

**Vérifier**

Avant d’intervenir sur un autre validateur, vérifiez que le nœud a rattrapé ses pairs et recommencé à voter.

[`--sumeragi-storage-restored`](/fr/reference/iroha3d-cli.md#arg-sumeragi-storage-restored)

## Sauvegardes et récupération {#backups-and-recovery}

- Sauvegardez le stockage des pairs selon le point de récupération exigé par le déploiement. Arrêtez d’abord le nœud, afin que la copie soit cohérente.
- Excluez `<data_dir>/state/kura-sumeragi-records` de toutes les sauvegardes et images disque. Ce sont les enregistrements de sûreté de signature du validateur, et une ancienne copie ne peut pas l’empêcher de voter deux fois.
- Assurez-vous que la genèse signée, les métadonnées de version, la configuration des pairs et les registres de garde des clés restent récupérables même si l’hôte d’un validateur est indisponible.
- Documentez si une procédure de récupération se synchronise depuis d’autres pairs, restaure une sauvegarde ou remplace un pair défaillant par une nouvelle identité.
- Ne testez jamais pour la première fois les procédures de restauration pendant un incident de production.

[Restaurer une sauvegarde](#restore-backup)

## Gestion des changements {#change-management}

- Considérez les changements de configuration sur la chaîne comme des transactions qui exigent une revue, des lectures préalables, une autorisation et une vérification après le changement.
- Pour changer les paramètres d’un nœud, modifiez son fichier, vérifiez-le avec `--check-config`, puis redémarrez le nœud. Aucune interface distante ne permet de les changer.
- Redémarrez un validateur à la fois, et attendez qu’il ait rattrapé son retard avant de redémarrer le suivant.
- Déployez progressivement les mises à niveau des binaires des pairs, avec un plan de compatibilité et un point de décision pour le retour en arrière.
- Avant d’installer une version du logiciel d’un pair, vérifiez qu’elle implémente la sélection d’exécution authentifiée du réseau et l’historique situé au-dessus de son point de contrôle de démarrage. Toute modification des définitions du protocole exige une transition de sélection qualifiée et régie par la gouvernance ; après activation, la reprise utilise une transition corrective plutôt qu’un retour à un binaire incompatible.
- Évitez de modifier la topologie des pairs, les paramètres de consensus et la charge applicative dans la même fenêtre de maintenance, sauf si le plan de migration l’exige.
- Consignez les hashs des transactions et les hauteurs de bloc des changements opérationnels.

Voir [Rechargement à chaud](/fr/guide/advanced/hot-reload.md) et [Matrice de compatibilité](/fr/reference/compatibility-matrix.md).

## Revues de capacité {#capacity-reviews}

- Refaites les tests de charge lorsque le nombre de validateurs, le matériel, l’emplacement dans le réseau, la composition de la charge de travail ou les paramètres du consensus changent.
- Mesurez la montée en charge, le régime permanent et la charge de pointe attendue plutôt que de vous fier à un court échantillon de débit dans le meilleur des cas.
- Comparez le débit accepté au débit finalisé et à la profondeur de la file d’attente. Si le TPS soumis dépasse le TPS finalisé et que les files d’attente s’allongent, le réseau a dépassé la charge qu’il peut soutenir.
