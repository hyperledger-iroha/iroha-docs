---
translation_locale: zh-hans
translation_source: /guide/advanced/metrics.md
translation_source_hash: 56ee8f65049625c1541eddcc079237aea261c5d3744205fb81deca0c55c85ff1
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 性能与指标 {#performance-and-metrics}

Iroha 的性能取决于工作负载、验证节点拓扑、网络条件和共识设置。因此，单个 TPS 数值只有与采用固定配置的基准测试运行相关联时才有意义。

进行容量规划时，将性能视为一个运行范围：

- 网络接受所请求的交易速率
- 提交延迟（从执行提议到提交其区块的时间）保持在目标预算之内
- 交易队列保持在限制范围内
- 共识不依赖反复的视图更换或恢复路径

使用本页评估在给定的节点数量、网络延迟阈值和目标 TPS 下，某个部署处于高、中还是低性能状态。

## 测量什么 {#what-to-measure}

先从公开的节点快照和 Prometheus 抓取数据入手，再使用 CLI 读取需要运维身份验证的共识状态。运维密钥必须得到目标节点的许可，并且只在运行时加载。密钥路径必须是绝对路径，并且只有文件所有者可以读取该文件。使用 `kagami localnet generate` 创建的本地网络已备有一个可用的密钥：

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -s -H 'Accept: application/json' "$TORII/status" | jq .
curl -s "$TORII/metrics" > metrics.prom

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics

iroha --config ./localnet/client.toml ledger parameter list all
```

`ops sumeragi lanes` 显示每个共识通道的同类状态，`ops sumeragi evidence list` 显示已记录的验证节点不当行为。

公共 Taira 适合用于了解匿名节点快照的结构。没有 Taira 运维密钥时，有意不提供其运维诊断：

```bash
TAIRA=https://taira.sora.org

curl -fsS -H 'Accept: application/json' "$TAIRA/status" \
  | jq '{blocks, txs_approved, txs_rejected, queue_size, peers}'

curl -fsS "$TAIRA/v1/time/now" \
  | jq '{now, offset_ms}'
```

不要将在公共测试网上观察到的数据用作你自己部署的生产容量数值。

节点公开哪些内容取决于其节点文件中的 `telemetry_profile`：

| 配置 | `/status` | 需签名的状态、通道和诊断信息 | `/metrics` | 需签名的共识参数 |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | 否 | 否 | 否 | 否 |
| `operator`（默认） | 是 | 是 | 否 | 否 |
| `extended` | 是 | 是 | 是 | 否 |
| `developer` | 是 | 是 | 否 | 是 |
| `full` | 是 | 是 | 是 | 是 |

```toml
telemetry_profile = "full"
```

`/status` 和 `/metrics` 不需要签名，因此在没有访问控制的情况下，不要将它们暴露到互联网。生成的本地网络使用 `extended`。在这种网络中，除非选择 `full`，否则 `ops sumeragi params` 会被拒绝，但 `iroha ledger parameter list all` 可以读取相同的链上参数。

## 性能等级 {#performance-bands}

将以下等级用于目标吞吐量为 `Y` TPS、延迟预算为 `L` 毫秒的实测运行。工作负载的运行时间应足够长，涵盖预热阶段、稳态阶段和至少一个预期峰值负载阶段。

| 等级 | 条件 | 含义 |
| --- | --- | --- |
| 高 | 已接受吞吐量达到或超过 `Y`，p95 提交延迟低于 `0.8 * L`，队列始终低于容量的 10%，并且视图更换/恢复计数器保持平稳 | 该部署对于所请求的工作负载仍有余量 |
| 中 | 已接受吞吐量接近 `Y`，p95 提交延迟低于 `L`，队列稳定在容量的 50% 以下，并且很少发生视图更换 | 该部署可以工作，但承受突发负载的能力有限 |
| 低 | 已接受吞吐量低于 `Y`，p95 提交延迟超过 `L`，队列在运行期间增长，或者视图更换/背压计数器持续上升 | 所请求的工作负载超出了至少一个瓶颈 |

关键规则是看队列的变化方向。如果提交到网络的 TPS 大于已最终提交的 TPS，并且队列持续增长，那么即使短时间采样看起来健康，该部署也已经过载。

## 节点数量与法定人数 {#node-count-and-quorum}

更多的验证节点可以提高容错能力，但也会增加协调、签名和网络扇出的成本。首个发布版本的 Sumeragi 协议要求：

- 投票委员会的规模恰好为 `n = 3f + 1`
- `4 <= n <= 31`，因此有效的规模是 4、7、10，以此类推
- 提交所需的法定人数为 `2f + 1`
- 观察节点会同步区块，但不投票也不提议

| 验证节点 | 容错预算 | 提交法定人数 | 容量说明 |
| --- | --- | --- | --- |
| 4 | 1 | 3 | 容忍一个故障的常用最小规模 |
| 7 | 2 | 5 | 韧性更强，但投票流量和传播流量更多 |
| 10 | 3 | 7 | 协调成本更高；网络调优和入口调优更为重要 |
| 31 | 10 | 21 | 首个发布版本的最大委员会；应仔细对协调成本和签名成本进行基准测试 |

创世区块生成和启动验证会拒绝不符合要求的委员会规模；不要对该发布版本无法准入的拓扑进行基准测试。

在评估“X 个节点”时，将参与投票的验证节点与观察节点分开。添加观察节点的成本通常低于添加验证节点，但观察节点仍会消耗区块 gossip、区块同步、磁盘和网络带宽。

## 影响性能的因素 {#factors-that-influence-performance}

### 工作负载特征 {#workload-shape}

同样的 TPS，成本可能很低，也可能很高，具体取决于每笔交易执行的工作。记录：

- 每笔交易的指令数量
- 签名数量和签名算法
- 交易的字节大小和解压后的载荷大小
- 读写比例
- 元数据大小和资产操作
- 智能合约、触发器和 IVM 的执行成本
- 针对相同对等节点运行的查询负载

小额转移交易不能代表大量使用合约或元数据的工作负载。

### 共识节奏 {#consensus-cadence}

生效的 Sumeragi 参数快照包含已签名的不可变出块间隔和时钟漂移限制：

- `block_cadence_ms`
- `max_clock_drift_ms`

使用以下命令检查它们：

```bash
iroha --config ./localnet/client.toml ledger parameter list all | jq .sumeragi
```

`block_cadence_ms` 由已签名的创世区块确定，不能更改；它不是可在运行期间调整的选项。对于已签名创世区块输入不同的网络，只能将其作为独立的基准测试场景进行比较。一旦出现视图更换、缺失载荷拉取或背压，缩短出块间隔通常只会让过载更加明显，而不会提高可持续的吞吐量。

### 候选区块与入口限制 {#candidate-and-ingress-bounds}

区块大小是链上参数，因此每个验证节点都应用相同的限制：最大交易数（区块参数中的 `max_transactions`）和最大载荷（Sumeragi 参数中的 `max_block_bytes`）。

时序覆盖值只对各节点自身有效。除非测量结果显示存在问题，否则不要设置。每个覆盖值都有适合验证节点数量的默认值：

| 节点设置 | 控制内容 |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | 节点放弃某个领导者之前的等待时间（2000 ms；从 10 个验证节点起为 3000 ms） |
| `sumeragi.view_timeout_max_ms` | 多次失败后的最长等待时间（30000 ms） |
| `sumeragi.build_timeout_ms` | 领导者可用于构建区块的时间 |
| `sumeragi.rebroadcast_interval_ms` | 节点重新发送其共识状态的频率 |
| `sumeragi.fetch_retry_ms` | 向另一个对等节点请求缺失区块体之前的时间 |
| `sumeragi.sync_batch`、`sumeragi.sync_retry_ms` | 追赶请求的大小和重试时间 |
| `sumeragi.max_observers` | 节点跟踪的观察节点数量（64） |

节点在启动时会一并检查这些值，并拒绝可能导致共识停滞的组合。先将诊断快照与进程内存以及下面的 Sumeragi 指标进行对比，再逐个更改这些值：

```bash
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

### 网络条件 {#network-conditions}

共识性能对以下因素敏感：

- 验证节点之间的 RTT
- 抖动和丢包
- 区块载荷所需的带宽。领导者将每个载荷拆分为经过纠删编码的分片（Reed-Solomon，RS16），因此验证节点发送的字节数多于区块所含的字节数
- 区域之间的非对称链路
- 导致对等节点连接延迟的 NAT、防火墙或中继行为

作为规划原则，应将延迟预算设置得足够高，以涵盖验证节点之间的多次往返，以及执行时间和磁盘提交时间。如果 p95 网络 RTT 已经接近期望的 p95 提交延迟，则该目标并不现实。

### 队列与准入限制 {#queues-and-admission-limits}

准入设置和队列设置决定对等节点能够吸收多大的突发压力：

- `queue.capacity`
- `queue.capacity_per_user`
- `queue.max_retained_bytes`
- `queue.transaction_time_to_live_ms`
- 创世区块中的交易限制，例如最大签名数、指令数、字节数和解压后的字节数
- P2P 队列上限，例如 `network.p2p_queue_cap_high` 和 `network.p2p_queue_cap_low`

较高的队列容量可以暂时掩盖过载，但不会提高可持续的吞吐量。稳定的队列是健康的；不断增长的队列就是积压。

### 硬件与存储 {#hardware-and-storage}

测量每个验证节点，而不仅仅是领导者：

- 验证、签名验证和执行期间的 CPU 饱和度
- 队列、快照和载荷恢复缓冲区造成的内存压力
- 区块存储和快照的磁盘写入延迟
- 网络发送/接收饱和度
- 工作负载使用硬件加速时的可选硬件加速设置

最慢的投票验证节点可能决定网络的尾部延迟。

## Prometheus 信号 {#prometheus-signals}

指标名称来自已签入仓库的[遥测目录](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_telemetry/src/metrics/catalog_v2.tsv)。时间序列是否可用以及如何采样仍取决于构建功能和 `telemetry_profile`，因此在构建仪表板之前，先检查目标节点上的 `/metrics`。

Sumeragi 时间序列带有 `lane` 标签。对于主链，其值为 `global`；对于通道，其值为通道编号。

常用信号包括：

| 信号 | Prometheus 示例 | 观察要点 |
| --- | --- | --- |
| 已接受吞吐量 | `sum(rate(txs{type="accepted"}[5m]))` | 在稳态下应达到或超过目标 TPS |
| 拒绝 | `sum(rate(txs{type="rejected"}[5m]))` | 应能用测试计划解释 |
| 提交延迟 | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_commit_latency_ms_bucket[5m])))` | 将 p95/p99 与延迟预算进行对比 |
| 应用延迟 | `histogram_quantile(0.95, sum by (le, lane) (rate(sumeragi_apply_latency_ms_bucket[5m])))` | 从提交到持久存储的时间；磁盘较慢时会升高 |
| 进展 | `sumeragi_committed_height`、`sumeragi_applied_height` | 在负载下，两者应同步上升 |
| 队列深度 | `queue_size`、`sumeragi_tx_queue_depth` | 在峰值负载期间应保持在限制范围内 |
| 队列饱和度 | `sumeragi_tx_queue_saturated` | 持续的非零值表示过载 |
| 视图更换 | `view_changes`、`rate(sumeragi_view_changes_total[5m])`、`rate(sumeragi_timeout_votes_total[5m])` | 数值上升表明时序、拓扑、载荷或网络存在问题 |
| 丢弃的消息 | `sum by (lane, queue) (rate(sumeragi_dropped_total[5m]))`、`p2p_dropped_posts`、`p2p_dropped_broadcasts` | 负载期间的消息丢弃通常可以解释延迟尖峰 |
| 追赶和缺失的区块体 | `sum by (lane, kind) (rate(sumeragi_fetch_requests_total[5m]))` | 速率持续存在，说明节点不断缺少区块（`sync`）或区块体（`body`） |
| 共识停止 | `sumeragi_halted` | 只要值为 1 就需要运维人员处理；`reason` 标签说明原因 |
| 签名 | `sumeragi_signer_present`、`sumeragi_abstaining`、`sumeragi_unanchored` | 显示该节点是否投票。密钥未锚定的验证节点不会签名 |

在基于 [`cc18295e96`](https://github.com/hyperledger-iroha/iroha/commit/cc18295e9677e079d2e3eabe283e80e5e31bd7f3) 构建的节点上，`torii_websocket_connections_active` 统计当前的 WebSocket 连接数。每个连接从协议升级成功时开始计入，直到连接断开。查询 `/v1/blocks/stream` 时请选择 `stream="blocks"`，查询 `/v1/events/ws` 时请选择 `stream="events"`。本指南采用的版本 `ccca3ef0fa` 未提供此指标。

如果某个值只存在于 `/v1/sumeragi/status` 中（例如当前领导者），将该 JSON 快照与 Prometheus 抓取数据保存在同一组运行构件中。

源码树包含针对这些时间序列的 Grafana 仪表板 [`sumeragi_consensus.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/grafana/sumeragi_consensus.json) 和 Prometheus 告警规则 [`sumeragi_rules.yml`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/dashboards/alerts/sumeragi_rules.yml)。告警涵盖共识停止、提交停滞、节点等待应用区块以及密钥未锚定的情况。

