---
translation_locale: zh-hans
translation_source: /guide/configure/overview.md
translation_source_hash: a0b362d6777817600becd59b9a5d10e420781a5d375b1dfede2e7c0f4f68b20f
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 配置与管理 {#configuration-and-management}

Iroha 配置有三个权威层：

- **已签名的创世区块**，固定链的身份、第一批验证节点，以及每个对等节点必须共享的共识设置
- **对等节点和客户端的本地配置**，存储在 TOML 文件中，并在进程启动时读取
- **链上配置**，由交易通过 [`SetParameter`](/zh-hans/blockchain/instructions.md#setparameter) 更改

将本地配置用于节点身份、地址、日志、存储和客户端签名密钥。对于必须由网络达成一致并以确定性方式重放的值，使用链上配置。

生产环境的行为必须来自这些配置层。传入 `--config` 时，`iroha3d` 不会从环境变量读取配置值。客户端程序则接受少量[环境变量覆盖](/zh-hans/guide/configure/client-configuration.md#environment-overrides)。

## 节点文件包含什么 {#what-goes-in-a-node-file}

节点文件只需要包含各节点之间不同的值。`kagami node init` 会写入一个完整的节点文件：

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

- `extends` 首先加载另一个 TOML 文件。当前文件中的值优先。
- `data_dir` 是节点的目录。私钥从 `<data_dir>/secrets/` 读取，账本状态存储在 `<data_dir>/state/` 下。
- `network.toml` 在每个节点上都是同一个文件。`kagami network create` 写入该文件，其中包含链 ID、验证节点名册、创世区块设置，以及由已签名创世区块固定的每项设置。

其他所有设置都有默认值。未知键会被拒绝，因此拼写错误的设置会使节点停止，而不是被忽略。

<FlowScene name="configLayers">

1. 节点从 `iroha3d` 内置的默认值开始。
2. `network.toml` 添加每个节点共享的值。
3. `config.toml` 添加此节点的值，并优先于前两者。
4. 节点将结果与已签名的创世区块进行比较。
5. 如果两者一致，节点启动。如果不一致，节点拒绝启动并指出差异。

</FlowScene>

## 由创世区块固定的设置 {#settings-fixed-by-genesis}

已签名的创世区块固定 `chain`，以及 `nexus`、`gov` 和 `oracle` 部分中的共识设置。如果节点的文件将其中任何一项设置为不同的值，节点会拒绝启动。出块间隔和共识模式也来自创世区块；这两者都没有对应的节点设置。

在启动节点之前检查文件：

```bash
iroha3d --config node/config.toml --check-config
```

当 `nexus-amx-context.v1.bin` 与已签名的创世文件位于同一目录时，报告会指出每个不同的 `nexus` 字段，并显示两个值：

```text
nexus.fusion.exit_teu: signed genesis 50000000, this node 6000
```

## 更改设置 {#changing-settings}

| 要更改的内容 | 操作方法 |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 地址、存储、日志、队列 | 编辑节点文件，运行 `--check-config`，然后重启该节点 |
| 链上参数 | 从具有 `CanSetParameters` 的账户提交 [`SetParameter`](/zh-hans/blockchain/instructions.md#setparameter) |
| 链 ID、创世验证节点、出块间隔 | 使用新的已签名创世区块创建新网络 |

主要的配置入口包括：

- [创世区块](/zh-hans/guide/configure/genesis.md)
- [客户端配置](/zh-hans/guide/configure/client-configuration.md)
- [网络部署密钥](/zh-hans/guide/configure/keys-for-network-deployment.md)
- [对等节点管理](/zh-hans/guide/configure/peer-management.md)
- [在裸机上运行](/zh-hans/guide/advanced/running-iroha-on-bare-metal.md)
- [对等节点配置参考](/zh-hans/reference/peer-config/index.md)
