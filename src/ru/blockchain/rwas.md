---
translation_locale: ru
translation_source: /blockchain/rwas.md
translation_source_hash: 7be66926ca16cacdda5a0cdf3bd8b3fd5de35208d54c57dd1dd0b46953fc74ea
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Активы реального мира {#real-world-assets}

Активы реального мира (RWA) моделируют активы вне реестра, владение которыми или контроль над которыми отслеживается в реестре. В Iroha RWA — это зарегистрированный в реестре лот со сгенерированным идентификатором, аккаунтом владельца, количеством, деловыми метаданными, происхождением и необязательными средствами управления жизненным циклом.

::: warning

Исполнитель по умолчанию отклоняет все инструкции RWA, в том числе в генезис-блоке. В сети с таким исполнителем можно читать данные RWA, но запросы ничего не возвращают, потому что никто не может зарегистрировать лот. Чтобы использовать RWA, сеть должна установить [исполнитель](/ru/blockchain/permissions.md#runtime-validators), который допускает `RwaInstructionBox`. Далее на этой странице описано, что делают эти инструкции в такой сети.

:::

Чтобы представить актив, существующий вне реестра, в сети с исполнителем по умолчанию, используйте [числовой актив](/ru/blockchain/assets.md) для делимого количества, [NFT](/ru/blockchain/nfts.md) для единичного предмета или [облигацию](/ru/blockchain/financial-instruments.md#bonds) для долга.

RWA отличаются от балансов числовых активов:

- числовой актив — это взаимозаменяемый баланс, который держит аккаунт
- NFT — это уникальная запись в реестре с одним владельцем
- RWA — это лот, который может содержать деловые метаданные, количество, удержания, заморозки, состояние погашения, происхождение и политику контролирующих аккаунтов

Используйте RWA, когда реестр должен представлять конкретный лот актива, существующего вне реестра, а не только взаимозаменяемый баланс.

## Лот RWA {#rwa-lot}

Лот RWA содержит:

- `id`: сгенерированный канонический идентификатор RWA, который отображается как `<hash>$<domain>`
- `owned_by`: аккаунт, который сейчас владеет лотом
- `quantity`: оставшееся количество, которое представляет лот
- `spec`: спецификация количества, например число десятичных знаков
- `primary_reference`: основная ссылка на квитанцию, сертификат, счёт или запись учёта вне реестра
- `status`: необязательный текст делового статуса
- `metadata`: компактные поля JSON для делового контекста и индексации
- `parents`: исходные лоты, из которых получен этот лот
- `controls`: контролирующие аккаунты, контролирующие роли и включённые операции контроля
- `is_frozen` и `held_quantity`: состояние жизненного цикла, соблюдение которого обеспечивает среда выполнения

Пусть полезная нагрузка в реестре будет компактной. Большие юридические документы, отчёты об инспекциях и комплекты материалов аудита храните вне WSV, а в метаданные RWA помещайте дайджест, URI, путь SoraFS или ссылку на манифест.

## Идентификаторы {#identifiers}

`RegisterRwa` не принимает `id`, выбранный вызывающей стороной, и не принимает поле `owner`. Начальным аккаунтом `owned_by` становится полномочный аккаунт транзакции, а среда выполнения генерирует `RwaId` в целевом домене.

Текстовая форма ID RWA:

```text
<generated-hash>$<domain>
```

Например:

```text
0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef$commodities.universal
```

Приложения должны сохранять бизнес-идентификатор в `primary_reference` или `metadata`, а затем получать созданный `RwaId` из `RwaEvent::Created`, `FindRwas`, `/v1/rwas` или набора маршрутов обозревателя после финализации транзакции.

## Жизненный цикл {#lifecycle}

Типичные процессы с RWA:

| Операция | Поведение |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `RegisterRwa` | Создаёт в домене лот со сгенерированным ID; полномочный аккаунт транзакции становится `owned_by`. |
| `TransferRwa` | Перемещает количество на другой аккаунт. Полный перевод может изменить `owned_by`. Частичный перевод создаёт отдельный дочерний лот со сгенерированным ID. |
| `HoldRwa` | Удерживает количество. Нужны настроенный контролирующий аккаунт и `hold_enabled`. |
| `ReleaseRwa` | Снимает удержание с количества. Нужны настроенный контролирующий аккаунт и `hold_enabled`. |
| `FreezeRwa` | Блокирует обычные операции владельца. Нужны настроенный контролирующий аккаунт и `freeze_enabled`. |
| `UnfreezeRwa` | Снова разрешает обычные операции владельца. Нужны настроенный контролирующий аккаунт и `freeze_enabled`. |
| `RedeemRwa` | Навсегда вычитает количество из обращения. Инструкцию может отправить владелец или контролирующий аккаунт, если `redeem_enabled` равно true. |
| `MergeRwas` | Объединяет количества из родительских лотов с одинаковыми доменом и спецификацией в сгенерированный дочерний лот. У дочернего лота нет средств контроля. |
| `ForceTransferRwa` | Перемещает количество по решению контролирующего аккаунта. Нужны настроенный контролирующий аккаунт и `force_transfer_enabled`. |
| `SetRwaControls` | Заменяет политику контроля лота. Нужен владелец или контролирующий аккаунт. |
| `SetKeyValue<Rwa>` / `RemoveKeyValue<Rwa>` | Обновляет метаданные лота. Нужен владелец или контролирующий аккаунт; для замороженных лотов нужен контролирующий аккаунт. |

Удерживаемое количество нельзя перевести, объединить, погасить или перевести принудительно. Пока лот заморожен, переводить, объединять или погашать его может только контролирующий аккаунт.

Инструкции `UnregisterRwa` не существует. Выводите лот актива, существующего вне реестра, из обращения с помощью `RedeemRwa`, когда представленное количество доставлено, израсходовано, использовано в расчёте или выведено из обращения иным образом.

## Метаданные и средства контроля {#metadata-and-controls}

Используйте метаданные для кратких сведений, которые помогают приложениям идентифицировать и проверять лот:

- класс актива, эмитент, хранитель или ссылка на запись учёта
- идентификаторы склада, хранилища, ISIN, счёта или сертификата
- хеши содержимого подтверждений и юридических документов
- пути SoraFS или ссылки на манифесты для более крупных комплектов свидетельств
- метки срока погашения, юрисдикции или соответствия требованиям для сервисов вне реестра

У `RwaControlPolicy` есть следующие поля:

```json
{
  "controller_accounts": [],
  "controller_roles": [],
  "freeze_enabled": true,
  "hold_enabled": true,
  "force_transfer_enabled": false,
  "redeem_enabled": true
}
```

Контролирующие аккаунты и роли могут выполнять только те операции, которые включены соответствующими логическими флагами. Списка разрешённых переводов в политике нет.

## Запросы, события и API {#queries-events-and-apis}

Чтобы вывести список зарегистрированных лотов RWA, используйте [`FindRwas`](/ru/reference/queries.md#assets-nfts-and-rwas). Приложения, которым нужны обновления в реальном времени, могут подписаться на [события данных `Rwa`](/ru/blockchain/filters.md#data-event-filters): создание, смена владельца, разделение, объединение, погашение, заморозка, разморозка, удержание, снятие удержания, принудительный перевод, изменение средств контроля и метаданных.

Torii предоставляет маршруты состояния цепочки, например `/v1/rwas` и `/v1/rwas/query`, а при включении соответствующего семейства — маршруты обозревателя, например `/v1/explorer/rwas` и `/v1/explorer/rwas/{rwa_id}`. Чтобы получить точную форму ответа конкретного узла, сгенерированные клиенты должны использовать актуальный документ [`/openapi.json`](/ru/reference/torii-endpoints.md#common-endpoints).

### Попробуйте в Taira {#try-it-on-taira}

Проверьте, есть ли сейчас в публичной сети Taira зарегистрированные лоты RWA:

```bash
curl -fsS 'https://taira.sora.org/v1/rwas?limit=5&include_total=true' \
  | jq '{total, rwa_ids: [.items[].id]}'
```

Выведите маршруты RWA, которые указаны в действующем документе OpenAPI сети Taira:

```bash
curl -fsS https://taira.sora.org/openapi.json \
  | jq -r '.paths | keys[] | select(startswith("/v1/rwas") or startswith("/v1/explorer/rwas"))'
```

Если в сети нет лотов, пустой вывод `items` ожидаем. Регистрация, перевод, удержание, заморозка и погашение — это подписанные транзакции.

## Попробуйте сами {#try-it}

В примерах ниже используются средства SDK для Python из раздела [Общая настройка](/ru/guide/tutorials/python.md#shared-setup). Прежде чем отправлять транзакцию, замените ID аккаунтов, закрытые ключи и сгенерированные ID лотов значениями из своей сети. Примеры, которые изменяют реестр, работают только в сети, исполнитель которой допускает инструкции RWA.

В них используются две общие вспомогательные функции. `NETWORK_ID` и `CHAIN_DISCRIMINANT` определяют вашу сеть, а с `authority_fee_payment` комиссию платит подписывающий аккаунт:

```python
from iroha_python import TransactionConfig, TransactionDraft, authority_fee_payment


def new_draft(authority):
    return TransactionDraft(
        TransactionConfig(
            network_id=NETWORK_ID,
            chain_discriminant=CHAIN_DISCRIMINANT,
            authority=authority,
            fee_payment=authority_fee_payment(charge_limits=[]),
        )
    )


def submit_draft(draft, key_pair):
    envelope, _quote = draft.quote_and_sign(client, key_pair.private_key)
    return client.submit_transaction_envelope_and_wait(envelope)
```

### Поиск маршрутов API для RWA {#discover-rwa-api-routes}

Этот пример только для чтения узнаёт у работающего узла Torii, какие прикладные маршруты RWA включены:

```python
from iroha_python import create_torii_client

torii = create_torii_client("https://taira.sora.org")
openapi = torii.request_json("GET", "/openapi.json", expected_status=(200,))

rwa_paths = sorted(
    path for path in openapi.get("paths", {}) if path.startswith("/v1/rwas")
)

for path in rwa_paths:
    print(path)
```

Если список пуст, узел всё равно может поддерживать инструкции и запросы RWA через другие Torii API, но не предоставляет необязательное семейство JSON-маршрутов.

### Регистрация складского свидетельства {#register-a-warehouse-receipt}

Используйте черновик, когда одно деловое действие должно стать одной подписанной транзакцией. Номер деловой квитанции указывается в `primary_reference`; ID в реестре генерируется после фиксации транзакции.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "commodities.universal",
        "quantity": "100",
        "spec": {"scale": 0},
        "primary_reference": "warehouse-receipt-001",
        "status": "active",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "inspection_report": "sorafs://reports/copper-001.json",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": True,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

После фиксации транзакции выведите список лотов, которыми владеет аккаунт, чтобы найти сгенерированный ID RWA:

```python
from iroha_python import F

for lot in client.rwas.iter(filter=F.owned_by == alice):
    print(lot.id, lot.quantity, lot.is_frozen)
```

Узлы, на которых включены маршруты обозревателя, могут также возвращать деловую ссылку:

```python
page = client.explorer_rwas.list(filter=F.domain == "commodities.universal", limit=25)

for lot in page.items:
    print(lot.id, lot.primary_reference, lot.owned_by, lot.quantity)
```

### Проверка заключения инспектора и распределение выплат {#verify-an-inspection-and-split-fees}

Используйте новую квитанцию и узел с включённым обозревателем. В одной транзакции Alice платит две единицы `ROSE_ASSET` автору и одну посреднику, затем передаёт Bob все 100 единиц партии. Отдельно зарезервируйте средства на сетевую комиссию.

```python
"""Prepare a certified transfer of the 100-unit warehouse receipt."""

import json
from dataclasses import dataclass
from hashlib import sha256

from iroha_python import TransactionDraft, verify_ed25519


@dataclass(frozen=True)
class Delivery:
    lot_id: str
    buyer: str
    asset_id: str
    creator: str
    broker: str

    def statement(self, config, report: bytes) -> bytes:
        terms = {
            "purpose": "warehouse-delivery-v1",
            "network": config.network_id.literal,
            "lot": self.lot_id,
            "receipt": "warehouse-receipt-001",
            "quantity": "100",
            "report_sha256": sha256(report).hexdigest(),
            "seller": config.authority,
            "buyer": self.buyer,
            "payment_asset": self.asset_id,
            "royalty": {"to": self.creator, "amount": "2"},
            "commission": {"to": self.broker, "amount": "1"},
        }
        return json.dumps(terms, sort_keys=True, separators=(",", ":")).encode()

    def prepare(self, client, config, report, issuer_key, signature):
        message = self.statement(config, report)
        if not verify_ed25519(issuer_key, message, signature):
            raise ValueError("Invalid inspection signature")
        if len({config.authority, self.buyer, self.creator, self.broker}) != 4:
            raise ValueError("Use four distinct accounts for this example")

        terms = json.loads(message)
        lot = client.get_explorer_rwa_detail_typed(self.lot_id)
        if (
            lot.id != self.lot_id
            or lot.primary_reference != terms["receipt"]
            or lot.owned_by != config.authority
            or lot.quantity != terms["quantity"]
            or lot.held_quantity != "0"
            or lot.is_frozen
            or "delivery" in lot.metadata
        ):
            raise ValueError("Expected the original, available warehouse lot")

        draft = TransactionDraft(config)
        digest = sha256(message).hexdigest()
        draft.set_rwa_key_value(self.lot_id, "delivery", digest)
        for leg in (terms["royalty"], terms["commission"]):
            draft.transfer_asset_quantity(self.asset_id, leg["amount"], leg["to"])
        draft.transfer_rwa(self.lot_id, quantity=terms["quantity"], destination=self.buyer)
        return draft, digest
```

В примере роль инспектора имитируется. При реальной поставке храните отчёт и подписанное заявление вне цепочки и получите открытый ключ инспектора по независимому каналу. Клиент проверяет подпись. В реестре сохраняется хеш документа.

```python
from iroha_python import generate_ed25519_keypair

config = TransactionConfig(
    network_id=NETWORK_ID,
    chain_discriminant=CHAIN_DISCRIMINANT,
    authority=alice,
    fee_payment=authority_fee_payment(charge_limits=[]),
)
delivery = Delivery(
    lot_id="<generated-warehouse-lot-id>",
    buyer=bob,
    asset_id=ROSE_ASSET,
    creator="<creator-account-id>",
    broker="<broker-account-id>",
)
report = b"DXB-01: 100 units of copper inspected"
inspector = generate_ed25519_keypair()
trusted_key = inspector.public_key
signature = inspector.sign(delivery.statement(config, report))
draft, digest = delivery.prepare(client, config, report, trusted_key, signature)

envelope, quote = draft.quote_and_sign(client, alice_pair.private_key)
print(envelope.hash_hex())
client.submit_transaction_envelope_and_wait(envelope)
updated = client.get_explorer_rwa_detail_typed(delivery.lot_id)
if updated.owned_by != bob or updated.metadata.get("delivery") != digest:
    raise RuntimeError("Check the transaction and explorer height")
```

После `Applied` проверьте владельца, хеш и оба зачисления по транзакции. Если время ожидания истекло, найдите транзакцию по выведенному хешу до повторной отправки.

### Перевод с временным удержанием {#transfer-with-a-temporary-hold}

Используйте сгенерированный ID RWA, который вернула цепочка. В этом примере предполагается, что `alice` — владелец и что она также настроена как контролирующий аккаунт с `hold_enabled`.

```python
warehouse_lot_id = (
    "0123456789abcdef0123456789abcdef"
    "0123456789abcdef0123456789abcdef$commodities.universal"
)

draft = new_draft(alice)

draft.transfer_rwa(warehouse_lot_id, quantity="10", destination=bob)
draft.hold_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

Когда процесс вне реестра успешно завершится, отправьте `ReleaseRwa`:

```python
draft = new_draft(alice)
draft.release_rwa(warehouse_lot_id, quantity="5")

submit_draft(draft, alice_pair)
```

### Добавление средств контроля и метаданных аудита {#add-controls-and-audit-metadata}

Средства контроля и метаданные — разные вещи. Используйте средства контроля для политики контролирующих аккаунтов, а метаданные — для сведений, которые должны показывать приложения или аудиторы:

```python
draft = new_draft(alice)

draft.set_rwa_controls(
    warehouse_lot_id,
    {
        "controller_accounts": [alice],
        "controller_roles": [],
        "freeze_enabled": True,
        "hold_enabled": True,
        "force_transfer_enabled": True,
        "redeem_enabled": True,
    },
)
draft.set_rwa_key_value(warehouse_lot_id, "auditor", "alice")
draft.set_rwa_key_value(
    warehouse_lot_id,
    "proof_hash",
    "sha256:2b1c7a4e...",
)

submit_draft(draft, alice_pair)
```

### Погашение или вывод количества из обращения {#redeem-or-retire-quantity}

Отправьте `RedeemRwa`, когда представленный актив вне реестра доставлен, израсходован, списан или иным образом выведен из обращения. Это навсегда вычитает указанное количество из лота. У лота должно быть включено `redeem_enabled`. Подписать должен владелец или контролирующий аккаунт.

```python
draft = new_draft(alice)
draft.redeem_rwa(warehouse_lot_id, quantity="1")

submit_draft(draft, alice_pair)
```

### Заморозка на время проверки соответствия {#freeze-during-compliance-review}

Отправьте `FreezeRwa`, когда на время проверки вне реестра нужно заблокировать обычные операции владельца. Подписать должен контролирующий аккаунт. У лота должно быть включено `freeze_enabled`.

```python
draft = new_draft(alice)
draft.freeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {
        "status": "frozen",
        "reason": "custodian inventory check",
        "case_id": "OPS-2026-0042",
    },
)

submit_draft(draft, alice_pair)
```

Когда проверка пройдена, отправьте `UnfreezeRwa`:

```python
draft = new_draft(alice)
draft.unfreeze_rwa(warehouse_lot_id)
draft.set_rwa_key_value(
    warehouse_lot_id,
    "review",
    {"status": "cleared", "case_id": "OPS-2026-0042"},
)

submit_draft(draft, alice_pair)
```

### Дебиторская задолженность по счёту {#invoice-receivable}

Чтобы представить счёт как лот RWA, сохраните номер счёта в `primary_reference` и метаданных. После регистрации используйте сгенерированный ID для перевода и погашения.

```python
draft = new_draft(alice)
draft.register_rwa(
    {
        "domain": "receivables.universal",
        "quantity": "50000",
        "spec": {"scale": 2},
        "primary_reference": "INV-2026-0007",
        "status": "issued",
        "metadata": {
            "asset_class": "invoice",
            "currency": "USD",
            "debtor": "example-buyer",
            "due_date": "2026-06-30",
            "document_hash": "sha256:4df4c8...",
        },
        "parents": [],
        "controls": {
            "controller_accounts": [alice],
            "controller_roles": [],
            "freeze_enabled": True,
            "hold_enabled": False,
            "force_transfer_enabled": False,
            "redeem_enabled": True,
        },
    }
)

submit_draft(draft, alice_pair)
```

Когда дебиторская задолженность профинансирована или оплачена, используйте сгенерированный ID лота этого счёта:

```python
invoice_lot_id = (
    "fedcba9876543210fedcba9876543210"
    "fedcba9876543210fedcba9876543210$receivables.universal"
)

draft = new_draft(alice)
draft.transfer_rwa(invoice_lot_id, quantity="50000", destination=bob)

submit_draft(draft, alice_pair)
```

Погасите представленную сумму после расчёта вне реестра:

```python
draft = new_draft(bob)
draft.redeem_rwa(invoice_lot_id, quantity="50000")

submit_draft(draft, bob_pair)
```

### Вывод углеродных кредитов из обращения {#carbon-credit-retirement}

Чтобы вывести из обращения использованные углеродные кредиты, отправьте `RedeemRwa`. Сохраните в метаданных сертификат, выданный вне реестра, или подтверждение из системы учёта:

```python
carbon_lot_id = (
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa$carbon.universal"
)

draft = new_draft(alice)
draft.redeem_rwa(carbon_lot_id, quantity="250")
draft.set_rwa_key_value(
    carbon_lot_id,
    "retirement_certificate",
    "sorafs://certificates/carbon-credit-2026-001-retired.json",
)

submit_draft(draft, alice_pair)
```

### Объединение двух лотов {#merge-two-lots}

Объединяйте лоты, когда консолидируются две позиции вне реестра. Родительские лоты должны находиться в одном домене и иметь одинаковую спецификацию количества. ID дочернего лота генерирует среда выполнения.

```python
warehouse_lot_id_2 = (
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb$commodities.universal"
)

draft = new_draft(alice)
draft.merge_rwas(
    {
        "parents": [
            {"rwa": warehouse_lot_id, "quantity": "40"},
            {"rwa": warehouse_lot_id_2, "quantity": "60"},
        ],
        "primary_reference": "warehouse-receipt-003",
        "status": "merged",
        "metadata": {
            "asset_class": "commodity",
            "commodity": "copper",
            "warehouse": "DXB-01",
            "merge_reason": "same custodian and quality grade",
        },
    }
)

submit_draft(draft, alice_pair)
```

Полный пример транзакции на Python см. в разделе [Активы реального мира](/ru/guide/tutorials/python.md#real-world-assets).

## Связанные документы {#related-docs}

- [Активы](/ru/blockchain/assets.md)
- [Метаданные](/ru/blockchain/metadata.md)
- [Специальные инструкции Iroha](/ru/blockchain/instructions.md)
- [Запросы](/ru/reference/queries.md#assets-nfts-and-rwas)
- [Конечные точки Torii](/ru/reference/torii-endpoints.md#app-and-sora-route-families)
