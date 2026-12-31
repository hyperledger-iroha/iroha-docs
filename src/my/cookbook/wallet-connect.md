---
translation_locale: my
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# Wallet Connect: ပိုင်ဆိုင်မှု လွှဲပြောင်းမှုကို အတည်ပြုခြင်း {#wallet-connect-approve-an-asset-transfer}

## ရရှိမည့်ရလဒ် {#outcome}

Iroha Connect ဖြင့် အက်ပ်က ဝေါလက်၏ကီးကို မည်သည့်အခါမျှ ကိုင်ဆောင်ရန် မလိုဘဲ ဝေါလက်ထံ လက်မှတ်တောင်းနိုင်သည်။ Node.js မှ Connect ဆက်သွယ်မှုတစ်ခု ဖွင့်ပြီး ဝေါလက်ကို တွဲချိတ်ပါ။ XOR လွှဲပြောင်းမှုတစ်ခုအတွက် လက်မှတ်ထိုးပေးရန် တောင်းဆိုပြီး လက်မှတ်ထိုးထားသော ထရန်ဇက်ရှင်ကို တင်သွင်းကာ Applied အပြီးသတ်အတည်ပြုမှုကို စောင့်ပါ။ ထို့နောက် ထိုလုပ်ငန်းစဉ်ကိုပင် ဘရောက်ဇာရှိ စာမျက်နှာနှင့် ၎င်း၏ဆာဗာအကြား ခွဲဝေလုပ်ဆောင်ပါ။

အက်ပ်နှင့် ဝေါလက်သည် တစ်ဖက်မှတစ်ဖက်အထိ ကုဒ်ဝှက်ထားသော ဖရိမ်များကို Torii မှတစ်ဆင့် ဖလှယ်သည်။ Torii က ဖရိမ်များကို တစ်ဆင့်ပို့ပေးပြီး ထရန်ဇက်ရှင် သို့မဟုတ် လက်မှတ်ကို မဖတ်နိုင်ပါ။

<FlowScene name="walletConnect">

1. အက်ပ်က Torii ပေါ်တွင် ဆက်သွယ်မှုတစ်ခု ဖွင့်ပြီး လင့်ခ် သို့မဟုတ် QR ကုဒ်ကို ပြသည်။
2. ဝေါလက်က လင့်ခ်ကို ဖွင့်ပြီး ဆက်သွယ်မှုတွင် ပါဝင်သည်။
3. အက်ပ်က ထရန်ဇက်ရှင်ကို ကုဒ်ဝှက်ထားသည့် မက်ဆေ့ချ်ဖြင့် ပို့သည်။
4. ဝေါလက်က ထရန်ဇက်ရှင်ကို ပြပြီး အသုံးပြုသူက အတည်ပြုသည်။ ကီးသည် ဝေါလက်အပြင်သို့ မည်သည့်အခါမျှ မရောက်ပါ။
5. လက်မှတ်ကို အက်ပ်ထံ ပြန်ပို့သည်။
6. အက်ပ်က လက်မှတ်ကို စစ်ဆေးပြီး ထရန်ဇက်ရှင်ကို တင်သွင်းသည်။

