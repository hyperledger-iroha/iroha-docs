---
translation_locale: ja
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# 重み付きマルチシグ {#weighted-multisig}

## 達成できること {#outcome}

複数の人が共同で管理するアカウントを作成します。ローカルネットワークに 3 人のメンバーによる重み付きマルチシグアカウントを登録し、メタデータの変更を提案し、定足数を満たす重みで承認して、マルチシグアカウントの状態で結果を検証します。

## 前提条件 {#prerequisites}

- [Iroha の起動](/ja/get-started/launch-iroha.md)で生成したローカルネットワークとその `./localnet/client.toml`、および `iroha` と `kagami` のバイナリ。
- `jq` と `openssl`。

メンバーごとに 1 つのクライアントを作成します。提案または承認を行うメンバーは、それぞれ自分のトランザクションの手数料を支払うため、A と C に入金してください。この移転によって、各アカウントの登録も行われます：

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

## 手順 {#steps}

### 1. 重み付きポリシーを登録する {#_1-register-a-weighted-policy}

ポリシーには、メンバーの公開鍵、それぞれの重み、定足数を記載します。署名者 C の重みは 2 で、A と B の重みはそれぞれ 1 です。したがって、定足数 3 を満たすには、C に加えて A または B が必要です。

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

アカウント ID はポリシーから導出されるため、鍵、重み、定足数が同じであれば、常に同じアカウントになります。コントローラーの秘密鍵は存在しません。マルチシグの権限は、承認された提案からのみ生じます。アカウントを持たないメンバーには、アカウントが作成されます。`--transaction-ttl` は、提案が承認を集められる期間を制限します。既定値は 1 時間です。

### 2. 命令を 1 つ作成する（送信はしない） {#_2-build-one-instruction-without-submitting-it}

グローバルスイッチ `--emit-instructions` は、命令の配列を標準出力に出力します。トランザクションは送信しないため、手数料はかかりません。値は[正規の JSON](/ja/blockchain/metadata.md#json-input-for-the-cli) でなければならないため、このコマンドは値の後に改行を送りません。

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. 署名者 A として提案する {#_3-propose-as-signer-a}

提案者自身の重みは自動的に加算されます。ナンスはこの提案を識別します。保管しておき、再試行が必要な場合は同じ値を使用してください。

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

承認では、両方の値を指定します。`proposal_id` は提案を選択し、`instructions_hash` はその正確な内容にコミットします。JSON レシートにはこれらの値が含まれないため、ここではテキスト出力が必要です。

承認する前に、保留中の提案を一覧表示して内容を確認します：

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. 署名者 C として承認する {#_4-approve-as-signer-c}

A の重み 1 と C の重み 2 を合わせると定足数 3 に達し、提案された命令がマルチシグアカウントとして実行されます。

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Rust で同じ操作を行う {#_5-do-the-same-from-rust}

ここで、`registrar`、`signer_a_client`、`signer_c_client` は `iroha::blocking::Client` の値で、`key_a`、`key_b`、`key_c` はメンバーの `PublicKey` の値です：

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

`nonce_bytes` は、ゼロ以外のランダムな `[u8; 32]` です。ポリシーと一致しないアカウント ID の登録は拒否されます。

### 6. JavaScript で同じ操作を行う {#_6-do-the-same-from-javascript}

この例では、[JavaScript チュートリアル](/ja/guide/tutorials/javascript.md#connect)の接続を使います。`keysA`、`keysB`、`keysC` は 3 人のメンバーの鍵ペアで、`registrarKeys` は資金のあるアカウントのものです。実際のアプリケーションでは、各メンバーが自分のデバイスで署名します：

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

SDK には、承認用のビルダーがまだありません。そのため、この例では命令を直接記述しています。

### 7. Python でアドレスを計算する {#_7-calculate-the-address-in-python}

Python SDK は、マルチシグアカウントのアドレスを、そのポリシーから計算します。アドレスに資金を送る前に、この方法でアドレスを確認してください。この SDK では、ポリシーの登録、提案、承認はできません。これらのステップでは、上記の CLI コマンドをプログラムから呼び出してください。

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

結果は `$MULTISIG_ACCOUNT` と同じでなければなりません。したがって、すべてのメンバーが、鍵、重み、定足数を知っている必要があります。値が 1 つでも異なると、別のアカウントになります。

## 確認する {#verify}

結果の状態を読み取り、提案が保留中でないことを確認します：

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

メタデータの値は `"approved"` でなければならず、提案は一覧に残っていてはならず、確認したポリシーにはしきい値 `3` と合計の重み `4` が表示されなければなりません。

## トラブルシューティング {#troubleshooting}

- `not qualified to propose multisig` または `not qualified to approve multisig` は、クライアントの鍵がポリシーのメンバーではないことを意味します。
- `custom instructions require an executor upgrade` は、プログラムが作成したマルチシグ命令をノードが読み取れなかったことを意味する場合があります。`transaction_ttl_ms` の不足などの理由は、ノードのログに表示されます。
- `multisig occurrence already reserved` は、このナンスを持つ提案が台帳に到達済みであることを意味します。新しいナンスで別の提案を作成する前に、その提案を探してください。
- 提案された命令を実行する権限がマルチシグアカウントにない場合、最後の承認が拒否されることがあります。個々の署名者だけでなく、マルチシグアカウントに権限を付与してから、残りの署名者に再試行してもらってください。
- 保留中の提案が見つからない場合、すでに定足数に達したか、TTL が期限切れになったか、誤ったアカウントを選択した可能性があります。再び提案する前に、結果の状態を照会してください。
- 重複した承認によって重みが加算されることはありません。登録された各署名者が、設定された重みを加えられるのは 1 回だけです。
- 提案を取り下げるには、その ID、ハッシュ、新しいナンスを指定して `ledger multisig cancel` を実行します。取り消し自体も提案であり、同じ定足数が必要です。

## ソースと関連ドキュメント {#source-and-related-docs}

- [固定されたコミットにおけるマルチシグの統合テスト](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [固定されたコミットにおけるマルチシグのデータモデル](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [固定されたコミットにおける CLI のマルチシグの実装](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [トランザクション](/ja/blockchain/transactions.md)
- [権限とロール](./permissions-and-roles.md)
