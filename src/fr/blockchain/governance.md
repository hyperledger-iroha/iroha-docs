---
translation_locale: fr
translation_source: /blockchain/governance.md
translation_source_hash: 551988642c78fe80b3a3043b161244e9d4433d05db5258d7a66195a315e93996
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Gouvernance et mises à niveau de l’environnement d’exécution {#governance-and-runtime-upgrades}

La gouvernance est la façon dont un réseau Iroha modifie ses propres règles : ses paramètres, ses contrats déployés, ses validateurs et les définitions d’environnement d’exécution qui exécutent les transactions. Chaque modification est une transaction signée ordinaire que le registre vérifie et enregistre. Cette page explique qui peut effectuer chaque type de modification, et comment en soumettre une, la suivre et s’y préparer.

Iroha propose deux modèles. Celui qui s’applique dépend du mode de consensus défini dans le bloc de genèse signé :

| Réseau | Qui décide | Outil principal |
| --- | --- | --- |
| Preuve d’enjeu par nomination (NPoS), comme SORA Nexus | Le Parlement SORA : des groupes de citoyens tirés au sort | Propositions typées et tentatives du Parlement |
| À permissions, comme un réseau auto-hébergé | Les comptes auxquels la genèse fait confiance | Jetons de permission, rôles et comptes multisignatures |

Le Parlement a besoin de la balise aléatoire, que seul le consensus NPoS produit. Un réseau à permissions rejette une tentative du Parlement dès qu’on essaie de la créer. Si vous exploitez votre propre réseau à permissions, commencez par [Gouverner un réseau à permissions](#governing-a-permissioned-network).

::: warning État de cette version

Le processus parlementaire décrit sur cette page est mis en œuvre et peut être essayé sur un réseau de test. Ses scrutins privés ne sont pas qualifiés pour des décisions contraignantes sur un réseau principal de production, et dans cette version aucun scrutin du Parlement pris en charge ne peut approuver le déploiement d’un contrat.

:::

## Parlement SORA {#sora-parliament}

Le Parlement SORA décide par tirage au sort : au lieu d’élire des représentants, le registre tire au sort de petits groupes de citoyens pour chaque décision. Plusieurs organes examinent une proposition dans un ordre fixe. Un jury vote ensuite à bulletin secret. S’il approuve, le registre applique exactement la modification proposée. Personne ne signe de transaction de promulgation distincte.

### Citoyens {#citizens}

Un citoyen est un compte qui a déposé une caution dans l’actif de gouvernance. Seuls des citoyens peuvent être tirés au sort pour siéger dans un organe du Parlement, et la plupart des propositions doivent avoir pour auteur un citoyen ayant déposé une caution.

- `RegisterCitizen { owner, amount }` bloque les fonds du propriétaire à titre de caution. Le propriétaire doit signer, et le montant doit atteindre `gov.citizenship_bond_amount`. Un appel ultérieur peut augmenter la caution, mais pas la diminuer.
- `UnregisterCitizen` rend la caution et met fin à la citoyenneté. Le registre refuse tant qu’une tentative ou un scrutin en cours a encore besoin de ce citoyen.

Une caution plus élevée n’améliore pas les chances d’être tiré au sort et n’ajoute pas de poids au vote. La liste des citoyens en compte au plus 65 536.

### Propositions {#proposals}

Chaque proposition est de l’un des types suivants. Le type détermine quels organes doivent l’examiner.

| Proposition | Ce qu’elle modifie | Qui peut la soumettre |
| --- | --- | --- |
| Déploiement de contrat | Déploie un artefact de contrat exact | Détenteur de `CanProposeContractDeployment` pour cette adresse de contrat |
| Cycle de vie d’un contrat | Active, désactive ou transfère un contrat soumis à la gouvernance | Le propriétaire du contrat, ou un citoyen avec caution lorsque le Parlement possède le contrat ou en détient le contrôle délégué |
| Suspension d’urgence d’un contrat | Arrête un contrat pendant 1 à 3 600 blocs | Citoyen avec caution |
| Mise à niveau de l’environnement d’exécution | Planifie ou annule un [lot de changements de l’environnement d’exécution](#live-runtime-upgrades) | Détenteur de `CanProposeRuntimeChangeSet` |
| Route SCCP | Modifie une route entre chaînes | Citoyen avec caution, ou détenteur de `CanProposeSccpRouteGovernance` |
| Politique des frais de validation | Fixe le barème des frais de paiement du réseau | Citoyen avec caution |
| Versement des frais de validation | Fixe la façon dont les frais collectés deviennent des récompenses de validateur | Citoyen avec caution |
| Fournisseur SoraFS | Modifie l’autorité d’un fournisseur de stockage | Citoyen avec caution |
| Déclencheur de données global | Accorde la permission d’un déclencheur de données à l’échelle du réseau | Citoyen avec caution |

Une suspension d’urgence exige aussi un examen rétrospectif : une action ultérieure sur le cycle de vie du contrat qui met fin à la suspension.

Le registre définit aussi un type de proposition pour les modifications du registre de paquets Musubi. Aucune instruction ne permet d’en soumettre une dans cette version.

### Organes {#bodies}

Le libellé JSON est le nom qu’utilisent la CLI et Torii.

| Organe | Libellé JSON | Ce qu’il fait | Taille par défaut |
| --- | --- | --- | --- |
| Comité des règles | `rules-committee` | Vérifie la proposition au regard du règlement | 50 |
| Conseil de l’ordre du jour | `agenda-council` | Planifie les propositions admises | 150 |
| Panel d’intérêt | `interest-panel` | Examine le sujet traité | 12 |
| Panel d’examen | `review-panel` | Examine les effets sur d’autres sujets | 150 |
| Conseil de coordination | `coordination-council` | Harmonise le dossier d’examen | 150 |
| Comité de politique monétaire | `mpc-committee` | Examine les effets monétaires | 50 |
| Autorité des marchés financiers | `fma-committee` | Examine les effets sur les marchés et entre chaînes | 50 |
| Comité de surveillance | `oversight-committee` | Surveille les échéances et fait remonter les problèmes | 50 |
| Jury des politiques | `policy-jury` | Vote sur la proposition | 500 |
| Jury de confirmation | `confirmation-jury` | Vote de nouveau lorsque le premier résultat est serré | 1 000 |

Ces tailles sont des cibles, pas des minimums. Lorsque moins de citoyens sont éligibles, l’organe est plus petit. Un jury a besoin d’au moins trois citoyens éligibles pour qu’un scrutin privé puisse masquer les votes individuels.

Toutes les propositions ne passent pas par tous les organes :

| Type de proposition | Organes, dans l’ordre |
| --- | --- |
| Déploiement, cycle de vie ou suspension d’urgence d’un contrat | Règles, Ordre du jour, Intérêt, Examen, Surveillance, Jury des politiques |
| Mise à niveau de l’environnement d’exécution, Musubi, fournisseur SoraFS ou déclencheur de données global | Règles, Ordre du jour, Intérêt, Examen, Coordination, Surveillance, Jury des politiques |
| Route SCCP | Règles, Ordre du jour, Intérêt, Examen, Coordination, FMA, Surveillance, Jury des politiques |
| Politique ou versement des frais de validation | Règles, Ordre du jour, Intérêt, Examen, Coordination, MPC, FMA, Surveillance, Jury des politiques |

### Comment une proposition entre en vigueur {#how-a-proposal-becomes-law}

<FlowScene name="governance">

1. L’auteur soumet une proposition typée.
2. Une impulsion de la balise aléatoire tire au sort d’un seul coup les membres de tous les organes.
3. Les organes d’examen étudient la proposition dans un ordre fixe.
4. Le Jury des politiques vote lors d’un scrutin privé.
5. Le registre certifie le résultat et applique la modification après un délai fixe.

</FlowScene>

Une tentative de gouvernance est un passage d’une proposition devant ses organes. Elle franchit les étapes suivantes :

1. **Proposer.** L’auteur soumet la proposition typée. Le registre dérive son identifiant de son contenu ; une proposition identique a donc toujours le même identifiant.
2. **Créer une tentative.** Un compte doté de `CanManageParliament` soumet `CreateParliamentGovernanceAttemptV1`. Le registre en dérive le niveau de risque, la liste des organes et l’état que la proposition prévoit de modifier.
3. **Figer les candidats.** Le registre enregistre tous les citoyens éligibles et s’engage sur une future impulsion de la balise aléatoire. Le délai est d’au moins `gov.parliament_sortition_pulse_delay_blocks` (4 par défaut) ; personne ne connaît donc le tirage au moment où la liste est figée.
4. **Tirer au sort.** Lorsque cette impulsion est inscrite au registre, un tirage unique sélectionne d’un seul coup les membres et les suppléants de tous les organes requis.
5. **Inviter.** Chaque citoyen tiré au sort accepte ou décline dans un délai de `gov.parliament_invitation_phase_blocks` (3 600 par défaut). Les suppléants occupent les sièges vides. Si aucune liste des membres ne peut être constituée, un gestionnaire peut demander un nouveau tirage.
6. **Délibérer.** Chaque organe d’examen passe par les phases d’orientation, d’éléments de preuve, de questions, de réponses, de délibération et de réflexion. Il approuve lorsque des membres occupant deux tiers de ses sièges initiaux soutiennent le même résultat.
7. **Voter.** Le Jury des politiques vote lors d’un [scrutin privé](#private-jury-ballots). Un résultat trop serré est renvoyé à un Jury de confirmation tiré au sort parmi d’autres citoyens.
8. **Certifier.** Le registre construit un certificat de gouvernance à partir des décisions enregistrées.
9. **Promulguer.** Exactement `gov.min_enactment_delay` blocs après la certification (20 par défaut), le registre applique la modification avant d’exécuter les transactions de ce bloc.

Le statut final est l’un des suivants :

| Statut | Signification |
| --- | --- |
| `Enacted` | La modification a été appliquée |
| `Rejected` | Un organe ou un jury n’a pas approuvé la proposition |
| `Superseded` | Une autre modification a remplacé l’état attendu par la proposition |
| `ExecutionFailed` | La modification n’a pas pu être appliquée et n’a laissé aucun effet partiel |

Une tentative rejetée ne supprime pas sa proposition. Une nouvelle tentative utilise le numéro suivant, dans la limite de 16 nouvelles tentatives.

### Règles de décision {#decision-rules}

- **Les organes d’examen** ont besoin de `ceil(2 × seats / 3)` soutiens concordants. Les absences ne réduisent pas ce nombre.
- **Les jurys** ont besoin des bulletins d’au moins deux tiers des sièges initiaux. Les abstentions comptent dans ce quorum. La proposition est adoptée lorsque les votes Pour sont plus nombreux que les votes Contre.
- **Les résultats serrés** sont renvoyés au Jury de confirmation. Un résultat est serré lorsque l’écart entre Pour et Contre est inférieur à 5 % du total des votes Pour et Contre.
- **Les propositions d’urgence** ont besoin de votes Pour représentant deux tiers de tous les sièges du Jury des politiques, et pas seulement de la majorité des bulletins.

Par exemple, un Jury des politiques de 9 sièges a besoin de 6 bulletins. Avec 4 votes Pour, 2 Contre et 1 Abstention, la proposition est adoptée. Avec 3 votes Pour, 3 Contre et 1 Abstention, elle est rejetée.

### Scrutins privés des jurys {#private-jury-ballots}

Les jurés votent au moyen d’un protocole de vote anonyme minuté :

1. Les jurés en fonction enregistrent des clés de scrutin.
2. Le registre fige l’ensemble des jurés qui peuvent encore participer.
3. Chaque juré soumet un vote masqué, avec une preuve qu’il encode exactement un choix. Le masque dissimule ce choix.
4. À une hauteur de bloc figée, les validateurs publient une signature à seuil. Celle-ci n’ouvre que les totaux Pour, Contre et Abstention.

Le scrutin masque le vote de chaque juré. Il ne masque pas qui a participé, et les totaux exacts sont publics. Il ne peut pas non plus empêcher un juré de prouver son vote à quelqu’un d’autre ; il ne protège donc ni contre l’achat de votes ni contre la coercition. Si l’impulsion requise de la balise n’arrive pas à la hauteur de publication, ou si trop peu de jurés vont jusqu’au bout, le scrutin se termine sans résultat et peut être retenté.

### Suivre une tentative et y participer {#follow-and-act-on-an-attempt}

Lisez une tentative ou une proposition avec la CLI :

```bash
iroha app gov parliament get-attempt --governance-attempt-id <attempt-id>
iroha app gov proposal get --id <proposal-id>
```

Un citoyen tiré au sort répond depuis son propre compte :

```bash
# Accept or decline an invitation.
iroha app gov parliament respond-invitation \
  --governance-attempt-id <attempt-id> \
  --election-attempt-id <election-id> \
  --body policy-jury \
  --decision accept

# Endorse a reviewing body's result.
iroha app gov parliament endorse \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --result-root <result-root>

# Record that you cannot take part.
iroha app gov parliament record-absence \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --election-attempt-id <election-id>
```

Un compte doté de `CanManageParliament` utilise `draft-attempt` et `draft-transition` pour construire les instructions de gestion. De nombreuses transitions, comme le scellement d’une liste de membres acceptée ou le signalement d’une échéance dépassée, n’exigent aucune permission. N’importe qui peut les soumettre, car le registre détermine lui-même le résultat.

Torii fournit les mêmes données :

| Route | Utilisation |
| --- | --- |
| `GET /v1/gov/capabilities` | Tailles d’organe configurées, types de proposition pris en charge et réglages de scrutin |
| `GET /v1/gov/proposals/{id}` | Une proposition |
| `GET /v1/gov/parliament/attempts/{id}` | Une tentative et son état inscrit au registre |
| `POST /v1/gov/citizens/draft` | Instruction de citoyenneté non signée |
| `POST /v1/gov/parliament/attempts/draft` | Instruction de création de tentative non signée |
| `POST /v1/gov/parliament/transitions/draft` | Instruction de transition non signée |

Ces routes exigent une requête signée par un compte. Les routes de brouillon renvoient des instructions que vous devez signer. Elles ne soumettent rien.

La gouvernance émet aussi des [événements de données](/fr/blockchain/events.md), notamment `ProposalSubmitted`, `ParliamentAttemptCreated`, `ParliamentLifecycleTransitionApplied`, `ProposalEnacted`, `ProposalRejected`, `CitizenRegistered` et `CitizenRevoked`.

### Espaces de noms protégés {#protected-namespaces}

Le paramètre personnalisé `gov_protected_namespaces` liste les adresses de contrat vers lesquelles seul le Parlement peut effectuer un déploiement. Une entrée est l’une des suivantes :

- `*`, qui protège toutes les adresses
- une adresse de contrat exacte
- `dataspace:<id>`, avec l’identifiant décimal de l’espace de données
- un alias d’espace de données, comme `universal`

```bash
iroha app gov protected get
iroha app gov protected set --namespaces <entry>
iroha app gov protected clear
```

::: danger Vérifiez d’abord les contrats déployés

Protéger une adresse bloque aussi les appels directs à un contrat qui y est déjà déployé, sauf si une proposition promulguée désigne son code actuel. Aucun scrutin pris en charge ne peut approuver un déploiement dans cette version ; personne ne peut donc déployer vers une adresse protégée tant que vous n’avez pas modifié la liste.

:::

### Réglages de la gouvernance {#governance-settings}

Les réglages du Parlement se trouvent dans la section `[gov]` de la configuration du nœud et font partie de la configuration du consensus ; tous les validateurs doivent donc utiliser les mêmes valeurs. Les valeurs par défaut comprennent :

| Réglage | Valeur par défaut | Signification |
| --- | --- | --- |
| `citizenship_bond_amount` | `150` | Caution de citoyenneté minimale |
| `min_enactment_delay` | `20` | Nombre de blocs entre la certification et la promulgation |
| `parliament_alternate_size` | `21` | Suppléants tirés au sort pour chaque organe |
| `parliament_sortition_pulse_delay_blocks` | `4` | Attente minimale avant le tirage |
| `parliament_invitation_phase_blocks` | `3600` | Délai pour répondre à une invitation |
| `parliament_public_finding_phase_blocks` | `3600` | Délai pour soutenir le résultat d’un organe d’examen |

Le réseau de test Taira remplace bon nombre de ces valeurs. Par exemple, il utilise une caution de citoyenneté de 1 000 000, un Jury des politiques de 9 membres et un Jury de confirmation de 7 membres.

## Paramètres soumis à la gouvernance {#governed-parameters}

Les paramètres de la chaîne contrôlent les limites de bloc, les limites de transaction, les limites d’exécution, les frais, le staking et le Parlement lui-même. Un compte doté de `CanSetParameters` en modifie un avec l’instruction `SetParameter`.

```bash
# Read every on-chain parameter.
iroha ledger parameter list all

# Set one parameter from JSON on standard input.
iroha ledger parameter set < parameter.json
```

Deux règles protègent le réseau :

- **Les paramètres de consensus prennent effet plus tard.** La plupart des valeurs soumises à la hauteur `h` s’appliquent à partir de la hauteur `h + 2` ; les validateurs s’accordent ainsi sur ces valeurs avant de les utiliser. La cadence des blocs et la durée des époques sont fixées à la genèse.
- **Certains paramètres sont réservés.** Seule une proposition promulguée par le Parlement peut modifier la politique des frais de validation. `SetParameter` la rejette, même depuis un compte doté de `CanSetParameters`.

Voir [Référence de la genèse](/fr/reference/genesis.md) pour les paramètres que la genèse définit.

## Mises à jour à chaud de l’environnement d’exécution {#live-runtime-upgrades}

L’environnement d’exécution est l’ensemble des définitions qui exécutent les transactions : instructions, requêtes, permissions, appels système des contrats et structures de stockage. La genèse fixe la première sélection de définitions. Une mise à jour à chaud modifie cette sélection à une hauteur de bloc convenue, sans arrêter la chaîne ni en démarrer une nouvelle.

Les nouvelles définitions sont livrées dans une version du nœud, mais restent en sommeil. Un lot de changements les active. Les deux étapes restent ainsi séparées : les opérateurs installent le logiciel quand cela leur convient, et le réseau décide du moment où son comportement change.

### Étapes d’un lot de changements {#stages-of-a-change-set}

<FlowScene name="runtimeUpgrade">

1. Le Parlement approuve le lot de changements, et le registre le planifie pour une hauteur donnée.
2. Les opérateurs installent une version du nœud qui contient les nouvelles définitions. Celles-ci restent en sommeil.
3. Chaque validateur signe une déclaration attestant que sa version prend en charge le changement.
4. Le registre active le changement au début d’un bloc. S’il manque un seul validateur à la fin de la fenêtre de prise en charge, le changement devient caduc.

</FlowScene>

1. **Rédiger.** Un nœud rédige le lot de changements à partir des ajouts de sa propre version et de la sélection actuelle du réseau.
2. **Proposer.** Un compte doté de `CanProposeRuntimeChangeSet` le soumet au Parlement.
3. **Planifier.** Lorsque le Parlement promulgue la proposition, le registre enregistre le lot de changements comme `Scheduled` pour une hauteur future. Le réseau doit avoir un paramètre `runtime_upgrade_policy_v1` inscrit au registre, qui fixe le préavis. Le préavis par défaut est d’au moins 3 600 blocs et 14 jours, ou 30 jours pour un changement qui désactive quelque chose.
4. **Attester.** Chaque validateur installe une version qui prend en charge le changement et signe une attestation.
5. **Activer ou laisser devenir caduc.** À partir de la hauteur planifiée, le registre active le lot de changements au début d’un bloc dès que tous les validateurs du comité ont fourni leur attestation. Si cela ne se produit pas dans la fenêtre de prise en charge (10 800 blocs par défaut), le lot de changements devient caduc et rien ne change.

Un lot de changements se termine à l’état `Activated`, `Lapsed` ou `Cancelled`. Le Parlement peut en annuler un tant qu’il est encore planifié.

Un nœud dont la version ne prend pas en charge une définition activée s’arrête au lieu d’exécuter les blocs de façon incorrecte. Installez une version compatible et redémarrez-le pour continuer.

### Commandes d’opérateur {#operator-commands}

Ces commandes lisent l’état du nœud avec une clé d’opérateur. Placez l’option de clé avant `ops` :

```bash
# Show the current selection, the committee, and every change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade list

# Check whether this node's release supports the current and next selection.
iroha --operator-private-key-file <absolute-path> ops runtime release

# Sign this validator's support for a scheduled change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade attest \
  --id <change-set-id>
```

Pour préparer une proposition, rédigez le lot de changements, puis soumettez-le :

```bash
iroha --operator-private-key-file <absolute-path> ops runtime upgrade draft \
  --addition <module> \
  --effective-height <height> \
  --qualification <evidence-digest-hex>

iroha ops runtime upgrade propose --file change-set.json
```

`iroha ops runtime upgrade cancel --id <change-set-id>` propose de retirer un lot de changements planifié. Si le réseau a une politique de provenance inscrite au registre, recueillez les signatures des signataires de version de confiance avec `iroha ops runtime upgrade endorse` et transmettez chacune d’elles à `propose` avec `--endorsement`.

### Confinement d’urgence {#emergency-containment}

Si une définition de l’environnement d’exécution est dangereuse, un panel d’urgence peut la restreindre sans attendre une mise à niveau complète. Ce panel est une liste de membres inscrite au registre, avec un seuil d’au moins deux tiers. Chaque membre signe la même demande de confinement, et le registre accepte la demande lorsqu’elle réunit assez de signatures récentes.

Le confinement a des limites. Il ne peut pas viser les instructions de gouvernance ou de paramétrage, et chaque restriction expire à la fin de son bail, sauf si un lot de changements la rend permanente. Utilisez `iroha ops runtime contain list` pour voir les confinements enregistrés.

## Gouverner un réseau à permissions {#governing-a-permissioned-network}

Un réseau à permissions n’a pas de balise ; il ne peut donc pas faire fonctionner le Parlement. Il ne peut pas non plus planifier les lots de changements approuvés par le Parlement décrits ci-dessus. C’est la genèse qui accorde les permissions d’administration aux comptes de votre choix.

| Tâche | Permission | Instruction ou commande |
| --- | --- | --- |
| Modifier les paramètres de la chaîne | `CanSetParameters` | `SetParameter`, `iroha ledger parameter set` |
| Ajouter ou retirer des pairs | `CanManagePeers` | `RegisterPeerWithPop`, `Unregister<Peer>`, `iroha ledger peer` |
| Gérer les clés des validateurs | `CanManageConsensusKeys` | Instructions de clé de consensus |
| Gérer les rôles | `CanManageRoles` | `Register<Role>`, `Grant`, `Revoke` |
| Remplacer l’exécuteur | `CanUpgradeExecutor` | `Upgrade`, `iroha ops executor upgrade` |

Une bonne conception de départ comporte trois parties :

1. **Créez un compte de gouvernance avec plusieurs signataires.** Un [compte multisignature](/fr/cookbook/multisig.md) a besoin d’un seuil d’approbations avant qu’une modification ne prenne effet. Aucune personne ne peut alors modifier le réseau à elle seule.
2. **Accordez les permissions d’administration à ce compte dans la genèse.** Ne les accordez pas à des comptes d’application ou d’opérateur.
3. **Convenez de la procédure hors chaîne.** Décidez qui propose, qui examine et de combien de temps les participants disposent pour s’opposer. Consignez la référence de la décision dans les métadonnées de la transaction.

Par exemple, un consortium de cinq banques peut créer un compte multisignature avec un signataire par banque et un seuil de quatre. Pour admettre un sixième validateur, une banque propose l’enregistrement du pair et trois autres l’approuvent.

Pour passer à une nouvelle version du nœud qui exécute la même sélection de définitions, remplacez les binaires un validateur à la fois. Auparavant, exécutez `iroha3d --check-replay` avec la nouvelle version sur une copie arrêtée du stockage d’un nœud. Cette commande confirme que la version reproduit votre chaîne existante.

L’[exécuteur](/fr/blockchain/permissions.md) décide quelles instructions sont autorisées. Le remplacer avec `Upgrade` modifie les autorisations de tout le réseau ; protégez donc `CanUpgradeExecutor` aussi strictement que la clé de genèse.

## Référendums autonomes {#standalone-referenda}

Torii et la CLI prennent aussi en charge des référendums en dehors du Parlement, par exemple avec `iroha app gov vote` et `iroha app gov referendum get`. Les votants verrouillent l’actif de gouvernance pendant un certain nombre de blocs, et un verrouillage plus long donne plus de poids. Un référendum autonome est consultatif : son résultat ne peut ni approuver une proposition typée ni produire un certificat de gouvernance. L’exécuteur intégré n’autorise aucune instruction qui en ouvre un ; ces commandes ne sont donc utiles que sur un réseau dont le propre exécuteur le permet.

## Sujets connexes {#related-topics}

- [Validateurs et staking](/fr/blockchain/staking.md)
- [Consensus](/fr/blockchain/consensus.md)
- [Permissions](/fr/blockchain/permissions.md)
- [Jetons de permission](/fr/reference/permissions.md)
- [Spécification de l’API de gouvernance](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/governance_api.md)
- [Spécification des mises à niveau de l’environnement d’exécution](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/runtime_upgrades.md)
