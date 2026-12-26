---
translation_locale: hy
translation_source: /cookbook/multisig.md
translation_source_hash: 88e1f06fa87829f4625a7b783f0300aafe42b918f007436d027faa6a884ba96a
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
- `multisig occurrence already reserved` նշանակում է, որ այս նոնսով առաջարկն արդեն հասել է մատյան։ Նախքան նոր նոնսով մեկ այլ առաջարկ ստեղծելը գտեք այն։
- Վերջին հաստատումը կարող է մերժվել, երբ բազմաստորագրային հաշիվն առաջարկված հրահանգները կատարելու թույլտվություն չունի։ Լիազորությունը տրամադրեք բազմաստորագրային հաշվին, ոչ թե միայն դրա առանձին ստորագրողներին, ապա թող մնացած ստորագրողներից մեկը կրկնի փորձը։
- Սպասող առաջարկի բացակայությունը կարող է նշանակել, որ քվորումն արդեն ձեռք է բերվել, TTL-ը լրացել է կամ սխալ հաշիվ է ընտրված։ Նորից առաջարկելուց առաջ հարցում արեք ստացված վիճակի մասին։
- Կրկնակի հաստատումները կշիռ չեն ավելացնում։ Գրանցված յուրաքանչյուր ստորագրող անդամ իր կազմաձևված կշիռն ավելացնում է առավելագույնը մեկ անգամ։
- Առաջարկը հետ վերցնելու համար գործարկեք `ledger multisig cancel`-ը՝ դրա ID-ով, հեշով և նոր նոնսով։ Չեղարկումն ինքնին առաջարկ է և պահանջում է նույն քվորումը։

## Սկզբնական կոդ և հարակից փաստաթղթեր {#source-and-related-docs}

- [Բազմաստորագրության ինտեգրացիոն թեստերը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [Բազմաստորագրության տվյալների մոդելը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [Բազմաստորագրության CLI իրականացումը ֆիքսված քոմիթում](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Գործարքներ](/hy/blockchain/transactions.md)
- [Թույլտվություններ և դերեր](./permissions-and-roles.md)
