---
translation_locale: zh-hans
translation_source: /get-started/install-iroha.md
translation_source_hash: 3cd0f3fb78ff464819a24cdfaa7c37d541c2a71aa0e306f980e3331ef68fac39
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 安装 Iroha 3 {#install-iroha-3}

本页介绍如何使用上游 `hyperledger-iroha/iroha` 工作区安装当前的 Iroha 3 工具链和二进制文件。

## 1. 前提条件 {#_1-prerequisites}

首先安装以下内容：

- [rustup](https://www.rust-lang.org/tools/install)，用于自动安装 `rust-toolchain.toml` 中固定的工具链（`1.99.1`）
- `git`
- 可选：Linux 上带有 Compose v2 的 Docker，用于容器化的本地网络
- 可选：Python 3.11 或更高版本以及 [ripgrep](https://github.com/BurntSushi/ripgrep)，用于贡献者检查

## 2. 克隆工作区 {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach a75648058b70af6a961af0570ed8142520aeca8b
```

在检出目录中运行 `make doctor`，列出缺少的所有内容以及对应的安装命令。

## 3. 构建工作区 {#_3-build-the-workspace}

一起构建守护进程、命令行客户端和网络工具，然后将它们加入 `PATH`：

```bash
cargo build --locked -p irohad -p iroha_cli -p iroha_kagami
export PATH="$PWD/target/debug:$PATH"
```

`kagami` 会启动并检查与它位于同一目录的 `iroha3d`，因此应从同一个检出目录构建两者。

如果要使用合约软件包，还需要构建 Kotodama 工具：

```bash
cargo build --locked -p musubi -p kotodama_toolchain
```

如果需要优化的二进制文件，添加 `--release`，并改用 `target/release`：

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d --bin iroha3d_taira \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
```

生成的二进制文件会写入 `target/debug/` 或 `target/release/`。

`cargo build --workspace` 会编译每个 crate，大约需要 20 分钟。只有在开发 Iroha 本身时才需要运行它。

## 4. 验证已安装的工具 {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha --help
kagami --help
iroha tools version
```

通常会用到以下二进制文件：

| 二进制文件 | 用途 |
| --- | --- |
| `iroha3d` | 运行对等节点 |
| `iroha3d_taira` | 运行采用固定网络布局的 Taira 验证节点 |
| `iroha` | 读取账本、提交交易并查询运维端点 |
| `kagami` | 启动本地网络、部署合约，以及创建密钥和创世区块 |
| `musubi` | 构建、测试、部署和调用 Kotodama 合约软件包 |
| `koto` | 检查、编译、测试和格式化独立的 Kotodama 源文件 |

## 5. 可选：本地网络与 Docker 方式 {#_5-optional-localnet-and-docker-path}

Kagami 创建与检出代码相匹配的本地网络：

- `kagami localnet up` 为你启动并管理一个包含四个验证节点的网络
- `kagami localnet generate` 将对等节点配置、已签名的创世区块、客户端配置以及启动和停止脚本写入你选择的目录
- `kagami docker` 为已生成的目录编写 Docker Compose 文件

接下来阅读[启动 Iroha 3](/zh-hans/get-started/launch-iroha.md)。
