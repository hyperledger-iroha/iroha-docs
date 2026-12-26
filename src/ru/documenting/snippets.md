---
translation_locale: ru
translation_source: /documenting/snippets.md
translation_source_hash: 48d6670f100c7c6368fa03f163c9ff9e0322d36e51c22f89562b23b0e2ee2a2f
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Фрагменты кода {#code-snippets}

Сгенерированные фрагменты связывают примеры с кодом, конфигурацией и схемами той ревизии Iroha, из которой они получены.

## Обновление артефактов Iroha {#refreshing-iroha-artifacts}

Фрагменты, полученные из Iroha, хранятся в репозитории, поэтому для обычных сборок сайта не нужны ни доступ к сети, ни соседний репозиторий. Обновляйте их явно:

```bash
pnpm refresh:iroha --source /path/to/iroha
```

Скрипт `etc/refresh-iroha.ts` из репозитория сверяет чистую рабочую копию исходного кода с `provenance/iroha.json`, заново создаёт `/src/snippets` и снимок OpenAPI для Torii и обновляет хеши SHA-256. Проверяйте изменения содержимого и сведений о происхождении вместе. Обычная установка зависимостей и сборки VitePress используют файлы из репозитория и не загружают изменяемую ветку.

## Включение фрагментов {#including-snippets}

Чтобы включить сгенерированный или локальный исходный код, используйте [синтаксис фрагментов кода VitePress](https://vitepress.dev/guide/markdown#import-code-snippets):

```md
<<< @/snippets/client.template.toml
```

Чтобы включить именованную область кода, добавьте её имя:

```md
<<< @/example_code/lorem.rs#ipsum
```

Примеры, написанные вручную, должны быть небольшими. Для публичных интерфейсов, шаблонов конфигурации, сгенерированных схем и вывода команд предпочитайте обновляемые артефакты исходного кода.
