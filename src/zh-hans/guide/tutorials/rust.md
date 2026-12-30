---
translation_locale: zh-hans
translation_source: /guide/tutorials/rust.md
translation_source_hash: 4995a45ab8562c7edc4ae28152c5cbc44be30c66cdc7a0c122f0fcd62af80512
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta
---

# Rust {#rust}

[`iroha` · `iroha3d` · `kagami`](/zh-hans/reference/binaries.md)

Rust 的实现存在于主要工作空间中,并且仍然是与 Iroha 3 代码库合作的最直接方式.

## 你得到的 {#what-you-get}

目前,上游存储库揭示:

- `iroha` Rust 客户端盒
- `iroha` CLI 作为最完整的参考客户端
- 在 SDK 层中使用的共享数据模型,加密和 Norito 盒

## 建议的起点 {#recommended-starting-point}

对于项目目前的状态,请从参考 CLI 和工作空间本身开始:

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach c8c872461e92f04325c350cdd952f4276e96f9dc
cargo build --workspace
export PATH="$PWD/target/debug:$PATH"
```

运行已注入的默认客户端配置:

```bash
iroha --config ./defaults/client.toml ledger domain list --all
```

## 试看 Taira 只阅读 {#try-taira-read-only}

在同一工作区检出目录中，尝试公共 Taira 诊断助手：

```bash
iroha taira doctor \
  --public-root https://taira.sora.org \
  --json
```

在路线级别检查时,直接使用 Torii 的 JSON API:

```bash
curl -fsS -H 'Accept: application/json' https://taira.sora.org/status \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS 'https://taira.sora.org/v1/assets/definitions?limit=5' \
  | jq -r '.items[] | [.id, .name, .total_quantity] | @tsv'
```

创建 `taira.client.toml` 后，同一个二进制文件可以通过 `iroha taira account` 完成账户的接入和注资，并向 Taira 提交普通的已签名账本命令。请将这些命令与普通单元测试分开，因为它们需要一个通过水龙头注资的账户，并依赖在线测试网的可用性。

## 使用 Rust 客户端盒 {#using-the-rust-client-crate}

固定您的网络所使用的 Iroha Git修改:

```toml
[dependencies]
iroha = { git = "https://github.com/hyperledger-iroha/iroha.git", rev = "<IROHA_COMMIT>", package = "iroha" }
```

如果您需要最完整的实践中使用 Rust 表面的例子,请检查:

- `crates/iroha_cli`
- `crates/iroha/README.md`
- `crates/iroha_cli/README.md`

有关由账本管理的托管工作流程，请参阅[原生资产托管](/zh-hans/blockchain/escrow.md#rust-sdk)。目前，Rust 数据模型对市场托管、通用资产锁、条件托管、查询和事件提供了最完整的类型化覆盖。

您可以使用以下方式再生本地 CLI 帮助快照:

```bash
iroha tools markdown-help > crates/iroha_cli/CommandLineHelp.md
```

## 备忘录 {#notes}

- CLI 目前比单独的盒子文件提供了更好的覆盖.
- 对于运营商式流量, CLI 的文档是最当前的来源.
