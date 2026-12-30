---
translation_locale: he
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6+claude-opus-5-5
---

# ריבוי חתימות משוקלל {#weighted-multisig}

## תוצאה {#outcome}

צרו חשבון שכמה אנשים שולטים בו יחד. תרשמו ברשת מקומית חשבון מרובה חתימות משוקלל עם שלושה חברים, תציעו שינוי במטא-נתונים, תאשרו אותו במשקל שמספיק לקוורום ותאמתו את התוצאה במצב של החשבון מרובה החתימות.

## דרישות מוקדמות {#prerequisites}

- רשת מקומית שנוצרה לפי [הפעלת Iroha](/he/get-started/launch-iroha.md), עם `./localnet/client.toml`, והקבצים הבינאריים `iroha` ו-`kagami`.
- `jq` ו-`openssl`.

צרו לקוח אחד לכל חבר. כל חבר שמציע או מאשר משלם על העסקה שלו, ולכן הפקידו כספים בחשבונות של A ושל C. ההעברה גם רושמת כל חשבון:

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

## שלבים {#steps}

### 1. רישום מדיניות משוקללת {#_1-register-a-weighted-policy}

מדיניות מונה את המפתחות הציבוריים של החברים, משקל לכל אחד וקוורום. לחותם C יש משקל 2; ל-A ול-B יש משקל 1 כל אחד. לכן קוורום של 3 דורש את C ועוד את A או את B.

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

מזהה החשבון נגזר מן המדיניות, ולכן אותם מפתחות, משקלים וקוורום נותנים תמיד אותו חשבון. אין מפתח פרטי של בקר: הסמכות של חשבון מרובה חתימות באה רק מהצעות שאושרו. חברים שאין להם חשבון מקבלים אחד. `--transaction-ttl` מגביל כמה זמן הצעה יכולה לאסוף אישורים; ברירת המחדל היא שעה אחת.

### 2. בניית הוראה אחת בלי לשלוח אותה {#_2-build-one-instruction-without-submitting-it}

המתג הגלובלי `--emit-instructions` מדפיס מערך הוראות לפלט הסטנדרטי. הוא אינו שולח עסקה ולכן אינו מוציא עמלה. הערך חייב להיות [JSON קנוני](/he/blockchain/metadata.md#json-input-for-the-cli), ולכן הפקודה אינה שולחת אחריו מעבר שורה.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. הצעה בתור החותם A {#_3-propose-as-signer-a}

המציע תורם אוטומטית את המשקל שלו. הערך החד-פעמי מזהה את ההצעה הזאת: שמרו אותו, והשתמשו באותו ערך אם אתם צריכים לנסות שוב.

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

אישור נוקב בשני הערכים: `proposal_id` בוחר את ההצעה, ו-`instructions_hash` מתחייב לתוכן המדויק שלה. כאן נחוץ פלט הטקסט, מפני שקבלת ה-JSON אינה כוללת אותם.

הציגו את ההצעה הממתינה ובדקו את התוכן שלה לפני שאתם מאשרים אותה:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. אישור בתור החותם C {#_4-approve-as-signer-c}

המשקל 1 של A יחד עם המשקל 2 של C מגיעים לקוורום 3 ומפעילים את ההוראה המוצעת בשם החשבון מרובה החתימות.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. ביצוע אותן פעולות מ-Rust {#_5-do-the-same-from-rust}

כאן `registrar`, `signer_a_client` ו-`signer_c_client` הם ערכי `iroha::blocking::Client`, ו-`key_a`, `key_b` ו-`key_c` הם ערכי `PublicKey` של החברים:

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

`nonce_bytes` הוא `[u8; 32]` אקראי ושונה מאפס. הרישום דוחה מזהה חשבון שאינו תואם למדיניות.

### 6. ביצוע אותן פעולות מ-JavaScript {#_6-do-the-same-from-javascript}

הדוגמה הזאת משתמשת בחיבור מתוך [מדריך JavaScript](/he/guide/tutorials/javascript.md#connect). `keysA`, `keysB` ו-`keysC` הם זוגות המפתחות של שלושת החברים, ו-`registrarKeys` שייך לחשבון שיש בו יתרה. ביישום אמיתי כל חבר חותם במכשיר שלו:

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

ב-SDK אין עדיין פונקציית בנייה לאישור, ולכן הדוגמה כותבת את ההוראה הזאת ישירות.

### 7. חישוב הכתובת ב-Python {#_7-calculate-the-address-in-python}

ה-SDK של Python מחשב את הכתובת של חשבון מרובה חתימות מתוך המדיניות שלו. השתמשו בו כדי לבדוק כתובת לפני שאתם שולחים אליה כסף. ה-SDK אינו יכול לרשום מדיניות, להציע או לאשר. לשלבים האלה, קראו מהתוכנית שלכם לפקודות ה-CLI שלמעלה.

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

התוצאה חייבת להיות זהה ל-`$MULTISIG_ACCOUNT`. לכן כל חבר חייב לדעת את המפתחות, את המשקלים ואת הקוורום. די בערך אחד שונה כדי לקבל חשבון אחר.

## אימות {#verify}

קראו את המצב שנוצר וודאו שההצעה אינה ממתינה:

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

ערך המטא-נתונים חייב להיות `"approved"`, ההצעה חייבת להיעדר מן הרשימה, והמדיניות שנבדקה חייבת להראות סף `3` ומשקל כולל `4`.

## פתרון בעיות {#troubleshooting}

- `not qualified to propose multisig` או `not qualified to approve multisig` פירושם שהמפתח של הלקוח אינו חבר במדיניות.
- `custom instructions require an executor upgrade` יכולה להעיד שהצומת לא הצליח לקרוא הוראה מרובת חתימות שהתוכנית שלכם יצרה. היומן של הצומת מציג את הסיבה, למשל `transaction_ttl_ms` חסר.
- `multisig occurrence already reserved` פירושו שהצעה עם הערך החד-פעמי הזה הגיעה לספר החשבונות. חפשו אותה לפני שאתם יוצרים הצעה נוספת עם ערך חד-פעמי חדש.
- אישור אחרון עלול להידחות כשלחשבון מרובה החתימות אין הרשאה להפעיל את ההוראות המוצעות. העניקו את הסמכות לחשבון מרובה החתימות עצמו, ולא רק לחותמים היחידים שלו, ואז תנו לחותם שעוד לא אישר לנסות שוב.
- אם ההצעה הממתינה חסרה, ייתכן שהקוורום כבר הושג, שה-TTL פג או שנבחר חשבון שגוי. הריצו שאילתה על המצב שנוצר לפני שאתם מציעים שוב.
- אישורים כפולים אינם מוסיפים משקל. כל חותם רשום תורם את המשקל שהוגדר לו פעם אחת לכל היותר.
- כדי למשוך הצעה בחזרה, הריצו `ledger multisig cancel` עם המזהה והגיבוב שלה ועם ערך חד-פעמי חדש. הביטול הוא עצמו הצעה וזקוק לאותו קוורום.

## קוד המקור ומסמכים קשורים {#source-and-related-docs}

- [בדיקות אינטגרציה של ריבוי חתימות בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [מודל הנתונים של ריבוי חתימות בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [מימוש ריבוי חתימות ב-CLI בקומיט הקבוע](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [עסקאות](/he/blockchain/transactions.md)
- [הרשאות ותפקידים](./permissions-and-roles.md)
