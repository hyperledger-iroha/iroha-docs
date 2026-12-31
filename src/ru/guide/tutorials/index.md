---
translation_locale: ru
translation_source: /guide/tutorials/index.md
translation_source_hash: febc5578bb44a0dca169ef9c2de44ebdfbaf7b00a9e37c6f696be288c973d58d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Практические руководства по SDK {#sdk-tutorials}

На этих страницах кратко описаны точки входа для клиентов Iroha 3, которые поставляются из основного рабочего пространства: канонические имена пакетов, пути установки и минимальные отправные примеры.

## Рекомендуемый порядок {#recommended-order}

1. [Установка Iroha 3](/ru/get-started/install-iroha.md)
2. [Запуск Iroha 3](/ru/get-started/launch-iroha.md)
3. Выберите SDK:
   - [Rust](/ru/guide/tutorials/rust.md)
   - [Python](/ru/guide/tutorials/python.md)
   - [JavaScript / TypeScript](/ru/guide/tutorials/javascript.md)
   - [Kotlin, Android и Java](/ru/guide/tutorials/kotlin-java.md)
   - [Swift и iOS](/ru/guide/tutorials/swift.md)
   - [C# и .NET](/ru/guide/tutorials/csharp.md)
4. Если вам нужен полный образец клиентского приложения, изучите [примеры приложений](/ru/guide/tutorials/sample-apps.md).
5. Используйте [авторизацию Kaigi](/ru/guide/tutorials/kaigi.md), чтобы связать действия жизненного цикла встречи, подкреплённые доказательствами, с аутентифицированным состоянием реестра.
6. Начните с [обзора языка Kotodama](/ru/guide/tutorials/kotodama.md), чтобы писать контракты, а затем используйте [пакеты Musubi](/ru/guide/tutorials/musubi.md) для многократно используемых библиотек исходного кода Kotodama с закреплёнными зависимостями от реестра в блокчейне.

## Выбор SDK {#choose-an-sdk}

Собирайте каждый SDK из той же ревизии исходного кода, что и узел, к которому вы подключаетесь.

| SDK | Пакет | Требования | Алгоритмы ключей для подписи |
| --- | --- | --- | --- |
| Rust | `iroha` | Rust 1.99.1 | все, которые включает сборка `iroha` |
| Python | `iroha-python` | Python 3.10 или новее | Ed25519 для транзакций с оценкой комиссии; другие алгоритмы — через вспомогательные криптографические функции |
| JavaScript | `@iroha/iroha-js` | Node.js 24, ESM | по умолчанию ML-DSA-65, а также Ed25519 и другие |
| Kotlin и Java | `core-jvm`, `client-android` | уровень Java 8 API или Android API 24 | ML-DSA-65, Ed25519 и другие |
| Swift | `IrohaSwift` | iOS 15 или macOS 12, инструменты Swift 5.9 | по умолчанию ML-DSA-65, а также Ed25519 и другие |
| C# | `Hyperledger.Iroha.Sdk` | .NET 10 | только Ed25519 |

Все SDK, кроме крейта Rust, используют нативную библиотеку, собранную из исходного кода Iroha, для части или всей работы с аккаунтами, кодированием и подписями. На каждой странице указано, для чего она нужна.

## Общий пример {#the-shared-example}

На странице каждого SDK используется одна и та же небольшая программа:

1. Подключиться к одной конечной точке Torii.
2. Прочитать статус узла и балансы аккаунта.
3. Перевести одну единицу актива.
4. Дождаться, пока транзакция получит статус `Applied`.
5. Убедитесь, что на счёте нового получателя есть `1 XOR`.

В транзакции указано, для какой сети она предназначена, поэтому кроме конечной точки клиенту нужны три значения: ID сети, закрытый ключ и аккаунт, которым управляет этот ключ. ID сети — это хеш её генезис-блока. Это не UUID из поля `chain` в конфигурации клиента.

### Выполнить перевод {#run-the-transfer}

Сначала соберите SDK. Для JavaScript используйте чистую копию репозитория, чтобы при сборке нативного компонента зафиксировать исходный код без изменений. Для CLI сборка SDK не нужна.

Запустите [созданную сеть](/ru/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network). Сохраните архив в корне репозитория Iroha.

[Скачать проекты с исходным кодом](/examples/first-transfer.zip)

```bash
python3 -m zipfile -e first-transfer.zip .
```

Выполните команды из одной вкладки с помощью Python 3.11 или новее. Каждый запуск отправляет `1 XOR` новому получателю.

::: code-group

```bash [CLI]
python3 first-transfer/run.py cli
```

```bash [Rust]
python3 first-transfer/run.py rust
```

```bash [Python]
python3 first-transfer/run.py python
```

```bash [JavaScript]
python3 first-transfer/run.py javascript
```

```bash [Kotlin]
python3 first-transfer/run.py kotlin
```

```bash [Swift]
python3 first-transfer/run.py swift
```

```bash [C#]
python3 first-transfer/run.py csharp
```

:::

Проверьте последние две строки. Чтобы отдельно проверить баланс, замените `<RECIPIENT>` адресом из вывода.

```text
Applied and verified in 12.4 s
Recipient XOR 1
```

```bash
RECIPIENT='<RECIPIENT>'
ACCOUNT_PATH="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$RECIPIENT")"
curl -fsS -H 'Accept: application/json' \
  "http://127.0.0.1:8080/v1/accounts/$ACCOUNT_PATH/assets"
```

### Подготовка локальной сети {#prepare-a-local-network}

Следующая настройка нужна только для запуска отдельных фрагментов кода.

[Сгенерируйте и запустите локальную сеть](/ru/get-started/launch-iroha.md#_1-generate-a-local-multi-peer-network), затем создайте ключ получателя и экспортируйте значения, которые читают примеры. У сгенерированного клиента есть ключ Ed25519 и пополненный баланс XOR:

```bash
kagami keys --algorithm ed25519 --out-dir ./recipient

export IROHA_TORII_URL=http://127.0.0.1:8080
export IROHA_NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"
export IROHA_PRIVATE_KEY_HEX="$(
  sed -n 's/^private_key = "802620\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_PUBLIC_KEY_HEX="$(
  sed -n 's/^public_key = "ed0120\(.*\)"$/\1/p' ./localnet/client.toml | tr 'ABCDEF' 'abcdef'
)"
export IROHA_ASSET_DEFINITION=6TEAJqbb8oEPmLncoNiMRbLEK6tw
export IROHA_RECIPIENT="$(
  iroha --config ./localnet/client.toml \
    tools address convert --network-prefix 753 "$(cat ./recipient/public.key)"
)"
```

Префикс `802620` в конфигурации обозначает закрытый ключ Ed25519, а `ed0120` — открытый ключ Ed25519. 64 шестнадцатеричные цифры после каждого префикса — это необработанный ключ, который принимают SDK. Актив — XOR; этим же активом в этой сети оплачивается сетевая комиссия. При политике аккаунтов по умолчанию перевод создаёт аккаунт получателя.

::: warning
Передавайте через переменные окружения только одноразовые ключи. Приложение в промышленной эксплуатации загружает ключ из хранилища ключей или диспетчера секретов.
:::

### Когда операция завершена {#what-done-means}

Принятый HTTP-запрос — это ещё не завершённая транзакция. Все SDK сообщают об успехе только после того, как глобальное состояние узла покажет, что транзакция имеет статус `Applied` в блоке. `Rejected` и `Expired` — окончательные отказы.

Если соединение прервалось после отправки, результат неизвестен. Сохраните хеш транзакции и запросите её статус. Не создавайте и не отправляйте вторую транзакцию: применены могут быть обе.

## Примеры {#samples}

В основном рабочем пространстве есть рецепты JavaScript, примеры проектов для Swift/iOS и Android и консольные примеры на C#.

- [Обзор примеров приложений](/ru/guide/tutorials/sample-apps.md)
- [Авторизация Kaigi в приложении JavaScript](/ru/guide/tutorials/kaigi.md)
- [Детерминизм и случайность в Kotodama](/ru/guide/tutorials/randomness.md)

## Источник истины {#source-of-truth}

Все страницы SDK в этом разделе составлены по текущему исходному рабочему пространству:

- `crates/iroha`
- `python/iroha_python`
- `javascript/iroha_js`
- `kotlin`
- `java/iroha_android` (Java-версия интерфейса Android, ориентированного прежде всего на Kotlin)
- `IrohaSwift`
- `csharp`
- `crates/musubi`

Если есть сомнения, опирайтесь на README и метаданные пакетов в этих каталогах: они описывают ту ревизию исходного кода, которую вы собираете.
