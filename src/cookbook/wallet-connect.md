# Wallet Connect: Approve an Asset Transfer

## Outcome

Iroha Connect lets an application ask a wallet for a signature without ever
holding the wallet's key. Open a Connect session from Node.js, pair a wallet, ask
it to sign one XOR transfer, submit the signed transaction, and wait for Applied
finality. Then split the same flow between a browser page and its server.

The app and the wallet exchange end-to-end encrypted frames through Torii. Torii
relays the frames and cannot read the transaction or the signature.

<FlowScene name="walletConnect">

1. The app opens a session on Torii and shows a link or QR code.
2. The wallet opens the link and joins the session.
3. The app sends the transaction in an encrypted message.
4. The wallet shows the transaction, and the user approves it. The key never
   leaves the wallet.
5. The signature travels back to the app.
6. The app checks the signature and submits the transaction.

</FlowScene>

## Prerequisites

- A generated local network from [Launch Iroha](/get-started/launch-iroha.md),
  with `./localnet/client.toml` and Torii on `http://127.0.0.1:8080`. Connect is
  enabled by default (`connect.enabled`).
- Node.js 24 and a locally built `@iroha/iroha-js` package with its native host.
  Follow the
  [JavaScript SDK source-build setup](/guide/tutorials/javascript.md#build-from-source).
- The Iroha source checkout and a Rust toolchain, to run the example wallet.
- The `iroha` and `kagami` binaries.

## Steps

### 1. Write the application

`NexusAppClient` handles the session, the transaction, and the submission. Save
this as `wallet-transfer.mjs`:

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

`awaitApproval` checks that the key which signed the approval controls the
approved account. `transferWithWallet` builds the transaction, sends it to the
wallet, verifies the returned signature, submits, and waits for `Applied`.

`chargeLimits` is the most that the wallet agrees to pay. The limit is part of
the signed transaction. Iroha debits only the actual charge and rejects the
transaction when the charge is higher than the limit.

### 2. Start the session

Create an account that receives the transfer:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Set the variables and start the application:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

The script prints an `iroha://connect` URI and waits. A real application shows
this URI as a QR code, or as a link when the wallet is on the same device. The
URI carries the wallet's relay token, so keep it out of analytics, logs,
referrers, and crash reports. An idle session expires after five minutes.

### 3. Approve with the example wallet

The Iroha source includes a small command-line wallet. It approves every request
without asking, so use it only on a local network.

In a second terminal, go to the Iroha source checkout. Set `LOCALNET` to the
absolute path of your generated network and `WALLET_URI` to the printed URI:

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

The wallet decodes the transaction payload and signs its hash with the network's
client account. The application then prints the transaction hash and `Applied`.
To see the refusal path, start a new session and pass `--action reject`. Skip
`kagami keys` on later runs, because it needs a new directory.

The second key is the account's off-chain signing key. A wallet uses it for
`sign_raw` requests and never for transactions, so an application cannot obtain a
transaction signature through a raw request. This recipe sends no raw request,
but the example wallet requires the variable.

### 4. Pair from a browser page

A browser can hold the Connect session, but it cannot build an asset transfer:
decoding the account IDs needs the native host. Keep the transaction on your
server and let the page pair with the wallet:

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

`networkId` is a `NetworkId`, `launchLink` is an anchor element in your page, and
`prepare` and `submit` call two endpoints of your own server. `prepare` returns
the payload as a `Uint8Array`. On the server, use the `client` from step 1:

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

Send `draft.signable.payloadBytes` to the page and keep the draft on the server.
`finalizeAndSubmit` refuses a key that does not control the account and a
signature that does not match the payload.

The page and Torii must both use HTTPS, and Torii must list the page's origin in
`torii.cors.allowed_origins` with `torii.cors.enabled = true`. The source tree
also has a ready-made pairing button and dialog,
[`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_connect_widget/README.md).

### 5. Use the Rust frame types in a wallet implementation

The Rust protocol surface can seal a signature only after the wallet has
decoded the requested transaction, displayed its exact intent, applied
policy, and signed with the approved account key. This helper accepts that
validated signature; it does not fabricate one:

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

The `connect_app` and `connect_wallet` examples show the complete frame sequence
for each side. They print protocol details and do not ask the user, so use them
to study frames and to test locally, never as a wallet for a public network.

## Verify

Look up the transaction by the printed hash, then read the destination balance:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

Verification succeeds only when the application reports `Applied` for the
submitted hash and the destination balance includes the transfer. Wallet approval
or HTTP acceptance alone is not ledger finality.

## Troubleshooting

- `404` or `503` when the session is created means that this node does not relay
  Connect sessions. Use a node with `connect.enabled = true`; do not carry app or
  management tokens to the wallet yourself.
- `Connect WebSocket requires wss://` means that Torii uses plain HTTP. Set
  `allowInsecure` only for a local network.
- A rejected approval is the user's decision. Treat it as final instead of
  opening repeated approval prompts.
- `approval_account_mismatch` means that the wallet's signing key does not
  control the account it named. Close the session and do not ask for a signature.
- A fee error that says the signed intent is missing a charge limit, or that the
  computed fee exceeds the signed maximum, means that `chargeLimits` is too
  small or names another asset. Build a new transaction; the old signature does
  not cover the new limits.
- A `NexusAppError` with `submissionState` set to `unknown` or `submitted` can
  belong to a transaction that Torii already accepted. Look up
  `signedTransactionHashHex` before you start over.

## Source and related docs

- [Nexus app client at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/src/nexusApp.js)
- [Browser Connect implementation at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/src/connect.browser.js)
- [Browser Connect tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/javascript/iroha_js/test/connect.browser.test.js)
- [Rust app frame example at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_torii_shared/examples/connect_app.rs)
- [Rust wallet frame example at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Account signing keys at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/account_signing_keys.md)
- [SORA Nexus services](/blockchain/sora-nexus-services.md)
- [Fungible assets](./fungible-assets.md)
- [Submit and verify transactions](./submit-and-verify-transactions.md)
