---
translation_locale: mn
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Тохиргооны параметрүүд {#configuration-parameters}

Энэ хуудсанд `iroha3d` зангилааны тохиргоог жагсаав. Бусад бүх тохиргоо анхдагч утгатай тул ихэнх зангилаа зөвхөн хаяг, түлхүүрээ тохируулдаг. Файлуудыг хэрхэн бичиж, нэгтгэхийг мэдэхийн тулд эхлээд [Iroha-г тохируулах](./index.md) хуудсыг уншина уу.

- `torii.address` гэх мэт нэр нь `[torii]` хүснэгтийн `address` түлхүүрийг хэлнэ.
- **Env** нь орчны хувьсагчийг нэрлэнэ. `--config`-оор эхлүүлсэн зангилаа түүнийг үл тооно.
- Зангилаа танигдаагүй түлхүүр агуулсан файлаас татгалзана.
- Эдгээр тохиргоо зөвхөн нэг зангилаанд үйлчилнэ. Блокийн хэмнэл гэх мэт бүх баталгаажуулагчид ижил байх ёстой дүрмийг [генезис блокоос](/mn/reference/genesis.md) авна.

Зарим үйлчилгээний хэсэг энэ хуудсанд үзүүлснээс хамаагүй олон түлхүүртэй. [Тохиргооны эх код](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) тэдгээрийг бүгдийг тодорхойлно.

[[toc]]

## Үндсэн түвшин {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Гинжний нэр. Сүлжээний бүх зангилаа ижил утга ашиглах ба энэ нь гарын үсэгтэй генезис блоктой таарах ёстой.

`chain` талбарт операторын сонгосон `ChainId` утгыг оруулна. Том, жижиг үсгийг ялгаж, 1–128 ASCII тэмдэгт ашиглана. Эхний болон сүүлийн тэмдэгт нь үсэг эсвэл цифр байна. Дунд нь `.`, `_`, `:`, `-` тэмдэгтүүдийг мөн ашиглаж болно.

Гүйлгээ энэ утгыг агуулдаггүй. Гүйлгээ нь генезис блокийн хэш болох [сүлжээний ID](#param-genesis-expected-hash)-г агуулдаг тул нэг сүлжээнд зориулж гарын үсэг зурсан гүйлгээ өөр сүлжээнд хүчингүй.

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

Пирийн нийтийн түлхүүр. Энэ нь ML-DSA-65 эсвэл BLS-normal түлхүүр байх ёстой бөгөөд сүлжээний бүх баталгаажуулагч ижил алгоритм ашиглана.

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

Пирийн хувийн түлхүүр. `public_key`-тэй таарах ёстой.

`private_key` болон [`private_key_file`](#param-private-key-file)-ийн яг нэгийг нь тохируулна уу. Түлхүүрийн файл нь нууц утгыг тохиргооноос гадуур байлгана.

<param-table env="PRIVATE_KEY">
<template #type>

Мөр, хувийн түлхүүрийн multihash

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

Зөвхөн пирийн хувийн түлхүүрийг агуулсан файл. Үүнийг зөвхөн зангилааны процессын эзэмшигч уншиж чаддаг байх хэрэгтэй.

[`data_dir`](#param-data-dir) тохируулсан, түлхүүр тохируулаагүй бол зангилаа `<data_dir>/secrets/validator.key` ашиглана.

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

Зангилааны хавтас. Файлд заагаагүй төлөвийн замуудыг `<data_dir>/state/` дор, түлхүүрийн файлуудыг `<data_dir>/secrets/` дор байрлуулна. Харьцангуй зам түүнийг заасан файлын хавтаснаас эхэлнэ.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

[Дансны хаягийн](/mn/reference/i105.md) угтварыг сонгодог тоо. Minamoto-д `753`, Taira-д `369`, өөрийн сүлжээнд өөр утга ашиглана уу. Сүлжээний бүх зангилаа, клиент ижил утга ашиглах ёстой.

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

Урьдчилан тодорхойлсон итгэмжлэгдсэн пирүүдийн жагсаалт.

Тэд бүгд энэ зангилаатай ижил зөвшилцлийн алгоритм ашиглах ёстой: ML-DSA-65 эсвэл BLS-normal. Баталгаажуулагч бүрд харгалзах [`trusted_peers_pop`](#param-trusted-peers-pop) бичлэгийг мөн өгнө үү.

<param-table env="TRUSTED_PEERS">
<template #type>

Пирийн мөрүүдийн массив. P2P хаяг мэдэгдэж байвал `PUBLIC_KEY@ADDRESS`-ийг ашиглана уу; дангаар нь бичсэн `PUBLIC_KEY`-г мөн хүлээн авах бөгөөд пирийн хаягийг пирүүдийн мэдээлэл түгээлтээс (gossip) олно.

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

Итгэмжлэгдсэн пирүүдийн дундах баталгаажуулагчдын эзэмшлийн нотолгооны бичлэгүүд. Нотолгоо нь баталгаажуулагч нийтийн түлхүүртээ харгалзах хувийн түлхүүрийг эзэмшдэгийг харуулна. Бичлэггүй итгэмжлэгдсэн пир бол ажиглагч: гинжийг дагадаг ч санал өгдөггүй.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` ба `pop_hex` талбартай объектуудын массив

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

### Үндсэн түвшний бусад тохиргоо {#root-other}

| Тохиргоо | Анхдагч | Зориулалт |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | зангилааны түлхүүрээс гаргасан | SoraNet тээвэрлэлтийн гар барилтад зангилааг таниулдаг Ed25519 түлхүүр |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | зангилааны түлхүүрээс гаргасан | Тэр түлхүүрийн хувийн хэсэг; хамгийн ихдээ нэгийг нь тохируулна |
| `telemetry_profile` | `operator` | [Телеметр](#telemetry) хэсгийг үзнэ үү |
| `lifecycle.exit_on_stdin_close` | `false` | Стандарт оролт хаагдахад зангилааг зогсоох. Зөвхөн зангилааг хянадаг программд зориулсан |

## Генезис {#genesis}

Анхны болон дахин эхлэлтэд эхлэл төлөвийн итгэлийн үндсийн яг нэг эх сурвалж хэрэгтэй: `genesis.expected_hash` эсвэл `genesis.expected_hash_file`. Үүсгэсэн зангилааны тохиргоо сүүлийн хувилбарыг ашиглаж, гарын үсэгтэй блокийн хажуугийн `genesis.expected_hash`-д заана. Үүсгэсэн профайлыг хуулахдаа энэ холболтыг хадгална.

### `genesis.file` {#param-genesis-file}

`kagami genesis sign`-ийн үүсгэсэн гарын үсэгтэй генезис блокийн агуулгын файлын зам. Үүсгэсэн профайлууд үүнийг ихэвчлэн Norito `.nrt` файл болгон бичдэг.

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

Генезисийн хос түлхүүрийн нийтийн түлхүүр.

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

Гарын үсэгтэй генезис блокийн хэш болох сүлжээний ID-г агуулсан файл. Kagami генезист гарын үсэг зурахдаа үүнийг бичдэг. Генезис блок эсвэл хадгалсан гинж нь өөр хэштэй бол зангилаа эхлэхээс татгалзана.

Зангилаанд эхлэх бүрдээ энэ тохиргоо эсвэл [`genesis.expected_hash`](#param-genesis-expected-hash) хэрэгтэй.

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

Өөр файлыг заах ёсгүй файлд зориулсан сүлжээний ID өөрөө. Kagami-ийн бичсэн утгыг `hash:` угтвар, хяналтын нийлбэртэй нь бүтнээр нь хуулна уу.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Гарын үсэггүй генезис манифестын заавал биш зам. Зангилаа эхлэхдээ үүнийг гарын үсэгтэй генезис блоктой харьцуулна.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Сүлжээ {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Зөвшилцөл (sumeragi) болон блокийн синхрончлолд (block_sync) зориулсан p2p холбооны хаяг.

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

Пир хоорондын хаяг (бусад пирд харагдах гадаад хаяг).

Холбогдсон пирүүдэд түгээх бөгөөд тэд цааш бусад пирд түгээнэ.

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

Блокийн синхрончлолын нэг мессежийг хүлээн авах пирийн дээд тоо.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

Блокийн синхрончлолын мессеж хоорондын хугацаа. Хамгийн богино нь 100 миллисекунд, хамгийн уртыг `network.block_gossip_max_period_ms` тогтооно (анхдагчаар 30 секунд).

Илүү олон удаа түгээвэл синхрончлох хугацаа богиносох ч сүлжээг хэт ачаалж болно.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Гүйлгээ тараах нэг багц мессеж дэх гүйлгээний дээд тоо, 512 хүртэл.

Бага хэмжээ синхрончлох хугацааг уртасгах ч пакетын алдагдал их үед хэрэгтэй.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Хүлээгдэж буй гүйлгээг пирүүд рүү дахин илгээх үе. Шинэ гүйлгээг тэр дор нь дамжуулах ба энэ үеийг хүлээхгүй.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Пир идэвхгүй байвал холболтыг ямар хугацааны дараа таслах.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Холболтын хязгаар ба хандалт {#network-limits}

| Тохиргоо | Анхдагч | Зориулалт |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | хязгааргүй | Зэрэг орж ирэх пирийн холболт |
| `network.max_total_connections` | суурилагдсан хязгаар | Нэгэн зэрэг байх пирийн бүх холболт |
| `network.preauth_timeout_ms` | `30_000` | Шинэ холболт хэн болохоо батлах хугацаа |
| `network.preauth_max_connections_per_ip` | `8` | Нэг IP хаягаас ирсэн, хэн болохоо батлаагүй холболт |
| `network.dial_timeout_ms` | `5_000` | Гарах холболтын нэг оролдлогын хугацааны хязгаар |
| `network.allowlist_only` | `false` | Зөвхөн түлхүүр нь `network.allow_keys`-д байгаа пирийг хүлээн авах |
| `network.allow_keys`, `network.deny_keys` | хоосон | Хүлээн авах эсвэл татгалзах пирийн нийтийн түлхүүрүүд |
| `network.allow_cidrs`, `network.deny_cidrs` | хоосон | Хүлээн авах эсвэл татгалзах IP хаягийн хүрээ |
| `network.max_frame_bytes` | ойролцоогоор 32 MiB | Шифрлэсэн мессежийн дээд хэмжээ. Env: `P2P_MAX_FRAME_BYTES` |

### Тээвэрлэлт ба дамжуулагч {#network-transport}

| Тохиргоо | Анхдагч | Зориулалт |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` хэвээр үлдээнэ үү. Пирүүд TCP дээрх TLS-ээр холбогддог ба `true` бол зангилаа эхлэхээс татгалзана. Env: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Жижиг TCP пакетыг саатуулалгүй илгээх. Env: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | байхгүй | Пир рүү гарах холболтын прокси |
| `network.relay_mode` | `disabled` | Өөр хоорондоо холбогдож чадахгүй пирүүдэд дамжуулах горим: `disabled`, `hub`, `spoke` эсвэл `assist` |
| `network.relay_hub_addresses` | хоосон | `spoke` эсвэл `assist` зангилаа холбогдох дамжуулагч төвүүд |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN үйлчилгээ. [SoraNet](/mn/blockchain/sora-nexus-services.md#soranet) хуудсыг үзнэ үү |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii сервер сонсож, клиент(үүд) хүсэлтээ илгээх ёстой хаяг.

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

[Torii-ийн төгсгөлийн цэгүүд](/mn/reference/torii-endpoints.md) хүлээн авах хүсэлтийн түүхий биеийн байтын дээд тоо.

Энэ хязгаар DOS халдлагаас сэргийлэхэд хэрэглэгдэнэ.

<param-table>
<template #type>

Тоо (байтаар)

</template>
<template #default-value>

`64_000_000` (64 сая байт)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

Лавлах хүсэлтэд хандаагүй тохиолдолд түүнийг санд хадгалах хугацаа.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

Идэвхтэй лавлах хүсэлтийн тооны дээд хязгаар.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

Нэг хэрэглэгчийн идэвхтэй лавлах хүсэлтийн тооны дээд хязгаар.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### Хүсэлтийн хязгаар {#torii-limits}

“Маш өндөр” гэж тэмдэглэсэн давтамжийн хязгаар энгийн хэрэглээг удаашруулахгүй. Нийтийн зангилаанд илүү бага утга тохируулна уу.

| Тохиргоо | Анхдагч | Зориулалт |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Нэгэн зэрэг байх TCP холболт |
| `torii.transport.http.max_connections_per_ip` | `64` | Нэг IP хаягаас ирэх TCP холболт |
| `torii.transport.http.max_streams_per_client` | `32` | Нэг клиентийн үйл явдлын урсгал болон WebSocket сесс |
| `torii.transport.trusted_proxy_cidrs` | хоосон | `X-Forwarded-For` толгой нь клиентийн хаягийг өгдөг урвуу проксинууд |
| `torii.preauth_rate_per_ip_per_sec` | маш өндөр | Нэг IP хаягаас секундэд ирэх хүсэлт |
| `torii.query_rate_per_authority_per_sec` | маш өндөр | Нэг данснаас секундэд ирэх лавлах хүсэлт |
| `torii.tx_rate_per_authority_per_sec` | маш өндөр | Нэг данснаас секундэд ирэх гүйлгээ |
| `torii.query_max_inflight` | `256` | Зэрэг ажиллах лавлах хүсэлт |
| `torii.query_heavy_max_inflight` | `64` | Зэрэг ажиллах, их нөөц шаарддаг лавлах хүсэлт |
| `torii.app_api_default_list_limit` | `100` | Клиент хязгаар заагаагүй үед жагсаалтын хариунд орох мөр |
| `torii.app_api_max_list_limit` | `500` | Клиентийн хүсэж болох хамгийн олон мөр |
| `torii.events_buffer_capacity` | `10_000` | Удаан урсгалын клиентүүдэд зориулж хадгалах үйл явдал |
| `torii.ws_message_timeout_ms` | `10_000` | Нэг WebSocket мессежийн хугацааны хязгаар |

### Танилт {#torii-auth}

Хүсэлтийн толгойнуудыг [Танилтын товч тойм](/mn/reference/torii-endpoints.md#authentication-at-a-glance) хэсгээс үзнэ үү.

| Тохиргоо | Анхдагч | Зориулалт |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | Гарын үсэгтэй операторын хүсэлтийг хүлээн авах |
| `torii.operator_signatures.allow_node_key` | `true` | Зангилааны түлхүүрээр гарын үсэг зурсан хүсэлтийг хүлээн авах |
| `torii.operator_signatures.allowed_public_keys` | хоосон | Операторын бусад нийтийн түлхүүр |
| `torii.operator_auth.enabled` | `false` | Нэвтрэх түлхүүрээр (WebAuthn) эхэлдэг операторын сессийг нэмж шаардах. Сесс хүсэлтийн гарын үсгийг орлохгүй |
| `torii.operator_auth.tokens` | хоосон | Эхний нэвтрэх түлхүүрийг бүртгэж чадах токенууд |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | байхгүй | Нэвтрэх түлхүүрийн домэйн болон вэб хаягууд |
| `torii.app_auth_max_clock_skew_secs` | `60` | Гарын үсэгтэй дансны хүсэлтэд зөвшөөрөх цагийн зөрүү |
| `torii.app_auth_nonce_ttl_secs` | `300` | Зангилаа хүсэлтийн нонсыг санах хугацаа. Цагийн зөрүүг хоёр дахин авснаас их байх ёстой |
| `torii.require_api_token` | `false` | Аппликейшний маршрутад API токен шаардах |
| `torii.api_tokens` | байхгүй | Хүлээн авах API токенууд |

### Үйлчилгээ {#torii-services}

| Тохиргоо | Анхдагч | Зориулалт |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Хавсралт, webhook дараалал зэрэг Torii-ийн хадгалдаг файлууд |
| `torii.transport.https.address` | байхгүй | Нэмэлт HTTPS сонсогч. Мөн ижил хүснэгтэд `certificate_chain`, `private_key`-г тохируулна |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, хоосон | Torii-г дуудаж болох өөр домэйн дээрх вэб хуудсууд |
| `torii.mcp.enabled` | `true` | AI агентуудад зориулсан `/v1/mcp` маршрут |
| `torii.mcp.profile` | `read_only` | Агентуудын ашиглаж болох хэрэгслүүд: `read_only`, `writer` эсвэл `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect хэтэвчийн сесс. Env: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Webhook маршрутууд. Env: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Гар утасны түлхэх мэдэгдэл |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 төлбөрийн мессеж. Env: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Хавсралтын нотолгоог арын горимд шалгах. Env: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Norito бие ашиглаж болох клиентүүд. [Norito](/mn/reference/norito.md) хуудсыг үзнэ үү |
| `torii.account_onboarding` | байхгүй | Данс үүсгэх төлбөрийг зангилаа төлөх боломж олгодог хүснэгт |
| `torii.faucet` | байхгүй | Шинэ дансанд туршилтын хөрөнгө илгээдэг хүснэгт |

## Лог {#logger}

### `logger.level` {#param-logger-level}

_Ерөнхий_ логийн дэлгэрэнгүй байдал (нарийвчилсан тохиргоог [`logger.filter`](#param-logger-filter)-ээс үзнэ үү).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

Мөр; боломжит утгууд:

- `TRACE`: Доод түвшний үйлдлийг оролцуулаад бүх үйл явдал.
- `DEBUG`: Оношилгоонд хэрэгтэй дибаг түвшний мессеж.
- `INFO`: Ерөнхий мэдээллийн мессеж.
- `WARN`: Болзошгүй асуудлыг заасан анхааруулга.
- `ERROR`: Хэвийн ажиллагааг алдагдуулсан ч үргэлжлүүлэн ажиллах боломж олгодог алдаа.

Хэрэглээндээ хамгийн тохирох түвшнийг сонгоно уу. Логийн янз бүрийн түвшнийг хэрхэн ашиглах тухай нэмэлт мэдээллийг [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels)-оос үзнэ үү.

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

[`logger.level`](#param-logger-level)-д нэмэлт нарийвчилсан логийн шүүлтүүр. Логийн дэлгэрэнгүй байдлыг _target_ тус бүрд тохируулах боломж олгоно.

<param-table type=string env=LOG_FILTER>
<template #type>

Таслалаар тусгаарласан нэг буюу олон зааварчилгаас бүрдэх мөр. Зааварчилга бүр таарсан хугацаат хэсэг (span) ба үйл явдлыг идэвхжүүлдэг (өөрөөр хэлбэл _сонгодог_) дэлгэрэнгүй байдлын дээд _түвшинтэй_ байж болно. Iroha хязгаарлалт багатай түвшнийг (`trace` эсвэл `info` гэх мэт) хязгаарлалт ихтэй түвшнээс (`error` эсвэл `warn` гэх мэт) илүү дэлгэрэнгүй гэж үздэг.

Ерөнхийдөө зааварчилгын бичлэг хэд хэдэн хэсгээс бүрдэнэ:

```
target[span{field=value}]=level
```

Дэлгэрэнгүйг [`tracing-subscriber`-ийн баримт бичгээс](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html) үзнэ үү.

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

::: info [`logger.level`](#param-logger-level)-тэй хослуулах

`logger.filter` нь [`logger.level`](#param-logger-level)-тэй _хамт_ ажиллах бөгөөд аль нь ч нөгөөгөө дарж бичдэггүй.

Жишээ нь `logger.level`-ийг `INFO`, `logger.filter`-ийг `iroha_core=debug` болгож тохируулбал үүсэх шүүлтүүрийн багц `info,iroha_core=debug` болно (өөрөөр хэлбэл бүх модульд `info`, `iroha_core`-д `debug`).

:::

### `logger.format` {#param-logger-format}

Логийн формат.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

Мөр; боломжит утгууд:

- `full`: Анхдагч форматлагч. Үйл явдал бүрд хүн уншихад хялбар, нэг мөрт лог гаргаж, форматласан үйл явдлын өмнө одоогийн хугацаат хэсгийн (span) контекстыг харуулна.
- `compact`: Анхдагч форматлагчийн богино мөрөнд зориулж оновчилсон хувилбар. Одоогийн хугацаат хэсгийн (span) контекстын талбаруудыг форматласан үйл явдлын талбаруудад залгах ба хугацаат хэсгийн нэрийг харуулахгүй; дэлгэрэнгүй байдлын түвшнийг нэг тэмдэгтээр товчилно.
- `pretty`: Хүн уншихад хялбар болгож оновчилсон, маш тансаг олон мөрт лог гаргана. Энэ нь голчлон дотоод хөгжүүлэлт, дибагт, эсвэл логийг автоматаар шинжлэх, авсаархан хадгалахаас илүү уншихад хялбар, харагдах байдал нь чухал командын мөрийн аппликейшнд зориулагдсан.
- `json`: Мөр бүрд нэг JSON лог гаргана. Энэ нь бүтэцлэгдсэн логийг шинжилгээ, үзэх хэрэгслүүд JSON хэлбэрээр хэрэглэдэг системтэй бодит ашиглалтад зориулагдсан. JSON гаралт хүн уншихад зориулж оновчлогдоогүй.

Дэлгэрэнгүй болон жишээ гаралтыг [`tracing-subscriber`-ийн баримт бичгээс](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html) үзнэ үү.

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

Терминалын гаралтад ANSI өнгө ашиглах. `iroha3d` энэ утгыг үргэлж [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) сонголтоороо орлуулдаг тул түүний оронд сонголтыг тохируулна уу.

## Kura {#kura}

_Kura_ нь Iroha-ийн байнгын хадгалалтын хөдөлгүүр юм (японоор _агуулах_ гэсэн үг).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

Санах ойд хамгийн ихдээ сүүлийн N блокийг хадгална.

Түүнээс хуучин блокуудыг санах ойгоос гаргах бөгөөд хэрэгтэй бол дискнээс ачаална.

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

Kura-г эхлүүлэх горим. `strict` нь ердийн, анхдагч горим: зангилаа идэвхтэй болохоос өмнө каноник түүх, сэргээлтийн артефакт, туслах индекс, хадгалалтын тооцоог шалгана.

`fast` нь эхлүүлэх үеийн бүрэн аудит үйлчилгээг зогсоох эрсдэлтэй үед ажиллагааг харах боломжийг сэргээх, үйлчилгээ нь хязгаарлагдмал яаралтай горим юм. Энэ нь өмнө нь `strict`-ээр эхлүүлсэн хадгалах сан, мөн яг таван артефакт агуулсан агшны хуулбарын одоогийн үеийг шаардана: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito`, `snapshot.merkle.json`. Хэрэглээний хүрээгээр тусгаарласан операторын гарын үсэг зарласан агуулгын дайжест болон хязгаартай манифестыг холбоно; манифест нь агуулгын урт, гинж/сүлжээний таних мэдээлэл, төгсгөлийн өндөр/хэш, SCCP бодлогын хэш, эхлүүлэлтийн удам (bootstrap lineage) байгаа эсэхийг холбоно. Fast нь эхлүүлэлтийн удамтай хуулбараас татгалзаж, байнгын хадгалалттай Kura-аас яг ижил тэмдэг/тоо/оройн хил хязгаарыг шаардана. Эхний хувилбарын зангилаанууд яг тэр таван артефактыг хүлээн авч, артефактын өөр тоо эсвэл файлын нэрийн өөр багц бүрээс татгалзана.

Fast эдгээр таван нэрийг жагсааж, агуулга болон Merkle файлыг метадатагаар холбох боловч агуулгыг нь унших, хэшлэх, задлах, декодлохгүй. Гарын үсэгтэй манифестээс хамгийн бага World болон SORA Nexus төлөвийг үүсгэж, яг Kura хэшийн угтварыг зөвхөн уншихаар зураглан, агшин төлөвийн World, блокийн хэшийн массив, гүйлгээний түүх, уламжилсан индекс болон найдвартай сэргээх журналыг нээхгүй. Merkle, каноник ба семантик агшин төлөвийн аудит, түүхэн блок/эцэслэлт/SCCP тулгалт, Sumeragi идэвхтэй өндрийн сэргээх ажиллагаа, нэгтгэх ба асуулгын журнал, эгнээний манифест/нийцлийн эх, Kura-д тулгуурласан SoraFS архив, хадгалалтын рекурсив тооцоо болон сонголттой үйлчилгээний тулгалтууд хойшлогдсон хэвээр байна. Дотоод гүйлгээ хүлээн авах, санал гаргах, санал өгөх, каноник бичих болон туслах үүсгэгчид идэвхгүй хэвээр. Kura өөрөө бичигчийг эхлүүлэх болон найдвартай өөрчлөлтийг няцаана; боловсруулалтын урсгал болон FASTPQ хадгалалтын дараалал ажлыг хадгалах эсвэл кодлохын оронд шууд няцаана. Kura унших APIs мөн засах болон найдвартай синхрончлох үйлдлийг идэвхгүй болгоно: түр дагалдах файлыг үндсэн файл болгохгүй, дутуу эгнээний артефакт нийтлэхгүй, ахицын хаалтыг fsync хийхгүй. Sumeragi болон гүйлгээний түгээлт эхлэхгүй. Torii зөвхөн эрүүл байдал, ажиллаж буй эсэх, бэлэн байдал, зангилаа болон тохиргооны үйлдлийг гаргана; API хувилбар, төлөв, хэмжүүр болон бүх ердийн төлөв/түүхийн маршрут боломжгүй хэвээр. Strict горимоор дахин эхлүүлэх хүртэл бэлэн байдал боломжгүй байна.

`fast`-ыг зөвхөн зөрчлийн үед ашиглана уу. Үйлчилгээ тогтворжмогц зангилааг зогсоож, `strict`-ийг сэргээн, дахин эхлүүлнэ үү. Ингэснээр пир дахин блок үүсгэхээс өмнө хойшлогдсон бүх шалгалт, индексийн дахин бүтээлт хийгдэнэ. Fast горим хойшлогдсон нэгтгэлийн логийг шаарддаггүй бөгөөд каноник хадгалалтыг үүсгэх, засах, таслах, импортлохыг хийдэггүй; нийтлэгдээгүй төгсгөлийн хэсэг болон хүлээгдэж буй туслах сэргээлтийн шатуудыг уншихгүй, өөрчлөхгүйгээр үл тоож, Strict горимын сэргээлтэд үлдээнэ. Импортолсон, зөвхөн хэштэй агшны хуулбарын удам боломжгүй хэвээр байна. Одоогийн агшны хуулбар байхгүй эсвэл хүчингүй бол шууд амжилтгүй болно; Fast хэзээ ч хоосон дэлхийн төлөв эсвэл түүхийг дахин боловсруулж бүтээх нөөц хувилбар руу шилждэггүй.

<param-table default-value=strict>
<template #type>

Мөр; боломжит утгууд:

- `strict`: бүрэн шалгалт, блокийн ердийн үүсгэлт
- `fast`: хязгаартай яаралтай эхлүүлэлт; Strict горимоор дахин эхлүүлэх хүртэл пир блок үүсгэхгүй

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Блокуудыг хадгалах хавтсыг[^paths] заана.

Мөн үзнэ үү: [`snapshot.store_dir`](#param-snapshot-store-dir).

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

### Дискний хэрэглээ ба хадгалалтын найдвартай байдал {#kura-durability}

| Тохиргоо | Анхдагч | Зориулалт |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Блок хадгалахад ашиглах дискний дээд зай; `0` бол хязгааргүй. Env: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` бичилтийг тогтмол хугацаанд дискэнд буулгана; `always` бичилт бүрийн дараа буулгана. Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched`-ийн хугацааны зай. Env: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Шинэ блокуудыг консолд хэвлэхийг идэвхжүүлэх туг.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Логик утга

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

## Дараалал {#queue}

### `queue.capacity` {#param-queue-capacity}

Дараалалд хүлээж буй гүйлгээний тооны дээд хязгаар.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

Нэг хэрэглэгчийн дараалалд хүлээж буй гүйлгээний тооны дээд хязгаар.

Илгээлтийн хурдыг хязгаарлахын тулд энэ сонголтыг ашиглана уу.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

Энэ хугацааны дараа гүйлгээ дараалалд байсаар байвал хаягдана.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Дарааллын бусад хязгаар {#queue-other}

| Тохиргоо | Анхдагч | Зориулалт |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Дараалалд буй гүйлгээний ойролцоо санах ой |
| `queue.expired_cull_interval_ms` | `1_000` | Хугацаа нь дууссан гүйлгээг шалгах хоорондын хугацаа |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Шалгагдсан, блок хүлээж буй Парламентын нэргүй саналын хуудас. Эдгээр нь `queue.capacity`-г ашигладаггүй |

## Sumeragi {#sumeragi}

Sumeragi бол [зөвшилцлийн](/mn/blockchain/consensus.md) хөдөлгүүр юм. Зөвшилцлийн горим, блокийн хэмнэл, хороо, кворумыг генезис болон бүртгэлээс авна. Эндхийн тохиргоо зөвхөн дотоод зангилааг удирдана.

### `sumeragi.role` {#param-sumeragi-role}

Зангилаа зөвшилцөлд юу хийхийг заана.

<param-table default-value=validator>
<template #type>

Мөр; боломжит утгууд:

- `validator`: блок бүтээх, санал өгөхөд оролцоно
- `observer`: блокуудыг хүлээн авах ба санал өгөхгүй

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Түлхүүрийн аюулгүй байдал {#sumeragi-key-safety}

Баталгаажуулагч нэг алхамд хоёр өөр саналд хэзээ ч гарын үсэг зурж болохгүй. Эдгээр файл дахин эхлүүлсний дараа үүнээс сэргийлнэ. Тэдгээрийг нөөц хуулбараас бүү сэргээ.

| Тохиргоо | Анхдагч | Зориулалт |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir`-ийн хажууд, `<name>-sumeragi-records` нэртэй | Зөвшилцлийн түлхүүр бүрийн гарын үсэг зурсан зүйлсийн бичлэг. `kura.store_dir`-ээс гадна байх ёстой |
| `sumeragi.installation_log` | `kura.store_dir`-ийн хажууд, `<name>-sumeragi-installation.log` нэртэй | Энэ зангилаанд суулгасан түлхүүрүүдийн бичлэг. `records_dir`-ээс гадна байх ёстой |
| `sumeragi.retired_keys` | хоосон | Сольсны дараах хуучин зөвшилцлийн түлхүүрүүд. Жагсаалтад байнга үлдээнэ үү |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Хүлээн авах зөвшилцлийн түлхүүрийн алгоритмууд |
| `sumeragi.keys.activation_lead_blocks` | `1` | Шинэ түлхүүрийг нийтлэхээс ашиглах хүртэлх блокийн хамгийн бага тоо |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Хуучин, шинэ түлхүүр хоёулаа хүчинтэй байх блокийн тоо |

### Хугацааны утгыг өөрчлөх {#sumeragi-timing}

Зангилаа эдгээр утгыг хорооны хэмжээнээс хамааруулан сонгоно. Хэмжилтээр асуудал тогтоосны дараа л утга тохируулна уу. Зангилаа эхлэхдээ эдгээр утгыг бүхэлд нь шалгана.

| Тохиргоо | 9 хүртэлх гишүүн | 10 ба түүнээс олон гишүүн | Зориулалт |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Харагдацын эхний хугацааны хязгаар |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Харагдацын хамгийн урт хугацааны хязгаар |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Зангилаа саналаа дахин илгээх хүртэлх хугацаа |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Сул зогсох үед статусын мессеж хоорондын хугацаа |
| `sumeragi.build_timeout_ms` | `200` | `200` | Удирдагч блок бүтээх хугацаа |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Дутуу блокийн биеийг дахин хүсэх хүртэлх хугацаа |
| `sumeragi.sync_batch` | `64` | `64` | Синхрончлолын нэг хүсэлт дэх бичлэг |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Синхрончлолын хүсэлтийг давтах хүртэлх хугацаа |
| `sumeragi.max_observers` | `64` | `64` | Зангилааны бүртгэж хянах ажиглагчид |

## SORA Nexus {#nexus}

`[nexus]` нь сүлжээний эгнээ, өгөгдлийн орон зайг тодорхойлно. Энэ хэсгийн ихэнхийг гарын үсэгтэй генезис тогтоодог тул өөр утгатай зангилаанууд эхлэхээс татгалзана. Үүнийг зөвхөн бүх зангилааны хуваалцдаг файлаар өөрчилнө үү. [Эгнээ ба өгөгдлийн орон зай](/mn/blockchain/lanes-and-dataspaces.md) хуудсыг үзнэ үү.

| Тохиргоо | Анхдагч | Зориулалт |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, хоосон | Сүлжээ эхлэх үеийн эгнээнүүд |
| `nexus.dataspace_catalog` | хоосон | `universal`-аас бусад өгөгдлийн орон зай |
| `nexus.routing_policy` | суурилагдсан | Гүйлгээг эгнээ рүү илгээх дүрмүүд |
| `nexus.autoscale.enabled` | `false` | Ачаалал өөрчлөгдөхөд эгнээ нэмэх, хасах |
| `nexus.registry.manifest_directory` | байхгүй | Эгнээний манифест файлуудын хавтас |
| `nexus.compliance.enabled` | `false` | Эгнээний гүйлгээг бодлоготой тулгаж шалгах |
| `nexus.storage.local_budget_bytes` | байхгүй | Блок, төлөвийн агшны хуулбар, SoraFS өгөгдөлд зориулсан дискний нийт зай |

## SORA Nexus атомик хувийн тооцоо нийлэлт {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` нь нэг зангилааны [нууцлалтай тооцоонд](/mn/get-started/atomic-private-settlement.md) ашиглах хадгалалт болон хүсэлтийг хязгаарлана. Эдгээр тохиргоо уг боломжийг идэвхжүүлдэггүй, гинж юуг хүлээн авахыг ч өөрчилдөггүй. Үүнийг гинжин дэх бодлого шийднэ.

| Тохиргоо | Анхдагч | Зориулалт |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Энэ зангилаанд хадгалах шифрлэсэн тооцооны бичлэг |
| `sidecar_max_total_bytes` | 3 GiB | Тэдгээр бичлэгийн нийт хэмжээ |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Баталгаажуулагчид гэрчилгээжүүлэхээс өмнө нэг спонсорын байлгаж болох бичлэг |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Баталгаажуулагчид гэрчилгээжүүлэхээс өмнө нэг спонсорын байлгаж болох бичлэгийн хэмжээ |
| `max_inflight_requests` | `32` | Зэрэг ажиллах нэг төрлийн хүсэлт |
| `max_inflight_requests_per_account` | `8` | Зэрэг ажиллах нэг дансны хүсэлт |

## Агшны хуулбар {#snapshot}

Энэ модуль [Дэлхийн төлөвийн харагдац](/mn/blockchain/world#world-state-view-wsv)-ын агшны хуулбарыг унших, бичих ажлыг хариуцдаг.

Агшны хуулбар нь дэлхийн төлөвийн харагдацын цуваалсан хяналтын цэгийг хадгалдаг тул пир Kura-аас блок бүрийг дахин боловсруулалгүйгээр дахин эхэлж чадна. Kura нь блокийн байнгын түүх, дахин боловсруулалтын албан ёсны эх сурвалж хэвээр байна; агшны хуулбар бол хурдасгах арга юм. Iroha эхлэхдээ агшны хуулбарын метадатаг тохируулсан гинж, хадгалсан блокуудтай тулган шалгаж, дараа нь агшны хуулбарыг ачаалах эсвэл дахин боловсруулалт руу шилжихээ шийднэ.

::: tip Агшны хуулбарыг цэвэрлэх

Агшны хуулбарын системд ямар нэг асуудал гарч, агшны хуулбарыг цоо шинээр эхлүүлэхийг хүсвэл [`snapshot.store_dir`](#param-snapshot-store-dir)-ээр заасан хавтсыг устгаж болно.

:::

### `snapshot.mode` {#param-snapshot-mode}

Агшны хуулбарын систем ажиллах горим.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

Мөр; боломжит утгууд:

- `read_write`: Iroha агшны хуулбарыг [`snapshot.create_every_ms`](#param-snapshot-create-every-ms)-ээр заасан давтамжтайгаар үүсгэнэ. Эхлэх үедээ Iroha байгаа агшны хуулбарыг (байвал) уншиж, блокийн хадгалалттай нийцэж шинэчлэгдсэн эсэхийг шалгана.
- `readonly`: `read_write`-тэй төстэй боловч Iroha агшны хуулбар үүсгэхгүй.
- `disabled`: Iroha шинэ агшны хуулбар үүсгэхгүй, эхлэхдээ байгаа хуулбарыг ч уншихгүй.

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

Агшны хуулбарын давтамж.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Агшны хуулбаруудыг хадгалах хавтас. Хэрэв `kura.store_dir`-ийг өөрчлөөд энэ тохиргоог орхивол зангилаа түүний доторх `snapshot` хавтсыг ашиглана.

Мөн үзнэ үү: [`kura.store_dir`](#param-kura-store-dir)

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

### Гарын үсэг ба хэмжээ {#snapshot-signing}

| Тохиргоо | Анхдагч | Зориулалт |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | зангилааны түлхүүр | Шинэ агшны хуулбарт гарын үсэг зурдаг түлхүүр |
| `snapshot.verification_public_key` | зангилааны түлхүүр | Зангилаа ачаалахаас өмнө агшны хуулбарыг шалгадаг түлхүүр |
| `snapshot.max_payload_bytes` | 1 GiB | Зангилааны ачаалах хамгийн том агшны хуулбар |

## Телеметр {#telemetry}

`telemetry_profile` нь зангилаа ямар хэмжилт хийж, аль маршрутаар түүнийг өгөхийг удирдана. `[telemetry]` хэсэг нь тусдаа бөгөөд заавал биш. Энэ нь пирийн оношилгооны мэдээллийг гадны телеметр цуглуулагч руу илгээнэ.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

Мөр; боломжит утгууд:

- `disabled`: телеметргүй
- `operator`: хэмжүүр болон статусын маршрутууд
- `extended`: `operator` дээр нэмээд илүү удаан, илүү нарийвчилсан хэмжилт
- `developer`: `operator` дээр нэмээд хөгжүүлэгчийн гаралт
- `full`: билдийн дэмждэг бүх зүйл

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

Телеметр цуглуулагчийн WebSocket URL. `ws://` эсвэл `wss://`-ээр эхлэх ёстой.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

Дахин холбогдохоос өмнө хүлээх хамгийн бага хугацаа.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

Дахин холболтуудын хоорондох хүлээлтийг нэмэгдүүлэхэд ашигладаг 2-ын зэргийн илтгэгчийн дээд утга.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

Хөгжүүлэлтийн телеметрийг бичих файлын зам

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Сэрэмжлүүлэг ба бүрэн бүтэн байдал {#telemetry-other}

| Тохиргоо | Анхдагч | Зориулалт |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | байхгүй | Telegram чат руу сэрэмжлүүлэг илгээх. Хоёуланг нь тохируулна |
| `telemetry.telegram_min_level` | байхгүй | Сэрэмжлүүлэг үүсгэх хамгийн доод түвшин, жишээ нь `WARN` |
| `telemetry_integrity.enabled` | `true` | Экспортолсон бичлэгүүдийг хэшээр холбож, дутуу бичлэг мэдэгдэхээр болгох |
| `telemetry_integrity.state_dir` | байхгүй | Дахин эхлүүлсний дараа хэшийн гинжийг хадгалдаг хавтас |

## Хадгалалт ба гүйцэтгэл {#storage-and-execution}

| Тохиргоо | Анхдагч | Зориулалт |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Байнга ашигладаггүй төлөвийг диск рүү зөөх |
| `tiered_state.cold_store_root` | байхгүй | Тэр төлөвт зориулсан хавтас |
| `pipeline.workers` | `0` | Гүйлгээг бэлтгэдэг урсгал; `0` бол зангилаа өөрөө сонгоно |
| `pipeline.parallel_apply` | `true` | Зөрчилгүй гүйлгээнүүдийг зэрэгцээ хэрэгжүүлэх |
| `concurrency.scheduler_max_threads` | `0` | Хуваарилагчийн урсгалын дээд тоо; `0` бол бүх процессорыг ашиглана. Env: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Боломжтой үед техник хангамжийн хурдасгуур ашиглах. Хурдасгуургүй ч үр дүн ижил |
| `accel.max_gpus` | байхгүй | Зангилааны ашиглах GPU-ийн дээд тоо; `0` бол огт ашиглахгүй |
| `norito.max_archive_len` | 1 GiB | Зангилааны унших хамгийн том Norito архив. Env: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | SM алгоритмуудад зориулсан процессорын заавар: `auto`, `force-enable` эсвэл `force-disable`. Env: `CRYPTO_SM_INTRINSICS` |

Данс гарын үсэг зурахдаа ашиглаж болох алгоритмуудыг `[crypto]`-оос биш, генезисээс авна.

## Сүлжээний цаг {#nts}

`[nts]` пирүүдийн цагийг харьцуулна. Энэ нь зөвшилцөл болон блокийн цагийн тэмдгийг өөрчилдөггүй.

| Тохиргоо | Анхдагч | Зориулалт |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Цагийн хэмжилт хоорондын хугацаа |
| `nts.max_offset_ms` | `1_000` | Зангилаа асуудал мэдээлэх цагийн зөрүү. Env: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` асуудлыг логд бичнэ; `reject` мөн сүлжээний цагаас хамаардаг гүйлгээг татгалзана. Env: `NTS_ENFORCEMENT_MODE` |

## Үйлчилгээний хэсгүүд {#services}

Эдгээр хэсэг тус бүр нэг сонголтот үйлчилгээг тохируулна. Тухайн үйлчилгээнд хэрэгтэй тохиргоог холбоосоор орж үзнэ үү.

| Хэсэг | Анхдагч | Зориулалт | Дэлгэрэнгүй |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | Унтраалттай | Файл хадгалалт, бэхлэлт, гарц | [SoraFS](/mn/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Асаах, унтраах тохиргоогүй; бүртгэлийг дагана | Байршуулсан аппликейшн болон Inrou виртуал машин | [Soracloud](/mn/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Асаалттай | Norito урсгал дамжуулалтын түлхүүр, сессийн файл | [Norito Streaming](/mn/reference/norito.md#norito-streaming) |
| `[gov]` | Генезис тогтоосон | Санал өгөх хөрөнгө, барьцаа, хорооны хэмжээ, санал хураах хугацаа | [Засаглал](/mn/blockchain/governance.md) |
| `[oracle]` | Генезис тогтоосон | Оракулын урамшуулал, шийтгэл, зөвшөөрлийн тоо | [Тохиргооны эх код](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | `confidential.enabled` тогтооно | Нууцлалтай хөрөнгө ба нотолгооны шалгалт | [Нэрээ нууцалсан гүйлгээ](/mn/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | Төгсгөлийн цэггүй бол унтраалттай | Гадны эрсдэлийн үнэлгээний үйлчилгээ | [Залилангийн мониторинг](/mn/guide/security/fraud-monitoring.md) |
| `[sccp]` | Асаалттай | Гинж хоорондын клиентүүдийн keeper үйлчилгээ | [Тохиргооны эх код](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` унтраалттай | Тооцооллын дуудлага ба контентын маршрут | [Тохиргооны эх код](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
