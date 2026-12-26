---
translation_locale: zh-hant
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# JavaScript 與 TypeScript {#javascript-and-typescript}

[執行轉帳](/zh-hant/guide/tutorials/index.md#run-the-transfer)

目前的 JavaScript SDK 是 Iroha 原始碼樹中的 `@iroha/iroha-js` 套件。您可以在 Node.js 中用它讀取帳本狀態、建構與簽署交易、等待最終性、串流事件，以及編譯 Kotodama 合約。瀏覽器應用程式則使用其中較小的一組模組，從 Torii 讀取資料並連接錢包。

## 從原始碼建置 {#build-from-source}

此套件目前無法從公開的 npm 登錄庫取得。請使用與目標節點相同的固定 Iroha 原始碼修訂版建置：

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

您需要 Node.js 24，以及透過 `rustup` 安裝的 Rust 1.99.1。如果缺少下列任何一個變數，原生建置就會停止。不要設定 `RUSTC_BOOTSTRAP` 與任何 `CARGO_PROFILE_*` 變數。

原生建置會封裝 `cargo build -p iroha_js_host`，並記錄 SDK 啟動時使用的平台專屬總和檢查碼。原始碼建置會將通過驗證的主機模組放在 `native/` 中。只有在刻意提供另外建置且已通過總和檢查碼驗證的主機模組時，才設定 `IROHA_JS_NATIVE_DIR`。此套件僅支援 ESM；從 CommonJS 使用時，請使用動態 `import()`。

以路徑將建置完成的套件加入您的應用程式：

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## 快速入門 {#quickstart}

這些範例會讀取[準備本機網路](/zh-hant/guide/tutorials/index.md#prepare-a-local-network)中的環境變數。

### 連線 {#connect}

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

`chainDiscriminant` 是網路的位址前綴：預設為 753，在 Taira 上為 369。端點使用 HTTPS 時，應省略 `allowInsecure`。若沒有設定該選項，用戶端會拒絕透過純 HTTP 傳送認證資訊或已簽署的請求。

`generateKeyPair()` 會建立新的 ML-DSA-65 金鑰。若要建立 Ed25519 金鑰，請傳入 `{ algorithm: "ed25519" }`。

### 讀取 {#read}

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

`list` 會讀取一頁，並回傳 `items`、`nextCursor` 與 `total`。`iterate` 則會為您依循游標繼續讀取。數量是十進位字串；不要將其轉換為 JavaScript 數字。

`domains`、`accounts`、`assetDefinitions`、`nfts`、`rwas`、`transactions`、`subscriptions`、`contractEvents`、`assetHolders(id)`、`accountTransactions(id)` 與 `accountPermissions(id)` 的運作方式相同。

### 送出與確認 {#submit-and-confirm}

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

`feePayment` 表示由簽署帳戶支付費用。空的清單是草稿。`quoteAndSignTransaction` 會向 Torii 查詢此酬載的確切費用，將回傳的限額放入酬載，然後簽署。網路收取的費用絕不會超過已簽署的限額。

`privateKeyAlgorithm` 預設為 Ed25519，因此應傳入您的金鑰所用的演算法。`canonicalAuth` 會簽署報價請求，且僅接受 Ed25519 金鑰。

`submitTransactionAndWait` 會在交易成為 `Applied` 時完成解析。若要分開輪詢，請先呼叫 `submitTransaction`，再呼叫 `waitForTransactionStatus(hash)`。

### 串流事件 {#stream-events}

::: warning
此串流僅提供即時資料，不會重放過去的事件。應在送出之前開啟串流，並在重新連線後讀取交易狀態。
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

### 處理錯誤 {#handle-errors}

| 錯誤 | 意義 |
| --- | --- |
| `ToriiHttpError` | Torii 拒絕了請求。讀取 `status`、`envelopeCode`、`errorMessage` 與 `rejectCode`。 |
| `ListQueryError`、`FilterSyntaxError` | 查詢無效。SDK 並未傳送該查詢。 |
| `TransactionStatusError` | 交易以 `Rejected` 或 `Expired` 結束。 |
| `TransactionTimeoutError` | 結果未知。檢查 `hashHex`；不要傳送新的交易。 |

## 以唯讀方式試用 Taira {#try-taira-read-only}

在加入簽署與 Norito 交易程式碼之前，先使用 Node.js 24 內建的 `fetch` 探測 Taira：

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

將它儲存為 `taira-readonly.mjs`，然後執行：

```bash
node taira-readonly.mjs
```

只有在這些唯讀檢查成功之後，才繼續使用需要簽署的 SDK 呼叫。公開的 Taira 可能會暫時回傳佇列飽和或閘道錯誤，因此在 CI 中，實際網路測試應只在明確啟用時執行。

實用的子路徑匯入：

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## 瀏覽器應用程式 {#browser-applications}

若只在瀏覽器中執行 Connect 啟動程序，請使用 `@iroha/iroha-js/connect-browser`，而不要匯入以 Node 為主的 `ToriiClient` 介面。讀取與事件串流則使用 `@iroha/iroha-js/torii-browser` 中的 `ToriiBrowserClient`。

建構帳戶、解碼原始帳戶、剖析 I105，以及公鑰或多重簽章控制者的准入，都需要經驗證的原生 Rust 繫結。瀏覽器匯出保留相同的公開名稱與 TypeScript 型別，但每個帳戶准入進入點在讀取輸入之前，都會擲回表示原生模組無法使用的錯誤。位址僅在結構上格式正確，並不足以通過准入。若要建構依賴帳戶的交易、完成外部簽署、進行 Connect 帳戶准入以及部署，請使用具備經驗證原生主機模組的 Node.js 執行階段。瀏覽器傳輸、構件雜湊計算與 Connect 啟動程序，在不涉及帳戶准入時仍可使用。

另一個獨立的 `@iroha/connect-widget` 套件位於 `javascript/iroha_connect_widget`，可將錢包按鈕以 Web 元件的形式加入頁面：

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

它會觸發 `iroha-connect-approved`（錢包帳戶位於 `event.detail.accountId`）與 `iroha-connect-disconnected`。Torii 節點必須允許您頁面的來源：設定 `torii.cors.enabled = true`，並將該來源加入 `torii.cors.allowed_origins`。完整流程請參閱[連接錢包](/zh-hant/cookbook/wallet-connect.md)。

## 原生託管 {#native-escrow}

JavaScript 與 TypeScript 應用程式可以透過 Kotodama 合約使用市集託管。使用 `@iroha/iroha-js/kotodama-compiler` 編譯託管主機呼叫。託管主機呼叫的範例請參閱[原生資產託管](/zh-hant/blockchain/escrow.md#javascript-and-typescript-kotodama)。

條件式託管有可直接使用的指令建構器：`buildOpenConditionalEscrowInstruction`、`buildAttestEscrowConditionInstruction` 與 `buildExpireConditionalEscrowInstruction`。使用 `buildCancelAssetLockInstruction` 取消資產鎖定。

## 目前涵蓋範圍 {#current-coverage}

此 SDK 著重於：

- Torii HTTP、伺服器傳送事件與 WebSocket 輔助工具
- Norito 交易與指令建構器
- Kotodama 編譯，包括託管主機呼叫的內建函式
- 使用 ML-DSA-65（預設）、Ed25519 與其他演算法進行簽署及產生金鑰
- 分頁與重試輔助函式
- Connect 瀏覽器啟動輔助函式
- 私密的 Kaigi 通話；請參閱 [Kaigi 授權](/zh-hant/guide/tutorials/kaigi.md)
- 讀取 Kagemusha 錢包佐證資料：載入發行、最終性與紀元記錄

## 上游參考資料 {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
