---
translation_locale: zh-hans
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# 加权多签 {#weighted-multisig}

## 结果 {#outcome}

创建一个由多人共同控制的账户。你将在本地网络上注册一个有三名成员的加权多签账户，提议一项元数据变更，以足够的权重批准该变更以达到法定人数，并在多签账户的状态中验证结果。

## 前提条件 {#prerequisites}

- 按照[启动 Iroha](/zh-hans/get-started/launch-iroha.md) 生成的本地网络（包含 `./localnet/client.toml`），以及 `iroha` 和 `kagami` 二进制文件。
- `jq` 和 `openssl`。

为每个成员创建一个客户端。每个提议或批准的成员都要为自己的交易付费，因此为 A 和 C 注资。该转移还会注册各个账户：

```bash
CONFIG=./localnet/client.toml
SIGNERS=./localnet/signers

kagami advanced client-configs --base-config "$CONFIG" \
  --out-dir "$SIGNERS" --names signer-a,signer-b,signer-c

member_key() { awk -F'"' '/^public_key/ {print $2}' "$SIGNERS/$1.toml"; }
KEY_A="$(member_key signer-a)"
KEY_B="$(member_key signer-b)"
KEY_C="$(member_key signer-c)"

FUNDER="$(iroha tools address convert --network-prefix 753 \
  "$(awk -F'"' '/^public_key/ {print $2}' "$CONFIG")")"
for KEY in "$KEY_A" "$KEY_C"; do
  iroha --config "$CONFIG" --fee-payer authority \
    ledger asset transfer --definition-alias xor#universal \
    --account "$FUNDER" \
    --to "$(iroha tools address convert --network-prefix 753 "$KEY")" \
    --quantity 100
done
```

## 步骤 {#steps}

### 1. 注册加权策略 {#_1-register-a-weighted-policy}

策略列出成员的公钥、每个成员的权重和法定人数。签名者 C 的权重为 2；A 和 B 的权重各为 1。因此，法定人数为 3 时，需要 C 加上 A 或 B 之一。

```bash
iroha --config "$CONFIG" --output-format text --fee-payer authority \
  ledger multisig register \
  --signatories "$KEY_A" "$KEY_B" "$KEY_C" \
  --weights 1 1 2 \
  --quorum 3 \
  --transaction-ttl 1h |
  tee multisig-register.txt

MULTISIG_ACCOUNT="$(sed -n 's/^multisig account id: //p' multisig-register.txt)"
test -n "$MULTISIG_ACCOUNT"
```

账户 ID 从策略派生，因此相同的密钥、权重和法定人数始终得到相同的账户。不存在控制器私钥：多签授权只来自已批准的提案。没有账户的成员会获得一个账户。`--transaction-ttl` 限制提案可以收集批准的时长；默认为一小时。

### 2. 构建一条指令但不提交 {#_2-build-one-instruction-without-submitting-it}

