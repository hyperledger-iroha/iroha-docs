---
translation_locale: zh-hans
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 配置 Iroha {#configuring-iroha}

本地对等节点配置在 TOML 文件中设置。这不同于通过 [`SetParameter`](/zh-hans/blockchain/instructions.md#setparameter) 指令更改的链上配置。生产环境的行为必须由配置文件或链上参数表示；环境变量不是功能开关。

本页介绍如何编写节点文件、将其拆分为多个文件并检查结果。入门介绍参见[配置节点](/zh-hans/guide/configure/overview.md)。

使用 [`--config`](../iroha3d-cli#arg-config) CLI 参数指定配置文件的路径。

要读取运行中的节点向客户端公开的设置，请使用已获授权的操作员密钥为 [`GET /v1/configuration`](/zh-hans/reference/torii-endpoints.md#operator-request-protocol) 请求签名。编辑 TOML 文件后，请重启节点。

`kagami node init` 会写入一个可用的节点文件。最小的实用文件扩展一个由所有节点共享的文件，并添加单个节点自己的值：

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

## 模板 {#template}

[配置参数](./params.md)说明常用设置。[节点的全部设置](./all-parameters.md)列出每一项设置，并说明未知、已重命名和已移除的设置会如何处理。

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## 组合配置文件 {#composing-configuration-files}

TOML 配置文件还有一个 `extends` 字段，用于指向其他 TOML 文件。它可以是单个路径，也可以是多个路径：

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha 会递归读取 `extends` 中指定的所有文件，并将它们组合成多个层，其中后面的层在参数级别覆盖前面的层。例如，读取 `config.toml` 时：

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

最终的配置为：`chain` 来自 `a.toml`，`max_content_len` 来自 `b.toml`，`torii.address` 来自 `config.toml`（覆盖 `b.toml` 中的值）。

以下规则同样适用：

- `extends` 中的路径以包含它的文件所在目录为起点。
- 使用 `--config` 启动节点时，节点不会从环境变量读取配置值。
- 列表是一个整体值。后加载的文件会替换整个列表。
- 一个节点文件最多可以加载 64 个文件，最多嵌套 32 层。这些文件不能循环引用，也不能是符号链接。

## 故障排除 {#troubleshooting}

在不启动节点的情况下检查文件。该命令会报告缺失、错误和未知的设置：

```bash
iroha3d --config config.toml --check-config
```

传入 [`--trace-config`](../iroha3d-cli#arg-trace-config) CLI 标志，查看配置的读取和解析过程的跟踪信息。
