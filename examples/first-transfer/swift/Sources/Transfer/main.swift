import Foundation
import IrohaSwift

func env(_ key: String) -> String {
    guard let value = ProcessInfo.processInfo.environment[key] else {
        fatalError("Set \(key)")
    }
    return value
}

let hex = env("IROHA_PRIVATE_KEY_HEX")
var seed = Data()
for index in stride(from: 0, to: hex.count, by: 2) {
    guard let byte = UInt8(hex.dropFirst(index).prefix(2), radix: 16) else {
        fatalError("Invalid Ed25519 seed")
    }
    seed.append(byte)
}
let keypair = try Keypair(privateKeyBytes: seed)
let network = try NetworkId(literal: env("IROHA_NETWORK_ID"))
let sdk = IrohaSDK(
    baseURL: URL(string: env("IROHA_TORII_URL"))!,
    localSigningContext: ToriiLocalSigningContext(networkId: network)
)

// A signed fee ceiling avoids attaching account credentials to local HTTP.
let asset = env("IROHA_ASSET_DEFINITION")
let limit = try FeeChargeLimit(kind: .nexus, assetDefinitionId: asset, maxAmount: "1")
let transfer = TransferRequest(
    networkId: network,
    authority: try keypair.accountId(networkPrefix: 753),
    assetDefinitionId: asset,
    quantity: "1",
    destination: env("IROHA_RECIPIENT"),
    feePayment: .authority(chargeLimits: [limit], gasLimit: nil)
)
let signed = try sdk.buildSignedTransfer(transfer: transfer, keypair: keypair)
print("Submitting", signed.hashHex)
fflush(stdout)
try await sdk.submitAndWait(
    envelope: signed,
    pollOptions: PipelineStatusPollOptions(timeout: 60)
)
