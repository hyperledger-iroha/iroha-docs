---
translation_locale: kk
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Салмақты көп қолтаңба {#weighted-multisig}

## Нәтиже {#outcome}

Бірнеше адам бірге басқаратын аккаунт жасаңыз. Жергілікті желіде үш мүшелі, салмақты көп қолтаңбалы аккаунтты тіркейсіз, метадеректі өзгертуді ұсынасыз, оны кворумға жететін салмақпен мақұлдайсыз және нәтижені көп қолтаңбалы аккаунттың күйінен тексересіз.

## Алғышарттар {#prerequisites}

- [Iroha желісін іске қосу](/kk/get-started/launch-iroha.md) бетінен алынған, `./localnet/client.toml` файлы бар жасалған жергілікті желі, сондай-ақ `iroha` және `kagami` екілік файлдары.
- `jq` және `openssl`.

Әр мүшеге бір клиент жасаңыз. Ұсыныс жасайтын немесе мақұлдайтын әр мүше өз транзакциясының ақысын төлейді, сондықтан A мен C аккаунттарын қаржыландырыңыз. Аударым сонымен бірге әр аккаунтты тіркейді:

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

## Қадамдар {#steps}

### 1. Салмақты саясатты тіркеу {#_1-register-a-weighted-policy}

Саясат мүшелердің ашық кілттерін, олардың әрқайсысының салмағын және кворумды тізіп береді. C қол қоюшысының салмағы — 2; A мен B салмағы — 1-ден. Сондықтан 3 кворумына C және оған қоса A немесе B қажет.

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

Аккаунт ID-і саясаттан алынады, сондықтан бірдей кілттер, салмақтар және кворум әрқашан бірдей аккаунт береді. Басқарушы жеке кілт жоқ: көп қолтаңбалы өкілеттік тек мақұлданған ұсыныстардан туындайды. Аккаунты жоқ мүшелерге аккаунт жасалады. `--transaction-ttl` ұсыныстың қанша уақыт мақұлдау жинай алатынын шектейді; әдепкі мәні — бір сағат.

### 2. Бір нұсқауды жібермей құрастыру {#_2-build-one-instruction-without-submitting-it}

Жаһандық `--emit-instructions` опциясы нұсқаулар массивін стандартты шығысқа шығарады. Ол транзакция жібермейді, сондықтан комиссия жұмсамайды. Мән [канондық JSON](/kk/blockchain/metadata.md#json-input-for-the-cli) болуы тиіс, сондықтан пәрмен оның соңына жол ауысуын қоспайды.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. A қол қоюшысы ретінде ұсыныс жасау {#_3-propose-as-signer-a}

Ұсыныс жасаушының өз салмағы автоматты түрде қосылады. Нонс осы ұсынысты сәйкестендіреді: оны сақтап қойыңыз және қайталап көру қажет болса, дәл сол мәнді пайдаланыңыз.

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

Мақұлдауда екі мән де аталады: `proposal_id` ұсынысты таңдайды, ал `instructions_hash` оның нақты мазмұнына криптографиялық түрде байланады. Мұнда мәтіндік шығыс қажет, себебі JSON түбіртегінде бұл мәндер жоқ.

Мақұлдамас бұрын күтіп тұрған ұсынысты тізімнен тауып, мазмұнын тексеріңіз:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. C қол қоюшысы ретінде мақұлдау {#_4-approve-as-signer-c}

A мүшесінің 1 салмағы C мүшесінің 2 салмағына қосылып, 3 кворумына жетеді және ұсынылған нұсқауды көп қолтаңбалы аккаунт атынан орындайды.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Мұны Rust тілінен орындау {#_5-do-the-same-from-rust}

Мұнда `registrar`, `signer_a_client` және `signer_c_client` — `iroha::blocking::Client` мәндері, ал `key_a`, `key_b` және `key_c` — мүшелердің `PublicKey` мәндері:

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

`nonce_bytes` — нөл емес кездейсоқ `[u8; 32]`. Тіркеу саясатқа сәйкес келмейтін аккаунт ID-ін қабылдамайды.

### 6. Мұны JavaScript тілінен орындау {#_6-do-the-same-from-javascript}

Бұл мысал [JavaScript нұсқаулығындағы](/kk/guide/tutorials/javascript.md#connect) қосылымды пайдаланады. `keysA`, `keysB` және `keysC` — үш мүшенің кілт жұптары, ал `registrarKeys` қаражаты бар аккаунтқа тиесілі. Нағыз қолданбада әр мүше өз құрылғысында қол қояды:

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

SDK құралында мақұлдауға арналған құрастырғыш әзірге жоқ, сондықтан мысалда бұл нұсқау тікелей жазылған.

### 7. Мекенжайды Python тілінде есептеу {#_7-calculate-the-address-in-python}

Python SDK көп қолтаңбалы аккаунттың мекенжайын оның саясатынан есептейді. Мекенжайға ақша жібермес бұрын оны осылай тексеріңіз. Бұл SDK саясатты тіркей алмайды, ұсыныс жасай алмайды және мақұлдай алмайды. Бұл қадамдар үшін жоғарыдағы CLI пәрмендерін өз бағдарламаңыздан шақырыңыз.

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

Нәтиже `$MULTISIG_ACCOUNT` мәнімен бірдей болуы тиіс. Сондықтан әр мүше кілттерді, салмақтарды және кворумды білуі керек. Бір мән ғана өзгеше болса да, басқа аккаунт шығады.

## Тексеру {#verify}

Нәтижедегі күйді оқып, ұсыныстың енді күтіп тұрмағанын растаңыз:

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

Метадерек мәні `"approved"` болуы, ұсыныс тізімде болмауы, ал қаралған саясат `3` шекті мәнін және `4` жалпы салмағын көрсетуі тиіс.

## Ақауларды жою {#troubleshooting}

- `not qualified to propose multisig` немесе `not qualified to approve multisig` клиент кілтінің саясат мүшесі емес екенін білдіреді.
- `custom instructions require an executor upgrade` түйін сіздің бағдарламаңыз құрған көп қолтаңбалы нұсқауды оқи алмағанын білдіруі мүмкін. Себебі түйіннің журналында көрсетіледі, мысалы, `transaction_ttl_ms` жоқ.
- `multisig occurrence already reserved` осы нонсы бар ұсыныстың тізілімге жеткенін білдіреді. Жаңа нонспен басқасын жасамас бұрын сол ұсынысты іздеп көріңіз.
- Көп қолтаңбалы аккаунттың ұсынылған нұсқауларды орындауға рұқсаты болмаса, соңғы мақұлдау қабылданбауы мүмкін. Өкілеттікті оның жеке қол қоюшыларына ғана емес, көп қолтаңбалы аккаунттың өзіне беріңіз, содан кейін қалған қол қоюшы қайталап көрсін.
- Күтіп тұрған ұсыныстың болмауы кворумға қол жеткізілгенін, TTL мерзімі өткенін немесе қате аккаунт таңдалғанын білдіруі мүмкін. Қайта ұсынбас бұрын нәтижедегі күйді сұраңыз.
- Қайталанған мақұлдаулар салмақ қоспайды. Тіркелген әрбір қол қоюшы мүше өзіне белгіленген салмақты ең көбі бір рет қосады.
- Ұсынысты кері қайтару үшін `ledger multisig cancel` пәрменін оның ID-імен, хэшімен және жаңа нонспен орындаңыз. Күшін жоюдың өзі де ұсыныс болып саналады және оған дәл сондай кворум қажет.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі көп қолтаңбаның интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Бекітілген коммиттегі көп қолтаңбаның деректер моделі](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Бекітілген коммиттегі CLI көп қолтаңба іске асырылымы](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Транзакциялар](/kk/blockchain/transactions.md)
- [Рұқсаттар мен рөлдер](./permissions-and-roles.md)
