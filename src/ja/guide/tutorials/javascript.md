---
translation_locale: ja
translation_source: /guide/tutorials/javascript.md
translation_source_hash: 5db2763fa72888d4835bbd40be0ba80b02788b8090298af3b1ea9cfb791883e6
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# JavaScript と TypeScript {#javascript-and-typescript}

[送金を実行する](/ja/guide/tutorials/index.md#run-the-transfer)

現在の JavaScript SDK は、Iroha ソースツリーにある `@iroha/iroha-js` パッケージです。Node.js から、台帳の状態の読み取り、トランザクションの構築と署名、ファイナリティの待機、イベントのストリーミング、Kotodama コントラクトのコンパイルに使用できます。ブラウザーアプリケーションでは、その一部のモジュールを使って Torii から読み取り、ウォレットを接続します。

## ソースからビルドする {#build-from-source}

このパッケージは、現在、公開 npm レジストリからは入手できません。接続先のノードと同じ、固定された Iroha のソースリビジョンからビルドしてください：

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

Node.js 24 と、`rustup` でインストールした Rust 1.99.1 が必要です。次の変数のいずれかが欠けていると、ネイティブビルドは停止します。`RUSTC_BOOTSTRAP` と、すべての `CARGO_PROFILE_*` 変数は設定しないでください。

ネイティブビルドは `cargo build -p iroha_js_host` をラップし、SDK の起動時に使用されるプラットフォーム固有のチェックサムを記録します。ソースからビルドすると、検証済みのホストが `native/` に配置されます。`IROHA_JS_NATIVE_DIR` は、別途ビルドしてチェックサムを検証したホストを意図的に指定する場合にのみ設定してください。このパッケージは ESM 専用です。CommonJS からは、動的な `import()` を使用してください。

ビルドしたパッケージを、パスを指定してアプリケーションに追加します：

```bash
npm install /path/to/iroha/javascript/iroha_js
```

## クイックスタート {#quickstart}

これらの例は、[ローカルネットワークを準備する](/ja/guide/tutorials/index.md#prepare-a-local-network)で設定した環境変数を読み取ります。

### 接続する {#connect}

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

`chainDiscriminant` はネットワークのアドレスプレフィックスで、既定では 753、Taira では 369 です。エンドポイントが HTTPS を使用する場合は `allowInsecure` を省略してください。これを指定しないと、クライアントは暗号化されていない HTTP での認証情報や署名済みリクエストの送信を拒否します。

`generateKeyPair()` は新しい ML-DSA-65 の鍵を作成します。Ed25519 の鍵を作成するには `{ algorithm: "ed25519" }` を渡します。

### 読み取り {#read}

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

`list` は 1 ページを読み取り、`items`、`nextCursor`、`total` を返します。`iterate` はカーソルを自動的にたどります。数量は 10 進数の文字列です。JavaScript の数値に変換しないでください。

`domains`、`accounts`、`assetDefinitions`、`nfts`、`rwas`、`transactions`、`subscriptions`、`contractEvents`、`assetHolders(id)`、`accountTransactions(id)`、`accountPermissions(id)` も同じように動作します。

### 送信と確認 {#submit-and-confirm}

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

`feePayment` は、署名アカウントが手数料を支払うことを示します。空のリストは下書きです。`quoteAndSignTransaction` は、このペイロードの正確な手数料を Torii に問い合わせ、返された上限をペイロードに設定してから署名します。ネットワークが、署名された上限を超えて請求することはありません。

`privateKeyAlgorithm` の既定値は Ed25519 なので、使用する鍵のアルゴリズムを渡してください。`canonicalAuth` は見積もりリクエストに署名するもので、Ed25519 の鍵だけを受け付けます。

`submitTransactionAndWait` は、トランザクションが `Applied` になると解決します。別途ポーリングする場合は、`submitTransaction` を呼び出してから `waitForTransactionStatus(hash)` を呼び出してください。

### イベントをストリーミングする {#stream-events}

::: warning
ストリームはライブ配信のみで、過去のイベントはリプレイされません。送信する前にストリームを開き、再接続後はトランザクションのステータスを読み取ってください。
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

### エラーを処理する {#handle-errors}

| エラー | 意味 |
| --- | --- |
| `ToriiHttpError` | Torii がリクエストを拒否しました。`status`、`envelopeCode`、`errorMessage`、`rejectCode` を確認してください。 |
| `ListQueryError`, `FilterSyntaxError` | クエリが無効です。SDK は送信していません。 |
| `TransactionStatusError` | トランザクションが `Rejected` または `Expired` で終了しました。 |
| `TransactionTimeoutError` | 結果は不明です。`hashHex` を確認し、新しいトランザクションを送信しないでください。 |

## Taira を読み取り専用で試す {#try-taira-read-only}

署名と Norito トランザクションのコードを追加する前に、Node.js 24 に組み込まれている `fetch` を使って Taira を調べます：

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

`taira-readonly.mjs` として保存し、実行します：

```bash
node taira-readonly.mjs
```

これらの読み取り専用の確認が成功してから、署名付きの SDK 呼び出しに進んでください。公開されている Taira は、一時的にキューの飽和やゲートウェイのエラーを返すことがあります。そのため、稼働中のネットワークを使うテストは、CI では明示的に有効にした場合にのみ実行されるようにしてください。

便利なサブパスインポート：

```js
import { ToriiClient } from "@iroha/iroha-js/torii";
import { noritoEncodeInstruction } from "@iroha/iroha-js/norito";
import { generateKeyPair } from "@iroha/iroha-js/crypto";
```

## ブラウザーアプリケーション {#browser-applications}

ブラウザーのみで Connect のブートストラップを行う場合は、Node を前提とする `ToriiClient` のインターフェースをインポートせず、`@iroha/iroha-js/connect-browser` を使用してください。読み取りとイベントストリームには、`@iroha/iroha-js/torii-browser` の `ToriiBrowserClient` を使用します。

アカウントの構築、生のアカウントデータのデコード、I105 の解析、および公開鍵コントローラーまたはマルチシグコントローラーの受け入れには、検証済みのネイティブ Rust バインディングが必要です。ブラウザー向けエクスポートは同じ公開名と TypeScript 型を維持しますが、アカウントの受け入れを行うすべてのエントリーポイントは、入力を読み取る前に、ネイティブ機能が利用できないことを示すエラーをスローします。構造が正しい形式のアドレスであっても、それだけでは受け入れられません。アカウントに依存するトランザクションの構築、外部署名の確定処理、Connect のアカウント受け入れ、デプロイには、検証済みのネイティブホストを備えた Node.js ランタイムを使用してください。ブラウザーでのトランスポート、アーティファクトのハッシュ化、Connect のブートストラップは、アカウントの受け入れを伴わない範囲で引き続き利用できます。

`javascript/iroha_connect_widget` にある別パッケージ `@iroha/connect-widget` は、ウォレットボタンを Web コンポーネントとして追加します：

```html
<iroha-connect
  torii-url="https://torii.example"
  network-id="<network-id>"
  app-name="Demo shop"
></iroha-connect>
```

このコンポーネントは、ウォレットのアカウントを `event.detail.accountId` に含む `iroha-connect-approved` と、`iroha-connect-disconnected` を発行します。Torii ノードでは、ページのオリジンを許可する必要があります。`torii.cors.enabled = true` を設定し、`torii.cors.allowed_origins` にオリジンを追加してください。全体の流れは[ウォレットを接続する](/ja/cookbook/wallet-connect.md)を参照してください。

## ネイティブエスクロー {#native-escrow}

JavaScript と TypeScript のアプリケーションは、Kotodama コントラクトを通じてマーケットプレイスのエスクローを使用できます。エスクローのホスト呼び出しは `@iroha/iroha-js/kotodama-compiler` でコンパイルします。エスクローのホスト呼び出しの例は、[ネイティブ資産エスクロー](/ja/blockchain/escrow.md#javascript-and-typescript-kotodama)を参照してください。

条件付きエスクローには、命令を直接構築するビルダー `buildOpenConditionalEscrowInstruction`、`buildAttestEscrowConditionInstruction`、`buildExpireConditionalEscrowInstruction` があります。資産ロックをキャンセルするには `buildCancelAssetLockInstruction` を使用します。

## 現在の対応範囲 {#current-coverage}

この SDK は、主に次の機能を提供します：

- Torii の HTTP、サーバー送信イベント、WebSocket 用のヘルパー
- Norito のトランザクションビルダーと命令ビルダー
- エスクローのホスト呼び出し組み込み関数を含む Kotodama のコンパイル
- ML-DSA-65（既定）、Ed25519、その他のアルゴリズムによる署名と鍵生成
- ページネーションと再試行のヘルパー
- ブラウザーでの Connect のブートストラップ用ヘルパー
- プライベートな Kaigi 通話。[Kaigi の認可](/ja/guide/tutorials/kaigi.md)を参照してください。
- Kagemusha ウォレットの証拠の読み取り：発行、ファイナリティ、エポックの記録を読み込む

## 上流リポジトリの参照先 {#upstream-references}

- `javascript/iroha_js/README.md`
- `javascript/iroha_js/recipes`
- `javascript/iroha_js/package.json`
