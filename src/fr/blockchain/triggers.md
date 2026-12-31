---
translation_locale: fr
translation_source: /blockchain/triggers.md
translation_source_hash: abf49061311333b88644b56ef9280c15911697a854a382315258a35306a89510
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Déclencheurs {#triggers}

Un déclencheur lie un filtre d’événements à une action exécutable. Lorsqu’un événement correspond au filtre du déclencheur, Iroha évalue l’action du déclencheur dans le cadre de l’exécution du bloc.

<FlowScene name="trigger">

1. Une transaction modifie le registre, et cette modification produit un événement.
2. Iroha compare l’événement au filtre de chaque déclencheur.
3. Le déclencheur correspondant lance son action sous sa propre autorité.
4. L’action modifie l’état mondial dans le cadre du même bloc.

</FlowScene>

## Structure {#structure}

Un `Trigger` enregistré contient :

- `id` : un `TriggerId` construit autour d’un `Name`
- `action` : l’exécutable, l’autorité, le filtre, la politique de répétition, la politique de nouvelles tentatives et les métadonnées

L’action contient :

- `executable` : `Instructions`, `ContractCall`, `Ivm` ou `Batch`
- `repeats` : `Indefinitely` ou `Exactly(n)`
- `authority` : le compte qui invoque l’exécutable
- `filter` : un `EventFilterBox`
- `retry_policy` : un comportement facultatif de nouvelles tentatives pour les déclencheurs temporels programmés
- `metadata` : des métadonnées arbitraires du déclencheur

`Batch` est une liste ordonnée d’instructions et d’appels de contrat qui réussissent ou échouent ensemble. Un `ContractCall` ne peut pas contenir d’arguments fixes : le point d’entrée appelé les prend dans l’événement qui a activé le déclencheur. Le modèle de données définit aussi `IvmProved`, mais l’enregistrement des déclencheurs le rejette.

## Filtres d’événements {#event-filters}

Les conditions des déclencheurs utilisent le même modèle de filtre d’événements que les abonnements. Le filtre d’événements détermine le type de déclencheur :

| Type de déclencheur | Filtre | Quand il s’exécute |
| --- | --- | --- |
| Données | `Data` | À l’intérieur de la transaction qui modifie un objet correspondant du registre. |
| À la demande | `ExecuteTrigger` | À l’intérieur de la transaction qui soumet une instruction [`ExecuteTrigger`](/fr/blockchain/instructions.md#executetrigger). |
| Temps | `Time` | Une fois dans chaque bloc (`PreCommit`), ou selon un calendrier. |
| Pipeline | `Pipeline` | Lorsqu’une transaction est approuvée ou rejetée, ou lorsqu’un bloc est approuvé. |

Vous pouvez vous abonner aux événements de fin d’exécution des déclencheurs, mais un déclencheur ne peut pas les utiliser comme filtre. Les déclencheurs temporels et de pipeline ne réagissent pas au bloc qui les enregistre.

Préférez le filtre le plus étroit qui correspond au parcours. Les filtres larges sont utiles aux diagnostics, mais ils augmentent le travail pendant l’exécution du bloc.

Voir [Filtres](/fr/blockchain/filters.md) pour les familles de filtres.

## Déclencheurs temporels {#time-triggers}

Les déclencheurs temporels utilisent un filtre d’événements temporels. Lorsque la vue de l’état mondial atteint une condition temporelle correspondante, Iroha exécute l’action du déclencheur sous l’autorité de celui-ci. Un calendrier a une heure de début et une période facultative. Sans période, le déclencheur s’exécute une seule fois. Les déclencheurs temporels programmés peuvent utiliser la politique de nouvelles tentatives décrite ci-dessous.

### Calendriers sur un réseau inactif {#schedules-on-an-idle-network}

Iroha ne produit pas de blocs lorsqu’il n’y a pas de travail. Par défaut, un déclencheur programmé s’exécute donc dans le premier bloc qui suit son échéance, et un réseau inactif peut le retarder.

Pour que les validateurs produisent un bloc lorsqu’un calendrier arrive à échéance, définissez la clé de métadonnées `native_progress_attempts` lors de l’enregistrement du déclencheur. Sa valeur est un entier de 1 à 1 024 :

- Chaque exécution consomme une tentative, que l’action réussisse ou échoue.
- À zéro, le déclencheur reste enregistré, mais il attend de nouveau un autre travail.
- Vous ne pouvez ni modifier ni recharger cette valeur par la suite. Enregistrez de nouveau le déclencheur pour obtenir d’autres tentatives.
- L’action d’un déclencheur ne peut pas enregistrer elle-même un déclencheur doté de cette clé.

Un réseau conserve au plus 4 096 déclencheurs temporels.

## Répétition {#repetition}

`Repeats::Indefinitely` garde un déclencheur actif jusqu’à son désenregistrement.

`Repeats::Exactly(n)` permet au déclencheur de s’exécuter un nombre fixe de fois. Iroha supprime le déclencheur après la dernière exécution. Jusque-là, l’autorité du déclencheur, ou un compte doté de `CanModifyTrigger`, peut ajouter ou retirer des répétitions avec [`Mint` et `Burn`](/fr/blockchain/instructions.md#mint-burn). Ensuite, enregistrez de nouveau le déclencheur si vous en avez encore besoin.

## Suspendre un déclencheur {#pausing-a-trigger}

Définissez la clé de métadonnées `__enabled` à `false` pour arrêter un déclencheur sans le supprimer. Définissez-la à `true`, ou supprimez-la, pour le réactiver. La CLI a une commande pour chaque opération :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  trigger disable my_trigger

iroha --config ./localnet/client.toml --fee-payer authority \
  trigger enable my_trigger
```

## Autorité et permissions {#authority-and-permissions}

L’autorité du déclencheur est le compte utilisé pour invoquer l’exécutable. Utilisez un compte technique dédié pour les déclencheurs temporels, de pipeline et à la demande de longue durée, afin que les permissions requises soient explicites et isolées du compte personnel d’un opérateur. L’autorité d’un déclencheur de données doit posséder l’objet que le déclencheur observe.

L’autorité doit détenir les permissions exigées par les instructions ou l’appel de contrat de l’exécutable. Un compte peut enregistrer des déclencheurs pour sa propre autorité. Pour en enregistrer un pour une autre autorité, il doit détenir `CanRegisterTrigger`. Seule l’autorité du déclencheur, ou un compte doté de `CanExecuteTrigger`, peut exécuter un déclencheur à la demande.

L’activation d’un contrat peut enregistrer les déclencheurs de son manifeste. Ceux-ci s’exécutent sous le compte propre au contrat.

### Portée et capacité des déclencheurs de données {#data-trigger-scope-and-capacity}

Le filtre d'un déclencheur de données doit rester limité aux sujets détenus par son principal d'autorisation :

- un filtre `Account` doit désigner le propre compte du principal d'autorisation
- un filtre `Domain`, `AssetDefinition`, `Nft` ou `Rwa` doit désigner un seul domaine, une seule définition d'actif, un seul NFT ou un seul RWA détenu par le principal d'autorisation
- un filtre `Trigger` doit désigner un déclencheur ayant le même principal d'autorisation
- un filtre `Bond` doit désigner une définition d'actif détenue par le principal d'autorisation
- un filtre `Asset` doit contraindre au moins l'un des éléments suivants : l'actif, sa définition d'actif, ou le compte source ou de destination d'un transfert, et chaque contrainte doit appartenir au principal d'autorisation : un identifiant d'actif dont le compte est le principal d'autorisation, une définition d'actif qu'il détient ou son propre compte

Tout autre filtre de données nécessite `CanRegisterGlobalDataTrigger { authority }` pour le principal d'autorisation du déclencheur. Cela couvre `Any`, un filtre sans critère de correspondance de sujet, un filtre désignant un sujet que le principal d'autorisation ne détient pas, ainsi que les autres familles d'événements, telles que `Peer`, `Role`, `Configuration`, `RuntimeUpgrade` et `Governance`. Iroha vérifie cette autorisation directement parmi les autorisations propres du compte qui enregistre le déclencheur ; un rôle ne peut donc pas la conférer. Le Parlement l'accorde ou la révoque pour un compte au moyen d'une proposition `ProposeGlobalDataTriggerPermissionGovernance` soumise par un citoyen ayant déposé une caution, et la genèse doit l'accorder avant d'enregistrer un tel déclencheur. Un enregistrement direct pour un autre principal d'autorisation nécessite toujours `CanRegisterTrigger` en dehors de la genèse.

Iroha revérifie la portée chaque fois que le déclencheur doit se déclencher. Un déclencheur à portée détenue est ignoré tant que son principal d'autorisation ne détient plus le sujet, et un déclencheur global est ignoré tant que le compte qui l'a enregistré ne dispose pas de l'autorisation.

Le consensus admet au plus 64 déclencheurs de données pour une autorité et 4 096 déclencheurs de données au total. Des index par sujet exact et par famille d’événements sélectionnent les candidats dans l’ordre canonique des identifiants. Une transaction d’origine peut provoquer au plus 256 exécutions de déclencheurs de données, cascades comprises. Une chaîne de déclencheurs peut atteindre la profondeur fixée par le paramètre `smart_contract.execution_depth`, qui est de 3 par défaut. Chaque vérification de filtre indexé, chaque exécution de déclencheur, chaque instruction native et chaque instruction de la VM consomment le même budget de gaz du bloc.

Une cascade de déclencheurs de données est atomique avec la transaction, le déclenchement temporel ou le déclenchement de la chaîne de traitement qui a émis l'événement. Si un déclencheur échoue, dépasse la limite de déclenchements ou de profondeur, ou épuise le budget de gaz, Iroha annule la cascade en même temps que son origine.

## Politique de nouvelles tentatives {#retry-policy}

Les déclencheurs temporels peuvent adopter une politique de nouvelles tentatives. Celle-ci définit :

- `max_retries` : le nombre de nouvelles tentatives autorisées après un premier déclenchement en échec
- `retry_after_ms` : le temps pendant lequel Iroha attend avant qu’une nouvelle tentative ne devienne possible

Seuls les déclencheurs temporels programmés acceptent une politique de nouvelles tentatives. Lorsque le budget de tentatives est épuisé, le déclencheur est désenregistré.

## Requêtes {#queries}

Utilisez les requêtes sur les déclencheurs pour inspecter leur état :

- [`FindTriggers`](/fr/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/fr/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/fr/reference/queries.md#triggers-contracts-transactions-and-blocks)

Voir aussi :

- [Exemple de déclencheur d’événement](/fr/blockchain/trigger-examples.md)
- [Événements](/fr/blockchain/events.md)
- [Instructions](/fr/blockchain/instructions.md)
- [Permissions](/fr/blockchain/permissions.md)
