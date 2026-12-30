---
translation_locale: zh-hans
translation_source: /guide/configure/genesis.md
translation_source_hash: 1734b399bf8a913716168f6b88b3e2976190488ed2cdce247b7ce89a6f9a1ec0
translation_status: machine-validated
translation_engine: google-translate+reviewed-delta+claude-opus-5-6+reviewed-first-release-source-amendment
---

# 创世区块 {#genesis}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

创世区块定义链的初始状态。可编辑的源文件是 JSON 清单，而 Iroha 3 节点使用已签名的 Norito 文件。该签名文件中区块的哈希值就是网络 ID，因此创世文件不同的两个网络就是不同的网络，即使它们使用相同的链 ID。

::: details 默认创世源模板（defaults/genesis.template.json）

<<< @/snippets/genesis.json

:::

## 文件 {#files}

上游仓库在 `defaults/genesis.template.json` 中提供了一个不完整的源模板。`.template.json` 文件不能被验证、签名，也不能供节点使用。由 Kagami 生成的网络会将完整的清单和已签名的文件写入输出目录：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

`kagami localnet generate` 和 `kagami network create` 都会写入以下文件：

| 文件 | 内容 | 谁需要它 |
| -------------------------- | ------------------------------------------------------- | --------------------------------------- |
| `genesis.json` | 可编辑的清单 | 创建网络的人 |
| `genesis.signed.nrt` | 已签名的创世区块 | 每个节点 |
| `genesis.expected_hash` | 网络 ID，占一行 | 每个节点和每个客户端 |
| `genesis.public_key` | 用于验证创世区块签名的密钥 | 每个节点，通过 `[genesis]` 配置 |
| `nexus-amx-context.v1.bin` | 签名所涵盖的 SORA Nexus 设置 | 每个节点，用于生成易读的错误消息 |
| `genesis.private_key` | 签名密钥，对于 `network create` 位于 `secrets/` 中 | 仅创建者需要；将其离线保存 |

该目录中生成的 `README.md` 记录了所选配置方案的确切文件和启动命令。

## 对等节点配置 {#peer-configuration}

对等节点在 `[genesis]` 部分中指向已签名的创世文件。对于使用 `kagami network create` 创建的网络，该部分位于共享的 `network.toml` 中：

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "GENESIS_PUBLIC_KEY"
expected_hash_file = "genesis.expected_hash"
```

使用 `expected_hash = "hash:..."` 可将该值直接写入文件。创世文件错误的节点会拒绝启动。

网络中的所有对等节点必须使用一致的已签名创世文件、其预期哈希值和创世公钥。

## 创世区块固定了什么 {#what-genesis-fixes}

创世区块作为区块 1 运行一次。它包含：

- 链 ID 和共识模式，即 `permissioned` 或 `npos`
- 第一批验证节点，以及每个密钥的持有证明
- 出块间隔，之后不能更改
- 第一批账户、资产、权限和链上参数
- 对每个节点的 `nexus`、`gov` 和 `oracle` 配置中共识设置的承诺

验证节点列表必须恰好包含 `3f + 1` 个对等节点，数量为 4 到 31。有关节点如何根据已签名的创世区块检查自己的文件，参见[配置与管理](/zh-hans/guide/configure/overview.md)。

## 签署创世区块 {#signing-genesis}

如果手动编辑清单，在启动对等节点之前对其进行验证和签名：

```bash
mkdir ./signed
kagami genesis validate ./genesis.json
kagami genesis sign ./genesis.json \
  --private-key-file "$GENESIS_PRIVATE_KEY_FILE" \
  --config ./peer0.toml \
  --out-file ./signed/genesis.signed.nrt \
  --expected-hash-out ./signed/genesis.expected_hash \
  --nexus-context-output ./signed/nexus-amx-context.v1.bin
```

`--config` 指定某个验证节点仅所有者可访问的节点文件。传入该文件，使签名涵盖你的节点所使用的设置。该文件不得使用 `extends`。写入一个新目录，因为 Kagami 拒绝替换包含不同 ID 的 `genesis.expected_hash`。将全部三个输出文件复制到每个节点，并将 `genesis.expected_hash` 提供给客户端。每个签名都带有创建时间，因此再次签署同一清单会创建新的网络 ID。

`GENESIS_PRIVATE_KEY_FILE` 必须是由所有者持有、模式为 `0600`、只有一个链接的普通文件，其中包含一个规范的私钥 multihash 和一个结尾换行符。Kagami 会拒绝符号链接，并且绝不接受在命令行中直接传入原始的创世私钥。

在两种共识模式下，清单都必须列出验证节点，并为每个密钥提供持有证明。`kagami localnet generate` 和 `kagami network create` 会自动处理这些细节。

## 重新提交创世区块 {#recommitting-genesis}

对等节点只有在其存储为空时才会提交创世区块。要测试新的创世区块，停止对等节点，并在全新的目录中生成新的本地网络。不要只删除状态目录：生成的验证节点只能声明一次其密钥是新的，此后如果历史记录为空，它会拒绝启动。

你无法在正在运行的网络上替换创世区块。不同的已签名创世区块就是不同的网络，其节点会拒绝旧网络的区块和连接。
