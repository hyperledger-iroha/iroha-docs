---
translation_locale: zh-hans
translation_source: /guide/tutorials/kaigi.md
translation_source_hash: dec12127fec60301b8845e9e4e8ae2bf4d12d9c3a093244d121d8658f42777d6
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 为应用程序添加 Kaigi 通话 {#add-kaigi-calls-to-an-application}

Kaigi 在 Iroha 上记录一次通话：由谁主持、有谁参加、服务持续了多久，以及何时结束。使用它控制谁可以加入会议、证明成员身份以及报告用量。账本绝不承载音频或视频。

通话采用两种隐私模式之一。在 `Transparent` 通话中，每项操作只需要签名。`ZkRosterV1` 模式还要求为每项生命周期操作和每条用量记录提供证明。钱包签名对交易进行身份验证，证明则表明签名者知道属于该成员和该通话的秘密值。

交易签名者、参与者的原始账户、名册承诺、操作时间、时长和计费的 gas 在账本上仍然可见。这些证明不会使交易提交变为匿名，不会隐藏成员身份或计费金额，也不能证明某个特定的音频流或视频流确实存在过。

## 通话的工作方式 {#how-a-call-works}

<FlowScene name="kaigiCall">

1. 主持人在账本上创建通话。
2. 主持人邀请一名参与者。
3. 参与者加入。
4. 主持人报告通话已持续的时长。
5. 参与者离开。
6. 主持人结束通话。

</FlowScene>

| 步骤 | 签名方 | 指令 | 结果 |
| --- | --- | --- | --- |
| 创建 | 主持人 | `CreateKaigi` | 通话最多存在 24 小时 |
| 邀请 | 主持人 | 指明参与者的 `JoinKaigi` | 一次加入许可 |
| 加入 | 参与者 | `JoinKaigi` | 参与者成为成员 |
| 报告用量 | 主持人 | `RecordKaigiUsage` | 时长和 gas 计入总量 |
| 离开 | 参与者 | `LeaveKaigi` | 参与者不再是成员 |
| 移除 | 主持人 | 指明参与者的 `LeaveKaigi` | 成员或邀请被移除 |
| 结束 | 主持人 | `EndKaigi` | 通话关闭 |

`Authenticated` 房间（默认）需要邀请。在 `Public` 房间中，任何人都可以加入，而被移除的账户会一直被禁止加入，直到主持人邀请它。24 小时之后，任何已注册的账户都可以结束通话。

主持人必须拥有该通话所在的域，或持有该域的 `CanModifyDomainMetadata`。

## 使用 CLI 试用私密通话 {#try-a-private-call-with-the-cli}

在生成的[本地网络](/zh-hans/guide/tutorials/index.md#prepare-a-local-network)上，无需进一步设置即可使用私密通话，其客户端账户可以在 `universal.universal` 中主持通话。首先创建参与者的客户端配置，并向其发送一些 XOR。私密步骤携带零知识证明，在本地网络上的费用约为 20 XOR，因此 100 XOR 足够进行一次通话：

```bash
kagami advanced client-configs --base-config ./localnet/client.toml \
  --out-dir ./participants --names participant

account_of() {
  iroha tools address convert --network-prefix 753 \
    "$(awk -F'"' '/^public_key/ {print $2}' "$1")"
}
HOST_ACCOUNT="$(account_of ./localnet/client.toml)"
PARTICIPANT_ACCOUNT="$(account_of ./participants/participant.toml)"

iroha --config ./localnet/client.toml --fee-payer authority \
  ledger asset transfer --definition-alias xor#universal \
  --account "$HOST_ACCOUNT" --to "$PARTICIPANT_ACCOUNT" --quantity 100
```

主持人创建通话并邀请参与者：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi create --domain universal.universal --call-name standup \
  --host "$HOST_ACCOUNT" --privacy-mode zk-roster-v1 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi invite --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT"
```

参与者使用自己的客户端配置和秘密文件加入和离开：

```bash
iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi join --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --host "$HOST_ACCOUNT" \
  --secret-file me.secret

iroha --config ./participants/participant.toml --fee-payer authority \
  app kaigi leave --domain universal.universal --call-name standup \
  --participant "$PARTICIPANT_ACCOUNT" --secret-file me.secret
```

主持人报告用量并结束通话。报告的时间不能超过通话已持续的时间：

```bash
iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi record-usage --domain universal.universal --call-name standup \
  --duration-ms 60000 --secret-file host.secret

iroha --config ./localnet/client.toml --fee-payer authority \
  app kaigi end --domain universal.universal --call-name standup \
  --secret-file host.secret
```

CLI 在首次使用时创建秘密文件。保留该文件：离开或结束通话时需要相同的秘密值。`app kaigi show` 输出通话信息，`app kaigi standing` 输出你自己的成员身份。

Iroha 仓库中的 `scripts/kaigi_demo.sh` 会在临时网络上运行一次完整的私密通话。

## 准备集成 {#prepare-the-integration}

本页其余部分使用 JavaScript SDK。Python、Swift、Kotlin、Java、C# 和 Rust 具有相同的证明函数和指令函数。在 Rust 中，从 `iroha::kaigi` 模块开始。在其他语言中，从 `KaigiPrivateCallsV1`、`KaigiBlindingV1` 和 `KaigiSessionCallsV1` 开始。

使用与节点来自同一源代码修订版本的 JavaScript SDK 和原生插件。首先[构建软件包](/zh-hans/guide/tutorials/javascript.md)及其原生插件。

`buildKaigiAuthorizationProofV1` 和 `buildKaigiUsageProofV1` 需要原生 Node 绑定。浏览器代码必须调用负责生成证明和签名的受信任的本地应用程序组件。浏览器入口点不会生成这些证明。

接受私密通话的网络有两个验证密钥：一个用于生命周期操作，另一个用于用量。链上参数 `zk_validity_policy_v1` 在 `proofs.kaigi_authorization_vk` 和 `proofs.kaigi_usage_vk` 中指定它们。在创世区块中安装这两个密钥。它们不是节点配置。

## 读取权威上下文 {#read-the-authoritative-context}

证明仅对通话的确切状态有效。在创建证明之前，立即从 Torii 读取该状态：

```ts
const standing = await torii.getKaigiCallParticipation(callId);
```

`callId` 是文本形式 `<domain>:<call-name>`，例如 `universal.universal:standup`。该请求经过签名，响应只涵盖对其签名的账户。如果通话未知，该方法返回 `null`。

| 字段 | 用途 |
| --- | --- |
| `admission_granted` | 该通话是否允许此账户加入 |
| `original_account_id` | 证明的 `subjectId` |
| `sequence` | 证明的 `participationSequence` |
| `active_commitment_hex` | 你已存储的承诺，离开或结束时需要 |
| `roster_root_hex` | 主持人的结束证明和用量证明的 `preRosterRoot` |

`host_account_id` 仅对主持人和成员存在。首次加入的人从邀请中获取主持人的账户 ID。

每项操作绑定状态的不同部分：

| 操作 | 绑定的状态 | 证明何时过时 |
| --- | --- | --- |
| `hostCreate` | 序列号零和空名册根 `KAIGI_EMPTY_ROSTER_ROOT_HEX_V1` | 该名称被另一个通话占用 |
| `join` | 参与者的序列号，没有已存储的承诺 | 你自己的成员状态发生变化 |
| `leave` | 参与者的序列号和已存储的承诺 | 你自己的成员状态发生变化 |
| `hostEnd` | 序列号零、主持人已存储的承诺和名册根 | 名册根发生变化 |

参与者从序列号一开始。离开会消耗该序列号，重新加入则使用下一个序列号。更换账户密钥会保留原始主体和序列号。当前有效的后继账户对交易签名，并将其最初的账户 ID 作为 `originalAccountId` 传入。

## 生成并附加加入证明 {#generate-and-attach-a-join-proof}

以下函数构建加入指令。钱包层对交易及其费用支付进行签名，提交交易，并等待最终性。

```ts
import {
  buildJoinKaigiInstruction,
  buildKaigiAuthorizationProofV1,
  type NetworkId,
  type ToriiClient,
} from "@iroha/iroha-js";

export async function prepareJoin(
  torii: ToriiClient,
  networkId: NetworkId,
  call: { domainId: string; callName: string },
  hostId: string,
  participant: string,
  blinding: Uint8Array,
) {
  const standing = await torii.getKaigiCallParticipation(
    `${call.domainId}:${call.callName}`,
  );
  if (!standing?.admission_granted || standing.sequence === undefined) {
    throw new Error("This account may not join the call.");
  }

  const artifacts = buildKaigiAuthorizationProofV1({
    networkId,
    callId: call,
    hostId,
    subjectId: standing.original_account_id,
    participationSequence: BigInt(standing.sequence),
    action: "join",
    blinding: Uint8Array.from(blinding),
  });

  return buildJoinKaigiInstruction({
    callId: call,
    participant,
    commitment: { commitment: artifacts.commitment },
    nullifier: { digest: artifacts.nullifier },
    rosterRoot: artifacts.preRosterRoot,
    proof: artifacts.proof,
  });
}
```

`blinding` 是成员的秘密值。`generateKaigiBlindingV1()` 会创建一个。将其存储在钱包的受保护存储中，因为离开通话时需要相同的秘密值。证明函数会清除其收到的数组，因此示例传入的是副本。

返回的承诺、作废符和授权是规范的 Pasta 标量字节。承诺封装器只包含 `commitment`；作废符封装器只包含 `digest`。JSON 将每个标量表示为恰好 32 字节的数组。保留所有位，并拒绝非规范值。不要通过账本的 `Hash` 类型转换标量输出，不要对任意字节按有限域的模数取模，也不要在这些封装器中附加身份提示。

## 完成生命周期 {#complete-the-lifecycle}

私密的 `CreateKaigi`、`JoinKaigi`、`LeaveKaigi` 和 `EndKaigi` 指令都需要完整的四项内容：承诺、作废符、名册根和证明。在 `buildKaigiAuthorizationProofV1` 中使用匹配的操作，并将返回的构件附加到对应的指令构建器：

- 创建时使用 `privacyMode: { mode: "ZkRosterV1" }`。
- 离开时还需要 `activeCommitment`，即 `active_commitment_hex` 的字节。
- 主持人结束通话时还需要 `hostCommitment`（即主持人的 `active_commitment_hex` 的字节）和 `preRosterRoot`。只对结束指令签名而不提供其证明是不够的。

主持人发出的邀请和执行的移除不携带证明。

如果通话在你生成证明后发生变化，网络会拒绝该交易，但仍会收取费用。对于过时的主持人证明，`kaigiStaleStateV1(error)` 会返回一个值：重新读取上下文并生成新的证明。如果提交结果不确定，先查明原始交易的最终性和由此产生的状态，再决定是否需要执行其他操作。

`torii.streamKaigiCallEvents(callId)` 报告 `roster_updated`、`ended`、`relay_manifest_updated` 和 `usage_updated`。使用它刷新你所看到的通话信息。

## 使用主持人的打开值记录用量 {#record-usage-with-the-host-opening}

私密用量需要由用量电路生成的单独证明。它将已存储的同一个主持人承诺的打开值绑定到网络、通话、原始主持人、当前根、由账本管理的分段索引、正的时长、计费的 gas 和用量承诺。从经过认证的状态中读取已存储的主持人承诺和下一个分段索引。对公开的时长和 gas 费用使用精确的 `bigint` 值：

```ts
import {
  buildKaigiUsageProofV1,
  buildRecordKaigiUsageInstruction,
  type KaigiUsageProofOptionsV1,
} from "@iroha/iroha-js";

export function prepareUsage(context: KaigiUsageProofOptionsV1) {
  const artifacts = buildKaigiUsageProofV1(context);

  return buildRecordKaigiUsageInstruction({
    callId: context.callId,
    durationMs: context.durationMs,
    billedGas: context.billedGas,
    usageCommitment: artifacts.usageCommitment,
    proof: artifacts.proof,
  });
}
```

主持人通过 `context.blinding` 提供受保护的原始打开值；该函数在每次调用时都会使用并清除这个可变视图。如果打开值与 `context.hostCommitment` 不匹配，原生生成器会拒绝它，并在返回完整证明之前对其进行验证。使用主持人当前有效的签名身份和相同的公开指标提交。账本准入会判断当前根、分段、验证器策略和计费规则是否允许该记录。

报告的用量是主持人提供的统计数据。它不会转移任何资金。

## 带类型的通话：媒体密钥与付款 {#typed-calls-media-keys-and-payment}

网络可以通过治理决定采用附加组件 `iroha.kaigi.sessions.v1`。该组件默认不激活。此后创建的通话都是带类型的通话。对于带类型的通话，`getKaigiCall` 会返回 `instance_hex`。带类型的通话增加了以下内容：

| 功能 | 作用 |
| --- | --- |
| 媒体密钥 | 每个成员为加密媒体登记一个单独密钥的哈希值 |
| 资费 | 主持人设定每分钟的单一价格，该价格不能更改 |
| 存款 | 成员预先付款；这是该成员可能损失的最高金额 |
| 凭单 | 成员签名确认收到了多少毫秒的服务 |
| 领取 | 主持人就已确认的时间获得付款，最多不超过通话中的时间 |
| 退款 | 存款的剩余部分退还给成员 |
| 移除 | 已关闭的通话在七天内仍可读取，之后任何人都可以将其移除 |

成员严格按照 Torii 报告的资费和实例开立存款，然后为其签署凭单：

```js
const call = await torii.getKaigiCall(callId);
const tariff = {
  asset: call.tariff.asset,
  pricePerMinute: call.tariff.price_per_minute,
  claimWindowMs: call.tariff.claim_window_ms,
};
const instance = kaigiCallInstanceV1(call);
const voucherKey = generateKaigiVoucherKeyV1();

const deposit = buildFundKaigiUsageInstruction({
  callId: { domainId, callName },
  instance,
  tariff,
  voucherPublicKey: kaigiVoucherPublicKeyV1(voucherKey),
  amount: "12.5",
});
// Submit the deposit and wait until it is Applied.

const paying = await torii.getKaigiCallParticipation(callId);
const voucher = signKaigiUsageVoucherV1(
  {
    networkId,
    instance,
    payerId: paying.original_account_id,
    serial: BigInt(paying.deposit.serial),
    cumulativeMs,
  },
  voucherKey,
);
```

在提交存款之前，向用户显示资费。在主持人设定价格之前，`call.tariff` 不存在。`cumulativeMs` 是自存款以来的总服务时间，因此每张新凭单都会取代前一张。将凭单发送给主持人；主持人使用 `buildClaimKaigiUsageInstruction` 提交凭单。

## 传输音频和视频 {#carry-audio-and-video}

你的应用程序提供音频和视频编解码器。加密的媒体连接取决于 SDK：

- Rust SDK 提供该连接。`iroha::kaigi::live::KaigiLive` 跟踪带类型的通话的成员，创建并更换密钥，并加密每一帧。启用 `kaigi-soranet` 功能后，媒体通过 SoraNet 中继传输到由 `iroha_kaigi_route` crate 提供的中心节点。中心节点绝不持有媒体密钥。
- 其他 SDK 不提供该连接。它们创建账本指令和证明，由你的应用程序提供媒体连接和信令连接。

密钥交换使用 X25519，它无法抵御未来的量子计算机。

中继注册表（`RegisterKaigiRelay`、`SetKaigiRelayManifest` 和 `ReportKaigiRelayHealth`）记录中继运营方以及由三到八个中继组成的路由。SDK 不会通过这样的路由发送媒体。

## 限制与部署达标验证 {#limits-and-deployment-qualification}

在未采用带类型通话附加组件的网络上，通话有以下限制：

| 资源 | 最大值 |
| --- | --- |
| 同时参加的参与者 | `4096` |
| 保留的私密主体 | `4096` |
| 操作作废符 | `8194` |
| 用量承诺 | `4096` |
| 编码后的记录 | `1 MiB` |
| 存续时间 | 24 小时 |

编码后的记录还必须符合所配置的元数据限制。准入时会为每一次尚未发生的离开和主持人结束操作预留空间和作废符。不会为了允许更多操作而清除保留的历史记录。此类通话的名称永远不能再次使用。

带类型的通话同样允许最多 4,096 名成员同时参加，最长持续 24 小时。它不保存作废符列表，并最多保留 65,536 条成员记录。

每个电路恰好有一个公开输入列：

| 电路 | Schema | 域大小 | 行数 |
| --- | --- | --- | --- |
| `pipa-r/pasta/kaigi-authorization-v1` | `kaigi-authorization-v1` | `k = 12` | `25` |
| `pipa-r/pasta/kaigi-usage-v1` | `kaigi-usage-v1` | `k = 12` | `21` |

节点会将每个公开行与权威的上下文进行比较，并强制执行受治理的验证器策略。

私密 Kaigi 通话尚未达到生产使用标准。其证明仍需要独立的密码学审计，完整的生命周期还需要在由四个验证节点组成的部署中运行验证。
