---
translation_locale: hy
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# Կշռված բազմաստորագրային հաշիվ {#weighted-multisig}

## Արդյունք {#outcome}

Ստեղծեք հաշիվ, որը մի քանի մարդ կառավարում են միասին։ Տեղային ցանցում կգրանցեք կշիռներով բազմաստորագրային հաշիվ երեք անդամով, կառաջարկեք մետատվյալների փոփոխություն, կհաստատեք այն քվորումի համար բավարար կշռով և արդյունքը կստուգեք բազմաստորագրային հաշվի վիճակում։

## Նախապայմաններ {#prerequisites}

- Գեներացված տեղային ցանց [Iroha-ի գործարկում](/hy/get-started/launch-iroha.md) էջից՝ `./localnet/client.toml`-ով, ինչպես նաև `iroha` և `kagami` երկուական ֆայլերը։
- `jq` և `openssl`։

Յուրաքանչյուր անդամի համար ստեղծեք մեկ կլիենտ։ Առաջարկող կամ հաստատող յուրաքանչյուր անդամ վճարում է իր գործարքի համար, ուստի համալրեք A-ի և C-ի հաշիվները։ Փոխանցումը նաև գրանցում է յուրաքանչյուր հաշիվը՝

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

## Քայլեր {#steps}

### 1. Կշռված քաղաքականության գրանցում {#_1-register-a-weighted-policy}

Քաղաքականության մեջ նշված են անդամների հանրային բանալիները, յուրաքանչյուրի կշիռը և քվորումը։ C ստորագրողի կշիռը 2 է, իսկ A-ինը և B-ինը՝ 1-ական։ Հետևաբար 3 քվորումի համար անհրաժեշտ է C-ն և A-ից կամ B-ից որևէ մեկը։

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

Հաշվի ID-ն ստացվում է քաղաքականությունից, ուստի նույն բանալիները, կշիռները և քվորումը միշտ տալիս են նույն հաշիվը։ Հաշիվը կառավարող գաղտնի բանալի չկա. բազմաստորագրային լիազորությունը գալիս է միայն հաստատված առաջարկներից։ Հաշիվ չունեցող անդամների համար հաշիվ է ստեղծվում։ `--transaction-ttl`-ը սահմանափակում է, թե որքան ժամանակ կարող է առաջարկը հաստատումներ հավաքել. լռելյայն արժեքը մեկ ժամ է։

### 2. Մեկ հրահանգի կառուցում՝ առանց այն ուղարկելու {#_2-build-one-instruction-without-submitting-it}

