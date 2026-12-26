---
translation_locale: zh-hans
translation_source: /cookbook/multisig.md
translation_source_hash: 88e1f06fa87829f4625a7b783f0300aafe42b918f007436d027faa6a884ba96a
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
- `multisig occurrence already reserved` 表示使用此 nonce 的提案已到达账本。在使用新的 nonce 创建另一个提案之前，先查找该提案。
- 如果多签账户缺少执行所提议指令的权限，最后一次批准可能会被拒绝。应将权限授予多签账户，而不只是授予其各个签名者，然后让尚未批准的签名者重试。
- 找不到待处理的提案，可能表示已达到法定人数、TTL 已过期，或选错了账户。再次提议之前，先查询由此产生的状态。
- 重复批准不会增加权重。每个已登记的签署方最多只贡献一次其配置的权重。
- 要撤回提案，使用其 ID 和哈希值以及新的 nonce 运行 `ledger multisig cancel`。取消操作本身也是一个提案，需要达到相同的法定人数。

## 源码与相关文档 {#source-and-related-docs}

- [固定提交版本中的多签集成测试](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [固定提交版本中的多签数据模型](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [固定提交版本中的 CLI 多签实现](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [交易](/zh-hans/blockchain/transactions.md)
- [权限与角色](./permissions-and-roles.md)
