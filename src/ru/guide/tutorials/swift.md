---
translation_locale: ru
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Swift и iOS {#swift-and-ios}

[Выполнить перевод](/ru/guide/tutorials/index.md#run-the-transfer)

Swift SDK, который поставляется из исходного рабочего пространства, — это пакет Swift `IrohaSwift` в каталоге `IrohaSwift/`. Манифест пакета определяет три библиотечных продукта — `IrohaSwift`, `IrohaSwiftMobileTransports` и `IrohaSwiftTransferUI` — и рассчитан на iOS 15+ и macOS 12+ с инструментами Swift 5.9.

Используйте его, чтобы читать состояние реестра, собирать и подписывать транзакции, ждать окончательности, получать события потоком и подключаться к кошельку из приложения для iPhone, iPad или Mac.

Пакет зависит от нативной двоичной цели `NoritoBridge`. При разрешении пакета артефакт `NoritoBridge.xcframework` проверяется ещё до сборки, а пути кода для транзакций и криптографии Connect выбрасывают ошибку о недоступности моста, если нативные символы не загружены.

## Подключение через Swift Package Manager {#swift-package-manager}

При разработке с локальной рабочей копией укажите SwiftPM локальный каталог пакета `IrohaSwift/`. Идентификатор пакета, который использует `Package.swift`, — `IrohaSwift`:

```swift
dependencies: [
    .package(name: "IrohaSwift", path: "/path/to/iroha/IrohaSwift")
],
targets: [
    .target(
        name: "YourApp",
        dependencies: [
            .product(name: "IrohaSwift", package: "IrohaSwift")
        ]
    )
]
```

Измените путь для своего приложения. Держите пакет внутри рабочей копии репозитория: он использует исходные пакеты из `vendor/nearby` и `vendor/boringssl-swiftpm`.

### Сборка нативного моста {#build-the-native-bridge}

Вам понадобятся полная версия Xcode, Python 3.12 и Rust 1.99.1 с целевыми платформами Apple. Сначала загрузите зависимости Rust, потому что сборка выполняется офлайн:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

Два значения `MOBILE_SDK_WALLET_RUNTIME` определяют, кто подписывает файлы кошелька Kagemusha, которые принимает приложение: это имя подписывающей стороны и её открытый ключ Ed25519 в виде 64 шестнадцатеричных цифр в нижнем регистре.

Скрипт собирает `NoritoBridge.xcframework` для macOS, устройств iOS и симулятора iOS. Результат предназначен для разработки на вашей собственной машине. Прежде чем его использовать, выполните шаги проверки из раздела [Локальная интеграция Swift из рабочей копии](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration). В том же документе описана сборка для выпускаемого приложения.

Задайте `MOBILE_SDK_APPLE_ARTIFACT_DIR` в среде, из которой запускается Xcode или `swift build`. Без этой переменной пакет ищет `dist/NoritoBridge.xcframework` в репозитории.

Чтобы вместо этого использовать опубликованный мост, установите соответствующий архив `NoritoBridge` с помощью верификатора потребителя до того, как SwiftPM разрешит пакет. Для этого нужны чистая рабочая копия коммита-производителя или его точного дочернего коммита механического закрепления, внешняя копия `Cargo.lock` этой рабочей копии только для чтения, Python 3.10+ и инструменты командной строки Apple, но не набор инструментов Rust производителя. Берите SHA-256 архива и полный коммит-производитель из независимо аутентифицированных свидетельств выпуска, а не из самой загрузки:

```bash
python3 -I -S -B scripts/validate_norito_bridge_archive.py \
  --consumer \
  --root /absolute/path/to/clean-release-checkout \
  --archive /absolute/path/to/NoritoBridge-v0.1.0.xcframework.zip \
  --expected-sha256 "$TRUSTED_NORITO_ARCHIVE_SHA256" \
  --expected-source-commit "$TRUSTED_NORITO_SOURCE_COMMIT" \
  --lockfile-path /absolute/read-only-release-input/Cargo.lock \
  --install-dir /absolute/path/to/clean-release-checkout/dist
```

`IrohaSwift/VERSION` задаёт версию пакета и архива. Первый подписанный публичный выпуск ещё не продвинут. См. [Установка NoritoBridge для потребителей](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation).

## Быстрый старт {#quickstart}

Swift SDK отправляет подписанные запросы только по HTTPS. Он отказывается прикреплять учётные данные аккаунта к запросам на адрес `http://`, включая `http://127.0.0.1`. Поэтому в примерах используется публичная тестовая сеть Taira, где вам нужен [аккаунт со средствами](/ru/cookbook/connect-to-taira.md). Чтобы работать с локальной сетью, поставьте перед её портом Torii прокси-сервер TLS.

### Подключение {#connect}

```swift
import Foundation
import IrohaSwift

// Read these from your app's configuration and secure storage.
let networkId = try NetworkId(literal: networkIdLiteral)
let keypair = try Keypair(privateKeyBytes: privateKeyData)

let networkPrefix = TairaTestnetProfile.i105Discriminant
let accountId = try keypair.accountId(networkPrefix: networkPrefix)
let auth = ToriiCanonicalRequestAuth(
    accountId: accountId,
    privateKey: keypair.privateKeyBytes
)

let torii = ToriiClient(
    baseURL: TairaTestnetProfile.toriiBaseURL,
    localSigningContext: ToriiLocalSigningContext(networkId: networkId),
    canonicalRequestAuth: auth
)
let sdk = IrohaSDK(toriiClient: torii)
```

`networkIdLiteral` — это хеш генезис-блока сети. Он начинается с `hash:`. `networkPrefix` — это префикс адреса: 369 в Taira и 753 по умолчанию. `Keypair.generate()` создаёт новый ключ Ed25519.

### Чтение {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` запрашивает следующую страницу, когда до неё доходит цикл. `page` читает одну страницу и возвращает `items`, `nextCursor` и `total`. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` и `assetHolders(of:)` работают так же.

## Попробуйте Taira в режиме только для чтения {#try-taira-read-only}

Начните с простой проверки по HTTP, чтобы убедиться, что устройство или симулятор может обратиться к публичной конечной точке Taira:

```swift
import Foundation

if #available(iOS 15.0, macOS 12.0, *) {
    let url = URL(string: "https://taira.sora.org/status")!
    var request = URLRequest(url: url)
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    let (data, response) = try await URLSession.shared.data(for: request)

    if let http = response as? HTTPURLResponse {
        print("status:", http.statusCode)
    }
    print(String(decoding: data, as: UTF8.self))
}
```

Пока вы создаёте UI и поведение при повторных попытках, используйте ту же проверку `URLSession` для `https://taira.sora.org/v1/assets/definitions?limit=5`. Переходите к вспомогательным функциям отправки `IrohaSDK` только после того, как приложение загрузит данные подписанта из защищённого хранилища, а аккаунт в Taira будет пополнен.

## Отправка и подтверждение {#submit-and-confirm}

Чтобы собрать и отправить транзакцию, используйте вспомогательные функции `IrohaSDK`. Они вызывают кодировщик транзакций на основе нативного моста:

```swift
let createdAt = torii.recommendedCreationTimeMs()

let quoted = try await InstructionTransactionV1.quotedPayload(
    draftFeePayment: .authority(chargeLimits: [], gasLimit: nil),
    client: torii,
    transactionKey: keypair,
    canonicalAuth: auth,
    chainDiscriminant: networkPrefix
) { feePayment in
    try IrohaSDK.buildTransferPayload(
        transfer: TransferRequest(
            networkId: networkId,
            authority: accountId,
            assetDefinitionId: TairaTestnetProfile.xorAssetDefinitionId,
            quantity: "1",
            destination: recipientId,
            feePayment: feePayment
        ),
        creationTimeMs: createdAt
    )
}

let message = InstructionTransactionV1.signingMessage(payload: quoted.payload)
let envelope = try InstructionTransactionV1.envelope(
    payload: quoted.payload,
    signature: try keypair.sign(message),
    ed25519PublicKey: keypair.publicKey
)
print("Submitting", envelope.hashHex)

let result = try await sdk.submitAndWait(
    envelope: envelope,
    pollOptions: PipelineStatusPollOptions(timeout: 60)
)
print(result.status.kind, result.status.blockHeight ?? 0)
```

Черновик комиссии означает, что платит подписывающий аккаунт. `quotedPayload` собирает транзакцию, запрашивает у Torii её точную комиссию и собирает транзакцию заново с полученными лимитами. Затем вы подписываете и отправляете эту полезную нагрузку. Сеть никогда не списывает больше подписанных лимитов. Этой вспомогательной функции нужен ключ Ed25519.

`submitAndWait` возвращает управление, когда транзакция получает статус `Applied`.

Если вы уже знаете безопасный максимум комиссии, укажите его в запросе как лимит списания и используйте более короткую форму. Подписанный запрос для неё не нужен:

```swift
let maximumFee = try FeeChargeLimit(
    kind: .nexus,
    assetDefinitionId: TairaTestnetProfile.xorAssetDefinitionId,
    maxAmount: "1"
)
let transfer = TransferRequest(
    networkId: networkId,
    authority: accountId,
    assetDefinitionId: TairaTestnetProfile.xorAssetDefinitionId,
    quantity: "1",
    destination: recipientId,
    feePayment: .authority(chargeLimits: [maximumFee], gasLimit: nil)
)
let applied = try await sdk.submitAndWait(transfer: transfer, keypair: keypair)
```

`TransferRequest`, `MintRequest` и `BurnRequest` до подписания проверяют канонические ID аккаунтов и канонические ID определений активов в Base58 без префикса.

## Потоковое получение событий {#stream-events}

::: warning
`streamEvents(filter:)` принимает фильтр по полям из `ToriiEventFields`. Потоки передают только текущие события и не воспроизводят прошлые. Откройте поток до отправки, а после повторного подключения прочитайте статус транзакции.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Обработка ошибок {#handle-errors}

| Ошибка | Значение |
| --- | --- |
| `ToriiClientError.api` | Torii отклонил запрос. Значение ошибки содержит `code`, `message` и `details`. |
| `ToriiClientError.invalidQuery` | Запрос недействителен. SDK его не отправил. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK и узел собраны из разных ревизий. |
| `PipelineStatusError.failure` | Транзакция завершилась со статусом `Rejected` или `Expired`. |
| `PipelineStatusError.timeout` | Результат неизвестен. Проверьте хеш; не отправляйте новую транзакцию. |

## Встроенный эскроу {#native-escrow}

Swift создает инструкции эскроу торговой площадки в виде полезной нагрузки Norito JSON через `NativeEscrowInstructionBuilders` или эквивалентные помощники `IrohaSDK.build*Escrow*`. См. [Эскроу для родных активов](/ru/blockchain/escrow.md#swift-and-ios) для примеров и токена разрешений для разрешения споров.

## Подписание {#signing}

`Keypair` — это упрощённый API для Ed25519. Для других алгоритмов используйте `generateSigningKey()` или `signingKey(fromSeed:)` объекта `IrohaSDK`. Они создают ключ ML-DSA-65, если при создании `IrohaSDK` не передать другое значение `defaultSigningAlgorithm`:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Передайте ключ в `sdk.buildSignedTransfer(transfer:signingKey:)`, затем отправьте полученный конверт.

Перечисление `SigningAlgorithm` включает Ed25519, secp256k1, варианты BLS normal и small, ML-DSA-65, ML-DSA-87, наборы параметров GOST R 34.10-2012, SM2 и Aigis-sig2 с SM3. Для всего, кроме упрощённого пути Ed25519, нужна поддержка нативного моста.

## Connect {#connect-1}

Клиент Connect реализован на Swift, а кодеки криптографии и кадров работают на основе `NoritoBridge`:

```swift
let appKeys = try ConnectCrypto.generateKeyPair()
let created = try await torii.createConnectSession(
    networkID: networkId,
    appPublicKey: appKeys.publicKey,
    nonce: nonce // 16 random bytes
)
let request = try ConnectClient.makeWebSocketRequest(
    baseURL: torii.baseURL,
    sid: created.sid,
    role: .app,
    token: created.tokenApp
)

let connect = ConnectClient(request: request)
let session = try ConnectSession(
    networkID: networkId,
    appKeyPair: appKeys,
    nonce: nonce,
    relayToken: created.tokenRelay,
    client: connect
)
await connect.start()

try await session.sendOpen(open: ConnectOpen(
    appPublicKey: appKeys.publicKey,
    appMetadata: ConnectAppMetadata(name: "Demo app", iconURL: nil, description: nil),
    constraints: ConnectConstraints(networkID: networkId),
    permissions: ConnectPermissions(methods: ["SIGN_REQUEST_TX"])
))
for try await event in session.eventStream() {
    print("connect event:", event)
}
```

Ключи приложения — это новые ключи ML-KEM-768 для этого сеанса, а не ключи аккаунта.

`ConnectSession` обрабатывает управляющие сообщения открытия и закрытия, чтение зашифрованных конвертов, ключи направлений, управление потоком, потоки событий, потоки балансов и диагностические журналы.

## Текущие возможности {#current-coverage}

Исходный код на Swift сейчас включает:

- вспомогательные HTTP-функции `ToriiClient` для аккаунтов, активов, псевдонимов, страниц обозревателя, RWA, контрактов, мультиподписи, управления, подписок, доступности данных, конфиденциальных активов, статуса узла и среды выполнения, работоспособности, метрик и потоков SSE
- построители транзакций `IrohaSDK` и вспомогательные функции отправки и опроса статуса для перевода, выпуска, уничтожения, регистрации активов ZK, метаданных, привязок идентификаторов, регистрации мультиподписи, развёртывания контрактов и бюллетеней управления
- поддержку очереди ожидающих транзакций через `PendingTransactionQueue` и `FilePendingTransactionQueue`
- вспомогательные функции для адресов аккаунтов и I105 через `AccountAddress` и `AccountId`
- интерфейсы подписания Ed25519, secp256k1, ML-DSA, BLS, GOST и SM2 с поддержкой нативного моста там, где она нужна
- построители полезной нагрузки встроенных инструкций эскроу для торговой площадки и отмены блокировки активов
- вспомогательные функции Connect для WebSocket, кадров, криптографии, сеансов, очередей, повторной передачи и диагностики
- сообщения V1 кошелька Kagemusha, его подключение и хранение ключей на iPhone, а также транспорты QR, Nearby и NFC, по которым передаются эти данные
- инструкции звонков Kaigi и доказательства для приватных звонков; см. [Авторизация Kaigi](/ru/guide/tutorials/kaigi.md)
- вспомогательные функции для SoraFS, доступности данных и вложений с доказательствами

## Примеры API {#api-examples}

Публичную реализацию смотрите в `IrohaSwift/Sources/IrohaSwift`, а проверенные тестами примеры использования из той же ревизии исходного кода — в `IrohaSwift/Tests/IrohaSwiftTests`.

## Ссылки на исходный код {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
