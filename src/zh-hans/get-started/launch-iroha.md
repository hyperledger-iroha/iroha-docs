---
translation_locale: zh-hans
translation_source: /get-started/launch-iroha.md
translation_source_hash: 3c5c7f4f87bc41319ba95d75cdf0c56b2f9759073d1ac6e80abb35153c3b7f30
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex
---

# 启动 Iroha 3 {#launch-iroha-3}

本页将在你的计算机上启动一个包含四个验证节点的一次性 Iroha 3 网络。完成后，你将拥有一个正在运行的账本、一个有资金的客户端账户，以及一份可供本站其他所有教程使用的客户端配置。

你需要将[安装 Iroha 3](/zh-hans/get-started/install-iroha.md) 中的二进制文件加入 `PATH`。从 Iroha 检出目录的根目录运行命令。

有两种方式可以运行该网络：

| 方式 | 适用情形 |
| --- | --- |
| [生成的配置包](#_1-generate-a-local-multi-peer-network) | 你需要固定端口、可读的配置，以及由你控制的脚本 |
| [托管网络](#managed-network) | 你希望用一条命令获得网络，并且不关心其文件存放在哪里 |

其他页面使用生成的配置包，因为它的路径和端口是可预测的。

## 1. 生成本地多对等节点网络 {#_1-generate-a-local-multi-peer-network}

为四个验证节点生成配置和创世区块：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

对等节点数量必须是 4、7、10，或其他不超过 31 的 `3f + 1` 值。输出目录必须是新目录或空目录。其中包含：

| 路径 | 内容 |
| --- | --- |
| `client.toml` | 有资金的客户端账户；它以 XOR（`xor#universal`）支付费用，可以注册账户，也可以部署合约 |
| `peer0.toml` 至 `peer3.toml` | 验证节点配置 |
| `nodes/peerN/secrets/`、`nodes/peerN/state/` | 每个验证节点的私钥和存储的账本 |
| `genesis.json`、`genesis.signed.nrt` | 创世清单和已签名的创世区块 |
| `genesis.expected_hash` | 客户端和对等节点必须匹配的网络 ID |
| `runtime/operator-signer.key` | 仅供运维诊断使用的密钥 |
| `start.sh`、`stop.sh` | 启动和停止验证节点的脚本 |

::: warning
该目录包含私钥。不要将其纳入版本控制，也不要在其他网络上重复使用这些密钥。
:::

如果要在本地以原生方式进行冒烟测试，直接启动生成的对等节点：

```bash
bash ./localnet/start.sh
```

该脚本使用与 Kagami 一起构建的 `iroha3d`。设置 `IROHAD_BIN` 可使用其他二进制文件。每个验证节点将日志写入 `./localnet/peerN.log`。

默认生成的服务栈提供：

- 对等节点 P2P 端口 `1337` 到 `1340`
- Torii HTTP 端口 `8080` 到 `8083`
- 位于 `./localnet/client.toml` 的现成客户端配置

## 2. 验证网络已启动 {#_2-verify-that-the-network-is-up}

检查第一个对等节点的状态端点：

```bash
curl -fsS -H 'Accept: application/json' http://127.0.0.1:8080/status
```

`blocks` 是账本高度，`peers` 是已连接的对等节点数，`queue_size` 是等待中的交易数。验证节点不会创建空区块，因此空闲网络的高度保持不变是正常现象。

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://127.0.0.1:8080/readyz
```

等到收到 `Ready` 响应后再提交交易。 [故障排除 →](/zh-hans/help/overview.md)

如果只读取账本高度，使用：

```bash
curl -fsS http://127.0.0.1:8080/status/blocks
```

你可以立即让 CLI 使用随附的客户端配置：

```bash
iroha --config ./localnet/client.toml ledger domain list
```

新网络已经包含 `universal.universal` 域。发送一笔交易，确认验证节点能就新区块达成一致：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  tx ping --msg "hello from iroha"
```

该命令会等待交易被应用，然后输出其回执。

::: tip
学习 CLI 教程期间请保持网络运行。完成后再停止网络。

[通过 CLI 操作 Iroha 3](/zh-hans/get-started/operate-iroha-via-cli.md)
:::

## 运行 Iroha 的其他方式 {#other-options}

### 托管网络 {#managed-network}

`kagami localnet up` 创建密钥和创世区块，启动四个验证节点，并在四个节点都提交了一笔测试交易后返回：

```bash
kagami localnet up
kagami localnet status
```

输出包含该网络的 `account` 和 `client config`。将该路径传给 `iroha` 客户端：

```bash
iroha --config '<client config path>' ledger domain list
```

之后可以用 `kagami context show` 再次输出同一路径。这些文件位于项目之外的私有目录中，每个 Git 仓库或 Musubi 工作区各有一个存储。`down` 会停止验证节点并保留账本，因此下一次 `up` 会从停止的位置继续。`kagami localnet reset local` 停用该账本，`kagami localnet logs --peer 0 --follow` 则输出一个验证节点的日志。

如果创建的网络还需要本地存储和软件包注册表，添加 `--with-storage`，例如 `kagami localnet up registry --with-storage`。

### Docker Compose {#docker-compose}

在装有 Compose v2 的 Linux 上，辅助脚本使用已发布的镜像准备一个独立的四验证节点项目：

```bash
docker pull hyperledger/iroha:dev
bash scripts/check_docker_compose.sh --prepare "$HOME/iroha-compose" hyperledger/iroha:dev
cd "$HOME/iroha-compose"
docker compose up --no-build --pull never --wait --wait-timeout 180
```

客户端配置为 `$HOME/iroha-compose/localnet/client.toml`，端口与上文相同。如果原生网络正在运行，先将其停止。

如果要为已经生成的配置包编写 Compose 文件，使用 `kagami docker`，并指定来自同一 Iroha 修订版本的镜像：

```bash
kagami docker \
  --peers 4 \
  --config-dir ./localnet \
  --image hyperledger/iroha:dev \
  --out-file ./docker-compose.yml
```

容器会挂载 `localnet/nodes/`，因此容器用户必须拥有这些文件。辅助脚本会为你完成此设置；使用手动命令时必须自行设置。

### Nexus 配置 {#_3-nexus-profile}

使用 `kagami localnet` 创建的本地网络是普通的开发者网络。如果要测试 SORA Nexus 的行为，例如其通道和权益证明验证节点，则应生成 Nexus 配置包：

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

它使用与上述配置包相同的文件名，因此其客户端配置是 `./nexus/client.toml`。它也使用相同的默认端口。先停止另一个网络，或通过 `--base-api-port` 和 `--base-p2p-port` 选择其他端口。

源代码树中的 `defaults/nexus/config.toml` 是供运维人员参考的示例。其中指定的密钥文件和创世区块哈希值必须由你提供，因此它不能直接启动。如果要为现有 Nexus 网络准备对等节点，使用 `kagami wizard`；参见[连接 SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md)。

## 停止本地网络 {#_4-stop-the-local-network}

对于以原生方式运行的生成的本地网络：

```bash
bash ./localnet/stop.sh
```

对于 Compose 项目：

```bash
cd "$HOME/iroha-compose"
docker compose down
```

两者都会保留账本。使用与之前相同的命令重新启动网络。如果要从空账本开始，删除该目录并生成一个新目录。

**托管网络**

```bash
kagami localnet down
```
