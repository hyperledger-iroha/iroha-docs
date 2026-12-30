---
translation_locale: hy
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Wallet Connect. ակտիվի փոխանցման հաստատում {#wallet-connect-approve-an-asset-transfer}

## Արդյունք {#outcome}

Iroha Connect-ը հավելվածին թույլ է տալիս դրամապանակից ստորագրություն խնդրել՝ երբեք չունենալով դրամապանակի բանալին։ Node.js-ից բացեք Connect աշխատաշրջան, զուգակցեք դրամապանակը, խնդրեք նրան ստորագրել XOR-ի մեկ փոխանցում, ուղարկեք ստորագրված գործարքը և սպասեք Applied վերջնականությանը։ Այնուհետև նույն ընթացքը բաժանեք դիտարկիչի էջի և դրա սերվերի միջև։

Հավելվածը և դրամապանակը Torii-ի միջոցով փոխանակում են ծայրից ծայր գաղտնագրված կադրեր։ Torii-ն վերահաղորդում է կադրերը և չի կարող կարդալ գործարքը կամ ստորագրությունը։

<FlowScene name="walletConnect">

1. Հավելվածը Torii-ում բացում է աշխատաշրջան և ցույց տալիս հղում կամ QR կոդ։
2. Դրամապանակը բացում է հղումը և միանում աշխատաշրջանին։
3. Հավելվածը գործարքն ուղարկում է գաղտնագրված հաղորդագրությամբ։
4. Դրամապանակը ցույց է տալիս գործարքը, և օգտատերը հաստատում է այն։ Բանալին երբեք դուրս չի գալիս դրամապանակից։
5. Ստորագրությունը վերադառնում է հավելվածին։
6. Հավելվածը ստուգում է ստորագրությունը և ուղարկում գործարքը։

</FlowScene>

## Նախապայմաններ {#prerequisites}

- Գեներացված տեղային ցանց [Iroha-ի գործարկում](/hy/get-started/launch-iroha.md) էջից՝ `./localnet/client.toml`-ով և Torii-ով `http://127.0.0.1:8080` հասցեում։ Connect-ը լռելյայն միացված է (`connect.enabled`)։
- Node.js 24 և տեղում կառուցված `@iroha/iroha-js` փաթեթ՝ իր նատիվ հոսթով։ Հետևեք [JavaScript SDK-ի՝ սկզբնական կոդից կառուցման կարգավորմանը](/hy/guide/tutorials/javascript.md#build-from-source)։
- Iroha-ի սկզբնական կոդի տեղային պատճենը և Rust-ի գործիքաշարը՝ օրինակի դրամապանակը գործարկելու համար։
- `iroha` և `kagami` երկուական ֆայլերը։

## Քայլեր {#steps}

### 1. Հավելվածի գրում {#_1-write-the-application}

`NexusAppClient`-ը կառավարում է աշխատաշրջանը, գործարքը և ուղարկումը։ Սա պահպանեք որպես `wallet-transfer.mjs`՝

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

`awaitApproval`-ը ստուգում է, որ հաստատումը ստորագրած բանալին վերահսկում է հաստատված հաշիվը։ `transferWithWallet`-ը կառուցում է գործարքը, ուղարկում այն դրամապանակին, ստուգում վերադարձված ստորագրությունը, ուղարկում գործարքը և սպասում `Applied`-ին։

`chargeLimits`-ն այն առավելագույնն է, որը դրամապանակը համաձայնում է վճարել։ Սահմանաչափը ստորագրված գործարքի մաս է։ Iroha-ն գանձում է միայն իրական վճարը և մերժում է գործարքը, երբ վճարը գերազանցում է սահմանաչափը։

### 2. Աշխատաշրջանի սկիզբ {#_2-start-the-session}

Ստեղծեք հաշիվ, որը կստանա փոխանցումը՝

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

Սահմանեք փոփոխականները և գործարկեք հավելվածը՝

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

Սկրիպտը տպում է `iroha://connect` URI և սպասում։ Իրական հավելվածն այս URI-ն ցույց է տալիս որպես QR կոդ կամ որպես հղում, երբ դրամապանակը նույն սարքում է։ URI-ն պարունակում է դրամապանակի վերահաղորդման թոքենը, ուստի թույլ մի տվեք, որ այն հայտնվի վերլուծական տվյալներում, լոգերում, referrer վերնագրերում և վթարների հաշվետվություններում։ Անգործուն աշխատաշրջանի ժամկետը լրանում է հինգ րոպեից։

### 3. Հաստատում օրինակի դրամապանակով {#_3-approve-with-the-example-wallet}

Iroha-ի սկզբնական կոդը ներառում է հրամանային տողի փոքր դրամապանակ։ Այն առանց հարցնելու հաստատում է բոլոր հարցումները, ուստի օգտագործեք միայն տեղային ցանցում։

Երկրորդ տերմինալում անցեք Iroha-ի սկզբնական կոդի տեղային պատճենի գրացուցակ։ `LOCALNET`-ին տվեք ձեր գեներացված ցանցի բացարձակ ուղին, իսկ `WALLET_URI`-ին՝ տպված URI-ն՝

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

Դրամապանակն ապակոդավորում է գործարքի բովանդակությունը և դրա հեշը ստորագրում ցանցի կլիենտի հաշվով։ Այնուհետև հավելվածը տպում է գործարքի հեշը և `Applied`։ Մերժման ընթացքը տեսնելու համար սկսեք նոր աշխատաշրջան և փոխանցեք `--action reject`։ Հաջորդ գործարկումների ժամանակ բաց թողեք `kagami keys`-ը, քանի որ դրան նոր գրացուցակ է պետք։

Երկրորդ բանալին հաշվի արտաշղթայական ստորագրման բանալին է։ Դրամապանակն այն օգտագործում է `sign_raw` հարցումների համար և երբեք՝ գործարքների, ուստի հավելվածը չի կարող չմշակված տվյալների հարցումով գործարքի ստորագրություն ստանալ։ Այս օրինակն այդպիսի հարցում չի ուղարկում, բայց օրինակի դրամապանակը պահանջում է այդ փոփոխականը։

### 4. Զուգակցում դիտարկիչի էջից {#_4-pair-from-a-browser-page}

Դիտարկիչը կարող է պահել Connect աշխատաշրջանը, բայց չի կարող կառուցել ակտիվի փոխանցում. հաշիվների ID-ների ապակոդավորման համար անհրաժեշտ է նատիվ հոսթը։ Գործարքը պահեք ձեր սերվերում, իսկ էջին թույլ տվեք զուգակցվել դրամապանակի հետ՝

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

`networkId`-ն `NetworkId` է, `launchLink`-ը ձեր էջի հղման տարր է, իսկ `prepare`-ը և `submit`-ը կանչում են ձեր սեփական սերվերի երկու վերջնակետ։ `prepare`-ը բովանդակությունը վերադարձնում է որպես `Uint8Array`։ Սերվերում օգտագործեք 1-ին քայլի `client`-ը՝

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

`draft.signable.payloadBytes`-ն ուղարկեք էջին, իսկ սևագիրը պահեք սերվերում։ `finalizeAndSubmit`-ը մերժում է հաշիվը չվերահսկող բանալին և բովանդակությանը չհամապատասխանող ստորագրությունը։

Ե՛վ էջը, և՛ Torii-ն պետք է օգտագործեն HTTPS, իսկ Torii-ի `torii.cors.allowed_origins`-ում պետք է նշված լինի էջի ծագման հասցեն (origin), և `torii.cors.enabled = true`։ Սկզբնական կոդում կա նաև զուգակցման պատրաստի կոճակ և երկխոսության պատուհան՝ [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md)։

### 5. Rust-ի կադրերի տիպերի օգտագործում դրամապանակի իրականացման մեջ {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Rust-ի արձանագրային ինտերֆեյսը կարող է ստորագրությունը կնքել միայն այն բանից հետո, երբ դրամապանակն ապակոդավորել է պահանջված գործարքը, ցուցադրել դրա ճշգրիտ մտադրությունը, կիրառել քաղաքականությունը և ստորագրել հաշվի հաստատված բանալիով։ Այս օժանդակ ֆունկցիան ընդունում է այդ վավերացված ստորագրությունը. այն ստորագրություն չի հորինում՝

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

`connect_app` և `connect_wallet` օրինակները ցույց են տալիս յուրաքանչյուր կողմի կադրերի ամբողջական հաջորդականությունը։ Դրանք տպում են արձանագրության մանրամասները և օգտատիրոջը ոչինչ չեն հարցնում, ուստի օգտագործեք դրանք կադրերն ուսումնասիրելու և տեղում փորձարկելու համար, բայց երբեք՝ որպես հանրային ցանցի դրամապանակ։

## Ստուգում {#verify}

Տպված հեշով գտեք գործարքը, ապա կարդացեք ստացողի մնացորդը՝

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

Ստուգումը հաջողված է միայն այն դեպքում, երբ հավելվածն ուղարկված հեշի համար հայտնում է `Applied`, և ստացողի մնացորդը ներառում է փոխանցումը։ Միայն դրամապանակի հաստատումը կամ HTTP ընդունումը մատյանի վերջնականություն չէ։

## Խնդիրների լուծում {#troubleshooting}

- Աշխատաշրջանը ստեղծելիս `404`-ը կամ `503`-ը նշանակում է, որ այս հանգույցը Connect աշխատաշրջաններ չի վերահաղորդում։ Օգտագործեք `connect.enabled = true` կարգավորումով հանգույց. հավելվածի կամ կառավարման թոքենները ինքներդ դրամապանակին մի փոխանցեք։
- `Connect WebSocket requires wss://` նշանակում է, որ Torii-ն օգտագործում է սովորական HTTP։ `allowInsecure`-ը սահմանեք միայն տեղային ցանցի համար։
- Հաստատման մերժումն օգտատիրոջ որոշումն է։ Ընդունեք այն որպես վերջնական և հաստատման կրկնվող պատուհաններ մի բացեք։
- `approval_account_mismatch`-ը նշանակում է, որ դրամապանակի ստորագրման բանալին չի վերահսկում իր նշած հաշիվը։ Փակեք աշխատաշրջանը և ստորագրություն մի խնդրեք։
- Միջնորդավճարի սխալը, որում ասվում է, թե ստորագրված մտադրության մեջ բացակայում է գանձման սահմանաչափը կամ հաշվարկված միջնորդավճարը գերազանցում է ստորագրված առավելագույնը, նշանակում է, որ `chargeLimits`-ը չափազանց փոքր է կամ նշում է այլ ակտիվ։ Կառուցեք նոր գործարք. հին ստորագրությունը չի տարածվում նոր սահմանաչափերի վրա։
- `NexusAppError`-ը, որի `submissionState`-ը `unknown` կամ `submitted` է, կարող է վերաբերել Torii-ի արդեն ընդունած գործարքին։ Նախքան նորից սկսելը որոնեք `signedTransactionHashHex`-ը։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [SORA Nexus հավելվածի կլիենտը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [Դիտարկիչի Connect իրականացումը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [Դիտարկիչի Connect թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [Հավելվածի կադրի Rust օրինակը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [Դրամապանակի կադրի Rust օրինակը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [Հաշվի ստորագրման բանալիները ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus ծառայություններ](/hy/blockchain/sora-nexus-services.md)
- [Փոխարինելի ակտիվներ](./fungible-assets.md)
- [Գործարքների ուղարկում և ստուգում](./submit-and-verify-transactions.md)
