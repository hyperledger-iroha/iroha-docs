---
translation_locale: ru
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Установите Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ru/reference/binaries.md)

На этой странице рассматривается текущий процесс установки инструментальной цепочки и бинарных файлов Iroha 3 с использованием исходного рабочего пространства `hyperledger-iroha/iroha`.

Для установки непосредственно на хост следуйте приведённым ниже инструкциям по Rust. Чтобы запустить четыре валидатора с помощью Docker, начните с раздела [Запуск Iroha 3](/ru/get-started/launch-iroha.md).

## 1. Требования {#_1-prerequisites}

Сначала установите это:

- [rustup](https://www.rust-lang.org/tools/install), поэтому закреплённая `rust-toolchain.toml` цепочка инструментов (`1.99.1`) устанавливается автоматически
- `git`
- при желании, Docker и Docker Compose для локального быстрого запуска с несколькими узлами

## 2. Клонировать рабочее пространство {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### Дополнительная среда разработки Nix {#optional-nix-development-shell}

Если вы пользуетесь Nix, откройте среду из корня репозитория. Fenix предоставляет стабильную версию Rust, которая может отличаться от указанной в `rust-toolchain.toml`. Эта команда оставляет `flake.lock` без изменений, поэтому версии незакреплённых зависимостей могут меняться между запусками.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Чтобы добавить инструмент, найдите `devShells.default` в [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269). В списке `nativeBuildInputs` добавьте `jq` отдельной строкой после `pkg-config`. Выполните `exit`, снова откройте среду и проверьте версию командой `jq --version`.

## 3. Постройте рабочее пространство {#_3-build-the-workspace}

Постройте всё:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

Для менее крупной сборки, ориентированной на операторов, компилируйте только основные бинарные файлы:

[Собрать из исходников](/ru/reference/binaries.md#build-from-source)

Полученные бинарные файлы записываются в `target/debug/` или `target/release/`.

## 4. Проверить установленные инструменты {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

Четыре бинарных значения, которые вы обычно будете использовать, следующие:

- `iroha3d` для стандартного сетевого демон-пирa
- `iroha3d_taira` для канонического Taira процессора проверки
- `iroha` для CLI доступа к Torii и конечным точкам оператора API
- `kagami` для ключей, технических манифестов генезиса блокчейна и профилей локальной сети

## 5. Необязательная локальная сеть и путь Docker {#_5-optional-localnet-and-docker-path}

Текущий поток локальной сети с поддержкой исходного кода генерируется Kagami. Он записывает конфигурации сетевых узлов, артефакты генезиса блокчейна, конфигурацию клиента, вспомогательные скрипты и необязательный файл Compose, который соответствует проверенному коду:

- `kagami localnet up` для управляемой локальной сети, которую Kagami запускает и контролирует
- `kagami localnet generate` для создания скриптов запуска нативных локальных узлов
- `kagami docker` для Docker Compose, сгенерированный из каталога localnet

Продолжить с [Запуск Iroha 3](/ru/get-started/launch-iroha.md).
