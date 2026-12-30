---
translation_locale: zh-hant
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 錢包連線（Wallet Connect）：核准資產移轉 {#wallet-connect-approve-an-asset-transfer}

## 成果 {#outcome}

Iroha Connect 讓應用程式可以要求錢包提供簽章，而完全不必持有錢包的金鑰。您將從 Node.js 開啟 Connect 工作階段、配對錢包、要求錢包簽署一筆 XOR 移轉、送出已簽署的交易，並等待達到 Applied 的最終性。接著，將同一流程分拆到瀏覽器頁面與其伺服器。

應用程式與錢包透過 Torii 交換端對端加密的訊框。Torii 會中繼這些訊框，但無法讀取交易或簽章。

<FlowScene name="walletConnect">

1. 應用程式在 Torii 上開啟工作階段，並顯示連結或 QR 碼。
2. 錢包開啟連結並加入工作階段。
3. 應用程式以加密訊息傳送交易。
4. 錢包顯示交易，由使用者核准。金鑰絕不會離開錢包。
5. 簽章傳回應用程式。
6. 應用程式檢查簽章並送出交易。

</FlowScene>

## 先決條件 {#prerequisites}

- [啟動 Iroha](/zh-hant/get-started/launch-iroha.md) 中產生的本機網路，包含 `./localnet/client.toml`，且 Torii 位於 `http://127.0.0.1:8080`。Connect 預設為啟用（`connect.enabled`）。
- Node.js 24，以及在本機建置且包含原生主機模組的 `@iroha/iroha-js` 套件。請依照 [JavaScript SDK 原始碼建置設定](/zh-hant/guide/tutorials/javascript.md#build-from-source)操作。
- Iroha 原始碼簽出目錄與 Rust 工具鏈，用於執行範例錢包。
- `iroha` 與 `kagami` 二進位檔。

## 步驟 {#steps}

### 1. 撰寫應用程式 {#_1-write-the-application}

`NexusAppClient` 負責處理工作階段、交易與送出作業。將下列內容儲存為 `wallet-transfer.mjs`：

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

`awaitApproval` 會檢查簽署核准的金鑰是否控制所核准的帳戶。`transferWithWallet` 會建構交易、將其傳送至錢包、驗證回傳的簽章、送出，並等待 `Applied`。

`chargeLimits` 是錢包同意支付的上限。該限額是已簽署交易的一部分。Iroha 只會扣除實際費用，並在費用高於限額時拒絕交易。

### 2. 啟動工作階段 {#_2-start-the-session}

建立用來接收移轉的帳戶：

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

設定變數並啟動應用程式：

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

指令碼會印出 `iroha://connect` URI 並等待。實際的應用程式會將此 URI 顯示為 QR 碼；若錢包位於同一部裝置，則顯示為連結。該 URI 帶有錢包的中繼權杖，因此不得讓其出現在分析資料、日誌、參照來源與當機報告中。閒置的工作階段會在五分鐘後到期。

### 3. 使用範例錢包核准 {#_3-approve-with-the-example-wallet}

Iroha 原始碼包含一個小型的命令列錢包。它會核准所有請求而不詢問，因此只能在本機網路上使用。

在第二個終端機中，前往 Iroha 原始碼簽出目錄。將 `LOCALNET` 設為所產生網路的絕對路徑，並將 `WALLET_URI` 設為印出的 URI：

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

錢包會解碼交易酬載，並以該網路的用戶端帳戶簽署其雜湊。應用程式隨後會印出交易雜湊與 `Applied`。若要查看拒絕的流程，請啟動新的工作階段並傳入 `--action reject`。之後再次執行時應略過 `kagami keys`，因為它需要新的目錄。

第二把金鑰是帳戶的鏈下簽署金鑰。錢包會將其用於 `sign_raw` 請求，絕不會用於交易，因此應用程式無法透過原始請求取得交易簽章。此範例不會傳送原始請求，但範例錢包需要該變數。

### 4. 從瀏覽器頁面配對 {#_4-pair-from-a-browser-page}

瀏覽器可以維持 Connect 工作階段，但無法建構資產移轉：解碼帳戶 ID 需要原生主機模組。應將交易保留在您的伺服器上，並讓頁面與錢包配對：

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

`networkId` 是 `NetworkId`，`launchLink` 是您頁面中的錨點元素，而 `prepare` 與 `submit` 會呼叫您自己伺服器的兩個端點。`prepare` 會以 `Uint8Array` 回傳酬載。在伺服器上，請使用步驟 1 中的 `client`：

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

將 `draft.signable.payloadBytes` 傳送至頁面，並將草稿保留在伺服器上。如果金鑰不控制該帳戶，或簽章與酬載不符，`finalizeAndSubmit` 會予以拒絕。

頁面與 Torii 都必須使用 HTTPS，而且 Torii 必須在 `torii.cors.allowed_origins` 中列出該頁面的來源，並設定 `torii.cors.enabled = true`。原始碼樹也提供現成的配對按鈕與對話方塊 [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md)。

### 5. 在錢包實作中使用 Rust 訊框型別 {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

只有在錢包解碼所請求的交易、顯示其確切意圖、套用政策，並以經核准的帳戶金鑰簽署之後，Rust 協定介面才能密封簽章。此輔助函式接受該份通過驗證的簽章，而不會憑空產生簽章：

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

`connect_app` 與 `connect_wallet` 範例示範雙方各自的完整訊框順序。它們會印出協定細節，且不會詢問使用者，因此只能用來研究訊框與進行本機測試，絕不可作為公開網路的錢包。

## 驗證 {#verify}

以印出的雜湊查詢交易，然後讀取目的帳戶的餘額：

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

只有當應用程式針對所送出的雜湊回報 `Applied`，且目的帳戶餘額包含該筆移轉時，驗證才算成功。單憑錢包核准或 HTTP 已接受，並不代表達到帳本最終性。

## 疑難排解 {#troubleshooting}

- 建立工作階段時出現 `404` 或 `503`，表示此節點不會中繼 Connect 工作階段。請使用 `connect.enabled = true` 的節點；不要自行將應用程式權杖或管理權杖帶到錢包。
- `Connect WebSocket requires wss://` 表示 Torii 使用純 HTTP。只有在本機網路上才能設定 `allowInsecure`。
- 核准遭拒絕是使用者的決定。應將其視為最終結果，而不要重複開啟核准提示。
- `approval_account_mismatch` 表示錢包的簽署金鑰並不控制其所指明的帳戶。關閉工作階段，且不要要求簽章。
- 如果費用錯誤指出已簽署的意圖缺少收費限額，或計算出的費用超過已簽署的上限，表示 `chargeLimits` 過小或指定了另一種資產。請建構新的交易；舊簽章不涵蓋新的限額。
- 如果 `NexusAppError` 的 `submissionState` 設為 `unknown` 或 `submitted`，對應的交易可能已獲 Torii 接受。重新開始之前，先查詢 `signedTransactionHashHex`。

## 來源與相關文件 {#source-and-related-docs}

- [固定提交中的 SORA Nexus 應用程式用戶端](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [固定提交中的瀏覽器 Connect 實作](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [固定提交中的瀏覽器 Connect 測試](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [固定提交中的 Rust 應用程式訊框範例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [固定提交中的 Rust 錢包訊框範例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [固定提交中的帳戶簽署金鑰](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus 服務](/zh-hant/blockchain/sora-nexus-services.md)
- [同質化資產](./fungible-assets.md)
- [送出並驗證交易](./submit-and-verify-transactions.md)
