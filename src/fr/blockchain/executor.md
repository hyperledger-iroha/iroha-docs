---
translation_locale: fr
translation_source: /blockchain/executor.md
translation_source_hash: e7bcad33772d6aa1efdb225a6a09b69c5affed858f621e28ca5d9b6a6b433c3e
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Exécuteur et politique de permissions {#executor-and-permission-policy}

L’exécuteur décide de ce que chaque compte peut faire. Il vérifie chaque instruction d’une transaction, et chaque requête, avant que le registre ne l’exécute. Une seule instruction rejetée entraîne le rejet de toute la transaction.

Cette page montre comment fonctionne une opération protégée, comment choisir entre un octroi et un nouvel exécuteur, et ce qu’il faut examiner avant de remplacer l’exécuteur. Pour le modèle de permissions lui-même, lisez d’abord [Permissions](/fr/blockchain/permissions.md).

## Fonctionnement d’une opération protégée {#how-a-protected-operation-works}

Supposons que Bob veuille modifier les métadonnées du compte d’Alice :

1. Bob signe une transaction contenant une instruction `SetKeyValue` pour le compte d’Alice.
2. L’exécuteur constate que Bob n’est pas propriétaire du compte. Il cherche la permission `CanModifyAccountMetadata` avec le compte d’Alice dans sa charge utile.
3. Bob ne l’a pas, ni directement ni par un rôle. L’exécuteur rejette la transaction, et rien ne change.
4. Alice signe une instruction `Grant` qui accorde cette permission à Bob. Elle peut le faire parce qu’elle est propriétaire de l’objet que la permission désigne.
5. Bob envoie de nouveau sa transaction. L’exécuteur trouve la permission et autorise la transaction.
6. Alice peut retirer la permission avec `Revoke` à tout moment.

Aucune étape n’a modifié l’exécuteur. Alice a seulement changé qui détient une permission. La recette [Permissions et rôles](/fr/cookbook/permissions-and-roles.md) exécute ces étapes avec la CLI et avec Rust.

## Choisir la plus petite modification {#choose-the-smallest-change}

Commencez en haut de ce tableau et arrêtez-vous à la première ligne qui répond à votre besoin :

| Vous voulez | Utilisez | Qui décide |
| --- | --- | --- |
| Permettre à un compte de faire une chose de plus | `Grant` avec un jeton de permission | Le propriétaire de l’objet ou un détenteur du jeton |
| Donner le même accès à plusieurs comptes | Un [rôle](/fr/blockchain/permissions.md#permission-groups-roles) | Un détenteur de `CanManageRoles` |
| Exiger plusieurs personnes pour une action | Un [compte multisignature](/fr/cookbook/multisig.md) qui détient la permission | Les membres, par quorum |
| Ajouter votre propre règle à votre propre application | Un [contrat](#let-a-contract-manage-access) avec sa propre permission | Le propriétaire du contrat |
| Fixer une limite pour un actif | Une [politique d’actif](/fr/blockchain/assets.md) | Le propriétaire de la définition d’actif |
| Changer ce que tout le réseau autorise | [Un nouvel exécuteur](#replace-the-executor) | Un détenteur de `CanUpgradeExecutor` |

Un octroi suffit lorsque la règle existe déjà et que seule la liste des comptes change. Un contrat suffit lorsque la règle est nouvelle, mais ne s’applique qu’aux appels de ce contrat. Il ne vous faut un nouvel exécuteur que si le réseau doit refuser ou autoriser des instructions d’une autre manière pour tout le monde.

## Laisser un contrat gérer l’accès {#let-a-contract-manage-access}

Un contrat peut définir ses propres permissions et les accorder. Dans cet exemple, tout le monde peut rejoindre un club, mais seuls les membres peuvent entrer :

<<< @/public/examples/contracts/club.ko{kotodama}

Deux comptes agissent ici, et chacun a besoin de son propre droit :

- **L’appelant.** `authorize(Member)` fait vérifier par le réseau que l’appelant détient la permission `Member` du contrat. Sans elle, la fonction ne s’exécute pas.
- **Le contrat.** Les modifications du registre sont effectuées par le compte propre au contrat, et non par l’appelant. Pour accorder `Member`, ce compte doit lui-même détenir `Member`. Le propriétaire du contrat la lui accorde une fois après le déploiement.

`Member` n’est valable que pour ce contrat. Elle ne donne aucun accès aux actifs, aux comptes ni aux autres contrats ; une erreur dans le contrat ne peut donc pas affaiblir les règles du réseau. Pour l’octroi lui-même, voir [Contrats intelligents](/fr/blockchain/smart-contracts.md).

## Remplacer l’exécuteur {#replace-the-executor}

Un réseau démarre avec l’exécuteur intégré. Celui-ci fait partie d’`iroha3d` et vérifie chaque instruction par rapport aux [jetons de permission](/fr/reference/permissions.md). Dans la genèse, `"executor": null` le sélectionne.

Un exécuteur personnalisé est un programme pour la machine virtuelle d’Iroha (IVM). Il peut se trouver dans la genèse, ou un compte doté de `CanUpgradeExecutor` peut l’installer plus tard avec l’instruction `Upgrade`.

::: danger Votre programme remplace les contrôles de permission intégrés

Après une mise à niveau, le nœud demande uniquement à votre programme si une instruction est autorisée. Les contrôles intégrés de `CanTransferAsset`, de `CanModifyAccountMetadata` et de la plupart des autres jetons ne s’exécutent plus. Un programme qui répond toujours « oui » permet à n’importe quel compte de faire presque tout, y compris de déplacer les actifs d’autrui.

Le fichier `defaults/executor.to` du dépôt Iroha est un programme de ce type. Il existe pour les tests. Ne l’installez jamais sur un réseau qui contient des actifs de valeur.

:::

Quelques règles font partie du nœud et restent actives avec n’importe quel exécuteur :

- les règles de propriété des séquestres et des verrous d’actifs
- l’autorisation des déploiements de contrats et des permissions de contrat
- les contrôles de confidentialité des alias de compte et des requêtes protégées. Votre programme peut refuser davantage de requêtes, mais il ne peut pas autoriser une requête que le nœud refuse

### Ce que reçoit le programme {#what-the-program-receives}

Le nœud exécute un seul programme à trois fins : vérifier une instruction, vérifier une requête et installer le programme lui-même.

| But | Entrée | Résultat attendu |
| --- | --- | --- |
| Vérifier une instruction | Le signataire, l’en-tête du dernier bloc, l’instruction | Autorisée, ou refusée avec une raison |
| Vérifier une requête | Le signataire, l’en-tête du dernier bloc, la requête | Autorisée, ou refusée avec une raison |
| Installation | Le signataire, l’en-tête du bloc actuel | Un nouveau modèle de données facultatif, ou refusée |

Le programme n’a pas accès au registre. Il ne peut pas lire les soldes, les rôles ni les permissions d’un compte. Il ne peut donc pas vérifier les jetons de permission comme le fait l’exécuteur intégré. Il convient aux règles qui ne dépendent que du signataire et du contenu de l’instruction, comme « seuls ces comptes peuvent enregistrer des actifs ».

Le programme doit aussi respecter les [limites de l’exécuteur](/fr/reference/genesis.md) définies sur la chaîne : `fuel`, `memory` et `execution_depth`. Un programme qui consomme trop de carburant refuse l’instruction avec `TooComplex`.

::: info État actuel des outils

Iroha n’a pas encore de compilateur ni de SDK pour des exécuteurs complets. Kotodama produit des contrats, pas des exécuteurs. Vous devez produire vous-même le bytecode IVM ainsi que ses entrées et sorties Norito. La plupart des réseaux devraient donc conserver l’exécuteur intégré et utiliser des contrats pour leurs propres règles.

:::

### L’installer {#install-it}

Examinez d’abord les permissions, les paramètres et les instructions actuels :

```bash
iroha --config ./localnet/client.toml ops executor data-model
```

Installez ensuite le nouveau programme avec un compte qui détient `CanUpgradeExecutor` :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  ops executor upgrade --path ./executor.to
```

Cette commande n’attend pas le résultat. Elle se termine sans erreur même si le réseau refuse la mise à niveau. Vérifiez le résultat avec le hash qu’elle affiche :

```bash
iroha --config ./localnet/client.toml tx status --hash '<HASH>'
iroha --config ./localnet/client.toml tx get --hash '<HASH>'
```

`tx status` affiche `Applied` après une mise à niveau réussie, et `Rejected` après une mise à niveau refusée. `tx get` affiche aussi la raison.

La mise à niveau est une seule transaction. Si l’installation échoue, l’ancien exécuteur reste actif. Le réseau refuse la mise à niveau dans les cas suivants :

- Le signataire ne détient pas `CanUpgradeExecutor`. Cette permission ne peut être accordée que dans la genèse ; décidez donc qui la reçoit avant de créer le réseau.
- Un séquestre, un verrou d’actifs ou un engagement similaire est encore ouvert. Il doit se terminer selon les règles que ses parties ont acceptées.
- Le bytecode n’est pas valide, utilise trop de ressources ou refuse sa propre installation.

### Risques {#risks}

| Risque | Que faire |
| --- | --- |
| Le nouveau programme autorise trop de choses | Testez chaque type d’instruction avec un compte qui n’a aucun droit |
| Le nouveau programme refuse trop de choses, y compris le prochain `Upgrade` | Testez une deuxième mise à niveau sur un réseau de test. Si personne ne peut effectuer de mise à niveau, vous ne pourrez pas corriger les règles sur la chaîne |
| Des applications s’arrêtent parce qu’une instruction ou un jeton a changé | Comparez le modèle de données avant et après, et prévenez les équipes des applications |
| Une seule clé volée change les règles du réseau | N’accordez `CanUpgradeExecutor` qu’à un compte multisignature |
| Les validateurs sont en désaccord sur un résultat | Le programme doit donner la même réponse sur chaque nœud. Ne dépendez jamais de l’heure locale ni de valeurs aléatoires |

Aucune instruction ne permet de revenir à l’exécuteur intégré. Traitez la mise à niveau comme une modification que vous ne pouvez pas annuler.

## Examiner un changement de politique {#review-a-policy-change}

Utilisez le même examen pour un nouveau rôle, une permission de contrat et un nouvel exécuteur :

1. **Écrivez la règle en une phrase.** Nommez le compte, l’opération et l’objet.
2. **Choisissez la plus petite modification** dans le tableau ci-dessus.
3. **Faites-la examiner par une autre personne.** Cette personne reçoit le code source, et pas seulement le bytecode, le compile de nouveau et compare les hashs.
4. **Testez les deux cas sur un [réseau local](/fr/get-started/launch-iroha.md).** Montrez que le compte prévu réussit et qu’un autre compte est refusé. Testez aussi les opérations qui existaient déjà.
5. **Approuvez-la avec plusieurs signataires.** Notez le hash qu’ils ont approuvé.
6. **Lisez le résultat sur la chaîne** après la modification, et répétez le test de l’étape 4 avec un compte qui doit être refusé.
7. **Surveillez les événements.** Abonnez-vous aux [événements de l’exécuteur, des rôles et des permissions](/fr/blockchain/filters.md), afin que personne ne puisse changer la politique sans être remarqué.

## Pages connexes {#related-pages}

- [Permissions](/fr/blockchain/permissions.md) — les jetons, les rôles et qui peut les accorder
- [Référence des jetons de permission](/fr/reference/permissions.md) — chaque jeton et sa charge utile
- [Référence des instructions](/fr/reference/instructions.md#availability) — les instructions que l’exécuteur intégré autorise
- [Gouvernance](/fr/blockchain/governance.md) — comment un réseau approuve les modifications
- [Permissions et rôles](/fr/cookbook/permissions-and-roles.md) — une recette avec des commandes
