---
translation_locale: zh-hans
translation_source: /guide/best-practices/operations.md
translation_source_hash: 08b7cd72ef330f75260c2d29121e61be5cdcf44bd0121ef4f629bab2677c04ea
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+codex+reviewed-first-release-source-amendment
---

# 运维 {#operations}

运维就绪意味着无需依赖对验证节点主机的临时访问，就可以对网络进行观测、更改、备份和恢复。

## 可观测性 {#observability}

- 有意识地选择遥测配置。默认配置 `operator` 提供 `/status`，并为由运维密钥签名的请求提供 Sumeragi 状态路由。需要 `/metrics` 时使用 `extended`；在还需要开发者路由的测试运行期间使用 `full`。
- 在仪表板上显示已接受的吞吐量、被拒绝的吞吐量、提交延迟、队列深度、队列饱和度、视图更换、被丢弃的共识消息和存储压力。
- 将状态快照、抓取的指标、日志和部署配置保存在同一组事故构件或基准测试构件中。
- 对队列持续增长、拒绝数量意外激增、区块高度停滞、视图频繁更换以及对等节点健康状况的变化发出告警。

参见[性能与指标](/zh-hans/guide/advanced/metrics.md)。

## 运维手册 {#runbooks}

- 为对等节点重新启动, Torii 降级,关键妥协,许可错误,费用赞助商耗尽,排队和网络分区症状编写运行簿.
- 写明写入操作之前要执行的确切只读检查，尤其是在注册对等节点、授予权限和更改参数之前。
- 如果紧急联系人和升级上报规则包含非公开的运维数据，将它们保存在文档仓库之外。
- 在每次事故、演练或重大升级之后，审查运维手册。

参见[运维安全](/zh-hans/guide/security/operational-security.md)。

比较多个节点的多次采样结果。示例使用本地网络。

```bash
TORII=http://127.0.0.1:8080
for sample in 1 2 3; do
  curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
    | jq '{blocks, peers, queue_size, txs_approved, txs_rejected}'
  sleep 5
done
```

### 共识停止 {#stalled-consensus}

`blocks` 是账本高度，`peers` 是已连接的对等节点数，`queue_size` 是等待中的交易数。验证节点不会创建空区块，因此空闲网络的高度保持不变是正常现象。

如果队列中有任务且所有节点的区块高度都停滞，请检查法定人数并恢复连接。如果仍然无法提交区块，请通知值班人员。

::: details 快速检查 · Sumeragi

先从公开的节点快照和 Prometheus 抓取数据入手，再使用 CLI 读取需要运维身份验证的共识状态。运维密钥必须得到目标节点的许可，并且只在运行时加载。密钥路径必须是绝对路径，并且只有文件所有者可以读取该文件。使用 `kagami localnet generate` 创建的本地网络已备有一个可用的密钥：

```bash
export TORII=http://127.0.0.1:8080
export OPERATOR_KEY_FILE="$PWD/localnet/runtime/operator-signer.key"

curl -fsS -H 'Accept: application/json' "$TORII/status" | jq .
curl -fsS "$TORII/metrics" | grep -E '^sumeragi_(halted|committed_height|applied_height)'

iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi status
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$OPERATOR_KEY_FILE" \
  --output-format json ops sumeragi diagnostics
```

:::

| 信号 | Prometheus 示例 | 观察要点 |
| --- | --- | --- |
| 进展 | `sumeragi_committed_height`、`sumeragi_applied_height` | 在负载下，两者应同步上升 |
| 视图更换 | `view_changes`、`rate(sumeragi_view_changes_total[5m])`、`rate(sumeragi_timeout_votes_total[5m])` | 数值上升表明时序、拓扑、载荷或网络存在问题 |
| 共识停止 | `sumeragi_halted` | 只要值为 1 就需要运维人员处理；`reason` 标签说明原因 |

