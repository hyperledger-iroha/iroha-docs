---
translation_locale: zh-hans
translation_source: /reference/genesis.md
translation_source_hash: 05bed3791b963e6f4c0cf2968e34cabc5a52d7c8b9d8b63d7c1fb303e9f59953
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 创世区块参考 {#genesis-reference}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

在当前的 Iroha 3 工作流中，`genesis.json` 清单描述网络启动时将应用的第一批交易和参数。

分发给对等节点的已签名构件是由 `kagami genesis sign` 生成的、采用 Norito 编码的 `.nrt` 文件。

本页列出清单字段，并说明如何手动生成、签名和分发创世区块。对于开发网络，`kagami localnet up` 会为你完成所有这些工作。对于位于不同机器上的验证节点，按照[创世区块指南](/zh-hans/guide/configure/genesis.md)所述使用 `kagami node init` 和 `kagami network create`。

## 主要字段 {#main-fields}

创世清单可以定义：

- `chain`，链标识符
- `chain_discriminant`：清单中账户 ID 的 [I105 网络前缀](/zh-hans/reference/i105.md)
- `executor`，可选的执行器升级字节码路径
- `ivm_dir`，触发器和升级所使用的 IVM 库
- `consensus_mode`：网络使用的共识模式，`Permissioned` 或 `Npos`
- `wire_protocol_version`：共识协议版本，即 `1`
- `consensus_fingerprint`：共识参数的可选指纹
- `sumeragi_context`：每个节点都必须共享的共识设置，例如数据可用性布局和策略哈希
- `transactions`，有序的参数更新、指令、触发器和拓扑
- `crypto_admission_policy`：账户可以使用的签名算法；此字段为必填项

在 `transactions` 中，拓扑条目将对等节点 ID 与 PoPs 配对：

```json
{
  "peer": "ea0130...",
  "pop_hex": "0xabcd..."
}
```

PoP（即持有证明）表明对等节点持有其验证节点身份的私钥。编辑清单时可以没有它，但在签名之前必须提供。拓扑必须恰好包含 `3f + 1` 个验证节点，数量为 4 到 31。

## 生成清单 {#generate-a-manifest}

使用 Kagami 生成模板：

```bash
# List the --allowed-signing values in this order:
# ed25519, secp256k1, bls_normal, bls_small, ml-dsa
kagami genesis generate \
  --chain-id <CHAIN_ID> \
  --consensus-mode npos \
  --ivm-dir defaults \
  --allowed-signing ed25519 \
  --allowed-signing secp256k1 \
  --allowed-signing bls_normal \
  --allowed-signing ml-dsa \
  --genesis-public-key <PUBLIC_KEY> > genesis.json
```

对策略中的每种算法重复使用 `--allowed-signing`。Kagami 不会添加你遗漏的任何内容。使用 `--profile` 并指定 `iroha3-dev`、`iroha3-taira` 或 `iroha3-nexus`，以选择已知网络的链 ID、区块时序和共识模式。

对于公开 SORA Nexus 数据空间，预期共识模式为 `npos`。其他 Iroha 3 部署可根据目标配置采用许可模式或 NPoS。

## 签署清单 {#sign-the-manifest}

编辑并验证 JSON 之后，将其签名为可部署的 `.nrt` 区块：

```bash
kagami genesis sign genesis.json \
  --private-key-file <MODE_0600_PRIVATE_KEY_FILE> \
  --out-file genesis.signed.nrt \
  --expected-hash-out genesis.expected_hash
```

`kagami genesis sign` 从由所有者保管、硬链接数为 1 的普通文件中的私钥派生创世密钥对，以生成可部署的签名区块。传入 `--expected-public-key` 可要求该密钥对与已发布的创世公钥相匹配。该文件必须包含一个规范的私钥 multihash，后接一个换行符；Kagami 拒绝符号链接以及权限模式不是 `0600` 的文件。命令行不接受原始私钥。生成的文件就是对等节点应在配置中引用的文件。

`genesis.expected_hash` 包含网络 ID，即已签名创世区块的带校验哈希值。通过节点运维人员和客户端用户信任的渠道将其发送给他们。这使他们每个人都能确认某个创世区块属于预期的网络。

## 配置 `iroha3d` {#configure-iroha3d}

将守护进程指向已签名的创世区块：

```toml
[genesis]
file = "genesis.signed.nrt"
public_key = "<PUBLIC_KEY>"
expected_hash_file = "genesis.expected_hash"
```

即使节点已有签名文件，也必须提供预期哈希值。设置 `expected_hash_file` 或 `expected_hash` 之一。客户端使用同一文件作为其 `network_id_file`。

## 相关工具 {#related-tools}

| 命令 | 用途 |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `kagami genesis validate` | 检查清单并报告无效的标识符 |
| `kagami genesis validate-prepared` | 检查清单、已签名区块、签名者和网络 ID 是否相互对应 |
| `kagami genesis normalize` | 展开清单并显示最终的有序交易 |
| `kagami genesis embed-pop` | 向清单添加持有证明 |
| `kagami genesis materialize` | 使用 NPoS 验证节点所质押的资产补全源模板 |
| `kagami verify` | 根据指定的配置方案检查清单 |
| `kagami localnet generate` | 生成包含已签名创世区块的完整本地文件包 |
| `cargo xtask kagami-profiles` | 生成各个指定配置方案的文件包 |

生成器的实现和命令详情参见 [Kagami README](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)。
