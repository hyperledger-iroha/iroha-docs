---
translation_locale: zh-hans
translation_source: /guide/best-practices/network-deployment.md
translation_source_hash: 580adfdf88155afca4bf11522f21ad785ff4053e8f0c853b6898b707246c8e11
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 网络部署 {#network-deployment}

将 Iroha 网络视为一个协同运行的系统。所有验证节点必须使用相同的已签名创世区块和相同的共享 `network.toml`。如果节点配置中的某项共识设置与已签名的创世区块不同，节点会拒绝启动。

## 环境隔离 {#environment-separation}

- 为本地开发、共享测试网、预发布环境和生产环境分别维护独立的配置包。
- 为每个非一次性的环境生成全新的密钥。不要在生产环境中重复使用本地网络或 Taira 的密钥材料。
- 将对等节点配置、客户端配置、已签名的创世区块、脚本和部署说明放在一起，作为一个带版本的发布构件保存。
- 将私钥存储在仓库和部署模板之外。

参见[网络部署密钥](/zh-hans/guide/configure/keys-for-network-deployment.md)。

## 创世区块与拓扑 {#genesis-and-topology}

- 在每台验证节点主机上运行 `kagami node init`，并且只收集其输出的验证节点行。`kagami network create` 会检查它们的持有证明，并写入每个节点共享的文件。私钥绝不会离开其所在主机。
- 使用 `3f + 1` 个验证节点。最少为四个，可以容忍一个故障验证节点。
- 在上线前选定验证节点和共识设置。在许可制网络中，验证节点由创世区块固定。
- 在容量规划中将验证节点与观察节点分开考虑。观察节点不投票也不提议，但仍会占用存储、区块同步和网络带宽。
- 不要计划在运行中的网络上替换创世区块。已签名的创世区块不同，就会形成不同的网络。

请按照[四个验证节点的启动指南](/zh-hans/get-started/launch-iroha.md)用 Docker 启动网络，并测试停止一个验证节点后的恢复流程。

参见[创世区块](/zh-hans/reference/genesis.md)、[对等节点管理](/zh-hans/guide/configure/peer-management.md)和[性能与指标](/zh-hans/guide/advanced/metrics.md#node-count-and-quorum)。

## Torii 与网络访问 {#torii-and-network-access}

- 如果在主机或私有网络之外开放 Torii，将其置于反向代理或防火墙之后。
- 在部署有需要时，在网络边缘终止 TLS，并应用基本身份验证、速率限制和请求大小控制。CLI 和 Rust 客户端会发送 `client.toml` 中 `[basic_auth]` 的基本身份验证凭据。
- 只发布该环境需要的端点。运维路由和遥测路由应比公开的只读路由受到更严格的限制。`/status` 和 `/metrics` 不需要签名，因此应在网络边缘对其加以限制。
- 如果对等节点不应直接接受远程流量，将监听地址绑定到主机本地接口。

参见 [Torii 端点](/zh-hans/reference/torii-endpoints.md)和[虚拟专用网络](/zh-hans/guide/security/vpn.md)。

## 共识与容量 {#consensus-and-capacity}

- 在选择出块间隔之前，先对部署进行测量。已签名的创世区块会固定该间隔，因此应在验证节点数量和网络延迟相同的网络上进行测试。
- 除非测量结果表明默认的 `sumeragi.view_timeout_base_ms` 过短，否则保留默认值。它只对各节点自身有效，不会改变出块间隔。
- 关注队列的变化趋势，而不只是吞吐量的短时采样。如果队列在负载稳定时不断增长，说明网络已过载。
- 为每次基准测试记录实际生效的 Sumeragi 参数、遥测配置、验证节点数量、网络 RTT、工作负载特征和硬件详情。
- 每次只更改一项有界队列限制或载荷恢复限制，并保留更改前后的延迟、流量、内存和背压数据。

参见[性能与指标](/zh-hans/guide/advanced/metrics.md)。

## 裸机与进程管理 {#bare-metal-and-process-management}

- 每个对等节点的 `config.toml`、数据目录和端口都要相互独立。数据目录在 `secrets/` 中保存节点的密钥，在 `state/` 中保存其账本。
- 每次使用更改过的二进制文件或配置启动之前，运行 `iroha3d --config <file> --check-config`。
- 使用 systemd 等进程管理器，并明确设置重新启动、日志和资源策略。
- 将测试拓扑迁移到受管理的主机时，保留 Kagami 本地网络文件包中生成的 README 和启动命令。

参见[在裸机上运行 Iroha](/zh-hans/guide/advanced/running-iroha-on-bare-metal.md)。
