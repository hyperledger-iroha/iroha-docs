---
translation_locale: my
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra
---

# Swift နှင့် iOS {#swift-and-ios}

[လွှဲပြောင်းမှုကို လုပ်ဆောင်ရန်](/my/guide/tutorials/index.md#run-the-transfer)

မူလအလုပ်နေရာမှ ဖြန့်ချိသည့် Swift SDK သည် `IrohaSwift/` အောက်ရှိ `IrohaSwift` Swift ပက်ကေ့ချ် ဖြစ်သည်။ ၎င်း၏ ပက်ကေ့ချ် အကြောင်းအရာဖော်ပြချက်ဖိုင်တွင် `IrohaSwift`၊ `IrohaSwiftMobileTransports` နှင့် `IrohaSwiftTransferUI` ဟူသည့် လိုက်ဘရီသုံးခုကို သတ်မှတ်ထားပြီး Swift ကိရိယာများ ဗားရှင်း 5.9 ဖြင့် iOS 15+ နှင့် macOS 12+ အတွက် ရည်ရွယ်တည်ဆောက်ထားသည်။

iPhone၊ iPad သို့မဟုတ် Mac အက်ပ်မှ လယ်ဂျာအခြေအနေကို ဖတ်ရန်၊ ထရန်ဇက်ရှင်များ တည်ဆောက်၍ လက်မှတ်ထိုးရန်၊ အပြီးသတ်အတည်ပြုမှုကို စောင့်ရန်၊ ဖြစ်ရပ်များ ဆက်တိုက်ရယူရန်နှင့် ဝေါလက်တစ်ခုသို့ ချိတ်ဆက်ရန် ၎င်းကို သုံးပါ။

ပက်ကေ့ချ်သည် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် `NoritoBridge` ဘိုင်နရီပေါ်တွင် မှီခိုသည်။ မှီခိုသည့် ပက်ကေ့ချ်များကို ရွေးချယ်သတ်မှတ်ရာတွင် မတည်ဆောက်မီ `NoritoBridge.xcframework` ဖိုင်ကို စစ်ဆေးသည်။ မူရင်းသင်္ကေတများကို ခေါ်တင်မထားလျှင် ထရန်ဇက်ရှင် သို့မဟုတ် Connect အတွက် လျှို့ဝှက်ကုဒ်ဆိုင်ရာ လုပ်ဆောင်ချက်များက ချိတ်ဆက်ပေးသည့် မော်ဂျူးကို သုံးမရကြောင်း အမှားပြသည်။

## Swift Package Manager အသုံးပြုခြင်း {#swift-package-manager}

ရယူထားသော အလုပ်နေရာမိတ္တူကို အခြေခံ၍ ရေးသားရာတွင် SwiftPM ကို စက်တွင်းရှိ `IrohaSwift/` ပက်ကေ့ချ်ဖိုင်တွဲသို့ ညွှန်ပေးပါ။ `Package.swift` က သုံးသည့် ပက်ကေ့ချ်အမှတ်အသားမှာ `IrohaSwift` ဖြစ်သည်။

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

သင့်အက်ပ်နှင့် ကိုက်ညီအောင် ဖိုင်လမ်းကြောင်းကို ပြင်ပါ။ `vendor/nearby` နှင့် `vendor/boringssl-swiftpm` ရှိ မူရင်းကုဒ်ပက်ကေ့ချ်များကို သုံးသဖြင့် ပက်ကေ့ချ်ကို ရယူထားသော မူရင်းကုဒ်မိတ္တူအတွင်း ထားပါ။

### စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် ချိတ်ဆက်မော်ဂျူး တည်ဆောက်ခြင်း {#build-the-native-bridge}

Xcode အပြည့်အစုံ၊ Python 3.12 နှင့် Apple စနစ်များအတွက် တည်ဆောက်နိုင်သော Rust 1.99.1 လိုအပ်သည်။ အော့ဖ်လိုင်းဖြင့် တည်ဆောက်သဖြင့် Rust က မှီခိုသည့် ပက်ကေ့ချ်များကို ဦးစွာ ရယူပါ။

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

`MOBILE_SDK_WALLET_RUNTIME` တန်ဖိုးနှစ်ခုက အက်ပ်က လက်ခံမည့် Kagemusha ဝေါလက်ဖိုင်များကို မည်သူလက်မှတ်ထိုးရမည်ကို သတ်မှတ်သည်။ ယင်းတို့မှာ လက်မှတ်ထိုးခွင့်ရှိသူ၏ အမည်နှင့် စာလုံးအသေးသုံး ဆယ့်ခြောက်လီစနစ် ဂဏန်း 64 လုံးဖြင့် ဖော်ပြထားသော ၎င်း၏ Ed25519 အများသုံးကီး ဖြစ်သည်။

စခရစ်က macOS၊ iOS စက်များနှင့် iOS ပုံတူစမ်းသပ်စနစ်အတွက် `NoritoBridge.xcframework` ကို တည်ဆောက်သည်။ ရလဒ်ကို မိမိစက်တွင် အက်ပ်ရေးသားရန် သုံးနိုင်သည်။ မသုံးမီ [ရယူထားသော မူရင်းကုဒ်မိတ္တူအတွင်း Swift ပေါင်းစပ်အသုံးပြုခြင်း](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration) ပါ စစ်ဆေးအတည်ပြုသည့် အဆင့်များကို အပြီးလုပ်ဆောင်ပါ။ ထိုစာတမ်းတွင် ဖြန့်ချိမည့် အက်ပ်အတွက် တည်ဆောက်နည်းကိုလည်း ဖော်ပြထားသည်။

Xcode သို့မဟုတ် `swift build` ကို စတင်သည့် ပတ်ဝန်းကျင်တွင် `MOBILE_SDK_APPLE_ARTIFACT_DIR` ကို သတ်မှတ်ပါ။ မသတ်မှတ်ထားလျှင် ပက်ကေ့ချ်က ကုဒ်သိုလှောင်ရာအတွင်း `dist/NoritoBridge.xcframework` ကို ရှာသည်။

ယင်းအစား ထုတ်ဝေထားသော bridge ကို သုံးလိုပါက SwiftPM က package ကို မဖြေရှင်းမီ ကိုက်ညီသော `NoritoBridge` archive ကို consumer verifier ဖြင့် ထည့်သွင်းပါ။ ၎င်းအတွက် ထုတ်လုပ်သည့် commit သို့မဟုတ် ၎င်း၏ စက်ပိုင်းဆိုင်ရာ pin child အတိအကျ၏ သန့်ရှင်းသော checkout၊ ထို checkout ၏ `Cargo.lock` ကို ဖတ်ရှုရန်သာ ခွင့်ပြုထားသော ပြင်ပမိတ္တူ၊ Python 3.10+ နှင့် Apple command-line ကိရိယာများ လိုအပ်သော်လည်း ထုတ်လုပ်သူ၏ Rust toolchain မလိုအပ်ပါ။ Archive ၏ SHA-256 နှင့် ထုတ်လုပ်သည့် commit အပြည့်အစုံကို ဒေါင်းလုဒ်ဖိုင်ကိုယ်တိုင်မှ မဟုတ်ဘဲ သီးခြား အထောက်အထားစစ်ဆေးထားသော ထုတ်ဝေမှု အထောက်အထားမှ ယူပါ:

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

`IrohaSwift/VERSION` သည် package နှင့် archive ဗားရှင်းကို သတ်မှတ်သည်။ ပထမဆုံး လက်မှတ်ထိုးထားသော အများသုံး ထုတ်ဝေမှုကို မထုတ်ပြန်ရသေးပါ။ [NoritoBridge consumer ထည့်သွင်းခြင်း](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation) ကို ကြည့်ပါ။

## အမြန်စတင်ခြင်း {#quickstart}

Swift SDK က လက်မှတ်ထိုးထားသည့် တောင်းဆိုချက်များကို HTTPS ဖြင့်သာ ပို့သည်။ `http://127.0.0.1` အပါအဝင် `http://` လိပ်စာသို့ အကောင့်အထောက်အထားများ ပူးတွဲပေးပို့ရန် ငြင်းပယ်သည်။ ထို့ကြောင့် နမူနာများတွင် အများသုံး Taira စမ်းသပ်ကွန်ရက်ကို သုံးထားပြီး ထိုကွန်ရက်တွင် [ငွေဖြည့်ထားသည့် အကောင့်](/my/cookbook/connect-to-taira.md) လိုအပ်သည်။ စက်တွင်းကွန်ရက်ကို သုံးရန် ၎င်း၏ Torii ပေါက်ရှေ့တွင် TLS ပရောက်စီတစ်ခု ထားပါ။

### ချိတ်ဆက်ခြင်း {#connect}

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

`networkIdLiteral` သည် ကွန်ရက်၏ မူလဘလောက်ဟက်ရှ် ဖြစ်သည်။ `hash:` ဖြင့် စသည်။ `networkPrefix` သည် လိပ်စာရှေ့ဆက်ဖြစ်ပြီး Taira တွင် 369၊ မူလသတ်မှတ်ချက်အရ 753 ဖြစ်သည်။ `Keypair.generate()` က Ed25519 ကီးအသစ်တစ်ခုကို ဖန်တီးသည်။

### ဖတ်ရှုခြင်း {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

လုပ်ငန်းပတ်လမ်းက နောက်စာမျက်နှာသို့ ရောက်သည့်အခါ `items` က ထိုစာမျက်နှာကို တောင်းသည်။ `page` က စာမျက်နှာတစ်ခုကို ဖတ်ပြီး `items`၊ `nextCursor` နှင့် `total` ကို ပြန်ပေးသည်။ `domains`၊ `accounts`၊ `assetDefinitions`၊ `nfts`၊ `rwas`၊ `transactions`၊ `accountTransactions(of:)` နှင့် `assetHolders(of:)` တို့လည်း ထိုနည်းအတိုင်း အလုပ်လုပ်သည်။

## Taira ကို ဖတ်ရန်သီးသန့် စမ်းကြည့်ခြင်း {#try-taira-read-only}

စက် သို့မဟုတ် ပုံတူစမ်းသပ်စနစ်မှ အများသုံး Taira ဆက်သွယ်ရာလိပ်စာသို့ ချိတ်ဆက်နိုင်ကြောင်း အတည်ပြုရန် ရိုးရိုး HTTP တောင်းဆိုချက်ဖြင့် ဦးစွာ စမ်းသပ်ပါ။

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

UI နှင့် ထပ်မံကြိုးစားသည့် လုပ်ဆောင်ပုံကို ရေးသားနေစဉ် `https://taira.sora.org/v1/assets/definitions?limit=5` ကိုလည်း အလားတူ `URLSession` ဖြင့် စစ်ဆေးပါ။ အက်ပ်က လက်မှတ်ထိုးသူ၏ အချက်အလက်များကို လုံခြုံသည့် သိုလှောင်မှုမှ ခေါ်တင်ပြီး Taira ရှိ အကောင့်တွင် ငွေဖြည့်ပြီးမှသာ `IrohaSDK` ၏ တင်သွင်းရေး အကူလုပ်ဆောင်ချက်များသို့ ပြောင်းသုံးပါ။

## တင်သွင်းခြင်းနှင့် အတည်ပြုခြင်း {#submit-and-confirm}

ထရန်ဇက်ရှင် တည်ဆောက်တင်သွင်းရန် `IrohaSDK` အကူဖန်ရှင်များကို သုံးပါ။ ဤဖန်ရှင်များက စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် ချိတ်ဆက်မော်ဂျူးကို အခြေခံသော ထရန်ဇက်ရှင် ကုဒ်သွင်းစနစ်ကို ခေါ်သုံးသည်:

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

မူကြမ်းရှိ ဝန်ဆောင်ခသတ်မှတ်ချက်အရ လက်မှတ်ထိုးသည့် အကောင့်က ဝန်ဆောင်ခပေးရသည်။ `quotedPayload` က ထရန်ဇက်ရှင်ကို တည်ဆောက်ကာ Torii ထံမှ ဝန်ဆောင်ခအတိအကျကို တောင်းပြီး ပြန်ရလာသော ကန့်သတ်ချက်များဖြင့် ပြန်လည်တည်ဆောက်သည်။ ထို့နောက် ပေးပို့သည့်ဒေတာကို လက်မှတ်ထိုး၍ ပို့ပါ။ ကွန်ရက်က လက်မှတ်ထိုးထားသည့် ကန့်သတ်ပမာဏထက် မည်သည့်အခါမျှ ပိုမကောက်ပါ။ ဤအကူလုပ်ဆောင်ချက်အတွက် Ed25519 ကီး လိုအပ်သည်။

ထရန်ဇက်ရှင်အခြေအနေ `Applied` ဖြစ်လာသည့်အခါ `submitAndWait` က ရလဒ်ပြန်ပေးသည်။

စိတ်ချရသည့် အများဆုံးဝန်ဆောင်ခကို သိထားပြီးလျှင် ထိုပမာဏကို တောင်းဆိုချက်တွင် ကောက်ခံနိုင်သည့် ကန့်သတ်ပမာဏအဖြစ် ထည့်ကာ ပိုတိုသည့် ပုံစံကို သုံးပါ။ လက်မှတ်ထိုးထားသည့် တောင်းဆိုချက် မလိုပါ။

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

`TransferRequest`၊ `MintRequest` နှင့် `BurnRequest` တို့က လက်မှတ်မထိုးမီ စံအဖြစ် သတ်မှတ်ထားသော အကောင့် ID များနှင့် ရှေ့ဆက်မပါသည့် စံ Base58 ပိုင်ဆိုင်မှုအမျိုးအစား သတ်မှတ်ချက် ID များကို စစ်ဆေးသည်။

## ဖြစ်ရပ်များ ဆက်တိုက်ရယူခြင်း {#stream-events}

::: warning
`streamEvents(filter:)` က `ToriiEventFields` ရှိ အကွက်များအတွက် စစ်ထုတ်ကိန်းကို လက်ခံသည်။ ဒေတာစီးကြောင်းများက လက်ရှိဖြစ်ရပ်များကိုသာ ပို့ပြီး ယခင်ဖြစ်ရပ်များကို ပြန်မပို့ပါ။ မတင်သွင်းမီ ဒေတာစီးကြောင်းတစ်ခု ဖွင့်ထားပါ။ ပြန်ချိတ်ဆက်ပြီးလျှင် ထရန်ဇက်ရှင်အခြေအနေကို ဖတ်ပါ။
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## အမှားများ ကိုင်တွယ်ခြင်း {#handle-errors}

| အမှား | အဓိပ္ပာယ် |
| --- | --- |
| `ToriiClientError.api` | Torii က တောင်းဆိုချက်ကို ငြင်းပယ်လိုက်သည်။ ၎င်း၏တန်ဖိုးတွင် `code`၊ `message` နှင့် `details` ပါသည်။ |
| `ToriiClientError.invalidQuery` | ဒေတာဖတ်ရန် တောင်းဆိုချက် မမှန်ကန်ပါ။ SDK က မပို့ခဲ့ပါ။ |
| `ToriiClientError.dataModelMismatch`၊ `.transactionSchemaMismatch` | SDK နှင့် နုဒ်တို့၏ မူရင်းကုဒ်ဗားရှင်း မတူပါ။ |
| `PipelineStatusError.failure` | ထရန်ဇက်ရှင်သည် `Rejected` သို့မဟုတ် `Expired` အခြေအနေဖြင့် အဆုံးသတ်သွားသည်။ |
| `PipelineStatusError.timeout` | ရလဒ်ကို မသိရသေးပါ။ ဟက်ရှ်ကို စစ်ဆေးပါ။ ထရန်ဇက်ရှင်အသစ် မပို့ပါနှင့်။ |

## စနစ်တွင် အသင့်ပါသော ကြားခံအပ်နှံမှု {#native-escrow}

Swift သည် `NativeEscrowInstructionBuilders` သို့မဟုတ် ညီမျှသော `IrohaSDK.build*Escrow*` အကူအညီပေး function များမှတစ်ဆင့် စျေးကွက် escrow ညွှန်ကြားချက်များကို Norito JSON payload များအဖြစ် တည်ဆောက်သည်။ ဥပမာများနှင့် အငြင်းပွားမှု ဖြေရှင်းသူ၏ ခွင့်ပြုချက် token အတွက် [ပိုင်ဆိုင်မှုများကို စံညွှန်ကြားချက်ဖြင့် ကြားခံထိန်းသိမ်းခြင်း](/my/blockchain/escrow.md#swift-and-ios) ကို ကြည့်ပါ။

## လက်မှတ်ထိုးခြင်း {#signing}

`Keypair` သည် Ed25519 ကို အလွယ်တကူသုံးနိုင်စေသည့် API ဖြစ်သည်။ အခြားအယ်လ်ဂိုရစ်သမ်များအတွက် `IrohaSDK` ရှိ `generateSigningKey()` သို့မဟုတ် `signingKey(fromSeed:)` ကို သုံးပါ။ `IrohaSDK` တည်ဆောက်စဉ် `defaultSigningAlgorithm` အတွက် အခြားတန်ဖိုး မထည့်လျှင် ၎င်းတို့က ML-DSA-65 ကီးကို ဖန်တီးသည်။

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

ကီးကို `sdk.buildSignedTransfer(transfer:signingKey:)` သို့ ထည့်ပေးပြီး ပြန်ရလာသော လက်မှတ်ပါ ဒေတာအလွှာကို တင်သွင်းပါ။

`SigningAlgorithm` စာရင်းတွင် Ed25519၊ secp256k1၊ BLS ပုံမှန်နှင့် အရွယ်ငယ်မျိုးကွဲများ၊ ML-DSA-65၊ ML-DSA-87၊ GOST R 34.10-2012 ပါရာမီတာအစုများ၊ SM2 နှင့် SM3 သုံး Aigis-sig2 တို့ ပါဝင်သည်။ Ed25519 အတွက် အလွယ်သုံးနည်းလမ်းမှလွဲ၍ ကျန်နည်းလမ်းများတွင် စက်၌ တိုက်ရိုက်အလုပ်လုပ်သည့် ချိတ်ဆက်မော်ဂျူး၏ ပံ့ပိုးမှု လိုအပ်သည်။

## Connect {#connect-1}

Connect ကလိုင်းယင့်ကို Swift မူရင်းကုဒ်ဖြင့် ရေးသားထားပြီး ကုဒ်ဝှက်စနစ်နှင့် ဒေတာဘောင် ကုဒ်သွင်းကုဒ်ဖြည်စနစ်များအတွက် `NoritoBridge` ကို သုံးထားသည်:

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

အက်ပ်ကီးများသည် ယခုချိတ်ဆက်မှုအတွက် အသစ်ဖန်တီးထားသော ML-KEM-768 ကီးများဖြစ်ပြီး အကောင့်ကီးများ မဟုတ်ပါ။

`ConnectSession` က ချိတ်ဆက်မှု အဖွင့်အပိတ် ထိန်းချုပ်ချက်များ၊ ကုဒ်ဝှက်ထားသည့် လက်မှတ်ပါ ဒေတာအလွှာ ဖတ်ရှုမှု၊ အသွားအပြန်အလိုက် ကီးများ၊ ဒေတာစီးဆင်းမှု ထိန်းချုပ်ခြင်း၊ ဖြစ်ရပ်ဒေတာစီးကြောင်းများ၊ လက်ကျန်ဒေတာစီးကြောင်းများနှင့် ပြဿနာရှာဖွေရေး အစဉ်လိုက်မှတ်တမ်းများကို ကိုင်တွယ်သည်။

## လက်ရှိ ပံ့ပိုးထားသည့် လုပ်ဆောင်ချက်များ {#current-coverage}

လက်ရှိ Swift မူရင်းကုဒ်တွင် အောက်ပါတို့ ပါဝင်သည်:

- အကောင့်များ၊ ပိုင်ဆိုင်မှုများ၊ အမည်ပွားများ၊ ရှာဖွေကြည့်ရှုရာ စာမျက်နှာများ၊ RWA၊ စာချုပ်များ၊ လက်မှတ်များစွာသုံးစနစ်၊ အုပ်ချုပ်မှု၊ စာရင်းသွင်းမှုများ၊ ဒေတာရရှိနိုင်မှု၊ လျှို့ဝှက်ထားသော ပိုင်ဆိုင်မှုများ၊ နုဒ်/ရန်းတိုင်မ် အခြေအနေ၊ စနစ်ကြံ့ခိုင်မှု၊ တိုင်းတာချက်များနှင့် SSE ဒေတာစီးကြောင်းများအတွက် `ToriiClient` ၏ HTTP အကူလုပ်ဆောင်ချက်များ
- လွှဲပြောင်းခြင်း၊ အသစ်ထုတ်ဝေခြင်း၊ ဖျက်သိမ်းခြင်း၊ ZK ပိုင်ဆိုင်မှု မှတ်ပုံတင်ခြင်း၊ မက်တာဒေတာ၊ အမှတ်အသား ပိုင်ဆိုင်ခွင့်တောင်းခြင်း၊ လက်မှတ်များစွာသုံး အကောင့်မှတ်ပုံတင်ခြင်း၊ စာချုပ်တပ်ဆင်လည်ပတ်ခြင်းနှင့် အုပ်ချုပ်မှုဆိုင်ရာ မဲလက်မှတ်များအတွက် `IrohaSDK` ၏ ထရန်ဇက်ရှင်တည်ဆောက်ခြင်း၊ တင်သွင်းခြင်းနှင့် အခြေအနေကို အခါအားလျော်စွာ စစ်ဆေးခြင်းဆိုင်ရာ အကူလုပ်ဆောင်ချက်များ
- `PendingTransactionQueue` နှင့် `FilePendingTransactionQueue` မှတစ်ဆင့် ဆိုင်းငံ့ထားသည့် ထရန်ဇက်ရှင် တန်းစီစာရင်းကို ပံ့ပိုးခြင်း
- `AccountAddress` နှင့် `AccountId` မှတစ်ဆင့် အကောင့်လိပ်စာနှင့် I105 အတွက် အကူဖန်ရှင်များ
- Ed25519၊ secp256k1၊ ML-DSA၊ BLS၊ GOST နှင့် SM2 ဖြင့် လက်မှတ်ထိုးနိုင်သည့် လုပ်ဆောင်ချက်များ။ လိုအပ်လျှင် စက်တွင် တိုက်ရိုက်အလုပ်လုပ်သည့် ချိတ်ဆက်မော်ဂျူးက ပံ့ပိုးပေးသည်။
- ဈေးကွက်တွင်း ကြားခံအပ်နှံမှုနှင့် ပိုင်ဆိုင်မှု သော့ခတ်ခြင်းကို ပယ်ဖျက်မှုအတွက် လယ်ဂျာ၏ ကြားခံအပ်နှံမှု ညွှန်ကြားချက်အဖြစ် ပေးပို့သည့်ဒေတာကို တည်ဆောက်ပေးသည့် လုပ်ဆောင်ချက်များ
- Connect အတွက် WebSocket၊ ဒေတာဘောင်၊ ကုဒ်ဝှက်စနစ်၊ ချိတ်ဆက်မှု၊ တန်းစီစာရင်း၊ ပြန်လည်ပေးပို့မှုနှင့် ပြဿနာရှာဖွေရေး အကူဖန်ရှင်များ
- Kagemusha ဝေါလက် V1 မက်ဆေ့ချ်များ၊ အဖွဲ့ဝင်အဖြစ် မှတ်ပုံတင်ခြင်းနှင့် iPhone ကီးသိုလှောင်မှုအပြင် ယင်းတို့ကို သယ်ပို့သည့် QR၊ Nearby နှင့် NFC ဆက်သွယ်ရေးနည်းလမ်းများ
- Kaigi ခေါ်ဆိုမှု ညွှန်ကြားချက်များနှင့် သီးသန့်ခေါ်ဆိုမှု သက်သေများ။ [Kaigi အသုံးပြုခွင့် စစ်ဆေးခြင်း](/my/guide/tutorials/kaigi.md) ကို ကြည့်ပါ။
- SoraFS၊ ဒေတာရရှိနိုင်မှုနှင့် သက်သေတွဲထည့်ခြင်းဆိုင်ရာ အကူဖန်ရှင်များ

## API နမူနာများ {#api-examples}

အများသုံး အကောင်အထည်ဖော်ကုဒ်အတွက် `IrohaSwift/Sources/IrohaSwift` ကို သုံးပြီး တူညီသည့် မူရင်းကုဒ်ဗားရှင်းမှ စမ်းသပ်ထားသည့် အသုံးပြုပုံနမူနာများအတွက် `IrohaSwift/Tests/IrohaSwiftTests` ကို သုံးပါ။

## မူရင်းကုဒ် ကိုးကားချက်များ {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
