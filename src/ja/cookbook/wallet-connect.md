---
translation_locale: ja
translation_source: /cookbook/wallet-connect.md
translation_source_hash: ea74d9d033c8653711570016dfea030084ea872fe6db24f210128e3b32101ce7
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Wallet Connect：資産の移転を承認する {#wallet-connect-approve-an-asset-transfer}

## 達成できること {#outcome}

Iroha Connect を使うと、アプリケーションはウォレットの鍵を一切保持せずに、ウォレットに署名を求めることができます。Node.js から Connect セッションを開き、ウォレットをペアリングし、1 件の XOR 移転への署名を求め、署名済みトランザクションを送信して、Applied になりファイナリティに達するまで待ちます。その後、同じ流れをブラウザーのページとそのサーバーに分割します。

アプリとウォレットは、Torii を介してエンドツーエンドで暗号化されたフレームを交換します。Torii はフレームを中継するだけで、トランザクションも署名も読み取れません。

<FlowScene name="walletConnect">

1. アプリが Torii でセッションを開き、リンクまたは QR コードを表示します。
2. ウォレットがリンクを開き、セッションに参加します。
3. アプリが、暗号化されたメッセージでトランザクションを送信します。
4. ウォレットがトランザクションを表示し、ユーザーが承認します。鍵がウォレットの外に出ることはありません。
5. 署名がアプリに返されます。
6. アプリが署名を検査し、トランザクションを送信します。

</FlowScene>

## 前提条件 {#prerequisites}

- [Iroha の起動](/ja/get-started/launch-iroha.md)で生成したローカルネットワークとその `./localnet/client.toml`、および `http://127.0.0.1:8080` で動作する Torii。Connect は既定で有効です（`connect.enabled`）。
- Node.js 24 と、ネイティブホストを含めてローカルでビルドした `@iroha/iroha-js` パッケージ。[JavaScript SDK をソースからビルドするためのセットアップ](/ja/guide/tutorials/javascript.md#build-from-source)に従ってください。
- サンプルウォレットを実行するための、Iroha ソースのチェックアウトと Rust ツールチェーン。
- `iroha` と `kagami` のバイナリ。

## 手順 {#steps}

### 1. アプリケーションを作成する {#_1-write-the-application}

`NexusAppClient` は、セッション、トランザクション、送信を処理します。次の内容を `wallet-transfer.mjs` として保存します：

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

`awaitApproval` は、承認に署名した鍵が、承認されたアカウントを制御していることを検査します。`transferWithWallet` は、トランザクションを構築してウォレットに送り、返された署名を検証し、送信して、`Applied` になるまで待ちます。

`chargeLimits` は、ウォレットが支払うことに同意する最大額です。この上限は署名済みトランザクションの一部です。Iroha は実際の請求額だけを引き落とし、請求額が上限を超える場合はトランザクションを拒否します。

### 2. セッションを開始する {#_2-start-the-session}

移転を受け取るアカウントを作成します：

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./localnet/wallet-accounts --names alice
```

変数を設定し、アプリケーションを起動します：

```bash
ALICE_KEY="$(awk -F'"' '/^public_key/ {print $2}' ./localnet/wallet-accounts/alice.toml)"
export DESTINATION_ACCOUNT="$(iroha tools address convert --network-prefix 753 "$ALICE_KEY")"
export NETWORK_ID="$(cat ./localnet/genesis.expected_hash)"

node wallet-transfer.mjs
```

スクリプトは `iroha://connect` URI を出力して待機します。実際のアプリケーションでは、この URI を QR コードとして表示するか、ウォレットが同じデバイスにある場合はリンクとして表示します。URI にはウォレットのリレートークンが含まれるため、分析データ、ログ、リファラー、クラッシュレポートに残らないようにしてください。アイドル状態のセッションは 5 分後に期限切れになります。

### 3. サンプルウォレットで承認する {#_3-approve-with-the-example-wallet}

Iroha のソースには、小さなコマンドラインウォレットが含まれています。確認なしですべてのリクエストを承認するため、ローカルネットワークでのみ使用してください。

2 つ目のターミナルで、Iroha ソースのチェックアウトに移動します。`LOCALNET` には生成したネットワークの絶対パスを、`WALLET_URI` には出力された URI を設定します：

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

ウォレットは、トランザクションのペイロードをデコードし、そのハッシュにネットワークのクライアントアカウントで署名します。その後、アプリケーションがトランザクションハッシュと `Applied` を出力します。拒否された場合の動作を確認するには、新しいセッションを開始し、`--action reject` を渡してください。`kagami keys` は新しいディレクトリを必要とするため、2 回目以降の実行では省略します。

2 つ目の鍵は、アカウントのオフチェーン署名鍵です。ウォレットはこの鍵を `sign_raw` リクエストに使用し、トランザクションには決して使用しません。そのため、アプリケーションが生データへの署名リクエストを通じてトランザクションの署名を取得することはできません。このレシピではこのリクエストを送信しませんが、サンプルウォレットにはこの変数が必要です。

### 4. ブラウザーのページからペアリングする {#_4-pair-from-a-browser-page}

ブラウザーは Connect セッションを保持できますが、資産の移転は構築できません。アカウント ID のデコードにネイティブホストが必要なためです。トランザクションはサーバーに置き、ページにはウォレットとのペアリングを担当させてください：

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

`networkId` は `NetworkId`、`launchLink` はページ内のアンカー要素で、`prepare` と `submit` は自分のサーバーの 2 つのエンドポイントを呼び出します。`prepare` はペイロードを `Uint8Array` として返します。サーバーでは、ステップ 1 の `client` を使用してください：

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

`draft.signable.payloadBytes` をページに送信し、下書きはサーバーに保管してください。`finalizeAndSubmit` は、アカウントを制御していない鍵と、ペイロードに一致しない署名を拒否します。

ページと Torii はどちらも HTTPS を使用する必要があります。また、Torii では `torii.cors.enabled = true` を設定し、`torii.cors.allowed_origins` にページのオリジンを登録する必要があります。ソースツリーには、すぐに使えるペアリングボタンとダイアログ [`@iroha/connect-widget`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_connect_widget/README.md) もあります。

### 5. ウォレットの実装で Rust のフレーム型を使用する {#_5-use-the-rust-frame-types-in-a-wallet-implementation}

Rust のプロトコルインターフェースが署名を封印できるのは、ウォレットが要求されたトランザクションをデコードし、その正確なインテントを表示し、ポリシーを適用し、承認されたアカウント鍵で署名した後だけです。このヘルパーは、その検証済みの署名を受け取るものであり、署名を捏造するものではありません：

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

`connect_app` と `connect_wallet` の例は、それぞれの側の完全なフレームシーケンスを示します。これらはプロトコルの詳細を出力し、ユーザーに確認を求めません。フレームの学習とローカルでのテストに使用し、公開ネットワークのウォレットとしては決して使用しないでください。

## 確認する {#verify}

出力されたハッシュでトランザクションを検索し、移転先の残高を読み取ります：

```bash
TRANSACTION_HASH='the printed transaction hash'

iroha --config ./localnet/client.toml tx get --hash "$TRANSACTION_HASH"

iroha --config ./localnet/client.toml \
  ledger asset get --definition-alias xor#universal \
  --account "$DESTINATION_ACCOUNT"
```

検証が成功するのは、送信したハッシュについてアプリケーションが `Applied` を報告し、移転先の残高に移転分が含まれている場合だけです。ウォレットの承認や HTTP での受け付けだけでは、台帳のファイナリティにはなりません。

## トラブルシューティング {#troubleshooting}

- セッションの作成時に `404` または `503` が返る場合、このノードが Connect セッションを中継していないことを意味します。`connect.enabled = true` が設定されたノードを使用してください。アプリ用または管理用のトークンを自分でウォレットに渡さないでください。
- `Connect WebSocket requires wss://` は、Torii が暗号化されていない HTTP を使用していることを意味します。`allowInsecure` は、ローカルネットワークでのみ設定してください。
- 承認の拒否はユーザーの判断です。承認のプロンプトを繰り返し表示せず、最終的な判断として扱ってください。
- `approval_account_mismatch` は、ウォレットの署名鍵が、ウォレットの示したアカウントを制御していないことを意味します。セッションを閉じ、署名を求めないでください。
- 署名済みインテントに請求上限がない、または計算された手数料が署名済みの最大額を超えているという手数料エラーは、`chargeLimits` が小さすぎるか、別の資産を指定していることを意味します。新しいトランザクションを構築してください。古い署名は新しい上限を対象としていません。
- `submissionState` が `unknown` または `submitted` に設定された `NexusAppError` は、Torii がすでに受け付けたトランザクションのものである可能性があります。最初からやり直す前に、`signedTransactionHashHex` を検索してください。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおける SORA Nexus アプリクライアント](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/nexusApp.js)
- [固定されたコミットにおけるブラウザー向け Connect の実装](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/src/connect.browser.js)
- [固定されたコミットにおけるブラウザー向け Connect のテスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/test/connect.browser.test.js)
- [固定されたコミットにおける Rust のアプリフレームの例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_app.rs)
- [固定されたコミットにおける Rust のウォレットフレームの例](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/examples/connect_wallet.rs)
- [固定されたコミットにおけるアカウント署名鍵](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/account_signing_keys.md)
- [SORA Nexus サービス](/ja/blockchain/sora-nexus-services.md)
- [代替可能資産](./fungible-assets.md)
- [トランザクションを送信して検証する](./submit-and-verify-transactions.md)
