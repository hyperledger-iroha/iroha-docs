---
translation_locale: ar
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Swift وiOS {#swift-and-ios}

[تنفيذ التحويل](/ar/guide/tutorials/index.md#run-the-transfer)

حزمة Swift SDK التي تصدر من مساحة العمل الأصلية هي حزمة Swift المسمّاة `IrohaSwift` تحت `IrohaSwift/`. ويعرّف ملف بيان الحزمة ثلاثة منتجات من نوع المكتبات، وهي `IrohaSwift` و`IrohaSwiftMobileTransports` و`IrohaSwiftTransferUI`، ويستهدف iOS 15+ وmacOS 12+ مع أدوات Swift 5.9.

استخدمها لقراءة حالة دفتر الأستاذ، وبناء المعاملات وتوقيعها، وانتظار النهائية، وبث الأحداث، والاتصال بمحفظة من تطبيق iPhone أو iPad أو Mac.

تعتمد الحزمة على الهدف الثنائي الأصلي `NoritoBridge`. ويتحقق حل الحزمة من الناتج `NoritoBridge.xcframework` قبل البناء، وترمي مسارات المعاملات أو تشفير Connect أخطاء تفيد بعدم توفر الجسر عندما لا تكون الرموز الأصلية محمّلة.

## مدير الحزم Swift Package Manager {#swift-package-manager}

عند التطوير باستخدام نسخة محلية من مساحة العمل، وجّه SwiftPM إلى مجلد الحزمة المحلي `IrohaSwift/`. وهوية الحزمة التي يستخدمها `Package.swift` هي `IrohaSwift`:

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

عدّل المسار ليلائم تطبيقك. وأبقِ الحزمة داخل النسخة المحلية من المستودع: فهي تستخدم حزم المصدر في `vendor/nearby` و`vendor/boringssl-swiftpm`.

### بناء الجسر الأصلي {#build-the-native-bridge}

تحتاج إلى Xcode كاملًا وPython 3.12 وRust 1.99.1 مع أهداف Apple الخاصة به. اجلب تبعيات Rust أولًا، لأن البناء يعمل دون اتصال:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

تحدد قيمتا `MOBILE_SDK_WALLET_RUNTIME` من يوقّع ملفات محفظة Kagemusha التي يقبلها التطبيق: اسم جهة التفويض، ومفتاحها العام من نوع Ed25519 بصيغة 64 رقمًا ست عشريًا بأحرف صغيرة.

يبني النص البرمجي `NoritoBridge.xcframework` لنظام macOS وأجهزة iOS ومحاكي iOS. والنتيجة مخصصة للتطوير على جهازك. وقبل استخدامها، أكمل خطوات التحقق في [تكامل Swift من النسخة المحلية](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration). ويصف المستند نفسه البناء لتطبيق مُصدَر.

اضبط `MOBILE_SDK_APPLE_ARTIFACT_DIR` في البيئة التي تشغّل Xcode أو `swift build`. ومن دونه تبحث الحزمة عن `dist/NoritoBridge.xcframework` في المستودع.

لاستخدام جسر منشور بدلًا من ذلك، ثبّت أرشيف `NoritoBridge` المطابق باستخدام أداة التحقق الخاصة بالمستهلك قبل أن يحلّ SwiftPM الحزمة. يتطلب ذلك نسخة نظيفة من الإيداع المُنتِج أو من الإيداع الابن الذي يثبّته آليًا بدقة، ونسخة خارجية للقراءة فقط من ملف `Cargo.lock` الخاص بتلك النسخة، وPython 3.10+، وأدوات سطر الأوامر من Apple، لكنه لا يتطلب سلسلة أدوات Rust الخاصة بالمُنتِج. خذ قيمة SHA-256 للأرشيف والإيداع المُنتِج الكامل من أدلة إصدار موثّقة بشكل مستقل، لا من الملف المنزَّل نفسه:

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

يحدّد `IrohaSwift/VERSION` إصدار الحزمة والأرشيف. لم تتم ترقية أول إصدار عام موقّع بعد. راجع [تثبيت NoritoBridge لدى المستهلك](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation).

## البدء السريع {#quickstart}

لا ترسل حزمة Swift SDK الطلبات الموقّعة إلا عبر HTTPS. وهي ترفض إرفاق بيانات اعتماد الحساب بعنوان `http://`، بما في ذلك `http://127.0.0.1`. لذا تستخدم الأمثلة شبكة الاختبار العامة Taira، حيث تحتاج إلى [حساب مموَّل](/ar/cookbook/connect-to-taira.md). ولاستخدام شبكة محلية، ضع وكيل TLS أمام منفذ Torii فيها.

### الاتصال {#connect}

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

`networkIdLiteral` هو قيمة تجزئة كتلة التكوين للشبكة. ويبدأ بـ `hash:`. و`networkPrefix` هو بادئة العنوان: 369 على Taira و753 افتراضيًا. وتنشئ `Keypair.generate()` مفتاح Ed25519 جديدًا.

### القراءة {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

تطلب `items` الصفحة التالية عندما تصل الحلقة إليها. وتقرأ `page` صفحة واحدة وتعيد `items` و`nextCursor` و`total`. وتعمل `domains` و`accounts` و`assetDefinitions` و`nfts` و`rwas` و`transactions` و`accountTransactions(of:)` و`assetHolders(of:)` بالطريقة نفسها.

## تجربة Taira للقراءة فقط {#try-taira-read-only}

ابدأ بفحص HTTP بسيط للتأكد من أن الجهاز أو المحاكي يستطيع الوصول إلى نقطة نهاية Taira العامة:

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

استخدم فحص `URLSession` نفسه مع `https://taira.sora.org/v1/assets/definitions?limit=5` أثناء بناء واجهة UI وسلوك إعادة المحاولة. ولا تنتقل إلى دوال الإرسال المساعدة في `IrohaSDK` إلا بعد أن يحمّل التطبيق مواد الموقّع من تخزين آمن ويصبح الحساب ممولًا على Taira.

## الإرسال والتأكيد {#submit-and-confirm}

لبناء معاملة وإرسالها، استخدم الدوال المساعدة في `IrohaSDK`. وهي تستدعي أداة ترميز المعاملات المعتمدة على الجسر الأصلي:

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

تبيّن رسوم المسودة أن حساب التوقيع هو الدافع. وتبني `quotedPayload` المعاملة، وتطلب من Torii رسومها الدقيقة، وتبنيها مرة أخرى بالحدود المعادة. ثم توقّع أنت تلك الحمولة وترسلها. ولا تفرض الشبكة أبدًا أكثر من الحدود الموقّعة. وتحتاج هذه الدالة المساعدة إلى مفتاح Ed25519.

تعود `submitAndWait` عندما تصبح المعاملة `Applied`.

إذا كنت تعرف مسبقًا حدًا أقصى آمنًا للرسوم، فضعه في الطلب حدًا للرسوم واستخدم الصيغة الأقصر. وهي لا تحتاج إلى طلب موقّع:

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

تتحقق `TransferRequest` و`MintRequest` و`BurnRequest` قبل التوقيع من معرّفات الحسابات المعيارية ومن معرّفات تعريفات الأصول المعيارية بترميز Base58 من دون بادئة.

## بث الأحداث {#stream-events}

::: warning
تأخذ `streamEvents(filter:)` عامل تصفية على الحقول في `ToriiEventFields`. وعمليات البث مباشرة فقط ولا تعيد الأحداث الماضية. افتح البث قبل الإرسال، واقرأ حالة المعاملة بعد إعادة الاتصال.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## معالجة الأخطاء {#handle-errors}

| الخطأ | المعنى |
| --- | --- |
| `ToriiClientError.api` | رفض Torii الطلب. وتتضمن قيمته `code` و`message` و`details`. |
| `ToriiClientError.invalidQuery` | الاستعلام غير صالح. لم ترسله حزمة SDK. |
| `ToriiClientError.dataModelMismatch`، `.transactionSchemaMismatch` | تأتي حزمة SDK والعقدة من نسختين مختلفتين. |
| `PipelineStatusError.failure` | انتهت المعاملة إلى `Rejected` أو `Expired`. |
| `PipelineStatusError.timeout` | النتيجة غير معروفة. تحقق من قيمة التجزئة؛ ولا ترسل معاملة جديدة. |

## الضمان المدمج {#native-escrow}

يبني Swift تعليمات ضمان السوق كحمولات Norito JSON عبر `NativeEscrowInstructionBuilders` أو المساعدات المكافئة `IrohaSDK.build*Escrow*`. انظر [ضمان الأصل الأصلي](/ar/blockchain/escrow.md#swift-and-ios) للأمثلة ورمز إذن محكّم النزاع.

## التوقيع {#signing}

`Keypair` هي API المبسّطة لمفاتيح Ed25519. وللخوارزميات الأخرى، استخدم `generateSigningKey()` أو `signingKey(fromSeed:)` من `IrohaSDK`. وتنشئ هاتان الدالتان مفتاح ML-DSA-65 ما لم تمرّر قيمة أخرى لـ `defaultSigningAlgorithm` عند إنشاء `IrohaSDK`:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

مرّر المفتاح إلى `sdk.buildSignedTransfer(transfer:signingKey:)`، ثم أرسل المغلّف المعاد.

يتضمن التعداد `SigningAlgorithm` الخوارزميات Ed25519 وsecp256k1 ونوعَي BLS العادي والصغير وML-DSA-65 وML-DSA-87 ومجموعات معلمات GOST R 34.10-2012 وSM2 وAigis-sig2 مع SM3. ويلزم دعم الجسر الأصلي خارج المسار المبسّط لمفاتيح Ed25519.

## بروتوكول Connect {#connect-1}

عميل Connect منفَّذ بشيفرة Swift المصدرية، ويتولى `NoritoBridge` التشفير وترميز الإطارات:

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

مفاتيح التطبيق هي مفاتيح ML-KEM-768 جديدة لهذه الجلسة، وليست مفاتيح حساب.

يعالج `ConnectSession` عناصر التحكم في الفتح والإغلاق، وقراءة المغلّفات المشفّرة، ومفاتيح الاتجاهات، والتحكم في التدفق، وبث الأحداث، وبث الأرصدة، وملفات يومية التشخيص.

## التغطية الحالية {#current-coverage}

تتضمن شيفرة Swift المصدرية حاليًا ما يلي:

- دوال HTTP المساعدة في `ToriiClient` للحسابات، والأصول، والأسماء المستعارة، وصفحات المستكشف، وRWA، والعقود، والتوقيع المتعدد، والحوكمة، والاشتراكات، وتوافر البيانات، والأصول السرّية، وحالة العقدة وبيئة التشغيل، وفحص السلامة، والمقاييس، وبث SSE
- دوال بناء المعاملات في `IrohaSDK` ودوال مساعدة للإرسال والاستعلام الدوري لعمليات النقل والسكّ والحرق، وتسجيل أصول ZK، والبيانات الوصفية، ومطالبات المعرّفات، وتسجيل الحسابات متعددة التوقيعات، ونشر العقود، وبطاقات اقتراع الحوكمة
- دعم قائمة انتظار المعاملات المعلّقة عبر `PendingTransactionQueue` و`FilePendingTransactionQueue`
- دوال مساعدة لعناوين الحسابات وصيغة I105 عبر `AccountAddress` و`AccountId`
- واجهات توقيع لخوارزميات Ed25519 وsecp256k1 وML-DSA وBLS وGOST وSM2، مع دعم الجسر الأصلي حيث يلزم
- دوال بناء حمولات تعليمات الضمان المدمج لضمان السوق وإلغاء قفل الأصول
- دوال مساعدة في Connect لاتصالات WebSocket والإطارات والتشفير والجلسات وقوائم الانتظار وإعادة الإرسال والتشخيص
- رسائل محفظة Kagemusha V1 والإدراج وتخزين المفاتيح على iPhone، إضافةً إلى وسائل النقل QR وNearby وNFC التي تحملها
- تعليمات مكالمات Kaigi وإثباتات المكالمات الخاصة؛ راجع [تفويض Kaigi](/ar/guide/tutorials/kaigi.md)
- دوال مساعدة لـ SoraFS وتوافر البيانات ومرفقات الإثبات

## أمثلة API {#api-examples}

استخدم `IrohaSwift/Sources/IrohaSwift` للاطلاع على التنفيذ العام، و`IrohaSwift/Tests/IrohaSwiftTests` للاطلاع على أمثلة استخدام مختبَرة من نسخة المصدر نفسها.

## مراجع الشيفرة المصدرية {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
