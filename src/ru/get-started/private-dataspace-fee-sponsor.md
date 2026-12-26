---
translation_locale: ru
translation_source: /get-started/private-dataspace-fee-sponsor.md
translation_source_hash: ee1e6a7908ff1ef0de0a53f50039055b91b370a2664beca00af54094e5ae2141
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Спонсирование комиссий для приватного пространства данных {#sponsor-fees-for-a-private-dataspace}

Спонсирование комиссий позволяет пользователям отправлять транзакции, не имея XOR. Транзакцию по-прежнему подписывает пользователь. В подписанном разделе о комиссии указана программа спонсора, и реестр списывает комиссию с баланса, который спонсор внёс в эту программу.

Программа спонсирования — это запись в реестре, которой владеет один аккаунт. У неё есть:

1. ревизия — фиксированный набор правил и лимитов расходов
2. фонд — баланс, отложенный только для этой программы
3. подключённые пользователи, которые могут относить на неё свои комиссии

Клиент выбирает одну конкретную программу и ревизию:

```text
--fee-payer sponsor --fee-program <SPONSOR_ACCOUNT_I105>/<NAME> --fee-program-revision 1
```

Если спонсор не может заплатить, транзакция отклоняется. Реестр никогда не списывает комиссию с пользователя вместо спонсора.

На этой странице показаны два распространённых шаблона:

- **Бесплатная запись для пользователей**: спонсор платит XOR, а пользователь не платит ничего.
- **Комиссии в локальном токене**: пользователь платит спонсору в токене приложения, а спонсор платит сети в XOR.

::: warning Спонсирование работает только в глобальном реестре
Используйте это руководство, если ваше пространство данных — полоса публичной сети, например полоса `restricted` в Taira. Комиссии за её транзакции платятся в XOR этой сети.

Приватное пространство данных, у которого есть собственный корень реестра, задаёт собственную валюту комиссий, существующую только внутри него, и отклоняет программы спонсирования. Его пользователи должны иметь эту валюту.
:::

Сначала используйте Taira или приватную тестовую сеть. Новое приватное пространство данных требует действий оператора и решения управления; конфигурация клиента его не создаёт.

## Примеры значений {#example-values}

В командах ниже используются такие подстановочные значения:

```bash
export DATASPACE="team"
export USER="<USER_ACCOUNT_I105>"
export SPONSOR="<SPONSOR_ACCOUNT_I105>"
export TREASURY="<TREASURY_ACCOUNT_I105>"
export XOR_ASSET="xor#universal"
export PROGRAM="wallet_payments"
export PROGRAM_ID="$SPONSOR/$PROGRAM"
export BILLING_DOMAIN="billing.team"
export LOCAL_FEE_ASSET="usage#billing.team"
export LOCAL_FEE_ASSET_ID="<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
export USER_ALIAS="alice@team"
```

Используйте канонические ID аккаунтов I105, если только в вашем развёртывании нет активных псевдонимов для тех же аккаунтов.

## 1. Подготовка пространства данных {#_1-prepare-the-dataspace}

Начните с настройки каталога и маршрутизации приватного пространства данных, описанной в разделе [Подключение к пространствам данных SORA Nexus](/ru/get-started/sora-nexus-dataspaces.md#_8-provision-a-new-dataspace). Фрагмент конфигурации для оператора выглядит так:

```toml
[[nexus.lane_catalog]]
index = 5
alias = "team-private"
description = "Private team lane"
dataspace = "team"
visibility = "restricted"
metadata = {}

[[nexus.dataspace_catalog]]
alias = "team"
manifest_hash = "<32_BYTE_DATASPACE_MANIFEST_HASH_HEX>"
description = "Private team dataspace"
fault_tolerance = 1

[[nexus.routing_policy.rules]]
lane = 5
dataspace = "team"
[nexus.routing_policy.rules.matcher]
account = "<TEAM_SERVICE_ACCOUNT_I105>"
description = "Route the team service account to the private dataspace"
```

Полоса бывает `public` или `restricted`. ID пространства данных выводится из `manifest_hash`. Правило маршрутизации сопоставляется с одним конкретным аккаунтом, с именем инструкции или с тем и другим.

Прежде чем переходить к транзакциям пользователей, проверьте, что:

- приватная полоса видна в ответе узла `/status`
- ваш приватный процесс подключения допускает аккаунты пользователей
- аккаунт спонсора существует
- в политике комиссий сети указан аккаунт хранения средств спонсоров (шаг 5)

## 2. Регистрация активов в пространстве данных {#_2-register-assets-in-the-dataspace}

Зарегистрируйте определения активов, которые пользователи будут держать в приватном пространстве данных, прежде чем использовать их в логике приложения. В шаблоне с комиссиями в локальном токене это руководство использует `usage#billing.team`:

```text
<asset-name>#<domain>.<dataspace>
usage#billing.team
```

Сначала настройте домен и аренду SNS, которым принадлежит пространство имён актива. Создайте для `$BILLING_DOMAIN` намерение `AliasSetupPlanRequestV1` без секретов, указав числовой ID пространства данных `team`, канонического владельца, срок аренды и защитные значения текущей котировки:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./billing-domain.intent.json \
  --plan-file ./billing-domain.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./billing-domain.plan.json
```

Затем зарегистрируйте определение актива. Канонический `--id` — это ID определения актива на уровне сети. Разработчикам и конечным пользователям в коде для пространства данных следует использовать псевдоним:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset definition register \
  --domain "$BILLING_DOMAIN" \
  --id "$LOCAL_FEE_ASSET_ID" \
  --name usage \
  --alias "$LOCAL_FEE_ASSET" \
  --scale 0
```

Выпустите или переведите локальный токен пользователю при его подключении:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  ledger asset mint \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --quantity 100
```

Проверьте баланс пользователя:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

Используйте тот же шаблон для активов приложения в пространстве данных. Регистрируйте по одному определению актива на каждый токен, давайте каждому псевдоним в пространстве данных и обращайтесь в коде SDK к псевдониму, а не записывайте канонические ID определений активов прямо в код.

## 3. Регистрация псевдонимов пользователей {#_3-register-user-aliases}

Аккаунты по-прежнему обозначаются каноническими ID аккаунтов I105. Имена, которые видят пользователи, — это псевдонимы аккаунтов, и они должны быть неконфиденциальными публичными именами, например `alice@team` или `alice@members.team`. Не используйте в качестве псевдонимов номера телефонов или адреса электронной почты. Для них предназначен процесс с приватными идентификаторами из следующего раздела.

Для настройки псевдонимов используется тот же декларативный планировщик, что и для настройки доменов. Пусть SDK или сервис подключения создаст намерение `AliasSetupPlanRequestV1` без секретов, в котором запись псевдонима аккаунта указывает на `$USER`, выбирает основную роль, закрепляет числовой ID пространства данных и содержит защитные значения текущей котировки аренды. Затем спланируйте и примените его как одну атомарную транзакцию:

```bash
iroha --config ./operator.client.toml \
  app alias setup plan \
  --intent-file ./user-alias.intent.json \
  --plan-file ./user-alias.plan.json

iroha --config ./operator.client.toml \
  --fee-payer authority \
  app alias setup apply --plan-file ./user-alias.plan.json
```

Если пользователь не должен платить XOR, используйте одобренный сервис подключения с поддержкой спонсирования, чтобы собрать и отправить транзакцию настройки. Не разделяйте получение аренды и привязку псевдонима на независимые транзакции приложения.

Когда псевдоним привязан, проверьте его через CLI:

```bash
iroha --config ./operator.client.toml \
  app alias resolve --alias "$USER_ALIAS"

iroha --config ./operator.client.toml \
  app alias by-account \
  --account-id "$USER" \
  --dataspace "$DATASPACE"
```

Для создания новых аккаунтов лучше использовать сервис подключения, который собирает `NewAccount` со стабильным `uaid` и, при необходимости, начальным `label`. Простая команда `account register --id` регистрирует только канонический ID аккаунта.

## 4. Конфиденциальность номеров телефонов и адресов электронной почты {#_4-keep-phone-numbers-and-email-addresses-private}

Псевдоним аккаунта — это публичное имя, поэтому он не должен содержать личный номер телефона или адрес электронной почты. Не помещайте личные контактные данные в метаданные транзакций, журналы и мировое состояние.

Если пользователей нужно находить по номеру телефона или адресу электронной почты, используйте [привязку идентификатора RAM-LFE](/ru/blockchain/ram-lfe.md#claim-an-identifier). Она хранит в реестре только непрозрачный идентификатор, но владелец политики и обслуживающий узел видят исходное значение. Привязки по зашифрованному вводу недоступны. Спонсирование комиссий не зависит от этого шага.

## 5. Проверка политики комиссий {#_5-check-the-fee-policy}

Комиссии относятся к состоянию цепочки, а не к конфигурации узла. Генезис задаёт один пользовательский параметр с именем `root_fees_v1`:

| Поле | Описание |
| ----------------------------------------- | ------------------------------------------------------------ |
| `fee_asset_id` | Валюта комиссий. В глобальном реестре это XOR сети |
| `fee_sink_account_id` | Аккаунт, который получает комиссии, если они переводятся, а не уничтожаются |
| `sponsor_vault_custody_account_id` | Аккаунт, на котором хранятся балансы всех программ спонсирования |
| `successful_claim_fee_exempt_authorities` | Аккаунты, которые не платят комиссию за успешное публичное получение XOR |
| `base_fee` | Плата за каждую обычную транзакцию |
| `per_byte_fee` | Плата за каждый байт подписанной транзакции |
| `per_instruction_fee` | Плата за каждую нативную инструкцию |
| `per_gas_unit_fee` | Плата за каждую единицу измеренного газа исполнения |

Шаблон генезиса Nexus задаёт `per_instruction_fee` равным `0.001`, `per_gas_unit_fee` — `0.00005`, а две другие ставки — `0`. Управление может менять ставки и аккаунт-получатель; изменение действует со следующего блока. Валюту и аккаунт хранения средств спонсоров после генезиса изменить нельзя.

Сетевая комиссия уничтожается. Успешная транзакция платит за выполненную работу и никогда не больше подписанного лимита. Транзакция, отклонённая во время исполнения, тоже платит за свою работу. Транзакция, не прошедшая допуск, не платит ничего.

## 6. Создание спонсора и внесение средств {#_6-create-and-fund-the-sponsor}

При необходимости сгенерируйте пару ключей спонсора:

```bash
kagami keys --algorithm ed25519 --out-dir ./fee-sponsor-key
```

Преобразуйте открытый ключ в формат аккаунта вашей сети:

```bash
iroha tools address convert \
  --network-prefix <CHAIN_DISCRIMINANT> \
  <SPONSOR_ED25519_PUBLIC_KEY_HEX>
```

Зарегистрируйте аккаунт спонсора через ваш приватный процесс подключения:

```bash
iroha --config ./operator.client.toml \
  --fee-payer authority \
  account register --id "$SPONSOR"
```

Отправьте спонсору XOR из казначейства, с аккаунта получения средств или с другого аккаунта со средствами:

```bash
iroha --config ./treasury.client.toml \
  --fee-payer authority \
  ledger asset transfer \
  --definition-alias "$XOR_ASSET" \
  --account "$TREASURY" \
  --to "$SPONSOR" \
  --quantity 1000
```

Для репетиций в Taira используйте публичный кран, как показано в разделе [Получение тестовых XOR в Taira](/ru/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira).

### Создание ревизии {#write-the-revision}

Сохраните правила и лимиты в файле `revision.json`. Эта ревизия оплачивает переводы токена приложения и сообщения журнала, причём только для подключённых пользователей:

```json
{
  "program_id": {
    "sponsor": "<SPONSOR_ACCOUNT_I105>",
    "name": "wallet_payments"
  },
  "revision": 1,
  "eligibility": { "mode": "enrolled_only", "value": null },
  "rules": [
    {
      "id": "app_writes",
      "effect": { "effect": "allow", "value": null },
      "selectors": [
        {
          "kind": "native_instruction",
          "value": {
            "wire_id": "iroha.transfer",
            "asset_definition_id": "<LOCAL_FEE_ASSET_DEFINITION_BASE58>"
          }
        },
        {
          "kind": "native_instruction",
          "value": { "wire_id": "iroha.log" }
        }
      ]
    }
  ],
  "asset_budgets": [
    {
      "asset_definition_id": "<XOR_ASSET_DEFINITION_BASE58>",
      "per_transaction": "1",
      "per_block": "20",
      "per_program_epoch": "500",
      "per_beneficiary_epoch": "10",
      "reserve_floor": "50",
      "epoch_length_blocks": 3600
    }
  ]
}
```

- Правило перечисляет точные операции. Подстановочных знаков нет, а совпавшее запрещающее правило важнее разрешающего. Селекторы могут также указывать развёрнутый контракт с хешем его кода и точками входа, точный хеш программы IVM или операции с мультиподписью.
- `per_transaction` — наибольшая стоимость одной транзакции. Остальные лимиты относятся к блоку, ко всей программе и к одному пользователю за эпоху длиной `epoch_length_blocks`. Все четыре должны быть больше нуля.
- `reserve_floor` — баланс, который нельзя тратить на спонсирование.
- Ревизию нельзя редактировать. Чтобы изменить правило или лимит, подготовьте ревизию 2.

### Создание, пополнение и активация программы {#create-fund-and-activate-the-program}

Спонсор подписывает эти пять инструкций в указанном порядке. В CLI нет отдельной команды для них, поэтому в примере используется SDK для Python:

```python
from pathlib import Path

from iroha_python import (
    Instruction,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

program_id = f"{sponsor_account_id}/wallet_payments"
network = {"chain_discriminant": chain_discriminant}

draft = TransactionDraft(
    TransactionConfig(
        chain_discriminant=chain_discriminant,
        network_id=network_id,
        authority=sponsor_account_id,
        fee_payment=authority_fee_payment(charge_limits=[]),
    )
)
draft.add_instruction(
    Instruction.create_fee_sponsor_program(
        sponsor_account_id, payout_account_id, "wallet_payments", **network
    )
)
draft.add_instruction(
    Instruction.stage_fee_sponsor_program_revision(
        Path("revision.json").read_text(encoding="utf-8"), **network
    )
)
draft.add_instruction(
    Instruction.fund_fee_sponsor_program(
        program_id, xor_asset_definition_id, "500", **network
    )
)
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
draft.add_instruction(
    Instruction.activate_fee_sponsor_program_revision(
        program_id, 1, activate_at_height, **network
    )
)

envelope, quote = draft.quote_and_sign(client, sponsor_private_key)
client.submit_transaction_envelope(envelope)
```

`payout_account_id` — единственный аккаунт, на который можно вывести средства из фонда. Он должен быть зарегистрирован, и позже изменить его нельзя. `activate_at_height` — самый ранний блок, с которого ревизия может вступить в силу. Активация отклоняется, если у программы нет ни одного подключённого пользователя и она не назначена программой по умолчанию для пространства данных или если в её фонде меньше суммы `reserve_floor` и `per_transaction`.

Спонсор может делегировать эту работу. `CanManageFeeSponsorProgram` позволяет другому аккаунту управлять всеми программами одного спонсора. `CanEnrollFeeSponsorProgram` позволяет аккаунту подключать и отключать пользователей одной программы. Выводить средства может только сам спонсор.

## 7. Подключение пользователя {#_7-enroll-a-user}

Подключайте к программе каждый следующий аккаунт пользователя, например из вашего сервиса подключения:

```python
draft.add_instruction(
    Instruction.enroll_fee_sponsor_beneficiary(
        program_id, user_account_id, **network
    )
)
```

ID аккаунта можно подключить ещё до создания самого аккаунта. Тогда его первая спонсируемая транзакция может его зарегистрировать, если какое-либо правило разрешает эту инструкцию. Подключение не даёт разрешения на выполнение каких-либо инструкций.

Чтобы охватить всех, чьи транзакции направляются в ваше пространство данных, задайте в ревизии режим доступа `enrolled_or_route_default` и попросите операторов указать программу в каталоге пространств данных:

```toml
[[nexus.dataspace_catalog]]
alias = "team"
fee_sponsor_program_id = "<SPONSOR_ACCOUNT_I105>/wallet_payments"
```

Для сервисов подключения записывайте в журнал:

- аккаунт пользователя
- программу спонсирования и ревизию
- пространство данных или приложение
- заявка на одобрение или решение управления

## 8. Отправка спонсируемой транзакции {#_8-submit-a-sponsored-transaction}

Выберите программу с помощью глобальных параметров комиссии:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  tx ping --msg "sponsored private-dataspace write"
```

Каждая отправка проходит в одной и той же последовательности. CLI и вспомогательные функции SDK выполняют её за вас:

1. Соберите точную неподписанную транзакцию с программой и ревизией.
2. Подпишите запрос `POST /v1/fees/quote` ключом пользователя. Узел вернёт сборы, оставшуюся ёмкость программы и максимум для каждого сбора.
3. Укажите эти максимумы в транзакции, подпишите её и отправьте.

Оценка не резервирует деньги. Узел проверяет всё снова, когда допускает транзакцию, и затем резервирует подписанный максимум, пока блок не станет окончательным.

| SDK | Выбор спонсора | Оценка и подпись | Чтение программы |
| ---------- | -------------------------------------------------------- | ------------------------- | ---------------------------- |
| Rust | `FeePaymentIntent::sponsor` | `quote_fees` | `find_fee_sponsor_program_by_id` |
| Python | `sponsor_fee_payment` | `TransactionDraft.quote_and_sign` | `get_fee_sponsor_program` |
| JavaScript | `feePayment: { payer: "sponsor", programId, programRevision }` | `quoteAndSignTransaction` | `findFeeSponsorProgramById` |

Не помещайте настройки комиссии в метаданные транзакции. Ключи `fee_sponsor`, `gas_asset_id` и `gas_limit` отклоняются.

## Шаблон 1: пользователи не платят комиссию {#pattern-1-users-pay-no-fees}

Используйте этот шаблон, когда все сетевые комиссии берёт на себя приложение или оператор.

Контрольный список разработчика:

1. Не меняйте обычную полезную нагрузку транзакции пользователя.
2. Выберите программу спонсирования и ревизию в качестве плательщика комиссии.
3. Получите оценку комиссии, затем подпишите транзакцию от имени пользователя.
4. Отправьте транзакцию по маршруту приватного пространства данных.

Аккаунту пользователя не нужен баланс XOR. В фонде программы сверх `reserve_floor` должно оставаться достаточно XOR, чтобы покрыть комиссии.

## Шаблон 2: пользователи платят локальным токеном {#pattern-2-users-pay-a-local-token}

Используйте этот шаблон, когда пользователи не должны держать XOR, но пространству данных всё же нужна внутренняя комиссия приложения, списание кредитов или токен квоты.

В этом шаблоне локальный токен — это платёж приложению, а не актив для сетевой комиссии. Сетевую комиссию по-прежнему платит спонсор в XOR.

Например, используйте локальный токен в приватном пространстве данных:

```text
usage#billing.team
```

Выдавайте пользователям `usage#billing.team` при подключении, продлении подписки или выделении квоты. Затем сделайте транзакцию пользователя атомарной:

1. переведите локальные токены от пользователя спонсору
2. выполните запрошенную операцию приложения
3. выберите программу спонсирования, чтобы XOR платил спонсор

Минимальная проверка через CLI — это просто перевод локального токена, комиссию за который спонсор платит в XOR:

```bash
iroha --config ./alice.client.toml \
  --fee-payer sponsor \
  --fee-program "$PROGRAM_ID" \
  --fee-program-revision 1 \
  ledger asset transfer \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER" \
  --to "$SPONSOR" \
  --quantity 1
```

В реальном приложении не отправляйте платёж в локальном токене отдельной транзакцией без гарантии исполнения. Соберите одну подписанную транзакцию, которая содержит и платёж, и бизнес-инструкцию, или предоставьте точку входа контракта, которая списывает локальный токен до выполнения бизнес-операции.

Храните правила пересчёта в приложении или контракте:

- сколько единиц локального токена стоит каждая операция
- как поступления локального токена соотносятся с пополнениями XOR спонсора
- что происходит, когда баланс пользователя слишком мал
- что происходит, когда фонд или бюджет программы исчерпан

Каждая инструкция в транзакции, включая перевод токена, должна соответствовать разрешающему правилу ревизии программы.

## Диагностика неудачных спонсируемых транзакций {#debug-failed-sponsored-transactions}

Отказ содержит стабильный код, признак того, поможет ли повторная попытка, высоту реестра, а также программу и ревизию:

| Код | Что проверить |
| --- | --- |
| `program_not_found`, `revision_not_found` | ID программы или номер ревизии в запросе. |
| `program_not_active`, `revision_not_active` | Программа подготовлена, приостановлена или закрывается, либо активна другая ревизия. |
| `beneficiary_not_eligible` | Пользователь не подключён, а у маршрута нет подходящей программы по умолчанию. |
| `operation_not_allowed`, `operation_denied` | Инструкции не соответствует ни одно разрешающее правило или соответствует запрещающее. |
| `fee_asset_not_covered` | В ревизии нет бюджета для валюты комиссии. |
| `program_transaction_limit_exceeded` | Комиссия больше `per_transaction`. |
| `program_block_budget_exhausted` | Дождитесь следующего блока. |
| `program_epoch_budget_exhausted`, `beneficiary_epoch_budget_exhausted` | Дождитесь следующей эпохи или активируйте ревизию с более высоким лимитом. |
| `vault_insufficient` | Пополните программу. Баланс должен оставаться выше `reserve_floor`. |
| `signed_limit_exceeded` | Запросите новую оценку и подпишите снова. |
| `invalid_program_configuration` | У пространства данных собственный корень реестра, или запись программы недействительна. |

При отладке шаблона 2 проверьте также свободные XOR спонсора, которыми вы пополняете фонд, и баланс токенов пользователя:

```bash
iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$XOR_ASSET" \
  --account "$SPONSOR"

iroha --config ./operator.client.toml \
  ledger asset get \
  --definition-alias "$LOCAL_FEE_ASSET" \
  --account "$USER"
```

## Управление спонсором {#operate-the-sponsor}

Относитесь к аккаунту спонсора как к казначейскому:

- используйте разные ключи спонсора для тестовой сети, предпромышленной среды и основной сети
- настройте оповещение до того, как баланс фонда снизится до `reserve_floor`
- задайте лимиты по измеренному трафику, с низким значением `per_beneficiary_epoch`
- ограничивайте частоту спонсируемых операций записи в приложении или шлюзе
- отключайте пользователей от программы, когда они покидают пространство данных
- сверяйте хеши транзакций пользователей, платежи в локальном токене и квитанцию о комиссии в результате каждой транзакции

Одного пользователя можно остановить инструкцией `UnenrollFeeSponsorBeneficiary`. Всю программу останавливает `PauseFeeSponsorProgram`:

| Инструкция | Действие |
| ----------------------------- | ------------------------------------------------------------------- |
| `PauseFeeSponsorProgram` | Отклоняет новое спонсирование. Средства из фонда можно вывести |
| `BeginCloseFeeSponsorProgram` | Начинает закрытие приостановленной программы |
| `WithdrawFeeSponsorProgram` | Переводит баланс фонда на аккаунт выплат приостановленной или закрывающейся программы |
| `CloseFeeSponsorProgram` | Закрывает программу навсегда. Её имя нельзя использовать снова |

В SDK для Python для каждой из них есть функция построения, например `Instruction.pause_fee_sponsor_program`.

## Связанные страницы {#related-pages}

- [Подключение к пространствам данных SORA Nexus](/ru/get-started/sora-nexus-dataspaces.md)
- [Работа с Iroha 3 через CLI](/ru/get-started/operate-iroha-via-cli.md)
- [Активы](/ru/blockchain/assets.md)
- [Разрешения](/ru/blockchain/permissions.md)
- [Токены разрешений](/ru/reference/permissions.md)
