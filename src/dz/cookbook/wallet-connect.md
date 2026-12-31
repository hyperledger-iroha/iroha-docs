---
translation_locale: dz
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# དངུལ་ཁུག་མཐུད་ནི: རྒྱུ་དངོས་སྤོ་སོར་ཅིག་ཆ་འཇོག་འབད་ནི {#wallet-connect-approve-an-asset-transfer}

## གྲུབ་འབྲས {#outcome}

Iroha Connect གིས་གློག་རིམ་ཅིག་ལུ་དངུལ་ཁུག་གི་ལྡེ་མིག་ནམ་ཡང་རང་ལུ་མ་བཞག་པར་ དངུལ་ཁུག་ལས་མིང་རྟགས་ཞུ་ཚུགསཔ་བཟོཝ་ཨིན། Node.js ལས་ Connect ལཱ་ཡུན་ཅིག་ཁ་ཕྱེ་སྟེ་ དངུལ་ཁུག་ཅིག་དང་ཆ་སྒྲིག་འབད། དངུལ་ཁུག་ལུ་ XOR སྤོ་སོར་ཐེངས་གཅིག་འབད་ནིའི་མིང་རྟགས་བཀོད་གནང་ཟེར་ཞུ་སྟེ་ མིང་རྟགས་བཀོད་པའི་ཚོང་འབྲེལ་ཕུལ་ཞིནམ་ལས་ Applied གི་མཐའ་བཅད་ཚུན་བསྒུག། དེ་ལས་ལཱ་གི་གོ་རིམ་དེ་ར་བརྡ་འཚོལ་གྱི་ཤོག་ལེབ་ཅིག་དང་དེའི་སར་བར་གཉིས་ལུ་བགོ་བཤའ་རྐྱབས།

གློག་རིམ་དང་དངུལ་ཁུག་གཉིས་ཀྱིས་ Torii བརྒྱུད་དེ་མཐའ་གཅིག་ལས་མཐའ་གཞན་ཚུན་གསང་བཟོ་འབད་མི་གཞི་ཁྲམ་ཚུ་ཕན་ཚུན་བརྗེ་སོར་འབདཝ་ཨིན། Torii གིས་གཞི་ཁྲམ་ཚུ་བརྒྱུད་སྐྱེལ་འབདཝ་ཨིན་རུང་ ཚོང་འབྲེལ་དང་མིང་རྟགས་གཉིས་ཆ་ར་ལྷག་མི་ཚུགས།

<FlowScene name="walletConnect">

1. གློག་རིམ་གྱིས་ Torii གུ་ལཱ་ཡུན་ཅིག་ཁ་ཕྱེ་སྟེ་ འབྲེལ་ལམ་ཡང་ན་ QR ཀོཌི་ཅིག་སྟོནམ་ཨིན།
2. དངུལ་ཁུག་གིས་འབྲེལ་ལམ་ཁ་ཕྱེ་སྟེ་ལཱ་ཡུན་ནང་འཛུལཝ་ཨིན།
3. གློག་རིམ་གྱིས་ཚོང་འབྲེལ་དེ་གསང་བཟོ་འབད་མི་འཕྲིན་དོན་ཅིག་ནང་གཏངམ་ཨིན།
4. དངུལ་ཁུག་གིས་ཚོང་འབྲེལ་དེ་སྟོནམ་དང་ ལག་ལེན་པ་གིས་ཆ་འཇོག་འབདཝ་ཨིན། ལྡེ་མིག་དེ་དངུལ་ཁུག་གི་ཕྱི་ཁར་ནམ་ཡང་མི་འཐོན།
5. མིང་རྟགས་དེ་གློག་རིམ་ལུ་ལོག་ལྷོདཔ་ཨིན།
6. གློག་རིམ་གྱིས་མིང་རྟགས་ཞིབ་དཔྱད་འབད་དེ་ཚོང་འབྲེལ་ཕུལཝ་ཨིན།

</FlowScene>

