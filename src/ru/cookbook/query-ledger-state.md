---
translation_locale: ru
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: ba85c3fafc4604691dc4fc52cacd37f919c3b86c798bd9a5ac238109318fdb05
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-5+reviewed-delta
---
# Запрос состояния распределенного реестра блокчейна {#query-ledger-state}

## Результат {#outcome}

Читайте и проецируйте JSON-ресурсы Taira, затем используйте запросы к коллекциям Torii по HTTP, из CLI и из SDKs с фильтрами, сортировкой, проекцией на стороне сервера, агрегатами, ограничениями размера страницы и продолжением через непрозрачный `next_cursor`. Вы также постранично просмотрите историю транзакций и ленты Explorer и не будете получать списки через подписанные типизированные запросы, которые их не фильтруют, не сортируют и не проецируют.

## Предварительные требования {#prerequisites}

- `curl`, `jq`, Node.js 24 и текущий `iroha` CLI.
- Доступ только для чтения Taira.
- Для примеров CLI — конфигурация клиента для Taira или сгенерированной локальной сети.
- Для примера Rust, проект закреплён за той же исходной ревизией Iroha, что и целевая сеть.
- Для примеров SDK — `@iroha/iroha-js` или `iroha_python` из той же ревизии.

## Шаги {#steps}

### 1. Просмотрите публичный Taira ресурс {#_1-page-through-a-public-taira-resource}

Маршруты ресурсов полезны для панелей управления и первичных проверок. Запрашивайте JSON, привязывая на каждой странице, и выводите только те поля, которые нужны приложению после проверки ответа.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'
const seen = new Set()
let cursor = null

do {
  const url = new URL('/v1/domains', root)
  url.search = new URLSearchParams({
    sort: 'id',
    limit: '5',
    ...(cursor ? { cursor } : {}),
  })

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok)
    throw new Error(`Taira returned HTTP ${response.status}`)

  const page = await response.json()
  for (const domain of page.items) {
    if (seen.has(domain.id)) throw new Error(`duplicate ${domain.id}`)
    seen.add(domain.id)
    console.log(domain.id)
  }
  cursor = page.next_cursor
} while (cursor)
```

:::

Эта поверхность HTTP разбивает результаты на страницы с помощью `limit` и непрозрачного `next_cursor`; отправляйте его обратно без изменений как `cursor`, пока он не станет `null`. `total` появляется только при запросе `include_total=true`, что требует полного сканирования.

### 2. Отфильтруйте коллекцию с помощью CLI {#_2-filter-a-collection-with-the-cli}

CLI отправляет фильтр, проекцию и размер страницы в конечную точку коллекции и выводит одну страницу, `{items, next_cursor}`. Добавьте `--all`, чтобы следовать `next_cursor`, пока он не станет `null`.

```bash
DOMAIN_FILTER='id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger domain list \
  --filter "$DOMAIN_FILTER" \
  --select id \
  --limit 1
```

Фильтрация происходит до разбиения на страницы. Каждая коллекция принимает только свои собственные поля; неизвестное поле возвращает `invalid_filter`, а не пустой результат.

Фильтры записываются как условие SQL `WHERE`:

```text
quantity >= 10.5 and status in ["active", "paused"]
owned_by = "<I105_ACCOUNT>" or not exists(metadata.archived)
metadata.`display-name` is not null
```

Операторы сравнения: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` и `not in [...]`; `exists(field)`, `field is null` и `field is not null` проверяют наличие поля. Комбинируйте их с помощью `and`, `or`, `not` и скобок. `metadata.<key>` обращается к одной записи метаданных; сегмент пути, который не является идентификатором, например `display-name`, заключайте в обратные кавычки. Десятичные числа точные, поэтому `10.5` и `"10.5"` — один и тот же литерал. `!=` и `not in` также совпадают со строками, в которых нет этого поля.

Каждая команда `list` для коллекций, включая `ledger asset list`, `tx list` и команды `explorer`, принимает одни и те же флаги: `--filter` (псевдоним `--where`), `--sort`, `--select`, `--limit`, `--cursor`, `--all` и `--include-total`. С `-o jsonl` флаг `--all` выводит каждую строку результата на отдельной строке по мере поступления страниц:

```bash
iroha --config ./localnet/client.toml -o jsonl ledger asset list --all
```

### 3. Сортировать по стабильному ключу метаданных {#_3-sort-by-a-stable-metadata-key}

Ключи сортировки коллекций принимают объявленные поля и `metadata.<key>`; добавьте к ключу префикс `-` для сортировки по убыванию. Строки без ключа идут первыми при сортировке по возрастанию, а при равенстве порядок определяется идентичностью строки, поэтому используйте ключ, который заполнен последовательно во всей коллекции.

