---
translation_locale: fr
translation_source: /guide/advanced/hot-reload.md
translation_source_hash: 91f0e14003500476c8b367cb9fd9f254a0f431c2eec05f3ae49dd6a312a21df2
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Recharger Iroha à chaud dans un conteneur Docker {#hot-reload-iroha-in-a-docker-container}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

N’utilisez le rechargement à chaud que pour le débogage local. Pour le développement local ordinaire, préférez recompiler l’image ou redémarrer la pile Docker Compose générée à partir d’un nouvel ensemble Kagami.

Suivez le guide [Lancer Iroha 3](/fr/get-started/launch-iroha.md#docker-kit) pour compiler et lancer quatre validateurs dans Docker avec des binaires issus de la même révision.

## Remplacer le binaire du pair {#replace-the-peer-binary}

Compilez un binaire de démon Linux depuis l’espace de travail en amont. La cible doit correspondre au type de CPU et à la bibliothèque C de l’image, par exemple :

```bash
cargo build --locked --release -p irohad --bin iroha3d --target x86_64-unknown-linux-gnu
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
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

Cette opération supprime le registre de l’ancien réseau. Conservez le fichier Compose en dehors du répertoire de l’ensemble généré, comme dans l’exemple. `kagami docker` ne prend en charge que les validateurs BLS-normal, le type par défaut de `localnet generate`.

Ne remplacez pas la genèse d’un réseau dont l’état doit être conservé.

## Utiliser une configuration personnalisée {#use-custom-configuration}

La configuration des pairs est au format TOML. L’ensemble généré contient un fichier par pair, de `peer0.toml` à `peer3.toml`. Le fichier Compose intègre chacun d’eux avec son hash, et monte les clés et l’état du pair depuis `./localnet/nodes/`.

Pour changer un paramètre, modifiez le fichier du pair dans `./localnet`, exécutez de nouveau `kagami docker` avec `--force`, puis redémarrez la pile. Ne modifiez pas la copie qui se trouve dans un conteneur. Gardez les fichiers générés ensemble : un nœud refuse une configuration qui ne correspond pas à sa genèse signée.
