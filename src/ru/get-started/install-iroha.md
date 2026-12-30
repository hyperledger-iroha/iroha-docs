---
translation_locale: ru
translation_source: /get-started/install-iroha.md
translation_source_hash: 9c589fef462b564540b59427aaaeffe205d86b8c082ee52c32399cae098f6fc0
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Установка Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/ru/reference/binaries.md)

На этой странице описан текущий порядок установки инструментов и бинарных файлов Iroha 3 из основного рабочего пространства `hyperledger-iroha/iroha`.

Для установки непосредственно на хост следуйте приведённым ниже инструкциям по Rust. Чтобы запустить четыре валидатора с помощью Docker, начните с раздела [Запуск Iroha 3](/ru/get-started/launch-iroha.md#docker-kit).

## 1. Предварительные требования {#_1-prerequisites}

Сначала установите:

- [rustup](https://www.rust-lang.org/tools/install), чтобы закреплённый в `rust-toolchain.toml` набор инструментов (`1.99.1`) установился автоматически
- `git`
- при необходимости Docker с Compose v2 на Linux для локальной сети в контейнерах
- при необходимости Python 3.11 или новее и [ripgrep](https://github.com/BurntSushi/ripgrep) для проверок, которые выполняют участники разработки

## 2. Клонирование рабочего пространства {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
```

Запустите `make doctor` в рабочей копии репозитория, чтобы увидеть, чего не хватает и какой командой это установить.

### Дополнительная среда разработки Nix {#optional-nix-development-shell}

Если вы пользуетесь Nix, откройте среду из корня репозитория. Fenix предоставляет стабильную версию Rust, которая может отличаться от указанной в `rust-toolchain.toml`. Эта команда оставляет `flake.lock` без изменений, поэтому версии незакреплённых зависимостей могут меняться между запусками.

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

Чтобы добавить инструмент, найдите `devShells.default` в [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/flake.nix#L261-L281). В списке `nativeBuildInputs` добавьте `jq` отдельной строкой после `pkg-config`. Выполните `exit`, снова откройте среду и проверьте версию командой `jq --version`.

## 3. Сборка рабочего пространства {#_3-build-the-workspace}

Соберите вместе демон, клиент командной строки и сетевой инструмент, а затем добавьте их в `PATH`:

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` запускает и проверяет тот `iroha3d`, который лежит рядом с ним, поэтому собирайте оба из одной рабочей копии.

Для пакетов контрактов соберите также инструменты Kotodama:

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

Чтобы получить оптимизированные бинарные файлы, добавьте `--release` и используйте каталог `target/release`:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Готовые бинарные файлы записываются в `target/debug/` или `target/release/`.

`cargo build --workspace` компилирует все крейты и занимает около 20 минут. Эта команда нужна, только если вы работаете над самой Iroha.

## 4. Проверка установленных инструментов {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
iroha tools version
```

Обычно используются такие бинарные файлы:

| Бинарный файл | Назначение |
| --- | --- |
| `iroha3d` | запуск узла |
| `iroha3d_taira` | запуск валидатора Taira с фиксированной структурой сети |
| `iroha` | чтение реестра, отправка транзакций и запросы к конечным точкам оператора |
| `kagami` | запуск локальных сетей, развёртывание контрактов, создание ключей и генезиса |
| `musubi` | сборка, тестирование, развёртывание и вызов пакетов контрактов Kotodama |
| `koto` | проверка, компиляция, тестирование и форматирование отдельных исходных файлов Kotodama |

## 5. Локальная сеть и Docker (необязательно) {#_5-optional-localnet-and-docker-path}

Kagami создаёт локальные сети, которые соответствуют коду в рабочей копии:

- `kagami localnet up` запускает сеть из четырёх валидаторов и управляет ею за вас
- `kagami localnet generate` записывает конфигурации узлов, подписанный генезис, конфигурацию клиента и скрипты запуска и остановки в выбранный вами каталог
- `kagami docker` создаёт файл Docker Compose для сгенерированного каталога

Далее перейдите к разделу [Запуск Iroha 3](/ru/get-started/launch-iroha.md).
