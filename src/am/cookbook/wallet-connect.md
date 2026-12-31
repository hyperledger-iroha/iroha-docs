---
translation_locale: am
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra
---

# Wallet Connect፦ የንብረት ዝውውርን ማጽደቅ {#wallet-connect-approve-an-asset-transfer}

## ውጤት {#outcome}

Iroha Connect መተግበሪያው የኪስ ቦርሳውን ቁልፍ በፍጹም ሳይይዝ ከኪስ ቦርሳው ፊርማ እንዲጠይቅ ያስችላል። ከNode.js የConnect ክፍለ ጊዜ ይክፈቱ፣ የኪስ ቦርሳ ያጣምሩ፣ አንድ የXOR ማስተላለፊያ ግብይት እንዲፈርም ይጠይቁት፣ የተፈረመውን ግብይት ያስገቡና Applied የሚል የመጨረሻ ውሳኔ እስኪያገኝ ይጠብቁ። ከዚያ ይህንኑ ሂደት በአሳሽ ገጽና በአገልጋዩ መካከል ይከፋፍሉ።

መተግበሪያውና የኪስ ቦርሳው ከጫፍ እስከ ጫፍ የተመሰጠሩ ፍሬሞችን በTorii በኩል ይለዋወጣሉ። Torii ፍሬሞቹን ተቀብሎ ያስተላልፋል፣ ግብይቱንም ሆነ ፊርማውን ማንበብ አይችልም።

<FlowScene name="walletConnect">

1. መተግበሪያው በTorii ላይ ክፍለ ጊዜ ይከፍትና አገናኝ ወይም QR ኮድ ያሳያል።
2. የኪስ ቦርሳው አገናኙን ይከፍትና ክፍለ ጊዜውን ይቀላቀላል።
3. መተግበሪያው ግብይቱን በተመሰጠረ መልእክት ይልካል።
4. የኪስ ቦርሳው ግብይቱን ያሳያል፣ ተጠቃሚውም ያጸድቀዋል። ቁልፉ ከኪስ ቦርሳው ፈጽሞ አይወጣም።
5. ፊርማው ወደ መተግበሪያው ይመለሳል።
6. መተግበሪያው ፊርማውን ይፈትሽና ግብይቱን ያስገባል።

</FlowScene>

## ቅድመ ሁኔታዎች {#prerequisites}

