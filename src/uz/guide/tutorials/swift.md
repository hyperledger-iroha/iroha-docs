---
translation_locale: uz
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# Swift va iOS {#swift-and-ios}

[O‘tkazmani bajarish](/uz/guide/tutorials/index.md#run-the-transfer)

Asosiy ish maydoni yetkazadigan Swift SDK — `IrohaSwift/` katalogidagi `IrohaSwift` Swift paketi. Uning paket manifesti uchta kutubxona mahsulotini — `IrohaSwift`, `IrohaSwiftMobileTransports` va `IrohaSwiftTransferUI` — belgilaydi hamda Swift vositalari 5.9 bilan iOS 15+ va macOS 12+ tizimlariga mo‘ljallangan.

Undan iPhone, iPad yoki Mac ilovasida reyestr holatini o‘qish, tranzaksiyalarni tuzish va imzolash, yakuniylikni kutish, hodisalar oqimini o‘qish hamda hamyonga ulanish uchun foydalaning.

Paket nativ `NoritoBridge` binar yig‘ish maqsadiga bog‘liq. Paketni aniqlash bosqichi yig‘ishdan oldin `NoritoBridge.xcframework` artefaktini tekshiradi. Nativ simvollar yuklanmagan bo‘lsa, tranzaksiya yoki Connect kriptografiyasi yo‘llari ko‘prik mavjud emasligi haqida xato beradi.

## Swift paket menejeri {#swift-package-manager}

Ish maydonining ishchi nusxasi bilan ishlaganda SwiftPM-ga mahalliy `IrohaSwift/` paket katalogini ko‘rsating. `Package.swift` ishlatadigan paket identifikatori — `IrohaSwift`:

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

Yo‘lni ilovangizga moslang. Paketni repozitoriy ishchi nusxasi ichida saqlang: u `vendor/nearby` va `vendor/boringssl-swiftpm` ichidagi manba paketlaridan foydalanadi.

### Nativ ko‘prikni yig‘ish {#build-the-native-bridge}

Sizga to‘liq Xcode, Python 3.12 va Apple yig‘ish maqsadlari o‘rnatilgan Rust 1.99.1 kerak. Avval Rust bog‘liqliklarini yuklab oling, chunki yig‘ish oflayn bajariladi:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

Ikkita `MOBILE_SDK_WALLET_RUNTIME` qiymati ilova qabul qiladigan Kagemusha hamyon fayllarini kim imzolashini belgilaydi: vakolat nomi va uning 64 ta kichik harfli o‘n oltilik belgidan iborat ochiq Ed25519 kaliti.

Skript macOS, iOS qurilmalari va iOS simulyatori uchun `NoritoBridge.xcframework` ni yig‘adi. Natija o‘z kompyuteringizda ishlab chiqish uchun mo‘ljallangan. Undan foydalanishdan oldin [Ishchi nusxaga xos Swift integratsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) hujjatidagi tekshirish qadamlarini bajaring. O‘sha hujjatda chiqariladigan ilova uchun yig‘ish ham tavsiflangan.

Xcode yoki `swift build` ishga tushadigan muhitda `MOBILE_SDK_APPLE_ARTIFACT_DIR` ni belgilang. Usiz paket `dist/NoritoBridge.xcframework` ni repozitoriydan qidiradi.

Buning o‘rniga e’lon qilingan ko‘prikdan foydalanish uchun SwiftPM paketni aniqlashidan oldin mos `NoritoBridge` arxivini iste’molchi tekshiruvchisi bilan o‘rnating. Buning uchun ishlab chiqargan commitning yoki uning aynan mexanik pin vorisining toza nusxasi, shu nusxadagi `Cargo.lock` ning tashqi, faqat o‘qish uchun nusxasi, Python 3.10+ va Apple buyruq satri vositalari kerak, ammo ishlab chiqaruvchining Rust asboblar to‘plami kerak emas. Arxivning SHA-256 qiymatini va ishlab chiqargan commitning to‘liq identifikatorini yuklab olingan faylning o‘zidan emas, mustaqil autentifikatsiya qilingan reliz dalillaridan oling:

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

`IrohaSwift/VERSION` paket va arxiv versiyasini belgilaydi. Birinchi imzolangan ochiq reliz hali e’lon qilinmagan. [NoritoBridge iste’molchi o‘rnatmasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation) ga qarang.

## Tezkor boshlash {#quickstart}

Swift SDK imzolangan so‘rovlarni faqat HTTPS orqali yuboradi. U hisobga kirish ma’lumotlarini `http://` manziliga, jumladan `http://127.0.0.1` manziliga biriktirishni rad etadi. Shu sababli misollarda ommaviy Taira sinov tarmog‘i ishlatiladi, u yerda sizga [mablag‘ kiritilgan hisob](/uz/cookbook/connect-to-taira.md) kerak. Mahalliy tarmoqdan foydalanish uchun uning Torii porti oldiga TLS proksi o‘rnating.

### Ulanish {#connect}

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

`networkIdLiteral` — tarmoq genezis blokining xeshi. U `hash:` bilan boshlanadi. `networkPrefix` — manzil prefiksi: Taira tarmog‘ida 369, standart holatda 753. `Keypair.generate()` yangi Ed25519 kalitini yaratadi.

### O‘qish {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` sikl keyingi sahifaga yetganda uni so‘raydi. `page` bitta sahifani o‘qiydi va `items`, `nextCursor` hamda `total` ni qaytaradi. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` va `assetHolders(of:)` ham xuddi shunday ishlaydi.

## Taira tarmog‘ini faqat o‘qish rejimida sinab ko‘rish {#try-taira-read-only}

Qurilma yoki simulyator ommaviy Taira so‘nggi nuqtasiga yetib bora olishini tasdiqlash uchun oddiy HTTP tekshiruvidan boshlang:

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

UI va qayta urinish mantig‘ini ishlab chiqayotganda `https://taira.sora.org/v1/assets/definitions?limit=5` uchun ham xuddi shu `URLSession` tekshiruvidan foydalaning. `IrohaSDK` yuborish yordamchilariga faqat ilova imzolovchi kalitlarini himoyalangan ombordan yuklagandan va Taira tarmog‘idagi hisobga mablag‘ kiritilgandan keyin o‘ting.

## Yuborish va tasdiqlash {#submit-and-confirm}

Tranzaksiyani tuzish va yuborish uchun `IrohaSDK` yordamchilaridan foydalaning. Ular nativ ko‘prikka asoslangan tranzaksiya kodlovchisini chaqiradi:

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

Qoralama komissiya imzolovchi hisob to‘lashini bildiradi. `quotedPayload` tranzaksiyani tuzadi, Torii xizmatidan uning aniq komissiyasini so‘raydi va uni qaytgan cheklovlar bilan qayta tuzadi. Keyin siz shu foydali yukni imzolab yuborasiz. Tarmoq hech qachon imzolangan cheklovlardan ortiq undirmaydi. Bu yordamchi funksiyaga Ed25519 kaliti kerak.

`submitAndWait` tranzaksiya `Applied` holatiga o‘tganda qaytadi.

Xavfsiz eng yuqori komissiyani allaqachon bilsangiz, uni so‘rovga undirish cheklovi sifatida joylang va qisqaroq shakldan foydalaning. Unga imzolangan so‘rov kerak emas:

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

`TransferRequest`, `MintRequest` va `BurnRequest` imzolashdan oldin kanonik hisob identifikatorlarini hamda prefikssiz kanonik Base58 aktiv ta’rifi identifikatorlarini tekshiradi.

## Hodisalar oqimini o‘qish {#stream-events}

::: warning
`streamEvents(filter:)` `ToriiEventFields` maydonlari bo‘yicha filtrni qabul qiladi. Oqimlar faqat jonli uzatiladi va o‘tgan hodisalarni qayta yubormaydi. Oqimni tranzaksiyani yuborishdan oldin oching, qayta ulangandan keyin esa tranzaksiya holatini o‘qing.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Xatolarni qayta ishlash {#handle-errors}

| Xato | Ma’nosi |
| --- | --- |
| `ToriiClientError.api` | Torii so‘rovni rad etdi. Uning qiymatida `code`, `message` va `details` bor. |
| `ToriiClientError.invalidQuery` | So‘rov yaroqsiz. SDK uni yubormadi. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK va tugun turli reviziyalardan olingan. |
| `PipelineStatusError.failure` | Tranzaksiya `Rejected` yoki `Expired` holatida tugadi. |
| `PipelineStatusError.timeout` | Natija noma’lum. Xeshni tekshiring; yangi tranzaksiya yubormang. |

## O‘rnatilgan eskrou {#native-escrow}

Swift bozor eskrousi ko‘rsatmalarini `NativeEscrowInstructionBuilders` yoki ularga teng `IrohaSDK.build*Escrow*` yordamchilari orqali Norito JSON foydali yuklari sifatida yaratadi. Misollar va nizoni hal qiluvchi ruxsat tokeni uchun [Mahalliy aktiv eskrousi](/uz/blockchain/escrow.md#swift-and-ios) bo‘limiga qarang.

## Imzolash {#signing}

`Keypair` — Ed25519 uchun qulay API. Boshqa algoritmlar uchun `IrohaSDK` obyektidagi `generateSigningKey()` yoki `signingKey(fromSeed:)` dan foydalaning. `IrohaSDK` ni yaratishda boshqa `defaultSigningAlgorithm` berilmasa, ular ML-DSA-65 kalitini yaratadi:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Kalitni `sdk.buildSignedTransfer(transfer:signingKey:)` ga bering, so‘ngra qaytgan o‘ramni yuboring.

`SigningAlgorithm` sanoq turida Ed25519, secp256k1, BLS normal va small variantlari, ML-DSA-65, ML-DSA-87, GOST R 34.10-2012 parametrlar to‘plamlari, SM2 hamda SM3 bilan ishlaydigan Aigis-sig2 bor. Qulay Ed25519 yo‘lidan tashqari hamma holatda nativ ko‘prik kerak.

## Connect protokoli {#connect-1}

Connect mijozi Swift manba kodida yozilgan, uning kriptografiyasi va kadr kodeklarini `NoritoBridge` ta’minlaydi:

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

Ilova kalitlari hisob kalitlari emas, balki shu seans uchun yangi yaratilgan ML-KEM-768 kalitlaridir.

`ConnectSession` ochish va yopish boshqaruvlari, shifrlangan o‘ramlarni o‘qish, yo‘nalish kalitlari, oqimni boshqarish, hodisa oqimlari, balans oqimlari va diagnostika jurnallari bilan ishlaydi.

## Hozirgi qamrov {#current-coverage}

Swift manba kodi hozirda quyidagilarni o‘z ichiga oladi:

- hisoblar, aktivlar, taxalluslar, eksplorer sahifalari, RWA, shartnomalar, ko‘p imzoli hisob, boshqaruv, obunalar, ma’lumotlar mavjudligi, maxfiy aktivlar, tugun va bajarish muhiti holati, sog‘lomlik, metrikalar va SSE oqimlari uchun `ToriiClient` HTTP yordamchilari
- o‘tkazish, zarb qilish, yo‘q qilish, ZK aktivlarni ro‘yxatdan o‘tkazish, metama’lumotlar, identifikatorlarni biriktirish, ko‘p imzoli hisobni ro‘yxatdan o‘tkazish, shartnomani joylashtirish va boshqaruv ovoz byulletenlari uchun `IrohaSDK` tranzaksiya tuzuvchilari hamda yuborish va holatni so‘rash yordamchi funksiyalari
- `PendingTransactionQueue` va `FilePendingTransactionQueue` orqali kutilayotgan tranzaksiyalar navbatini qo‘llab-quvvatlash
- `AccountAddress` va `AccountId` orqali hisob manzili va I105 yordamchilari
- Ed25519, secp256k1, ML-DSA, BLS, GOST va SM2 imzolash interfeyslari, kerak bo‘lganda nativ ko‘prik yordami bilan
- savdo maydonchasi eskrousi va aktiv qulfini bekor qilish uchun o‘rnatilgan eskrou ko‘rsatmalarining foydali yuk tuzuvchilari
- Connect WebSocket, kadr, kriptografiya, seans, navbat, qayta yuborish va diagnostika yordamchilari
- Kagemusha hamyonining V1 xabarlari, ro‘yxatga olish va iPhone kalit ombori hamda ularni tashiydigan QR, Nearby va NFC transportlari
- Kaigi qo‘ng‘iroq ko‘rsatmalari va maxfiy qo‘ng‘iroq isbotlari; [Kaigi avtorizatsiyasi](/uz/guide/tutorials/kaigi.md) bo‘limiga qarang
- SoraFS, ma’lumotlar mavjudligi va isbotni biriktirish yordamchilari

## API misollari {#api-examples}

Ochiq implementatsiya uchun `IrohaSwift/Sources/IrohaSwift`, xuddi shu manba reviziyasidagi sinovdan o‘tgan foydalanish misollari uchun `IrohaSwift/Tests/IrohaSwiftTests` ga qarang.

## Manba havolalari {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
