---
translation_locale: zh-hans
translation_source: /guide/advanced/chaos-testing.md
translation_source_hash: 456f768fa98afb0c0ac8d40089c9a7bcf7297f8b1b9870de2fc4f570edac89fd
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 使用 Izanami 进行混沌测试 {#chaos-testing-with-izanami}

Izanami 是上游 Iroha 工作区中的混沌测试工具。它启动一个一次性的本地 Iroha 集群，提交可配置的工作负载，并向选定的对等节点注入故障，让运维人员能够检查网络在受控故障下是否持续取得进展。

将 Izanami 用于生产前的韧性检查、重现回归问题和共识调优。不要让它指向生产网络：该工具在设计上完全掌控由它启动的对等节点，包括重启对等节点、清除存储、暂时分隔受信任的对等节点，以及对本地 CPU 或磁盘施加压力。

## 前提条件 {#prerequisites}

从 [Iroha 源码仓库](https://github.com/hyperledger-iroha/iroha)运行 Izanami，而不是从本文档仓库运行：

```bash
git clone --no-checkout https://github.com/hyperledger-iroha/iroha.git
cd iroha
git checkout --detach ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76
cargo build -p izanami
```

必须明确允许该二进制文件创建和操控联网的对等节点。每次以非 TUI 方式运行时传入 `--allow-net`，或在 TUI 中启用 `allow_net`。

```bash
cargo run -p izanami -- --allow-net --peers 4 --faulty 1 --duration 120s
```

要以交互方式配置运行：

```bash
cargo run -p izanami -- --tui --allow-net
```

Izanami 将每次运行的设置保存在用户配置目录中。TUI 以已保存的设置启动，你传入的标志会覆盖这些设置。不带 `--tui` 的运行只使用标志及其默认值。在开始运行之前，检查所显示的设置。

## 基线运行 {#baseline-run}

在添加严重故障之前，先从一个可重现的基线开始：

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --target-blocks 100 \
  --progress-interval 15s \
  --progress-timeout 120s \
  --latency-p95-threshold 2s \
  --tps 15 \
  --max-inflight 32 \
  --submitters 1 \
  --seed 42
```

`--peers` 必须是包含 `3f + 1` 个对等节点的有效验证节点组：4、7、10，依此类推，最多 31。`--faulty` 不能超过 `f`，因此四个对等节点的运行允许一个故障对等节点。

只有当集群达到所请求的目标区块、在超时时间内持续取得进展，并且不超过可选的 p95 出块间隔阈值时，此次运行才算成功。

将命令、种子、Iroha 提交版本、对等节点数量、故障对等节点数量、工作负载配置、目标 TPS 和延迟阈值与日志一起记录。没有这些值，其他运维人员就无法重现相同的故障模式。

## 工作负载配置 {#workload-profiles}

Izanami 有两种工作负载配置：

| 配置 | 用途 | 说明 |
| -------- | -------------------------------------------------- | -------------------------------------- |
| `stable` | 长时间浸泡测试和可重现的性能检查 | 优先采用可安全执行的操作方案 |
| `chaos` | 覆盖故障路径 | 包含有意设置为无效的操作方案 |

先使用 stable 配置：

```bash
cargo run -p izanami -- --allow-net --workload-profile stable --seed 42
```

充分了解基线之后，再切换到 chaos 配置：

```bash
cargo run -p izanami -- --allow-net --workload-profile chaos --seed 42
```

除非明确允许，否则 stable 运行会禁用合约部署操作方案：

```bash
cargo run -p izanami -- \
  --allow-net \
  --workload-profile stable \
  --allow-contract-deploy-in-stable
```

如果运行应使用上游工作区中内置的 SORA Nexus 默认值，使用 `--nexus`。这些默认值还会选择 NPoS 共识。

传入 `--diagnostic-dir <DIR>` 可保留对等节点诊断信息的副本。运行结束时，Izanami 会删除集群。

## 故障控制 {#fault-controls}

当 `--faulty` 大于零时，必须至少启用一个故障场景。故障开关默认启用，布尔标志可以使用 `=false` 禁用。Izanami 在两次故障之间等待 5 到 20 秒；使用 `--fault-interval-min` 和 `--fault-interval-max` 更改该范围。

| 故障 | CLI 标志 | 测试内容 |
| ------------------------ | ------------------------------------------ | ------------------------------------------ |
| 崩溃与重启 | `--fault-enable-crash-restart` | 对等节点进程丢失与恢复 |
| 清除存储并重启 | `--fault-enable-wipe-storage` | 在本地状态缺失时恢复 |
| 大量发送无效交易 | `--fault-enable-spam-invalid-transactions` | 准入路径和拒绝路径 |
| 网络延迟 | `--fault-enable-network-latency` | 对等节点之间的 gossip 传播缓慢 |
| 网络分区 | `--fault-enable-network-partition` | 暂时隔离受信任的对等节点 |
| CPU 压力 | `--fault-enable-cpu-stress` | 本地验证和调度压力 |
| 磁盘饱和 | `--fault-enable-disk-saturation` | 本地存储压力 |

只测试网络分区的运行：

```bash
cargo run -p izanami -- \
  --allow-net \
  --peers 4 \
  --faulty 1 \
  --duration 5m \
  --fault-window-start 60s \
  --fault-window-end 180s \
  --tps 15 \
  --submitters 1 \
  --max-inflight 32 \
  --fault-enable-crash-restart=false \
  --fault-enable-wipe-storage=false \
  --fault-enable-spam-invalid-transactions=false \
  --fault-enable-network-latency=false \
  --fault-enable-network-partition=true \
  --fault-enable-cpu-stress=false \
  --fault-enable-disk-saturation=false \
  --seed 42
```

使用 `--fault-window-start` 和 `--fault-window-end`，在注入故障之前和之后各保留一段受控的稳态时间。这样更容易区分启动噪声和故障的影响。

## 场景形态 {#scenario-shapes}

上游的 [Izanami 场景目录](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/izanami_communication_vulnerabilities.md)将常见的区块链通信故障形态映射到 CLI 配置方案。你可以使用相同的标志对其建模：

| 场景 | 典型形态 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 定向负载 | `--faulty 0`、较高的 `--tps`、一个提交者、较高的 `--max-inflight` |
| 瞬时故障 | 仅在有界的故障窗口内启用崩溃/重启 |
| 停止与恢复 | 使用对等节点数量所允许的最大 `--faulty` 值，并配合崩溃/重启 |
| 领导者隔离 | 恰好使用一个故障对等节点，并且只启用网络分区故障；Izanami 会跟踪 Sumeragi 领导者遥测 |

Izanami 无法丢弃网络数据包，因此不能重现丢包场景。

要运行整套测试，使用源代码树中的矩阵脚本：

```bash
scripts/run_izanami_communication_vulnerability_matrix.sh --mode quick
```

每次只更改一个变量。如果在同一次运行中更改对等节点数量、工作负载配置、故障窗口和 TPS，结果就难以解读。

## 需要关注的内容 {#what-to-watch}

运行期间，观察与性能验证相同的信号：

- 每个正在运行的对等节点的区块高度进展
- 已提交、已接受、被拒绝和超时的交易
- 队列深度、队列饱和度和端点背压
- 视图更换和超时投票
- 对缺失区块和区块体的请求
- 运行对等节点的主机上的 CPU、内存、磁盘和网络饱和度

最后一行 `izanami::summary` 日志报告本次运行的结果。要查看 Izanami 自身的更多活动，使用 `--log-filter` 或 `RUST_LOG` 提高日志级别：

```bash
RUST_LOG=izanami=debug cargo run -p izanami -- --allow-net --seed 42
```

更改时序设置之前，先将 p95 出块间隔与 `sumeragi_commit_latency_ms`、视图更换计数器和队列压力进行对比。参见[性能与指标](./metrics.md#prometheus-signals)。

## 解读结果 {#interpreting-results}

如果所有选定的对等节点都持续提交区块，积压没有无限增长，并且在配置的窗口结束后故障不再引发新的恢复活动，则将该次运行视为健康。

出现以下情况时，将该次运行视为失败：

- 区块进展停滞的时间超过 `--progress-timeout`
- 各对等节点的高度出现分歧，并且没有重新收敛
- p95 延迟超过 `--latency-p95-threshold`
- 故障窗口关闭后，队列在运行的剩余时间内持续增长
- 所选的工作负载无法解释被拒绝或超时的交易
- 对等节点重启、存储清除或分区恢复需要手动清理

发生失败后，使用相同的种子并减少一种故障类型，重新运行。这样可以在缩小故障范围的同时，使工作负载和时序保持可重现。

## 相关页面 {#related-pages}

- [性能与指标](./metrics.md)
- [在裸机上运行 Iroha](./running-iroha-on-bare-metal.md)
- [Torii 端点](../../reference/torii-endpoints.md)
