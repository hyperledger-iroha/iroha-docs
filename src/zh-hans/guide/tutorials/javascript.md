---
translation_locale: zh-hans
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# JavaScript 与 TypeScript {#javascript-and-typescript}

[执行转账](/zh-hans/guide/tutorials/index.md#run-the-transfer)

当前的 JavaScript SDK 是 Iroha 源码树中的 `@iroha/iroha-js` 软件包。在 Node.js 中使用它，可以读取账本状态、构建并签名交易、等待最终性、流式接收事件，以及编译 Kotodama 合约。浏览器应用程序使用其中较小的一组模块，从 Torii 读取数据并连接钱包。

## 从源码构建 {#build-from-source}

该软件包目前未在公共 npm 注册表中提供。从与目标节点相同的固定 Iroha 源代码修订版本构建它：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
cd javascript/iroha_js
npm ci --ignore-scripts
export IROHA_ROOT="$(cd ../.. && pwd -P)"
(cd "$IROHA_ROOT" && cargo fetch --locked)

CARGO_BUILD_JOBS=1 CARGO_INCREMENTAL=0 CARGO_NET_OFFLINE=true \
CARGO_TARGET_DIR="$IROHA_ROOT/target" \
IROHA_JS_CARGO_LOCKFILE_PATH="$IROHA_ROOT/Cargo.lock" \
IROHA_JS_CARGO_PATH="$(rustup which --toolchain 1.99.1 cargo)" \
RUSTC="$(rustup which --toolchain 1.99.1 rustc)" \
RUSTDOC="$(rustup which --toolchain 1.99.1 rustdoc)" \
npm run build:native

npm run build:dist
```

你需要 Node.js 24，以及通过 `rustup` 安装的 Rust 1.99.1。如果缺少以下任一变量，原生构建会停止。不要设置 `RUSTC_BOOTSTRAP` 和任何 `CARGO_PROFILE_*` 变量。

原生构建封装了 `cargo build -p iroha_js_host`，并记录 SDK 启动时使用的特定于平台的校验和。从源代码构建时，会将这个经过验证的宿主模块放入 `native/`。仅当有意提供单独构建且经过校验和验证的宿主模块时，才设置 `IROHA_JS_NATIVE_DIR`。该软件包仅支持 ESM；在 CommonJS 中，使用动态 `import()`。

通过路径将构建好的软件包添加到你的应用程序：

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## 快速入门 {#quickstart}

示例会读取[准备本地网络](/zh-hans/guide/tutorials/index.md#prepare-a-local-network)中的环境变量。

### 连接 {#connect}

```js
import {
  AccountAddress,
  LocalSigningContext,
  NetworkId,
  ToriiClient,
  buildTransferAssetInstruction,
  field,
  loadKeyPair,
  quoteAndSignTransaction,
} from "@iroha/iroha-js";

const networkId = NetworkId.parse(process.env.IROHA_NETWORK_ID);
const chainDiscriminant = 753;

const keys = loadKeyPair(Buffer.from(process.env.IROHA_PRIVATE_KEY_HEX, "hex"), {
  algorithm: "ed25519",
});
const accountId = AccountAddress.fromAccount({
  publicKey: keys.publicKey,
  algorithm: keys.algorithm,
}).toI105(chainDiscriminant);

const torii = new ToriiClient(process.env.IROHA_TORII_URL, {
  localSigningContext: new LocalSigningContext(networkId, chainDiscriminant),
  allowInsecure: true, // Only for http:// on your own machine.
});
```

`chainDiscriminant` 是网络的地址前缀：默认为 753，在 Taira 上为 369。如果端点使用 HTTPS，则省略 `allowInsecure`。没有该选项时，客户端会拒绝通过明文 HTTP 发送凭据或已签名的请求。

`generateKeyPair()` 创建新的 ML-DSA-65 密钥。要创建 Ed25519 密钥，传入 `{ algorithm: "ed25519" }`。

### 读取 {#read}

```js
const { status } = await torii.getStatusSnapshot();
console.log(status.peers, status.queue_size);

for await (const balance of torii.accountAssets(accountId).iterate({ limit: 100 })) {
  console.log(balance.asset, balance.quantity);
}

const xor = await torii.accountAssets(accountId).list({
  filter: field("asset").eq(process.env.IROHA_ASSET_DEFINITION),
  limit: 10,
});
console.log(xor.items[0]?.quantity);
```

`list` 读取一页，并返回 `items`、`nextCursor` 和 `total`。`iterate` 会自动跟随游标。数量是十进制字符串；不要将其转换为 JavaScript 数字。

`domains`、`accounts`、`assetDefinitions`、`nfts`、`rwas`、`transactions`、`subscriptions`、`contractEvents`、`assetHolders(id)`、`accountTransactions(id)` 和 `accountPermissions(id)` 的用法相同。

### 提交并确认 {#submit-and-confirm}

```js
const definition = process.env.IROHA_ASSET_DEFINITION;

const signed = await quoteAndSignTransaction(
  torii,
  {
    networkId,
    authority: accountId,
    instructions: [
      buildTransferAssetInstruction({
        sourceAssetHoldingId: `${definition}#${accountId}`,
        quantity: "1",
        destinationAccountId: process.env.IROHA_RECIPIENT,
      }),
    ],
    feePayment: { payer: "authority", chargeLimits: [] },
    privateKey: keys.privateKey,
    privateKeyAlgorithm: keys.algorithm,
  },
  { canonicalAuth: { accountId, privateKey: keys.privateKey } },
);
const hash = signed.hash.toString("hex");
console.log("Submitting", hash);

const result = await torii.submitTransactionAndWait(signed.signedTransaction, {
  timeoutMs: 60_000,
});
console.log(result.status.kind, result.status.block_height);
```

`feePayment` 表示由签名账户支付费用。空列表是草稿。`quoteAndSignTransaction` 向 Torii 请求此载荷的确切费用，将返回的限额填入载荷，然后签名。网络收取的费用绝不会超过已签名的限额。

`privateKeyAlgorithm` 默认为 Ed25519，因此需要传入你的密钥所用的算法。`canonicalAuth` 对报价请求进行签名，并且只接受 Ed25519 密钥。

`submitTransactionAndWait` 在交易变为 `Applied` 时完成。要单独轮询，先调用 `submitTransaction`，再调用 `waitForTransactionStatus(hash)`。

### 流式接收事件 {#stream-events}

::: warning
事件流只提供实时数据，不会重放过去的事件。在提交之前打开它，并在重新连接后读取交易状态。
:::

```js
const signal = AbortSignal.timeout(60_000);
const filter = field("tx_hash")
  .eq(hash)
  .and(field("tx_status").in(["Approved", "Rejected"]));

for await (const event of torii.streamEvents({ filter, signal })) {
  if (event.event === "stream_error") throw new Error("event stream ended");
  console.log(event.data.status, event.data.rejection_code);
  break;
}
```

### 处理错误 {#handle-errors}

| 错误 | 含义 |
| --- | --- |
| `ToriiHttpError` | Torii 拒绝了请求。读取 `status`、`envelopeCode`、`errorMessage` 和 `rejectCode`。 |
| `ListQueryError`、`FilterSyntaxError` | 查询无效。SDK 没有发送该查询。 |
| `TransactionStatusError` | 交易以 `Rejected` 或 `Expired` 状态结束。 |
| `TransactionTimeoutError` | 结果未知。检查 `hashHex`；不要发送新交易。 |

## 以只读方式试用 Taira {#try-taira-read-only}

在添加签名代码和 Norito 交易代码之前，使用 Node.js 24 内置的 `fetch` 探测 Taira：

```js
const root = "https://taira.sora.org";

const status = await fetch(`${root}/status`, {
  headers: { Accept: "application/json" },
}).then((res) => res.json());
console.log({
  blocks: status.blocks,
  queueSize: status.queue_size,
  peers: status.peers,
});

const domains = await fetch(`${root}/v1/domains?limit=5`).then((res) =>
  res.json(),
);
console.log(domains.items.map((domain) => domain.id));

const assets = await fetch(`${root}/v1/assets/definitions?limit=5`).then((res) =>
  res.json(),
);
for (const asset of assets.items) {
  console.log(asset.id, asset.name, asset.mintable);
}
```

将其保存为 `taira-readonly.mjs`，然后运行：

```bash
node taira-readonly.mjs
```

只有在这些只读检查正常工作后，才改用需要签名的 SDK 调用。公共 Taira 可能会暂时返回队列饱和错误或网关错误，因此在 CI 中，在线网络测试应默认不启用。

有用的子路径导入：

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## 浏览器应用程序 {#browser-applications}

对于仅在浏览器中进行的 Connect 引导，使用 `@iroha/iroha-js/connect-browser`，而不要导入以 Node 为主的 `ToriiClient` 接口。对于读取和事件流，使用 `@iroha/iroha-js/torii-browser` 中的 `ToriiBrowserClient`。

构造账户、解码原始账户数据、解析 I105，以及公钥或多签控制器的准入，都需要经过验证的原生 Rust 绑定。浏览器导出保持相同的公开名称和 TypeScript 类型，但每个账户准入入口点都会在读取输入之前抛出“原生组件不可用”错误。仅凭结构格式正确的地址不足以通过准入。对于依赖账户的交易构建、外部签名的最终处理、Connect 账户准入和部署，使用带有已验证原生宿主的 Node.js 运行时。在不涉及账户准入的情况下，浏览器传输、构件哈希计算和 Connect 引导仍然可用。

`javascript/iroha_connect_widget` 中单独的 `@iroha/connect-widget` 软件包以 Web 组件的形式添加钱包按钮：

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

它会触发 `iroha-connect-approved`（钱包账户位于 `event.detail.accountId` 中）和 `iroha-connect-disconnected`。Torii 节点必须允许你的页面来源：设置 `torii.cors.enabled = true`，并将该来源添加到 `torii.cors.allowed_origins`。完整流程参见[连接钱包](/zh-hans/cookbook/wallet-connect.md)。

## 原生托管 {#native-escrow}

JavaScript 和 TypeScript 应用程序可以通过 Kotodama 合约使用市场托管。使用 `@iroha/iroha-js/kotodama-compiler` 编译托管宿主调用。托管宿主调用示例参见[原生资产托管](/zh-hans/blockchain/escrow.md#javascript-and-typescript-kotodama)。

条件托管有直接的指令构建器：`buildOpenConditionalEscrowInstruction`、`buildAttestEscrowConditionInstruction` 和 `buildExpireConditionalEscrowInstruction`。使用 `buildCancelAssetLockInstruction` 取消资产锁定。

## 当前覆盖范围 {#current-coverage}

该 SDK 主要提供：

- Torii HTTP、服务器发送事件和 WebSocket 辅助函数
- Norito 交易构建器和指令构建器
- Kotodama 编译，包括托管宿主调用的内置函数
- 使用 ML-DSA-65（默认）、Ed25519 和其他算法进行签名和密钥生成
- 分页辅助函数和重试辅助函数
- Connect 浏览器引导辅助函数
- 私密 Kaigi 通话；参见 [Kaigi 授权](/zh-hans/guide/tutorials/kaigi.md)
- Kagemusha 钱包证据读取：加载发行、最终性和纪元记录

## 上游参考 {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
