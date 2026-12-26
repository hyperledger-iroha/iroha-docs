# Weighted Multisig

## Outcome

Create an account that several people control together. You will register a
three-member weighted multisig account on a local network, propose a metadata
change, approve it with enough weight to meet the quorum, and verify the result
in the multisig account's state.

## Prerequisites

- A generated local network from [Launch Iroha](/get-started/launch-iroha.md),
  with `./localnet/client.toml`, and the `iroha` and `kagami` binaries.
- `jq` and `openssl`.

Create one client per member. Every member who proposes or approves pays for
their own transaction, so fund A and C. The transfer also registers each
account:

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

## Steps

### 1. Register a weighted policy

A policy lists member public keys, a weight for each, and a quorum. Signer C has
weight 2; A and B have weight 1 each. A quorum of 3 therefore requires C plus
either A or B.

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

The account ID is derived from the policy, so the same keys, weights, and quorum
always give the same account. There is no controller private key: multisig
authority comes only from approved proposals. Members that do not have an account
get one. `--transaction-ttl` limits how long a proposal can collect
approvals; the default is one hour.

### 2. Build one instruction without submitting it

The global `--emit-instructions` switch prints an instruction array to standard
output. It does not submit a transaction and therefore spends no fee. The value
must be [canonical JSON](/blockchain/metadata.md#json-input-for-the-cli), so the
command sends no line break after it.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. Propose as signer A

The proposer automatically contributes their own weight. The nonce identifies
this proposal: keep it, and use the same value if you must retry.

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

An approval names both values: `proposal_id` selects the proposal, and
`instructions_hash` commits to its exact contents. The text output is needed here
because the JSON receipt does not include them.

List the pending proposal and check its contents before you approve it:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. Approve as signer C

A's weight 1 plus C's weight 2 reaches quorum 3 and executes the proposed
instruction as the multisig account.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Do the same from Rust

Here `registrar`, `signer_a_client`, and `signer_c_client` are
`iroha::blocking::Client` values, and `key_a`, `key_b`, and `key_c` are the
members' `PublicKey` values:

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

`nonce_bytes` is a nonzero random `[u8; 32]`. Registration rejects an account ID
that does not match the policy.

## Verify

Read the resulting state and confirm that the proposal is not pending:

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

The metadata value must be `"approved"`, the proposal must be absent from the
list, and the inspected policy must show threshold `3` and total weight `4`.

## Troubleshooting

- `not qualified to propose multisig` or `not qualified to approve multisig`
  means that the client's key is not a member of the policy.
- `multisig occurrence already reserved` means that a proposal with this nonce
  reached the ledger. Look for it before you create another one with a new
  nonce.
- A final approval can be rejected when the multisig account lacks
  permission to execute the proposed instructions. Grant authority to the
  multisig account, not merely to its individual signers, then let a
  remaining signer retry.
- A missing pending proposal can mean that the quorum was already reached, the
  TTL expired, or the wrong account was selected. Query the resulting state
  before proposing again.
- Duplicate approvals do not add weight. Each registered signatory
  contributes its configured weight at most once.
- To withdraw a proposal, run `ledger multisig cancel` with its ID and hash and a
  new nonce. The cancellation is itself a proposal and needs the same quorum.

## Source and related docs

- [Multisig integration tests at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [Multisig data model at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [CLI multisig implementation at the pinned commit](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Transactions](/blockchain/transactions.md)
- [Permissions and roles](./permissions-and-roles.md)