[节点数量与法定人数](/zh-hans/guide/advanced/metrics.md#node-count-and-quorum) · [测量什么](/zh-hans/guide/advanced/metrics.md#what-to-measure)

### Torii 响应缓慢或不可用 {#torii-degraded}

```bash
TORII=http://127.0.0.1:8080
curl -fsS --max-time 10 "$TORII/livez"
curl -sS --max-time 10 -w '\nHTTP %{http_code}\n' "$TORII/readyz"
curl -fsS --max-time 10 -H 'Accept: application/json' "$TORII/status" \
  | jq '{blocks, peers, queue_size}'
```

当共识准入可用时，`/readyz` 返回 `Ready`。当共识驱动程序不存在或已停止、节点以紧急 Fast 模式运行，或已启用的 ISO 20022 桥接无法持久保存其审计记录时，它返回 `503`。使用 `/readyz` 控制是否放行流量，使用 `/livez` 决定是否重启。

**验证**

暂停向未就绪的节点分配流量。如果只有外部读取失败，请检查代理。收到 `Ready` 并成功读取后再恢复流量。

### 队列饱和度 {#queue-saturation}

关键规则是看队列的变化方向。如果提交到网络的 TPS 大于已最终提交的 TPS，并且队列持续增长，那么即使短时间采样看起来健康，该部署也已经过载。

::: details 快速检查 · /metrics

```bash
curl -fsS --max-time 10 http://127.0.0.1:8080/metrics | grep -E '^(queue_size|sumeragi_tx_queue_(depth|saturated))'
```

| 配置 | `/status` | 需签名的状态、通道和诊断信息 | `/metrics` | 需签名的共识参数 |
| -------------------- | --------- | ------------------------------------- | ---------- | --------------------------- |
| `disabled` | 否 | 否 | 否 | 否 |
| `operator`（默认） | 是 | 是 | 否 | 否 |
| `extended` | 是 | 是 | 是 | 否 |
| `developer` | 是 | 是 | 否 | 是 |
| `full` | 是 | 是 | 是 | 是 |

:::

| 信号 | Prometheus 示例 | 观察要点 |
| --- | --- | --- |
| 队列深度 | `queue_size`、`sumeragi_tx_queue_depth` | 在峰值负载期间应保持在限制范围内 |
| 队列饱和度 | `sumeragi_tx_queue_saturated` | 持续的非零值表示过载 |

**验证**

降低提交和重试频率。等队列缩短、饱和状态解除且区块高度增加后，再逐步恢复。

### 恢复验证节点 {#validator-recovery}

如果存储的数据完好，请修正配置错误并正常重启。如果数据丢失，请按下方的还原步骤操作。

```bash
iroha3d --config node/config.toml --check-config
```

验证解析后的配置和可用的创世材料，然后退出，不绑定网络套接字。配置和创世区块均有效时，守护进程输出 `Ready`；配置有效但本地没有创世区块时，输出 `Pending`。与真正启动时一样，如果缺少 SoraNet 传输身份或流式传输身份，会先创建该身份。

::: warning `--sumeragi-assert-fresh-key`
切勿对丢失数据的验证节点使用该标志。在正在运行的对等节点重新记录其密钥之前，此类验证节点不会签署任何内容。在 `kagami localnet generate` 生成的文件包中，创建空文件 `nodes/peerN/state/sumeragi-reanchor`，即可以这种方式启动一次该验证节点。
:::

**验证**

处理另一个验证节点前，确认此节点已追上其他节点并恢复投票。

| 信号 | Prometheus 示例 | 观察要点 |
| --- | --- | --- |
| 进展 | `sumeragi_committed_height`、`sumeragi_applied_height` | 在负载下，两者应同步上升 |
| 签名 | `sumeragi_signer_present`、`sumeragi_abstaining`、`sumeragi_unanchored` | 显示该节点是否投票。密钥未锚定的验证节点不会签名 |

### 从备份还原 {#restore-backup}

停止原验证节点。离线检查还原的副本。任一检查出错时，保持停机并通知值班人员。

在非生产主机上验证恢复结果。在节点停止的状态下，运行 `iroha3d --config <file> --check-storage` 以确认区块可读，并使用 `--check-replay` 重新执行这些区块，将结果与经过认证的结果进行对比。

```bash
iroha3d --config node/config.toml --check-storage && \
  iroha3d --config node/config.toml --check-replay
```

恢复或克隆验证节点的数据之后，使用 `--sumeragi-storage-restored` 启动该节点一次。每次最多恢复 `f` 个验证节点。

**验证**

处理另一个验证节点前，确认此节点已追上其他节点并恢复投票。

[`--sumeragi-storage-restored`](/zh-hans/reference/iroha3d-cli.md#arg-sumeragi-storage-restored)

## 备份与恢复 {#backups-and-recovery}

- 按照部署所要求的恢复点备份对等节点存储。先停止节点，以确保副本一致。
- 将 `<data_dir>/state/kura-sumeragi-records` 排除在所有备份和磁盘镜像之外。这些是验证节点的签名安全记录，旧副本无法防止它重复投票。
- 确保即使某台验证节点主机不可用，也能恢复已签名的创世区块、发布元数据、对等节点配置和密钥保管记录。
- 记录恢复流程是从其他对等节点同步、从备份恢复，还是使用新身份替换发生故障的对等节点。
- 绝不要等到发生生产事故时才第一次测试恢复流程。

[从备份还原](#restore-backup)

## 变更管理 {#change-management}

- 将链上配置变更视为交易：它们需要审查、预检读取、授权和变更后的验证。
- 更改节点设置时，编辑节点的文件，使用 `--check-config` 进行检查，然后重新启动节点。没有可更改这些设置的远程接口。
- 每次只重新启动一个验证节点，等它追赶到最新状态后，再重新启动下一个。
- 升级对等节点二进制文件时，制定兼容性计划，并设定决定是否回滚的时间点。
- 安装对等节点版本前，应验证该版本实现了网络已认证的运行时选择，以及其启动检查点之上的历史。协议定义的变更需要经过资格验证并由治理批准的选择转换；激活后，恢复应使用纠正性转换，而不是降级到不兼容的旧二进制版本。
- 除非迁移计划有此要求，否则避免在同一维护窗口内更改对等节点拓扑、共识设置和应用程序工作负载。
- 记录运维变更的交易哈希和区块高度。

参见[热重载](/zh-hans/guide/advanced/hot-reload.md)和[兼容性矩阵](/zh-hans/reference/compatibility-matrix.md)。

## 容量评审 {#capacity-reviews}

- 当验证节点数量、硬件、网络部署位置、工作负载构成或共识参数发生变化时，重新运行负载检查。
- 测量预热阶段、稳定状态和预期的峰值负载，而不要依赖最佳情况下的短时吞吐量采样。
- 将已接受的吞吐量与已提交的吞吐量和队列深度进行比较。如果客户端发送的 TPS 超过已在区块中提交的 TPS，并且队列不断增长，说明网络已超出其可持续的处理能力。
