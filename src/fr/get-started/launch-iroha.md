---
translation_locale: fr
translation_source: /get-started/launch-iroha.md
translation_source_hash: 291db8aa03054f2f8c991a2fd686800884a95e9f8449e832742c8e564c29f696
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+reviewed-supplemental-naming-link+codex
---

# Démarrer Iroha 3 {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Cette page démarre sur votre machine un réseau Iroha 3 jetable de quatre validateurs. À la fin, vous disposez d’un registre en fonctionnement, d’un compte client approvisionné et d’une configuration client que tous les autres tutoriels de ce site peuvent utiliser.

Les binaires de la page [Installer Iroha 3](/fr/get-started/install-iroha.md) doivent se trouver dans votre `PATH`. Exécutez les commandes depuis la racine de la copie de travail d’Iroha.

Il existe trois façons de lancer le réseau :

| Méthode | Choisissez-la si |
| --- | --- |
| [Ensemble généré](#_1-generate-a-local-multi-peer-network) | vous voulez des ports fixes, des configurations lisibles et des scripts que vous maîtrisez |
| [Réseau géré](#managed-network) | vous voulez un réseau en une seule commande et l’emplacement de ses fichiers vous importe peu |
| [Kit Docker](#docker-kit) | vous voulez un téléchargement testé pour une VM Linux, qui vérifie aussi la reprise après l’arrêt d’un validateur |

Les autres pages utilisent l’ensemble généré, car ses chemins et ses ports sont prévisibles.

## 1. Générer un réseau local à plusieurs pairs {#_1-generate-a-local-multi-peer-network}

Générez les configurations et la genèse pour quatre validateurs :

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Le nombre de pairs doit être 4, 7, 10 ou une autre valeur de la forme `3f + 1`, jusqu’à 31. Le répertoire de sortie doit être nouveau ou vide. Il contient :

| Chemin | Contenu |
| --- | --- |
| `client.toml` | le compte client approvisionné ; il paie les frais en XOR (`xor#universal`), peut enregistrer des comptes et déployer des contrats |
| `peer0.toml` à `peer3.toml` | les configurations des validateurs |
| `nodes/peerN/secrets/`, `nodes/peerN/state/` | les clés privées et le registre stocké de chaque validateur |
| `genesis.json`, `genesis.signed.nrt` | le manifeste de genèse et le bloc de genèse signé |
| `genesis.expected_hash` | l’ID de réseau auquel les clients et les pairs doivent correspondre |
| `runtime/operator-signer.key` | la clé des diagnostics réservés aux opérateurs |
| `start.sh`, `stop.sh` | les scripts qui démarrent et arrêtent les validateurs |

::: warning
Le répertoire contient des clés privées. Ne le placez pas sous gestion de versions et ne réutilisez pas ces clés sur un autre réseau.
:::

Pour un test de fumée local et natif, démarrez directement les pairs générés :

```bash
bash ./localnet/start.sh
```

Le script utilise le `iroha3d` compilé avec Kagami. Définissez `IROHAD_BIN` pour utiliser un autre binaire. Chaque validateur écrit son journal dans `./localnet/peerN.log`.

L’ensemble généré par défaut expose :

- les ports P2P des pairs, de `1337` à `1340`
- les ports HTTP de Torii, de `8080` à `8083`
- une configuration client prête à l’emploi dans `./localnet/client.toml`

## 2. Vérifier que le réseau fonctionne {#_2-verify-that-the-network-is-up}

Vérifiez le point de terminaison de statut du premier pair :

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` est la hauteur du registre, `peers` compte les pairs connectés et `queue_size` compte les transactions en attente. Les validateurs ne créent pas de blocs vides ; il est donc normal que la hauteur ne change pas sur un réseau inactif.

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

Attendez la réponse `Ready` avant d’envoyer une transaction. [Dépannage →](/fr/help/overview.md)

Pour lire uniquement la hauteur du registre, utilisez :

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

Vous pouvez aussitôt utiliser la CLI avec la configuration client fournie :

```bash
iroha --config ./localnet/client.toml ledger domain list
```

Un nouveau réseau contient déjà le domaine `universal.universal`. Envoyez une transaction pour confirmer que les validateurs s’accordent sur un nouveau bloc :

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

La commande attend que la transaction soit appliquée, puis affiche son reçu.

::: tip
Laissez le réseau en marche pour le tutoriel de la CLI. Arrêtez-le lorsque vous avez terminé.

[Exploiter Iroha 3 avec la CLI](/fr/get-started/operate-iroha-via-cli.md)
:::

## Autres façons de lancer Iroha {#other-options}

### Réseau géré {#managed-network}

`kagami localnet up` crée les clés et la genèse, démarre quatre validateurs et rend la main lorsque tous les quatre ont finalisé une transaction de test :

```bash
kagami localnet up
kagami localnet status
```

La sortie indique les champs `account` et `client config` du réseau. Transmettez ce chemin au client `iroha` :

```bash
iroha --config '<client config path>' ledger domain list
```

`kagami context show` affiche de nouveau le même chemin par la suite. Les fichiers se trouvent dans un répertoire privé en dehors de votre projet, à raison d’un emplacement par dépôt Git ou espace de travail Musubi. `down` arrête les validateurs et conserve le registre ; le prochain `up` reprend donc là où vous vous étiez arrêté. `kagami localnet reset local` met ce registre hors service, et `kagami localnet logs --peer 0 --follow` affiche le journal d’un validateur.

Ajoutez `--with-storage` lorsque vous créez un réseau qui a aussi besoin d’un stockage local et d’un registre de paquets, par exemple `kagami localnet up registry --with-storage`.

### Docker Compose {#docker-compose}

Sous Linux avec Compose v2, un script utilitaire se sert de l’image publiée pour préparer un projet distinct de quatre validateurs :

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

La configuration du client est `$HOME/iroha-compose/localnet/client.toml`, et les ports sont les mêmes que ci-dessus. Arrêtez d’abord le réseau natif s’il est en cours d’exécution.

Pour écrire un fichier Compose destiné à un ensemble déjà généré, utilisez `kagami docker` avec une image issue de la même révision d’Iroha :

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

Les conteneurs montent `localnet/nodes/` ; l’utilisateur du conteneur doit donc être propriétaire de ces fichiers. Le script utilitaire s’en charge pour vous ; avec la commande manuelle, vous devez le faire vous-même.

### Kit Docker à quatre validateurs {#docker-kit}

Exécutez quatre validateurs Iroha 3 sur une machine virtuelle (VM) Linux pour tester une intégration privée. Vous enverrez une transaction signée, arrêterez un validateur et vérifierez que les trois autres valident une deuxième transaction. Vous obtiendrez un registre autonome à accès restreint. Son raccordement à SORA Nexus en tant qu’espace de données soumis à des règles de gouvernance exige un provisionnement distinct.

#### Préparer la VM {#prepare-the-vm}

Utilisez Linux x86_64 avec Docker Engine, Buildx, Compose v2, Python 3.8 ou version ultérieure, et `unzip`. Votre compte doit avoir accès à Docker. La première compilation nécessite un accès HTTPS sortant à GitHub, Docker Hub, aux miroirs de paquets Debian et à crates.io.

Nous avons compilé et testé le kit sur une VM dotée de six vCPU et de 32 GiB de RAM, avec quelques transactions synthétiques. Dimensionnez le stockage en fonction de la charge et de la durée de conservation des données. Utilisez une seule copie du kit par moteur Docker et laissez libres les ports 18080 à 18083 sur l’interface de bouclage.

[Téléchargez le kit à quatre validateurs](/downloads/iroha-trade-poc.zip). Il contient le lanceur, une liste de dépendances verrouillée et deux correctifs. Le kit compile son validateur et son client à partir du commit Iroha `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb`, et chaque validateur exécute le démon `irohad` de ce commit. Cette compilation est distincte du commit `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, que documentent la [référence `iroha3d`](/fr/reference/iroha3d-cli.md) et le reste de ce site. Depuis le répertoire contenant le téléchargement, vérifiez-le et décompressez-le.

```sh
echo 'b12d450f9f15c0126dfe5eca83cdfad8bc420c779a78f916d374f433a2b3da0e  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

#### Démarrer et vérifier les quatre validateurs {#start-and-verify-all-four-validators}

```sh
python3 poc.py up
python3 poc.py verify
```

Au premier démarrage, le lanceur construit l’image et génère sur la VM l’identifiant de la chaîne, les clés et le bloc de genèse signé. Chaque validateur dispose d’un volume persistant distinct. La vérification signe une transaction de test et attend que les quatre validateurs signalent trois pairs connectés et la même empreinte pour le nouveau bloc. Le bloc de genèse contient des comptes d’exemple. Utilisez des données synthétiques et gardez les APIs sur l’interface de bouclage.

Pour consulter l’état du premier validateur depuis la VM, demandez explicitement une réponse au format JSON.

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

#### Tester la panne d’un validateur {#test-a-validator-failure}

```sh
python3 poc.py failover
```

Le test arrête un validateur, soumet une nouvelle transaction et vérifie l’empreinte du bloc validé par les trois validateurs restants. Il redémarre ensuite le quatrième et attend que celui-ci atteigne le même bloc. La perte de la VM arrête les quatre validateurs. Pour simuler la perte d’un hôte physique, installez un validateur sur chacun de quatre hôtes indépendants.

#### Arrêter et reprendre {#stop-and-resume}

```sh
python3 poc.py down
python3 poc.py up
```

Exécutez les deux commandes depuis le même répertoire d’extraction. Conservez le répertoire `state/` avec les quatre volumes Docker pour que les validateurs puissent rouvrir le même registre après leur redémarrage. Si le démarrage se bloque, exécutez `python3 poc.py logs` dans ce répertoire.

### Profil SORA Nexus {#_3-nexus-profile}

Un réseau local créé avec `kagami localnet` est un simple réseau de développement. Pour tester le comportement de SORA Nexus, comme ses voies et ses validateurs en preuve d’enjeu, générez plutôt un ensemble SORA Nexus :

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

Il utilise les mêmes noms de fichiers que l’ensemble ci-dessus ; `./nexus/client.toml` est donc sa configuration client. Il utilise aussi les mêmes ports par défaut. Arrêtez d’abord l’autre réseau, ou choisissez d’autres ports avec `--base-api-port` et `--base-p2p-port`.

Dans l’arborescence des sources, `defaults/nexus/config.toml` est un exemple destiné aux opérateurs. Il désigne des fichiers de clés et un hash de genèse que vous devez fournir ; il ne démarre donc pas tel quel. Pour préparer un pair destiné à un réseau SORA Nexus existant, utilisez `kagami wizard` ; voir [Se connecter aux espaces de données SORA Nexus](/fr/get-started/sora-nexus-dataspaces.md).

## Arrêter le réseau local {#_4-stop-the-local-network}

Pour un réseau local natif généré :

```bash
bash ./localnet/stop.sh
```

Pour le projet Compose :

```bash
cd "$HOME/iroha-compose"
docker compose down
```

Les deux conservent le registre. Redémarrez le réseau avec la même commande qu’auparavant. Pour repartir d’un registre vide, supprimez le répertoire et générez-en un nouveau.

**Réseau géré**

```bash
kagami localnet down
```

## Tester le point d’accès public {#try-the-public-endpoint}

Une application peut lire l’espace de données universel de SORA Nexus sur Taira sans exploiter de VM pour le registre. Depuis un poste de travail équipé de `curl` et de `jq`, essayez cette requête en lecture seule sur le réseau de test.

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

La réponse indique le nombre de pairs connectés au nœud interrogé, de blocs validés, de transactions approuvées et de transactions en attente. Pour préparer le déploiement, consultez [Déploiement du réseau](/fr/guide/best-practices/network-deployment.md).
