---
translation_locale: am
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+gpt-6.3-astra+claude-opus-5-6
---

# ክብደት የተመደበለት ባለብዙ ፊርማ {#weighted-multisig}

## ውጤት {#outcome}

በርካታ ሰዎች በጋራ የሚቆጣጠሩት መለያ ይፍጠሩ። በአካባቢ አውታረ መረብ ላይ ለሦስት አባላት የየራሳቸው ክብደት የተመደበበት ባለብዙ ፊርማ መለያ ይመዘግባሉ። ሜታዳታ ለመቀየር የውሳኔ ሐሳብ ያቀርባሉ፣ ምልአተ ጉባኤ ለማሟላት በሚበቃ ክብደት ያጸድቁታል፣ ውጤቱንም በባለብዙ ፊርማ መለያው ሁኔታ ያረጋግጣሉ።

## ቅድመ ሁኔታዎች {#prerequisites}

- በ[Iroha ማስጀመር](/am/get-started/launch-iroha.md) የተፈጠረ የአካባቢ አውታረ መረብ ከ`./localnet/client.toml` ጋር፣ እንዲሁም የ`iroha` እና `kagami` ሁለትዮሽ ፋይሎች።
- `jq` እና `openssl`።

ለእያንዳንዱ አባል አንድ ደንበኛ ይፍጠሩ። የውሳኔ ሐሳብ የሚያቀርብ ወይም የሚያጸድቅ እያንዳንዱ አባል የራሱን ግብይት ወጪ ስለሚከፍል ለA እና C ገንዘብ ያስገቡ። ገንዘቡን ማስተላለፍ እያንዳንዱን መለያም ይመዘግባል፦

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

## ደረጃዎች {#steps}

### 1. ክብደት የተመደበለት ፖሊሲ ይመዝግቡ {#_1-register-a-weighted-policy}

ፖሊሲው የአባላትን ይፋዊ ቁልፎች፣ የእያንዳንዱን ክብደትና ምልአተ ጉባኤውን ይዘረዝራል። የፈራሚ C ክብደት 2 ነው። A እና B እያንዳንዳቸው 1 ክብደት አላቸው። ስለዚህ የ3 ምልአተ ጉባኤ ለማሟላት ከC ጋር A ወይም B ያስፈልጋል።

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

የመለያው ID ከፖሊሲው ስለሚመነጭ ተመሳሳይ ቁልፎች፣ ክብደቶችና ምልአተ ጉባኤ ሁልጊዜ ያንኑ መለያ ይሰጣሉ። የተቆጣጣሪ የግል ቁልፍ የለም። በባለብዙ ፊርማ መለያው ስም የመሥራት ሥልጣን የሚገኘው ከጸደቁ የውሳኔ ሐሳቦች ብቻ ነው። መለያ ለሌላቸው አባላት መለያ ይፈጠርላቸዋል። `--transaction-ttl` ለውሳኔ ሐሳብ ማጽደቂያዎች የሚሰበሰቡበትን ጊዜ ይገድባል። ነባሪው አንድ ሰዓት ነው።

### 2. አንድ ትእዛዝ ሳያስገቡ ይገንቡ {#_2-build-one-instruction-without-submitting-it}