全局 `--emit-instructions` 开关将指令数组输出到标准输出。它不提交交易，因此不会花费任何费用。该值必须是[规范 JSON](/zh-hans/blockchain/metadata.md#json-input-for-the-cli)，因此命令不会在其后发送换行符。

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. 以签名者 A 的身份提议 {#_3-propose-as-signer-a}

提议者会自动贡献自己的权重。nonce 标识此提案：保留它，如果必须重试，使用相同的值。

```bash
NONCE="$(openssl rand -hex 32)"

iroha --config "$SIGNERS/signer-a.toml" \
  --output-format text \
  --fee-payer authority \
  ledger multisig propose \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-nonce "$NONCE" \
  < multisig-instructions.json |
  tee multisig-propose.txt

PROPOSAL_ID="$(sed -n 's/^proposal_id: //p' multisig-propose.txt)"
INSTRUCTIONS_HASH="$(sed -n 's/^instructions_hash: //p' multisig-propose.txt)"
test -n "$PROPOSAL_ID" && test -n "$INSTRUCTIONS_HASH"
```

批准操作会指明两个值：`proposal_id` 选择提案，`instructions_hash` 则绑定其确切内容。此处需要文本输出，因为 JSON 回执不包含这两个值。

列出待处理的提案，并在批准之前检查其内容：

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. 以签名者 C 的身份批准 {#_4-approve-as-signer-c}

A 的权重 1 加上 C 的权重 2，达到法定人数 3，并以多签账户的身份执行所提议的指令。

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. 在 Rust 中执行相同操作 {#_5-do-the-same-from-rust}

此处，`registrar`、`signer_a_client` 和 `signer_c_client` 是 `iroha::blocking::Client` 值，`key_a`、`key_b` 和 `key_c` 是各成员的 `PublicKey` 值：

```rust
use std::num::NonZeroU64;
use iroha::{
    data_model::{
        account::{MultisigMember, MultisigPolicy},
        prelude::*,
        transaction::FeePaymentIntent,
    },
    executor_data_model::isi::multisig::{
        MultisigApprove, MultisigProposalId, MultisigProposalNonce, MultisigPropose,
        MultisigRegister, MultisigSpec,
    },
};

let fee = FeePaymentIntent::authority(Vec::new(), None);
let policy = MultisigPolicy::new(
    3,
    vec![
        MultisigMember::new(key_a, 1)?,
        MultisigMember::new(key_b, 1)?,
        MultisigMember::new(key_c, 2)?,
    ],
)?;
let multisig_account = AccountId::new_multisig(policy.clone());
let spec = MultisigSpec::new(policy, NonZeroU64::new(3_600_000).unwrap());
registrar.submit::<InstructionBox>(
    MultisigRegister::with_account(
        multisig_account.clone(),
        None,
        spec,
    )
    .into(),
    fee.clone(),
)?;

let instructions = vec![SetKeyValue::account(
    multisig_account.clone(),
    "cookbook_quorum".parse()?,
    Json::from("approved"),
)
.into()];
let instructions_hash = HashOf::new(&instructions);
let nonce = MultisigProposalNonce::new(nonce_bytes)?;
let proposal_id = MultisigProposalId::derive(
    signer_a_client.client().network_id(),
    &multisig_account,
    &nonce,
);
signer_a_client.submit::<InstructionBox>(
    MultisigPropose::new(multisig_account.clone(), nonce, instructions, None).into(),
    fee.clone(),
)?;
signer_c_client.submit::<InstructionBox>(
    MultisigApprove::new(multisig_account, proposal_id, instructions_hash).into(),
    fee,
)?;
```

`nonce_bytes` 是一个非零的随机 `[u8; 32]`。如果账户 ID 与策略不匹配，注册会被拒绝。

### 6. 在 JavaScript 中执行相同操作 {#_6-do-the-same-from-javascript}

此示例使用 [JavaScript 教程](/zh-hans/guide/tutorials/javascript.md#connect)中的连接。`keysA`、`keysB` 和 `keysC` 是三名成员的密钥对，`registrarKeys` 属于一个已注资的账户。在实际应用中，每个成员都在自己的设备上签名：

```js
import { randomBytes } from "node:crypto";
import {
  AccountAddress,
  MultisigSpecBuilder,
  buildProposeMultisigInstruction,
  buildRegisterMultisigInstruction,
  buildSetAccountKeyValueInstruction,
  noritoEncodeInstruction,
  publicKeyMultihash,
  quoteAndSignTransaction,
} from "@iroha/iroha-js";

const accountOf = ({ publicKey, algorithm }) =>
  AccountAddress.fromAccount({ publicKey, algorithm }).toI105(chainDiscriminant);
const memberKey = (keys) =>
  publicKeyMultihash(keys.publicKey, { algorithm: keys.algorithm });

async function submit(keys, instruction) {
  const authority = accountOf(keys);
  const signed = await quoteAndSignTransaction(
    torii,
    {
      networkId,
      authority,
      instructions: [instruction],
      feePayment: { payer: "authority", chargeLimits: [] },
      privateKey: keys.privateKey,
      privateKeyAlgorithm: keys.algorithm,
    },
    { canonicalAuth: { accountId: authority, privateKey: keys.privateKey } },
  );
  return torii.submitTransactionAndWait(signed.signedTransaction);
}

// The API returns a hash as plain hex. An instruction needs `hash:<HEX>#<CRC-16>`.
function hashLiteral(hex) {
  const body = hex.toUpperCase();
  let crc = 0xffff;
  for (const byte of Buffer.from(`hash:${body}`)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
    }
  }
  return `hash:${body}#${crc.toString(16).toUpperCase().padStart(4, "0")}`;
}

// 1. Register the policy: C and one other member must agree.
const spec = new MultisigSpecBuilder()
  .setThreshold(3)
  .setTransactionTtlMs(3_600_000)
  .addMember(memberKey(keysA), 1)
  .addMember(memberKey(keysB), 1)
  .addMember(memberKey(keysC), 2)
  .build();
const multisigAccountId = spec.accountAddress().toI105(chainDiscriminant);
await submit(
  registrarKeys,
  buildRegisterMultisigInstruction({ accountId: multisigAccountId, spec }),
);

// 2. A proposes. Store the nonce first, so that a retry uses the same one.
const proposalNonce = randomBytes(32).toString("hex");
const change = buildSetAccountKeyValueInstruction({
  accountId: multisigAccountId,
  key: "cookbook_quorum",
  value: "approved",
});
await submit(
  keysA,
  // In TypeScript, add `as any` to these options: the SDK types lack `proposalNonce`
  // and do not accept encoded instructions.
  buildProposeMultisigInstruction({
    accountId: multisigAccountId,
    spec,
    proposalNonce,
    // The node needs this value. It can be at most the limit of the policy.
    transactionTtlMs: 3_600_000,
    // The node reads a proposed instruction only in its encoded form.
    instructions: [
      noritoEncodeInstruction(change, chainDiscriminant).toString("base64"),
    ],
  }),
);

// 3. C reads the proposal, checks its instructions, and approves it.
const { proposals } = await torii.queryMultisigProposals(
  // Without the status, the answer also contains finished proposals.
  { multisigAccountId, status: ["COLLECTING_SIGNATURES"] },
  { canonicalAuth: { accountId: accountOf(keysC), privateKey: keysC.privateKey } },
);
const [proposal] = proposals;
console.log(JSON.stringify(proposal, null, 2));

await submit(keysC, {
  Custom: {
    payload: {
      Approve: {
        account: multisigAccountId,
        proposal_id: proposal.proposal_id,
        instructions_hash: hashLiteral(proposal.instructions_hash),
      },
    },
  },
});
```

SDK 目前还没有用于批准操作的构建器，因此该示例直接写出这条指令。

### 7. 在 Python 中计算地址 {#_7-calculate-the-address-in-python}

Python SDK 根据多签账户的策略计算其地址。在向某个地址转入资金之前，用它检查该地址。该 SDK 不能注册策略、提议或批准。对于这些步骤，从你的程序中调用上述 CLI 命令。

```bash
export KEY_A KEY_B KEY_C
```

```python
import os

from iroha_python import AccountAddress, CurveId, MultisigMember


def member(variable: str, weight: int) -> MultisigMember:
    # `client-configs` creates Ed25519 keys. The first 3 bytes are the type and the length.
    public_key = bytes.fromhex(os.environ[variable])[3:]
    return MultisigMember(CurveId.ED25519, public_key, weight)


address = AccountAddress.from_multisig_policy(
    threshold=3,
    members=[member("KEY_A", 1), member("KEY_B", 1), member("KEY_C", 2)],
)
print(address.to_i105(753))
```

结果必须与 `$MULTISIG_ACCOUNT` 相同。因此，每个成员都必须知道密钥、权重和法定人数。只要有一个值不同，就会得到不同的账户。

## 验证 {#verify}

读取由此产生的状态，并确认该提案不再处于待处理状态：

```bash
iroha --config "$CONFIG" account meta get \
  --id "$MULTISIG_ACCOUNT" \
  --key cookbook_quorum

iroha --config "$SIGNERS/signer-a.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"

iroha --config "$CONFIG" ledger multisig inspect \
  --account "$MULTISIG_ACCOUNT" \
  --json |
  jq '{threshold, total_weight, weights: [.members[].weight]}'
```

元数据值必须为 `"approved"`，该提案必须不在列表中，并且查看到的策略必须显示阈值 `3` 和总权重 `4`。

## 故障排除 {#troubleshooting}

- `not qualified to propose multisig` 或 `not qualified to approve multisig` 表示客户端的密钥不是该策略的成员。
- `custom instructions require an executor upgrade` 可能表示节点无法读取您的程序所创建的多签指令。节点的日志会显示原因，例如缺少 `transaction_ttl_ms`。
- `multisig occurrence already reserved` 表示使用此 nonce 的提案已到达账本。在使用新的 nonce 创建另一个提案之前，先查找该提案。
- 如果多签账户缺少执行所提议指令的权限，最后一次批准可能会被拒绝。应将权限授予多签账户，而不只是授予其各个签名者，然后让尚未批准的签名者重试。
- 找不到待处理的提案，可能表示已达到法定人数、TTL 已过期，或选错了账户。再次提议之前，先查询由此产生的状态。
- 重复批准不会增加权重。每个已登记的签署方最多只贡献一次其配置的权重。
- 要撤回提案，使用其 ID 和哈希值以及新的 nonce 运行 `ledger multisig cancel`。取消操作本身也是一个提案，需要达到相同的法定人数。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的多签集成测试](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [固定提交版本中的多签数据模型](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [固定提交版本中的 CLI 多签实现](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [交易](/zh-hans/blockchain/transactions.md)
- [权限与角色](./permissions-and-roles.md)