```bash
iroha --config ./localnet/client.toml \
  --machine \
  account list \
  --sort metadata.key \
  --limit 10 \
  | jq '[.items[] | {id, metadata}]'
```

`--select` — это проекция на стороне сервера: `--select id,metadata` возвращает только эти поля, а неизвестное поле возвращает `invalid_select`. Каждое выбранное поле сохраняет свой JSON-путь из полной строки, поэтому `select=id,alias_binding.status` для определений активов даёт `{"id": …, "alias_binding": {"status": …}}`, с `null` для поля, которого нет в строке. Подписанные типизированные запросы всегда возвращают элементы целиком, поэтому проецируйте их результаты на стороне клиента с помощью `jq` или JavaScript, как показано выше.

### 4. Позвольте итератору Rust следовать за непрозрачными курсорами {#_4-let-the-rust-iterator-follow-opaque-cursors}

`limit` задаёт размер страницы. Итератор, возвращаемый `list`, запрашивает следующую страницу с серверным `next_cursor` только после того, как текущая страница прочитана, а `take` ограничивает логический результат. Здесь `client` — это `iroha::blocking::Client`.

```rust
use iroha::collections::{Collection, ListQuery, SortKey};

let query = ListQuery::new().sort_by(SortKey::asc("id")).limit(5);

for definition in client.list(Collection::AssetDefinitions, query).take(25) {
    let definition = definition?;
    println!("{:?} {:?}", definition.get("id"), definition.get("name"));
}
```

`client.list_page(&collection, &query)` возвращает одну страницу с её `next_cursor`. `iroha::collections` реэкспортирует общий язык запросов Torii, поэтому фильтр, построенный как `field("owned_by").eq("<I105_ACCOUNT>") & field("metadata.tier").is_not_null()`, отображается и проверяется точно так же, как его разбирает Torii. Асинхронный `iroha::client::Client` имеет те же методы; его `list` возвращает поток, который читается с помощью `TryStreamExt::try_next`.

`next_cursor` — это непрозрачная позиция в наборе ключей, привязанная к своей коллекции, пути, фильтру, сортировке и агрегату. Никогда не разбирайте и не синтезируйте его и не используйте повторно с другим фильтром или сортировкой; Torii отклоняет такое использование с `invalid_cursor`. `limit`, `select` и `include_total` могут меняться от страницы к странице. Строки, вставленные или удалённые между страницами, никогда не приводят к тому, что последующая страница повторяет или пропускает несвязанные строки.

### 5. Отправьте JSON-запрос и агрегируйте строки {#_5-send-a-json-query-and-aggregate-rows}

`POST …/query` принимает те же параметры управления в виде JSON-объекта. Его `filter` может также использовать JSON-форму, которую строят программы: узлы с `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` или `is_null`) и `args`. Десятичные числа в JSON-форме — это точные строки, например `"10.5"`.

```bash
curl -fsS https://taira.sora.org/v1/assets/definitions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": {"op": "eq", "args": ["owned_by", "<I105_ACCOUNT>"]},
        "sort": ["-id"],
        "select": ["id", "alias_binding.alias"],
        "limit": 20
      }' \
  | jq '{items, next_cursor}'
```

Только `POST` принимает `aggregate`, который группирует отфильтрованные строки и не может сочетаться с `select`. `having` фильтрует группы, а `sort` может использовать поля группировки и псевдонимы метрик:

```bash
curl -fsS "https://taira.sora.org/v1/assets/${DEFINITION_ID:?Set DEFINITION_ID to a Base58 asset definition ID}/holders/query" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{
        "filter": "quantity > 0",
        "aggregate": {
          "group_by": ["scope"],
          "metrics": [
            {"alias": "holders", "fn": "count"},
            {"alias": "supply", "fn": "sum", "field": "quantity"}
          ],
          "having": "holders >= 10"
        },
        "sort": ["-supply"]
      }' \
  | jq '.items'
```

Доступные функции: `count`, `sum`, `min`, `max`, `avg` и `distinct_count`. Агрегат принимает не более 8 полей `group_by` и 16 метрик. Агрегаты и `include_total` сканируют весь набор совпадений, поэтому запрашивайте их только при необходимости. `total` и `count` точны; `avg` округляет к нулю до шести знаков после запятой или до масштаба суммы, в зависимости от того, что больше.

### 6. Постранично просмотрите историю транзакций {#_6-page-through-transaction-history}

