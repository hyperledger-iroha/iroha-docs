---
translation_locale: fr
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Utiliser les binaires d’Iroha {#working-with-iroha-binaries}

Cette page explique ce que fait chaque programme Iroha, et comment le compiler et l’exécuter.

Le travail d’un opérateur Iroha 3 s’articule autour de quatre binaires principaux :

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad) pour exécuter un démon de pair
- `iroha3d_taira` pour lancer le validateur Taira canonique
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli) pour la CLI et les commandes d’opérateur
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami) pour les clés, la genèse, les réseaux locaux et les profils

Le dépôt contient aussi des outils destinés à des tâches précises :

| Binaire | Rôle |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | Gérer les [paquets Kotodama](/fr/guide/tutorials/musubi.md) |
| `koto` | Compiler et tester des contrats Kotodama, et assurer la prise en charge du langage dans les éditeurs |
| `iroha_monitor` | Surveiller plusieurs pairs depuis un terminal |
| `izanami` | Exécuter des [tests de chaos](/fr/guide/advanced/chaos-testing.md) sur un réseau de pairs de test |

## Compiler à partir des sources {#build-from-source}

Depuis la racine de l’espace de travail en amont :

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Les binaires de version sont ensuite disponibles dans `target/release/`.

Compilez `kagami` et `iroha3d` à partir de la même copie de travail. `kagami localnet up` exécute le binaire `iroha3d` situé à côté de lui et en refuse un qui provient d’autres sources.

Pour examiner l’ensemble des commandes :

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Exécuter directement depuis le dépôt {#run-directly-from-the-repository}

Si vous ne voulez rien installer globalement, utilisez `cargo run` :

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Image Docker {#docker-image}

L’espace de travail en amont utilise `kagami localnet generate` et `kagami docker` pour générer des fichiers Docker Compose qui correspondent au code extrait. L’image doit être construite à partir de la même révision Git que Kagami. Construisez-en une avec un tag local :

```bash
docker build -t hyperledger/iroha:dev .
```

Exécutez la CLI dans un conteneur :

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

Exécutez Kagami dans un conteneur :

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

Pour démarrer des pairs, générez d’abord un réseau local et un fichier Compose :

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Les fichiers de `./localnet` contiennent des clés privées. L’ID d’utilisateur qui exécute le démon dans le conteneur doit être propriétaire des répertoires de nœud. Sous Linux, `scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` prépare un projet avec les bons propriétaires.

Suivez le guide [Lancer Iroha 3](/fr/get-started/launch-iroha.md#docker-kit) pour compiler et lancer quatre validateurs dans Docker avec des binaires issus de la même révision.

Si vous n’avez pas besoin de conteneurs, `kagami localnet up` démarre et gère directement un réseau de quatre validateurs.

## Quel binaire utiliser ? {#which-binary-should-i-use}

- Utilisez `iroha3d` lorsque vous démarrez ou exploitez des pairs en dehors de la version publique du validateur Taira.
- N’utilisez `iroha3d_taira --sora` que pour le déploiement canonique d’un validateur Taira ; il impose le profil de chaîne, de stockage et de signataire d’exécution de Taira. Il ne fonctionne que sur les systèmes Unix.
- Utilisez `iroha` lorsque vous devez interroger le registre, soumettre des transactions ou examiner les points de terminaison d’opérateur.
- Utilisez `kagami` lorsque vous avez besoin de clés, de manifestes de genèse, d’ensembles de profils ou de ressources de réseau local.
