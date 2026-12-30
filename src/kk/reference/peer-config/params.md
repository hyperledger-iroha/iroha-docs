---
translation_locale: kk
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Конфигурация параметрлері {#configuration-parameters}

Бұл бетте `iroha3d` түйінінің параметрлері тізілген. Басқа параметрлердің бәрінде әдепкі мән болғандықтан, түйіндердің көбі тек өз мекенжайлары мен кілттерін орнатады. Файлдарды жазу және біріктіру жолын білу үшін алдымен [Iroha жүйесін конфигурациялау](./index.md) бетін оқыңыз.

- `torii.address` сияқты атау `[torii]` кестесіндегі `address` кілтін білдіреді.
- **Env** орта айнымалысын көрсетеді. `--config` арқылы іске қосылған түйін оны елемейді.
- Түйін белгісіз кілті бар файлды қабылдамайды.
- Бұл параметрлер бір түйінге ғана қатысты. Барлық валидаторға ортақ болуы тиіс ережелер, мысалы блок ырғағы, [генезис блогынан](/kk/reference/genesis.md) алынады.

Кейбір қызмет бөлімдерінде осы бетте көрсетілгеннен әлдеқайда көп кілт бар. Олардың бәрі [конфигурацияның бастапқы кодында](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) анықталған.

[[toc]]

## Түбірлік деңгей {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Тізбек атауы. Желінің барлық түйіні бірдей мәнді пайдаланады және ол қол қойылған генезис блогына сәйкес келуі тиіс.

`chain` өрісіне оператор таңдаған `ChainId` мәнін енгізіңіз. Бас және кіші әріптерді ажыратып, 1–128 ASCII таңбасын пайдаланыңыз. Бірінші және соңғы таңба әріп немесе цифр болуы керек. Арасында `.`, `_`, `:`, `-` таңбаларын да қолдануға болады.

Транзакцияларда бұл мән болмайды. Оларда генезис блогының хэші болып табылатын [желі ID-і](#param-genesis-expected-hash) болады, сондықтан бір желі үшін қол қойылған транзакция басқа желіде жарамсыз.

<param-table type=string env=CHAIN />

::: code-group

```toml [Config File]
chain = "00000000-0000-0000-0000-000000000000"
```

```shell [Environment]
CHAIN="00000000-0000-0000-0000-000000000000"
```

:::

### `public_key` <Badge text="required" /> {#param-public-key}

Түйіннің ашық кілті. Ол ML-DSA-65 немесе BLS-normal кілті болуы тиіс және желінің барлық валидаторы бірдей алгоритмді пайдаланады.

<param-table type="public-key" env="PUBLIC_KEY" />

::: code-group

```toml [Config File]
public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

```shell [Environment]
PUBLIC_KEY="ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2"
```

:::

### `private_key` {#param-private-key}

Түйіннің жеке кілті. Ол `public_key` мәніне сәйкес келуі тиіс.

`private_key` және [`private_key_file`](#param-private-key-file) параметрлерінің дәл біреуін орнатыңыз. Кілт файлы құпия мәнді конфигурациядан тыс сақтайды.

<param-table env="PRIVATE_KEY">
<template #type>

Жол, жеке кілттің multihash мәні

</template>
</param-table>

::: code-group

```toml [Config File]
private_key = "8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

```shell [Environment]
PRIVATE_KEY="8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

:::

### `private_key_file` {#param-private-key-file}

Ішінде түйіннің жеке кілтінен басқа ештеңе жоқ файл. Оны тек түйін процесінің иесі оқи алуы керек.

[`data_dir`](#param-data-dir) орнатылып, ешқандай кілт конфигурацияланбаса, түйін `<data_dir>/secrets/validator.key` файлын пайдаланады.

<param-table type="file-path" env="PRIVATE_KEY_FILE" />

::: code-group

```toml [Config File]
private_key_file = "./secrets/validator.key"
```

```shell [Environment]
PRIVATE_KEY_FILE="./secrets/validator.key"
```

:::

### `data_dir` {#param-data-dir}

Түйін каталогы. Файлда орнатылмаған күй жолдары `<data_dir>/state/` ішіне, ал кілт файлдары `<data_dir>/secrets/` ішіне орналастырылады. Салыстырмалы жол оны орнататын файлдың каталогынан басталады.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

[Аккаунт мекенжайларының](/kk/reference/i105.md) префиксін таңдайтын сан. Minamoto үшін `753`, Taira үшін `369` немесе өз желіңіз үшін басқа мән пайдаланыңыз. Желінің барлық түйіні мен клиенті бірдей мәнді пайдалануы тиіс.

<param-table type="number" default-value="753" env="CHAIN_DISCRIMINANT" />

::: code-group

```toml [Config File]
chain_discriminant = 369
```

```shell [Environment]
CHAIN_DISCRIMINANT=369
```

:::

### `trusted_peers` {#param-trusted-peers}

Алдын ала анықталған сенімді түйіндер тізімі.

Олардың бәрі осы түйінмен бірдей консенсус алгоритмін пайдалануы тиіс: ML-DSA-65 немесе BLS-normal. Әр валидатор үшін сәйкес [`trusted_peers_pop`](#param-trusted-peers-pop) жазбасын да беріңіз.

<param-table env="TRUSTED_PEERS">
<template #type>

Түйін жолдарының массиві. P2P мекенжайы белгілі болса, `PUBLIC_KEY@ADDRESS` пайдаланыңыз; тек `PUBLIC_KEY` те қабылданады, бұл жағдайда түйін мекенжайы gossip арқылы анықталады.

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers = [
    "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
    "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338",
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS='[
  "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2@127.0.0.1:1337",
  "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77@127.0.0.1:1338"
]'
```

:::

### `trusted_peers_pop` {#param-trusted-peers-pop}

Сенімді валидатор түйіндерінің кілтке иелік дәлелдемесі жазбалары. Дәлелдеме валидатордың өз ашық кілтіне сәйкес жеке кілтті ұстайтынын көрсетеді. Жазбасы жоқ сенімді түйін — бақылаушы: ол тізбекті бақылайды, бірақ дауыс бермейді.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` және `pop_hex` өрістері бар нысандар массиві

</template>
</param-table>

::: code-group

```toml [Config File]
trusted_peers_pop = [
  { public_key = "ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2", pop_hex = "8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08" },
  { public_key = "ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77", pop_hex = "a14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913" },
]
```

```shell [Environment]
# as JSON
TRUSTED_PEERS_POP='[
  {"public_key":"ea01309060D021340617E9554CCBC2CF3CC3DB922A9BA323ABDF7C271FCC6EF69BE7A8DEBCA7D9E96C0F0089ABA22CDAADE4A2","pop_hex":"0x8515da750f81182aaba5c22fc9f03a01e81ed85e4495a2ca6b29a71c0c8549537e31e79cddf6ff285b9e22d0d9dc17ce0f46e7d0cf78b2ef9feab50c849a1ea8e1e4f07e966f6113faa8a999317545d9f111b8e08a7273913710b43a20b19c08"},
  {"public_key":"ea0130A7E9D016D723F72942FCF4B988FB599EA0E092F73C8B68E69F4E8B3FE542A3F7E48AD6CD15F3EB484E45F79399071F77","pop_hex":"0xa14eb180f0d78c55d2c034e91ccf691378e9c3ceed8e0b81d3e4b7c215c0dbb633bb9f1c5063911c31af4610016c164015f0f93db3c7df6a2ad0c39338fe7695b976a59fd13797615f229fbd77276a8bb2842e4e44fadcafdb7b37f4a143b913"}
]'
```

:::

### Басқа түбірлік параметрлер {#root-other}

| Параметр | Әдепкі мән | Мақсаты |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | түйін кілтінен шығарылады | SoraNet тасымалының қол алысуында түйінді анықтайтын Ed25519 кілті |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | түйін кілтінен шығарылады | Сол кілттің жеке бөлігі; ең көбі біреуін орнатыңыз |
| `telemetry_profile` | `operator` | [Телеметрия](#telemetry) бөлімін қараңыз |
| `lifecycle.exit_on_stdin_close` | `false` | Стандартты кіріс жабылғанда түйінді тоқтату. Тек түйінді қадағалайтын бағдарламаға арналған |

## Генезис {#genesis}

Алғаш және қайта іске қосқанда генезис сенім түбірінің дәл бір көзі қажет: `genesis.expected_hash` немесе `genesis.expected_hash_file`. Жасалған торап конфигурациялары екіншісін қолданып, қол қойылған блок жанындағы `genesis.expected_hash` файлын көрсетеді. Жасалған профильді көшіргенде осы байланысты сақтаңыз.

### `genesis.file` {#param-genesis-file}

`kagami genesis sign` жасаған, қол қойылған генезис блогы мазмұнының файл жолы. Жасалған профильдер оны әдетте Norito пішіміндегі `.nrt` файлы ретінде жазады.

<param-table type="file-path" env="GENESIS" />

::: code-group

```toml [Config File]
[genesis]
file = "./genesis.signed.nrt"
```

```shell [Environment]
GENESIS="./genesis.signed.nrt"
```

:::

### `genesis.public_key` <Badge text="required" /> {#param-genesis-public-key}

Генезис кілттер жұбының ашық кілті.

<param-table type="public-key" env="GENESIS_PUBLIC_KEY" />

::: code-group

```toml [Config File]
[genesis]
public_key = "ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

```shell [Environment]
GENESIS_PUBLIC_KEY="ed01208BA62848CF767D72E7F7F4B9D2D7BA07FEE33760F79ABE5597A51520E292A0CB"
```

:::

### `genesis.expected_hash_file` {#param-genesis-expected-hash-file}

Желі ID-і, яғни қол қойылған генезис блогының хэші жазылған файл. Оны Kagami генезиске қол қойған кезде жазады. Генезис блогының немесе сақталған тізбектің хэші басқа болса, түйін іске қосылудан бас тартады.

Түйінге әр іске қосылған сайын осы параметр немесе [`genesis.expected_hash`](#param-genesis-expected-hash) қажет.

<param-table type="file-path" env="GENESIS_EXPECTED_HASH_FILE" />

::: code-group

```toml [Config File]
[genesis]
expected_hash_file = "./genesis.expected_hash"
```

```shell [Environment]
GENESIS_EXPECTED_HASH_FILE="./genesis.expected_hash"
```

:::

### `genesis.expected_hash` {#param-genesis-expected-hash}

Басқа файлға сілтемеуі керек файлға арналған желі ID-інің өзі. Kagami жазатын толық мәнді `hash:` префиксімен және бақылау сомасымен бірге көшіріңіз.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Қол қойылмаған генезис манифестінің міндетті емес жолы. Түйін іске қосылғанда оны қол қойылған генезис блогымен салыстырады.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Желі {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Консенсус (sumeragi) және блок синхрондау (block_sync) мақсатындағы түйінаралық байланысқа арналған мекенжай.

<param-table type="socket-addr" env="P2P_ADDRESS" />

::: code-group

```toml [Config File]
[network]
address = "0.0.0.0:1337"
```

```shell [Environment]
P2P_ADDRESS=0.0.0.0:1337
```

:::

### `network.public_address` <Badge text="required" /> {#param-network-public-address}

Түйінаралық мекенжай (сыртқы, басқа түйіндерге көрінетін түрі).

Қосылған түйіндерге gossip арқылы жіберіледі, олар да оны басқа түйіндерге тарата алады.

<param-table type="socket-addr" env="P2P_PUBLIC_ADDRESS" />

::: code-group

```toml [Config File]
[network]
public_address = "203.0.113.7:1337"
```

```shell [Environment]
P2P_PUBLIC_ADDRESS=203.0.113.7:1337
```

:::

### `network.block_gossip_size` {#param-network-block-gossip-size}

Бір блок синхрондау хабарын алатын түйіндердің ең көп саны.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

Блок синхрондау хабарлары арасындағы уақыт аралығы. Ең қысқа аралық — 100 миллисекунд, ал ең ұзағын `network.block_gossip_max_period_ms` белгілейді (әдепкі бойынша 30 секунд).

Хабарды жиірек тарату синхрондау уақытын қысқартады, бірақ желіге шамадан тыс жүктеме түсіруі мүмкін.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Бір gossip топтама хабарындағы транзакциялардың ең көп саны, 512-ге дейін.

Кішірек өлшем синхрондауды ұзартады, бірақ пакеттер көп жоғалатын болса, пайдалы.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Күтіп тұрған транзакцияларды түйіндерге қайта жіберу кезеңі. Жаңа транзакция бірден жіберіледі және бұл кезеңді күтпейді.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Түйін әрекетсіз тұрса, онымен қосылым үзілгенге дейінгі уақыт ұзақтығы.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Қосылым шектеулері және қол жеткізу {#network-limits}

| Параметр | Әдепкі мән | Мақсаты |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | шектеусіз | Бір мезгілдегі кіріс түйін қосылымдары |
| `network.max_total_connections` | кіріктірілген шектеу | Бір мезгілдегі барлық түйін қосылымдары |
| `network.preauth_timeout_ms` | `30_000` | Жаңа қосылымға өз сәйкестігін дәлелдеуге берілетін уақыт |
| `network.preauth_max_connections_per_ip` | `8` | Бір IP мекенжайынан келген, сәйкестігін дәлелдемеген қосылымдар |
| `network.dial_timeout_ms` | `5_000` | Бір шығыс қосылым әрекетінің уақыт шегі |
| `network.allowlist_only` | `false` | Кілті `network.allow_keys` ішінде бар түйіндерді ғана қабылдау |
| `network.allow_keys`, `network.deny_keys` | бос | Қабылданатын немесе бас тартылатын түйіндердің ашық кілттері |
| `network.allow_cidrs`, `network.deny_cidrs` | бос | Қабылданатын немесе бас тартылатын IP мекенжай ауқымдары |
| `network.max_frame_bytes` | шамамен 32 MiB | Ең үлкен шифрланған хабар. Env: `P2P_MAX_FRAME_BYTES` |

### Тасымал және ретрансляторлар {#network-transport}

| Параметр | Әдепкі мән | Мақсаты |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` мәнін қалдырыңыз. Түйіндер TCP үстіндегі TLS арқылы қосылады, ал `true` мәнімен түйін іске қосылудан бас тартады. Env: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Шағын TCP пакеттерін кідіріссіз жіберу. Env: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | жоқ | Шығыс түйін қосылымдарына арналған прокси |
| `network.relay_mode` | `disabled` | Бір-біріне қосыла алмайтын түйіндер үшін хабар жеткізу: `disabled`, `hub`, `spoke` немесе `assist` |
| `network.relay_hub_addresses` | бос | `spoke` немесе `assist` түйіні қосылатын ретрансляция хабтары |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN қызметі. [SoraNet](/kk/blockchain/sora-nexus-services.md#soranet) бөлімін қараңыз |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii сервері тыңдауы тиіс және клиент(тер) сұраныстарын жіберетін мекенжай.

<param-table type=socket-addr env=API_ADDRESS />

::: code-group

```toml [Config File]
[torii]
address = "0.0.0.0:8080"
```

```shell [Environment]
API_ADDRESS=0.0.0.0:8080
```

:::

### `torii.max_content_len` {#param-torii-max-content-len}

[Torii соңғы нүктелері](/kk/reference/torii-endpoints.md) қабылдайтын өңделмеген сұраныс мазмұнындағы байттардың ең көп саны.

Бұл шектеу DOS шабуылдарының алдын алу үшін пайдаланылады.

<param-table>
<template #type>

Сан (байт)

</template>
<template #default-value>

`64_000_000` (64 миллион байт)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

Сұрауға ешкім қатынамаса, оның қоймада қала алатын уақыты.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

Белсенді сұраулар санының жоғарғы шегі.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

Бір пайдаланушының белсенді сұраулары санының жоғарғы шегі.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### Сұраныс шектеулері {#torii-limits}

«Өте жоғары» деп белгіленген жиілік шектеулері қалыпты пайдалануды баяулатпайды. Жалпыға ашық түйін үшін төменірек мәндер орнатыңыз.

| Параметр | Әдепкі мән | Мақсаты |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Бір мезгілдегі TCP қосылымдары |
| `torii.transport.http.max_connections_per_ip` | `64` | Бір IP мекенжайынан келетін TCP қосылымдары |
| `torii.transport.http.max_streams_per_client` | `32` | Бір клиенттің оқиға ағындары мен WebSocket сеанстары |
| `torii.transport.trusted_proxy_cidrs` | бос | `X-Forwarded-For` тақырыбы клиент мекенжайын беретін кері проксилер |
| `torii.preauth_rate_per_ip_per_sec` | өте жоғары | Бір IP мекенжайынан секундына келетін сұраныстар |
| `torii.query_rate_per_authority_per_sec` | өте жоғары | Бір аккаунттан секундына келетін сұраулар |
| `torii.tx_rate_per_authority_per_sec` | өте жоғары | Бір аккаунттан секундына келетін транзакциялар |
| `torii.query_max_inflight` | `256` | Бір мезгілде орындалатын сұраулар |
| `torii.query_heavy_max_inflight` | `64` | Бір мезгілде орындалатын ауыр сұраулар |
| `torii.app_api_default_list_limit` | `100` | Клиент шектеу қоймаған кездегі тізім жауабының жолдары |
| `torii.app_api_max_list_limit` | `500` | Клиент сұрай алатын жолдардың ең көп саны |
| `torii.events_buffer_capacity` | `10_000` | Баяу ағын клиенттері үшін сақталатын оқиғалар |
| `torii.ws_message_timeout_ms` | `10_000` | Бір WebSocket хабарының уақыт шегі |

### Аутентификация {#torii-auth}

Сұраныс тақырыптарын [Аутентификацияға қысқаша шолу](/kk/reference/torii-endpoints.md#authentication-at-a-glance) бөлімінен қараңыз.

| Параметр | Әдепкі мән | Мақсаты |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | Қол қойылған оператор сұраныстарын қабылдау |
| `torii.operator_signatures.allow_node_key` | `true` | Түйін кілтімен қол қойылған сұраныстарды қабылдау |
| `torii.operator_signatures.allowed_public_keys` | бос | Операторлардың басқа ашық кілттері |
| `torii.operator_auth.enabled` | `false` | Passkey (WebAuthn) арқылы басталатын оператор сеансын да талап ету. Сеанс сұраныс қолтаңбасын алмастырмайды |
| `torii.operator_auth.tokens` | бос | Алғашқы passkey кілтін тіркей алатын токендер |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | жоқ | Passkey кілттеріне арналған домен және веб-мекенжайлар |
| `torii.app_auth_max_clock_skew_secs` | `60` | Қол қойылған аккаунт сұраныстары үшін рұқсат етілген сағат айырмасы |
| `torii.app_auth_nonce_ttl_secs` | `300` | Түйіннің сұраныс нонсын есте сақтау ұзақтығы. Сағат айырмасынан екі еседен артық болуы тиіс |
| `torii.require_api_token` | `false` | Қолданба маршруттары үшін API токенін талап ету |
| `torii.api_tokens` | жоқ | Қабылданатын API токендері |

### Қызметтер {#torii-services}

| Параметр | Әдепкі мән | Мақсаты |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Torii сақтайтын файлдар, мысалы тіркемелер мен вебхук кезектері |
| `torii.transport.https.address` | жоқ | Қосымша HTTPS тыңдаушысы. Сол кестеде `certificate_chain` және `private_key` мәндерін де орнатыңыз |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, бос | Torii-ді шақыра алатын басқа домендердегі веб-беттер |
| `torii.mcp.enabled` | `true` | ЖИ (жасанды интеллект) агенттеріне арналған `/v1/mcp` маршруты |
| `torii.mcp.profile` | `read_only` | Агенттер пайдалана алатын құралдар: `read_only`, `writer` немесе `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect әмиян сеанстары. Env: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Вебхук маршруттары. Env: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Мобильді push-хабарландырулар |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 төлем хабарлары. Env: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Тіркемелердің дәлелдемелерін фондық режимде тексеру. Env: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Norito мазмұндарын пайдалана алатын клиенттер. [Norito](/kk/reference/norito.md) бөлімін қараңыз |
| `torii.account_onboarding` | жоқ | Аккаунт жасау ақысын түйінге төлеуге мүмкіндік беретін кесте |
| `torii.faucet` | жоқ | Жаңа аккаунттарға сынақ активтерін жіберетін кесте |

## Логтау {#logger}

### `logger.level` {#param-logger-level}

Логтың _жалпы_ егжей-тегжейлік деңгейі (дәлірек конфигурация үшін [`logger.filter`](#param-logger-filter) бөлімін қараңыз).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

Жол, мүмкін мәндері:

- `TRACE`: төменгі деңгейдегі операцияларды қоса, барлық оқиға.
- `DEBUG`: диагностикаға пайдалы, жөндеу деңгейіндегі хабарлар.
- `INFO`: жалпы ақпараттық хабарлар.
- `WARN`: ықтимал мәселелерді көрсететін ескертулер.
- `ERROR`: қалыпты жұмысты бұзатын, бірақ жұмысты жалғастыруға мүмкіндік беретін қателер.

Қолдану жағдайыңызға ең қолайлы деңгейді таңдаңыз. Әртүрлі лог деңгейлерін пайдалану туралы қосымша мәліметті [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) сайтынан қараңыз.

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
level = "INFO"
```

```shell [Environment]
LOG_LEVEL=INFO
```

:::

### `logger.filter` {#param-logger-filter}

[`logger.level`](#param-logger-level) параметріне қосымша дәлірек лог сүзгілері. Логтың егжей-тегжейлік деңгейін әр _нысан_ (target) бойынша баптауға мүмкіндік береді.

<param-table type=string env=LOG_FILTER>
<template #type>

Үтірмен бөлінген бір немесе бірнеше директивадан тұратын жол. Әр директивада сәйкес келетін span аралықтары мен оқиғаларды қосатын (яғни _таңдайтын_) ең жоғары егжей-тегжейлік _деңгейі_ болуы мүмкін. Iroha шектеуі азырақ деңгейлерді (`trace` немесе `info` сияқты) шектеуі көбірек деңгейлерден (`error` немесе `warn` сияқты) егжей-тегжейлі деп санайды.

Жалпы алғанда, директива синтаксисі бірнеше бөліктен тұрады:

```
target[span{field=value}]=level
```

Толығырақ мәліметті [`tracing-subscriber` құжаттамасынан](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html) қараңыз.

</template>

</param-table>

::: code-group

```toml [Config File]
[logger]
filter = "iroha_core=debug,iroha_p2p=debug"
```

```shell [Environment]
LOG_FILTER=iroha_core=debug,iroha_p2p=debug
```

:::

::: info [`logger.level`](#param-logger-level) параметрімен біріктіру

`logger.filter` параметрі [`logger.level`](#param-logger-level) параметрімен _бірге_ жұмыс істейді және олардың ешқайсысы екіншісін алмастырмайды.

Мысалы, `logger.level` мәні `INFO`, ал `logger.filter` мәні `iroha_core=debug` болса, нәтижелі сүзгілер жинағы `info,iroha_core=debug` болады (яғни барлық модульге `info`, ал `iroha_core` модуліне `debug`).

:::

### `logger.format` {#param-logger-format}

Логтар пішімі.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

Жол, мүмкін мәндері:

- `full`: әдепкі пішімдеуіш. Ол болған әр оқиға үшін адамға түсінікті бір жолды лог шығарады, ағымдағы span контексті оқиғаның пішімделген көрінісінің алдында көрсетіледі.
- `compact`: әдепкі пішімдеуіштің қысқа жолдарға оңтайландырылған нұсқасы. Ағымдағы span контекстінің өрістері пішімделген оқиға өрістерінің соңына қосылады, ал span атаулары көрсетілмейді; егжей-тегжейлік деңгейі бір таңбаға дейін қысқартылады.
- `pretty`: адам оқуына оңтайландырылған, өте көрнекі, көп жолды логтар шығарады. Ол негізінен жергілікті әзірлеуге және жөндеуге немесе логтарды автоматты талдау мен ықшам сақтаудан гөрі оқуға ыңғайлылық пен көрнекілік маңыздырақ пәрмен жолы қолданбаларына арналған.
- `json`: жаңа жолмен бөлінген JSON логтарын шығарады. Ол құрылымды логтарды талдау және қарау құралдары JSON түрінде қабылдайтын жүйелері бар өндірістік ортаға арналған. JSON шығысы адам оқуына оңтайландырылмаған.

Толығырақ мәлімет пен шығыс үлгілерін [`tracing-subscriber` құжаттамасынан](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html) қараңыз.

</template>
</param-table>

::: code-group

```toml [Config File]
[logger]
format = "json"
```

```shell [Environment]
LOG_FORMAT=json
```

:::

### `logger.terminal_colors` {#param-logger-terminal-colors}

Терминал шығысында ANSI түстерін пайдалану. `iroha3d` бұл мәнді әрқашан өзінің [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) опциясымен алмастырады, сондықтан оның орнына опцияны орнатыңыз.

## Kura {#kura}

_Kura_ — Iroha жүйесінің тұрақты сақтау механизмі (жапон тілінде _қойма_ дегенді білдіреді).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

Жадта ең көбі соңғы N блок сақталады.

Ескірек блоктар жадтан шығарылып, қажет болғанда дискіден жүктеледі.

<param-table type=number default-value=1024 env=KURA_BLOCKS_IN_MEMORY />

::: code-group

```toml [Config File]
[kura]
blocks_in_memory = 1024
```

```shell [Environment]
KURA_BLOCKS_IN_MEMORY=1024
```

:::

### `kura.init_mode` {#param-kura-init-mode}

Kura жүйесін инициалдау режимі. `strict` — қалыпты әрі әдепкі режим: ол түйін белсенді болмас бұрын канондық тарихты, қалпына келтіру артефактілерін, қосалқы индекстерді және қойма есебін тексереді.

`fast` — іске қосу кезіндегі толық аудит қызметтің тоқтап қалу қаупін туғызғанда операциялық бақылау мүмкіндігін қалпына келтіруге арналған, қызметі шектеулі төтенше режим. Ол алдын ала `strict` режимінде инициалданған қойманы және дәл бес артефактісі бар ағымдағы снапшот буынын талап етеді: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` және `snapshot.merkle.json`. Домен белгісімен бөлінген (domain-separated) оператор қолтаңбасы жарияланған мазмұн дайджестін және өлшемі шектеулі манифесті байланыстырады; манифест мазмұн ұзындығын, тізбек/желі сәйкестігін, соңғы биіктікті/хэшті, SCCP саясатының хэшін және bootstrap тегінің бар-жоғын байланыстырады. Fast режимі bootstrap тегі барын қабылдамайды және тұрақты Kura деректерінен дәл сол маркер/сан/соңғы блок шекарасын талап етеді. Алғашқы шығарылымның түйіндері дәл осы бес артефактіні қабылдайды және артефактілер саны немесе файл атауларының жинағы басқа болса, бас тартады.

Fast осы бес атауды түгендеп, пайдалы жүктеме мен Merkle файлдарын метадеректері бойынша байланыстырады, бірақ олардың мазмұнын оқымайды, хэштемейді, талдамайды және декодтамайды. Ол қол қойылған манифесттен ең аз World және SORA Nexus күйін құрады, дәл Kura хэш префиксін тек оқу үшін бейнелейді және күй кескінінің World бөлігін, блок хэштері массивін, транзакция тарихын, туынды индекстерді және тұрақты қалпына келтіру журналдарын ашпайды. Merkle аудиттері, канондық және семантикалық күй кескіні аудиттері, тарихи блок/түпкілікті бекітілу/SCCP салыстырулары, Sumeragi белсенді биіктігін қалпына келтіру, біріктіру және сұрау журналдары, арна манифесті/сәйкестік көздері, Kura негізіндегі SoraFS архивтері, рекурсивті сақтау есебі және міндетті емес қызмет салыстырғыштары кейінге қалады. Жергілікті транзакция қабылдау, ұсыныстар, дауыс беру, канондық жазулар және қосалқы өндірушілер өшірулі қалады. Kura өзі жазушыны іске қосуды және тұрақты өзгертулерді қабылдамайды; өңдеу тізбегі мен FASTPQ тұрақты сақтау кезектері жұмысты сақтамай не кодтамай, дереу қабылдамайды. Kura оқу APIs интерфейстері жөндеу мен тұрақтылықты синхрондауды да өшіреді: уақытша қосалқы файлдар негізгіге айналмайды, жетіспейтін арна артефактілері жарияланбайды және ілгерілеу тосқауылдары fsync арқылы синхрондалмайды. Sumeragi және транзакция тарату қызметі іске қосылмайды. Torii тек денсаулық, тірілік, дайындық, торап және конфигурация операцияларын ұсынады; API нұсқасы, күй, метрикалар және барлық кәдімгі күй/тарих маршруттары қолжетімсіз қалады. Strict режимінде қайта іске қосқанша дайындық қолжетімсіз болады.

`fast` режимін тек инцидент кезінде пайдаланыңыз. Қызмет тұрақтанғаннан кейін түйінді тоқтатып, `strict` режимін қайтарыңыз және түйін қайтадан блок жасай бастағанға дейін кейінге қалдырылған барлық тексеру мен индексті қайта құру орындалуы үшін түйінді қайта іске қосыңыз. Fast режимі кейінге қалдырылған біріктіру логын талап етпейді және канондық қойманы жасамайды, жөндемейді, қысқартпайды және импорттамайды; жарияланбаған соңғы бөліктер мен күтіп тұрған қосалқы қалпына келтіру кезеңдері оқылмай және өзгертілмей еленбейді, содан кейін Strict режимінде қалпына келтіруге қалдырылады. Тек хэштен тұратын импортталған снапшот тегі қолжетімсіз болып қалады. Ағымдағы снапшот жоқ немесе жарамсыз болса, іске қосу бірден сәтсіз аяқталады; Fast ешқашан бос күйден немесе тарихты қайта орындаудан қалпына құруға ауыспайды.

<param-table default-value=strict>
<template #type>

Жол, мүмкін мәндері:

- `strict`: толық валидация және қалыпты блок жасау
- `fast`: шектеулі төтенше іске қосу; Strict режимінде қайта іске қосылғанша түйін блок жасамайды

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Блоктар сақталатын каталогты[^paths] көрсетеді.

Сондай-ақ қараңыз: [`snapshot.store_dir`](#param-snapshot-store-dir).

<param-table env=KURA_STORE_DIR type=file-path default-value=./storage />

::: code-group

```toml [Config File]
[kura]
store_dir = "/path/to/storage"
```

```shell [Environment]
KURA_STORE_DIR=/path/to/storage
```

:::

### Дискіні пайдалану және деректердің сақталу сенімділігі {#kura-durability}

| Параметр | Әдепкі мән | Мақсаты |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Блок қоймасына арналған ең көп диск орны; `0` — шектеусіз. Env: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` жазбаларды дискіге белгілі аралықпен түсіреді; `always` әр жазудан кейін түсіреді. Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` режимінің аралығы. Env: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Жаңа блоктарды консольге шығаруды қосатын жалауша.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Логикалық мән

</template>
</param-table>

::: code-group

```toml [Config File]
[kura.debug]
output_new_blocks = true
```

```shell [Environment]
KURA_DEBUG_OUTPUT_NEW_BLOCKS=true
```

:::

## Кезек {#queue}

### `queue.capacity` {#param-queue-capacity}

Кезекте күтіп тұрған транзакциялар санының жоғарғы шегі.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

Бір пайдаланушының кезекте күтіп тұрған транзакциялары санының жоғарғы шегі.

Жіберу жиілігін шектеу үшін осы параметрді пайдаланыңыз.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

Транзакция осы уақыттан кейін де кезекте тұрса, ол тасталады.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Кезектің басқа шектеулері {#queue-other}

| Параметр | Әдепкі мән | Мақсаты |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Кезектегі транзакциялардың болжамды жад көлемі |
| `queue.expired_cull_interval_ms` | `1_000` | Мерзімі өткен транзакцияларды тексеру арасындағы уақыт |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Блокты күтіп тұрған, тексерілген анонимді Парламент бюллетеньдері. Олар `queue.capacity` сыйымдылығын пайдаланбайды |

## Sumeragi {#sumeragi}

Sumeragi — [консенсус](/kk/blockchain/consensus.md) қозғалтқышы. Консенсус режимі, блок ырғағы, комитет және кворум генезистен және тізілімнен алынады. Мұндағы параметрлер тек жергілікті түйінді басқарады.

### `sumeragi.role` {#param-sumeragi-role}

Түйіннің консенсустағы рөлі.

<param-table default-value=validator>
<template #type>

Жол, мүмкін мәндері:

- `validator`: блоктарды құрастыруға және дауыс беруге қатысады
- `observer`: блоктарды қабылдайды және дауыс бермейді

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Кілт қауіпсіздігі {#sumeragi-key-safety}

Валидатор бір қадам үшін екі түрлі дауысқа ешқашан қол қоймауы тиіс. Бұл файлдар қайта іске қосылғаннан кейін соған жол бермейді. Оларды сақтық көшірмеден қалпына келтірмеңіз.

| Параметр | Әдепкі мән | Мақсаты |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir` қасында, `<name>-sumeragi-records` атымен | Әр консенсус кілті неге қол қойғанының жазбасы. `kura.store_dir` каталогынан тыс болуы тиіс |
| `sumeragi.installation_log` | `kura.store_dir` қасында, `<name>-sumeragi-installation.log` атымен | Осы түйінде орнатылған кілттердің жазбасы. `records_dir` каталогынан тыс болуы тиіс |
| `sumeragi.retired_keys` | бос | Ауыстырудан кейінгі ескі консенсус кілттері. Оларды тізімде біржола қалдырыңыз |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Қабылданатын консенсус кілті алгоритмдері |
| `sumeragi.keys.activation_lead_blocks` | `1` | Жаңа кілтті жариялау мен пайдалану арасындағы блоктардың ең аз саны |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Ескі және жаңа кілттің екеуі де жарамды болатын блоктар саны |

### Уақыт параметрлерін қайта анықтау {#sumeragi-timing}

Түйін бұл мәндерді комитет көлеміне қарай таңдайды. Мәнді тек мәселені өлшеп анықтағаннан кейін орнатыңыз. Түйін іске қосылғанда толық жиынды тексереді.

| Параметр | 9 мүшеге дейін | 10 немесе одан көп мүше | Мақсаты |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Раундтың бастапқы уақыт шегі |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Раундтың ең ұзақ уақыт шегі |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Түйін дауыстарын қайта жібергенге дейінгі уақыт |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Бос тұрған кездегі мәртебе хабарлары арасындағы уақыт |
| `sumeragi.build_timeout_ms` | `200` | `200` | Көшбасшының блок құрастыруына берілетін уақыт |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Жетіспейтін блок денесі қайта сұралғанға дейінгі уақыт |
| `sumeragi.sync_batch` | `64` | `64` | Бір синхрондау сұранысындағы жазбалар |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Синхрондау сұранысы қайталанғанға дейінгі уақыт |
| `sumeragi.max_observers` | `64` | `64` | Түйін қадағалайтын бақылаушылар |

## SORA Nexus {#nexus}

`[nexus]` желінің жолақтары мен деректер кеңістіктерін сипаттайды. Бұл бөлімнің көп бөлігін қол қойылған генезис бекітеді, сондықтан мәндері басқа түйіндер іске қосылудан бас тартады. Оны тек барлық түйінге ортақ файл арқылы өзгертіңіз. [Жолақтар және деректер кеңістіктері](/kk/blockchain/lanes-and-dataspaces.md) бөлімін қараңыз.

| Параметр | Әдепкі мән | Мақсаты |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, бос | Желі басталған кездегі жолақтар |
| `nexus.dataspace_catalog` | бос | `universal` кеңістігінен басқа деректер кеңістіктері |
| `nexus.routing_policy` | кіріктірілген | Транзакцияны жолаққа жіберетін ережелер |
| `nexus.autoscale.enabled` | `false` | Жүктеме өзгергенде жолақтарды қосу және алып тастау |
| `nexus.registry.manifest_directory` | жоқ | Жолақ манифесті файлдарының каталогы |
| `nexus.compliance.enabled` | `false` | Жолақ транзакцияларын саясатқа сәйкестікке тексеру |
| `nexus.storage.local_budget_bytes` | жоқ | Блоктарға, күй снапшоттарына және SoraFS деректеріне арналған жалпы диск орны |

## SORA Nexus атомдық жеке есеп айырысуы {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` бір түйіннің [құпия есеп айырысу](/kk/get-started/atomic-private-settlement.md) үшін пайдаланатын қоймасы мен сұраныстарын шектейді. Бұл параметрлер мүмкіндікті қоспайды және тізбектің нені қабылдайтынын өзгертпейді. Оны блокчейндегі саясат шешеді.

| Параметр | Әдепкі мән | Мақсаты |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Осы түйінде сақталатын шифрланған есеп айырысу жазбалары |
| `sidecar_max_total_bytes` | 3 GiB | Сол жазбалардың жалпы көлемі |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Валидаторлар сертификаттағанға дейін бір демеуші ұстай алатын жазбалар |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Валидаторлар сертификаттағанға дейін бір демеуші ұстай алатын жазбалардың көлемі |
| `max_inflight_requests` | `32` | Бір мезгілде орындалатын бір түрдегі сұраныстар |
| `max_inflight_requests_per_account` | `8` | Бір аккаунттың бір мезгілде орындалатын сұраныстары |

## Снапшот {#snapshot}

Бұл модуль [Жаһандық күй көрінісінің](/kk/blockchain/world#world-state-view-wsv) снапшоттарын оқу мен жазуға жауап береді.

Снапшоттар жаһандық күй көрінісінің сериалданған бақылау нүктесін сақтайды, сондықтан түйін Kura қоймасындағы әр блокты қайта орындамай-ақ қайта іске қосыла алады. Kura блоктардың тұрақты тарихы және қайта орындаудың негізгі дереккөзі болып қалады; снапшоттар — жеделдету жолы. Іске қосылғанда Iroha снапшотты жүктеу немесе қайта орындауға ауысу туралы шешім қабылдамас бұрын оның метадеректерін конфигурацияланған тізбекпен және сақталған блоктармен салыстырып тексереді.

::: tip Снапшоттарды өшіру

Снапшоттар жүйесінде бір ақау болып, снапшоттар тұрғысынан бәрін басынан бастағыңыз келсе, [`snapshot.store_dir`](#param-snapshot-store-dir) көрсеткен каталогты алып тастай аласыз.

:::

### `snapshot.mode` {#param-snapshot-mode}

Снапшоттар жүйесінің жұмыс режимі.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

Жол, мүмкін мәндері:

- `read_write`: Iroha снапшоттарды [`snapshot.create_every_ms`](#param-snapshot-create-every-ms) белгілеген кезеңмен жасайды. Іске қосылғанда Iroha бар снапшотты (болса) оқып, оның блоктар қоймасына сәйкес жаңартылғанын тексереді.
- `readonly`: `read_write` режиміне ұқсас, бірақ Iroha ешқандай снапшот жасамайды.
- `disabled`: Iroha жаңа снапшоттар жасамайды және іске қосылғанда бар снапшотты оқымайды.

</template>
</param-table>

::: code-group

```toml [Config File]
[snapshot]
mode = "readonly"
```

```shell [Environment]
SNAPSHOT_MODE=readonly
```

:::

### `snapshot.create_every_ms` {#param-snapshot-create-every-ms}

Снапшоттар жасау жиілігі.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Снапшоттар сақталатын каталог. `kura.store_dir` мәнін өзгертіп, бұл параметрді көрсетпесеңіз, түйін оның ішіндегі `snapshot` каталогын пайдаланады.

Сондай-ақ қараңыз: [`kura.store_dir`](#param-kura-store-dir)

<param-table type=file-path default-value=./storage/snapshot env=SNAPSHOT_STORE_DIR />

::: code-group

```toml [Config File]
[snapshot]
store_dir = "/path/to/storage"
```

```shell [Environment]
SNAPSHOT_STORE_DIR="/path/to/storage"
```

:::

### Қол қою және өлшем {#snapshot-signing}

| Параметр | Әдепкі мән | Мақсаты |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | түйін кілті | Жаңа снапшоттарға қол қоятын кілт |
| `snapshot.verification_public_key` | түйін кілті | Түйін снапшотты жүктемес бұрын оны тексеретін кілт |
| `snapshot.max_payload_bytes` | 1 GiB | Түйін жүктейтін ең үлкен снапшот |

## Телеметрия {#telemetry}

`telemetry_profile` түйіннің қандай өлшемдер жүргізетінін және оларды қай маршруттар беретінін басқарады. `[telemetry]` бөлімі бөлек және міндетті емес. Ол түйін диагностикасын сыртқы телеметрия жинағышына жібереді.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

Жол, мүмкін мәндері:

- `disabled`: телеметрия жоқ
- `operator`: метрика және мәртебе маршруттары
- `extended`: `operator` және оған қоса баяуырақ, егжей-тегжейлі өлшемдер
- `developer`: `operator` және оған қоса әзірлеушіге арналған шығыстар
- `full`: құрастырылым қолдайтын барлық мүмкіндік

</template>
</param-table>

::: code-group

```toml [Config File]
# "extended" also serves /metrics. The default, "operator", does not.
telemetry_profile = "extended"
```

```shell [Environment]
TELEMETRY_PROFILE=extended
```

:::

### `telemetry.url` {#param-telemetry-url}

Телеметрия жинағышының WebSocket URL мекенжайы. Ол `ws://` немесе `wss://` деп басталуы тиіс.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

Қайта қосылмас бұрын күтілетін ең қысқа уақыт.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

Қайта қосылу әрекеттері арасындағы кідірісті арттыру үшін пайдаланылатын 2 санының ең жоғары дәреже көрсеткіші.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

Әзірлеу телеметриясы (dev-telemetry) жазылатын файл жолы

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Ескертулер және тұтастық {#telemetry-other}

| Параметр | Әдепкі мән | Мақсаты |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | жоқ | Telegram чатына ескертулер жіберу. Екеуін де орнатыңыз |
| `telemetry.telegram_min_level` | жоқ | Ескерту тудыратын ең төменгі деңгей, мысалы `WARN` |
| `telemetry_integrity.enabled` | `true` | Жетіспейтін жазба көрінуі үшін экспортталған жазбаларды хэштермен байланыстыру |
| `telemetry_integrity.state_dir` | жоқ | Қайта іске қосылғаннан кейін хэштер тізбегін сақтайтын каталог |

## Сақтау және орындау {#storage-and-execution}

| Параметр | Әдепкі мән | Мақсаты |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Жиі қолданылмайтын күйді дискіге көшіру |
| `tiered_state.cold_store_root` | жоқ | Сол күйге арналған каталог |
| `pipeline.workers` | `0` | Транзакцияларды дайындайтын ағымдар; `0` таңдауды түйінге қалдырады |
| `pipeline.parallel_apply` | `true` | Қайшылығы жоқ транзакцияларды параллель қолдану |
| `concurrency.scheduler_max_threads` | `0` | Жоспарлағыш ағымдарының ең көп саны; `0` барлық процессорды пайдаланады. Env: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Қолжетімді болса, аппараттық жеделдетуді пайдалану. Онсыз да нәтижелер бірдей |
| `accel.max_gpus` | жоқ | Түйін пайдаланатын GPU санының шегі; `0` ешқайсысын пайдаланбайды |
| `norito.max_archive_len` | 1 GiB | Түйін оқитын ең үлкен Norito архиві. Env: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | SM алгоритмдеріне арналған процессор нұсқаулары: `auto`, `force-enable` немесе `force-disable`. Env: `CRYPTO_SM_INTRINSICS` |

Аккаунттар қол қоя алатын алгоритмдер `[crypto]` бөлімінен емес, генезистен алынады.

## Желі уақыты {#nts}

`[nts]` түйіндердің сағаттарын салыстырады. Ол консенсусты да, блоктардың уақыт белгілерін де өзгертпейді.

| Параметр | Әдепкі мән | Мақсаты |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Сағат өлшемдері арасындағы уақыт |
| `nts.max_offset_ms` | `1_000` | Түйін мәселе туралы хабарлайтын сағат айырмасы. Env: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` мәселені логқа жазады; `reject` желі уақытына тәуелді транзакциялардан да бас тартады. Env: `NTS_ENFORCEMENT_MODE` |

## Қызмет бөлімдері {#services}

Бұл бөлімдердің әрқайсысы бір міндетті емес қызметті конфигурациялайды. Қызметке қажет параметрлерді сілтемеден қараңыз.

| Бөлім | Әдепкі мән | Мақсаты | Толығырақ |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | Өшірулі | Файлдарды сақтау, бекіту (pin) және шлюз | [SoraFS](/kk/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Қосу/өшіру параметрі жоқ; тізілімге бағынады | Орналастырылған қолданбалар және Inrou виртуалды машиналары | [Soracloud](/kk/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Қосулы | Norito деректерін ағынмен таратуға арналған кілттер мен сеанс файлдары | [Norito деректерін ағынмен тарату](/kk/reference/norito.md#norito-streaming) |
| `[gov]` | Генезис бекітеді | Дауыс беру активтері, кепілдер, комитет көлемдері және дауыс беру кезеңдері | [Басқару](/kk/blockchain/governance.md) |
| `[oracle]` | Генезис бекітеді | Оракул сыйақылары, айыппұлдары және мақұлдау саны | [Конфигурацияның бастапқы коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | `confidential.enabled` белгілейді | Құпия активтер және дәлелдемелерді тексеру | [Анонимді транзакциялар](/kk/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | Соңғы нүктелерсіз өшірулі | Тәуекелді бағалайтын сыртқы қызметтер | [Алаяқтықты бақылау](/kk/guide/security/fraud-monitoring.md) |
| `[sccp]` | Қосулы | Тізбекаралық клиенттерді жаңартып отыратын қызмет | [Конфигурацияның бастапқы коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` өшірулі | Есептеу шақырулары және контент маршруттары | [Конфигурацияның бастапқы коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
