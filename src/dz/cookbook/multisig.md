---
translation_locale: dz
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: gpt-6.3-astra+claude-opus-5-6
---

# ལྗིད་ཚད་ཅན་གྱི་མིང་རྟགས་སྣ་མང་ {#weighted-multisig}

## གྲུབ་འབྲས {#outcome}

མི་ལེ་ཤ་གིས་གཅིག་ཁར་ཚད་འཛིན་འབད་མི་རྩིས་ཐོ་ཅིག་བཟོ། ཁྱོད་ཀྱིས་ས་གནས་ཡོངས་འབྲེལ་གུ་འཐུས་མི་གསུམ་ཡོད་པའི་ལྗིད་ཚད་ཅན་གྱི་མིང་རྟགས་སྣ་མང་རྩིས་ཐོ་ཅིག་ཐོ་བཀོད་འབད་ མེ་ཊ་ཌེ་ཊ་བསྒྱུར་ནིའི་གྲོས་འཆར་ཕུལ་ ཚོགས་གྲངས་ལང་པའི་ལྗིད་ཚད་ཀྱིས་ཆ་འཇོག་འབད་དེ་ མིང་རྟགས་སྣ་མང་རྩིས་ཐོའི་གནས་སྟངས་ནང་གྲུབ་འབྲས་ཞིབ་དཔྱད་འབད་ནི་ཨིན།

## སྔོན་དགོས {#prerequisites}

- [Iroha འགོ་བཙུགས་ནི](/dz/get-started/launch-iroha.md) ལས་བཟོ་མི་ `./localnet/client.toml` ཡོད་པའི་ས་གནས་ཡོངས་འབྲེལ་དང་ `iroha` དང་ `kagami` བཱའི་ན་རི་ཚུ།
- `jq` དང་ `openssl`།

འཐུས་མི་རེ་ལུ་ཞབས་ཏོག་ལེན་མི་རེ་བཟོ། གྲོས་འཆར་ཕུལ་མི་ཡང་ན་ཆ་འཇོག་འབད་མི་འཐུས་མི་རེ་རེ་གིས་རང་སོའི་ཚོང་འབྲེལ་གྱི་འཐུས་སྤྲོདཔ་ལས་ A དང་ C ལུ་དངུལ་བཙུགས། སྤོ་སོར་འབདཝ་ད་རྩིས་ཐོ་རེ་རེ་ཡང་ཐོ་བཀོད་འབདཝ་ཨིན།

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

## རིམ་པ་ཚུ {#steps}

### 1. ལྗིད་ཚད་ཅན་གྱི་སྲིད་བྱུས་ཅིག་ཐོ་བཀོད་འབད། {#_1-register-a-weighted-policy}

སྲིད་བྱུས་ནང་འཐུས་མིའི་མི་མང་ལྡེ་མིག་ཚུ་དང་ རེ་རེའི་ལྗིད་ཚད་ ཚོགས་གྲངས་ཚུ་བཀོད་ཡོད། མིང་རྟགས་བཀོད་མི་ C གི་ལྗིད་ཚད་ 2 དང་ A དང་ B གི་ལྗིད་ཚད་ 1 རེ་ཨིན། དེ་འབདཝ་ལས་ཚོགས་གྲངས་ 3 ལང་ནི་ལུ་ C དང་གཅིག་ཁར་ A ཡང་ན་ B དགོ།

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

རྩིས་ཐོའི་ ID དེ་སྲིད་བྱུས་ལས་བཏོནམ་ལས་ ལྡེ་མིག་དང་ལྗིད་ཚད་ ཚོགས་གྲངས་ཚུ་གཅིག་པ་ཨིན་པ་ཅིན་ཨ་རྟག་ར་རྩིས་ཐོ་གཅིག་པ་ཐོབ་ཨིན། ཚད་འཛིན་འབད་མིའི་སྒེར་གྱི་ལྡེ་མིག་མེད། མིང་རྟགས་སྣ་མང་གི་དབང་ཆ་དེ་ཆ་འཇོག་གྲུབ་མི་གྲོས་འཆར་ལས་རྐྱངམ་ཅིག་ཐོབ་ཨིན། རྩིས་ཐོ་མེད་མི་འཐུས་མི་ཚུ་ལུ་རྩིས་ཐོ་རེ་ཐོབ་ཨིན། `--transaction-ttl` གིས་གྲོས་འཆར་ཅིག་ལུ་ཆ་འཇོག་བསྡུ་ནིའི་དུས་ཡུན་ཚད་བཀག་འབདཝ་ཨིན། སྔོན་སྒྲིག་ཆུ་ཚོད་གཅིག་ཨིན།

