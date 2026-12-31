---
translation_locale: ru
translation_source: /reference/data-model-schema.md
translation_source_hash: 7e6cebdb3dd69b2b5f62ef847fdbd75931da02241cc8a971f816c430086d69f4
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Схема модели данных {#data-model-schema}

Схема модели данных перечисляет все типы, которые Iroha использует в транзакциях, запросах, событиях и сохранённом состоянии. Используйте её, чтобы сгенерировать типы для клиента или сравнить две сборки.

## Получение полной схемы {#get-the-full-schema}

Kagami записывает схему собственной сборки в формате JSON:

```bash
kagami advanced schema > iroha-data-model-schema.json
```

Соберите `kagami` из той же ревизии исходного кода, что и узел, для которого предназначена ваша интеграция, и храните файл рядом со сборкой, которую он описывает. Файл для этой ревизии есть и в репозитории: [`specs/references/schema.json`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/references/schema.json).

Файл представляет собой один объект JSON. Каждый ключ — это имя типа, а каждое значение описывает, как тип построен из других типов. Например, найдите имена, содержащие `Transfer`, затем выведите одно определение:

```bash
jq -r 'keys[] | select(contains("Transfer"))' iroha-data-model-schema.json

jq '.CanTransferNft' iroha-data-model-schema.json
```

Добавьте `--genesis-out <FILE>`, чтобы записать также схему манифеста генезиса.

## Проверка работающего узла {#check-a-running-node}

Torii предоставляет сводку по адресу `GET /v1/schema`. В ней указано число типов каждого вида и первые 64 имени типов в алфавитном порядке. Определений типов в ней нет.

```bash
export TORII_URL=http://127.0.0.1:8080

curl -fsS -H 'Accept: application/json' "$TORII_URL/v1/schema" \
  | jq '{types_total, structs, enums}'
```

Если числа различаются, два узла используют разные модели данных. Совпадение чисел не доказывает, что модели одинаковы, поэтому для этого используйте одинаковые ревизии исходного кода.

Этот маршрут входит в стандартную сборку `iroha3d`. Сборка без функции Cargo `schema-endpoint` возвращает `404`.

## Связанные материалы {#related-references}

Схема описывает типы, а не HTTP-маршруты. Запросы и ответы смотрите в [консоли Torii API](./torii-api-console.md). Двоичная форма этих типов описана в разделе [Norito](./norito.md).
