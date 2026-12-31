---
translation_locale: zh-hans
translation_source: /guide/best-practices/security-and-access.md
translation_source_hash: 55c0fa5e0e1213f2cbace48dcceca0500f51c916f3bede331d587585ec485b06
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+reviewed-supplemental-naming-link
---

# 安全与访问 {#security-and-access}

Iroha 的安全实践应以范围较窄的授权、受控的密钥保管、明确的网络开放范围和可审计的变更为基础。

## 密钥保管 {#key-custody}

- 使用达到生产级别的熵生成生产密钥，并将私钥存储在仓库、问题跟踪系统、提示词、聊天记录和 CI 输出之外。
- 为客户端、对等节点、创世区块签名、验证节点、费用赞助方和技术账户使用各自独立的密钥材料。
- 按照书面流程轮换密钥，并在真正发生安全事件之前演练恢复。
- 如果部署风险足以证明其必要性，对高价值签名密钥使用由硬件或操作系统支持的存储。

参见[生成加密密钥](/zh-hans/guide/security/generating-cryptographic-keys.md)和[存储加密密钥](/zh-hans/guide/security/storing-cryptographic-keys.md)。

## 权限 {#permissions}

- 授予能够支持该工作流的最小权限令牌或角色。
- 为服务、触发器、智能体和自动化流程优先使用专用技术账户。避免通过运维人员的个人账户运行长期存在的自动化流程。
- 在创世区块中决定由谁持有 `CanManagePeers`、`CanManageRoles` 和 `CanUpgradeExecutor`。默认执行器不允许任何人在之后授予这些权限。
- 在生产启动之前,审查对等节点管理,元数据突变,铸造、销毁,触发注册,执行器更改和 SORA Nexus 治理权.
- 在需要临时权限的维护窗口或迁移结束后，撤销这些权限。

参见[权限](/zh-hans/blockchain/permissions.md)和[权限令牌](/zh-hans/reference/permissions.md)。

## 网络暴露面 {#network-exposure}

- 根据环境限制点对点路由、Torii 路由、遥测路由和运维路由。公开的读取访问并不意味着公开的写入访问或运维访问。
- 在适合该部署的情况下，使用 VPN、防火墙、反向代理、TLS 终止和速率限制。
- 不要让基本身份验证凭据、代理令牌和转发的标头出现在已提交到仓库的配置中。
- 测试未经授权的客户端是否无法访问受限路由。

参见[虚拟专用网络](/zh-hans/guide/security/vpn.md)和 [Torii 端点](/zh-hans/reference/torii-endpoints.md)。

## 欺诈与滥用监控 {#fraud-and-abuse-monitoring}

- 监控账本事件和运维信号，以发现意外的资产转移、权限授予、触发器变更、对等节点变更和反复被拒绝的交易。
- 通过交易哈希、区块高度、事件记录、日志和状态快照保留证据。
- 将告警发送给负责受影响资产或工作流的安全、运维和业务负责人。

参见[欺诈监控](/zh-hans/guide/security/fraud-monitoring.md)。

## 智能体与自动化防护措施 {#agent-and-automation-guardrails}

- 自动化流程最初只使用只读权限，仅在工作流经过审查后才添加写入授权。
- 对在线网络的变更要求人工明确批准，除非该自动化流程是有意部署的生产服务。
- 不要在智能体的提示词中暴露私钥。使用本地代码，从环境变量、钥匙串、硬件签名器或已被版本控制忽略的配置文件中加载机密信息。
- 以支持审计且不泄露机密材料的方式，记录自动化流程的决策。
