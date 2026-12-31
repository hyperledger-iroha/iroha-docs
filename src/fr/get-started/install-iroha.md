---
translation_locale: fr
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Installer Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Cette page décrit la procédure d’installation actuelle de la chaîne d’outils et des binaires d’Iroha 3 à partir de l’espace de travail en amont `hyperledger-iroha/iroha`.

Pour une installation native, suivez les instructions ci-dessous concernant Rust. Pour exécuter quatre validateurs avec Docker, commencez par [Démarrer Iroha 3](/fr/get-started/launch-iroha.md#docker-kit).

## 1. Prérequis {#_1-prerequisites}

Installez d’abord les éléments suivants :

- [rustup](https://www.rust-lang.org/tools/install), pour que la chaîne d’outils épinglée dans `rust-toolchain.toml` (`1.99.1`) soit installée automatiquement
- `git`
- en option, Docker avec Compose v2 sous Linux pour le réseau local en conteneurs
- en option, Python 3.11 ou version ultérieure et [ripgrep](https://github.com/BurntSushi/ripgrep) pour les vérifications des contributeurs

## 2. Cloner l’espace de travail {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

Exécutez `make doctor` dans la copie de travail pour lister ce qui manque, avec la commande qui installe chaque élément.

### Environnement de développement facultatif avec Nix {#optional-nix-development-shell}

Si vous utilisez Nix, ouvrez l’environnement depuis la racine du dépôt. Fenix fournit la version stable de Rust, qui peut différer de celle de `rust-toolchain.toml`. Cette commande laisse `flake.lock` intact. Les dépendances dont la version reste libre peuvent donc changer entre deux exécutions.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Pour ajouter un outil, repérez `devShells.default` dans [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281). Dans `nativeBuildInputs`, ajoutez `jq` sur une ligne distincte après `pkg-config`. Exécutez `exit`, rouvrez l’environnement et vérifiez la version avec `jq --version`.

## 3. Compiler l’espace de travail {#_3-build-the-workspace}

Compilez ensemble le démon, le client en ligne de commande et l’outil réseau, puis ajoutez-les à votre `PATH` :

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` démarre et vérifie le `iroha3d` situé à côté de lui ; compilez donc les deux à partir de la même copie de travail.

Pour les paquets de contrats, compilez aussi les outils Kotodama :

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Pour des binaires optimisés, ajoutez `--release` et utilisez plutôt `target/release` :

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Les binaires obtenus sont écrits dans `target/debug/` ou `target/release/`.

`cargo build --workspace` compile tous les crates et prend environ 20 minutes. Vous n’en avez besoin que si vous travaillez sur Iroha lui-même.

## 4. Vérifier les outils installés {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

Voici les binaires que vous utiliserez le plus souvent :

| Binaire | Utilisez-le pour |
| --- | --- |
| `iroha3d` | exécuter un pair |
| `iroha3d_taira` | exécuter un validateur Taira avec sa topologie réseau fixe |
| `iroha` | lire le registre, soumettre des transactions et interroger les points de terminaison d’opérateur |
| `kagami` | démarrer des réseaux locaux, déployer des contrats et créer des clés et une genèse |
| `musubi` | compiler, tester, déployer et appeler des paquets de contrats Kotodama |
| `koto` | vérifier, compiler, tester et formater des fichiers source Kotodama autonomes |

## 5. Réseau local et Docker (facultatif) {#_5-optional-localnet-and-docker-path}

Kagami crée des réseaux locaux qui correspondent au code de la copie de travail :

- `kagami localnet up` démarre et gère pour vous un réseau de quatre validateurs
- `kagami localnet generate` écrit les configurations des pairs, la genèse signée, la configuration du client et les scripts de démarrage et d’arrêt dans un répertoire de votre choix
- `kagami docker` écrit un fichier Docker Compose pour un répertoire généré

Poursuivez avec [Lancer Iroha 3](/fr/get-started/launch-iroha.md).
