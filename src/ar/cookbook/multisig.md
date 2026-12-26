---
translation_locale: ar
translation_source: /cookbook/multisig.md
translation_source_hash: 88e1f06fa87829f4625a7b783f0300aafe42b918f007436d027faa6a884ba96a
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
- يعني `multisig occurrence already reserved` أن مقترحًا بقيمة nonce هذه وصل إلى دفتر الأستاذ. ابحث عنه قبل أن تنشئ مقترحًا آخر بقيمة nonce جديدة.
- قد تُرفض الموافقة الأخيرة عندما لا يملك الحساب متعدد التوقيعات إذن تنفيذ التعليمات المقترحة. امنح الصلاحية للحساب متعدد التوقيعات، لا لموقّعيه الأفراد فقط، ثم دع أحد الموقّعين المتبقين يعيد المحاولة.
- قد يعني غياب المقترح المعلّق أن النصاب اكتمل بالفعل، أو أن مدة TTL انتهت، أو أن الحساب المحدد خاطئ. استعلم عن الحالة الناتجة قبل أن تقترح مرة أخرى.
- لا تضيف الموافقات المكررة وزنًا. ويسهم كل موقّع مشارك مسجّل بوزنه المضبوط مرة واحدة على الأكثر.
- لسحب مقترح، شغّل `ledger multisig cancel` مع معرّفه وقيمة تجزئته وقيمة nonce جديدة. والإلغاء نفسه مقترح ويحتاج إلى النصاب نفسه.

## المصدر والمستندات ذات الصلة {#source-and-related-docs}

- [اختبارات تكامل التوقيع المتعدد عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [نموذج بيانات التوقيع المتعدد عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [تنفيذ التوقيع المتعدد في CLI عند إيداع Git المثبّت](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [المعاملات](/ar/blockchain/transactions.md)
- [الأذونات والأدوار](./permissions-and-roles.md)
