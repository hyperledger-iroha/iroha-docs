---
translation_locale: ru
translation_source: /guide/tutorials/python.md
translation_source_hash: 859d622bdf81a15060ee6ea7f54e8462f6451ccb8022ad642cacca76ee22a4d8
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Python {#python}

[Выполнить перевод](/ru/guide/tutorials/index.md#run-the-transfer)

`iroha-python` — это SDK для Python. Используйте его, чтобы читать состояние реестра, собирать и подписывать транзакции, ждать окончательности и получать события потоком. Нужен Python 3.10 или новее. Соберите его из той же ревизии исходного кода, что и узел, чтобы формат передачи у них совпадал.

Раздел [Быстрый старт](#quickstart) рассчитан на локальную сеть. Последующие примеры обращаются к публичной сети Taira по адресу `https://taira.sora.org`. Маршрут может быть доступен только для чтения и всё же требовать каноническую подпись аккаунта или подпись оператора для точно указанной сети; такие примеры отмечены отдельно. Примеры, которые изменяют данные, — это шаблоны транзакций. Чтобы их можно было отправить, нужны реальный полномочный аккаунт Taira, закрытый ключ, типизированное намерение оплаты комиссии, достаточно тестовых XOR и аутентификация, которой требует целевой маршрут.

Используйте примеры в таком порядке:

| Этап | Можно запускать в публичной Taira? | Что нужно |
| --------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Анонимные вызовы чтения | Да | Установленные пакеты wheel SDK и доступ к сети |
| Чтение с аутентификацией аккаунта или оператора | Только с собственной допущенной идентичностью | Точный `NetworkId` сети Taira и соответствующий ключ аккаунта или оператора |
| Локальное подписание и построители инструкций | Сетевых вызовов нет до `submit()` | Нативное расширение и ваш ключевой материал |
| Изменяющие состояние транзакции и вызовы сервисов | Только с собственным аккаунтом со средствами | Полномочный аккаунт, закрытый ключ, точный `NetworkId` сети Taira, типизированное намерение оплаты комиссии, баланс актива для комиссии и токены маршрутов |
| Кодеки кадров Connect, криптография и вспомогательные функции GPU | Только локально | Нативное расширение; для функций GPU также нужен бэкенд с поддержкой CUDA |

## Установка {#install}

Соберите оба пакета wheel из корня репозитория Iroha на той ревизии, на которой работает ваш узел. Для нативного пакета wheel нужен закреплённый набор инструментов Rust:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r python/iroha_python/requirements-ci.lock
cd python/iroha_native
IROHA_PYTHON_SKIP_RUNTIME_LINK=1 maturin build --release --out ../../dist/python-native
cd ../..
python -m pip install --no-build-isolation python/norito_py python/iroha_torii_client
python -m pip wheel --no-build-isolation --no-deps python/iroha_python -w dist/python-sdk
python -m pip install dist/python-native/*.whl dist/python-sdk/*.whl
```

Для потоковой передачи через WebSockets также нужен пакет `websocket-client`, который устанавливается вместе с дополнением `ws`. Проверьте, что нативные экспорты загружаются:

```bash
python - <<'PY'
from iroha_python import Instruction, generate_ed25519_keypair

print(Instruction)
print(generate_ed25519_keypair().public_key.hex())
PY
```

Конструкторам аккаунтов, точным анализаторам I105, построителям инструкций, подписанию, криптографии, нативным вспомогательным функциям SoraFS, вспомогательным функциям GPU и кодекам кадров Connect нужен нативный пакет wheel. Проверка аккаунта принимает все алгоритмы ключей этого релиза и полные взвешенные политики мультиподписи; пробелы по краям и некорректные ключи она отклоняет. Если нативной проверки нет, возникает явная ошибка. Отдельный пакет `iroha-torii-client` может выполнять анонимные HTTP-запросы без нативного пакета wheel, но для операций с аккаунтами он ему всё равно нужен.

## Быстрый старт {#quickstart}

Эта программа использует переменные из раздела [Подготовка локальной сети](/ru/guide/tutorials/index.md#prepare-a-local-network).

### Подключение {#connect}

```python
import os

from iroha_python import (
    Ed25519KeyPair,
    F,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
    create_torii_client,
)

CHAIN_DISCRIMINANT = 753

network_id = NetworkId.parse(os.environ["IROHA_NETWORK_ID"])
pair = Ed25519KeyPair.from_private_key_hex(os.environ["IROHA_PRIVATE_KEY_HEX"])
account_id = pair.account_id(discriminant=CHAIN_DISCRIMINANT)

client = create_torii_client(
    os.environ["IROHA_TORII_URL"],
    local_signing_context=LocalSigningContext(network_id),
    canonical_request_auth=ToriiCanonicalRequestAuth(
        network_id=network_id.literal,
        account_id=account_id,
        signer=pair.sign,
        public_key=pair.public_key,
    ),
    chain_discriminant=CHAIN_DISCRIMINANT,
)
```

`chain_discriminant` — это число, которое ID аккаунтов содержат в качестве префикса адреса. В сгенерированной локальной сети это 753, а в Taira — 369.

### Чтение {#read}

```python
status = client.request_json("GET", "/status", expected_status=(200,))
print("block", status["blocks"])

for holding in client.accounts.assets(account_id).iter(limit=100):
    print(holding.asset, holding.quantity)

definition = os.environ["IROHA_ASSET_DEFINITION"]
print("balance", client.asset_balance(account_id, definition))
```

### Отправка и подтверждение {#submit-and-confirm}

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=network_id,
        authority=account_id,
        fee_payment=authority_fee_payment(
            charge_limits=[{"kind": "nexus", "asset_definition_id": definition, "max_amount": "1"}]
        ),
        chain_discriminant=CHAIN_DISCRIMINANT,
    )
)
draft.transfer_asset_quantity(
    f"{definition}#{account_id}", "1", os.environ["IROHA_RECIPIENT"]
)

envelope = draft.sign(pair.private_key)
tx_hash = envelope.hash_hex()
print("submitting", tx_hash)

final = client.submit_transaction_envelope_and_wait(envelope, timeout=60)
print("applied in block", final["status"]["block_height"])
```

`quote_and_sign` требует HTTPS. В этой локальной сети с HTTP параметр `charge_limits` ограничивает комиссию суммой в 1 XOR. Подпишите транзакцию с этим лимитом с помощью `draft.sign` и закрытого ключа Ed25519.

`submit_transaction_envelope_and_wait` возвращает управление, когда транзакция получает статус `Applied`. Сохраните хеш до отправки. Если соединение прервалось или истекло время ожидания, прочитайте статус ещё раз, а не отправляйте новую транзакцию:

```python
print(client.get_transaction_status(tx_hash))
```

### Потоковое получение событий {#stream-events}

::: warning
Поток передаёт только текущие события. Он не отправляет те, что произошли до его открытия, поэтому откройте его в другом потоке выполнения до отправки транзакции.
:::

```python
watch = (F.tx_hash == tx_hash) & F.tx_status.in_("Approved", "Rejected")

for event in client.stream_events(filter=watch, timeout=60, max_retries=0):
    print(event.hash, event.status, event.rejection_code)
    break
```

### Обработка ошибок {#handle-errors}

| Исключение | Значение |
| --- | --- |
| `ToriiError` | Torii отклонил запрос. Прочитайте `status`, `code`, `message` и `reject_code`. |
| `ToriiQueryError`, `ListQueryError` | Запрос к коллекции недействителен. |
| `TransactionStatusError` | Транзакция отклонена, или срок её действия истёк. Прочитайте `hash_hex` и `status`. |
| `SseStreamError` | Поток событий завершился с ошибкой. Прочитайте `code` и `dropped_messages`. |

У ошибки, возникшей после отправки подписанной транзакции, есть атрибут `signed_transaction_hash_hex`. По нему можно узнать результат.

## Общая настройка {#shared-setup}

Используйте эту подготовку для шаблонов, которые изменяют состояние. Перед отправкой замените все заполнители полномочным аккаунтом Taira, закрытым ключом, токеном и ID активов и аккаунтов из вашего развёртывания.

`authority` — это аккаунт, который подписывает транзакцию, и `private_key` должен ему соответствовать. Примеры выводят ID аккаунта из ключа. Транзакции привязаны к точному `NetworkId` сети Taira, выведенному из генезиса; UUID цепочки — это метка развёртывания, а не идентификатор для транзакций. Для комиссий используются типизированное намерение оплаты и точная актуальная оценка, независимо от метаданных приложения. Заполнители ниже намеренно недействительны, чтобы их нельзя было отправить случайно.

При сбросе Taira меняется ID сети. Сравните своё значение с тем, которое сообщает сеть, и с объявлением оператора:

```bash
curl -fsS https://taira.sora.org/v1/accounts/capabilities \
  -H 'Accept: application/json' \
  | jq '{network_id, network_prefix}'
```

```python
from iroha_python import (
    Ed25519KeyPair,
    Instruction,
    LocalSigningContext,
    NetworkId,
    ToriiClient,
    ToriiCanonicalRequestAuth,
    TransactionConfig,
    TransactionDraft,
    authority_fee_payment,
)

TORII_URL = "https://taira.sora.org"
# The network_id that the command above prints. It starts with "hash:".
TAIRA_NETWORK_ID = NetworkId.parse("<TAIRA_NETWORK_ID>")
TAIRA_DISCRIMINANT = 369
AUTH_TOKEN = None

# Replace these placeholders with the real signing keys for your accounts.
alice_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<alice-private-key-hex>"))
bob_pair = Ed25519KeyPair.from_private_key(bytes.fromhex("<bob-private-key-hex>"))

# The authority string must identify the same account as the private key.
alice = alice_pair.account_id(discriminant=TAIRA_DISCRIMINANT)
bob = bob_pair.account_id(discriminant=TAIRA_DISCRIMINANT)

canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=alice,
    signer=alice_pair.sign,
    public_key=alice_pair.public_key,
)

# An asset definition ID is a Base58 string. A balance adds the owner's account.
ROSE_DEFINITION = "<rose-asset-definition-id>"
ROSE_ASSET = f"{ROSE_DEFINITION}#{alice}"
WONDERLAND = "wonderland.universal"
BADGE_NFT = f"badge${WONDERLAND}"

APP_METADATA = {"source": "python-docs"}
# Torii replaces the empty maxima with an exact, validated live fee quote before
# anything is signed. The payer remains the transaction authority.
BASE_FEE_PAYMENT = authority_fee_payment(charge_limits=[])

client = ToriiClient(
    TORII_URL,
    local_signing_context=LocalSigningContext(TAIRA_NETWORK_ID),
    canonical_request_auth=canonical_auth,
    auth_token=AUTH_TOKEN,
    chain_discriminant=TAIRA_DISCRIMINANT,
)


def submit(*instructions):
    draft = TransactionDraft(
        TransactionConfig(
            network_id=TAIRA_NETWORK_ID,
            authority=alice,
            fee_payment=BASE_FEE_PAYMENT,
            chain_discriminant=TAIRA_DISCRIMINANT,
            metadata=APP_METADATA,
        )
    )
    draft.extend_instructions(instructions)

    # Freeze one payload, obtain its exact fee limits, and sign that same payload.
    envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
    status = client.submit_transaction_envelope_and_wait(envelope)
    return envelope, fee_quote, status
```

Вызовы `Instruction.*` только создают полезные нагрузки инструкций. Именно в `submit()` SDK получает актуальную оценку комиссии, подписывает точную полезную нагрузку с этой оценкой, отправляет её в Torii и ждёт статуса.

## Комиссии и газ {#fees-and-gas}

Для транзакций записи нужны типизированный `FeePaymentIntent` и пополненный баланс актива для комиссии. В Taira публичный кран выдаёт тестовые XOR. Python SDK отправляет неизменную неподписанную полезную нагрузку в Torii, чтобы получить точную оценку комиссии, проверяет, что в оценке не подменены плательщик или полезная нагрузка, и подписывает намерение с этой оценкой. Не указывайте выбор комиссии в метаданных транзакции.

Приведённая выше вспомогательная функция `submit()` начинает с намерения, по которому платит полномочный аккаунт и в котором лимиты списания намеренно пусты. Перед подписанием `quote_and_sign()` заполняет их по актуальной оценке:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=authority_fee_payment(charge_limits=[]),
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata={"source": "python-fee-example"},
    )
)
draft.add_instruction(
    Instruction.set_account_key_value(
        alice,
        "python_fee_example",
        "ready",
    )
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
status = client.submit_transaction_envelope_and_wait(envelope)

for limit in fee_quote["intent"]["value"]["charge_limits"]:
    print(limit["asset_definition_id"], limit["max_amount"])
```

Прежде чем отправлять изменения, убедитесь, что у полномочного аккаунта достаточно актива для оплаты комиссии. ID актива зависит от сети; в Taira это XOR:

```python
FEE_ASSET_DEFINITION = "6TEAJqbb8oEPmLncoNiMRbLEK6tw"

# Fail before submitting if the signer cannot pay the fee.
if client.asset_balance(alice, FEE_ASSET_DEFINITION) == 0:
    raise RuntimeError("fund the authority account with the Taira fee asset first")
```

Проверьте, что в актуальной оценке комиссия взимается в `FEE_ASSET_DEFINITION`; транзакция не выбирает этот актив через метаданные.

Метаданные приложения необязательны и не влияют на комиссию:

```python
APP_METADATA = {"source": "python-docs"}

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
```

Транзакцию нельзя отправлять, если вы не указали намерение оплаты комиссии, приняли оценку в неожиданном активе, изменили полезную нагрузку после оценки или подписали её аккаунтом без средств.

## Анонимное чтение из Taira {#anonymous-taira-reads}

Эти вызовы используют маршруты Taira, для которых каталог допускает анонимное чтение:

```python
public_client = create_torii_client("https://taira.sora.org", chain_discriminant=369)

# Use raw requests for endpoints that do not need a typed wrapper.
status = public_client.request_json("GET", "/status", expected_status=(200,))
parameters = public_client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Collections parse pages and records into dataclasses.
accounts = public_client.accounts.list(limit=1)
domains = public_client.domains.list(limit=1)
definitions = public_client.asset_definitions.list(limit=1, include_total=True)

# These calls inspect live node subsystems without mutating state.
time_now = public_client.get_time_now()

print(status["build"]["version"])
print(parameters["sumeragi"]["block_cadence_ms"])
print(len(accounts.items), len(domains.items), definitions.total)
print(time_now.now_ms)
```

Поле `total` есть у страницы, только если в запросе задано `include_total=True`.

Для `/v1/time/status` и каждого операторского снимка `/v1/sumeragi/*` нужна подпись оператора для точной сети, хотя состояние они не меняют. Используйте `request_json("GET", "/status")`, чтобы анонимно получить статус узла, а для диагностики консенсуса или локальных часов узла — описанную ниже настройку оператора. Статус сеанса Connect — это отдельный маршрут протокола, для которого нужен токен управления этого сеанса.

## Построители инструкций {#instruction-builders}

SDK предоставляет типизированные построители для самых распространённых семейств инструкций. Другие инструкции можно [импортировать](#json-escape-hatch) из CLI или другого SDK. Следующие фрагменты — это шаблоны транзакций, которые изменяют реестр. В публичную тестовую сеть Taira они не отправлялись, потому что для этого нужен подписывающий аккаунт.

Если есть типизированные вспомогательные функции, используйте их: они нормализуют значения Python и сразу сообщают об ошибке, если форма данных недействительна. Используйте `Instruction.from_json`, только если вам нужен вариант инструкции, для которого в Python нет вспомогательной функции.

| Семейство инструкций | Интерфейс Python |
| --- | --- |
| Регистрация | `register_account`, `register_asset_definition`, `register_dataspace_asset_definition`, `register_rwa`, `register_time_trigger`, `register_precommit_trigger`, `register_scheduled_contract_call`; `register_domain` зарезервирован для инструментов генезиса и начальной настройки |
| Отмена регистрации | `unregister_trigger` |
| Выпуск и уничтожение | `mint_asset_quantity`, `burn_asset_quantity`, `mint_trigger_repetitions`, `burn_trigger_repetitions` |
| Перевод и передача | `transfer_asset_quantity`, `transfer_asset_batch`, `transfer_domain`, `transfer_asset_definition`, `transfer_nft`, `transfer_rwa`, `force_transfer_rwa` |
| Метаданные и средства контроля | `set_account_key_value`, `remove_account_key_value`, `set_asset_transfer_availability`, `set_rwa_controls`, `set_rwa_key_value`, `remove_rwa_key_value` |
| Разрешения | `grant_account_permission`, `revoke_account_permission` |
| Жизненный цикл RWA | `merge_rwas`, `redeem_rwa`, `freeze_rwa`, `unfreeze_rwa`, `hold_rwa`, `release_rwa` |
| ExecuteTrigger | `execute_trigger` |
| Расширения РЕПО и расчётов | `repo_initiate`, `repo_unwind`, `repo_margin_call`, `settlement_dvp`, `settlement_pvp` |
| Встроенные блокировки активов | `open_asset_lock`, `drawdown_asset_lock`, `cancel_asset_lock`, `expire_asset_lock`, а также вспомогательные методы клиента `*_and_wait` |
| Условный эскроу | `open_conditional_escrow`, `attest_escrow_condition`, `expire_conditional_escrow`, а также вспомогательные методы клиента `*_and_wait` |
| Вызовы контрактов | `TransactionDraft.add_contract_call` |
| Роли, регистрация NFT, параметры и другие варианты | `Instruction.from_json` с закодированной инструкцией |

Об условных платежах в стиле эскроу см. [Встроенный эскроу активов](/ru/blockchain/escrow.md#python-asset-locks). В Python есть вспомогательные функции для обычных блокировок активов и условного эскроу, но не для эскроу на торговой площадке.

### Настройка доменов, затем регистрация аккаунтов и активов {#set-up-domains-then-register-accounts-and-assets}

Обычно домен создаётся через декларативный планировщик псевдонимов, чтобы аренда SNS, полномочия владельца, защитные значения котировки и состояние домена проверялись вместе. Создайте намерение `AliasSetupPlanRequestV1` без секретов с помощью своего SDK или сервиса подключения, затем используйте `iroha app alias setup plan` и `iroha app alias setup apply`. Исполнитель по умолчанию отклоняет `Instruction.register_domain` после генезиса.

Когда план настройки домена зафиксирован, зарегистрируйте объекты, принадлежащие домену. В общей сети, такой как Taira, используйте выделенные вам домен и пространство имён аккаунтов.

```python
# The domain and its SNS lease already exist before this transaction.
submit(
    Instruction.register_account(bob, {"display_name": "Bob"}),
    Instruction.register_asset_definition(
        ROSE_DEFINITION,
        owning_domain=WONDERLAND,
        balance_scope_policy="Global",
        name="Rose",
        scale=2,
        mintable="Infinitely",
        metadata={"symbol": "ROS"},
    ),
)
```

Новым определением владеет полномочный аккаунт транзакции. `balance_scope_policy` принимает `Global` или `DataspaceRestricted`. `mintable` принимает допустимые в модели данных значения `Infinitely`, `Once`, `Not` или `Limited(n)`. Для числового актива без ограничения точности не указывайте `scale`.

### Выпуск, уничтожение и перевод активов {#mint-burn-and-transfer-assets}

Эти вызовы используют существующий ID актива. Сначала зарегистрируйте определение актива, затем составьте конкретный ID актива для аккаунта, который владеет активом: `<definition-id>#<account-id>`, а для баланса, ограниченного одним пространством данных, добавьте в конец `#dataspace:<id>`.

```python
# Increase the account's asset balance.
submit(Instruction.mint_asset_quantity(ROSE_ASSET, "100.00"))

# Move part of the balance to another account.
submit(Instruction.transfer_asset_quantity(ROSE_ASSET, "25.50", bob))

# Decrease the remaining balance.
submit(Instruction.burn_asset_quantity(ROSE_ASSET, "10.00"))
```

### Передача владения {#transfer-ownership}

Передача владения меняет того, кто управляет доменом, определением актива или NFT. Используйте текущего владельца как полномочный аккаунт транзакции.

```python
# The first argument is the current owner; the last is the new owner.
submit(Instruction.transfer_domain(alice, WONDERLAND, bob))
submit(Instruction.transfer_asset_definition(alice, ROSE_DEFINITION, bob))
submit(Instruction.transfer_nft(alice, BADGE_NFT, bob))
```

### Установка и удаление метаданных {#set-and-remove-metadata}

Значения метаданных должны сериализоваться в JSON. При использовании `TransactionDraft` целевым аккаунтом по умолчанию становится полномочный аккаунт из `TransactionConfig`.

```python
# Values are encoded as JSON metadata under the target account.
submit(
    Instruction.set_account_key_value(
        alice,
        "profile",
        {"display_name": "Alice", "tier": "operator"},
    )
)

# Removing the key deletes the metadata entry from the account.
submit(Instruction.remove_account_key_value(alice, "profile"))
```

По умолчанию высокоуровневая функция черновика применяет изменения к полномочному аккаунту транзакции:

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)
# With a draft, account metadata methods default to the draft authority.
draft.set_account_key_value("nickname", "Queen Alice")
draft.remove_account_key_value("nickname")
```

### Активы реального мира {#real-world-assets}

Исполнитель по умолчанию отклоняет инструкции RWA, поэтому для этих примеров нужна сеть, исполнитель которой их допускает. См. [Активы реального мира](/ru/blockchain/rwas.md).

Вспомогательные функции RWA используют сериализуемые в JSON полезные нагрузки для метаданных конкретного актива, сведений о происхождении и политики контролирующих аккаунтов. `register_rwa` не принимает `id` и `owner`: среда выполнения сама генерирует `RwaId`, а полномочный аккаунт транзакции становится первоначальным владельцем.

```python
draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Register the lot in a domain. Store business identifiers in primary_reference
# or metadata, then query the generated RWA ID after the transaction commits.
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "commodity": "copper",
            "warehouse": "DXB-01",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": True,
            "redeem_enabled": True,
        },
    }
)
```

Когда транзакция регистрации зафиксирована, найдите сгенерированный ID с помощью `FindRwas`, `/v1/rwas`, события RWA или маршрутов обозревателя:

```python
for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.status)
```

В последующих операциях используется сгенерированный ID вида `hash$domain`:

```python
registered_rwa_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = TransactionDraft(
    TransactionConfig(
        network_id=TAIRA_NETWORK_ID,
        authority=alice,
        fee_payment=BASE_FEE_PAYMENT,
        chain_discriminant=TAIRA_DISCRIMINANT,
        metadata=APP_METADATA,
    )
)

# Transfer, hold, release, freeze, and redeem model the lot lifecycle.
draft.transfer_rwa(
    registered_rwa_id,
    quantity="10",
    destination=bob,
)
draft.hold_rwa(registered_rwa_id, quantity="5")
draft.release_rwa(registered_rwa_id, quantity="5")
draft.freeze_rwa(registered_rwa_id)
draft.unfreeze_rwa(registered_rwa_id)
draft.redeem_rwa(registered_rwa_id, quantity="1")

# RWA metadata and controls are separate from account metadata.
draft.set_rwa_key_value(registered_rwa_id, "auditor", "alice")
draft.remove_rwa_key_value(registered_rwa_id, "auditor")
draft.set_rwa_controls(
    registered_rwa_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)

# Merge consumes quantities from parent lots with the same domain and spec. The
# child lot gets a generated ID.
draft.merge_rwas(
    {
        "parents": [
            {"rwa": registered_rwa_id, "quantity": "40"},
            {
                "rwa": "fedcba9876543210fedcba9876543210"
                "fedcba9876543210fedcba9876543210$commodities.universal",
                "quantity": "60",
            },
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {"merge_reason": "same custodian and quality grade"},
    }
)

# Force transfer requires a configured controller and force_transfer_enabled.
draft.force_transfer_rwa(
    registered_rwa_id,
    quantity="1",
    destination=bob,
)
```

Полная передача может изменить `owned_by` у существующего лота. Частичные передачи и объединения создают сгенерированные дочерние лоты.

### Триггеры {#triggers}

Используйте вспомогательные функции регистрации триггеров, если исполняемая часть — это другая последовательность инструкций:

```python
# The trigger executable is just another instruction payload.
reward = Instruction.mint_asset_quantity(ROSE_ASSET, "1")

# Time triggers run on a schedule once registered.
register_hourly = Instruction.register_time_trigger(
    "hourly_reward",
    alice,
    [reward],
    start_ms=1_800_000_000_000,
    period_ms=3_600_000,
    repeats=24,
    metadata={"purpose": "docs"},
)
submit(register_hourly)

# Precommit triggers run during the transaction pipeline.
register_precommit = Instruction.register_precommit_trigger(
    "precommit_reward",
    alice,
    [reward],
    repeats=10,
    metadata={"purpose": "pipeline test"},
)
submit(register_precommit)

# Repetition changes and removal are also transactions.
submit(Instruction.mint_trigger_repetitions("hourly_reward", 5))
submit(Instruction.burn_trigger_repetitions("hourly_reward", 1))
submit(Instruction.unregister_trigger("hourly_reward"))
```

`Instruction.execute_trigger(trigger_id, args=...)` запускает только триггер, срабатывающий по вызову. Для триггеров по времени и триггеров precommit реестр отклоняет эту инструкцию. В Python нет вспомогательной функции, которая регистрирует триггер, срабатывающий по вызову, поэтому зарегистрируйте его через CLI, как показано в [рецепте о триггерах](/ru/cookbook/triggers.md).

В Torii нет маршрута, который выводит список зарегистрированных триггеров. Оператор узла может прочитать историю завершённых запусков с помощью [клиента оператора](#governance-runtime-and-admin-surfaces):

```python
runs = operator_client.list_trigger_completions(
    trigger_id="precommit_reward",
    limit=20,
)
for run in runs.items:
    print(run.block_height, run.trigger_id, run.outcome, run.message)
```

Поле `outcome` содержит `Success` или `Failure`. Чтобы запросить зарегистрированные триггеры, используйте CLI или Rust SDK.

### Инструкции РЕПО и расчётов {#repo-and-settlement-instructions}

Вспомогательные функции для соглашений РЕПО и двусторонних расчётов добавляют варианты инструкций для своей предметной области, и вам не нужно вручную составлять полезные нагрузки Norito:

```python
from iroha_python import (
    RepoCashLeg,
    RepoCollateralLeg,
    RepoGovernance,
    SettlementAtomicity,
    SettlementExecutionOrder,
    SettlementLeg,
    SettlementPlan,
)

config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # Keep repo and settlement examples bounded by a short TTL.
    ttl_ms=120_000,
    metadata=APP_METADATA,
)
draft = TransactionDraft(config)

CASH = "<cash-asset-definition-id>"
BOND = "<bond-asset-definition-id>"

# Each repo leg describes one side of the financing agreement.
cash = RepoCashLeg(asset_definition_id=CASH, quantity="1000")
collateral = RepoCollateralLeg(
    asset_definition_id=BOND,
    quantity="1050",
    metadata={"isin": "ABC123"},
)
governance = RepoGovernance(
    haircut_bps=1500,
    margin_frequency_secs=86_400,
    allow_early_repayment=True,
)

# Domain-specific draft methods append the corresponding instructions.
draft.repo_initiate(
    agreement_id="daily_repo",
    initiator=alice,
    counterparty=bob,
    cash_leg=cash,
    collateral_leg=collateral,
    rate_bps=250,
    maturity_timestamp_ms=1_900_000_000_000,
    governance=governance,
)

# Later transactions refer to the agreement by its ID. Unwind uses the immutable
# counterparties, legs, and maturity stored on-chain:
#   Instruction.repo_margin_call("daily_repo")
#   Instruction.repo_unwind("daily_repo")

# DVP/PVP settlement plans encode ordering and atomicity for both legs.
delivery = SettlementLeg(
    asset_definition_id=BOND,
    quantity="10",
    from_account=alice,
    to_account=bob,
    metadata={"isin": "ABC123"},
)
payment = SettlementLeg(
    asset_definition_id=CASH,
    quantity="1000",
    from_account=bob,
    to_account=alice,
)
plan = SettlementPlan(
    order=SettlementExecutionOrder.PAYMENT_THEN_DELIVERY,
    atomicity=SettlementAtomicity.ALL_OR_NOTHING,
)

draft.settlement_dvp(
    settlement_id=f"trade_dvp${alice}",
    delivery_leg=delivery,
    payment_leg=payment,
    plan=plan,
    metadata={"desk": "rates"},
)
draft.settlement_pvp(
    settlement_id=f"trade_pvp${bob}",
    primary_leg=payment,
    counter_leg=delivery,
)

envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
client.submit_transaction_envelope_and_wait(envelope)
```

ID расчёта имеет вид `<reference>$<account>`, где аккаунт — один из тех, с которых расчёт списывает средства. До отправки каждый другой аккаунт, с которого списываются средства, должен выдать полномочному аккаунту разрешение `CanExecuteSettlement` на точные условия.

### Запасной вариант: JSON {#json-escape-hatch}

Если вспомогательной функции Python нет, создайте инструкцию другим инструментом и импортируйте её. `Instruction.from_json` принимает закодированную форму, которую CLI выводит с флагом `--emit-instructions`: строку JSON, содержащую закодированную инструкцию в Base64. Написанный вручную объект JSON для `Grant`, `Register` или `SetParameter` она не принимает.

```python
import json
import subprocess

# Any `iroha` command that builds instructions works here.
command = ["iroha", "--emit-instructions", "<ledger-command>", "<arguments>"]
output = subprocess.run(command, check=True, capture_output=True, text=True)

instructions = [
    Instruction.from_json(json.dumps(item), chain_discriminant=TAIRA_DISCRIMINANT)
    for item in json.loads(output.stdout)
]
submit(*instructions)
```

`Instruction.from_norito_bytes` принимает ту же закодированную инструкцию в виде байтов. Импортируйте инструкции только из инструмента, которому доверяете: по закодированной форме не видно, что делает инструкция.

Сохраняйте типизированный путь черновика на границе транзакции: он обеспечивает точный `NetworkId`, намерение оплаты комиссии и обязательную оценку комиссии до подписания. При прямом использовании `TransactionBuilder` нужны те же значения и явная проверка актуальной оценки, поэтому для кода приложения это не упрощённый путь.

Сгенерированные или непрозрачные инструкции преобразуйте в JSON и обратно, прежде чем сохранять тестовые данные:

```python
# Round trips are useful for validating fixtures generated by another tool.
payload = Instruction.mint_asset_quantity(ROSE_ASSET, "1").to_json()
same_instruction = Instruction.from_json(
    payload, chain_discriminant=TAIRA_DISCRIMINANT
)
assert same_instruction.to_json() == payload
```

## Порядок работы с транзакциями {#transaction-workflows}

Используйте `TransactionDraft` в приложениях, которые собирают несколько инструкций до подписания. Черновик позволяет держать настройки уровня транзакции, например `ttl_ms`, `nonce` и метаданные, в одном месте, а затем подписать всё один раз:

```python
config = TransactionConfig(
    network_id=TAIRA_NETWORK_ID,
    authority=alice,
    fee_payment=BASE_FEE_PAYMENT,
    chain_discriminant=TAIRA_DISCRIMINANT,
    # TTL and nonce are transaction-level properties shared by all instructions.
    ttl_ms=120_000,
    nonce=1,
    metadata=APP_METADATA,
)

draft = TransactionDraft(config)
# Draft methods append instructions but do not submit anything yet. Domain
# setup is a separate alias-planner flow and has already committed here.
draft.register_account(bob, metadata={"role": "user"})
draft.register_asset_definition(
    ROSE_DEFINITION,
    owning_domain=WONDERLAND,
    balance_scope_policy="Global",
    name="Rose",
    scale=2,
    mintable="Infinitely",
)
draft.mint_asset_quantity(ROSE_ASSET, "100")
draft.transfer_asset_quantity(ROSE_ASSET, "25", bob)

# Quoting freezes the draft, validates exact fee limits, and signs that payload.
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
receipt = client.submit_transaction_envelope(envelope)
status = client.wait_for_transaction_status(envelope.hash_hex(), timeout=30)
print(receipt, status)
```

Экспортируйте детерминированный манифест для проверки, аудита или передачи в кошелёк:

```python
import json
from pathlib import Path

# Manifests are review artifacts; they are not submitted by themselves.
manifest = draft.to_manifest_dict(include_creation_time=True)
print(json.dumps(manifest, indent=2))

Path("transaction_manifest.json").write_text(
    draft.to_manifest_json(indent=2, include_creation_time=True),
    encoding="utf-8",
)
```

Если этого требует целевая полоса, добавьте доказательство приватности полосы до подписания:

```python
# Attach the proof before signing so it is covered by the transaction hash.
draft.add_lane_privacy_merkle_proof(
    commitment_id=7,
    leaf=bytes.fromhex("aa" * 32),
    leaf_index=3,
    audit_path=[bytes.fromhex("bb" * 32), bytes.fromhex("cc" * 32)],
    proof_backend="halo2/ipa",
    proof_bytes=b"...proof bytes...",
    verifying_key_name="lane_privacy_vk",
)
envelope, fee_quote = draft.quote_and_sign(client, alice_pair.private_key)
```

## Запросы {#queries}

Коллекции возвращают классы данных (dataclass), а не необработанные словари JSON. У каждой коллекции одни и те же методы:

| Метод | Результат |
| --- | --- |
| `list(filter=, sort=, limit=, cursor=, include_total=)` | одна страница с `items` и `next_cursor` |
| `iter(...)` | все подходящие строки, страница за страницей |
| `rows(select=, aggregate=, ...)` | одна страница объектов JSON с выбранными или агрегированными полями |
| `count(filter)` | число подходящих строк |

```python
from iroha_python import F

page = client.accounts.list(sort="id", limit=25)
for account in page.items:
    print(account.id, account.metadata)

if page.next_cursor:
    page = client.accounts.list(sort="id", limit=25, cursor=page.next_cursor)

print(client.domains.count())
```

У клиента есть коллекции `accounts`, `domains`, `asset_definitions`, `nfts`, `rwas`, `transactions`, `repo_agreements`, `subscription_plans`, `subscriptions`, `contract_activity` и `contract_events`. У коллекций истории, например `transactions`, порядок фиксированный, от новых записей к старым, и они отклоняют `sort` и `include_total`.

Если для конечной точки Torii нет типизированной обёртки, используйте универсальные вспомогательные функции запросов:

```python
from urllib.request import Request, urlopen

# Read raw JSON from an endpoint that has no typed helper.
payload = client.request_json("GET", "/v1/parameters", expected_status=(200,))

# Prometheus exposition is served at `/metrics` when telemetry is `extended`
# or `full`; it is text, not a `/v1` JSON resource.
request = Request(f"{TORII_URL}/metrics", headers={"Accept": "text/plain"})
with urlopen(request, timeout=5) as response:
    metrics = response.read().decode("utf-8")
```

У отдельного аккаунта есть собственные коллекции. Передайте канонический ID аккаунта I105:

```python
holdings = client.accounts.assets(alice).list(filter=F.quantity > 0, limit=10)
transactions = client.accounts.transactions(alice).list(limit=5)
permissions = client.accounts.permissions(alice).list(limit=20)

print(len(holdings.items), len(transactions.items), len(permissions.items))
```

`client.asset_definitions.holders(definition_id)` выводит список аккаунтов, которые держат актив.

## События {#events}

`stream_events` возвращает для каждого события типизированную запись, например `TransactionEvent`, `BlockEvent` или `ProofVerifiedEvent`. События других видов приходят как `GenericEvent`. Передайте `with_metadata=True`, если вам нужны имя события SSE, id, подсказка о повторном подключении и необработанная полезная нагрузка. Канонический поток `/v1/events/sse` передаёт только текущие события: он не выдаёт ID для воспроизведения и не хранит журнал воспроизведения, поэтому у этих функций нет ни курсора, ни аргумента для возобновления. Повторное подключение создаёт новую подписку, и между ними возможен пропуск; если нужна полная история реестра, используйте `/v1/blocks/stream` с известной высоты.

В фильтре можно использовать поля `tx_status`, `tx_hash`, `tx_block_height`, `tx_lane_id`, `tx_dataspace_id`, `block_status`, `block_height`, `proof_backend`, `proof_call_hash` и `proof_envelope_hash`. Фильтра для событий триггеров нет. Эти примеры ждут текущих событий, поэтому запускайте их на узле, где поток включён и активен.

```python
from iroha_python import F, SseStreamError

# Narrow the stream to one proof backend.
try:
    for event in client.stream_events(
        filter=F.proof_backend == "halo2/ipa", with_metadata=True
    ):
        print(event.id, event.event, event.data)
        break
except SseStreamError as error:
    print(error.code, error.dropped_messages, error.replay_available)

for event in client.stream_events(filter=F.tx_status.in_("Approved", "Rejected")):
    print(event.hash, event.status, event.rejection_code)
    break

for event in client.stream_events(filter=F.block_status == "Committed"):
    print(event.status)
    break
```

## Ключи и адреса {#keys-and-addresses}

SDK предоставляет локальные вспомогательные функции подписания для каждого алгоритма подписи, включённого в сборку нативного расширения. Эти функции не обращаются к Taira, но нативное расширение для них необходимо:

```python
from iroha_python import (
    ED25519_ALGORITHM,
    derive_confidential_keyset_from_hex,
    derive_keypair_from_seed,
    hash_blake2b_32,
    verify,
)
from iroha_python.address import AccountAddress

# Key derivation and signing are local; no network call is made here.
ed_pair = derive_keypair_from_seed(b"alice", ED25519_ALGORITHM)
signature = ed_pair.sign(b"payload")
assert verify(ED25519_ALGORITHM, ed_pair.public_key, b"payload", signature)

# The account ID is derived only from the controller key.
address = AccountAddress.from_account(
    public_key=ed_pair.public_key,
    algorithm=ED25519_ALGORITHM,
)
print(address.canonical_hex())
print(address.to_i105(0x02F1))

# Confidential key helpers derive local viewing/spending material.
confidential = derive_confidential_keyset_from_hex("01" * 32)
print(confidential.as_hex())
print(hash_blake2b_32(b"payload").hex())
```

`generate_keypair()`, `derive_keypair_from_seed()` и `AccountAddress.from_account()` используют ML-DSA-65 (`ml-dsa`), если не указан другой алгоритм. `draft.quote_and_sign()` и `draft.sign()` принимают только ключи Ed25519.

Чтобы узнать, что поддерживает ваш пакет wheel, вызовите `supported_crypto_algorithms()`. Универсальные функции используют канонические имена алгоритмов и работают с Ed25519, secp256k1, ML-DSA, GOST, BLS и SM2, если эти алгоритмы включены в сборку:

```python
from iroha_python import (
    CryptoKeyPair,
    derive_keypair_from_seed,
    load_keypair,
    parse_private_key_multihash,
    parse_public_key_multihash,
    private_key_multihash,
    public_key_multihash,
    sign,
    supported_crypto_algorithms,
    verify,
)

message = b"iroha multi-algorithm signing"

# Iterate the algorithms compiled into the installed native extension.
for algorithm in supported_crypto_algorithms():
    keypair = derive_keypair_from_seed(f"docs:{algorithm}".encode(), algorithm)
    signature = keypair.sign(message)

    # Both the object method and the generic helper verify the same signature.
    assert keypair.verify(message, signature)
    assert verify(algorithm, keypair.public_key, message, signature)

    # Loading a private key should reconstruct the same public key.
    loaded = load_keypair(keypair.private_key, algorithm)
    assert loaded.public_key == keypair.public_key
    assert sign(algorithm, loaded.private_key, message) != b""

    # Prefixed multihashes carry the algorithm label with the key bytes.
    public_multihash = public_key_multihash(
        algorithm,
        keypair.public_key,
        prefixed=True,
    )
    private_multihash = private_key_multihash(
        algorithm,
        keypair.private_key,
        prefixed=True,
    )

    public_algorithm, public_key = parse_public_key_multihash(public_multihash)
    private_algorithm, private_key = parse_private_key_multihash(private_multihash)
    restored = CryptoKeyPair.from_private_key_multihash(private_multihash)

    # Round-trip checks catch mismatched algorithm labels or key encodings.
    assert public_algorithm == algorithm
    assert public_key == keypair.public_key
    assert private_algorithm == algorithm
    assert private_key == keypair.private_key
    assert restored == keypair
```

### Китайская криптография SM {#chinese-sm-cryptography}

Python SDK предоставляет как универсальные функции для SM2, так и удобные функции специально для SM2. Различающий идентификатор SM2, которого ожидает целевая сеть, выбирайте по объявлению возможностей узла:

```python
from iroha_python import (
    SM2_ALGORITHM,
    SM2_DEFAULT_DISTINGUISHED_ID,
    derive_keypair_from_seed,
    derive_sm2_keypair_from_seed,
    sign,
    sign_sm2,
    verify,
    verify_sm2,
)

capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Use the node's default SM2 distinguishing ID when the node advertises one.
distid = sm.sm2_distid_default if sm else SM2_DEFAULT_DISTINGUISHED_ID

# The SM2-specific helper accepts the distinguishing ID explicitly.
pair = derive_sm2_keypair_from_seed(bytes.fromhex("11" * 32), distid=distid)
message = b"iroha-sm2-example"
signature = pair.sign(message)

assert pair.verify(message, signature)
assert verify_sm2(pair.public_key, message, signature, distid=distid)
assert sign_sm2(pair.private_key, message, distid=distid) != b""

# The generic API works when you only need the canonical `sm2` label.
generic_pair = derive_keypair_from_seed(bytes.fromhex("22" * 32), SM2_ALGORITHM)
generic_signature = sign(SM2_ALGORITHM, generic_pair.private_key, message)
assert verify(SM2_ALGORITHM, generic_pair.public_key, message, generic_signature)

print(pair.public_key_sec1_hex)
print(pair.public_key_multihash)
```

`crypto.sm.enabled` показывает, принимает ли узел алгоритмы семейства SM в своей текущей политике. То же объявление содержит политику хеширования SM и состояние ускорения; это полезно, когда вы решаете, включать ли процессы, специфичные для SM2:

```python
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

# `enabled` is the submit-time policy flag, not just local SDK support.
if capabilities.crypto and capabilities.crypto.sm.enabled:
    sm = capabilities.crypto.sm
    print(sm.default_hash)
    print(sm.allowed_signing)
    print(sm.acceleration.policy)
else:
    print("SM crypto is not enabled by this node")
```

Считайте аутентифицированное описание возможностей достоверным источником сведений о развёрнутом узле. Не отправляйте транзакцию с подписью SM2, если `crypto.sm.enabled` не равно true или объявленная политика подписания её не допускает.

### GOST и постквантовые ключи {#gost-and-post-quantum-keys}

Используйте универсальный криптографический API для наборов параметров GOST R 34.10-2012 и постквантовых подписей ML-DSA (`ml-dsa`). Один и тот же объект пары ключей выполняет подписание, проверку и экспорт в формате multihash:

```python
from iroha_python import (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
    ML_DSA_ALGORITHM,
    derive_keypair_from_seed,
    verify,
)
from iroha_python.address import AccountAddress

CHAIN_DISCRIMINANT = 0x02F1
message = b"iroha gost and post-quantum example"

GOST_ALGORITHMS = (
    GOST_3410_2012_256_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_B_ALGORITHM,
    GOST_3410_2012_256_PARAMSET_C_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_A_ALGORITHM,
    GOST_3410_2012_512_PARAMSET_B_ALGORITHM,
)

# Derive and verify one local keypair for every GOST parameter set.
for crypto_algorithm in GOST_ALGORITHMS:
    keypair = derive_keypair_from_seed(
        f"docs:{crypto_algorithm}".encode(),
        crypto_algorithm,
    )
    signature = keypair.sign(message)

    assert verify(crypto_algorithm, keypair.public_key, message, signature)

    address = AccountAddress.from_account(
        public_key=keypair.public_key,
        algorithm=crypto_algorithm,
    )
    print(crypto_algorithm)
    print(address.canonical_hex())
    print(address.to_i105(CHAIN_DISCRIMINANT))
    print(keypair.prefixed_public_key_multihash)

# ML-DSA follows the same generic signing and address flow.
mldsa_keypair = derive_keypair_from_seed(b"docs:ml-dsa", ML_DSA_ALGORITHM)
mldsa_signature = mldsa_keypair.sign(message)
assert verify(ML_DSA_ALGORITHM, mldsa_keypair.public_key, message, mldsa_signature)
post_quantum_address = AccountAddress.from_account(
    public_key=mldsa_keypair.public_key,
    algorithm=ML_DSA_ALGORITHM,
)
print(post_quantum_address.canonical_hex())
print(post_quantum_address.to_i105(CHAIN_DISCRIMINANT))
print(mldsa_keypair.prefixed_public_key_multihash)
```

Включайте процессы с GOST и постквантовыми алгоритмами только на основании аутентифицированного типизированного объявления возможностей узла:

```python
capabilities = client.get_node_capabilities_typed(
    canonical_auth=canonical_auth,
)
sm = capabilities.crypto.sm if capabilities.crypto else None
# Nodes advertise the signing algorithms they will accept for transactions.
allowed = set(sm.allowed_signing if sm else ())

# Local support is not enough; submit only when the node advertises support.
supports_gost = bool(allowed.intersection(GOST_ALGORITHMS))
supports_post_quantum = "ml-dsa" in allowed
supports_sm2 = "sm2" in allowed and bool(sm and sm.enabled)

print(supports_gost, supports_post_quantum, supports_sm2)
```

Если узел не объявляет нужный вам алгоритм, используйте ключ только для локальной или офлайн-работы. Не отправляйте на этот узел транзакции, подписанные этим алгоритмом.

## Создание клиента с учётом конфигурации {#config-aware-client-creation}

Используйте `resolve_torii_client_config`, если приложение читает настройки узла из файла, но ему всё же нужны переопределения для конкретной среды или тестов:

```python
import json
from iroha_python import create_torii_client, resolve_torii_client_config

with open("iroha_config.json", "r", encoding="utf-8") as handle:
    raw_config = json.load(handle)

# Override only the fields that vary by environment.
resolved = resolve_torii_client_config(
    config=raw_config,
    overrides={"timeout_ms": 2_000, "max_retries": 5},
)

# Pass the resolved config into the same client constructor used elsewhere.
client = create_torii_client(
    raw_config.get("torii", {}).get("address", TORII_URL),
    resolved_config=resolved,
)
```

## Подписки {#subscriptions}

Чтение подписок и построители черновиков унаследованы от общего клиента Torii, который использует `iroha_python.ToriiClient`. Каждое изменение допускается только с канонической подписью аккаунта, привязанной к телу запроса, и возвращает неподписанный черновик. Torii никогда не принимает закрытый ключ и не отправляет черновик за вас.

```python
# A plan ID is an asset definition ID. A subscription ID is an NFT ID.
PLAN_ID = "<plan-asset-definition-id>"
SUBSCRIPTION_ID = "compute-001$subscriptions.universal"

# The plan defines billing cadence, retry policy, and usage pricing.
usage_plan = {
    "provider": alice,
    "billing": {
        "cadence": {
            "kind": "monthly_calendar",
            "detail": {"anchor_day": 1, "anchor_time_ms": 0},
        },
        "bill_for": {"period": "previous_period", "value": None},
        "retry_backoff_ms": 86_400_000,
        "max_failures": 3,
        "grace_ms": 604_800_000,
    },
    "pricing": {
        "kind": "usage",
        "detail": {
            "unit_price": "0.024",
            "unit_key": "compute_ms",
            "asset_definition": CASH,
        },
    },
}

# The provider authorizes preparation of a plan-registration draft.
plan_draft = client.create_subscription_plan(
    authority=alice,
    plan_id=PLAN_ID,
    plan=usage_plan,
    canonical_auth=canonical_auth,
)

bob_canonical_auth = ToriiCanonicalRequestAuth(
    network_id=TAIRA_NETWORK_ID.literal,
    account_id=bob,
    signer=bob_pair.sign,
    public_key=bob_pair.public_key,
)

# The subscriber authorizes preparation of a subscription-creation draft.
subscription_draft = client.create_subscription(
    authority=bob,
    subscription_id=SUBSCRIPTION_ID,
    plan_id=PLAN_ID,
    canonical_auth=bob_canonical_auth,
)

# Usage and charge-now operations also return unsigned transaction drafts.
usage_draft = client.record_subscription_usage(
    SUBSCRIPTION_ID,
    authority=alice,
    unit_key="compute_ms",
    delta="3600000",
    canonical_auth=canonical_auth,
)
charge_draft = client.charge_subscription_now(
    SUBSCRIPTION_ID,
    authority=alice,
    canonical_auth=canonical_auth,
)

# Plan and usage drafts carry a complete unsigned transaction.
for prepared in (plan_draft, usage_draft):
    assert prepared.submitted is False
    print(prepared.transaction_payload_b64, prepared.signing_message_b64)

# Creation and lifecycle drafts carry only the instructions.
for prepared in (subscription_draft, charge_draft):
    print(prepared.action, prepared.tx_instructions)
```

Черновик плана или использования обработайте так: передайте точную полезную нагрузку и подписываемое сообщение локальному кошельку соответствующего аккаунта, проверьте в нём запрошенную операцию, соберите подписанную транзакцию и отправьте её через обычный конвейер транзакций. Python SDK проверяет, что подписываемое сообщение — это канонический хеш возвращённой полезной нагрузки, но за декодирование транзакции и её одобрение до подписания отвечает кошелёк. В Python SDK нет вспомогательной функции, которая добавляет в транзакцию `tx_instructions` остальных черновиков.

## Connect {#connect-1}

Создавайте и разбирайте Connect URI локально. Идентификатор Connect привязывает SID к точному `NetworkId`, открытому ключу приложения и nonce:

```python
from iroha_python.connect import create_connect_session_preview, parse_connect_uri

# Generate consistent SID, key, nonce, and URI values as one bundle.
preview = create_connect_session_preview(
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
parsed = parse_connect_uri(preview.wallet_uri)

assert parsed.sid == preview.sid_base64url
assert parsed.network_id.literal == TAIRA_NETWORK_ID.literal
assert parsed.app_public_key == preview.app_key_pair.public_key
```

Регистрируйте именно этот подготовленный вариант и только тогда, когда целевой узел предоставляет Connect. При создании сеанса возвращаются четыре токена на предъявителя, по одному для каждой роли. Для маршрута статуса отдельного сеанса нужен токен управления; сводный статус — это маршрут оператора.

```python
from iroha_python import (
    ConnectControlClose,
    ConnectControlOpen,
    ConnectDirection,
    ConnectFrame,
    ConnectPermissions,
    bootstrap_connect_preview_session,
    decode_connect_frame,
    encode_connect_frame,
)

bootstrap = bootstrap_connect_preview_session(
    client,
    network_id=TAIRA_NETWORK_ID,
    node="taira.sora.org",
)
info = bootstrap.session
tokens = bootstrap.tokens
assert info is not None and tokens is not None

session_status = client.request_json(
    "GET",
    "/v1/connect/status",
    params={"sid": info.sid},
    headers={"Authorization": f"Bearer {tokens.management}"},
    expected_status=(200,),
)
print(info.app_uri, session_status)

# Control frames negotiate permissions before encrypted messages are sent.
frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=1,
    control=ConnectControlOpen(
        app_public_key=bootstrap.preview.app_key_pair.public_key,
        network_id=TAIRA_NETWORK_ID,
        permissions=ConnectPermissions(methods=["SIGN_REQUEST_TX"], events=[]),
    ),
)
payload = encode_connect_frame(frame)
assert decode_connect_frame(payload) == frame

# Closing the control channel is explicit and also travels as a frame.
close_frame = ConnectFrame(
    sid=bootstrap.preview.sid_bytes,
    direction=ConnectDirection.APP_TO_WALLET,
    sequence=2,
    control=ConnectControlClose(
        role="App", code=4100, reason="finished", retryable=False
    ),
)
close_payload = encode_connect_frame(close_frame)
```

Кошелёк отвечает кадром `ConnectControlApprove`, который содержит шифротекст ML-KEM-768. Сначала проверьте подпись кошелька. Затем восстановите ключи сеанса с помощью закрытого ключа из предварительных данных сеанса и шифруйте сообщения в сеансе с сохранением состояния:

```python
from iroha_python import (
    ConnectSession,
    ConnectSessionKeys,
    ConnectSignRequestRawPayload,
)
from iroha_python.connect import verify_connect_approval_signature


def open_session(bootstrap, approval):
    preview = bootstrap.preview
    if not verify_connect_approval_signature(
        network_id=preview.network_id,
        sid=preview.sid_bytes,
        app_public_key=preview.app_key_pair.public_key,
        nonce=preview.nonce,
        wallet_ciphertext=approval.wallet_ciphertext,
        account_id=approval.account_id,
        account_public_key=approval.account_public_key,
        permissions=approval.permissions,
        proof=approval.proof,
        relay_token=bootstrap.tokens.relay,
        algorithm=approval.algorithm,
        signature=approval.signature,
    ):
        raise ValueError("the wallet approval is not valid")

    keys = ConnectSessionKeys.decapsulate(
        private_key=preview.app_key_pair.private_key,
        wallet_ciphertext=approval.wallet_ciphertext,
        sid=preview.sid_bytes,
    )
    return ConnectSession(sid=preview.sid_bytes, keys=keys)


def request_signature(session, message: bytes):
    # Encrypt application payloads after the session is approved.
    encrypted = session.encrypt_app_to_wallet(
        ConnectSignRequestRawPayload(domain_tag="SIGN", payload=message)
    )
    # Keep the counters, so that a restarted app never reuses a sequence number.
    return encrypted, session.snapshot_state().to_dict()
```

## Управление, среда выполнения и административные функции {#governance-runtime-and-admin-surfaces}

Чтение данных управления требует аутентификации аккаунта. Используя полномочный аккаунт и пару ключей из раздела [Общая настройка](#shared-setup), привязывайте каждый вызов вспомогательной функции к точному `NetworkId` сети Taira, выведенному из генезиса:

```python
# Governance reads return either current settings or typed not-found wrappers.
protected = client.get_protected_namespaces(canonical_auth=canonical_auth)
referendum = client.get_governance_referendum_typed(
    "ref-1", canonical_auth=canonical_auth
)
tally = client.get_governance_tally_typed("ref-1", canonical_auth=canonical_auth)
locks = client.get_governance_locks_typed("ref-1", canonical_auth=canonical_auth)
unlock_stats = client.get_governance_unlock_stats_typed(
    canonical_auth=canonical_auth
)

print(protected, referendum.found)
print(tally.approve, list(locks.locks), unlock_stats.expired_locks_now)

# Account-authenticated runtime reads use the same canonical request proof.
abi = client.get_runtime_abi_active_typed(canonical_auth=canonical_auth)
# The ABI hash itself is a public read.
abi_hash = client.get_runtime_abi_hash_typed()
runtime_metrics = client.get_runtime_metrics_typed(canonical_auth=canonical_auth)
capabilities = client.get_node_capabilities_typed(canonical_auth=canonical_auth)

print(abi, abi_hash, runtime_metrics)
print(capabilities.abi_version)
```

Создайте отдельный клиент для операторского чтения. Загрузите разрешённый ключ оператора во время выполнения и привяжите его к точному `NetworkId` сети Taira; токены на предъявителя и `x-api-token` не заменяют эту подпись:

```python
import os

from iroha_python import Ed25519KeyPair, NetworkId, OperatorSigningContext

operator_pair = Ed25519KeyPair.from_private_key(
    bytes.fromhex(os.environ["IROHA_OPERATOR_PRIVATE_KEY_HEX"])
)
operator_client = create_torii_client(
    TORII_URL,
    operator_signing_context=OperatorSigningContext(
        TAIRA_NETWORK_ID,
        operator_pair,
    ),
)
```

Сеть изменяет свою среду выполнения через наборы изменений, которые планирует Парламент SORA. Клиент подписывает эти операторские запросы своим `OperatorSigningContext`. Вызовы получения списка и сведений о выпуске возвращают отчёты. Вызовы предложения, отмены и аттестации лишь подготавливают инструкции: подпишите и отправьте возвращённые `tx_instructions` в отдельной транзакции.

```python
import json
from pathlib import Path

# The committed selection, its validator committee, and every recorded change set.
upgrades = operator_client.list_runtime_upgrades_typed()
print(upgrades.selection_id_hex, len(upgrades.committee), len(upgrades.items))
# The node's release and whether it executes each committed or scheduled selection.
print(operator_client.get_runtime_release())

# The predecessor is the selection projected for this change set's effective
# height. The proposal supplies endorsements separately (an empty list when the
# root has no provenance policy).
change_set = json.loads(Path("change-set.json").read_text())
endorsements = json.loads(Path("endorsements.json").read_text())
proposal = operator_client.propose_runtime_upgrade_typed(change_set, endorsements)
print(proposal.tx_instructions)

# For a scheduled change set: draft its withdrawal, or have this node sign its
# support with its own validator key.
scheduled = next(
    (item for item in upgrades.items if item.status.kind == "Scheduled"), None
)
if scheduled is not None:
    cancellation = operator_client.cancel_runtime_upgrade_typed(scheduled.id_hex)
    attestation = operator_client.attest_runtime_upgrade_typed(scheduled.id_hex)
```

Подпись оператора не даёт никаких ончейн-разрешений. Аккаунту, который отправляет предложение, нужно разрешение `CanProposeRuntimeChangeSet`. Узел подтверждает только следующий выбор, который исполняет его релиз, и только пока его ключ принадлежит участнику комитета. Вызова для активации нет: сеть сама активирует одобренный набор изменений. О сроке уведомления, подписях в поддержку предложения и правилах активации см. [Этапы набора изменений](/ru/blockchain/governance.md#stages-of-a-change-set).

## Статус, консенсус и телеметрия сети {#status-consensus-and-network-telemetry}

```python
# `/status` is the public node snapshot endpoint on Taira.
status = client.request_json("GET", "/status", expected_status=(200,))
print(status["blocks"], status["txs_approved"])

# Sumeragi and time-status endpoints use the operator client configured above.
sumeragi = operator_client.get_sumeragi_status_typed()
print(sumeragi.height, sumeragi.view, sumeragi.committed_height)

time_now = client.get_time_now()
time_status = operator_client.get_time_status()
for sample in time_status.samples:
    print(sample.peer, sample.last_offset_ms, sample.last_rtt_ms)
print(time_now.now_ms)

# Connect aggregate status is operator-authenticated. Individual sessions use
# `/v1/connect/status?sid=...` with their management bearer token instead.
connect_status = operator_client.get_connect_status_typed()
if connect_status is not None:
    print(connect_status.enabled, connect_status.sessions_active)
```

## Вспомогательные функции SoraFS, UAID и Kaigi {#sorafs-uaid-and-kaigi-helpers}

Эти вспомогательные средства доступны, если целевой узел предоставляет соответствующие конечные точки SORA Nexus. Пустой список — допустимый ответ: в публичной Taira маршрут может быть включён, даже если для манифеста или UAID из примера нет данных.

```python
# SoraFS status queries are reads scoped by manifest and status. The result is
# the Norito-encoded response.
por_status = client.get_sorafs_por_status(manifest_hex="ab" * 32, status="verified")
print(len(por_status), "bytes")

# UAID helpers inspect wallet and data space bindings for one identifier.
uaid = "uaid:" + "aabb" * 16
bindings = client.get_uaid_bindings_typed(uaid)
print(len(bindings.dataspaces))

for record in client.uaid_manifests(uaid).iter(filter=F.dataspace_id == 11):
    print(record.manifest_hash, record.status)

# Kaigi relay health is an operator snapshot, even though it is read-only.
health = operator_client.get_kaigi_relays_health_typed()
print(health.healthy_total, health.failovers_total)
```

## Norito RPC и вспомогательные функции GPU {#norito-rpc-and-gpu-helpers}

Используйте `NoritoRpcClient`, если у вас уже есть байты Norito и нужно вызвать двоичную конечную точку Torii. Для примера нужен подписанный конверт из предыдущего шаблона транзакции:

```python
from iroha_python import NoritoRpcClient, NoritoRpcConfig

# Use the binary RPC client for endpoints that expect Norito bytes.
with NoritoRpcClient(NoritoRpcConfig(TORII_URL, timeout=5.0)) as rpc:
    response_bytes = rpc.call(
        "/v1/pipeline/transactions",
        envelope.signed_transaction_versioned,
    )
    print(len(response_bytes))
```

Функции CUDA возвращают `None`, если бэкенд недоступен, поэтому приложения могут перейти на скалярные реализации:

```python
from iroha_python import bn254_add_cuda, cuda_available, poseidon2_cuda

# Always probe CUDA availability before calling optional GPU helpers.
if cuda_available():
    print(poseidon2_cuda(1, 2))
    print(bn254_add_cuda((1, 0, 0, 0), (2, 0, 0, 0)))
```

## Текущие возможности {#current-coverage}

Python SDK содержит вспомогательные функции для следующих задач:

- отправка, статус, запросы и администрирование через Torii
- типизированные построители инструкций для распространённых ISI и расширений для предметных областей
- черновики и манифесты транзакций, подписание и работа с конвертами подписанных транзакций
- потоки текущих событий и типизированные фильтры; полную историю дают потоки зафиксированных блоков
- чтение подписок и неподписанные черновики подписок
- построители приватных и типизированных звонков Kaigi; см. [Kaigi](/ru/guide/tutorials/kaigi.md)
- адреса аккаунтов, функции подписания для всех алгоритмов, преобразования multihash в обе стороны, SM2, GOST, ML-DSA, BLS и работа с конфиденциальными ключами
- Connect URI, сеансы, кадры, функции шифрования и администрирование реестра
- обёртки для конечных точек управления, обновления среды выполнения, Sumeragi, администрирования узла, SoraFS, UAID и Kaigi, если узел предоставляет эти возможности

В нём нет офлайн-кошелька Kagemusha для наличных, построителей эскроу для торговой площадки, а также вспомогательной функции, которая запрашивает оценку комиссии и подписывает ключом, отличным от Ed25519.

## Материалы в основном репозитории {#upstream-references}

- `python/iroha_python/README.md`
- `python/iroha_python/DESIGN.md`
- `python/iroha_python/src/iroha_python`

Эти файлы — достоверный источник сведений об интерфейсе Python в закреплённой ревизии рабочего пространства.
