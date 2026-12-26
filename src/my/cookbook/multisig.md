---
translation_locale: my
translation_source: /cookbook/multisig.md
translation_source_hash: 88e1f06fa87829f4625a7b783f0300aafe42b918f007436d027faa6a884ba96a
translation_status: machine-validated
translation_engine: gpt-6.3-astra
---

# အလေးချိန်သတ်မှတ်ထားသည့် လက်မှတ်များစွာသုံးစနစ် {#weighted-multisig}

## ရရှိမည့်ရလဒ် {#outcome}

လူအများ ပူးတွဲထိန်းချုပ်သည့် အကောင့်တစ်ခု ဖန်တီးပါ။ စက်တွင်းကွန်ရက်တွင် အဖွဲ့ဝင်သုံးဦးပါသော အလေးချိန်သတ်မှတ် လက်မှတ်များစွာသုံး အကောင့်ကို မှတ်ပုံတင်ရမည်။ မက်တာဒေတာပြောင်းလဲရန် အဆိုပြုပြီး အထမြောက်မဲအလေးချိန် ပြည့်မီအောင် အတည်ပြုကာ လက်မှတ်များစွာသုံး အကောင့်၏ အခြေအနေတွင် ရလဒ်ကို စစ်ဆေးရမည်။

## ကြိုတင်လိုအပ်ချက်များ {#prerequisites}

- [Iroha စတင်လည်ပတ်ခြင်း](/my/get-started/launch-iroha.md) မှ ထုတ်လုပ်ထားသော စက်တွင်းကွန်ရက်၊ `./localnet/client.toml` နှင့် `iroha`၊ `kagami` ဘိုင်နရီများ။
- `jq` နှင့် `openssl`။

အဖွဲ့ဝင်တစ်ဦးလျှင် ကလိုင်းယင့်တစ်ခုစီ ဖန်တီးပါ။ အဆိုပြုသူ သို့မဟုတ် အတည်ပြုသူတိုင်းက မိမိထရန်ဇက်ရှင်အတွက် ကိုယ်တိုင်ကျခံရသဖြင့် A နှင့် C ကို ငွေဖြည့်ပေးပါ။ ထိုလွှဲပြောင်းမှုက အကောင့်တစ်ခုစီကိုလည်း မှတ်ပုံတင်ပေးသည်။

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

## အဆင့်များ {#steps}

### 1. အလေးချိန်သတ်မှတ်ထားသည့် မူဝါဒ မှတ်ပုံတင်ခြင်း {#_1-register-a-weighted-policy}

မူဝါဒတွင် အဖွဲ့ဝင်များ၏ အများသုံးကီးများ၊ တစ်ဦးစီ၏ မဲအလေးချိန်နှင့် အထမြောက်မဲအလေးချိန်တို့ကို ဖော်ပြထားသည်။ လက်မှတ်ထိုးသူ C ၏ မဲအလေးချိန်မှာ 2 ဖြစ်ပြီး A နှင့် B တို့၏ မဲအလေးချိန်မှာ တစ်ဦးလျှင် 1 စီ ဖြစ်သည်။ ထို့ကြောင့် အထမြောက်မဲအလေးချိန် 3 ပြည့်ရန် C နှင့်အတူ A သို့မဟုတ် B တစ်ဦးဦး လိုအပ်သည်။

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

အကောင့် ID ကို မူဝါဒမှ တွက်ထုတ်သဖြင့် ကီးများ၊ မဲအလေးချိန်များနှင့် အထမြောက်မဲအလေးချိန် တူလျှင် အကောင့်တစ်ခုတည်းကို အမြဲရသည်။ ထိန်းချုပ်သူ၏ လျှို့ဝှက်ကီး မရှိပါ။ လက်မှတ်များစွာသုံး အကောင့်၏ လုပ်ပိုင်ခွင့်ကို အတည်ပြုပြီးသော အဆိုပြုချက်များမှသာ ရသည်။ အကောင့်မရှိသည့် အဖွဲ့ဝင်များကို အကောင့်ဖန်တီးပေးသည်။ `--transaction-ttl` က အဆိုပြုချက်တစ်ခုအတွက် အတည်ပြုချက်များ စုဆောင်းနိုင်သည့် ကြာချိန်ကို ကန့်သတ်သည်။ မူလသတ်မှတ်ချက်မှာ တစ်နာရီဖြစ်သည်။

