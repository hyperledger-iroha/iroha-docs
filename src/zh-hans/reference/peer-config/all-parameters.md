---
translation_locale: zh-hans
translation_source: /reference/peer-config/all-parameters.md
translation_source_hash: fb201380cb5aad8ff02301397409bb8124b8a790ce448095d0d03060f447e570
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 节点的全部设置 {#all-node-settings}

本页列出 `iroha3d` 节点接受的每一项设置。该列表根据本站所记录的 Iroha 修订版本的配置源码生成，因此也包含只有少数节点才需要的设置。

大多数节点只需设置自己的地址和密钥。如果你是第一次编写节点文件，改为从以下页面开始：

- [配置 Iroha](./index.md) 说明如何编写和组合文件。
- [配置参数](./params.md)通过示例说明常用设置。

## 如何阅读条目 {#read-an-entry}

| 部分 | 含义 |
| ----------- | --------------------------------------------------------------------------------- |
| 设置 | `torii.address` 表示 `[torii]` 表中的键 `address` |
| `[]` | 它前面的名称是一个由表组成的列表。为每个条目编写一个 `[[name]]` 表 |
| 类型 | 值的种类。如果只能使用一组固定的值，该列会列出所有这些值 |
| 环境变量 | 用于提供该值的变量。使用 `--config` 启动的节点会忽略它 |

**默认值**列包含一个值，或以下词语之一：

| 词语 | 含义 |
| ---------- | --------------------------------------------------------------------------------------------- |
| `required` | 你必须设置它。在可选的表中，只有当你的文件包含该表时，此要求才适用 |
| `none` | 该设置是可选的，在你设置之前没有值 |
| `as below` | 该表的默认值来自它自己的各项设置，这些设置在列表中紧随其后 |
| `derived` | 节点会计算默认值，例如根据另一项设置或某个协议常量计算 |

设置的说明来自源代码，因此为英文。

## 查找设置 {#find-a-setting}

<ConfigReferenceTable />

同样的数据也以文件形式提供，供脚本使用：[`config-parameters.json`](https://docs.iroha.tech/config-parameters.json)。

## 不在此列表中的设置 {#settings-outside-this-list}

有三类值看起来像节点设置，但实际上在其他地方设置：

- **所有验证节点共享的规则**（例如出块时间和交易限制）是链上参数。它们最初在[创世区块](/zh-hans/reference/genesis.md)中设定，之后通过 [`SetParameter`](/zh-hans/blockchain/instructions.md#setparameter) 更改。
- **客户端设置**位于另一个文件中。参见[客户端配置](/zh-hans/guide/configure/client-configuration.md)。
- **仅用于某一次启动的选项**（例如检查选项和恢复标志）是命令行选项。参见 [`iroha3d` CLI](/zh-hans/reference/iroha3d-cli.md)。

## 未知、已重命名和已移除的设置 {#unknown-renamed-and-removed-settings}

Iroha 不会忽略它不认识的设置。包含此类设置的节点不会启动，错误信息会指出该设置的名称：

```text
unknown parameter: `torii.adress`
```

当某个发布版本重命名或移除一项设置时，同样的规则也适用。旧名称从该版本起不再有效：

- 没有新旧名称同时有效的过渡期。
- 旧名称没有别名，更改之前也没有警告。
- 节点绝不会在遗漏你的部分配置的情况下启动。

因此，你在检查文件时就会看到更改，而不是等到节点以不同的行为运行之后才发现。

### 升级前检查你的文件 {#check-your-files-before-an-upgrade}

1. 安装新的 `iroha3d`，与当前版本并存。暂时不要替换正在运行的节点的二进制文件。
2. 使用新的二进制文件检查每个节点的配置：

   ```bash
   ./iroha3d-new --config config.toml --check-config
   ```

3. 对于每个错误，在上面的列表中查找该设置。然后更正名称或移除该设置。
4. 重复检查，直到输出 `Ready`。
5. 在已停止的节点上运行 [`--check-replay`](/zh-hans/reference/iroha3d-cli.md#arg-check-replay)，确认新的二进制文件能够重现该节点的区块。

将配置纳入版本控制。这样，当节点无法启动时，你就能看出哪项设置发生了更改。
