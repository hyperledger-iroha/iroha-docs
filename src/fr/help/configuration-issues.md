---
translation_locale: fr
translation_source: /help/configuration-issues.md
translation_source_hash: f351249e7285c7dda7568a2ac4c0baf00e04eba62b246634e6974040d2d84ed5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Résoudre les problèmes de configuration {#troubleshooting-configuration-issues}

Laissez d’abord le démon vérifier la configuration. Il signale le premier problème et ne démarre pas le nœud :

```bash
iroha3d --config node/config.toml --check-config
```

Valide la configuration résolue et les éléments de genèse disponibles, puis se termine sans ouvrir de socket réseau. Le démon affiche `Ready` lorsque la configuration et la genèse sont valides, ou `Pending` lorsque la configuration est valide mais que le bloc de genèse n’est pas disponible localement. Comme lors d’un démarrage réel, une identité de transport SoraNet ou de streaming manquante est d’abord créée.

[Vérifier les clés](./overview.md#check-the-keys)

## Genèse obsolète dans une configuration Docker Compose {#outdated-genesis-on-a-docker-compose-setup}

Lorsque vous utilisez la version Docker Compose d’Iroha, il peut arriver que l’un des conteneurs de pair échoue avec l’erreur `Error occurred while reading genesis block` ou `Signed genesis policy mismatch`. Cela signifie généralement que le pair, le fichier de genèse signé et la configuration générée proviennent de révisions différentes d’Iroha ou d’exécutions différentes de Kagami.

Recherchez la cause de l’échec avec ces étapes :

1. Utilisez `docker ps` pour vérifier les conteneurs actuels. Selon le profil généré, vous verrez généralement des conteneurs `hyperledger/iroha:dev`. Le profil Docker Compose par défaut contient quatre conteneurs de pair, mais votre `docker-compose.yml` généré peut être différent.

2. Consultez les journaux et cherchez l’une de ces erreurs. Si vous avez démarré Iroha en mode démon avec `docker compose up -d`, utilisez la commande `docker compose logs`.

La façon de résoudre ce problème dépend de l’usage que vous faites d’Iroha. S’il s’agit d’une simple démonstration et que vous n’avez pas besoin de conserver les données des pairs, arrêtez la pile, supprimez l’ancien ensemble généré avec son état, et générez-en un cohérent avec Kagami. Compilez l’image et Kagami à partir de la même révision d’Iroha :

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

Redémarrez ensuite, et utilisez le fichier `./localnet/client.toml` régénéré.

Si vous devez conserver le registre, ne touchez pas aux fichiers de genèse. Remettez en place exactement les fichiers `genesis.signed.nrt` et `genesis.expected_hash` et la configuration de pair avec lesquels le réseau a été créé, puis redémarrez le pair. Ne supprimez pas son répertoire `state`.

::: info

Vous ne pouvez pas remplacer la genèse d’un réseau en service. Une genèse signée différente crée un réseau différent.

:::

## Divergence de politique avec la genèse signée {#signed-genesis-policy-mismatch}

Cette erreur signifie qu’un réglage de consensus du fichier du nœud diffère de la valeur inscrite dans la genèse signée. Demandez au nœud lequel :

```bash
iroha3d --config node/config.toml --check-config
```

Si `nexus-amx-context.v1.bin` se trouve à côté du fichier de genèse signé, le rapport indique chaque champ `nexus` qui diffère. Restaurez le fichier partagé `network.toml` fourni avec le réseau. Si le rapport n’indique aucun champ `nexus`, vérifiez `chain`, `gov` et `oracle`.

## Paramètres inconnus {#unknown-parameters}

`iroha3d` rejette les clés qu’il ne connaît pas. Corrigez l’orthographe ou supprimez la clé. Pour voir quel fichier a fourni chaque valeur, ajoutez `--trace-config`.

## Format multihash des clés privées et publiques {#multihash-format-of-private-and-public-keys}

Si vous regardez la [configuration du client](/fr/guide/configure/client-configuration.md), vous remarquerez que les clés y sont données au [format multi-hash](https://github.com/multiformats/multihash).

Copiez une clé exactement telle que Kagami ou la CLI l’a affichée. Les premiers caractères indiquent l’algorithme et la longueur de la clé ; ne les supprimez donc pas :

| Préfixe | Algorithme de clé publique |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

Voici les erreurs les plus courantes :

- **Décoder la chaîne vous-même.** Transmettez le texte à l’analyseur de clés du SDK. Les chiffres hexadécimaux qui suivent le préfixe sont la clé brute, mais l’analyseur a besoin du préfixe.
- **Confondre les deux clés.** Une clé privée a un préfixe différent de celui de la clé publique du même algorithme.
- **Utiliser des clés qui ne vont pas ensemble.** Les clients et les nœuds comparent les deux clés lorsqu’ils chargent la configuration, et refusent de démarrer si elles ne correspondent pas.

Un analyseur accepte toute clé bien formée. Il ne peut pas vous signaler qu’une clé appartient à un autre compte. Si les clés se chargent mais que les transactions sont rejetées, vérifiez que le compte est enregistré sur ce réseau.
