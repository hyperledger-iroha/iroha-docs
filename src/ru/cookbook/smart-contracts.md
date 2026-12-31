---
translation_locale: ru
translation_source: /cookbook/smart-contracts.md
translation_source_hash: 5b4d56ca11a4ffaa0c552294912bc69e1d6020f7f58a18abdc4bd8c2907e5db4
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6+claude-opus-5-5+reviewed-supplemental-naming-link
---

# Сборка и развёртывание смарт-контракта {#build-and-deploy-a-smart-contract}

## Результат {#outcome}

Напишите небольшой контракт Kotodama, протестируйте его на своём компьютере, разверните в локальной сети и вызовите. Контракт подсчитывает приветствия в состоянии реестра.

## Предварительные требования {#prerequisites}

- Рабочая копия репозитория Iroha на коммите `ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76`, при этом `kagami`, `iroha3d` и `iroha` из одной и той же сборки доступны через `PATH`. См. [Установка Iroha](/ru/get-started/install-iroha.md).
- Компилятор `koto` с той же страницы.
- `jq`.

Аккаунт со средствами вам не нужен. При развёртывании `kagami` создаёт локальную сеть с пополненным аккаунтом разработчика.

Работа распределена между следующими инструментами:

| Инструмент | Для чего использовать |
| --- | --- |
| `koto` | проверка, тестирование, форматирование и компиляция отдельных файлов Kotodama |
| `kagami contract` | развёртывание и вызов контрактов в локальной сети |
| `musubi` | управление контрактом как пакетом и его развёртывание в Taira или другой сети |
| `iroha contract` | локальная отладка байт-кода и чтение контрактов в любой сети |

## Шаги {#steps}

### 1. Напишите контракт {#_1-write-the-contract}

Создайте каталог в своём репозитории Git и сохраните этот файл как `contracts/hello.ko`. Это [пример `hello`](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/hello/hello.ko) из репозитория Iroha:

```kotodama file=contracts/hello.ko
seiyaku Hello {
    state int greetings;

    // Runs once after deployment, before any other entrypoint can be called.
    hajimari() {
        greetings = 0;
    }

    kotoage fn greet() authorize(anyone) -> int {
        debug::info("Hello from Kotodama");
        greetings = greetings + 1;
        return greetings;
    }

    view fn count() authorize(anyone) -> int {
        return greetings;
    }
}
```

| Ключевое слово | Значение |
| --- | --- |
| `seiyaku` | контракт |
| `state` | значение, которое реестр хранит между вызовами |
| `hajimari` | функция, которая задаёт начальное состояние; выполняется один раз |
| `kotoage fn` | публичная функция, которую вызывает транзакция; может менять состояние |
| `view fn` | публичная функция, которая только читает состояние; транзакция для неё не нужна |
| `authorize(anyone)` | кто может вызывать функцию; это должна указывать каждая публичная функция |

Kotodama компилируется в байт-код для виртуальной машины Iroha (IVM). Это не язык исходного кода для WASM или EVM.

### 2. Протестируйте его {#_2-test-it}

Тесты находятся в отдельном модуле, в котором указан контракт. Сохраните этот файл как `tests/hello.test.ko`:

```kotodama file=tests/hello.test.ko test
module HelloTests {
    koto_test { target: "../contracts/hello.ko" }

    fixture accounts {
        actor("alice");
        grant_seiyaku_lifecycle_permission("alice", "hajimari");
    }

    #[test(fixture = "accounts")]
    fn greet_counts_up() {
        test::invoke_kotoage_as(actor: "alice", kotoage: "hajimari", arguments: {});
        test::invoke_kotoage_as(actor: "alice", kotoage: "greet", arguments: {});
        let counted = test::invoke_kotoage(kotoage: "count", arguments: {});
        test::assert_eq(actual: counted, expected: 1);
    }
}
```

Проверьте контракт, затем запустите тест. Тест выполняет скомпилированный контракт в локальной IVM, без сети:

```bash
koto check contracts/hello.ko
koto test tests/hello.test.ko
```

### 3. Скомпилируйте и изучите байт-код {#_3-compile-and-inspect-the-bytecode}

`kagami contract deploy` компилирует контракт за вас. Соберите файл самостоятельно, если хотите проверить точный артефакт или выполнить одну точку входа в отладчике:

```bash
mkdir -p build
koto build contracts/hello.ko \
  --out build/hello.to \
  --manifest-out build/hello.manifest.json

jq . build/hello.manifest.json
```

Файл `.to` — это байт-код. В манифесте перечислены точки входа, их аргументы и те, кто может их вызывать. Чтобы позже убедиться, что оба файла по-прежнему соответствуют исходному коду, повторите команду с `--verify`; она ничего не записывает.

### 4. Разверните его в локальной сети {#_4-deploy-it-to-a-local-network}

```bash
kagami localnet up
kagami contract deploy contracts/hello.ko --json > build/deployment.json

jq '{alias: .receipt.contract_alias, address: .receipt.contract_address}' \
  build/deployment.json
```

