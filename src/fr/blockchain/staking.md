---
translation_locale: fr
translation_source: /blockchain/staking.md
translation_source_hash: 1af15a2641407c2bcb69633027fa7d7aa688fa6563a3f32e61393dbd319822a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Validateurs et staking {#validators-and-staking}

Les validateurs sont les pairs qui proposent, vérifient et finalisent les blocs. Sur un réseau à preuve d’enjeu par nomination (NPoS), des comptes deviennent éligibles à l’exploitation d’un validateur en verrouillant des XOR. D’autres comptes peuvent soutenir un validateur en lui déléguant leurs propres XOR. Cette page explique comment devenir validateur, comment fonctionnent les élections et les récompenses, comment effectuer un retrait et ce qui se passe lorsqu’un validateur enfreint les règles.

Cette page concerne les réseaux dont la genèse signée sélectionne le consensus NPoS, comme SORA Nexus. Sur un réseau à permissions, les administrateurs choisissent les validateurs et personne n’engage de mise. Voir [Gouverner un réseau à permissions](/fr/blockchain/governance.md#governing-a-permissioned-network) et [Gestion des pairs](/fr/guide/configure/peer-management.md).

::: warning État de cette version

L’enregistrement, le staking, les élections, les récompenses financées et les pénalités sont mis en œuvre. La rotation des validateurs entre époques n’est pas encore qualifiée pour les réseaux de production.

:::

## Terminologie {#terms}

| Terme | Signification |
| --- | --- |
| Compte validateur | Le compte qui possède l’enregistrement d’un validateur et sa mise propre |
| Identité de pair | La clé de consensus du nœud qui vote pour ce validateur |
| Mise propre | Les XOR que le compte validateur engage pour lui-même |
| Nomination | Les XOR qu’un autre compte délègue à un validateur |
| Époque | Un nombre fixe de blocs entre deux élections, 3 600 par défaut |
| Comité | Les validateurs qui votent pendant une époque |
| Séquestre | Le compte du registre qui détient les XOR engagés |
| Voie | Une voie d’exécution. La voie `0` est la voie globale qui élit le comité principal |

Toutes les mises utilisent l’actif XOR que la genèse a fixé pour le réseau. Les montants peuvent avoir jusqu’à neuf décimales.

## Fonctionnement des élections {#how-elections-work}

<EpochTimeline>

1. Le comité actuel vote pendant l’époque `E`.
2. Le dernier bloc de l’époque `E` fige la liste des candidats et sélectionne le comité suivant.
3. Pendant l’époque `E + 1`, les validateurs sélectionnés préparent leurs clés.
4. S’ils sont tous prêts, ils votent dès le début de l’époque `E + 2`. Sinon, le comité actuel reste en place.

</EpochTimeline>

Une élection s’étend sur deux époques afin que les nouveaux validateurs puissent préparer leurs clés avant de voter. Pour une élection à la fin de l’époque `E` :

1. **Figer la liste des candidats.** Au dernier bloc de l’époque `E`, le registre lit les validateurs enregistrés dans l’état qui précède ce bloc.
2. **Filtrer.** Un candidat reste dans le pool si son enregistrement couvre toute l’époque cible, si sa clé et sa preuve de possession sont valides et si sa mise propre atteint `min_self_bond`.
3. **Classer.** Le registre attribue à chaque candidat restant un rang calculé à partir d’un hash du réseau, de l’époque, d’une graine aléatoire et de l’identité de pair. La graine provient de la balise aléatoire à seuil du réseau.
4. **Sélectionner.** Les candidats les mieux classés forment le comité suivant, dans la limite de `max_validators`. La taille du comité est toujours de `3f + 1` : 4, 7, 10 et ainsi de suite, jusqu’à 31.
5. **Préparer.** Pendant l’époque `E + 1`, les validateurs sélectionnés créent leurs clés partagées de balise et prouvent qu’ils les détiennent.
6. **Activer ou conserver.** À la fin de l’époque `E + 1`, le comité actuel certifie le résultat. Si tous les validateurs sélectionnés sont prêts, le nouveau comité vote pendant l’époque `E + 2`. S’il en manque un, le comité actuel reste en place.

La mise rend un validateur éligible. Elle ne procure ni votes supplémentaires ni meilleures chances : chaque candidat éligible a la même probabilité d’être choisi, et chaque membre du comité dispose d’une voix.

Supposons par exemple que 12 candidats soient éligibles et que `max_validators` soit égal à 31. Le registre en sélectionne 10, car 10 est la plus grande taille `3f + 1` que 12 candidats peuvent remplir.

Un validateur qui n’a pas fourni sa preuve de préparation reçoit le statut `AwaitingReadiness`. Les nouvelles élections l’ignorent jusqu’à ce que son propriétaire renouvelle l’enregistrement avec `iroha app staking rebind`.

## Devenir validateur {#become-a-validator}

Il vous faut un nœud synchronisé, sa clé privée de consensus et un compte validateur qui détient assez de XOR pour la mise propre et les frais.

### 1. Préparer un plan {#_1-prepare-a-plan}

Chaque paiement de staking nécessite un plan monétaire : un petit fichier qui fixe exactement les comptes, le montant et la hauteur d’expiration. Vous le signez avec la transaction ; le registre rejette donc le paiement si l’un de ces éléments a changé. Écrivez votre demande dans un fichier :

```json
{
  "lane_id": 0,
  "valid_for_blocks": 600,
  "operation": {
    "kind": "Registration",
    "value": {
      "validator": "<validator-account-id>",
      "peer_id": "<peer-id>",
      "amount": "25000",
      "candidate": true
    }
  }
}
```

Demandez ensuite le plan à un nœud :

```bash
iroha --config validator.toml app staking prepare --request intent.json
```

La réponse contient le bloc observé, votre solde et le plan. Vérifiez-les, puis enregistrez l’objet `plan.value` sous le nom `candidate-plan.json`. Cette commande ne fait que lire le registre.

`valid_for_blocks` peut valoir au plus une époque. Les autres types d’opération sont `Bond`, `FinalizeUnbond` et `ClaimRewards`.

### 2. S’enregistrer {#_2-register}

```bash
iroha --config validator.toml --fee-payer authority \
  app staking register-candidate \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --peer-id "$PEER_ID" \
  --initial-stake 25000 \
  --network-id "$NETWORK_ID" \
  --activation-height "$ACTIVATION_HEIGHT" \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --peer-private-key-file /run/iroha/peer.key \
  --monetary-plan candidate-plan.json
```

La hauteur d’activation doit correspondre à celle du plan. Le fichier de clé doit être désigné par un chemin absolu et n’être lisible que par vous (mode `0600`). La commande signe l’enregistrement avec la clé du pair ; personne ne peut donc enregistrer votre pair sans votre consentement.

`--delegation-limit-xor` et `--operator-commission-bps` fixent vos conditions de délégation. La limite plafonne le total de toutes les nominations. La commission est votre part des récompenses avant le versement aux participants au staking, en centièmes de pour cent ; `500` correspond donc à 5 %. Ces conditions restent fixes pour toute la durée de l’enregistrement. Omettez les deux options pour n’accepter aucune nomination.

### 3. Se préparer pour le comité {#_3-prepare-for-the-committee}

Votre enregistrement commence à l’état `PendingActivation` et passe à `Active` à la hauteur d’activation. Lorsqu’une élection vous sélectionne, votre nœud doit participer à la cérémonie de clés pendant l’époque suivante. Suivez la progression avec :

```bash
iroha app nexus public-lane validators --lane 0 --summary
iroha app nexus public-lane committee-status --target-epoch <epoch>
```

Soumettez vos justificatifs et votre preuve de préparation avec `iroha app nexus public-lane committee-submit --file operation.json`. Pour un comité qui commence à la hauteur `H`, faites inclure vos justificatifs dans un bloc au plus tard à `H - 3` et votre preuve de préparation au plus tard à `H - 2`.

### Statuts des validateurs {#validator-statuses}

| Statut | Signification |
| --- | --- |
| `PendingActivation` | Enregistré, en attente de la hauteur d’activation |
| `Active` | Éligible à l’élection |
| `AwaitingReadiness` | N’a pas fourni une preuve de préparation et doit renouveler son enregistrement |
| `Exiting` | En cours de départ, en attente de l’heure de libération |
| `Exited` | L’heure de libération est passée et aucune obligation envers un comité ne subsiste |
| `Slashed` | Pénalisé et exclu des nouvelles élections |

## Déléguer à un validateur {#delegate-to-a-validator}

Lisez d’abord les conditions du validateur :

```bash
iroha app nexus public-lane validators --lane 0
```

Préparez un plan `Bond`, puis signez la nomination avec les conditions mêmes que le validateur a enregistrées :

```bash
iroha --config staker.toml --fee-payer authority app staking bond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --monetary-plan bond-plan.json
```

La signature des conditions prouve que vous les avez acceptées. Le registre rejette une nomination lorsque les conditions diffèrent, lorsqu’elle dépasserait la limite du validateur ou lorsque votre mise totale serait inférieure à `min_nomination_bond`.

Le validateur que vous soutenez peut être pénalisé, et votre mise peut alors perdre elle aussi de la valeur. Lisez [Pénalités](#penalties) avant de déléguer.

## Récompenses {#rewards}

Les validateurs sont rémunérés par les frais que paient les utilisateurs. Le protocole ne crée pas de nouveaux XOR pour les récompenses.

1. Selon la politique de frais de validation soumise à la gouvernance, le réseau facture les paiements effectués dans l’actif de paiement de cette politique.
2. Un contrat soumis à la gouvernance convertit en XOR les frais collectés.
3. Le registre place les XOR reçus dans un pool de récompenses protégé et les répartit selon le nombre de blocs que chaque validateur a servis au cours de chaque mois civil.
4. Pour chaque validateur, la commission est payée en premier. Le reste est partagé entre le validateur et ses nominateurs, en proportion de leur mise engagée.

Par exemple, un validateur gagne 100 XOR en un mois. Il détient 20 % de la mise engagée, et deux nominateurs en détiennent 30 % et 50 % :

| Commission | Validateur | Premier nominateur | Second nominateur |
| --- | --- | --- | --- |
| 0% | 20 XOR | 30 XOR | 50 XOR |
| 10% | 28 XOR | 27 XOR | 45 XOR |

Les récompenses s’accumulent automatiquement pour la mise que vous déteniez à ce moment-là. Une mise en cours de retrait cesse de rapporter dès le bloc où vous programmez le retrait.

Un réseau ne verse des récompenses qu’une fois que la gouvernance a promulgué une politique de frais de validation et une configuration des versements. Voir [Parlement SORA](/fr/blockchain/governance.md#sora-parliament).

### Réclamer des récompenses {#claim-rewards}

Consultez votre solde via Torii avec `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account-id>`. Le champ `claimable` prend la valeur true dès que le montant atteint le seuil de paiement de la politique. Les montants inférieurs vous restent réservés et continuent de s’accumuler.

Préparez un plan `ClaimRewards`, puis effectuez la réclamation :

```bash
iroha --config staker.toml --fee-payer authority app staking claim-rewards \
  --lane-id 0 \
  --claim-plan claim-plan.json
```

Seul le bénéficiaire peut signer une réclamation. Les réclamations n’ont pas d’échéance.

## Retirer une mise {#withdraw-stake}

Un retrait nécessite deux transactions, séparées par une période d’attente :

```bash
# Start the withdrawal.
iroha --config staker.toml --fee-payer authority app staking schedule-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --request-id "$WITHDRAWAL_HASH" \
  --release-at-ms "$RELEASE_AT_MS"

# After the waiting period, prepare a FinalizeUnbond plan and collect it.
iroha --config staker.toml --fee-payer authority app staking finalize-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --request-id "$WITHDRAWAL_HASH" \
  --monetary-plan withdrawal-plan.json
```

Choisissez un hash de demande unique et conservez-le, car la seconde commande en a besoin. L’heure de libération doit être postérieure d’au moins `unbonding_delay_ms` à la première transaction. Le registre n’effectue le versement que lorsque les deux conditions sont remplies :

- l’heure de libération est passée
- la mise ne peut plus être pénalisée pour des blocs qu’elle a soutenus

La seconde condition peut prendre plus de temps que la première. Avec les paramètres par défaut, elle ajoute 10 800 blocs après le dernier bloc que la mise a soutenu. Un retrait arrivé à maturité n’a pas d’échéance.

Un retrait partiel doit laisser une nomination d’au moins `min_nomination_bond`. Sinon, retirez la totalité.

## Quitter l’ensemble des validateurs {#leave-the-validator-set}

```bash
iroha --config validator.toml --fee-payer authority app staking exit \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --release-at-ms "$RELEASE_AT_MS"
```

Une sortie retire le validateur des élections ultérieures. Elle ne met pas fin au service déjà programmé. Laissez le nœud fonctionner jusqu’à ce que le comité actuel passe le relais : jusque-là, le validateur vote encore et peut encore être pénalisé. Si aucun comité de remplacement n’est prêt, le comité actuel reste en place.

Retirez ensuite la mise propre comme décrit ci-dessus. Le retrait du reste de la mise propre déclenche aussi une sortie. Le registre ne libère l’identité de pair qu’une fois que toutes les mises liées à l’enregistrement ont été versées. Pour revenir plus tard, enregistrez-vous avec une nouvelle identité de pair.

## Pénalités {#penalties}

Un validateur est pénalisé (slashing, perte d’une partie de la mise) lorsque des éléments de preuve signés démontrent qu’il a enfreint les règles du consensus.

| Élément de preuve | Ce que le validateur a signé |
| --- | --- |
| Équivocation de proposition | Deux propositions différentes pour la même hauteur et la même vue |
| Équivocation de vote | Deux votes différents dans le même tour |
| Équivocation d’expiration | Deux messages d’expiration contradictoires pour la même vue |
| Proposition non valide | Une proposition dont les champs signés enfreignent le protocole |
| Certificats contradictoires | Des certificats de finalisation pour des blocs différents dans la même vue |

Deux certificats de finalisation issus de vues différentes prouvent aussi une défaillance de sûreté, mais ils ne montrent pas qui l’a provoquée. Le registre les enregistre sans pénalité. Être hors ligne n’est pas un élément de preuve et n’est pas pénalisé.

### De l’élément de preuve à la pénalité {#from-evidence-to-penalty}

1. Les pairs échangent les éléments de preuve sur le réseau de consensus. Il n’existe ni transaction ni API pour les soumettre.
2. Un validateur inclut l’élément de preuve dans un bloc, et chaque validateur vérifie les signatures. Le registre l’enregistre avec le statut `pending`. Un élément de preuve est accepté jusqu’à `evidence_horizon_blocks` après l’infraction.
3. Après `slashing_delay_blocks`, le registre applique la pénalité au début d’un bloc et marque l’élément de preuve comme `applied`. Rien ne peut l’annuler.

La pénalité représente `max_slash_bps` de la mise qui soutenait le validateur à la hauteur de l’infraction. La politique par défaut des modèles de genèse est de 10 000, soit 100 %. La mise propre du validateur paie en premier. Les nominateurs se partagent le reste éventuel en proportion de leur mise. La mise ajoutée après l’infraction n’est pas touchée, mais une mise en cours de retrait peut encore être pénalisée. Les fonds saisis vont au compte collecteur de la politique. La pénalité retire aussi le validateur des élections ultérieures.

Un opérateur peut lire les éléments de preuve enregistrés :

```bash
iroha --operator-private-key-file <absolute-path> \
  ops sumeragi evidence list
```

Le modèle définit aussi `SlashPublicLaneValidator` pour les pénalités manuelles. L’exécuteur intégré ne l’accepte que dans la genèse.

## Paramètres {#parameters}

Deux paramètres de la chaîne contrôlent le staking. La genèse définit les deux.

`sumeragi_npos_parameters` contrôle les élections et les éléments de preuve :

| Champ | Valeur par défaut | Signification |
| --- | --- | --- |
| `max_validators` | `31` | Taille maximale du comité, une valeur `3f + 1` de 4 à 31 |
| `min_self_bond` | `1000` | Plus petite mise propre qui peut être élue |
| `min_nomination_bond` | `1` | Plus petite nomination |
| `epoch_length_blocks` | `3600` | Nombre de blocs d’une époque, fixé après la genèse |
| `evidence_horizon_blocks` | `7200` | Durée pendant laquelle un élément de preuve est accepté, fixée après la genèse |
| `slashing_delay_blocks` | `3600` | Attente avant une pénalité, fixée après la genèse |

`public_lane_staking_v1` contrôle les fonds. Les valeurs ci-dessous sont les valeurs par défaut qu’écrivent les outils de genèse :

| Champ | Valeur par défaut | Signification |
| --- | --- | --- |
| `min_validator_stake` | `1` | Plus petite mise initiale. `min_self_bond` s’applique aussi |
| `unbonding_delay_ms` | `0` | Durée minimale avant qu’un retrait puisse être payé |
| `max_slash_bps` | `10000` | Pénalité, en centièmes de pour cent |
| `max_stake_shares_per_validator` | `256` | Participants au staking par validateur |
| `max_pending_unbonds_per_share` | `8` | Retraits en cours par participant et par validateur |

Les réseaux choisissent leurs propres valeurs. Par exemple, le modèle de genèse de Taira fixe `unbonding_delay_ms` à 1 814 400 000, soit 21 jours. Lisez les valeurs en vigueur avec `iroha ledger parameter list all`.

La configuration `[nexus.staking]` de chaque nœud détermine comment les voies obtiennent des validateurs. Les voies publiques utilisent `public_validator_mode = "stake_elected"` et les voies restreintes utilisent `restricted_validator_mode = "admin_managed"`.

## API et supervision {#apis-and-monitoring}

| Route | Renvoie |
| --- | --- |
| `GET /v1/nexus/public-lanes/{lane_id}/validators` | Les validateurs, les pairs, les mises et les statuts |
| `GET /v1/nexus/public-lanes/{lane_id}/stake` | Les parts de mise et les retraits en attente |
| `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending` | Les récompenses non réclamées d’un compte |
| `POST /v1/nexus/staking/prepare` | Un plan exact pour un paiement de staking |
| `GET /v1/sumeragi/evidence` | Les éléments de preuve enregistrés, pour les opérateurs |

Parmi les métriques Prometheus utiles figurent `nexus_public_lane_validator_total`, `nexus_public_lane_validator_activation_total`, `nexus_public_lane_stake_bonded`, `nexus_public_lane_unbond_pending` et `nexus_public_lane_slash_total`.

Les instructions de staking sont répertoriées dans le [code source du modèle de données](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_data_model/src/isi/staking.rs).

## Sujets connexes {#related-topics}

- [Consensus](/fr/blockchain/consensus.md)
- [Gouvernance et mises à niveau de l’environnement d’exécution](/fr/blockchain/governance.md)
- [Performances et métriques](/fr/guide/advanced/metrics.md)
- [Spécification du staking sur les voies publiques](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/nexus_public_lanes.md)
