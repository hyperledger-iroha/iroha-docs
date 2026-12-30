---
translation_locale: zh-hant
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# 設定參數 {#configuration-parameters}

本頁列出 `iroha3d` 節點的設定。大多數節點只設定其位址與金鑰，因為其他設定都有預設值。若要了解如何撰寫與組合這些檔案，請先閱讀[設定 Iroha](./index.md)。

- `torii.address` 這樣的名稱表示表格 `[torii]` 中的鍵 `address`。
- **Env** 指明環境變數的名稱。使用 `--config` 啟動的節點會忽略該變數。
- 節點會拒絕包含未知鍵的檔案。
- 這些設定只屬於單一節點。所有驗證節點都必須共用的規則，例如區塊節奏，則來自[創世區塊](/zh-hant/reference/genesis.md)。

部分服務區段的鍵遠比本頁所列的更多。[設定原始碼](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs)定義了所有的鍵。

[[toc]]

## 根層級 {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

鏈的名稱。同一網路的所有節點都使用相同的值，且該值必須與已簽署的創世區塊相符。

將 `chain` 設為維運人員選定的 `ChainId`。使用 1 至 128 個區分大小寫的 ASCII 字元。首尾必須是字母或數字，中間也可使用 `.`、`_`、`:`、`-`。

交易不包含此值，而是包含[網路 ID](#param-genesis-expected-hash)，也就是創世區塊的雜湊，因此為某個網路簽署的交易在另一個網路上無效。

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

對等節點的公鑰。它必須是 ML-DSA-65 或 BLS-normal 金鑰，且同一網路的所有驗證節點都使用相同的演算法。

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

對等節點的私鑰。它必須與 `public_key` 相符。

`private_key` 與 [`private_key_file`](#param-private-key-file) 必須恰好設定其中一個。金鑰檔可避免將機密資料寫入設定。

<param-table env="PRIVATE_KEY">
<template #type>

字串，私鑰的多重雜湊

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

只包含對等節點私鑰、不含其他任何內容的檔案。應只有節點處理程序的擁有者能讀取該檔案。

若已設定 [`data_dir`](#param-data-dir) 且未設定任何金鑰，節點會使用 `<data_dir>/secrets/validator.key`。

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

節點的目錄。檔案中未設定的狀態路徑會置於 `<data_dir>/state/` 之下，金鑰檔則置於 `<data_dir>/secrets/` 之下。相對路徑以設定該路徑的檔案所在目錄為起點。

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

用於選擇[帳戶位址](/zh-hant/reference/i105.md)前綴的數字。Minamoto 使用 `753`，Taira 使用 `369`，您自己的網路則使用其他值。同一網路的所有節點與用戶端都必須使用相同的值。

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

預先定義的受信任對等節點清單。

它們全都必須使用與此節點相同的共識演算法：ML-DSA-65 或 BLS-normal。對於每個驗證節點，還須提供相符的 [`trusted_peers_pop`](#param-trusted-peers-pop) 項目。

<param-table env="TRUSTED_PEERS">
<template #type>

對等節點字串的陣列。已知 P2P 位址時，請使用 `PUBLIC_KEY@ADDRESS`；也接受單獨的 `PUBLIC_KEY`，此時會透過散播的訊息（gossip）探索對等節點位址。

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

作為驗證節點的受信任對等節點的持有證明項目。該證明表明驗證節點持有其公鑰所對應的私鑰。沒有項目的受信任對等節點是觀察者：它會跟隨鏈，但不投票。

<param-table env="TRUSTED_PEERS_POP">
<template #type>

含有 `public_key` 與 `pop_hex` 欄位的物件陣列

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

### 其他根層級設定 {#root-other}

| 設定 | 預設值 | 用途 |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | 由節點金鑰衍生 | 在 SoraNet 傳輸交握中識別節點的 Ed25519 金鑰 |
| `soranet_transport_private_key`、`soranet_transport_private_key_file` | 由節點金鑰衍生 | 該金鑰的私密部分；最多設定其中一個 |
| `telemetry_profile` | `operator` | 請參閱[遙測](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | 在標準輸入關閉時停止節點。僅適用於監督節點的程式 |

## 創世區塊 {#genesis}

首次啟動與重新啟動都必須恰好指定一個創世信任根來源：`genesis.expected_hash` 或 `genesis.expected_hash_file`。產生的節點設定使用後者，指向簽署區塊旁的 `genesis.expected_hash`。複製產生的設定檔時，請保留這項綁定。

### `genesis.file` {#param-genesis-file}

由 `kagami genesis sign` 產生的已簽署創世區塊酬載的檔案路徑。產生的設定檔通常會將它寫為 Norito `.nrt` 檔案。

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

創世金鑰對的公鑰。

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

包含網路 ID 的檔案；網路 ID 是已簽署創世區塊的雜湊。Kagami 會在簽署創世區塊時寫出此檔案。如果節點的創世區塊或已儲存的鏈具有不同的雜湊，節點會拒絕啟動。

節點每次啟動時都需要此設定或 [`genesis.expected_hash`](#param-genesis-expected-hash)。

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

網路 ID 本身，適用於不應參照其他檔案的檔案。請複製 Kagami 寫出的完整值，包括其 `hash:` 前綴與總和檢查碼。

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

未簽署創世資訊清單的選用路徑。節點會在啟動時將其與已簽署的創世區塊比較。

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## 網路 {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

用於共識（sumeragi）與區塊同步（block_sync）的 p2p 通訊位址。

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

點對點位址（外部位址，也就是其他對等節點所看到的位址）。

會散播給已連線的對等節點，讓它們再散播給其他對等節點。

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

接收單一區塊同步訊息的對等節點數量上限。

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

區塊同步訊息之間的時間間隔。最短間隔為 100 毫秒，而 `network.block_gossip_max_period_ms` 設定最長間隔（預設為 30 秒）。

較頻繁的散播可縮短同步時間，但可能使網路過載。

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

單一散播批次訊息中的交易數量上限，最多為 512。

將大小設得較小會使同步時間變長，但在封包遺失率高時很有用。

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

將待處理交易再次傳送給對等節點的週期。新交易會立即轉送，不會等待此週期。

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

對等節點閒置時，經過這段時間後會終止與該對等節點的連線。

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### 連線限制與存取 {#network-limits}

| 設定 | 預設值 | 用途 |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | 無限制 | 同時存在的傳入對等節點連線數 |
| `network.max_total_connections` | 內建限制 | 同時存在的所有對等節點連線數 |
| `network.preauth_timeout_ms` | `30_000` | 新連線證明其身分的時限 |
| `network.preauth_max_connections_per_ip` | `8` | 來自單一 IP 位址且尚未證明身分的連線數 |
| `network.dial_timeout_ms` | `5_000` | 單次傳出連線嘗試的時限 |
| `network.allowlist_only` | `false` | 只接受金鑰列於 `network.allow_keys` 中的對等節點 |
| `network.allow_keys`、`network.deny_keys` | 空 | 要接受或拒絕的對等節點公鑰 |
| `network.allow_cidrs`、`network.deny_cidrs` | 空 | 要接受或拒絕的 IP 位址範圍 |
| `network.max_frame_bytes` | 約 32 MiB | 加密訊息的大小上限。Env：`P2P_MAX_FRAME_BYTES` |

### 傳輸與中繼 {#network-transport}

| 設定 | 預設值 | 用途 |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | 請保持 `false`。對等節點以 TLS over TCP 連線，若設為 `true`，節點會拒絕啟動。Env：`P2P_QUIC` |
| `network.tcp_nodelay` | `true` | 立即傳送小型 TCP 封包，不延遲。Env：`P2P_TCP_NODELAY` |
| `network.p2p_proxy` | 無 | 用於傳出對等節點連線的代理伺服器 |
| `network.relay_mode` | `disabled` | 為無法互相連線的對等節點轉送：`disabled`、`hub`、`spoke` 或 `assist` |
| `network.relay_hub_addresses` | 空 | `spoke` 或 `assist` 節點所連線的中繼集線節點 |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN 服務。請參閱 [SoraNet](/zh-hant/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii 伺服器必須接聽，且用戶端向其發出請求的位址。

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

[Torii 端點](/zh-hant/reference/torii-endpoints.md)所接受的原始請求本文的位元組數上限。

此限制用於防止 DOS 攻擊。

<param-table>
<template #type>

數字（位元組）

</template>
<template #default-value>

`64_000_000`（6,400 萬位元組）

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

查詢在未受存取的情況下可以保留在儲存區中的時間。

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

使用中查詢的數量上限。

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

單一使用者的使用中查詢數量上限。

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### 請求限制 {#torii-limits}

標示為「非常高」的速率限制不會拖慢正常使用。公開節點請設定較低的值。

| 設定 | 預設值 | 用途 |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | 同時存在的 TCP 連線數 |
| `torii.transport.http.max_connections_per_ip` | `64` | 來自單一 IP 位址的 TCP 連線數 |
| `torii.transport.http.max_streams_per_client` | `32` | 單一用戶端的事件串流與 WebSocket 工作階段數 |
| `torii.transport.trusted_proxy_cidrs` | 空 | 以 `X-Forwarded-For` 標頭提供用戶端位址的反向代理伺服器 |
| `torii.preauth_rate_per_ip_per_sec` | 非常高 | 來自單一 IP 位址的每秒請求數 |
| `torii.query_rate_per_authority_per_sec` | 非常高 | 來自單一帳戶的每秒查詢數 |
| `torii.tx_rate_per_authority_per_sec` | 非常高 | 來自單一帳戶的每秒交易數 |
| `torii.query_max_inflight` | `256` | 同時執行的查詢數 |
| `torii.query_heavy_max_inflight` | `64` | 同時執行的高成本查詢數 |
| `torii.app_api_default_list_limit` | `100` | 用戶端未設定限制時，清單回應中的資料列數 |
| `torii.app_api_max_list_limit` | `500` | 用戶端可以請求的資料列數上限 |
| `torii.events_buffer_capacity` | `10_000` | 為速度較慢的串流用戶端保留的事件數 |
| `torii.ws_message_timeout_ms` | `10_000` | 單一 WebSocket 訊息的時限 |

### 身分驗證 {#torii-auth}

請求標頭請參閱[身分驗證一覽](/zh-hant/reference/torii-endpoints.md#authentication-at-a-glance)。

| 設定 | 預設值 | 用途 |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | 接受已簽署的維運人員請求 |
| `torii.operator_signatures.allow_node_key` | `true` | 接受以節點金鑰簽署的請求 |
| `torii.operator_signatures.allowed_public_keys` | 空 | 其他維運人員公鑰 |
| `torii.operator_auth.enabled` | `false` | 另外要求維運人員工作階段，該工作階段以通行金鑰（WebAuthn）開始。工作階段不能取代請求簽章 |
| `torii.operator_auth.tokens` | 空 | 可用來註冊第一把通行金鑰的權杖 |
| `torii.operator_auth.webauthn.rp_id`、`torii.operator_auth.webauthn.origins` | 無 | 通行金鑰所用的網域與網址 |
| `torii.app_auth_max_clock_skew_secs` | `60` | 已簽署帳戶請求所允許的時鐘差異 |
| `torii.app_auth_nonce_ttl_secs` | `300` | 節點記住請求 nonce 的時間長度。必須大於時鐘差異的兩倍 |
| `torii.require_api_token` | `false` | 要求應用程式路由使用 API 權杖 |
| `torii.api_tokens` | 無 | 可接受的 API 權杖 |

### 服務 {#torii-services}

| 設定 | 預設值 | 用途 |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Torii 保存的檔案，例如附件與 webhook 佇列 |
| `torii.transport.https.address` | 無 | 額外的 HTTPS 接聽位址。另須在同一表格中設定 `certificate_chain` 與 `private_key` |
| `torii.cors.enabled`、`torii.cors.allowed_origins` | `false`、空 | 可以呼叫 Torii 的其他網域網頁 |
| `torii.mcp.enabled` | `true` | 供 AI 代理程式使用的 `/v1/mcp` 路由 |
| `torii.mcp.profile` | `read_only` | 代理程式可以使用的工具：`read_only`、`writer` 或 `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect 錢包工作階段。Env：`CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Webhook 路由。Env：`TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | 行動推播通知 |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 付款訊息。Env：`ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | 在背景檢查附件的證明。Env：`TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | 可以使用 Norito 本文的用戶端。請參閱 [Norito](/zh-hant/reference/norito.md) |
| `torii.account_onboarding` | 無 | 讓節點支付建立帳戶費用的表格 |
| `torii.faucet` | 無 | 將測試資產傳送給新帳戶的表格 |

## 日誌記錄器 {#logger}

### `logger.level` {#param-logger-level}

*一般*的日誌詳細程度（更精細的設定請參閱 [`logger.filter`](#param-logger-filter)）。

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

字串，可能的值：

- `TRACE`：所有事件，包括低階操作。
- `DEBUG`：偵錯層級的訊息，有助於診斷。
- `INFO`：一般資訊訊息。
- `WARN`：指出潛在問題的警告。
- `ERROR`：會中斷正常功能，但仍可繼續運作的錯誤。

請選擇最適合您使用情境的層級。如何使用不同日誌層級的更多細節，請參閱 [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels)。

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

除 [`logger.level`](#param-logger-level) 之外的精細日誌篩選條件。可以依*目標*自訂日誌詳細程度。

<param-table type=string env=LOG_FILTER>
<template #type>

字串，由一個或多個以逗號分隔的指示詞組成。每個指示詞都可以有對應的最高詳細程度*層級*，用來啟用（例如*選取*）相符的範圍（span）與事件。Iroha 認為限制較少的層級（例如 `trace` 或 `info`），比限制較多的層級（例如 `error` 或 `warn`）更詳細。

大致而言，指示詞的語法由幾個部分組成：

```
target[span{field=value}]=level
```

更多細節請參閱 [`tracing-subscriber` 文件](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html)。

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

::: info 與 [`logger.level`](#param-logger-level) 的組合

`logger.filter` 與 [`logger.level`](#param-logger-level) *共同*運作，兩者不會互相覆寫。

例如，如果 `logger.level` 設為 `INFO`，而 `logger.filter` 設為 `iroha_core=debug`，產生的篩選條件集合會是 `info,iroha_core=debug`（也就是所有模組為 `info`，`iroha_core` 為 `debug`）。

:::

### `logger.format` {#param-logger-format}

日誌格式。

<param-table default-value=full env=LOG_FORMAT>
<template #type>

字串，可能的值：

- `full`：預設格式器。它會為每個發生的事件輸出可供人閱讀的單行日誌，並在事件的格式化表示之前顯示目前的範圍（span）情境。
- `compact`：預設格式器的變體，針對較短的行長最佳化。目前範圍（span）情境的欄位會附加至格式化事件的欄位之後，且不顯示範圍名稱；詳細程度層級會縮寫為單一字元。
- `pretty`：輸出格外美觀的多行日誌，針對人工閱讀最佳化。它主要用於本機開發與偵錯，或用於命令列應用程式；在這些情境中，日誌的自動分析與精簡儲存不如可讀性與視覺效果重要。
- `json`：輸出以換行分隔的 JSON 日誌。它適用於正式環境中由分析與檢視工具以 JSON 取用結構化日誌的系統。JSON 輸出並未針對人工閱讀最佳化。

更多細節與範例輸出請參閱 [`tracing-subscriber` 文件](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html)。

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

在終端機輸出中使用 ANSI 色彩。`iroha3d` 一律會以其 [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) 選項取代此值，因此請改為設定該選項。

## Kura {#kura}

*Kura* 是 Iroha 的持久儲存引擎（日文的*倉庫*之意）。

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

記憶體中最多會儲存最後 N 個區塊。

較舊的區塊會從記憶體中移除，並在需要時從磁碟載入。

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

Kura 初始化模式。`strict` 是正常且預設的模式：在節點開始運作之前，它會驗證規範歷史、復原構件、輔助索引與儲存用量統計。

`fast` 是緊急的降級服務模式，用於在完整的啟動稽核可能造成服務中斷時，恢復維運可見性。它要求儲存先前已由 `strict` 初始化，並要求目前的快照世代恰好包含五個構件：`snapshot.data`、`snapshot.sha256`、`snapshot.sig`、`snapshot.fast.norito` 與 `snapshot.merkle.json`。限定於特定用途的維運人員簽章會繫結所公告的酬載摘要與有界的資訊清單；該資訊清單會繫結酬載長度、鏈與網路身分、最末高度與雜湊、SCCP 政策雜湊，以及是否存在啟動沿襲。Fast 會拒絕啟動沿襲，並要求持久的 Kura 具有相同且確切的標記、數量與末端邊界。首個發行版本的節點只接受恰好這五個構件，並拒絕任何其他構件數量或檔名集合。

Fast 模式會列出這五個名稱，並以中繼資料綁定負載與 Merkle 檔案，但不會讀取、雜湊、剖析或解碼其內容。它從簽署清單建立最小的 World 與 SORA Nexus 狀態，以唯讀方式映射確切的 Kura 雜湊前綴，並保持快照 World、區塊雜湊陣列、交易歷史、衍生索引及持久復原日誌未開啟。Merkle、標準形式與語意快照稽核，歷史區塊、最終性與 SCCP 對帳，Sumeragi 活動高度復原，合併與查詢日誌，通道清單及合規來源，以 Kura 為後端的 SoraFS 封存，遞迴儲存計量，以及選用服務的對帳程序都仍延後執行。本機交易准入、提議、投票、標準寫入及輔助產生程序維持停用。Kura 本身會拒絕寫入程序啟動與持久修改；處理管線及 FASTPQ 持久化佇列會立即拒絕工作，而不是保留或編碼它。Kura 讀取 APIs 也會停用修復及持久同步行為：暫存附屬檔案不會升格為正式檔案，缺少的通道產物不會發布，進度屏障也不會執行 fsync。Sumeragi 與交易傳播不會啟動。Torii 只提供健康、存活、就緒、對等節點及設定操作；API 版本、狀態、指標，以及所有一般狀態與歷史路由仍不可用。直到以 Strict 模式重新啟動之前，就緒狀態都維持不可用。

只在發生事故時使用 `fast`。服務穩定之後，請停止節點、還原為 `strict`，然後重新啟動，讓每一項延後的檢查與索引重建都在對等節點重新開始產生區塊之前執行。Fast 模式不需要延後的合併日誌，也不會建立、修復、截斷或匯入規範儲存；未發布的後綴與待處理的輔助復原階段會遭到忽略，不會讀取或變更，並留待 Strict 復原。匯入的僅含雜湊的快照沿襲仍無法使用。目前的快照遺失或無效時會立即失敗；Fast 絕不會退而從空的世界狀態重建，也不會透過重放歷史來重建。

<param-table default-value=strict>
<template #type>

字串，可能的值：

- `strict`：完整驗證，並正常產生區塊
- `fast`：範圍受限的緊急啟動；在以 Strict 模式重新啟動之前，對等節點不會產生任何區塊

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

指定儲存區塊的目錄[^paths]。

另請參閱：[`snapshot.store_dir`](#param-snapshot-store-dir)。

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

### 磁碟使用量與持久性 {#kura-durability}

| 設定 | 預設值 | 用途 |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | 區塊儲存的磁碟空間上限；`0` 表示無限制。Env：`KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` 會按固定間隔將寫入內容排清至磁碟；`always` 會在每次寫入後排清。Env：`KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` 的間隔。Env：`KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

用於啟用將新區塊印至主控台的旗標。

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

布林值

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

## 佇列 {#queue}

### `queue.capacity` {#param-queue-capacity}

在佇列中等待的交易數量上限。

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

單一使用者在佇列中等待的交易數量上限。

使用此選項進行節流。

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

如果交易在這段時間之後仍在佇列中，就會遭到捨棄。

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### 其他佇列限制 {#queue-other}

| 設定 | 預設值 | 用途 |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | 佇列中交易的估計記憶體用量 |
| `queue.expired_cull_interval_ms` | `1_000` | 檢查到期交易的時間間隔 |
| `queue.anonymous_ballots.pending_limit` | `1_024` | 已檢查且正在等待區塊的匿名議會選票數。這些選票不占用 `queue.capacity` |

## Sumeragi {#sumeragi}

Sumeragi 是[共識](/zh-hant/blockchain/consensus.md)引擎。共識模式、區塊節奏、委員會與法定人數來自創世區塊與帳本。此處的設定只控制本機節點。

### `sumeragi.role` {#param-sumeragi-role}

節點在共識中的作用。

<param-table default-value=validator>
<template #type>

字串，可能的值：

- `validator`：參與建立區塊與投票
- `observer`：接收區塊，但不投票

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### 金鑰安全 {#sumeragi-key-safety}

驗證節點絕不能為同一步驟簽署兩張不同的票。這些檔案可防止節點在重新啟動後發生這種情況。請勿從備份還原這些檔案。

| 設定 | 預設值 | 用途 |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | 位於 `kura.store_dir` 旁，名稱為 `<name>-sumeragi-records` | 每把共識金鑰已簽署內容的記錄。必須位於 `kura.store_dir` 之外 |
| `sumeragi.installation_log` | 位於 `kura.store_dir` 旁，名稱為 `<name>-sumeragi-installation.log` | 此節點上已安裝金鑰的記錄。必須位於 `records_dir` 之外 |
| `sumeragi.retired_keys` | 空 | 輪替後的舊共識金鑰。請將其永久保留在清單中 |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | 可接受的共識金鑰演算法 |
| `sumeragi.keys.activation_lead_blocks` | `1` | 發布新金鑰與開始使用之間的最少區塊數 |
| `sumeragi.keys.overlap_grace_blocks` | `8` | 新舊金鑰同時有效的區塊數 |

### 覆寫時間設定 {#sumeragi-timing}

節點會依委員會的規模選擇這些值。只有在測量到問題之後才設定其中的值。節點會在啟動時檢查整組設定。

| 設定 | 最多 9 名成員 | 10 名以上成員 | 用途 |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | 視圖的初始時限 |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | 視圖的最長時限 |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | 節點再次傳送其投票之前的時間 |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | 閒置時狀態訊息之間的時間 |
| `sumeragi.build_timeout_ms` | `200` | `200` | 領導者建立區塊的時限 |
| `sumeragi.fetch_retry_ms` | `250` | `500` | 再次請求缺少的區塊本文之前的時間 |
| `sumeragi.sync_batch` | `64` | `64` | 單一同步請求中的項目數 |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | 重複傳送同步請求之前的時間 |
| `sumeragi.max_observers` | `64` | `64` | 節點持續追蹤的觀察者數 |

## SORA Nexus {#nexus}

`[nexus]` 描述網路的通道與資料空間。已簽署的創世區塊固定了此區段的大部分內容，因此值不同的節點會拒絕啟動。只能透過所有節點共用的檔案變更此區段。請參閱[通道與資料空間](/zh-hant/blockchain/lanes-and-dataspaces.md)。

| 設定 | 預設值 | 用途 |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`、`nexus.lane_catalog` | `1`、空 | 網路啟動時的通道 |
| `nexus.dataspace_catalog` | 空 | `universal` 以外的資料空間 |
| `nexus.routing_policy` | 內建 | 將交易送往某條通道的規則 |
| `nexus.autoscale.enabled` | `false` | 隨負載變化新增與移除通道 |
| `nexus.registry.manifest_directory` | 無 | 通道資訊清單檔案的目錄 |
| `nexus.compliance.enabled` | `false` | 依政策檢查通道交易 |
| `nexus.storage.local_budget_bytes` | 無 | 區塊、狀態快照與 SoraFS 資料的總磁碟空間 |

## SORA Nexus 原子私密結算 {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` 限制單一節點用於[隱私結算](/zh-hant/get-started/atomic-private-settlement.md)的儲存空間與請求。這些設定不會啟用此功能，也不會改變鏈所接受的內容。這由鏈上政策決定。

| 設定 | 預設值 | 用途 |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | 此節點上保留的加密結算記錄數 |
| `sidecar_max_total_bytes` | 3 GiB | 這些記錄的總大小 |
| `sidecar_max_unbound_records_per_sponsor` | `32` | 在驗證節點認證之前，單一贊助者可以持有的記錄數 |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | 在驗證節點認證之前，單一贊助者可以持有的記錄大小 |
| `max_inflight_requests` | `32` | 同時執行的同類請求數 |
| `max_inflight_requests_per_account` | `8` | 單一帳戶同時執行的請求數 |

## 快照 {#snapshot}

此模組負責讀取與寫入[世界狀態檢視](/zh-hant/blockchain/world#world-state-view-wsv)的快照。

快照會儲存世界狀態檢視的序列化檢查點，讓對等節點無須重放 Kura 中的每個區塊即可重新啟動。Kura 仍是持久的區塊歷史，也是重放的事實依據；快照則是加速途徑。啟動時，Iroha 會將快照中繼資料與所設定的鏈及已儲存的區塊核對，再決定載入快照或改用重放。

::: tip 清除快照

如果快照系統出現問題，而您想要（就快照而言）從頭開始，可以移除 [`snapshot.store_dir`](#param-snapshot-store-dir) 所指定的目錄。

:::

### `snapshot.mode` {#param-snapshot-mode}

快照系統的運作模式。

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

字串，可能的值：

- `read_write`：Iroha 會依 [`snapshot.create_every_ms`](#param-snapshot-create-every-ms) 指定的週期建立快照。啟動時，Iroha 會讀取現有的快照（如果有），並驗證其是否與區塊儲存保持同步。
- `readonly`：與 `read_write` 類似，但 Iroha 不會建立任何快照。
- `disabled`：Iroha 既不會建立新快照，也不會在啟動時讀取現有快照。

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

建立快照的頻率。

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

儲存快照的目錄。如果您變更 `kura.store_dir` 而未指定此設定，節點會使用其中的 `snapshot` 目錄。

另請參閱：[`kura.store_dir`](#param-kura-store-dir)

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

### 簽署與大小 {#snapshot-signing}

| 設定 | 預設值 | 用途 |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | 節點金鑰 | 用於簽署新快照的金鑰 |
| `snapshot.verification_public_key` | 節點金鑰 | 節點載入快照之前，用於檢查該快照的金鑰 |
| `snapshot.max_payload_bytes` | 1 GiB | 節點可載入的快照大小上限 |

## 遙測 {#telemetry}

`telemetry_profile` 控制節點進行哪些測量，以及由哪些路由提供測量結果。`[telemetry]` 區段是獨立且選用的，用於將對等節點的診斷資料傳送至外部遙測收集器。

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

字串，可能的值：

- `disabled`：無遙測
- `operator`：指標與狀態路由
- `extended`：`operator` 加上速度較慢、更詳細的測量
- `developer`：`operator` 加上開發人員輸出
- `full`：該建置版本支援的所有內容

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

遙測收集器的 WebSocket URL。必須以 `ws://` 或 `wss://` 開頭。

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

重新連線之前等待的最短時間。

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

用於增加重新連線間隔的 2 的最大指數。

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

寫入開發用遙測的檔案路徑

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### 警示與完整性 {#telemetry-other}

| 設定 | 預設值 | 用途 |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`、`telemetry.telegram_chat_id` | 無 | 將警示傳送至 Telegram 聊天室。兩者都要設定 |
| `telemetry.telegram_min_level` | 無 | 觸發警示的最低層級，例如 `WARN` |
| `telemetry_integrity.enabled` | `true` | 以雜湊連結匯出的記錄，讓遺漏的記錄能被察覺 |
| `telemetry_integrity.state_dir` | 無 | 在重新啟動後保留雜湊鏈的目錄 |

## 儲存與執行 {#storage-and-execution}

| 設定 | 預設值 | 用途 |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | 將不常使用的狀態移至磁碟 |
| `tiered_state.cold_store_root` | 無 | 存放該狀態的目錄 |
| `pipeline.workers` | `0` | 準備交易的執行緒數；`0` 表示由節點自行選擇 |
| `pipeline.parallel_apply` | `true` | 平行套用沒有衝突的交易 |
| `concurrency.scheduler_max_threads` | `0` | 排程器執行緒數上限；`0` 表示使用所有處理器。Env：`CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`、`accel.enable_metal`、`accel.enable_cuda` | `true` | 在可用時使用硬體加速。不使用時結果也相同 |
| `accel.max_gpus` | 無 | 節點使用的 GPU 數量上限；`0` 表示不使用 |
| `norito.max_archive_len` | 1 GiB | 節點可讀取的 Norito 封存大小上限。Env：`NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | 用於 SM 演算法的處理器指令：`auto`、`force-enable` 或 `force-disable`。Env：`CRYPTO_SM_INTRINSICS` |

帳戶可用於簽署的演算法由創世區塊決定，而不是由 `[crypto]` 決定。

## 網路時間 {#nts}

`[nts]` 會比較對等節點的時鐘。它不會改變共識或區塊時間戳記。

| 設定 | 預設值 | 用途 |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | 時鐘取樣之間的時間 |
| `nts.max_offset_ms` | `1_000` | 節點回報問題的時鐘差異。Env：`NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` 會將問題記入日誌；`reject` 還會拒絕依賴網路時間的交易。Env：`NTS_ENFORCEMENT_MODE` |

## 服務區段 {#services}

這些區段各自設定一項選用服務。該服務所需的設定，請點選對應的連結查閱。

| 區段 | 預設值 | 用途 | 更多資訊 |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | 關閉 | 檔案儲存、釘選與閘道 | [SoraFS](/zh-hant/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | 沒有開關設定；依帳本而定 | 代管應用程式與 Inrou 虛擬機器 | [Soracloud](/zh-hant/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | 開啟 | Norito 串流的金鑰與工作階段檔案 | [Norito 串流](/zh-hant/reference/norito.md#norito-streaming) |
| `[gov]` | 由創世區塊固定 | 投票資產、保證金、委員會規模與投票期間 | [治理](/zh-hant/blockchain/governance.md) |
| `[oracle]` | 由創世區塊固定 | 預言機的獎勵、懲罰與核准數 | [設定原始碼](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`、`[zk]` | 由 `confidential.enabled` 設定 | 隱私資產與證明檢查 | [匿名交易](/zh-hant/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | 未設定端點時關閉 | 外部風險評估服務 | [詐欺監控](/zh-hant/guide/security/fraud-monitoring.md) |
| `[sccp]` | 開啟 | 跨鏈用戶端的維護程式 | [設定原始碼](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`、`[content]` | `compute` 為關閉 | 運算呼叫與內容路由 | [設定原始碼](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
