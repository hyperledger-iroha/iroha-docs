---
translation_locale: ja
translation_source: /cookbook/stream-events.md
translation_source_hash: ecd697400440062362cbb28fcb835002b6e092ed5c25f6729bf007b6f4c9f237
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6+claude-opus-5-5
---

# イベントをストリーミングする {#stream-events}

## 達成できること {#outcome}

サーバー送信イベント（SSE）で Taira のライブパイプラインイベントを受信し、上限付きのバックオフで再接続し、代わりのストリームが開いた後に永続的な状態を更新します。パイプラインイベントは、トランザクションとブロックに何が起きたかを報告します。このエンドポイントにはリプレイ用のカーソルがないため、イベントは完全な履歴ではなく、通知として扱ってください。

## 前提条件 {#prerequisites}

- 公開環境のスモークテスト用の `curl`。
- JavaScript コンシューマー用の Node.js 24。
- 署名者は必要ありません。`https://taira.sora.org/v1/events/sse` は公開の読み取り専用ストリームであり、このレシピは Minamoto にも Taira にも書き込みません。匿名の購読者が受信するのは、公開データスペースのイベントです。

代わりにローカルネットワークを監視するには、`http://127.0.0.1:8080` を使用します。

## 手順 {#steps}

### 1. SSE レスポンスを確認する {#_1-confirm-the-sse-response}

JSON フォールバック付きでイベントストリームを要求してください。Torii は `text/event-stream` をストリーミングし、無効なフィルターなどの拒否されたリクエストは JSON エラーとして報告します。curl のバッファリングを無効にします。コマンドは20秒後に終了します。Torii はアイドル状態が15秒続くとハートビートコメントを送信するため、静かな期間中にハートビートコメントのみを受信することも有効です。

```bash
curl -sS -N --max-time 20 \
  -H 'Accept: text/event-stream, application/json' \
  https://taira.sora.org/v1/events/sse
```

`Last-Event-ID` を送信しないでください。Torii の SSE エンドポイントは、リアルタイムのファンアウトストリームであってリプレイログではないため、リプレイのリクエストを拒否します。

各 `data` 行は 1 つの JSON オブジェクトです。`category` は `Pipeline`、`Data`、`Other` のいずれかで、`event` は種類の名前を示します：

```json
{"category":"Pipeline","event":"Transaction","hash":"<HASH>","lane_id":0,"dataspace_id":0,"block_height":42,"status":"Approved"}
```

受信量を減らすには `filter` を追加します。[コレクションクエリ](./query-ledger-state.md)と同じテキスト構文を使用します：

```bash
curl -sS -N --max-time 60 --get \
  -H 'Accept: text/event-stream, application/json' \
  --data-urlencode 'filter=tx_status in ["Approved", "Rejected"]' \
  https://taira.sora.org/v1/events/sse
```

| フィルターフィールド | 値 |
| --- | --- |
| `tx_status` | `Queued`, `Expired`, `Approved`, `Rejected` |
| `block_status` | `Created`, `Approved`, `Rejected`, `Committed`, `Applied` |
| `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id` | 1 つのトランザクション、ブロック、レーン、またはデータスペース |
| `block_height` | ブロック番号 |
| `proof_backend`, `proof_call_hash`, `proof_envelope_hash` | 証明の検証イベント |

`=` と `in [...]` を使用し、`and` と `or` でつなぎます。`not` は `tx_status = ...` または `block_status = ...` に対してのみ、`is null` は `tx_block_height` に対してのみ使えます。それ以外はすべて `invalid_filter` で失敗します。

### 2. フィルター付きの JavaScript コンシューマーを追加する {#_2-add-a-filtered-javascript-consumer}

次の内容を `stream-taira.mjs` として保存します。Fetch を直接使用するため、依存関係はありません。フィルターは承認されたトランザクションイベントを選択し、パーサーはリプレイ用のカーソルなしで SSE フレームを処理します。

```js
const baseUrl = 'https://taira.sora.org'
const shutdown = new AbortController()
const filter = 'tx_status = "Approved"'

process.once('SIGINT', () => shutdown.abort())
process.once('SIGTERM', () => shutdown.abort())

const delay = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds))

async function reconcile() {
  const response = await fetch(
    `${baseUrl}/v1/explorer/transactions?limit=25`,
    { headers: { Accept: 'application/json' } },
  )
  if (!response.ok) {
    throw new Error(`reconciliation failed: HTTP ${response.status}`)
  }
  console.log('recent transaction diagnostic', await response.json())
}

async function* streamOnce() {
  const url = new URL('/v1/events/sse', baseUrl)
  url.searchParams.set('filter', filter)
  const response = await fetch(url, {
    headers: { Accept: 'text/event-stream, application/json' },
    signal: shutdown.signal,
  })
  if (!response.ok) {
    throw new Error(
      `SSE request failed: HTTP ${response.status}: ${await response.text()}`,
    )
  }
  if (
    !response.headers.get('content-type')?.startsWith('text/event-stream')
  ) {
    throw new Error('Torii did not return an event stream')
  }
  if (!response.body) throw new Error('SSE response has no body')

  // Establish the replacement stream first. Events that arrive while the
  // durable-state query runs remain buffered on this live response.
  try {
    await reconcile()
  } catch (error) {
    console.error(error)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (!shutdown.signal.aborted) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    for (;;) {
      const boundary = buffer.match(/\r?\n\r?\n/)
      if (!boundary || boundary.index === undefined) break
      const block = buffer.slice(0, boundary.index)
      buffer = buffer.slice(boundary.index + boundary[0].length)

      let event = 'message'
      const dataLines = []
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith(':')) continue
        if (line.startsWith('event:')) event = line.slice(6).trim()
        if (line.startsWith('data:'))
          dataLines.push(line.slice(5).trimStart())
      }
      if (dataLines.length === 0) continue
      const rawData = dataLines.join('\n')
      let data
      try {
        data = JSON.parse(rawData)
      } catch {
        data = rawData
      }
      yield { event, data }
    }
  }
}

async function follow() {
  let backoffMs = 250

  while (!shutdown.signal.aborted) {
    try {
      for await (const event of streamOnce()) {
        if (event.event === 'stream_error') {
          throw new Error(
            `server closed stream: ${JSON.stringify(event.data)}`,
          )
        }

        console.log(event)
        backoffMs = 250
      }
    } catch (error) {
      if (shutdown.signal.aborted) break
      console.error(error)
    }

    // The disconnected interval cannot be replayed. Back off, then establish
    // a new stream; streamOnce refreshes state after the response is open.
    await delay(backoffMs)
    backoffMs = Math.min(backoffMs * 2, 10_000)
  }
}

await follow()
```

