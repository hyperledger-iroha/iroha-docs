---
translation_locale: ur
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# وزنی ملٹی سگ {#weighted-multisig}

## نتیجہ {#outcome}

ایسا اکاؤنٹ بنائیں جسے کئی لوگ مل کر کنٹرول کرتے ہوں۔ آپ مقامی نیٹ ورک پر تین ارکان کا وزنی ملٹی سگ اکاؤنٹ رجسٹر کریں گے، میٹا ڈیٹا میں تبدیلی تجویز کریں گے، کورم پورا کرنے کے لیے کافی وزن سے اسے منظور کریں گے، اور ملٹی سگ اکاؤنٹ کی حالت میں نتیجے کی تصدیق کریں گے۔

## پیشگی ضروریات {#prerequisites}

- [Iroha شروع کریں](/ur/get-started/launch-iroha.md) سے تیار کردہ مقامی نیٹ ورک، `./localnet/client.toml` سمیت، اور `iroha` اور `kagami` بائنریز۔
- `jq` اور `openssl`۔

ہر رکن کے لیے ایک کلائنٹ بنائیں۔ تجویز پیش کرنے یا منظور کرنے والا ہر رکن اپنی ٹرانزیکشن کی فیس خود ادا کرتا ہے، اس لیے A اور C کے اکاؤنٹس میں رقم ڈالیں۔ یہ منتقلی ہر اکاؤنٹ کو رجسٹر بھی کر دیتی ہے:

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

## مراحل {#steps}

### 1. وزنی پالیسی رجسٹر کریں {#_1-register-a-weighted-policy}

پالیسی میں ارکان کی عوامی کلیدیں، ہر ایک کا وزن، اور کورم درج ہوتا ہے۔ دستخط کنندہ C کا وزن 2 ہے؛ A اور B میں سے ہر ایک کا وزن 1 ہے۔ اس لیے 3 کے کورم کے لیے C کے ساتھ A یا B میں سے کوئی ایک درکار ہے۔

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

اکاؤنٹ آئی ڈی پالیسی سے اخذ ہوتی ہے، اس لیے ایک جیسی کلیدوں، وزن اور کورم سے ہمیشہ ایک ہی اکاؤنٹ بنتا ہے۔ کنٹرول کرنے والی کوئی نجی کلید نہیں ہوتی: ملٹی سگ کا اختیار صرف منظور شدہ تجاویز سے آتا ہے۔ جن ارکان کا اکاؤنٹ نہ ہو، ان کا اکاؤنٹ بن جاتا ہے۔ `--transaction-ttl` یہ حد مقرر کرتا ہے کہ تجویز کتنی دیر تک منظوریاں جمع کر سکتی ہے؛ ڈیفالٹ ایک گھنٹہ ہے۔

### 2. ایک انسٹرکشن بنائیں مگر اسے جمع نہ کرائیں {#_2-build-one-instruction-without-submitting-it}