</FlowScene>

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- [Iroha စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md) မှ ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက်။ `./localnet/client.toml` ပါရှိပြီး Torii သည် `http://127.0.0.1:8080` တွင် လည်ပတ်နေသည်။ မူလသတ်မှတ်ချက်အရ Connect ကို ဖွင့်ထားသည် (`connect.enabled`)။
- Node.js 24 နှင့် စက်တွင် တိုက်ရိုက်လည်ပတ်ပေးသည့် မော်ဂျူးပါဝင်သော စက်တွင်း၌ တည်ဆောက်ထားသည့် `@iroha/iroha-js` ပက်ကေ့ချ်။ [JavaScript SDK ကို မူရင်းကုဒ်မှ တည်ဆောက်ရန် ပြင်ဆင်နည်း](/my/guide/tutorials/javascript.md#build-from-source) အတိုင်း လုပ်ဆောင်ပါ။
- နမူနာဝေါလက်ကို လည်ပတ်ရန် ရယူထားသော Iroha မူရင်းကုဒ်မိတ္တူနှင့် Rust ကိရိယာအစုံ။
- `iroha` နှင့် `kagami` ဘိုင်နရီများ။

## အဆင့်များ {#steps}

### 1. အက်ပ်ရေးသားခြင်း {#_1-write-the-application}

`NexusAppClient` က ဆက်သွယ်မှု၊ ထရန်ဇက်ရှင်နှင့် တင်သွင်းမှုတို့ကို ကိုင်တွယ်ပေးသည်။ အောက်ပါကုဒ်ကို `wallet-transfer.mjs` အဖြစ် သိမ်းပါ။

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

`awaitApproval` က အတည်ပြုချက်ကို လက်မှတ်ထိုးသည့်ကီးဖြင့် အတည်ပြုထားသော အကောင့်ကို ထိန်းချုပ်နိုင်ကြောင်း စစ်ဆေးသည်။ `transferWithWallet` က ထရန်ဇက်ရှင်ကို တည်ဆောက်ပြီး ဝေါလက်ထံ ပို့သည်။ ပြန်ရလာသည့် လက်မှတ်ကို စစ်ဆေးပြီး ထရန်ဇက်ရှင်ကို တင်သွင်းကာ `Applied` ဖြစ်သည်အထိ စောင့်သည်။

`chargeLimits` သည် ဝေါလက်က ပေးရန် သဘောတူထားသော အများဆုံးပမာဏ ဖြစ်သည်။ ထိုကန့်သတ်ချက်သည် လက်မှတ်ထိုးထားသည့် ထရန်ဇက်ရှင်၏ အစိတ်အပိုင်းဖြစ်သည်။ Iroha က အမှန်တကယ် ကျသင့်သည့်ပမာဏကိုသာ နုတ်ယူပြီး ကန့်သတ်ချက်ထက် ကျော်လွန်လျှင် ထရန်ဇက်ရှင်ကို ငြင်းပယ်သည်။

### 2. ဆက်သွယ်မှု စတင်ခြင်း {#_2-start-the-session}

လွှဲပြောင်းမှုကို လက်ခံမည့် အကောင့်တစ်ခု ဖန်တီးပါ။

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

ကိန်းရှင်များကို သတ်မှတ်ပြီး အက်ပ်ကို စတင်ပါ။

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

စခရစ်က `iroha://connect` URI ကို ရေးထုတ်ပြီး စောင့်နေသည်။ လက်တွေ့သုံးအက်ပ်က ထို URI ကို QR ကုဒ်အဖြစ် ပြသည်။ ဝေါလက်က စက်တစ်ခုတည်းပေါ်တွင် ရှိလျှင် လင့်ခ်အဖြစ် ပြသည်။ URI တွင် ဝေါလက်၏ တစ်ဆင့်ပို့တိုကင် ပါသဖြင့် ဒေတာဆန်းစစ်မှု၊ လုပ်ဆောင်မှုမှတ်တမ်းများ၊ လင့်ခ်ညွှန်းပို့သည့် လိပ်စာများနှင့် အက်ပ်ရုတ်တရက် ရပ်သွားသည့် အစီရင်ခံစာများတွင် မပါစေပါနှင့်။ ဆက်သွယ်မှုကို ငါးမိနစ်ကြာ မသုံးလျှင် သက်တမ်းကုန်သည်။

### 3. နမူနာဝေါလက်ဖြင့် အတည်ပြုခြင်း {#_3-approve-with-the-example-wallet}

Iroha မူရင်းကုဒ်တွင် ကွန်မန်းလိုင်းမှ သုံးသည့် ဝေါလက်ငယ်တစ်ခု ပါရှိသည်။ မမေးဘဲ တောင်းဆိုချက်တိုင်းကို အတည်ပြုသဖြင့် စက်တွင်းကွန်ရက်တွင်သာ သုံးပါ။

ဒုတိယတာမီနယ်တစ်ခုတွင် ရယူထားသော Iroha မူရင်းကုဒ်မိတ္တူရှိရာသို့ သွားပါ။ `LOCALNET` ကို သင်ထုတ်လုပ်ထားသည့် ကွန်ရက်၏ ဖိုင်လမ်းကြောင်းအပြည့်အစုံ၊ `WALLET_URI` ကို ရေးထုတ်ပေးထားသည့် URI အဖြစ် သတ်မှတ်ပါ။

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

ဝေါလက်က ထရန်ဇက်ရှင်အဖြစ် ပေးပို့သည့်ဒေတာကို ကုဒ်ဖြည်ပြီး ကွန်ရက်၏ ကလိုင်းယင့်အကောင့်ဖြင့် ၎င်း၏ဟက်ရှ်ကို လက်မှတ်ထိုးသည်။ ထို့နောက် အက်ပ်က ထရန်ဇက်ရှင်ဟက်ရှ်နှင့် `Applied` ကို ရေးထုတ်သည်။ ငြင်းပယ်သည့်အခါ လုပ်ဆောင်ပုံကို ကြည့်ရန် ဆက်သွယ်မှုအသစ် စတင်ပြီး `--action reject` ထည့်ပါ။ `kagami keys` အတွက် ဖိုင်တွဲအသစ် လိုသဖြင့် နောက်တစ်ကြိမ်မှစ၍ ထိုကွန်မန်းကို ကျော်ပါ။

ဒုတိယကီးသည် အကောင့်၏ ချိန်းပြင်ပ လက်မှတ်ထိုးကီး ဖြစ်သည်။ ဝေါလက်က ယင်းကို `sign_raw` တောင်းဆိုချက်များအတွက် သုံးပြီး ထရန်ဇက်ရှင်များအတွက် မည်သည့်အခါမျှ မသုံးပါ။ ထို့ကြောင့် အက်ပ်က ဒေတာအကြမ်းကို လက်မှတ်ထိုးရန် တောင်းဆိုခြင်းဖြင့် ထရန်ဇက်ရှင်လက်မှတ် မရနိုင်ပါ။ ဤလက်တွေ့နမူနာတွင် ထိုသို့ တောင်းဆိုခြင်း မရှိသော်လည်း နမူနာဝေါလက်အတွက် ထိုကိန်းရှင် လိုအပ်သည်။

### 4. ဘရောက်ဇာစာမျက်နှာမှ တွဲချိတ်ခြင်း {#_4-pair-from-a-browser-page}

ဘရောက်ဇာက Connect ဆက်သွယ်မှုကို ထိန်းထားနိုင်သော်လည်း ပိုင်ဆိုင်မှုလွှဲပြောင်းရန် ထရန်ဇက်ရှင် မတည်ဆောက်နိုင်ပါ။ အကောင့် ID များကို ကုဒ်ဖြည်ရန် စက်တွင် တိုက်ရိုက်လည်ပတ်ပေးသည့် မော်ဂျူး လိုအပ်သည်။ ထရန်ဇက်ရှင်ကို သင့်ဆာဗာပေါ်တွင် ထားပြီး စာမျက်နှာကို ဝေါလက်နှင့် တွဲချိတ်စေပါ။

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

`networkId` သည် `NetworkId` တစ်ခုဖြစ်ပြီး `launchLink` သည် သင့်စာမျက်နှာရှိ လင့်ခ်ဒြပ်စင် ဖြစ်သည်။ `prepare` နှင့် `submit` က သင့်ကိုယ်ပိုင်ဆာဗာ၏ ဆက်သွယ်ရာလိပ်စာနှစ်ခုကို ခေါ်သုံးသည်။ `prepare` က ပေးပို့သည့်ဒေတာကို `Uint8Array` အဖြစ် ပြန်ပေးသည်။ ဆာဗာတွင် အဆင့် 1 မှ `client` ကို သုံးပါ။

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

`draft.signable.payloadBytes` ကို စာမျက်နှာသို့ ပို့ပြီး မူကြမ်းကို ဆာဗာတွင် ထားပါ။ `finalizeAndSubmit` က အကောင့်ကို မထိန်းချုပ်နိုင်သည့် ကီးနှင့် ပေးပို့သည့်ဒေတာနှင့် မကိုက်ညီသော လက်မှတ်ကို ငြင်းပယ်သည်။

စာမျက်နှာနှင့် Torii နှစ်ခုလုံး HTTPS သုံးရမည်။ Torii တွင် `torii.cors.enabled = true` ဟု သတ်မှတ်ပြီး စာမျက်နှာ၏ မူလလိပ်စာကို `torii.cors.allowed_origins` စာရင်းထဲ ထည့်ရမည်။ မူရင်းကုဒ်ဖိုင်တွဲများတွင် တွဲချိတ်ရန် ခလုတ်နှင့် ဒိုင်ယာလော့ဂ်အကွက်ကို အသင့်သုံးနိုင်သည့် [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md) လည်း ပါရှိသည်။

### 5. ဝေါလက်ရေးသားရာတွင် Rust ဖရိမ်အမျိုးအစားများ သုံးခြင်း {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

ဝေါလက်က တောင်းဆိုထားသည့် ထရန်ဇက်ရှင်ကို ကုဒ်ဖြည်ပြီး ၎င်း၏ ရည်ရွယ်ချက်အတိအကျကို ပြသကာ မူဝါဒကို ကျင့်သုံး၍ အတည်ပြုထားသော အကောင့်ကီးဖြင့် လက်မှတ်ထိုးပြီးမှသာ Rust ပရိုတိုကော၏ ကြားခံစနစ်က လက်မှတ်ကို ကုဒ်ဝှက်ပိတ်သိမ်းနိုင်သည်။ ဤအကူလုပ်ဆောင်ချက်က ထိုသို့ စစ်ဆေးပြီးသော လက်မှတ်ကို လက်ခံသည်။ လက်မှတ်ကို ကိုယ်တိုင် ဖန်တီးမပေးပါ:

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

`connect_app` နှင့် `connect_wallet` နမူနာများက တစ်ဖက်စီအတွက် ဖရိမ်အစဉ်အပြည့်အစုံကို ပြသည်။ ပရိုတိုကောအသေးစိတ်ကို ရေးထုတ်ပြီး အသုံးပြုသူထံ ခွင့်မတောင်းသဖြင့် ဖရိမ်များလေ့လာရန်နှင့် စက်တွင်း၌ စမ်းသပ်ရန် သုံးပါ။ အများသုံးကွန်ရက်အတွက် ဝေါလက်အဖြစ် မည်သည့်အခါမျှ မသုံးပါနှင့်။

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

ရေးထုတ်ပေးသည့် ဟက်ရှ်ဖြင့် ထရန်ဇက်ရှင်ကို ရှာပြီး လက်ခံသူ၏ လက်ကျန်ကို ဖတ်ပါ။

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

တင်သွင်းထားသော ဟက်ရှ်အတွက် အက်ပ်က `Applied` ဟု ပြပြီး လက်ခံသူ၏ လက်ကျန်တွင် လွှဲပြောင်းသည့်ပမာဏ ပါဝင်မှသာ စစ်ဆေးအတည်ပြုမှု အောင်မြင်သည်။ ဝေါလက်က အတည်ပြုရုံ သို့မဟုတ် HTTP က လက်ခံရုံဖြင့် လယ်ဂျာပေါ်တွင် အပြီးသတ်အတည်ပြုမှု မရသေးပါ။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- ဆက်သွယ်မှု ဖန်တီးချိန်တွင် `404` သို့မဟုတ် `503` ရလျှင် ဤနုဒ်က Connect ဆက်သွယ်မှုများကို တစ်ဆင့်မပို့ပေးပါ။ `connect.enabled = true` သတ်မှတ်ထားသော နုဒ်ကို သုံးပါ။ အက်ပ်သုံး သို့မဟုတ် စီမံခန့်ခွဲရေးသုံး တိုကင်များကို ဝေါလက်ထံ ကိုယ်တိုင် မပို့ပါနှင့်။
- `Connect WebSocket requires wss://` ဆိုလျှင် Torii က ရိုးရိုး HTTP ကို သုံးနေသည်။ စက်တွင်းကွန်ရက်အတွက်သာ `allowInsecure` ကို သတ်မှတ်ပါ။
- အတည်ပြုရန် ငြင်းပယ်ခြင်းသည် အသုံးပြုသူ၏ ဆုံးဖြတ်ချက်ဖြစ်သည်။ နောက်ဆုံးဆုံးဖြတ်ချက်အဖြစ် လက်ခံပြီး အတည်ပြုရန် ထပ်ခါတလဲလဲ မမေးပါနှင့်။
- `approval_account_mismatch` ဆိုလျှင် ဝေါလက်၏ လက်မှတ်ထိုးကီးက ၎င်းဖော်ပြထားသည့် အကောင့်ကို မထိန်းချုပ်နိုင်ပါ။ ဆက်သွယ်မှုကို ပိတ်ပြီး လက်မှတ် မတောင်းပါနှင့်။
- လက်မှတ်ထိုးထားသည့် ရည်ရွယ်ချက်တွင် ကောက်ခံနိုင်သည့် ကန့်သတ်ပမာဏ မပါကြောင်း သို့မဟုတ် တွက်ချက်ရရှိသည့် ဝန်ဆောင်ခက လက်မှတ်ထိုးထားသည့် အများဆုံးပမာဏထက် ကျော်လွန်ကြောင်း အမှားပြလျှင် `chargeLimits` တန်ဖိုး နည်းလွန်းသည် သို့မဟုတ် အခြားပိုင်ဆိုင်မှုကို ညွှန်းထားသည်။ လက်မှတ်ဟောင်းက ကန့်သတ်ချက်အသစ်များအတွက် အကျုံးမဝင်သဖြင့် ထရန်ဇက်ရှင်အသစ် တည်ဆောက်ပါ။
- `submissionState` ကို `unknown` သို့မဟုတ် `submitted` ဟု သတ်မှတ်ထားသည့် `NexusAppError` သည် Torii က လက်ခံပြီးသော ထရန်ဇက်ရှင်တစ်ခုနှင့် သက်ဆိုင်နိုင်သည်။ အစမှ ပြန်မစမီ `signedTransactionHashHex` ဖြင့် ရှာပါ။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ SORA Nexus အက်ပ်ကလိုင်းယင့်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ဘရောက်ဇာသုံး Connect ကုဒ်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ ဘရောက်ဇာသုံး Connect စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Rust အက်ပ်ဖရိမ် နမူနာ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ Rust ဝေါလက်ဖရိမ် နမူနာ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [သတ်မှတ်ထားသော ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ အကောင့်လက်မှတ်ထိုးကီးများ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus ဝန်ဆောင်မှုများ](/my/blockchain/sora-nexus-services.md)
- [အချင်းချင်း အစားထိုးလဲလှယ်နိုင်သော ပိုင်ဆိုင်မှုများ](./fungible-assets.md)
- [ထရန်ဇက်ရှင်များ တင်သွင်းခြင်းနှင့် စစ်ဆေးအတည်ပြုခြင်း](./submit-and-verify-transactions.md)
