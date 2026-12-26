---
translation_locale: zh-hans
translation_source: /blockchain/governance.md
translation_source_hash: 551988642c78fe80b3a3043b161244e9d4433d05db5258d7a66195a315e93996
translation_status: machine-validated
translation_engine: claude-opus-5-6
---

# 治理与运行时升级 {#governance-and-runtime-upgrades}

治理是 Iroha 网络更改自身规则的方式，这些规则包括参数、已部署的合约、验证节点，以及执行交易的运行时定义。每项更改都是一笔普通的已签名交易，由账本检查并记录。本页说明谁可以进行每一类更改，以及如何提交更改、跟踪更改和做好准备。

Iroha 有两种治理模式。适用哪一种，取决于已签名的创世区块中的共识模式：

| 网络 | 由谁决定 | 主要工具 |
| --- | --- | --- |
| 提名权益证明（NPoS），例如 SORA Nexus | SORA 议会：随机抽选的公民小组 | 带类型的提案和议会审议流程 |
| 许可制，例如自行托管的网络 | 创世区块信任的账户 | 权限令牌、角色和多签账户 |

议会需要只有 NPoS 共识才能产生的随机信标。在许可制网络上，如果有人尝试创建议会审议流程，网络会将其拒绝。如果你运行自己的许可制网络，从[治理许可制网络](#governing-a-permissioned-network)开始阅读。

::: warning 发布状态

本页所述的议会流程已经实现，可以在测试网络上试用。其秘密投票尚未达到在生产主网上作出具有约束力的决定所需的标准，并且在此发布版本中，任何受支持的议会投票都不能批准合约部署。

:::

## SORA 议会 {#sora-parliament}

SORA 议会通过抽签作出决定：账本不选举代表，而是为每项决定随机抽选若干公民小组。多个机构按固定顺序审查提案，然后由陪审团进行秘密投票。如果陪审团批准，账本就会原样应用所提议的更改。没有人需要另外签署一笔用于实施的交易。

### 公民 {#citizens}

公民是已缴存治理资产押金的账户。只有公民才能被抽选进入议会机构，并且大多数提案的作者必须是已缴存押金的公民。

- `RegisterCitizen { owner, amount }` 将所有者的资金缴存为押金。所有者必须签名，并且金额必须达到 `gov.citizenship_bond_amount`。之后的调用可以增加押金，但不能减少押金。
- `UnregisterCitizen` 退还押金并终止公民身份。如果进行中的审议流程或投票仍需要该公民，账本会拒绝此操作。

缴存更多押金不会提高被抽中的概率，也不会增加投票权重。公民登记册最多容纳 65,536 名公民。

### 提案 {#proposals}

每个提案都属于以下类型之一。提案类型决定必须由哪些机构审查。

| 提案 | 更改的内容 | 谁可以提交 |
| --- | --- | --- |
| 合约部署 | 部署一个确切的合约构件 | 针对该合约地址的 `CanProposeContractDeployment` 的持有者 |
| 合约生命周期 | 激活、停用或转移受治理的合约 | 合约所有者；如果合约归议会所有或议会拥有受委托的控制权，则为已缴存押金的公民 |
| 合约紧急冻结 | 使合约停止 1 到 3,600 个区块 | 已缴存押金的公民 |
| 运行时升级 | 安排或取消[运行时变更集](#live-runtime-upgrades) | `CanProposeRuntimeChangeSet` 的持有者 |
| SCCP 路由 | 更改跨链路由 | 已缴存押金的公民，或 `CanProposeSccpRouteGovernance` 的持有者 |
| 验证费策略 | 设置网络的支付费用表 | 已缴存押金的公民 |
| 验证费分配 | 设置如何将收取的费用转为验证节点奖励 | 已缴存押金的公民 |
| SoraFS 提供方 | 更改存储提供方的授权 | 已缴存押金的公民 |
| 全局数据触发器 | 授予使用全网范围数据触发器的权限 | 已缴存押金的公民 |

紧急冻结还要求进行事后回顾：通过后续的合约生命周期操作结束该冻结。

账本还定义了用于变更 Musubi 软件包注册表的提案类型。此发布版本中没有任何指令可以提交这类提案。

### 机构 {#bodies}

JSON 标签是 CLI 和 Torii 使用的名称。

| 机构 | JSON 标签 | 职责 | 默认规模 |
| --- | --- | --- | --- |
| 规则委员会 | `rules-committee` | 对照规则手册检查提案 | 50 |
| 议程理事会 | `agenda-council` | 为已准入的提案安排日程 | 150 |
| 专题小组 | `interest-panel` | 审查提案涉及的专业内容 | 12 |
| 审查小组 | `review-panel` | 审查跨领域的影响 | 150 |
| 协调理事会 | `coordination-council` | 核对并统一审查记录 | 150 |
| 货币政策委员会 | `mpc-committee` | 审查对货币的影响 | 50 |
| 金融市场管理局 | `fma-committee` | 审查对市场和跨链的影响 | 50 |
| 监督委员会 | `oversight-committee` | 监督截止时间并上报异常 | 50 |
| 政策陪审团 | `policy-jury` | 对提案投票 | 500 |
| 确认陪审团 | `confirmation-jury` | 在首次结果接近时再次投票 | 1,000 |

这些规模是目标值，而不是最低值。如果符合资格的公民较少，机构的规模也会较小。陪审团至少需要三名符合资格的公民，这样秘密投票才能隐藏每个人的投票。

并非每个提案都要经过所有机构：

| 提案类型 | 依次经过的机构 |
| --- | --- |
| 合约部署、生命周期或紧急冻结 | 规则、议程、专题、审查、监督、政策陪审团 |
| 运行时升级、Musubi、SoraFS 提供方或全局数据触发器 | 规则、议程、专题、审查、协调、监督、政策陪审团 |
| SCCP 路由 | 规则、议程、专题、审查、协调、FMA、监督、政策陪审团 |
| 验证费策略或分配 | 规则、议程、专题、审查、协调、MPC、FMA、监督、政策陪审团 |

### 提案如何生效 {#how-a-proposal-becomes-law}

<FlowScene name="governance">

1. 作者提交带类型的提案。
2. 随机信标的一次脉冲同时抽选出所有机构的成员。
3. 各审查机构按固定顺序审查提案。
4. 政策陪审团进行秘密投票。
5. 账本认证结果，并在固定的延迟之后应用更改。

</FlowScene>

一次治理审议流程是指一个提案依次经过各机构的一轮完整过程。它包括以下阶段：

1. **提出提案。** 作者提交带类型的提案。账本根据内容派生其标识符，因此相同的提案始终具有相同的标识符。
2. **创建审议流程。** 拥有 `CanManageParliament` 的账户提交 `CreateParliamentGovernanceAttemptV1`。账本派生出风险等级、机构列表，以及该提案预期更改的状态。
3. **冻结候选人。** 账本记录每个符合资格的公民，并锁定未来的一次随机信标脉冲。延迟至少为 `gov.parliament_sortition_pulse_delay_blocks`（默认为 4），因此在名单冻结时没有人知道抽选结果。
4. **抽选。** 该脉冲被提交后，一次抽选即可为所有必需的机构同时选出成员和候补成员。
5. **邀请。** 每名被抽中的公民在 `gov.parliament_invitation_phase_blocks`（默认为 3,600）之内接受或拒绝。候补成员填补空缺席位。如果无法组成名册，管理者可以请求重新抽选。
6. **审议。** 每个审查机构依次经历情况介绍、证据、提问、答复、审议和反思阶段。当持有该机构原始席位三分之二的成员认可同一结果时，该机构即予以批准。
7. **投票。** 政策陪审团进行[秘密投票](#private-jury-ballots)。如果结果过于接近，则交由从其他公民中抽选的确认陪审团处理。
8. **认证。** 账本根据已记录的决定构建治理证书。
9. **实施。** 在认证之后恰好 `gov.min_enactment_delay` 个区块（默认为 20）时，账本会在运行该区块的交易之前应用更改。

最终状态为以下之一：

| 状态 | 含义 |
| --- | --- |
| `Enacted` | 更改已应用 |
| `Rejected` | 某个机构或陪审团没有批准该提案 |
| `Superseded` | 另一项更改取代了该提案所预期的状态 |
| `ExecutionFailed` | 更改无法应用，且没有留下任何部分效果 |

审议流程被拒绝并不会删除其提案。新的审议流程使用下一个序号，最多可以重试 16 次。

### 决策规则 {#decision-rules}

- **审查机构**需要 `ceil(2 × seats / 3)` 个一致的认可。成员缺席不会降低该数量。
- **陪审团**需要至少三分之二的原始席位投出选票。弃权票计入该法定人数。赞成票多于反对票时，提案通过。
- **接近的结果**交由确认陪审团处理。如果赞成票与反对票之差小于两者总数的 5%，则视为结果接近。
- **紧急提案**需要政策陪审团全部席位的三分之二投赞成票，而不仅仅是所投选票的多数。

例如，一个有 9 个席位的政策陪审团需要 6 张选票。如果有 4 票赞成、2 票反对和 1 票弃权，提案通过。如果有 3 票赞成、3 票反对和 1 票弃权，提案不通过。

### 陪审团秘密投票 {#private-jury-ballots}

陪审员通过定时匿名投票协议进行投票：

1. 就任的陪审员注册选票密钥。
2. 账本冻结仍可参与的陪审员集合。
3. 每名陪审员提交一张加掩码的选票，并附带证明，证明该选票恰好编码了一个选项。掩码会隐藏该选项。
4. 在预先固定的区块高度，验证节点发布一个阈值签名。它只打开赞成、反对和弃权的总数。

这种投票方式会隐藏每名陪审员的投票内容，但不隐藏谁参与了投票，并且确切的总数是公开的。它也无法阻止陪审员向他人证明自己的投票，因此不能防范贿选或胁迫。如果所需的信标脉冲在发布高度没有到达，或完成投票的陪审员过少，投票将以没有结果告终，并且可以重试。

### 跟踪审议流程并采取行动 {#follow-and-act-on-an-attempt}

使用 CLI 读取审议流程或提案：

```bash
iroha app gov parliament get-attempt --governance-attempt-id <attempt-id>
iroha app gov proposal get --id <proposal-id>
```

被抽中的公民使用自己的账户作出回应：

```bash
# Accept or decline an invitation.
iroha app gov parliament respond-invitation \
  --governance-attempt-id <attempt-id> \
  --election-attempt-id <election-id> \
  --body policy-jury \
  --decision accept

# Endorse a reviewing body's result.
iroha app gov parliament endorse \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --result-root <result-root>

# Record that you cannot take part.
iroha app gov parliament record-absence \
  --governance-attempt-id <attempt-id> \
  --body-instance-id <body-id> \
  --election-attempt-id <election-id>
```

拥有 `CanManageParliament` 的账户使用 `draft-attempt` 和 `draft-transition` 构建管理指令。许多状态转换（例如封存已接受的名册或报告截止时间已过）不需要任何权限。任何人都可以提交这些转换，因为结果由账本自行派生。

Torii 提供相同的数据：

| 路由 | 用途 |
| --- | --- |
| `GET /v1/gov/capabilities` | 已配置的机构规模、支持的提案类型和投票设置 |
| `GET /v1/gov/proposals/{id}` | 一个提案 |
| `GET /v1/gov/parliament/attempts/{id}` | 一次审议流程及其已提交的状态 |
| `POST /v1/gov/citizens/draft` | 未签名的公民身份指令 |
| `POST /v1/gov/parliament/attempts/draft` | 未签名的审议流程创建指令 |
| `POST /v1/gov/parliament/transitions/draft` | 未签名的状态转换指令 |

这些路由需要经过账户签名的请求。草稿路由返回供你签名的指令，不会提交任何内容。

治理还会发出[数据事件](/zh-hans/blockchain/events.md)，包括 `ProposalSubmitted`、`ParliamentAttemptCreated`、`ParliamentLifecycleTransitionApplied`、`ProposalEnacted`、`ProposalRejected`、`CitizenRegistered` 和 `CitizenRevoked`。

### 受保护的命名空间 {#protected-namespaces}

自定义参数 `gov_protected_namespaces` 列出只有议会才能部署到的合约地址。每个条目为以下之一：

- `*`，保护所有地址
- 一个确切的合约地址
- `dataspace:<id>`，使用数据空间的十进制标识符
- 数据空间别名，例如 `universal`

```bash
iroha app gov protected get
iroha app gov protected set --namespaces <entry>
iroha app gov protected clear
```

::: danger 先检查已部署的合约

保护某个地址后，对已部署在该地址的合约的直接调用也会停止，除非有已实施的提案指明该合约的当前代码。在此发布版本中，任何受支持的投票都不能批准部署，因此在你更改该列表之前，任何人都无法部署到受保护的地址。

:::

### 治理设置 {#governance-settings}

议会设置位于节点配置的 `[gov]` 部分，并且属于共识配置，因此每个验证节点都必须使用相同的值。默认值包括：

| 设置 | 默认值 | 含义 |
| --- | --- | --- |
| `citizenship_bond_amount` | `150` | 公民身份的最低押金 |
| `min_enactment_delay` | `20` | 认证与实施之间的区块数 |
| `parliament_alternate_size` | `21` | 为每个机构抽选的候补成员数 |
| `parliament_sortition_pulse_delay_blocks` | `4` | 抽选之前的最短等待时间 |
| `parliament_invitation_phase_blocks` | `3600` | 答复邀请的时间 |
| `parliament_public_finding_phase_blocks` | `3600` | 认可审查机构结果的时间 |

Taira 测试网覆盖了其中许多值。例如，它采用 1,000,000 的公民身份押金、9 人的政策陪审团和 7 人的确认陪审团。

## 受治理的参数 {#governed-parameters}

链上参数控制区块限制、交易限制、执行限制、费用、质押以及议会本身。拥有 `CanSetParameters` 的账户可以通过 `SetParameter` 指令更改参数。

```bash
# Read every on-chain parameter.
iroha ledger parameter list all

# Set one parameter from JSON on standard input.
iroha ledger parameter set < parameter.json
```

有两条规则用于保护网络：

- **共识参数延后生效。** 在高度 `h` 提交的大多数值从高度 `h + 2` 开始适用，因此验证节点会在使用这些值之前就其达成一致。出块间隔和纪元长度在创世区块中固定。
- **某些参数是保留参数。** 只有已实施的议会提案才能更改验证费策略。即使账户拥有 `CanSetParameters`，`SetParameter` 也会拒绝此更改。

创世区块设置的参数参见[创世区块参考](/zh-hans/reference/genesis.md)。

## 不停机运行时升级 {#live-runtime-upgrades}

运行时是执行交易的一组定义：指令、查询、权限、合约系统调用和存储布局。创世区块提交首个定义选集。不停机升级会在商定的区块高度更改该选集，而无需停止链或启动新链。

新定义随节点的发布版本一起提供，但保持休眠状态，由变更集将其激活。这样可以将两个步骤分开：运维人员在合适的时间安装软件，而网络决定其行为何时改变。

### 变更集的各个阶段 {#stages-of-a-change-set}

<FlowScene name="runtimeUpgrade">

1. 议会批准变更集，账本将其安排在某个高度。
2. 运维人员安装包含新定义的节点发布版本。这些定义保持休眠状态。
3. 每个验证节点签名声明其发布版本支持该变更。
4. 账本在一个区块开始时激活变更。如果支持窗口结束时仍缺少任何一个验证节点，该变更将失效。

</FlowScene>

1. **起草。** 节点根据自身发布版本中的新增内容和网络当前的选集起草变更集。
2. **提出提案。** 拥有 `CanProposeRuntimeChangeSet` 的账户将其提交给议会。
3. **排期。** 议会实施该提案后，账本将变更集记录为 `Scheduled`，并指定一个未来的高度。网络必须有已提交的 `runtime_upgrade_policy_v1` 参数，该参数设置通知期。默认通知期至少为 3,600 个区块和 14 天；如果变更会禁用某项内容，则为 30 天。
4. **声明支持。** 每个验证节点安装支持该变更的发布版本，并签署认证声明。
5. **激活或失效。** 从预定高度开始，一旦委员会中的每个验证节点都已作出认证声明，账本就会在一个区块开始时激活变更集。如果在支持窗口（默认为 10,800 个区块）内未能实现，变更集将失效，且不会发生任何变化。

变更集最终变为 `Activated`、`Lapsed` 或 `Cancelled`。议会可以在变更集仍处于已排期状态时将其取消。

如果节点的发布版本不支持某个已激活的定义，节点会停止运行，而不是错误地执行区块。安装支持该定义的发布版本并重新启动节点，即可继续运行。

### 运维命令 {#operator-commands}

以下命令使用运维密钥读取节点状态。将密钥选项放在 `ops` 之前：

```bash
# Show the current selection, the committee, and every change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade list

# Check whether this node's release supports the current and next selection.
iroha --operator-private-key-file <absolute-path> ops runtime release

# Sign this validator's support for a scheduled change set.
iroha --operator-private-key-file <absolute-path> ops runtime upgrade attest \
  --id <change-set-id>
```

如果要准备提案，先起草变更集，然后提交：

```bash
iroha --operator-private-key-file <absolute-path> ops runtime upgrade draft \
  --addition <module> \
  --effective-height <height> \
  --qualification <evidence-digest-hex>

iroha ops runtime upgrade propose --file change-set.json
```

`iroha ops runtime upgrade cancel --id <change-set-id>` 提议撤回已排期的变更集。如果网络有已提交的来源策略，使用 `iroha ops runtime upgrade endorse` 从受信任的发布签名者处收集签名，并通过 `--endorsement` 将每个签名传给 `propose`。

### 紧急遏制 {#emergency-containment}

如果某个运行时定义存在危险，紧急小组可以对其加以限制，而无需等待完整的升级。该小组是一份已提交的成员名单，其阈值至少为三分之二。每个成员签署同一份遏制请求；当有足够多的近期签名时，账本接受该请求。

遏制措施有其限制。它不能针对治理指令或参数指令，并且每项限制都会在其有效期结束时到期，除非变更集将其变为永久限制。使用 `iroha ops runtime contain list` 查看已记录的遏制措施。

## 治理许可制网络 {#governing-a-permissioned-network}

许可制网络没有信标，因此不能运行议会，也不能安排上文所述的由议会批准的变更集。取而代之的是，创世区块将管理权限授予你选择的账户。

| 任务 | 权限 | 指令或命令 |
| --- | --- | --- |
| 更改链上参数 | `CanSetParameters` | `SetParameter`、`iroha ledger parameter set` |
| 添加或移除对等节点 | `CanManagePeers` | `RegisterPeerWithPop`、`Unregister<Peer>`、`iroha ledger peer` |
| 管理验证节点密钥 | `CanManageConsensusKeys` | 共识密钥指令 |
| 管理角色 | `CanManageRoles` | `Register<Role>`、`Grant`、`Revoke` |
| 替换执行器 | `CanUpgradeExecutor` | `Upgrade`、`iroha ops executor upgrade` |

良好的初始设计包括三个部分：

1. **创建一个由多个签名者控制的治理账户。** [多签账户](/zh-hans/cookbook/multisig.md)要求批准数量达到阈值，更改才能生效。这样，任何人都无法单独更改网络。
2. **在创世区块中将管理权限授予该账户。** 不要将这些权限授予应用账户或运维账户。
3. **商定链下流程。** 确定由谁提议、由谁审查，以及参与方可以在多长时间内提出异议。将决定的参考编号记录在交易元数据中。

例如，由五家银行组成的联盟可以创建一个多签账户，每家银行一个签名者，阈值为四。如果要接纳第六个验证节点，由一家银行提议注册该对等节点，再由另外三家银行批准。

如果要迁移到执行相同运行时选集的新节点发布版本，逐个替换验证节点的二进制文件。在此之前，使用新的发布版本，针对已停止节点的存储副本运行 `iroha3d --check-replay`。它可以确认该发布版本能够重现你现有的链。

[执行器](/zh-hans/blockchain/permissions.md)决定允许哪些指令。使用 `Upgrade` 替换执行器会改变整个网络的授权规则，因此应像保护创世密钥一样严格保护 `CanUpgradeExecutor`。

## 独立公投 {#standalone-referenda}

Torii 和 CLI 还支持议会之外的公投，例如 `iroha app gov vote` 和 `iroha app gov referendum get`。投票者将治理资产锁定一定数量的区块，锁定时间越长，权重越大。独立公投仅供参考：其结果不能批准带类型的提案，也不能产生治理证书。内置执行器不允许开启公投的指令，因此这些命令只有在网络自己的执行器允许该指令时才有用。

## 相关主题 {#related-topics}

- [验证节点与质押](/zh-hans/blockchain/staking.md)
- [共识](/zh-hans/blockchain/consensus.md)
- [权限](/zh-hans/blockchain/permissions.md)
- [权限令牌](/zh-hans/reference/permissions.md)
- [治理 API 规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/governance_api.md)
- [运行时升级规范](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/runtime_upgrades.md)