گلوبل سوئچ `--emit-instructions` انسٹرکشنز کی ارے معیاری آؤٹ پٹ پر دکھاتا ہے۔ یہ ٹرانزیکشن جمع نہیں کراتا، اس لیے کوئی فیس خرچ نہیں ہوتی۔ قدر کا [کینونیکل JSON](/ur/blockchain/metadata.md#json-input-for-the-cli) ہونا لازم ہے، اس لیے کمانڈ اس کے بعد نئی سطر نہیں بھیجتی۔

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. دستخط کنندہ A کے طور پر تجویز کریں {#_3-propose-as-signer-a}

تجویز کنندہ کا اپنا وزن خود بخود شامل ہو جاتا ہے۔ نانس اس تجویز کی شناخت ہے: اسے محفوظ رکھیں، اور دوبارہ کوشش کرنی پڑے تو یہی قدر استعمال کریں۔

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

منظوری میں دونوں قدریں دی جاتی ہیں: `proposal_id` تجویز منتخب کرتا ہے، اور `instructions_hash` اس کے عین مواد کی کمٹمنٹ ہے۔ یہاں متنی آؤٹ پٹ درکار ہے کیونکہ JSON رسید میں یہ شامل نہیں ہوتیں۔

زیرِ التوا تجویز کی فہرست دیکھیں اور منظور کرنے سے پہلے اس کا مواد جانچیں:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. دستخط کنندہ C کے طور پر منظور کریں {#_4-approve-as-signer-c}

A کا وزن 1 اور C کا وزن 2 مل کر کورم 3 تک پہنچتے ہیں اور تجویز کردہ انسٹرکشن پر ملٹی سگ اکاؤنٹ کی حیثیت سے عمل درآمد ہوتا ہے۔

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. یہی کام Rust سے کریں {#_5-do-the-same-from-rust}

یہاں `registrar`، `signer_a_client` اور `signer_c_client`، `iroha::blocking::Client` کی قدریں ہیں، اور `key_a`، `key_b` اور `key_c` ارکان کی `PublicKey` قدریں ہیں:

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

`nonce_bytes` ایک رینڈم `[u8; 32]` ہے جو صفر نہیں ہوتا۔ رجسٹریشن ایسی اکاؤنٹ آئی ڈی رد کر دیتی ہے جو پالیسی سے مطابقت نہ رکھتی ہو۔

### 6. یہی کام JavaScript سے کریں {#_6-do-the-same-from-javascript}

یہ مثال [JavaScript ٹیوٹوریل](/ur/guide/tutorials/javascript.md#connect) والا کنکشن استعمال کرتی ہے۔ `keysA`، `keysB` اور `keysC` تینوں ارکان کے کلیدی جوڑے ہیں، اور `registrarKeys` ایک ایسے اکاؤنٹ کی ہے جس میں رقم موجود ہے۔ حقیقی ایپلیکیشن میں ہر رکن اپنی ہی ڈیوائس پر دستخط کرتا ہے:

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

SDK میں منظوری کے لیے ابھی کوئی بلڈر نہیں ہے، اس لیے مثال یہ انسٹرکشن براہِ راست لکھتی ہے۔

### 7. Python میں ایڈریس کا حساب لگائیں {#_7-calculate-the-address-in-python}

Python SDK ملٹی سگ اکاؤنٹ کا ایڈریس اس کی پالیسی سے نکالتا ہے۔ کسی ایڈریس پر رقم بھیجنے سے پہلے اسے جانچنے کے لیے یہ استعمال کریں۔ SDK پالیسی رجسٹر نہیں کر سکتا، نہ تجویز پیش کر سکتا ہے اور نہ منظوری دے سکتا ہے۔ ان مراحل کے لیے اپنے پروگرام سے اوپر دی گئی CLI کمانڈز چلائیں۔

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

نتیجہ `$MULTISIG_ACCOUNT` کے عین برابر ہونا چاہیے۔ اس لیے ہر رکن کو کلیدیں، وزن اور کورم معلوم ہونے چاہییں۔ ایک بھی قدر مختلف ہو تو اکاؤنٹ مختلف بنتا ہے۔

## تصدیق کریں {#verify}

نتیجے میں بننے والی حالت پڑھیں اور تصدیق کریں کہ تجویز اب زیرِ التوا نہیں:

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

میٹا ڈیٹا کی قدر `"approved"` ہونی چاہیے، تجویز فہرست میں نہیں ہونی چاہیے، اور دیکھی گئی پالیسی میں تھریشولڈ `3` اور کل وزن `4` نظر آنا چاہیے۔

## مسائل کا حل {#troubleshooting}

- `not qualified to propose multisig` یا `not qualified to approve multisig` کا مطلب ہے کہ کلائنٹ کی کلید پالیسی کی رکن نہیں۔
- `custom instructions require an executor upgrade` کا مطلب یہ ہو سکتا ہے کہ نوڈ آپ کے پروگرام کی بنائی ہوئی ملٹی سگ انسٹرکشن نہیں پڑھ سکا۔ نوڈ کا لاگ وجہ دکھاتا ہے، مثلاً `transaction_ttl_ms` کا موجود نہ ہونا۔
- `multisig occurrence already reserved` کا مطلب ہے کہ اس نانس والی تجویز لیجر تک پہنچ چکی ہے۔ نئے نانس کے ساتھ دوسری تجویز بنانے سے پہلے اسے تلاش کریں۔
- آخری منظوری تب رد ہو سکتی ہے جب ملٹی سگ اکاؤنٹ کے پاس تجویز کردہ انسٹرکشنز پر عمل درآمد کی اجازت نہ ہو۔ اختیار صرف انفرادی شریک دستخط کنندگان کو نہیں بلکہ خود ملٹی سگ اکاؤنٹ کو دیں، پھر باقی دستخط کنندگان میں سے کسی کو دوبارہ کوشش کرنے دیں۔
- زیرِ التوا تجویز نہ ملنے کا مطلب یہ ہو سکتا ہے کہ کورم پہلے ہی پورا ہو گیا، TTL ختم ہو گئی، یا غلط اکاؤنٹ منتخب ہوا۔ دوبارہ تجویز پیش کرنے سے پہلے موجودہ حالت کی کوئری کریں۔
- ایک ہی رکن کی دوبارہ منظوری سے وزن نہیں بڑھتا۔ ہر رجسٹر شدہ شریک دستخط کنندہ اپنا کنفیگر کردہ وزن زیادہ سے زیادہ ایک بار شامل کرتا ہے۔
- تجویز واپس لینے کے لیے `ledger multisig cancel` کو اس کی آئی ڈی، ہیش اور ایک نئے نانس کے ساتھ چلائیں۔ منسوخی خود بھی ایک تجویز ہے اور اس کے لیے وہی کورم درکار ہے۔

## ماخذ اور متعلقہ دستاویزات {#source-and-related-docs}

- [پن شدہ کمٹ پر ملٹی سگ کے انٹیگریشن ٹیسٹس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [پن شدہ کمٹ پر ملٹی سگ کا ڈیٹا ماڈل](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [پن شدہ کمٹ پر CLI میں ملٹی سگ کی امپلیمنٹیشن](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [ٹرانزیکشنز](/ur/blockchain/transactions.md)
- [اجازتیں اور کردار](./permissions-and-roles.md)
