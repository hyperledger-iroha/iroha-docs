---
translation_locale: ar
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# التوقيع المتعدد الموزون {#weighted-multisig}

## النتيجة {#outcome}

أنشئ حسابًا يتحكم فيه عدة أشخاص معًا. ستسجّل على شبكة محلية حسابًا متعدد التوقيعات بأوزان من ثلاثة أعضاء، وتقترح تغييرًا في البيانات الوصفية، وتوافق عليه بوزن يكفي لبلوغ النصاب، وتتحقق من النتيجة في حالة الحساب متعدد التوقيعات.

## المتطلبات المسبقة {#prerequisites}

- شبكة محلية مولّدة من [تشغيل Iroha](/ar/get-started/launch-iroha.md)، مع `./localnet/client.toml` والملفين التنفيذيين `iroha` و`kagami`.
- `jq` و`openssl`.

أنشئ عميلًا لكل عضو. ويدفع كل عضو يقترح أو يوافق رسوم معاملته، لذا موّل A وC. وتسجّل عملية النقل أيضًا كل حساب:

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

## الخطوات {#steps}

### 1. تسجيل سياسة موزونة {#_1-register-a-weighted-policy}

تسرد السياسة المفاتيح العامة للأعضاء ووزن كل منها والنصاب. وزن الموقّع C هو 2، ووزن كل من A وB هو 1. لذا يتطلب نصاب قدره 3 توقيع C مع A أو B.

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

يُشتق معرّف الحساب من السياسة، لذا تعطي المفاتيح والأوزان والنصاب نفسها الحساب نفسه دائمًا. ولا يوجد مفتاح خاص للمتحكّم: فصلاحية الحساب متعدد التوقيعات لا تأتي إلا من المقترحات الموافَق عليها. ويُنشأ حساب للأعضاء الذين ليس لهم حساب. ويحدّ `--transaction-ttl` من المدة التي يستطيع المقترح خلالها جمع الموافقات؛ والقيمة الافتراضية ساعة واحدة.

### 2. بناء تعليمة واحدة من دون إرسالها {#_2-build-one-instruction-without-submitting-it}

يطبع الخيار العام `--emit-instructions` مصفوفة تعليمات إلى الخرج القياسي. وهو لا يرسل معاملة، ولذلك لا ينفق رسومًا. ويجب أن تكون القيمة بصيغة [JSON المعيارية](/ar/blockchain/metadata.md#json-input-for-the-cli)، لذا لا يرسل الأمر فاصل أسطر بعدها.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. الاقتراح بصفة الموقّع A {#_3-propose-as-signer-a}

يسهم مقدّم المقترح بوزنه تلقائيًا. وتحدد قيمة nonce هذا المقترح: احتفظ بها، واستخدم القيمة نفسها إذا اضطررت إلى إعادة المحاولة.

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

تذكر الموافقة القيمتين كلتيهما: يحدد `proposal_id` المقترح، ويلتزم `instructions_hash` تشفيريًا بمحتواه الدقيق. ويلزم هنا الإخراج النصي لأن إيصال JSON لا يتضمنهما.

اعرض المقترح المعلّق وتحقق من محتواه قبل أن توافق عليه:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. الموافقة بصفة الموقّع C {#_4-approve-as-signer-c}

يبلغ وزن A وهو 1 مع وزن C وهو 2 النصاب 3، فتُنفَّذ التعليمة المقترحة بصفة الحساب متعدد التوقيعات.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. تنفيذ الأمر نفسه من Rust {#_5-do-the-same-from-rust}

هنا `registrar` و`signer_a_client` و`signer_c_client` قيم من النوع `iroha::blocking::Client`، و`key_a` و`key_b` و`key_c` هي قيم `PublicKey` للأعضاء:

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

`nonce_bytes` قيمة `[u8; 32]` عشوائية غير صفرية. ويرفض التسجيل معرّف حساب لا يطابق السياسة.

### 6. تنفيذ الأمر نفسه من JavaScript {#_6-do-the-same-from-javascript}

يستخدم هذا المثال الاتصال الوارد في [درس JavaScript التعليمي](/ar/guide/tutorials/javascript.md#connect). و`keysA` و`keysB` و`keysC` هي أزواج مفاتيح الأعضاء الثلاثة، ويخص `registrarKeys` حسابًا مموّلًا. وفي تطبيق حقيقي، يوقّع كل عضو على جهازه الخاص:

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

لا توفّر حزمة SDK بعدُ أداة بناء للموافقة، ولذلك يكتب المثال هذه التعليمة مباشرةً.

### 7. حساب العنوان في Python {#_7-calculate-the-address-in-python}

تحسب حزمة Python SDK عنوان الحساب متعدد التوقيعات من سياسته. استخدمها للتحقق من عنوان قبل أن ترسل إليه أموالًا. ولا تستطيع حزمة SDK تسجيل سياسة ولا تقديم مقترح ولا الموافقة عليه. ولهذه الخطوات، استدعِ أوامر CLI المذكورة أعلاه من برنامجك.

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

يجب أن تكون النتيجة مطابقة لـ `$MULTISIG_ACCOUNT`. ولذلك يجب أن يعرف كل عضو المفاتيح والأوزان والنصاب. فقيمة واحدة مختلفة تعطي حسابًا مختلفًا.

## التحقق {#verify}

اقرأ الحالة الناتجة وتأكد من أن المقترح لم يعد معلّقًا:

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

يجب أن تكون قيمة البيانات الوصفية `"approved"`، وأن يغيب المقترح عن القائمة، وأن تُظهر السياسة المفحوصة العتبة `3` والوزن الإجمالي `4`.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- يعني `not qualified to propose multisig` أو `not qualified to approve multisig` أن مفتاح العميل ليس عضوًا في السياسة.
- قد يعني `custom instructions require an executor upgrade` أن العقدة لم تستطع قراءة تعليمة متعددة التوقيعات أنشأها برنامجك. ويعرض سجل العقدة السبب، مثل غياب `transaction_ttl_ms`.
- يعني `multisig occurrence already reserved` أن مقترحًا بقيمة nonce هذه وصل إلى دفتر الأستاذ. ابحث عنه قبل أن تنشئ مقترحًا آخر بقيمة nonce جديدة.
- قد تُرفض الموافقة الأخيرة عندما لا يملك الحساب متعدد التوقيعات إذن تنفيذ التعليمات المقترحة. امنح الصلاحية للحساب متعدد التوقيعات، لا لموقّعيه الأفراد فقط، ثم دع أحد الموقّعين المتبقين يعيد المحاولة.
- قد يعني غياب المقترح المعلّق أن النصاب اكتمل بالفعل، أو أن مدة TTL انتهت، أو أن الحساب المحدد خاطئ. استعلم عن الحالة الناتجة قبل أن تقترح مرة أخرى.
- لا تضيف الموافقات المكررة وزنًا. ويسهم كل موقّع مشارك مسجّل بوزنه المضبوط مرة واحدة على الأكثر.
- لسحب مقترح، شغّل `ledger multisig cancel` مع معرّفه وقيمة تجزئته وقيمة nonce جديدة. والإلغاء نفسه مقترح ويحتاج إلى النصاب نفسه.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [اختبارات تكامل التوقيع المتعدد عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [نموذج بيانات التوقيع المتعدد عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [تنفيذ التوقيع المتعدد في CLI عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [المعاملات](/ar/blockchain/transactions.md)
- [الأذونات والأدوار](./permissions-and-roles.md)
