---
translation_locale: uz
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Konfiguratsiya parametrlari {#configuration-parameters}

Bu sahifada `iroha3d` tugunining sozlamalari keltirilgan. Ko‘pchilik tugunlarda faqat manzillar va kalitlar belgilanadi, chunki boshqa har bir sozlamaning standart qiymati bor. Fayllarni yozish va birlashtirishni o‘rganish uchun avval [Iroha konfiguratsiyasi](./index.md) sahifasini o‘qing.

- `torii.address` kabi nom `[torii]` jadvalidagi `address` kalitini bildiradi.
- **Env** muhit o‘zgaruvchisining nomini ko‘rsatadi. Siz `--config` bilan ishga tushirgan tugun uni e’tiborsiz qoldiradi.
- Tugun noma’lum kaliti bor faylni rad etadi.
- Bu sozlamalar bitta tugunga tegishli mahalliy sozlamalardir. Barcha validatorlar uchun umumiy bo‘lishi shart bo‘lgan qoidalar, masalan, bloklar oralig‘i, [genezis blokidan](/uz/reference/genesis.md) olinadi.

Ayrim xizmat bo‘limlarida bu sahifada ko‘rsatilganidan ancha ko‘p kalit bor. Ularning hammasi [konfiguratsiya manba kodida](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) ta’riflangan.

[[toc]]

## Ildiz darajasi {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Zanjir nomi. Tarmoqning barcha tugunlari bir xil qiymatdan foydalanadi va u imzolangan genezis blokiga mos kelishi shart.

`chain` maydoniga operator tanlagan `ChainId` qiymatini kiriting. Katta va kichik harflarni farqlagan holda 1–128 ta ASCII belgisidan foydalaning. Birinchi va oxirgi belgi harf yoki raqam boʻlishi kerak. Ular orasida `.`, `_`, `:`, `-` belgilarini ham ishlatish mumkin.

Tranzaksiyalarda bu qiymat bo‘lmaydi. Ularda genezis blokining xeshi bo‘lgan [tarmoq identifikatori](#param-genesis-expected-hash) bor, shuning uchun bitta tarmoq uchun imzolangan tranzaksiya boshqa tarmoqda yaroqsiz.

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

Tugunning ochiq kaliti. U ML-DSA-65 yoki BLS-normal kaliti bo‘lishi shart va tarmoqning barcha validatorlari bir xil algoritmdan foydalanadi.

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

Tugunning maxfiy kaliti. U `public_key` ga mos kelishi shart.

`private_key` va [`private_key_file`](#param-private-key-file) sozlamalaridan faqat bittasini belgilang. Kalit fayli maxfiy qiymatni konfiguratsiyadan tashqarida saqlaydi.

<param-table env="PRIVATE_KEY">
<template #type>

Satr, maxfiy kalitning multihash qiymati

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

Tugunning maxfiy kalitidan boshqa hech narsa yozilmagan fayl. Uni faqat tugun jarayonining egasi o‘qiy olishi kerak.

[`data_dir`](#param-data-dir) belgilangan va hech qanday kalit sozlanmagan bo‘lsa, tugun `<data_dir>/secrets/validator.key` faylidan foydalanadi.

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

Tugun katalogi. Faylda belgilanmagan holat yo‘llari `<data_dir>/state/` ichiga, kalit fayllari esa `<data_dir>/secrets/` ichiga joylashtiriladi. Nisbiy yo‘l uni belgilagan fayl katalogidan boshlanadi.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

[Hisob manzillari](/uz/reference/i105.md) prefiksini tanlaydigan raqam. Minamoto uchun `753`, Taira uchun `369`, o‘z tarmog‘ingiz uchun esa boshqa qiymatdan foydalaning. Tarmoqning barcha tugunlari va mijozlari bir xil qiymatdan foydalanishi shart.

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

Oldindan belgilangan ishonchli tugunlar ro‘yxati.

Ularning hammasi shu tugun bilan bir xil konsensus algoritmidan foydalanishi shart: ML-DSA-65 yoki BLS-normal. Har bir validator uchun mos [`trusted_peers_pop`](#param-trusted-peers-pop) yozuvini ham kiriting.

<param-table env="TRUSTED_PEERS">
<template #type>

Tugun satrlari massivi. P2P manzili ma’lum bo‘lsa, `PUBLIC_KEY@ADDRESS` dan foydalaning; yolg‘iz `PUBLIC_KEY` ham qabul qilinadi va tugun manzilini gossip xabarlaridan aniqlash imkonini beradi.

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

Validator bo‘lgan ishonchli tugunlar uchun kalitga egalik isboti yozuvlari. Isbot validatorda uning ochiq kalitiga mos maxfiy kalit borligini ko‘rsatadi. Yozuvi yo‘q ishonchli tugun kuzatuvchi bo‘ladi: u zanjirni kuzatib boradi, lekin ovoz bermaydi.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` va `pop_hex` maydonlari bo‘lgan obyektlar massivi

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

### Boshqa ildiz sozlamalari {#root-other}

| Sozlama | Standart qiymat | Vazifasi |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | tugun kalitidan olinadi | SoraNet transporti qo‘l siqishuvida tugunni aniqlaydigan Ed25519 kaliti |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | tugun kalitidan olinadi | Shu kalitning maxfiy yarmi; ko‘pi bilan bittasini belgilang |
| `telemetry_profile` | `operator` | [Telemetriya](#telemetry) bo‘limiga qarang |
| `lifecycle.exit_on_stdin_close` | `false` | Standart kirish yopilganda tugunni to‘xtatadi. Faqat tugunni nazorat qiladigan dastur uchun |

## Genezis {#genesis}

Dastlabki va qayta ishga tushirishda aniq bitta genesis ishonch ildizi manbasi zarur: `genesis.expected_hash` yoki `genesis.expected_hash_file`. Yaratilgan tengdosh sozlamalari imzolangan blok yonidagi `genesis.expected_hash`ga ishora qiluvchi ikkinchi usulni ishlatadi. Yaratilgan profilni ko‘chirganda bu bog‘lanishni saqlang.

### `genesis.file` {#param-genesis-file}

`kagami genesis sign` yaratgan imzolangan genezis bloki foydali yukining fayl yo‘li. Yaratilgan profillar uni odatda Norito `.nrt` fayli sifatida yozadi.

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

Genezis kalitlar juftining ochiq kaliti.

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

Imzolangan genezis blokining xeshi bo‘lgan tarmoq identifikatori yozilgan fayl. Kagami uni genezisni imzolaganda yozadi. Tugunning genezis bloki yoki saqlangan zanjiri boshqa xeshga ega bo‘lsa, tugun ishga tushishdan bosh tortadi.

Tugunga har safar ishga tushganda bu sozlama yoki [`genesis.expected_hash`](#param-genesis-expected-hash) kerak.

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

Boshqa faylga ishora qilmasligi kerak bo‘lgan fayl uchun tarmoq identifikatorining o‘zi. Kagami yozgan qiymatni `hash:` prefiksi va tekshiruv summasi bilan birga to‘liq nusxalang.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Imzolanmagan genezis manifestining ixtiyoriy yo‘li. Tugun ishga tushganda uni imzolangan genezis bloki bilan solishtiradi.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Tarmoq {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Konsensus (sumeragi) va bloklarni sinxronlash (block_sync) maqsadidagi p2p aloqa manzili.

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

Tugunlararo aloqa manzili (tashqi, boshqa tugunlarga ko‘rinadigan).

Ulangan tugunlarga gossip xabarlari orqali tarqatiladi, ular esa uni boshqa tugunlarga tarqatadi.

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

Bitta blok sinxronlash xabarini oladigan tugunlarning eng ko‘p soni.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

Blok sinxronlash xabarlari orasidagi vaqt oralig‘i. Eng qisqa oraliq — 100 millisekund, eng uzunini `network.block_gossip_max_period_ms` belgilaydi (standart holatda 30 soniya).

Tez-tez xabar tarqatish sinxronlash vaqtini qisqartiradi, lekin tarmoqni ortiqcha yuklashi mumkin.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Bitta gossip paketi xabaridagi tranzaksiyalarning eng ko‘p soni, ko‘pi bilan 512 ta.

Kichikroq hajm sinxronlash vaqtini uzaytiradi, lekin paketlar ko‘p yo‘qolganda foydali.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Kutilayotgan tranzaksiyalarni tugunlarga qayta yuborish davri. Yangi tranzaksiya darhol uzatiladi va bu davrni kutmaydi.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Tugun faol bo‘lmasa, u bilan ulanish uzilishidan oldin o‘tadigan vaqt.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Ulanish cheklovlari va kirish huquqi {#network-limits}

| Sozlama | Standart qiymat | Vazifasi |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | cheklovsiz | Bir vaqtdagi kiruvchi tugun ulanishlari |
| `network.max_total_connections` | o‘rnatilgan cheklov | Bir vaqtdagi barcha tugun ulanishlari |
| `network.preauth_timeout_ms` | `30_000` | Yangi ulanish o‘z kimligini isbotlashi uchun vaqt |
| `network.preauth_max_connections_per_ip` | `8` | Bitta IP manzildan kelgan, kimligini hali isbotlamagan ulanishlar |
| `network.dial_timeout_ms` | `5_000` | Bitta chiquvchi ulanish urinishi uchun vaqt cheklovi |
| `network.allowlist_only` | `false` | Faqat kaliti `network.allow_keys` ichida bo‘lgan tugunlarni qabul qiladi |
| `network.allow_keys`, `network.deny_keys` | bo‘sh | Qabul qilinadigan yoki rad etiladigan tugunlarning ochiq kalitlari |
| `network.allow_cidrs`, `network.deny_cidrs` | bo‘sh | Qabul qilinadigan yoki rad etiladigan IP manzil oraliqlari |
| `network.max_frame_bytes` | taxminan 32 MiB | Eng katta shifrlangan xabar. Env: `P2P_MAX_FRAME_BYTES` |

### Transport va uzatish tugunlari {#network-transport}

| Sozlama | Standart qiymat | Vazifasi |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` qiymatini saqlab qoling. Tugunlar TCP ustidagi TLS orqali ulanadi va `true` qiymati bilan tugun ishga tushmaydi. Env: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Kichik TCP paketlarini kechiktirmasdan yuboradi. Env: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | yo‘q | Tugunlarga chiquvchi ulanishlar uchun proksi |
| `network.relay_mode` | `disabled` | Bir-biriga ulana olmaydigan tugunlar uchun uzatish: `disabled`, `hub`, `spoke` yoki `assist` |
| `network.relay_hub_addresses` | bo‘sh | `spoke` yoki `assist` tuguni ulanadigan uzatish markazlari |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN xizmati. [SoraNet](/uz/blockchain/sora-nexus-services.md#soranet) sahifasiga qarang |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii serveri tinglashi va mijozlar so‘rov yuborishi kerak bo‘lgan manzil.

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

[Torii so‘nggi nuqtalari](/uz/reference/torii-endpoints.md) qabul qiladigan xom so‘rov tanasidagi baytlarning eng katta soni.

Bu cheklov DOS hujumlarining oldini olish uchun ishlatiladi.

<param-table>
<template #type>

Son (baytlarda)

</template>
<template #default-value>

`64_000_000` (64 million bayt)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

Murojaat qilinmagan so‘rov omborda qolishi mumkin bo‘lgan vaqt.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

Faol so‘rovlar sonining yuqori chegarasi.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

Bitta foydalanuvchining faol so‘rovlari sonining yuqori chegarasi.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### So‘rov cheklovlari {#torii-limits}

“Juda yuqori” deb belgilangan tezlik cheklovlari odatdagi foydalanishni sekinlashtirmaydi. Ommaviy tugun uchun pastroq qiymatlarni belgilang.

| Sozlama | Standart qiymat | Vazifasi |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Bir vaqtdagi TCP ulanishlari |
| `torii.transport.http.max_connections_per_ip` | `64` | Bitta IP manzildan TCP ulanishlari |
| `torii.transport.http.max_streams_per_client` | `32` | Bitta mijoz uchun hodisa oqimlari va WebSocket seanslari |
| `torii.transport.trusted_proxy_cidrs` | bo‘sh | `X-Forwarded-For` sarlavhasi mijoz manzilini beradigan teskari proksilar |
| `torii.preauth_rate_per_ip_per_sec` | juda yuqori | Bitta IP manzildan soniyasiga so‘rovlar |
| `torii.query_rate_per_authority_per_sec` | juda yuqori | Bitta hisobdan soniyasiga reyestr so‘rovlari |
| `torii.tx_rate_per_authority_per_sec` | juda yuqori | Bitta hisobdan soniyasiga tranzaksiyalar |
| `torii.query_max_inflight` | `256` | Bir vaqtda bajariladigan reyestr so‘rovlari |
| `torii.query_heavy_max_inflight` | `64` | Bir vaqtda bajariladigan og‘ir reyestr so‘rovlari |
| `torii.app_api_default_list_limit` | `100` | Mijoz cheklov ko‘rsatmaganda ro‘yxat javobidagi satrlar |
| `torii.app_api_max_list_limit` | `500` | Mijoz so‘rashi mumkin bo‘lgan eng ko‘p satrlar |
| `torii.events_buffer_capacity` | `10_000` | Sekin oqim mijozlari uchun saqlanadigan hodisalar |
| `torii.ws_message_timeout_ms` | `10_000` | Bitta WebSocket xabari uchun vaqt cheklovi |

### Autentifikatsiya {#torii-auth}

So‘rov sarlavhalari uchun [Autentifikatsiya qisqacha](/uz/reference/torii-endpoints.md#authentication-at-a-glance) bo‘limiga qarang.

| Sozlama | Standart qiymat | Vazifasi |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | Imzolangan operator so‘rovlarini qabul qiladi |
| `torii.operator_signatures.allow_node_key` | `true` | Tugun kaliti bilan imzolangan so‘rovlarni qabul qiladi |
| `torii.operator_signatures.allowed_public_keys` | bo‘sh | Operatorlarning boshqa ochiq kalitlari |
| `torii.operator_auth.enabled` | `false` | Bundan tashqari, kirish kaliti (WebAuthn) bilan boshlanadigan operator seansini talab qiladi. Seans so‘rov imzosining o‘rnini bosmaydi |
| `torii.operator_auth.tokens` | bo‘sh | Birinchi kirish kalitini ro‘yxatdan o‘tkaza oladigan tokenlar |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | yo‘q | Kirish kalitlari uchun domen va veb-manzillar |
| `torii.app_auth_max_clock_skew_secs` | `60` | Hisob imzolagan so‘rovlar uchun ruxsat etilgan soat farqi |
| `torii.app_auth_nonce_ttl_secs` | `300` | Tugun so‘rovning nonce qiymatini qancha vaqt eslab qolishi. Soat farqining ikki barobaridan ko‘p bo‘lishi shart |
| `torii.require_api_token` | `false` | Ilova marshrutlari uchun API tokenini talab qiladi |
| `torii.api_tokens` | yo‘q | Qabul qilinadigan API tokenlari |

### Xizmatlar {#torii-services}

| Sozlama | Standart qiymat | Vazifasi |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Torii saqlaydigan fayllar, masalan, biriktirilgan fayllar va webhook navbatlari |
| `torii.transport.https.address` | yo‘q | Qo‘shimcha HTTPS tinglovchisi. Shu jadvalda `certificate_chain` va `private_key` ni ham belgilang |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, bo‘sh | Torii xizmatini chaqira oladigan boshqa domenlardagi veb-sahifalar |
| `torii.mcp.enabled` | `true` | AI agentlari uchun `/v1/mcp` marshruti |
| `torii.mcp.profile` | `read_only` | Agentlar foydalana oladigan vositalar: `read_only`, `writer` yoki `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect hamyon seanslari. Env: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Webhook marshrutlari. Env: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Mobil push-bildirishnomalar |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 to‘lov xabarlari. Env: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Biriktirilgan fayllar uchun fonda isbotlarni tekshirish. Env: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Norito tanalaridan foydalana oladigan mijozlar. [Norito](/uz/reference/norito.md) sahifasiga qarang |
| `torii.account_onboarding` | yo‘q | Tugunga hisoblar yaratish uchun to‘lash imkonini beradigan jadval |
| `torii.faucet` | yo‘q | Yangi hisoblarga sinov aktivlarini yuboradigan jadval |

## Jurnal yuritish {#logger}

### `logger.level` {#param-logger-level}

_Umumiy_ jurnal batafsilligi (aniqroq sozlash uchun [`logger.filter`](#param-logger-filter) ga qarang).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

Satr, mumkin bo‘lgan qiymatlar:

- `TRACE`: barcha hodisalar, jumladan quyi darajadagi amallar.
- `DEBUG`: nosozlik izlash darajasidagi, diagnostika uchun foydali xabarlar.
- `INFO`: umumiy ma’lumot xabarlari.
- `WARN`: ehtimoliy muammolarni bildiruvchi ogohlantirishlar.
- `ERROR`: odatdagi ishlashni buzadigan, lekin ishni davom ettirishga imkon beradigan xatolar.

O‘z holatingizga eng mos darajani tanlang. Turli jurnal darajalaridan foydalanish haqida qo‘shimcha ma’lumot uchun [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) sahifasiga qarang.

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

[`logger.level`](#param-logger-level) ga qo‘shimcha aniqroq jurnal filtrlari. Jurnal batafsilligini har bir _nishon_ uchun alohida sozlash imkonini beradi.

<param-table type=string env=LOG_FILTER>
<template #type>

Vergul bilan ajratilgan bir yoki bir nechta direktivadan iborat satr. Har bir direktivada mos keladigan span va hodisalarni yoqadigan (ya’ni _tanlab oladigan_) tegishli eng yuqori batafsillik _darajasi_ bo‘lishi mumkin. Iroha kamroq cheklovchi darajalarni (`trace` yoki `info` kabi) ko‘proq cheklovchi darajalarga (`error` yoki `warn` kabi) nisbatan batafsilroq deb hisoblaydi.

Umumiy olganda, direktiva sintaksisi bir nechta qismdan iborat:

```
target[span{field=value}]=level
```

Batafsil ma’lumot uchun [`tracing-subscriber` hujjatlariga](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html) qarang.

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

::: info [`logger.level`](#param-logger-level) bilan birga ishlatish

`logger.filter` [`logger.level`](#param-logger-level) bilan _birga_ ishlaydi va ularning hech biri boshqasini almashtirmaydi.

Masalan, `logger.level` `INFO`, `logger.filter` esa `iroha_core=debug` qilib belgilansa, natijaviy filtrlar to‘plami `info,iroha_core=debug` bo‘ladi (ya’ni barcha modullar uchun `info`, `iroha_core` uchun `debug`).

:::

### `logger.format` {#param-logger-format}

Jurnallar formati.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

Satr, mumkin bo‘lgan qiymatlar:

- `full`: standart formatlovchi. U sodir bo‘lgan har bir hodisa uchun odam o‘qiy oladigan, bir satrli jurnal yozuvini chiqaradi; hodisaning formatlangan ko‘rinishidan oldin joriy span konteksti ko‘rsatiladi.
- `compact`: standart formatlovchining qisqa satrlar uchun moslashtirilgan varianti. Joriy span konteksti maydonlari formatlangan hodisa maydonlariga qo‘shiladi, span nomlari ko‘rsatilmaydi; batafsillik darajasi bitta belgigacha qisqartiriladi.
- `pretty`: odam o‘qishi uchun moslashtirilgan, juda bezakli ko‘p satrli jurnallarni chiqaradi. U asosan mahalliy ishlab chiqish va nosozliklarni tuzatish yoki jurnallarni avtomatik tahlil qilish va ixcham saqlashdan ko‘ra o‘qish qulayligi va ko‘rinishi muhimroq bo‘lgan buyruqlar satri ilovalari uchun mo‘ljallangan.
- `json`: yangi satr bilan ajratilgan JSON jurnallarini chiqaradi. U tuzilmali jurnallar JSON ko‘rinishida tahlil va ko‘rish vositalari tomonidan o‘qiladigan tizimlar bilan ishlab chiqarish muhitida foydalanish uchun mo‘ljallangan. JSON chiqishi odam o‘qishi uchun moslashtirilmagan.

Batafsil ma’lumot va chiqish namunalari uchun [`tracing-subscriber` hujjatlariga](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html) qarang.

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

Terminal chiqishida ANSI ranglaridan foydalanish. `iroha3d` bu qiymatni har doim o‘zining [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) parametri bilan almashtiradi, shuning uchun o‘rniga shu parametrni belgilang.

## Kura {#kura}

_Kura_ — Iroha-ning doimiy saqlash mexanizmi (yapon tilida _ombor_).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

Xotirada ko‘pi bilan oxirgi N ta blok saqlanadi.

Eskiroq bloklar xotiradan chiqariladi va kerak bo‘lganda diskdan yuklanadi.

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

Kura omborini ishga tayyorlash rejimi. `strict` — odatdagi va standart rejim: tugun faollashishidan oldin u kanonik tarixni, tiklash artefaktlarini, yordamchi indekslarni va ombor hajmi hisobini tekshiradi.

`fast` — ishga tushishdagi to‘liq audit uzilishga olib kelishi mumkin bo‘lganda operatsion kuzatuvni tiklash uchun mo‘ljallangan, xizmatlari cheklangan favqulodda rejim. Buning uchun ombor avval `strict` rejimida tayyorlangan bo‘lishi va aynan beshta artefaktdan iborat joriy holat nusxasi avlodi mavjud bo‘lishi kerak: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` va `snapshot.merkle.json`. Domeni ajratilgan operator imzosi e’lon qilingan foydali yuk dayjestini va chegaralangan manifestni bog‘laydi; manifest foydali yuk uzunligini, zanjir va tarmoq identifikatorini, oxirgi balandlik va xeshni, SCCP siyosati xeshini hamda boshlang‘ich shajara mavjudligini bog‘laydi. Fast rejimi boshlang‘ich shajarani rad etadi va doimiy Kura omborida belgi, son va zanjir uchi chegarasi aynan mos kelishini talab qiladi. Birinchi reliz tugunlari aynan shu beshta artefaktni qabul qiladi va artefaktlar soni yoki fayl nomlari to‘plami boshqacha bo‘lgan har qanday holatni rad etadi.

Fast shu beshta nomni inventarizatsiya qiladi va foydali yuk hamda Merkle fayllarini metadata orqali bog‘laydi, lekin ularning mazmunini o‘qimaydi, xeshlamaydi, tahlil yoki dekod qilmaydi. U imzolangan manifestdan minimal World va SORA Nexus holatini yaratadi, Kura xeshining aniq prefiksini faqat o‘qish uchun xaritalaydi va surat World’i, blok xeshlari massivi, tranzaksiya tarixi, hosila indekslar hamda mustahkam tiklash jurnallarini ochmaydi. Merkle, kanoniklik va semantik surat auditlari, tarixiy blok/yakuniylik/SCCP moslashtirishlari, Sumeragi faol balandligini tiklash, birlashtirish va so‘rov jurnallari, yo‘lak manifesti/muvofiqlik manbalari, Kura asosidagi SoraFS arxivlari, rekursiv ombor hisobi va ixtiyoriy xizmat moslashtiruvchilari kechiktiriladi. Mahalliy tranzaksiya qabuli, takliflar, ovoz berish, kanonik yozishlar va yordamchi ishlab chiqaruvchilar o‘chirilgan qoladi. Kura o‘zi yozuvchi boshlanishi va mustahkam o‘zgartirishlarni rad etadi; konveyer va FASTPQ saqlash navbatlari ishni ushlab turish yoki kodlash o‘rniga darhol rad etadi. Kura o‘qish APIs interfeyslari ham ta’mirlash va mustahkamlik sinxronizatsiyasini o‘chiradi: vaqtinchalik yon yozuvlar doimiy holatga ko‘tarilmaydi, yetishmayotgan yo‘lak artefaktlari nashr etilmaydi va rivojlanish to‘siqlari fsync qilinmaydi. Sumeragi va tranzaksiya gossip ishga tushmaydi. Torii faqat sog‘lomlik, tiriklik, tayyorlik, tengdosh va sozlama amallarini beradi; API versiyasi, holat, metrikalar va barcha odatiy holat/tarix marshrutlari mavjud emas. Strict rejimida qayta ishga tushirilmaguncha tayyorlik mavjud bo‘lmaydi.

`fast` rejimidan faqat hodisa paytida foydalaning. Xizmat barqarorlashgach, tugunni to‘xtating, `strict` rejimini qaytaring va qayta ishga tushiring. Shunda tugun yana blok yarata boshlashidan oldin keyinga qoldirilgan har bir tekshiruv va indeksni qayta tuzish bajariladi. Fast rejimi keyinga qoldirilgan birlashtirish jurnalini talab qilmaydi hamda kanonik omborni yaratmaydi, tuzatmaydi, qisqartirmaydi va import qilmaydi; e’lon qilinmagan oxirgi qismlar va kutilayotgan yordamchi tiklash bosqichlari o‘qilmasdan yoki o‘zgartirilmasdan e’tiborsiz qoldiriladi, keyin Strict tiklash uchun saqlanadi. Import qilingan, faqat xeshlardan iborat holat nusxasi shajarasidan hamon foydalanib bo‘lmaydi. Joriy holat nusxasi yo‘q yoki yaroqsiz bo‘lsa, ishga tushirish darhol xato bilan tugaydi; Fast hech qachon zaxira variant sifatida bo‘sh global holatga yoki tarixni qayta ijro etib tuzishga o‘tmaydi.

<param-table default-value=strict>
<template #type>

Satr, mumkin bo‘lgan qiymatlar:

- `strict`: to‘liq tekshiruv va odatdagidek blok yaratish
- `fast`: chegaralangan favqulodda ishga tushirish; Strict rejimida qayta ishga tushirilguncha tugun blok yaratmaydi

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Bloklar saqlanadigan katalogni[^paths] ko‘rsatadi.

Shuningdek qarang: [`snapshot.store_dir`](#param-snapshot-store-dir).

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

### Diskdan foydalanish va yozuvlarning saqlanib qolishi {#kura-durability}

| Sozlama | Standart qiymat | Vazifasi |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Bloklarni saqlash uchun eng ko‘p disk joyi; `0` cheklov yo‘qligini bildiradi. Env: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` yozuvlarni diskka ma’lum oraliqda tushiradi; `always` har bir yozuvdan keyin tushiradi. Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` uchun oraliq. Env: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Yangi bloklarni konsolga chiqarishni yoqadigan bayroq.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Mantiqiy qiymat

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

## Navbat {#queue}

### `queue.capacity` {#param-queue-capacity}

Navbatda kutayotgan tranzaksiyalar sonining yuqori chegarasi.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

Bitta foydalanuvchining navbatda kutayotgan tranzaksiyalari sonining yuqori chegarasi.

Yuklamani cheklash uchun shu parametrdan foydalaning.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

Shu vaqtdan keyin ham navbatda turgan tranzaksiya tashlab yuboriladi.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Navbatning boshqa cheklovlari {#queue-other}

| Sozlama | Standart qiymat | Vazifasi |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Navbatdagi tranzaksiyalar uchun taxminiy xotira |
| `queue.expired_cull_interval_ms` | `1_000` | Muddati o‘tgan tranzaksiyalarni tekshirishlar orasidagi vaqt |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Blokni kutayotgan, tekshirilgan anonim Parlament byulletenlari. Ular `queue.capacity` dan foydalanmaydi |

## Sumeragi {#sumeragi}

Sumeragi — [konsensus](/uz/blockchain/consensus.md) mexanizmi. Konsensus rejimi, bloklar oralig‘i, qo‘mita va kvorum genezis hamda reyestrdan olinadi. Bu yerdagi sozlamalar faqat mahalliy tugunni boshqaradi.

### `sumeragi.role` {#param-sumeragi-role}

Tugun konsensusda nima qilishi.

<param-table default-value=validator>
<template #type>

Satr, mumkin bo‘lgan qiymatlar:

- `validator`: bloklarni tuzish va ovoz berishda qatnashadi
- `observer`: bloklarni qabul qiladi va ovoz bermaydi

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Kalitlar xavfsizligi {#sumeragi-key-safety}

Validator bitta bosqich uchun hech qachon ikki xil ovozni imzolamasligi shart. Quyidagi fayllar qayta ishga tushirishdan keyin buning oldini oladi. Ularni zaxira nusxadan tiklamang.

| Sozlama | Standart qiymat | Vazifasi |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir` yonida, `<name>-sumeragi-records` nomi bilan | Har bir konsensus kaliti nimani imzolagani haqidagi yozuv. `kura.store_dir` tashqarisida bo‘lishi shart |
| `sumeragi.installation_log` | `kura.store_dir` yonida, `<name>-sumeragi-installation.log` nomi bilan | Shu tugunga o‘rnatilgan kalitlar yozuvi. `records_dir` tashqarisida bo‘lishi shart |
| `sumeragi.retired_keys` | bo‘sh | Almashtirishdan keyingi eski konsensus kalitlari. Ularni ro‘yxatda doimiy saqlang |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Qabul qilinadigan konsensus kaliti algoritmlari |
| `sumeragi.keys.activation_lead_blocks` | `1` | Yangi kalitni e’lon qilish va undan foydalanish orasidagi eng kam bloklar soni |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Eski va yangi kalit bir vaqtda yaroqli bo‘ladigan bloklar soni |

### Vaqt qiymatlarini o‘zgartirish {#sumeragi-timing}

Tugun bu qiymatlarni qo‘mita hajmiga qarab tanlaydi. Ulardan birini faqat muammoni o‘lchab aniqlagandan keyin belgilang. Tugun ishga tushganda to‘liq to‘plamni tekshiradi.

| Sozlama | 9 tagacha a’zo | 10 va undan ko‘p a’zo | Vazifasi |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Ko‘rinish uchun birinchi vaqt cheklovi |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Ko‘rinish uchun eng uzun vaqt cheklovi |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Tugun o‘z ovozlarini qayta yuborishidan oldingi vaqt |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Bo‘sh turgan paytda holat xabarlari orasidagi vaqt |
| `sumeragi.build_timeout_ms` | `200` | `200` | Yetakchiga blok tuzish uchun beriladigan vaqt |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Yetishmayotgan blok tanasi qayta so‘ralishidan oldingi vaqt |
| `sumeragi.sync_batch` | `64` | `64` | Bitta sinxronlash so‘rovidagi yozuvlar |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Sinxronlash so‘rovi takrorlanishidan oldingi vaqt |
| `sumeragi.max_observers` | `64` | `64` | Tugun hisobini yuritadigan kuzatuvchilar |

## SORA Nexus {#nexus}

`[nexus]` tarmoqning yo‘laklari va ma’lumotlar makonlarini tavsiflaydi. Bu bo‘limning katta qismini imzolangan genezis qat’iy belgilaydi, shuning uchun qiymatlari boshqacha bo‘lgan tugunlar ishga tushmaydi. Uni faqat barcha tugunlar uchun umumiy fayl orqali o‘zgartiring. [Yo‘laklar va ma’lumotlar makonlari](/uz/blockchain/lanes-and-dataspaces.md) sahifasiga qarang.

| Sozlama | Standart qiymat | Vazifasi |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, bo‘sh | Tarmoq boshlanishidagi yo‘laklar |
| `nexus.dataspace_catalog` | bo‘sh | `universal` dan boshqa ma’lumotlar makonlari |
| `nexus.routing_policy` | o‘rnatilgan | Tranzaksiyani yo‘lakka yo‘naltiradigan qoidalar |
| `nexus.autoscale.enabled` | `false` | Yuklama o‘zgarganda yo‘laklarni qo‘shadi va olib tashlaydi |
| `nexus.registry.manifest_directory` | yo‘q | Yo‘lak manifesti fayllari katalogi |
| `nexus.compliance.enabled` | `false` | Yo‘lak tranzaksiyalarini siyosat bo‘yicha tekshiradi |
| `nexus.storage.local_budget_bytes` | yo‘q | Bloklar, holat nusxalari va SoraFS ma’lumotlari uchun umumiy disk joyi |

## SORA Nexus atomik maxfiy hisob-kitobi {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` bitta tugunning [maxfiy hisob-kitob](/uz/get-started/atomic-private-settlement.md) uchun ishlatadigan ombori va so‘rovlarini cheklaydi. Bu sozlamalar funksiyani yoqmaydi va zanjir nimani qabul qilishini o‘zgartirmaydi. Buni zanjirdagi siyosat hal qiladi.

| Sozlama | Standart qiymat | Vazifasi |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Shu tugunda saqlanadigan shifrlangan hisob-kitob yozuvlari |
| `sidecar_max_total_bytes` | 3 GiB | Shu yozuvlarning umumiy hajmi |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Validatorlar sertifikatlashidan oldin bitta homiy saqlay oladigan yozuvlar |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Validatorlar sertifikatlashidan oldin bitta homiy saqlay oladigan yozuvlar hajmi |
| `max_inflight_requests` | `32` | Bir vaqtda bajariladigan bir turdagi so‘rovlar |
| `max_inflight_requests_per_account` | `8` | Bitta hisobning bir vaqtda bajariladigan so‘rovlari |

## Holat nusxasi {#snapshot}

Bu modul [global holat ko‘rinishining](/uz/blockchain/world#world-state-view-wsv) nusxalarini o‘qish va yozish uchun javob beradi.

Holat nusxalari global holat ko‘rinishining serializatsiya qilingan nazorat nuqtasini saqlaydi, shuning uchun tugun Kura omboridagi har bir blokni qayta ijro etmasdan qayta ishga tusha oladi. Kura bloklarning doimiy tarixi va qayta ijro etish uchun asosiy manba bo‘lib qoladi; holat nusxalari esa jarayonni tezlashtiradi. Ishga tushganda Iroha holat nusxasini yuklash yoki zaxira variant sifatida qayta ijro etishga o‘tishni hal qilishdan oldin uning metama’lumotlarini sozlangan zanjir va saqlangan bloklar bilan solishtiradi.

::: tip Holat nusxalarini tozalash

Holat nusxalari tizimida biror narsa noto‘g‘ri ishlayotgan bo‘lsa va holat nusxalarini noldan boshlamoqchi bo‘lsangiz, [`snapshot.store_dir`](#param-snapshot-store-dir) ko‘rsatgan katalogni o‘chirishingiz mumkin.

:::

### `snapshot.mode` {#param-snapshot-mode}

Holat nusxalari tizimi ishlaydigan rejim.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

Satr, mumkin bo‘lgan qiymatlar:

- `read_write`: Iroha holat nusxalarini [`snapshot.create_every_ms`](#param-snapshot-create-every-ms) belgilagan davr bilan yaratadi. Ishga tushganda Iroha mavjud holat nusxasini (agar bo‘lsa) o‘qiydi va u bloklar omboriga nisbatan eskirmaganini tekshiradi.
- `readonly`: `read_write` ga o‘xshaydi, lekin Iroha hech qanday holat nusxasi yaratmaydi.
- `disabled`: Iroha yangi holat nusxalarini ham yaratmaydi, ishga tushganda mavjudini ham o‘qimaydi.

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

Holat nusxalarini yaratish davri.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Holat nusxalari saqlanadigan katalog. `kura.store_dir` ni o‘zgartirib, bu sozlamani ko‘rsatmasangiz, tugun uning ichidagi `snapshot` katalogidan foydalanadi.

Shuningdek qarang: [`kura.store_dir`](#param-kura-store-dir)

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

### Imzolash va hajm {#snapshot-signing}

| Sozlama | Standart qiymat | Vazifasi |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | tugun kaliti | Yangi holat nusxalarini imzolaydigan kalit |
| `snapshot.verification_public_key` | tugun kaliti | Tugun holat nusxasini yuklashidan oldin uni tekshiradigan kalit |
| `snapshot.max_payload_bytes` | 1 GiB | Tugun yuklaydigan eng katta holat nusxasi |

## Telemetriya {#telemetry}

`telemetry_profile` tugun qaysi o‘lchovlarni bajarishini va ularni qaysi marshrutlar taqdim etishini boshqaradi. `[telemetry]` bo‘limi alohida va ixtiyoriy. U tugun diagnostikasini tashqi telemetriya yig‘uvchisiga yuboradi.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

Satr, mumkin bo‘lgan qiymatlar:

- `disabled`: telemetriya yo‘q
- `operator`: metrikalar va holat marshrutlari
- `extended`: `operator` va qo‘shimcha ravishda sekinroq, batafsilroq o‘lchovlar
- `developer`: `operator` va qo‘shimcha ravishda dasturchilar uchun chiqishlar
- `full`: yig‘ma qo‘llab-quvvatlaydigan hamma narsa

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

Telemetriya yig‘uvchisining WebSocket URL manzili. U `ws://` yoki `wss://` bilan boshlanishi shart.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

Qayta ulanishdan oldin kutiladigan eng qisqa vaqt.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

Qayta ulanishlar orasidagi kechikishni oshirish uchun ishlatiladigan 2 darajasining eng katta ko‘rsatkichi.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

dev-telemetry ma’lumotlari yoziladigan fayl yo‘li

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Ogohlantirishlar va yaxlitlik {#telemetry-other}

| Sozlama | Standart qiymat | Vazifasi |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | yo‘q | Ogohlantirishlarni Telegram chatiga yuboradi. Ikkalasini ham belgilang |
| `telemetry.telegram_min_level` | yo‘q | Ogohlantirishga sabab bo‘ladigan eng past daraja, masalan, `WARN` |
| `telemetry_integrity.enabled` | `true` | Eksport qilingan yozuvlarni xeshlar bilan bog‘laydi, shunda yetishmayotgan yozuv ko‘rinadi |
| `telemetry_integrity.state_dir` | yo‘q | Qayta ishga tushirishdan keyin xeshlar zanjirini saqlab qoladigan katalog |

## Saqlash va bajarish {#storage-and-execution}

| Sozlama | Standart qiymat | Vazifasi |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Tez-tez ishlatilmaydigan holatni diskka ko‘chiradi |
| `tiered_state.cold_store_root` | yo‘q | Shu holat uchun katalog |
| `pipeline.workers` | `0` | Tranzaksiyalarni tayyorlaydigan ijro oqimlari; `0` bo‘lsa, tugun o‘zi tanlaydi |
| `pipeline.parallel_apply` | `true` | Ziddiyatsiz tranzaksiyalarni parallel qo‘llaydi |
| `concurrency.scheduler_max_threads` | `0` | Rejalashtiruvchining eng ko‘p ijro oqimlari; `0` barcha protsessorlardan foydalanadi. Env: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Mavjud bo‘lganda apparat tezlatishidan foydalanadi. Usiz ham natijalar bir xil |
| `accel.max_gpus` | yo‘q | Tugun ko‘pi bilan nechta GPU ishlatishi; `0` bo‘lsa, birortasi ham ishlatilmaydi |
| `norito.max_archive_len` | 1 GiB | Tugun o‘qiydigan eng katta Norito arxivi. Env: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | SM algoritmlari uchun protsessor buyruqlari: `auto`, `force-enable` yoki `force-disable`. Env: `CRYPTO_SM_INTRINSICS` |

Hisoblar imzolash uchun ishlata oladigan algoritmlar `[crypto]` dan emas, genezisdan olinadi.

## Tarmoq vaqti {#nts}

`[nts]` tugunlarning soatlarini solishtiradi. U konsensusni yoki blok vaqt belgilarini o‘zgartirmaydi.

| Sozlama | Standart qiymat | Vazifasi |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Soat o‘lchovlari orasidagi vaqt |
| `nts.max_offset_ms` | `1_000` | Tugun muammo haqida xabar beradigan soat farqi. Env: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` muammoni jurnalga yozadi; `reject` bundan tashqari tarmoq vaqtiga bog‘liq tranzaksiyalarni rad etadi. Env: `NTS_ENFORCEMENT_MODE` |

## Xizmat bo‘limlari {#services}

Bu bo‘limlarning har biri bitta ixtiyoriy xizmatni sozlaydi. Xizmatga kerakli sozlamalar uchun havolaga o‘ting.

| Bo‘lim | Standart qiymat | Vazifasi | Batafsil |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | O‘chirilgan | Fayllarni saqlash, doimiy saqlashga biriktirish va shlyuz | [SoraFS](/uz/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Yoqish-o‘chirish sozlamasi yo‘q; reyestrga ergashadi | Joylashtirilgan ilovalar va Inrou virtual mashinalari | [Soracloud](/uz/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Yoqilgan | Norito oqim uzatishi uchun kalitlar va seans fayllari | [Norito Streaming](/uz/reference/norito.md#norito-streaming) |
| `[gov]` | Genezisda qat’iy belgilanadi | Ovoz berish aktivlari, garovlar, qo‘mita hajmlari va ovoz berish davrlari | [Boshqaruv](/uz/blockchain/governance.md) |
| `[oracle]` | Genezisda qat’iy belgilanadi | Orakul mukofotlari, jarimalari va tasdiqlar soni | [Konfiguratsiya manba kodi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | `confidential.enabled` belgilaydi | Maxfiy aktivlar va isbotlarni tekshirish | [Anonim tranzaksiyalar](/uz/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | So‘nggi nuqtalarsiz o‘chirilgan | Xavfni baholaydigan tashqi xizmatlar | [Firibgarlik monitoringi](/uz/guide/security/fraud-monitoring.md) |
| `[sccp]` | Yoqilgan | Zanjirlararo mijozlarni yangilab turuvchi xizmat | [Konfiguratsiya manba kodi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` o‘chirilgan | Hisoblash chaqiruvlari va kontent marshrutlari | [Konfiguratsiya manba kodi](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
