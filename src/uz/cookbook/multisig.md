---
translation_locale: uz
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Vaznli ko‘p imzoli hisob {#weighted-multisig}

## Natija {#outcome}

Bir nechta kishi birgalikda boshqaradigan hisob yarating. Siz mahalliy tarmoqda uch a’zoli vaznli ko‘p imzoli hisobni ro‘yxatdan o‘tkazasiz, metama’lumotni o‘zgartirishni taklif qilasiz, uni kvorumga yetarli vazn bilan tasdiqlaysiz va natijani ko‘p imzoli hisob holatida tekshirasiz.

## Dastlabki talablar {#prerequisites}

- [Iroha-ni ishga tushirish](/uz/get-started/launch-iroha.md) sahifasida yaratilgan, `./localnet/client.toml` fayli bor mahalliy tarmoq hamda `iroha` va `kagami` bajariladigan fayllari.
- `jq` va `openssl`.

Har bir a’zo uchun bittadan mijoz yarating. Taklif kiritadigan yoki tasdiqlaydigan har bir a’zo o‘z tranzaksiyasi uchun to‘laydi, shuning uchun A va C hisoblariga mablag‘ kiriting. O‘tkazma har bir hisobni ro‘yxatdan ham o‘tkazadi:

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

## Qadamlar {#steps}

### 1. Vaznli siyosatni ro‘yxatdan o‘tkazish {#_1-register-a-weighted-policy}

Siyosatda a’zolarning ochiq kalitlari, har birining vazni va kvorum sanab o‘tiladi. C imzolovchisining vazni 2, A va B imzolovchilarining vazni esa 1 dan. Shunday qilib, 3 ga teng kvorum uchun C va unga qo‘shimcha ravishda A yoki B kerak.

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

Hisob identifikatori siyosatdan hosil qilinadi, shuning uchun bir xil kalitlar, vaznlar va kvorum har doim bir xil hisobni beradi. Kontrollerning maxfiy kaliti yo‘q: ko‘p imzoli hisob vakolati faqat tasdiqlangan takliflardan kelib chiqadi. Hisobi yo‘q a’zolarga hisob yaratiladi. `--transaction-ttl` taklif qancha vaqt tasdiq to‘plashi mumkinligini cheklaydi; standart qiymat bir soat.

### 2. Bitta ko‘rsatmani yubormasdan tuzish {#_2-build-one-instruction-without-submitting-it}

Umumiy `--emit-instructions` parametri ko‘rsatmalar massivini standart chiqishga chiqaradi. U tranzaksiya yubormaydi, shu bois komissiya sarflamaydi. Qiymat [kanonik JSON](/uz/blockchain/metadata.md#json-input-for-the-cli) bo‘lishi shart, shuning uchun buyruq undan keyin satr uzilishini yubormaydi.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. A imzolovchi sifatida taklif qilish {#_3-propose-as-signer-a}

Taklif etuvchining o‘z vazni avtomatik ravishda qo‘shiladi. Nonce qiymati shu taklifni aniqlaydi: uni saqlang va qayta urinishga to‘g‘ri kelsa, xuddi shu qiymatdan foydalaning.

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

Tasdiqda ikkala qiymat ham ko‘rsatiladi: `proposal_id` taklifni tanlaydi, `instructions_hash` esa uning aniq mazmuniga bog‘lanadi. Bu yerda matnli chiqish kerak, chunki JSON kvitansiyasida bu qiymatlar yo‘q.

Kutilayotgan taklifni ro‘yxatdan toping va tasdiqlashdan oldin mazmunini tekshiring:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. C imzolovchi sifatida tasdiqlash {#_4-approve-as-signer-c}

A ishtirokchisining 1 vazni va C ishtirokchisining 2 vazni birgalikda 3 ga teng kvorumni hosil qiladi va taklif qilingan ko‘rsatma ko‘p imzoli hisob nomidan bajariladi.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Xuddi shuni Rust tilida bajarish {#_5-do-the-same-from-rust}

Bu yerda `registrar`, `signer_a_client` va `signer_c_client` — `iroha::blocking::Client` qiymatlari, `key_a`, `key_b` va `key_c` esa a’zolarning `PublicKey` qiymatlari:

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

`nonce_bytes` — noldan farqli tasodifiy `[u8; 32]`. Ro‘yxatdan o‘tkazish siyosatga mos kelmaydigan hisob identifikatorini rad etadi.

### 6. Xuddi shuni JavaScript bilan bajarish {#_6-do-the-same-from-javascript}

Bu misol [JavaScript o‘quv qo‘llanmasidagi](/uz/guide/tutorials/javascript.md#connect) ulanishdan foydalanadi. `keysA`, `keysB` va `keysC` — uchta a’zoning kalit juftliklari, `registrarKeys` esa mablag‘i bor hisobga tegishli. Haqiqiy ilovada har bir a’zo o‘z qurilmasida imzolaydi:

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

SDK-da tasdiqlash ko‘rsatmasini tuzadigan funksiya hali yo‘q, shuning uchun misol bu ko‘rsatmani bevosita yozadi.

### 7. Manzilni Python bilan hisoblash {#_7-calculate-the-address-in-python}

Python SDK ko‘p imzoli hisob manzilini uning siyosatidan hisoblaydi. Manzilga pul yuborishdan oldin uni tekshirish uchun bundan foydalaning. SDK siyosatni ro‘yxatdan o‘tkaza, taklif kirita yoki tasdiqlay olmaydi. Bu qadamlar uchun yuqoridagi CLI buyruqlarini o‘z dasturingizdan chaqiring.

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

Natija `$MULTISIG_ACCOUNT` bilan bir xil bo‘lishi shart. Shuning uchun har bir a’zo kalitlarni, vaznlarni va kvorumni bilishi kerak. Bitta qiymat farq qilsa, boshqa hisob hosil bo‘ladi.

## Tekshirish {#verify}

Natijadagi holatni o‘qing va taklif endi kutilayotganlar orasida emasligini tasdiqlang:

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

Metama’lumot qiymati `"approved"` bo‘lishi, taklif ro‘yxatda bo‘lmasligi, ko‘rib chiqilgan siyosatda esa chegara qiymati `3` va umumiy vazn `4` ko‘rsatilishi shart.

## Muammolarni bartaraf etish {#troubleshooting}

- `not qualified to propose multisig` yoki `not qualified to approve multisig` mijoz kaliti siyosat a’zosi emasligini bildiradi.
- `custom instructions require an executor upgrade` tugun dasturingiz yaratgan ko‘p imzoli ko‘rsatmani o‘qiy olmaganini bildirishi mumkin. Sababi tugun jurnalida ko‘rsatiladi, masalan, `transaction_ttl_ms` yo‘q.
- `multisig occurrence already reserved` shu nonce qiymatli taklif reyestrga yetib borganini bildiradi. Yangi nonce bilan boshqa taklif yaratishdan oldin uni qidiring.
- Ko‘p imzoli hisobda taklif qilingan ko‘rsatmalarni bajarish ruxsati bo‘lmasa, oxirgi tasdiq rad etilishi mumkin. Vakolatni faqat alohida imzolovchilarga emas, ko‘p imzoli hisobning o‘ziga bering, keyin hali tasdiqlamagan imzolovchi qayta urinsin.
- Kutilayotgan taklifning yo‘qligi kvorum allaqachon to‘planganini, TTL muddati tugaganini yoki noto‘g‘ri hisob tanlanganini bildirishi mumkin. Qayta taklif kiritishdan oldin natijadagi holatni so‘rang.
- Takroriy tasdiqlar vazn qo‘shmaydi. Ro‘yxatdan o‘tgan har bir imzolovchi ishtirokchi o‘zining sozlangan vaznini ko‘pi bilan bir marta qo‘shadi.
- Taklifni qaytarib olish uchun uning identifikatori va xeshi hamda yangi nonce bilan `ledger multisig cancel` buyrug‘ini bajaring. Bekor qilishning o‘zi ham taklif bo‘lib, xuddi shu kvorumni talab qiladi.

## Manba va tegishli hujjatlar {#source-and-related-docs}

- [Qat’iy belgilangan kommitdagi ko‘p imzoli hisob integratsiya testlari](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Qat’iy belgilangan kommitdagi ko‘p imzoli hisob ma’lumotlar modeli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Qat’iy belgilangan kommitdagi ko‘p imzoli hisobning CLI implementatsiyasi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Tranzaksiyalar](/uz/blockchain/transactions.md)
- [Ruxsatlar va rollar](./permissions-and-roles.md)
