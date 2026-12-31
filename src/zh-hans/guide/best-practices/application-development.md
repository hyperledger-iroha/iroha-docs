---
translation_locale: zh-hans
translation_source: /guide/best-practices/application-development.md
translation_source_hash: 20b7e66009dd74a3457bf74d5adc293126779db1ce9751636b9ae0479e4a4e97
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+reviewed-source-title-amendment
---

# 应用程序开发 {#application-development}

Iroha 应用程序应使交易行为明确，将签名状态控制在限定范围内，并以便于在生产环境中观测的方式使用查询和事件。

## 客户端设置 {#client-setup}

- 将客户端配置存储在应用程序源代码之外。从特定于环境的配置中加载链 ID、网络 ID、Torii URL、签名账户和交易设置。
- 为本地网络、Taira、Minamoto 和私有网络分别保存独立的 `client.toml` 文件。从测试网复制来的签名者绝不应成为主网签名者。
- 慎重设置交易有效期和状态超时。有效期过短，交易可能会在正常的网络抖动下过期；有效期过长，则可能更难判断重复提交的情况。
- 只有当重复的交易应具有不同的哈希值时，才使用 `nonce = true`。对于幂等的业务操作，存储并重复使用应用程序的请求 ID，以便追踪重试。

当前的 TOML 字段参见[客户端配置](/zh-hans/guide/configure/client-configuration.md)。

## 交易 {#transactions}

- 尽可能使用带类型的 SDK 指令构建交易，而不是使用原始 JSON 或由字符串拼接的载荷。
- 为每笔交易选择由谁支付费用：授权账户或赞助方。
- 使用只读查询对重要的写入进行预检：账户是否存在、资产余额、权限状态、费用资产是否可用，以及目标对象的状态。
- 提交之前，记录交易哈希、授权账户、指令摘要和预期的状态变化。
- 对 `Rejected`、`Expired` 和超时这几种结果分别处理。超时表示客户端没有观察到最终状态，并不证明网络忽略了该交易。
- 写入成功后，使用与业务操作相匹配的查询或事件检查点验证最终状态。

交易的运作机制参见[交易](/zh-hans/blockchain/transactions.md)。

## 查询与事件 {#queries-and-events}

- 使用查询获取当前状态，使用事件流获取变更通知。避免用反复执行的宽泛查询代替事件处理。
- 对宽泛的可迭代查询进行分页，例如账户、资产和区块列表。
- 订阅和触发器优先使用范围较窄的过滤器。宽泛的过滤器有助于诊断，但可能会增加不必要的执行开销和客户端处理开销。
- 将只读冒烟检查与已签名交易的测试分开，以便更容易诊断端点的可用性。

参见[查询](/zh-hans/blockchain/queries.md)、[事件](/zh-hans/blockchain/events.md)和[过滤器](/zh-hans/blockchain/filters.md)。

## 智能体辅助开发 {#agent-assisted-development}

- 先让智能体查看文档、SDK 代码和只读的网络状态，再要求它们编写交易代码。
- 默认不运行面向在线网络的测试，只有设置 `TAIRA_LIVE=1` 之类的环境标志时才启用。
- 不要将私钥、账户恢复材料、API 令牌或转发的身份验证标头粘贴到提示词中。
- 在任何智能体提交测试网的在线交易之前，要求提供交易计划。该计划应写明网络、授权账户、指令、费用资产、预检读取、预期结果和重试行为。

有关 Taira MCP 工作流程，请参阅[在 SORA Nexus 上构建：Taira 与 Minamoto](/zh-hans/get-started/sora-nexus-dataspaces.md#taira-mcp-for-agents)。

## SDK 使用规范 {#sdk-hygiene}

- 参照[兼容性矩阵](/zh-hans/reference/compatibility-matrix.md)，同时固定 SDK 和二进制文件的版本。
- 使生成的客户端代码、代码片段和示例与固定的上游工作区修订版本保持同步。
- 为构建交易的代码添加单元测试，并为应用程序所依赖的最小读取路径和写入路径添加集成测试。
