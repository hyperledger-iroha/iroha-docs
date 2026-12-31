---
translation_locale: ru
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 88b8693100b5164545ccffbe13b50c99aa4700837ce29da4b4b25b846b793965
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5
---

# Запрос состояния реестра {#query-ledger-state}

## Результат {#outcome}

Читайте домены, аккаунты, активы, NFT и транзакции с фильтрами, сортировкой, выбором полей и постраничной выдачей. Вы примените один и тот же язык запросов через HTTP, в CLI и на Rust, а отдельные записи прочитаете подписанным запросом.

## Предварительные требования {#prerequisites}

- `curl`, `jq`, Node.js 24 и текущий `iroha` CLI.
- Доступ к Taira только для чтения.
- Для примеров CLI и Rust — конфигурация клиента для Taira или сгенерированной [локальной сети](/ru/get-started/launch-iroha.md).
- Для примера на Rust — проект, закреплённый на той же ревизии исходного кода Iroha, что и целевая сеть.
- Для примеров SDK — `@iroha/iroha-js` или `iroha_python` из той же ревизии.

## Шаги {#steps}

### 1. Постранично прочитайте публичный ресурс Taira {#_1-page-through-a-public-taira-resource}

Все коллекции принимают одинаковые параметры:

| Параметр | Пример | Значение |
| --- | --- | --- |
| `filter` | `owned_by = "<ACCOUNT_ID>"` | какие строки оставить; записывается как предложение SQL `WHERE` |
| `sort` | `-quantity,id` | ключи сортировки; `-` означает порядок по убыванию |
| `select` | `id,name` | какие поля вернуть |
| `limit` | `50` | строк на странице; по умолчанию 100, а узлы по умолчанию допускают до 500 |
| `cursor` | предыдущий `next_cursor` | продолжить после страницы |
| `include_total` | `true` | вернуть также точное число подходящих строк |

Страница содержит `items` и `next_cursor`. Читайте страницы, пока `next_cursor` не станет равен `null`. Страница может быть неполной или даже пустой и всё равно иметь курсор.

::: code-group

```bash [curl]
curl -fsS -H 'Accept: application/json' --get \
  https://taira.sora.org/v1/domains \
  --data-urlencode 'sort=id' \
  --data-urlencode 'select=id,owned_by' \
  --data-urlencode 'limit=5' \
  --data-urlencode 'include_total=true' \
  | jq '{total, next_cursor, ids: [.items[].id]}'
```

```js [Node.js]
const root = 'https://taira.sora.org'

async function* domains() {
  let cursor = null
  do {
    const url = new URL('/v1/domains', root)
    url.search = new URLSearchParams({
      sort: 'id',
      select: 'id',
      limit: '50',
      ...(cursor ? { cursor } : {}),
    })

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok)
      throw new Error(`Taira returned HTTP ${response.status}`)

    const page = await response.json()
    yield* page.items
    cursor = page.next_cursor
  } while (cursor)
}

for await (const domain of domains()) console.log(domain.id)
```

:::

Для подсчёта общего числа нужен полный просмотр, поэтому запрашивайте его, только если показываете его пользователю.

Длинные фильтры удобнее передавать в теле `POST`. `POST` также может группировать строки и вычислять итоги по группам. Этот запрос подсчитывает домены каждого владельца:

```bash
curl -fsS -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "aggregate": {
      "group_by": ["owned_by"],
      "metrics": [{"alias": "domains", "fn": "count"}]
    },
    "sort": ["-domains"],
    "limit": 5
  }' \
  https://taira.sora.org/v1/domains/query | jq '.items'
```

Доступные функции: `count`, `sum`, `min`, `max`, `avg` и `distinct_count`. Агрегат принимает не более 8 полей `group_by` и 16 метрик. Агрегаты и `include_total` сканируют весь набор совпадений, поэтому запрашивайте их только при необходимости. `total` и `count` точны; `avg` округляет к нулю до шести знаков после запятой или до масштаба суммы, в зависимости от того, что больше.

`POST …/query` принимает те же параметры управления в виде JSON-объекта. Его `filter` может также использовать JSON-форму, которую строят программы: узлы с `op` (`and`, `or`, `not`, `eq`, `ne`, `lt`, `lte`, `gt`, `gte`, `in`, `nin`, `exists` или `is_null`) и `args`. Десятичные числа в JSON-форме — это точные строки, например `"10.5"`.

