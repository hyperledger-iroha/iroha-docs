---
translation_locale: zh-hans
translation_source: /reference/index.md
translation_source_hash: 8cd156e18e50733e326f0e3dfb7545e1da5d0267027a29891ebe46c525b7ddff
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 参考 {#reference}

在此查阅 Iroha 3 的确切格式、路由、命令和设置。如需原理说明，从 [Iroha 的工作原理](/zh-hans/blockchain/iroha-explained.md)开始。如需分步操作，参见[快速开始](/zh-hans/get-started/index.md)和[实战手册](/zh-hans/cookbook/index.md)。

## HTTP API {#http-api}

- [Torii 端点](/zh-hans/reference/torii-endpoints.md)：路由族、用途和身份验证
- [Torii API 控制台](/zh-hans/reference/torii-api-console.md)：文档中的每项操作，均附带请求表单
- [查询](/zh-hans/reference/queries.md)：读取账本状态的查询

## 账本数据 {#ledger-data}

- [指令](/zh-hans/reference/instructions.md)：更改账本状态的操作
- [权限](/zh-hans/reference/permissions.md)：权限令牌及其允许的操作
- [I105 账户地址格式](/zh-hans/reference/i105.md)
- [命名约定](/zh-hans/reference/naming.md)：名称和别名的规则
- [数据模型 schema](/zh-hans/reference/data-model-schema.md)：以 JSON 表示的每种类型
- [Norito](/zh-hans/reference/norito.md)：用于交易和存储的二进制格式

## 节点运维 {#node-operation}

- [使用 Iroha 二进制文件](/zh-hans/reference/binaries.md)：各个程序及其构建方法
- [`iroha3d` 命令行](/zh-hans/reference/iroha3d-cli.md)：节点守护进程的选项
- [节点配置](/zh-hans/reference/peer-config/index.md)及其[参数](/zh-hans/reference/peer-config/params.md)
- [创世区块参考](/zh-hans/reference/genesis.md)：网络的第一个区块

## SDK {#sdks}

- [兼容性矩阵](/zh-hans/reference/compatibility-matrix.md)：每个 SDK 包含的内容
- [外部函数接口](/zh-hans/reference/ffi.md)：SDK 底层的原生库

## 术语 {#terms}

- [术语表](/zh-hans/reference/glossary.md)

实现源代码和与代码紧密相关的规范参见 [Iroha 仓库](https://github.com/hyperledger-iroha/iroha)。
