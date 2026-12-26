---
translation_locale: zh-hans
translation_source: /help/configuration-issues.md
translation_source_hash: cb154dd5cee18394a0f19bd611cce65f460366bcc8b0f92c46e1dfa3ea9267c0
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 排查配置问题 {#troubleshooting-configuration-issues}

本部分提供 Iroha 3 配置的故障排除提示。首先确保你已[检查密钥](./overview.md#check-the-keys)，因为这是 Iroha 中最常见的问题来源。

如果此处没有描述你遇到的问题，通过 [Telegram](https://t.me/hyperledgeriroha) 联系我们。

## Docker Compose 环境中的创世区块已过时 {#outdated-genesis-on-a-docker-compose-setup}

使用 Docker Compose 版本的 Iroha 时，可能会遇到某个对等节点容器因 `Error occurred while reading genesis block` 或 `Signed genesis policy mismatch` 错误而失败的问题。这通常表示对等节点、已签名的创世文件和生成的配置来自不同的 Iroha 修订版本或不同的 Kagami 运行。

按照以下步骤检查故障：

1. 使用 `docker ps` 检查当前的容器。根据所生成的配置，你通常会看到 `hyperledger/iroha:dev` 容器。默认的 Docker Compose 配置包含四个对等节点容器，但你生成的 `docker-compose.yml` 可能有所不同。

2. 检查日志，查找以下错误之一。如果使用 `docker compose up -d` 以守护进程模式启动 Iroha，使用 `docker compose logs` 命令。

此类问题的排查方法取决于 Iroha 的用途。如果只是基本演示，不需要保留对等节点数据，则停止整个栈，删除旧的文件包及其状态，并使用 Kagami 生成匹配的文件包。使用同一个 Iroha 修订版本构建镜像和 Kagami：

```bash
docker compose -f ./docker-compose.yml down
rm -rf ./localnet
cargo run --bin kagami -- localnet generate --peers 4 --out-dir ./localnet
cargo run --bin kagami -- docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
```

然后重新启动，并使用重新生成的 `./localnet/client.toml`。

如果需要保留账本，不要改动创世文件。放回创建网络时使用的完全相同的 `genesis.signed.nrt`、`genesis.expected_hash` 和对等节点配置，然后重新启动对等节点。不要删除其 `state` 目录。

::: info

无法在正在运行的网络上替换创世区块。不同的已签名创世区块会创建不同的网络。

:::

## 已签名的创世策略不匹配 {#signed-genesis-policy-mismatch}

该错误表示节点文件中的某项共识设置与已签名创世区块中的值不同。查询节点以确定是哪一项：

```bash
iroha3d --config node/config.toml --check-config
```

如果 `nexus-amx-context.v1.bin` 与已签名的创世文件位于同一目录，报告会列出每个不同的 `nexus` 字段。恢复随网络提供的共享 `network.toml`。如果报告未列出任何 `nexus` 字段，检查 `chain`、`gov` 和 `oracle`。

## 未知参数 {#unknown-parameters}

`iroha3d` 拒绝它不认识的键。修正拼写或移除该键。要查看每个值由哪个文件提供，添加 `--trace-config`。

## 私钥与公钥的 Multihash 格式 {#multihash-format-of-private-and-public-keys}

如果查看[客户端配置](/zh-hans/guide/configure/client-configuration.md)，你会发现其中的密钥采用 [multi-hash 格式](https://github.com/multiformats/multihash)。

完全按照 Kagami 或 CLI 输出的内容复制密钥。开头的字符表示密钥的算法和长度，因此不要将其删除：

| 前缀 | 公钥算法 |
| -------- | -------------------- |
| `ed0120` | Ed25519 |
| `ea0130` | BLS-normal |

以下是最常见的错误：

- **自行解码字符串。** 将文本传给 SDK 的密钥解析器。前缀之后的十六进制数字是原始密钥，但解析器需要该前缀。
- **混淆两种密钥。** 对于同一种算法，私钥的前缀与公钥的前缀不同。
- **使用不配对的密钥。** 客户端和节点在加载配置时会比较这两个密钥，如果不匹配，则拒绝启动。

解析器接受任何格式正确的密钥，无法告诉你某个密钥属于其他账户。如果密钥加载成功但交易被拒绝，检查账户是否已在该网络上注册。
