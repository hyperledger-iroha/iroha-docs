---
translation_locale: zh-hans
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# 配置参数 {#configuration-parameters}

本页列出 `iroha3d` 节点的设置。大多数节点只需设置自己的地址和密钥，因为其他设置都有默认值。要了解如何编写和组合这些文件，先阅读[配置 Iroha](./index.md)。

- `torii.address` 这样的名称表示 `[torii]` 表中的键 `address`。
- **环境变量**给出对应变量的名称。使用 `--config` 启动的节点会忽略该变量。
- 节点拒绝包含未知键的文件。
- 这些设置只对单个节点有效。所有验证节点必须共享的规则（例如出块间隔）来自[创世区块](/zh-hans/reference/genesis.md)。

某些服务部分的键远多于本页所列。[配置源码](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs)定义了所有键。

[[toc]]

## 根级设置 {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

链的名称。一个网络的所有节点使用相同的值，并且该值必须与已签名的创世区块一致。

将 `chain` 设为运维人员选定的 `ChainId`。使用 1 至 128 个区分大小写的 ASCII 字符。首尾必须是字母或数字，中间还可以使用 `.`、`_`、`:`、`-`。

交易不包含该值，而是包含[网络 ID](#param-genesis-expected-hash)，即创世区块的哈希值。因此，为一个网络签名的交易在另一个网络上无效。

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

对等节点的公钥。它必须是 ML-DSA-65 或 BLS-normal 密钥，并且一个网络的所有验证节点使用相同的算法。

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

对等节点的私钥。它必须与 `public_key` 匹配。

`private_key` 和 [`private_key_file`](#param-private-key-file) 必须且只能设置其中一个。使用密钥文件可以避免将机密信息写入配置。

<param-table env="PRIVATE_KEY">
<template #type>

字符串，私钥 multihash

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

仅包含对等节点私钥、不含其他内容的文件。只有节点进程的所有者才应能够读取该文件。

如果设置了 [`data_dir`](#param-data-dir) 且未配置任何密钥，节点使用 `<data_dir>/secrets/validator.key`。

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

节点的目录。文件中未设置的状态路径位于 `<data_dir>/state/` 之下，密钥文件位于 `<data_dir>/secrets/` 之下。相对路径以设置该路径的文件所在目录为起点。

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

用于选择[账户地址](/zh-hans/reference/i105.md)前缀的数字。Minamoto 使用 `753`，Taira 使用 `369`，你自己的网络使用其他值。一个网络的所有节点和客户端必须使用相同的值。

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

预定义的受信任对等节点列表。

它们都必须使用与该节点相同的共识算法：ML-DSA-65 或 BLS-normal。还要为每个验证节点提供匹配的 [`trusted_peers_pop`](#param-trusted-peers-pop) 条目。

<param-table env="TRUSTED_PEERS">
<template #type>

对等节点字符串数组。如果已知 P2P 地址，使用 `PUBLIC_KEY@ADDRESS`；也接受不带地址的 `PUBLIC_KEY`，此时通过 gossip 发现对等节点的地址。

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

受信任对等节点中各验证节点的持有证明条目。该证明表明验证节点持有其公钥对应的私钥。没有条目的受信任对等节点是观察节点：它跟随链，但不投票。

<param-table env="TRUSTED_PEERS_POP">
<template #type>

对象数组，每个对象包含 `public_key` 和 `pop_hex` 字段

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

### 其他根级设置 {#root-other}

| 设置 | 默认值 | 用途 |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | 由节点密钥派生 | 在 SoraNet 传输握手中标识节点的 Ed25519 密钥 |
| `soranet_transport_private_key`、`soranet_transport_private_key_file` | 由节点密钥派生 | 该密钥的私钥部分；最多设置其中一个 |
| `telemetry_profile` | `operator` | 参见[遥测](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | 标准输入关闭时停止节点。仅供监管节点的程序使用 |

## 创世区块 {#genesis}

首次启动和重启都必须且只能使用一个创世信任根来源：`genesis.expected_hash` 或 `genesis.expected_hash_file`。生成的节点配置采用后者，指向签名区块旁的 `genesis.expected_hash` 文件。复制生成的配置时，应保留此绑定。

### `genesis.file` {#param-genesis-file}

由 `kagami genesis sign` 生成的已签名创世区块载荷的文件路径。生成的配置通常将其写为 Norito `.nrt` 文件。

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

创世区块密钥对的公钥。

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

包含网络 ID 的文件，网络 ID 即已签名创世区块的哈希值。Kagami 在签署创世区块时写入该文件。如果节点的创世区块或已存储的链具有不同的哈希值，节点拒绝启动。

节点每次启动时都需要该设置或 [`genesis.expected_hash`](#param-genesis-expected-hash)。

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

网络 ID 本身，适用于不应引用其他文件的配置文件。复制 Kagami 写入的完整值，包括 `hash:` 前缀和校验和。

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

未签名创世清单的可选路径。节点在启动时将其与已签名的创世区块进行比较。

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## 网络 {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

用于共识（sumeragi）和区块同步（block_sync）的 p2p 通信地址。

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

点对点地址（外部地址，即其他对等节点所看到的地址）。

该地址会通过 gossip 传播给已连接的对等节点，以便它们再将其传播给其他对等节点。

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

接收同一条区块同步消息的对等节点的最大数量。

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

两次区块同步消息之间的时间间隔。最短间隔为 100 毫秒，最长间隔由 `network.block_gossip_max_period_ms` 设置（默认 30 秒）。

更频繁的 gossip 传播可以缩短同步时间，但可能使网络过载。

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

一条 gossip 批次消息中的最大交易数，上限为 512。

较小的值会延长同步时间，但在丢包率较高时很有用。

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

再次向对等节点发送待处理交易的周期。新交易会立即转发，不等待该周期。

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

如果对等节点空闲，经过这段时间后终止与它的连接。

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### 连接限制与访问控制 {#network-limits}

| 设置 | 默认值 | 用途 |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | 无限制 | 同时存在的对等节点传入连接数 |
| `network.max_total_connections` | 内置限制 | 同时存在的对等节点连接总数 |
| `network.preauth_timeout_ms` | `30_000` | 新连接证明其身份的时限 |
| `network.preauth_max_connections_per_ip` | `8` | 来自同一 IP 地址且尚未证明身份的连接数 |
| `network.dial_timeout_ms` | `5_000` | 单次传出连接尝试的时限 |
| `network.allowlist_only` | `false` | 只接受密钥位于 `network.allow_keys` 中的对等节点 |
| `network.allow_keys`、`network.deny_keys` | 空 | 要接受或拒绝的对等节点公钥 |
| `network.allow_cidrs`、`network.deny_cidrs` | 空 | 要接受或拒绝的 IP 地址范围 |
| `network.max_frame_bytes` | 约 32 MiB | 加密消息的最大大小。环境变量：`P2P_MAX_FRAME_BYTES` |

### 传输与中继 {#network-transport}

| 设置 | 默认值 | 用途 |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | 保持 `false`。对等节点使用基于 TCP 的 TLS 连接，设为 `true` 时节点拒绝启动。环境变量：`P2P_QUIC` |
| `network.tcp_nodelay` | `true` | 无延迟地发送小型 TCP 数据包。环境变量：`P2P_TCP_NODELAY` |
| `network.p2p_proxy` | 无 | 对等节点传出连接使用的代理 |
| `network.relay_mode` | `disabled` | 为无法相互连接的对等节点转发消息：`disabled`、`hub`、`spoke` 或 `assist` |
| `network.relay_hub_addresses` | 空 | `spoke` 或 `assist` 节点所连接的中继枢纽 |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN 服务。参见 [SoraNet](/zh-hans/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii 服务器必须监听的地址，客户端向该地址发出请求。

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

[Torii 端点](/zh-hans/reference/torii-endpoints.md)所接受的原始请求体的最大字节数。

此限制用于防止 DOS 攻击。

<param-table>
<template #type>

数字（字节数）

</template>
<template #default-value>

`64_000_000`（6400 万字节）

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

查询在未被访问的情况下可以在存储中保留的时间。

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

实时查询数量的上限。

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

单个用户的实时查询数量上限。

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### 请求限制 {#torii-limits}

标为“非常高”的速率限制不会减慢正常使用。对于公共节点，应设置较低的值。

| 设置 | 默认值 | 用途 |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | 同时存在的 TCP 连接数 |
| `torii.transport.http.max_connections_per_ip` | `64` | 来自同一 IP 地址的 TCP 连接数 |
| `torii.transport.http.max_streams_per_client` | `32` | 单个客户端的事件流和 WebSocket 会话数 |
| `torii.transport.trusted_proxy_cidrs` | 空 | 由其 `X-Forwarded-For` 标头提供客户端地址的反向代理 |
| `torii.preauth_rate_per_ip_per_sec` | 非常高 | 来自同一 IP 地址的每秒请求数 |
| `torii.query_rate_per_authority_per_sec` | 非常高 | 来自同一账户的每秒查询数 |
| `torii.tx_rate_per_authority_per_sec` | 非常高 | 来自同一账户的每秒交易数 |
| `torii.query_max_inflight` | `256` | 同时运行的查询数 |
| `torii.query_heavy_max_inflight` | `64` | 同时运行的高开销查询数 |
| `torii.app_api_default_list_limit` | `100` | 客户端未设置限制时，列表响应中的行数 |
| `torii.app_api_max_list_limit` | `500` | 客户端可以请求的最大行数 |
| `torii.events_buffer_capacity` | `10_000` | 为接收较慢的流客户端保留的事件数 |
| `torii.ws_message_timeout_ms` | `10_000` | 单条 WebSocket 消息的时限 |

### 身份验证 {#torii-auth}

有关请求标头，参见[身份验证概览](/zh-hans/reference/torii-endpoints.md#authentication-at-a-glance)。

| 设置 | 默认值 | 用途 |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | 接受已签名的运维请求 |
| `torii.operator_signatures.allow_node_key` | `true` | 接受使用节点密钥签名的请求 |
| `torii.operator_signatures.allowed_public_keys` | 空 | 其他运维公钥 |
| `torii.operator_auth.enabled` | `false` | 额外要求运维会话，该会话通过通行密钥（WebAuthn）启动。会话不能替代请求签名 |
| `torii.operator_auth.tokens` | 空 | 可以注册首个通行密钥的令牌 |
| `torii.operator_auth.webauthn.rp_id`、`torii.operator_auth.webauthn.origins` | 无 | 用于通行密钥的域名和网址 |
| `torii.app_auth_max_clock_skew_secs` | `60` | 已签名的账户请求所允许的时钟偏差 |
| `torii.app_auth_nonce_ttl_secs` | `300` | 节点记住请求 nonce 的时长。必须大于时钟偏差的两倍 |
| `torii.require_api_token` | `false` | 要求应用路由提供 API 令牌 |
| `torii.api_tokens` | 无 | 可接受的 API 令牌 |

### 服务 {#torii-services}

| 设置 | 默认值 | 用途 |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Torii 保存的文件，例如附件和 webhook 队列 |
| `torii.transport.https.address` | 无 | 额外的 HTTPS 监听器。还要在同一个表中设置 `certificate_chain` 和 `private_key` |
| `torii.cors.enabled`、`torii.cors.allowed_origins` | `false`，空 | 可以调用 Torii 的其他域名上的网页 |
| `torii.mcp.enabled` | `true` | 供 AI 智能体使用的 `/v1/mcp` 路由 |
| `torii.mcp.profile` | `read_only` | 智能体可以使用的工具：`read_only`、`writer` 或 `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect 钱包会话。环境变量：`CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Webhook 路由。环境变量：`TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | 移动端推送通知 |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 支付报文。环境变量：`ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | 对附件进行后台证明检查。环境变量：`TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | 可以使用 Norito 请求体的客户端。参见 [Norito](/zh-hans/reference/norito.md) |
| `torii.account_onboarding` | 无 | 允许节点付费创建账户的表 |
| `torii.faucet` | 无 | 用于向新账户发送测试资产的表 |

## 日志记录器 {#logger}

### `logger.level` {#param-logger-level}

*总体*日志详细程度（更精细的配置参见 [`logger.filter`](#param-logger-filter)）。

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

字符串，可能的值：

- `TRACE`：所有事件，包括低层操作。
- `DEBUG`：调试级别的消息，有助于诊断。
- `INFO`：一般信息性消息。
- `WARN`：表示潜在问题的警告。
- `ERROR`：干扰正常功能但允许继续运行的错误。

选择最适合你的使用场景的级别。有关如何使用不同日志级别的更多详情，参见 [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels)。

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

在 [`logger.level`](#param-logger-level) 之外使用的更精细的日志过滤器。可以按 *target* 自定义日志详细程度。

<param-table type=string env=LOG_FILTER>
<template #type>

字符串，由一条或多条以逗号分隔的过滤规则组成。每条规则可以有对应的最高详细*级别*，用于启用（即*选择*）匹配的 span 和事件。Iroha 认为限制较少的级别（例如 `trace` 或 `info`）比限制较多的级别（例如 `error` 或 `warn`）更详细。

概括而言，规则的语法由以下几个部分组成：

```
target[span{field=value}]=level
```

更多详情参见 [`tracing-subscriber` 文档](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html)。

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

::: info 与 [`logger.level`](#param-logger-level) 组合使用

`logger.filter` 与 [`logger.level`](#param-logger-level) *共同*起作用，两者互不覆盖。

例如，如果将 `logger.level` 设为 `INFO`，并将 `logger.filter` 设为 `iroha_core=debug`，则最终的过滤器集合为 `info,iroha_core=debug`（即所有模块使用 `info`，`iroha_core` 使用 `debug`）。

:::

### `logger.format` {#param-logger-format}

日志格式。

<param-table default-value=full env=LOG_FORMAT>
<template #type>

字符串，可能的值：

- `full`：默认格式化器。它为发生的每个事件输出便于阅读的单行日志，并在事件的格式化表示之前显示当前的 span 上下文。
- `compact`：默认格式化器的变体，针对较短的行长进行了优化。当前 span 上下文中的字段会附加到格式化后的事件字段之后，并且不显示 span 名称；详细级别缩写为单个字符。
- `pretty`：输出极为美观的多行日志，针对人工阅读进行了优化。它主要用于本地开发和调试，或用于命令行应用程序；在这些场景中，日志的自动分析和紧凑存储不如可读性和视觉效果重要。
- `json`：输出以换行符分隔的 JSON 日志。它用于生产环境，供以 JSON 形式使用结构化日志的分析工具和查看工具处理。JSON 输出未针对人工阅读进行优化。

更多详情和输出示例参见 [`tracing-subscriber` 文档](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html)。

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

在终端输出中使用 ANSI 颜色。`iroha3d` 始终使用其 [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) 选项替换该值，因此应改为设置该选项。

## Kura {#kura}

*Kura* 是 Iroha 的持久化存储引擎（日语中意为*仓库*）。

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

内存中最多存储最后 N 个区块。

较早的区块会从内存中移除，并在需要时从磁盘加载。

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

Kura 初始化模式。`strict` 是正常的默认模式：在节点变为活动状态之前，它会验证规范历史、恢复构件、辅助索引和存储统计。

`fast` 是一种紧急的降级服务模式，用于在完整的启动审计可能导致服务中断时恢复运维可见性。它要求存储此前已由 `strict` 初始化，并且当前的快照代恰好包含五个构件：`snapshot.data`、`snapshot.sha256`、`snapshot.sig`、`snapshot.fast.norito` 和 `snapshot.merkle.json`。采用域分隔的运维签名会绑定所公布的载荷摘要和有界清单；清单绑定载荷长度、链/网络标识、末端高度/哈希值、SCCP 策略哈希值，以及是否存在引导沿袭。Fast 拒绝引导沿袭，并要求持久化的 Kura 具有完全相同的标记/数量/链尖边界。首个发布版本的节点只接受这五个构件，并拒绝任何其他构件数量或文件名集合。

Fast 清点这五个名称，并通过元数据绑定载荷文件和 Merkle 文件，但不读取、计算哈希、解析或解码文件内容。它根据已签名清单构建最小化的 World 和 SORA Nexus 状态，以只读方式映射准确的 Kura 哈希前缀，并保持快照 World、区块哈希数组、交易历史、派生索引和持久恢复日志未打开。Merkle 校验、快照规范性与语义审计、历史区块/最终性/SCCP 对账、Sumeragi 活跃高度恢复、合并和查询日志、执行通道清单与合规源、Kura 支撑的 SoraFS 归档、递归存储统计，以及可选服务对账均继续延后。本地交易准入、提议、投票、规范写入和辅助生产者仍被禁用。Kura 自身拒绝启动写入器及持久变更；流水线和 FASTPQ 持久化队列立即拒绝工作，不会保留或编码它。Kura 读取 APIs 也禁用修复及持久性同步：不会提升临时辅助记录，不会发布缺失的执行通道工件，也不会对进度屏障执行 fsync。Sumeragi 和交易传播不会启动。Torii 仅开放健康、存活、就绪、对等节点和配置操作；API 版本、状态、指标以及所有普通状态/历史路由仍不可用。就绪状态会一直不可用，直到以 Strict 模式重启。

仅在发生事故时使用 `fast`。服务稳定后，停止节点，恢复为 `strict`，然后重新启动，使所有推迟的检查和索引重建在对等节点重新开始产生区块之前运行。Fast 模式不要求提供已推迟的合并日志，也不会创建、修复、截断或导入规范存储；未发布的后缀和待处理的辅助恢复阶段会被忽略，既不读取也不更改，留待 Strict 恢复。导入的仅含哈希值的快照沿袭仍不可用。如果当前快照缺失或无效，会立即失败；Fast 绝不会回退到从空 World 重建或通过历史重放重建。

<param-table default-value=strict>
<template #type>

字符串，可能的值：

- `strict`：完整验证，并正常产生区块
- `fast`：有界的紧急启动；在以 Strict 模式重启之前，对等节点不产生任何区块

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

指定存储区块的目录[^paths]。

另请参见：[`snapshot.store_dir`](#param-snapshot-store-dir)。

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

### 磁盘使用与持久性 {#kura-durability}

| 设置 | 默认值 | 用途 |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | 区块存储可使用的最大磁盘空间；`0` 表示无限制。环境变量：`KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` 按时间间隔将写入刷新到磁盘；`always` 在每次写入后刷新。环境变量：`KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` 的时间间隔。环境变量：`KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

用于启用将新区块输出到控制台的标志。

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

布尔值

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

## 队列 {#queue}

### `queue.capacity` {#param-queue-capacity}

队列中等待的交易数量上限。

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

单个用户在队列中等待的交易数量上限。

使用此选项进行限流。

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

如果经过这段时间后交易仍在队列中，则将其丢弃。

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### 其他队列限制 {#queue-other}

| 设置 | 默认值 | 用途 |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | 排队交易的估计内存用量 |
| `queue.expired_cull_interval_ms` | `1_000` | 两次过期交易检查之间的时间 |
| `queue.anonymous_ballots.pending_limit` | `1_024` | 已检查并等待进入区块的匿名议会选票数。它们不占用 `queue.capacity` |

## Sumeragi {#sumeragi}

Sumeragi 是[共识](/zh-hans/blockchain/consensus.md)引擎。共识模式、出块间隔、委员会和法定人数由创世区块和账本决定。此处的设置只控制本地节点。

### `sumeragi.role` {#param-sumeragi-role}

节点在共识中的职责。

<param-table default-value=validator>
<template #type>

字符串，可能的值：

- `validator`：参与构建区块和投票
- `observer`：接收区块，但不投票

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### 密钥安全 {#sumeragi-key-safety}

验证节点绝不能针对同一步骤签署两个不同的投票。以下文件可以在重启后防止出现这种情况。不要从备份中恢复这些文件。

| 设置 | 默认值 | 用途 |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | 与 `kura.store_dir` 相邻，名为 `<name>-sumeragi-records` | 每个共识密钥所签署内容的记录。必须位于 `kura.store_dir` 之外 |
| `sumeragi.installation_log` | 与 `kura.store_dir` 相邻，名为 `<name>-sumeragi-installation.log` | 该节点上已安装密钥的记录。必须位于 `records_dir` 之外 |
| `sumeragi.retired_keys` | 空 | 轮换后的旧共识密钥。将它们永久保留在列表中 |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | 可接受的共识密钥算法 |
| `sumeragi.keys.activation_lead_blocks` | `1` | 从发布新密钥到使用该密钥之间的最少区块数 |
| `sumeragi.keys.overlap_grace_blocks` | `8` | 新旧密钥同时有效的区块数 |

### 覆盖时序设置 {#sumeragi-timing}

节点根据委员会的规模选择这些值。仅在通过测量确认存在问题后才设置其中的值。节点在启动时检查整组值。

| 设置 | 最多 9 个成员 | 10 个或更多成员 | 用途 |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | 视图的初始时限 |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | 视图的最长时限 |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | 节点再次发送其投票前的等待时间 |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | 空闲时两次状态消息之间的时间 |
| `sumeragi.build_timeout_ms` | `200` | `200` | 领导者构建区块的时限 |
| `sumeragi.fetch_retry_ms` | `250` | `500` | 再次请求缺失的区块体前的等待时间 |
| `sumeragi.sync_batch` | `64` | `64` | 一次同步请求中的条目数 |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | 重复发送同步请求前的等待时间 |
| `sumeragi.max_observers` | `64` | `64` | 节点跟踪的观察节点数 |

## SORA Nexus {#nexus}

`[nexus]` 描述网络的通道和数据空间。已签名的创世区块固定了该部分的大多数内容，因此值不同的节点会拒绝启动。只能通过所有节点共享的文件更改该部分。参见[通道与数据空间](/zh-hans/blockchain/lanes-and-dataspaces.md)。

| 设置 | 默认值 | 用途 |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`、`nexus.lane_catalog` | `1`，空 | 网络启动时的通道 |
| `nexus.dataspace_catalog` | 空 | 除 `universal` 之外的数据空间 |
| `nexus.routing_policy` | 内置 | 将交易发送到通道的规则 |
| `nexus.autoscale.enabled` | `false` | 随负载变化添加和移除通道 |
| `nexus.registry.manifest_directory` | 无 | 通道清单文件的目录 |
| `nexus.compliance.enabled` | `false` | 根据策略检查通道交易 |
| `nexus.storage.local_budget_bytes` | 无 | 区块、状态快照和 SoraFS 数据的磁盘空间总量 |

## SORA Nexus 原子私有结算 {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` 限制单个节点用于[隐私结算](/zh-hans/get-started/atomic-private-settlement.md)的存储和请求。这些设置既不启用该功能，也不改变链所接受的内容，后者由链上策略决定。

| 设置 | 默认值 | 用途 |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | 该节点上保存的加密结算记录数 |
| `sidecar_max_total_bytes` | 3 GiB | 这些记录的总大小 |
| `sidecar_max_unbound_records_per_sponsor` | `32` | 在验证节点认证之前，单个赞助方可以持有的记录数 |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | 在验证节点认证之前，单个赞助方可以持有的记录大小 |
| `max_inflight_requests` | `32` | 同时运行的同类请求数 |
| `max_inflight_requests_per_account` | `8` | 同时运行的单个账户的请求数 |

## 快照 {#snapshot}

该模块负责读取和写入[世界状态视图](/zh-hans/blockchain/world#world-state-view-wsv)的快照。

快照存储世界状态视图的序列化检查点，使对等节点无需从 Kura 重放每个区块即可重新启动。Kura 仍是持久化的区块历史，也是重放的权威来源；快照是一种加速手段。启动时，Iroha 会先根据配置的链和已存储的区块检查快照元数据，再决定是加载快照还是回退到重放。

::: tip 清除快照

如果快照系统出现问题，而你想从头开始（就快照而言），可以删除由 [`snapshot.store_dir`](#param-snapshot-store-dir) 指定的目录。

:::

### `snapshot.mode` {#param-snapshot-mode}

快照系统的运行模式。

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

字符串，可能的值：

- `read_write`：Iroha 按照 [`snapshot.create_every_ms`](#param-snapshot-create-every-ms) 指定的周期创建快照。启动时，Iroha 会读取现有快照（如果有），并验证它与区块存储保持同步。
- `readonly`：与 `read_write` 类似，但 Iroha 不创建任何快照。
- `disabled`：Iroha 既不创建新快照，也不在启动时读取现有快照。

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

创建快照的频率。

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

存储快照的目录。如果更改了 `kura.store_dir` 但未设置该项，节点使用前者内部的 `snapshot` 目录。

另请参见：[`kura.store_dir`](#param-kura-store-dir)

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

### 签名与大小 {#snapshot-signing}

| 设置 | 默认值 | 用途 |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | 节点密钥 | 用于签署新快照的密钥 |
| `snapshot.verification_public_key` | 节点密钥 | 节点加载快照之前用于检查该快照的密钥 |
| `snapshot.max_payload_bytes` | 1 GiB | 节点可加载的最大快照 |

## 遥测 {#telemetry}

`telemetry_profile` 控制节点进行哪些测量，以及由哪些路由提供测量结果。`[telemetry]` 部分是独立且可选的，它将对等节点的诊断信息发送到外部遥测收集器。

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

字符串，可能的值：

- `disabled`：无遥测
- `operator`：指标和状态路由
- `extended`：`operator` 的内容，以及较慢但更详细的测量
- `developer`：`operator` 的内容，以及面向开发者的输出
- `full`：该构建支持的全部内容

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

遥测收集器的 WebSocket URL。必须以 `ws://` 或 `wss://` 开头。

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

重新连接之前等待的最短时间。

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

用于增加重新连接间隔的 2 的最大指数。

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

用于写入开发遥测数据的文件路径

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### 告警与完整性 {#telemetry-other}

| 设置 | 默认值 | 用途 |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`、`telemetry.telegram_chat_id` | 无 | 将告警发送到 Telegram 聊天。两者都要设置 |
| `telemetry.telegram_min_level` | 无 | 触发告警的最低级别，例如 `WARN` |
| `telemetry_integrity.enabled` | `true` | 用哈希值链接导出的记录，使缺失的记录能够被发现 |
| `telemetry_integrity.state_dir` | 无 | 重启后仍保留哈希链的目录 |

## 存储与执行 {#storage-and-execution}

| 设置 | 默认值 | 用途 |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | 将不常使用的状态移动到磁盘 |
| `tiered_state.cold_store_root` | 无 | 存放该状态的目录 |
| `pipeline.workers` | `0` | 准备交易的线程数；`0` 表示由节点选择 |
| `pipeline.parallel_apply` | `true` | 并行应用没有冲突的交易 |
| `concurrency.scheduler_max_threads` | `0` | 最大调度器线程数；`0` 表示使用所有处理器。环境变量：`CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`、`accel.enable_metal`、`accel.enable_cuda` | `true` | 在可用时使用硬件加速。不使用硬件加速时，结果相同 |
| `accel.max_gpus` | 无 | 节点最多使用的 GPU 数量；`0` 表示不使用 |
| `norito.max_archive_len` | 1 GiB | 节点可读取的最大 Norito 归档。环境变量：`NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | 用于 SM 算法的处理器指令：`auto`、`force-enable` 或 `force-disable`。环境变量：`CRYPTO_SM_INTRINSICS` |

账户可以使用的签名算法由创世区块决定，而不是由 `[crypto]` 决定。

## 网络时间 {#nts}

`[nts]` 比较各对等节点的时钟。它不会改变共识或区块时间戳。

| 设置 | 默认值 | 用途 |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | 两次时钟采样之间的时间 |
| `nts.max_offset_ms` | `1_000` | 节点开始报告问题的时钟偏差。环境变量：`NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` 将问题写入日志；`reject` 还会拒绝依赖网络时间的交易。环境变量：`NTS_ENFORCEMENT_MODE` |

## 服务部分 {#services}

以下每个部分配置一项可选服务。通过链接查看该服务所需的设置。

| 部分 | 默认值 | 用途 | 更多信息 |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | 关闭 | 文件存储、固定和网关 | [SoraFS](/zh-hans/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | 无开关设置，由账本决定 | 托管应用和 Inrou 虚拟机 | [Soracloud](/zh-hans/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | 开启 | Norito 流式传输的密钥和会话文件 | [Norito 流式传输](/zh-hans/reference/norito.md#norito-streaming) |
| `[gov]` | 由创世区块固定 | 投票资产、押金、委员会规模和投票期 | [治理](/zh-hans/blockchain/governance.md) |
| `[oracle]` | 由创世区块固定 | 预言机奖励、处罚和批准数量 | [配置源码](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`、`[zk]` | 由 `confidential.enabled` 设置 | 隐私资产和证明检查 | [匿名交易](/zh-hans/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | 未设置端点时关闭 | 外部风险评估服务 | [欺诈监控](/zh-hans/guide/security/fraud-monitoring.md) |
| `[sccp]` | 开启 | 跨链客户端的维护程序 | [配置源码](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`、`[content]` | `compute` 关闭 | 计算调用和内容路由 | [配置源码](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
