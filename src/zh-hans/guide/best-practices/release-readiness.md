---
translation_locale: zh-hans
translation_source: /guide/best-practices/release-readiness.md
translation_source_hash: 5acf21c5fb677817a8e22382148ff9ebb5bf84eca95ddcae0f05d0e96346f5a7
translation_status: machine-validated
translation_engine: nllb-200-ct2+codex-semantic-review+claude-opus-5-6
---

# 发布准备 {#release-readiness}

在将 Iroha 应用程序或网络变更推向生产环境之前，先在能够暴露相关风险的最小环境中证明其行为，然后有计划地依次通过共享测试网和生产环境的各道关卡。

## 本地网络关卡 {#localnet-gate}

- 启动一个一次性本地网络，使用相同的 Iroha 版本系列，并使验证节点数量尽可能接近目标环境。
- 对交易构建器、查询解析、拒绝处理和配置加载运行单元测试。
- 使用应用程序以后将采用的同一种 SDK 或 CLI 方式，执行最小的成功读取路径和写入路径。
- 在测试构件中保存预期的交易哈希、状态、事件和状态读取结果。

参见[启动 Iroha 3](/zh-hans/get-started/launch-iroha.md) 和 [SDK 教程](/zh-hans/guide/tutorials/)。

## 共享测试网关卡 {#shared-testnet-gate}

- 使用 Taira 或其他共享测试网检验端点行为、费用、账户注资和延迟，并进行运维演练。
- 默认不启用对在线测试网的写入，使普通的测试运行不依赖网络可用性，也不花费测试网资金。
- 在提交每笔在线测试交易之前，验证签名者的资金、费用资产元数据、授权账户的权限和预期状态。
- 等待终态，然后使用只读查询验证最终状态。

参见[在 SORA 3 上开发：Taira 与 Minamoto](/zh-hans/get-started/sora-nexus-dataspaces.md)。

## 主网或生产环境关卡 {#mainnet-or-production-gate}

- 为生产环境使用独立的签名者、资金、域和配置路径。不要将测试网密钥或关于水龙头的假设带入生产环境。
- 使用[兼容性矩阵](/zh-hans/reference/compatibility-matrix.md)确认所需的跨 SDK 场景。另外，固定并测试部署所使用的确切 CLI、对等节点二进制文件、配置和网络发布版本。
- 在发布窗口之前，审查权限、费用赞助、速率限制、监控、备份状态和回滚标准。
- 对影响重大的写入，要求提供书面的交易计划或迁移计划。

## 回滚与恢复 {#rollback-and-recovery}

- 明确哪些变更可以通过部署代码回滚，哪些需要链上交易，哪些无法直接撤销。
- 对于链上数据变更，在第一次生产写入之前准备好补偿交易或迁移脚本。
- 对于网络变更，在发布期间确保可以取用先前的二进制文件、配置包、已签名的创世区块和运维手册。
- 升级节点之前，先停止节点，并使用 `--check-config`、`--check-storage` 和 `--check-replay` 运行新的二进制文件。这些检查不会更改已存储的账本。
- 根据拒绝率、队列增长、延迟或对等节点健康状况等客观信号，设定决定是否中止发布的时间点。

## 最终检查清单 {#final-checklist}

- 配置特定于环境，并且不包含仅用于测试的机密信息。
- 交易的重试行为是幂等的，或有明确的次数限制。
- 应用程序能够区分拒绝、过期、超时和端点不可用等故障。
- 监控涵盖吞吐量、延迟、队列深度、拒绝、视图更换和相关的业务事件。
- 运维人员拥有针对预期故障模式的运维手册。
- 安全审查涵盖密钥保管、权限、网络开放范围和自动化流程的授权。