Транзакции (`POST /v1/transactions/query`), транзакции аккаунта (`/v1/accounts/{account_id}/transactions`), движения по аккаунту (`/v1/accounts/{account_id}/history`), активность контрактов (`/v1/contracts/activity`) и события контрактов (`/v1/contracts/events`) являются коллекциями истории. Строки идут от новых к старым, а курсор хранит координаты блока, поэтому транзакции, зафиксированные во время постраничного просмотра, никогда не сдвигают последующие страницы. Коллекции истории отклоняют пользовательскую сортировку, `include_total=true` и агрегацию. Нижняя граница для `block_height` в `and` верхнего уровня фильтра позволяет завершить сканирование раньше:

```bash
curl -fsS https://taira.sora.org/v1/transactions/query \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"filter": "block_height >= 1200 and result_ok = false", "limit": 20}' \
  | jq '{rows: [.items[] | {entrypoint_hash, block_height, timestamp_ms}], next_cursor}'

iroha --config ./localnet/client.toml \
  tx list --account "<I105_ACCOUNT>" --filter 'result_ok = false' --limit 10
```

У каждой страницы ограниченный бюджет сканирования, поэтому избирательный фильтр может вернуть короткую или пустую страницу вместе с `next_cursor`; продолжайте следовать ему, пока он не станет `null`. Если сканирование исчерпает бюджет до того, как сможет выдать безопасное продолжение, запрос завершается ошибкой `query_scan_limit_exceeded`.

Строки транзакций содержат `block_height` и `block_index`. Поле-список совпадает, если совпадает любой его элемент, поэтому `asset_definition_ids = "<DEFINITION_ID>"` оставляет транзакции, явные инструкции которых, включая инструкции внутри мультиподписного предложения, ссылаются на это определение. Влияние вызовов контрактов на активы в этом поле не отражается. Движения по аккаунту добавляют `movement_index`, поэтому несколько движений одной транзакции разбиваются на страницы независимо, и содержат `asset_id` и `asset_definition_id` для фильтрации. События контрактов упорядочены по `block_height`, `output_index` и `emission_index`.

### 7. Читайте ленты Explorer {#_7-read-explorer-feeds}

Ленты Explorer используют `GET /v1/explorer/{collection}` и `POST /v1/explorer/{collection}/query` с `filter`, `select`, `limit` и `cursor`. Доступные ленты: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` и `instructions/latest`. Они сохраняют фиксированный серверный порядок, отклоняют пользовательскую сортировку, `include_total=true` и агрегацию и по умолчанию возвращают 25 строк на страницу при максимуме 100. Отфильтрованная страница может быть пустой и при этом содержать продолжение, а курсор привязан к полному фильтру и к видимости для вызывающей стороны.

Селекторы принадлежности, например `domain` для аккаунтов, используются только в фильтрах и принимают одно строковое равенство во внешней конъюнкции:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

В [справочнике по конечным точкам](/ru/reference/torii-endpoints.md#collection-queries) перечислены селекторы принадлежности для каждой ленты.

### 8. Читайте разрешения, подписки и манифесты из SDK {#_8-read-permissions-subscriptions-and-manifests-from-an-sdk}

Строки действующих разрешений содержат `name` и `payload`, включая выдачи, унаследованные от ролей. Планы подписок содержат `id`, `provider`, `billing` и `pricing`; подписки представляют собой плоские строки с `id`, `owned_by`, `status` в нижнем регистре, полями состояния, `invoice` и `plan`. Записи манифестов UAID находятся в `items` и ограничены UAID в пути. SDKs для JavaScript, Python, Swift, Kotlin и C# предоставляют те же параметры запросов, страницу и итератор курсора для коллекций.

::: code-group

```js [JavaScript]
import { ToriiClient } from '@iroha/iroha-js/torii'

const client = new ToriiClient('https://taira.sora.org')
const permissions = await client.accountPermissions('<I105_ACCOUNT>').list({
  filter: 'name = "CanRegisterDomain"',
  includeTotal: true,
})
const subscriptions = await client.subscriptions.list({
  filter: 'status = "active"',
})
const manifests = await client.uaidManifests('<UAID>').list({
  filter: 'dataspace_id = 11 and status = "Active"',
})
const blocks = await client.explorerBlocks.list({ limit: 5 })
console.log(permissions.total, blocks.items.map((block) => block.height))
```

```python [Python]
from iroha_python import ToriiClient

with ToriiClient("https://taira.sora.org", chain_discriminant=369) as client:
    permissions = client.accounts.permissions("<I105_ACCOUNT>").list(include_total=True)
    plans = client.subscription_plans.list(limit=10)
    manifests = client.uaid_manifests("<UAID>").list(filter="dataspace_id = 11")
    history = client.accounts.history("<I105_ACCOUNT>")
    for row in history.iter(filter="result_ok = true", limit=50):
        print(row["block_height"], row["movement_index"])
