---
translation_locale: ru
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Устранение неполадок при установке {#troubleshooting-installation-issues}

В этом разделе приведены советы по устранению неполадок при установке Iroha 3. Если ваша проблема здесь не описана, свяжитесь с нами через [Telegram](https://t.me/hyperledgeriroha).

## Быстрые проверки {#quick-checks}

Большинство сбоев установки вызвано одной из четырёх причин:

- набор инструментов Rust старше версии, закреплённой исходным рабочим пространством
- `cargo` или `rustc` указывает не на ту установку, что `rustup`
- отсутствуют системные инструменты сборки, например компилятор C, `pkg-config` или CMake
- после смены ревизии исходного кода остались устаревшие сгенерированные фрагменты или локальные артефакты сборки

В рабочей копии репозитория Iroha начните с команды:

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

Если `cargo metadata` завершается ошибкой, исправьте локальный набор инструментов, прежде чем выполнять `pnpm refresh:iroha --source /path/to/iroha`: обновление может вызывать Kagami, чтобы сгенерировать текущую схему модели данных.

## Устранение неполадок с набором инструментов Rust {#troubleshooting-rust-toolchain}

Иногда всё идёт не по плану. Особенно если когда-то давно `rust` уже был установлен в вашей системе, но вы его не обновляли. Похожая проблема бывает и в Python: у XKCD есть известный пример того, как это может выглядеть:

<div class="flex justify-center">

![Комикс об устранении неполадок в среде Python](/img/install-troubles.png)

</div>

### Проверьте версию Rust {#check-rust-version}

В файле `rust-toolchain.toml` рабочего пространства закреплена версия Rust 1.99.1. Выполните эти команды в каталоге исходного кода Iroha, чтобы установить и проверить эту версию.

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

Если активна другая версия, проверьте значение `RUSTUP_TOOLCHAIN` и вывод команды `rustup override list`.

## Устранение неполадок с набором инструментов Python {#troubleshooting-python-toolchain}

При установке пакета Python Wheel с помощью pip во время [настройки клиента Python](/ru/guide/tutorials/python.md) может появиться ошибка вида `iroha_python-*.whl is not a supported wheel on this platform`.

Эта ошибка означает, что пакет wheel не подходит для вашей системы или что pip слишком старый и не распознаёт его. Проверьте, что у вас Python 3.10 или новее и что пакет wheel собран для вашей операционной системы и типа CPU. Если вы скопировали его с другого компьютера, соберите пакет заново на этом.

Если всё совпадает, обновите `pip` в активном виртуальном окружении.

```bash
python -m pip install --upgrade pip
```

Если проблема не исчезла, [свяжитесь с нами](/ru/help/) и пришлите полученный вывод.

```bash
python --version
python -m pip --version
```
