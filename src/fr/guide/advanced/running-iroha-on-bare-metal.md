---
translation_locale: fr
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Exécuter Iroha directement sur la machine hôte {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Suivez cette procédure lorsque vous voulez exécuter les pairs directement sur les machines hôtes plutôt qu’avec Docker Compose. Kagami écrit une genèse, des configurations de pair, une configuration de client et des scripts de démarrage et d’arrêt cohérents entre eux.

## 1. Compiler les binaires {#_1-build-the-binaries}

Depuis l’espace de travail Iroha en amont :

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Cette commande produit :

- `target/release/iroha3d` pour le démon du pair
- `target/release/iroha` pour la CLI
- `target/release/kagami` pour générer les clés, la genèse, les réseaux locaux et les réseaux

## 2. Générer un réseau local {#_2-generate-a-local-network}

Générez un réseau local Iroha 3 de quatre pairs :

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Le répertoire de sortie doit être nouveau ou vide. Il contient ensuite les fichiers générés `genesis.json` et `genesis.signed.nrt`, un fichier `peerN.toml` par pair, `client.toml`, des scripts utilitaires et un `README.md` généré avec les commandes exactes pour cet ensemble. Les clés et l’état de chaque pair se trouvent dans `nodes/peerN/`.

Le pair `0` sert Torii sur le port 8080 et le P2P sur le port 1337. Chaque pair suivant utilise le port suivant. Utilisez `--base-api-port` et `--base-p2p-port` pour les modifier.

::: tip

`kagami localnet up` crée et démarre un réseau de quatre validateurs que Kagami gère pour vous. Il conserve le registre entre les exécutions. Utilisez `kagami localnet status`, `logs` et `down` pour l’exploiter, et `kagami localnet reset <NAME>` pour le mettre définitivement hors service.

:::

## 3. Démarrer les pairs {#_3-start-peers}

Pour un réseau local jetable généré, utilisez le script généré :

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

Définissez `IROHAD_BIN` pour choisir le binaire `iroha3d` que le script démarre. Chaque pair écrit son journal dans `peerN.log`.

Si vous devez intégrer chaque pair à un gestionnaire de processus comme systemd, démarrez chacun d’eux avec `iroha3d --config <file>`. Séparez pour chaque pair le fichier de configuration, les clés privées, le répertoire de stockage et les ports.

## 4. Exploiter le réseau {#_4-operate-the-network}

Utilisez la configuration client générée :

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

Arrêtez le réseau local généré avec :

```bash
bash ./localnet/stop.sh
```

## 5. Exécuter les pairs sur des hôtes distincts {#_5-run-peers-on-separate-hosts}

Un réseau local garde toutes les clés sur une seule machine ; ne l’utilisez donc que pour le développement. Pour des hôtes distincts, exécutez `kagami node init` sur chacun d’eux et `kagami network create` une seule fois. Aucune clé privée ne quitte son hôte. Suivez [Créer les premiers validateurs](/fr/guide/configure/peer-management.md#create-the-first-validators).

Le premier démarrage d’un nouveau réseau nécessite une option supplémentaire :

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

N’ajoutez pas cette option à l’unité systemd. Tous les démarrages suivants utilisent uniquement :

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. Notes pour la production {#_6-production-notes}

- Générez de nouvelles clés privées pour la production et stockez-les en dehors du dépôt.
- Donnez à chaque pair le même `network.toml` et le même fichier de genèse signée, afin que tous s’accordent sur les validateurs et leurs preuves de possession.
- Exécutez `iroha3d --config <file> --check-config` avant chaque démarrage avec un fichier modifié.
- Excluez des sauvegardes les enregistrements de sûreté du consensus (`kura-sumeragi-records` dans le répertoire d’état). La restauration d’un ancien enregistrement pourrait permettre à un validateur de voter deux fois.
- Ne liez les adresses d’écoute aux interfaces locales de l’hôte que si le pair ne doit pas être accessible depuis d’autres machines.
- Utilisez un proxy inverse ou un pare-feu pour l’exposition de Torii, l’authentification de base, TLS et la limitation du débit.
- Ne modifiez pas la genèse ni la liste des validateurs sur un seul pair. Elles sont fixées pour toute la durée de vie du réseau.

Pour le développement local en conteneurs, suivez la procédure Docker Compose de [Lancer Iroha 3](../../get-started/launch-iroha.md).