### 2. ညွှန်ကြားချက်တစ်ခုကို မတင်သွင်းဘဲ တည်ဆောက်ခြင်း {#_2-build-one-instruction-without-submitting-it}

ကွန်မန်းအားလုံးနှင့် သုံးနိုင်သော `--emit-instructions` ရွေးချယ်စရာက ညွှန်ကြားချက် အာရေးတစ်ခုကို စံအထွက်သို့ ရေးထုတ်သည်။ ထရန်ဇက်ရှင် မတင်သွင်းသဖြင့် ဝန်ဆောင်ခ မကုန်ပါ။ တန်ဖိုးသည် [စံအဖြစ် သတ်မှတ်ထားသော JSON](/my/blockchain/metadata.md#json-input-for-the-cli) ဖြစ်ရသဖြင့် ကွန်မန်းက တန်ဖိုးအဆုံးတွင် စာကြောင်းဆင်းသင်္ကေတ မပို့ပါ။

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. လက်မှတ်ထိုးသူ A အဖြစ် အဆိုပြုခြင်း {#_3-propose-as-signer-a}

အဆိုပြုသူ၏ မဲအလေးချိန်ကို အလိုအလျောက် ထည့်တွက်သည်။ ဤအဆိုပြုချက်ကို တစ်ကြိမ်သုံးတန်ဖိုးဖြင့် ခွဲခြားသတ်မှတ်သည်။ ထိုတန်ဖိုးကို သိမ်းထားပြီး ထပ်မံကြိုးစားရန် လိုလျှင် မူလတန်ဖိုးကိုပင် သုံးပါ။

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

အတည်ပြုချက်တွင် တန်ဖိုးနှစ်ခုလုံးကို ဖော်ပြသည်။ `proposal_id` က အဆိုပြုချက်ကို ရွေးပြီး `instructions_hash` က ၎င်း၏အကြောင်းအရာ အတိအကျကို ချည်နှောင်ထားသည်။ JSON အတည်ပြုမှတ်တမ်းတွင် ထိုတန်ဖိုးများ မပါသဖြင့် ဤနေရာတွင် စာသားဖြင့် ရေးထုတ်သည့် ရလဒ် လိုအပ်သည်။

အတည်မပြုမီ ဆိုင်းငံ့ထားသည့် အဆိုပြုချက်ကို စာရင်းထုတ်၍ ၎င်း၏အကြောင်းအရာကို စစ်ဆေးပါ။

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. လက်မှတ်ထိုးသူ C အဖြစ် အတည်ပြုခြင်း {#_4-approve-as-signer-c}

A ၏ မဲအလေးချိန် 1 နှင့် C ၏ မဲအလေးချိန် 2 ပေါင်းလျှင် အထမြောက်မဲအလေးချိန် 3 ပြည့်သဖြင့် အဆိုပြုထားသည့် ညွှန်ကြားချက်ကို လက်မှတ်များစွာသုံး အကောင့်အဖြစ် လုပ်ဆောင်သည်။

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Rust မှ အလားတူ လုပ်ဆောင်ခြင်း {#_5-do-the-same-from-rust}

ဤနေရာတွင် `registrar`၊ `signer_a_client` နှင့် `signer_c_client` တို့သည် `iroha::blocking::Client` တန်ဖိုးများဖြစ်ပြီး `key_a`၊ `key_b` နှင့် `key_c` တို့သည် အဖွဲ့ဝင်များ၏ `PublicKey` တန်ဖိုးများ ဖြစ်သည်။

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

`nonce_bytes` သည် သုညမဟုတ်သည့် ကျပန်း `[u8; 32]` တန်ဖိုးဖြစ်သည်။ မူဝါဒနှင့် မကိုက်ညီသော အကောင့် ID ကို မှတ်ပုံတင်ရာတွင် ငြင်းပယ်သည်။

## စစ်ဆေးအတည်ပြုခြင်း {#verify}

လုပ်ဆောင်ပြီးနောက် အခြေအနေကို ဖတ်၍ အဆိုပြုချက် ဆိုင်းငံ့မနေတော့ကြောင်း အတည်ပြုပါ။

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

မက်တာဒေတာတန်ဖိုးသည် `"approved"` ဖြစ်ရမည်။ စာရင်းထဲတွင် အဆိုပြုချက် မရှိရပါ။ စစ်ဆေးသည့် မူဝါဒတွင် အနိမ့်ဆုံး သတ်မှတ်ပမာဏ `3` နှင့် စုစုပေါင်းမဲအလေးချိန် `4` ဟု ပြရမည်။

## ပြဿနာများ ဖြေရှင်းခြင်း {#troubleshooting}

- `not qualified to propose multisig` သို့မဟုတ် `not qualified to approve multisig` ဆိုလျှင် ကလိုင်းယင့်၏ကီးသည် မူဝါဒပါ အဖွဲ့ဝင်ကီးတစ်ခု မဟုတ်ပါ။
- `multisig occurrence already reserved` ဆိုလျှင် ဤတစ်ကြိမ်သုံးတန်ဖိုးပါ အဆိုပြုချက်တစ်ခု လယ်ဂျာသို့ ရောက်ပြီးဖြစ်သည်။ တစ်ကြိမ်သုံးတန်ဖိုးအသစ်ဖြင့် နောက်တစ်ခု မဖန်တီးမီ ထိုအဆိုပြုချက်ကို ရှာပါ။
- လက်မှတ်များစွာသုံး အကောင့်တွင် အဆိုပြုထားသည့် ညွှန်ကြားချက်များကို လုပ်ဆောင်ခွင့်မရှိလျှင် နောက်ဆုံး အတည်ပြုချက် ငြင်းပယ်ခံရနိုင်သည်။ လက်မှတ်ထိုးသူ တစ်ဦးချင်းစီကိုသာ လုပ်ပိုင်ခွင့်ပေးရုံဖြင့် မလုံလောက်ပါ။ လက်မှတ်များစွာသုံး အကောင့်ကို လုပ်ပိုင်ခွင့် ပေးအပ်ပြီး ကျန်လက်မှတ်ထိုးသူတစ်ဦးကို ထပ်မံကြိုးစားစေပါ။
- ဆိုင်းငံ့ထားသည့် အဆိုပြုချက်ကို မတွေ့လျှင် အထမြောက်မဲအလေးချိန် ပြည့်ပြီးဖြစ်ခြင်း၊ TTL သက်တမ်းကုန်ခြင်း သို့မဟုတ် အကောင့်မှားရွေးထားခြင်း ဖြစ်နိုင်သည်။ ထပ်မံအဆိုမပြုမီ လုပ်ဆောင်ပြီးနောက် အခြေအနေကို ဖတ်ပါ။
- ထပ်နေသည့် အတည်ပြုချက်များကြောင့် မဲအလေးချိန် မတိုးပါ။ မှတ်ပုံတင်ထားသည့် လက်မှတ်ထိုးခွင့်ရှိသူ တစ်ဦးစီအတွက် သတ်မှတ်ထားသော မဲအလေးချိန်ကို အများဆုံး တစ်ကြိမ်သာ ထည့်တွက်သည်။
- အဆိုပြုချက်ကို ပြန်ရုပ်သိမ်းရန် ၎င်း၏ ID နှင့် ဟက်ရှ်အပြင် တစ်ကြိမ်သုံးတန်ဖိုးအသစ်ဖြင့် `ledger multisig cancel` ကို လုပ်ဆောင်ပါ။ ပယ်ဖျက်မှုကိုယ်တိုင်က အဆိုပြုချက်တစ်ခုဖြစ်၍ အထမြောက်မဲအလေးချိန် အတူတူပင် လိုအပ်သည်။

## မူရင်းကုဒ်နှင့် ဆက်စပ်စာရွက်စာတမ်းများ {#source-and-related-docs}

- [ပုံသေသတ်မှတ်ထားသည့် ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ လက်မှတ်များစွာသုံးစနစ် ထည့်သွင်းချိတ်ဆက်မှု စမ်းသပ်ချက်များ](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [ပုံသေသတ်မှတ်ထားသည့် ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ လက်မှတ်များစွာသုံးစနစ်၏ ဒေတာမော်ဒယ်](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [ပုံသေသတ်မှတ်ထားသည့် ကုဒ်ပြင်ဆင်မှုမှတ်တမ်းရှိ CLI ၏ လက်မှတ်များစွာသုံးစနစ် အကောင်အထည်ဖော်ကုဒ်](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [ထရန်ဇက်ရှင်များ](/my/blockchain/transactions.md)
- [ခွင့်ပြုချက်များနှင့် အခန်းကဏ္ဍများ](./permissions-and-roles.md)
