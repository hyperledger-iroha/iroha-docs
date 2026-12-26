---
translation_locale: zh-hans
translation_source: /blockchain/staking.md
translation_source_hash: 1af15a2641407c2bcb69633027fa7d7aa688fa6563a3f32e61393dbd319822a4
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 验证节点与质押 {#validators-and-staking}

验证节点是提议、检查并最终确认区块的对等节点。在提名权益证明（NPoS）网络上，账户通过锁定 XOR 获得运行验证节点的资格。其他账户可以将自己的 XOR 委托给某个验证节点，以支持它。本页说明如何加入、选举和奖励如何运作、如何取回资金，以及验证节点违反规则时会发生什么。

本页适用于已签名的创世区块选用 NPoS 共识的网络，例如 SORA Nexus。在许可制网络上，由管理员选择验证节点，无人质押。参见[治理许可制网络](/zh-hans/blockchain/governance.md#governing-a-permissioned-network)和[对等节点管理](/zh-hans/guide/configure/peer-management.md)。

::: warning 发布状态

注册、质押、选举、有资金支持的奖励和处罚均已实现。在纪元之间轮换验证节点尚未达到生产网络的使用标准。

:::

## 术语 {#terms}

| 术语 | 含义 |
| --- | --- |
| 验证节点账户 | 拥有验证节点注册及其自有质押的账户 |
| 对等节点身份 | 为该验证节点投票的节点的共识密钥 |
| 自有质押 | 验证节点账户为自己质押的 XOR |
| 提名 | 另一个账户委托给某个验证节点的 XOR |
| 纪元 | 两次选举之间的固定区块数，默认为 3,600 |
| 委员会 | 在一个纪元内投票的验证节点 |
| 托管 | 持有已质押 XOR 的账本账户 |
| 通道 | 一条执行通道。通道 `0` 是选举主委员会的全局通道 |

所有质押都使用创世区块为该网络固定的 XOR 资产。金额最多可以有九位小数。

## 选举如何运作 {#how-elections-work}

<EpochTimeline>

1. 当前委员会在纪元 `E` 期间投票。
2. 纪元 `E` 的最后一个区块冻结候选人，并选出下一届委员会。
3. 在纪元 `E + 1` 期间，被选中的验证节点准备各自的密钥。
4. 如果它们全部就绪，则从纪元 `E + 2` 开始时投票。否则，当前委员会继续留任。

</EpochTimeline>

一次选举需要两个纪元，让新的验证节点能够在投票之前准备好密钥。对于在纪元 `E` 结束时进行的选举：

1. **冻结候选人。** 在纪元 `E` 的最后一个区块，账本从该区块之前的状态中读取已注册的验证节点。
2. **筛选。** 如果候选人的注册涵盖整个目标纪元，其密钥和持有证明有效，并且其自有质押达到 `min_self_bond`，该候选人就会保留在候选池中。
3. **排名。** 账本根据网络、纪元、随机种子和对等节点身份的哈希值，为每个剩余的候选人排名。种子来自网络的阈值随机信标。
4. **选择。** 排名最靠前的候选人组成下一届委员会，最多 `max_validators` 个。委员会的规模始终为 `3f + 1`：4、7、10，依此类推，最多 31。
5. **准备。** 在纪元 `E + 1` 期间，被选中的验证节点创建其共享的信标密钥，并证明自己持有这些密钥。
6. **激活或保留。** 在纪元 `E + 1` 结束时，当前委员会认证结果。如果每个被选中的验证节点都已就绪，新委员会就在纪元 `E + 2` 中投票。只要有一个缺席，当前委员会就继续留任。

质押使验证节点具备资格，但不能换来额外的票数或更高的概率：每个符合资格的候选人机会均等，每个委员会成员都有一票。

例如，假设有 12 个候选人符合资格，且 `max_validators` 为 31。账本会选择 10 个，因为 10 是 12 个候选人能够填满的最大 `3f + 1` 规模。

错过就绪证明的验证节点会进入 `AwaitingReadiness` 状态。在其所有者使用 `iroha app staking rebind` 续订注册之前，新的选举会跳过它。

## 成为验证节点 {#become-a-validator}

你需要一个已同步的节点、该节点的共识私钥，以及一个持有足够 XOR 来支付自有质押和费用的验证节点账户。

### 1. 准备计划 {#_1-prepare-a-plan}

每笔质押付款都需要一份资金计划：一个小型文件，用于固定确切的账户、金额和过期高度。你将它与交易一起签名，因此，如果其中任何一项发生变化，账本就会拒绝该付款。将你的请求写入文件：

```json
{
  "lane_id": 0,
  "valid_for_blocks": 600,
  "operation": {
    "kind": "Registration",
    "value": {
      "validator": "<validator-account-id>",
      "peer_id": "<peer-id>",
      "amount": "25000",
      "candidate": true
    }
  }
}
```

然后向节点请求计划：

```bash
iroha --config validator.toml app staking prepare --request intent.json
```

答复中包含观察到的区块、你的余额和计划。检查这些内容，并将 `plan.value` 对象保存为 `candidate-plan.json`。此命令只读取账本。

`valid_for_blocks` 最多为一个纪元。其他操作类型包括 `Bond`、`FinalizeUnbond` 和 `ClaimRewards`。

### 2. 注册 {#_2-register}

```bash
iroha --config validator.toml --fee-payer authority \
  app staking register-candidate \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --peer-id "$PEER_ID" \
  --initial-stake 25000 \
  --network-id "$NETWORK_ID" \
  --activation-height "$ACTIVATION_HEIGHT" \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --peer-private-key-file /run/iroha/peer.key \
  --monetary-plan candidate-plan.json
```

激活高度必须与计划中的激活高度一致。密钥文件必须以绝对路径指定，并且只有你可以读取该文件（模式为 `0600`）。该命令使用对等节点密钥对注册进行签名，因此未经你的同意，任何人都无法注册你的对等节点。

`--delegation-limit-xor` 和 `--operator-commission-bps` 设置你的委托条款。该限额是所有提名合计的上限。佣金是在向质押者支付之前你从奖励中获得的份额，以万分之一为单位，因此 `500` 就是 5%。这些条款在该注册期间保持不变。如果不接受提名，则省略这两个选项。

### 3. 为加入委员会做准备 {#_3-prepare-for-the-committee}

你的注册初始状态为 `PendingActivation`，到达激活高度时变为 `Active`。当选举选中你时，你的节点必须在下一个纪元期间参加密钥生成仪式。使用以下命令跟踪进度：

```bash
iroha app nexus public-lane validators --lane 0 --summary
iroha app nexus public-lane committee-status --target-epoch <epoch>
```

使用 `iroha app nexus public-lane committee-submit --file operation.json` 提交你的凭据和就绪证明。对于从高度 `H` 开始的委员会，你的凭据最迟应在 `H - 3` 进入区块，就绪证明最迟应在 `H - 2` 进入区块。

### 验证节点状态 {#validator-statuses}

| 状态 | 含义 |
| --- | --- |
| `PendingActivation` | 已注册，正在等待激活高度 |
| `Active` | 有资格参加选举 |
| `AwaitingReadiness` | 错过就绪证明，必须续订 |
| `Exiting` | 正在离开，等待释放时间 |
| `Exited` | 释放时间已过，并且没有剩余的委员会职责 |
| `Slashed` | 已受处罚，并从新的选举中移除 |

## 向验证节点委托 {#delegate-to-a-validator}

首先读取验证节点的条款：

```bash
iroha app nexus public-lane validators --lane 0
```

准备一份 `Bond` 计划，然后使用与验证节点所注册的相同条款签署提名：

```bash
iroha --config staker.toml --fee-payer authority app staking bond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --delegation-limit-xor 100000 \
  --operator-commission-bps 500 \
  --monetary-plan bond-plan.json
```

签署条款即证明你同意这些条款。如果条款不一致、提名会超出验证节点的限额，或者你由此形成的质押低于 `min_nomination_bond`，账本会拒绝该提名。

获得提名的验证节点可能受到处罚，届时你的质押也可能损失价值。委托之前，先阅读[处罚](#penalties)。

## 奖励 {#rewards}

验证节点的收入来自用户支付的费用。协议不会为奖励创建新的 XOR。

1. 根据受治理的验证费策略，网络对使用该策略规定的支付资产进行的支付收费。
2. 一个受治理的合约将收取的费用兑换为 XOR。
3. 账本将收到的 XOR 放入受保护的奖励池，并按每个验证节点在每个自然月中服务的区块数进行分配。
4. 对于每个验证节点，首先支付佣金。其余部分按已质押的比例在验证节点及其提名人之间分配。

例如，某个验证节点一个月赚取 100 XOR。它持有 20% 的已质押额，两个提名人分别持有 30% 和 50%：

| 佣金 | 验证节点 | 第一个提名人 | 第二个提名人 |
| --- | --- | --- | --- |
| 0% | 20 XOR | 30 XOR | 50 XOR |
| 10% | 28 XOR | 27 XOR | 45 XOR |

奖励会根据你当时持有的质押自动累计。对于正在取回的质押，从你安排取回的那个区块起停止产生收益。

只有在治理机制实施了验证费策略和支付设置之后，网络才会支付奖励。参见 [SORA 议会](/zh-hans/blockchain/governance.md#sora-parliament)。

### 领取奖励 {#claim-rewards}

通过 Torii 在 `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending?account=<account-id>` 查看你的余额。金额达到策略的支付阈值后，`claimable` 字段变为 true。较小的金额会继续为你保留并不断累积。

准备一份 `ClaimRewards` 计划，然后领取：

```bash
iroha --config staker.toml --fee-payer authority app staking claim-rewards \
  --lane-id 0 \
  --claim-plan claim-plan.json
```

只有接收方才能签署领取请求。领取没有截止时间。

## 取回质押 {#withdraw-stake}

取回需要两笔交易，中间有一段等待期：

```bash
# Start the withdrawal.
iroha --config staker.toml --fee-payer authority app staking schedule-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --amount 500 \
  --request-id "$WITHDRAWAL_HASH" \
  --release-at-ms "$RELEASE_AT_MS"

# After the waiting period, prepare a FinalizeUnbond plan and collect it.
iroha --config staker.toml --fee-payer authority app staking finalize-unbond \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --request-id "$WITHDRAWAL_HASH" \
  --monetary-plan withdrawal-plan.json
```

选择一个唯一的请求哈希值并妥善保存，因为第二个命令需要用到它。释放时间必须至少比第一笔交易晚 `unbonding_delay_ms`。只有同时满足以下两个条件，账本才会付款：

- 释放时间已过
- 该质押不会再因其所支持的区块而受到处罚

第二个条件所需的时间可能比第一个更长。使用默认参数时，它会在该质押所支持的最后一个区块之后再增加 10,800 个区块。已到期的取回没有截止时间。

部分取回后，剩余的提名必须至少为 `min_nomination_bond`。否则，应全部取回。

## 离开验证节点集合 {#leave-the-validator-set}

```bash
iroha --config validator.toml --fee-payer authority app staking exit \
  --lane-id 0 \
  --validator "$VALIDATOR" \
  --release-at-ms "$RELEASE_AT_MS"
```

退出会将验证节点从之后的选举中移除，但不会终止已经安排的服务。在当前委员会完成交接之前，保持节点运行：在此之前，该验证节点仍会投票，也仍可能受到处罚。如果没有就绪的接替委员会，当前委员会就会继续留任。

然后按照上文所述取回自有质押。取回最后一部分自有质押也会启动退出。只有在该注册上的所有质押都已付清之后，账本才会释放该对等节点身份。以后要重新加入，使用新的对等节点身份进行注册。

## 处罚 {#penalties}

当已签名的证据证明验证节点违反共识规则时，该验证节点会受到处罚，即被罚没。

| 证据 | 验证节点签署的内容 |
| --- | --- |
| 提议双签 | 同一高度和视图的两个不同提议 |
| 投票双签 | 同一轮次中的两个不同投票 |
| 超时双签 | 同一视图的两条相互冲突的超时消息 |
| 无效提议 | 其签名字段违反协议的提议 |
| 相互冲突的证书 | 同一视图中不同区块的 Commit 证书 |

来自不同视图的两份 Commit 证书也能证明安全性遭到破坏，但无法表明是谁造成的。账本会记录它们，但不予处罚。离线不构成证据，也不会被罚没。

### 从证据到处罚 {#from-evidence-to-penalty}

1. 对等节点通过共识网络交换证据。没有用于提交证据的交易或 API。
2. 某个验证节点将证据纳入区块，每个验证节点都会检查签名。账本以 `pending` 状态记录该证据。违规行为发生后，最多在 `evidence_horizon_blocks` 个区块内接受证据。
3. 经过 `slashing_delay_blocks` 之后，账本在某个区块开始时执行处罚，并将证据标记为 `applied`。任何操作都无法取消处罚。

处罚金额为违规高度上支持该验证节点的质押的 `max_slash_bps`。创世模板中的默认策略为 10,000，即 100%。首先从验证节点的自有质押中扣除。提名人按其质押比例分担剩余部分。违规行为之后增加的质押不受影响，但正在取回的质押仍可能被罚没。罚没的资金进入策略指定的接收账户。处罚还会将该验证节点从之后的选举中移除。

运维人员可以读取已记录的证据：

```bash
iroha --operator-private-key-file <absolute-path> \
  ops sumeragi evidence list
```

数据模型还定义了用于手动处罚的 `SlashPublicLaneValidator`。内置执行器仅在创世区块中接受它。

## 参数 {#parameters}

两个链上参数控制质押。两者都由创世区块设置。

`sumeragi_npos_parameters` 控制选举和证据：

| 字段 | 默认值 | 含义 |
| --- | --- | --- |
| `max_validators` | `31` | 最大委员会规模，为 4 到 31 之间的 `3f + 1` 值 |
| `min_self_bond` | `1000` | 可以当选的最低自有质押 |
| `min_nomination_bond` | `1` | 最低提名额 |
| `epoch_length_blocks` | `3600` | 一个纪元中的区块数，创世区块之后固定不变 |
| `evidence_horizon_blocks` | `7200` | 接受证据的时长，创世区块之后固定不变 |
| `slashing_delay_blocks` | `3600` | 执行处罚前的等待时间，创世区块之后固定不变 |

`public_lane_staking_v1` 控制资金。以下值是创世工具写入的默认值：

| 字段 | 默认值 | 含义 |
| --- | --- | --- |
| `min_validator_stake` | `1` | 最低初始质押。`min_self_bond` 同样适用 |
| `unbonding_delay_ms` | `0` | 取回可以付款之前的最短时间 |
| `max_slash_bps` | `10000` | 处罚比例，以万分之一为单位 |
| `max_stake_shares_per_validator` | `256` | 每个验证节点的质押者数量 |
| `max_pending_unbonds_per_share` | `8` | 每个质押者在每个验证节点上的未完成取回数 |

各网络自行选择取值。例如，Taira 创世模板将 `unbonding_delay_ms` 设置为 1,814,400,000，即 21 天。使用 `iroha ledger parameter list all` 读取当前生效的值。

每个节点的 `[nexus.staking]` 配置决定通道如何获得验证节点。公共通道使用 `public_validator_mode = "stake_elected"`，受限通道使用 `restricted_validator_mode = "admin_managed"`。

## API 与监控 {#apis-and-monitoring}

| 路由 | 返回内容 |
| --- | --- |
| `GET /v1/nexus/public-lanes/{lane_id}/validators` | 验证节点、对等节点、质押和状态 |
| `GET /v1/nexus/public-lanes/{lane_id}/stake` | 质押份额和待处理的取回 |
| `GET /v1/nexus/public-lanes/{lane_id}/rewards/pending` | 某个账户未领取的奖励 |
| `POST /v1/nexus/staking/prepare` | 一笔质押付款的确切计划 |
| `GET /v1/sumeragi/evidence` | 已记录的证据，供运维人员使用 |

有用的 Prometheus 指标包括 `nexus_public_lane_validator_total`、`nexus_public_lane_validator_activation_total`、`nexus_public_lane_stake_bonded`、`nexus_public_lane_unbond_pending` 和 `nexus_public_lane_slash_total`。

质押指令列在[数据模型源代码](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_data_model/src/isi/staking.rs)中。

## 相关主题 {#related-topics}

- [共识](/zh-hans/blockchain/consensus.md)
- [治理与运行时升级](/zh-hans/blockchain/governance.md)
- [性能与指标](/zh-hans/guide/advanced/metrics.md)
- [公共通道质押规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/nexus_public_lanes.md)
