---
translation_locale: pt
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect: aprovar uma transferência de ativo {#wallet-connect-approve-an-asset-transfer}

## Resultado {#outcome}

O Iroha Connect permite que uma aplicação peça uma assinatura a uma carteira sem nunca possuir a chave da carteira. Abra uma sessão do Connect no Node.js, emparelhe uma carteira, peça a ela que assine uma transferência de XOR, envie a transação assinada e aguarde a finalidade Applied. Depois, divida o mesmo fluxo entre uma página de navegador e o servidor dela.

A aplicação e a carteira trocam frames com criptografia de ponta a ponta por meio do Torii. O Torii retransmite os frames e não consegue ler a transação nem a assinatura.

<FlowScene name="walletConnect">

1. A aplicação abre uma sessão no Torii e mostra um link ou um código QR.
2. A carteira abre o link e entra na sessão.
3. A aplicação envia a transação em uma mensagem criptografada.
4. A carteira mostra a transação, e o usuário a aprova. A chave nunca sai da carteira.
5. A assinatura volta para a aplicação.
6. A aplicação verifica a assinatura e envia a transação.

</FlowScene>

## Pré-requisitos {#prerequisites}

- Uma rede local gerada em [Iniciar o Iroha](/pt/get-started/launch-iroha.md), com `./localnet/client.toml` e o Torii em `http://127.0.0.1:8080`. O Connect vem habilitado por padrão (`connect.enabled`).
- Node.js 24 e um pacote `@iroha/iroha-js` compilado localmente com seu host nativo. Siga a [configuração de compilação do SDK para JavaScript a partir do código-fonte](/pt/guide/tutorials/javascript.md#build-from-source).
- O checkout do código-fonte do Iroha e um toolchain Rust, para executar a carteira de exemplo.
- Os binários `iroha` e `kagami`.

## Passos {#steps}

### 1. Escrever a aplicação {#_1-write-the-application}

`NexusAppClient` cuida da sessão, da transação e do envio. Salve este código como `wallet-transfer.mjs`:

```js
import { NetworkId } from '@iroha/iroha-js'
import { deleteConnectSession } from '@iroha/iroha-js/connect-browser'
import { NexusAppClient } from '@iroha/iroha-js/nexus-app'

const baseUrl = 'http://127.0.0.1:8080'
const xor = '6TEAJqbb8oEPmLncoNiMRbLEK6tw'

const client = new NexusAppClient({
  networkId: NetworkId.parse(process.env.NETWORK_ID),
  chainDiscriminant: 753,
  baseUrl,
  node: baseUrl,
  appMeta: { name: 'Iroha cookbook transfer' },
  permissions: { methods: ['sign_transaction'] },
  allowInsecure: true, // plain HTTP and WebSocket, for a local network only
})

const session = await client.startConnect()
let approval
try {
  console.log('Open in the wallet:\n' + session.walletLaunchUri)

  approval = await client.awaitApproval(session)
  console.log('Paired account:', approval.accountId)

  const receipt = await client.transferWithWallet(approval.session, {
    sourceAssetId: `${xor}#${approval.accountId}`,
    destinationAccountId: process.env.DESTINATION_ACCOUNT,
    quantity: '5',
    feePayment: {
      payer: 'authority',
      chargeLimits: [
        { kind: 'nexus', assetDefinitionId: xor, maxAmount: '0.05' },
      ],
    },
  })
  console.log('Transaction:', receipt.signedTransactionHashHex)
  console.log('Status:', receipt.status.status.kind)
} finally {
  await approval?.session.appSession?.close('request finished')
  await deleteConnectSession(baseUrl, session.sid, {
    tokenManagement: session.tokenManagement,
  })
}
```

`awaitApproval` verifica se a chave que assinou a aprovação controla a conta aprovada. `transferWithWallet` monta a transação, envia-a à carteira, verifica a assinatura retornada, faz o envio à rede e aguarda `Applied`.

`chargeLimits` é o máximo que a carteira concorda em pagar. O limite faz parte da transação assinada. O Iroha debita apenas a cobrança real e rejeita a transação quando a cobrança é maior do que o limite.

### 2. Iniciar a sessão {#_2-start-the-session}

Crie uma conta que recebe a transferência:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Defina as variáveis e inicie a aplicação:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

O script exibe um URI `iroha://connect` e aguarda. Uma aplicação real mostra esse URI como um código QR ou como um link quando a carteira está no mesmo dispositivo. O URI contém o token de retransmissão da carteira; portanto, mantenha-o fora de ferramentas de análise, logs, referenciadores e relatórios de falhas. Uma sessão ociosa expira após cinco minutos.

