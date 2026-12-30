---
translation_locale: ja
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# 設定パラメーター {#configuration-parameters}

このページでは、`iroha3d` ノードの設定を一覧で示します。他の設定にはすべて既定値があるため、ほとんどのノードではアドレスと鍵だけを設定します。ファイルの記述方法と組み合わせ方については、先に [Iroha の設定](./index.md)を読んでください。

- `torii.address` のような名前は、テーブル `[torii]` のキー `address` を意味します。
- **Env** は環境変数の名前を示します。`--config` を指定して起動したノードは、環境変数を無視します。
- ノードは、不明なキーを含むファイルを拒否します。
- これらの設定は、1 つのノードに固有のものです。ブロックの間隔など、すべてのバリデーターが共有しなければならないルールは、[ジェネシスブロック](/ja/reference/genesis.md)で定められます。

一部のサービスセクションには、このページに記載されているよりもはるかに多くのキーがあります。すべてのキーは[設定のソースコード](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs)で定義されています。

[[toc]]

## ルートレベル {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

チェーンの名前です。ネットワークのすべてのノードが同じ値を使用し、署名済みジェネシスブロックと一致する必要があります。

`chain` に運用者が選んだ `ChainId` を設定します。大文字と小文字を区別する 1～128 文字の ASCII 文字列を使います。先頭と末尾は英字または数字にします。その間には `.`、`_`、`:`、`-` も使えます。