Taira で少なくとも 1 つのトランザクションが `Approved` に達するまで実行します：

```bash
node ./stream-taira.mjs
```

SSE のハートビートコメントは、アイドル状態の接続を維持しますが、台帳の順序を保証するものではありません。順序や完全性が重要な場合は、ブロックの高さ、トランザクションハッシュ、台帳のクエリを使用してください。

最新 25 件を取得するエクスプローラーへのリクエストは、公開環境の診断にすぎません。本番環境のコンシューマーでは、`reconcile()` を、永続的なアプリケーションリソースに対するクエリと、チェックポイントからの復旧に十分な大きさの取得範囲に置き換えるか、それらを加えて拡張する必要があります。範囲の限られたスナップショットだけでは、見逃したイベントがないことを証明できません。

### 3. クライアントライブラリまたは CLI を使用する {#_3-use-a-client-library-or-the-cli}

JavaScript SDK は、フレームの解析を代わりに行います。`stream_error` と再接続の処理は、引き続き自分のコードで行います：

```js
import { ToriiClient, field } from '@iroha/iroha-js'

const torii = new ToriiClient('https://taira.sora.org')

for await (const event of torii.streamEvents({
  filter: field('tx_status').eq('Approved'),
})) {
  if (event.event === 'stream_error') break
  console.log(event.data.hash, event.data.status)
}
```

CLI は、任意のクライアント設定で同じイベントを受信できます：

```bash
iroha --config ./taira.client.toml ledger events --timeout 30s transaction
```

各イベントは、Norito エンコーディングを格納した Base64 テキストとして出力されるため、Norito をデコードするツールに適しています。イベントを JSON として読み取りたい場合は、SSE ルートを使用してください。

## 確認する {#verify}

一方のターミナルで JavaScript コンシューマーを実行します。もう一方のターミナルで、公開トランザクションのスナップショットを読み取ります：

```bash
curl -fsS \
  -H 'Accept: application/json' \
  'https://taira.sora.org/v1/explorer/transactions?limit=25' |
  jq .
```

確認したいトランザクションイベントごとに、そのハッシュをスナップショットで探すか、直接照会してください。件数が制限されたページには、古いトランザクションが含まれないことがあります。次に、コンシューマーを停止して再起動します。コンシューマーは、イベント ID を指定せずに再接続し、代わりのストリームが開いた後に新しい診断情報を出力する必要があります。

## トラブルシューティング {#troubleshooting}

- ハートビートコメントだけが届き、データイベントが届かない接続は正常です。選択したパイプラインステータスに動きがないだけのことがあります。
- `invalid_filter` を伴う `400` は、イベントストリームが対応していないフィールド、値、または演算子がフィルターに指定されていることを意味します。
- `stream_resume_unsupported` を伴う `400` は、クライアントが `Last-Event-ID` を送信したことを意味します。ブラウザーの `EventSource` クラスがこれを送信するのは、サーバーがイベント ID を送信する場合だけで、Torii は送信しません。
- `stream_error` イベントは、サーバーが遅延またはその他の終端的なストリーム状態を検出したことを示します。Torii はそのイベントを一度送信してストリームを閉じます。代替ストリームを開いてから調整してください。
- Torii がバッファリングしなくても、プロキシが SSE をバッファリングすることがあります。プロキシでレスポンスのバッファリングと圧縮を無効にし、診断では `curl -N` を使い続けてください。
- 次のイベントが前のイベントに続くものだと仮定して、切断による欠落を埋めてはなりません。エンドポイントにはリプレイカーソルがないため、代わりに現在の台帳の状態を照会してください。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおける JavaScript のストリーミングレシピ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/javascript/iroha_js/recipes/streaming.mjs)
- [固定されたコミットにおける SSE の統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/events/sse_smoke.rs)
- [固定されたソースコードのリビジョンでの Torii フィルターテキスト文法](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/text.rs)
- [固定されたコミットにおけるストリーミングの仕様](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/streaming.md)
- [固定されたコミットにおける Torii のイベントルーティング](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii/src/routing.rs)
- [イベント](/ja/blockchain/events.md)
- [Torii エンドポイント](/ja/reference/torii-endpoints.md)
- [台帳の状態を照会する](./query-ledger-state.md)