Գլոբալ `--emit-instructions` ընտրանքը հրահանգների զանգվածը տպում է ստանդարտ ելքում։ Այն գործարք չի ուղարկում և, հետևաբար, միջնորդավճար չի ծախսում։ Արժեքը պետք է լինի [կանոնիկ JSON](/hy/blockchain/metadata.md#json-input-for-the-cli), ուստի հրամանը դրանից հետո տողադարձ չի ուղարկում։

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. Առաջարկում A ստորագրողի անունից {#_3-propose-as-signer-a}

Առաջարկողի կշիռն ավելանում է ինքնաբերաբար։ Նոնսը նույնականացնում է այս առաջարկը. պահպանեք այն և կրկնափորձի դեպքում օգտագործեք նույն արժեքը։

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

Հաստատման մեջ նշվում են երկու արժեքներն էլ. `proposal_id`-ն ընտրում է առաջարկը, իսկ `instructions_hash`-ը կրիպտոգրաֆիկ կապ է ստեղծում դրա ճշգրիտ պարունակության հետ։ Այստեղ անհրաժեշտ է տեքստային ելքը, քանի որ JSON անդորրագիրը դրանք չի ներառում։

Հաստատելուց առաջ ցուցակագրեք սպասող առաջարկը և ստուգեք դրա պարունակությունը՝

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. Հաստատում C ստորագրողի անունից {#_4-approve-as-signer-c}

A-ի 1 կշիռը և C-ի 2 կշիռը միասին հասնում են 3 քվորումին, և առաջարկված հրահանգը կատարվում է բազմաստորագրային հաշվի անունից։

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Նույնը Rust-ով {#_5-do-the-same-from-rust}

Այստեղ `registrar`-ը, `signer_a_client`-ը և `signer_c_client`-ը `iroha::blocking::Client` արժեքներ են, իսկ `key_a`-ն, `key_b`-ն և `key_c`-ն՝ անդամների `PublicKey` արժեքները՝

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

`nonce_bytes`-ը ոչ զրոյական պատահական `[u8; 32]` է։ Գրանցումը մերժում է հաշվի այն ID-ն, որը չի համապատասխանում քաղաքականությանը։

### 6. Նույնը JavaScript-ով {#_6-do-the-same-from-javascript}

Այս օրինակն օգտագործում է [JavaScript-ի ձեռնարկի](/hy/guide/tutorials/javascript.md#connect) կապը։ `keysA`-ն, `keysB`-ն և `keysC`-ն երեք անդամների բանալիների զույգերն են, իսկ `registrarKeys`-ը պատկանում է միջոցներ ունեցող հաշվի։ Իրական հավելվածում յուրաքանչյուր անդամ ստորագրում է իր սեփական սարքում՝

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

SDK-ն հաստատում կառուցելու ֆունկցիա դեռ չունի, ուստի օրինակն այս հրահանգը գրում է ուղղակիորեն։

### 7. Հասցեի հաշվարկ Python-ում {#_7-calculate-the-address-in-python}

Python SDK-ն բազմաստորագրային հաշվի հասցեն հաշվարկում է դրա քաղաքականությունից։ Օգտագործեք այն հասցեն ստուգելու համար, նախքան դրան գումար ուղարկելը։ SDK-ն չի կարող գրանցել քաղաքականություն, առաջարկել կամ հաստատել։ Այդ քայլերի համար ձեր ծրագրից կանչեք վերևի CLI հրամանները։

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

Արդյունքը պետք է համընկնի `$MULTISIG_ACCOUNT`-ի հետ։ Ուստի բոլոր անդամները պետք է իմանան բանալիները, կշիռները և քվորումը։ Մեկ տարբերվող արժեքը տալիս է այլ հաշիվ։

## Ստուգում {#verify}

Կարդացեք ստացված վիճակը և հաստատեք, որ առաջարկն այլևս սպասող չէ՝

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

Մետատվյալների արժեքը պետք է լինի `"approved"`, առաջարկը պետք է բացակայի ցանկից, իսկ դիտարկված քաղաքականությունը պետք է ցույց տա `3` շեմ և `4` ընդհանուր կշիռ։

## Խնդիրների լուծում {#troubleshooting}

- `not qualified to propose multisig` կամ `not qualified to approve multisig` նշանակում է, որ կլիենտի բանալին քաղաքականության անդամ չէ։
- `custom instructions require an executor upgrade` կարող է նշանակել, որ հանգույցը չի կարողացել կարդալ ձեր ծրագրի ստեղծած բազմաստորագրային հրահանգը։ Հանգույցի մատյանը ցույց է տալիս պատճառը, օրինակ՝ `transaction_ttl_ms` դաշտի բացակայությունը։
- `multisig occurrence already reserved` նշանակում է, որ այս նոնսով առաջարկն արդեն հասել է մատյան։ Նախքան նոր նոնսով մեկ այլ առաջարկ ստեղծելը գտեք այն։
- Վերջին հաստատումը կարող է մերժվել, երբ բազմաստորագրային հաշիվն առաջարկված հրահանգները կատարելու թույլտվություն չունի։ Լիազորությունը տրամադրեք բազմաստորագրային հաշվին, ոչ թե միայն դրա առանձին ստորագրողներին, ապա թող մնացած ստորագրողներից մեկը կրկնի փորձը։
- Սպասող առաջարկի բացակայությունը կարող է նշանակել, որ քվորումն արդեն ձեռք է բերվել, TTL-ը լրացել է կամ սխալ հաշիվ է ընտրված։ Նորից առաջարկելուց առաջ հարցում արեք ստացված վիճակի մասին։
- Կրկնակի հաստատումները կշիռ չեն ավելացնում։ Գրանցված յուրաքանչյուր ստորագրող անդամ իր կազմաձևված կշիռն ավելացնում է առավելագույնը մեկ անգամ։
- Առաջարկը հետ վերցնելու համար գործարկեք `ledger multisig cancel`-ը՝ դրա ID-ով, հեշով և նոր նոնսով։ Չեղարկումն ինքնին առաջարկ է և պահանջում է նույն քվորումը։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Բազմաստորագրության ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Բազմաստորագրության տվյալների մոդելը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Բազմաստորագրության CLI իրականացումը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Գործարքներ](/hy/blockchain/transactions.md)
- [Թույլտվություններ և դերեր](./permissions-and-roles.md)
