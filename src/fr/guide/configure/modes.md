---
translation_locale: fr
translation_source: /guide/configure/modes.md
translation_source_hash: 2bb65481ee6ad963026f24e24e51df0a7f68323b29b3ee4286827066dff1752f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Blockchains publiques et privées {#public-and-private-blockchains}

Iroha peut fonctionner dans des configurations variées. En tant qu’administrateur de votre propre réseau, vous décidez quel exécuteur et quelle politique de permissions déterminent si une transaction est acceptée.

Les profils courants sont les réseaux _privés_ à permissions et les réseaux _publics_, plus ouverts. Les deux se configurent par l’état de genèse et la politique de l’exécuteur, et non par des binaires de nœud distincts.

Voici les principales différences entre ces deux cas d’usage.

## Permissions {#permissions}

Dans une blockchain _publique_, la plupart des comptes ont le même ensemble de permissions. Dans une blockchain _privée_, chaque compte ne reçoit que ses permissions explicites.

::: info

Consultez la [section consacrée aux permissions](/fr/blockchain/permissions.md) pour plus de détails.

:::

## Pairs {#peers}

Une blockchain _publique_ fonctionne généralement en mode `npos`, où des élections choisissent les validateurs parmi les candidats qui ont engagé une mise. Une blockchain _privée_ fonctionne généralement en mode `permissioned`, où les validateurs inscrits dans la genèse restent fixes.

::: info

Consultez [Gestion des pairs](peer-management.md) pour plus de détails.

:::

## Enregistrer des comptes {#registering-accounts}

Selon la façon dont vous configurez votre [bloc de genèse (`genesis.json`)](genesis.md), l’enregistrement d’un compte peut se dérouler de deux manières. Pour comprendre pourquoi, parlons d’abord des permissions.

L’exécuteur sélectionné définit les contrôles de permission qui s’appliquent. Vous pouvez accorder les [jetons de permission](/fr/blockchain/permissions.md) par défaut dans la genèse pour former un réseau privé géré par un administrateur ou un réseau plus ouvert. Une fois ces permissions actives, le processus d’enregistrement des comptes est différent.

Les politiques d’enregistrement publiques et privées diffèrent généralement :

- Une politique d’enregistrement _publique_ accepte les enregistrements de compte de tout utilisateur admissible[^1]. L’exécuteur par défaut fonctionne ainsi : tout compte enregistré qui peut payer les frais de transaction peut enregistrer un autre compte.

- Une politique d’enregistrement _privée_ peut autoriser un seul compte ou un seul contrat intelligent à soumettre des enregistrements. Une politique personnalisée peut limiter l’enregistrement à une fenêtre de temps. Elle peut aussi exiger que l’auteur de la soumission dépense un jeton dont l’offre est fixe, car aucune autorité n’a la permission d’en émettre davantage.

Une instruction `Register<Account>` provient toujours d’un compte qui existe déjà. Pour restreindre les comptes qui peuvent la soumettre, installez un exécuteur personnalisé.

::: info

Les modes public et privé sont des choix d’exécuteur et de politique de genèse. Tous deux utilisent le même binaire de nœud. Examinez l’exécuteur sélectionné et les permissions de genèse avant d’exploiter un réseau ouvert.

:::

Consultez la section sur les [instructions](/fr/blockchain/instructions.md#un-register) pour en savoir plus sur les instructions `Register<Account>`.

[^1]: `Register<Account>` crée l’état du registre pour un `AccountId` canonique et sans domaine ; le routage par domaine et les alias sont gérés séparément.
