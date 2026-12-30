---
translation_locale: ka
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# კონფიგურაციის პარამეტრები {#configuration-parameters}

ამ გვერდზე ჩამოთვლილია `iroha3d` კვანძის პარამეტრები. კვანძების უმეტესობა მხოლოდ თავის მისამართებსა და გასაღებებს აყენებს, რადგან ყველა სხვა პარამეტრს ნაგულისხმევი მნიშვნელობა აქვს. ფაილების დაწერისა და გაერთიანების წესის გასაცნობად ჯერ წაიკითხეთ [Iroha-ს კონფიგურაცია](./index.md).

- სახელი, მაგალითად `torii.address`, ნიშნავს გასაღებს `address` ცხრილში `[torii]`.
- **Env** გარემოს ცვლადს ასახელებს. `--config`-ით გაშვებული კვანძი მას უგულებელყოფს.
- კვანძი უარყოფს ფაილს, რომელიც უცნობ გასაღებს შეიცავს.
- ეს პარამეტრები ერთი კვანძისთვის ლოკალურია. წესები, რომლებიც ყველა ვალიდატორს საერთო უნდა ჰქონდეს, მაგალითად ბლოკების შექმნის რიტმი, [გენეზისის ბლოკიდან](/ka/reference/genesis.md) მოდის.

სერვისების ზოგიერთ სექციას ბევრად მეტი გასაღები აქვს, ვიდრე ამ გვერდზეა ნაჩვენები. ყველა მათგანს [კონფიგურაციის საწყისი კოდი](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) განსაზღვრავს.

[[toc]]

## ძირეული დონე {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

ჯაჭვის სახელი. ქსელის ყველა კვანძი ერთსა და იმავე მნიშვნელობას იყენებს და ის გენეზისის ხელმოწერილ ბლოკს უნდა ემთხვეოდეს.

`chain` ველში მიუთითეთ ოპერატორის მიერ არჩეული `ChainId`. გამოიყენეთ 1-დან 128-მდე ASCII სიმბოლო რეგისტრის გათვალისწინებით. პირველი და ბოლო სიმბოლო უნდა იყოს ასო ან ციფრი. მათ შორის ასევე დასაშვებია `.`, `_`, `:`, `-`.

