---
translation_locale: fr
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Configuration et gestion {#configuration-and-management}

La configuration d’Iroha comporte trois couches qui font autorité :

- la **genèse signée**, qui fixe l’identité de la chaîne, les premiers validateurs et les réglages de consensus que tous les pairs doivent partager
- la **configuration locale des pairs et des clients**, stockée dans des fichiers TOML et lue au démarrage du processus
- la **configuration sur la chaîne**, modifiée par des transactions avec [`SetParameter`](/fr/blockchain/instructions.md#setparameter)

Utilisez la configuration locale pour l’identité du nœud, les adresses, la journalisation, le stockage et les clés de signature des clients. Utilisez la configuration sur la chaîne pour les valeurs sur lesquelles le réseau doit s’accorder et qui doivent être rejouées de façon déterministe.

Le comportement en production doit provenir de ces couches de configuration. `iroha3d` ne lit pas de valeurs de configuration dans les variables d’environnement lorsque vous passez `--config`. Les programmes clients acceptent en revanche quelques [remplacements par variables d’environnement](/fr/guide/configure/client-configuration.md#environment-overrides).

## Contenu d’un fichier de nœud {#what-goes-in-a-node-file}

Un fichier de nœud n’a besoin que des valeurs qui diffèrent d’un nœud à l’autre. `kagami node init` en écrit un complet :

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

- `extends` charge d’abord un autre fichier TOML. Les valeurs du fichier actuel l’emportent.
- `data_dir` est le répertoire du nœud. Les clés privées sont lues dans `<data_dir>/secrets/`, et l’état du registre est stocké sous `<data_dir>/state/`.
- `network.toml` est le même fichier sur tous les nœuds. `kagami network create` l’écrit avec l’ID de chaîne, la liste des validateurs, les réglages de genèse et tous les réglages que la genèse signée fixe.

Tout le reste a une valeur par défaut. Les clés inconnues sont rejetées ; un réglage mal orthographié arrête donc le nœud au lieu d’être ignoré.

<FlowScene name="configLayers">

1. Le nœud part des valeurs par défaut intégrées à `iroha3d`.
2. `network.toml` ajoute les valeurs que tous les nœuds partagent.
3. `config.toml` ajoute les valeurs de ce nœud et l’emporte sur les deux.
4. Le nœud compare le résultat à la genèse signée.
5. S’ils concordent, le nœud démarre. Sinon, il refuse de démarrer et indique la différence.

</FlowScene>

## Réglages fixés par la genèse {#settings-fixed-by-genesis}

La genèse signée fixe `chain` et les réglages de consensus des sections `nexus`, `gov` et `oracle`. Si le fichier d’un nœud donne à l’un d’eux une valeur différente, le nœud refuse de démarrer. La cadence des blocs et le mode de consensus proviennent aussi de la genèse ; il n’existe de réglage de nœud pour aucun des deux.

Vérifiez un fichier avant de démarrer le nœud :

```bash
iroha3d --config node/config.toml --check-config
```

Lorsque `nexus-amx-context.v1.bin` se trouve à côté du fichier de genèse signé, le rapport désigne chaque champ `nexus` qui diffère et affiche les deux valeurs :

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## Modifier des réglages {#changing-settings}

| Pour modifier | Procédez ainsi |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Adresses, stockage, journalisation, files d’attente | Modifiez le fichier du nœud, exécutez `--check-config` et redémarrez ce nœud |
| Paramètres de la chaîne | Soumettez [`SetParameter`](/fr/blockchain/instructions.md#setparameter) depuis un compte doté de `CanSetParameters` |
| ID de chaîne, validateurs de genèse, cadence des blocs | Créez un nouveau réseau avec une nouvelle genèse signée |

Les principaux points d’entrée de la configuration sont :

- [Genèse](/fr/guide/configure/genesis.md)
- [Configuration du client](/fr/guide/configure/client-configuration.md)
- [Clés pour le déploiement d’un réseau](/fr/guide/configure/keys-for-network-deployment.md)
- [Gestion des pairs](/fr/guide/configure/peer-management.md)
- [Exécuter directement sur la machine hôte](/fr/guide/advanced/running-iroha-on-bare-metal.md)
- [Référence de la configuration des pairs](/fr/reference/peer-config/index.md)
