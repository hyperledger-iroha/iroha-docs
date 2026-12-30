---
translation_locale: pt
translation_source: /guide/tutorials/swift.md
translation_source_hash: e5e59681f450d31f38e61ec1ad33725706461e2de40360c3fa57a53098a566c6
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Swift e iOS {#swift-and-ios}

[Executar a transferência](/pt/guide/tutorials/index.md#run-the-transfer)

O SDK para Swift fornecido pelo workspace upstream é o pacote Swift `IrohaSwift`, em `IrohaSwift/`. O manifesto do pacote define três produtos de biblioteca — `IrohaSwift`, `IrohaSwiftMobileTransports` e `IrohaSwiftTransferUI` — e tem como alvo iOS 15+ e macOS 12+ com o Swift tools 5.9.

Use-o para ler o estado do livro-razão, montar e assinar transações, aguardar o resultado definitivo, receber eventos em tempo real e conectar-se a uma carteira em um aplicativo para iPhone, iPad ou Mac.

O pacote depende do alvo binário nativo `NoritoBridge`. A resolução do pacote valida o artefato `NoritoBridge.xcframework` antes da compilação, e os caminhos de criptografia de transações ou do Connect lançam erros de ponte indisponível quando os símbolos nativos não estão carregados.

## Usar o Swift Package Manager {#swift-package-manager}

Ao desenvolver com um checkout do workspace, aponte o SwiftPM para o diretório local do pacote `IrohaSwift/`. A identidade do pacote usada por `Package.swift` é `IrohaSwift`:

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

Ajuste o caminho para o seu aplicativo. Mantenha o pacote dentro do checkout do repositório: ele usa os pacotes de código-fonte em `vendor/nearby` e `vendor/boringssl-swiftpm`.

### Compilar a ponte nativa {#build-the-native-bridge}

Você precisa do Xcode completo, do Python 3.12 e do Rust 1.99.1 com seus alvos Apple. Baixe primeiro as dependências do Rust, porque a compilação é executada offline:

```bash
cd /path/to/iroha
cargo fetch --locked

export MOBILE_SDK_WALLET_RUNTIME_AUTHORITY=application-release-v1
export MOBILE_SDK_WALLET_RUNTIME_TRUST_ED25519_HEX='<public-key-hex>'
python3.12 scripts/build_norito_local_integration.py
export MOBILE_SDK_APPLE_ARTIFACT_DIR="$PWD/target/norito-bridge-local/artifacts"
```

Os dois valores `MOBILE_SDK_WALLET_RUNTIME` selecionam quem assina os arquivos da carteira Kagemusha que o aplicativo aceita: um nome de autoridade e sua chave pública Ed25519 com 64 dígitos hexadecimais minúsculos.

O script compila `NoritoBridge.xcframework` para macOS, dispositivos iOS e o simulador de iOS. O resultado destina-se ao desenvolvimento na sua própria máquina. Antes de usá-lo, conclua as etapas de validação em [Integração local do Swift no checkout](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#checkout-local-swift-integration). O mesmo documento descreve a compilação para um aplicativo publicado.

Defina `MOBILE_SDK_APPLE_ARTIFACT_DIR` no ambiente que inicia o Xcode ou `swift build`. Sem essa variável, o pacote procura `dist/NoritoBridge.xcframework` no repositório.

Para consumir uma ponte publicada em vez disso, instale o arquivo `NoritoBridge` correspondente com o verificador do consumidor antes que o SwiftPM resolva o pacote. É necessária uma cópia de trabalho limpa do commit produtor ou de seu filho exato de fixação mecânica, uma cópia externa somente leitura do `Cargo.lock` dessa cópia de trabalho, Python 3.10+ e as ferramentas de linha de comando da Apple, mas não a cadeia de ferramentas Rust do produtor. Obtenha o SHA-256 do arquivo e o commit produtor completo a partir de evidências de versão autenticadas de forma independente, não do próprio download:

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

`IrohaSwift/VERSION` define a versão do pacote e do arquivo. A primeira versão pública assinada ainda não foi promovida. Consulte [Instalação para consumidores do NoritoBridge](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/docs/norito_bridge_release.md#consumer-installation).

## Início rápido {#quickstart}

O SDK para Swift envia requisições assinadas somente por HTTPS. Ele se recusa a anexar credenciais de conta a um endereço `http://`, inclusive `http://127.0.0.1`. Por isso, os exemplos usam a rede de testes pública Taira, na qual você precisa de uma [conta com fundos](/pt/cookbook/connect-to-taira.md). Para usar uma rede local, coloque um proxy TLS na frente da porta do Torii dela.

### Conectar {#connect}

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

`networkIdLiteral` é o hash do bloco gênesis da rede. Ele começa com `hash:`. `networkPrefix` é o prefixo de endereço: 369 na Taira e 753 por padrão. `Keypair.generate()` cria uma nova chave Ed25519.

### Ler {#read}

```swift
let status = try await torii.getStatusSnapshot()
print(status.status.peers, status.status.queueSize)

for try await balance in torii.accountAssets(of: accountId).items(ToriiListQuery(limit: 100)) {
    print(balance.asset, balance.quantity)
}
```

`items` solicita a próxima página quando o laço chega a ela. `page` lê uma página e retorna `items`, `nextCursor` e `total`. `domains`, `accounts`, `assetDefinitions`, `nfts`, `rwas`, `transactions`, `accountTransactions(of:)` e `assetHolders(of:)` funcionam da mesma forma.

## Experimentar a Taira em modo somente leitura {#try-taira-read-only}

Comece com uma sondagem HTTP simples para confirmar que o dispositivo ou o simulador consegue acessar o endpoint público da Taira:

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

Use a mesma verificação com `URLSession` para `https://taira.sora.org/v1/assets/definitions?limit=5` enquanto desenvolve a UI e o comportamento de novas tentativas. Passe para os utilitários de envio do `IrohaSDK` somente depois que o aplicativo carregar o material do signatário de um armazenamento seguro e a conta tiver fundos na Taira.

## Enviar e confirmar {#submit-and-confirm}

Para montar e enviar uma transação, use os utilitários do `IrohaSDK`. Eles chamam o codificador de transações apoiado na ponte nativa:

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

A taxa do rascunho indica que a conta que assina paga. `quotedPayload` monta a transação, pede ao Torii a taxa exata dela e a monta novamente com os limites retornados. Em seguida, você assina e envia essa carga útil. A rede nunca cobra mais do que os limites assinados. Esse utilitário precisa de uma chave Ed25519.

`submitAndWait` retorna quando a transação está `Applied`.

Se você já conhece uma taxa máxima segura, coloque-a na requisição como um limite de cobrança e use a forma mais curta. Ela não precisa de uma requisição assinada:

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

`TransferRequest`, `MintRequest` e `BurnRequest` validam, antes da assinatura, os IDs de conta canônicos e os IDs de definição de ativo canônicos em Base58 sem prefixo.

## Receber eventos em tempo real {#stream-events}

::: warning
`streamEvents(filter:)` recebe um filtro sobre os campos de `ToriiEventFields`. Os streams são apenas em tempo real e não reproduzem eventos passados. Abra um antes de enviar e leia o status da transação após uma reconexão.
:::

```swift
for try await message in torii.streamTransactionStatusEvents(hashHex: envelope.hashHex) {
    print(message.event.status, message.event.rejectionCode?.rawValue ?? "")
}
```

## Tratar erros {#handle-errors}

| Erro | Significado |
| --- | --- |
| `ToriiClientError.api` | O Torii rejeitou a requisição. O valor contém `code`, `message` e `details`. |
| `ToriiClientError.invalidQuery` | A consulta é inválida. O SDK não a enviou. |
| `ToriiClientError.dataModelMismatch`, `.transactionSchemaMismatch` | O SDK e o nó vêm de revisões diferentes. |
| `PipelineStatusError.failure` | A transação terminou como `Rejected` ou `Expired`. |
| `PipelineStatusError.timeout` | O resultado é desconhecido. Verifique o hash; não envie uma nova transação. |

## Escrow nativo {#native-escrow}

Swift constrói instruções de escrow de marketplace como cargas úteis Norito JSON através de `NativeEscrowInstructionBuilders` ou dos auxiliares equivalentes `IrohaSDK.build*Escrow*`. Veja [Escrow de Ativo Nativo](/pt/blockchain/escrow.md#swift-and-ios) para exemplos e o token de permissão do resolvedor de disputas.

## Assinatura {#signing}

`Keypair` é a API de conveniência para Ed25519. Para outros algoritmos, use `generateSigningKey()` ou `signingKey(fromSeed:)` em `IrohaSDK`. Eles criam uma chave ML-DSA-65, a menos que você passe outro `defaultSigningAlgorithm` ao construir o `IrohaSDK`:

```swift
let signingKey = try sdk.generateSigningKey()
let pqAccountId = try AccountId.makeI105(
    publicKey: signingKey.publicKey(),
    algorithm: signingKey.algorithm.wireName,
    networkPrefix: networkPrefix
)
```

Passe a chave a `sdk.buildSignedTransfer(transfer:signingKey:)` e, em seguida, envie o envelope retornado.

O enum `SigningAlgorithm` inclui Ed25519, secp256k1, as variantes BLS normal e small, ML-DSA-65, ML-DSA-87, conjuntos de parâmetros GOST R 34.10-2012, SM2 e Aigis-sig2 com SM3. O suporte da ponte nativa é necessário fora do caminho de conveniência Ed25519.

## Conectar {#connect-1}

O cliente do Connect é implementado em código-fonte Swift, com a criptografia e os codecs de frames apoiados em `NoritoBridge`:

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

As chaves da aplicação são chaves ML-KEM-768 novas para esta sessão, não chaves de conta.

`ConnectSession` trata dos controles de abertura e de fechamento, das leituras de envelopes criptografados, das chaves de direção, do controle de fluxo, dos streams de eventos, dos streams de saldos e dos diários de diagnóstico.

## Cobertura atual {#current-coverage}

O código-fonte Swift inclui atualmente:

- utilitários HTTP do `ToriiClient` para contas, ativos, aliases, páginas do explorador, RWA, contratos, multisig, governança, assinaturas recorrentes, disponibilidade de dados, ativos confidenciais, status do nó e do ambiente de execução, integridade, métricas e streams SSE
- construtores de transações do `IrohaSDK` e utilitários de envio e de consulta periódica para transferência, cunhagem, queima, registro de ativos ZK, metadados, declarações de identificador, registro multisig, implantação de contratos e votos de governança
- suporte a uma fila de transações pendentes por meio de `PendingTransactionQueue` e `FilePendingTransactionQueue`
- utilitários de endereço de conta e de I105 por meio de `AccountAddress` e `AccountId`
- interfaces de assinatura Ed25519, secp256k1, ML-DSA, BLS, GOST e SM2, com suporte da ponte nativa quando necessário
- construtores de cargas úteis de instruções de escrow nativo para escrow de mercado e cancelamento de bloqueio de ativo
- utilitários do Connect para WebSocket, frames, criptografia, sessões, filas, reenvio e diagnóstico
- mensagens V1, inscrição e armazenamento de chaves no iPhone da carteira Kagemusha, além dos transportes QR, Nearby e NFC que as levam
- instruções de chamada do Kaigi e provas de chamadas privadas; consulte [Autorização do Kaigi](/pt/guide/tutorials/kaigi.md)
- utilitários para SoraFS, disponibilidade de dados e anexos de provas

## Exemplos da API {#api-examples}

Use `IrohaSwift/Sources/IrohaSwift` para a implementação pública e `IrohaSwift/Tests/IrohaSwiftTests` para ver exemplos de uso testados da mesma revisão do código-fonte.

## Referências do código-fonte {#source-references}

- `IrohaSwift/Package.swift`
- `IrohaSwift/VERSION`
- `IrohaSwift/Sources/IrohaSwift/ToriiClient.swift`
- `IrohaSwift/Sources/IrohaSwift/TxBuilder.swift`
- `IrohaSwift/Sources/IrohaSwift/TransactionEncoder.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectClient.swift`
- `IrohaSwift/Sources/IrohaSwift/ConnectSession.swift`