- በ[Iroha ማስጀመር](/am/get-started/launch-iroha.md) የተፈጠረ የአካባቢ አውታረ መረብ ከ`./localnet/client.toml` ጋር፣ እንዲሁም በ`http://127.0.0.1:8080` ላይ የሚሠራ Torii። Connect በነባሪ ነቅቷል (`connect.enabled`)።
- Node.js 24 እና በአካባቢዎ የተገነባ የ`@iroha/iroha-js` ጥቅል ከሥርዓቱ አስተናጋጅ ጋር። [JavaScript SDKን ከምንጭ ኮድ ለመገንባት የሚያስፈልገውን ዝግጅት](/am/guide/tutorials/javascript.md#build-from-source) ይከተሉ።
- የናሙናውን የኪስ ቦርሳ ለማስኬድ የIroha ምንጭ ኮድ የሥራ ቅጂና የRust መሣሪያዎች ስብስብ።
- የ`iroha` እና `kagami` ሁለትዮሽ ፋይሎች።

## ደረጃዎች {#steps}

### 1. መተግበሪያውን ይጻፉ {#_1-write-the-application}

`NexusAppClient` ክፍለ ጊዜውን፣ ግብይቱንና የማስገባት ሂደቱን ያስተዳድራል። ይህን ኮድ በ`wallet-transfer.mjs` ስም ያስቀምጡ፦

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

`awaitApproval` ማጽደቂያውን ለመፈረም ያገለገለው ቁልፍ የጸደቀውን መለያ እንደሚቆጣጠር ያረጋግጣል። `transferWithWallet` ግብይቱን ይገነባል፣ ለኪስ ቦርሳው ይልካል፣ የተመለሰውን ፊርማ ያረጋግጣል፣ ግብይቱን ያስገባል፣ `Applied` እስኪሆንም ይጠብቃል።

`chargeLimits` የኪስ ቦርሳው ለመክፈል የሚስማማበት ከፍተኛ መጠን ነው። ገደቡ የተፈረመው ግብይት አካል ነው። Iroha ከሒሳቡ ላይ የሚቀንሰው ትክክለኛውን ክፍያ ብቻ ነው። ክፍያው ከገደቡ ከበለጠ ግብይቱን ውድቅ ያደርጋል።

### 2. ክፍለ ጊዜውን ያስጀምሩ {#_2-start-the-session}

የሚተላለፈውን ንብረት የሚቀበል መለያ ይፍጠሩ፦

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

የተለዋዋጮቹን እሴቶች ይወስኑና መተግበሪያውን ያስጀምሩ፦

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

ስክሪፕቱ የ`iroha://connect` URI አትሞ ይጠብቃል። በተግባር መተግበሪያው ይህን URI እንደ QR ኮድ፣ የኪስ ቦርሳው በዚያው መሣሪያ ላይ ከሆነ ደግሞ እንደ አገናኝ ያሳያል። URI የኪስ ቦርሳውን መልእክት ተቀብሎ ለማስተላለፍ የሚያገለግል ቶከን ስለሚይዝ በትንታኔ ውሂብ፣ በክንውን መዛግብት፣ በአመላካች ገጽ አድራሻዎችና በድንገተኛ መቋረጥ ሪፖርቶች ውስጥ አያካትቱት። ክፍለ ጊዜው ለአምስት ደቂቃዎች ያለ እንቅስቃሴ ከቆየ ያበቃል።

### 3. በናሙናው የኪስ ቦርሳ ያጽድቁ {#_3-approve-with-the-example-wallet}

የIroha ምንጭ ኮድ ከትእዛዝ መስመር የሚሠራ ትንሽ የኪስ ቦርሳ ይዟል። ሳይጠይቅ ሁሉንም ጥያቄዎች ስለሚያጸድቅ በአካባቢ አውታረ መረብ ላይ ብቻ ይጠቀሙበት።

በሁለተኛ ተርሚናል ወደ Iroha ምንጭ ኮድ የሥራ ቅጂ ይሂዱ። ለ`LOCALNET` የፈጠሩትን መረብ ሙሉ ዱካ፣ ለ`WALLET_URI` ደግሞ የታተመውን URI ይስጡ፦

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

የኪስ ቦርሳው የግብይቱን ይዘት ከኮድ ይፈታና በመረቡ የደንበኛ መለያ ሃሹን ይፈርማል። ከዚያ መተግበሪያው የግብይቱን ሃሽና `Applied` ያትማል። ጥያቄ ውድቅ ሲደረግ የሚከተለውን ሂደት ለማየት አዲስ ክፍለ ጊዜ ይጀምሩና `--action reject` ያስተላልፉ። `kagami keys` አዲስ ማውጫ ስለሚፈልግ በቀጣይ ሲያስኬዱ ይዝለሉት።

ሁለተኛው ቁልፍ መለያው ከሰንሰለቱ ውጭ የሚፈርምበት ቁልፍ ነው። የኪስ ቦርሳው ለ`sign_raw` ጥያቄዎች ይጠቀምበታል፣ ለግብይቶች ግን በፍጹም አይጠቀምበትም። ስለዚህ መተግበሪያ በጥሬ ውሂብ ጥያቄ የግብይት ፊርማ ማግኘት አይችልም። ይህ የኮድ ምሳሌ የጥሬ ውሂብ ጥያቄ ባይልክም የናሙናው የኪስ ቦርሳ ተለዋዋጩን ይፈልጋል።

### 4. ከአሳሽ ገጽ ያጣምሩ {#_4-pair-from-a-browser-page}

አሳሽ የConnect ክፍለ ጊዜን ማቆየት ይችላል። የመለያ ID ከኮድ ለመፍታት የሥርዓቱ አስተናጋጅ ስለሚያስፈልግ ግን ንብረት የማስተላለፍ ግብይት መገንባት አይችልም። ግብይቱን በአገልጋይዎ ላይ ያቆዩና ገጹ ከኪስ ቦርሳው ጋር እንዲጣመር ያድርጉ፦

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

`networkId` የ`NetworkId` ዓይነት ነው። `launchLink` በገጽዎ ላይ ያለ የአገናኝ አባል ነው። `prepare` እና `submit` በራስዎ አገልጋይ ላይ ያሉ ሁለት የግንኙነት ነጥቦችን ይጠራሉ። `prepare` ይዘቱን በ`Uint8Array` መልክ ይመልሳል። በአገልጋዩ ላይ በደረጃ 1 የተጠቀሰውን `client` ይጠቀሙ፦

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

`draft.signable.payloadBytes` ወደ ገጹ ይላኩና ረቂቁን በአገልጋዩ ላይ ያቆዩ። `finalizeAndSubmit` መለያውን የማይቆጣጠር ቁልፍና ከይዘቱ ጋር የማይዛመድ ፊርማ ውድቅ ያደርጋል።

ገጹም ሆነ Torii HTTPS መጠቀም አለባቸው። Torii የገጹን መነሻ አድራሻ በ`torii.cors.allowed_origins` ውስጥ መዘርዘርና `torii.cors.enabled = true` የሚል ውቅር ሊኖረው የግድ ነው። በምንጭ ኮዱ ማውጫዎች ውስጥ አስቀድመው የተዘጋጁ የማጣመሪያ አዝራርና የንግግር ሳጥንም አሉ፣ [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md)።

### 5. የኪስ ቦርሳ ሲገነቡ የRust ፍሬም ዓይነቶችን ይጠቀሙ {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

የRust ፕሮቶኮል መገናኛ ፊርማን አሽጎ ማዘጋጀት የሚችለው የኪስ ቦርሳው የተጠየቀውን ግብይት ከኮድ ከፈታ፣ ትክክለኛውን ዓላማውን ካሳየ፣ ፖሊሲውን ከተገበረና በጸደቀው የመለያ ቁልፍ ከፈረመ በኋላ ብቻ ነው። ይህ አጋዥ ተግባር ያንን የተረጋገጠ ፊርማ ይቀበላል፣ ፊርማ ከራሱ አይፈጥርም፦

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

የ`connect_app` እና `connect_wallet` ምሳሌዎች የሁለቱንም ወገኖች ሙሉ የፍሬም ቅደም ተከተል ለየብቻ ያሳያሉ። የፕሮቶኮሉን ዝርዝሮች ያትማሉ፣ ተጠቃሚውንም አይጠይቁም። ስለዚህ ፍሬሞችን ለማጥናትና በአካባቢዎ ለመሞከር ይጠቀሙባቸው። ለይፋዊ መረብ እንደ ኪስ ቦርሳ ፈጽሞ አይጠቀሙባቸው።

## ማረጋገጥ {#verify}

ግብይቱን በታተመው ሃሽ ይፈልጉ፣ ከዚያም የመድረሻውን ቀሪ ሒሳብ ያንብቡ፦

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

ማረጋገጫው የሚሳካው መተግበሪያው ለገባው ሃሽ `Applied` የሚል ውጤት ሲያሳይና የመድረሻው ቀሪ ሒሳብ የተላለፈውን መጠን ሲያካትት ብቻ ነው። የኪስ ቦርሳው ማጽደቁ ወይም HTTP ግብይቱን መቀበሉ ብቻ ግብይቱ በመዝገቡ ላይ የመጨረሻ ውሳኔ አግኝቷል ማለት አይደለም።

## ችግሮችን መፍታት {#troubleshooting}

- ክፍለ ጊዜ ሲፈጠር `404` ወይም `503` ከተመለሰ ይህ ኖድ የConnect ክፍለ ጊዜ መልእክቶችን ተቀብሎ አያስተላልፍም። `connect.enabled = true` የተዋቀረበት ኖድ ይጠቀሙ። የመተግበሪያ ወይም የአስተዳደር ቶከኖችን ራስዎ ወደ ኪስ ቦርሳው አያስተላልፉ።
- `Connect WebSocket requires wss://` ከታየ Torii ያልተመሰጠረ HTTP ይጠቀማል። `allowInsecure`ን ለአካባቢ አውታረ መረብ ብቻ ያንቁ።
- የማጽደቂያ ጥያቄን ውድቅ ማድረግ የተጠቃሚው ውሳኔ ነው። የመጨረሻ ውሳኔ አድርገው ይቀበሉት፣ የማጽደቂያ ጥያቄውን ደጋግመው አያሳዩ።
- `approval_account_mismatch` ማለት የኪስ ቦርሳው መፈረሚያ ቁልፍ የጠቀሰውን መለያ አይቆጣጠርም ማለት ነው። ክፍለ ጊዜውን ይዝጉ፣ ፊርማም አይጠይቁ።
- በተፈረመው የክፍያ ሐሳብ ውስጥ የክፍያ ገደብ እንደጎደለ ወይም የተሰላው የአገልግሎት ክፍያ ከተፈረመበት ከፍተኛ መጠን እንደበለጠ የሚገልጽ ስህተት ከታየ `chargeLimits` በጣም ትንሽ ነው ወይም ሌላ ንብረት ይጠቅሳል። አዲስ ግብይት ይገንቡ። የቀድሞው ፊርማ አዲሶቹን ገደቦች አይሸፍንም።
- `submissionState` እሴቱ `unknown` ወይም `submitted` የሆነበት `NexusAppError` ቀድሞውኑ Torii የተቀበለውን ግብይት ሊመለከት ይችላል። ሂደቱን ዳግም ከመጀመርዎ በፊት `signedTransactionHashHex` ይፈልጉ።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የSORA Nexus መተግበሪያ ደንበኛ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው በአሳሽ የሚሠራ የConnect አተገባበር](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት በአሳሽ የሚሠራ Connect ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የRust የመተግበሪያ ፍሬም ምሳሌ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የRust የኪስ ቦርሳ ፍሬም ምሳሌ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የመለያ መፈረሚያ ቁልፎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [የSORA Nexus አገልግሎቶች](/am/blockchain/sora-nexus-services.md)
- [እርስ በርስ የሚተካኩ ንብረቶች](./fungible-assets.md)
- [ግብይቶችን ማስገባትና ማረጋገጥ](./submit-and-verify-transactions.md)
