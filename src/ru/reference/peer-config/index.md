---
translation_locale: ru
translation_source: /reference/peer-config/index.md
translation_source_hash: 7be44b04ed4efa65ac68e8808b3c152ca1410cd7c638215b424c10935024f37e
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Настройка Iroha {#configuring-iroha}

Локальная конфигурация узла задаётся в файлах TOML. Это не то же самое, что конфигурация в реестре, которая меняется инструкциями [`SetParameter`](/ru/blockchain/instructions.md#setparameter). Поведение в промышленной эксплуатации должно задаваться файлом конфигурации или параметром в реестре; переменные окружения не служат переключателями функций.

На этой странице показано, как написать файл узла, разделить его на несколько файлов и проверить результат. Введение см. в разделе [Настройка узла](/ru/guide/configure/overview.md).

Чтобы указать путь к файлу конфигурации, используйте аргумент CLI [`--config`](../iroha3d-cli#arg-config).

Чтобы прочитать настройки, которые работающий узел открывает клиентам, подпишите запрос [`GET /v1/configuration`](/ru/reference/torii-endpoints.md#operator-request-protocol) разрешённым ключом оператора. После изменения файла TOML перезапустите узел.

`kagami node init` создаёт рабочий файл узла. Самый маленький полезный файл расширяет файл, общий для всех узлов, и добавляет значения одного узла:

```toml
extends = "network.toml"
data_dir = "."
public_key = "ea0130..."

[network]
address = "0.0.0.0:1337"
public_address = "203.0.113.7:1337"

[torii]
address = "127.0.0.1:8080"
```

## Шаблон {#template}

В разделе [Параметры конфигурации](./params.md) объясняются распространённые параметры. В разделе [Все параметры узла](./all-parameters.md) перечислены все параметры и сказано, что происходит с неизвестными, переименованными и удалёнными.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Объединение файлов конфигурации {#composing-configuration-files}

В файлах конфигурации TOML есть дополнительное поле `extends`, которое указывает на другие файлы TOML. В нём может быть один путь или несколько:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha рекурсивно читает все файлы, указанные в `extends`, и собирает их в слои; последующие слои заменяют значения отдельных параметров из предыдущих. Например, при чтении `config.toml`:

::: code-group

```toml [config.toml]
extends = ["a.toml", "b.toml"]

[torii]
address = "0.0.0.0:8080"
```

```toml [a.toml]
chain = "whatever"
```

```toml [b.toml]
[torii]
address = "localhost:4000"
max_content_len = 2048
```

:::

В итоговой конфигурации `chain` будет из `a.toml`, `max_content_len` — из `b.toml`, а `torii.address` — из `config.toml` (заменяет значение из `b.toml`).

Действуют также следующие правила:

- Путь в `extends` отсчитывается от каталога файла, в котором он указан.
- Если вы запускаете узел с `--config`, он не читает значения конфигурации из переменных окружения.
- Список — это одно значение. Более поздний файл заменяет список целиком.
- Один файл узла может загрузить не более 64 файлов с вложенностью до 32 уровней. Файлы не могут ссылаться друг на друга по кругу и не могут быть символическими ссылками.

## Устранение неполадок {#troubleshooting}

Проверьте файл, не запуская узел. Команда сообщает об отсутствующих, неверных и неизвестных параметрах:

```bash
iroha3d --config config.toml --check-config
```

Чтобы увидеть, как читается и разбирается конфигурация, передайте флаг CLI [`--trace-config`](../iroha3d-cli#arg-trace-config).
