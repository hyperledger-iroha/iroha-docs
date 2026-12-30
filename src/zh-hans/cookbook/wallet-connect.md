---
translation_locale: zh-hans
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Wallet Connect：批准资产转移 {#wallet-connect-approve-an-asset-transfer}

## 结果 {#outcome}

Iroha Connect 让应用程序可以向钱包请求签名，而始终不持有钱包的密钥。从 Node.js 打开一个 Connect 会话，与钱包配对，请求它对一笔 XOR 转移签名，提交已签名的交易，并等待 Applied 最终状态。然后将同一流程拆分到浏览器页面及其服务器上。

应用和钱包通过 Torii 交换端到端加密的帧。Torii 中继这些帧，无法读取交易或签名。

<FlowScene name="walletConnect">

1. 应用在 Torii 上打开会话，并显示链接或 QR 码。
2. 钱包打开链接并加入会话。
3. 应用在加密消息中发送交易。
4. 钱包显示交易，由用户批准。密钥绝不会离开钱包。
5. 签名传回应用。
6. 应用检查签名并提交交易。

</FlowScene>

## 前提条件 {#prerequisites}

- 按照[启动 Iroha](/zh-hans/get-started/launch-iroha.md) 生成的本地网络，包含 `./localnet/client.toml`，且 Torii 位于 `http://127.0.0.1:8080`。Connect 默认启用（`connect.enabled`）。
- Node.js 24，以及在本地构建并带有原生宿主的 `@iroha/iroha-js` 软件包。按照 [JavaScript SDK 源代码构建设置](/zh-hans/guide/tutorials/javascript.md#build-from-source)操作。
- Iroha 源码检出目录和 Rust 工具链，用于运行示例钱包。
- `iroha` 和 `kagami` 二进制文件。

## 步骤 {#steps}

### 1. 编写应用程序 {#_1-write-the-application}

`NexusAppClient` 处理会话、交易和提交。将以下内容保存为 `wallet-transfer.mjs`：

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

`awaitApproval` 检查对批准签名的密钥是否控制已批准的账户。`transferWithWallet` 构建交易，将其发送到钱包，验证返回的签名，提交交易，并等待其变为 `Applied`。

`chargeLimits` 是钱包同意支付的最高金额。该限额是已签名交易的一部分。Iroha 只扣除实际费用；如果费用高于限额，则拒绝该交易。

### 2. 启动会话 {#_2-start-the-session}

创建一个接收转移的账户：

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

设置变量并启动应用程序：

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

脚本会输出一个 `iroha://connect` URI 并等待。实际的应用程序将此 URI 显示为 QR 码；如果钱包位于同一设备上，则显示为链接。该 URI 携带钱包的中继令牌，因此不要让它出现在分析数据、日志、引荐来源信息和崩溃报告中。空闲会话会在五分钟后过期。

### 3. 使用示例钱包批准 {#_3-approve-with-the-example-wallet}

Iroha 源代码包含一个小型命令行钱包。它不经询问就批准每个请求，因此只能在本地网络上使用。

在第二个终端中，进入 Iroha 源码检出目录。将 `LOCALNET` 设为所生成网络的绝对路径，并将 `WALLET_URI` 设为输出的 URI：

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

钱包解码交易载荷，并使用该网络的客户端账户对其哈希值签名。随后，应用程序输出交易哈希和 `Applied`。要查看拒绝流程，启动新会话并传入 `--action reject`。以后再次运行时，跳过 `kagami keys`，因为它需要一个新目录。

第二个密钥是该账户的链下签名密钥。钱包只将其用于 `sign_raw` 请求，绝不用于交易，因此应用程序无法通过原始请求获得交易签名。本示例不发送原始请求，但示例钱包要求设置该变量。

### 4. 从浏览器页面配对 {#_4-pair-from-a-browser-page}

浏览器可以保持 Connect 会话，但无法构建资产转移，因为解码账户 ID 需要原生宿主。将交易保留在你的服务器上，由页面与钱包配对：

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

`networkId` 是一个 `NetworkId`，`launchLink` 是页面中的锚元素，`prepare` 和 `submit` 调用你自己的服务器上的两个端点。`prepare` 以 `Uint8Array` 形式返回载荷。在服务器上，使用第 1 步中的 `client`：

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

将 `draft.signable.payloadBytes` 发送到页面，并将草稿保留在服务器上。如果密钥不控制该账户，或签名与载荷不匹配，`finalizeAndSubmit` 会拒绝。

页面和 Torii 都必须使用 HTTPS，并且 Torii 必须在 `torii.cors.allowed_origins` 中列出页面的来源，同时设置 `torii.cors.enabled = true`。源码树还提供了现成的配对按钮和对话框 [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md)。

### 5. 在钱包实现中使用 Rust 帧类型 {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

只有当钱包已解码所请求的交易、显示其确切意图、应用策略，并使用已批准的账户密钥签名之后，Rust 协议接口才能封装签名。此辅助函数接受该经过验证的签名，它不会伪造签名：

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

`connect_app` 和 `connect_wallet` 示例展示了每一方的完整帧序列。它们会输出协议细节，并且不会询问用户，因此应将其用于研究帧和本地测试，绝不要将其用作公共网络的钱包。

## 验证 {#verify}

使用输出的哈希值查找交易，然后读取目标账户的余额：

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

只有当应用程序针对所提交的哈希值报告 `Applied`，并且目标账户余额包含该转移时，验证才算成功。仅有钱包批准或 HTTP 接受，并不代表账本最终性。

## 故障排除 {#troubleshooting}

- 创建会话时返回 `404` 或 `503`，表示此节点不中继 Connect 会话。使用设置了 `connect.enabled = true` 的节点；不要自行将应用令牌或管理令牌传给钱包。
- `Connect WebSocket requires wss://` 表示 Torii 使用明文 HTTP。仅对本地网络设置 `allowInsecure`。
- 批准请求被拒绝是用户的决定。将其视为最终结果，不要反复打开批准提示。
- `approval_account_mismatch` 表示钱包的签名密钥不控制其指明的账户。关闭会话，不要请求签名。
- 如果费用错误指出已签名的意图缺少收费限额，或计算出的费用超过已签名的最大值，表示 `chargeLimits` 过小或指定了另一种资产。构建新的交易；旧签名不涵盖新的限额。
- 如果 `NexusAppError` 的 `submissionState` 为 `unknown` 或 `submitted`，则可能对应一笔 Torii 已接受的交易。在重新开始之前，查找 `signedTransactionHashHex`。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的 SORA Nexus 应用客户端](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [固定提交版本中的浏览器 Connect 实现](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [固定提交版本中的浏览器 Connect 测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [固定提交版本中的 Rust 应用帧示例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [固定提交版本中的 Rust 钱包帧示例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [固定提交版本中的账户签名密钥](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus 服务](/zh-hans/blockchain/sora-nexus-services.md)
- [同质化资产](./fungible-assets.md)
- [提交并验证交易](./submit-and-verify-transactions.md)
