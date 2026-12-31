---
translation_locale: kk
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Swift және iOS {#swift-and-ios}

[Аударымды орындау](/kk/guide/tutorials/index.md#run-the-transfer)

Негізгі жұмыс кеңістігімен жеткізілетін Swift SDK — `IrohaSwift/` ішіндегі `IrohaSwift` Swift пакеті. Оның пакет манифесті үш кітапхана өнімін — `IrohaSwift`, `IrohaSwiftMobileTransports` және `IrohaSwiftTransferUI` — анықтайды және Swift tools 5.9 арқылы iOS 15+ пен macOS 12+ жүйелеріне арналған.

Оны iPhone, iPad немесе Mac қолданбасынан тізілім күйін оқу, транзакцияларды құрастыру және оларға қол қою, түпкіліктілікті күту, оқиғаларды ағынмен алу және әмиянға қосылу үшін пайдаланыңыз.

Пакет нативті `NoritoBridge` екілік нысанына тәуелді. Пакетті анықтау кезеңі құрастырудан бұрын `NoritoBridge.xcframework` артефактісін тексереді, ал нативті символдар жүктелмесе, транзакция немесе Connect криптография функциялары көпірдің қолжетімсіздігі туралы қате шығарады.

## Swift пакет менеджері {#swift-package-manager}

Жұмыс кеңістігінің жергілікті көшірмесімен әзірлегенде SwiftPM-ге жергілікті `IrohaSwift/` пакет каталогын көрсетіңіз. `Package.swift` пайдаланатын пакет идентификаторы — `IrohaSwift`:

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

Жолды қолданбаңызға сай өзгертіңіз. Пакетті репозиторий көшірмесінің ішінде қалдырыңыз: ол `vendor/nearby` және `vendor/boringssl-swiftpm` ішіндегі бастапқы код пакеттерін пайдаланады.

### Нативті көпірді құрастыру {#build-the-native-bridge}

Сізге толық Xcode, Python 3.12 және Apple платформаларының нысандары бар Rust 1.99.1 қажет. Алдымен Rust тәуелділіктерін жүктеп алыңыз, себебі құрастыру офлайн орындалады:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

Екі `MOBILE_SDK_WALLET_RUNTIME` мәні қолданба қабылдайтын Kagemusha әмиян файлдарына кім қол қоятынын таңдайды: уәкілетті тараптың атауы және оның ашық Ed25519 кілті, 64 кіші әріпті он алтылық цифр түрінде.

Скрипт `NoritoBridge.xcframework` артефактісін macOS, iOS құрылғылары және iOS симуляторы үшін құрастырады. Нәтиже өз машинаңызда әзірлеуге ғана арналған. Оны пайдаланбас бұрын [Репозиторий көшірмесіндегі Swift интеграциясы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) құжатындағы тексеру қадамдарын аяқтаңыз. Сол құжатта шығарылатын қолданбаға арналған құрастыру да сипатталған.

`MOBILE_SDK_APPLE_ARTIFACT_DIR` айнымалысын Xcode немесе `swift build` іске қосылатын ортада орнатыңыз. Онсыз пакет репозиторийдегі `dist/NoritoBridge.xcframework` артефактісін іздейді.

Оның орнына жарияланған көпірді пайдалану үшін SwiftPM пакетті шешпес бұрын сәйкес `NoritoBridge` мұрағатын тұтынушы тексергішімен орнатыңыз. Ол үшін шығарушы коммиттің немесе оның тек бекітулерді механикалық түрде жаңартатын дәл еншілес коммитінің таза көшірмесі, сол көшірменің `Cargo.lock` файлының тек оқуға арналған сыртқы көшірмесі, Python 3.10+ және Apple командалық жол құралдары қажет, бірақ шығарушының Rust құралдар жинағы қажет емес. Мұрағаттың SHA-256 мәнін және толық шығарушы коммитті жүктелген файлдың өзінен емес, тәуелсіз аутентификацияланған шығарылым дәлелдерінен алыңыз:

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

`IrohaSwift/VERSION` пакет пен мұрағаттың нұсқасын белгілейді. Алғашқы қол қойылған ашық шығарылым әлі жарияланбаған. [NoritoBridge тұтынушысын орнату](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation) бөлімін қараңыз.

## Жылдам бастау {#quickstart}

Swift SDK қол қойылған сұраныстарды тек HTTPS арқылы жібереді. Ол `http://127.0.0.1` мекенжайын қоса алғанда, кез келген `http://` мекенжайына аккаунттың тіркелгі деректерін қосудан бас тартады. Сондықтан мысалдар жалпыға ашық Taira сынақ желісін пайдаланады, онда сізге [қаржыландырылған аккаунт](/kk/cookbook/connect-to-taira.md) қажет. Жергілікті желіні пайдалану үшін оның Torii портының алдына TLS проксиін қойыңыз.

### Қосылу {#connect}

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

`networkIdLiteral` — желінің генезис блогының хэші. Ол `hash:` деп басталады. `networkPrefix` — мекенжай префиксі: Taira желісінде 369, әдепкі бойынша 753. `Keypair.generate()` жаңа Ed25519 кілтін жасайды.

### Оқу {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` цикл келесі бетке жеткенде сол бетті сұратады. `page` бір бетті оқып, `items`, `nextCursor` және `total` мәндерін қайтарады. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` және `assetHolders(of:)` дәл осылай жұмыс істейді.

## Taira желісін тек оқу режимінде сынап көру {#try-taira-read-only}

Құрылғының немесе симулятордың жалпыға ашық Taira соңғы нүктесіне жете алатынын растау үшін қарапайым HTTP тексеруінен бастаңыз:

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

UI мен қайталау тәртібін құрастырып жатқанда `https://taira.sora.org/v1/assets/definitions?limit=5` үшін дәл сол `URLSession` тексеруін пайдаланыңыз. `IrohaSDK` жіберу көмекші функцияларына қолданба қол қою материалын қорғалған қоймадан жүктегеннен кейін және аккаунтта Taira желісінде қаражат болғаннан кейін ғана ауысыңыз.

## Жіберу және растау {#submit-and-confirm}

Транзакцияны құрастырып, жіберу үшін `IrohaSDK` көмекші функцияларын пайдаланыңыз. Олар нативті көпірге негізделген транзакция кодтауышын шақырады:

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

Нобайдағы комиссия оны қол қоятын аккаунт төлейтінін білдіреді. `quotedPayload` транзакцияны құрастырып, оның нақты комиссиясын Torii-ден сұрайды және қайтарылған шектеулермен қайта құрастырады. Содан кейін сіз сол мазмұнға қол қойып, жібересіз. Желі қол қойылған шектеулерден артық комиссияны ешқашан алмайды. Бұл көмекші функцияға Ed25519 кілті қажет.

`submitAndWait` транзакция `Applied` болғанда қайтады.

Комиссияның қауіпсіз ең жоғарғы мәнін алдын ала білсеңіз, оны сұранысқа алынатын соманың шегі ретінде енгізіп, қысқарақ түрін пайдаланыңыз. Оған қол қойылған сұраныс қажет емес:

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

`TransferRequest`, `MintRequest` және `BurnRequest` қол қоймас бұрын канондық аккаунт ID мәндерін және префикссіз канондық Base58 актив анықтамасы ID мәндерін тексереді.

## Оқиғаларды ағынмен алу {#stream-events}

::: warning
`streamEvents(filter:)` әдісі `ToriiEventFields` ішіндегі өрістер бойынша сүзгі қабылдайды. Ағындар тек нақты уақытта жұмыс істейді және өткен оқиғаларды қайта жібермейді. Ағынды транзакцияны жібермес бұрын ашыңыз, ал қайта қосылған соң транзакция мәртебесін оқыңыз.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Қателерді өңдеу {#handle-errors}

| Қате | Мағынасы |
| --- | --- |
| `ToriiClientError.api` | Torii сұранысты қабылдамады. Оның мәнінде `code`, `message` және `details` бар. |
| `ToriiClientError.invalidQuery` | Сұрау жарамсыз. SDK оны жіберген жоқ. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK мен түйін әртүрлі ревизиялардан алынған. |
| `PipelineStatusError.failure` | Транзакция `Rejected` немесе `Expired` мәртебесімен аяқталды. |
| `PipelineStatusError.timeout` | Нәтиже белгісіз. Хэшті тексеріңіз; жаңа транзакция жібермеңіз. |

## Кіріктірілген эскроу {#native-escrow}

Swift нарықтық эскроу нұсқауларын `NativeEscrowInstructionBuilders` немесе сәйкес `IrohaSDK.build*Escrow*` көмекшілері арқылы Norito JSON жүктемелері ретінде жасайды. Мысалдар және дауды шешуші рұқсат токені үшін [Туынды активтерді сенімхатта сақтау](/kk/blockchain/escrow.md#swift-and-ios)-ге қараңыз.

## Қол қою {#signing}

`Keypair` — Ed25519 алгоритміне арналған ыңғайлы API. Басқа алгоритмдер үшін `IrohaSDK` нысанының `generateSigningKey()` немесе `signingKey(fromSeed:)` әдісін пайдаланыңыз. `IrohaSDK` нысанын жасағанда басқа `defaultSigningAlgorithm` бермесеңіз, олар ML-DSA-65 кілтін жасайды:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Кілтті `sdk.buildSignedTransfer(transfer:signingKey:)` әдісіне беріп, содан кейін қайтарылған конвертті жіберіңіз.

`SigningAlgorithm` тізбелеуі Ed25519, secp256k1, BLS алгоритмінің normal және small нұсқаларын, ML-DSA-65, ML-DSA-87, GOST R 34.10-2012 параметрлер жинақтарын, SM2 және SM3 хэші бар Aigis-sig2 алгоритмін қамтиды. Ed25519 ыңғайлы жолынан тыс жағдайда нативті көпірдің қолдауы қажет.

## Connect арқылы қосылу {#connect-1}

Connect клиенті Swift бастапқы кодында іске асырылған, ал оның криптографиясы мен кадр кодектері `NoritoBridge` негізінде жұмыс істейді:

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

Қолданба кілттері — аккаунт кілттері емес, осы сеансқа жаңадан жасалған ML-KEM-768 кілттері.

`ConnectSession` ашу мен жабу басқару хабарларын, шифрланған конверттерді оқуды, бағыт кілттерін, ағынды реттеуді, оқиға ағындарын, баланс ағындарын және диагностика журналдарын өңдейді.

## Ағымдағы қамту {#current-coverage}

Swift бастапқы коды қазір мыналарды қамтиды:

- аккаунттарға, активтерге, бүркеншік аттарға, шолғыш беттеріне, RWA, келісімшарттарға, көп қолтаңбаға, басқаруға, жазылымдарға, деректер қолжетімділігіне, құпия активтерге, түйін/орындау ортасының мәртебесіне, жай-күйге, метрикаларға және SSE ағындарына арналған `ToriiClient` HTTP көмекші функциялары
- аударым, эмиссия, жою, ZK активін тіркеу, метадеректер, идентификаторға өтінімдер, көп қолтаңбалы аккаунтты тіркеу, келісімшартты орналастыру және басқару бюллетеньдері үшін `IrohaSDK` транзакция құрастырушылары, жіберу және мәртебе сұрау көмекші функциялары
- `PendingTransactionQueue` және `FilePendingTransactionQueue` арқылы күтудегі транзакциялар кезегін қолдау
- `AccountAddress` және `AccountId` арқылы аккаунт мекенжайы мен I105 көмекші функциялары
- Ed25519, secp256k1, ML-DSA, BLS, GOST және SM2 қол қою интерфейстері, қажет жерде нативті көпір қолдауымен
- маркетплейс эскроуы мен актив құлпының күшін жоюға арналған кіріктірілген эскроу нұсқауы мазмұнының құрастырушылары
- Connect үшін WebSocket, кадр, криптография, сеанс, кезек, қайта жіберу және диагностика көмекші функциялары
- Kagemusha әмиянының V1 хабарлары, тіркеуі және iPhone кілт қоймасы, сондай-ақ оларды тасымалдайтын QR, Nearby және NFC арналары
- Kaigi қоңырауының нұсқаулары және құпия қоңырау дәлелдемелері; [Kaigi авторизациясы](/kk/guide/tutorials/kaigi.md) бөлімін қараңыз
- SoraFS, деректер қолжетімділігі және дәлелдеме тіркемелері үшін көмекші функциялар

## API мысалдары {#api-examples}

Жалпыға ашық іске асырылымды `IrohaSwift/Sources/IrohaSwift` ішінен, ал дәл сол бастапқы код ревизиясындағы тексерілген қолдану мысалдарын `IrohaSwift/Tests/IrohaSwiftTests` ішінен қараңыз.

## Бастапқы код сілтемелері {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
