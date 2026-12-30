---
translation_locale: fr
translation_source: /blockchain/triggers.md
translation_source_hash: 0e315e4ae322b60664c124e887c0b907f05d73331d55d5065657aef1d5347df5
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Déclencheurs {#triggers}

Les déclencheurs lient un filtre d'événement à une action exécutable. Lorsqu'un événement correspond au filtre du déclencheur, Iroha évalue l'action du déclencheur dans le cadre de l'exécution du bloc.

## Structure {#structure}

Un `Trigger` enregistré contient :

- `id` : un `TriggerId` encapsulant un `Name`
- `action` : l’exécutable, le principal d’autorisation, le filtre, la politique de répétition, la politique de réessai et les métadonnées

L'action contient :

- `executable` : `Instructions`, `ContractCall`, `Ivm` ou `IvmProved`
- `repeats` : `Indefinitely` ou `Exactly(n)`
- `authority` : le compte qui invoque l’exécutable
- `filter` : un `EventFilterBox`
- `retry_policy` : comportement de nouvelle tentative facultatif pour les déclencheurs à heure programmée
- `metadata` : métadonnées de déclenchement arbitraires

## Filtres d'événements {#event-filters}

Les conditions de déclenchement utilisent le même modèle de filtrage d'événements que les abonnements. Le filtre d'événements de niveau supérieur peut correspondre à :

- traitement des événements de la chaîne de traitement
- événements de données
- événements temporels
- déclencher des événements d'exécution
- déclencher des événements de complétion

Privilégiez le filtre le plus étroit qui correspond au flux de travail. Les filtres larges sont utiles pour le diagnostic, mais ils augmentent le travail pendant l'exécution du bloc.

Voir [Filtres](/fr/blockchain/filters.md) pour les familles de filtres actuelles.

## Déclencheurs temporels {#time-triggers}

Les déclencheurs temporels utilisent un filtre d'événement temporel. Lorsque la vue de l'état du monde atteint une condition temporelle correspondante, Iroha exécute l'action de déclenchement sous le principal d'autorisation du déclencheur. Les déclencheurs temporels sont le type de déclencheur qui peut utiliser la politique de réessai décrite ci-dessous.

## Répétition {#repetition}

`Repeats::Indefinitely` maintient un déclencheur actif jusqu'à ce qu'il soit désenregistré.

`Repeats::Exactly(n)` permet au déclencheur de se déclencher un nombre fixe de fois. Lorsque le compteur est épuisé, enregistrez un nouveau déclencheur si le même comportement est de nouveau nécessaire.

## autorisations principales et permissions {#authority-and-permissions}

Le principal d'autorisation de déclenchement est le compte utilisé pour appeler l'exécutable. Utilisez un compte technique dédié pour les déclencheurs de longue durée afin que les autorisations requises soient explicites et isolées du compte personnel d'un opérateur.

Le principal d'autorisation a besoin des autorisations requises par les instructions exécutables ou par l'appel de contrat. En dehors de la genèse, un `Register::trigger` direct pour un autre principal d'autorisation nécessite `CanRegisterTrigger { authority }`. L'activation d'un contrat peut enregistrer un déclencheur de manifeste sous le sujet enregistré propre au contrat.

### La portée et la capacité des déclencheurs de données {#data-trigger-scope-and-capacity}

Le filtre d'un déclencheur de données doit rester limité aux sujets détenus par son principal d'autorisation :

- un filtre `Account` doit désigner le propre compte du principal d'autorisation
- un filtre `Domain`, `AssetDefinition`, `Nft` ou `Rwa` doit désigner un seul domaine, une seule définition d'actif, un seul NFT ou un seul RWA détenu par le principal d'autorisation
- un filtre `Trigger` doit désigner un déclencheur ayant le même principal d'autorisation
- un filtre `Bond` doit désigner une définition d'actif détenue par le principal d'autorisation
- un filtre `Asset` doit contraindre au moins l'un des éléments suivants : l'actif, sa définition d'actif, ou le compte source ou de destination d'un transfert, et chaque contrainte doit appartenir au principal d'autorisation : un identifiant d'actif dont le compte est le principal d'autorisation, une définition d'actif qu'il détient ou son propre compte

Tout autre filtre de données nécessite `CanRegisterGlobalDataTrigger { authority }` pour le principal d'autorisation du déclencheur. Cela couvre `Any`, un filtre sans critère de correspondance de sujet, un filtre désignant un sujet que le principal d'autorisation ne détient pas, ainsi que les autres familles d'événements, telles que `Peer`, `Role`, `Configuration`, `RuntimeUpgrade` et `Governance`. Iroha vérifie cette autorisation directement parmi les autorisations propres du compte qui enregistre le déclencheur ; un rôle ne peut donc pas la conférer. Le Parlement l'accorde ou la révoque pour un compte au moyen d'une proposition `ProposeGlobalDataTriggerPermissionGovernance` soumise par un citoyen ayant déposé une caution, et la genèse doit l'accorder avant d'enregistrer un tel déclencheur. Un enregistrement direct pour un autre principal d'autorisation nécessite toujours `CanRegisterTrigger` en dehors de la genèse.

Iroha revérifie la portée chaque fois que le déclencheur doit se déclencher. Un déclencheur à portée détenue est ignoré tant que son principal d'autorisation ne détient plus le sujet, et un déclencheur global est ignoré tant que le compte qui l'a enregistré ne dispose pas de l'autorisation.

Iroha admet au plus 64 déclencheurs de données par principal d'autorisation et 4 096 déclencheurs de données au total. Pour chaque événement de données, il recherche les candidats dans un index dont la clé est le sujet exact et la famille d'événements, puis les évalue dans l'ordre des identifiants de déclencheur ; les événements émis par un déclencheur en cours d'exécution sont traités en profondeur d'abord, avant le candidat suivant. Une transaction peut provoquer au plus 256 déclenchements de déclencheurs de données, cascades comprises, et l'imbrication est bornée par le paramètre `execution_depth` des contrats intelligents. Les parcours d'index, les vérifications de filtres, les déclenchements, ainsi que les instructions et l'exécution IVM des corps de déclencheurs puisent tous dans le budget de gaz partagé du bloc.

Une cascade de déclencheurs de données est atomique avec la transaction, le déclenchement temporel ou le déclenchement de la chaîne de traitement qui a émis l'événement. Si un déclencheur échoue, dépasse la limite de déclenchements ou de profondeur, ou épuise le budget de gaz, Iroha annule la cascade en même temps que son origine.

## Politique de réessai {#retry-policy}

Les déclencheurs temporels peuvent opter pour une stratégie de nouvelle tentative. Une stratégie de nouvelle tentative définit :

- `max_retries` : combien de tentatives de nouvelle exécution sont autorisées après un échec initial
- `retry_after_ms` : combien de temps Iroha attend avant qu'une nouvelle tentative devienne éligible

Lorsque le budget de nouvelle tentative est épuisé, le déclencheur est désenregistré.

## Requêtes {#queries}

Utilisez les requêtes de déclenchement actuelles pour inspecter l'état du déclencheur :

- [`FindTriggers`](/fr/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindActiveTriggerIds`](/fr/reference/queries.md#triggers-contracts-transactions-and-blocks)
- [`FindTriggerById`](/fr/reference/queries.md#triggers-contracts-transactions-and-blocks)

Voir aussi :

- [Exemple de déclencheur d'événement](/fr/blockchain/trigger-examples.md)
- [Événements](/fr/blockchain/events.md)
- [Instructions](/fr/blockchain/instructions.md)
- [Autorisations](/fr/blockchain/permissions.md)