አጠቃላይ ማብሪያው `--emit-instructions` የትእዛዝ ድርድርን በመደበኛ ውጤት መውጫ ያትማል። ግብይት ስለማያስገባ የአገልግሎት ክፍያ አያወጣም። እሴቱ [መደበኛ JSON](/am/blockchain/metadata.md#json-input-for-the-cli) መሆን ስላለበት ትእዛዙ ከእሴቱ በኋላ የአዲስ መስመር ምልክት አይልክም።

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. እንደ ፈራሚ A የውሳኔ ሐሳብ ያቅርቡ {#_3-propose-as-signer-a}

የውሳኔ ሐሳቡን ያቀረበው አባል ክብደት በራስ ሰር ይቆጠራል። ለአንድ ጊዜ ብቻ የሚያገለግለው እሴት ይህን የውሳኔ ሐሳብ ይለያል። ያስቀምጡትና እንደገና መሞከር ካስፈለገዎ ያንኑ እሴት ይጠቀሙ።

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

ማጽደቂያው ሁለቱንም እሴቶች ይገልጻል። `proposal_id` የውሳኔ ሐሳቡን ይመርጣል፣ `instructions_hash` ደግሞ የትክክለኛ ይዘቱ የምስጠራ ማሰሪያ እሴት ነው። የJSON ደረሰኙ እነዚህን እሴቶች ስለማያካትት እዚህ የጽሑፍ ውጤቱ ያስፈልጋል።

እስኪጸድቅ የሚጠብቀውን የውሳኔ ሐሳብ በዝርዝር ያሳዩና ከማጽደቅዎ በፊት ይዘቱን ይፈትሹ፦

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. እንደ ፈራሚ C ያጽድቁ {#_4-approve-as-signer-c}

የA ክብደት 1 ከC ክብደት 2 ጋር ሲደመር ለምልአተ ጉባኤ የሚያስፈልገው 3 ይሟላል፣ በሐሳብ ደረጃ የቀረበውም ትእዛዝ በባለብዙ ፊርማው መለያ ስም ይፈጸማል።

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. በRust ተመሳሳይ ሥራ ይሥሩ {#_5-do-the-same-from-rust}

እዚህ `registrar`፣ `signer_a_client` እና `signer_c_client` የ`iroha::blocking::Client` እሴቶች ሲሆኑ `key_a`፣ `key_b` እና `key_c` የአባላቱ የ`PublicKey` እሴቶች ናቸው፦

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

`nonce_bytes` ዜሮ ያልሆነ በዘፈቀደ የተመረጠ `[u8; 32]` ነው። ከፖሊሲው ጋር የማይዛመድ የመለያ ID በምዝገባ ወቅት ውድቅ ይደረጋል።

### 6. በJavaScript ተመሳሳይ ሥራ ይሥሩ {#_6-do-the-same-from-javascript}

ይህ ምሳሌ በ[JavaScript ትምህርት](/am/guide/tutorials/javascript.md#connect) ውስጥ ያለውን ግንኙነት ይጠቀማል። `keysA`፣ `keysB` እና `keysC` የሦስቱ አባላት የቁልፍ ጥንዶች ናቸው፣ `registrarKeys` ደግሞ ገንዘብ ያለው መለያ የቁልፍ ጥንድ ነው። በእውነተኛ መተግበሪያ እያንዳንዱ አባል በራሱ መሣሪያ ላይ ይፈርማል፦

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

SDK ለማጽደቂያ የሚሆን መገንቢያ (builder) እስካሁን ስለሌለው ምሳሌው ይህን ትእዛዝ በቀጥታ ይጽፋል።

### 7. አድራሻውን በPython ያስሉ {#_7-calculate-the-address-in-python}

የPython SDK የባለብዙ ፊርማ መለያን አድራሻ ከፖሊሲው ያሰላል። ገንዘብ ወደ አንድ አድራሻ ከመላክዎ በፊት አድራሻውን ለመፈተሽ ይጠቀሙበት። SDK ፖሊሲ መመዝገብ፣ የውሳኔ ሐሳብ ማቅረብ ወይም ማጽደቅ አይችልም። ለእነዚህ ደረጃዎች ከላይ ያሉትን የCLI ትእዛዞች ከፕሮግራምዎ ያስኪዱ።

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

ውጤቱ ከ`$MULTISIG_ACCOUNT` ጋር አንድ ዓይነት መሆን አለበት። ስለዚህ እያንዳንዱ አባል ቁልፎቹን፣ ክብደቶቹንና ምልአተ ጉባኤውን ማወቅ አለበት። አንድ እሴት ብቻ ቢለይ እንኳ ሌላ መለያ ያስገኛል።

## ማረጋገጥ {#verify}

የተገኘውን ሁኔታ ያንብቡና የውሳኔ ሐሳቡ በመጠባበቅ ላይ አለመሆኑን ያረጋግጡ፦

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

የሜታዳታው እሴት `"approved"` መሆን አለበት። የውሳኔ ሐሳቡ በዝርዝሩ ውስጥ መገኘት የለበትም። የተመረመረው ፖሊሲ የሚፈለገው ዝቅተኛ መጠን `3` እና ጠቅላላ ክብደቱ `4` መሆኑን ማሳየት አለበት።

## ችግሮችን መፍታት {#troubleshooting}

- `not qualified to propose multisig` ወይም `not qualified to approve multisig` ከታየ የደንበኛው ቁልፍ በፖሊሲው የአባላት ዝርዝር ውስጥ የለም።
- `custom instructions require an executor upgrade` ማለት ኖዱ ፕሮግራምዎ የሠራውን የባለብዙ ፊርማ ትእዛዝ ማንበብ አልቻለም ማለት ሊሆን ይችላል። የኖዱ ምዝግብ ማስታወሻ ምክንያቱን ያሳያል፤ ለምሳሌ `transaction_ttl_ms` አለመኖሩን።
- `multisig occurrence already reserved` ከታየ ይህን ለአንድ ጊዜ ብቻ የሚያገለግል እሴት የያዘ የውሳኔ ሐሳብ መዝገቡ ላይ ደርሷል። ለአንድ ጊዜ ብቻ በሚያገለግል አዲስ እሴት ሌላ ከመፍጠርዎ በፊት የቀደመውን ይፈልጉ።
- ባለብዙ ፊርማው መለያ የቀረቡትን ትእዛዞች የመፈጸም ፈቃድ ከሌለው የመጨረሻው ማጽደቂያ ውድቅ ሊደረግ ይችላል። ሥልጣኑን ለእያንዳንዱ ፈራሚ ብቻ ሳይሆን ለባለብዙ ፊርማው መለያ ራሱ ይስጡ። ከዚያ ካልፈረሙት አንዱ እንደገና እንዲሞክር ያድርጉ።
- በመጠባበቅ ላይ የነበረ የውሳኔ ሐሳብ ካልታየ ምልአተ ጉባኤው ቀድሞውኑ ተሟልቶ፣ TTL አብቅቶ ወይም የተሳሳተ መለያ ተመርጦ ሊሆን ይችላል። እንደገና ሐሳብ ከማቅረብዎ በፊት የተገኘውን ሁኔታ በንባብ ጥያቄ ይፈትሹ።
- ደጋግሞ ማጽደቅ ክብደት አይጨምርም። የመፈረም መብት ላለው እያንዳንዱ የተመዘገበ አባል በውቅሩ የተመደበለት ክብደት ቢበዛ አንድ ጊዜ ይቆጠራል።
- የውሳኔ ሐሳብ ለማንሳት `ledger multisig cancel` ከሐሳቡ ID እና ሃሽ እንዲሁም ለአንድ ጊዜ ብቻ ከሚያገለግል አዲስ እሴት ጋር ያስኪዱ። ስረዛው ራሱ የውሳኔ ሐሳብ ስለሆነ ያንኑ ምልአተ ጉባኤ ይፈልጋል።

## የምንጭ ኮድና ተዛማጅ ሰነዶች {#source-and-related-docs}

- [በተወሰነው የምንጭ ኮድ ክለሳ ያሉት የባለብዙ ፊርማ የውህደት ሙከራዎች](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ ያለው የባለብዙ ፊርማ የውሂብ ሞዴል](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [በተወሰነው የምንጭ ኮድ ክለሳ የባለብዙ ፊርማ አተገባበር በCLI](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [ግብይቶች](/am/blockchain/transactions.md)
- [ፈቃዶችና ሚናዎች](./permissions-and-roles.md)
