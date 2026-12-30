---
translation_locale: fr
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Configurer Iroha {#configuring-iroha}

La configuration locale d’un pair est définie dans des fichiers TOML. Elle diffère de la configuration sur la chaîne, modifiée par des instructions [`SetParameter`](/fr/blockchain/instructions.md#setparameter). Le comportement en production doit être représenté dans un fichier de configuration ou un paramètre sur la chaîne ; les variables d’environnement ne servent pas à activer des fonctionnalités.

Cette page montre comment écrire le fichier d’un nœud, le répartir en plusieurs fichiers et vérifier le résultat. Pour une introduction, voir [Configurer un nœud](/fr/guide/configure/overview.md).

Utilisez l’argument [`--config`](../iroha3d-cli#arg-config) de la CLI pour indiquer le chemin du fichier de configuration.

Pour lire les paramètres que le nœud en cours d’exécution expose aux clients, signez [`GET /v1/configuration`](/fr/reference/torii-endpoints.md#operator-request-protocol) avec une clé d’opérateur autorisée. Redémarrez le nœud après avoir modifié son fichier TOML.

`kagami node init` écrit un fichier de nœud qui fonctionne. Le plus petit fichier utile étend un fichier commun à tous les nœuds et y ajoute les valeurs d’un seul nœud :

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## Modèle {#template}

[Paramètres de configuration](./params.md) explique les paramètres courants. [Tous les paramètres du nœud](./all-parameters.md) énumère tous les paramètres et indique ce qu’il advient de ceux qui sont inconnus, renommés ou supprimés.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Composer les fichiers de configuration {#composing-configuration-files}

Les fichiers de configuration TOML possèdent un champ supplémentaire `extends`, qui désigne un ou plusieurs autres fichiers TOML. Il peut contenir un seul chemin ou plusieurs :

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha lit récursivement tous les fichiers indiqués dans `extends` et les compose en couches, où les dernières remplacent les précédentes paramètre par paramètre. Par exemple, à la lecture de `config.toml` :

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

La configuration obtenue prend `chain` dans `a.toml`, `max_content_len` dans `b.toml` et `torii.address` dans `config.toml` (qui remplace la valeur de `b.toml`).

Ces règles s’appliquent également :

- Un chemin dans `extends` part du répertoire du fichier qui le contient.
- Lorsque vous démarrez le nœud avec `--config`, il ne lit pas de valeurs de configuration dans les variables d’environnement.
- Une liste est une seule valeur. Un fichier ultérieur remplace la liste entière.
- Un fichier de nœud peut charger au plus 64 fichiers, sur 32 niveaux de profondeur. Les fichiers ne peuvent pas se référencer en boucle ni être des liens symboliques.

## Dépannage {#troubleshooting}

Vérifiez un fichier sans démarrer le nœud. La commande signale les réglages manquants, incorrects et inconnus :

```bash
iroha3d --config config.toml --check-config
```

Passez l’option [`--trace-config`](../iroha3d-cli#arg-trace-config) à la CLI pour voir une trace de la lecture et de l’analyse de la configuration.
