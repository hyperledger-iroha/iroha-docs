---
translation_locale: ba
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: nllb-200-ct2+gpt-6.3-astra+claude-opus-5-6
---

# Ауырлыҡтар нигеҙендәге күп ҡултамға {#weighted-multisig}

## Һөҙөмтә {#outcome}

Бер нисә кеше бергә идара иткән аккаунт булдырығыҙ. Һеҙ локаль селтәрҙә өс ағзанан торған, һәр ағзаның тауыш ауырлығы билдәләнгән күп ҡултамғалы аккаунтты теркәрһегеҙ, метамәғлүмәттәрҙе үҙгәртергә тәҡдим итерһегеҙ, кворум өсөн етерлек тауыш ауырлығын йыйып, тәҡдимде хупларһығыҙ һәм һөҙөмтәне күп ҡултамғалы аккаунттың торошо буйынса тикшерерһегеҙ.

## Алдан үтәлергә тейешле шарттар {#prerequisites}

- [Iroha-ны эшләтеп ебәреү](/ba/get-started/launch-iroha.md) бүлеге буйынса булдырылған локаль селтәр, уның `./localnet/client.toml` файлы, шулай уҡ `iroha` һәм `kagami` башҡарылма файлдары.
- `jq` һәм `openssl`.

Һәр ағза өсөн бер клиент булдырығыҙ. Тәҡдим индергән йәки уны хуплаған һәр ағза үҙ транзакцияһы өсөн үҙе түләй, шуға күрә A һәм C балансын тулыландырығыҙ. Күсереү барышында һәр аккаунт шулай уҡ теркәлә:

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

## Аҙымдар {#steps}

### 1. Ауырлыҡтар күрһәтелгән сәйәсәтте теркәү {#_1-register-a-weighted-policy}

Сәйәсәттә ағзаларҙың асыҡ асҡыстары, һәр береһенең тауыш ауырлығы һәм кворум күрһәтелә. C ҡул ҡуйыусыһының тауыш ауырлығы — 2, A һәм B ҡул ҡуйыусыларының һәр береһенеке — 1. Шуға күрә 3-кә тиң кворум өсөн C һәм уның менән бергә A йәки B кәрәк.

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

Аккаунттың ID-һы сәйәсәт буйынса иҫәпләп сығарыла, шуға күрә бер үк асҡыстар, тауыш ауырлыҡтары һәм кворум һәр ваҡыт бер үк аккаунтты бирә. Идара итеүсенең йәшерен асҡысы юҡ. Күп ҡултамғалы аккаунт исеменән эш итеү вәкәләтен хупланған тәҡдимдәр генә бирә. Аккаунты булмаған ағзаларға аккаунт булдырыла. `--transaction-ttl` тәҡдимде хуплау өсөн тауыш йыйыу ваҡытына сик ҡуя. Айырым күрһәтелмәһә, был ваҡыт бер сәғәткә тиң.

### 2. Бер инструкцияны ебәрмәйенсә төҙөү {#_2-build-one-instruction-without-submitting-it}

