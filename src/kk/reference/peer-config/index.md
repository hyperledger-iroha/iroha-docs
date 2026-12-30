---
translation_locale: kk
translation_source: /reference/peer-config/index.md
translation_source_hash: e38a9deb1287321a1043c2c114899fcb79fb95bd7a354f3b61f58786256f00b0
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha жүйесін конфигурациялау {#configuring-iroha}

Түйіннің жергілікті конфигурациясы TOML файлдарында орнатылады. Ол [`SetParameter`](/kk/blockchain/instructions.md#setparameter) нұсқаулары арқылы өзгертілетін блокчейндегі конфигурациядан өзгеше. Өндірістік ортадағы жұмыс тәртібі конфигурация файлында немесе блокчейндегі параметрде көрсетілуі тиіс; орта айнымалылары мүмкіндіктерді қосып-өшіретін құрал емес.

Бұл бетте түйін файлын жазу, оны бірнеше файлға бөлу және нәтижені тексеру жолы көрсетіледі. Кіріспені [Түйінді конфигурациялау](/kk/guide/configure/overview.md) бетінен қараңыз.

Конфигурация файлының жолын көрсету үшін CLI құралының [`--config`](../iroha3d-cli#arg-config) аргументін пайдаланыңыз.

Жұмыс істеп тұрған торап клиенттерге көрсететін параметрлерді оқу үшін [`GET /v1/configuration`](/kk/reference/torii-endpoints.md#operator-request-protocol) сұрауына оператордың рұқсат етілген кілтімен қол қойыңыз. TOML файлын өңдегеннен кейін торапты қайта іске қосыңыз.

`kagami node init` жұмысқа дайын түйін файлын жазады. Ең шағын пайдалы файл барлық түйінге ортақ файлды кеңейтіп, бір түйіннің мәндерін қосады:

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

## Үлгі {#template}

Әр параметрдің толық сипаттамасын [Параметрлер](./params.md) анықтамасынан қараңыз.

::: details `peer.template.toml`

<<< @/snippets/peer.template.toml

:::

## Конфигурация файлдарын біріктіру {#composing-configuration-files}

TOML конфигурация файлдарында басқа TOML файлын (файлдарын) көрсететін қосымша `extends` өрісі бар. Онда бір немесе бірнеше жол болуы мүмкін:

::: code-group

```toml [Single]
extends = "single-path.toml"
```

```toml [Multiple]
extends = ["file1.toml", "file2.toml"]
```

:::

Iroha `extends` ішінде көрсетілген барлық файлды рекурсивті түрде оқып, оларды қабаттарға біріктіреді; кейінгі қабаттар алдыңғыларын параметр деңгейінде алмастырады. Мысалы, `config.toml` оқылғанда:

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

Нәтижелі конфигурацияда `chain` мәні `a.toml` файлынан, `max_content_len` мәні `b.toml` файлынан, ал `torii.address` мәні `config.toml` файлынан алынады (`b.toml` мәнін алмастырады).

Мына ережелер де қолданылады:

- `extends` ішіндегі жол сол жазылған файлдың каталогынан басталады.
- Түйінді `--config` арқылы іске қосқанда, ол конфигурация мәндерін орта айнымалыларынан оқымайды.
- Тізім — бір мән. Кейінгі файл бүкіл тізімді алмастырады.
- Бір түйін файлы ең көбі 64 файлды 32 деңгей тереңдікке дейін жүктей алады. Файлдар бір-біріне айнала сілтей алмайды және символдық сілтеме бола алмайды.

## Ақауларды жою {#troubleshooting}

Түйінді іске қоспай, файлды тексеріңіз. Пәрмен жетіспейтін, қате және белгісіз параметрлерді хабарлайды:

```bash
iroha3d --config config.toml --check-config
```

Конфигурацияның қалай оқылып, талданғанының трассасын көру үшін CLI құралының [`--trace-config`](../iroha3d-cli#arg-trace-config) опциясын беріңіз.
