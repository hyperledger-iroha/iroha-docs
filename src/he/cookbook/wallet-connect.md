---
translation_locale: he
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# Wallet Connect: אישור העברת נכס {#wallet-connect-approve-an-asset-transfer}

## תוצאה {#outcome}

Iroha Connect מאפשר ליישום לבקש חתימה מארנק בלי להחזיק אף פעם במפתח של הארנק. פתחו הפעלת Connect מ-Node.js, צמדו ארנק, בקשו ממנו לחתום על העברת XOR אחת, שלחו את העסקה החתומה והמתינו לסופיות במצב Applied. אחר כך חלקו את אותו תהליך בין דף בדפדפן לבין השרת שלו.

היישום והארנק מחליפים דרך Torii מסגרות מוצפנות מקצה לקצה. Torii מעביר את המסגרות ואינו יכול לקרוא את העסקה או את החתימה.

<FlowScene name="walletConnect">

1. היישום פותח הפעלה ב-Torii ומציג קישור או קוד QR.
2. הארנק פותח את הקישור ומצטרף להפעלה.
3. היישום שולח את העסקה בהודעה מוצפנת.
4. הארנק מציג את העסקה, והמשתמש מאשר אותה. המפתח לעולם אינו יוצא מן הארנק.
5. החתימה חוזרת אל היישום.
6. היישום בודק את החתימה ושולח את העסקה.

</FlowScene>

## דרישות מוקדמות {#prerequisites}

