---
translation_locale: fr
translation_source: /help/installation-issues.md
translation_source_hash: d03c946f5724f33e70fd1d856b5c1abc22d2273ca50895729a1a5527b11b0527
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+codex
---

# Résoudre les problèmes d’installation {#troubleshooting-installation-issues}

## Vérifications rapides {#quick-checks}

La plupart des échecs d’installation ont l’une de ces quatre origines :

- une chaîne d’outils Rust plus ancienne que la version épinglée par l’espace de travail en amont
- `cargo` ou `rustc` qui renvoie à une autre installation que `rustup`
- des outils de compilation système absents, comme un compilateur C, `pkg-config` ou CMake
- des extraits générés ou des artefacts de compilation locaux périmés après un changement de révision des sources

Depuis la copie de travail des sources d’Iroha, commencez par :

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

Vérifiez que `cargo metadata` renvoie l’espace de travail au format JSON.

## Résoudre les problèmes de la chaîne d’outils Rust {#troubleshooting-rust-toolchain}

Parfois, les choses ne se passent pas comme prévu, surtout si vous avez installé `rust` sur votre système il y a longtemps sans le mettre à niveau. Un problème semblable peut survenir en Python : XKCD en donne une illustration célèbre :

<div class="flex justify-center">

![Bande dessinée sur le dépannage d’un environnement Python](/img/install-troubles.png)

</div>

### Vérifier la version de Rust {#check-rust-version}

Le fichier `rust-toolchain.toml` de l’espace de travail fixe la version de Rust à 1.99.1. Exécutez ces commandes depuis le répertoire des sources d’Iroha pour installer et vérifier cette version.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Si une autre version est active, vérifiez `RUSTUP_TOOLCHAIN` et la sortie de `rustup override list`.

## Résoudre les problèmes de la chaîne d’outils Python {#troubleshooting-python-toolchain}

Lorsque vous installez le paquet Wheel de Python avec pip pendant la [préparation du client Python](/fr/guide/tutorials/python.md), vous pouvez rencontrer une erreur comme `iroha_python-*.whl is not a supported wheel on this platform`.

Cette erreur signifie que le wheel ne convient pas à votre système, ou que pip est trop ancien pour le reconnaître. Vérifiez que vous disposez de Python 3.10 ou d’une version ultérieure, et que le wheel a été compilé pour votre système d’exploitation et votre type de CPU. Si vous avez copié le wheel depuis une autre machine, recompilez-le sur celle-ci.

Si ces deux conditions sont remplies, mettez à jour `pip` dans l’environnement virtuel actif.

```bash
python -m pip install --upgrade pip
```

Si le problème persiste, [contactez-nous](/fr/help/) et communiquez les sorties obtenues.

```bash
python --version
python -m pip --version
```
