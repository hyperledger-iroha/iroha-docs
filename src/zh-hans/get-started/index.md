---
translation_locale: zh-hans
translation_source: /get-started/index.md
translation_source_hash: ecd2c920fc86b094aada37104d6355d7a8fd948267539e756d3621f69054a508
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Iroha 3 {#iroha-3}

Iroha 3 是一个区块链平台，用于注册账户和资产、按照明确的权限转移资产，以及运行智能合约。同一套软件既可以运行你自行托管的网络，也可以运行 SORA Nexus，即一个划分为多个数据空间的网络。

概括而言，Iroha 3 结合了：

- 确定性的执行和存储
- 用于可移植智能合约的 Iroha Virtual Machine（IVM）
- 作为规范传输格式的 Norito
- 为客户端、运维人员和应用提供 API 的 Torii
- Sumeragi，对区块进行最终确认的拜占庭容错共识协议
- 不含域的规范账户，以及单独绑定的人类可读别名

## 快速入门 {#quickstart}

如果从零开始，按顺序阅读以下页面：

1. [安装 Iroha 3](/zh-hans/get-started/install-iroha.md)
2. [启动 Iroha 3](/zh-hans/get-started/launch-iroha.md)
3. [通过 CLI 操作 Iroha 3](/zh-hans/get-started/operate-iroha-via-cli.md)
4. [连接 SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md)
5. [为私有数据空间赞助费用](/zh-hans/get-started/private-dataspace-fee-sponsor.md)

然后查阅[实战手册](/zh-hans/cookbook/)，其中包含简短且可验证的示例：资产、NFT、权限、触发器、多签、合约和钱包。

## SDK {#sdks}

本站目前提供以下 SDK 入门文档：

- [Rust](/zh-hans/guide/tutorials/rust.md)
- [Python](/zh-hans/guide/tutorials/python.md)
- [JavaScript / TypeScript](/zh-hans/guide/tutorials/javascript.md)
- [Kotlin、Android 与 Java](/zh-hans/guide/tutorials/kotlin-java.md)
- [Swift 与 iOS](/zh-hans/guide/tutorials/swift.md)
- [C# 与 .NET](/zh-hans/guide/tutorials/csharp.md)

## 运维参考 {#operator-references}

运行网络时最常用的页面包括：

- [使用 Iroha 二进制文件](/zh-hans/reference/binaries.md)
- [创世区块参考](/zh-hans/reference/genesis.md)
- [Torii 端点](/zh-hans/reference/torii-endpoints.md)
- [连接 SORA Nexus 数据空间](/zh-hans/get-started/sora-nexus-dataspaces.md)
- [为私有数据空间赞助费用](/zh-hans/get-started/private-dataspace-fee-sponsor.md)
- [兼容性矩阵](/zh-hans/reference/compatibility-matrix.md)

## 了解更多 {#learn-more}

- [Iroha 源码仓库](https://github.com/hyperledger-iroha/iroha)
- [文档源码仓库](https://github.com/hyperledger-iroha/iroha-docs)