Глобаль `--emit-instructions` параметры инструкциялар массивын стандарт сығыу ағымына яҙа. Ул транзакция ебәрмәй, шуға күрә комиссия ла тотолмай. Ҡиммәт [каноник JSON](/ba/blockchain/metadata.md#json-input-for-the-cli) форматында булырға тейеш, шуға күрә команда унан һуң яңы юлға күсеү билдәһен ебәрмәй.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. A ҡул ҡуйыусыһы исеменән тәҡдим индереү {#_3-propose-as-signer-a}

Тәҡдим индереүсенең тауыш ауырлығы автоматик рәүештә иҫәпкә алына. Бер тапҡыр ҡулланыла торған һан был тәҡдимде билдәләй. Уны һаҡлағыҙ һәм ҡабатлап ҡарарға тура килһә, шул уҡ ҡиммәтте ҡулланығыҙ.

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

Хуплағанда ике ҡиммәт тә күрһәтелә. `proposal_id` тәҡдимде һайлай, ә `instructions_hash` уның теүәл йөкмәткеһен криптографик юл менән бәйләй. JSON квитанцияһында был ҡиммәттәр юҡ, шуға күрә бында текст рәүешендәге һөҙөмтә кәрәк.

Хуплауҙы көткән тәҡдимде исемлеккә сығарығыҙ һәм уны хуплар алдынан йөкмәткеһен тикшерегеҙ:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. C ҡул ҡуйыусыһы исеменән хуплау {#_4-approve-as-signer-c}

A тауышының 1-гә тиң ауырлығына C тауышының 2-гә тиң ауырлығын ҡушҡас, кворум өсөн кәрәкле 3 йыйыла һәм тәҡдим ителгән инструкция күп ҡултамғалы аккаунт исеменән үтәлә.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Шул уҡ ғәмәлдәрҙе Rust телендә башҡарыу {#_5-do-the-same-from-rust}

Бында `registrar`, `signer_a_client` һәм `signer_c_client` — `iroha::blocking::Client` тибындағы ҡиммәттәр, ә `key_a`, `key_b` һәм `key_c` — ағзаларҙың `PublicKey` тибындағы ҡиммәттәре:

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

`nonce_bytes` — нулгә тиң булмаған `[u8; 32]` тибындағы осраҡлы ҡиммәт. Аккаунттың ID-һы сәйәсәткә тап килмәһә, теркәү ваҡытында ул кире ҡағыла.

### 6. Шул уҡ ғәмәлдәрҙе JavaScript телендә башҡарыу {#_6-do-the-same-from-javascript}

Был миҫалда [JavaScript ҡулланмаһындағы](/ba/guide/tutorials/javascript.md#connect) тоташыу ҡулланыла. `keysA`, `keysB` һәм `keysC` — өс ағзаның асҡыс парҙары, ә `registrarKeys` балансында аҡса булған аккаунтҡа ҡарай. Ысын ҡушымтала һәр ағза үҙ ҡорамалында ҡул ҡуя:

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

SDK составында хуплау өсөн конструктор әлегә юҡ, шуға күрә миҫалда был инструкция туранан-тура яҙылған.

### 7. Адресты Python телендә иҫәпләү {#_7-calculate-the-address-in-python}

Python SDK күп ҡултамғалы аккаунттың адресын уның сәйәсәте буйынса иҫәпләй. Адресҡа аҡса ебәрер алдынан уны ошолай тикшерегеҙ. Был SDK сәйәсәтте теркәй алмай, тәҡдим индерә алмай һәм хуплай алмай. Был аҙымдар өсөн өҫтәге CLI командаларын үҙ программағыҙҙан саҡырығыҙ.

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

Һөҙөмтә `$MULTISIG_ACCOUNT` ҡиммәте менән бер үк булырға тейеш. Шуға күрә һәр ағза асҡыстарҙы, тауыш ауырлыҡтарын һәм кворумды белергә тейеш. Бер генә ҡиммәт башҡаса булһа ла, башҡа аккаунт килеп сыға.

## Тикшереү {#verify}

Ғәмәлдәрҙән һуңғы торошто уҡығыҙ һәм тәҡдимдең хуплауҙы көткәндәр араһында юҡлығын тикшерегеҙ:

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

Метамәғлүмәттең ҡиммәте `"approved"` булырға, тәҡдим исемлектә булмаҫҡа, ә тикшерелгән сәйәсәттә сик ҡиммәте `3` һәм дөйөм тауыш ауырлығы `4` тип күрһәтелергә тейеш.

## Проблемаларҙы хәл итеү {#troubleshooting}

- `not qualified to propose multisig` йәки `not qualified to approve multisig` хатаһы клиент асҡысының сәйәсәттәге ағзалар исемлегенә инмәүен аңлата.
- `custom instructions require an executor upgrade` төйөн һеҙҙең программа төҙөгән күп ҡултамғалы инструкцияны уҡый алмағанын аңлатыуы мөмкин. Сәбәбе төйөн журналында күрһәтелә, мәҫәлән, `transaction_ttl_ms` юҡ.
- `multisig occurrence already reserved` хатаһы бер тапҡыр ҡулланыла торған ошо һан менән тәҡдимдең реестрға барып етеүен аңлата. Яңы һан менән икенсе тәҡдим төҙөр алдынан тәүгеһен эҙләп ҡарағыҙ.
- Күп ҡултамғалы аккаунттың тәҡдим ителгән инструкцияларҙы үтәргә рөхсәте булмаһа, һуңғы хуплау кире ҡағылыуы мөмкин. Вәкәләтте айырым ҡул ҡуйыусыларға ғына түгел, күп ҡултамғалы аккаунттың үҙенә лә бирегеҙ, шунан ҡалған ҡул ҡуйыусыларҙың береһе ҡабатлап ҡараһын.
- Тәҡдим хуплауҙы көткәндәр араһында булмаһа, кворум йыйылған, TTL ваҡыты үткән йәки яңылыш аккаунт һайланған булыуы мөмкин. Ҡабат тәҡдим индерер алдынан ғәмәлдән һуңғы торошто уҡыу һорауын ебәрегеҙ.
- Ҡабатлап хуплау тауыш ауырлығын арттырмай. Һәр теркәлгән ҡул ҡуйыусының конфигурацияла билдәләнгән тауыш ауырлығы күп тигәндә бер тапҡыр иҫәпкә алына.
- Тәҡдимде кире алыу өсөн уның ID-һын, хешын һәм бер тапҡыр ҡулланыла торған яңы һанды күрһәтеп, `ledger multisig cancel` командаһын үтәгеҙ. Ғәмәлдән сығарыу үҙе лә тәҡдим булып тора һәм шул уҡ кворумды талап итә.

## Сығанаҡ код һәм бәйле документтар {#source-and-related-docs}

- [Беркетелгән коммитта күп ҡултамға өсөн интеграция һынауҙары](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Беркетелгән коммиттағы күп ҡултамға мәғлүмәттәре моделе](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Беркетелгән коммитта CLI аша күп ҡултамға менән эшләү коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Транзакциялар](/ba/blockchain/transactions.md)
- [Рөхсәттәр һәм ролдәр](./permissions-and-roles.md)
