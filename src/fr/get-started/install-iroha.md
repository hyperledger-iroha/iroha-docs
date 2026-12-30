---
translation_locale: fr
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Installer Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/fr/reference/binaries.md)

Cette page couvre le flux d'installation actuel pour la chaîne d'outils et les binaires Iroha 3 en utilisant l'espace de travail en amont `hyperledger-iroha/iroha`.

Pour une installation native, suivez les instructions ci-dessous concernant Rust. Pour exécuter quatre validateurs avec Docker, commencez par [Démarrer Iroha 3](/fr/get-started/launch-iroha.md).

## 1. Prérequis {#_1-prerequisites}

Installez ceux-ci en premier :

- [rustup](https://www.rust-lang.org/tools/install), donc la chaîne d'outils `rust-toolchain.toml` épinglée (`1.99.1`) est installée automatiquement
- `git`
- éventuellement, Docker et Docker Compose pour le démarrage rapide d’un réseau local à plusieurs pairs

## 2. Cloner l’espace de travail {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### Environnement de développement facultatif avec Nix {#optional-nix-development-shell}

Si vous utilisez Nix, ouvrez l’environnement depuis la racine du dépôt. Fenix fournit la version stable de Rust, qui peut différer de celle de `rust-toolchain.toml`. Cette commande laisse `flake.lock` intact. Les dépendances dont la version reste libre peuvent donc changer entre deux exécutions.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Pour ajouter un outil, repérez `devShells.default` dans [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269). Dans `nativeBuildInputs`, ajoutez `jq` sur une ligne distincte après `pkg-config`. Exécutez `exit`, rouvrez l’environnement et vérifiez la version avec `jq --version`.

## 3. Construire l'espace de travail {#_3-build-the-workspace}

Construis tout :

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

Pour une version plus petite axée sur l'opérateur, compilez uniquement les principaux binaires :

[Construire à partir du code source](/fr/reference/binaries.md#build-from-source)

Les binaires résultants sont écrits dans `target/debug/` ou `target/release/`.

## 4. Vérifier les outils installés {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

Les quatre fichiers binaires que vous utiliserez habituellement sont :

- `iroha3d` pour un démon pair réseau standard
- `iroha3d_taira` pour le lanceur de validateur canonique Taira
- `iroha` pour accéder par la CLI à Torii et aux points de terminaison de l’opérateur
- `kagami` pour les clés, les manifestes de genèse et les profils de réseau local

## 5. Réseau local optionnel et chemin Docker {#_5-optional-localnet-and-docker-path}

Le flux localnet actuel basé sur une source est généré par Kagami. Il écrit les configurations des pairs du réseau, les artefacts de genèse de la blockchain, la configuration du client, les scripts d'aide et un fichier Compose optionnel qui correspond au code extrait :

- `kagami localnet up` pour un réseau local géré que Kagami démarre et supervise
- `kagami localnet generate` pour des scripts natifs de pairs locaux
- `kagami docker` pour Docker Compose généré à partir d'un répertoire localnet

Continuez avec [Lancer Iroha 3](/fr/get-started/launch-iroha.md).
