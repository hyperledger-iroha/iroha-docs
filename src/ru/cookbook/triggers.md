---
translation_locale: ru
translation_source: /cookbook/triggers.md
translation_source_hash: b4574cd0a71332f561282b920749adf6d0ffce75192fca91780a319a9c4ca550
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# Триггеры {#triggers}

## Результат {#outcome}

Сохраните небольшую программу в реестре и запустите её позже. Вы зарегистрируете триггер, который может сработать три раза, выполните его один раз, дождётесь окончательности Applied и подтвердите его успешное завершение по истории зафиксированных блоков.

## Предварительные требования {#prerequisites}

- Сгенерированная локальная сеть из раздела [Запуск Iroha](/ru/get-started/launch-iroha.md) с файлом `./localnet/client.toml` и текущий `iroha` CLI.
- Ключ оператора сети — для истории завершений. В сгенерированной сети он хранится в `./localnet/runtime/operator-signer.key`.

Аккаунт может регистрировать, запускать и удалять собственные триггеры без специального разрешения. Чтобы выполнить рецепт в Taira, используйте `taira.client.toml` и прочитайте завершение так, как описано на шаге 3.

```bash
CONFIG=./localnet/client.toml
OPERATOR_KEY="$PWD/localnet/runtime/operator-signer.key"
TRIGGER_ID=cookbook_by_call_log
```

## Шаги {#steps}

### 1. Зарегистрируйте триггер на основе инструкций {#_1-register-an-instruction-backed-trigger}

У триггера есть действие, фильтр, который определяет, когда он срабатывает, число повторений и полномочный аккаунт. `--emit-instructions` выводит инструкции команды вместо их отправки, поэтому действием может быть любая команда записи CLI. Чтобы пример оставался небольшим, здесь используется сообщение в журнал:

```bash
iroha --config "$CONFIG" --emit-instructions \
  tx ping --log-level INFO --msg 'cookbook trigger executed' |
  iroha --config "$CONFIG" \
    --fee-payer authority \
    trigger register \
    --id "$TRIGGER_ID" \
    --instructions-stdin \
    --repeats 3 \
    --filter execute
```

`--filter execute` создаёт триггер, который срабатывает, только когда его кто-то вызывает. Другие фильтры — `time` для времени начала и необязательного периода и `data` для событий реестра, например изменения аккаунта или актива.

Инструкции внутри действия выполняются с правами полномочного аккаунта триггера. Это подписант, если не передать `--authority`.

### 2. Изучите объявление перед выполнением {#_2-inspect-the-declaration-before-execution}

```bash
iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Подтвердите полномочный субъект I105, фильтр выполнения, оставшиеся повторения и единственную закодированную инструкцию в `executable`, прежде чем тратить ещё одну комиссию.

### 3. Выполните триггер и дождитесь обоих результатов {#_3-execute-and-wait-for-both-layers}

У транзакции и действия триггера отдельные результаты. `--wait` ждёт, пока транзакция не получит статус Applied. `--trace` также читает завершение триггера из истории блоков, для чего нужен ключ оператора:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  --fee-payer authority \
  trigger execute "$TRIGGER_ID" \
  --wait \
  --trace \
  --timeout-ms 60000
```

В сети, где вы не являетесь оператором, не указывайте ключ и `--trace`. Прежде чем выполнять триггер, запустите эту команду во втором терминале:

```bash
iroha --config "$CONFIG" trigger completed watch \
  --id "$TRIGGER_ID" --limit 1 --timeout-ms 60000
```

Клиенты Rust создают те же две типизированные инструкции. Здесь `client` — это `iroha::blocking::Client`, который подписывает от имени `AccountId` из переменной `authority`:

```rust
use iroha::data_model::{prelude::*, transaction::FeePaymentIntent};

let trigger_id: TriggerId = "cookbook_by_call_log".parse()?;
let action = Action::new(
    vec![Log::new(Level::INFO, "cookbook trigger executed".to_owned())],
    Repeats::Exactly(3),
    authority.clone(),
    ExecuteTriggerEventFilter::new()
        .for_trigger(trigger_id.clone())
        .under_authority(authority),
)?;
let fee = FeePaymentIntent::authority(Vec::new(), None);

client.submit(
    Register::trigger(Trigger::new(trigger_id.clone(), action)),
    fee.clone(),
)?;
client.submit(ExecuteTrigger::new(trigger_id), fee)?;
```

## Проверка {#verify}

Прочитайте завершение из истории зафиксированных блоков и проверьте уменьшенное число повторений:

```bash
iroha --config "$CONFIG" \
  --operator-private-key-file "$OPERATOR_KEY" \
  trigger completed list \
  --id "$TRIGGER_ID" \
  --outcome success \
  --limit 5

iroha --config "$CONFIG" trigger inspect "$TRIGGER_ID"
```

Хотя бы одно завершение должно сообщить об успехе. Триггер должен остаться активным с двумя оставшимися выполнениями. Успешной отправки без успешного завершения триггера для проверки недостаточно.

По окончании работы удалите триггер:

```bash
iroha --config "$CONFIG" --fee-payer authority \
  trigger unregister --id "$TRIGGER_ID"
```

## Устранение неполадок {#troubleshooting}

- `Can't register trigger owned by another account` означает, что в `--authority` указан не аккаунт подписанта. Для этого нужно разрешение `CanRegisterTrigger` на указанный аккаунт. Другому аккаунту нужны `CanExecuteTrigger`, чтобы запустить ваш триггер, и `CanUnregisterTrigger`, чтобы его удалить.
- Транзакция может получить статус Applied, даже если действие триггера сообщает об ошибке. Прочитайте результат завершения и ошибку, затем проверьте разрешения полномочного аккаунта триггера для каждой вложенной инструкции.
- Если триггер не найден, значит, регистрация была отклонена или вы используете другую сеть.
- Ошибка, связанная с правами оператора, означает, что файл ключа отсутствует, путь к нему не абсолютный или узел не принимает этот ключ.
- Когда число повторений достигает нуля, сеть удаляет триггер. Добавьте повторения до этого командой `trigger mint --id "$TRIGGER_ID" --repetitions 3` или зарегистрируйте триггер заново.

## Исходный код и связанные документы {#source-and-related-docs}

- [Интеграционные тесты триггеров, срабатывающих по вызову, на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/triggers/by_call_trigger.rs)
- [Интеграционные тесты событий и триггеров на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events_and_triggers.rs)
- [Исполнение инструкций триггера на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_core/src/smartcontracts/isi/triggers/mod.rs)
- [Триггеры](/ru/blockchain/triggers.md)
- [Примеры триггеров](/ru/blockchain/trigger-examples.md)
- [События](./stream-events.md)