### 2. Фильтруйте и получайте данные пакетами через CLI {#_2-filter-and-batch-with-the-cli}

CLI-команды `list` принимают те же параметры в виде опций:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Операторы сравнения: `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]` и `not in [...]`; `exists(field)`, `field is null` и `field is not null` проверяют наличие поля. Комбинируйте их с помощью `and`, `or`, `not` и скобок. `metadata.<key>` обращается к одной записи метаданных; сегмент пути, который не является идентификатором, например `display-name`, заключайте в обратные кавычки. Десятичные числа точные, поэтому `10.5` и `"10.5"` — один и тот же литерал. `!=` и `not in` также совпадают со строками, в которых нет этого поля.

`--all` проходит по всем курсорам. С `-o jsonl` команда выводит по одной записи на строку по мере поступления страниц:

```bash
iroha --config ./localnet/client.toml -o jsonl account list --all
```

### 3. Фильтруйте по метаданным и выбирайте поля {#_3-filter-by-metadata-and-select-fields}

`metadata.<key>` обозначает одну запись метаданных. По ней можно фильтровать и сортировать, её можно вернуть. Ключ, который не является простым идентификатором, заключайте в обратные кавычки:

```bash
iroha --config ./localnet/client.toml account list \
  --filter 'exists(metadata.cookbook_profile)' \
  --select id,metadata.cookbook_profile

iroha --config ./localnet/client.toml account list \
  --filter 'metadata.`ui-order` > 1' --sort 'metadata.`ui-order`'
```

Ключи сортировки коллекций принимают объявленные поля и `metadata.<key>`; добавьте к ключу префикс `-` для сортировки по убыванию. Строки без ключа идут первыми при сортировке по возрастанию, а при равенстве порядок определяется идентичностью строки, поэтому используйте ключ, который заполнен последовательно во всей коллекции.

### 4. Читайте страницы из Rust {#_4-page-from-rust}

Клиент Rust строит тот же запрос из типизированных частей. `list_page` читает одну страницу, а `list` возвращает итератор, который загружает следующие страницы по мере надобности:

```rust
use iroha::{
    account_address::encode_account_id_to_i105,
    blocking::Client,
    collections::{Collection, ListQuery, SortKey, field},
};

let client = Client::new(config)?;

// Asset definitions owned by this account, by id, 25 per page
let me = encode_account_id_to_i105(
    client.client().account(),
    client.client().account_chain_discriminant(),
)?;
let query = ListQuery::new()
    .filter(field("owned_by").eq(me))
    .sort_by(SortKey::asc("id"))
    .limit(25);
let first_page = client.list_page(&Collection::AssetDefinitions, &query)?;
println!(
    "{} definitions on the first page; more pages: {}",
    first_page.items.len(),
    first_page.has_more()
);

for definition in client.list(Collection::AssetDefinitions, query) {
    println!("{:?}", definition?.get("id"));
}
```

`next_cursor` — это непрозрачная позиция в наборе ключей, привязанная к своей коллекции, пути, фильтру, сортировке и агрегату. Никогда не разбирайте и не синтезируйте его и не используйте повторно с другим фильтром или сортировкой; Torii отклоняет такое использование с `invalid_cursor`. `limit`, `select` и `include_total` могут меняться от страницы к странице. Строки, вставленные или удалённые между страницами, никогда не приводят к тому, что последующая страница повторяет или пропускает несвязанные строки.

### 5. Прочитайте одну запись подписанным запросом {#_5-read-one-record-with-a-signed-query}

Такие команды, как `account get` и `ledger asset get`, отправляют подписанный запрос одной записи. `ledger query stdin` отправляет в формате JSON любой поддерживаемый запрос, например запрос параметров сети:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Подпись позволяет сети вернуть данные, которые может читать только ваш аккаунт. Типы запросов перечислены в [справочнике по запросам](/ru/reference/queries.md).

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

