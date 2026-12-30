---
translation_locale: am
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+gpt-6.3-astra+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# የውቅር ግቤቶች {#configuration-parameters}

ይህ ገጽ የ`iroha3d` ኖድ ቅንብሮችን ይዘረዝራል። ሌሎቹ ቅንብሮች በሙሉ ነባሪ እሴት ስላላቸው ለአብዛኞቹ ኖዶች የሚቀናበሩት አድራሻዎቻቸውና ቁልፎቻቸው ብቻ ናቸው። ፋይሎቹን እንዴት እንደሚጽፉና እንደሚያጣምሩ ለማወቅ በቅድሚያ [Iroha ማዋቀር](./index.md) የሚለውን ያንብቡ።

- እንደ `torii.address` ያለ ስም በ`[torii]` ሰንጠረዥ ውስጥ ያለውን `address` ቁልፍ ያመለክታል።
- **Env** የአካባቢ ተለዋዋጩን ስም ያሳያል። በ`--config` ያስጀመሩት ኖድ ተለዋዋጩን ችላ ይለዋል።
- ኖዱ የማይታወቅ ቁልፍ የያዘ ፋይል ውድቅ ያደርጋል።
- እነዚህ ቅንብሮች ለአንድ ኖድ ብቻ ያገለግላሉ። ሁሉም አረጋጋጮች ሊጋሩ የሚገባቸው እንደ ብሎኮች የሚመረቱበት የጊዜ ልዩነት ያሉ ደንቦች የሚገኙት ከ[ጀነሲስ ብሎክ](/am/reference/genesis.md) ነው።

አንዳንድ የአገልግሎት ክፍሎች በዚህ ገጽ ላይ ከሚታዩት የበለጡ ብዙ ቁልፎች አሏቸው። ሁሉም በ[ውቅሩ ምንጭ ኮድ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) ውስጥ ተገልጸዋል።

[[toc]]

## በሥር ደረጃ ያሉ ግቤቶች {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

የሰንሰለቱ ስም። የአንድ አውታረ መረብ ኖዶች በሙሉ አንድ ዓይነት እሴት ይጠቀማሉ። እሴቱም በተፈረመው የጀነሲስ ብሎክ ውስጥ ካለው ጋር መዛመድ አለበት።

ለ`chain` አንቀሳቃሹ የመረጠውን `ChainId` ያስገቡ። ትልቅና ትንሽ ፊደሎችን በመለየት ከ1 እስከ 128 የASCII ምልክቶችን ይጠቀሙ። መጀመሪያና መጨረሻ ላይ ፊደል ወይም አሃዝ ያስቀምጡ። በመካከል `.`, `_`, `:`, `-` ምልክቶችንም መጠቀም ይችላሉ።

