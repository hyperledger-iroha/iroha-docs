---
translation_locale: zh-hans
translation_source: /get-started/install-iroha.md
translation_source_hash: 18042d3300379652d3cb5b5244187914dd6f982bc1f1c11dbda893151f44bd35
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# 安装 Iroha 3 {#install-iroha-3}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

本页面涵盖了使用上游 `hyperledger-iroha/iroha` 工作空间的 Iroha 3 工具链和二进制器的当前安装工作流.

如需直接在主机上安装，请按照下方的 Rust 说明操作。如需通过 Docker 运行四个验证节点，请先阅读[启动 Iroha 3](/zh-hans/get-started/launch-iroha.md)。

## 1.先决条件 {#_1-prerequisites}

首先安装这些:

- [rustup](https://www.rust-lang.org/tools/install),因此固定的 `rust-toolchain.toml`工具链 (`1.99.1`) 已自动安装
- `git`
- 选项: Docker 和 Docker Compose 用于当地的多个对等节点快速启动

## 2. 克隆工作场所 {#_2-clone-the-workspace}

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
```

### 可选的 Nix 开发环境 {#optional-nix-development-shell}

如果使用 Nix，请从仓库根目录启动开发环境。Fenix 提供的 Rust 稳定版可能与 `rust-toolchain.toml` 指定的版本不同。这条命令不会修改 `flake.lock`，因此未锁定的依赖项可能在每次运行时发生变化。

```bash
nix --extra-experimental-features 'nix-command flakes' develop --no-write-lock-file .#default
rustc --version
cargo --version
```

要添加工具，请在 [`flake.nix`](https://github.com/hyperledger-iroha/iroha/blob/0010c5a70039eac101a4846499ba9ceaf43eb65c/flake.nix#L249-L269) 中找到 `devShells.default`。在 `nativeBuildInputs` 列表中，紧接着 `pkg-config` 另起一行写入 `jq`。运行 `exit`，重新进入开发环境，再用 `jq --version` 检查版本。

## 3. 建立工作场所 {#_3-build-the-workspace}

建立一切:

```bash
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

为了一个较小的操作员集中构建,只编译主要二进制:

[建立从源头](/zh-hans/reference/binaries.md#build-from-source)

由此产生的二进制字符是以 `target/debug/`或 `target/release/`编写.

## 4. 检查安装的工具 {#_4-verify-the-installed-tools}

```bash
iroha3d --help
iroha3d_taira --help
iroha --help
kagami --help
```

您通常使用的四个二进制是:

- `iroha3d`用于标准的对等节点守护进程
- `iroha3d_taira` 对于规范 Taira 验证器启动器
- `iroha` 对于 CLI 访问 Torii 和运营商端点
- `kagami` 对于密钥,创世表和局域网配置文件

## 5.可选的局域网和 Docker 路径 {#_5-optional-localnet-and-docker-path}

目前源支持的本地网络流是由 Kagami 生成的.它编写了对等节点配置,创世构件,客户端配置,辅助脚本以及与检查出来的代码匹配的可选组合文件:

- `kagami localnet up`：由 Kagami 启动并监督的托管本地网络
- `kagami localnet generate`：生成以原生方式运行本地对等节点的脚本
- `kagami docker`为 Docker Compose 从局域网目录中生成

继续使用 [启动 Iroha 3](/zh-hans/get-started/launch-iroha.md).
