---
translation_locale: az
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Konfiqurasiya parametrləri {#configuration-parameters}

Bu səhifədə `iroha3d` qovşağının ayarları sadalanır. Qovşaqların əksəriyyəti yalnız öz ünvanlarını və açarlarını təyin edir, çünki bütün digər ayarların standart dəyəri var. Faylların necə yazıldığını və birləşdirildiyini öyrənmək üçün əvvəlcə [Iroha-nın konfiqurasiyası](./index.md) səhifəsini oxuyun.

- `torii.address` kimi ad `[torii]` cədvəlindəki `address` açarını bildirir.
- **Mühit dəyişəni** qeydi mühit dəyişəninin adını göstərir. `--config` ilə işə saldığınız qovşaq onu nəzərə almır.
- Qovşaq naməlum açar olan faylı rədd edir.
- Bu ayarlar bir qovşaq üçün lokaldır. Blok ritmi kimi bütün validatorların paylaşmalı olduğu qaydalar [genezis blokundan](/az/reference/genesis.md) gəlir.

Bəzi xidmət bölmələrində bu səhifədə göstəriləndən daha çox açar var. Onların hamısı [konfiqurasiyanın mənbə kodunda](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) müəyyən edilir.

[[toc]]

## Kök səviyyə {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Zəncirin adı. Şəbəkənin bütün qovşaqları eyni dəyərdən istifadə edir və bu dəyər imzalanmış genezis blokuna uyğun olmalıdır.

`chain` sahəsinə operatorun seçdiyi `ChainId` dəyərini yazın. Böyük və kiçik hərfləri fərqləndirməklə 1–128 ASCII simvolundan istifadə edin. İlk və son simvol hərf və ya rəqəm olmalıdır. Aralarında `.`, `_`, `:`, `-` simvollarına da icazə verilir.

Tranzaksiyalarda bu dəyər olmur. Onlarda genezis blokunun heşi olan [şəbəkə ID-si](#param-genesis-expected-hash) var, buna görə bir şəbəkə üçün imzalanmış tranzaksiya başqasında etibarlı sayılmır.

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

Qovşağın açıq açarı. O, ML-DSA-65 və ya BLS-normal açarı olmalıdır və şəbəkənin bütün validatorları eyni alqoritmdən istifadə edir.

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

Qovşağın şəxsi açarı. O, `public_key` dəyərinə uyğun olmalıdır.

`private_key` və [`private_key_file`](#param-private-key-file) ayarlarından yalnız birini təyin edin. Açar faylı məxfi açarı konfiqurasiyadan kənarda saxlayır.

<param-table env="PRIVATE_KEY">
<template #type>

Sətir, şəxsi açarın multihash dəyəri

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

Yalnız qovşağın şəxsi açarını ehtiva edən fayl. Onu yalnız qovşaq prosesinin sahibi oxuya bilməlidir.

[`data_dir`](#param-data-dir) təyin edildikdə və heç bir açar konfiqurasiya edilmədikdə qovşaq `<data_dir>/secrets/validator.key` faylından istifadə edir.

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

Qovşağın qovluğu. Faylda təyin edilməyən vəziyyət yolları `<data_dir>/state/`, açar faylları isə `<data_dir>/secrets/` altında yerləşdirilir. Nisbi yol onu təyin edən faylın qovluğundan başlayır.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

[Hesab ünvanlarının](/az/reference/i105.md) prefiksini seçən ədəd. Minamoto üçün `753`, Taira üçün `369`, öz şəbəkəniz üçün isə başqa dəyər istifadə edin. Şəbəkənin bütün qovşaqları və müştəriləri eyni dəyərdən istifadə etməlidir.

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

Əvvəlcədən müəyyən edilmiş etibarlı qovşaqların siyahısı.

Onların hamısı bu qovşaqla eyni konsensus alqoritmindən istifadə etməlidir: ML-DSA-65 və ya BLS-normal. Validatorların hər biri üçün uyğun [`trusted_peers_pop`](#param-trusted-peers-pop) yazısını də təqdim edin.

<param-table env="TRUSTED_PEERS">
<template #type>

Qovşaq sətirləri massivi. P2P ünvanı məlum olduqda `PUBLIC_KEY@ADDRESS` istifadə edin; yalnız `PUBLIC_KEY` də qəbul edilir və qovşağın ünvanını qovşaqlararası mesaj yayılmasından tapmağa imkan verir.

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

Etibarlı qovşaqlar arasındakı validatorlar üçün sahiblik sübutu yazıları. Sübut validatorun öz açıq açarına uyğun şəxsi açara sahib olduğunu göstərir. Yazısı olmayan etibarlı qovşaq müşahidəçidir: zənciri izləyir, lakin səs vermir.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` və `pop_hex` sahələri olan obyektlər massivi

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

### Digər kök ayarları {#root-other}

| Ayar | Standart dəyər | Təyinatı |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | qovşaq açarından törədilir | SoraNet nəqliyyat əlaqəsinin razılaşdırılmasında qovşağı müəyyən edən Ed25519 açarı |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | qovşaq açarından törədilir | Həmin açar cütünün şəxsi hissəsi; ən çoxu birini təyin edin |
| `telemetry_profile` | `operator` | Bax: [Telemetriya](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | Standart girişi bağlandıqda qovşağı dayandırır. Yalnız qovşağa nəzarət edən proqram üçündür |

## Genezis {#genesis}

İlk və təkrar işə salınma dəqiq bir genezis etibar kökü mənbəyi tələb edir: `genesis.expected_hash` və ya `genesis.expected_hash_file`. Yaradılmış qovşaq konfiqurasiyaları ikinci variantdan istifadə edərək imzalanmış blokun yanındakı `genesis.expected_hash` faylını göstərir. Yaradılmış profili köçürərkən bu bağlanmanı qoruyun.

### `genesis.file` {#param-genesis-file}

`kagami genesis sign` əmrinin yaratdığı imzalanmış genezis blokunun məzmunu olan faylın yolu. Yaradılmış profillər onu adətən Norito `.nrt` faylı kimi yazır.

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

Genezis açar cütünün açıq açarı.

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

İmzalanmış genezis blokunun heşi olan şəbəkə ID-sini saxlayan fayl. Kagami onu genezisi imzalayarkən yazır. Genezis blokunun və ya saxlanılan zəncirin heşi fərqli olduqda qovşaq işə düşməkdən imtina edir.

Hər işəsalmada qovşağa bu ayar və ya [`genesis.expected_hash`](#param-genesis-expected-hash) lazımdır.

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

Başqa fayla istinad etməməli olan fayl üçün şəbəkə ID-sinin özü. Kagami-nin yazdığı tam dəyəri `hash:` prefiksi və yoxlama cəmi ilə birlikdə kopyalayın.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

İmzalanmamış genezis manifestinin istəyə bağlı yolu. Qovşaq onu işə salınarkən imzalanmış genezis bloku ilə müqayisə edir.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Şəbəkə {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Konsensus (sumeragi) və blok sinxronlaşdırması (block_sync) üçün p2p əlaqəsinin ünvanı.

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

Qovşaqlararası ünvan (digər qovşaqların gördüyü xarici ünvan).

Qoşulmuş qovşaqlara yayılır ki, onlar da onu digər qovşaqlara ötürə bilsin.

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

Bir blok sinxronizasiyası mesajını alan qovşaqların ən böyük sayı.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

Blok sinxronizasiyası mesajları arasındakı vaxt intervalı. Ən qısa interval 100 millisaniyədir, ən uzun intervalı isə `network.block_gossip_max_period_ms` təyin edir (standart olaraq 30 saniyə).

Daha tez-tez yayılma sinxronlaşdırma vaxtını qısaldır, lakin şəbəkəni həddən artıq yükləyə bilər.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Qovşaqlararası yayım (gossip) mesajındakı topluda tranzaksiyaların ən böyük sayı; 512-dən çox ola bilməz.

Daha kiçik ölçü sinxronlaşdırmanı uzadır, lakin paket itkisi yüksək olduqda faydalıdır.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Gözləyən tranzaksiyaların qovşaqlara yenidən göndərilmə dövrü. Yeni tranzaksiya dərhal ötürülür və bu dövrü gözləmir.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Qovşaq fəaliyyətsiz olduqda onunla bağlantının kəsilməsinə qədər keçən müddət.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Bağlantı limitləri və giriş {#network-limits}

| Ayar | Standart dəyər | Təyinatı |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | limit yoxdur | Eyni vaxtda qovşaqlardan daxil olan bağlantılar |
| `network.max_total_connections` | daxili limit | Eyni vaxtda bütün qovşaq bağlantıları |
| `network.preauth_timeout_ms` | `30_000` | Yeni bağlantının öz kimliyini sübut etməsi üçün vaxt |
| `network.preauth_max_connections_per_ip` | `8` | Bir IP ünvanından olan və kimliyini sübut etməmiş bağlantılar |
| `network.dial_timeout_ms` | `5_000` | Bir çıxan bağlantı cəhdi üçün vaxt limiti |
| `network.allowlist_only` | `false` | Yalnız açarı `network.allow_keys` siyahısında olan qovşaqları qəbul edir |
| `network.allow_keys`, `network.deny_keys` | boş | Qəbul və ya rədd ediləcək qovşaqların açıq açarları |
| `network.allow_cidrs`, `network.deny_cidrs` | boş | Qəbul və ya rədd ediləcək IP ünvan aralıqları |
| `network.max_frame_bytes` | təxminən 32 MiB | Ən böyük şifrələnmiş mesaj. Mühit dəyişəni: `P2P_MAX_FRAME_BYTES` |

### Nəqliyyat və retranslyatorlar {#network-transport}

| Ayar | Standart dəyər | Təyinatı |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` olaraq saxlayın. Qovşaqlar TCP üzərindən TLS ilə qoşulur və `true` olduqda qovşaq işə düşmür. Mühit dəyişəni: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Kiçik TCP paketlərini gecikmədən göndərir. Mühit dəyişəni: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | yoxdur | Çıxan qovşaq bağlantıları üçün proksi |
| `network.relay_mode` | `disabled` | Bir-birinə qoşula bilməyən qovşaqlar üçün ötürmə: `disabled`, `hub`, `spoke` və ya `assist` |
| `network.relay_hub_addresses` | boş | `spoke` və ya `assist` qovşağının qoşulduğu ötürmə mərkəzləri |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN xidməti. Bax: [SoraNet](/az/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii serverinin dinləməli olduğu və müştərilərin sorğularını göndərdiyi ünvan.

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

[Torii son nöqtələrinin](/az/reference/torii-endpoints.md) qəbul etdiyi xam sorğu gövdəsindəki baytların ən böyük sayı.

Bu limit DOS hücumlarının qarşısını almaq üçün istifadə olunur.

<param-table>
<template #type>

Ədəd (bayt)

</template>
<template #default-value>

`64_000_000` (64 milyon bayt)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

Müraciət edilməyən sorğunun yaddaşda qala biləcəyi müddət.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

Canlı sorğuların sayının yuxarı həddi.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

Bir istifadəçinin canlı sorğularının sayının yuxarı həddi.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### Sorğu limitləri {#torii-limits}

“Çox yüksək” kimi qeyd olunan tezlik limitləri adi istifadəni yavaşıtmır. Hamıya açıq qovşaq üçün daha aşağı dəyərlər təyin edin.

| Ayar | Standart dəyər | Təyinatı |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Eyni vaxtda TCP bağlantıları |
| `torii.transport.http.max_connections_per_ip` | `64` | Bir IP ünvanından TCP bağlantıları |
| `torii.transport.http.max_streams_per_client` | `32` | Bir müştəri üçün hadisə axınları və WebSocket sessiyaları |
| `torii.transport.trusted_proxy_cidrs` | boş | `X-Forwarded-For` başlığı müştəri ünvanını göstərən əks proksilər |
| `torii.preauth_rate_per_ip_per_sec` | çox yüksək | Bir IP ünvanından saniyədə sorğular |
| `torii.query_rate_per_authority_per_sec` | çox yüksək | Bir hesabdan saniyədə reyestr sorğuları |
| `torii.tx_rate_per_authority_per_sec` | çox yüksək | Bir hesabdan saniyədə tranzaksiyalar |
| `torii.query_max_inflight` | `256` | Eyni vaxtda icra olunan sorğular |
| `torii.query_heavy_max_inflight` | `64` | Eyni vaxtda icra olunan ağır sorğular |
| `torii.app_api_default_list_limit` | `100` | Müştəri limit təyin etmədikdə siyahı cavabındakı sətirlər |
| `torii.app_api_max_list_limit` | `500` | Müştərinin tələb edə biləcəyi ən çox sətir |
| `torii.events_buffer_capacity` | `10_000` | Yavaş axın müştəriləri üçün saxlanılan hadisələr |
| `torii.ws_message_timeout_ms` | `10_000` | Bir WebSocket mesajı üçün vaxt limiti |

### Autentifikasiya {#torii-auth}

Sorğu başlıqları üçün [Autentifikasiyaya qısa baxış](/az/reference/torii-endpoints.md#authentication-at-a-glance) bölməsinə baxın.

| Ayar | Standart dəyər | Təyinatı |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | İmzalanmış operator sorğularını qəbul edir |
| `torii.operator_signatures.allow_node_key` | `true` | Qovşaq açarı ilə imzalanmış sorğuları qəbul edir |
| `torii.operator_signatures.allowed_public_keys` | boş | Digər operatorların açıq açarları |
| `torii.operator_auth.enabled` | `false` | Əlavə olaraq passkey (WebAuthn) ilə başlayan operator sessiyasını tələb edir. Sessiya sorğunun imzasını əvəz etmir |
| `torii.operator_auth.tokens` | boş | İlk passkey açarını qeydiyyatdan keçirə bilən tokenlər |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | yoxdur | Passkey açarları üçün domen və veb ünvanları |
| `torii.app_auth_max_clock_skew_secs` | `60` | Hesabla imzalanmış sorğular üçün icazə verilən saat fərqi |
| `torii.app_auth_nonce_ttl_secs` | `300` | Qovşağın sorğunun nonce dəyərini nə qədər yadda saxladığı. Saat fərqinin iki mislindən çox olmalıdır |
| `torii.require_api_token` | `false` | Tətbiq marşrutları üçün API tokeni tələb edir |
| `torii.api_tokens` | yoxdur | Qəbul edilən API tokenləri |

### Xidmətlər {#torii-services}

| Ayar | Standart dəyər | Təyinatı |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Torii-nin saxladığı fayllar, məsələn, qoşmalar və webhook növbələri |
| `torii.transport.https.address` | yoxdur | Əlavə HTTPS dinləyicisi. Eyni cədvəldə `certificate_chain` və `private_key` dəyərlərini də təyin edin |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, boş | Torii-ni çağıra bilən, digər domenlərdəki veb səhifələr |
| `torii.mcp.enabled` | `true` | AI agentləri üçün `/v1/mcp` marşrutu |
| `torii.mcp.profile` | `read_only` | Agentlərin istifadə edə biləcəyi alətlər: `read_only`, `writer` və ya `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect pulqabı sessiyaları. Mühit dəyişəni: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Webhook marşrutları. Mühit dəyişəni: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Mobil push bildirişləri |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 ödəniş mesajları. Mühit dəyişəni: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Qoşmalar üçün arxa fonda sübut yoxlamaları. Mühit dəyişəni: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Norito gövdələrindən istifadə edə bilən müştərilər. Bax: [Norito](/az/reference/norito.md) |
| `torii.account_onboarding` | yoxdur | Qovşağa hesabların yaradılması üçün ödəniş etməyə imkan verən cədvəl |
| `torii.faucet` | yoxdur | Yeni hesablara sınaq aktivləri göndərən cədvəl |

## Loqlama {#logger}

### `logger.level` {#param-logger-level}

_Ümumi_ loq təfərrüatlılığı (daha dəqiq konfiqurasiya üçün [`logger.filter`](#param-logger-filter) parametrinə baxın).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

Sətir; mümkün dəyərlər:

- `TRACE`: Aşağı səviyyəli əməliyyatlar da daxil olmaqla bütün hadisələr.
- `DEBUG`: Diaqnostika üçün faydalı olan sazlama səviyyəli mesajlar.
- `INFO`: Ümumi məlumat mesajları.
- `WARN`: Mümkün problemləri göstərən xəbərdarlıqlar.
- `ERROR`: Normal işi pozan, lakin işin davam etməsinə imkan verən xətalar.

İstifadə halınıza ən uyğun səviyyəni seçin. Müxtəlif loq səviyyələrindən istifadə haqqında əlavə təfərrüatlar üçün [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) səhifəsinə baxın.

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

[`logger.level`](#param-logger-level) parametrinə əlavə olaraq daha dəqiq loq filtrləri. Loq təfərrüatlılığını hər _hədəf_ üzrə ayrıca təyin etməyə imkan verir.

<param-table type=string env=LOG_FILTER>
<template #type>

Sətir; vergüllə ayrılmış bir və ya bir neçə direktivdən ibarətdir. Hər direktivin uyğun gələn izləmə intervallarını və hadisələri aktivləşdirən (yəni _seçən_) maksimum təfərrüatlılıq _səviyyəsi_ ola bilər. Iroha daha az seçici səviyyələri (`trace` və ya `info` kimi) daha seçici səviyyələrdən (`error` və ya `warn` kimi) daha təfərrüatlı sayır.

Ümumi şəkildə direktivlərin sintaksisi bir neçə hissədən ibarətdir:

```
target[span{field=value}]=level
```

Əlavə təfərrüatlar üçün [`tracing-subscriber` sənədlərinə](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html) baxın.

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

::: info [`logger.level`](#param-logger-level) ilə birgə istifadə

`logger.filter` [`logger.level`](#param-logger-level) ilə _birlikdə_ işləyir və heç biri digərini əvəz etmir.

Məsələn, `logger.level` dəyəri `INFO`, `logger.filter` dəyəri isə `iroha_core=debug` olarsa, yaranan filtr dəsti `info,iroha_core=debug` olur (yəni bütün modullar üçün `info`, `iroha_core` üçün `debug`).

:::

### `logger.format` {#param-logger-format}

Loqların formatı.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

Sətir; mümkün dəyərlər:

- `full`: Standart formatlayıcı. Baş verən hər hadisə üçün oxunaqlı, təksətirli loq çıxarır; cari izləmə intervalının konteksti hadisənin formatlanmış təsvirindən əvvəl göstərilir.
- `compact`: Standart formatlayıcının qısa sətirlər üçün optimallaşdırılmış variantı. Cari izləmə intervalı kontekstinin sahələri formatlanmış hadisənin sahələrinə əlavə olunur və intervalların adları göstərilmir; təfərrüatlılıq səviyyəsi bir simvola qısaldılır.
- `pretty`: İnsanın oxuması üçün optimallaşdırılmış, həddən artıq səliqəli çoxsətirli loqlar çıxarır. Əsasən lokal inkişaf və sazlama üçün, yaxud loqların avtomatik təhlilinin və yığcam saxlanmasının oxunaqlılıqdan və vizual görünüşdən daha az vacib olduğu əmr sətri tətbiqləri üçün nəzərdə tutulub.
- `json`: Hər sətirdə bir JSON obyekti olan loqlar çıxarır. Strukturlaşdırılmış loqların təhlil və baxış alətləri tərəfindən JSON kimi istifadə edildiyi sistemlərdə real istismar üçün nəzərdə tutulub. JSON çıxışı insanın oxuması üçün optimallaşdırılmayıb.

Əlavə təfərrüatlar və çıxış nümunələri üçün [`tracing-subscriber` sənədlərinə](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html) baxın.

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

Terminal çıxışında ANSI rənglərindən istifadə edir. `iroha3d` bu dəyəri həmişə öz [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) seçimi ilə əvəz edir, ona görə bunun yerinə həmin seçimi təyin edin.

## Kura {#kura}

_Kura_ Iroha-nın daimi yaddaş mühərrikidir (yapon dilində _anbar_ deməkdir).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

Yaddaşda ən çoxu son N blok saxlanılır.

Daha köhnə bloklar yaddaşdan çıxarılır və lazım olduqda diskdən yüklənir.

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

Kura-nın hazırlıq rejimi. `strict` adi və standart rejimdir: qovşaq aktivləşməzdən əvvəl kanonik tarixçəni, bərpa artefaktlarını, köməkçi indeksləri və yaddaş uçotunu yoxlayır.

`fast` işəsalma zamanı tam yoxlama xidmətin dayanması riskini yaratdıqda istismar üçün müşahidə imkanını bərpa edən, xidməti məhdudlaşdırılmış fövqəladə rejimdir. O, əvvəllər `strict` ilə hazırlanmış yaddaş və dəqiq beş artefaktı olan cari anlıq görüntü nəsli tələb edir: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` və `snapshot.merkle.json`. Domen üzrə ayrılmış operator imzası elan edilmiş məzmun daycestini və ölçüsü məhdud manifesti bağlayır; manifest isə məzmunun uzunluğunu, zəncir/şəbəkə kimliyini, son hündürlüyü/heşi, SCCP siyasətinin heşini və ilkin qurma mənşəyinin olub-olmadığını bağlayır. Fast ilkin qurma mənşəyini rədd edir və davamlı Kura yaddaşından eyni dəqiq marker/say/son blok sərhədini tələb edir. İlk buraxılışın qovşaqları dəqiq bu beş artefaktı qəbul edir və artefaktların başqa sayını və ya başqa fayl adları dəstini rədd edir.

Fast həmin beş adı siyahıya alır və yük ilə Merkle fayllarını metaməlumat vasitəsilə bağlayır, lakin onların məzmununu oxumur, həşləmir, təhlil və ya dekodlaşdırmır. İmzalanmış manifestdən minimal World və SORA Nexus vəziyyəti qurur, dəqiq Kura həş prefiksini yalnız oxuma rejimində xəritələyir və anlıq görüntünün World hissəsini, blok həşləri massivini, əməliyyat tarixçəsini, törəmə indeksləri və davamlı bərpa jurnallarını açmır. Merkle, kanonik və semantik anlıq görüntü auditləri, tarixi blok/yekunluq/SCCP uzlaşdırması, Sumeragi aktiv hündürlük bərpası, birləşmə və sorğu jurnalları, zolaq manifesti və uyğunluq mənbələri, Kura əsaslı SoraFS arxivləri, rekursiv saxlama uçotu və məcburi olmayan xidmət uzlaşdırıcıları təxirə salınmış qalır. Yerli əməliyyat qəbulu, təkliflər, səsvermə, kanonik yazmalar və köməkçi istehsalçılar qeyri-aktiv qalır. Kura özü yazan prosesin başlamasını və davamlı dəyişiklikləri rədd edir; emal konveyeri və FASTPQ davamlı saxlama növbələri işi saxlamaq və ya kodlamaq əvəzinə dərhal rədd edir. Kura oxuma APIs interfeysləri də təmir və davamlı sinxronizasiya davranışını söndürür: müvəqqəti köməkçi fayllar əsas fayla çevrilmir, çatışmayan zolaq artefaktları yayımlanmır və irəliləyiş baryerlərində fsync icra olunmur. Sumeragi və əməliyyat yayımı başladılmır. Torii yalnız sağlamlıq, canlılıq, hazırlıq, həmyaşıd qovşaq və konfiqurasiya əməliyyatlarını təqdim edir; API versiyası, vəziyyət, metriklər və bütün adi vəziyyət/tarixçə marşrutları əlçatmaz qalır. Strict rejimində yenidən başladılanadək hazırlıq əlçatmaz qalır.

`fast` rejimindən yalnız insident zamanı istifadə edin. Xidmət sabitləşdikdən sonra qovşağı dayandırın, `strict` rejimini bərpa edin və qovşağı yenidən işə salın ki, qovşaq yenidən blok yaratmağa başlamazdan əvvəl sonraya saxlanılmış bütün yoxlamalar və indekslərin yenidən qurulması icra edilsin. Fast rejimi sonraya saxlanılmış birləşdirmə loqunu tələb etmir və kanonik yaddaşı yaratmır, təmir etmir, qısaltmır və idxal etmir; dərc edilməmiş son hissələr və gözləyən köməkçi bərpa mərhələləri oxunmadan və dəyişdirilmədən nəzərə alınmır, sonra Strict bərpası üçün saxlanılır. Yalnız heşlərdən ibarət idxal edilmiş anlıq görüntü mənşəyi əlçatmaz qalır. Cari anlıq görüntü yoxdursa və ya etibarsızdırsa, dərhal xəta baş verir; Fast heç vaxt boş World ilə başlamağa və ya tarixçənin təkrar icrası ilə yenidən qurmağa keçmir.

<param-table default-value=strict>
<template #type>

Sətir; mümkün dəyərlər:

- `strict`: tam yoxlama və blokların adi yaradılması
- `fast`: məhdud fövqəladə işəsalma; Strict rejimində yenidən işə salınana qədər qovşaq blok yaratmır

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Blokların saxlandığı qovluğu[^paths] göstərir.

Həmçinin baxın: [`snapshot.store_dir`](#param-snapshot-store-dir).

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

### Disk istifadəsi və davamlılıq {#kura-durability}

| Ayar | Standart dəyər | Təyinatı |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Blok yaddaşı üçün ən çox disk sahəsi; `0` limitin olmadığını bildirir. Mühit dəyişəni: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` yazıları diskə müəyyən intervalla, `always` isə hər yazıdan sonra keçirir. Mühit dəyişəni: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` üçün interval. Mühit dəyişəni: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Yeni blokların konsola çıxarılmasını aktivləşdirən bayraq.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Məntiqi dəyər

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

## Növbə {#queue}

### `queue.capacity` {#param-queue-capacity}

Növbədə gözləyən tranzaksiyaların sayının yuxarı həddi.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

Bir istifadəçinin növbədə gözləyən tranzaksiyalarının sayının yuxarı həddi.

Sorğu axınını məhdudlaşdırmaq üçün bu seçimdən istifadə edin.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

Bu müddətdən sonra hələ də növbədə olan tranzaksiya atılır.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Növbənin digər limitləri {#queue-other}

| Ayar | Standart dəyər | Təyinatı |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Növbədəki tranzaksiyalar üçün təxmini yaddaş |
| `queue.expired_cull_interval_ms` | `1_000` | Vaxtı bitmiş tranzaksiyaların yoxlanmaları arasındakı vaxt |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Bloku gözləyən, yoxlanmış anonim Parlament bülletenləri. Onlar `queue.capacity` tutumundan istifadə etmir |

## Sumeragi {#sumeragi}

Sumeragi [konsensus](/az/blockchain/consensus.md) mexanizmidir. Konsensus rejimi, blok ritmi, komitə və kvorum genezisdən və reyestrdən gəlir. Buradakı ayarlar yalnız lokal qovşağı idarə edir.

### `sumeragi.role` {#param-sumeragi-role}

Qovşağın konsensusda nə etdiyi.

<param-table default-value=validator>
<template #type>

Sətir; mümkün dəyərlər:

- `validator`: blokların qurulmasında və səsvermədə iştirak edir
- `observer`: blokları alır və səs vermir

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Açarların təhlükəsizliyi {#sumeragi-key-safety}

Validatorlar eyni mərhələ üçün heç vaxt iki fərqli səs imzalamamalıdır. Bu fayllar yenidən işə salındıqdan sonra bunun qarşısını alır. Onları ehtiyat nüsxədən bərpa etməyin.

| Ayar | Standart dəyər | Təyinatı |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir` yanında, adı `<name>-sumeragi-records` | Hər konsensus açarının nəyi imzaladığının qeydi. `kura.store_dir` xaricində olmalıdır |
| `sumeragi.installation_log` | `kura.store_dir` yanında, adı `<name>-sumeragi-installation.log` | Bu qovşaqda quraşdırılmış açarların qeydi. `records_dir` xaricində olmalıdır |
| `sumeragi.retired_keys` | boş | Rotasiyadan sonra köhnə konsensus açarları. Onları siyahıda daimi saxlayın |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Qəbul edilən konsensus açarı alqoritmləri |
| `sumeragi.keys.activation_lead_blocks` | `1` | Yeni açarın dərci ilə istifadəsi arasındakı ən az blok sayı |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Köhnə və yeni açarın hər ikisinin etibarlı olduğu bloklar |

### Vaxt ayarlarının dəyişdirilməsi {#sumeragi-timing}

Qovşaq bu dəyərləri komitənin ölçüsünə görə seçir. Yalnız problemi ölçdükdən sonra onlardan birini təyin edin. Qovşaq bütün dəsti işə salınarkən yoxlayır.

| Ayar | 9 üzvə qədər | 10 və ya daha çox üzv | Təyinatı |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Raund üçün ilk vaxt limiti |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Raund üçün ən uzun vaxt limiti |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Qovşağın səslərini yenidən göndərməsinə qədər olan vaxt |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Boş dayandıqda status mesajları arasındakı vaxt |
| `sumeragi.build_timeout_ms` | `200` | `200` | Liderin bloku qurması üçün vaxt |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Çatışmayan blok gövdəsinin yenidən tələb edilməsinə qədər olan vaxt |
| `sumeragi.sync_batch` | `64` | `64` | Bir sinxronizasiya sorğusundakı yazılar |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Sinxronizasiya sorğusunun təkrarlanmasına qədər olan vaxt |
| `sumeragi.max_observers` | `64` | `64` | Qovşağın izlədiyi müşahidəçilər |

## SORA Nexus {#nexus}

`[nexus]` şəbəkənin zolaqlarını və məlumat məkanlarını təsvir edir. Bu bölmənin çox hissəsini imzalanmış genezis müəyyən edir, ona görə fərqli dəyərləri olan qovşaqlar işə düşmür. Onu yalnız bütün qovşaqların paylaşdığı fayl vasitəsilə dəyişin. Bax: [Zolaqlar və məlumat məkanları](/az/blockchain/lanes-and-dataspaces.md).

| Ayar | Standart dəyər | Təyinatı |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, boş | Şəbəkənin başlanğıcındakı zolaqlar |
| `nexus.dataspace_catalog` | boş | `universal` xaricindəki məlumat məkanları |
| `nexus.routing_policy` | daxili | Tranzaksiyanı zolağa göndərən qaydalar |
| `nexus.autoscale.enabled` | `false` | Yük dəyişdikcə zolaqlar əlavə edir və silir |
| `nexus.registry.manifest_directory` | yoxdur | Zolaq manifesti fayllarının qovluğu |
| `nexus.compliance.enabled` | `false` | Zolaq tranzaksiyalarını siyasətə uyğun yoxlayır |
| `nexus.storage.local_budget_bytes` | yoxdur | Bloklar, vəziyyətin anlıq görüntüləri və SoraFS verilənləri üçün ümumi disk sahəsi |

## SORA Nexus atomik özəl hesablaşması {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` bir qovşağın [məxfi hesablaşma](/az/get-started/atomic-private-settlement.md) üçün istifadə etdiyi yaddaşı və sorğuları məhdudlaşdırır. Bu ayarlar funksiyanı aktivləşdirmir və zəncirin nəyi qəbul etdiyini dəyişmir. Buna zəncirdaxili siyasət qərar verir.

| Ayar | Standart dəyər | Təyinatı |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Bu qovşaqda saxlanılan şifrələnmiş hesablaşma qeydləri |
| `sidecar_max_total_bytes` | 3 GiB | Həmin qeydlərin ümumi ölçüsü |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Validatorlar sertifikatlaşdırana qədər bir sponsorun saxlaya biləcəyi qeydlər |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Validatorlar sertifikatlaşdırana qədər bir sponsorun saxlaya biləcəyi qeydlərin ölçüsü |
| `max_inflight_requests` | `32` | Eyni vaxtda icra olunan bir növ sorğular |
| `max_inflight_requests_per_account` | `8` | Eyni vaxtda icra olunan, bir hesaba aid sorğular |

## Anlıq görüntü {#snapshot}

Bu modul [Qlobal vəziyyət görünüşünün](/az/blockchain/world#world-state-view-wsv) anlıq görüntülərinin oxunmasına və yazılmasına cavabdehdir.

Anlıq görüntülər Qlobal vəziyyət görünüşünün seriallaşdırılmış nəzarət nöqtəsini saxlayır ki, qovşaq Kura-dakı hər bloku təkrar icra etmədən yenidən işə düşə bilsin. Kura blokların davamlı tarixçəsi və təkrar icra üçün əsas mənbə olaraq qalır; anlıq görüntülər işəsalmanı sürətləndirən yoldur. İşə düşərkən Iroha anlıq görüntünü yükləmək və ya təkrar icraya keçmək barədə qərar verməzdən əvvəl onun metaməlumatını konfiqurasiya edilmiş zəncir və saxlanılan bloklarla yoxlayır.

::: tip Anlıq görüntülərin silinməsi

Anlıq görüntülər sistemində problem varsa və anlıq görüntülər baxımından sıfırdan başlamaq istəyirsinizsə, [`snapshot.store_dir`](#param-snapshot-store-dir) parametrinin göstərdiyi qovluğu silə bilərsiniz.

:::

### `snapshot.mode` {#param-snapshot-mode}

Anlıq görüntülər sisteminin iş rejimi.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

Sətir; mümkün dəyərlər:

- `read_write`: Iroha anlıq görüntüləri [`snapshot.create_every_ms`](#param-snapshot-create-every-ms) parametrinin göstərdiyi dövrlə yaradır. İşə düşərkən Iroha mövcud anlıq görüntünü (varsa) oxuyur və onun blokların yaddaşı ilə eyni səviyyədə olduğunu yoxlayır.
- `readonly`: `read_write` rejiminə bənzəyir, lakin Iroha heç bir anlıq görüntü yaratmır.
- `disabled`: Iroha nə yeni anlıq görüntülər yaradır, nə də işə düşərkən mövcud olanı oxuyur.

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

Anlıq görüntülərin tezliyi.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Anlıq görüntülərin saxlandığı qovluq. `kura.store_dir` ayarını dəyişib bu ayarı buraxsanız, qovşaq onun içindəki `snapshot` qovluğundan istifadə edir.

Həmçinin baxın: [`kura.store_dir`](#param-kura-store-dir)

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

### İmzalama və ölçü {#snapshot-signing}

| Ayar | Standart dəyər | Təyinatı |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | qovşaq açarı | Yeni anlıq görüntüləri imzalayan açar |
| `snapshot.verification_public_key` | qovşaq açarı | Qovşaq anlıq görüntünü yükləməzdən əvvəl onu yoxlayan açar |
| `snapshot.max_payload_bytes` | 1 GiB | Qovşağın yüklədiyi ən böyük anlıq görüntü |

## Telemetriya {#telemetry}

`telemetry_profile` qovşağın hansı ölçmələri apardığını və onları hansı marşrutların təqdim etdiyini müəyyən edir. `[telemetry]` bölməsi ayrıdır və məcburi deyil. O, qovşağın diaqnostikasını xarici telemetriya kollektoruna göndərir.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

Sətir; mümkün dəyərlər:

- `disabled`: telemetriya yoxdur
- `operator`: metrikalar və status marşrutları
- `extended`: `operator` və əlavə olaraq daha yavaş, daha təfərrüatlı ölçmələr
- `developer`: `operator` və əlavə olaraq tərtibatçı çıxışları
- `full`: yığmanın dəstəklədiyi hər şey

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

Telemetriya kollektorunun WebSocket URL-i. O, `ws://` və ya `wss://` ilə başlamalıdır.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

Yenidən qoşulmazdan əvvəl gözlənilən ən qısa müddət.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

Yenidən qoşulmalar arasındakı gecikməni artırmaq üçün istifadə olunan 2-nin qüvvətinin ən böyük göstəricisi.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

İnkişaf telemetriyasının (dev-telemetry) yazılacağı faylın yolu

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Xəbərdarlıqlar və bütövlük {#telemetry-other}

| Ayar | Standart dəyər | Təyinatı |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | yoxdur | Telegram söhbətinə xəbərdarlıqlar göndərir. Hər ikisini təyin edin |
| `telemetry.telegram_min_level` | yoxdur | Xəbərdarlığa səbəb olan ən aşağı səviyyə, məsələn, `WARN` |
| `telemetry_integrity.enabled` | `true` | İxrac edilən qeydləri heşlərlə bağlayır ki, çatışmayan qeyd görünsün |
| `telemetry_integrity.state_dir` | yoxdur | Yenidən işə salındıqdan sonra heş zəncirini saxlayan qovluq |

## Yaddaş və icra {#storage-and-execution}

| Ayar | Standart dəyər | Təyinatı |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Tez-tez istifadə olunmayan vəziyyəti diskə köçürür |
| `tiered_state.cold_store_root` | yoxdur | Həmin vəziyyət üçün qovluq |
| `pipeline.workers` | `0` | Tranzaksiyaları hazırlayan axınlar; `0` seçimi qovşağa buraxır |
| `pipeline.parallel_apply` | `true` | Ziddiyyəti olmayan tranzaksiyaları paralel tətbiq edir |
| `concurrency.scheduler_max_threads` | `0` | Planlaşdırıcı axınlarının ən böyük sayı; `0` bütün prosessorlardan istifadə edir. Mühit dəyişəni: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Mövcud olduqda aparat sürətləndirməsindən istifadə edir. Sürətləndirmə olmadan da nəticələr eyni olur |
| `accel.max_gpus` | yoxdur | Qovşağın istifadə etdiyi GPU-ların ən böyük sayı; `0` heç birindən istifadə etmir |
| `norito.max_archive_len` | 1 GiB | Qovşağın oxuduğu ən böyük Norito arxivi. Mühit dəyişəni: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | SM alqoritmləri üçün prosessor təlimatları: `auto`, `force-enable` və ya `force-disable`. Mühit dəyişəni: `CRYPTO_SM_INTRINSICS` |

Hesabların imzalaya bildiyi alqoritmlər `[crypto]` bölməsindən deyil, genezisdən gəlir.

## Şəbəkə vaxtı {#nts}

`[nts]` qovşaqların saatlarını müqayisə edir. O, konsensusu və ya blokların vaxt nişanlarını dəyişmir.

| Ayar | Standart dəyər | Təyinatı |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Saat ölçmələri arasındakı vaxt |
| `nts.max_offset_ms` | `1_000` | Qovşağın problem barədə məlumat verdiyi saat fərqi. Mühit dəyişəni: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` problemi loqa yazır; `reject` şəbəkə vaxtından asılı olan tranzaksiyaları da rədd edir. Mühit dəyişəni: `NTS_ENFORCEMENT_MODE` |

## Xidmət bölmələri {#services}

Bu bölmələrin hər biri istəyə bağlı bir xidməti konfiqurasiya edir. Xidmətə lazım olan ayarlar üçün keçidi açın.

| Bölmə | Standart dəyər | Təyinatı | Ətraflı məlumat |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | Söndürülüb | Fayl saxlama, bərkitmə və şlüz | [SoraFS](/az/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Yandırıb-söndürən ayar yoxdur; reyestrə tabedir | Hostinqdə olan tətbiqlər və Inrou virtual maşınları | [Soracloud](/az/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Aktivdir | Norito axın yayımı üçün açarlar və sessiya faylları | [Norito Streaming](/az/reference/norito.md#norito-streaming) |
| `[gov]` | Genezis müəyyən edir | Səsvermə aktivləri, girovlar, komitə ölçüləri və səsvermə dövrləri | [İdarəetmə](/az/blockchain/governance.md) |
| `[oracle]` | Genezis müəyyən edir | Orakul mükafatları, cərimələri və razılıq sayları | [Konfiqurasiyanın mənbə kodu](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | `confidential.enabled` müəyyən edir | Məxfi aktivlər və sübut yoxlamaları | [Anonim tranzaksiyalar](/az/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | Son nöqtələr olmadıqda söndürülüb | Xarici risk qiymətləndirmə xidmətləri | [Fırıldaqçılığın monitorinqi](/az/guide/security/fraud-monitoring.md) |
| `[sccp]` | Aktivdir | Zəncirlərarası müştərilər üçün keeper xidməti | [Konfiqurasiyanın mənbə kodu](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` söndürülüb | Hesablama çağırışları və məzmun marşrutları | [Konfiqurasiyanın mənbə kodu](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
