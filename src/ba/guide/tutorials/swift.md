---
translation_locale: ba
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Swift һәм iOS {#swift-and-ios}

[Күсермәне башҡарыу](/ba/guide/tutorials/index.md#run-the-transfer)

Төп проект менән бергә таратылған Swift SDK — `IrohaSwift/` каталогындағы `IrohaSwift` исемле Swift пакеты. Пакет манифесында өс китапхана продукты — `IrohaSwift`, `IrohaSwiftMobileTransports` һәм `IrohaSwiftTransferUI` — билдәләнгән. Пакет Swift 5.9 ҡоралдары менән iOS 15+ һәм macOS 12+ өсөн йыйыуға тәғәйенләнгән.

Уның ярҙамында iPhone, iPad йәки Mac ҡушымтаһынан реестр торошон уҡығыҙ, транзакциялар төҙөп, уларға ҡул ҡуйығыҙ, тулыһынса раҫланыуын көтөгөҙ, ваҡиғалар ағымын ҡабул итегеҙ һәм янсыҡҡа тоташығыҙ.

Пакет платформа өсөн йыйылған `NoritoBridge` бинар маҡсат модуленә бәйле. Пакет бәйлелектәрен асыҡлағанда, йыйыу башланғансы уҡ `NoritoBridge.xcframework` артефакты тикшерелә. Платформаның код символдары тейәлмәһә, транзакциялар йәки Connect өсөн криптографик ғәмәлдәр башҡарған код күперҙең эшләмәүе хаҡында хата ҡайтара.

## Swift Package Manager ҡулланыу {#swift-package-manager}

Репозиторийҙың эш күсермәһе менән эшләгәндә SwiftPM өсөн `IrohaSwift/` пакетының локаль каталогын күрһәтегеҙ. `Package.swift` ҡулланған пакет идентификаторы — `IrohaSwift`:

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

Юлды үҙ ҡушымтағыҙға яраҡлаштырығыҙ. Пакетты репозиторийҙың эш күсермәһе эсендә ҡалдырығыҙ, сөнки ул `vendor/nearby` һәм `vendor/boringssl-swiftpm` каталогтарындағы сығанаҡ код пакеттарын ҡуллана.

### Платформа өсөн күперҙе йыйыу {#build-the-native-bridge}

Һеҙгә Xcode-тың тулы версияһы, Python 3.12 һәм Apple платформалары өсөн компиляциялау компоненттары менән бергә Rust 1.99.1 кәрәк. Йыйыу офлайн башҡарыла, шуға күрә тәүҙә Rust бәйлелектәрен күсереп алығыҙ:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

`MOBILE_SDK_WALLET_RUNTIME` өсөн ике ҡиммәт ҡушымта ҡабул иткән Kagemusha янсығы файлдарына кем ҡул ҡуйырға тейешлеген билдәләй. Былар — вәкәләтле яҡтың исеме һәм уның бәләкәй хәрефтәр ҡулланып, ун алтылы системала 64 цифр менән яҙылған асыҡ Ed25519 асҡысы.

Скрипт `NoritoBridge.xcframework` файлын macOS, iOS ҡоролмалары һәм iOS симуляторы өсөн йыя. Һөҙөмтә үҙ компьютерығыҙҙа ҡушымта яҙыу өсөн тәғәйенләнгән. Уны ҡулланыр алдынан [Swift-ты локаль эш күсермәһендә интеграциялау](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) бүлегендәге тикшереү аҙымдарын үтәгеҙ. Шул уҡ документта сығарылышҡа әҙерләнгән ҡушымта өсөн йыйыу тәртибе лә тасуирлана.

Xcode йәки `swift build` эшләтеп ебәрелгән мөхиттә `MOBILE_SDK_APPLE_ARTIFACT_DIR` үҙгәреүсеһенә ҡиммәт бирегеҙ. Ул күрһәтелмәһә, пакет `dist/NoritoBridge.xcframework` файлын репозиторийҙан эҙләй.

Уның урынына баҫтырылған күперҙе ҡулланыу өсөн SwiftPM пакетты хәл иткәнсе тап килгән `NoritoBridge` архивын ҡулланыусы тикшергесе менән ҡуйығыҙ. Уның өсөн етештереүсе коммиттың йәки уның тик беркетмәләрҙе механик рәүештә яңыртҡан теүәл бала коммитының таҙа күсермәһе, шул күсермәнең `Cargo.lock` файлының тик уҡыу өсөн тышҡы күсермәһе, Python 3.10+ һәм Apple командалар юлы ҡоралдары кәрәк, әммә етештереүсенең Rust ҡоралдар йыйылмаһы кәрәкмәй. Архивтың SHA-256 ҡиммәтен һәм тулы етештереүсе коммитты йөкләп алынған файлдың үҙенән түгел, ә бәйһеҙ аутентификацияланған релиз дәлилдәренән алығыҙ:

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

`IrohaSwift/VERSION` пакет һәм архив версияһын билдәләй. Беренсе ҡул ҡуйылған асыҡ релиз әлегә баҫтырылмаған. [NoritoBridge ҡулланыусыһын ҡуйыу](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation) бүлеген ҡарағыҙ.

## Тиҙ башлау {#quickstart}

Swift SDK ҡул ҡуйылған һорауҙарҙы HTTPS аша ғына ебәрә. Ул аккаунттың таныу мәғлүмәттәрен `http://` менән башланған адресҡа, шул иҫәптән `http://127.0.0.1` адресына ла, ҡушыуҙан баш тарта. Шуға күрә миҫалдарҙа асыҡ Taira һынау селтәре ҡулланыла. Унда һеҙгә [балансында аҡса булған аккаунт](/ba/cookbook/connect-to-taira.md) кәрәк. Локаль селтәрҙе ҡулланыу өсөн уның Torii порты алдына TLS проксиһын ҡуйығыҙ.

### Тоташыу {#connect}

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

`networkIdLiteral` — селтәрҙең генезис блогы хешы. Ул `hash:` менән башлана. `networkPrefix` — адрес префиксы. Taira-ла ул 369, ә айырым күрһәтелмәһә, 753. `Keypair.generate()` яңы Ed25519 асҡысын булдыра.

### Уҡыу {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

Цикл сираттағы биткә еткәс, `items` шул битте һорай. `page` бер битте уҡый һәм `items`, `nextCursor`, `total` ҡиммәттәрен ҡайтара. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` һәм `assetHolders(of:)` шул уҡ рәүешле эшләй.

## Taira-ны уҡыу режимында һынап ҡарау {#try-taira-read-only}

Ҡоролманың йәки симуляторҙың Taira селтәрендәге асыҡ мөрәжәғәт нөктәһенә тоташа алыуын тикшереү өсөн ябай HTTP һорауынан башлағыҙ:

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

UI һәм ҡабатлап ҡарау тәртибен эшләгәндә шул уҡ `URLSession` тикшереүен `https://taira.sora.org/v1/assets/definitions?limit=5` адресы өсөн ҡулланығыҙ. Ҡушымта ҡул ҡуйыусының мәғлүмәттәрен яҡланған һаҡлағыстан тейәгәс һәм Taira селтәрендә аккаунтҡа аҡса һалынғас ҡына `IrohaSDK` ярҙамында транзакция ебәреү функцияларына күсегеҙ.

## Ебәреү һәм раҫлау {#submit-and-confirm}

Транзакция төҙөү һәм ебәреү өсөн `IrohaSDK` ярҙамсы функцияларын ҡулланығыҙ. Улар платформаға хас күпер аша эшләгән транзакция кодлағысын саҡыра:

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

Ҡараламалағы комиссия параметры түләүҙе ҡул ҡуйған аккаунт башҡарыуын күрһәтә. `quotedPayload` транзакцияны төҙөй, Torii-ҙан комиссияның теүәл күләмен һорай һәм ҡайтарылған сиктәрҙе иҫәпкә алып, транзакцияны яңынан төҙөй. Шунан һеҙ ошо файҙалы мәғлүмәттәргә ҡул ҡуяһығыҙ һәм уларҙы ебәрәһегеҙ. Селтәр бер ҡасан да ҡултамға менән раҫланған сиктәрҙән артыҡ аҡса алмай. Был ярҙамсы методҡа Ed25519 асҡысы кәрәк.

Транзакцияның статусы `Applied` булғас, `submitAndWait` эшен тамамлай.

Комиссияның хәүефһеҙ иң юғары күләмен алдан белһәгеҙ, уны һорауҙа түләү сиге итеп күрһәтегеҙ һәм ҡыҫҡараҡ форманы ҡулланығыҙ. Уның өсөн ҡул ҡуйылған һорау кәрәкмәй:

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

`TransferRequest`, `MintRequest` һәм `BurnRequest` ҡул ҡуйыр алдынан аккаунттарҙың каноник ID ҡиммәттәрен һәм актив билдәләмәләренең префиксһыҙ Base58 форматындағы каноник ID ҡиммәттәрен тикшерә.

## Ваҡиғаларҙы ағым аша алыу {#stream-events}

::: warning
`streamEvents(filter:)` методы `ToriiEventFields` ҡырҙары буйынса фильтр ҡабул итә. Ағымдар реаль ваҡытта ғына эшләй һәм үткән ваҡиғаларҙы ҡабат ебәрмәй. Транзакцияны ебәрер алдынан ағымды асығыҙ, ә яңынан тоташҡас, транзакцияның статусын уҡығыҙ.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Хаталарҙы эшкәртеү {#handle-errors}

| Хата | Мәғәнәһе |
| --- | --- |
| `ToriiClientError.api` | Torii һорауҙы кире ҡаҡты. Хата ҡиммәтендә `code`, `message` һәм `details` ҡырҙары бар. |
| `ToriiClientError.invalidQuery` | Уҡыу һорауы дөрөҫ түгел. SDK уны ебәрмәне. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK һәм төйөн сығанаҡ кодтың төрлө версияларынан йыйылған. |
| `PipelineStatusError.failure` | Транзакция `Rejected` йәки `Expired` статусы менән тамамланды. |
| `PipelineStatusError.timeout` | Һөҙөмтә билдәһеҙ. Хешты тикшерегеҙ, яңы транзакция ебәрмәгеҙ. |

## Реестрҙағы эскроу {#native-escrow}

Swift баҙар эскроуы инструкцияларын `NativeEscrowInstructionBuilders` йәки уларға тиң `IrohaSDK.build*Escrow*` ярҙамсылары аша Norito JSON файҙалы йөктәре рәүешендә төҙөй. Миҫалдар һәм бәхәсте хәл итеүсе рөхсәт токены өсөн [протоколға индерелгән актив эскроуын](/ba/blockchain/escrow.md#swift-and-ios) ҡарағыҙ.

## Ҡул ҡуйыу {#signing}

`Keypair` — Ed25519 менән эшләүҙе еңеләйткән API. Башҡа алгоритмдар өсөн `IrohaSDK` объектының `generateSigningKey()` йәки `signingKey(fromSeed:)` методын ҡулланығыҙ. `IrohaSDK` объектын төҙөгәндә `defaultSigningAlgorithm` өсөн башҡа ҡиммәт тапшырмаһағыҙ, был методтар ML-DSA-65 асҡысын булдыра:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Асҡысты `sdk.buildSignedTransfer(transfer:signingKey:)` методына тапшырығыҙ, шунан ул ҡайтарған конвертты ебәрегеҙ.

`SigningAlgorithm` һанап сығыу тибына Ed25519, secp256k1, BLS-тың ғәҙәти һәм бәләкәй варианттары, ML-DSA-65, ML-DSA-87, GOST R 34.10-2012 параметрҙары йыйылмалары, SM2 һәм SM3 менән бергә ҡулланылған Aigis-sig2 инә. Ed25519 өсөн ябайлаштырылған интерфейстан тыш, бөтә осраҡтарҙа ла платформа күперенең был алгоритмдарҙы хуплауы талап ителә.

## Connect {#connect-1}

Connect клиенты Swift телендә яҙылған, ә криптография һәм кадр кодектары өсөн `NoritoBridge` ҡулланыла:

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

Ҡушымта асҡыстары — ошо сеанс өсөн генә яңы булдырылған ML-KEM-768 асҡыстары. Улар аккаунт асҡыстары түгел.

`ConnectSession` сеансты асыу һәм ябыу командаларын, шифрланған конверттарҙы уҡыуҙы, йүнәлеш асҡыстарын, ағым менән идара итеүҙе, ваҡиғалар һәм баланс ағымдарын, шулай уҡ диагностика журналдарын эшкәртә.

## Әлеге мөмкинлектәр {#current-coverage}

Әлеге ваҡытта Swift сығанаҡ кодына түбәндәгеләр инә:

- аккаунттар, активтар, псевдонимдар, күҙәткес биттәре, RWA, контракттар, күп ҡултамға, идара итеү, яҙылыуҙар, мәғлүмәттәрҙе алыу мөмкинлеге, конфиденциаль активтар, төйөн һәм башҡарыу мөхите статусы, эшкә яраҡлылыҡ, метрикалар һәм SSE ағымдары өсөн `ToriiClient` ярҙамсы HTTP функциялары
- күсереү, сығарыу, юҡ итеү, ZK активын теркәү, метамәғлүмәттәр менән эшләү, идентификаторға хоҡуҡ белдереү, күп ҡултамғалы аккаунтты теркәү, контрактты йәйелдереү һәм идара итеү мәсьәләләре буйынса тауыш биреү бюллетендәре өсөн `IrohaSDK` транзакция төҙөү ҡоралдары, транзакцияны ебәреү һәм статусын даими һорап тороу методтары
- `PendingTransactionQueue` һәм `FilePendingTransactionQueue` ярҙамында көтөүҙәге транзакциялар сираты менән эшләү
- `AccountAddress` һәм `AccountId` аша аккаунт адрестары һәм I105 менән эшләү өсөн ярҙамсы функциялар
- Ed25519, secp256k1, ML-DSA, BLS, GOST һәм SM2 алгоритмдары менән ҡул ҡуйыу интерфейстары, кәрәк булған осраҡтарҙа платформа күпере лә ҡулланыла
- сауҙа майҙансығы эскроуы һәм активты бикләүҙе ғәмәлдән сығарыу өсөн реестрҙың эскроу инструкцияларына файҙалы мәғлүмәттәр төҙөү ҡоралдары
- Connect өсөн WebSocket, кадрҙар, криптография, сеанстар, сираттар, хәбәрҙәрҙе ҡабат ебәреү һәм диагностика менән эшләүсе ярҙамсы функциялар
- Kagemusha янсығының V1 хәбәрҙәре, теркәлеү һәм iPhone-да асҡыстарҙы һаҡлау, шулай уҡ хәбәрҙәрҙе тапшырыу өсөн QR, Nearby һәм NFC саралары
- Kaigi аша шылтыратыу инструкциялары һәм йәшерен шылтыратыуҙар өсөн иҫбатлауҙар. [Kaigi авторизацияһы](/ba/guide/tutorials/kaigi.md) бүлеген ҡарағыҙ
- SoraFS менән эшләү, мәғлүмәттәрҙең алырлыҡ булыуын тәьмин итеү һәм иҫбатлауҙарҙы беркетеү өсөн ярҙамсы функциялар

## API миҫалдары {#api-examples}

Дөйөм ҡулланыуға тәғәйенләнгән кодты `IrohaSwift/Sources/IrohaSwift` каталогынан, ә шул уҡ сығанаҡ код редакцияһында һыналған ҡулланыу миҫалдарын `IrohaSwift/Tests/IrohaSwiftTests` каталогынан алығыҙ.

## Сығанаҡ кодҡа һылтанмалар {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
