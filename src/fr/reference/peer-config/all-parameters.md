---
translation_locale: fr
translation_source: /reference/peer-config/all-parameters.md
translation_source_hash: fb201380cb5aad8ff02301397409bb8124b8a790ce448095d0d03060f447e570
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# Tous les paramètres du nœud {#all-node-settings}

Cette page énumère tous les paramètres qu’un nœud `iroha3d` accepte. La liste est générée à partir du code source de la configuration, dans la révision d’Iroha que ce site documente ; elle contient donc aussi les paramètres dont peu de nœuds ont besoin.

La plupart des nœuds ne définissent que leurs adresses et leurs clés. Si vous écrivez votre premier fichier de nœud, commencez plutôt par ces pages :

- [Configurer Iroha](./index.md) explique comment écrire et combiner les fichiers.
- [Paramètres de configuration](./params.md) explique les paramètres courants avec des exemples.

## Lire une entrée {#read-an-entry}

| Élément | Signification |
| ----------- | --------------------------------------------------------------------------------- |
| Paramètre | `torii.address` est la clé `address` de la table `[torii]` |
| `[]` | Le nom qui précède est une liste de tables. Écrivez une table `[[name]]` pour chaque entrée |
| Type | La nature de la valeur. Si l’ensemble des valeurs est fixe, la colonne les énumère toutes |
| Environnement | Une variable d’environnement pour la valeur. Un nœud que vous démarrez avec `--config` l’ignore |

La colonne **Valeur par défaut** contient une valeur ou l’un de ces mots :

| Mot | Signification |
| ---------- | --------------------------------------------------------------------------------------------- |
| `required` | Vous devez définir le paramètre. Dans une table facultative, cela ne s’applique que si votre fichier contient cette table |
| `none` | Le paramètre est facultatif et n’a aucune valeur tant que vous ne le définissez pas |
| `as below` | La table tire ses valeurs par défaut de ses propres paramètres, qui la suivent dans la liste |
| `derived` | Le nœud calcule la valeur par défaut, par exemple à partir d’un autre paramètre ou d’une constante du protocole |

Les descriptions sont en anglais, car elles proviennent du code source.

## Chercher un paramètre {#find-a-setting}

<ConfigReferenceTable />

Les mêmes données sont disponibles sous forme de fichier pour les scripts : [`config-parameters.json`](https://docs.iroha.tech/config-parameters.json).

## Paramètres absents de cette liste {#settings-outside-this-list}

Trois groupes de valeurs ressemblent à des paramètres de nœud, mais ont leur place ailleurs :

- **Les règles que tous les validateurs partagent**, comme le temps de bloc et les limites de transaction, sont des paramètres de la chaîne. Elles sont d’abord définies dans le [bloc de genèse](/fr/reference/genesis.md), puis se modifient avec [`SetParameter`](/fr/blockchain/instructions.md#setparameter).
- **Les paramètres du client** se trouvent dans un autre fichier. Voir [Configuration du client](/fr/guide/configure/client-configuration.md).
- **Les options d’un seul démarrage**, comme celles de vérification et de récupération, sont des options de ligne de commande. Voir la [`iroha3d` CLI](/fr/reference/iroha3d-cli.md).

## Paramètres inconnus, renommés et supprimés {#unknown-renamed-and-removed-settings}

Iroha n’ignore pas un paramètre qu’il ne connaît pas. Un nœud doté d’un tel paramètre ne démarre pas, et l’erreur indique le nom du paramètre :

```text
unknown parameter: `torii.adress`
```

La même règle s’applique lorsqu’une version renomme ou supprime un paramètre. L’ancien nom cesse de fonctionner dans cette version :

- Il n’y a aucune période pendant laquelle les deux noms fonctionnent.
- Il n’y a ni alias pour l’ancien nom ni avertissement avant le changement.
- Le nœud ne démarre jamais en laissant de côté une partie de votre configuration.

Vous voyez donc le changement lorsque vous vérifiez le fichier, avant que le nœud ne fonctionne avec un comportement différent.

### Vérifier vos fichiers avant une mise à niveau {#check-your-files-before-an-upgrade}

1. Installez le nouveau `iroha3d` à côté de l’actuel. Ne remplacez pas encore le binaire du nœud en cours d’exécution.
2. Vérifiez la configuration de chaque nœud avec le nouveau binaire :

   ```bash
   ./iroha3d-new --config config.toml --check-config
   ```

3. Pour chaque erreur, cherchez le paramètre dans la liste ci-dessus. Corrigez ensuite le nom ou supprimez le paramètre.
4. Répétez la vérification jusqu’à ce qu’elle affiche `Ready`.
5. Exécutez [`--check-replay`](/fr/reference/iroha3d-cli.md#arg-check-replay) sur un nœud arrêté pour confirmer que le nouveau binaire reproduit ses blocs.

Conservez la configuration dans un système de gestion de versions. Lorsqu’un nœud ne démarre pas, vous pouvez alors voir quel paramètre a changé.