トランザクションにこの値は含まれません。代わりに、ジェネシスブロックのハッシュである[ネットワーク ID](#param-genesis-expected-hash) が含まれます。そのため、あるネットワーク用に署名されたトランザクションは、別のネットワークでは無効です。

<param-table type=string env=CHAIN />

::: code-group

```toml [Config File]
chain = "00000000-0000-0000-0000-000000000000"
```

```shell [Environment]
CHAIN="00000000-0000-0000-0000-000000000000"
```

:::

### `public_key` <Badge text="required" /> {#param-public-key}

ピアの公開鍵です。ML-DSA-65 鍵または BLS-normal 鍵でなければならず、ネットワークのすべてのバリデーターが同じアルゴリズムを使用します。

<param-table type="public-key" env="PUBLIC_KEY" />

::: code-group

```toml [Config File]
public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

```shell [Environment]
PUBLIC_KEY="ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

:::

### `private_key` {#param-private-key}

ピアの秘密鍵です。`public_key` と対応している必要があります。

`private_key` と [`private_key_file`](#param-private-key-file) のどちらか一方だけを設定してください。鍵ファイルを使うと、秘密情報を設定に含めずに済みます。

<param-table env="PRIVATE_KEY">
<template #type>

文字列、秘密鍵の multihash

</template>
</param-table>

::: code-group

```toml [Config File]
private_key = "8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

```shell [Environment]
PRIVATE_KEY="8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

:::

### `private_key_file` {#param-private-key-file}

ピアの秘密鍵だけを含むファイルです。ノードプロセスの所有者だけが読み取れるようにしてください。

[`data_dir`](#param-data-dir) が設定され、鍵が設定されていない場合、ノードは `<data_dir>/secrets/validator.key` を使用します。

<param-table type="file-path" env="PRIVATE_KEY_FILE" />

::: code-group

```toml [Config File]
private_key_file = "./secrets/validator.key"
```

```shell [Environment]
PRIVATE_KEY_FILE="./secrets/validator.key"
```

:::

### `data_dir` {#param-data-dir}

ノードのディレクトリです。ファイルで設定していない状態用のパスは `<data_dir>/state/` の下に、鍵ファイルは `<data_dir>/secrets/` の下に配置されます。相対パスは、それを設定したファイルのディレクトリを起点とします。

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

[アカウントアドレス](/ja/reference/i105.md)のプレフィックスを選択する番号です。Minamoto では `753`、Taira では `369` を使用し、独自のネットワークでは別の値を使用してください。ネットワークのすべてのノードとクライアントが同じ値を使用する必要があります。

<param-table type="number" default-value="753" env="CHAIN_DISCRIMINANT" />

::: code-group

```toml [Config File]
chain_discriminant = 369
```

```shell [Environment]
CHAIN_DISCRIMINANT=369
```

:::

### `trusted_peers` {#param-trusted-peers}

事前に定義された信頼済みピアの一覧です。

いずれのピアも、このノードと同じコンセンサスアルゴリズム、つまり ML-DSA-65 または BLS-normal を使用する必要があります。各バリデーターについて、対応する [`trusted_peers_pop`](#param-trusted-peers-pop) エントリも指定してください。

<param-table env="TRUSTED_PEERS">
<template #type>

ピアを表す文字列の配列です。P2P アドレスがわかっている場合は `PUBLIC_KEY@ADDRESS` を使用します。`PUBLIC_KEY` だけでも受け付けられ、その場合、ピアのアドレスはゴシップから検出されます。

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers = [
    "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
    "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338",
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS='[
  "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
  "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338"
]'
```

:::

### `trusted_peers_pop` {#param-trusted-peers-pop}

バリデーターである信頼済みピアの所有証明エントリです。この証明は、バリデーターが自身の公開鍵に対応する秘密鍵を保持していることを示します。エントリのない信頼済みピアはオブザーバーとなり、チェーンを追跡しますが、投票はしません。

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` フィールドと `pop_hex` フィールドを持つオブジェクトの配列

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers_pop = [
  { public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2", pop_hex = "8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08" },
  { public_key = "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77", pop_hex = "a14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913" },
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS_POP='[
  {"public_key":"ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2","pop_hex":"0x8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08"},
  {"public_key":"ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77","pop_hex":"0xa14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913"}
]'
```

:::

### その他のルート設定 {#root-other}

| 設定 | 既定値 | 用途 |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | ノード鍵から導出 | SoraNet トランスポートのハンドシェイクでノードを識別する Ed25519 鍵 |
| `soranet_transport_private_key`、`soranet_transport_private_key_file` | ノード鍵から導出 | 上記の鍵に対応する秘密鍵。設定できるのはどちらか一方のみ |
| `telemetry_profile` | `operator` | [テレメトリ](#telemetry)を参照 |
| `lifecycle.exit_on_stdin_close` | `false` | 標準入力が閉じたときにノードを停止する（ノードを監視するプログラム専用） |

## ジェネシス {#genesis}

新規起動時にも再起動時にも、ジェネシスの信頼の起点として、`genesis.expected_hash` または `genesis.expected_hash_file` のどちらか一方だけが必要です。生成されたピア設定は後者を使用し、署名済みブロックと同じディレクトリの `genesis.expected_hash` を参照します。生成されたプロファイルをコピーする際も、この対応を保ってください。

### `genesis.file` {#param-genesis-file}

`kagami genesis sign` が生成した、署名済みジェネシスブロックのペイロードのファイルパスです。生成されたプロファイルでは、通常、Norito の `.nrt` ファイルとして書き出されます。

<param-table type="file-path" env="GENESIS" />

::: code-group

```toml [Config File]
[genesis]
file = "./genesis.signed.nrt"
```

```shell [Environment]
GENESIS="./genesis.signed.nrt"
```

:::

### `genesis.public_key` <Badge text="required" /> {#param-genesis-public-key}

ジェネシスの鍵ペアの公開鍵です。

<param-table type="public-key" env="GENESIS_PUBLIC_KEY" />

::: code-group

```toml [Config File]
[genesis]
public_key = "ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

```shell [Environment]
GENESIS_PUBLIC_KEY="ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

:::

### `genesis.expected_hash_file` {#param-genesis-expected-hash-file}

署名済みジェネシスブロックのハッシュであるネットワーク ID を格納したファイルです。Kagami は、ジェネシスに署名するときにこのファイルを書き出します。ジェネシスブロックまたは保存済みチェーンのハッシュが異なる場合、ノードは起動を拒否します。

ノードは起動のたびに、この設定または [`genesis.expected_hash`](#param-genesis-expected-hash) を必要とします。

<param-table type="file-path" env="GENESIS_EXPECTED_HASH_FILE" />

::: code-group

```toml [Config File]
[genesis]
expected_hash_file = "./genesis.expected_hash"
```

```shell [Environment]
GENESIS_EXPECTED_HASH_FILE="./genesis.expected_hash"
```

:::

### `genesis.expected_hash` {#param-genesis-expected-hash}

別のファイルを参照させたくない場合に指定する、ネットワーク ID そのものです。Kagami が書き出した値を、`hash:` プレフィックスとチェックサムも含めてすべてコピーしてください。

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

未署名のジェネシスマニフェストのパスです（任意）。ノードは起動時に、このマニフェストを署名済みジェネシスブロックと比較します。

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## ネットワーク {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

コンセンサス（sumeragi）とブロック同期（block_sync）のための p2p 通信に使用するアドレスです。

<param-table type="socket-addr" env="P2P_ADDRESS" />

::: code-group

```toml [Config File]
[network]
address = "0.0.0.0:1337"
```

```shell [Environment]
P2P_ADDRESS=0.0.0.0:1337
```

:::

### `network.public_address` <Badge text="required" /> {#param-network-public-address}

ピアツーピアのアドレスです（他のピアから見える外部アドレス）。

このアドレスは、接続中のピアにゴシップで送信され、それらのピアがさらに他のピアへ伝えます。

<param-table type="socket-addr" env="P2P_PUBLIC_ADDRESS" />

::: code-group

```toml [Config File]
[network]
public_address = "203.0.113.7:1337"
```

```shell [Environment]
P2P_PUBLIC_ADDRESS=203.0.113.7:1337
```

:::

### `network.block_gossip_size` {#param-network-block-gossip-size}

1 件のブロック同期メッセージを受け取るピアの最大数です。

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

ブロック同期メッセージの送信間隔です。最短の間隔は 100 ミリ秒で、最長の間隔は `network.block_gossip_max_period_ms` で設定します（既定では 30 秒）。

ゴシップの頻度を高くすると同期にかかる時間は短くなりますが、ネットワークが過負荷になることがあります。

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

ゴシップのバッチメッセージに含めるトランザクションの最大数です。上限は 512 です。

サイズを小さくすると同期にかかる時間は長くなりますが、パケット損失が多い場合に役立ちます。

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

保留中のトランザクションをピアに再送信する間隔です。新しいトランザクションはすぐに転送され、この間隔を待ちません。

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

ピアがアイドル状態の場合に、そのピアとの接続を終了するまでの時間です。

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### 接続数の制限とアクセス {#network-limits}

| 設定 | 既定値 | 用途 |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | 無制限 | 同時に受け入れるピアからの着信接続の数 |
| `network.max_total_connections` | 組み込みの上限 | 同時に確立できるすべてのピア接続の数 |
| `network.preauth_timeout_ms` | `30_000` | 新しい接続が身元を証明するまでの制限時間 |
| `network.preauth_max_connections_per_ip` | `8` | 1 つの IP アドレスからの、身元を証明していない接続の数 |
| `network.dial_timeout_ms` | `5_000` | 1 回の発信接続の試行にかけられる制限時間 |
| `network.allowlist_only` | `false` | 鍵が `network.allow_keys` に含まれるピアだけを受け入れる |
| `network.allow_keys`、`network.deny_keys` | 空 | 受け入れる、または拒否するピアの公開鍵 |
| `network.allow_cidrs`、`network.deny_cidrs` | 空 | 受け入れる、または拒否する IP アドレスの範囲 |
| `network.max_frame_bytes` | 約 32 MiB | 暗号化メッセージの最大サイズ。Env：`P2P_MAX_FRAME_BYTES` |

### トランスポートとリレー {#network-transport}

| 設定 | 既定値 | 用途 |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` のままにしてください。ピアは TCP 上の TLS で接続し、`true` にするとノードは起動を拒否します。Env：`P2P_QUIC` |
| `network.tcp_nodelay` | `true` | 小さな TCP パケットを遅延なく送信します。Env：`P2P_TCP_NODELAY` |
| `network.p2p_proxy` | なし | ピアへの発信接続に使用するプロキシ |
| `network.relay_mode` | `disabled` | 互いに接続できないピアのための転送：`disabled`、`hub`、`spoke`、`assist` のいずれか |
| `network.relay_hub_addresses` | 空 | `spoke` ノードまたは `assist` ノードが接続するリレーハブ |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN サービス。[SoraNet](/ja/blockchain/sora-nexus-services.md#soranet) を参照 |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii サーバーがリッスンし、クライアントがリクエストを送信するアドレスです。

<param-table type=socket-addr env=API_ADDRESS />

::: code-group

```toml [Config File]
[torii]
address = "0.0.0.0:8080"
```

```shell [Environment]
API_ADDRESS=0.0.0.0:8080
```

:::

### `torii.max_content_len` {#param-torii-max-content-len}

[Torii エンドポイント](/ja/reference/torii-endpoints.md)が受け付ける未加工のリクエストボディの最大バイト数です。

この制限は、DOS 攻撃を防ぐために使用されます。

<param-table>
<template #type>

数値（バイト数）

</template>
<template #default-value>

`64_000_000`（6,400 万バイト）

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

アクセスがない場合に、クエリがストアに残っていられる時間です。

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

ライブクエリ数の上限です。

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

1 人のユーザーが使用できるライブクエリ数の上限です。

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### リクエストの制限 {#torii-limits}

「非常に高い」と記載されたレート制限は、通常の使用を妨げません。公開ノードでは、より低い値を設定してください。

| 設定 | 既定値 | 用途 |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | 同時 TCP 接続数 |
| `torii.transport.http.max_connections_per_ip` | `64` | 1 つの IP アドレスからの TCP 接続数 |
| `torii.transport.http.max_streams_per_client` | `32` | 1 つのクライアントが使用できるイベントストリームと WebSocket セッションの数 |
| `torii.transport.trusted_proxy_cidrs` | 空 | `X-Forwarded-For` ヘッダーでクライアントアドレスを通知するリバースプロキシ |
| `torii.preauth_rate_per_ip_per_sec` | 非常に高い | 1 つの IP アドレスからの 1 秒あたりのリクエスト数 |
| `torii.query_rate_per_authority_per_sec` | 非常に高い | 1 つのアカウントからの 1 秒あたりのクエリ数 |
| `torii.tx_rate_per_authority_per_sec` | 非常に高い | 1 つのアカウントからの 1 秒あたりのトランザクション数 |
| `torii.query_max_inflight` | `256` | 同時に実行するクエリの数 |
| `torii.query_heavy_max_inflight` | `64` | 同時に実行する負荷の高いクエリの数 |
| `torii.app_api_default_list_limit` | `100` | クライアントが上限を指定しない場合に一覧レスポンスに含める行数 |
| `torii.app_api_max_list_limit` | `500` | クライアントが要求できる最大行数 |
| `torii.events_buffer_capacity` | `10_000` | 受信の遅いストリームクライアントのために保持するイベントの数 |
| `torii.ws_message_timeout_ms` | `10_000` | 1 件の WebSocket メッセージに対する制限時間 |

### 認証 {#torii-auth}

リクエストヘッダーについては、[認証の概要](/ja/reference/torii-endpoints.md#authentication-at-a-glance)を参照してください。

| 設定 | 既定値 | 用途 |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | 署名済みの運用者リクエストを受け付ける |
| `torii.operator_signatures.allow_node_key` | `true` | ノード鍵で署名されたリクエストを受け付ける |
| `torii.operator_signatures.allowed_public_keys` | 空 | その他の運用者公開鍵 |
| `torii.operator_auth.enabled` | `false` | パスキー（WebAuthn）で開始する運用者セッションも必須にします。セッションはリクエストの署名の代わりにはなりません。 |
| `torii.operator_auth.tokens` | 空 | 最初のパスキーを登録できるトークン |
| `torii.operator_auth.webauthn.rp_id`、`torii.operator_auth.webauthn.origins` | なし | パスキーに使用するドメインと Web アドレス |
| `torii.app_auth_max_clock_skew_secs` | `60` | 署名済みアカウントリクエストで許容される時計のずれ |
| `torii.app_auth_nonce_ttl_secs` | `300` | ノードがリクエストのナンスを記憶する時間。許容される時計のずれの 2 倍より長くする必要があります。 |
| `torii.require_api_token` | `false` | アプリ向けルートで API トークンを必須にする |
| `torii.api_tokens` | なし | 受け付ける API トークン |

### サービス {#torii-services}

| 設定 | 既定値 | 用途 |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | 添付ファイルや Webhook キューなど、Torii が保持するファイル |
| `torii.transport.https.address` | なし | 追加の HTTPS リスナー。同じテーブルで `certificate_chain` と `private_key` も設定してください。 |
| `torii.cors.enabled`、`torii.cors.allowed_origins` | `false`、空 | Torii を呼び出せる、他のドメイン上の Web ページ |
| `torii.mcp.enabled` | `true` | AI エージェント向けの `/v1/mcp` ルート |
| `torii.mcp.profile` | `read_only` | エージェントが使用できるツール：`read_only`、`writer`、`operator` のいずれか |
| `torii.connect.enabled` | `true` | IrohaConnect のウォレットセッション。Env：`CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Webhook ルート。Env：`TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | モバイルのプッシュ通知 |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 の支払いメッセージ。Env：`ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | 添付ファイルに対するバックグラウンドの証明検査。Env：`TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Norito のボディを使用できるクライアント。[Norito](/ja/reference/norito.md) を参照 |
| `torii.account_onboarding` | なし | ノードがアカウント作成の費用を負担できるようにするテーブル |
| `torii.faucet` | なし | 新しいアカウントにテスト用の資産を送るテーブル |

## ロガー {#logger}

### `logger.level` {#param-logger-level}

_全般的な_ ログの詳細度です（細かい設定については [`logger.filter`](#param-logger-filter) を参照）。

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

文字列。指定できる値は次のとおりです：

- `TRACE`：低レベルの操作を含む、すべてのイベント。
- `DEBUG`：診断に役立つ、デバッグレベルのメッセージ。
- `INFO`：一般的な情報メッセージ。
- `WARN`：問題の可能性を示す警告。
- `ERROR`：通常の機能を妨げるものの、動作は継続できるエラー。

用途に最も適したレベルを選択してください。さまざまなログレベルの使い方の詳細については、[Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) を参照してください。

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
level = "INFO"
```

```shell [Environment]
LOG_LEVEL=INFO
```

:::

### `logger.filter` {#param-logger-filter}

[`logger.level`](#param-logger-level) に加えて使用する、細かいログフィルターです。ログの詳細度を _ターゲット_ ごとに調整できます。

<param-table type=string env=LOG_FILTER>
<template #type>

文字列。カンマで区切った 1 つ以上のディレクティブで構成されます。各ディレクティブには、対応する最大の詳細度**レベル**を指定できます。一致するスパンとイベントは、そのレベルによって有効になります（つまり、**選択**されます）。Iroha では、制限の緩いレベル（`trace` や `info` など）は、制限の厳しいレベル（`error` や `warn` など）よりも詳細度が高いとみなされます。

大まかに言うと、ディレクティブの構文は次の部分で構成されます：

```
target[span{field=value}]=level
```

詳細については、[`tracing-subscriber` のドキュメント](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html)を参照してください。

</template>

</param-table>

::: code-group

```toml [Config File]
[logger]
filter = "iroha_core=debug,iroha_p2p=debug"
```

```shell [Environment]
LOG_FILTER=iroha_core=debug,iroha_p2p=debug
```

:::

::: info [`logger.level`](#param-logger-level) との組み合わせ

`logger.filter` は [`logger.level`](#param-logger-level) と _組み合わせて_ 使用され、どちらか一方が他方を上書きすることはありません。

たとえば、`logger.level` を `INFO` に、`logger.filter` を `iroha_core=debug` に設定した場合、結果のフィルターセットは `info,iroha_core=debug` になります（つまり、すべてのモジュールで `info`、`iroha_core` で `debug`）。

:::

### `logger.format` {#param-logger-format}

ログの形式です。

<param-table default-value=full env=LOG_FORMAT>
<template #type>

文字列。指定できる値は次のとおりです：

- `full`：既定のフォーマッター。発生したイベントごとに、人間が読みやすい 1 行のログを出力します。イベントの書式化された表現の前に、現在のスパンのコンテキストを表示します。
- `compact`：既定のフォーマッターの一種で、行を短くするように最適化されています。現在のスパンのコンテキストのフィールドは、書式化されたイベントのフィールドの後に追加され、スパン名は表示されません。詳細度レベルは 1 文字に短縮されます。
- `pretty`：人間の読みやすさに最適化された、非常に見やすい複数行のログを出力します。主に、ローカルでの開発とデバッグ、またはコマンドラインアプリケーションでの使用を想定しています。これらの用途では、ログの自動分析やコンパクトな保存よりも、読みやすさと見た目が優先されます。
- `json`：改行区切りの JSON ログを出力します。分析ツールや表示ツールが構造化ログを JSON として読み込むシステムでの、本番環境での使用を想定しています。JSON の出力は、人間の読みやすさには最適化されていません。

詳細と出力例については、[`tracing-subscriber` のドキュメント](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html)を参照してください。

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
format = "json"
```

```shell [Environment]
LOG_FORMAT=json
```

:::

### `logger.terminal_colors` {#param-logger-terminal-colors}

ターミナルの出力に ANSI カラーを使用します。`iroha3d` は常にこの値を [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) オプションの値で置き換えるため、代わりにオプションを設定してください。

## Kura {#kura}

_Kura_ は、Iroha の永続ストレージエンジンです（日本語の _蔵_ に由来します）。

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

最新の最大 N 個のブロックがメモリに保存されます。

それより古いブロックはメモリから破棄され、必要になったときにディスクから読み込まれます。

<param-table type=number default-value=1024 env=KURA_BLOCKS_IN_MEMORY />

::: code-group

```toml [Config File]
[kura]
blocks_in_memory = 1024
```

```shell [Environment]
KURA_BLOCKS_IN_MEMORY=1024
```

:::

### `kura.init_mode` {#param-kura-init-mode}

Kura の初期化モードです。`strict` は通常の既定のモードです。ノードが有効になる前に、正規の履歴、復旧用アーティファクト、補助インデックス、ストレージの使用量の集計を検証します。

`fast` は、起動時の完全な監査がサービス停止を招くおそれがある場合に、運用上の可視性を回復するための、緊急用の機能制限モードです。事前に `strict` で初期化されたストレージと、`snapshot.data`、`snapshot.sha256`、`snapshot.sig`、`snapshot.fast.norito`、`snapshot.merkle.json` の 5 つのアーティファクトを過不足なく含む、現在のスナップショット世代が必要です。ドメイン分離された運用者の署名が、通知されたペイロードのダイジェストと、サイズが制限されたマニフェストを結び付けます。マニフェストは、ペイロードの長さ、チェーンとネットワークの識別情報、終端の高さとハッシュ、SCCP ポリシーのハッシュ、ブートストラップ系譜の有無を結び付けます。Fast はブートストラップ系譜を拒否し、永続化された Kura から得られるマーカー、件数、先端の境界が正確に同じであることを求めます。最初のリリースのノードは、この 5 つのアーティファクトだけを受け入れ、アーティファクトの数やファイル名の組み合わせが異なるものはすべて拒否します。

Fastはその五つの名前とメタデータをペイロードおよびMerkleファイルに結び付けますが、それらの内容を読み取ったり、暗号学的ハッシュを計算したり、解析したり、デコードしたりはしません。署名された技術マニフェストから最小限の World および SORA Nexus の状態を構築し、正確な Kura 暗号ハッシュの接頭辞を読み取り専用でマッピングし、データスナップショットの World、ブロックハッシュ配列、トランザクション履歴、派生インデックス、および耐久リカバリジャーナルは開かないままにします。メルクル、正準およびセマンティックデータスナップショット監査、履歴ブロック／最終確定／SCCP 照合、Sumeragi アクティブ高さ回復、マージおよびクエリジャーナル、実行レーンマニフェスト／コンプライアンスソース、Kura 支援 SoraFS アーカイブ、再帰的ストレージ会計、そしてオプションのサービス和解者は引き続き延期されています。ローカルトランザクションの承認、提案、投票、標準的な書き込み、および補助的なプロデューサーは引き続き無効のままです。Kura 自体はライターの起動や永続的な変更を拒否します。ソフトウェア処理のワークフローおよび FASTPQ 永続キューは、作業を保持またはエンコードするのではなく、直ちに処理を拒否します。 Kura の読み取り APIs も、修復および耐久性同期の動作を無効にします: 一時的な補助レコードは昇格されず、欠落している実行レーンのアーティファクトは公開されず、進行のバリアは fsync されません。 Sumeragi およびトランザクションのゴシップも起動されません。Torii はヘルス、ライブネス、レディネス、ネットワークピア、および構成の操作のみを公開します。API のバージョン、ステータス、メトリクス、およびすべての通常の状態/履歴ルートは利用できません。レディネスは厳格な再起動まで利用できません。

`fast` はインシデント時にのみ使用してください。サービスが安定したら、ノードを停止し、`strict` に戻して再起動します。これにより、ピアがブロック生成を再開する前に、延期されたすべての検査とインデックスの再構築が実行されます。Fast モードは、延期されたマージログを必要とせず、正規のストレージの作成、修復、切り詰め、インポートも行いません。未公開の末尾部分と保留中の補助的な復旧段階は、読み取りも変更もせずに無視され、Strict による復旧に委ねられます。インポートされた、ハッシュのみのスナップショット系譜は、引き続き利用できません。現在のスナップショットがない場合や無効な場合は、ただちに失敗します。Fast が、空のワールドからの再構築や、履歴のリプレイによる再構築にフォールバックすることは決してありません。

<param-table default-value=strict>
<template #type>

文字列。指定できる値は次のとおりです：

- `strict`：完全な検証と通常のブロック生成
- `fast`：処理範囲を限定した緊急起動。Strict で再起動するまで、ピアはブロックを生成しない

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

ブロックを保存するディレクトリ[^paths]を指定します。

関連項目：[`snapshot.store_dir`](#param-snapshot-store-dir)。

<param-table env=KURA_STORE_DIR type=file-path default-value=./storage />

::: code-group

```toml [Config File]
[kura]
store_dir = "/path/to/storage"
```

```shell [Environment]
KURA_STORE_DIR=/path/to/storage
```

:::

### ディスク使用量と耐久性 {#kura-durability}

| 設定 | 既定値 | 用途 |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | ブロックストレージに使用する最大ディスク容量。`0` は無制限。Env：`KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` は一定間隔で書き込みをディスクにフラッシュし、`always` は書き込みのたびにフラッシュします。Env：`KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` の間隔。Env：`KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

新しいブロックをコンソールに出力するかどうかを指定するフラグです。

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

ブール値

</template>
</param-table>

::: code-group

```toml [Config File]
[kura.debug]
output_new_blocks = true
```

```shell [Environment]
KURA_DEBUG_OUTPUT_NEW_BLOCKS=true
```

:::

## キュー {#queue}

### `queue.capacity` {#param-queue-capacity}

キューで待機できるトランザクション数の上限です。

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

1 人のユーザーについて、キューで待機できるトランザクション数の上限です。

スロットリングを適用するには、このオプションを使用します。

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

この時間が経過してもキューに残っているトランザクションは、破棄されます。

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### その他のキューの制限 {#queue-other}

| 設定 | 既定値 | 用途 |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | キュー内のトランザクションが使用する推定メモリ量 |
| `queue.expired_cull_interval_ms` | `1_000` | 期限切れトランザクションを確認する間隔 |
| `queue.anonymous_ballots.pending_limit` | `1_024` | 検査済みで、ブロックへの取り込みを待つ議会の匿名投票の数。`queue.capacity` の枠は使用しません。 |

## Sumeragi {#sumeragi}

Sumeragi は[コンセンサス](/ja/blockchain/consensus.md)エンジンです。コンセンサスモード、ブロックの間隔、委員会、定足数は、ジェネシスと台帳で定められます。ここでの設定は、ローカルノードだけを制御します。

### `sumeragi.role` {#param-sumeragi-role}

コンセンサスにおけるノードの役割です。

<param-table default-value=validator>
<template #type>

文字列。指定できる値は次のとおりです：

- `validator`：ブロックの構築と投票に参加する
- `observer`：ブロックを受信し、投票はしない

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### 鍵の安全性 {#sumeragi-key-safety}

バリデーターは、同じステップで異なる 2 つの投票に署名してはなりません。これらのファイルは、再起動後にそのような事態が起こるのを防ぎます。バックアップから復元しないでください。

| 設定 | 既定値 | 用途 |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir` と同じ階層の `<name>-sumeragi-records` | 各コンセンサス鍵が署名した内容の記録。`kura.store_dir` の外に置く必要があります。 |
| `sumeragi.installation_log` | `kura.store_dir` と同じ階層の `<name>-sumeragi-installation.log` | このノードにインストールされた鍵の記録。`records_dir` の外に置く必要があります。 |
| `sumeragi.retired_keys` | 空 | ローテーション後の古いコンセンサス鍵。リストに永続的に残してください。 |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | 受け付けるコンセンサス鍵のアルゴリズム |
| `sumeragi.keys.activation_lead_blocks` | `1` | 新しい鍵を公開してから使用するまでの最小ブロック数 |
| `sumeragi.keys.overlap_grace_blocks` | `8` | 古い鍵と新しい鍵の両方が有効なブロック数 |

### タイミング設定の上書き {#sumeragi-timing}

ノードは、これらの値を委員会の規模に基づいて選択します。測定によって問題を確認した場合にのみ設定してください。ノードは起動時に、すべての値をまとめて検査します。

| 設定 | メンバー 9 以下 | メンバー 10 以上 | 用途 |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | ビューの最初の制限時間 |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | ビューの最長の制限時間 |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | ノードが投票を再送信するまでの時間 |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | アイドル時のステータスメッセージの間隔 |
| `sumeragi.build_timeout_ms` | `200` | `200` | リーダーがブロックの構築に使える時間 |
| `sumeragi.fetch_retry_ms` | `250` | `500` | 欠けているブロック本体を再度要求するまでの時間 |
| `sumeragi.sync_batch` | `64` | `64` | 1 件の同期リクエストに含まれるエントリの数 |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | 同期リクエストを再送信するまでの時間 |
| `sumeragi.max_observers` | `64` | `64` | ノードが追跡するオブザーバーの数 |

## SORA Nexus {#nexus}

`[nexus]` は、ネットワークのレーンとデータスペースを記述します。このセクションの大部分は署名済みジェネシスで固定されるため、値が異なるノードは起動を拒否します。変更は、すべてのノードが共有するファイルを通じてのみ行ってください。[レーンとデータスペース](/ja/blockchain/lanes-and-dataspaces.md)を参照してください。

| 設定 | 既定値 | 用途 |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`、`nexus.lane_catalog` | `1`、空 | ネットワーク開始時のレーン |
| `nexus.dataspace_catalog` | 空 | `universal` 以外のデータスペース |
| `nexus.routing_policy` | 組み込み | トランザクションをレーンに振り分けるルール |
| `nexus.autoscale.enabled` | `false` | 負荷の変化に応じてレーンを追加、削除する |
| `nexus.registry.manifest_directory` | なし | レーンマニフェストファイルのディレクトリ |
| `nexus.compliance.enabled` | `false` | レーンのトランザクションをポリシーに照らして検査する |
| `nexus.storage.local_budget_bytes` | なし | ブロック、状態スナップショット、SoraFS データに使用する合計ディスク容量 |

## SORA Nexus アトミックな個人金融取引決済 {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` は、1 つのノードが[プライベート決済](/ja/get-started/atomic-private-settlement.md)に使用するストレージとリクエストを制限します。これらの設定は機能を有効化するものではなく、チェーンが受け入れる内容も変えません。それを決めるのはオンチェーンポリシーです。

| 設定 | 既定値 | 用途 |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | このノードに保持する、暗号化された決済レコードの数 |
| `sidecar_max_total_bytes` | 3 GiB | それらのレコードの合計サイズ |
| `sidecar_max_unbound_records_per_sponsor` | `32` | バリデーターが認証する前に 1 つのスポンサーが保持できるレコードの数 |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | バリデーターが認証する前に 1 つのスポンサーが保持できるレコードのサイズ |
| `max_inflight_requests` | `32` | 同時に実行する、同じ種類のリクエストの数 |
| `max_inflight_requests_per_account` | `8` | 同時に実行する、1 つのアカウントのリクエストの数 |

## スナップショット {#snapshot}

このモジュールは、[ワールドステートビュー](/ja/blockchain/world#world-state-view-wsv)のスナップショットの読み取りと書き込みを担当します。

スナップショットには、ワールドステートビューのシリアライズされたチェックポイントが保存されます。これにより、ピアは Kura のすべてのブロックをリプレイせずに再起動できます。Kura は引き続き、永続的なブロック履歴であり、リプレイの信頼できる唯一の情報源です。スナップショットは高速化のための手段です。起動時に、Iroha はスナップショットのメタデータを、設定されたチェーンおよび保存済みのブロックと照合してから、スナップショットを読み込むか、リプレイにフォールバックするかを決定します。

::: tip スナップショットを消去する

スナップショットシステムに問題があり、スナップショットを白紙の状態からやり直したい場合は、[`snapshot.store_dir`](#param-snapshot-store-dir) で指定したディレクトリを削除できます。

:::

### `snapshot.mode` {#param-snapshot-mode}

スナップショットシステムの動作モードです。

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

文字列。指定できる値は次のとおりです：

- `read_write`：Iroha は、[`snapshot.create_every_ms`](#param-snapshot-create-every-ms) で指定した周期でスナップショットを作成します。起動時に、Iroha は既存のスナップショットがあれば読み取り、ブロックストレージに対して最新であることを検証します。
- `readonly`：`read_write` と同様ですが、Iroha はスナップショットを作成しません。
- `disabled`：Iroha は、新しいスナップショットを作成せず、起動時に既存のスナップショットも読み取りません。

</template>
</param-table>

::: code-group

```toml [Config File]
[snapshot]
mode = "readonly"
```

```shell [Environment]
SNAPSHOT_MODE=readonly
```

:::

### `snapshot.create_every_ms` {#param-snapshot-create-every-ms}

スナップショットを作成する頻度です。

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

スナップショットを保存するディレクトリです。`kura.store_dir` を変更してこの設定を省略した場合、ノードはその中の `snapshot` ディレクトリを使用します。

関連項目：[`kura.store_dir`](#param-kura-store-dir)

<param-table type=file-path default-value=./storage/snapshot env=SNAPSHOT_STORE_DIR />

::: code-group

```toml [Config File]
[snapshot]
store_dir = "/path/to/storage"
```

```shell [Environment]
SNAPSHOT_STORE_DIR="/path/to/storage"
```

:::

### 署名とサイズ {#snapshot-signing}

| 設定 | 既定値 | 用途 |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | ノード鍵 | 新しいスナップショットに署名する鍵 |
| `snapshot.verification_public_key` | ノード鍵 | ノードがスナップショットを読み込む前に検証に使用する鍵 |
| `snapshot.max_payload_bytes` | 1 GiB | ノードが読み込むスナップショットの最大サイズ |

## テレメトリ {#telemetry}

`telemetry_profile` は、ノードが行う測定と、それを提供するルートを制御します。`[telemetry]` セクションはこれとは別の任意の設定で、ピアの診断情報を外部のテレメトリコレクターに送信します。

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

文字列。指定できる値は次のとおりです：

- `disabled`：テレメトリなし
- `operator`：メトリクスとステータスのルート
- `extended`：`operator` に加えて、時間のかかるより詳細な測定
- `developer`：`operator` に加えて、開発者向けの出力
- `full`：ビルドが対応するすべての機能

</template>
</param-table>

::: code-group

```toml [Config File]
# "extended" also serves /metrics. The default, "operator", does not.
telemetry_profile = "extended"
```

```shell [Environment]
TELEMETRY_PROFILE=extended
```

:::

### `telemetry.url` {#param-telemetry-url}

テレメトリコレクターの WebSocket URL です。`ws://` または `wss://` で始まる必要があります。

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

再接続するまでに待機する最小時間です。

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

再接続の間隔を延ばすために使用する、2 の指数の最大値です。

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

開発用テレメトリを書き込むファイルパス

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### アラートと整合性 {#telemetry-other}

| 設定 | 既定値 | 用途 |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`、`telemetry.telegram_chat_id` | なし | アラートを Telegram チャットに送信します。両方を設定してください。 |
| `telemetry.telegram_min_level` | なし | `WARN` など、アラートを発生させる最低レベル |
| `telemetry_integrity.enabled` | `true` | エクスポートしたレコードをハッシュで連結し、レコードの欠落を検出できるようにする |
| `telemetry_integrity.state_dir` | なし | 再起動後もハッシュチェーンを保持するディレクトリ |

## ストレージと実行 {#storage-and-execution}

| 設定 | 既定値 | 用途 |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | 頻繁に使用しない状態をディスクに移す |
| `tiered_state.cold_store_root` | なし | その状態を保存するディレクトリ |
| `pipeline.workers` | `0` | トランザクションを準備するスレッドの数。`0` ではノードが選択します。 |
| `pipeline.parallel_apply` | `true` | 競合のないトランザクションを並列に適用する |
| `concurrency.scheduler_max_threads` | `0` | スケジューラーの最大スレッド数。`0` ではすべてのプロセッサーを使用します。Env：`CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`、`accel.enable_metal`、`accel.enable_cuda` | `true` | 利用可能な場合にハードウェアアクセラレーションを使用します。使用しなくても結果は同じです。 |
| `accel.max_gpus` | なし | ノードが使用する GPU の最大数。`0` では使用しません。 |
| `norito.max_archive_len` | 1 GiB | ノードが読み取る Norito アーカイブの最大サイズ。Env：`NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | SM アルゴリズム用のプロセッサー命令：`auto`、`force-enable`、`force-disable` のいずれか。Env：`CRYPTO_SM_INTRINSICS` |

アカウントが署名に使用できるアルゴリズムは、`[crypto]` ではなくジェネシスで定められます。

## ネットワーク時刻 {#nts}

`[nts]` は、ピアの時計を比較します。コンセンサスやブロックのタイムスタンプは変更しません。

| 設定 | 既定値 | 用途 |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | 時計のサンプルを取得する間隔 |
| `nts.max_offset_ms` | `1_000` | ノードが問題を報告する時計のずれ。Env：`NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` は問題をログに記録し、`reject` はさらに、ネットワーク時刻に依存するトランザクションを拒否します。Env：`NTS_ENFORCEMENT_MODE` |

## サービスセクション {#services}

以下の各セクションは、任意のサービスを 1 つずつ設定します。サービスに必要な設定については、リンク先を参照してください。

| セクション | 既定値 | 用途 | 詳細情報 |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | オフ | ファイルの保存、ピン留め、ゲートウェイ | [SoraFS](/ja/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | オン／オフの設定なし（台帳に従う） | ホスティングされたアプリケーションと Inrou 仮想マシン | [Soracloud](/ja/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | オン | Norito ストリーミングの鍵とセッションファイル | [Norito Streaming](/ja/reference/norito.md#norito-streaming) |
| `[gov]` | ジェネシスで固定 | 投票用の資産、デポジット、委員会の規模、投票期間 | [ガバナンス](/ja/blockchain/governance.md) |
| `[oracle]` | ジェネシスで固定 | オラクルの報酬、ペナルティ、承認数 | [設定のソースコード](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`、`[zk]` | `confidential.enabled` で設定 | プライベート資産と証明の検査 | [匿名トランザクション](/ja/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | エンドポイントがない場合はオフ | 外部のリスク評価サービス | [不正監視](/ja/guide/security/fraud-monitoring.md) |
| `[sccp]` | オン | クロスチェーンクライアント用のキーパー | [設定のソースコード](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`、`[content]` | `compute` はオフ | 計算呼び出しとコンテンツのルート | [設定のソースコード](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
