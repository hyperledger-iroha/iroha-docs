---
translation_locale: az
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Çəkili çoximzalı hesab {#weighted-multisig}

## Nəticə {#outcome}

Bir neçə şəxsin birlikdə idarə etdiyi hesab yaradın. Siz lokal şəbəkədə üç üzvlü çəkili çoximzalı hesabı qeydiyyatdan keçirəcək, metaməlumat dəyişikliyi təklif edəcək, kvoruma çatmaq üçün kifayət qədər çəki ilə ona razılıq verəcək və nəticəni çoximzalı hesabın vəziyyətində yoxlayacaqsınız.

## İlkin şərtlər {#prerequisites}

- [Iroha-nın işə salınması](/az/get-started/launch-iroha.md) səhifəsindəki yaradılmış lokal şəbəkə və onun `./localnet/client.toml` faylı, həmçinin `iroha` və `kagami` icra faylları.
- `jq` və `openssl`.

Hər üzv üçün bir müştəri yaradın. Təklif verən və ya razılıq verən hər üzv öz tranzaksiyasının haqqını ödəyir, ona görə də A və C üzvlərini maliyyələşdirin. Köçürmə hər hesabı həm də qeydiyyatdan keçirir:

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

## Addımlar {#steps}

### 1. Çəkili siyasəti qeydiyyatdan keçirin {#_1-register-a-weighted-policy}

Siyasət üzvlərin açıq açarlarını, hər biri üçün çəkini və kvorumu sadalayır. C imzalayanının çəkisi 2, A və B imzalayanlarının hər birinin çəkisi 1-dir. Buna görə 3 kvorumu üçün C ilə yanaşı A və ya B lazımdır.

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

Hesab ID-si siyasətdən törədilir, ona görə də eyni açarlar, çəkilər və kvorum həmişə eyni hesabı verir. Kontrollerin şəxsi açarı yoxdur: çoximzalı səlahiyyət yalnız razılıq verilmiş təkliflərdən gəlir. Hesabı olmayan üzvlər üçün hesab yaradılır. `--transaction-ttl` təklifin nə qədər müddət razılıq toplaya biləcəyini məhdudlaşdırır; standart dəyər bir saatdır.

### 2. Bir təlimatı göndərmədən qurun {#_2-build-one-instruction-without-submitting-it}

Qlobal `--emit-instructions` seçimi təlimatlar massivini standart çıxışa yazır. O, tranzaksiya göndərmir və buna görə komissiya xərcləmir. Dəyər [kanonik JSON](/az/blockchain/metadata.md#json-input-for-the-cli) olmalıdır, ona görə də əmr ondan sonra sətir keçidi göndərmir.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. İmzalayan A kimi təklif verin {#_3-propose-as-signer-a}

Təklifi verən avtomatik olaraq öz çəkisini əlavə edir. Nonce dəyəri bu təklifi müəyyən edir: onu saxlayın və yenidən cəhd etməli olsanız, eyni dəyərdən istifadə edin.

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

Razılıq hər iki dəyəri göstərir: `proposal_id` təklifi seçir, `instructions_hash` isə onun dəqiq məzmununu bağlayır. Burada mətn çıxışı lazımdır, çünki JSON qəbzində bu dəyərlər yoxdur.

Gözləyən təklifi siyahıda tapın və ona razılıq verməzdən əvvəl məzmununu yoxlayın:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. İmzalayan C kimi razılıq verin {#_4-approve-as-signer-c}

A-nın 1 çəkisi və C-nin 2 çəkisi birlikdə 3 kvorumuna çatır və təklif edilmiş təlimatı çoximzalı hesab kimi icra edir.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Eyni işi Rust ilə görün {#_5-do-the-same-from-rust}

Burada `registrar`, `signer_a_client` və `signer_c_client` dəyişənləri `iroha::blocking::Client` dəyərləri, `key_a`, `key_b` və `key_c` isə üzvlərin `PublicKey` dəyərləridir:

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

`nonce_bytes` sıfırdan fərqli təsadüfi `[u8; 32]` massividir. Qeydiyyat siyasətə uyğun gəlməyən hesab ID-sini rədd edir.

### 6. Eynisini JavaScript ilə edin {#_6-do-the-same-from-javascript}

Bu nümunə [JavaScript dərsliyindəki](/az/guide/tutorials/javascript.md#connect) bağlantıdan istifadə edir. `keysA`, `keysB` və `keysC` üç üzvün açar cütləridir, `registrarKeys` isə vəsaiti olan hesaba aiddir. Real tətbiqdə hər üzv öz cihazında imzalayır:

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

SDK-da razılıq təlimatını quran funksiya hələ yoxdur, ona görə nümunə bu təlimatı birbaşa yazır.

### 7. Ünvanı Python ilə hesablayın {#_7-calculate-the-address-in-python}

Python SDK çoximzalı hesabın ünvanını onun siyasətindən hesablayır. Ünvana pul göndərməzdən əvvəl onu yoxlamaq üçün bundan istifadə edin. SDK siyasəti qeydiyyatdan keçirə, təklif və ya razılıq verə bilmir. Bu addımlar üçün yuxarıdakı CLI əmrlərini öz proqramınızdan çağırın.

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

Nəticə `$MULTISIG_ACCOUNT` ilə eyni olmalıdır. Buna görə hər üzv açarları, çəkiləri və kvorumu bilməlidir. Bir fərqli dəyər başqa hesab verir.

## Yoxlama {#verify}

Yaranan vəziyyəti oxuyun və təklifin gözləmədə olmadığını təsdiqləyin:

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

Metaməlumat dəyəri `"approved"` olmalı, təklif siyahıda olmamalı, yoxlanan siyasət isə `3` həddini və `4` ümumi çəkisini göstərməlidir.

## Problemlərin həlli {#troubleshooting}

- `not qualified to propose multisig` və ya `not qualified to approve multisig` müştərinin açarının siyasətin üzvü olmadığını bildirir.
- `custom instructions require an executor upgrade` o demək ola bilər ki, qovşaq proqramınızın yaratdığı çoximzalı təlimatı oxuya bilməyib. Səbəb qovşağın jurnalında göstərilir, məsələn, `transaction_ttl_ms` çatışmır.
- `multisig occurrence already reserved` bu nonce dəyəri ilə təklifin reyestrə çatdığını bildirir. Yeni nonce dəyəri ilə başqasını yaratmazdan əvvəl onu axtarın.
- Çoximzalı hesabın təklif edilmiş təlimatları icra etməyə icazəsi olmadıqda son razılıq rədd edilə bilər. Səlahiyyəti yalnız ayrı-ayrı imzalayanlara deyil, çoximzalı hesaba verin, sonra qalan imzalayanlardan biri yenidən cəhd etsin.
- Gözləyən təklifin olmaması kvoruma artıq çatıldığını, TTL müddətinin bitdiyini və ya yanlış hesabın seçildiyini bildirə bilər. Yenidən təklif verməzdən əvvəl yaranan vəziyyəti sorğulayın.
- Təkrar razılıqlar çəki əlavə etmir. Qeydiyyatdan keçmiş hər imzalayan tərəf təyin edilmiş çəkisini ən çoxu bir dəfə verir.
- Təklifi geri götürmək üçün onun ID-si, heşi və yeni nonce dəyəri ilə `ledger multisig cancel` əmrini icra edin. Ləğvin özü də təklifdir və eyni kvorum tələb edir.

## Mənbə kodu və əlaqəli sənədlər {#source-and-related-docs}

- [Bərkidilmiş kommitdə çoximzalı hesabların inteqrasiya testləri](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Bərkidilmiş kommitdə çoximzalı hesabların məlumat modeli](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Bərkidilmiş kommitdə çoximzalı hesabların CLI reallaşdırması](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Tranzaksiyalar](/az/blockchain/transactions.md)
- [İcazələr və rollar](./permissions-and-roles.md)
