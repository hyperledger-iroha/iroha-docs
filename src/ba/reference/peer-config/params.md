---
translation_locale: ba
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Конфигурация параметрҙары {#configuration-parameters}

Был биттә `iroha3d` төйөнөнөң көйләүҙәре һанап үтелә. Күпселек төйөндәрҙә адрестарҙы һәм асҡыстарҙы ғына күрһәтәләр, сөнки башҡа һәр көйләүҙең ғәҙәттәге ҡиммәте бар. Файлдарҙы нисек яҙырға һәм берләштерергә икәнен белеү өсөн тәүҙә [Iroha-ны көйләү](./index.md) бүлеген уҡығыҙ.

- `torii.address` кеүек исем `[torii]` таблицаһындағы `address` асҡысын аңлата.
- **Env** мөхит үҙгәреүсәненең исемен күрһәтә. `--config` менән эшләтеп ебәрелгән төйөн уны иҫәпкә алмай.
- Төйөн билдәһеҙ асҡыс булған файлды кире ҡаға.
- Был көйләүҙәр бер төйөндә генә ғәмәлдә. Бөтә валидаторҙар өсөн дә уртаҡ булырға тейешле ҡағиҙәләр, мәҫәлән, блоктарҙы сығарыу йышлығы, [генезис блогынан](/ba/reference/genesis.md) алына.

Ҡайһы бер хеҙмәт бүлектәрендә асҡыстар был биттә күрһәтелгәнгә ҡарағанда күпкә күберәк. Уларҙың бөтәһе лә [конфигурацияның сығанаҡ кодында](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) билдәләнгән.

[[toc]]

## Тамыр кимәле {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Сылбырҙың исеме. Бер селтәрҙең бөтә төйөндәре лә бер үк ҡиммәтте ҡуллана һәм ул ҡул ҡуйылған генезис блогындағы ҡиммәткә тап килергә тейеш.

`chain` яланына оператор һайлаған `ChainId` ҡиммәтен индерегеҙ. Баш һәм бәләкәй хәрефтәрҙе айырып, 1–128 ASCII билдәһе ҡулланығыҙ. Тәүге һәм һуңғы билдә хәреф йәки цифр булырға тейеш. Улар араһында `.`, `_`, `:`, `-` билдәләрен дә ҡулланырға мөмкин.

Транзакцияларҙа был ҡиммәт юҡ. Уларҙа генезис блогының хешы булған [селтәр ID-һы](#param-genesis-expected-hash) бар, шуға күрә бер селтәр өсөн ҡул ҡуйылған транзакция икенсеһендә яраҡһыҙ.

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

Селтәр төйөнөнөң асыҡ асҡысы. Ул ML-DSA-65 йәки BLS-normal асҡысы булырға тейеш. Бер селтәрҙең бөтә валидаторҙары ла бер үк алгоритмды ҡуллана.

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

Селтәр төйөнөнөң йәшерен асҡысы. Ул `public_key` ҡиммәтенә тап килергә тейеш.

`private_key` һәм [`private_key_file`](#param-private-key-file) параметрҙарының береһен генә ҡуйығыҙ. Асҡысты файлда һаҡлағанда серҙе конфигурацияға яҙырға кәрәкмәй.

<param-table env="PRIVATE_KEY">
<template #type>

Юл, йәшерен асҡыстың мультихешы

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

Селтәр төйөнөнөң йәшерен асҡысы ғына яҙылған файл. Уны төйөн процесының хужаһы ғына уҡый алырға тейеш.

[`data_dir`](#param-data-dir) күрһәтелеп, асҡыс көйләнмәгән булһа, төйөн `<data_dir>/secrets/validator.key` файлын ҡуллана.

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

Төйөн каталогы. Файлда күрһәтелмәгән торош юлдары `<data_dir>/state/` каталогы эсендә, ә асҡыс файлдары `<data_dir>/secrets/` каталогы эсендә урынлаша. Сағыштырма юл уны билдәләгән файлдың каталогынан башлана.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

[Аккаунт адрестарының](/ba/reference/i105.md) префиксын билдәләгән һан. Minamoto өсөн `753`, Taira өсөн `369`, ә үҙ селтәрегеҙ өсөн башҡа ҡиммәт ҡулланығыҙ. Бер селтәрҙең бөтә төйөндәре һәм клиенттары ла бер үк ҡиммәтте ҡулланырға тейеш.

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

Алдан билдәләнгән ышаныслы селтәр төйөндәре исемлеге.

Уларҙың бөтәһе лә ошо төйөн ҡулланған консенсус алгоритмын, йәғни ML-DSA-65 йәки BLS-normal алгоритмын ҡулланырға тейеш. Һәр валидатор өсөн шулай уҡ ярашлы [`trusted_peers_pop`](#param-trusted-peers-pop) яҙмаһын күрһәтегеҙ.

<param-table env="TRUSTED_PEERS">
<template #type>

Селтәр төйөндәрен тасуирлаған юлдар массивы. P2P адресы билдәле булһа, `PUBLIC_KEY@ADDRESS` ҡулланығыҙ. `PUBLIC_KEY` ғына ла ҡабул ителә, был осраҡта төйөн адресын төйөндәр үҙ-ара таратҡан мәғлүмәттәрҙән асыҡларға мөмкин.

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

Ышаныслы валидатор төйөндәренең асҡысҡа эйә булыуын иҫбатлау яҙмалары. Иҫбатлау валидаторҙың үҙ асыҡ асҡысына тап килгән йәшерен асҡысҡа эйә булыуын күрһәтә. Бындай яҙмаһы булмаған ышаныслы төйөн күҙәтеүсе булып тора. Ул сылбырҙы күҙәтә, ләкин тауыш бирмәй.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` һәм `pop_hex` ҡырҙары булған объекттар массивы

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

### Тамыр кимәлендәге башҡа көйләүҙәр {#root-other}

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | төйөн асҡысынан сығарыла | SoraNet транспорт кимәлендә бәйләнеш урынлаштырғанда төйөндө таныу өсөн Ed25519 асҡысы |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | төйөн асҡысынан сығарыла | Шул асҡыстың йәшерен өлөшө. Күп тигәндә бер параметрҙы ҡуйығыҙ |
| `telemetry_profile` | `operator` | [Телеметрия](#telemetry) бүлеген ҡарағыҙ |
| `lifecycle.exit_on_stdin_close` | `false` | Стандарт инеү ағымы ябылғас, төйөндө туҡтатыу. Төйөндөң эшен күҙәткән программа өсөн генә |

## Генезис блогы {#genesis}

Тәүге һәм ҡабат эшләтеүҙәр genesis ышаныс тамырының теүәл бер сығанағын талап итә: `genesis.expected_hash` йәки `genesis.expected_hash_file`. Булдырылған тиңдәш конфигурациялары һуңғыһын ҡуллана; ул ҡул ҡуйылған блок янындағы `genesis.expected_hash` файлына һылтана. Булдырылған профилде күсергәндә ошо бәйләнеште һаҡлағыҙ.

### `genesis.file` {#param-genesis-file}

`kagami genesis sign` командаһы булдырған ҡултамғалы генезис блогының файҙалы мәғлүмәттәре яҙылған файлға юл. Автоматик рәүештә булдырылған профилдәрҙә улар ғәҙәттә Norito форматындағы `.nrt` файлына яҙыла.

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

Генезис блогы өсөн асҡыстар парының асыҡ асҡысы.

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

Селтәр ID-һы, йәғни ҡул ҡуйылған генезис блогының хешы яҙылған файл. Kagami уны генезис блогына ҡул ҡуйғанда яҙа. Төйөндөң генезис блогындағы йәки һаҡланған сылбырындағы хеш башҡа булһа, төйөн эшләтеп ебәреүҙән баш тарта.

Төйөндө эшләтеп ебәргән һайын ошо көйләү йәки [`genesis.expected_hash`](#param-genesis-expected-hash) кәрәк.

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

Башҡа файлға һылтанмаҫҡа тейешле файл өсөн селтәр ID-һының үҙе. Kagami яҙған ҡиммәтте `hash:` префиксы һәм контроль суммаһы менән бергә тулыһынса күсерегеҙ.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Ҡул ҡуйылмаған генезис манифесына юл. Уны күрһәтеү мотлаҡ түгел. Төйөн эш башлағанда манифесты ҡул ҡуйылған генезис блогы менән сағыштыра.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Селтәр {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Консенсус (sumeragi) һәм блоктарҙы синхронлаштырыу (block_sync) өсөн ҡулланылған p2p бәйләнеше адресы.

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

Төйөндәр араһындағы бәйләнеш өсөн тышҡы адрес (башҡа төйөндәргә күренгән адрес).

Был адрес тоташҡан төйөндәргә таратыла, улар уны үҙ сиратында башҡа төйөндәргә тарата ала.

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

Блоктарҙы синхронлаштырыу тураһындағы бер хәбәрҙе ҡабул иткән төйөндәрҙең иң ҙур һаны.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

Блоктарҙы синхронлаштырыу хәбәрҙәре араһындағы ваҡыт. Иң ҡыҫҡа арауыҡ — 100 миллисекунд, ә иң оҙонон `network.block_gossip_max_period_ms` билдәләй (айырым күрһәтелмәһә, 30 секунд).

Мәғлүмәттәрҙе йышыраҡ таратыу синхронлаштырыу ваҡытын ҡыҫҡарта, әммә селтәргә артыҡ йөк төшөрөүе мөмкин.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Селтәр буйлап таратылған бер пакет хәбәрендәге транзакцияларҙың иң ҙур һаны, 512-нән артмай.

Күләм бәләкәйерәк булһа, синхронлаштырыу оҙағыраҡ бара, әммә күп пакет юғалған осраҡта бәләкәй күләм файҙалы.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Көтөп торған транзакцияларҙы төйөндәргә ҡабат ебәреү арауығы. Яңы транзакция был арауыҡтың үтеүен көтмәйенсә шунда уҡ артабан ебәрелә.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Төйөн әүҙемлек күрһәтмәһә, уның менән тоташыу өҙөлгәнсе үтә торған ваҡыт.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Тоташыу сикләүҙәре һәм инеү хоҡуғы {#network-limits}

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | сикләнмәгән | Бер үк ваҡытта башҡа төйөндәрҙән ингән тоташыуҙар |
| `network.max_total_connections` | программаға һалынған сик | Төйөндәр менән бер үк ваҡытта ғәмәлдә булған бөтә тоташыуҙар |
| `network.preauth_timeout_ms` | `30_000` | Яңы тоташыуҙа тоташыусы яҡҡа үҙенең кем булыуын иҫбатлау өсөн бирелгән ваҡыт |
| `network.preauth_max_connections_per_ip` | `8` | Бер IP адрестан килгән, кемдән икәне әле раҫланмаған тоташыуҙар |
| `network.dial_timeout_ms` | `5_000` | Башҡа төйөнгә бер тапҡыр тоташып ҡарауға бирелгән ваҡыт |
| `network.allowlist_only` | `false` | Асҡысы `network.allow_keys` исемлегенә ингән төйөндәрҙе генә ҡабул итеү |
| `network.allow_keys`, `network.deny_keys` | буш | Ҡабул ителергә йәки кире ҡағылырға тейешле төйөндәрҙең асыҡ асҡыстары |
| `network.allow_cidrs`, `network.deny_cidrs` | буш | Ҡабул ителергә йәки кире ҡағылырға тейешле IP адрестар диапазондары |
| `network.max_frame_bytes` | яҡынса 32 MiB | Шифрланған хәбәрҙең иң ҙур күләме. Мөхит үҙгәреүсәне — `P2P_MAX_FRAME_BYTES` |

### Транспорт һәм ретрансляторҙар {#network-transport}

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` ҡиммәтен ҡалдырығыҙ. Төйөндәр TCP өҫтөнән TLS аша тоташа. `true` ҡуйылһа, төйөн эшләтеп ебәреүҙән баш тарта. Мөхит үҙгәреүсәне — `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Бәләкәй TCP пакеттарын тотҡарлыҡһыҙ ебәреү. Мөхит үҙгәреүсәне — `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | юҡ | Башҡа төйөндәргә тоташыу өсөн прокси |
| `network.relay_mode` | `disabled` | Бер-береһенә тоташа алмаған төйөндәр өсөн артабан ебәреү режимы — `disabled`, `hub`, `spoke` йәки `assist` |
| `network.relay_hub_addresses` | буш | `spoke` йәки `assist` төйөнө тоташҡан үҙәк ретрансляторҙар |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN хеҙмәте. [SoraNet](/ba/blockchain/sora-nexus-services.md#soranet) бүлеген ҡарағыҙ |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii серверы тыңларға тейешле һәм клиенттар үҙ һорауҙарын ебәргән адрес.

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

[Torii мөрәжәғәт нөктәләре](/ba/reference/torii-endpoints.md) ҡабул иткән һорауҙың эшкәртелмәгән тәнендәге байттарҙың иң күп һаны.

Был сик DOS һөжүмдәрен булдырмау өсөн ҡулланыла.

<param-table>
<template #type>

Һан (байттар һаны)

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

Уҡыу һорауына мөрәжәғәт итмәһәләр, ул һаҡлағыста ҡала алған ваҡыт.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

Бер үк ваҡытта әүҙем булған уҡыу һорауҙары һанының юғары сиге.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

Бер ҡулланыусының бер үк ваҡытта әүҙем булған уҡыу һорауҙары һанының юғары сиге.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### Һорауҙарға сикләүҙәр {#torii-limits}

«Бик юғары» тип билдәләнгән йышлыҡ сиктәре ғәҙәти ҡулланышта эште әкренәйтмәй. Бөтәһенә лә асыҡ төйөн өсөн түбәнерәк ҡиммәттәр ҡуйығыҙ.

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Бер үк ваҡытта ғәмәлдә булған TCP тоташыуҙары |
| `torii.transport.http.max_connections_per_ip` | `64` | Бер IP адрестан килгән TCP тоташыуҙары |
| `torii.transport.http.max_streams_per_client` | `32` | Бер клиентҡа тура килгән ваҡиға ағымдары һәм WebSocket сеанстары |
| `torii.transport.trusted_proxy_cidrs` | буш | `X-Forwarded-For` башлығында клиент адресын күрһәткән кире проксиҙар |
| `torii.preauth_rate_per_ip_per_sec` | бик юғары | Бер IP адрестан секундына килгән һорауҙар һаны |
| `torii.query_rate_per_authority_per_sec` | бик юғары | Бер аккаунттан секундына килгән уҡыу һорауҙары һаны |
| `torii.tx_rate_per_authority_per_sec` | бик юғары | Бер аккаунттан секундына килгән транзакциялар һаны |
| `torii.query_max_inflight` | `256` | Бер үк ваҡытта башҡарылған уҡыу һорауҙары |
| `torii.query_heavy_max_inflight` | `64` | Бер үк ваҡытта башҡарылған, күп ресурс талап иткән уҡыу һорауҙары |
| `torii.app_api_default_list_limit` | `100` | Клиент сик ҡуймағанда яуап итеп ҡайтарылған исемлектәге юлдар һаны |
| `torii.app_api_max_list_limit` | `500` | Клиент һорай алған юлдарҙың иң ҙур һаны |
| `torii.events_buffer_capacity` | `10_000` | Ағымды әкрен уҡыған клиенттар өсөн һаҡланған ваҡиғалар |
| `torii.ws_message_timeout_ms` | `10_000` | Бер WebSocket хәбәренә бирелгән ваҡыт |

### Аутентификация {#torii-auth}

Һорау башлыҡтары тураһында [Аутентификацияға ҡыҫҡаса байҡау](/ba/reference/torii-endpoints.md#authentication-at-a-glance) бүлеген ҡарағыҙ.

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | Операторҙың ҡул ҡуйылған һорауҙарын ҡабул итеү |
| `torii.operator_signatures.allow_node_key` | `true` | Төйөн асҡысы менән ҡул ҡуйылған һорауҙарҙы ҡабул итеү |
| `torii.operator_signatures.allowed_public_keys` | буш | Операторҙың башҡа асыҡ асҡыстары |
| `torii.operator_auth.enabled` | `false` | Инеү асҡысы (WebAuthn) менән башланған оператор сеансын да талап итеү. Сеанс һорауҙағы ҡултамғаны алмаштырмай |
| `torii.operator_auth.tokens` | буш | Беренсе инеү асҡысын теркәргә мөмкинлек биргән токендар |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | юҡ | Инеү асҡыстары өсөн домен һәм веб-адрестар |
| `torii.app_auth_max_clock_skew_secs` | `60` | Аккаунттың ҡул ҡуйылған һорауҙары өсөн сәғәт күрһәткестәренең рөхсәт ителгән айырмаһы |
| `torii.app_auth_nonce_ttl_secs` | `300` | Төйөн һорауҙағы бер тапҡыр ҡулланыла торған һанды күпме ваҡыт иҫендә тота. Был ваҡыт сәғәт күрһәткестәре айырмаһының ике тапҡыр арттырылған ҡиммәтенән күберәк булырға тейеш |
| `torii.require_api_token` | `false` | Ҡушымта маршруттары өсөн API токенын талап итеү |
| `torii.api_tokens` | юҡ | Ҡабул ителгән API токендары |

### Хеҙмәттәр {#torii-services}

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Torii һаҡлаған файлдар, мәҫәлән, беркетелгән файлдар һәм веб-хук сираттары |
| `torii.transport.https.address` | юҡ | HTTPS тоташыуҙарын ҡабул итеүсе өҫтәмә модуль. Шул уҡ таблицала `certificate_chain` һәм `private_key` ҡиммәттәрен дә ҡуйығыҙ |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, буш | Башҡа домендарҙағы Torii-ҙы саҡыра алған веб-биттәр |
| `torii.mcp.enabled` | `true` | AI агенттары өсөн `/v1/mcp` маршруты |
| `torii.mcp.profile` | `read_only` | Агенттар ҡуллана алған ҡоралдар — `read_only`, `writer` йәки `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect янсыҡ сеанстары. Мөхит үҙгәреүсәне — `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Веб-хук маршруттары. Мөхит үҙгәреүсәне — `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Мобиль ҡоролмаларға ебәрелгән пуш-хәбәрҙәр |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 түләү хәбәрҙәре. Мөхит үҙгәреүсәне — `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Беркетелгән файлдарҙың иҫбатлауҙарын фон режимында тикшереү. Мөхит үҙгәреүсәне — `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Һорау тәнен Norito форматында ебәрә алған клиенттар. [Norito](/ba/reference/norito.md) бүлеген ҡарағыҙ |
| `torii.account_onboarding` | юҡ | Төйөнгә аккаунттар булдырыу өсөн түләргә мөмкинлек биргән таблица |
| `torii.faucet` | юҡ | Яңы аккаунттарға һынау активтарын ебәреү таблицаһы |

## Журнал алып барыу {#logger}

### `logger.level` {#param-logger-level}

Журналға яҙыуҙың _дөйөм_ ентеклелек кимәле (төгәлләп көйләү өсөн [`logger.filter`](#param-logger-filter) параметрын ҡарағыҙ).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

Символдар теҙмәһе, мөмкин булған ҡиммәттәре:

- `TRACE`: бөтә ваҡиғалар, шул иҫәптән түбән кимәлдәге ғәмәлдәр.
- `DEBUG`: хаталарҙы эҙләгәндә сығарылған, диагностика өсөн файҙалы хәбәрҙәр.
- `INFO`: дөйөм мәғлүмәт хәбәрҙәре.
- `WARN`: килеп тыуыуы ихтимал проблемалар тураһында иҫкәртеүҙәр.
- `ERROR`: ғәҙәти эш тәртибен боҙған, әммә эште дауам итергә мөмкинлек ҡалдырған хаталар.

Үҙегеҙҙең ҡулланыу осрағына иң ҡулай кимәлде һайлағыҙ. Журналға яҙыуҙың төрлө кимәлдәрен нисек ҡулланыу тураһында тулыраҡ мәғлүмәтте [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) сайтында ҡарағыҙ.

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

Журналға яҙыуҙы теүәл көйләү өсөн [`logger.level`](#param-logger-level) параметрын тулыландырған фильтрҙар. Улар һәр _яҙма сығанағы_ өсөн ентеклелек кимәлен айырым билдәләргә мөмкинлек бирә.

<param-table type=string env=LOG_FILTER>
<template #type>

Өтөр менән айырылған бер йәки бер нисә директиванан торған юл. Һәр директива өсөн ентеклелектең иң юғары _кимәлен_ билдәләргә мөмкин. Ул тап килгән интервалдарҙы һәм ваҡиғаларҙы журналға яҙыу өсөн һайлай. Iroha аҙыраҡ сикләү ҡуйған кимәлдәрҙе (мәҫәлән, `trace` йәки `info`) күберәк сикләү ҡуйған кимәлдәргә (мәҫәлән, `error` йәки `warn`) ҡарағанда ентеклерәк тип иҫәпләй.

Дөйөм алғанда, директивалар синтаксисы бер нисә өлөштән тора:

```
target[span{field=value}]=level
```

Тулыраҡ мәғлүмәт өсөн [`tracing-subscriber` документацияһын](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html) ҡарағыҙ.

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

::: info [`logger.level`](#param-logger-level) менән бергә ҡулланыу

`logger.filter` менән [`logger.level`](#param-logger-level) _бергә_ эшләй, уларҙың береһе лә икенсеһен алмаштырмай.

Мәҫәлән, `logger.level` өсөн `INFO`, ә `logger.filter` өсөн `iroha_core=debug` ҡуйылһа, фильтрҙар йыйылмаһы `info,iroha_core=debug` була (йәғни бөтә модулдәр өсөн `info`, ә `iroha_core` өсөн `debug`).

:::

### `logger.format` {#param-logger-format}

Журнал яҙмаларының форматы.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

Символдар теҙмәһе, мөмкин булған ҡиммәттәре:

- `full`: айырым күрһәтелмәһә, ошо форматлау сараһы ҡулланыла. Ул һәр ваҡиға өсөн журналға уҡырға уңайлы бер юл сығара. Ваҡиғаның форматланған яҙмаһы алдынан ағымдағы интервалдың контексы күрһәтелә.
- `compact`: ғәҙәттәге форматлау сараһының юлдарҙы ҡыҫҡартыуға яраҡлаштырылған варианты. Форматланған ваҡиға ҡырҙарына ағымдағы интервал контексының ҡырҙары өҫтәлә, ә интервал исемдәре күрһәтелмәй. Ентеклелек кимәле бер хәрефкә тиклем ҡыҫҡартыла.
- `pretty`: журналға кеше уҡыһын өсөн айырыуса матур итеп биҙәлгән күп юллы яҙмалар сығара. Был формат башлыса программаны локаль мөхиттә эшләү һәм хаталарын эҙләү өсөн, шулай уҡ журналды автоматик анализлауға һәм аҙ урын алып һаҡлауға ҡарағанда уҡыу уңайлығы менән тышҡы күренеше мөһимерәк булған команда юлы ҡушымталары өсөн тәғәйенләнгән.
- `json`: журнал яҙмаларын JSON форматында сығара, һәр яҙма яңы юлдан башлана. Был формат эш мөхитендә ҡулланыу өсөн тәғәйенләнгән. Ундай системаларҙа анализлау һәм ҡарау ҡоралдары структураланған журналдарҙы JSON форматында ҡабул итә. JSON форматындағы яҙмалар кеше уҡыуына яраҡлаштырылмаған.

Тулыраҡ мәғлүмәтте һәм сығарылған яҙма миҫалдарын [`tracing-subscriber` документацияһында](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html) ҡарағыҙ.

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

Терминалға сығарғанда ANSI төҫтәрен ҡулланыу. `iroha3d` был ҡиммәтте һәр саҡ [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) параметрының ҡиммәте менән алмаштыра, шуға күрә шул параметрҙы ҡуйығыҙ.

## Kura {#kura}

_Kura_ — Iroha-ның мәғлүмәттәрҙе даими һаҡлау механизмы (японса исеме _келәт_ тигәнде аңлата).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

Һуңғы блоктарҙың күп тигәндә N данаһы хәтерҙә һаҡлана.

Иҫкерәк блоктар хәтерҙән сығарыла һәм кәрәк булғанда дисктан уҡыла.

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

Kura-ны эшкә әҙерләү режимы. `strict` — ғәҙәти режим, айырым күрһәтелмәһә, ошо режим ҡулланыла. Төйөн әүҙемләшкәнгә тиклем ул каноник тарихты, тергеҙеү артефакттарын, ярҙамсы индекстарҙы һәм һаҡлағыста биләгән урынды иҫәпкә алыу мәғлүмәттәрен тикшерә.

Эшләтеп ебәргәндә тулы аудит үткәреү хеҙмәттең өҙөлөүенә килтереүе мөмкин булһа, `fast` авария режимы төйөндөң эшен яңынан күҙәтергә мөмкинлек бирә. Был режимда хеҙмәт мөмкинлектәре сикләнә. Уның өсөн алдан `strict` режимында эшкә әҙерләнгән һаҡлағыс һәм торош күсермәһенең тап биш артефакттан торған ағымдағы быуыны кәрәк. Улар — `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` һәм `snapshot.merkle.json`. Операторҙың айырым криптографик доменда иҫәпләнгән ҡултамғаһы файҙалы мәғлүмәттәрҙең иғлан ителгән хеш-ҡиммәтен күләме сикләнгән манифесҡа бәйләй. Манифест үҙ сиратында файҙалы мәғлүмәттәрҙең оҙонлоғон, сылбырҙың һәм селтәрҙең идентификаторҙарын, һуңғы блоктың бейеклеген һәм хешын, SCCP сәйәсәтенең хешын һәм башланғыс йөкләүҙән килгән тарихтың булыу-булмауын бергә бәйләй. Fast башланғыс йөкләүҙән килгән тарихты кире ҡаға һәм сикте билдәләгән тамғаның, блоктар һанының һәм сылбыр осоноң Kura даими һаҡлағысындағы ҡиммәттәргә теүәл тап килеүен талап итә. Тәүге сығарылыш төйөндәре тап ошо биш артефактты ғына ҡабул итә, артефакттар һаны йәки файл исемдәре йыйылмаһы башҡаса булһа, уларҙы кире ҡаға.

Fast ошо биш исемде иҫәпкә ала һәм мәғлүмәт йөгө менән Merkle файлдарын метамәғлүмәт аша бәйләй, әммә уларҙың йөкмәткеһен уҡымай, хэшламай, анализламай һәм декодламай. Ул ҡул ҡуйылған манифесттан минималь World һәм SORA Nexus торошон төҙөй, теүәл Kura хэш префиксын тик уҡыу режимында сағылдыра һәм торош күсермәһенең World-ын, блок хэштары массивын, транзакциялар тарихын, сығарылған индекстарҙы һәм ышаныслы тергеҙеү журналдарын асмай. Merkle, каноник һәм семантик торош күсермәһе аудиттары, тарихи блок/һуңғылыҡ/SCCP яраштырыуы, Sumeragi әүҙем бейеклеген тергеҙеү, берләштереү һәм һорау журналдары, һыҙат манифесты/ярашлылыҡ сығанаҡтары, Kura нигеҙендәге SoraFS архивтары, рекурсив һаҡлау иҫәбе һәм өҫтәмә хеҙмәт яраштырыусылары кисектерелгән килеш ҡала. Урындағы транзакция ҡабул итеү, тәҡдимдәр, тауыш биреү, каноник яҙыуҙар һәм ярҙамсы етештереүселәр һүндерелгән килеш ҡала. Kura үҙе яҙыусыны эшләтеүҙе һәм ышаныслы һаҡланыусы үҙгәрештәрҙе кире ҡаға; эшкәртеү конвейеры һәм FASTPQ һаҡлау сираттары эште һаҡлау йәки кодлау урынына шунда уҡ кире ҡаға. Kura уҡыу APIs-тары шулай уҡ төҙәтеү һәм ышаныслы һаҡлауҙы синхронлаштырыуҙы һүндерә: ваҡытлы ярҙамсы файлдар төпкә күсерелмәй, етмәгән һыҙат артефакттары баҫылмай һәм алға китеш кәртәләре дискка синхронлаштырылмай. Sumeragi һәм транзакция таратыу эшләтелмәй. Torii тик сәләмәтлек, эшләү, әҙерлек, тиңдәш һәм конфигурация ғәмәлдәрен аса; API версияһы, торош, метрикалар һәм бөтә ғәҙәти торош/тарих маршруттарына инеү мөмкин түгел. Strict режимында яңынан эшләткәнгә тиклем төйөн әҙер тип хәбәр ителмәй.

`fast` режимын инцидент ваҡытында ғына ҡулланығыҙ. Хеҙмәт тотороҡло эшләй башлағас, төйөндө туҡтатығыҙ, `strict` режимын кире ҡуйығыҙ һәм төйөндө яңынан эшләтеп ебәрегеҙ. Шулай иткәндә төйөн яңынан блоктар булдыра башлағансы кисектерелгән бөтә тикшереүҙәр үтәлә һәм индекстар яңынан төҙөлә. Fast режимында кисектерелгән берләштереү журналы талап ителмәй, каноник һаҡлағыс булдырылмай, төҙәтелмәй, ҡыҫҡартылмай һәм импортланмай. Баҫтырылмаған аҙаҡҡы өлөштәр һәм сират көткән ярҙамсы тергеҙеү этаптары уҡылмай ҙа, үҙгәртелмәй ҙә, улар Strict режимында тергеҙеүгә ҡалдырыла. Хештарҙан ғына торған импортланған торош күсермәһенең килеп сығыш тарихын элеккесә ҡулланып булмай. Ағымдағы торош күсермәһе булмаһа йәки яраҡһыҙ булһа, эш шунда уҡ хата менән туҡтай. Fast бер ҡасан да запас вариант итеп буш глобаль тороштан башламай һәм тарихты ҡабат башҡарып торошто яңынан төҙөмәй.

<param-table default-value=strict>
<template #type>

Символдар теҙмәһе, мөмкин булған ҡиммәттәре:

- `strict`: тулы тикшереү һәм блоктарҙы ғәҙәти тәртиптә булдырыу
- `fast`: сикләнгән авария режимында эшләтеп ебәреү. Strict режимында яңынан эшләтеп ебәргәнгә тиклем төйөн бер блок та булдырмай

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Блоктар һаҡланған каталогты[^paths] билдәләй.

Шулай уҡ [`snapshot.store_dir`](#param-snapshot-store-dir) параметрын ҡарағыҙ.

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

### Дискты ҡулланыу һәм мәғлүмәттәрҙең һаҡланыуы {#kura-durability}

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Блоктарҙы һаҡлауға бүленгән диск урынының иң ҙур күләме. `0` сикләү юҡлығын аңлата. Мөхит үҙгәреүсәне — `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` режимында яҙмалар дискҡа билдәле бер ваҡыт арауығы һайын, `always` режимында һәр яҙыуҙан һуң күсерелә. Мөхит үҙгәреүсәне — `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` режимы өсөн ваҡыт арауығы. Мөхит үҙгәреүсәне — `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Яңы блоктарҙы консолгә сығарыуҙы ҡабыҙған флаг.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Логик ҡиммәт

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

## Сират {#queue}

### `queue.capacity` {#param-queue-capacity}

Сиратта көткән транзакциялар һанының юғары сиге.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

Бер ҡулланыусының сиратта көткән транзакциялары һанының юғары сиге.

Ағым тиҙлеген сикләү өсөн ошо параметрҙы ҡулланығыҙ.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

Ошо ваҡыт үткәс, транзакция һаман сиратта булһа, ул үтәлмәйенсә сираттан сығарыла.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Сиратҡа башҡа сикләүҙәр {#queue-other}

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Сираттағы транзакциялар өсөн кәрәкле хәтерҙең яҡынса күләме |
| `queue.expired_cull_interval_ms` | `1_000` | Транзакцияларҙың мөҙҙәте үтеү-үтмәүен тикшереүҙәр араһындағы ваҡыт |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Парламенттың тикшереү үткән һәм блок көткән аноним тауыш биреү бюллетендәре. Улар `queue.capacity` иҫәбенә инмәй |

## Sumeragi {#sumeragi}

Sumeragi — [консенсус](/ba/blockchain/consensus.md) механизмы. Консенсус режимы, блоктарҙы сығарыу йышлығы, комитет һәм кворум генезис блогы һәм реестр буйынса билдәләнә. Бындағы көйләүҙәр локаль төйөнгә генә ҡағыла.

### `sumeragi.role` {#param-sumeragi-role}

Консенсуста төйөндөң башҡарған эше.

<param-table default-value=validator>
<template #type>

Символдар теҙмәһе, мөмкин булған ҡиммәттәре:

- `validator` — блоктар төҙөүҙә һәм тауыш биреүҙә ҡатнаша
- `observer` — блоктарҙы ҡабул итә һәм тауыш бирмәй

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Асҡыстарҙың хәүефһеҙлеге {#sumeragi-key-safety}

Валидатор бер үк аҙымда ике төрлө тауышҡа бер ҡасан да ҡул ҡуймаҫҡа тейеш. Был файлдар төйөндө яңынан эшләтеп ебәргәндән һуң быға юл ҡуймай. Уларҙы резерв күсермәнән тергеҙмәгеҙ.

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir` эргәһендә, исеме — `<name>-sumeragi-records` | Һәр консенсус асҡысы менән нимәгә ҡул ҡуйылғаны тураһындағы яҙмалар. `kura.store_dir` каталогынан ситтә булырға тейеш |
| `sumeragi.installation_log` | `kura.store_dir` эргәһендә, исеме — `<name>-sumeragi-installation.log` | Был төйөнгә ҡуйылған асҡыстар тураһындағы яҙмалар. `records_dir` каталогынан ситтә булырға тейеш |
| `sumeragi.retired_keys` | буш | Асҡыстарҙы алмаштырғандан һуң ҡалған иҫке консенсус асҡыстары. Уларҙы исемлектә мәңгегә ҡалдырығыҙ |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Рөхсәт ителгән консенсус асҡысы алгоритмдары |
| `sumeragi.keys.activation_lead_blocks` | `1` | Яңы асҡысты баҫтырып сығарыу менән ҡуллана башлау араһындағы блоктарҙың иң аҙ һаны |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Иҫке һәм яңы асҡыстарҙың икеһе лә ғәмәлдә булған блоктар һаны |

### Ваҡыт параметрҙарын ҡулдан үҙгәртеү {#sumeragi-timing}

Төйөн был ҡиммәттәрҙе комитеттағы ағзалар һанына ҡарап һайлай. Ҡиммәтте үлсәүҙәр ярҙамында проблема барлығын асыҡлағас ҡына үҙгәртегеҙ. Төйөн эш башлағанда бөтә ҡиммәттәрҙе бергә тикшерә.

| Көйләү | 9 ағзаға тиклем | 10 йәки күберәк ағза | Тәғәйенләнеше |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Раундҡа бирелгән ваҡыттың башланғыс сиге |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Раундҡа бирелгән иң оҙон ваҡыт |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Төйөн үҙ тауыштарын ҡабат ебәргәнсе үткән ваҡыт |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Төйөн эшһеҙ торғанда статус хәбәрҙәре араһындағы ваҡыт |
| `sumeragi.build_timeout_ms` | `200` | `200` | Лидерға блок төҙөү өсөн бирелгән ваҡыт |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Етмәгән блок тәнен ҡабат һорағанға тиклемге ваҡыт |
| `sumeragi.sync_batch` | `64` | `64` | Бер синхронлаштырыу һорауындағы яҙмалар һаны |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Синхронлаштырыу һорауын ҡабатлағанға тиклемге ваҡыт |
| `sumeragi.max_observers` | `64` | `64` | Төйөн иҫәпкә алып барған күҙәтеүселәр һаны |

## SORA Nexus {#nexus}

`[nexus]` бүлеге селтәрҙең һыҙаттарын һәм мәғлүмәт киңлектәрен тасуирлай. Был бүлектәге ҡиммәттәрҙең күпселеге ҡул ҡуйылған генезис блогында беркетелгән, шуға күрә ҡиммәттәре айырылған төйөндәр эшләтеп ебәреүҙән баш тарта. Бүлекте бөтә төйөндәр өсөн уртаҡ файл аша ғына үҙгәртегеҙ. [Һыҙаттар һәм мәғлүмәт киңлектәре](/ba/blockchain/lanes-and-dataspaces.md) бүлеген ҡарағыҙ.

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, буш | Селтәр эш башлаған мәлдәге һыҙаттар |
| `nexus.dataspace_catalog` | буш | `universal` киңлегенән башҡа мәғлүмәт киңлектәре |
| `nexus.routing_policy` | программаға һалынған | Транзакцияны һыҙатҡа йүнәлтеү ҡағиҙәләре |
| `nexus.autoscale.enabled` | `false` | Йөкләнеш үҙгәреүенә ҡарап һыҙаттар өҫтәү һәм алып ташлау |
| `nexus.registry.manifest_directory` | юҡ | Һыҙат манифестары файлдарының каталогы |
| `nexus.compliance.enabled` | `false` | Һыҙат транзакцияларының сәйәсәткә тура килеүен тикшереү |
| `nexus.storage.local_budget_bytes` | юҡ | Блоктар, торош күсермәләре һәм SoraFS мәғлүмәттәре өсөн диск урынының дөйөм күләме |

## SORA Nexus атомар шәхси иҫәпләшеүе {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` бүлеге бер төйөндөң [йәшерен иҫәпләшеү](/ba/get-started/atomic-private-settlement.md) өсөн ҡулланған һаҡлағыс күләмен һәм һорауҙар һанын сикләй. Был көйләүҙәр функцияны ҡабыҙмай һәм сылбырҙың нимә ҡабул итеүен үҙгәртмәй. Быны сылбырҙағы сәйәсәт билдәләй.

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Ошо төйөндә һаҡланған шифрлы иҫәпләшеү яҙмалары һаны |
| `sidecar_max_total_bytes` | 3 GiB | Был яҙмаларҙың дөйөм күләме |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Валидаторҙар раҫлағанға тиклем бер спонсор һаҡлай алған яҙмалар һаны |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Валидаторҙар раҫлағанға тиклем бер спонсор һаҡлай алған яҙмалар күләме |
| `max_inflight_requests` | `32` | Бер үк ваҡытта башҡарылған бер төрҙәге һорауҙар һаны |
| `max_inflight_requests_per_account` | `8` | Бер аккаунттың бер үк ваҡытта башҡарылған һорауҙары һаны |

## Торош күсермәһе {#snapshot}

Был модуль [глобаль торош күренешенең](/ba/blockchain/world#world-state-view-wsv) торош күсермәләрен уҡыу һәм яҙыу өсөн яуап бирә.

Торош күсермәһендә глобаль торош күренешенең сериализацияланған контроль нөктәһе һаҡлана. Был төйөнгә Kura-лағы һәр блокты ҡабат башҡармайынса яңынан эш башларға мөмкинлек бирә. Kura блоктар тарихын даими һаҡлай һәм ҡабат башҡарыу өсөн төп мәғлүмәт сығанағы булып ҡала, ә торош күсермәләре эште тиҙләтә. Эшләтеп ебәргәндә Iroha тәүҙә торош күсермәһенең метамәғлүмәттәрен конфигурацияла күрһәтелгән сылбыр һәм һаҡланған блоктар менән сағыштырып тикшерә. Шунан ғына торош күсермәһен тейәргәме, әллә запас вариант булараҡ блоктарҙы ҡабат башҡарырғамы икәнен билдәләй.

::: tip Торош күсермәләрен юйыу

Торош күсермәләре системаһында хата килеп сыҡһа һәм һеҙ күсермәләрҙе яңынан булдыра башларға теләһәгеҙ, [`snapshot.store_dir`](#param-snapshot-store-dir) параметрында күрһәтелгән каталогты юя алаһығыҙ.

:::

### `snapshot.mode` {#param-snapshot-mode}

Торош күсермәләре системаһының эш режимы.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

Символдар теҙмәһе, мөмкин булған ҡиммәттәре:

- `read_write`: Iroha [`snapshot.create_every_ms`](#param-snapshot-create-every-ms) параметрында күрһәтелгән ваҡыт арауығы һайын торош күсермәһе булдыра. Эшләтеп ебәргәндә торош күсермәһе бар икән, Iroha уны уҡый һәм блоктар һаҡлағысындағы һуңғы торошҡа тап килеүен тикшерә.
- `readonly`: `read_write` режимына оҡшаш, әммә Iroha торош күсермәләрен булдырмай.
- `disabled`: Iroha яңы торош күсермәләрен булдырмай һәм эшләтеп ебәргәндә булған күсермәне лә уҡымай.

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

Торош күсермәләрен булдырыу йышлығы.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Торош күсермәләрен һаҡлау каталогы. `kura.store_dir` ҡиммәтен үҙгәртеп, был көйләүҙе күрһәтмәһәгеҙ, төйөн уның эсендәге `snapshot` каталогын ҡуллана.

Шулай уҡ [`kura.store_dir`](#param-kura-store-dir) параметрын ҡарағыҙ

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

### Ҡул ҡуйыу һәм күләм {#snapshot-signing}

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | төйөн асҡысы | Яңы торош күсермәләренә ҡул ҡуйыу асҡысы |
| `snapshot.verification_public_key` | төйөн асҡысы | Төйөн торош күсермәһен йөкләр алдынан уны тикшереү асҡысы |
| `snapshot.max_payload_bytes` | 1 GiB | Төйөн йөкләй алған торош күсермәһенең иң ҙур күләме |

## Телеметрия {#telemetry}

`telemetry_profile` төйөндөң ниндәй үлсәүҙәр үткәреүен һәм уларҙың һөҙөмтәләрен ниндәй маршруттар аша биреүен билдәләй. `[telemetry]` — айырым бүлек, уны күрһәтеү мотлаҡ түгел. Ул селтәр төйөнөнөң диагностика мәғлүмәттәрен тышҡы телеметрия йыйғысына ебәрә.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

Символдар теҙмәһе, мөмкин булған ҡиммәттәре:

- `disabled` — телеметрия юҡ
- `operator` — метрикалар һәм статус маршруттары
- `extended` — `operator` мөмкинлектәренә оҙағыраҡ ваҡыт алған ентеклерәк үлсәүҙәр өҫтәлә
- `developer` — `operator` мөмкинлектәренә эшләүселәр өсөн сығарылған мәғлүмәттәр өҫтәлә
- `full` — йыйылма хуплаған бөтә мөмкинлектәр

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

Телеметрия йыйғысының WebSocket URL адресы. Ул `ws://` йәки `wss://` менән башланырға тейеш.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

Яңынан тоташыр алдынан иң ҡыҫҡа көтөү ваҡыты.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

Яңынан тоташыуҙар араһындағы тотҡарлыҡты арттырыу өсөн ҡулланылған 2 һанының иң ҙур дәрәжә күрһәткесе.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

Программа эшләү өсөн телеметрия яҙыласаҡ файлға юл

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Иҫкәртеүҙәр һәм бөтөнлөк {#telemetry-other}

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | юҡ | Telegram чатына иҫкәртеүҙәр ебәреү. Ике параметрҙы ла ҡуйығыҙ |
| `telemetry.telegram_min_level` | юҡ | Иҫкәртеү ебәреүгә сәбәп булған иң түбән кимәл, мәҫәлән, `WARN` |
| `telemetry_integrity.enabled` | `true` | Яҙманың төшөп ҡалғаны күренһен өсөн экспортланған яҙмаларҙы хештар менән бәйләү |
| `telemetry_integrity.state_dir` | юҡ | Яңынан эшләтеп ебәргәндән һуң хештар сылбырын һаҡлаған каталог |

## Һаҡлау һәм башҡарыу {#storage-and-execution}

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Һирәк ҡулланылған торошто дискҡа күсереү |
| `tiered_state.cold_store_root` | юҡ | Шул торош өсөн каталог |
| `pipeline.workers` | `0` | Транзакцияларҙы әҙерләүсе ағымдар һаны. `0` булһа, төйөн үҙе һайлай |
| `pipeline.parallel_apply` | `true` | Бер-береһенә ҡамасауламаған транзакцияларҙы параллель ҡулланыу |
| `concurrency.scheduler_max_threads` | `0` | Планлаштырыусы ағымдарының иң ҙур һаны. `0` булһа, бөтә процессорҙар ҡулланыла. Мөхит үҙгәреүсәне — `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Мөмкин булғанда аппарат ярҙамында тиҙләтеүҙе ҡулланыу. Унһыҙ ҙа һөҙөмтәләр бер үк |
| `accel.max_gpus` | юҡ | Төйөн ҡулланған GPU һанының иң ҙур ҡиммәте. `0` булһа, береһе лә ҡулланылмай |
| `norito.max_archive_len` | 1 GiB | Төйөн уҡый алған Norito архивының иң ҙур күләме. Мөхит үҙгәреүсәне — `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | SM алгоритмдары өсөн процессор инструкцияларына ҡағылған режим — `auto`, `force-enable` йәки `force-disable`. Мөхит үҙгәреүсәне — `CRYPTO_SM_INTRINSICS` |

Аккаунттарға ҡул ҡуйыу өсөн ниндәй алгоритмдарҙы ҡулланырға рөхсәт ителеүен `[crypto]` бүлеге түгел, ә генезис блогы билдәләй.

## Селтәр ваҡыты {#nts}

`[nts]` селтәр төйөндәренең сәғәттәрен сағыштыра. Ул консенсусты ла, блоктарҙың ваҡыт тамғаларын да үҙгәртмәй.

| Көйләү | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Сәғәт күрһәткестәрен уҡыуҙар араһындағы ваҡыт |
| `nts.max_offset_ms` | `1_000` | Төйөн проблема тураһында хәбәр итә башлаған сәғәт күрһәткестәре айырмаһы. Мөхит үҙгәреүсәне — `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` проблеманы журналға яҙа, `reject` өҫтәүенә селтәр ваҡытына бәйле транзакцияларҙы ла кире ҡаға. Мөхит үҙгәреүсәне — `NTS_ENFORCEMENT_MODE` |

## Хеҙмәт бүлектәре {#services}

Был бүлектәрҙең һәр береһендә бер өҫтәмә хеҙмәт көйләнә. Хеҙмәткә кәрәкле көйләүҙәрҙе ҡарау өсөн һылтанма буйынса күсегеҙ.

| Бүлек | Ғәҙәттәге ҡиммәт | Тәғәйенләнеше | Өҫтәмә мәғлүмәт |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | Һүндерелгән | Файлдарҙы һаҡлау, беркетеү һәм шлюз | [SoraFS](/ba/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Ҡабыҙыу һәм һүндереү көйләүе юҡ, реестрға буйһона | Хостта урынлаштырылған ҡушымталар һәм Inrou виртуаль машиналары | [Soracloud](/ba/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Ҡабыҙылған | Norito аша ағымлап тапшырыу өсөн асҡыстар һәм сеанс файлдары | [Norito Streaming](/ba/reference/norito.md#norito-streaming) |
| `[gov]` | Генезис блогында беркетелгән | Тауыш биреү активтары, залогтар, комитеттарҙағы ағзалар һаны һәм тауыш биреү мөҙҙәттәре | [Идара итеү](/ba/blockchain/governance.md) |
| `[oracle]` | Генезис блогында беркетелгән | Оракул бүләктәре, штрафтар һәм хуплауҙар һаны | [Конфигурацияның сығанаҡ коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | `confidential.enabled` билдәләй | Йәшерен активтар һәм иҫбатлауҙарҙы тикшереү | [Аноним транзакциялар](/ba/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | Мөрәжәғәт нөктәләре булмаһа, һүндерелгән | Хәүефте баһалаусы тышҡы хеҙмәттәр | [Мутлашыу осраҡтары мониторингы](/ba/guide/security/fraud-monitoring.md) |
| `[sccp]` | Ҡабыҙылған | Сылбыр-ара клиенттарҙы хеҙмәтләндереүсе модуль | [Конфигурацияның сығанаҡ коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` һүндерелгән | Иҫәпләүҙәрҙе саҡырыу һәм контент маршруттары | [Конфигурацияның сығанаҡ коды](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
