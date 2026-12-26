---
translation_locale: ru
translation_source: /cookbook/query-ledger-state.md
translation_source_hash: 6a424d90a7ddd293a3f1d82e9533217cd1cf58f687f104501a97c180915ac89a
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Запрос состояния реестра {#query-ledger-state}

## Результат {#outcome}

Читайте домены, аккаунты, активы, NFT и транзакции с фильтрами, сортировкой, выбором полей и постраничной выдачей. Вы примените один и тот же язык запросов через HTTP, в CLI и на Rust, а отдельные записи прочитаете подписанным запросом.

## Предварительные требования {#prerequisites}

- `curl`, `jq`, Node.js 24 и текущий `iroha` CLI.
- Доступ к Taira только для чтения.
- Для примеров CLI и Rust — конфигурация клиента для Taira или сгенерированной [локальной сети](/ru/get-started/launch-iroha.md).
- Для примера на Rust — проект, закреплённый на той же ревизии исходного кода Iroha, что и целевая сеть.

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

### 2. Фильтруйте и получайте данные пакетами через CLI {#_2-filter-and-batch-with-the-cli}

CLI-команды `list` принимают те же параметры в виде опций:

```bash
iroha --config ./localnet/client.toml \
  ledger domain list --filter 'id = "universal.universal"'

iroha --config ./localnet/client.toml \
  ledger asset holders --definition-alias xor#universal \
  --filter 'quantity >= 10.5' --sort -quantity --limit 10
```

Фильтры поддерживают `=`, `!=`, `<`, `<=`, `>`, `>=`, `in [...]`, `exists(...)` и `is null` в сочетании с `and`, `or` и `not`. Строки заключаются в двойные кавычки.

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

### 5. Прочитайте одну запись подписанным запросом {#_5-read-one-record-with-a-signed-query}

Такие команды, как `account get` и `ledger asset get`, отправляют подписанный запрос одной записи. `ledger query stdin` отправляет в формате JSON любой поддерживаемый запрос, например запрос параметров сети:

```bash
printf '%s\n' '{"singular":{"type":"FindParameters"}}' \
  | iroha --config ./localnet/client.toml ledger query stdin
```

Подпись позволяет сети вернуть данные, которые может читать только ваш аккаунт. Типы запросов перечислены в [справочнике по запросам](/ru/reference/queries.md).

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
- `signed_query_shape_not_admitted` означает, что подписанный запрос потребовал список. Используйте вместо него команду коллекции. Подписанные запросы принимают типы, возвращающие одну запись, и несколько полных списков ID.
- `query_scan_limit_exceeded` означает, что запрос читает слишком много строк. Добавьте фильтр по `id` или уберите `include_total`.
- На неподписанный запрос публичный узел возвращает только публичные данные. Отсутствующая строка может объясняться правилом видимости, а не отсутствием объекта.

## Исходный код и связанные документы {#source-and-related-docs}

- [Спецификация запросов к коллекциям на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/torii/collection_queries.md)
- [JSON подписанного запроса на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/specs/query_json.md)
- [Пример запроса к коллекции на Rust на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/a75648058b70af6a961af0570ed8142520aeca8b/crates/iroha/examples/tutorial.rs)
- [Запросы](/ru/blockchain/queries.md)
- [Справочник по запросам](/ru/reference/queries.md)
- [JavaScript и TypeScript](/ru/guide/tutorials/javascript.md)
