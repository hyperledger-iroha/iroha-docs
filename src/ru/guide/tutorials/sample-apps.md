---
translation_locale: ru
translation_source: /guide/tutorials/sample-apps.md
translation_source_hash: 367d3b0385484296519d35dabf490d36a925d669a89c6e912cb61ae3b9323183
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Примеры и рецепты {#samples-and-recipes}

[Выполнить перевод](/ru/guide/tutorials/index.md#run-the-transfer)

Репозиторий исходного кода Iroha содержит рецепты SDK и наборы тестов, которые соответствуют той же ревизии, что и узел.

## Примеры на Rust {#rust-examples}

В [`crates/iroha/examples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples) есть две программы. `tutorial.rs` регистрирует аккаунт и определение актива, затем выпускает и уничтожает актив. `nexus_app_transfer.rs` показывает, как приложение просит кошелёк подписать перевод; в нём используются имитации кошелька и узла.

## Рецепты JavaScript {#javascript-recipes}

В [`javascript/iroha_js/recipes`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/recipes) собраны отдельные примеры для детерминированной группировки транзакций в пакеты, переводов в приложениях Nexus, перебора NFT и аккаунтов, процессов моста ISO и потоковой передачи Torii. В каждом рецепте указано, работает ли он офлайн или ему нужна действующая конечная точка Torii.

[`examples/walletless-follow-game`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/walletless-follow-game) — статическая веб-страница. Она создаёт в браузере ключ сеанса и готовит транзакцию, которую спонсор подписывает и отправляет с помощью JavaScript SDK.

## Swift и iOS {#swift-and-ios}

Примеры, проверенные на текущем Swift SDK, ищите в `IrohaSwift/Tests/IrohaSwiftTests`. Настройка пакета и моста описана в разделе [Swift и iOS](/ru/guide/tutorials/swift.md).

В [`examples/ios`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/ios) есть примеры приложений: `ConnectMinimalApp` подготавливает подключение кошелька, а `NoritoDemo` и `NoritoDemoXcode` — приложения SwiftUI.

## Android {#android}

Для новых проектов Android используйте модули `core-jvm`, `client-android` и `kagemusha-wallet-android`, ориентированные прежде всего на Kotlin и описанные в разделе [Kotlin, Android и Java](/ru/guide/tutorials/kotlin-java.md). Kotlin SDK — каноническая отправная точка для разработчиков под Android.

В [`examples/android`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/android) есть два приложения, использующих Kotlin SDK: консоль оператора и розничный кошелёк, который работает с транзакциями, подписанными офлайн.

## C# {#c}

В [`csharp/samples`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/csharp/samples) есть две консольные программы. Одна читает данные с узла и подписывает перевод с полученной оценкой комиссии. Другая погашает конфиденциальные ноты. Настройку см. в разделе [C# и .NET](/ru/guide/tutorials/csharp.md).

## Контракты Kotodama {#kotodama-contracts}

[`examples/coffee-club`](https://github.com/hyperledger-iroha/iroha/tree/a75648058b70af6a961af0570ed8142520aeca8b/examples/coffee-club) — это полный пакет [Musubi](/ru/guide/tutorials/musubi.md): контракт, который рассчитывает бонусные баллы, с четырьмя тестами. В соседних каталогах `hello`, `map`, `nft` и `transfer` находится по одному короткому контракту и его скомпилированный байт-код.
