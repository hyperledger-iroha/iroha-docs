---
translation_locale: zh-hans
translation_source: /reference/compatibility-matrix.md
translation_source_hash: 3ccacc18ee9df55f8ac0c158e68221ac3ec6e8c8ec08a8d092bf0e281499c357
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 兼容性矩阵 {#compatibility-matrix}

本页说明每个 Iroha SDK 包含的内容，以及哪些跨 SDK 场景有已记录的测试结果。使用它为你的应用程序选择 SDK。

## 每个 SDK 包含的内容 {#what-each-sdk-contains}

下表描述固定的 [`hyperledger-iroha/iroha`](https://github.com/hyperledger-iroha/iroha) 修订版本中 SDK 源代码的公开 API。它不是测试结果。

| 功能 | Rust | Python | JavaScript / TypeScript | Kotlin 和 Java | Swift | C# / .NET |
| ------------------------------------------------------- | ---- | ------ | ----------------------- | --------------- | ------- | --------- |
| I105 账户地址 | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 |
| 向 Torii 发送已签名的账户请求 | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 |
| 构建、签名和提交交易，然后跟踪状态 | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 |
| 账户、资产和其他记录的过滤列表 | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 |
| 通过 `POST /v1/query` 发送已签名的查询 | 支持 | 支持 | 不支持 | 有限支持 | 有限支持 | 支持 |
| 实时事件 | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 |
| IrohaConnect 钱包会话 | 支持 | 支持 | 支持 | 支持 | 支持 | 不支持 |
| Kaigi 通话 | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 |
| Petal Stream 光学传输 | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 |
| Kagemusha 离线钱包 | 不支持 | 不支持 | 只读 | 支持 | 支持 | 不支持 |

部分单元格需要更详细的说明：

- **有限支持**表示 SDK 只将 `POST /v1/query` 用于一个目的：检查交易是否位于已提交的区块中。其他读取操作使用过滤列表。
- **只读**表示 SDK 可以从 Torii 获取钱包证据。它不能持有钱包或进行支付。
- Java 应用程序使用 Kotlin 库 `core-jvm` 和 `client-android`。
- Petal Stream 是用于 Rust（`iroha_petal`）和 Python（`iroha-petal`）的单独软件包。

要安装 SDK 并发送第一笔交易，参见 [SDK 教程](/zh-hans/guide/tutorials/index.md)。

## 已记录的场景结果 {#recorded-scenario-results}

下表加载固定修订版本的内置快照。该快照包括：

- 第一列为**用例**
- 其余各列为 **SDK**
- 表示已覆盖、失败和缺少数据的**状态符号**

只有经刷新工作流验证的结果才会报告为已覆盖或失败。对于固定修订版本没有证据的场景会显示为缺少数据，而不会沿用其他源代码修订版本的结果。缺少数据并不表示 SDK 缺少该功能。

<CompatibilityMatrixTable />

::: info
仅当要用兼容的实时后端覆盖内置快照时，才设置 `VITE_COMPAT_MATRIX_URL`。如果没有该变量，页面会加载 `src/public/compat-matrix.json`。
:::