ግብይቶች ይህን እሴት አይይዙም። የሚይዙት የጀነሲስ ብሎኩ ሃሽ የሆነውን [የአውታረ መረብ ID](#param-genesis-expected-hash) ነው። ስለዚህ ለአንድ አውታረ መረብ የተፈረመ ግብይት በሌላ መረብ ላይ ተቀባይነት የለውም።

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

የአቻው ይፋዊ ቁልፍ። የML-DSA-65 ወይም የBLS-normal ቁልፍ መሆን አለበት። የአንድ አውታረ መረብ አረጋጋጮች በሙሉ አንድ ዓይነት ስልተ ቀመር ይጠቀማሉ።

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

የአቻው የግል ቁልፍ። ከ`public_key` ጋር መዛመድ አለበት።

ከ`private_key` እና [`private_key_file`](#param-private-key-file) አንዱን ብቻ ያቀናብሩ። የቁልፍ ፋይል መጠቀም ሚስጥሩ በውቅሩ ውስጥ እንዳይጻፍ ያስችላል።

<param-table env="PRIVATE_KEY">
<template #type>

ሕብረቁምፊ፣ የግል ቁልፍ መልቲሃሽ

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

የአቻውን የግል ቁልፍ ብቻ የያዘ ፋይል። ሊያነበው የሚችለው የኖዱ ሂደት ባለቤት ብቻ መሆን አለበት።

[`data_dir`](#param-data-dir) ተቀናብሮ ቁልፍ ካልተዋቀረ ኖዱ `<data_dir>/secrets/validator.key` ይጠቀማል።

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

የኖዱ ማውጫ። በፋይሉ ያልተወሰኑ የሁኔታ ዱካዎች በ`<data_dir>/state/` ሥር፣ የቁልፍ ፋይሎች ደግሞ በ`<data_dir>/secrets/` ሥር ይቀመጣሉ። አንጻራዊ ዱካ የሚጀምረው ዱካውን ከሚወስነው ፋይል ማውጫ ነው።

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

የ[መለያ አድራሻዎች](/am/reference/i105.md) ቅድመ ቅጥያን የሚመርጥ ቁጥር። ለMinamoto `753`፣ ለTaira `369`፣ ለራስዎ አውታረ መረብ ደግሞ ሌላ እሴት ይጠቀሙ። የአንድ አውታረ መረብ ኖዶችና ደንበኞች በሙሉ አንድ ዓይነት እሴት መጠቀም አለባቸው።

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

አስቀድመው የተወሰኑ የታመኑ አቻዎች ዝርዝር።

ሁሉም ይህ ኖድ የሚጠቀምበትን የስምምነት ስልተ ቀመር፣ ML-DSA-65 ወይም BLS-normal፣ መጠቀም አለባቸው። ለእያንዳንዱ አረጋጋጭ ተዛማጅ የ[`trusted_peers_pop`](#param-trusted-peers-pop) ግቤትም ያቅርቡ።

<param-table env="TRUSTED_PEERS">
<template #type>

አቻዎችን የሚገልጹ ሕብረቁምፊዎች ድርድር። የP2P አድራሻው ሲታወቅ `PUBLIC_KEY@ADDRESS` ይጠቀሙ። `PUBLIC_KEY` ብቻውንም ተቀባይነት አለው። በዚህ ጊዜ የአቻውን አድራሻ በአቻዎች መካከል ከሚሰራጨው መረጃ ማግኘት ይቻላል።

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

አረጋጋጭ ለሆኑ የታመኑ አቻዎች ቁልፍ ስለመያዛቸው የሚቀርቡ የማስረጃ ግቤቶች። ማስረጃው አረጋጋጩ ከይፋዊ ቁልፉ ጋር የሚዛመደውን የግል ቁልፍ እንደያዘ ያሳያል። ግቤት የሌለው የታመነ አቻ ታዛቢ ነው። ሰንሰለቱን ይከታተላል፣ ድምፅ ግን አይሰጥም።

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` እና `pop_hex` መስኮች ያሏቸው ኦብጀክቶች ድርድር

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

### ሌሎች የሥር ቅንብሮች {#root-other}

| ቅንብር | ነባሪ | ዓላማ |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | ከኖዱ ቁልፍ የሚገኝ | የSoraNet ማስተላለፊያ ግንኙነት ሲመሠረት ኖዱን የሚለይ የEd25519 ቁልፍ |
| `soranet_transport_private_key`፣ `soranet_transport_private_key_file` | ከኖዱ ቁልፍ የሚገኝ | የዚያ የቁልፍ ጥንድ የግል ክፍል፤ ቢበዛ አንዱን ያቀናብሩ |
| `telemetry_profile` | `operator` | [ቴሌሜትሪን](#telemetry) ይመልከቱ |
| `lifecycle.exit_on_stdin_close` | `false` | መደበኛ ግብዓቱ ሲዘጋ ኖዱን ማቆም። ኖዱን ለሚቆጣጠር ፕሮግራም ብቻ ያገለግላል |

## የጀነሲስ ብሎክ {#genesis}

አዲስ ጅምርና ዳግም ጅምር በትክክል አንድ የgenesis እምነት ሥር ምንጭ ይፈልጋሉ፦ `genesis.expected_hash` ወይም `genesis.expected_hash_file`። የሚመነጩ የpeer ውቅሮች የኋለኛውን ይጠቀማሉ፣ ከተፈረመው ብሎክ አጠገብ ያለውን `genesis.expected_hash` ይጠቁማሉ። የተመነጨ መገለጫ ሲቀዱ ያንን ትስስር ያቆዩ።

### `genesis.file` {#param-genesis-file}

በ`kagami genesis sign` የተመነጨውን የተፈረመ የጀነሲስ ብሎክ ይዘት የያዘው ፋይል ዱካ። በራስ ሰር የሚመነጩ መገለጫዎች በተለምዶ ይህንን ይዘት በNorito `.nrt` ፋይል ይጽፋሉ።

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

የጀነሲስ ቁልፍ ጥንድ ይፋዊ ቁልፍ።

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

የተፈረመው የጀነሲስ ብሎክ ሃሽ የሆነውን የአውታረ መረብ ID የያዘ ፋይል። Kagami በጀነሲስ ላይ ሲፈርም ፋይሉን ይጽፋል። የኖዱ የጀነሲስ ብሎክ ወይም ያከማቸው ሰንሰለት ሃሽ የተለየ ከሆነ ኖዱ አይነሳም።

ኖዱ በተነሳ ቁጥር ይህ ቅንብር ወይም [`genesis.expected_hash`](#param-genesis-expected-hash) ያስፈልገዋል።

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

ሌላ ፋይል መጥቀስ ለሌለበት ፋይል የሚያገለግለው ራሱ የአውታረ መረቡ ID። Kagami የሚጽፈውን ሙሉ እሴት ከ`hash:` ቅድመ ቅጥያውና ከማረጋገጫ ድምሩ ጋር ይቅዱ።

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

ያልተፈረመው የጀነሲስ ገላጭ ፋይል አማራጭ ዱካ። ኖዱ ሲነሳ ፋይሉን ከተፈረመው የጀነሲስ ብሎክ ጋር ያነጻጽራል።

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## አውታረ መረብ {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

ለጋራ ስምምነት (sumeragi) እና ለብሎክ ማመሳሰል (block_sync) የ p2p ግንኙነት አድራሻ።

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

አቻዎች እርስ በርስ የሚገናኙበት አድራሻ (ሌሎች አቻዎች የሚያዩት ውጫዊ አድራሻ)።

ከአቻው ጋር ለተገናኙት አቻዎች ይሰራጫል፣ እነሱም ለሌሎች አቻዎች ሊያሰራጩት ይችላሉ።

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

አንድ የብሎክ ማመሳሰያ መልእክት የሚቀበሉ አቻዎች ከፍተኛ ብዛት።

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

በብሎክ ማመሳሰያ መልእክቶች መካከል ያለው ጊዜ። አጭሩ ጊዜ 100 ሚሊሰከንድ ነው። ረጅሙን `network.block_gossip_max_period_ms` ይወስናል (በነባሪ 30 ሰከንድ)።

መረጃን በአቻዎች መካከል በተደጋጋሚ ማሰራጨት ለማመሳሰል የሚፈጀውን ጊዜ ያሳጥራል፣ በመረቡ ላይ ግን ከአቅሙ በላይ ጫና ሊፈጥር ይችላል።

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

በአቻዎች መካከል በሚሰራጭ አንድ የጥቅል መልእክት ውስጥ የሚካተቱ ግብይቶች ከፍተኛ ብዛት፣ እስከ 512።

መጠኑ ሲያንስ ለማመሳሰል የሚፈጀው ጊዜ ይረዝማል፣ ብዙ የውሂብ ፓኬቶች በሚጠፉበት ጊዜ ግን ይጠቅማል።

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

በመጠባበቅ ላይ ያሉ ግብይቶች ለአቻዎች እንደገና የሚላኩበት የጊዜ ልዩነት። አዲስ ግብይት ይህን ጊዜ ሳይጠብቅ ወዲያውኑ ይተላለፋል።

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

አቻው ምንም እንቅስቃሴ ሳያደርግ ከቆየ ከእሱ ጋር ያለው ግንኙነት እስኪቋረጥ ድረስ የሚጠበቀው ጊዜ።

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### የግንኙነት ገደቦችና የመዳረሻ ፈቃድ {#network-limits}

| ቅንብር | ነባሪ | ዓላማ |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | ገደብ የለም | በአንድ ጊዜ ከአቻዎች የሚገቡ ግንኙነቶች |
| `network.max_total_connections` | አብሮ የተወሰነ ገደብ | በአንድ ጊዜ ያሉ ሁሉም የአቻ ግንኙነቶች |
| `network.preauth_timeout_ms` | `30_000` | አዲስ ግንኙነት ማንነቱን ለማስረዳት የሚሰጠው ጊዜ |
| `network.preauth_max_connections_per_ip` | `8` | ከአንድ IP አድራሻ የመጡና ማንነታቸውን ያላስረዱ ግንኙነቶች |
| `network.dial_timeout_ms` | `5_000` | ወጪ ግንኙነት ለመመሥረት ለአንድ ሙከራ የሚሰጥ የጊዜ ገደብ |
| `network.allowlist_only` | `false` | ቁልፋቸው በ`network.allow_keys` ውስጥ ያለ አቻዎችን ብቻ መቀበል |
| `network.allow_keys`፣ `network.deny_keys` | ባዶ | የሚቀበሏቸው ወይም ውድቅ የሚያደርጓቸው የአቻዎች ይፋዊ ቁልፎች |
| `network.allow_cidrs`፣ `network.deny_cidrs` | ባዶ | የሚቀበሏቸው ወይም ውድቅ የሚያደርጓቸው የIP አድራሻ ክልሎች |
| `network.max_frame_bytes` | ወደ 32 MiB | የተመሰጠረ መልእክት ከፍተኛ መጠን። Env፦ `P2P_MAX_FRAME_BYTES` |

### ማጓጓዝና ተቀብሎ ማስተላለፍ {#network-transport}

| ቅንብር | ነባሪ | ዓላማ |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` ሆኖ ይቆይ። አቻዎች በTCP ላይ TLS ተጠቅመው ይገናኛሉ። እሴቱ `true` ከሆነ ኖዱ አይነሳም። Env፦ `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | ትንንሽ የTCP ፓኬቶችን ሳያዘገዩ መላክ። Env፦ `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | የለም | ለወጪ የአቻ ግንኙነቶች የሚያገለግል ፕሮክሲ |
| `network.relay_mode` | `disabled` | እርስ በርሳቸው መገናኘት ለማይችሉ አቻዎች ተቀብሎ ማስተላለፍ። `disabled`፣ `hub`፣ `spoke` ወይም `assist` |
| `network.relay_hub_addresses` | ባዶ | የ`spoke` ወይም የ`assist` ኖድ የሚገናኝባቸው መልእክት ተቀብለው የሚያስተላልፉ ማዕከላት |
| `network.soranet_vpn.enabled` | `false` | የSoraNet VPN አገልግሎት። [SoraNet](/am/blockchain/sora-nexus-services.md#soranet) ይመልከቱ |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

የTorii አገልጋይ ጥያቄዎችን መጠበቅ ያለበትና ደንበኞች ጥያቄዎቻቸውን የሚልኩበት አድራሻ።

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

[የTorii የግንኙነት ነጥቦች](/am/reference/torii-endpoints.md) በጥያቄው ጥሬ ይዘት ውስጥ የሚቀበሉት ከፍተኛው የባይት ብዛት።

ይህ ገደብ የDOS ጥቃቶችን ለመከላከል ያገለግላል።

<param-table>
<template #type>

ቁጥር (የባይቶች ብዛት)

</template>
<template #default-value>

`64_000_000` (64 ሚሊዮን ባይት)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

የንባብ ጥያቄ ጥቅም ላይ ሳይውል በማከማቻው ውስጥ ሊቆይ የሚችልበት ጊዜ።

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

በአንድ ጊዜ ንቁ ሊሆኑ የሚችሉ የንባብ ጥያቄዎች ከፍተኛ ብዛት።

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

ለአንድ ተጠቃሚ በአንድ ጊዜ ንቁ ሊሆኑ የሚችሉ የንባብ ጥያቄዎች ከፍተኛ ብዛት።

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### የጥያቄ ገደቦች {#torii-limits}

«በጣም ከፍተኛ» ተብለው የተጠቀሱት የፍጥነት ገደቦች መደበኛ አጠቃቀምን አያዘገዩም። ለሕዝብ ክፍት ለሆነ ኖድ ዝቅተኛ እሴቶችን ያቀናብሩ።

| ቅንብር | ነባሪ | ዓላማ |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | በአንድ ጊዜ ያሉ የTCP ግንኙነቶች |
| `torii.transport.http.max_connections_per_ip` | `64` | ከአንድ IP አድራሻ የሚመጡ የTCP ግንኙነቶች |
| `torii.transport.http.max_streams_per_client` | `32` | የአንድ ደንበኛ የክስተት ዥረቶችና የWebSocket ክፍለ ጊዜዎች |
| `torii.transport.trusted_proxy_cidrs` | ባዶ | የደንበኛውን አድራሻ በ`X-Forwarded-For` ራስጌ የሚያቀርቡ ተገላቢጦሽ ፕሮክሲዎች |
| `torii.preauth_rate_per_ip_per_sec` | በጣም ከፍተኛ | ከአንድ IP አድራሻ በሰከንድ የሚመጡ ጥያቄዎች |
| `torii.query_rate_per_authority_per_sec` | በጣም ከፍተኛ | ከአንድ መለያ በሰከንድ የሚቀርቡ የንባብ ጥያቄዎች |
| `torii.tx_rate_per_authority_per_sec` | በጣም ከፍተኛ | ከአንድ መለያ በሰከንድ የሚቀርቡ ግብይቶች |
| `torii.query_max_inflight` | `256` | በአንድ ጊዜ የሚካሄዱ የንባብ ጥያቄዎች |
| `torii.query_heavy_max_inflight` | `64` | በአንድ ጊዜ የሚካሄዱ ብዙ ሀብት የሚፈጁ የንባብ ጥያቄዎች |
| `torii.app_api_default_list_limit` | `100` | ደንበኛው ገደብ ሳይወስን ሲቀር በዝርዝር ምላሽ የሚመለሱ ረድፎች |
| `torii.app_api_max_list_limit` | `500` | ደንበኛ ሊጠይቃቸው የሚችላቸው ረድፎች ከፍተኛ ብዛት |
| `torii.events_buffer_capacity` | `10_000` | ለዝግተኛ የዥረት ደንበኞች የሚቆዩ ክስተቶች |
| `torii.ws_message_timeout_ms` | `10_000` | የአንድ WebSocket መልእክት የጊዜ ገደብ |

### ማንነትን ማረጋገጥ {#torii-auth}

ለጥያቄ ራስጌዎች [የማንነት ማረጋገጫ አጭር መግለጫን](/am/reference/torii-endpoints.md#authentication-at-a-glance) ይመልከቱ።

| ቅንብር | ነባሪ | ዓላማ |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | የተፈረሙ የኦፕሬተር ጥያቄዎችን መቀበል |
| `torii.operator_signatures.allow_node_key` | `true` | በኖዱ ቁልፍ የተፈረሙ ጥያቄዎችን መቀበል |
| `torii.operator_signatures.allowed_public_keys` | ባዶ | ሌሎች የኦፕሬተር ይፋዊ ቁልፎች |
| `torii.operator_auth.enabled` | `false` | በመግቢያ ቁልፍ (WebAuthn) የሚጀምር የኦፕሬተር ክፍለ ጊዜም እንዲኖር መጠየቅ። ክፍለ ጊዜው የጥያቄውን ፊርማ አይተካም |
| `torii.operator_auth.tokens` | ባዶ | የመጀመሪያውን የመግቢያ ቁልፍ ማስመዝገብ የሚችሉ ቶከኖች |
| `torii.operator_auth.webauthn.rp_id`፣ `torii.operator_auth.webauthn.origins` | የለም | ለመግቢያ ቁልፎች የሚያገለግሉ ጎራና የድር አድራሻዎች |
| `torii.app_auth_max_clock_skew_secs` | `60` | ለተፈረሙ የመለያ ጥያቄዎች የሚፈቀድ የሰዓት ልዩነት |
| `torii.app_auth_nonce_ttl_secs` | `300` | ኖዱ ለአንድ ጊዜ ብቻ የሚያገለግለውን የጥያቄ እሴት የሚያቆይበት ጊዜ። ከሰዓት ልዩነቱ ሁለት እጥፍ መብለጥ አለበት |
| `torii.require_api_token` | `false` | ለመተግበሪያ መስመሮች የAPI ቶከን መጠየቅ |
| `torii.api_tokens` | የለም | ተቀባይነት ያላቸው የAPI ቶከኖች |

### አገልግሎቶች {#torii-services}

| ቅንብር | ነባሪ | ዓላማ |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Torii የሚያስቀምጣቸው እንደ አባሪዎችና የዌብሁክ ወረፋዎች ያሉ ፋይሎች |
| `torii.transport.https.address` | የለም | ተጨማሪ የHTTPS ግንኙነት ተቀባይ። በዚያው ሰንጠረዥ `certificate_chain` እና `private_key` ያቀናብሩ |
| `torii.cors.enabled`፣ `torii.cors.allowed_origins` | `false`፣ ባዶ | Torii መጥራት የሚችሉ በሌሎች ጎራዎች ያሉ የድር ገጾች |
| `torii.mcp.enabled` | `true` | ለAI ወኪሎች የሚያገለግል `/v1/mcp` መስመር |
| `torii.mcp.profile` | `read_only` | ወኪሎች ሊጠቀሙባቸው የሚችሉ መሣሪያዎች። `read_only`፣ `writer` ወይም `operator` |
| `torii.connect.enabled` | `true` | የIrohaConnect የኪስ ቦርሳ ክፍለ ጊዜዎች። Env፦ `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | የዌብሁክ መስመሮች። Env፦ `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | ወደ ሞባይል የሚላኩ ማሳወቂያዎች |
| `torii.iso_bridge.enabled` | `false` | የISO 20022 የክፍያ መልእክቶች። Env፦ `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | በስተጀርባ የሚካሄድ የአባሪዎች ማስረጃ ፍተሻ። Env፦ `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | የNorito ይዘቶችን መጠቀም የሚችሉ ደንበኞች። [Norito](/am/reference/norito.md) ይመልከቱ |
| `torii.account_onboarding` | የለም | ኖዱ መለያዎችን ለመፍጠር ክፍያ እንዲፈጽም የሚያስችል ሰንጠረዥ |
| `torii.faucet` | የለም | ለአዲስ መለያዎች የሙከራ ንብረቶችን የሚልክ ሰንጠረዥ |

## የክንውን መዝገብ {#logger}

### `logger.level` {#param-logger-level}

በክንውን መዝገብ ውስጥ የሚሰፍረው መረጃ _አጠቃላይ_ የዝርዝር ደረጃ (ለበለጠ ዝርዝር ውቅር [`logger.filter`](#param-logger-filter) ይመልከቱ)።

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

ሕብረቁምፊ፣ ሊወስዳቸው የሚችላቸው እሴቶች፦

- `TRACE`፦ የዝቅተኛ ደረጃ ክዋኔዎችን ጨምሮ ሁሉም ክስተቶች።
- `DEBUG`፦ ለምርመራ የሚጠቅሙ የስህተት ፍለጋ ደረጃ መልእክቶች።
- `INFO`፦ አጠቃላይ መረጃ የሚሰጡ መልእክቶች።
- `WARN`፦ ሊከሰቱ የሚችሉ ችግሮችን የሚያመለክቱ ማስጠንቀቂያዎች።
- `ERROR`፦ መደበኛውን አሠራር የሚያውኩ ነገር ግን ሥራው እንዲቀጥል የሚፈቅዱ ስህተቶች።

ለአጠቃቀምዎ በጣም የሚስማማውን ደረጃ ይምረጡ። የተለያዩ የክንውን መዝገብ ደረጃዎችን ስለመጠቀም ተጨማሪ መረጃ ለማግኘት [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) ይመልከቱ።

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

ከ[`logger.level`](#param-logger-level) በተጨማሪ የሚሠሩ ዝርዝር የክንውን መዝገብ ማጣሪያዎች። ለእያንዳንዱ _ዒላማ_ የሚመዘገበውን መረጃ የዝርዝር ደረጃ ለብቻው እንዲያቀናብሩ ያስችሉዎታል።

<param-table type=string env=LOG_FILTER>
<template #type>

በኮማ የተለዩ አንድ ወይም ከአንድ በላይ መመሪያዎችን የያዘ ሕብረቁምፊ። እያንዳንዱ መመሪያ የሚዛመዱትን የአፈጻጸም መከታተያ ክፍሎችና ክስተቶች የሚያነቃ (ለምሳሌ የሚመርጥ) የራሱ ከፍተኛ የዝርዝር _ደረጃ_ ሊኖረው ይችላል። Iroha ያነሱ ክስተቶችን የሚያስወግዱ ደረጃዎች (እንደ `trace` ወይም `info`) ብዙ ክስተቶችን ከሚያስወግዱ ደረጃዎች (እንደ `error` ወይም `warn`) የበለጠ ዝርዝር እንደሚያሳዩ ይቆጥራል።

በአጠቃላይ የመመሪያዎቹ አጻጻፍ በርካታ ክፍሎች አሉት፦

```
target[span{field=value}]=level
```

ለተጨማሪ ዝርዝር [የ`tracing-subscriber` ሰነድ](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html) ይመልከቱ።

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

::: info ከ[`logger.level`](#param-logger-level) ጋር ማጣመር

`logger.filter` ከ[`logger.level`](#param-logger-level) ጋር _አብሮ_ ይሠራል። አንዱ ሌላውን አይተካም።

ለምሳሌ `logger.level` ወደ `INFO` ቢቀናበርና `logger.filter` ደግሞ ወደ `iroha_core=debug` ቢቀናበር የሚገኘው የማጣሪያዎች ስብስብ `info,iroha_core=debug` ይሆናል (ማለትም `info` ለሁሉም ሞጁሎች፣ `debug` ለ`iroha_core`)።

:::

### `logger.format` {#param-logger-format}

የክንውን መዝገቦች ቅርጸት።

<param-table default-value=full env=LOG_FORMAT>
<template #type>

ሕብረቁምፊ፣ ሊወስዳቸው የሚችላቸው እሴቶች፦

- `full`፦ ነባሪው ቅርጸት ሰጪ። ለእያንዳንዱ ክስተት ሰው ሊያነበው የሚችል የአንድ መስመር የክንውን መዝገብ ግቤት ያወጣል። ቅርጸት ከተሰጠው የክስተቱ መግለጫ በፊት የአሁኑን የአፈጻጸም መከታተያ ክፍል አውድ ያሳያል።
- `compact`፦ ለአጭር መስመሮች የተመቻቸ የነባሪው ቅርጸት አቀናባሪ ልዩነት። የአሁኑ ስፓን አውድ መስኮች በተቀረጸው ክስተት መስኮች ላይ ይታከላሉ፣ የስፓን ስሞች አይታዩም፤ የዝርዝር ደረጃውም ወደ አንድ ቁምፊ ይታጠራል።
- `pretty`፦ ለንባብ በጣም እንዲመቹ በበርካታ መስመሮች በሚያምር ቅርጽ የተዘጋጁ የክንውን መዝገቦችን ያወጣል። በዋናነት በራስዎ ኮምፒውተር ላይ ሶፍትዌር ሲያበለጽጉና ስህተት ሲፈልጉ ወይም ለትእዛዝ መስመር መተግበሪያዎች እንዲውል የታሰበ ነው። በእነዚህ ሁኔታዎች የክንውን መዝገቦችን በራስ ሰር ከመተንተንና በአነስተኛ ቦታ ከማከማቸት ይልቅ ለንባብ ምቹና ለዓይን ማራኪ መሆናቸው ቅድሚያ ይሰጠዋል።
- `json`፦ በአዲስ መስመር ምልክት የተለያዩ የJSON ክንውን መዝገቦችን ያወጣል። የትንተናና የማሳያ መሣሪያዎች የተዋቀሩ የክንውን መዝገቦችን በJSON መልክ በሚያነቡባቸው ሥርዓቶች ላይ ለተጨባጭ ሥራ እንዲውል የታሰበ ነው። የJSON ውጤቱ ለሰው ንባብ እንዲመች ተደርጎ አልተዘጋጀም።

ለተጨማሪ ዝርዝርና ለውጤት ናሙናዎች [የ`tracing-subscriber` ሰነድ](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html) ይመልከቱ።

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

በተርሚናል ውጤት ውስጥ የANSI ቀለሞችን ይጠቀሙ። `iroha3d` ይህን እሴት ሁልጊዜ በ[`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) አማራጩ ስለሚተካ አማራጩን ያቀናብሩ።

## Kura {#kura}

_Kura_ የIroha ቋሚ ማከማቻ ሞተር ነው (በጃፓንኛ _መጋዘን_ ማለት ነው)።

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

በማህደረ ትውስታ ውስጥ የሚቀመጡት ቢበዛ የመጨረሻዎቹ N ብሎኮች ናቸው።

የቆዩ ብሎኮች ከማህደረ ትውስታ ይወገዳሉ፣ ሲያስፈልጉም ከዲስክ ይጫናሉ።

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

Kura ለሥራ የሚዘጋጅበት ሁነታ። `strict` መደበኛውና ነባሪው ሁነታ ነው። ኖዱ ንቁ ከመሆኑ በፊት መደበኛውን ታሪክ፣ መልሶ ለማግኘት የሚያገለግሉ ፋይሎችን፣ ረዳት ጠቋሚዎችንና የማከማቻ አጠቃቀም ስሌቱን ይፈትሻል።

ኖዱ ሲነሳ ሙሉ ኦዲት ማድረግ አገልግሎቱን የማቋረጥ አደጋ ካለው፣ `fast` የሥርዓቱን አሠራር እንደገና ለመከታተል የሚያስችል ውስን አገልግሎት የሚሰጥ የአደጋ ጊዜ ሁነታ ነው። ቀደም ሲል በ`strict` ለሥራ የተዘጋጀ ማከማቻና እነዚህን አምስት ፋይሎች ብቻ የያዘ ወቅታዊ የአንድ ጊዜ ሁኔታ ቅጂ ስሪት ያስፈልገዋል፦ `snapshot.data`፣ `snapshot.sha256`፣ `snapshot.sig`፣ `snapshot.fast.norito` እና `snapshot.merkle.json`። በምስጠራ ጎራ የተለየ የኦፕሬተር ፊርማ ይፋ የተደረገውን የይዘት ሃሽ ውጤት መጠኑ ከተገደበው ገላጭ ፋይል ጋር ያስራል። ገላጭ ፋይሉ ደግሞ የይዘቱን ርዝመት፣ የሰንሰለቱንና የመረቡን ማንነት፣ የመጨረሻውን ብሎክ ከፍታና ሃሽ፣ የSCCP ፖሊሲ ሃሽና የመነሻ ውሂቡ ምንጭ ታሪክ መኖሩን ወይም አለመኖሩን አንድ ላይ ያስራል። Fast የመነሻ ውሂብ ምንጭ ታሪክ ካለ ቅጂውን ውድቅ ያደርጋል። ምልክቱ፣ ብዛቱና የመጨረሻው ብሎክ ወሰን በKura ቋሚ ማከማቻ ውስጥ ካሉት ጋር በትክክል እንዲዛመዱ ይጠይቃል። የመጀመሪያው ልቀት ኖዶች እነዚያን አምስት ፋይሎች ብቻ ይቀበላሉ። የፋይሎቹ ብዛት ወይም የስሞቻቸው ስብስብ ከዚህ የተለየ ከሆነ ውድቅ ያደርጋሉ።

Fast እነዚያን አምስት ስሞች ይዘረዝራል፣ የጭነትና የMerkle ፋይሎችንም በሜታዳታ ያስራል፣ ግን ይዘታቸውን አያነብም፣ ሃሽ አያደርግም፣ አይተነትንም ወይም ዲኮድ አያደርግም። ከተፈረመው ማኒፌስት አነስተኛ World እና SORA Nexus ሁኔታ ይገነባል፣ ትክክለኛውን የKura ሃሽ ቅድመ ክፍል በንባብ ብቻ ያያይዛል፣ የsnapshot World፣ የብሎክ ሃሽ አደራደር፣ የግብይት ታሪክ፣ የተመነጩ ኢንዴክሶችና የቋሚ መልሶ ማግኛ ጆርናሎች ሳይከፈቱ ይቆያሉ። የMerkle፣ ቀኖናዊና የትርጉም snapshot ኦዲቶች፣ የታሪክ ብሎክ/የመጨረሻነት/SCCP ማስታረቅ፣ የSumeragi ንቁ-ከፍታ መልሶ ማግኛ፣ የማዋሃድና የጥያቄ ጆርናሎች፣ የመስመር ማኒፌስት/ማሟላት ምንጮች፣ በKura የተደገፉ የSoraFS ማህደሮች፣ ተደጋጋሚ የማከማቻ ሒሳብ እና አማራጭ የአገልግሎት ማስታረቂያዎች ወደ በኋላ ይተላለፋሉ። አካባቢያዊ የግብይት መቀበል፣ ሀሳብ ማቅረብ፣ ድምፅ መስጠት፣ ቀኖናዊ የሁኔታ ለውጦችና ረዳት አምራቾች ተዘግተው ይቆያሉ። Kura ራሱ የጸሐፊ ጅምርንና ቋሚ ለውጦችን ይከለክላል፤ የpipeline እና FASTPQ ቋሚ ማከማቻ ወረፋዎች ሥራን ከማቆየት ወይም ኢንኮድ ከማድረግ ይልቅ ወዲያውኑ ይከለክላሉ። የKura ንባብ APIs የጥገናና የቋሚ ማከማቻ ማመሳሰል ባህሪንም ያሰናክላሉ፦ ጊዜያዊ sidecars ወደ ቋሚ ማከማቻ አይዛወሩም፣ የጎደሉ የመስመር ውጤቶች አይታተሙም፣ የሂደት ግስጋሴ መከላከያዎችም fsync አይደረጉም። Sumeragi እና የግብይት gossip አይጀመሩም። Torii የጤና፣ የሕያውነት፣ የዝግጁነት፣ የpeer እና የውቅር ክዋኔዎችን ብቻ ያቀርባል፤ API-version፣ ሁኔታ፣ metrics እና ሁሉም መደበኛ የሁኔታ/ታሪክ መንገዶች አይገኙም። በStrict እስኪጀመር ድረስ ዝግጁነት አይገኝም።

`fast`-ን ችግር ሲከሰት ብቻ ይጠቀሙ። አገልግሎቱ ሲረጋጋ ኖዱን ያቁሙ፣ ወደ `strict` ይመልሱና እንደገና ያስነሱት። ይህም አቻው ብሎኮችን እንደገና ማመንጨት ከመጀመሩ በፊት ለበኋላ የተላለፉት ፍተሻዎችና ጠቋሚዎችን እንደገና የመገንባት ሥራዎች በሙሉ እንዲከናወኑ ያስችላል። የFast ሁነታ ለበኋላ የተላለፈውን የማዋሃድ ክንውን መዝገብ አይፈልግም። መደበኛውን ማከማቻ አይፈጥርም፣ አይጠግንም፣ አያሳጥርም፣ ከውጭም አያስመጣም። ይፋ ያልሆኑ የመጨረሻ ክፍሎችንና በመጠባበቅ ላይ ያሉ የረዳት ውሂብ መልሶ ማግኛ ደረጃዎችን ሳያነብና ሳይቀይር ያልፋቸዋል። እነዚህን ለStrict መልሶ ማግኛ ሂደት ይተዋቸዋል። ከውጭ የገባ፣ ሃሾችን ብቻ የያዘ የአንድ ጊዜ ሁኔታ ቅጂ ምንጭ ታሪክ አሁንም አይገኝም። ወቅታዊው ቅጂ ከሌለ ወይም ትክክል ካልሆነ ሂደቱ ወዲያውኑ ሳይሳካ ይቀራል። Fast እንደ መጠባበቂያ አማራጭ ከባዶ የመዝገብ ሁኔታ ተነስቶ ወይም ያለፉ ብሎኮችን እንደገና በማስኬድ ፈጽሞ መልሶ አይገነባም።

<param-table default-value=strict>
<template #type>

ሕብረቁምፊ፣ ሊወስዳቸው የሚችላቸው እሴቶች፦

- `strict`፦ ሙሉ ፍተሻና በመደበኛው ሂደት ብሎኮችን ማመንጨት
- `fast`፦ በአደጋ ጊዜ ኖዱን በውስን አቅም ማስነሳት። አቻው በStrict እንደገና እስኪነሳ ድረስ ምንም ብሎክ አያመነጭም።

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

ብሎኮቹ የሚከማቹበትን ማውጫ[^paths] ይገልጻል።

በተጨማሪም [`snapshot.store_dir`](#param-snapshot-store-dir) ይመልከቱ።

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

### የዲስክ አጠቃቀምና የውሂብ ዘላቂነት {#kura-durability}

| ቅንብር | ነባሪ | ዓላማ |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | ለብሎክ ማከማቻ የሚውል ከፍተኛው የዲስክ ቦታ። `0` ማለት ገደብ የለም ማለት ነው። Env፦ `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` የተጻፈውን ውሂብ በየተወሰነ ጊዜ ወደ ዲስክ ያስተላልፋል። `always` በተጻፈ ቁጥር ያስተላልፋል። Env፦ `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | የ`batched` የጊዜ ልዩነት። Env፦ `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

አዳዲስ ብሎኮችን በኮንሶሉ ላይ ማተምን የሚያነቃ ጠቋሚ።

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

ቡሊያን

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

## ወረፋ {#queue}

### `queue.capacity` {#param-queue-capacity}

በወረፋ ውስጥ ሊጠብቁ የሚችሉ ግብይቶች ከፍተኛ ብዛት።

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

ለአንድ ተጠቃሚ በወረፋ ውስጥ ሊጠብቁ የሚችሉ ግብይቶች ከፍተኛ ብዛት።

የግብይቶችን ፍሰት ለመገደብ ይህን አማራጭ ይጠቀሙ።

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

ይህ ጊዜ ሲያልፍ ግብይቱ ገና በወረፋው ውስጥ ካለ ይወገዳል።

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### ሌሎች የወረፋ ገደቦች {#queue-other}

| ቅንብር | ነባሪ | ዓላማ |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | በወረፋ ላይ ያሉ ግብይቶች የሚይዙት የማህደረ ትውስታ ቦታ ግምት |
| `queue.expired_cull_interval_ms` | `1_000` | ጊዜያቸው ያለፈባቸውን ግብይቶች ለመለየት በሚደረጉ ፍተሻዎች መካከል ያለ ጊዜ |
| `queue.anonymous_ballots.pending_limit` | `1_024` | ተፈትሸው ብሎክ የሚጠብቁ የመራጮችን ማንነት የሚሰውሩ የፓርላማ ድምፅ መስጫዎች። `queue.capacity` አይጠቀሙም |

## Sumeragi {#sumeragi}

Sumeragi የ[ስምምነት](/am/blockchain/consensus.md) ሞተር ነው። የስምምነት ሁነታው፣ ብሎኮች የሚመረቱበት የጊዜ ልዩነት፣ ኮሚቴውና ምልአተ ጉባኤው የሚወሰኑት በጀነሲስና በመዝገቡ ነው። እዚህ ያሉት ቅንብሮች የሚቆጣጠሩት የአካባቢውን ኖድ ብቻ ነው።

### `sumeragi.role` {#param-sumeragi-role}

በስምምነት ሂደቱ ውስጥ ኖዱ የሚሠራው ሥራ።

<param-table default-value=validator>
<template #type>

ሕብረቁምፊ፣ ሊወስዳቸው የሚችላቸው እሴቶች፦

- `validator`፦ ብሎኮችን በመገንባትና ድምፅ በመስጠት ይሳተፋል
- `observer`፦ ብሎኮችን ይቀበላል፣ ድምፅ አይሰጥም

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### የቁልፍ ደህንነት {#sumeragi-key-safety}

አረጋጋጭ ለአንድ ደረጃ በሁለት የተለያዩ ድምፆች ላይ ፈጽሞ መፈረም የለበትም። እነዚህ ፋይሎች ኖዱ እንደገና ከተነሳ በኋላ ይህ እንዳይከሰት ይከላከላሉ። ከመጠባበቂያ ቅጂ መልሰው አይጫኗቸው።

| ቅንብር | ነባሪ | ዓላማ |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | ከ`kura.store_dir` ጎን፣ ስሙ `<name>-sumeragi-records` | በእያንዳንዱ የስምምነት ቁልፍ የተፈረመውን የሚያሳይ መዝገብ። ከ`kura.store_dir` ውጭ መሆን አለበት |
| `sumeragi.installation_log` | ከ`kura.store_dir` ጎን፣ ስሙ `<name>-sumeragi-installation.log` | በዚህ ኖድ ላይ የተጫኑ ቁልፎች መዝገብ። ከ`records_dir` ውጭ መሆን አለበት |
| `sumeragi.retired_keys` | ባዶ | በአዲስ የተተኩ የቆዩ የስምምነት ቁልፎች። በዝርዝሩ ውስጥ በቋሚነት እንዲቆዩ ያድርጉ |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | ተቀባይነት ያላቸው የስምምነት ቁልፍ ስልተ ቀመሮች |
| `sumeragi.keys.activation_lead_blocks` | `1` | አዲስ ቁልፍ ይፋ ከሆነበት እስከሚያገለግልበት ድረስ የሚያስፈልጉ ብሎኮች ዝቅተኛ ብዛት |
| `sumeragi.keys.overlap_grace_blocks` | `8` | አሮጌውና አዲሱ ቁልፍ አብረው ተቀባይነት የሚኖራቸው ለስንት ብሎኮች እንደሆነ |

### የጊዜ ቅንብሮችን መተካት {#sumeragi-timing}

ኖዱ እነዚህን እሴቶች የሚመርጠው በኮሚቴው አባላት ብዛት መሠረት ነው። አንዱን እንኳ የሚያቀናብሩት ችግር መኖሩን በመለኪያ ካረጋገጡ በኋላ ብቻ ይሁን። ኖዱ ሲነሳ ሁሉንም እሴቶች በአንድነት ይፈትሻል።

| ቅንብር | እስከ 9 አባላት | 10 ወይም ከዚያ በላይ አባላት | ዓላማ |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | ለስምምነት ሙከራ የሚሰጥ የመጀመሪያ የጊዜ ገደብ |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | ለስምምነት ሙከራ የሚሰጥ ረጅሙ የጊዜ ገደብ |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | ኖዱ ድምፆቹን እንደገና ከመላኩ በፊት የሚጠብቀው ጊዜ |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | ኖዱ ሥራ ሲፈታ በሁኔታ መልእክቶች መካከል ያለው ጊዜ |
| `sumeragi.build_timeout_ms` | `200` | `200` | መሪው ብሎክ ለመገንባት የሚሰጠው ጊዜ |
| `sumeragi.fetch_retry_ms` | `250` | `500` | የጎደለ የብሎክ ይዘት እንደገና እስኪጠየቅ የሚያልፈው ጊዜ |
| `sumeragi.sync_batch` | `64` | `64` | በአንድ የማመሳሰያ ጥያቄ ውስጥ ያሉ ግቤቶች |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | የማመሳሰያ ጥያቄ እስኪደገም የሚያልፈው ጊዜ |
| `sumeragi.max_observers` | `64` | `64` | ኖዱ የሚከታተላቸው ታዛቢዎች |

## SORA Nexus {#nexus}

`[nexus]` የአውታረ መረቡን መስመሮችና የውሂብ ቦታዎች ይገልጻል። አብዛኞቹን የዚህ ክፍል እሴቶች የተፈረመው የጀነሲስ ብሎክ ስለሚወስናቸው የተለዩ እሴቶች ያሏቸው ኖዶች አይነሱም። ለውጥ የሚያደርጉት ሁሉም ኖዶች በሚጋሩት ፋይል በኩል ብቻ ይሁን። [መስመሮችና የውሂብ ቦታዎች](/am/blockchain/lanes-and-dataspaces.md) የሚለውን ይመልከቱ።

| ቅንብር | ነባሪ | ዓላማ |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`፣ `nexus.lane_catalog` | `1`፣ ባዶ | አውታረ መረቡ ሲጀምር ያሉ መስመሮች |
| `nexus.dataspace_catalog` | ባዶ | ከ`universal` ውጭ ያሉ የውሂብ ቦታዎች |
| `nexus.routing_policy` | አብሮ የተሠራ | ግብይትን ወደ መስመር የሚመሩ ደንቦች |
| `nexus.autoscale.enabled` | `false` | የሥራ ጫናው ሲለዋወጥ መስመሮችን መጨመርና ማስወገድ |
| `nexus.registry.manifest_directory` | የለም | የመስመር ገላጭ ፋይሎች ማውጫ |
| `nexus.compliance.enabled` | `false` | የመስመሩ ግብይቶች ከፖሊሲው ጋር መጣጣማቸውን መፈተሽ |
| `nexus.storage.local_budget_bytes` | የለም | ለብሎኮች፣ ለአንድ ጊዜ ሁኔታ ቅጂዎችና ለSoraFS ውሂብ የሚውል ጠቅላላ የዲስክ ቦታ |

## የSORA Nexus አቶሚክ የግል ሒሳብ ማጠናቀቅ {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` አንድ ኖድ [በግል ሒሳብ ለማወራረድ](/am/get-started/atomic-private-settlement.md) የሚጠቀምበትን ማከማቻና የጥያቄዎችን ብዛት ይገድባል። እነዚህ ቅንብሮች ባህሪውን አያነቁም፣ ሰንሰለቱ የሚቀበለውንም አይለውጡም። ይህን የሚወስነው በሰንሰለቱ ላይ ያለው ፖሊሲ ነው።

| ቅንብር | ነባሪ | ዓላማ |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | በዚህ ኖድ ላይ የሚቀመጡ የተመሰጠሩ የሒሳብ ማወራረጃ መዝገቦች |
| `sidecar_max_total_bytes` | 3 GiB | የእነዚያ መዝገቦች ጠቅላላ መጠን |
| `sidecar_max_unbound_records_per_sponsor` | `32` | አረጋጋጮች ከማረጋገጣቸው በፊት ክፍያውን የሚሸፍን አንድ መለያ ሊይዛቸው የሚችላቸው መዝገቦች |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | አረጋጋጮች ከማረጋገጣቸው በፊት ክፍያውን የሚሸፍን አንድ መለያ ሊይዛቸው የሚችላቸው መዝገቦች መጠን |
| `max_inflight_requests` | `32` | በአንድ ጊዜ የሚካሄዱ የአንድ ዓይነት ጥያቄዎች |
| `max_inflight_requests_per_account` | `8` | በአንድ ጊዜ የሚካሄዱ የአንድ መለያ ጥያቄዎች |

## የአንድ ጊዜ ሁኔታ ቅጂ {#snapshot}

ይህ ሞጁል [የመዝገቡ ወቅታዊ ሁኔታ እይታ](/am/blockchain/world#world-state-view-wsv) የአንድ ጊዜ ሁኔታ ቅጂዎችን ያነባል፣ ይጽፋልም።

አንድ አቻ ሁሉንም ብሎኮች ከKura እንደገና ሳያስኬድ ዳግም መነሳት እንዲችል የአንድ ጊዜ ሁኔታ ቅጂዎች ወደ ተከታታይ ባይቶች የተቀየረ የመዝገቡ ወቅታዊ ሁኔታ እይታ የፍተሻ ነጥብ ይይዛሉ። ቋሚውን የብሎኮች ታሪክ የሚይዘውና እንደገና ለማስኬድ ዋና ምንጭ የሆነው አሁንም Kura ነው። ቅጂዎቹ ሂደቱን ያፋጥናሉ። ሲነሳ Iroha ቅጂውን መጫን ወይም እንደ መጠባበቂያ አማራጭ ብሎኮችን እንደገና ማስኬድ ከመወሰኑ በፊት የቅጂውን ሜታዳታ በውቅሩ ከተወሰነው ሰንሰለትና ከተከማቹት ብሎኮች ጋር ያመሳክራል።

::: tip የአንድ ጊዜ ሁኔታ ቅጂዎችን ማጥፋት

በአንድ ጊዜ ሁኔታ ቅጂዎች ሥርዓት ላይ ችግር ከተከሰተና የቀድሞ ቅጂዎች ሳይኖሩ ከባዶ መጀመር ከፈለጉ [`snapshot.store_dir`](#param-snapshot-store-dir) የሚጠቁምበትን ማውጫ ማስወገድ ይችላሉ።

:::

### `snapshot.mode` {#param-snapshot-mode}

የአንድ ጊዜ ሁኔታ ቅጂ ሥርዓቱ የሚሠራበት ሁነታ።

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

ሕብረቁምፊ፣ ሊወስዳቸው የሚችላቸው እሴቶች፦

- `read_write`፦ Iroha በ[`snapshot.create_every_ms`](#param-snapshot-create-every-ms) በተወሰነው የጊዜ ልዩነት የአንድ ጊዜ ሁኔታ ቅጂዎችን ይፈጥራል። ሲነሳ Iroha ቀደም ሲል የተቀመጠ ቅጂ ካለ ያነብና ከብሎክ ማከማቻው ጋር እኩል መዘመኑን ያረጋግጣል።
- `readonly`፦ ከ`read_write` ጋር ይመሳሰላል፣ ግን Iroha ምንም የአንድ ጊዜ ሁኔታ ቅጂ አይፈጥርም።
- `disabled`፦ Iroha አዲስ የአንድ ጊዜ ሁኔታ ቅጂዎችን አይፈጥርም፣ ሲነሳም ነባር ቅጂ አያነብም።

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

የአንድ ጊዜ ሁኔታ ቅጂዎች ምን ያህል ጊዜ ባለው ልዩነት እንደሚፈጠሩ።

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

የአንድ ጊዜ ሁኔታ ቅጂዎች የሚከማቹበት ማውጫ። `kura.store_dir` ቀይረው ይህን ቅንብር ከተዉት ኖዱ በውስጡ ያለውን `snapshot` ማውጫ ይጠቀማል።

በተጨማሪም [`kura.store_dir`](#param-kura-store-dir) ይመልከቱ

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

### ፊርማና መጠን {#snapshot-signing}

| ቅንብር | ነባሪ | ዓላማ |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | የኖድ ቁልፍ | በአዲስ የአንድ ጊዜ ሁኔታ ቅጂዎች ላይ የሚፈረምበት ቁልፍ |
| `snapshot.verification_public_key` | የኖድ ቁልፍ | ኖዱ የአንድ ጊዜ ሁኔታ ቅጂን ከመጫኑ በፊት የሚፈትሽበት ቁልፍ |
| `snapshot.max_payload_bytes` | 1 GiB | ኖዱ የሚጭነው የአንድ ጊዜ ሁኔታ ቅጂ ከፍተኛ መጠን |

## ቴሌሜትሪ {#telemetry}

`telemetry_profile` ኖዱ ምን እንደሚለካና ውጤቶቹን በየትኞቹ መስመሮች እንደሚያቀርብ ይወስናል። የ`[telemetry]` ክፍል የተለየና አማራጭ ነው። የአቻዎችን የምርመራ መረጃ ለውጭ ቴሌሜትሪ ሰብሳቢ ይልካል።

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

ሕብረቁምፊ፣ ሊወስዳቸው የሚችላቸው እሴቶች፦

- `disabled`፦ ቴሌሜትሪ የለም
- `operator`፦ የመለኪያዎችና የሁኔታ መስመሮች
- `extended`፦ በ`operator` ላይ ተጨማሪ ጊዜ የሚወስዱ ዝርዝር ልኬቶችን ይጨምራል
- `developer`፦ በ`operator` ላይ የገንቢ ውጤቶችን ይጨምራል
- `full`፦ ግንባታው የሚደግፈውን ሁሉ ያካትታል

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

የቴሌሜትሪ ሰብሳቢው የWebSocket URL። በ`ws://` ወይም በ`wss://` መጀመር አለበት።

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

እንደገና ከመገናኘት በፊት መጠበቅ ያለበት አጭሩ ጊዜ።

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

በዳግም ግንኙነት ሙከራዎች መካከል ያለውን የመጠበቂያ ጊዜ ለመጨመር ጥቅም ላይ የሚውለው የ2 ከፍተኛ አርቢ።

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

የሶፍትዌር ልማት ቴሌሜትሪ የሚጻፍበት ፋይል ዱካ

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### ማንቂያዎችና የውሂብ ሙሉነት {#telemetry-other}

| ቅንብር | ነባሪ | ዓላማ |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`፣ `telemetry.telegram_chat_id` | የለም | ማንቂያዎችን ወደ Telegram ውይይት መላክ። ሁለቱንም ያቀናብሩ |
| `telemetry.telegram_min_level` | የለም | ማንቂያ የሚያስነሳው ዝቅተኛው ደረጃ፣ ለምሳሌ `WARN` |
| `telemetry_integrity.enabled` | `true` | የጎደለ ግቤት እንዲታወቅ ወደ ውጭ የተላኩ ግቤቶችን በሃሾች ማገናኘት |
| `telemetry_integrity.state_dir` | የለም | ኖዱ እንደገና ከተነሳ በኋላ የሃሽ ሰንሰለቱን የሚያቆይ ማውጫ |

## ማከማቻና አፈጻጸም {#storage-and-execution}

| ቅንብር | ነባሪ | ዓላማ |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | በተደጋጋሚ ጥቅም ላይ የማይውል የሁኔታ ውሂብን ወደ ዲስክ ማዛወር |
| `tiered_state.cold_store_root` | የለም | የዚያ የሁኔታ ውሂብ ማውጫ |
| `pipeline.workers` | `0` | ግብይቶችን የሚያዘጋጁ የአፈጻጸም ክሮች። `0` ምርጫውን ለኖዱ ይተዋል |
| `pipeline.parallel_apply` | `true` | የማይጋጩ ግብይቶችን በትይዩ መፈጸም |
| `concurrency.scheduler_max_threads` | `0` | የመርሐ ግብር አውጪው ከፍተኛ የክሮች ብዛት። `0` ሁሉንም ፕሮሰሰሮች ይጠቀማል። Env፦ `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`፣ `accel.enable_metal`፣ `accel.enable_cuda` | `true` | የሃርድዌር ማፋጠኛ ሲገኝ መጠቀም። ያለ ማፋጠኛም ውጤቱ አንድ ነው |
| `accel.max_gpus` | የለም | ኖዱ የሚጠቀምባቸው GPU ከፍተኛ ብዛት። `0` ከሆነ አንዱንም አይጠቀምም |
| `norito.max_archive_len` | 1 GiB | ኖዱ የሚያነበው የNorito ማህደር ከፍተኛ መጠን። Env፦ `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | ለSM ስልተ ቀመሮች የሚያገለግሉ የፕሮሰሰር ትእዛዞች። `auto`፣ `force-enable` ወይም `force-disable`። Env፦ `CRYPTO_SM_INTRINSICS` |

መለያዎች ለመፈረም ሊጠቀሙባቸው የሚችሉት ስልተ ቀመሮች የሚወሰኑት በጀነሲስ እንጂ በ`[crypto]` አይደለም።

## የአውታረ መረብ ሰዓት {#nts}

`[nts]` የአቻዎችን ሰዓት ያነጻጽራል። ስምምነቱንም ሆነ የብሎኮችን የጊዜ ማኅተሞች አይለውጥም።

| ቅንብር | ነባሪ | ዓላማ |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | በሰዓት ናሙናዎች መካከል ያለው ጊዜ |
| `nts.max_offset_ms` | `1_000` | ኖዱ ችግር መኖሩን የሚያሳውቅበት የሰዓት ልዩነት። Env፦ `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` ችግሩን በክንውን መዝገብ ያሰፍራል። `reject` በተጨማሪም በአውታረ መረቡ ሰዓት ላይ የተመሠረቱ ግብይቶችን ውድቅ ያደርጋል። Env፦ `NTS_ENFORCEMENT_MODE` |

## የአገልግሎት ክፍሎች {#services}

እያንዳንዱ ክፍል አንድ አማራጭ አገልግሎት ያዋቅራል። አገልግሎቱ የሚፈልጋቸውን ቅንብሮች ለማየት አገናኙን ይክፈቱ።

| ክፍል | ነባሪ | ዓላማ | ተጨማሪ መረጃ |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | የተሰናከለ | የፋይል ማከማቻ፣ ፋይልን እንዳይሰረዝ ማድረግና መግቢያ በር | [SoraFS](/am/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | ማብሪያና ማጥፊያ የለውም፤ መዝገቡን ይከተላል | የተስተናገዱ መተግበሪያዎችና የInrou ምናባዊ ማሽኖች | [Soracloud](/am/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | የነቃ | ለNorito ዥረት የሚያገለግሉ ቁልፎችና የክፍለ ጊዜ ፋይሎች | [Norito Streaming](/am/reference/norito.md#norito-streaming) |
| `[gov]` | በጀነሲስ የተወሰነ | የድምፅ መስጫ ንብረቶች፣ ዋስትናዎች፣ የኮሚቴ አባላት ብዛትና የድምፅ መስጫ ጊዜያት | [አስተዳደር](/am/blockchain/governance.md) |
| `[oracle]` | በጀነሲስ የተወሰነ | የኦራክል ሽልማቶች፣ ቅጣቶችና የማጽደቂያዎች ብዛት | [የውቅር ምንጭ ኮድ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`፣ `[zk]` | `confidential.enabled` ይወስነዋል | የግል ንብረቶችና የማስረጃ ፍተሻዎች | [ማንነትን የሚሰውሩ ግብይቶች](/am/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | የግንኙነት ነጥቦች ከሌሉ የተሰናከለ | ከውጭ የሚገኙ የስጋት ግምገማ አገልግሎቶች | [የማጭበርበር ክትትል](/am/guide/security/fraud-monitoring.md) |
| `[sccp]` | የነቃ | በሰንሰለቶች መካከል ለሚሠሩ ደንበኞች ጠባቂ | [የውቅር ምንጭ ኮድ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`፣ `[content]` | `compute` የተሰናከለ ነው | የስሌት ጥሪዎችና የይዘት መስመሮች | [የውቅር ምንጭ ኮድ](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
