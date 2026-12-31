---
translation_locale: ur
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Wallet Connect: اثاثے کی منتقلی منظور کریں {#wallet-connect-approve-an-asset-transfer}

## نتیجہ {#outcome}

Iroha Connect ایپلیکیشن کو والیٹ سے دستخط مانگنے دیتا ہے، بغیر اس کے کہ والیٹ کی کلید کبھی ایپلیکیشن کے پاس آئے۔ Node.js سے Connect سیشن کھولیں، والیٹ جوڑیں، اس سے XOR کی ایک منتقلی پر دستخط کروائیں، دستخط شدہ ٹرانزیکشن جمع کرائیں، اور Applied حتمیت کا انتظار کریں۔ پھر یہی عمل براؤزر کے صفحے اور اس کے سرور کے درمیان تقسیم کریں۔

ایپ اور والیٹ Torii کے ذریعے اینڈ ٹو اینڈ انکرپٹ شدہ فریمز کا تبادلہ کرتے ہیں۔ Torii فریمز آگے پہنچاتا ہے اور نہ ٹرانزیکشن پڑھ سکتا ہے نہ دستخط۔

<FlowScene name="walletConnect">

1. ایپ Torii پر سیشن کھولتی ہے اور لنک یا QR کوڈ دکھاتی ہے۔
2. والیٹ لنک کھولتا ہے اور سیشن میں شامل ہو جاتا ہے۔
3. ایپ ٹرانزیکشن کو انکرپٹ شدہ پیغام میں بھیجتی ہے۔
4. والیٹ ٹرانزیکشن دکھاتا ہے، اور صارف اسے منظور کرتا ہے۔ کلید کبھی والیٹ سے باہر نہیں جاتی۔
5. دستخط ایپ کو واپس پہنچتا ہے۔
6. ایپ دستخط جانچتی ہے اور ٹرانزیکشن جمع کراتی ہے۔

</FlowScene>

## پیشگی ضروریات {#prerequisites}

- [Iroha شروع کریں](/ur/get-started/launch-iroha.md) سے تیار کردہ مقامی نیٹ ورک، `./localnet/client.toml` اور `http://127.0.0.1:8080` پر Torii کے ساتھ۔ Connect ڈیفالٹ طور پر فعال ہوتا ہے (`connect.enabled`)۔
- Node.js 24 اور مقامی طور پر بلڈ کیا گیا `@iroha/iroha-js` پیکج، اس کے نیٹو ہوسٹ سمیت۔ [JavaScript SDK کو سورس سے بلڈ کرنے کا سیٹ اپ](/ur/guide/tutorials/javascript.md#build-from-source) مکمل کریں۔
- مثالی والیٹ چلانے کے لیے Iroha سورس چیک آؤٹ اور Rust ٹول چین۔
- `iroha` اور `kagami` بائنریز۔

## مراحل {#steps}

### 1. ایپلیکیشن لکھیں {#_1-write-the-application}

`NexusAppClient` سیشن، ٹرانزیکشن اور جمع کرانے کا عمل سنبھالتا ہے۔ اسے `wallet-transfer.mjs` کے نام سے محفوظ کریں:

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

`awaitApproval` جانچتا ہے کہ منظوری پر دستخط کرنے والی کلید منظور شدہ اکاؤنٹ کو کنٹرول کرتی ہے۔ `transferWithWallet` ٹرانزیکشن بناتا ہے، اسے والیٹ کو بھیجتا ہے، واپس آنے والے دستخط کی تصدیق کرتا ہے، جمع کراتا ہے، اور `Applied` کا انتظار کرتا ہے۔

`chargeLimits` وہ زیادہ سے زیادہ رقم ہے جو والیٹ ادا کرنے پر راضی ہوتا ہے۔ یہ حد دستخط شدہ ٹرانزیکشن کا حصہ ہے۔ Iroha صرف اصل فیس کاٹتا ہے، اور فیس حد سے زیادہ ہو تو ٹرانزیکشن رد کر دیتا ہے۔

### 2. سیشن شروع کریں {#_2-start-the-session}

ایک اکاؤنٹ بنائیں جو منتقلی وصول کرے گا:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

متغیرات سیٹ کریں اور ایپلیکیشن شروع کریں:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

اسکرپٹ `iroha://connect` URI دکھاتا ہے اور انتظار کرتا ہے۔ حقیقی ایپلیکیشن یہ URI بطور QR کوڈ دکھاتی ہے، یا والیٹ اسی ڈیوائس پر ہو تو بطور لنک۔ اس URI میں والیٹ کا ریلے ٹوکن ہوتا ہے، اس لیے اسے اینالیٹکس، لاگز، ریفررز اور کریش رپورٹس سے دور رکھیں۔ غیر فعال سیشن کی میعاد پانچ منٹ بعد ختم ہو جاتی ہے۔

### 3. مثالی والیٹ سے منظور کریں {#_3-approve-with-the-example-wallet}

Iroha سورس میں کمانڈ لائن کا ایک چھوٹا والیٹ شامل ہے۔ یہ پوچھے بغیر ہر درخواست منظور کر دیتا ہے، اس لیے اسے صرف مقامی نیٹ ورک پر استعمال کریں۔

دوسرے ٹرمینل میں Iroha سورس چیک آؤٹ میں جائیں۔ `LOCALNET` کو اپنے تیار کردہ نیٹ ورک کے مطلق پاتھ پر اور `WALLET_URI` کو دکھائے گئے URI پر سیٹ کریں:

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

والیٹ ٹرانزیکشن کا پے لوڈ ڈیکوڈ کرتا ہے اور اس کے ہیش پر نیٹ ورک کے کلائنٹ اکاؤنٹ سے دستخط کرتا ہے۔ پھر ایپلیکیشن ٹرانزیکشن کا ہیش اور `Applied` دکھاتی ہے۔ انکار کی صورت دیکھنے کے لیے نیا سیشن شروع کریں اور `--action reject` دیں۔ بعد میں چلاتے وقت `kagami keys` چھوڑ دیں، کیونکہ اسے نئی ڈائریکٹری درکار ہوتی ہے۔

دوسری کلید اکاؤنٹ کی آف چین دستخطی کلید ہے۔ والیٹ اسے `sign_raw` درخواستوں کے لیے استعمال کرتا ہے اور ٹرانزیکشنز کے لیے کبھی نہیں، اس لیے ایپلیکیشن خام درخواست کے ذریعے ٹرانزیکشن کا دستخط حاصل نہیں کر سکتی۔ یہ عملی مثال کوئی خام درخواست نہیں بھیجتی، مگر مثالی والیٹ کو یہ متغیر درکار ہے۔

### 4. براؤزر کے صفحے سے جوڑیں {#_4-pair-from-a-browser-page}

براؤزر Connect سیشن رکھ سکتا ہے، مگر اثاثے کی منتقلی نہیں بنا سکتا: اکاؤنٹ آئی ڈیز ڈیکوڈ کرنے کے لیے نیٹو ہوسٹ درکار ہے۔ ٹرانزیکشن کو اپنے سرور پر رکھیں اور صفحے کو والیٹ سے جڑنے دیں:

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

`networkId` ایک `NetworkId` ہے، `launchLink` آپ کے صفحے کا ایک اینکر ایلیمنٹ ہے، اور `prepare` اور `submit` آپ کے اپنے سرور کے دو اینڈ پوائنٹس کو کال کرتے ہیں۔ `prepare` پے لوڈ کو `Uint8Array` کی شکل میں واپس کرتا ہے۔ سرور پر مرحلہ 1 والا `client` استعمال کریں:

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

`draft.signable.payloadBytes` صفحے کو بھیجیں اور مسودہ سرور پر رکھیں۔ `finalizeAndSubmit` ایسی کلید رد کر دیتا ہے جو اکاؤنٹ کو کنٹرول نہ کرتی ہو، اور ایسا دستخط بھی جو پے لوڈ سے مطابقت نہ رکھتا ہو۔

صفحے اور Torii دونوں کو HTTPS استعمال کرنا چاہیے، اور Torii میں صفحے کا اوریجن `torii.cors.allowed_origins` میں درج ہونا چاہیے، `torii.cors.enabled = true` کے ساتھ۔ سورس ٹری میں جوڑنے کا تیار بٹن اور ڈائیلاگ بھی موجود ہے: [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md)۔

### 5. والیٹ کی امپلیمنٹیشن میں Rust فریم ٹائپس استعمال کریں {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Rust کا پروٹوکول انٹرفیس دستخط کو صرف تب سربمہر کر سکتا ہے جب والیٹ درخواست کردہ ٹرانزیکشن کو ڈیکوڈ کر چکا ہو، اس کا عین مقصد دکھا چکا ہو، پالیسی لاگو کر چکا ہو، اور منظور شدہ اکاؤنٹ کی کلید سے دستخط کر چکا ہو۔ یہ معاون فنکشن وہی جانچا ہوا دستخط قبول کرتا ہے؛ یہ خود کوئی دستخط نہیں گھڑتا:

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

`connect_app` اور `connect_wallet` کی مثالیں ہر فریق کے لیے فریمز کی مکمل ترتیب دکھاتی ہیں۔ یہ پروٹوکول کی تفصیلات دکھاتی ہیں اور صارف سے نہیں پوچھتیں، اس لیے انہیں فریمز کے مطالعے اور مقامی ٹیسٹس کے لیے استعمال کریں، عوامی نیٹ ورک کے والیٹ کے طور پر کبھی نہیں۔

## تصدیق کریں {#verify}

دکھائے گئے ہیش سے ٹرانزیکشن تلاش کریں، پھر منزل کا بیلنس پڑھیں:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

تصدیق صرف اس وقت کامیاب ہوتی ہے جب ایپلیکیشن جمع کرائے گئے ہیش کے لیے `Applied` بتائے اور منزل کے بیلنس میں منتقلی شامل ہو۔ صرف والیٹ کی منظوری یا HTTP سے قبولیت لیجر کی حتمیت نہیں۔

## مسائل کا حل {#troubleshooting}

- سیشن بناتے وقت `404` یا `503` کا مطلب ہے کہ یہ نوڈ Connect سیشنز ریلے نہیں کرتا۔ `connect.enabled = true` والا نوڈ استعمال کریں؛ ایپ یا انتظامی ٹوکنز خود والیٹ تک نہ پہنچائیں۔
- `Connect WebSocket requires wss://` کا مطلب ہے کہ Torii سادہ HTTP استعمال کرتا ہے۔ `allowInsecure` صرف مقامی نیٹ ورک کے لیے سیٹ کریں۔
- منظوری سے انکار صارف کا فیصلہ ہے۔ منظوری کی درخواست بار بار دکھانے کے بجائے اسے حتمی سمجھیں۔
- `approval_account_mismatch` کا مطلب ہے کہ والیٹ کی دستخطی کلید اس اکاؤنٹ کو کنٹرول نہیں کرتی جس کا اس نے نام دیا۔ سیشن بند کریں اور دستخط نہ مانگیں۔
- فیس کی ایسی خرابی جو بتائے کہ دستخط شدہ انٹینٹ میں فیس کی حد موجود نہیں، یا حساب کی گئی فیس دستخط شدہ زیادہ سے زیادہ حد سے بڑھ گئی ہے، ظاہر کرتی ہے کہ `chargeLimits` بہت کم ہے یا اس میں کسی اور اثاثے کا نام ہے۔ نئی ٹرانزیکشن بنائیں؛ پرانا دستخط نئی حدود کا احاطہ نہیں کرتا۔
- جس `NexusAppError` میں `submissionState` کی قدر `unknown` یا `submitted` ہو، اس کا تعلق ایسی ٹرانزیکشن سے ہو سکتا ہے جسے Torii پہلے ہی قبول کر چکا ہے۔ نئے سرے سے شروع کرنے سے پہلے `signedTransactionHashHex` تلاش کریں۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر SORA Nexus ایپ کلائنٹ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [پن شدہ کمٹ پر براؤزر میں Connect کی امپلیمنٹیشن](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [پن شدہ کمٹ پر براؤزر میں Connect کے ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [پن شدہ کمٹ پر Rust میں ایپ فریم کی مثال](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [پن شدہ کمٹ پر Rust میں والیٹ فریم کی مثال](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [پن شدہ کمٹ پر اکاؤنٹ کی دستخطی کلیدیں](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus کی سروسز](/ur/blockchain/sora-nexus-services.md)
- [فنجیبل اثاثے](./fungible-assets.md)
- [ٹرانزیکشنز جمع کرائیں اور ان کی تصدیق کریں](./submit-and-verify-transactions.md)