ტრანზაქციები ამ მნიშვნელობას არ შეიცავს. ისინი შეიცავს [ქსელის ID-ს](#param-genesis-expected-hash), რომელიც გენეზისის ბლოკის ჰეშია, ამიტომ ერთი ქსელისთვის ხელმოწერილი ტრანზაქცია სხვა ქსელში არ მოქმედებს.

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

კვანძის საჯარო გასაღები. ის უნდა იყოს ML-DSA-65 ან BLS-normal გასაღები და ქსელის ყველა ვალიდატორი ერთსა და იმავე ალგორითმს იყენებს.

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

კვანძის პირადი გასაღები. ის `public_key`-ს უნდა შეესაბამებოდეს.

დააყენეთ ზუსტად ერთი: `private_key` ან [`private_key_file`](#param-private-key-file). გასაღების ფაილის წყალობით საიდუმლო კონფიგურაციაში არ ხვდება.

<param-table env="PRIVATE_KEY">
<template #type>

სტრიქონი, პირადი გასაღების multihash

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

ფაილი, რომელიც კვანძის პირად გასაღებს შეიცავს და სხვას არაფერს. მისი წაკითხვა მხოლოდ კვანძის პროცესის მფლობელს უნდა შეეძლოს.

როცა [`data_dir`](#param-data-dir) დაყენებულია, გასაღები კი კონფიგურაციაში მითითებული არ არის, კვანძი იყენებს `<data_dir>/secrets/validator.key`-ს.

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

კვანძის დირექტორია. მდგომარეობის გზები, რომლებსაც ფაილი არ აყენებს, `<data_dir>/state/`-ში თავსდება, გასაღებების ფაილები კი `<data_dir>/secrets/`-ში. ფარდობითი გზა იმ ფაილის დირექტორიიდან იწყება, რომელიც მას აყენებს.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

რიცხვი, რომელიც [ანგარიშების მისამართების](/ka/reference/i105.md) პრეფიქსს ირჩევს. გამოიყენეთ `753` Minamoto-სთვის, `369` Taira-სთვის ან სხვა მნიშვნელობა საკუთარი ქსელისთვის. ქსელის ყველა კვანძმა და კლიენტმა ერთი და იგივე მნიშვნელობა უნდა გამოიყენოს.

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

წინასწარ განსაზღვრული სანდო კვანძების სია.

ყველა მათგანი კონსენსუსის იმავე ალგორითმს უნდა იყენებდეს, რომელსაც ეს კვანძი იყენებს: ML-DSA-65-ს ან BLS-normal-ს. თითოეული ვალიდატორისთვის დაამატეთ შესაბამისი [`trusted_peers_pop`](#param-trusted-peers-pop) ჩანაწერიც.

<param-table env="TRUSTED_PEERS">
<template #type>

კვანძების სტრიქონების მასივი. როცა P2P მისამართი ცნობილია, `PUBLIC_KEY@ADDRESS` გამოიყენეთ; მხოლოდ `PUBLIC_KEY`-იც მიიღება და მაშინ კვანძის მისამართი კვანძებს შორის გავრცელებული შეტყობინებებიდან დგინდება.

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

გასაღების ფლობის მტკიცებულებები სანდო კვანძებისთვის, რომლებიც ვალიდატორებია. მტკიცებულება აჩვენებს, რომ ვალიდატორი თავისი საჯარო გასაღების შესაბამის პირად გასაღებს ფლობს. სანდო კვანძი, რომელსაც ასეთი ჩანაწერი არ აქვს, დამკვირვებელი კვანძია: ის ჯაჭვს მიჰყვება, მაგრამ ხმას არ აძლევს.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

ობიექტების მასივი ველებით `public_key` და `pop_hex`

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

### სხვა ძირეული პარამეტრები {#root-other}

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | მიიღება კვანძის გასაღებიდან | Ed25519 გასაღები, რომლითაც კვანძი SoraNet-ის სატრანსპორტო კავშირის დამყარებისას იდენტიფიცირდება |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | მიიღება კვანძის გასაღებიდან | ამ გასაღების პირადი ნაწილი; დააყენეთ მაქსიმუმ ერთი |
| `telemetry_profile` | `operator` | იხ. [ტელემეტრია](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | კვანძის გაჩერება მისი სტანდარტული შესასვლელის დახურვისას. მხოლოდ პროგრამისთვის, რომელიც კვანძს ზედამხედველობს |

## გენეზისი {#genesis}

პირველად და ხელახალი გაშვებისას საჭიროა გენეზისის ნდობის ფესვის ზუსტად ერთი წყარო: `genesis.expected_hash` ან `genesis.expected_hash_file`. გენერირებული კვანძის კონფიგურაციები მეორეს იყენებს და ხელმოწერილ ბლოკთან მდებარე `genesis.expected_hash`-ს უთითებს. გენერირებული პროფილის კოპირებისას ეს ბმა შეინარჩუნეთ.

### `genesis.file` {#param-genesis-file}

გენეზისის ხელმოწერილი ბლოკის შიგთავსის ფაილის გზა, რომელსაც `kagami genesis sign` ქმნის. გენერირებული პროფილები მას, როგორც წესი, Norito-ს `.nrt` ფაილად წერს.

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

გენეზისის გასაღებების წყვილის საჯარო გასაღები.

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

ფაილი, რომელიც ქსელის ID-ს, ანუ გენეზისის ხელმოწერილი ბლოკის ჰეშს შეიცავს. Kagami მას გენეზისის ხელმოწერისას წერს. კვანძი არ გაეშვება, თუ მის გენეზისის ბლოკს ან შენახულ ჯაჭვს სხვა ჰეში აქვს.

კვანძს ყოველი გაშვებისას ეს პარამეტრი ან [`genesis.expected_hash`](#param-genesis-expected-hash) სჭირდება.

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

თავად ქსელის ID, იმ ფაილისთვის, რომელიც სხვა ფაილზე არ უნდა მიუთითებდეს. დააკოპირეთ სრული მნიშვნელობა, რომელსაც Kagami წერს, მისი `hash:` პრეფიქსითა და საკონტროლო ჯამით.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

გენეზისის ხელმოუწერელი მანიფესტის არასავალდებულო გზა. გაშვებისას კვანძი მას გენეზისის ხელმოწერილ ბლოკს ადარებს.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## ქსელი {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

კვანძებს შორის კავშირის მისამართი კონსენსუსისა (sumeragi) და ბლოკების სინქრონიზაციისთვის (block_sync).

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

კვანძებს შორის კავშირის მისამართი (გარე, როგორც მას სხვა კვანძები ხედავენ).

დაკავშირებულ კვანძებს გადაეცემა, რომ მათ ის სხვა კვანძებს გაუზიარონ.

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

კვანძების უდიდესი რაოდენობა, რომლებიც ბლოკების სინქრონიზაციის ერთ შეტყობინებას იღებს.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

დროის ინტერვალი ბლოკების სინქრონიზაციის შეტყობინებებს შორის. უმოკლესი ინტერვალი 100 მილიწამია, უგრძესს კი `network.block_gossip_max_period_ms` აყენებს (ნაგულისხმევად 30 წამი).

უფრო ხშირი გავრცელება სინქრონიზაციის დროს ამცირებს, მაგრამ შეიძლება ქსელი გადატვირთოს.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

ტრანზაქციების მაქსიმალური რაოდენობა კვანძებს შორის გავრცელების ერთ ჯგუფურ შეტყობინებაში; დასაშვებია 512-მდე.

უფრო მცირე ზომა სინქრონიზაციას ახანგრძლივებს, მაგრამ სასარგებლოა, თუ პაკეტების დიდი დანაკარგი გაქვთ.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

პერიოდი, რომლის გასვლის შემდეგ მომლოდინე ტრანზაქციები კვანძებს ხელახლა ეგზავნება. ახალი ტრანზაქცია მაშინვე იგზავნება და ამ პერიოდს არ ელოდება.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

დრო, რომლის შემდეგაც უმოქმედო კვანძთან კავშირი წყდება.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### კავშირების ლიმიტები და წვდომა {#network-limits}

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | ლიმიტის გარეშე | კვანძების ერთდროული შემომავალი კავშირები |
| `network.max_total_connections` | ჩაშენებული ლიმიტი | კვანძების ყველა ერთდროული კავშირი |
| `network.preauth_timeout_ms` | `30_000` | დრო, რომელშიც ახალმა კავშირმა თავისი იდენტობა უნდა დაამტკიცოს |
| `network.preauth_max_connections_per_ip` | `8` | ერთი IP მისამართის კავშირები, რომლებსაც იდენტობა ჯერ არ დაუმტკიცებია |
| `network.dial_timeout_ms` | `5_000` | გამავალი კავშირის ერთი მცდელობის დროის ლიმიტი |
| `network.allowlist_only` | `false` | მხოლოდ იმ კვანძების მიღება, რომელთა გასაღები `network.allow_keys`-შია |
| `network.allow_keys`, `network.deny_keys` | ცარიელი | კვანძების საჯარო გასაღებები, რომლებიც მიიღება ან უარიყოფა |
| `network.allow_cidrs`, `network.deny_cidrs` | ცარიელი | IP მისამართების დიაპაზონები, რომლებიც მიიღება ან უარიყოფა |
| `network.max_frame_bytes` | დაახლოებით 32 MiB | უდიდესი დაშიფრული შეტყობინება. Env: `P2P_MAX_FRAME_BYTES` |

### ტრანსპორტი და რელეები {#network-transport}

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | დატოვეთ `false`. კვანძები ერთმანეთს TLS-ით TCP-ს მეშვეობით უკავშირდება და `true` მნიშვნელობით კვანძი არ გაეშვება. Env: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | მცირე TCP პაკეტების დაუყოვნებლივ გაგზავნა. Env: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | არ არის | პროქსი კვანძების გამავალი კავშირებისთვის |
| `network.relay_mode` | `disabled` | გადაცემა კვანძებისთვის, რომლებიც ერთმანეთს ვერ უკავშირდება: `disabled`, `hub`, `spoke` ან `assist` |
| `network.relay_hub_addresses` | ცარიელი | რელეს ცენტრალური კვანძები, რომლებსაც `spoke` ან `assist` კვანძი უკავშირდება |
| `network.soranet_vpn.enabled` | `false` | SoraNet-ის VPN სერვისი. იხ. [SoraNet](/ka/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

მისამართი, რომელზეც Torii სერვერმა უნდა მოუსმინოს და რომელზეც კლიენტები მოთხოვნებს აგზავნიან.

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

ბაიტების მაქსიმალური რაოდენობა მოთხოვნის ნედლ ტანში, რომელსაც [Torii-ს ენდპოინტები](/ka/reference/torii-endpoints.md) იღებს.

ეს ლიმიტი DOS შეტევების თავიდან ასაცილებლად გამოიყენება.

<param-table>
<template #type>

რიცხვი (ბაიტებში)

</template>
<template #default-value>

`64_000_000` (64 მილიონი ბაიტი)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

დრო, რომლის განმავლობაშიც მოთხოვნა საცავში რჩება, თუ მას არავინ მიმართავს.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

მოქმედი მოთხოვნების რაოდენობის ზედა ზღვარი.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

ერთი მომხმარებლის მოქმედი მოთხოვნების რაოდენობის ზედა ზღვარი.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### მოთხოვნების ლიმიტები {#torii-limits}

სიხშირის ლიმიტები, რომლებსაც „ძალიან მაღალი“ აწერია, ჩვეულებრივ გამოყენებას არ ანელებს. საჯარო კვანძისთვის უფრო დაბალი მნიშვნელობები დააყენეთ.

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | ერთდროული TCP კავშირები |
| `torii.transport.http.max_connections_per_ip` | `64` | TCP კავშირები ერთი IP მისამართიდან |
| `torii.transport.http.max_streams_per_client` | `32` | ერთი კლიენტის მოვლენების ნაკადები და WebSocket სესიები |
| `torii.transport.trusted_proxy_cidrs` | ცარიელი | უკუპროქსიები, რომელთა `X-Forwarded-For` სათაური კლიენტის მისამართს იძლევა |
| `torii.preauth_rate_per_ip_per_sec` | ძალიან მაღალი | მოთხოვნები წამში ერთი IP მისამართიდან |
| `torii.query_rate_per_authority_per_sec` | ძალიან მაღალი | წაკითხვის მოთხოვნები წამში ერთი ანგარიშიდან |
| `torii.tx_rate_per_authority_per_sec` | ძალიან მაღალი | ტრანზაქციები წამში ერთი ანგარიშიდან |
| `torii.query_max_inflight` | `256` | წაკითხვის მოთხოვნები, რომლებიც ერთდროულად სრულდება |
| `torii.query_heavy_max_inflight` | `64` | წაკითხვის მძიმე მოთხოვნები, რომლებიც ერთდროულად სრულდება |
| `torii.app_api_default_list_limit` | `100` | სტრიქონები სიის პასუხში, როცა კლიენტი ლიმიტს არ აყენებს |
| `torii.app_api_max_list_limit` | `500` | სტრიქონების უდიდესი რაოდენობა, რომლის მოთხოვნაც კლიენტს შეუძლია |
| `torii.events_buffer_capacity` | `10_000` | მოვლენები, რომლებიც ნაკადის ნელი კლიენტებისთვის ინახება |
| `torii.ws_message_timeout_ms` | `10_000` | ერთი WebSocket შეტყობინების დროის ლიმიტი |

### ავთენტიფიკაცია {#torii-auth}

მოთხოვნის სათაურებისთვის იხილეთ [ავთენტიფიკაცია მოკლედ](/ka/reference/torii-endpoints.md#authentication-at-a-glance).

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | ოპერატორის ხელმოწერილი მოთხოვნების მიღება |
| `torii.operator_signatures.allow_node_key` | `true` | კვანძის გასაღებით ხელმოწერილი მოთხოვნების მიღება |
| `torii.operator_signatures.allowed_public_keys` | ცარიელი | ოპერატორების სხვა საჯარო გასაღებები |
| `torii.operator_auth.enabled` | `false` | დამატებით ოპერატორის სესიის მოთხოვნა, რომელიც წვდომის გასაღებით (WebAuthn) იწყება. სესია მოთხოვნის ხელმოწერას ვერ ანაცვლებს |
| `torii.operator_auth.tokens` | ცარიელი | ტოკენები, რომლებითაც პირველი წვდომის გასაღების რეგისტრაცია შეიძლება |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | არ არის | დომენი და ვებმისამართები წვდომის გასაღებებისთვის |
| `torii.app_auth_max_clock_skew_secs` | `60` | საათების დასაშვები სხვაობა ანგარიშის ხელმოწერილი მოთხოვნებისთვის |
| `torii.app_auth_nonce_ttl_secs` | `300` | რამდენ ხანს ახსოვს კვანძს მოთხოვნის ერთჯერადი რიცხვი. უნდა აღემატებოდეს საათების გაორმაგებულ სხვაობას |
| `torii.require_api_token` | `false` | აპლიკაციების მარშრუტებისთვის API ტოკენის მოთხოვნა |
| `torii.api_tokens` | არ არის | API ტოკენები, რომლებიც მიიღება |

### სერვისები {#torii-services}

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | ფაილები, რომლებსაც Torii ინახავს, მაგალითად დანართები და ვებჰუკების რიგები |
| `torii.transport.https.address` | არ არის | დამატებითი HTTPS მისამართი კავშირების მისაღებად. იმავე ცხრილში დააყენეთ `certificate_chain` და `private_key` |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, ცარიელი | სხვა დომენების ვებგვერდები, რომლებსაც Torii-ს გამოძახება შეუძლია |
| `torii.mcp.enabled` | `true` | მარშრუტი `/v1/mcp` AI აგენტებისთვის |
| `torii.mcp.profile` | `read_only` | ხელსაწყოები, რომლებსაც აგენტები იყენებენ: `read_only`, `writer` ან `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect-ის საფულის სესიები. Env: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | ვებჰუკების მარშრუტები. Env: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | პუშ-შეტყობინებები მობილურზე |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 საგადახდო შეტყობინებები. Env: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | დანართების მტკიცებულებების შემოწმება ფონურ რეჟიმში. Env: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | კლიენტები, რომლებსაც Norito ტანების გამოყენება შეუძლიათ. იხ. [Norito](/ka/reference/norito.md) |
| `torii.account_onboarding` | არ არის | ცხრილი, რომელიც კვანძს ანგარიშების შექმნის საფასურის გადახდის საშუალებას აძლევს |
| `torii.faucet` | არ არის | ცხრილი, რომლის მიხედვითაც ახალ ანგარიშებს სატესტო აქტივები ეგზავნება |

## ჟურნალირება {#logger}

### `logger.level` {#param-logger-level}

ჟურნალის _ზოგადი_ დეტალურობა (დაზუსტებული კონფიგურაცია იხილეთ [`logger.filter`](#param-logger-filter)-ში).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

სტრიქონი, შესაძლო მნიშვნელობებია:

- `TRACE`: ყველა მოვლენა, მათ შორის დაბალი დონის ოპერაციები.
- `DEBUG`: გამართვის დონის შეტყობინებები, სასარგებლო დიაგნოსტიკისთვის.
- `INFO`: ზოგადი საინფორმაციო შეტყობინებები.
- `WARN`: გაფრთხილებები, რომლებიც შესაძლო პრობლემებზე მიუთითებს.
- `ERROR`: შეცდომები, რომლებიც ჩვეულებრივ მუშაობას არღვევს, მაგრამ გაგრძელების საშუალებას ტოვებს.

აირჩიეთ დონე, რომელიც თქვენს შემთხვევას ყველაზე უკეთ შეეფერება. ჟურნალის სხვადასხვა დონის გამოყენების დამატებითი დეტალები იხილეთ [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels)-ზე.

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

ჟურნალის დაზუსტებული ფილტრები [`logger.level`](#param-logger-level)-ის დამატებით. საშუალებას იძლევა, ჟურნალის დეტალურობა ყოველი _სამიზნისთვის_ ცალკე დაარეგულიროთ.

<param-table type=string env=LOG_FILTER>
<template #type>

სტრიქონი, რომელიც მძიმით გამოყოფილი ერთი ან მეტი დირექტივისგან შედგება. ყოველ დირექტივას შეიძლება ჰქონდეს დეტალურობის შესაბამისი მაქსიმალური _დონე_, რომელიც რთავს (ანუ _ირჩევს_) შესაბამის დროის მონაკვეთებსა (span) და მოვლენებს. Iroha ნაკლებად შემზღუდველ დონეებს (როგორიცაა `trace` ან `info`) უფრო დეტალურად მიიჩნევს, ვიდრე უფრო შემზღუდველ დონეებს (როგორიცაა `error` ან `warn`).

ზოგადად, დირექტივების სინტაქსი რამდენიმე ნაწილისგან შედგება:

```
target[span{field=value}]=level
```

დამატებითი დეტალები იხილეთ [`tracing-subscriber`-ის დოკუმენტაციაში](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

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

::: info ერთობლივი მუშაობა [`logger.level`](#param-logger-level)-თან

`logger.filter` [`logger.level`](#param-logger-level)-თან _ერთად_ მუშაობს და არცერთი მათგანი მეორეს არ ცვლის.

მაგალითად, თუ `logger.level` არის `INFO`, ხოლო `logger.filter` არის `iroha_core=debug`, საბოლოო ფილტრების ნაკრები იქნება `info,iroha_core=debug` (ანუ `info` ყველა მოდულისთვის და `debug` `iroha_core`-ისთვის).

:::

### `logger.format` {#param-logger-format}

ჟურნალების ფორმატი.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

სტრიქონი, შესაძლო მნიშვნელობებია:

- `full`: ნაგულისხმევი ფორმატირება. ყოველი მოვლენისთვის ადამიანისთვის წასაკითხ ერთსტრიქონიან ჩანაწერს ბეჭდავს, სადაც მოვლენის ფორმატირებულ წარმოდგენას წინ დროის მიმდინარე მონაკვეთის (span) კონტექსტი უძღვის.
- `compact`: ნაგულისხმევი ფორმატირების ვარიანტი, რომელიც მოკლე სტრიქონებისთვის არის ოპტიმიზებული. დროის მიმდინარე მონაკვეთის (span) კონტექსტის ველები მოვლენის ფორმატირებულ ველებს ემატება, მონაკვეთების სახელები კი არ ჩანს; დეტალურობის დონე ერთ სიმბოლომდეა შემოკლებული.
- `pretty`: ბეჭდავს მეტისმეტად გაფორმებულ მრავალსტრიქონიან ჩანაწერებს, რომლებიც ადამიანისთვის წასაკითხად არის ოპტიმიზებული. ის უპირველეს ყოვლისა განკუთვნილია ლოკალური შემუშავებისა და გამართვისთვის ან ბრძანების სტრიქონის აპლიკაციებისთვის, სადაც ჟურნალების ავტომატური ანალიზი და კომპაქტური შენახვა ნაკლებად მნიშვნელოვანია, ვიდრე წაკითხვადობა და ვიზუალური მხარე.
- `json`: ბეჭდავს ახალი სტრიქონით გამოყოფილ JSON ჩანაწერებს. ის განკუთვნილია საწარმოო გარემოსთვის, სადაც ანალიზისა და დათვალიერების ინსტრუმენტები სტრუქტურირებულ ჟურნალებს JSON-ის სახით იღებს. JSON გამონატანი ადამიანისთვის წასაკითხად ოპტიმიზებული არ არის.

დამატებითი დეტალები და გამონატანის ნიმუშები იხილეთ [`tracing-subscriber`-ის დოკუმენტაციაში](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html).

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

ტერმინალის გამოსავალში ANSI ფერების გამოყენება. `iroha3d` ამ მნიშვნელობას ყოველთვის თავისი პარამეტრით [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) ანაცვლებს, ამიტომ ამის ნაცვლად ის დააყენეთ.

## Kura {#kura}

_Kura_ არის Iroha-ს მუდმივი შენახვის ძრავა (იაპონურად ნიშნავს _საწყობს_).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

მეხსიერებაში მაქსიმუმ ბოლო N ბლოკი შეინახება.

უფრო ძველი ბლოკები მეხსიერებიდან ამოიშლება და საჭიროებისას დისკიდან ჩაიტვირთება.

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

Kura-ს ინიციალიზაციის რეჟიმი. `strict` ჩვეულებრივი და ნაგულისხმევი რეჟიმია: კვანძის გააქტიურებამდე ის ამოწმებს კანონიკურ ისტორიას, აღდგენის არტეფაქტებს, დამხმარე ინდექსებსა და საცავის აღრიცხვას.

`fast` შეზღუდული მომსახურების საგანგებო რეჟიმია, რომელიც ოპერატორს სისტემის მდგომარეობის ხილვადობას უბრუნებს, როცა გაშვებისას სრულმა აუდიტმა შეიძლება მომსახურების შეწყვეტა გამოიწვიოს. მას სჭირდება საცავი, რომელიც მანამდე `strict`-ით იყო ინიციალიზებული, და სნეპშოტის მიმდინარე თაობა, რომელიც ზუსტად ხუთ არტეფაქტს შეიცავს: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` და `snapshot.merkle.json`. დომენით გამიჯნული ოპერატორის ხელმოწერა აკავშირებს შიგთავსის გამოცხადებულ დაიჯესტსა და შეზღუდული ზომის მანიფესტს; მანიფესტი კი აკავშირებს შიგთავსის სიგრძეს, ჯაჭვისა და ქსელის იდენტობას, ბოლო სიმაღლესა და ჰეშს, SCCP პოლიტიკის ჰეშსა და იმას, არსებობს თუ არა საწყისი წარმომავლობა (bootstrap lineage). Fast უარყოფს საწყის წარმომავლობას და Kura-ს მუდმივი საცავიდან მოითხოვს ნიშნულის, რაოდენობისა და ბოლო ბლოკის ზუსტად იმავე საზღვარს. პირველი ვერსიის კვანძები ზუსტად ამ ხუთ არტეფაქტს იღებს და არტეფაქტების ნებისმიერ სხვა რაოდენობას ან ფაილების სახელების სხვა ნაკრებს უარყოფს.

Fast აღრიცხავს ამ ხუთ სახელს და დატვირთვისა და Merkle ფაილებს მეტამონაცემებით აკავშირებს, მაგრამ მათ შიგთავსს არ კითხულობს, არ ჰეშავს, არ აანალიზებს და არ დეკოდირებს. ხელმოწერილი მანიფესტიდან ის მინიმალურ World და SORA Nexus მდგომარეობას აგებს, ზუსტ Kura ჰეშის პრეფიქსს მხოლოდ წასაკითხად ასახავს და გაუხსნელს ტოვებს მდგომარეობის ასლის World-ს, ბლოკების ჰეშების მასივს, ტრანზაქციის ისტორიას, წარმოებულ ინდექსებსა და აღდგენის მდგრად ჟურნალებს. გადადებულია Merkle, კანონიკური და სემანტიკური მდგომარეობის ასლის აუდიტები, ისტორიული ბლოკების/საბოლოო დადასტურების/SCCP შეჯერება, Sumeragi აქტიური სიმაღლის აღდგენა, გაერთიანებისა და მოთხოვნის ჟურნალები, არხის მანიფესტისა და შესაბამისობის წყაროები, Kura-ზე დაფუძნებული SoraFS არქივები, საცავის რეკურსიული აღრიცხვა და არასავალდებულო სერვისების შეჯერება. ლოკალური ტრანზაქციის დაშვება, წინადადებები, ხმის მიცემა, კანონიკური ჩაწერები და დამხმარე მწარმოებლები გამორთული რჩება. თავად Kura უარყოფს ჩამწერის გაშვებასა და მდგრად ცვლილებებს; დამუშავების ჯაჭვისა და FASTPQ მდგრადი შენახვის რიგები სამუშაოს შენარჩუნებისა ან კოდირების ნაცვლად დაუყოვნებლივ უარყოფს. Kura წაკითხვის APIs ასევე თიშავს შეკეთებისა და მდგრადობის სინქრონიზაციის ქცევას: დროებითი დამხმარე ფაილები ძირითადად არ გადაიქცევა, დაკარგული არხის არტეფაქტები არ ქვეყნდება და პროგრესის ბარიერები fsync-ით არ სინქრონდება. Sumeragi და ტრანზაქციის გავრცელება არ ეშვება. Torii მხოლოდ ჯანმრთელობის, სიცოცხლისუნარიანობის, მზადყოფნის, კვანძისა და კონფიგურაციის ოპერაციებს გთავაზობთ; API ვერსია, სტატუსი, მეტრიკები და ყველა ჩვეულებრივი მდგომარეობის/ისტორიის მარშრუტი მიუწვდომელია. მზადყოფნა Strict რეჟიმში ხელახალ გაშვებამდე მიუწვდომელი რჩება.

`fast` მხოლოდ ინციდენტისას გამოიყენეთ. როცა მომსახურება დასტაბილურდება, გააჩერეთ კვანძი, დააბრუნეთ `strict` და გადატვირთეთ, რათა ყოველი გადადებული შემოწმება და ინდექსების ხელახალი აგება მანამდე შესრულდეს, სანამ კვანძი ბლოკების წარმოებას განაახლებს. Fast რეჟიმს გადადებული გაერთიანების ჟურნალი არ სჭირდება და ის კანონიკურ საცავს არ ქმნის, არ აღადგენს, არ ამოკლებს და მასში არაფერი შეაქვს; გამოუქვეყნებელ ბოლოსართებსა და დამხმარე აღდგენის მომლოდინე ეტაპებს ის წაკითხვისა და შეცვლის გარეშე გამოტოვებს და Strict აღდგენას უტოვებს. იმპორტირებული სნეპშოტის წარმომავლობა, რომელიც მხოლოდ ჰეშებს შეიცავს, მიუწვდომელი რჩება. თუ მიმდინარე სნეპშოტი არ არსებობს ან არასწორია, გაშვება მაშინვე შეცდომით სრულდება; Fast არასოდეს გადადის ცარიელი მდგომარეობიდან ან ისტორიის ხელახლა შესრულებით აგებაზე.

<param-table default-value=strict>
<template #type>

სტრიქონი, შესაძლო მნიშვნელობებია:

- `strict`: სრული შემოწმება და ბლოკების ჩვეულებრივი წარმოება
- `fast`: შეზღუდული საგანგებო გაშვება; კვანძი Strict რეჟიმში გადატვირთვამდე ბლოკებს არ აწარმოებს

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

მიუთითებს დირექტორიას[^paths], სადაც ბლოკები ინახება.

იხილეთ ასევე: [`snapshot.store_dir`](#param-snapshot-store-dir).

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

### დისკის გამოყენება და მონაცემთა მდგრადობა {#kura-durability}

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | დისკის უდიდესი სივრცე ბლოკების საცავისთვის; `0` ნიშნავს, რომ ლიმიტი არ არის. Env: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` ჩანაწერებს დისკზე დროის ინტერვალით გადაიტანს; `always` ამას ყოველი ჩაწერის შემდეგ აკეთებს. Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | ინტერვალი `batched` რეჟიმისთვის. Env: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

ალამი, რომელიც ახალი ბლოკების კონსოლში ბეჭდვას რთავს.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

ლოგიკური მნიშვნელობა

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

## რიგი {#queue}

### `queue.capacity` {#param-queue-capacity}

რიგში მომლოდინე ტრანზაქციების რაოდენობის ზედა ზღვარი.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

ერთი მომხმარებლის რიგში მომლოდინე ტრანზაქციების რაოდენობის ზედა ზღვარი.

ეს პარამეტრი დატვირთვის შესაზღუდად გამოიყენეთ.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

თუ ამ დროის შემდეგ ტრანზაქცია ისევ რიგშია, ის გადაიგდება.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### რიგის სხვა ლიმიტები {#queue-other}

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | მეხსიერების სავარაუდო მოცულობა რიგში მდგომი ტრანზაქციებისთვის |
| `queue.expired_cull_interval_ms` | `1_000` | დრო ვადაგასული ტრანზაქციების შემოწმებებს შორის |
| `queue.anonymous_ballots.pending_limit` | `1_024` | პარლამენტის შემოწმებული ანონიმური ბიულეტენები, რომლებიც ბლოკს ელოდება. ისინი `queue.capacity`-ს არ იყენებს |

## Sumeragi {#sumeragi}

Sumeragi [კონსენსუსის](/ka/blockchain/consensus.md) ძრავაა. კონსენსუსის რეჟიმი, ბლოკების შექმნის რიტმი, კომიტეტი და კვორუმი გენეზისიდან და რეესტრიდან მოდის. აქ მოცემული პარამეტრები მხოლოდ ლოკალურ კვანძს მართავს.

### `sumeragi.role` {#param-sumeragi-role}

რას აკეთებს კვანძი კონსენსუსში.

<param-table default-value=validator>
<template #type>

სტრიქონი, შესაძლო მნიშვნელობებია:

- `validator`: მონაწილეობს ბლოკების აგებასა და ხმის მიცემაში
- `observer`: იღებს ბლოკებს და ხმას არ აძლევს

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### გასაღებების უსაფრთხოება {#sumeragi-key-safety}

ვალიდატორმა ერთი და იმავე ნაბიჯისთვის ორ განსხვავებულ ხმას ხელი არასდროს უნდა მოაწეროს. ეს ფაილები ამას ხელახლა გაშვების შემდეგ აღკვეთს. არ აღადგინოთ ისინი სარეზერვო ასლიდან.

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir`-ის გვერდით, სახელით `<name>-sumeragi-records` | ჩანაწერი იმის შესახებ, რას მოაწერა ხელი კონსენსუსის თითოეულმა გასაღებმა. უნდა იყოს `kura.store_dir`-ის გარეთ |
| `sumeragi.installation_log` | `kura.store_dir`-ის გვერდით, სახელით `<name>-sumeragi-installation.log` | ამ კვანძზე დაყენებული გასაღებების ჩანაწერი. უნდა იყოს `records_dir`-ის გარეთ |
| `sumeragi.retired_keys` | ცარიელი | კონსენსუსის ძველი გასაღებები როტაციის შემდეგ. სიაში სამუდამოდ დატოვეთ |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | კონსენსუსის გასაღებების დაშვებული ალგორითმები |
| `sumeragi.keys.activation_lead_blocks` | `1` | ბლოკების უმცირესი რაოდენობა ახალი გასაღების გამოქვეყნებასა და გამოყენებას შორის |
| `sumeragi.keys.overlap_grace_blocks` | `8` | ბლოკები, რომელთა განმავლობაშიც ძველი და ახალი გასაღები ორივე მოქმედებს |

### დროის პარამეტრების შეცვლა {#sumeragi-timing}

კვანძი ამ მნიშვნელობებს კომიტეტის ზომის მიხედვით ირჩევს. რომელიმე მათგანი მხოლოდ მაშინ დააყენეთ, როცა პრობლემა გაზომვით დადასტურებულია. კვანძი სრულ ნაკრებს გაშვებისას ამოწმებს.

| პარამეტრი | 9 წევრის ჩათვლით | 10 ან მეტი წევრი | დანიშნულება |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | რაუნდის პირველი დროის ლიმიტი |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | რაუნდის უგრძესი დროის ლიმიტი |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | დრო, რომლის გასვლის შემდეგ კვანძი თავის ხმებს ხელახლა გზავნის |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | დრო სტატუსის შეტყობინებებს შორის უმოქმედობისას |
| `sumeragi.build_timeout_ms` | `200` | `200` | დრო, რომელშიც ლიდერმა ბლოკი უნდა ააგოს |
| `sumeragi.fetch_retry_ms` | `250` | `500` | დრო, რომლის გასვლის შემდეგ კვანძი ბლოკის იმ ტანს, რომელიც აკლია, ხელახლა ითხოვს |
| `sumeragi.sync_batch` | `64` | `64` | ჩანაწერები სინქრონიზაციის ერთ მოთხოვნაში |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | დრო, რომლის გასვლის შემდეგ სინქრონიზაციის მოთხოვნა მეორდება |
| `sumeragi.max_observers` | `64` | `64` | დამკვირვებელი კვანძები, რომლებსაც კვანძი თვალს ადევნებს |

## SORA Nexus {#nexus}

`[nexus]` ქსელის ზოლებსა და მონაცემთა სივრცეებს აღწერს. ამ სექციის დიდ ნაწილს გენეზისის ხელმოწერილი ბლოკი აფიქსირებს, ამიტომ განსხვავებული მნიშვნელობების მქონე კვანძები არ გაეშვება. შეცვალეთ ის მხოლოდ ფაილში, რომელსაც ყველა კვანძი იზიარებს. იხ. [ზოლები და მონაცემთა სივრცეები](/ka/blockchain/lanes-and-dataspaces.md).

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, ცარიელი | ზოლები ქსელის გაშვებისას |
| `nexus.dataspace_catalog` | ცარიელი | მონაცემთა სივრცეები `universal`-ის გარდა |
| `nexus.routing_policy` | ჩაშენებული | წესები, რომლებიც ტრანზაქციას ზოლში გზავნის |
| `nexus.autoscale.enabled` | `false` | ზოლების დამატება და მოხსნა დატვირთვის ცვლილებისას |
| `nexus.registry.manifest_directory` | არ არის | ზოლების მანიფესტის ფაილების დირექტორია |
| `nexus.compliance.enabled` | `false` | ზოლის ტრანზაქციების შემოწმება პოლიტიკის მიხედვით |
| `nexus.storage.local_budget_bytes` | არ არის | დისკის საერთო სივრცე ბლოკებისთვის, მდგომარეობის სნეპშოტებისა და SoraFS მონაცემებისთვის |

## SORA Nexus-ის ატომური კერძო ანგარიშსწორება {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` ზღუდავს საცავსა და მოთხოვნებს, რომლებსაც ერთი კვანძი [კონფიდენციალური ანგარიშსწორებისთვის](/ka/get-started/atomic-private-settlement.md) იყენებს. ეს პარამეტრები ფუნქციას არ რთავს და არ ცვლის იმას, რასაც ჯაჭვი იღებს. ამას ჯაჭვზე არსებული პოლიტიკა წყვეტს.

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | ანგარიშსწორების დაშიფრული ჩანაწერები, რომლებიც ამ კვანძზე ინახება |
| `sidecar_max_total_bytes` | 3 GiB | ამ ჩანაწერების საერთო ზომა |
| `sidecar_max_unbound_records_per_sponsor` | `32` | ჩანაწერები, რომლებიც ერთ სპონსორს შეიძლება ჰქონდეს, სანამ მათ ვალიდატორები დაადასტურებენ |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | იმ ჩანაწერების ზომა, რომლებიც ერთ სპონსორს შეიძლება ჰქონდეს, სანამ მათ ვალიდატორები დაადასტურებენ |
| `max_inflight_requests` | `32` | ერთი სახის მოთხოვნები, რომლებიც ერთდროულად სრულდება |
| `max_inflight_requests_per_account` | `8` | ერთი ანგარიშის მოთხოვნები, რომლებიც ერთდროულად სრულდება |

## სნეპშოტი {#snapshot}

ეს მოდული პასუხისმგებელია [გლობალური მდგომარეობის ხედის](/ka/blockchain/world#world-state-view-wsv) სნეპშოტების წაკითხვასა და ჩაწერაზე.

სნეპშოტები გლობალური მდგომარეობის ხედის სერიალიზებულ საკონტროლო წერტილს ინახავს, რათა კვანძი Kura-დან ყოველი ბლოკის ხელახლა შესრულების გარეშე გადაიტვირთოს. ბლოკების მუდმივ ისტორიად და ხელახლა შესრულების სანდო წყაროდ Kura რჩება; სნეპშოტები აჩქარების საშუალებაა. გაშვებისას Iroha სნეპშოტის მეტამონაცემებს კონფიგურირებულ ჯაჭვსა და შენახულ ბლოკებს ადარებს და მხოლოდ ამის შემდეგ წყვეტს, ჩატვირთოს სნეპშოტი თუ ბლოკების ხელახლა შესრულებაზე გადავიდეს.

::: tip სნეპშოტების წაშლა

თუ სნეპშოტების სისტემაში რაღაც გაფუჭდა და სნეპშოტების მხრივ თავიდან დაწყება გსურთ, შეგიძლიათ წაშალოთ [`snapshot.store_dir`](#param-snapshot-store-dir)-ით მითითებული დირექტორია.

:::

### `snapshot.mode` {#param-snapshot-mode}

სნეპშოტების სისტემის მუშაობის რეჟიმი.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

სტრიქონი, შესაძლო მნიშვნელობებია:

- `read_write`: Iroha სნეპშოტებს [`snapshot.create_every_ms`](#param-snapshot-create-every-ms)-ით განსაზღვრული პერიოდულობით ქმნის. გაშვებისას Iroha არსებულ სნეპშოტს (თუ არის) კითხულობს და ამოწმებს, რომ ის ბლოკების საცავს შეესაბამება.
- `readonly`: `read_write`-ის მსგავსია, მაგრამ Iroha სნეპშოტებს არ ქმნის.
- `disabled`: Iroha არც ახალ სნეპშოტებს ქმნის და არც არსებულს კითხულობს გაშვებისას.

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

მდგომარეობის ანაბეჭდების შექმნის სიხშირე.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

დირექტორია, სადაც სნეპშოტები ინახება. თუ `kura.store_dir`-ს შეცვლით და ამ პარამეტრს არ მიუთითებთ, კვანძი მის შიგნით არსებულ `snapshot` დირექტორიას იყენებს.

იხილეთ ასევე: [`kura.store_dir`](#param-kura-store-dir)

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

### ხელმოწერა და ზომა {#snapshot-signing}

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | კვანძის გასაღები | გასაღები, რომლითაც ახალ სნეპშოტებს ხელი ეწერება |
| `snapshot.verification_public_key` | კვანძის გასაღები | გასაღები, რომლითაც სნეპშოტი კვანძში ჩატვირთვამდე მოწმდება |
| `snapshot.max_payload_bytes` | 1 GiB | უდიდესი სნეპშოტი, რომელსაც კვანძი ტვირთავს |

## ტელემეტრია {#telemetry}

`telemetry_profile` განსაზღვრავს, რომელ გაზომვებს ატარებს კვანძი და რომელი მარშრუტები გასცემს მათ. სექცია `[telemetry]` ცალკეა და არასავალდებულოა. ის კვანძის დიაგნოსტიკას ტელემეტრიის გარე შემგროვებელს უგზავნის.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

სტრიქონი, შესაძლო მნიშვნელობებია:

- `disabled`: ტელემეტრიის გარეშე
- `operator`: მეტრიკებისა და სტატუსის მარშრუტები
- `extended`: `operator` და დამატებით უფრო ნელი, უფრო დეტალური გაზომვები
- `developer`: `operator` და დამატებით დეველოპერებისთვის განკუთვნილი მონაცემები
- `full`: ყველაფერი, რასაც აწყობილი ვერსია უჭერს მხარს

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

ტელემეტრიის შემგროვებლის WebSocket URL. ის უნდა იწყებოდეს `ws://`-ით ან `wss://`-ით.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

ხელახლა დაკავშირებამდე ლოდინის მინიმალური დრო.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

2-ის მაქსიმალური ხარისხის მაჩვენებელი, რომელიც ხელახალ დაკავშირებებს შორის დაყოვნების გასაზრდელად გამოიყენება.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

ფაილის გზა, სადაც დეველოპერის ტელემეტრია (dev-telemetry) ჩაიწერება

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### გაფრთხილებები და მთლიანობა {#telemetry-other}

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | არ არის | გაფრთხილებების გაგზავნა Telegram ჩატში. დააყენეთ ორივე |
| `telemetry.telegram_min_level` | არ არის | უმდაბლესი დონე, რომელიც გაფრთხილებას იწვევს, მაგალითად `WARN` |
| `telemetry_integrity.enabled` | `true` | ექსპორტირებული ჩანაწერების ჰეშებით დაკავშირება, რათა დაკარგული ჩანაწერი შესამჩნევი იყოს |
| `telemetry_integrity.state_dir` | არ არის | დირექტორია, რომელიც ჰეშების ჯაჭვს ხელახლა გაშვების შემდეგაც ინარჩუნებს |

## შენახვა და შესრულება {#storage-and-execution}

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | იშვიათად გამოყენებული მდგომარეობის დისკზე გადატანა |
| `tiered_state.cold_store_root` | არ არის | ამ მდგომარეობის დირექტორია |
| `pipeline.workers` | `0` | შესრულების ნაკადები, რომლებიც ტრანზაქციებს ამზადებს; `0` არჩევანს კვანძს უტოვებს |
| `pipeline.parallel_apply` | `true` | ურთიერთკონფლიქტის არმქონე ტრანზაქციების პარალელურად გამოყენება |
| `concurrency.scheduler_max_threads` | `0` | დამგეგმავის შესრულების ნაკადების მაქსიმუმი; `0` ყველა პროცესორს იყენებს. Env: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | აპარატურული აჩქარების გამოყენება, როცა ის ხელმისაწვდომია. მის გარეშეც შედეგები იგივეა |
| `accel.max_gpus` | არ არის | GPU-ის მაქსიმალური რაოდენობა, რომელსაც კვანძი იყენებს; `0` არცერთს იყენებს |
| `norito.max_archive_len` | 1 GiB | უდიდესი Norito არქივი, რომელსაც კვანძი კითხულობს. Env: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | პროცესორის ინსტრუქციები SM ალგორითმებისთვის: `auto`, `force-enable` ან `force-disable`. Env: `CRYPTO_SM_INTRINSICS` |

ალგორითმები, რომლებითაც ანგარიშებს ხელმოწერა შეუძლიათ, გენეზისიდან მოდის და არა `[crypto]`-დან.

## ქსელის დრო {#nts}

`[nts]` კვანძების საათებს ერთმანეთს ადარებს. ის კონსენსუსს ან ბლოკების დროის ნიშნულებს არ ცვლის.

| პარამეტრი | ნაგულისხმევი | დანიშნულება |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | დრო საათის გაზომვებს შორის |
| `nts.max_offset_ms` | `1_000` | საათების სხვაობა, რომლის დროსაც კვანძი პრობლემას იტყობინება. Env: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` პრობლემას ჟურნალში წერს; `reject` ასევე უარყოფს ტრანზაქციებს, რომლებიც ქსელის დროზეა დამოკიდებული. Env: `NTS_ENFORCEMENT_MODE` |

## სერვისების სექციები {#services}

ამ სექციებიდან თითოეული ერთი არასავალდებულო სერვისის კონფიგურაციას განსაზღვრავს. სერვისისთვის საჭირო პარამეტრების სანახავად გადადით ბმულზე.

| სექცია | ნაგულისხმევი | დანიშნულება | დამატებითი ინფორმაცია |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | გამორთულია | ფაილების საცავი, დამაგრება და კარიბჭე | [SoraFS](/ka/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | ჩამრთველი არ აქვს; რეესტრს მიჰყვება | განთავსებული აპლიკაციები და Inrou ვირტუალური მანქანები | [Soracloud](/ka/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | ჩართულია | Norito ნაკადური გადაცემის გასაღებები და სესიის ფაილები | [Norito Streaming](/ka/reference/norito.md#norito-streaming) |
| `[gov]` | გენეზისით ფიქსირებული | ხმის მიცემის აქტივები, გირაოები, კომიტეტების ზომები და ხმის მიცემის პერიოდები | [მმართველობა](/ka/blockchain/governance.md) |
| `[oracle]` | გენეზისით ფიქსირებული | ორაკულის ჯილდოები, ჯარიმები და თანხმობების რაოდენობა | [კონფიგურაციის საწყისი კოდი](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | აყენებს `confidential.enabled` | კონფიდენციალური აქტივები და მტკიცებულებების შემოწმება | [ანონიმური ტრანზაქციები](/ka/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | გამორთულია, თუ ენდპოინტები არ არის | რისკის შეფასების გარე სერვისები | [თაღლითობის მონიტორინგი](/ka/guide/security/fraud-monitoring.md) |
| `[sccp]` | ჩართულია | ჯაჭვთაშორისი კლიენტების მომსახურე პროცესი | [კონფიგურაციის საწყისი კოდი](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` გამორთულია | გამოთვლების გამოძახებები და შიგთავსის მარშრუტები | [კონფიგურაციის საწყისი კოდი](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
