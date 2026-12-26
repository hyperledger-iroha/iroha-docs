---
translation_locale: ru
translation_source: /cookbook/multisig.md
translation_source_hash: 88e1f06fa87829f4625a7b783f0300aafe42b918f007436d027faa6a884ba96a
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
- `multisig occurrence already reserved` означает, что предложение с этим nonce уже попало в реестр. Найдите его, прежде чем создавать другое с новым nonce.
- Последнее одобрение может быть отклонено, если у аккаунта с мультиподписью нет разрешения на исполнение предложенных инструкций. Выдайте полномочия самому аккаунту с мультиподписью, а не только отдельным подписантам, затем попросите оставшегося подписанта повторить попытку.
- Если ожидающего предложения нет, возможно, кворум уже достигнут, срок TTL истёк или выбран не тот аккаунт. Запросите итоговое состояние, прежде чем снова вносить предложение.
- Повторные одобрения не добавляют веса. Настроенный вес каждого зарегистрированного подписанта учитывается не более одного раза.
- Чтобы отозвать предложение, выполните `ledger multisig cancel` с его ID и хешем и новым nonce. Отмена сама является предложением, и для неё нужен тот же кворум.

## Исходный код и связанные документы {#source-and-related-docs}

- [Интеграционные тесты мультиподписи на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/integration_tests/tests/multisig.rs)
- [Модель данных мультиподписи на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_executor_data_model/src/isi.rs)
- [Реализация мультиподписи в CLI на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha_cli/src/main_shared.rs)
- [Транзакции](/ru/blockchain/transactions.md)
- [Разрешения и роли](./permissions-and-roles.md)