### 2. བཀོད་རྒྱ་གཅིག་བཟོ་སྟེ་མ་ཕུལ་བར་བཞག། {#_2-build-one-instruction-without-submitting-it}

ཡོངས་ཁྱབ་གདམ་ཁ་ `--emit-instructions` གིས་ཚད་ལྡན་ཕྱིར་འདོན་ལུ་བཀོད་རྒྱའི་གྲལ་རིམ་ཅིག་བཏོནམ་ཨིན། ཚོང་འབྲེལ་མི་ཕུལ་ནི་དེ་གིས་འཐུས་ག་ནི་ཡང་མི་གནས། གནས་གོང་དེ་ [ཚད་ལྡན་ JSON](/dz/blockchain/metadata.md#json-input-for-the-cli) འོང་དགོཔ་ལས་བརྡ་བཀོད་ཀྱིས་མཇུག་ལུ་གྲལ་ཐིག་བརྗེ་རྟགས་མི་གཏང་།

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. མིང་རྟགས་བཀོད་མི་ A སྦེ་གྲོས་འཆར་ཕུལ། {#_3-propose-as-signer-a}

གྲོས་འཆར་ཕུལ་མིའི་ལྗིད་ཚད་རང་བཞིན་གྱིས་བསྡོམས་ཁར་ཚུདཔ་ཨིན། ཐེངས་གཅིག་ལག་ལེན་གྱི་གནས་གོང་གིས་གྲོས་འཆར་འདི་ངོས་འཛིན་འབདཝ་ལས་ དེ་ཉར་བཞག་སྟེ་ལོག་འབད་རྩོལ་བསྐྱེད་དགོ་པ་ཅིན་གནས་གོང་དེ་ར་ལག་ལེན་འཐབ།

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

ཆ་འཇོག་ནང་གནས་གོང་གཉིས་ཆ་ར་བཀོདཔ་ཨིན། `proposal_id` གིས་གྲོས་འཆར་གདམ་ཨིནམ་དང་ `instructions_hash` གིས་དེ་གི་ནང་དོན་ཏག་ཏག་ལུ་བསྡམས་གནས་གོང་བཟོཝ་ཨིན། JSON འཛིན་ཤོག་ནང་དེ་གཉིས་མ་ཚུདཔ་ལས་ནཱ་ལུ་ཡིག་ཐོག་ཕྱིར་འདོན་དགོ།

ཆ་འཇོག་མ་འབད་བའི་ཧེ་མ་ བསྒུག་སྟེ་ཡོད་མི་གྲོས་འཆར་ཐོ་ནང་བཏོན་ཏེ་ནང་དོན་ཞིབ་དཔྱད་འབད།

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. མིང་རྟགས་བཀོད་མི་ C སྦེ་ཆ་འཇོག་འབད། {#_4-approve-as-signer-c}

A གི་ལྗིད་ཚད་ 1 དང་ C གི་ལྗིད་ཚད་ 2 བསྡོམས་ད་ ཚོགས་གྲངས་ 3 ཚང་སྟེ་ གྲོས་འཆར་ཕུལ་མི་བཀོད་རྒྱ་དེ་མིང་རྟགས་སྣ་མང་རྩིས་ཐོའི་ཐོག་ལས་ལག་བསྟར་འབདཝ་ཨིན།

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Rust ནང་ལས་ལཱ་དེ་ར་འབད་ནི {#_5-do-the-same-from-rust}

ནཱ་ལུ་ `registrar` དང་ `signer_a_client` དེ་ལས་ `signer_c_client` ཚུ་ `iroha::blocking::Client` གི་གནས་གོང་ཨིནམ་དང་ `key_a` དང་ `key_b` དེ་ལས་ `key_c` ཚུ་འཐུས་མི་ཚུ་གི་ `PublicKey` གནས་གོང་ཨིན།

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

`nonce_bytes` དེ་ཀླད་ཀོར་མེན་པའི་གང་འབྱུང་ `[u8; 32]` ཅིག་ཨིན། སྲིད་བྱུས་དང་མ་མཐུན་མི་རྩིས་ཐོའི་ ID ཐོ་བཀོད་སྐབས་ངོས་ལེན་མི་འབད།

### 6. JavaScript ནང་ལས་ལཱ་དེ་ར་འབད་ནི {#_6-do-the-same-from-javascript}

དཔེ་འདི་གིས་ [JavaScript སྦྱོང་ཚན](/dz/guide/tutorials/javascript.md#connect) ནང་གི་མཐུད་ལམ་ལག་ལེན་འཐབ་ཨིན། `keysA` དང་ `keysB` དེ་ལས་ `keysC` ཚུ་འཐུས་མི་གསུམ་གྱི་ལྡེ་མིག་ཆ་ཨིནམ་དང་ `registrarKeys` འདི་དངུལ་ཡོད་མི་རྩིས་ཐོ་ཅིག་གི་ལྡེ་མིག་ཆ་ཨིན། གློག་རིམ་ངོ་མ་ཅིག་ནང་ འཐུས་མི་རེ་རེ་གིས་རང་སོའི་ཐབས་འཕྲུལ་གུ་མིང་རྟགས་བཀོདཔ་ཨིན:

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

SDK ནང་ ཆ་འཇོག་གི་བཀོད་རྒྱ་བཟོ་ནིའི་ལག་ཆས་ (builder) ད་ལྟོ་ཚུན་མེདཔ་ལས་ དཔེ་འདི་གིས་བཀོད་རྒྱ་འདི་ཐད་ཀར་འབྲིཝ་ཨིན།

### 7. Python ནང་ཁ་བྱང་རྩིས་བཏོན་ནི {#_7-calculate-the-address-in-python}

Python SDK གིས་མིང་རྟགས་སྣ་མང་རྩིས་ཐོ་ཅིག་གི་ཁ་བྱང་ དེའི་སྲིད་བྱུས་ལས་རྩིས་བཏོནམ་ཨིན། ཁ་བྱང་ཅིག་ལུ་དངུལ་མ་གཏང་བའི་ཧེ་མ་ ཁ་བྱང་དེ་ཞིབ་དཔྱད་འབད་ནི་ལུ་འདི་ལག་ལེན་འཐབ། SDK གིས་སྲིད་བྱུས་ཐོ་བཀོད་འབད་ནི་ གྲོས་འཆར་ཕུལ་ནི་ ཡང་ན་ཆ་འཇོག་འབད་མི་ཚུགས། རིམ་པ་འདི་ཚུ་གི་དོན་ལུ་ གོང་གི་ CLI བརྡ་བཀོད་ཚུ་ཁྱོད་ཀྱི་ལས་རིམ་ནང་ལས་འབོ།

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

གྲུབ་འབྲས་འདི་ `$MULTISIG_ACCOUNT` དང་གཅིག་པ་འོང་དགོ། དེ་འབདཝ་ལས་ འཐུས་མི་ག་ར་གིས་ལྡེ་མིག་དང་ལྗིད་ཚད་ དེ་ལས་ཚོགས་གྲངས་ཤེས་དགོ། གནས་གོང་གཅིག་མ་འདྲ་བ་ཅིན་ རྩིས་ཐོ་གཞན་ཅིག་ཐོབ་ཨིན།

## བདེན་དཔྱད་འབད་ནི {#verify}

གྲུབ་འབྲས་ཀྱི་གནས་སྟངས་ལྷག་སྟེ་གྲོས་འཆར་བསྒུག་སྟེ་མེདཔ་ངེས་གཏན་བཟོ།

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

མེ་ཊ་ཌེ་ཊ་གི་གནས་གོང་ `"approved"` འོང་དགོཔ་དང་ གྲོས་འཆར་ཐོ་ནང་མེདཔ་འོང་དགོ། ཞིབ་དཔྱད་འབད་མི་སྲིད་བྱུས་ནང་ཚད་གཞི་ `3` དང་ལྗིད་ཚད་བསྡོམས་ `4` སྟོན་དགོ།

## དཀའ་ངལ་སེལ་ནི {#troubleshooting}

- `not qualified to propose multisig` ཡང་ན་ `not qualified to approve multisig` ཟེར་མི་འདི་ཞབས་ཏོག་ལེན་མིའི་ལྡེ་མིག་དེ་སྲིད་བྱུས་ནང་གི་འཐུས་མི་མེནམ་ཨིན།
- `custom instructions require an executor upgrade` ཟེར་མི་འདི་གིས་ ཁྱོད་ཀྱི་ལས་རིམ་གྱིས་བཟོ་མི་ མིང་རྟགས་སྣ་མང་བཀོད་རྒྱ་འདི་ མཐུད་མཚམས་ཀྱིས་ལྷག་མ་ཚུགས་ཟེར་བའི་དོན་འོང་སྲིད། མཐུད་མཚམས་ཀྱི་དྲན་ཐོ་ནང་ རྒྱུ་མཚན་སྟོནམ་ཨིན། དཔེར་ན་ `transaction_ttl_ms` མེད་པ་བཟུམ།
- `multisig occurrence already reserved` ཟེར་མི་འདི་ ཐེངས་གཅིག་ལག་ལེན་གྱི་གནས་གོང་འདི་ཡོད་པའི་གྲོས་འཆར་ཅིག་རྩིས་དེབ་གུ་ལྷོད་ཡོདཔ་ཨིན། ཐེངས་གཅིག་ལག་ལེན་གྱི་གནས་གོང་གསརཔ་གིས་གྲོས་འཆར་གཞན་ཅིག་མ་བཟོ་བའི་ཧེ་མ་དེ་འཚོལ།
- མིང་རྟགས་སྣ་མང་རྩིས་ཐོ་ལུ་གྲོས་འཆར་ཕུལ་མི་བཀོད་རྒྱ་ཚུ་ལག་བསྟར་འབད་ནིའི་གནང་བ་མེད་པ་ཅིན་ ཆ་འཇོག་མཐའ་མམ་དེ་ངོས་ལེན་མི་འབད་འོང་། མིང་རྟགས་བཀོད་མི་རེ་རེ་ལུ་རྐྱངམ་ཅིག་མེན་པར་ མིང་རྟགས་སྣ་མང་རྩིས་ཐོ་ལུ་དབང་ཚད་སྤྲོད་དེ་ ལུས་མི་མིང་རྟགས་བཀོད་མི་ཅིག་ལུ་ལོག་འབད་རྩོལ་བསྐྱེད་བཅུག།
- བསྒུག་སྟེ་ཡོད་མི་གྲོས་འཆར་མ་མཐོང་པ་ཅིན་ ཚོགས་གྲངས་ཧེ་མ་ལས་ལང་ཡོདཔ་ཡང་ན་ TTL དུས་ཡོལ་ཡོདཔ་ ཡང་ན་རྩིས་ཐོ་འཛོལ་ཏེ་གདམ་ཡོདཔ་འོང་སྲིད། གྲོས་འཆར་ལོག་མ་ཕུལ་བའི་ཧེ་མ་གྲུབ་འབྲས་ཀྱི་གནས་སྟངས་འདྲི་དཔྱད་འབད།
- ཆ་འཇོག་བསྐྱར་ཟློས་འབད་རུང་ལྗིད་ཚད་མི་འཕར། ཐོ་བཀོད་གྲུབ་པའི་མིང་རྟགས་བཀོད་མི་རེ་རེ་ལུ་རིམ་སྒྲིག་འབད་མི་ལྗིད་ཚད་ མང་མཐའ་ཚར་གཅིག་རྐྱངམ་ཅིག་རྩིཝ་ཨིན།
- གྲོས་འཆར་ཕྱིར་འཐེན་འབད་ནི་ལུ་དེ་གི་ ID དང་ཧེཤ་ དེ་ལས་ཐེངས་གཅིག་ལག་ལེན་གྱི་གནས་གོང་གསརཔ་ཅིག་དང་གཅིག་ཁར་ `ledger multisig cancel` གཡོག་བཀོལ། ཆ་མེད་གཏང་ནི་དེ་རང་གྲོས་འཆར་ཅིག་ཨིནམ་ལས་ཚོགས་གྲངས་གཅིག་པ་དགོ།

## འབྱུང་ཁུངས་དང་འབྲེལ་ཡོད་ཡིག་ཆ་ཚུ {#source-and-related-docs}

- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་མིང་རྟགས་སྣ་མང་གི་མཉམ་སྦྲེལ་བརྟག་དཔྱད](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུའི་མིང་རྟགས་སྣ་མང་གི་གནད་སྡུད་དཔེ་གཞི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [གཏན་འཁེལ་བཟོ་མི་ཀོ་མིཊི་གུ་ CLI ནང་མིང་རྟགས་སྣ་མང་ལག་བསྟར་འབད་ཐངས](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [ཚོང་འབྲེལ་ཚུ](/dz/blockchain/transactions.md)
- [གནང་བ་དང་འགན་ཁུར](./permissions-and-roles.md)
