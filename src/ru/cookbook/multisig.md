---
translation_locale: ru
translation_source: /cookbook/multisig.md
translation_source_hash: d2a38616a9961299efff6d5901fcf16ab3a36e6592a425eb30e9d388ed173abe
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Взвешенная мультиподпись {#weighted-multisig}

## Результат {#outcome}

Создайте аккаунт, которым совместно управляют несколько человек. Вы зарегистрируете в локальной сети взвешенный аккаунт с мультиподписью на трёх участников, предложите изменение метаданных, одобрите его с весом, достаточным для кворума, и проверите результат в состоянии этого аккаунта.

## Предварительные требования {#prerequisites}

- Сгенерированная локальная сеть из раздела [Запуск Iroha](/ru/get-started/launch-iroha.md) с файлом `./localnet/client.toml` и бинарные файлы `iroha` и `kagami`.
- `jq` и `openssl`.

Создайте по одному клиенту на участника. Каждый участник, который вносит предложение или одобряет его, платит за собственную транзакцию, поэтому пополните аккаунты A и C. Перевод также регистрирует каждый аккаунт:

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

## Шаги {#steps}

### 1. Зарегистрируйте взвешенную политику {#_1-register-a-weighted-policy}

В политике перечислены открытые ключи участников, вес каждого из них и кворум. У подписанта C вес 2, у A и B — по 1. Поэтому для кворума 3 нужен C и ещё A или B.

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

ID аккаунта выводится из политики, поэтому одни и те же ключи, веса и кворум всегда дают один и тот же аккаунт. Закрытого ключа у контроллера нет: право действовать от имени аккаунта с мультиподписью дают только одобренные предложения. Участники, у которых нет аккаунта, получают его. `--transaction-ttl` ограничивает время, в течение которого предложение может собирать одобрения; по умолчанию это один час.

### 2. Создайте одну инструкцию, не отправляя её {#_2-build-one-instruction-without-submitting-it}

Глобальный переключатель `--emit-instructions` выводит массив инструкций в стандартный вывод. Он не отправляет транзакцию, поэтому комиссия не расходуется. Значение должно быть [каноническим JSON](/ru/blockchain/metadata.md#json-input-for-the-cli), поэтому команда не передаёт после него перевод строки.

```bash
printf '"approved"' |
  iroha --config "$SIGNERS/signer-a.toml" --emit-instructions \
    account meta set \
    --id "$MULTISIG_ACCOUNT" \
    --key cookbook_quorum \
  > multisig-instructions.json

jq . multisig-instructions.json
```

### 3. Внесите предложение от имени подписанта A {#_3-propose-as-signer-a}

Вес автора предложения учитывается автоматически. Это предложение определяется своим nonce: сохраните его и используйте то же значение, если понадобится повторить попытку.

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

В одобрении указываются оба значения: `proposal_id` выбирает предложение, а `instructions_hash` привязывает одобрение к его точному содержимому. Здесь нужен текстовый вывод, потому что в квитанции JSON этих значений нет.

Выведите ожидающее предложение и проверьте его содержимое, прежде чем одобрять:

```bash
iroha --config "$SIGNERS/signer-c.toml" ledger multisig list all \
  --multisig-selector "$MULTISIG_ACCOUNT"
```

### 4. Одобрите предложение от имени подписанта C {#_4-approve-as-signer-c}

Вес 1 подписанта A и вес 2 подписанта C вместе достигают кворума 3, и предложенная инструкция исполняется от имени аккаунта с мультиподписью.

```bash
iroha --config "$SIGNERS/signer-c.toml" \
  --fee-payer authority \
  ledger multisig approve \
  --account "$MULTISIG_ACCOUNT" \
  --proposal-id "$PROPOSAL_ID" \
  --instructions-hash "$INSTRUCTIONS_HASH"
```

### 5. Сделайте то же самое на Rust {#_5-do-the-same-from-rust}

Здесь `registrar`, `signer_a_client` и `signer_c_client` — значения `iroha::blocking::Client`, а `key_a`, `key_b` и `key_c` — значения `PublicKey` участников:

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

`nonce_bytes` — ненулевое случайное значение `[u8; 32]`. Регистрация отклоняет ID аккаунта, который не соответствует политике.

### 6. Сделайте то же самое на JavaScript {#_6-do-the-same-from-javascript}

В этом примере используется подключение из [руководства по JavaScript](/ru/guide/tutorials/javascript.md#connect). `keysA`, `keysB` и `keysC` — пары ключей трёх участников, а `registrarKeys` принадлежит аккаунту, на котором есть средства. В настоящем приложении каждый участник подписывает на своём устройстве:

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

В SDK пока нет конструктора для одобрения, поэтому в примере эта инструкция записана напрямую.

### 7. Вычислите адрес на Python {#_7-calculate-the-address-in-python}

Python SDK вычисляет адрес аккаунта с мультиподписью по его политике. Так можно проверить адрес, прежде чем отправлять на него деньги. Этот SDK не может зарегистрировать политику, внести предложение или одобрить его. Для этих шагов вызывайте из своей программы приведённые выше команды CLI.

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

Результат должен совпадать с `$MULTISIG_ACCOUNT`. Поэтому каждый участник должен знать ключи, веса и кворум. Если отличается хотя бы одно значение, получится другой аккаунт.

## Проверка {#verify}

Прочитайте итоговое состояние и убедитесь, что предложение больше не ожидает одобрения:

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

Значение метаданных должно быть `"approved"`, предложения не должно быть в списке, а в прочитанной политике должны быть указаны порог `3` и общий вес `4`.

## Устранение неполадок {#troubleshooting}

- `not qualified to propose multisig` или `not qualified to approve multisig` означает, что ключ клиента не входит в политику.
- `custom instructions require an executor upgrade` может означать, что узел не смог прочитать инструкцию мультиподписи, которую создала ваша программа. Причина указана в журнале узла, например отсутствует `transaction_ttl_ms`.
- `multisig occurrence already reserved` означает, что предложение с этим nonce уже попало в реестр. Найдите его, прежде чем создавать другое с новым nonce.
- Последнее одобрение может быть отклонено, если у аккаунта с мультиподписью нет разрешения на исполнение предложенных инструкций. Выдайте полномочия самому аккаунту с мультиподписью, а не только отдельным подписантам, затем попросите оставшегося подписанта повторить попытку.
- Если ожидающего предложения нет, возможно, кворум уже достигнут, срок TTL истёк или выбран не тот аккаунт. Запросите итоговое состояние, прежде чем снова вносить предложение.
- Повторные одобрения не добавляют веса. Настроенный вес каждого зарегистрированного подписанта учитывается не более одного раза.
- Чтобы отозвать предложение, выполните `ledger multisig cancel` с его ID и хешем и новым nonce. Отмена сама является предложением, и для неё нужен тот же кворум.

## Исходный код и связанные документы {#source-and-related-docs}

- [Интеграционные тесты мультиподписи на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/multisig.rs)
- [Модель данных мультиподписи на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_executor_data_model/src/isi.rs)
- [Реализация мультиподписи в CLI на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/main_shared.rs)
- [Транзакции](/ru/blockchain/transactions.md)
- [Разрешения и роли](./permissions-and-roles.md)
