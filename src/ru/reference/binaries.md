---
translation_locale: ru
translation_source: /reference/binaries.md
translation_source_hash: c2ff6d525d800bb1629c709f2272a374e0a5fc79222479c0cf7c89c2a8fc5d72
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta
---

# Работа с бинарными файлами Iroha {#working-with-iroha-binaries}

Рабочий процесс оператора Iroha 3 сосредоточен вокруг четырёх основных бинарных компонентов:

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/irohad) для запуска демона узла сети
- `iroha3d_taira` для канонического Taira процессора проверки
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli) для CLI и команды оператора
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_kagami) для ключей, блокчейн-генезиса, локальных сетей и профилей

## Собрать из исходников {#build-from-source}

От корневой директории рабочего пространства источника:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Бинарные файлы релиза затем доступны в `target/release/`.

Чтобы проверить командную поверхность:

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## Запуск напрямую из репозитория {#run-directly-from-the-repository}

Если вы не хотите устанавливать что-либо глобально, используйте `cargo run`:

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker Изображение {#docker-image}

В руководстве [Запуск Iroha 3](/ru/get-started/launch-iroha.md) описано, как собрать и запустить четыре валидатора в Docker, используя двоичные файлы одной ревизии.

## Какой бинарный файл мне использовать? {#which-binary-should-i-use}

- Используйте `iroha3d`, когда вы запускаете или управляете сетевыми узлами вне публичного выпуска валидатора Taira.
- Используйте `iroha3d_taira --sora` только для канонического развёртывания валидатора Taira: команда обеспечивает соответствие цепочке, хранилищу и профилю криптографического подписанта среды выполнения Taira.
- Используйте `iroha`, когда вам необходимо запрашивать распределенный реестр блокчейнов, отправлять транзакции или проверять конечные точки оператора API.
- Используйте `kagami`, когда вам нужны ключи, технические манифесты генезиса блокчейна, пакеты профилей или локальные активы сети.
