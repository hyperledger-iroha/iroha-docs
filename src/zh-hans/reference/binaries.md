---
translation_locale: zh-hans
translation_source: /reference/binaries.md
translation_source_hash: 00737652bc38ddfa0cf54ac82f8341dbef31d910c6f03908aea70e1930bc8606
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 使用 Iroha 二进制文件 {#working-with-iroha-binaries}

本页说明每个 Iroha 程序的作用，以及如何构建和运行它们。

Iroha 3 的运维工作流围绕四个主要的二进制文件展开：

- [`iroha3d`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/irohad)，用于运行对等节点守护进程
- `iroha3d_taira`，规范的 Taira 验证节点启动器
- [`iroha`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli)，用于 CLI 命令和运维命令
- [`kagami`](https://github.com/hyperledger-iroha/iroha/tree/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami)，用于密钥、创世区块、本地网络和配置方案

仓库还包含用于特定任务的工具：

| 二进制文件 | 用途 |
| --------------- | ----------------------------------------------------------------------------------- |
| `musubi` | 管理 [Kotodama 软件包](/zh-hans/guide/tutorials/musubi.md) |
| `koto` | 编译和测试 Kotodama 合约，并为编辑器提供语言支持 |
| `iroha_monitor` | 从终端监视多个对等节点 |
| `izanami` | 针对由测试对等节点组成的网络运行[混沌测试](/zh-hans/guide/advanced/chaos-testing.md) |

## 从源码构建 {#build-from-source}

在上游工作区的根目录下：

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

随后可以在 `target/release/` 中找到发布版二进制文件。

从同一检出目录构建 `kagami` 和 `iroha3d`。`kagami localnet up` 运行与其位于同一目录的 `iroha3d` 二进制文件，并拒绝来自不同源代码的二进制文件。

要查看命令接口：

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

## 直接从仓库运行 {#run-directly-from-the-repository}

如果不想全局安装任何内容，使用 `cargo run`：

```bash
cargo run --locked --release -p irohad --bin iroha3d -- --help
cargo run --locked --release -p irohad --bin iroha3d_taira -- --help
cargo run --locked --release -p iroha_cli --bin iroha -- --help
cargo run --locked --release -p iroha_kagami --bin kagami -- --help
```

## Docker 镜像 {#docker-image}

上游工作区使用 `kagami localnet generate` 和 `kagami docker` 生成与已检出代码匹配的 Docker Compose 文件。镜像必须从与 Kagami 相同的 Git 修订版本构建。使用本地标签构建镜像：

```bash
docker build -t hyperledger/iroha:dev .
```

在容器中运行 CLI：

```bash
docker run -t hyperledger/iroha:dev iroha --help
```

在容器中运行 Kagami：

```bash
docker run -t hyperledger/iroha:dev kagami --help
```

要启动对等节点，首先生成本地网络和 Compose 文件：

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
kagami docker --peers 4 --config-dir ./localnet --image hyperledger/iroha:dev --out-file ./docker-compose.yml --force
docker compose -f ./docker-compose.yml up
```

`./localnet` 中的文件包含私钥。在容器中运行守护进程的用户 ID 必须拥有节点目录。在 Linux 上，`scripts/check_docker_compose.sh --prepare <DIRECTORY> <IMAGE>` 会以正确的所有权准备项目。

请参阅 [启动 Iroha 3](/zh-hans/get-started/launch-iroha.md#docker-kit)，使用同一版本的可执行文件，在 Docker 中构建并启动四个验证节点。

如果不需要容器，`kagami localnet up` 可直接启动并管理一个四验证节点网络。

## 我应该使用哪个二进制文件？ {#which-binary-should-i-use}

- 如果要启动或运维公共 Taira 验证节点发布版本之外的对等节点，使用 `iroha3d`。
- 仅将 `iroha3d_taira --sora` 用于规范的 Taira 验证节点部署；它强制执行 Taira 的链、存储和运行时签名器配置方案。它只能在 Unix 系统上运行。
- 如果需要查询账本、提交交易或检查运维端点，使用 `iroha`。
- 如果需要密钥、创世清单、配置包或本地网络文件，使用 `kagami`。
