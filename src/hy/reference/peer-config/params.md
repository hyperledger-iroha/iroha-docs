---
translation_locale: hy
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Կազմաձևման պարամետրեր {#configuration-parameters}

Այս էջում թվարկված են `iroha3d` հանգույցի կարգավորումները։ Հանգույցների մեծ մասում սահմանվում են միայն հասցեներն ու բանալիները, քանի որ մնացած բոլոր կարգավորումներն ունեն լռելյայն արժեք։ Ֆայլերը գրելու և համատեղելու մասին նախ կարդացեք [Iroha-ի կազմաձևումը](./index.md)։

- `torii.address`-ի նման անունը նշանակում է `address` բանալին `[torii]` աղյուսակում։
- **Env**-ը նշում է միջավայրի փոփոխականի անունը։ `--config`-ով գործարկված հանգույցն անտեսում է այդ փոփոխականը։
- Հանգույցը մերժում է անհայտ բանալի պարունակող ֆայլը։
- Այս կարգավորումները տեղային են մեկ հանգույցի համար։ Բոլոր վալիդատորների համար ընդհանուր կանոնները, օրինակ՝ բլոկների ստեղծման պարբերականությունը, վերցվում են [գենեզիսի բլոկից](/hy/reference/genesis.md)։

Ծառայությունների որոշ բաժիններ շատ ավելի շատ բանալիներ ունեն, քան ցույց է տրված այս էջում։ Դրանք բոլորը սահմանված են [կազմաձևման սկզբնական կոդում](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs)։

[[toc]]

## Արմատային մակարդակ {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Շղթայի անունը։ Ցանցի բոլոր հանգույցներն օգտագործում են նույն արժեքը, և այն պետք է համընկնի գենեզիսի ստորագրված բլոկի հետ։

`chain` դաշտում նշեք օպերատորի ընտրած `ChainId` արժեքը։ Օգտագործեք ASCII-ի 1-ից 128 նիշ՝ տարբերակելով մեծատառերն ու փոքրատառերը։ Առաջին և վերջին նիշերը պետք է լինեն տառ կամ թվանշան։ Դրանց միջև թույլատրվում են նաև `.`, `_`, `:`, `-` նիշերը։

Գործարքներն այս արժեքը չեն պարունակում։ Դրանք պարունակում են [ցանցի ID-ն](#param-genesis-expected-hash), որը գենեզիսի բլոկի հեշն է, ուստի մի ցանցի համար ստորագրված գործարքը մյուսում վավեր չէ։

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

Հանգույցի հանրային բանալին։ Այն պետք է լինի ML-DSA-65 կամ BLS-normal բանալի, և ցանցի բոլոր վալիդատորներն օգտագործում են նույն ալգորիթմը։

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

Հանգույցի գաղտնի բանալին։ Այն պետք է համապատասխանի `public_key`-ին։

Սահմանեք միայն մեկը՝ `private_key` կամ [`private_key_file`](#param-private-key-file)։ Բանալու ֆայլի շնորհիվ գաղտնի տվյալը մնում է կազմաձևումից դուրս։

<param-table env="PRIVATE_KEY">
<template #type>

Տող, գաղտնի բանալու multihash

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

Ֆայլ, որը պարունակում է հանգույցի գաղտնի բանալին և ուրիշ ոչինչ։ Այն կարդալու հնարավորություն պետք է ունենա միայն հանգույցի պրոցեսի սեփականատերը։

Երբ [`data_dir`](#param-data-dir)-ը սահմանված է, իսկ բանալի կազմաձևված չէ, հանգույցն օգտագործում է `<data_dir>/secrets/validator.key`-ը։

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

Հանգույցի գրացուցակը։ Վիճակի այն ուղիները, որոնք ֆայլը չի սահմանում, տեղադրվում են `<data_dir>/state/`-ում, իսկ բանալիների ֆայլերը՝ `<data_dir>/secrets/`-ում։ Հարաբերական ուղին սկսվում է այն սահմանող ֆայլի գրացուցակից։

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

Թիվ, որն ընտրում է [հաշիվների հասցեների](/hy/reference/i105.md) նախածանցը։ Minamoto-ի համար օգտագործեք `753`, Taira-ի համար՝ `369`, իսկ ձեր սեփական ցանցի համար՝ այլ արժեք։ Ցանցի բոլոր հանգույցներն ու կլիենտները պետք է օգտագործեն նույն արժեքը։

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

Նախապես սահմանված վստահելի հանգույցների ցանկ։

Բոլորը պետք է օգտագործեն կոնսենսուսի նույն ալգորիթմը, ինչ այս հանգույցը՝ ML-DSA-65 կամ BLS-normal։ Յուրաքանչյուր վալիդատորի համար տրամադրեք նաև համապատասխան [`trusted_peers_pop`](#param-trusted-peers-pop) գրառում։

<param-table env="TRUSTED_PEERS">
<template #type>

Հանգույցների տողերի զանգված։ Երբ P2P հասցեն հայտնի է, օգտագործեք `PUBLIC_KEY@ADDRESS`. ընդունվում է նաև միայն `PUBLIC_KEY`, և այդ դեպքում հանգույցի հասցեն կարող է հայտնաբերվել հանգույցների միջև տարածվող տվյալներից։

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

Վստահելի վալիդատոր հանգույցների տիրապետման ապացույցների գրառումներ։ Ապացույցը ցույց է տալիս, որ վալիդատորը տիրապետում է իր հանրային բանալու գաղտնի բանալուն։ Առանց գրառման վստահելի հանգույցը դիտորդ է. այն հետևում է շղթային, բայց չի քվեարկում։

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` և `pop_hex` դաշտերով օբյեկտների զանգված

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

### Արմատային այլ կարգավորումներ {#root-other}

| Կարգավորում | Լռելյայն | Նշանակություն |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | ածանցվում է հանգույցի բանալուց | Ed25519 բանալի, որը նույնականացնում է հանգույցը SoraNet-ի տրանսպորտային ձեռքսեղմման ժամանակ |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | ածանցվում է հանգույցի բանալուց | Այդ բանալու գաղտնի մասը. սահմանեք առավելագույնը մեկը |
| `telemetry_profile` | `operator` | Տե՛ս [Տելեմետրիա](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | Կանգնեցնել հանգույցը, երբ փակվում է դրա ստանդարտ մուտքը։ Միայն հանգույցը վերահսկող ծրագրի համար |

## Գենեզիս {#genesis}

Առաջին և կրկնակի մեկնարկները պահանջում են ծագման վստահության արմատի ճշգրիտ մեկ աղբյուր՝ `genesis.expected_hash` կամ `genesis.expected_hash_file`։ Ստեղծված հանգույցի կարգավորումներն օգտագործում են երկրորդը՝ նշելով ստորագրված բլոկի կողքին գտնվող `genesis.expected_hash`-ը։ Ստեղծված պրոֆիլը պատճենելիս պահպանեք այդ կապը։

### `genesis.file` {#param-genesis-file}

Գենեզիսի ստորագրված բլոկի տվյալների ֆայլի ուղին, որը գեներացնում է `kagami genesis sign`-ը։ Գեներացված պրոֆիլները սովորաբար այն գրում են որպես Norito `.nrt` ֆայլ։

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

Գենեզիսի բանալիների զույգի հանրային բանալին։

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

Ֆայլ, որը պարունակում է ցանցի ID-ն, այսինքն՝ գենեզիսի ստորագրված բլոկի հեշը։ Kagami-ն այն գրում է գենեզիսը ստորագրելիս։ Հանգույցը հրաժարվում է մեկնարկել, եթե իր գենեզիսի բլոկը կամ պահված շղթան այլ հեշ ունի։

Յուրաքանչյուր մեկնարկի ժամանակ հանգույցին անհրաժեշտ է այս կարգավորումը կամ [`genesis.expected_hash`](#param-genesis-expected-hash)-ը։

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

Հենց ցանցի ID-ն՝ այն ֆայլի համար, որը չպետք է հղվի մեկ այլ ֆայլի։ Պատճենեք Kagami-ի գրած ամբողջ արժեքը՝ `hash:` նախածանցով և ստուգիչ գումարով։

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Գենեզիսի չստորագրված մանիֆեստի ոչ պարտադիր ուղին։ Մեկնարկի ժամանակ հանգույցն այն համեմատում է գենեզիսի ստորագրված բլոկի հետ։

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Ցանց {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Հանգույցների միջև կապի հասցեն՝ կոնսենսուսի (sumeragi) և բլոկների համաժամեցման (block_sync) համար։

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

Հանգույցների միջև կապի հասցեն (արտաքին, ինչպես այն տեսնում են մյուս հանգույցները)։

Կտարածվի միացված հանգույցներին, որպեսզի նրանք էլ այն տարածեն մյուս հանգույցներին։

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

Բլոկների համաժամեցման մեկ հաղորդագրություն ստացող հանգույցների առավելագույն քանակը։

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

Բլոկների համաժամեցման հաղորդագրությունների միջև ժամանակահատվածը։ Ամենակարճ ժամանակահատվածը 100 միլիվայրկյան է, իսկ ամենաերկարը սահմանում է `network.block_gossip_max_period_ms`-ը (լռելյայն՝ 30 վայրկյան)։

Ավելի հաճախակի տարածումը կրճատում է համաժամեցման ժամանակը, բայց կարող է գերբեռնել ցանցը։

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Գործարքների առավելագույն քանակը տարածման մեկ խմբային հաղորդագրության մեջ՝ մինչև 512։

Ավելի փոքր չափը երկարացնում է համաժամեցման ժամանակը, բայց օգտակար է, եթե փաթեթների մեծ կորուստ ունեք։

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Սպասող գործարքները հանգույցներին կրկին ուղարկելու պարբերությունը։ Նոր գործարքը փոխանցվում է անմիջապես և չի սպասում այս պարբերությանը։

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Ժամանակահատված, որից հետո հանգույցի հետ միացումն ընդհատվում է, եթե այն անգործ է։

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Կապերի սահմանաչափեր և մուտք {#network-limits}

| Կարգավորում | Լռելյայն | Նշանակություն |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | առանց սահմանաչափի | Հանգույցների միաժամանակյա մուտքային կապերը |
| `network.max_total_connections` | ներկառուցված սահմանաչափ | Հանգույցների բոլոր միաժամանակյա կապերը |
| `network.preauth_timeout_ms` | `30_000` | Ժամանակ, որի ընթացքում նոր կապը պետք է հաստատի իր ինքնությունը |
| `network.preauth_max_connections_per_ip` | `8` | Մեկ IP հասցեից եկող կապեր, որոնք դեռ չեն հաստատել իրենց ինքնությունը |
| `network.dial_timeout_ms` | `5_000` | Ելքային կապի մեկ փորձի ժամանակի սահմանաչափը |
| `network.allowlist_only` | `false` | Ընդունել միայն այն հանգույցները, որոնց բանալին կա `network.allow_keys`-ում |
| `network.allow_keys`, `network.deny_keys` | դատարկ | Հանգույցների հանրային բանալիներ, որոնք պետք է ընդունել կամ մերժել |
| `network.allow_cidrs`, `network.deny_cidrs` | դատարկ | IP հասցեների միջակայքեր, որոնք պետք է ընդունել կամ մերժել |
| `network.max_frame_bytes` | մոտ 32 MiB | Գաղտնագրված ամենամեծ հաղորդագրությունը։ Env՝ `P2P_MAX_FRAME_BYTES` |

### Տրանսպորտ և վերահաղորդիչներ {#network-transport}

| Կարգավորում | Լռելյայն | Նշանակություն |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | Թողեք `false`։ Հանգույցները միանում են TLS-ով՝ TCP-ի վրայով, և `true` արժեքի դեպքում հանգույցը հրաժարվում է մեկնարկել։ Env՝ `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Ուղարկել TCP փոքր փաթեթներն առանց հապաղման։ Env՝ `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | չկա | Պրոքսի հանգույցների ելքային կապերի համար |
| `network.relay_mode` | `disabled` | Վերահաղորդում այն հանգույցների համար, որոնք չեն կարող միանալ միմյանց՝ `disabled`, `hub`, `spoke` կամ `assist` |
| `network.relay_hub_addresses` | դատարկ | Վերահաղորդման կենտրոններ, որոնց միանում է `spoke` կամ `assist` հանգույցը |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN ծառայություն։ Տե՛ս [SoraNet](/hy/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Հասցե, որը պետք է ունկնդրի Torii սերվերը և որին կլիենտ(ներ)ն ուղարկում են իրենց հարցումները։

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

Հարցման չմշակված մարմնի բայթերի առավելագույն քանակը, որն ընդունում են [Torii-ի վերջնակետերը](/hy/reference/torii-endpoints.md)։

Այս սահմանաչափն օգտագործվում է DOS հարձակումները կանխելու համար։

<param-table>
<template #type>

Թիվ (բայթերի)

</template>
<template #default-value>

`64_000_000` (64 միլիոն բայթ)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

Ժամանակը, որի ընթացքում հարցումը կարող է մնալ պահոցում, եթե դրան չեն դիմում։

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

Գործող հարցումների քանակի վերին սահմանը։

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

Մեկ օգտատիրոջ գործող հարցումների քանակի վերին սահմանը։

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### Հարցումների սահմանաչափեր {#torii-limits}

«Շատ բարձր» նշված հաճախականության սահմանաչափերը սովորական օգտագործումը չեն դանդաղեցնում։ Հանրային հանգույցի համար սահմանեք ավելի ցածր արժեքներ։

| Կարգավորում | Լռելյայն | Նշանակություն |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Միաժամանակյա TCP կապեր |
| `torii.transport.http.max_connections_per_ip` | `64` | TCP կապեր մեկ IP հասցեից |
| `torii.transport.http.max_streams_per_client` | `32` | Իրադարձությունների հոսքեր և WebSocket աշխատաշրջաններ մեկ կլիենտի համար |
| `torii.transport.trusted_proxy_cidrs` | դատարկ | Հակադարձ պրոքսիներ, որոնց `X-Forwarded-For` վերնագիրը տալիս է կլիենտի հասցեն |
| `torii.preauth_rate_per_ip_per_sec` | շատ բարձր | Մեկ IP հասցեից վայրկյանում եկող հարցումներ |
| `torii.query_rate_per_authority_per_sec` | շատ բարձր | Մեկ հաշվից վայրկյանում եկող ընթերցման հարցումներ |
| `torii.tx_rate_per_authority_per_sec` | շատ բարձր | Մեկ հաշվից վայրկյանում եկող գործարքներ |
| `torii.query_max_inflight` | `256` | Միաժամանակ կատարվող ընթերցման հարցումներ |
| `torii.query_heavy_max_inflight` | `64` | Միաժամանակ կատարվող ծախսատար ընթերցման հարցումներ |
| `torii.app_api_default_list_limit` | `100` | Տողերի քանակը ցանկով պատասխանում, երբ կլիենտը սահմանաչափ չի նշում |
| `torii.app_api_max_list_limit` | `500` | Տողերի առավելագույն քանակը, որը կարող է պահանջել կլիենտը |
| `torii.events_buffer_capacity` | `10_000` | Իրադարձություններ, որոնք պահվում են հոսքի դանդաղ կլիենտների համար |
| `torii.ws_message_timeout_ms` | `10_000` | WebSocket-ի մեկ հաղորդագրության ժամանակի սահմանաչափը |

### Նույնականացում {#torii-auth}

Հարցումների վերնագրերի մասին տե՛ս [Նույնականացումը համառոտ](/hy/reference/torii-endpoints.md#authentication-at-a-glance)։

| Կարգավորում | Լռելյայն | Նշանակություն |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | Ընդունել օպերատորի ստորագրված հարցումները |
| `torii.operator_signatures.allow_node_key` | `true` | Ընդունել հանգույցի բանալիով ստորագրված հարցումները |
| `torii.operator_signatures.allowed_public_keys` | դատարկ | Օպերատորների այլ հանրային բանալիներ |
| `torii.operator_auth.enabled` | `false` | Պահանջել նաև օպերատորի աշխատաշրջան, որը սկսվում է անցաբանալիով (WebAuthn)։ Աշխատաշրջանը չի փոխարինում հարցման ստորագրությանը |
| `torii.operator_auth.tokens` | դատարկ | Թոքեններ, որոնցով կարելի է գրանցել առաջին անցաբանալին |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | չկա | Անցաբանալիների դոմենը և վեբ հասցեները |
| `torii.app_auth_max_clock_skew_secs` | `60` | Ժամացույցների թույլատրելի տարբերությունը հաշվի ստորագրված հարցումների համար |
| `torii.app_auth_nonce_ttl_secs` | `300` | Որքան ժամանակ է հանգույցը հիշում հարցման նոնսը։ Պետք է գերազանցի ժամացույցների տարբերության կրկնապատիկը |
| `torii.require_api_token` | `false` | Պահանջել API թոքեն հավելվածների երթուղիների համար |
| `torii.api_tokens` | չկա | Ընդունվող API թոքեններ |

### Ծառայություններ {#torii-services}

| Կարգավորում | Լռելյայն | Նշանակություն |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Torii-ի պահած ֆայլերը, օրինակ՝ կցված ֆայլերն ու վեբհուքերի հերթերը |
| `torii.transport.https.address` | չկա | HTTPS-ի լրացուցիչ ունկնդրող հասցե։ Նույն աղյուսակում սահմանեք նաև `certificate_chain` և `private_key` |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, դատարկ | Այլ դոմենների վեբ էջեր, որոնք կարող են կանչել Torii-ն |
| `torii.mcp.enabled` | `true` | `/v1/mcp` երթուղին AI գործակալների համար |
| `torii.mcp.profile` | `read_only` | Գործիքներ, որոնք կարող են օգտագործել գործակալները՝ `read_only`, `writer` կամ `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect դրամապանակի աշխատաշրջաններ։ Env՝ `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Վեբհուքերի երթուղիներ։ Env՝ `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Բջջային push ծանուցումներ |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 վճարային հաղորդագրություններ։ Env՝ `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Կցված ֆայլերի ապացույցների ստուգում հետին պլանում։ Env՝ `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Կլիենտներ, որոնք կարող են օգտագործել Norito մարմիններ։ Տե՛ս [Norito](/hy/reference/norito.md) |
| `torii.account_onboarding` | չկա | Աղյուսակ, որը թույլ է տալիս հանգույցին վճարել հաշիվների ստեղծման համար |
| `torii.faucet` | չկա | Աղյուսակ, որով նոր հաշիվներին ուղարկվում են թեստային ակտիվներ |

## Լոգավորում {#logger}

### `logger.level` {#param-logger-level}

Լոգավորման _ընդհանուր_ մանրամասնությունը (ավելի նուրբ կազմաձևման համար տե՛ս [`logger.filter`](#param-logger-filter))։

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

Տող, հնարավոր արժեքները՝

- `TRACE`՝ բոլոր իրադարձությունները, այդ թվում՝ ցածր մակարդակի գործողությունները։
- `DEBUG`՝ վրիպազերծման մակարդակի հաղորդագրություններ, որոնք օգտակար են ախտորոշման համար։
- `INFO`՝ ընդհանուր տեղեկատվական հաղորդագրություններ։
- `WARN`՝ նախազգուշացումներ, որոնք մատնանշում են հնարավոր խնդիրներ։
- `ERROR`՝ սխալներ, որոնք խաթարում են բնականոն աշխատանքը, բայց թույլ են տալիս այն շարունակել։

Ընտրեք ձեր կիրառմանը լավագույնս համապատասխանող մակարդակը։ Լոգավորման տարբեր մակարդակների օգտագործման մասին լրացուցիչ մանրամասները տե՛ս [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels)-ում։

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

Լոգերի ավելի նուրբ ֆիլտրեր՝ ի լրումն [`logger.level`](#param-logger-level)-ի։ Թույլ է տալիս լոգավորման մանրամասնությունը հարմարեցնել ըստ _թիրախի_։

<param-table type=string env=LOG_FILTER>
<template #type>

Տող, որը կազմված է ստորակետներով բաժանված մեկ կամ մի քանի հրահանգիչից։ Յուրաքանչյուր հրահանգիչ կարող է ունենալ մանրամասնության համապատասխան առավելագույն _մակարդակ_, որը միացնում է (օրինակ՝ _ընտրում է_) համապատասխանող հետագծման միջակայքերն (span) ու իրադարձությունները։ Iroha-ն պակաս սահմանափակող մակարդակները (օրինակ՝ `trace` կամ `info`) համարում է ավելի մանրամասն, քան ավելի սահմանափակողները (օրինակ՝ `error` կամ `warn`)։

Ընդհանուր առմամբ հրահանգիչների շարահյուսությունը կազմված է մի քանի մասից՝

```
target[span{field=value}]=level
```

Լրացուցիչ մանրամասները տե՛ս [`tracing-subscriber`-ի փաստաթղթերում](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html)։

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

::: info Համադրումը [`logger.level`](#param-logger-level)-ի հետ

`logger.filter`-ն աշխատում է [`logger.level`](#param-logger-level)-ի հետ _միասին_, և դրանցից ոչ մեկը չի վերագրում մյուսին։

Օրինակ՝ եթե `logger.level`-ը `INFO` է, իսկ `logger.filter`-ը՝ `iroha_core=debug`, ստացված ֆիլտրերի հավաքածուն կլինի `info,iroha_core=debug` (այսինքն՝ `info` բոլոր մոդուլների համար և `debug`՝ `iroha_core`-ի համար)։

:::

### `logger.format` {#param-logger-format}

Լոգերի ձևաչափը։

<param-table default-value=full env=LOG_FORMAT>
<template #type>

Տող, հնարավոր արժեքները՝

- `full`՝ լռելյայն ձևաչափիչը։ Յուրաքանչյուր իրադարձության համար արձակում է մարդու համար ընթեռնելի, մեկ տողանոց լոգ, որտեղ հետագծման ընթացիկ միջակայքի (span) համատեքստը ցուցադրվում է իրադարձության ձևաչափված ներկայացումից առաջ։
- `compact`՝ լռելյայն ձևաչափիչի տարբերակ՝ օպտիմալացված կարճ տողերի համար։ Հետագծման ընթացիկ միջակայքի (span) համատեքստի դաշտերն ավելացվում են ձևաչափված իրադարձության դաշտերին, իսկ միջակայքերի անունները չեն ցուցադրվում. մանրամասնության մակարդակը կրճատվում է մինչև մեկ նիշ։
- `pretty`՝ արձակում է չափազանց գեղեցիկ ձևավորված, բազմատող լոգեր՝ օպտիմալացված մարդու ընթերցման համար։ Այն նախատեսված է հիմնականում տեղային մշակման և վրիպազերծման կամ հրամանային տողի այն հավելվածների համար, որտեղ լոգերի ավտոմատ վերլուծությունն ու կոմպակտ պահպանումը պակաս կարևոր են, քան ընթեռնելիությունն ու տեսքը։
- `json`՝ արտածում է տողադարձով բաժանված JSON լոգեր։ Այն նախատեսված է արտադրական կիրառման համար այնպիսի համակարգերում, որտեղ վերլուծության և դիտման գործիքները կառուցվածքավորված լոգերն ընդունում են որպես JSON։ JSON ելքն օպտիմալացված չէ մարդու ընթերցման համար։

Լրացուցիչ մանրամասները և ելքի օրինակները տե՛ս [`tracing-subscriber`-ի փաստաթղթերում](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html)։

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

Տերմինալի ելքում օգտագործել ANSI գույներ։ `iroha3d`-ն այս արժեքը միշտ փոխարինում է իր [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) ընտրանքով, ուստի դրա փոխարեն սահմանեք ընտրանքը։

## Kura {#kura}

_Kura_-ն Iroha-ի մշտական պահպանման շարժիչն է (ճապոներեն՝ _պահեստ_)։

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

Հիշողության մեջ կպահվի առավելագույնը վերջին N բլոկը։

Ավելի հին բլոկները կհեռացվեն հիշողությունից և անհրաժեշտության դեպքում կբեռնվեն սկավառակից։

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

Kura-ի սկզբնավորման ռեժիմը։ `strict`-ը սովորական և լռելյայն ռեժիմն է. այն վավերացնում է կանոնիկ պատմությունը, վերականգնման արտեֆակտները, օժանդակ ինդեքսները և պահոցի հաշվառումը, նախքան հանգույցն ակտիվանալը։

`fast`-ը սահմանափակ սպասարկման արտակարգ ռեժիմ է՝ գործառնական տեսանելիությունը վերականգնելու համար, երբ գործարկման ամբողջական աուդիտը կարող է հանգեցնել անսարքության։ Այն պահանջում է նախկինում `strict` ռեժիմով սկզբնավորված պահոց և վիճակի պատկերի ընթացիկ սերունդ, որը պարունակում է ճիշտ հինգ արտեֆակտ՝ `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` և `snapshot.merkle.json`։ Օպերատորի՝ տիրույթով տարանջատված ստորագրությունն իրար է կապում բովանդակության հայտարարված դայջեստը և սահմանափակ մանիֆեստը, իսկ մանիֆեստը կապում է բովանդակության երկարությունը, շղթայի և ցանցի ինքնությունը, վերջին բարձրությունն ու հեշը, SCCP քաղաքականության հեշը և սկզբնավորման ծագման գծի առկայությունը։ Fast-ը մերժում է սկզբնավորման ծագման գիծը և պահանջում, որ Kura-ի մշտական պահոցում նշիչի, քանակի և վերջին բլոկի սահմանը ճշգրտորեն նույնը լինի։ Առաջին թողարկման հանգույցներն ընդունում են հենց այդ հինգ արտեֆակտը և մերժում արտեֆակտների ցանկացած այլ քանակ կամ ֆայլերի անունների այլ հավաքածու։

Fast-ը ցուցակագրում է այդ հինգ անունները և մետատվյալներով կապում օգտակար բեռի ու Merkle ֆայլերը, բայց չի կարդում, հեշավորում, վերլուծում կամ ապակոդավորում դրանց բովանդակությունը։ Այն ստորագրված մանիֆեստից կառուցում է նվազագույն World և SORA Nexus վիճակ, ճշգրիտ Kura հեշի նախածանցը քարտեզագրում միայն ընթերցման համար և չբացված թողնում վիճակի պատկերի World-ը, բլոկների հեշերի զանգվածը, գործարքների պատմությունը, ածանցյալ ինդեքսներն ու կայուն վերականգնման մատյանները։ Վիճակի պատկերի Merkle, կանոնական և իմաստային աուդիտները, պատմական բլոկների/վերջնականացման/SCCP համադրումը, Sumeragi ակտիվ բարձրության վերականգնումը, միավորման և հարցումների մատյանները, գոտու մանիֆեստի/համապատասխանության աղբյուրները, Kura-ի վրա հիմնված SoraFS արխիվները, պահպանման ռեկուրսիվ հաշվառումը և ոչ պարտադիր ծառայությունների համադրիչները մնում են հետաձգված։ Տեղային գործարքների ընդունումը, առաջարկները, քվեարկությունը, կանոնական գրառումները և օժանդակ արտադրողները մնում են անջատված։ Kura-ն ինքն է մերժում գրող գործընթացի մեկնարկը և կայուն փոփոխությունները․ մշակման շղթայի և FASTPQ-ի պահպանման հերթերը գործն անմիջապես մերժում են՝ այն պահելու կամ կոդավորելու փոխարեն։ Kura ընթերցման APIs-ը նաև անջատում են վերանորոգումն ու կայուն համաժամացման վարքագիծը․ ժամանակավոր ուղեկցող ֆայլերը հիմնական չեն դարձվում, բացակայող գոտու արտեֆակտները չեն հրապարակվում, իսկ առաջընթացի արգելքների համար fsync չի կատարվում։ Sumeragi-ն և գործարքների տարածումը չեն մեկնարկում։ Torii-ն տրամադրում է միայն առողջության, կենսունակության, պատրաստվածության, հանգույցների և կարգավորման գործողություններ․ API տարբերակի, կարգավիճակի, չափումների և բոլոր սովորական վիճակի/պատմության երթուղիները մնում են անհասանելի։ Պատրաստվածությունը մնում է անհասանելի մինչև Strict ռեժիմով վերագործարկումը։

`fast`-ն օգտագործեք միայն միջադեպի դեպքում։ Երբ ծառայությունը կայունանա, կանգնեցրեք հանգույցը, վերականգնեք `strict`-ը և վերագործարկեք, որպեսզի հետաձգված բոլոր ստուգումները և ինդեքսների վերակառուցումները կատարվեն, նախքան հանգույցը նորից կսկսի բլոկներ ստեղծել։ Fast ռեժիմը չի պահանջում հետաձգված միաձուլման լոգը և չի ստեղծում, վերանորոգում, կրճատում կամ ներմուծում կանոնիկ պահոց. չհրապարակված վերջնամասերը և օժանդակ վերականգնման սպասող փուլերն անտեսվում են՝ առանց կարդալու կամ փոխելու, և թողնվում Strict ռեժիմով վերականգնման համար։ Վիճակի պատկերի ներմուծված, միայն հեշերից բաղկացած ծագման գիծը մնում է անհասանելի։ Եթե ընթացիկ պատկերը բացակայում է կամ անվավեր է, գործարկումն անմիջապես ձախողվում է. Fast-ը երբեք չի անցնում դատարկ World-ից սկսելուն կամ պատմության վերարտադրմամբ վերակառուցմանը։

<param-table default-value=strict>
<template #type>

Տող, հնարավոր արժեքները՝

- `strict`՝ ամբողջական վավերացում և բլոկների սովորական ստեղծում
- `fast`՝ սահմանափակ արտակարգ գործարկում. հանգույցը բլոկներ չի ստեղծում մինչև Strict ռեժիմով վերագործարկումը

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Նշում է գրացուցակը[^paths], որտեղ պահվում են բլոկները։

Տե՛ս նաև՝ [`snapshot.store_dir`](#param-snapshot-store-dir)։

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

### Սկավառակի օգտագործում և պահպանման հուսալիություն {#kura-durability}

| Կարգավորում | Լռելյայն | Նշանակություն |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Բլոկների պահոցի համար սկավառակի առավելագույն տարածքը. `0`-ն նշանակում է առանց սահմանաչափի։ Env՝ `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched`-ը գրված տվյալները սկավառակ է մղում որոշակի պարբերությամբ, `always`-ը՝ գրելու յուրաքանչյուր գործողությունից հետո։ Env՝ `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched`-ի պարբերությունը։ Env՝ `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Դրոշակ, որը միացնում է նոր բլոկների տպումը տերմինալում։

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Տրամաբանական արժեք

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

## Հերթ {#queue}

### `queue.capacity` {#param-queue-capacity}

Հերթում սպասող գործարքների քանակի վերին սահմանը։

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

Մեկ օգտատիրոջ՝ հերթում սպասող գործարքների քանակի վերին սահմանը։

Այս ընտրանքն օգտագործեք հաճախականությունը սահմանափակելու համար։

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

Այս ժամանակից հետո գործարքը կհեռացվի, եթե դեռ հերթում է։

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Հերթի այլ սահմանաչափեր {#queue-other}

| Կարգավորում | Լռելյայն | Նշանակություն |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Հերթագրված գործարքների համար գնահատված հիշողությունը |
| `queue.expired_cull_interval_ms` | `1_000` | Ժամկետանց գործարքների ստուգումների միջև ժամանակը |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Խորհրդարանի ստուգված անանուն քվեաթերթիկներ, որոնք սպասում են բլոկի։ Դրանք չեն օգտագործում `queue.capacity`-ն |

## Sumeragi {#sumeragi}

Sumeragi-ն [կոնսենսուսի](/hy/blockchain/consensus.md) մեխանիզմն է։ Կոնսենսուսի ռեժիմը, բլոկների ստեղծման պարբերականությունը, կոմիտեն և քվորումը որոշվում են գենեզիսով և մատյանով։ Այստեղի կարգավորումները կառավարում են միայն տեղային հանգույցը։

### `sumeragi.role` {#param-sumeragi-role}

Ինչ է անում հանգույցը կոնսենսուսում։

<param-table default-value=validator>
<template #type>

Տող, հնարավոր արժեքները՝

- `validator`՝ մասնակցում է բլոկների կառուցմանը և քվեարկությանը
- `observer`՝ ստանում է բլոկները և չի քվեարկում

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Բանալիների անվտանգություն {#sumeragi-key-safety}

Վալիդատորը երբեք չպետք է նույն քայլի համար ստորագրի երկու տարբեր ձայն։ Այս ֆայլերը կանխում են դա վերագործարկումից հետո։ Մի վերականգնեք դրանք պահուստային պատճենից։

| Կարգավորում | Լռելյայն | Նշանակություն |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir`-ի կողքին, `<name>-sumeragi-records` անունով | Գրառում այն մասին, թե ինչ է ստորագրել կոնսենսուսի յուրաքանչյուր բանալի։ Պետք է լինի `kura.store_dir`-ից դուրս |
| `sumeragi.installation_log` | `kura.store_dir`-ի կողքին, `<name>-sumeragi-installation.log` անունով | Այս հանգույցում տեղադրված բանալիների գրառում։ Պետք է լինի `records_dir`-ից դուրս |
| `sumeragi.retired_keys` | դատարկ | Կոնսենսուսի հին բանալիները փոխարինումից հետո։ Դրանք ընդմիշտ պահեք ցանկում |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Կոնսենսուսի բանալիների ընդունվող ալգորիթմներ |
| `sumeragi.keys.activation_lead_blocks` | `1` | Նոր բանալու հրապարակման և օգտագործման միջև բլոկների նվազագույն քանակը |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Բլոկներ, որոնց ընթացքում հին և նոր բանալիները միաժամանակ վավեր են |

### Ժամանակային արժեքների վերասահմանում {#sumeragi-timing}

Հանգույցն այս արժեքներն ընտրում է ըստ կոմիտեի չափի։ Սահմանեք որևէ արժեք միայն այն դեպքում, երբ չափումներով խնդիր եք հայտնաբերել։ Մեկնարկի ժամանակ հանգույցը ստուգում է ամբողջ հավաքածուն։

| Կարգավորում | Մինչև 9 անդամ | 10 և ավելի անդամ | Նշանակություն |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Ռաունդի ժամանակի առաջին սահմանաչափը |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Ռաունդի ժամանակի ամենաերկար սահմանաչափը |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Ժամանակ, որից հետո հանգույցը կրկին ուղարկում է իր ձայները |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Կարգավիճակի հաղորդագրությունների միջև ժամանակը պարապուրդի դեպքում |
| `sumeragi.build_timeout_ms` | `200` | `200` | Առաջնորդին բլոկ կառուցելու համար տրվող ժամանակը |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Ժամանակ, որից հետո բլոկի բացակայող մարմինը կրկին է պահանջվում |
| `sumeragi.sync_batch` | `64` | `64` | Գրառումների քանակը համաժամեցման մեկ հարցման մեջ |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Ժամանակ, որից հետո համաժամեցման հարցումը կրկնվում է |
| `sumeragi.max_observers` | `64` | `64` | Դիտորդներ, որոնց հանգույցը հետևում է |

## SORA Nexus {#nexus}

`[nexus]`-ը նկարագրում է ցանցի գոտիներն ու տվյալների տարածքները։ Այս բաժնի մեծ մասն ամրակայված է ստորագրված գենեզիսով, ուստի տարբեր արժեքներով հանգույցները հրաժարվում են մեկնարկել։ Փոխեք այն միայն բոլոր հանգույցների համար ընդհանուր ֆայլում։ Տե՛ս [Գոտիներ և տվյալների տարածքներ](/hy/blockchain/lanes-and-dataspaces.md)։

| Կարգավորում | Լռելյայն | Նշանակություն |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, դատարկ | Գոտիները ցանցի մեկնարկի պահին |
| `nexus.dataspace_catalog` | դատարկ | Տվյալների տարածքներ՝ բացի `universal`-ից |
| `nexus.routing_policy` | ներկառուցված | Կանոններ, որոնցով գործարքն ուղարկվում է գոտի |
| `nexus.autoscale.enabled` | `false` | Ավելացնել և հեռացնել գոտիներ՝ ըստ ծանրաբեռնվածության փոփոխության |
| `nexus.registry.manifest_directory` | չկա | Գոտիների մանիֆեստների ֆայլերի գրացուցակը |
| `nexus.compliance.enabled` | `false` | Ստուգել գոտու գործարքների համապատասխանությունը քաղաքականությանը |
| `nexus.storage.local_budget_bytes` | չկա | Սկավառակի ընդհանուր տարածքը բլոկների, վիճակի պատկերների և SoraFS տվյալների համար |

## SORA Nexus ատոմային մասնավոր փոխհաշվարկ {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]`-ը սահմանափակում է պահոցն ու հարցումները, որոնք մեկ հանգույցն օգտագործում է [գաղտնի վերջնահաշվարկի](/hy/get-started/atomic-private-settlement.md) համար։ Այս կարգավորումները չեն միացնում հնարավորությունը և չեն փոխում այն, ինչ ընդունում է շղթան։ Դա որոշում է շղթայում պահվող քաղաքականությունը։

| Կարգավորում | Լռելյայն | Նշանակություն |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Այս հանգույցում պահվող վերջնահաշվարկների գաղտնագրված գրառումները |
| `sidecar_max_total_bytes` | 3 GiB | Այդ գրառումների ընդհանուր չափը |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Գրառումներ, որոնք մեկ հովանավորը կարող է ունենալ մինչև վալիդատորների կողմից դրանց հավաստագրումը |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Այն գրառումների չափը, որոնք մեկ հովանավորը կարող է ունենալ մինչև վալիդատորների կողմից դրանց հավաստագրումը |
| `max_inflight_requests` | `32` | Միաժամանակ կատարվող՝ նույն տեսակի հարցումներ |
| `max_inflight_requests_per_account` | `8` | Մեկ հաշվի՝ միաժամանակ կատարվող հարցումներ |

## Վիճակի պատկեր {#snapshot}

Այս մոդուլը պատասխանում է [Գլոբալ վիճակի ներկայացման](/hy/blockchain/world#world-state-view-wsv) պատկերներն ընթերցելու և գրելու համար։

Վիճակի պատկերները պահում են Գլոբալ վիճակի ներկայացման սերիալացված հսկիչ կետ, որպեսզի հանգույցը կարողանա վերագործարկվել՝ առանց Kura-ի բոլոր բլոկները վերարտադրելու։ Kura-ն մնում է բլոկների մշտական պատմությունը և վերարտադրման ճշմարտության աղբյուրը, իսկ վիճակի պատկերներն արագացման միջոց են։ Գործարկվելիս Iroha-ն պատկերի մետատվյալները ստուգում է կազմաձևված շղթայի և պահված բլոկների հետ, նախքան որոշելը՝ բեռնել պատկերը, թե անցնել վերարտադրմանը։

::: tip Վիճակի պատկերների ջնջում

Եթե վիճակի պատկերների համակարգում ինչ-որ բան սխալ է, և ցանկանում եք պատկերների առումով սկսել մաքուր էջից, կարող եք հեռացնել [`snapshot.store_dir`](#param-snapshot-store-dir)-ով նշված գրացուցակը։

:::

### `snapshot.mode` {#param-snapshot-mode}

Վիճակի պատկերների համակարգի աշխատանքի ռեժիմը։

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

Տող, հնարավոր արժեքները՝

- `read_write`՝ Iroha-ն վիճակի պատկերներ է ստեղծում [`snapshot.create_every_ms`](#param-snapshot-create-every-ms)-ով սահմանված պարբերությամբ։ Գործարկվելիս Iroha-ն կարդում է գոյություն ունեցող պատկերը (եթե կա) և ստուգում, որ այն արդի է բլոկների պահոցի համեմատ։
- `readonly`՝ նման է `read_write`-ին, բայց Iroha-ն վիճակի պատկերներ չի ստեղծում։
- `disabled`՝ Iroha-ն ո՛չ նոր պատկերներ է ստեղծում, ո՛չ էլ գործարկվելիս կարդում է գոյություն ունեցողը։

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

Վիճակի պատկերների ստեղծման հաճախականությունը։

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Վիճակի պատկերների պահպանման գրացուցակը։ Եթե փոխում եք `kura.store_dir`-ը և այս կարգավորումը չեք նշում, հանգույցն օգտագործում է դրա ներսի `snapshot` գրացուցակը։

Տե՛ս նաև՝ [`kura.store_dir`](#param-kura-store-dir)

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

### Ստորագրում և չափ {#snapshot-signing}

| Կարգավորում | Լռելյայն | Նշանակություն |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | հանգույցի բանալի | Բանալի, որով ստորագրվում են վիճակի նոր պատկերները |
| `snapshot.verification_public_key` | հանգույցի բանալի | Բանալի, որով վիճակի պատկերը ստուգվում է նախքան հանգույցն այն կբեռնի |
| `snapshot.max_payload_bytes` | 1 GiB | Վիճակի ամենամեծ պատկերը, որը բեռնում է հանգույցը |

## Տելեմետրիա {#telemetry}

`telemetry_profile`-ը որոշում է, թե ինչ չափումներ է կատարում հանգույցը և որ երթուղիներն են դրանք տրամադրում։ `[telemetry]` բաժինն առանձին է և պարտադիր չէ։ Այն հանգույցի ախտորոշման տվյալներն ուղարկում է տելեմետրիայի արտաքին հավաքիչին։

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

Տող, հնարավոր արժեքները՝

- `disabled`՝ առանց տելեմետրիայի
- `operator`՝ մետրիկաների և կարգավիճակի երթուղիներ
- `extended`՝ `operator`, ինչպես նաև ավելի դանդաղ ու մանրամասն չափումներ
- `developer`՝ `operator`, ինչպես նաև մշակողների համար նախատեսված ելքային տվյալներ
- `full`՝ այն ամենը, ինչ աջակցում է տվյալ կառուցվածքը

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

Տելեմետրիայի հավաքիչի WebSocket URL-ը։ Այն պետք է սկսվի `ws://`-ով կամ `wss://`-ով։

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

Վերամիանալուց առաջ սպասելու նվազագույն ժամանակահատվածը։

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

2-ի առավելագույն աստիճանացույցը, որն օգտագործվում է վերամիացումների միջև հապաղումն ավելացնելու համար։

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

Ֆայլի ուղին, որտեղ գրվում է մշակման տելեմետրիան

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Ծանուցումներ և ամբողջականություն {#telemetry-other}

| Կարգավորում | Լռելյայն | Նշանակություն |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | չկա | Ուղարկել ծանուցումները Telegram-ի զրույց։ Սահմանեք երկուսն էլ |
| `telemetry.telegram_min_level` | չկա | Ծանուցում առաջացնող նվազագույն մակարդակը, օրինակ՝ `WARN` |
| `telemetry_integrity.enabled` | `true` | Արտահանված գրառումները կապել հեշերով, որպեսզի բացակայող գրառումը տեսանելի լինի |
| `telemetry_integrity.state_dir` | չկա | Գրացուցակ, որտեղ հեշերի շղթան պահպանվում է վերագործարկումից հետո |

## Պահոց և կատարում {#storage-and-execution}

| Կարգավորում | Լռելյայն | Նշանակություն |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Հազվադեպ օգտագործվող վիճակը տեղափոխել սկավառակ |
| `tiered_state.cold_store_root` | չկա | Այդ վիճակի գրացուցակը |
| `pipeline.workers` | `0` | Գործարքները նախապատրաստող հոսքուղիներ. `0`-ի դեպքում ընտրում է հանգույցը |
| `pipeline.parallel_apply` | `true` | Չհակասող գործարքները կիրառել զուգահեռաբար |
| `concurrency.scheduler_max_threads` | `0` | Պլանավորիչի հոսքուղիների առավելագույն քանակը. `0`-ն օգտագործում է բոլոր պրոցեսորները։ Env՝ `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Օգտագործել ապարատային արագացում, երբ այն հասանելի է։ Առանց դրա արդյունքները նույնն են |
| `accel.max_gpus` | չկա | Հանգույցի օգտագործած GPU-ների առավելագույն քանակը. `0`-ի դեպքում չի օգտագործվում ոչ մեկը |
| `norito.max_archive_len` | 1 GiB | Norito-ի ամենամեծ արխիվը, որը կարդում է հանգույցը։ Env՝ `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | Պրոցեսորի հրահանգներ SM ալգորիթմների համար՝ `auto`, `force-enable` կամ `force-disable`։ Env՝ `CRYPTO_SM_INTRINSICS` |

Ալգորիթմները, որոնցով հաշիվները կարող են ստորագրել, որոշվում են գենեզիսով, ոչ թե `[crypto]`-ով։

## Ցանցային ժամանակ {#nts}

`[nts]`-ը համեմատում է հանգույցների ժամացույցները։ Այն չի փոխում կոնսենսուսը կամ բլոկների ժամանակադրոշմները։

| Կարգավորում | Լռելյայն | Նշանակություն |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Ժամացույցի նմուշառումների միջև ժամանակը |
| `nts.max_offset_ms` | `1_000` | Ժամացույցների տարբերությունը, որի դեպքում հանգույցը հաղորդում է խնդրի մասին։ Env՝ `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn`-ը խնդիրը գրանցում է լոգում, իսկ `reject`-ը նաև մերժում է ցանցային ժամանակից կախված գործարքները։ Env՝ `NTS_ENFORCEMENT_MODE` |

## Ծառայությունների բաժիններ {#services}

Այս բաժիններից յուրաքանչյուրը կազմաձևում է մեկ ոչ պարտադիր ծառայություն։ Ծառայությանն անհրաժեշտ կարգավորումների համար անցեք հղումով։

| Բաժին | Լռելյայն | Նշանակություն | Լրացուցիչ տեղեկություններ |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | Անջատված | Ֆայլերի պահպանում, ամրացում և դարպաս | [SoraFS](/hy/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Միացման կամ անջատման կարգավորում չկա. հետևում է մատյանին | Հոսթավորվող հավելվածներ և Inrou վիրտուալ մեքենաներ | [Soracloud](/hy/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Միացված | Norito հոսքային փոխանցման բանալիներ և աշխատաշրջանների ֆայլեր | [Norito հոսքային փոխանցում](/hy/reference/norito.md#norito-streaming) |
| `[gov]` | Ամրակայված է գենեզիսով | Քվեարկության ակտիվներ, գրավներ, կոմիտեների չափեր և քվեարկության ժամկետներ | [Կառավարում](/hy/blockchain/governance.md) |
| `[oracle]` | Ամրակայված է գենեզիսով | Օրակուլների պարգևներ, տույժեր և հաստատումների քանակներ | [Կազմաձևման սկզբնական կոդ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | Սահմանվում է `confidential.enabled`-ով | Գաղտնի ակտիվներ և ապացույցների ստուգումներ | [Անանուն գործարքներ](/hy/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | Անջատված, եթե վերջնակետեր նշված չեն | Ռիսկերի գնահատման արտաքին ծառայություններ | [Խարդախությունների մշտադիտարկում](/hy/guide/security/fraud-monitoring.md) |
| `[sccp]` | Միացված | Միջշղթայական կլիենտները սպասարկող ծառայություն | [Կազմաձևման սկզբնական կոդ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute`-ն անջատված է | Հաշվարկային կանչեր և բովանդակության երթուղիներ | [Կազմաձևման սկզբնական կոդ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