Ленты Explorer используют `GET /v1/explorer/{collection}` и `POST /v1/explorer/{collection}/query` с `filter`, `select`, `limit` и `cursor`. Доступные ленты: `accounts`, `domains`, `asset-definitions`, `assets`, `nfts`, `rwas`, `blocks`, `transactions`, `transactions/latest`, `instructions` и `instructions/latest`. Они сохраняют фиксированный серверный порядок, отклоняют пользовательскую сортировку, `include_total=true` и агрегацию и по умолчанию возвращают 25 строк на страницу при максимуме 100, а для `blocks` — 1000. Отфильтрованная страница может быть пустой и при этом содержать продолжение, а курсор привязан к полному фильтру и к видимости для вызывающей стороны.

Селекторы принадлежности, например `domain` для аккаунтов, используются только в фильтрах и принимают одно строковое равенство во внешней конъюнкции:

```bash
iroha --config ./localnet/client.toml \
  explorer accounts \
  --filter 'domain = "universal.universal" and owned_assets > 0' \
  --limit 25
```

В [справочнике по конечным точкам](/ru/reference/torii-endpoints.md#ledger-visibility-and-explorer-cursors) перечислены селекторы принадлежности для каждой ленты.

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

## Проверка {#verify}

Точный фильтр по домену должен вернуть только `universal.universal`. Проверяйте сам результат, а не только успешное завершение CLI:

```bash
iroha --config ./localnet/client.toml \
  --machine \
  ledger domain list --filter 'id = "universal.universal"' \
  | jq -e '(.items | length) == 1 and .items[0].id == "universal.universal"'
```

Для запросов приложения с постраничной выдачей проверьте также, что ID не повторяются на разных страницах и что ваш код останавливается, когда `next_cursor` равен `null`.

## Устранение неполадок {#troubleshooting}

- `400 invalid_query` перечисляет допустимые имена параметров. Каждый параметр может встречаться только один раз.
- `400 invalid_filter` указывает столбец синтаксической ошибки или, если поле неизвестно, наиболее близкое имя поля. В командной оболочке заключайте весь фильтр в одинарные кавычки.
- `400 invalid_cursor` означает, что между страницами изменились фильтр, сортировка или путь. Начните снова с первой страницы. `limit` и `select` менять можно.
- `--filter` и параметр HTTP `filter` используют текстовую грамматику Torii, например `id = "universal.universal"` или `exists(metadata.tier)`. Объект предиката JSON не является текстом фильтра и отклоняется как недопустимый `filter`; JSON-форму принимает только тело `POST …/query`.
- `signed_query_shape_not_admitted` означает, что подписанный запрос потребовал список. Используйте вместо него команду коллекции. Подписанные запросы принимают типы, возвращающие одну запись, и несколько полных списков ID.
- `query_scan_limit_exceeded` охватывает ограничения на число строк, групп и различных значений, а также сканирования истории, которые не могут выдать безопасное продолжение. Сузьте фильтр, например с помощью границ `block_height` для коллекций истории. `query_capacity_exceeded` может означать, что чтение превысило допустимый бюджет байтов; используйте страницу меньшего размера или более избирательный запрос.
- В строках могут появляться новые поля; игнорируйте поля, которые неизвестны вашему клиенту.
- На неподписанный запрос публичный узел возвращает только публичные данные. Отсутствующая строка может объясняться правилом видимости, а не отсутствием объекта.

## Исходный код и связанные документы {#source-and-related-docs}

- [Спецификация запросов к коллекциям на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/torii/collection_queries.md)
- [JSON подписанного запроса на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/query_json.md)
- [Общий язык запросов на закреплённой версии исходного кода](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_torii_shared/src/list_query/mod.rs)
- [Флаги коллекций CLI на закреплённой версии исходного кода](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_cli/src/collection_list.rs)
- [Чтение коллекций и итератор курсора Rust на закрепленной версии исходного кода](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/src/collections.rs)
- [Пример запроса к коллекции на Rust на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha/examples/tutorial.rs)
- [Запросы](/ru/blockchain/queries.md)
- [Справочник по запросам](/ru/reference/queries.md)
- [Конечные точки коллекций Torii](/ru/reference/torii-endpoints.md#collection-queries)
- [События потока](/ru/cookbook/stream-events.md)
- [JavaScript и TypeScript](/ru/guide/tutorials/javascript.md)
