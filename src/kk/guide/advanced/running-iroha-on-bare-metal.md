---
translation_locale: kk
translation_source: /guide/advanced/running-iroha-on-bare-metal.md
translation_source_hash: 4e768ba6482f003a371a473b93727db392746ba3cafc9df65f19a7d853f4bbac
translation_status: machine-validated
translation_engine: bing-translator-llm+claude-opus-5-6
---

# Iroha жүйесін физикалық серверде іске қосу {#running-iroha-on-bare-metal}

[`iroha` · `iroha3d` · `kagami`](/kk/reference/binaries.md)

Түйіндерді Docker Compose арқылы емес, тікелей хосттарда іске қосқыңыз келсе, осы жұмыс тәртібін пайдаланыңыз. Kagami бір-біріне сәйкес генезисті, түйін конфигурацияларын, клиент конфигурациясын және іске қосу/тоқтату скрипттерін жазады.

## 1. Екілік файлдарды құрастыру {#_1-build-the-binaries}

Негізгі Iroha жұмыс кеңістігінен мынаны орындаңыз:

```bash
cargo build --locked --release \
  -p irohad --bin iroha3d \
  -p iroha_cli --bin iroha \
  -p iroha_kagami --bin kagami
export PATH="$PWD/target/release:$PATH"
```

Нәтижесінде мыналар пайда болады:

- түйін демонына арналған `target/release/iroha3d`
- CLI үшін `target/release/iroha`
- `target/release/kagami` — кілттерді, генезисті, жергілікті желіні және желіні жасауға арналған

## 2. Жергілікті желіні жасау {#_2-generate-a-local-network}

Төрт түйінді Iroha 3 жергілікті желісін жасаңыз:

```bash
kagami localnet generate --peers 4 --out-dir ./localnet
```

Шығыс каталогы жаңа немесе бос болуы тиіс. Содан кейін онда жасалған `genesis.json`, `genesis.signed.nrt`, әр түйінге бір `peerN.toml` файлы, `client.toml`, көмекші скрипттер және дәл осы бумаға арналған нақты пәрмендері бар `README.md` болады. Әр түйіннің кілттері мен күйі `nodes/peerN/` ішінде орналасады.

`0` түйіні Torii қызметін 8080 портында, ал P2P байланысын 1337 портында ұсынады. Әрбір келесі түйін келесі портты пайдаланады. Оларды өзгерту үшін `--base-api-port` және `--base-p2p-port` опцияларын қолданыңыз.

::: tip

`kagami localnet up` төрт валидаторлы желіні құрып, іске қосады және оны Kagami сіз үшін басқарады. Іске қосулар арасында ол тізілімді сақтайды. Желіні басқару үшін `kagami localnet status`, `logs` және `down` пәрмендерін, ал оны қолданыстан шығару үшін `kagami localnet reset <NAME>` пәрменін пайдаланыңыз.

:::

## 3. Түйіндерді іске қосу {#_3-start-peers}

Жасалған бір реттік жергілікті желі үшін жасалған скриптті пайдаланыңыз:

```bash
bash ./localnet/start.sh
curl -sf http://127.0.0.1:8080/health
```

Скрипт іске қосатын `iroha3d` екілік файлын таңдау үшін `IROHAD_BIN` айнымалысын орнатыңыз. Әр түйін өз логын `peerN.log` файлына жазады.

Әр түйінді systemd сияқты процесс менеджеріне қосу керек болса, олардың әрқайсысын `iroha3d --config <file>` арқылы іске қосыңыз. Әр түйіннің конфигурация файлын, жеке кілттерін, қойма каталогын және порттарын бөлек ұстаңыз.

## 4. Желіні басқару {#_4-operate-the-network}

Жасалған клиент конфигурациясын пайдаланыңыз:

```bash
iroha --config ./localnet/client.toml ledger domain list
iroha --config ./localnet/client.toml \
  --operator-private-key-file "$PWD/localnet/runtime/operator-signer.key" \
  --output-format text ops sumeragi status
```

Жасалған жергілікті желіні мына пәрменмен тоқтатыңыз:

```bash
bash ./localnet/stop.sh
```

## 5. Түйіндерді бөлек хосттарда іске қосу {#_5-run-peers-on-separate-hosts}

Жергілікті желі барлық кілтті бір машинада сақтайды, сондықтан оны тек әзірлеу үшін пайдаланыңыз. Бөлек хосттар үшін әрқайсысында `kagami node init`, ал `kagami network create` пәрменін бір рет орындаңыз. Ешбір жеке кілт өз хостынан шықпайды. [Алғашқы валидаторларды жасау](/kk/guide/configure/peer-management.md#create-the-first-validators) бөліміндегі қадамдарды орындаңыз.

Жаңа желіні алғаш іске қосу үшін бір қосымша опция қажет:

```bash
iroha3d --config node/config.toml --sumeragi-assert-fresh-key
```

Бұл опцияны systemd юнитіне қоспаңыз. Одан кейінгі әрбір іске қосуда тек мынаны пайдаланыңыз:

```bash
iroha3d --config /srv/iroha/node/config.toml
```

## 6. Өндірістік орта туралы ескертпелер {#_6-production-notes}

- Өндірістік орта үшін жаңа жеке кілттер жасап, оларды репозиторийден тыс сақтаңыз.
- Валидаторлар мен олардың кілтке иелік дәлелдемелері жөнінде келісімде болуы үшін әр түйінге бірдей `network.toml` және қол қойылған генезис файлын беріңіз.
- Файл өзгерген сайын іске қоспас бұрын `iroha3d --config <file> --check-config` пәрменін орындаңыз.
- Консенсус қауіпсіздігінің жазбаларын (күй каталогындағы `kura-sumeragi-records`) сақтық көшірмелерге қоспаңыз. Қалпына келтірілген ескі жазба валидаторға екі рет дауыс беруге мүмкіндік беруі ықтимал.
- Қосылымдарды қабылдағыш мекенжайларын хосттың жергілікті интерфейстеріне түйінге басқа машиналардан қол жеткізілмеуі керек болғанда ғана байлаңыз.
- Torii қызметін сыртқа ашу, базалық аутентификация, TLS және жиілікті шектеу үшін кері проксиді немесе желіаралық қалқанды пайдаланыңыз.
- Генезисті немесе валидаторлар тізімін бір түйінде өзгертпеңіз. Олар желінің бүкіл жұмыс мерзіміне белгіленген.

Контейнерлердегі жергілікті әзірлеу үшін [Iroha 3 желісін іске қосу](../../get-started/launch-iroha.md) бетіндегі Docker Compose жұмыс тәртібін пайдаланыңыз.
