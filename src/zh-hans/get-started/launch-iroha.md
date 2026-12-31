---
translation_locale: zh-hans
translation_source: /get-started/launch-iroha.md
translation_source_hash: 0ac43e5e6c5f024f01680df00fcb72feaca3137fef1f0e74b4a5106e226bf0df
translation_status: machine-validated
translation_engine: bing-translator-llm+nllb-200-ct2+reviewed-delta+claude-opus-5-6+codex+reviewed-supplemental-naming-link
---

# 启动 Iroha 3 {#launch-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

本页将在你的计算机上启动一个包含四个验证节点的一次性 Iroha 3 网络。完成后，你将拥有一个正在运行的账本、一个有资金的客户端账户，以及一份可供本站其他所有教程使用的客户端配置。

你需要将[安装 Iroha 3](/zh-hans/get-started/install-iroha.md) 中的二进制文件加入 `PATH`。从 Iroha 检出目录的根目录运行命令。

有三种方式可以运行该网络：

| 方式 | 适用情形 |
| --- | --- |
| [生成的配置包](#_1-generate-a-local-multi-peer-network) | 你需要固定端口、可读的配置，以及由你控制的脚本 |
| [托管网络](#managed-network) | 你希望用一条命令获得网络，并且不关心其文件存放在哪里 |
| [Docker 套件](#docker-kit) | 你需要经过测试、适用于 Linux VM 的下载包，并且它还会检查一个验证节点停止后的恢复情况 |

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

### 四验证节点 Docker 套件 {#docker-kit}

在一台 Linux 虚拟机 (VM)上运行四个 Iroha 3 验证节点，测试私有环境中的系统集成。先提交一笔已签名的交易，再停止一个验证节点，检查其余三个节点能否确认第二笔交易。这个环境使用独立的许可型账本，而不是数据空间。数据空间始终接入 SORA Nexus，并需在其中单独配置。

#### 准备 VM {#prepare-the-vm}

使用 Linux x86_64，安装 Docker Engine、Buildx、Compose v2、Python 3.8 或更高版本，以及 `unzip`。当前账户需要有使用 Docker 的权限。首次构建时，虚拟机需要通过 HTTPS 访问 GitHub、Docker Hub、Debian 软件包镜像站和 crates.io。

我们在配备 6 个 vCPU 和 32 GiB RAM 内存的 VM 上构建了套件，并用少量模拟交易进行了测试。请根据工作负载和数据保留期限确定存储容量。每个 Docker Engine 实例只使用一份套件，并确保回环接口上的 18080–18083 端口可用。

[下载四验证节点套件](/downloads/iroha-trade-poc.zip)。套件包含启动脚本、锁定版本的依赖项清单和两个补丁。套件从 Iroha 提交 `dc7fdbcbbe0d0d86977bf16f8b4e0af0225acccb` 构建其验证节点和客户端，每个验证节点都运行该提交的 `irohad` 守护进程。此构建独立于提交 `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`，后者是 [`iroha3d` 参考](/zh-hans/reference/iroha3d-cli.md)和本站其余内容所记录的版本。在下载文件所在的目录中，校验并解压该套件。

```sh
echo '0fe5b372afa026073a0fc0d09b26f8bcc24c86c034da6e018d7c726d37aa3b35  iroha-trade-poc.zip' | sha256sum --check
unzip iroha-trade-poc.zip
cd iroha-trade-poc
```

#### 启动并验证四个节点 {#start-and-verify-all-four-validators}

```sh
python3 poc.py up
python3 poc.py verify
```

首次启动时，脚本会构建容器镜像，并在 VM 上生成链 ID、密钥和已签名的创世区块。每个验证节点都有独立的持久化存储卷。验证脚本会对测试交易签名，并等待四个验证节点各自报告已连接三个对等节点，且新区块的哈希值一致。创世区块含有示例账户。请使用模拟数据，并仅通过回环接口开放 APIs。

在 VM 内查询第一个验证节点的状态时，请明确指定返回 JSON 格式。

```sh
curl -fsS -H 'Accept: application/json' http://127.0.0.1:18080/status
```

#### 测试单个验证节点故障 {#test-a-validator-failure}

```sh
python3 poc.py failover
```

测试会停止一个验证节点，提交一笔新交易，并检查其余三个节点所确认区块的哈希值。随后，脚本重启第四个验证节点，等待它同步到同一个区块。如果 VM 发生故障，四个验证节点都会停止。要测试任意一台物理主机发生故障的情况，请使用四台独立主机，每台部署一个验证节点。

#### 停止和恢复运行 {#stop-and-resume}

```sh
python3 poc.py down
python3 poc.py up
```

在解压套件的同一目录下运行这两条命令。请一并保留 `state/` 目录和四个 Docker 存储卷，以便验证节点重启后能够打开同一账本。如果启动过程停滞，请在该目录下运行 `python3 poc.py logs`。

### SORA Nexus 配置 {#_3-nexus-profile}

使用 `kagami localnet` 创建的本地网络是普通的开发者网络。如果要测试 SORA Nexus 的行为，例如其通道和权益证明验证节点，则应生成 SORA Nexus 配置包：

```bash
kagami sora-network generate --profile nexus --peers 4 --out-dir ./nexus
```

它使用与上述配置包相同的文件名，因此其客户端配置是 `./nexus/client.toml`。它也使用相同的默认端口。先停止另一个网络，或通过 `--base-api-port` 和 `--base-p2p-port` 选择其他端口。

源代码树中的 `defaults/nexus/config.toml` 是供运维人员参考的示例。其中指定的密钥文件和创世区块哈希值必须由你提供，因此它不能直接启动。如果要为现有 SORA Nexus 网络准备对等节点，使用 `kagami wizard`；参见[连接 SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md)。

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

## 试用公共 API 端点 {#try-the-public-endpoint}

应用程序可以通过 Taira 读取 SORA Nexus 的通用数据空间，无需运行自己的账本 VM。在装有 `curl` 和 `jq` 的工作站上，向测试网发送以下只读请求。

```sh
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{peers, blocks, txs_approved, queue_size}'
```

响应会给出被查询节点连接的对等节点数、已确认的区块数、已批准的交易数和排队中的交易数。有关部署规划，请参阅[网络部署](/zh-hans/guide/best-practices/network-deployment.md)。
