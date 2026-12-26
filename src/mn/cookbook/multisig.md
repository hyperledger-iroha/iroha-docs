---
translation_locale: mn
translation_source: /cookbook/multisig.md
translation_source_hash: 88e1f06fa87829f4625a7b783f0300aafe42b918f007436d027faa6a884ba96a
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
- `multisig occurrence already reserved` нь ийм нонстой саналын төсөл бүртгэлд хүрснийг илтгэнэ. Шинэ нонстойг үүсгэхээс өмнө түүнийг хайна уу.
- Олон гарын үсэгтэй данс санал болгосон зааврыг гүйцэтгэх зөвшөөрөлгүй бол эцсийн зөвшөөрлөөс татгалзаж болно. Эрхийг зөвхөн гарын үсэг зурагч гишүүдэд биш, олон гарын үсэгтэй дансанд өөрт нь олгож, дараа нь үлдсэн гарын үсэг зурагчаар дахин оролдуулна уу.
- Хүлээгдэж буй саналын төсөл харагдахгүй байх нь кворум аль хэдийн бүрдсэн, TTL дууссан, эсвэл буруу данс сонгосныг илтгэж болно. Дахин санал болгохоос өмнө үүссэн төлөвийг лавлана уу.
- Давхар зөвшөөрөл жин нэмэхгүй. Бүртгэгдсэн гарын үсэг зурагч гишүүн бүр тохируулсан жингээ дээд тал нь нэг удаа нэмнэ.
- Саналын төслийг татан авахын тулд түүний ID, хэш болон шинэ нонстойгоор `ledger multisig cancel`-ийг ажиллуулна уу. Цуцлалт нь өөрөө саналын төсөл бөгөөд ижил кворум шаардана.

## Эх код ба холбоотой баримт бичиг {#source-and-related-docs}

- [Бэхэлсэн коммит дахь олон гарын үсгийн интеграцийн тестүүд](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [Бэхэлсэн коммит дахь олон гарын үсгийн өгөгдлийн загвар](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [Бэхэлсэн коммит дахь CLI-ийн олон гарын үсгийн хэрэгжүүлэлт](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Гүйлгээ](/mn/blockchain/transactions.md)
- [Зөвшөөрөл ба үүрэг](./permissions-and-roles.md)
