---
translation_locale: ka
translation_source: /cookbook/multisig.md
translation_source_hash: 88e1f06fa87829f4625a7b783f0300aafe42b918f007436d027faa6a884ba96a
translation_status: machine-validated
translation_engine: nllb-200-ct2+claude-opus-5-6
---

# შეწონილი მრავალხელმოწერა {#weighted-multisig}

## შედეგი {#outcome}

შექმენით ანგარიში, რომელსაც რამდენიმე ადამიანი ერთად აკონტროლებს. ლოკალურ ქსელში დაარეგისტრირებთ სამწევრიან შეწონილ მრავალხელმოწერიან ანგარიშს, შესთავაზებთ მეტამონაცემების ცვლილებას, დაამტკიცებთ მას კვორუმისთვის საკმარისი წონით და შედეგს მრავალხელმოწერიანი ანგარიშის მდგომარეობაში შეამოწმებთ.

## წინაპირობები {#prerequisites}

- გენერირებული ლოკალური ქსელი გვერდიდან [Iroha-ს გაშვება](/ka/get-started/launch-iroha.md) ფაილით `./localnet/client.toml` და ბინარული ფაილები `iroha` და `kagami`.
- `jq` და `openssl`.

თითოეული წევრისთვის ერთი კლიენტი შექმენით. ყოველი წევრი, რომელიც წინადადებას წარადგენს ან ამტკიცებს, საკუთარი ტრანზაქციის საფასურს თავად იხდის, ამიტომ დააფინანსეთ A და C. გადარიცხვა თითოეულ ანგარიშს არეგისტრირებს კიდეც:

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

## ნაბიჯები {#steps}

### 1. შეწონილი პოლიტიკის რეგისტრაცია {#_1-register-a-weighted-policy}

პოლიტიკა ჩამოთვლის წევრების საჯარო გასაღებებს, თითოეულის წონასა და კვორუმს. ხელმომწერ C-ს წონა 2-ია; A-სა და B-ს წონა თითო ერთეულია. ამიტომ 3-ის ტოლ კვორუმს სჭირდება C და კიდევ A ან B.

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

ანგარიშის ID პოლიტიკიდან გამოიყვანება, ამიტომ ერთი და იგივე გასაღებები, წონები და კვორუმი ყოველთვის ერთსა და იმავე ანგარიშს იძლევა. კონტროლერის პირადი გასაღები არ არსებობს: მრავალხელმოწერიანი ანგარიშის უფლებამოსილება მხოლოდ დამტკიცებული წინადადებებიდან მოდის. წევრებს, რომლებსაც ანგარიში არ აქვთ, ის ეხსნებათ. `--transaction-ttl` ზღუდავს, რამდენ ხანს შეუძლია წინადადებას თანხმობების შეგროვება; ნაგულისხმევია ერთი საათი.

### 2. ერთი ინსტრუქციის აგება გაგზავნის გარეშე {#_2-build-one-instruction-without-submitting-it}

