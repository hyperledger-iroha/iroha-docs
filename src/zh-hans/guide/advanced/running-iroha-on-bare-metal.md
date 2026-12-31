---
translation_locale: zh-hans
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 在裸机上运行 Iroha {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

如果想直接在主机上运行对等节点，而不通过 Docker Compose，使用此工作流。Kagami 会写入相互匹配的创世区块、对等节点配置、客户端配置和启动/停止脚本。

## 1. 构建二进制文件 {#_1-build-the-binaries}

在上游 Iroha 工作区中运行：

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

这会生成：

- `target/release/iroha3d`：对等节点守护进程
- `target/release/iroha`：CLI
- `target/release/kagami`，用于生成密钥、创世区块、本地网络和网络

## 2. 生成本地网络 {#_2-generate-a-local-network}

生成一个包含四个对等节点的 Iroha 3 本地网络：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

输出目录必须是新目录或空目录。生成后，其中包含 `genesis.json`、`genesis.signed.nrt`、每个对等节点各一个的 `peerN.toml` 文件、`client.toml`、辅助脚本，以及生成的 `README.md`，后者列出适用于该文件包的确切命令。每个对等节点的密钥和状态位于 `nodes/peerN/`。

对等节点 `0` 在端口 8080 上提供 Torii 服务，在端口 1337 上提供 P2P 服务。后续每个对等节点使用下一个端口。使用 `--base-api-port` 和 `--base-p2p-port` 更改端口。

::: tip

`kagami localnet up` 创建并启动一个由 Kagami 为你管理的四验证节点网络。它会在多次运行之间保留账本。使用 `kagami localnet status`、`logs` 和 `down` 操作该网络，使用 `kagami localnet reset <NAME>` 将其停用。

:::

## 3. 启动对等节点 {#_3-start-peers}

对于生成的一次性本地网络，使用生成的脚本：

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

设置 `IROHAD_BIN`，以选择脚本启动的 `iroha3d` 二进制文件。每个对等节点将日志写入 `peerN.log`。

如果需要将各个对等节点接入 systemd 等进程管理器，使用 `iroha3d --config <file>` 分别启动它们。每个对等节点的配置文件、私钥、存储目录和端口都要相互独立。

## 4. 运维网络 {#_4-operate-the-network}

使用生成的客户端配置：

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

使用以下命令停止生成的本地网络：

```bash
bash ./localnet/stop.sh
```

## 5. 在不同主机上运行对等节点 {#_5-run-peers-on-separate-hosts}

本地网络将所有密钥保存在一台机器上，因此只能用于开发。如果使用不同的主机，在每台主机上运行 `kagami node init`，并只运行一次 `kagami network create`。任何私钥都不会离开其所在主机。按照[创建第一批验证节点](/zh-hans/guide/configure/peer-management.md#create-the-first-validators)操作。

新网络首次启动时需要一个额外的标志：

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

不要将该标志写入 systemd 单元。以后每次启动只使用：

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. 生产环境注意事项 {#_6-production-notes}

- 为生产环境生成新的私钥，并将其存储在仓库之外。
- 为每个对等节点提供相同的 `network.toml` 和已签名的创世区块文件，使它们对验证节点及其持有证明达成一致。
- 每次使用更改过的文件启动之前，运行 `iroha3d --config <file> --check-config`。
- 将共识安全记录（状态目录中的 `kura-sumeragi-records`）排除在备份之外。恢复的旧记录可能会使验证节点重复投票。
- 仅当对等节点不应能从其他机器访问时，才将监听地址绑定到主机本地接口。
- 使用反向代理或防火墙来处理 Torii 的对外公开、基本身份验证、TLS 和速率限制。
- 不要在单个对等节点上编辑创世区块或验证节点列表。它们在网络的整个生命周期内固定不变。

如果要在容器中进行本地开发，使用[启动 Iroha 3](../../get-started/launch-iroha.md) 中的 Docker Compose 工作流。