如果想在不使用 Prometheus 的情况下快速查看，`iroha_monitor` 可在终端中显示一个或多个节点的视图：

```bash
cargo run -p iroha_monitor -- --attach http://127.0.0.1:8080
```

## 估算工作流 {#estimation-workflow}

1. 定义场景：
   - 验证节点数量和观察节点数量
   - 共识模式
   - 目标 TPS
   - p95 和 p99 提交延迟预算
   - 交易组合
   - 预期的网络 RTT、抖动和带宽
2. 记录生效的配置：

   ```bash
   iroha --config ./localnet/client.toml ledger parameter list all \
     > artifacts/parameters.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi status \
     > artifacts/sumeragi-status.json
   iroha --config ./localnet/client.toml \
     --operator-private-key-file "$OPERATOR_KEY_FILE" \
     --output-format json ops sumeragi diagnostics \
     > artifacts/sumeragi-diagnostics.json
   ```

3. 以目标 TPS 运行工作负载。
4. 在运行开始、中间和结束时采集状态和指标。
5. 使用性能等级表对该次运行进行分类。
6. 如果等级为中或低，每次更改一个因素并重复测试。

## 基准测试报告模板 {#benchmark-report-template}

只有在提供足以重现结果的背景信息时，才发布性能数值：

- Iroha 的提交版本、发布版本和功能标志
- 验证节点数量和观察节点数量
- 共识模式和已签名的出块间隔
- 确切的 `3f + 1` 委员会、法定人数和观察节点名册
- 链上区块限制、`sumeragi` 时序覆盖值，以及 `network` 和 `queue` 的上限
- 遥测配置
- 硬件、存储和 OS 的详细信息
- 对网络 RTT、抖动、丢包和带宽的假设
- 交易组合和载荷大小
- 施加的 TPS 和运行持续时间
- 已接受/被拒绝的 TPS
- p50/p95/p99 提交延迟
- 队列深度和饱和度
- 视图更换、丢弃的消息和追赶请求
- 每个验证节点的 CPU、内存、磁盘和网络利用率

如果没有这些详细信息，TPS 数值只能视为个例，不具有普遍参考价值。

## 相关页面 {#related-pages}

- [使用 Izanami 进行混沌测试](./chaos-testing.md)
- [Torii 端点](../../reference/torii-endpoints.md)
- [通过 CLI 操作 Iroha 3](../../get-started/operate-iroha-via-cli.md)
- [对等节点配置参考](../../reference/peer-config/params.md)
