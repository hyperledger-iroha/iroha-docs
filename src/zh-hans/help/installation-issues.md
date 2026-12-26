---
translation_locale: zh-hans
translation_source: /help/installation-issues.md
translation_source_hash: b02946a3d2a5f2a4b3160ad3833db27047d7f432dd5d6d3643ecb25cb31ce157
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 排查安装问题 {#troubleshooting-installation-issues}

本部分提供 Iroha 3 安装的故障排除提示。如果此处没有描述你遇到的问题，通过 [Telegram](https://t.me/hyperledgeriroha) 联系我们。

## 快速检查 {#quick-checks}

大多数安装故障源自以下四个方面之一：

- Rust 工具链的版本低于上游工作区所固定的版本
- `cargo` 或 `rustc` 解析到的安装与 `rustup` 不同
- 缺少系统构建工具，例如 C 编译器、`pkg-config` 或 CMake
- 更改源代码修订版本后，生成的代码片段或本地构建构件已过时

在 Iroha 源码检出目录中，首先运行：

```bash
rustup show
cargo --version
rustc --version
cargo metadata --no-deps
```

如果 `cargo metadata` 失败，在运行 `pnpm refresh:iroha --source /path/to/iroha` 之前先修复本地工具链，因为刷新过程可能会调用 Kagami 来生成当前的数据模型 schema。

## 排查 Rust 工具链问题 {#troubleshooting-rust-toolchain}

有时，事情并不会按计划进行。如果你的系统很久以前就安装了 `rust`，却一直没有升级，就更容易如此。Python 中也可能出现类似的问题：XKCD 有一个著名的例子，展示了这种情况可能是什么样子：

<div class="flex justify-center">

![Python 环境故障排除漫画](/img/install-troubles.png)

</div>

### 检查 Rust 版本 {#check-rust-version}

工作区在 `rust-toolchain.toml` 中将 Rust 版本固定为 1.99.1。在 Iroha 源码目录中运行以下命令，安装并验证该版本。

```bash
rustup toolchain install 1.99.1
rustup show active-toolchain
cargo +1.99.1 --version
rustc +1.99.1 --version
```

如果当前使用的是其他版本，请检查 `RUSTUP_TOOLCHAIN` 的值和 `rustup override list` 的输出。

## 排查 Python 工具链问题 {#troubleshooting-python-toolchain}

在 [Python 客户端设置](/zh-hans/guide/tutorials/python.md)过程中使用 pip 安装 Python Wheel 软件包时，可能会遇到类似以下的错误：`iroha_python-*.whl is not a supported wheel on this platform`。

该错误表示 wheel 不适用于你的系统，或 pip 版本过旧而无法识别它。检查是否安装了 Python 3.10 或更高版本，以及该 wheel 是否针对你的操作系统和 CPU 类型构建。如果该 wheel 是从另一台机器复制的，在当前机器上重新构建。

如果两者都符合要求，请在当前激活的虚拟环境中更新 `pip`。

```bash
python -m pip install --upgrade pip
```

如果问题仍然存在，请[联系我们](/zh-hans/help/)并提供输出内容。

```bash
python --version
python -m pip --version
```