- רשת מקומית שנוצרה לפי [הפעלת Iroha](/he/get-started/launch-iroha.md), עם `./localnet/client.toml` ועם Torii בכתובת `http://127.0.0.1:8080`. Connect מופעל כברירת מחדל (`connect.enabled`).
- Node.js 24 וחבילת `@iroha/iroha-js` שנבנתה באופן מקומי עם מודול ה-native שלה. פעלו לפי [בניית ה-SDK של JavaScript מקוד המקור](/he/guide/tutorials/javascript.md#build-from-source).
- עותק קוד המקור של Iroha וערכת כלים של Rust, כדי להריץ את הארנק לדוגמה.
- הקבצים הבינאריים `iroha` ו-`kagami`.

## שלבים {#steps}

### 1. כתיבת היישום {#_1-write-the-application}

`NexusAppClient` מטפל בהפעלה, בעסקה ובשליחה. שמרו את הקוד הזה בשם `wallet-transfer.mjs`:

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

`awaitApproval` בודקת שהמפתח שחתם על האישור שולט בחשבון שאושר. `transferWithWallet` בונה את העסקה, שולחת אותה לארנק, מאמתת את החתימה שהוחזרה, שולחת לרשת וממתינה ל-`Applied`.

`chargeLimits` הוא הסכום המרבי שהארנק מסכים לשלם. המגבלה היא חלק מן העסקה החתומה. Iroha גובה רק את החיוב בפועל, ודוחה את העסקה כשהחיוב גבוה מן המגבלה.

### 2. פתיחת ההפעלה {#_2-start-the-session}

צרו חשבון שיקבל את ההעברה:

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

הגדירו את המשתנים והפעילו את היישום:

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

הסקריפט מדפיס כתובת URI מסוג `iroha://connect` וממתין. יישום אמיתי מציג את ה-URI הזה כקוד QR, או כקישור כשהארנק נמצא באותו מכשיר. ה-URI נושא את אסימון הממסר של הארנק, ולכן אל תכניסו אותו לכלי ניתוח, ליומנים, לכתובות מפנות או לדוחות קריסה. תוקף הפעלה לא פעילה פג אחרי חמש דקות.

### 3. אישור באמצעות הארנק לדוגמה {#_3-approve-with-the-example-wallet}

קוד המקור של Iroha כולל ארנק קטן לשורת הפקודה. הוא מאשר כל בקשה בלי לשאול, ולכן השתמשו בו רק ברשת מקומית.

במסוף שני, עברו לעותק קוד המקור של Iroha. הגדירו את `LOCALNET` לנתיב המוחלט של הרשת שיצרתם ואת `WALLET_URI` ל-URI שהודפס:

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

הארנק מפענח את מטען העסקה וחותם על הגיבוב שלו עם חשבון הלקוח של הרשת. לאחר מכן היישום מדפיס את גיבוב העסקה ואת `Applied`. כדי לראות את מסלול הסירוב, פתחו הפעלה חדשה והעבירו `--action reject`. בהרצות הבאות דלגו על `kagami keys`, מפני שהיא דורשת תיקייה חדשה.

המפתח השני הוא מפתח החתימה של החשבון מחוץ לשרשרת. ארנק משתמש בו לבקשות `sign_raw` ולעולם לא לעסקאות, ולכן יישום אינו יכול להשיג חתימה על עסקה דרך בקשה גולמית. המתכון הזה אינו שולח בקשה גולמית, אבל הארנק לדוגמה דורש את המשתנה.

### 4. צימוד מדף בדפדפן {#_4-pair-from-a-browser-page}

דפדפן יכול להחזיק את הפעלת Connect, אבל אינו יכול לבנות העברת נכס: הפענוח של מזהי החשבון זקוק למודול ה-native. השאירו את העסקה בשרת שלכם ותנו לדף לבצע את הצימוד עם הארנק:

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

`networkId` הוא `NetworkId`, `launchLink` הוא רכיב עוגן בדף שלכם, ו-`prepare` ו-`submit` קוראות לשתי נקודות קצה בשרת שלכם. `prepare` מחזירה את המטען בתור `Uint8Array`. בשרת, השתמשו ב-`client` משלב 1:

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

שלחו את `draft.signable.payloadBytes` לדף ושמרו את הטיוטה בשרת. `finalizeAndSubmit` דוחה מפתח שאינו שולט בחשבון וחתימה שאינה תואמת למטען.

גם הדף וגם Torii חייבים להשתמש ב-HTTPS, ו-Torii חייב לכלול את המקור (origin) של הדף ב-`torii.cors.allowed_origins` עם `torii.cors.enabled = true`. בעץ המקור יש גם כפתור ותיבת דו-שיח מוכנים לצימוד, [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md).

### 5. שימוש בטיפוסי המסגרות של Rust במימוש ארנק {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

ממשק הפרוטוקול של Rust יכול לאטום חתימה רק אחרי שהארנק פענח את העסקה המבוקשת, הציג את הכוונה המדויקת שלה, החיל את המדיניות וחתם במפתח החשבון שאושר. פונקציית העזר הזאת מקבלת את החתימה המאומתת הזאת; היא אינה ממציאה חתימה:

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

הדוגמאות `connect_app` ו-`connect_wallet` מראות את רצף המסגרות המלא לכל צד. הן מדפיסות פרטי פרוטוקול ואינן שואלות את המשתמש, ולכן השתמשו בהן כדי ללמוד את המסגרות ולבדוק באופן מקומי, ולעולם לא כארנק לרשת ציבורית.

## אימות {#verify}

חפשו את העסקה לפי הגיבוב שהודפס, ואז קראו את יתרת היעד:

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

האימות מצליח רק כשהיישום מדווח `Applied` עבור הגיבוב שנשלח ויתרת היעד כוללת את ההעברה. אישור של הארנק או קבלה של בקשת HTTP לבדם אינם סופיות בספר החשבונות.

## פתרון בעיות {#troubleshooting}

- `404` או `503` בזמן יצירת ההפעלה פירושם שהצומת הזה אינו מעביר הפעלות Connect. השתמשו בצומת עם `connect.enabled = true`; אל תעבירו בעצמכם אל הארנק אסימוני יישום או ניהול.
- `Connect WebSocket requires wss://` פירושו ש-Torii משתמש ב-HTTP גלוי. הגדירו את `allowInsecure` רק לרשת מקומית.
- אישור שנדחה הוא החלטה של המשתמש. קבלו אותה כסופית, ואל תפתחו שוב ושוב בקשות אישור.
- `approval_account_mismatch` פירושו שמפתח החתימה של הארנק אינו שולט בחשבון שהארנק נקב בו. סגרו את ההפעלה ואל תבקשו חתימה.
- שגיאת עמלה שאומרת שבכוונה החתומה חסרה מגבלת חיוב, או שהעמלה המחושבת חורגת מן המקסימום החתום, פירושה ש-`chargeLimits` קטן מדי או נוקב בנכס אחר. בנו עסקה חדשה; החתימה הישנה אינה מכסה את המגבלות החדשות.
- `NexusAppError` שבו `submissionState` הוא `unknown` או `submitted` יכול להיות שייך לעסקה ש-Torii כבר קיבל. חפשו את `signedTransactionHashHex` לפני שאתם מתחילים מחדש.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [לקוח היישומים של SORA Nexus בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [מימוש Connect לדפדפן בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [בדיקות Connect לדפדפן בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [דוגמת מסגרת היישום ב-Rust בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [דוגמת מסגרת הארנק ב-Rust בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [מפתחות החתימה של חשבון בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [שירותי SORA Nexus](/he/blockchain/sora-nexus-services.md)
- [נכסים חליפיים](./fungible-assets.md)
- [שליחת עסקאות ואימותן](./submit-and-verify-transactions.md)
