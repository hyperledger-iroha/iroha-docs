---
translation_locale: fr
translation_source: /blockchain/triggers.md
translation_source_hash: 5c38d563f11e5b4845ac3e004b598f197372fa77b280d4cff0fa85b82703d5f8
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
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

### Portée et capacité des déclencheurs de données {#data-trigger-scope-and-capacity}

Un déclencheur de données ordinaire doit lier son filtre à un seul sujet exact, détenu par l’autorité du déclencheur. Les filtres de compte doivent désigner ce compte exact. De même, les filtres de définition d’actif, de domaine, de NFT, de RWA et de déclencheur doivent désigner une entité exacte détenue par l’autorité. Un filtre d’obligation exige le propriétaire de la définition d’actif de l’obligation. Un filtre d’actif exige le compte qui détient le solde ou le propriétaire de sa définition d’actif. `Any`, un critère de correspondance non lié, un sujet tiers et les familles d’événements système ou de gouvernance ne constituent pas des déclencheurs ordinaires limités à un compte.

Seul le Parlement peut accorder `CanRegisterGlobalDataTrigger`. L’octroi est stocké directement sur un compte exact, désigne ce même compte exact comme autorité du déclencheur et peut être révoqué par le même cycle de vie du Parlement. Il n’est pas hérité par un rôle et ne dispense pas de `CanRegisterTrigger` lorsqu’un compte enregistre un déclencheur pour une autre autorité.

Le consensus admet au plus 64 déclencheurs de données pour une autorité et 4 096 déclencheurs de données au total. Des index par sujet exact et par famille d’événements sélectionnent les candidats dans l’ordre canonique des identifiants. Une transaction d’origine peut provoquer au plus 256 exécutions de déclencheurs de données, cascades comprises. Une chaîne de déclencheurs peut atteindre la profondeur fixée par le paramètre `smart_contract.execution_depth`, qui est de 3 par défaut. Chaque vérification de filtre indexé, chaque exécution de déclencheur, chaque instruction native et chaque instruction de la VM consomment le même budget de gaz du bloc.

L’exécution d’un déclencheur est atomique avec la transaction qui a émis l’événement correspondant. Si un déclencheur autorisé échoue, dépasse sa limite de déclenchements ou de profondeur d’exécution, ou épuise son gaz, Iroha annule à la fois les effets du déclencheur et la transaction d’origine.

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