`deploy` компилирует исходный код, загружает байт-код, регистрирует манифест и создаёт экземпляр контракта. Команда подписывает каждую транзакцию на вашем компьютере и ждёт, пока та не получит статус Applied. Контракт получает псевдоним `Hello::universal` — своё имя в пространстве данных `universal`.

Если развёртывание остановилось на полпути, `kagami contract saved` выводит его журнал. Выполните `kagami contract deploy --resume <JOURNAL>`, чтобы продолжить с теми же подписанными транзакциями.

### 5. Инициализируйте и вызовите его {#_5-initialize-and-call-it}

Развёртывание не запускает `hajimari`. Пока вы этого не сделаете, контракт отклоняет все остальные вызовы:

```bash
kagami contract call Hello::universal --entrypoint hajimari
kagami contract call Hello::universal --entrypoint greet --readback count
```

Каждый вызов — это транзакция, за которую платится комиссия. `--max-fee` задаёт наибольшую сумму, которую вы согласны заплатить; по умолчанию это 1000 единиц актива комиссии этой сети. `--readback` выполняет функцию просмотра после того, как вызов получает статус Applied, и выводит её результат.

Передавайте аргументы одним объектом JSON. Записывайте значения `int` десятичными строками, например `--args '{"step":"2"}'`.

### 6. Разверните его в Taira {#_6-deploy-to-taira}

`kagami` управляет вашими собственными сетями. Для Taira поместите контракт в пакет Musubi, который привязывает его к кошельку и к псевдониму контракта в домене, которым вы владеете:

```bash
musubi new coffee-club
cd coffee-club
musubi test

musubi wallet create
musubi wallet fund
musubi wallet namespace '<YOUR_DOMAIN>.universal'
musubi network configure taira --wallet default \
  --contract coffee-club --alias 'coffee::<YOUR_DOMAIN>.universal'
musubi deploy --activate
```

Развёртывать контракт может обычный аккаунт со средствами; разрешение от оператора не нужно. За домен взимается ежегодная арендная плата, поэтому прочитайте котировку. Вызовы, функции просмотра и обновления описаны в разделе [Пакеты Musubi](/ru/guide/tutorials/musubi.md).

## Проверка {#verify}

Прочитайте счётчик без транзакции:

```bash
kagami contract view Hello::universal --entrypoint count
```

После одного приветствия результат равен `"1"`. Затем прочитайте тот же контракт через `iroha` CLI, который работает с любой сетью и любой конфигурацией клиента:

```bash
CONFIG="$(kagami context show --json | jq -er .client_config)"

iroha --config "$CONFIG" contract alias resolve Hello::universal
iroha --config "$CONFIG" contract view \
  --contract-alias Hello::universal \
  --entrypoint count
```

Псевдоним должен разрешаться в адрес из `build/deployment.json`. Остановите сеть командой `kagami localnet down`; реестр при этом сохраняется.

## Устранение неполадок {#troubleshooting}

- `koto` сообщает код каждой ошибки компилятора. `koto explain <CODE>` показывает, что она означает и как её исправить.
- Если вызов отклонён до инициализации, значит, `hajimari` ещё не выполнялся. Точная команда есть в выводе развёртывания.
- Вызывающий аккаунт без разрешения получает отказ, если точка входа объявляет такое разрешение, например `authorize(Increment)`. Владелец контракта выдаёт его с помощью `CanUseContractPermission`; см. [Смарт-контракты](/ru/blockchain/smart-contracts.md).
- Контракт, который перемещает активы или изменяет другие объекты реестра, действует от имени собственного аккаунта. Выдавайте нужные ему разрешения и балансы этому аккаунту, а не вызывающему.
- `kagami` и `iroha3d` должны быть из одной и той же сборки. Если после пересборки `localnet up` отклоняет сохранённый реестр, выполните `kagami localnet reset local`.
- `deployment authority lacks CanManageAccountAlias` или сообщение исполнителя `authority is not permitted to manage contract alias` означает, что аккаунт не может привязать этот псевдоним. Используйте псевдоним в принадлежащем вам домене или получите у владельца этой области точное разрешение на псевдоним либо разрешение на его домен или пространство данных; в локальной сети предоставьте его в генезисе.
- Несоответствие технического манифеста или ABI означает, что байткод, технический манифест и среда выполнения узла не описывают один и тот же артефакт. Пересоберите на закреплённой ревизии исходного кода, затем повторно запустите сборку с `--verify`.
- Сеть может защитить пространство имён. Контракты в нём развёртываются через одобренное предложение управления, а прямое развёртывание отклоняется.

## Исходный код и связанные документы {#source-and-related-docs}

- [Примеры контрактов на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/examples/README.md)
- [Команда набора инструментов Kotodama на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/kotodama_toolchain/src/bin/koto.rs)
- [Руководство по Kagami на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_kagami/README.md)
- [Спецификация развёртывания контрактов на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/specs/contract_deployment.md)
- [Интеграционные тесты контрактов на закреплённом коммите](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/integration_tests/tests/contracts.rs)
- [Смарт-контракты](/ru/blockchain/smart-contracts.md)
- [Справочник по CLI](/ru/get-started/operate-iroha-via-cli.md)
