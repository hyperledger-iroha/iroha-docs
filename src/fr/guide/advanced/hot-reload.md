---
translation_locale: fr
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 5fc2eacb2a5e357149282c74e041563625536421227185dd4668476ce3431ed5
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Recharger Iroha à chaud dans un conteneur Docker {#hot-reload-iroha-in-a-docker-container}

N’utilisez le rechargement à chaud que pour le débogage local. Pour le développement local ordinaire, préférez recompiler l’image ou redémarrer la pile Docker Compose générée à partir d’un nouvel ensemble Kagami.

## Remplacer le binaire du pair {#replace-the-peer-binary}

Compilez un binaire de démon Linux depuis l’espace de travail en amont. La cible doit correspondre au type de CPU et à la bibliothèque C de l’image, par exemple :

```bash
cargo build --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
```

Copiez-le dans un conteneur de pair en cours d’exécution, puis redémarrez ce conteneur :

```bash
docker cp target/x86_64-unknown-linux-gnu/release/iroha3d <container>:/usr/local/bin/iroha3d
docker restart <container>
```

Tous les pairs doivent exécuter la même révision d’Iroha. Des pairs dont le protocole ou la politique d’exécution diffère refusent de se connecter entre eux.

Utilisez `docker ps` pour confirmer le nom du conteneur. Dans la pile générée, les conteneurs de pair sont définis par `./docker-compose.yml`.

## Finaliser une nouvelle genèse dans un réseau jetable {#recommit-genesis-in-a-disposable-network}

Un pair ne finalise la genèse que si son stockage est vide. Pour un réseau Docker jetable, arrêtez la pile, supprimez l’ancien ensemble généré avec son état, générez un nouvel ensemble, puis redémarrez :

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Cette opération supprime le registre de l’ancien réseau. Conservez le fichier Compose en dehors du répertoire de l’ensemble généré, comme dans l’exemple. `kagami docker` ne prend en charge que les validateurs BLS-normal, le type par défaut de `localnet generate`.

Ne remplacez pas la genèse d’un réseau dont l’état doit être conservé.

## Utiliser une configuration personnalisée {#use-custom-configuration}

La configuration des pairs est au format TOML. L’ensemble généré contient un fichier par pair, de `peer0.toml` à `peer3.toml`. Le fichier Compose intègre chacun d’eux avec son hash, et monte les clés et l’état du pair depuis `./localnet/nodes/`.

Pour changer un paramètre, modifiez le fichier du pair dans `./localnet`, exécutez de nouveau `kagami docker` avec `--force`, puis redémarrez la pile. Ne modifiez pas la copie qui se trouve dans un conteneur. Gardez les fichiers générés ensemble : un nœud refuse une configuration qui ne correspond pas à sa genèse signée.
