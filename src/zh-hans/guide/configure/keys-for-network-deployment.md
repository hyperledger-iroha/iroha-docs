---
translation_locale: zh-hans
translation_source: /guide/configure/keys-for-network-deployment.md
translation_source_hash: d92050e0023cd96d0f477afdef35bbfa854482e3e9f135011918de8c3d57a261
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex-semantic-review
---

# 网络部署密钥 {#keys-for-network-deployment}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

每个网络都需要为客户端、验证节点、对等节点连接和创世区块签名准备各不相同的密钥材料。本页列出这些密钥、各自的存放位置以及创建方法。

## 密钥的用途 {#where-keys-are-used}

| 密钥 | 算法 | 私钥位置 | 公钥位置 |
| --------------------- | --------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| 验证节点身份 | BLS-normal 或 ML-DSA-65 | `<data_dir>/secrets/validator.key` | 节点文件中的 `public_key`，以及 `network.toml` 中的 `trusted_peers` |
| 传输身份 | Ed25519 | `<data_dir>/secrets/transport.key` | 从私钥派生 |
| 流式传输身份 | Ed25519 | `<data_dir>/secrets/streaming.key` | 从私钥派生 |
| 创世区块签名密钥 | ML-DSA-65 或 Ed25519 | 所创建网络的 `secrets/genesis.private_key` | `network.toml` 中的 `[genesis].public_key` |
| 客户端账户密钥 | 网络允许的任何算法 | `client.toml` 中的 `private_key_file` 或 `private_key` | `[account].public_key`，以及链上注册的账户 |

节点文件不包含私钥。只有当密钥文件是仅有一个链接、且只有其所有者可读的普通文件时，`iroha3d` 才会接受它。首次启动时，它会创建缺失的传输密钥或流式传输密钥。它从不创建或替换 `validator.key`。

每个验证节点在 `trusted_peers_pop` 中还有一份持有证明。它证明运维人员持有该验证节点的私钥。两种共识模式都要求每个验证节点提供一份：

```toml
trusted_peers = ["ea0130...@203.0.113.7:1337"]
trusted_peers_pop = [
  { public_key = "ea0130...", pop_hex = "..." },
]
```

没有证明的受信任对等节点是观察节点。如果列表为空，则没有验证节点。

## 本地网络 {#local-networks}

对于本地部署或测试部署，让 Kagami 一起生成所有这些文件：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

## 独立机器上的网络 {#networks-on-separate-machines}

在将要使用这些密钥的机器上，创建每个验证节点的密钥。在每台主机上运行：

```bash
kagami node init --dir ./node --public-address 203.0.113.7:1337
```

该命令将三个节点密钥写入 `./node/secrets/`，并将初始配置写入 `./node/config.toml`。它拒绝替换现有密钥。输出的最后几行包含一个 `validator:` 行，其中只有公开值。将该行发送给创建网络的人，由其运行：

```bash
kagami network create --out-dir ./network \
  --validator "$VALIDATOR_A" --validator "$VALIDATOR_B" \
  --validator "$VALIDATOR_C" --validator "$VALIDATOR_D"
```

此命令在 `./network/secrets/` 中创建创世区块签名密钥和运维人员账户密钥。切勿分发该目录。每个节点所需的文件都不包含私钥。完整步骤（包括首次启动）参见[对等节点管理](/zh-hans/guide/configure/peer-management.md#create-the-first-validators)。

要为现有的 SORA Nexus 网络准备观察节点，使用引导流程：

```bash
kagami wizard
```

## 生成单独的密钥对 {#generate-individual-key-pairs}

使用 `kagami keys` 生成独立的密钥材料：

```bash
kagami keys --algorithm ed25519 \
  --out-dir ./client-key
```

如果不指定 `--algorithm`，该命令会创建 ML-DSA-65 密钥。

对于验证节点密钥材料，应包含持有证明。`--pop` 适用于 `bls_normal` 和 `ml-dsa`：

```bash
kagami keys --algorithm bls_normal --pop \
  --out-dir ./validator-key
```

只有在需要可重现的开发测试数据时，才使用 `--seed-hex`，并提供一个恰好 32 字节的十六进制机密值。对于生产部署，省略该标志，使 Kagami 使用操作系统提供的随机数，然后将未加密的私钥导出文件移入经批准的保管边界。该命令绝不会输出私钥。

## 对等节点一致性 {#peer-consistency}

所有验证节点必须就相同的已签名创世区块、受信任对等节点公钥和验证节点持有证明保持一致。为每个节点提供相同的 `network.toml` 即可确保这一点。只要有一个对等节点密钥缺失或不匹配，就可能导致网络无法启动或无法达成共识。

一个网络至少需要四个验证节点，并且数量必须为 `3f + 1`：4、7、10，依此类推，最多 31。每个对等节点必须有自己的私钥，但每个对等节点的配置都需要相同的受信任对等节点集合。

## 客户端账户 {#client-accounts}

`client.toml` 中的客户端账户必须已经存在于链上。它可以由创世清单注册，也可以由之后的交易注册。避免将创世区块的签名身份用作长期存在的应用账户；创世权限仅在创世轮次中适用，生产环境的客户端应使用自己的账户和角色。