### 3. Aprovar com a carteira de exemplo {#_3-approve-with-the-example-wallet}

O código-fonte do Iroha inclui uma pequena carteira de linha de comando. Ela aprova todas as solicitações sem perguntar; portanto, use-a somente em uma rede local.

Em um segundo terminal, vá para o checkout do código-fonte do Iroha. Defina `LOCALNET` como o caminho absoluto da sua rede gerada e `WALLET_URI` como o URI exibido:

```bash
LOCALNET='/absolute/path/to/localnet'
WALLET_URI='iroha://connect?...'

uri_param() {
  node -p 'new URL(process.argv[1]).searchParams.get(process.argv[2])' \
    "$WALLET_URI" "$1"
}
kagami keys --algorithm ed25519 --out-dir ./connect-signing-key

IROHA_CONNECT_ACCOUNT_PRIVATE_KEY="$(awk -F'"' '/^private_key/ {print $2}' "$LOCALNET/client.toml")" \
IROHA_CONNECT_SIGNING_PRIVATE_KEY="$(cat ./connect-signing-key/private.key)" \
IROHA_CONNECT_SIGNING_KEY_GENERATION=1 \
cargo run -p iroha_torii_shared --features connect --example connect_wallet -- \
  --node "$(uri_param node)" \
  --sid "$(uri_param sid)" \
  --network-id "$(uri_param network_id)" \
  --app-pk "$(uri_param app_pk)" \
  --nonce "$(uri_param nonce)" \
  --token "$(uri_param token)" \
  --relay "$(uri_param relay)" \
  --action ok
```

A carteira decodifica a carga útil da transação e assina o hash dela com a conta de cliente da rede. Em seguida, a aplicação exibe o hash da transação e `Applied`. Para ver o caminho de recusa, inicie uma nova sessão e passe `--action reject`. Pule `kagami keys` nas execuções posteriores, porque ele precisa de um novo diretório.

A segunda chave é a chave de assinatura fora da cadeia da conta. Uma carteira a usa para solicitações `sign_raw` e nunca para transações; portanto, uma aplicação não consegue obter uma assinatura de transação por meio de uma solicitação bruta. Esta receita não envia nenhuma solicitação bruta, mas a carteira de exemplo exige a variável.

### 4. Emparelhar a partir de uma página de navegador {#_4-pair-from-a-browser-page}

Um navegador pode manter a sessão do Connect, mas não pode montar uma transferência de ativo: a decodificação dos IDs de conta precisa do host nativo. Mantenha a transação no seu servidor e deixe que a página se emparelhe com a carteira:

```js
import {
  createConnectAppSession,
  createConnectSessionPreview,
  deleteConnectSession,
  registerConnectSession,
  toHex,
} from '@iroha/iroha-js/connect-browser'
import { ToriiBrowserClient } from '@iroha/iroha-js/torii-browser'

export async function signWithWallet({
  baseUrl,
  networkId,
  launchLink,
  prepare,
  submit,
}) {
  const torii = new ToriiBrowserClient(baseUrl, { networkId })
  const preview = createConnectSessionPreview({ networkId, node: baseUrl })
  const relay = await registerConnectSession(baseUrl, preview, {
    node: baseUrl,
  })
  const session = createConnectAppSession({
    baseUrl,
    preview,
    session: relay,
    appMeta: { name: 'Iroha cookbook transfer', url: location.origin },
    permissions: { methods: ['sign_transaction'] },
    inspectAccountIdentity: (accountId, options) =>
      torii.inspectAccountIdentity(accountId, options),
  })

  try {
    launchLink.href = relay.wallet_uri
    launchLink.hidden = false

    const approval = await session.waitForApproval()
    const payload = await prepare(approval.accountId)
    const signature = await session.signTransaction(payload)
    return await submit({
      accountId: approval.accountId,
      signingPublicKey: toHex(approval.signingPublicKey),
      signature: toHex(signature),
    })
  } finally {
    await session.close('request finished')
    await deleteConnectSession(baseUrl, relay.sid, {
      tokenManagement: relay.token_management,
    })
  }
}
```

`networkId` é um `NetworkId`, `launchLink` é um elemento âncora na sua página, e `prepare` e `submit` chamam dois endpoints do seu próprio servidor. `prepare` retorna a carga útil como um `Uint8Array`. No servidor, use o `client` da etapa 1:

```js
export function prepareTransfer({ accountId, destination, quantity, feePayment }) {
  return client.buildTransferDraft({
    authority: accountId,
    sourceAssetId: `${xor}#${accountId}`,
    destinationAccountId: destination,
    quantity,
    feePayment,
  })
}

export function submitTransfer(draft, { signingPublicKey, signature }) {
  return client.finalizeAndSubmit(
    draft.signable,
    Buffer.from(signature, 'hex'),
    { signingPublicKey: Buffer.from(signingPublicKey, 'hex') },
  )
}
```

Envie `draft.signable.payloadBytes` à página e mantenha o rascunho no servidor. `finalizeAndSubmit` recusa uma chave que não controla a conta e uma assinatura que não corresponde à carga útil.

A página e o Torii devem usar HTTPS, e o Torii deve listar a origem da página em `torii.cors.allowed_origins` com `torii.cors.enabled = true`. A árvore de código-fonte também tem um botão e uma caixa de diálogo de emparelhamento prontos para uso, [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. Usar os tipos de frame de Rust em uma implementação de carteira {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

A interface de protocolo em Rust só pode selar uma assinatura depois que a carteira tiver decodificado a transação solicitada, exibido a intenção exata dela, aplicado a política e assinado com a chave da conta aprovada. Este utilitário aceita essa assinatura validada; ele não fabrica uma:

```rust
use iroha_crypto::{Algorithm, Signature};
use iroha_torii_shared::{connect as proto, connect_sdk as sdk};

fn seal_wallet_signature(
    wallet_direction_key: &[u8; 32],
    sid: &[u8; 32],
    sequence: u64,
    validated_signature: Signature,
) -> proto::ConnectFrameV1 {
    let payload = proto::ConnectPayloadV1::SignResultOk {
        signature: proto::WalletSignatureV1::new(
            Algorithm::Ed25519,
            validated_signature,
        ),
    };
    sdk::seal_envelope_current(
        wallet_direction_key,
        sid,
        proto::Dir::WalletToApp,
        sequence,
        payload,
    )
}
```

Os exemplos `connect_app` e `connect_wallet` mostram a sequência completa de frames de cada lado. Eles exibem detalhes do protocolo e não perguntam nada ao usuário; portanto, use-os para estudar os frames e para testar localmente, nunca como carteira em uma rede pública.

## Verificar {#verify}

Consulte a transação pelo hash exibido e, em seguida, leia o saldo de destino:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

A verificação só é bem-sucedida quando a aplicação informa `Applied` para o hash enviado e o saldo de destino inclui a transferência. A aprovação da carteira ou a aceitação HTTP, por si só, não representa finalidade no livro-razão.

## Solução de problemas {#troubleshooting}

- `404` ou `503` ao criar a sessão significa que este nó não retransmite sessões do Connect. Use um nó com `connect.enabled = true`; não leve você mesmo tokens da aplicação ou de gerenciamento até a carteira.
- `Connect WebSocket requires wss://` significa que o Torii usa HTTP simples. Defina `allowInsecure` somente para uma rede local.
- Uma aprovação rejeitada é decisão do usuário. Trate-a como definitiva em vez de abrir pedidos de aprovação repetidos.
- `approval_account_mismatch` significa que a chave de assinatura da carteira não controla a conta que ela indicou. Feche a sessão e não peça uma assinatura.
- Um erro de taxa que informa que falta um limite de cobrança na intenção assinada, ou que a taxa calculada excede o máximo assinado, significa que `chargeLimits` é pequeno demais ou indica outro ativo. Monte uma nova transação; a assinatura antiga não cobre os novos limites.
- Um `NexusAppError` com `submissionState` definido como `unknown` ou `submitted` pode se referir a uma transação que o Torii já aceitou. Consulte `signedTransactionHashHex` antes de recomeçar.

## Código-fonte e documentação relacionada {#source-and-related-docs}

- [Cliente de aplicação SORA Nexus no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Implementação do Connect para navegador no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Testes do Connect para navegador no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Exemplo em Rust de frames da aplicação no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Exemplo em Rust de frames da carteira no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Chaves de assinatura de contas no commit fixado](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [Serviços da SORA Nexus](/pt/blockchain/sora-nexus-services.md)
- [Ativos fungíveis](./fungible-assets.md)
- [Enviar e verificar transações](./submit-and-verify-transactions.md)
