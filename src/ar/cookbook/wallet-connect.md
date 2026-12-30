---
translation_locale: ar
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect: الموافقة على نقل أصل {#wallet-connect-approve-an-asset-transfer}

## النتيجة {#outcome}

يتيح Iroha Connect لتطبيق أن يطلب توقيعًا من محفظة من دون أن يحمل مفتاحها أبدًا. افتح جلسة Connect من Node.js، واربط محفظة، واطلب منها توقيع عملية نقل XOR واحدة، وأرسل المعاملة الموقّعة، وانتظر نهائية Applied. ثم وزّع التسلسل نفسه بين صفحة متصفح وخادمها.

يتبادل التطبيق والمحفظة عبر Torii إطارات مشفّرة من طرف إلى طرف. ويرحّل Torii الإطارات ولا يستطيع قراءة المعاملة أو التوقيع.

<FlowScene name="walletConnect">

1. يفتح التطبيق جلسة على Torii ويعرض رابطًا أو رمز QR.
2. تفتح المحفظة الرابط وتنضم إلى الجلسة.
3. يرسل التطبيق المعاملة في رسالة مشفّرة.
4. تعرض المحفظة المعاملة، ويوافق عليها المستخدم. ولا يغادر المفتاح المحفظة أبدًا.
5. ينتقل التوقيع عائدًا إلى التطبيق.
6. يتحقق التطبيق من التوقيع ويرسل المعاملة.

</FlowScene>

## المتطلبات المسبقة {#prerequisites}

- شبكة محلية مولّدة من [تشغيل Iroha](/ar/get-started/launch-iroha.md)، مع `./localnet/client.toml` وTorii على `http://127.0.0.1:8080`. وConnect مفعّل افتراضيًا (`connect.enabled`).
- Node.js 24 وحزمة `@iroha/iroha-js` مبنية محليًا مع مضيفها الأصلي. اتبع [إعداد بناء JavaScript SDK من المصدر](/ar/guide/tutorials/javascript.md#build-from-source).
- النسخة المحلية من مستودع Iroha وسلسلة أدوات Rust، لتشغيل محفظة المثال.
- الملفان التنفيذيان `iroha` و`kagami`.

## الخطوات {#steps}

### 1. كتابة التطبيق {#_1-write-the-application}

يتولى `NexusAppClient` الجلسة والمعاملة والإرسال. احفظ هذا باسم `wallet-transfer.mjs`:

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

تتحقق `awaitApproval` من أن المفتاح الذي وقّع الموافقة يتحكم في الحساب الموافَق عليه. وتبني `transferWithWallet` المعاملة، وترسلها إلى المحفظة، وتتحقق من التوقيع المعاد، وترسلها إلى الشبكة، وتنتظر `Applied`.

`chargeLimits` هو أقصى ما توافق المحفظة على دفعه. والحد جزء من المعاملة الموقّعة. ولا يخصم Iroha إلا الرسوم الفعلية، ويرفض المعاملة عندما تكون الرسوم أعلى من الحد.

### 2. بدء الجلسة {#_2-start-the-session}

أنشئ حسابًا يتلقى عملية النقل:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

اضبط المتغيرات وابدأ التطبيق:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

يطبع النص البرمجي عنوان URI يبدأ بـ `iroha://connect` وينتظر. ويعرض التطبيق الحقيقي عنوان URI هذا رمز QR، أو رابطًا عندما تكون المحفظة على الجهاز نفسه. ويحمل عنوان URI رمز الترحيل الخاص بالمحفظة، لذا أبقِه خارج أدوات التحليل وسجلات التشغيل وعناوين الإحالة وتقارير الأعطال. وتنتهي صلاحية الجلسة الخاملة بعد خمس دقائق.

### 3. الموافقة باستخدام محفظة المثال {#_3-approve-with-the-example-wallet}

يتضمن مصدر Iroha محفظة صغيرة لسطر الأوامر. وهي توافق على كل طلب من دون سؤال، لذا لا تستخدمها إلا على شبكة محلية.

في طرفية ثانية، انتقل إلى النسخة المحلية من مستودع Iroha. واضبط `LOCALNET` على المسار المطلق لشبكتك المولّدة و`WALLET_URI` على عنوان URI المطبوع:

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

تفك المحفظة ترميز حمولة المعاملة وتوقّع قيمة تجزئتها بحساب عميل الشبكة. ثم يطبع التطبيق قيمة تجزئة المعاملة و`Applied`. ولرؤية مسار الرفض، ابدأ جلسة جديدة ومرّر `--action reject`. وتخطَّ `kagami keys` في مرات التشغيل اللاحقة لأنه يحتاج إلى مجلد جديد.

المفتاح الثاني هو مفتاح التوقيع خارج السلسلة للحساب. وتستخدمه المحفظة لطلبات `sign_raw` ولا تستخدمه أبدًا للمعاملات، لذا لا يستطيع التطبيق الحصول على توقيع معاملة عبر طلب خام. ولا ترسل هذه الوصفة أي طلب خام، لكن محفظة المثال تتطلب المتغير.

### 4. الربط من صفحة متصفح {#_4-pair-from-a-browser-page}

يستطيع المتصفح أن يحمل جلسة Connect، لكنه لا يستطيع بناء عملية نقل أصل: ففك ترميز معرّفات الحسابات يحتاج إلى المضيف الأصلي. أبقِ المعاملة على خادمك ودع الصفحة ترتبط بالمحفظة:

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

`networkId` من النوع `NetworkId`، و`launchLink` عنصر رابط في صفحتك، ويستدعي `prepare` و`submit` نقطتي نهاية على خادمك. وتعيد `prepare` الحمولة من النوع `Uint8Array`. وعلى الخادم، استخدم `client` من الخطوة 1:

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

أرسل `draft.signable.payloadBytes` إلى الصفحة وأبقِ المسودة على الخادم. وترفض `finalizeAndSubmit` المفتاح الذي لا يتحكم في الحساب والتوقيع الذي لا يطابق الحمولة.

يجب أن تستخدم الصفحة وTorii كلاهما HTTPS، ويجب أن يسرد Torii منشأ الصفحة (origin) في `torii.cors.allowed_origins` مع `torii.cors.enabled = true`. وتتضمن شجرة المصدر أيضًا زر ربط ومربع حوار جاهزين، [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. استخدام أنواع إطارات Rust في تنفيذ محفظة {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

لا تستطيع واجهة بروتوكول Rust ختم توقيع إلا بعد أن تفك المحفظة ترميز المعاملة المطلوبة، وتعرض قصدها الدقيق، وتطبّق السياسة، وتوقّع بمفتاح الحساب الموافَق عليه. وتقبل هذه الدالة المساعدة ذلك التوقيع المتحقق منه؛ ولا تختلق توقيعًا:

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

يعرض المثالان `connect_app` و`connect_wallet` تسلسل الإطارات الكامل لكل طرف. وهما يطبعان تفاصيل البروتوكول ولا يسألان المستخدم، لذا استخدمهما لدراسة الإطارات وللاختبار محليًا، ولا تستخدمهما أبدًا محفظةً لشبكة عامة.

## التحقق {#verify}

ابحث عن المعاملة بقيمة التجزئة المطبوعة، ثم اقرأ رصيد الوجهة:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

لا ينجح التحقق إلا عندما يبلّغ التطبيق عن `Applied` لقيمة التجزئة المرسلة ويتضمن رصيد الوجهة المبلغ المنقول. ولا تمثّل موافقة المحفظة أو قبول HTTP وحدهما نهائية دفتر الأستاذ.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يعني `404` أو `503` عند إنشاء الجلسة أن هذه العقدة لا ترحّل جلسات Connect. استخدم عقدة فيها `connect.enabled = true`؛ ولا تنقل رموز التطبيق أو الإدارة إلى المحفظة بنفسك.
- يعني `Connect WebSocket requires wss://` أن Torii يستخدم HTTP غير المشفّر. ولا تضبط `allowInsecure` إلا لشبكة محلية.
- رفض الموافقة قرار المستخدم. تعامل معه بوصفه نهائيًا بدلًا من فتح طلبات موافقة متكررة.
- يعني `approval_account_mismatch` أن مفتاح التوقيع لدى المحفظة لا يتحكم في الحساب الذي سمّته. أغلق الجلسة ولا تطلب توقيعًا.
- يعني خطأ الرسوم الذي يفيد بأن القصد الموقّع يفتقر إلى حد للرسوم، أو بأن الرسوم المحسوبة تتجاوز الحد الأقصى الموقّع، أن `chargeLimits` صغير جدًا أو يسمّي أصلًا آخر. ابنِ معاملة جديدة؛ فالتوقيع القديم لا يشمل الحدود الجديدة.
- قد يخص `NexusAppError` الذي تكون فيه قيمة `submissionState` هي `unknown` أو `submitted` معاملةً سبق أن قبلها Torii. ابحث عن `signedTransactionHashHex` قبل أن تبدأ من جديد.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [عميل تطبيقات SORA Nexus عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [تنفيذ Connect في المتصفح عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [اختبارات Connect في المتصفح عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [مثال Rust لإطارات التطبيق عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [مثال Rust لإطارات المحفظة عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [مفاتيح توقيع الحسابات عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [خدمات SORA Nexus](/ar/blockchain/sora-nexus-services.md)
- [الأصول القابلة للاستبدال](./fungible-assets.md)
- [إرسال المعاملات والتحقق منها](./submit-and-verify-transactions.md)
