---
translation_locale: ru
translation_source: /get-started/install-iroha.md
translation_source_hash: 0319ca32083ddaab430eae8342aa5d667ca3f78154ee0278fde54f1e71c05e9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---
# Установите Iroha 3 {#install-iroha-3}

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

## 3. Постройте рабочее пространство {#_3-build-the-workspace}

Постройте всё:

```bash
cargo build --workspace
```

Для менее крупной сборки, ориентированной на операторов, компилируйте только основные бинарные файлы:

```bash
cargo build --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

Полученные бинарные файлы записываются в `target/debug/` или `target/release/`.

## 4. Проверить установленные инструменты {#_4-verify-the-installed-tools}

```bash
cargo run -p irohad --bin iroha3d -- --help
cargo run -p irohad --bin iroha3d_taira -- --help
cargo run --bin iroha -- --help
cargo run --bin kagami -- --help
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