```

:::

## Проверить {#verify}

Точный фильтр домена должен возвращать только `universal.universal`. Проверьте результат, а не только успешный выход CLI:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter "$DOMAIN_FILTER" --select id --limit 1 \
  | jq -e '[.items[].id] == ["universal.universal"]'
```

Для запросов к приложениям с пагинацией также проверьте, что идентификаторы не повторяются на разных страницах, запрошенный логический лимит никогда не превышается, а отклонённый курсор приводит к перезапуску с задокументированной контрольной точки.

## Устранение неполадок {#troubleshooting}

- Одиночный запрос не принимает итерируемые параметры фильтра, сортировки, постраничного отображения или выборки. Используйте соответствующий список запросов, когда необходимы эти элементы управления.
- `limit` — это размер страницы, а не общий результат: не меньше 1 и не больше `torii.app_api_max_list_limit` узла (по умолчанию 500); значение по умолчанию в Torii — 100. Чтобы прочитать больше, следуйте `next_cursor`, `--all` или итератору SDK.
- `invalid_cursor` означает, что курсор имеет неверный формат или относится к другой коллекции, пути, фильтру, сортировке или агрегату. Перезапустите запрос; не пытайтесь исправить непрозрачное значение.
- Избирательный фильтр может вернуть короткую или пустую страницу с ненулевым `next_cursor`. Продолжайте следовать ему, пока он не станет `null`.
- `--filter` и параметр HTTP `filter` используют текстовую грамматику Torii, например `id = "universal.universal"` или `exists(metadata.tier)`. Объект предиката JSON не является текстом фильтра и отклоняется как недопустимый `filter`; JSON-форму принимает только тело `POST …/query`.
- `invalid_filter` с позицией, например `(column 17)`, указывает на синтаксическую ошибку. Используйте `and`, `or` и `not` вместо `&&`, `||` и `!`, заключайте текстовые значения в кавычки, а сегменты пути, такие как `display-name`, — в обратные кавычки.
- Для неизвестного поля коллекции `details.expected` перечисляет допустимые поля, а `details.hint`, если присутствует, предлагает похожее имя или путь `metadata.<key>`. Для неизвестного параметра или члена тела запроса `invalid_query` перечисляет допустимые имена. CLI выводит эти подсказки и завершается с кодом `4` при недопустимых флагах и отказах Torii вида `invalid_*`.
- `query_scan_limit_exceeded` охватывает ограничения на число строк, групп и различных значений, а также сканирования истории, которые не могут выдать безопасное продолжение. Сузьте фильтр, например с помощью границ `block_height` для коллекций истории. `query_capacity_exceeded` может означать, что чтение превысило допустимый бюджет байтов; используйте страницу меньшего размера или более избирательный запрос.
- В строках могут появляться новые поля; игнорируйте поля, которые неизвестны вашему клиенту.
- Широкие неограниченные запросы увеличивают нагрузку на сетевых участников и потребление памяти клиента. Установите логическое ограничение и размер страницы, соответствующие потребителю.
- Подписанный `/v1/query` не является API для получения списков. Он допускает единичные запросы и несколько нефильтрованных итерируемых запусков, а остальные, например `FindDomains` или `FindAssetDefinitions`, отклоняет с `signed_query_shape_not_admitted`. Конечные точки коллекций, команды CLI `list` и читатели коллекций SDK используют общую грамматику фильтров, сортировки и курсоров.

## Исходные и сопутствующие документы {#source-and-related-docs}

- [Контракт запросов к коллекциям Torii на закрепленной версии исходного кода](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/torii/collection_queries.md)
- [Общий язык запросов на закреплённой версии исходного кода](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Флаги коллекций CLI на закреплённой версии исходного кода](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha_cli/src/collection_list.rs)
- [Чтение коллекций и итератор курсора Rust на закрепленной версии исходного кода](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/crates/iroha/src/collections.rs)
- [Допуск подписанных запросов на закрепленной версии исходного кода](https://github.com/hyperledger-iroha/iroha/blob/c8c872461e92f04325c350cdd952f4276e96f9dc/specs/query_json.md)
- [Запросы](/ru/blockchain/queries.md)
- [Справка по запросу](/ru/reference/queries.md)
- [Конечные точки коллекций Torii](/ru/reference/torii-endpoints.md#collection-queries)
- [События потока](/ru/cookbook/stream-events.md)
- [JavaScript и TypeScript](/ru/guide/tutorials/javascript.md)