## སྔོན་དགོས {#prerequisites}

- [Iroha འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལས་བཟོ་བཏོན་འབད་མི་ `./localnet/client.toml` དང་བཅས་པའི་ས་གནས་ཡོངས་འབྲེལ་ཅིག། Torii འདི་ `http://127.0.0.1:8080` གུ་ཡོད། Connect འདི་སྔོན་སྒྲིག་སྦེ་ལྕོགས་ཅན་བཟོ་ཡོད་ (`connect.enabled`)།
- Node.js 24 དང་ ས་གནས་ལུ་བཟོ་སྐྲུན་འབད་མི་རང་ལུགས་ཧོསཊི་དང་བཅས་པའི་ `@iroha/iroha-js` ཐུམ་སྒྲིལ་ཅིག། [JavaScript SDK འབྱུང་ཁུངས་ཀོཌི་ལས་བཟོ་སྐྲུན་འབད་ནིའི་གྲ་སྒྲིག](/dz/guide/tutorials/javascript.md#build-from-source) ལུ་གནས།
- དཔེ་མཚོན་གྱི་དངུལ་ཁུག་གཡོག་བཀོལ་ནི་ལུ་ Iroha འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་དང་ Rust ལག་ཆས་ཀྱི་ཚོགས་ཅིག།
- `iroha` དང་ `kagami` གི་བཱའི་ན་རི་ཚུ།

## རིམ་པ་ཚུ {#steps}

### 1. གློག་རིམ་འབྲི་ནི {#_1-write-the-application}

`NexusAppClient` གིས་ལཱ་ཡུན་དང་ཚོང་འབྲེལ་ དེ་ལས་ཕུལ་ནིའི་ལཱ་ཚུ་འགན་འཛིན་འབདཝ་ཨིན། འདི་ `wallet-transfer.mjs` སྦེ་སྲུངས།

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

`awaitApproval` གིས་ཆ་འཇོག་ལུ་མིང་རྟགས་བཀོད་མི་ལྡེ་མིག་དེ་གིས་ ཆ་འཇོག་གྲུབ་མི་རྩིས་ཐོ་ཚད་འཛིན་འབད་དོ་ག་ཞིབ་དཔྱད་འབདཝ་ཨིན། `transferWithWallet` གིས་ཚོང་འབྲེལ་བཟོ་སྐྲུན་འབད་དེ་དངུལ་ཁུག་ལུ་གཏང་ ལོག་ཐོབ་མི་མིང་རྟགས་བདེན་དཔྱད་འབད་ ཚོང་འབྲེལ་ཕུལ་ཞིནམ་ལས་ `Applied` ཚུན་བསྒུགཔ་ཨིན།

`chargeLimits` འདི་དངུལ་ཁུག་གིས་སྤྲོད་ནི་ལུ་ཁས་ལེན་འབད་མི་མཐོ་ཤོས་དེ་ཨིན། ཚད་མཚམས་དེ་མིང་རྟགས་བཀོད་པའི་ཚོང་འབྲེལ་གྱི་ཆ་ཤས་ཅིག་ཨིན། Iroha གིས་འཐུས་ངོ་མ་རྐྱངམ་ཅིག་བཏོགཔ་དང་ འཐུས་དེ་ཚད་མཚམས་ལས་མཐོ་བ་ཅིན་ཚོང་འབྲེལ་ངོས་ལེན་མི་འབད།

### 2. ལཱ་ཡུན་འགོ་བཙུགས་ནི {#_2-start-the-session}

སྤོ་སོར་འབད་མི་དེ་ལེན་ནིའི་རྩིས་ཐོ་ཅིག་བཟོ།

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

འགྱུར་ཅན་ཚུ་བཀོད་དེ་གློག་རིམ་འགོ་བཙུགས།

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

ཡིག་ཚུགས་ཀྱིས་ `iroha://connect` URI ཅིག་བཏོན་ཏེ་བསྒུགཔ་ཨིན། གློག་རིམ་ངོ་མ་ཅིག་གིས་ URI འདི་ QR ཀོཌི་སྦེ་སྟོནམ་དང་ དངུལ་ཁུག་དེ་ཐབས་འཕྲུལ་གཅིག་གུ་ར་ཡོད་པ་ཅིན་འབྲེལ་ལམ་སྦེ་སྟོནམ་ཨིན། URI ནང་དངུལ་ཁུག་གི་བརྒྱུད་སྐྱེལ་ཊོ་ཀེན་ཡོདཔ་ལས་ དབྱེ་ཞིབ་གནད་སྡུད་དང་དྲན་ཐོ་ གཞི་བསྟུན་འབྱུང་ས་ དེ་ལས་གློག་རིམ་རྐྱེན་བྱུང་སྙན་ཞུ་ཚུ་ནང་མ་བཙུགས། ལག་ལེན་མ་འཐབ་པར་བཞག་མི་ལཱ་ཡུན་གྱི་དུས་ཡུན་སྐར་མ་ལྔ་གི་ཤུལ་ལས་རྫོགསཔ་ཨིན།

### 3. དཔེ་མཚོན་གྱི་དངུལ་ཁུག་གིས་ཆ་འཇོག་འབད་ནི {#_3-approve-with-the-example-wallet}

Iroha འབྱུང་ཁུངས་ཀོཌི་ནང་བརྡ་བཀོད་གྲལ་ཐིག་གི་དངུལ་ཁུག་ཆུང་ཀུ་ཅིག་ཡོད། དེ་གིས་མ་དྲི་བར་ཞུ་བ་ག་ར་ཆ་འཇོག་འབདཝ་ལས་ ས་གནས་ཡོངས་འབྲེལ་གུ་རྐྱངམ་ཅིག་ལག་ལེན་འཐབ།

ཊར་མི་ནཱལ་གཉིས་པ་ཅིག་ནང་ Iroha འབྱུང་ཁུངས་ཀོཌི་གི་འདྲ་བཤུས་ཡོད་སར་འགྱོ། `LOCALNET` ལུ་ཁྱོད་ཀྱིས་བཟོ་བཏོན་འབད་མི་ཡོངས་འབྲེལ་གྱི་འགྲུལ་ལམ་ཆ་ཚང་དང་ `WALLET_URI` ལུ་བཏོན་མི་ URI དེ་བཀོད།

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

དངུལ་ཁུག་གིས་ཚོང་འབྲེལ་གྱི་ནང་དོན་གནད་སྡུད་ཌི་ཀོཌི་འབད་དེ་ ཡོངས་འབྲེལ་གྱི་ཞབས་ཏོག་ལེན་མི་རྩིས་ཐོ་གིས་དེའི་ཧེཤ་ལུ་མིང་རྟགས་བཀོདཔ་ཨིན། དེ་ལས་གློག་རིམ་གྱིས་ཚོང་འབྲེལ་ཧེཤ་དང་ `Applied` བཏོནམ་ཨིན། ངོས་ལེན་མ་འབད་བའི་སྐབས་ལུ་ག་དེ་སྦེ་འགྱོཝ་ཨིན་ན་བལྟ་ནི་ལུ་ ལཱ་ཡུན་གསརཔ་ཅིག་འགོ་བཙུགས་ཏེ་ `--action reject` བྱིན། `kagami keys` ལུ་སྣོད་ཐོ་གསརཔ་ཅིག་དགོཔ་ལས་ ཤུལ་ལས་གཡོག་བཀོལཝ་ད་དེ་གཡོག་མ་བཀོལ།

ལྡེ་མིག་གཉིས་པ་དེ་རྩིས་ཐོ་གིས་སྡེབ་ཐག་ཕྱི་ཁར་མིང་རྟགས་བཀོད་ནིའི་ལྡེ་མིག་ཨིན། དངུལ་ཁུག་གིས་དེ་ `sign_raw` ཞུ་བ་ཚུ་ལུ་ལག་ལེན་འཐབ་ཨིན་རུང་ ཚོང་འབྲེལ་ལུ་ནམ་ཡང་མི་འཐབ། དེ་འབདཝ་ལས་གློག་རིམ་ཅིག་གིས་གནད་སྡུད་རགས་པའི་ཞུ་བ་བརྒྱུད་དེ་ཚོང་འབྲེལ་གྱི་མིང་རྟགས་ལེན་མི་ཚུགས། ལག་ལེན་དཔེ་མཚོན་འདི་གིས་གནད་སྡུད་རགས་པའི་ཞུ་བ་མི་གཏང་རུང་ དཔེ་མཚོན་གྱི་དངུལ་ཁུག་ལུ་འགྱུར་ཅན་དེ་དགོ།

### 4. བརྡ་འཚོལ་གྱི་ཤོག་ལེབ་ཅིག་ལས་ཆ་སྒྲིག་འབད་ནི {#_4-pair-from-a-browser-page}

བརྡ་འཚོལ་ཅིག་གིས་ Connect ལཱ་ཡུན་འཛིན་བཞག་འབད་ཚུགས་རུང་ རྒྱུ་དངོས་སྤོ་སོར་འབད་ནིའི་ཚོང་འབྲེལ་བཟོ་སྐྲུན་འབད་མི་ཚུགས། རྩིས་ཐོའི་ ID ཌི་ཀོཌི་འབད་ནི་ལུ་རང་ལུགས་ཧོསཊི་དགོ། ཚོང་འབྲེལ་ཁྱོད་ཀྱི་སར་བར་གུ་བཞག་སྟེ་ ཤོག་ལེབ་དེ་དངུལ་ཁུག་དང་ཆ་སྒྲིག་འབད་བཅུག།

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

`networkId` འདི་ `NetworkId` ཅིག་དང་ `launchLink` འདི་ཁྱོད་ཀྱི་ཤོག་ལེབ་ནང་གི་འབྲེལ་ལམ་གྱི་ཆ་ཤས་ཅིག་ཨིན། `prepare` དང་ `submit` གིས་ཁྱོད་རའི་སར་བར་གྱི་མཐུད་ས་གཉིས་འབོདཔ་ཨིན། `prepare` གིས་ནང་དོན་གནད་སྡུད་དེ་ `Uint8Array` སྦེ་སླར་ལོག་བྱིནམ་ཨིན། སར་བར་གུ་རིམ་པ་ 1 པ་ནང་གི་ `client` ལག་ལེན་འཐབ།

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

`draft.signable.payloadBytes` ཤོག་ལེབ་ལུ་གཏང་སྟེ་ ཟིན་བྲིས་སར་བར་གུ་བཞག། `finalizeAndSubmit` གིས་རྩིས་ཐོ་ཚད་འཛིན་མི་འབད་མི་ལྡེ་མིག་དང་ ནང་དོན་གནད་སྡུད་དང་མ་མཐུན་མི་མིང་རྟགས་ངོས་ལེན་མི་འབད།

ཤོག་ལེབ་དང་ Torii གཉིས་ཆ་ར་གིས་ HTTPS ལག་ལེན་འཐབ་དགོ། Torii གིས་ `torii.cors.enabled = true` སྦེ་བཀོད་དེ་ཤོག་ལེབ་ཀྱི་འབྱུང་ས་ `torii.cors.allowed_origins` ནང་ཐོ་བཀོད་འབད་དགོ། འབྱུང་ཁུངས་ཀོཌི་གི་སྣོད་ཐོ་ཚུ་ནང་ཆ་སྒྲིག་འབད་ནིའི་ཨེབ་རྟ་དང་ཌའི་ལོག་ཧེ་མ་ལས་བཟོ་བཞག་མི་ [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md) ཡང་ཡོད།

### 5. དངུལ་ཁུག་བཟོཝ་ད་ Rust གཞི་ཁྲམ་གྱི་རིགས་ཚུ་ལག་ལེན་འཐབ་ནི {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

དངུལ་ཁུག་གིས་ཞུ་མི་ཚོང་འབྲེལ་ཌི་ཀོཌི་འབད་ དེའི་དམིགས་དོན་ཏག་ཏག་སྟོན་ སྲིད་བྱུས་ལག་ལེན་འཐབ་ ཆ་འཇོག་གྲུབ་མི་རྩིས་ཐོའི་ལྡེ་མིག་གིས་མིང་རྟགས་བཀོད་ཚར་ཤུལ་ལས་རྐྱངམ་ཅིག་ Rust གནས་སྤེལ་ལམ་ལུགས་ཀྱི་འབྲེལ་མཐུད་ལས་མིང་རྟགས་ལུ་ཐེལ་བརྐྱབ་ཚུགས། གྲོགས་རམ་ལས་འགན་འདི་གིས་བདེན་དཔྱད་འབད་མི་མིང་རྟགས་དེ་ལེནམ་ཨིན། རང་གིས་བཟོ་བཀོད་མི་འབད:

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

`connect_app` དང་ `connect_wallet` དཔེ་མཚོན་གཉིས་ཀྱིས་ཕྱོགས་རེ་རེའི་གཞི་ཁྲམ་གྱི་གོ་རིམ་ཆ་ཚང་སྟོནམ་ཨིན། དེ་ཚུ་གིས་གནས་སྤེལ་ལམ་ལུགས་ཀྱི་ཁ་གསལ་བཏོནམ་དང་ ལག་ལེན་པ་ལུ་མི་འདྲི། དེ་འབདཝ་ལས་གཞི་ཁྲམ་ཚུ་ལྷབ་ནི་དང་ས་གནས་ལུ་བརྟག་དཔྱད་འབད་ནི་ལུ་ལག་ལེན་འཐབ། མི་མང་ཡོངས་འབྲེལ་གྱི་དངུལ་ཁུག་སྦེ་ནམ་ཡང་ལག་ལེན་མ་འཐབ།

## བདེན་དཔྱད་འབད་ནི {#verify}

བཏོན་མི་ཧེཤ་གི་ཐོག་ལས་ཚོང་འབྲེལ་འཚོལ་ཞིནམ་ལས་ ཐོབ་མི་རྩིས་ཐོའི་ལྷག་ལུས་ལྷག།

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

གློག་རིམ་གྱིས་ཕུལ་མི་ཧེཤ་དེ་ལུ་ `Applied` སྦེ་སྟོནམ་དང་ ཐོབ་མི་རྩིས་ཐོའི་ལྷག་ལུས་ནང་སྤོ་སོར་འབད་མི་དེ་ཚུདཔ་ད་རྐྱངམ་ཅིག་བདེན་དཔྱད་མཐར་འཁྱོལཝ་ཨིན། དངུལ་ཁུག་གིས་ཆ་འཇོག་འབད་མི་ཡང་ན་ HTTP གིས་ངོས་ལེན་འབད་མི་ཙམ་གྱིས་རྩིས་དེབ་གུ་མཐའ་བཅད་མི་འགྱོ།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- ལཱ་ཡུན་བཟོཝ་ད་ `404` ཡང་ན་ `503` འཐོན་པ་ཅིན་ མཐུད་མཚམས་འདི་གིས་ Connect ལཱ་ཡུན་ཚུ་བརྒྱུད་སྐྱེལ་མི་འབད་བའི་དོན་ཨིན། `connect.enabled = true` སྦེ་བཀོད་མི་མཐུད་མཚམས་ཅིག་ལག་ལེན་འཐབ། གློག་རིམ་ཡང་ན་འཛིན་སྐྱོང་གི་ཊོ་ཀེན་ཚུ་ཁྱོད་རང་གིས་དངུལ་ཁུག་ལུ་མ་སྤྲོད།
- `Connect WebSocket requires wss://` ཟེར་མི་འདི་ Torii གིས་གསང་བཟོ་མ་འབད་བའི་ HTTP ལག་ལེན་འཐབ་དོ་ཡོད་པའི་དོན་ཨིན། `allowInsecure` འདི་ས་གནས་ཡོངས་འབྲེལ་ལུ་རྐྱངམ་ཅིག་བཀོད།
- ཆ་འཇོག་མ་འབད་མི་དེ་ལག་ལེན་པའི་གྲོས་ཐག་ཨིན། ཆ་འཇོག་ཞུ་ནིའི་སྒོ་སྒྲིག་ལོག་ཅི་ར་ཁ་མ་ཕྱེ་བར་ གྲོས་ཐག་དེ་མཐའ་བཅད་ཡོདཔ་སྦེ་ཆ་བཞག།
- `approval_account_mismatch` ཟེར་མི་འདི་ དངུལ་ཁུག་གི་མིང་རྟགས་བཀོད་ནིའི་ལྡེ་མིག་གིས་དེ་གིས་མིང་བཀོད་མི་རྩིས་ཐོ་ཚད་འཛིན་མི་འབད་བའི་དོན་ཨིན། ལཱ་ཡུན་ཁ་བསྡམས། མིང་རྟགས་མ་ཞུ།
- མིང་རྟགས་བཀོད་པའི་དམིགས་དོན་ནང་འཐུས་ཀྱི་ཚད་མཚམས་མེདཔ་ཡང་ན་ རྩིས་བཏོན་མི་འཐུས་དེ་མིང་རྟགས་བཀོད་པའི་ཚད་མཐོ་ཤོས་ལས་ལྷག་སོ་ཡི་ཟེར་འཐུས་ཀྱི་འཛོལ་བ་འཐོན་པ་ཅིན་ `chargeLimits` ཆུང་དྲགས་ཡོདཔ་ཡང་ན་དེ་ནང་རྒྱུ་དངོས་གཞན་ཅིག་གི་མིང་བཀོད་ཡོད་པའི་དོན་ཨིན། ཚོང་འབྲེལ་གསརཔ་ཅིག་བཟོ་སྐྲུན་འབད། མིང་རྟགས་རྙིངམ་གྱི་ཁྱབ་ཁོངས་ནང་ཚད་མཚམས་གསརཔ་ཚུ་མི་ཚུད།
- `submissionState` འདི་ `unknown` ཡང་ན་ `submitted` སྦེ་བཀོད་མི་ `NexusAppError` ཅིག་ Torii གིས་ཧེ་མ་ལས་ངོས་ལེན་འབད་ཚར་མི་ཚོང་འབྲེལ་ཅིག་གི་འཛོལ་བ་འོང་སྲིད། ལོག་འགོ་མ་བཙུགས་པའི་ཧེ་མ་ `signedTransactionHashHex` འཚོལ།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ SORA Nexus གློག་རིམ་གྱི་ཞབས་ཏོག་ལེན་མི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་བརྡ་འཚོལ་པའི་ Connect ལག་བསྟར](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་བརྡ་འཚོལ་པའི་ Connect བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Rust གློག་རིམ་གྱི་གཞི་ཁྲམ་དཔེ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་ Rust དངུལ་ཁུག་གི་གཞི་ཁྲམ་དཔེ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་རྩིས་ཐོའི་མིང་རྟགས་བཀོད་ནིའི་ལྡེ་མིག་ཚུ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus ཀྱི་ཞབས་ཏོག་ཚུ](/dz/blockchain/sora-nexus-services.md)
- [ཕན་ཚུན་བརྗེ་སོར་འབད་བཏུབ་པའི་རྒྱུ་དངོས](./fungible-assets.md)
- [ཚོང་འབྲེལ་ཕུལ་ནི་དང་བདེན་དཔྱད་འབད་ནི](./submit-and-verify-transactions.md)
