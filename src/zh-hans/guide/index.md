---
translation_locale: zh-hans
translation_source: /guide/index.md
translation_source_hash: 7e687d88c968c38c1d459f20550a2dbc46d123f4e1c79bd32910b831aea81eac
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 指南 {#guide}

在构建、运维或集成 Iroha 时使用本部分。首先通过 SDK 教程创建第一个客户端，然后在针对共享网络进行部署之前，阅读最佳实践和运维参考。

[构建一个应用程序](/zh-hans/guide/applications.md)

## 章节 {#sections}

| 部分 | 用途 |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| [SDK 教程](/zh-hans/guide/tutorials/) | 特定于语言的客户端设置和示例应用程序 |
| [最佳实践](/zh-hans/guide/best-practices/) | 面向生产环境的开发、部署、运维、安全和发布指南 |
| [配置与管理](/zh-hans/guide/configure/overview.md) | 本地对等节点配置、创世区块、客户端配置、密钥和对等节点管理 |
| [安全](/zh-hans/guide/security/) | 密钥处理、运维安全、VPN、欺诈监控和良好的权限管理习惯 |
| [高级运维](/zh-hans/guide/advanced/metrics.md) | 指标、性能检查、混沌测试、热重载和裸机运行 |

## 建议路径 {#recommended-path}

1. [安装 Iroha 3](/zh-hans/get-started/install-iroha.md) 并[启动本地网络](/zh-hans/get-started/launch-iroha.md)。
2. 选择一篇 [SDK 教程](/zh-hans/guide/tutorials/)，并提交一笔小额交易。
3. 在设计应用程序 API 之前，阅读[应用程序开发](/zh-hans/guide/best-practices/application-development.md)和[数据建模](/zh-hans/guide/best-practices/data-modeling.md)。
4. 在运行共享网络或生产网络之前，参照[网络部署](/zh-hans/guide/best-practices/network-deployment.md)、[运维](/zh-hans/guide/best-practices/operations.md)和[安全与访问](/zh-hans/guide/best-practices/security-and-access.md)。
5. 从本地开发推进到 Taira、Minamoto 或其他在线部署时，遵循[发布准备](/zh-hans/guide/best-practices/release-readiness.md)。
