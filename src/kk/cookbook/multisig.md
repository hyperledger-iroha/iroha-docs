---
translation_locale: kk
translation_source: /cookbook/multisig.md
translation_source_hash: 88e1f06fa87829f4625a7b783f0300aafe42b918f007436d027faa6a884ba96a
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
- `multisig occurrence already reserved` осы нонсы бар ұсыныстың тізілімге жеткенін білдіреді. Жаңа нонспен басқасын жасамас бұрын сол ұсынысты іздеп көріңіз.
- Көп қолтаңбалы аккаунттың ұсынылған нұсқауларды орындауға рұқсаты болмаса, соңғы мақұлдау қабылданбауы мүмкін. Өкілеттікті оның жеке қол қоюшыларына ғана емес, көп қолтаңбалы аккаунттың өзіне беріңіз, содан кейін қалған қол қоюшы қайталап көрсін.
- Күтіп тұрған ұсыныстың болмауы кворумға қол жеткізілгенін, TTL мерзімі өткенін немесе қате аккаунт таңдалғанын білдіруі мүмкін. Қайта ұсынбас бұрын нәтижедегі күйді сұраңыз.
- Қайталанған мақұлдаулар салмақ қоспайды. Тіркелген әрбір қол қоюшы мүше өзіне белгіленген салмақты ең көбі бір рет қосады.
- Ұсынысты кері қайтару үшін `ledger multisig cancel` пәрменін оның ID-імен, хэшімен және жаңа нонспен орындаңыз. Күшін жоюдың өзі де ұсыныс болып саналады және оған дәл сондай кворум қажет.

## Бастапқы код және қатысты құжаттар {#source-and-related-docs}

- [Бекітілген коммиттегі көп қолтаңбаның интеграциялық тесттері](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [Бекітілген коммиттегі көп қолтаңбаның деректер моделі](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [Бекітілген коммиттегі CLI көп қолтаңба іске асырылымы](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Транзакциялар](/kk/blockchain/transactions.md)
- [Рұқсаттар мен рөлдер](./permissions-and-roles.md)
