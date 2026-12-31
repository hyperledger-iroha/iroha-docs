---
translation_locale: zh-hans
translation_source: /guide/best-practices/index.md
translation_source_hash: b668a6053f9c34cc6c801d29cb627fcd4d5bdd81a99f2374df2f8192f21edf4b
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6
---

# 最佳实践 {#best-practices}

本部分汇集了面向生产环境的 Iroha 应用程序和网络指南。内容按照你需要做出的决策组织，而不是按照恰好实现该决策的功能组织。

在进行共享测试网演练、生产环境上线或重大客户端发布之前，将本部分用作检查清单。

## 类别 {#categories}

| 类别 | 重点 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [应用程序开发](./application-development.md) | 客户端配置、交易提交、重试、事件、查询和智能体辅助开发 |
| [数据建模](./data-modeling.md) | 域、账户、资产、NFT、元数据、链下数据和命名约定 |
| [网络部署](./network-deployment.md) | 创世区块、拓扑、对等节点密钥、Torii 的开放范围、共识设置和环境隔离 |
| [运维](./operations.md) | 可观测性、运维手册、备份、变更管理、容量检查和事故处理 |
| [安全与访问](./security-and-access.md) | 机密信息处理、权限、技术账户、网络访问和审计记录 |
| [发布准备](./release-readiness.md) | 本地网络、Taira、Minamoto、兼容性检查、在线网络的防护措施和回滚规划 |

## 通用规则 {#cross-cutting-rules}

- 将本地开发、共享测试网和生产环境的配置分开。
- 将创世区块、对等节点拓扑、执行器策略和密钥材料视为受控的部署构件。
- 有意识地为需要长期保存的账本状态建模。不要将元数据当作存放大型、私密或频繁变化数据的场所。
- 通过幂等的工作流提交交易，这些工作流应能够处理拒绝、过期、重试和状态延迟。
- 优先采用范围较窄的权限、专用技术账户和明确的运维手册，而不是宽泛的管理员访问权限。
- 使用一次性本地网络和共享测试网进行可选诊断。完整的回归运行、演练和浸泡测试时长都不是部署前提；已签名源码的保管以及部署工作流自身的检查仍然适用。

## 相关参考 {#related-references}

- [配置与管理](/zh-hans/guide/configure/overview.md)
- [安全](/zh-hans/guide/security/)
- [性能与指标](/zh-hans/guide/advanced/metrics.md)
- [兼容性矩阵](/zh-hans/reference/compatibility-matrix.md)
- [Torii 端点](/zh-hans/reference/torii-endpoints.md)
- [权限令牌](/zh-hans/reference/permissions.md)
