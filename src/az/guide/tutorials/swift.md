---
translation_locale: az
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Swift və iOS {#swift-and-ios}

[Köçürməni icra edin](/az/guide/tutorials/index.md#run-the-transfer)

İlkin mənbədəki iş sahəsinin təqdim etdiyi Swift SDK-sı `IrohaSwift/` altındakı `IrohaSwift` Swift paketidir. Onun paket manifesti üç kitabxana məhsulunu — `IrohaSwift`, `IrohaSwiftMobileTransports` və `IrohaSwiftTransferUI` — müəyyən edir və Swift tools 5.9 ilə iOS 15+ və macOS 12+ platformalarını hədəfləyir.

Ondan iPhone, iPad və ya Mac tətbiqindən reyestrin vəziyyətini oxumaq, tranzaksiyaları qurmaq və imzalamaq, yekunluğu gözləmək, hadisələri axınla oxumaq və pulqabına qoşulmaq üçün istifadə edin.

Paket nativ `NoritoBridge` ikili hədəfindən asılıdır. Paketin asılılıqları müəyyən ediləndə yığmadan əvvəl `NoritoBridge.xcframework` artefaktı yoxlanır, nativ simvollar yüklənmədikdə isə tranzaksiya və ya Connect kriptoqrafiya yolları körpünün əlçatan olmadığını bildirən xətalar yaradır.

## Swift paket meneceri {#swift-package-manager}

İş sahəsinin işçi nüsxəsi ilə inkişaf etdirərkən SwiftPM-ə lokal `IrohaSwift/` paket qovluğunu göstərin. `Package.swift` faylının istifadə etdiyi paket kimliyi `IrohaSwift` adıdır:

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

Yolu tətbiqinizə uyğunlaşdırın. Paketi repozitoriyanın işçi nüsxəsinin daxilində saxlayın: o, `vendor/nearby` və `vendor/boringssl-swiftpm` qovluqlarındakı mənbə paketlərindən istifadə edir.

### Nativ körpünün yığılması {#build-the-native-bridge}

Sizə tam Xcode, Python 3.12 və Apple hədəf platformaları ilə Rust 1.99.1 lazımdır. Əvvəlcə Rust asılılıqlarını yükləyin, çünki yığma oflayn işləyir:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

İki `MOBILE_SDK_WALLET_RUNTIME` dəyəri tətbiqin qəbul etdiyi Kagemusha pulqabı fayllarını kimin imzaladığını müəyyən edir: imzalayanın adı və 64 kiçik onaltılıq rəqəmlə yazılmış açıq Ed25519 açarı.

Skript `NoritoBridge.xcframework` artefaktını macOS, iOS cihazları və iOS simulyatoru üçün yığır. Nəticə öz maşınınızda inkişaf üçündür. Ondan istifadə etməzdən əvvəl [İşçi nüsxə daxilində Swift inteqrasiyası](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) bölməsindəki yoxlama addımlarını tamamlayın. Eyni sənəd buraxılmış tətbiq üçün yığmanı da təsvir edir.

Xcode və ya `swift build` əmrini işə salan mühitdə `MOBILE_SDK_APPLE_ARTIFACT_DIR` dəyişənini təyin edin. Bu dəyişən olmadıqda paket repozitoriyada `dist/NoritoBridge.xcframework` artefaktını axtarır.

Bunun əvəzinə dərc edilmiş körpüdən istifadə etmək üçün SwiftPM paketi həll etməzdən əvvəl uyğun `NoritoBridge` arxivini istehlakçı yoxlayıcısı ilə quraşdırın. Bunun üçün istehsalçı kommitin və ya onun dəqiq mexaniki sabitləmə övlad kommitinin təmiz iş nüsxəsi, həmin nüsxənin `Cargo.lock` faylının xarici, yalnız oxunan surəti, Python 3.10+ və Apple komanda sətri alətləri lazımdır, lakin istehsalçının Rust alətlər dəsti lazım deyil. Arxivin SHA-256 dəyərini və tam istehsalçı kommit heşini yükləmənin özündən deyil, müstəqil autentifikasiya olunmuş buraxılış sübutlarından götürün:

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

`IrohaSwift/VERSION` paket və arxiv versiyasını təyin edir. İlk imzalanmış ictimai buraxılış hələ irəli çəkilməyib. [NoritoBridge istehlakçı quraşdırmasına](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation) baxın.

## Sürətli başlanğıc {#quickstart}

Swift SDK-sı imzalanmış sorğuları yalnız HTTPS ilə göndərir. O, `http://127.0.0.1` daxil olmaqla `http://` ünvanlarına hesabın giriş məlumatlarını əlavə etməkdən imtina edir. Buna görə nümunələr ictimai Taira test şəbəkəsindən istifadə edir; orada sizə [vəsaiti olan hesab](/az/cookbook/connect-to-taira.md) lazımdır. Lokal şəbəkədən istifadə etmək üçün onun Torii portunun qarşısında TLS proksisi yerləşdirin.

### Qoşulma {#connect}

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

`networkIdLiteral` şəbəkənin genezis blokunun heşidir. O, `hash:` ilə başlayır. `networkPrefix` ünvan prefiksidir: Taira şəbəkəsində 369, standart olaraq isə 753. `Keypair.generate()` yeni Ed25519 açarı yaradır.

### Oxuma {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` dövr növbəti səhifəyə çatanda onu istəyir. `page` bir səhifə oxuyur və `items`, `nextCursor` və `total` qaytarır. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` və `assetHolders(of:)` eyni şəkildə işləyir.

## Taira-nı yalnız oxuma rejimində sınayın {#try-taira-read-only}

Cihazın və ya simulyatorun ictimai Taira son nöqtəsinə çata bildiyini təsdiqləmək üçün sadə HTTP yoxlaması ilə başlayın:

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

UI və təkrar cəhd davranışını hazırlayarkən `https://taira.sora.org/v1/assets/definitions?limit=5` üçün eyni `URLSession` yoxlamasından istifadə edin. `IrohaSDK` göndərmə köməkçilərinə yalnız tətbiq imzalayanın materialını təhlükəsiz yaddaşdan yüklədikdən və hesabın Taira-da vəsaiti olduqdan sonra keçin.

## Göndərmə və nəticənin yoxlanması {#submit-and-confirm}

Tranzaksiyanı qurub göndərmək üçün `IrohaSDK` köməkçilərindən istifadə edin. Onlar nativ körpüyə əsaslanan tranzaksiya kodlaşdırıcısını çağırır:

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

Qaralamadakı komissiya imzalayan hesabın ödədiyini bildirir. `quotedPayload` tranzaksiyanı qurur, Torii-dən onun dəqiq komissiyasını soruşur və onu qaytarılan limitlərlə yenidən qurur. Sonra siz həmin məzmunu imzalayıb göndərirsiniz. Şəbəkə heç vaxt imzalanmış limitlərdən artıq tutmur. Bu köməkçiyə Ed25519 açarı lazımdır.

`submitAndWait` tranzaksiya `Applied` olanda nəticə qaytarır.

Təhlükəsiz maksimum komissiyanı artıq bilirsinizsə, onu ödəniş limiti kimi sorğuya yazın və daha qısa formadan istifadə edin. Onun üçün imzalanmış sorğu lazım deyil:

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

`TransferRequest`, `MintRequest` və `BurnRequest` imzalamazdan əvvəl kanonik hesab ID-lərini və prefikssiz kanonik Base58 aktiv tərifi ID-lərini yoxlayır.

## Hadisələrin axınla oxunması {#stream-events}

::: warning
`streamEvents(filter:)` metodu `ToriiEventFields` sahələri üzrə filtr qəbul edir. Axınlar yalnız canlıdır və keçmiş hadisələri təkrar göndərmir. Axını tranzaksiyanı göndərməzdən əvvəl açın, yenidən qoşulduqdan sonra isə tranzaksiyanın statusunu oxuyun.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Xətaların emalı {#handle-errors}

| Xəta | Mənası |
| --- | --- |
| `ToriiClientError.api` | Torii sorğunu rədd edib. Onun dəyərində `code`, `message` və `details` var. |
| `ToriiClientError.invalidQuery` | Sorğu yanlışdır. SDK onu göndərməyib. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | SDK və qovşaq fərqli reviziyalardandır. |
| `PipelineStatusError.failure` | Tranzaksiya `Rejected` və ya `Expired` ilə bitib. |
| `PipelineStatusError.timeout` | Nəticə məlum deyil. Heşi yoxlayın; yeni tranzaksiya göndərməyin. |

## Daxili eskrou {#native-escrow}

Swift bazar eskrousu təlimatlarını Norito JSON paketləri kimi `NativeEscrowInstructionBuilders` və ya ekvivalent `IrohaSDK.build*Escrow*` köməkçilər vasitəsilə qurur. Nümunələr və mübahisə həll edici icazə tokeni üçün [Yerli Aktiv Depoziti](/az/blockchain/escrow.md#swift-and-ios) bölməsinə baxın.

## İmzalama {#signing}

`Keypair` Ed25519 üçün sadələşdirilmiş API-dir. Digər alqoritmlər üçün `IrohaSDK` obyektinin `generateSigningKey()` və ya `signingKey(fromSeed:)` metodundan istifadə edin. `IrohaSDK` yaradanda başqa `defaultSigningAlgorithm` ötürməsəniz, onlar ML-DSA-65 açarı yaradır:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Açarı `sdk.buildSignedTransfer(transfer:signingKey:)` metoduna ötürün, sonra qaytarılan zərfi göndərin.

`SigningAlgorithm` sadalamasına Ed25519, secp256k1, BLS-in normal və kiçik variantları, ML-DSA-65, ML-DSA-87, GOST R 34.10-2012 parametr dəstləri, SM2 və SM3 ilə Aigis-sig2 daxildir. Ed25519 üçün sadələşdirilmiş yoldan kənarda nativ körpünün dəstəyi tələb olunur.

## Connect {#connect-1}

Connect müştərisi Swift mənbə kodunda reallaşdırılıb, kriptoqrafiya və kadr kodekləri isə `NoritoBridge` üzərində işləyir:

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

Tətbiqin açarları hesab açarları deyil, bu sessiya üçün yeni yaradılmış ML-KEM-768 açarlarıdır.

`ConnectSession` açma və bağlama idarəetməsini, şifrələnmiş zərflərin oxunmasını, istiqamət açarlarını, axına nəzarəti, hadisə axınlarını, balans axınlarını və diaqnostika jurnallarını idarə edir.

## Cari imkanlar {#current-coverage}

Swift mənbə koduna hazırda bunlar daxildir:

- hesablar, aktivlər, ləqəblər, eksplorer səhifələri, RWA, müqavilələr, çoximzalı hesablar, idarəetmə, abunələr, məlumatların əlçatanlığı, konfidensial aktivlər, qovşağın və icra mühitinin statusu, sağlamlıq, metrikalar və SSE axınları üçün `ToriiClient` HTTP köməkçiləri
- köçürmə, emissiya, məhvetmə, ZK aktivinin qeydiyyatı, metaməlumat, identifikator tələbləri, çoximzalı qeydiyyat, müqavilənin yerləşdirilməsi və idarəetmə səs bülletenləri üçün `IrohaSDK` tranzaksiya qurucuları, həmçinin göndərmə və status yoxlama köməkçiləri
- `PendingTransactionQueue` və `FilePendingTransactionQueue` vasitəsilə gözləyən tranzaksiyalar növbəsinin dəstəyi
- `AccountAddress` və `AccountId` vasitəsilə hesab ünvanı və I105 köməkçiləri
- Ed25519, secp256k1, ML-DSA, BLS, GOST və SM2 imzalama interfeysləri, tələb olunduqda nativ körpünün dəstəyi ilə
- ticarət meydançası eskrousu və aktiv kilidinin ləğvi üçün daxili eskrou təlimatlarının məzmun qurucuları
- Connect üçün WebSocket, kadr, kriptoqrafiya, sessiya, növbə, təkrar göndərmə və diaqnostika köməkçiləri
- Kagemusha pulqabısının V1 mesajları, qoşulması və iPhone-da açarların saxlanması, həmçinin onları daşıyan QR, Nearby və NFC ötürmə üsulları
- Kaigi zəng təlimatları və məxfi zəng sübutları; [Kaigi avtorizasiyası](/az/guide/tutorials/kaigi.md) səhifəsinə baxın
- SoraFS, məlumatların əlçatanlığı və sübut qoşmaları köməkçiləri

## API nümunələri {#api-examples}

Açıq reallaşdırma üçün `IrohaSwift/Sources/IrohaSwift`, eyni mənbə reviziyasından olan sınaqdan keçirilmiş istifadə nümunələri üçün isə `IrohaSwift/Tests/IrohaSwiftTests` qovluğundan istifadə edin.

## Mənbə koduna istinadlar {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
