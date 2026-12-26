import java.net.URI
import java.security.KeyFactory
import java.security.spec.PKCS8EncodedKeySpec
import java.security.spec.X509EncodedKeySpec
import org.hyperledger.iroha.sdk.address.AccountAddress
import org.hyperledger.iroha.sdk.client.ClientConfig
import org.hyperledger.iroha.sdk.client.HttpClientTransport
import org.hyperledger.iroha.sdk.client.LocalSigningContext
import org.hyperledger.iroha.sdk.client.PipelineStatusOptions
import org.hyperledger.iroha.sdk.core.model.Executable
import org.hyperledger.iroha.sdk.core.model.FeeChargeKind
import org.hyperledger.iroha.sdk.core.model.FeeChargeLimit
import org.hyperledger.iroha.sdk.core.model.FeePaymentIntent
import org.hyperledger.iroha.sdk.core.model.NetworkId
import org.hyperledger.iroha.sdk.core.model.TransactionPayload
import org.hyperledger.iroha.sdk.core.model.instructions.TransferWirePayloadEncoder
import org.hyperledger.iroha.sdk.crypto.Ed25519Signer
import org.hyperledger.iroha.sdk.tx.SignedTransactionHasher
import org.hyperledger.iroha.sdk.tx.TransactionBuilder
import org.hyperledger.iroha.sdk.tx.norito.NoritoJavaCodecAdapter

fun env(name: String): String = System.getenv(name) ?: error("Set $name")

fun hex(text: String): ByteArray =
    text.chunked(2).map { it.toInt(16).toByte() }.toByteArray()

fun main() {
    // The prefixes wrap the raw keys in the PKCS#8 and X.509 formats that Java reads.
    val keys = KeyFactory.getInstance("Ed25519")
    val privateKey = keys.generatePrivate(
        PKCS8EncodedKeySpec(
            hex("302e020100300506032b657004220420") + hex(env("IROHA_PRIVATE_KEY_HEX")),
        ),
    )
    val publicKey = keys.generatePublic(
        X509EncodedKeySpec(hex("302a300506032b6570032100") + hex(env("IROHA_PUBLIC_KEY_HEX"))),
    )

    val signer = Ed25519Signer(privateKey, publicKey)
    val networkId = NetworkId.parse(env("IROHA_NETWORK_ID"))
    val chainDiscriminant = 753
    val accountId = AccountAddress
        .fromAccount(signer.publicKey(), "ed25519")
        .toI105(chainDiscriminant)

    HttpClientTransport.createDefault(
        ClientConfig.builder()
            .setBaseUri(URI(env("IROHA_TORII_URL")))
            .setLocalSigningContext(LocalSigningContext(networkId))
            .setAllowLocalDevelopmentHttp(true) // Only for http:// on a local network.
            .build(),
    ).use { client ->
        val definition = env("IROHA_ASSET_DEFINITION")
        val transfer = TransferWirePayloadEncoder.encodeAssetTransfer(
            "$definition#$accountId",
            "1",
            env("IROHA_RECIPIENT"),
        )

        val payload = TransactionPayload(
            networkId = networkId,
            authority = accountId,
            executable = Executable.instructions(listOf(transfer)),
            // Pay at most 1 XOR. The network charges only the computed fee.
            feePayment = FeePaymentIntent.authority(
                listOf(FeeChargeLimit(FeeChargeKind.NEXUS, definition, "1")),
            ),
        )

        val signed = TransactionBuilder(NoritoJavaCodecAdapter(chainDiscriminant))
            .encodeAndSign(payload, signer)
        val hash = SignedTransactionHasher.hashHex(signed)
        println("Submitting $hash")

        client.submitTransaction(signed).join()
        client.waitForTransactionStatus(
            hash,
            PipelineStatusOptions(intervalMillis = 1_000, timeoutMillis = 60_000),
        ).join()
    }
}