გლობალური პარამეტრი `--emit-instructions` ინსტრუქციების მასივს სტანდარტულ გამოსატან ნაკადში ბეჭდავს. ის ტრანზაქციას არ აგზავნის და ამიტომ საკომისიოს არ ხარჯავს. მნიშვნელობა [კანონიკური JSON](/ka/blockchain/metadata.md#json-input-for-the-cli) უნდა იყოს, ამიტომ ბრძანება მის შემდეგ ახალ ხაზზე გადასვლას არ ამატებს.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. წინადადების წარდგენა ხელმომწერი A-ს სახელით {#_3-propose-as-signer-a}

წინადადების წარმდგენი საკუთარ წონას ავტომატურად ამატებს. ერთჯერადი რიცხვი ამ წინადადებას ადგენს: შეინახეთ ის და, თუ ხელახლა ცდა დაგჭირდებათ, იგივე მნიშვნელობა გამოიყენეთ.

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

დამტკიცება ორივე მნიშვნელობას ასახელებს: `proposal_id` ირჩევს წინადადებას, `instructions_hash` კი მის ზუსტ შინაარსს კრიპტოგრაფიულად აფიქსირებს. აქ ტექსტური გამოტანაა საჭირო, რადგან JSON ქვითარი ამ მნიშვნელობებს არ შეიცავს.

გამოიტანეთ მოლოდინში მყოფი წინადადება და დამტკიცებამდე მისი შინაარსი შეამოწმეთ:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. დამტკიცება ხელმომწერი C-ს სახელით {#_4-approve-as-signer-c}

A-ს წონა 1 და C-ს წონა 2 ერთად კვორუმს, 3-ს, აღწევს და შემოთავაზებული ინსტრუქცია მრავალხელმოწერიანი ანგარიშის სახელით სრულდება.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. იგივე Rust-ით {#_5-do-the-same-from-rust}

აქ `registrar`, `signer_a_client` და `signer_c_client` არის `iroha::blocking::Client` ტიპის მნიშვნელობები, `key_a`, `key_b` და `key_c` კი — წევრების `PublicKey` მნიშვნელობები:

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

`nonce_bytes` ნულისგან განსხვავებული შემთხვევითი `[u8; 32]`-ია. რეგისტრაცია უარყოფს ანგარიშის ID-ს, რომელიც პოლიტიკას არ შეესაბამება.

## შემოწმება {#verify}

წაიკითხეთ მიღებული მდგომარეობა და დარწმუნდით, რომ წინადადება მოლოდინში აღარ არის:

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

მეტამონაცემის მნიშვნელობა უნდა იყოს `"approved"`, წინადადება სიაში აღარ უნდა ჩანდეს, შემოწმებული პოლიტიკა კი უნდა აჩვენებდეს ზღვარს `3` და ჯამურ წონას `4`.

## პრობლემების აღმოფხვრა {#troubleshooting}

- `not qualified to propose multisig` ან `not qualified to approve multisig` ნიშნავს, რომ კლიენტის გასაღები პოლიტიკის წევრი არ არის.
- `multisig occurrence already reserved` ნიშნავს, რომ ამ ერთჯერადი რიცხვის მქონე წინადადება რეესტრში უკვე მოხვდა. სანამ ახალი ერთჯერადი რიცხვით კიდევ ერთს შექმნით, მოძებნეთ ის.
- ბოლო დამტკიცება შეიძლება უარიყოს, როცა მრავალხელმოწერიან ანგარიშს შემოთავაზებული ინსტრუქციების შესრულების უფლება არ აქვს. უფლებამოსილება თავად მრავალხელმოწერიან ანგარიშს მიანიჭეთ და არა მხოლოდ მის ცალკეულ ხელმომწერებს, შემდეგ კი დარჩენილმა ხელმომწერმა ხელახლა სცადოს.
- თუ მოლოდინში მყოფი წინადადება არ ჩანს, შესაძლოა კვორუმი უკვე შეგროვდა, TTL ამოიწურა ან არასწორი ანგარიში აირჩიეთ. ახალი წინადადების წარდგენამდე მიღებული მდგომარეობა მოთხოვნით შეამოწმეთ.
- განმეორებითი დამტკიცებები წონას არ მატებს. ყოველი რეგისტრირებული ხელმომწერის კონფიგურირებული წონა მაქსიმუმ ერთხელ ითვლება.
- წინადადების გასაუქმებლად გაუშვით `ledger multisig cancel` მისი ID-ით, ჰეშითა და ახალი ერთჯერადი რიცხვით. გაუქმება თავადაც წინადადებაა და იმავე კვორუმს საჭიროებს.

## წყარო და დაკავშირებული დოკუმენტები {#source-and-related-docs}

- [მრავალხელმოწერის ინტეგრაციული ტესტები დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [მრავალხელმოწერის მონაცემთა მოდელი დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [მრავალხელმოწერის იმპლემენტაცია CLI-ში დამაგრებულ კომიტზე](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [ტრანზაქციები](/ka/blockchain/transactions.md)
- [უფლებები და როლები](./permissions-and-roles.md)
