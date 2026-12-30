---
translation_locale: ru
translation_source: /blockchain/assets.md
translation_source_hash: 73db4701d40157a7c651713ef9989cc2085db98b3b08d832f4b87ce58482eb9d
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6
---

# Активы {#assets}

Актив Iroha — это числовой баланс, который держит аккаунт. Каждый конкретный баланс указывает на `AssetDefinition`, а определение описывает, как этот актив можно называть, выпускать, отображать и разделять.

## Определение актива {#asset-definition}

`AssetDefinition` содержит:

- `id`: канонический адрес определения актива
- `name`: удобочитаемое отображаемое имя
- `description`: необязательное удобочитаемое описание
- `alias`: необязательный псевдоним в форме `<name>#<domain>.<dataspace>` или `<name>#<dataspace>`
- `spec`: числовая точность и ограничения для балансов
- `mintable`: политика возможности выпуска
- `logo`: необязательный URI `SoraFS`
- `metadata`: произвольные метаданные «ключ — значение»
- `balance_scope_policy`: являются ли балансы глобальными или ограничены пространством данных
- `owning_domain`: домен, которому принадлежит определение, если он есть
- `owned_by`: аккаунт, который зарегистрировал определение или владеет им
- `total_quantity`: общее выпущенное количество
- `confidential_policy`: политика экранированных операций с активом

ID определений активов — это канонические непрозрачные адреса. Когда определение создаётся из домена и имени, Iroha может сохранить эту проекцию домена и имени для UX и запросов, но канонической текстовой формой остаётся сгенерированный адрес.

## Баланс актива {#asset-balance}

`Asset` содержит:

- `id`: `AssetId`, который объединяет определение актива, аккаунт держателя и необязательную область баланса
- `value`: баланс типа `Quantity`, который не может быть отрицательным

Учётная запись держателя канонична и не содержит домен. Определение актива может быть представлено в домене, имя которого дополнено пространством данных, например `payments.universal`.

Изначально определением актива владеет счёт, с которого его зарегистрировали. В генезис-блоке передайте определение казначейству, а домен — хранителю. После запуска сети право выпуска остаётся у казначейства. Передача домена не даёт права выпускать активы и не затрагивает остатки на счетах клиентов.

```rust
let assign_issuer = Transfer::asset_definition(
    bootstrap_id.clone(), points_id, treasury_id,
);
let assign_domain = Transfer::domain(bootstrap_id, domain_id, custodian_id);
```

## Возможность выпуска {#mintability}

Определения активов поддерживают такие режимы возможности выпуска:

| Режим | Значение |
| ------------ | ----------------------------------------------------------------- |
| `Infinitely` | Эластичное предложение. Актив можно выпускать и уничтожать многократно. |
| `Once` | Токен с фиксированным предложением. Его можно выпустить один раз, а затем уничтожать. |
| `Not` | Токен с фиксированным предложением, который можно уничтожать, но нельзя выпускать снова. |
| `Limited(n)` | Политика допускает ограниченное число дополнительных операций выпуска новых единиц актива. |

Используйте `Infinitely` для обычных эластичных активов, а `Once` или `Limited(n)` — для активов с фиксированным или ограниченным предложением. Не выбирайте `Not` в качестве начальной политики, если предложение актива ещё не создано.

## Область действия баланса {#balance-scope}

`balance_scope_policy` определяет, как разделяются балансы:

- `Global`: один баланс на каждую пару из аккаунта и определения актива
- `DataspaceRestricted`: балансы разделяются по контексту пространства данных

Балансы, ограниченные пространством данных, полезны, когда одно определение актива используется в нескольких пространствах данных SORA Nexus, но балансы должны оставаться изолированными.

## Попробуйте в Taira {#try-it-on-taira}

Эти вызовы только для чтения показывают реальные определения активов в публичной тестовой сети Taira:

```bash
TAIRA_ROOT=https://taira.sora.org

curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=10" \
  | jq -r '.items[] | [.id, .name, .mintable, .total_quantity] | @tsv'
```

Найдите текущее определение актива XOR для комиссий в Taira:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select(.name == "XOR")
    | {id, name, total_quantity, mintable, confidential_policy: .confidential_policy.mode}'
```

Найдите определения, у которых есть метаданные:

```bash
curl -fsS "$TAIRA_ROOT/v1/assets/definitions?limit=100" \
  | jq '.items[]
    | select((.metadata | length) > 0)
    | {id, name, metadata}'
```

Все три примера выполняют чтение. Для выпуска, сжигания или перевода активов в Taira используйте учётную запись, пополненную через кран тестовой сети, и защищённую проверками процедуру из раздела [Разработка на SORA Nexus с использованием Taira и Minamoto](/ru/get-started/sora-nexus-dataspaces.md).

Для примера операции с активами Taira, требующей комиссии, сначала пополните учётную запись подписанта по процедуре с предварительной подготовкой запроса к крану из раздела [Получение тестовых XOR в Taira](/ru/get-started/sora-nexus-dataspaces.md#_4-get-testnet-xor-on-taira). Затем укажите `--fee-payer authority` в командах `ledger asset mint`, `ledger asset burn` и `ledger asset transfer`. Перед подписанием CLI рассчитывает точную комиссию в активе, используемом для оплаты комиссий Taira.

```bash
iroha --config ./taira.client.toml --fee-payer authority \
  ledger asset transfer \
  --definition "<ASSET_DEFINITION_BASE58>" \
  --account "<TAIRA_I105_ACCOUNT_ID>" \
  --to "<RECIPIENT_I105_ACCOUNT_ID>" \
  --quantity 1
```

## Инструкции {#instructions}

Активы можно регистрировать, выпускать, уничтожать и переводить с помощью специальных инструкций Iroha:

- [`Register` и `Unregister`](/ru/blockchain/instructions.md#un-register)
- [`Mint` и `Burn`](/ru/blockchain/instructions.md#mint-burn)
- [`Transfer`](/ru/blockchain/instructions.md#transfer)
- [`SetKeyValue` и `RemoveKeyValue`](/ru/blockchain/instructions.md#setkeyvalue-removekeyvalue)

По умолчанию действуют такие правила:

| Действие | Кто может его выполнить | Токены для других аккаунтов |
| --- | --- | --- |
| Регистрация определения в домене | Владелец домена | Нет |
| Выпуск | Владелец определения | `CanMintAssetWithDefinition`, `CanMintAssetToAccount` |
| Уничтожение | Держатель баланса или владелец определения | `CanBurnAsset`, `CanBurnAssetWithDefinition` |
| Перевод с баланса | Держатель баланса | `CanTransferAsset`, `CanTransferAssetWithDefinition` |

Владелец определения может также ограничивать аккаунты: блокировать переводы, ограничивать исходящую сумму за период или размер баланса. См. [Ограничения переводов актива](/ru/blockchain/financial-instruments.md#asset-transfer-controls).

См. также:

- [Руководство по CLI](/ru/get-started/operate-iroha-via-cli.md)
- [Практическое руководство по Rust](/ru/guide/tutorials/rust.md)
- [Практическое руководство по Python](/ru/guide/tutorials/python.md)
- [Практическое руководство по JavaScript и TypeScript](/ru/guide/tutorials/javascript.md)
- [Модель данных](/ru/blockchain/data-model.md)
- [NFT](/ru/blockchain/nfts.md)
- [Встроенный эскроу активов](/ru/blockchain/escrow.md)
- [Финансовые инструменты](/ru/blockchain/financial-instruments.md)
