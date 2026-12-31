---
translation_locale: mn
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Жинтэй олон гарын үсэг {#weighted-multisig}

## Үр дүн {#outcome}

Хэд хэдэн хүн хамтран удирддаг данс үүсгэнэ үү. Дотоод сүлжээнд гурван гишүүнтэй, жинтэй олон гарын үсэгтэй данс бүртгэж, метадатагийн өөрчлөлт санал болгоод, кворумд хүрэх хангалттай жингээр зөвшөөрч, үр дүнг олон гарын үсэгтэй дансны төлөвөөс шалгана.

## Урьдчилсан шаардлага {#prerequisites}

- [Iroha-г эхлүүлэх](/mn/get-started/launch-iroha.md) хуудсаар үүсгэсэн, `./localnet/client.toml`-той дотоод сүлжээ, мөн `iroha` ба `kagami` программууд.
- `jq` ба `openssl`.

Гишүүн бүрд нэг клиент үүсгэнэ үү. Санал болгож эсвэл зөвшөөрч буй гишүүн бүр өөрийн гүйлгээний төлбөрийг төлдөг тул A ба C-г санхүүжүүлнэ үү. Шилжүүлэг мөн данс бүрийг бүртгэнэ:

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

## Алхмууд {#steps}

### 1. Жинтэй бодлого бүртгэх {#_1-register-a-weighted-policy}

Бодлого гишүүдийн нийтийн түлхүүр, тус бүрийн жин, кворумыг жагсаана. Гарын үсэг зурагч C-ийн жин 2; A ба B тус бүр 1 жинтэй. Иймээс 3 кворумд C дээр нэмээд A эсвэл B хэрэгтэй.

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

Дансны ID бодлогоос гардаг тул ижил түлхүүр, жин, кворум үргэлж ижил данс өгнө. Хянагчийн хувийн түлхүүр байхгүй: олон гарын үсгийн эрх зөвхөн зөвшөөрөгдсөн саналын төслөөс үүснэ. Дансгүй гишүүдэд данс үүсгэнэ. `--transaction-ttl` нь саналын төсөл зөвшөөрөл цуглуулж болох хугацааг хязгаарлана; анхдагч нь нэг цаг.

### 2. Нэг зааврыг илгээлгүйгээр бүтээх {#_2-build-one-instruction-without-submitting-it}

Глобал `--emit-instructions` сэлгүүр зааврын массивыг стандарт гаралтад хэвлэнэ. Гүйлгээ илгээдэггүй тул хураамж зарцуулахгүй. Утга [каноник JSON](/mn/blockchain/metadata.md#json-input-for-the-cli) байх ёстой тул команд түүний ард мөр шилжилт илгээдэггүй.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. Гарын үсэг зурагч A-аар санал болгох {#_3-propose-as-signer-a}

Санал болгогч өөрийн жинг автоматаар нэмнэ. Нонс энэ саналын төслийг таниулна: түүнийг хадгалж, дахин оролдох шаардлагатай бол ижил утгыг ашиглана уу.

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

Зөвшөөрөлт хоёр утгыг хоёуланг нь нэрлэнэ: `proposal_id` саналын төслийг сонгож, `instructions_hash` яг агуулгыг нь тогтооно. JSON баримтад эдгээр ордоггүй тул энд текст гаралт хэрэгтэй.

Зөвшөөрөхөөс өмнө хүлээгдэж буй саналын төслийг жагсааж, агуулгыг нь шалгана уу:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. Гарын үсэг зурагч C-ээр зөвшөөрөх {#_4-approve-as-signer-c}

A-ийн жин 1 дээр C-ийн жин 2-ыг нэмэхэд кворум 3-т хүрч, санал болгосон зааврыг олон гарын үсэгтэй дансны нэрээр гүйцэтгэнэ.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Rust-аас мөн үүнийг хийх {#_5-do-the-same-from-rust}

Энд `registrar`, `signer_a_client`, `signer_c_client` нь `iroha::blocking::Client` утгууд, `key_a`, `key_b`, `key_c` нь гишүүдийн `PublicKey` утгууд юм:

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

`nonce_bytes` нь тэг биш, санамсаргүй `[u8; 32]`. Бүртгэл бодлоготой таарахгүй дансны ID-аас татгалзана.

### 6. JavaScript-ээс мөн үүнийг хийх {#_6-do-the-same-from-javascript}

Энэ жишээ [JavaScript хичээлийн](/mn/guide/tutorials/javascript.md#connect) холболтыг ашиглана. `keysA`, `keysB`, `keysC` нь гурван гишүүний хос түлхүүрүүд, `registrarKeys` нь санхүүжүүлсэн дансны хос түлхүүр юм. Бодит аппликейшнд гишүүн бүр өөрийн төхөөрөмж дээр гарын үсэг зурна:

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

SDK-д зөвшөөрөлтийн бүтээгч одоогоор байхгүй тул жишээ энэ зааврыг шууд бичсэн.

### 7. Хаягийг Python-оор тооцоолох {#_7-calculate-the-address-in-python}

Python SDK олон гарын үсэгтэй дансны хаягийг түүний бодлогоос тооцоолно. Хаяг руу мөнгө илгээхээс өмнө түүгээр шалгана уу. SDK бодлого бүртгэх, санал болгох, зөвшөөрөх боломжгүй. Эдгээр алхамд дээрх CLI командуудыг программаасаа дуудна уу.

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

Үр дүн `$MULTISIG_ACCOUNT`-тай ижил байх ёстой. Тиймээс гишүүн бүр түлхүүр, жин, кворумыг мэдэж байх ёстой. Нэг л утга өөр байвал өөр данс гарна.

## Шалгах {#verify}

Үүссэн төлөвийг уншиж, саналын төсөл хүлээгдэж байгаа төлөвт биш болсныг батална уу:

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

Метадатагийн утга `"approved"` байх, саналын төсөл жагсаалтад байхгүй байх, шалгасан бодлого нь `3` босго, нийт `4` жин харуулах ёстой.

## Асуудал шийдвэрлэх {#troubleshooting}

- `not qualified to propose multisig` эсвэл `not qualified to approve multisig` нь клиентийн түлхүүр бодлогын гишүүн биш болохыг илтгэнэ.
- `custom instructions require an executor upgrade` нь таны програмын үүсгэсэн олон гарын үсэгтэй зааврыг зангилаа уншиж чадаагүй гэсэн үг байж болно. Шалтгааныг зангилааны логт харуулна, жишээлбэл `transaction_ttl_ms` дутуу байна.
- `multisig occurrence already reserved` нь ийм нонстой саналын төсөл бүртгэлд хүрснийг илтгэнэ. Шинэ нонстойг үүсгэхээс өмнө түүнийг хайна уу.
- Олон гарын үсэгтэй данс санал болгосон зааврыг гүйцэтгэх зөвшөөрөлгүй бол эцсийн зөвшөөрлөөс татгалзаж болно. Эрхийг зөвхөн гарын үсэг зурагч гишүүдэд биш, олон гарын үсэгтэй дансанд өөрт нь олгож, дараа нь үлдсэн гарын үсэг зурагчаар дахин оролдуулна уу.
- Хүлээгдэж буй саналын төсөл харагдахгүй байх нь кворум аль хэдийн бүрдсэн, TTL дууссан, эсвэл буруу данс сонгосныг илтгэж болно. Дахин санал болгохоос өмнө үүссэн төлөвийг лавлана уу.
- Давхар зөвшөөрөл жин нэмэхгүй. Бүртгэгдсэн гарын үсэг зурагч гишүүн бүр тохируулсан жингээ дээд тал нь нэг удаа нэмнэ.
- Саналын төслийг татан авахын тулд түүний ID, хэш болон шинэ нонстойгоор `ledger multisig cancel`-ийг ажиллуулна уу. Цуцлалт нь өөрөө саналын төсөл бөгөөд ижил кворум шаардана.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь олон гарын үсгийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Бэхэлсэн коммит дахь олон гарын үсгийн өгөгдлийн загвар](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Бэхэлсэн коммит дахь CLI-ийн олон гарын үсгийн хэрэгжүүлэлт](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Гүйлгээ](/mn/blockchain/transactions.md)
- [Зөвшөөрөл ба үүрэг](./permissions-and-roles.md)
