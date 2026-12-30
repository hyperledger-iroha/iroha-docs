---
translation_locale: dz
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: reviewed-delta+gpt-6.3-astra+claude-opus-5-6+human-reviewed

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# རིམ་སྒྲིག་གི་ཚད་བཟུང་ {#configuration-parameters}

ཤོག་ལེབ་འདི་ནང་ `iroha3d` མཐུད་མཚམས་ཀྱི་སྒྲིག་སྟངས་ཚུ་བཀོད་དེ་ཡོད། སྒྲིག་སྟངས་གཞན་ཆ་མཉམ་ལུ་སྔོན་སྒྲིག་ཡོདཔ་ལས་ མཐུད་མཚམས་མང་ཤོས་ཀྱིས་རང་གི་ཁ་བྱང་དང་ལྡེ་མིག་རྐྱངམ་ཅིག་སྒྲིགཔ་ཨིན། ཡིག་སྣོད་ཚུ་འབྲི་ཐངས་དང་མཉམ་སྦྲེལ་འབད་ཐངས་ལྷབ་ནི་ལུ་ ཧེ་མ་རང་ [Iroha རིམ་སྒྲིག་འབད་ནི](./index.md) ལྷག།

- `torii.address` བཟུམ་གྱི་མིང་འདི་གིས་ ཐིག་ཁྲམ་ `[torii]` ནང་གི་ལྡེ་མིག་ `address` ལུ་གོཝ་ཨིན།
- **Env** གིས་མཐའ་འཁོར་འགྱུར་ཅན་གྱི་མིང་སྟོནམ་ཨིན། `--config` གིས་འགོ་བཙུགས་མི་མཐུད་མཚམས་ཀྱིས་འགྱུར་ཅན་དེ་སྣང་མེད་བཞགཔ་ཨིན།
- མཐུད་མཚམས་ཀྱིས་ངོ་མ་ཤེས་པའི་ལྡེ་མིག་ཡོད་མི་ཡིག་སྣོད་ངོས་ལེན་མི་འབད།
- སྒྲིག་སྟངས་འདི་ཚུ་མཐུད་མཚམས་གཅིག་ལུ་རྐྱངམ་ཅིག་འཇུགཔ་ཨིན། སྡེབ་ཚན་བཟོ་བའི་དུས་མཚམས་བཟུམ་གྱི་ བདེན་དཔྱད་པ་ཆ་མཉམ་ལུ་གཅིག་མཚུངས་དགོ་པའི་ལམ་ལུགས་ཚུ་ [འགོ་ཐོག་སྡེབ་ཚན](/dz/reference/genesis.md) ལས་འོངམ་ཨིན།

ཞབས་ཏོག་གི་དབྱེ་ཚན་ལ་ལུ་ནང་ ཤོག་ལེབ་འདི་ནང་སྟོན་མི་ལས་ལྡེ་མིག་ལེ་ཤ་གིས་མངམ་ཡོད། དེ་ཚུ་ཆ་མཉམ་ [རིམ་སྒྲིག་གི་འབྱུང་ཁུངས་ཀོཌི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) ནང་ངེས་འཛིན་འབད་དེ་ཡོད།

[[toc]]

## རྩ་བའི་རིམ་པ {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

སྡེབ་ཐག་གི་མིང་། ཡོངས་འབྲེལ་གཅིག་གི་མཐུད་མཚམས་ཆ་མཉམ་གྱིས་གནས་གོང་གཅིག་ལག་ལེན་འཐབ་ཨིནམ་དང་ དེ་མིང་རྟགས་བཀོད་པའི་འགོ་ཐོག་སྡེབ་ཚན་དང་མཐུན་དགོ།

`chain` ནང་ལས་སྐྱོང་པ་གིས་གདམ་ཁ་རྐྱབ་མི་ `ChainId` བཙུགས། ཡིག་འབྲུ་ཆེ་ཆུང་སོ་སོར་ཕྱེ་སྟེ་ ASCII ཡིག་འབྲུ་ 1 ལས་ 128 ཚུན་ལག་ལེན་འཐབ། འགོ་དང་མཇུག་ལུ་ཡི་གུ་ཡང་ན་ཨང་ཡིག་བཙུགས། བར་ན་ `.`, `_`, `:`, `-` ཡང་བཙུགས་ཆོག།

ཚོང་འབྲེལ་ཚུ་ནང་གནས་གོང་འདི་མེད། དེ་ཚུ་ནང་འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཧེཤ་ཨིན་མི་ [ཡོངས་འབྲེལ་ ID](#param-genesis-expected-hash) ཡོདཔ་ལས་ ཡོངས་འབྲེལ་གཅིག་གི་དོན་ལུ་མིང་རྟགས་བཀོད་མི་ཚོང་འབྲེལ་ཅིག་གཞན་ཅིག་གུ་ཆ་མི་གནས།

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

མཉམ་རོགས་ཀྱི་མི་མང་ལྡེ་མིག། འདི་ ML-DSA-65 ཡང་ན་ BLS-normal ལྡེ་མིག་ཅིག་འོང་དགོཔ་དང་ ཡོངས་འབྲེལ་གཅིག་གི་བདེན་དཔྱད་པ་ཆ་མཉམ་གྱིས་ཨཱལ་གོ་རི་དམ་གཅིག་ལག་ལེན་འཐབ་ཨིན།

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

མཉམ་རོགས་ཀྱི་སྒེར་གྱི་ལྡེ་མིག། འདི་ `public_key` དང་ཆ་མཐུན་དགོ།

`private_key` དང་ [`private_key_file`](#param-private-key-file) གཉིས་ལས་གཅིག་རྐྱངམ་ཅིག་སྒྲིགས། ལྡེ་མིག་ཡིག་སྣོད་ལག་ལེན་འཐབ་པ་ཅིན་གསང་བ་དེ་རིམ་སྒྲིག་ནང་བཙུགས་མི་དགོ།

<param-table env="PRIVATE_KEY">
<template #type>

ཡིག་རྒྱུན་ སྒེར་གྱི་ལྡེ་མིག་གི་མཱལ་ཊི་ཧེཤ།

</template>།
</param-table>།

::: code-group

```toml [Config File]
private_key = "8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

```shell [Environment]
PRIVATE_KEY="8926201CA347641228C3B79AA43839DEDC85FA51C0E8B9B6A00F6B0D6B0423E902973F"
```

:::

### `private_key_file` {#param-private-key-file}

མཉམ་རོགས་ཀྱི་སྒེར་གྱི་ལྡེ་མིག་རྐྱངམ་ཅིག་ཡོད་པའི་ཡིག་སྣོད། མཐུད་མཚམས་ཀྱི་ལས་སྦྱོར་ཇོ་བདག་རྐྱངམ་ཅིག་གིས་ལྷག་ཚུགསཔ་སྦེ་བཞག་དགོ།

[`data_dir`](#param-data-dir) སྒྲིག་ཡོད་རུང་ལྡེ་མིག་རིམ་སྒྲིག་མ་འབད་བ་ཅིན་ མཐུད་མཚམས་ཀྱིས་ `<data_dir>/secrets/validator.key` ལག་ལེན་འཐབ་ཨིན།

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

མཐུད་མཚམས་ཀྱི་སྣོད་ཐོ། ཡིག་སྣོད་ནང་མ་བཀོད་མི་གནས་སྟངས་ཀྱི་འགྲུལ་ལམ་ཚུ་ `<data_dir>/state/` འོག་ལུ་དང་ ལྡེ་མིག་ཡིག་སྣོད་ཚུ་ `<data_dir>/secrets/` འོག་ལུ་བཞགཔ་ཨིན། འབྲེལ་བའི་འགྲུལ་ལམ་ཅིག་ དེ་བཀོད་མི་ཡིག་སྣོད་ཀྱི་སྣོད་ཐོ་ལས་འགོ་བཙུགསཔ་ཨིན།

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

[རྩིས་ཐོའི་ཁ་བྱང་](/dz/reference/i105.md) ཚུ་གི་སྔོན་རྟགས་གདམ་མི་ཨང་། Minamoto ལུ་ `753` དང་ Taira ལུ་ `369` ཡང་ན་ རང་གི་ཡོངས་འབྲེལ་ལུ་གནས་གོང་གཞན་ཅིག་ལག་ལེན་འཐབ། ཡོངས་འབྲེལ་གཅིག་གི་མཐུད་མཚམས་དང་ཞབས་ཏོག་ལེན་མི་ཆ་མཉམ་གྱིས་གནས་གོང་གཅིག་ལག་ལེན་འཐབ་དགོ།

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

སྔོན་ལས་ངེས་འཛིན་འབད་མི་བློ་གཏད་ཅན་གྱི་མཉམ་རོགས་ཚུའི་ཐོ།

དེ་ཚུ་ཆ་མཉམ་གྱིས་མཐུད་མཚམས་འདི་དང་མོས་མཐུན་ཨཱལ་གོ་རི་དམ་གཅིག་ ML-DSA-65 ཡང་ན་ BLS-normal ལག་ལེན་འཐབ་དགོ། བདེན་དཔྱད་པ་རེ་རེ་ལུ་ཆ་མཐུན་པའི་ [`trusted_peers_pop`](#param-trusted-peers-pop) ཐོ་བཀོད་རེ་ཡང་བྱིན།

<param-table env="TRUSTED_PEERS">
<template #type>

མཉམ་རོགས་ཀྱི་ཡིག་རྒྱུན་གྲལ་སྒྲིག། P2P ཁ་བྱང་ཤེས་པ་ཅིན་ `PUBLIC_KEY@ADDRESS` ལག་ལེན་འཐབ། `PUBLIC_KEY` རྐྱང་པ་ཡང་ལེནམ་ཨིནམ་དང་ དེ་སྦེ་བྱིནམ་ད་མཉམ་རོགས་ཕན་ཚུན་བརྡ་སྤེལ་ལས་མཉམ་རོགས་ཀྱི་ཁ་བྱང་འཚོལ་ཚུགས།

</template>།
</param-table>།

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

བདེན་དཔྱད་པ་ཨིན་མི་བློ་གཏད་ཅན་གྱི་མཉམ་རོགས་ཚུ་གི་ལྡེ་མིག་རང་ལག་ལུ་ཡོད་པའི་བདེན་ཁུངས་ཐོ་བཀོད། བདེན་ཁུངས་དེ་གིས་བདེན་དཔྱད་པ་ལུ་རང་གི་མི་མང་ལྡེ་མིག་དང་ཆ་མཐུན་པའི་སྒེར་གྱི་ལྡེ་མིག་ཡོདཔ་སྟོནམ་ཨིན། ཐོ་བཀོད་མེད་མི་བློ་གཏད་ཅན་གྱི་མཉམ་རོགས་འདི་ལྟ་རྟོག་པ་ཅིག་ཨིན། སྡེབ་ཐག་གི་རྗེས་སུ་འབྲང་རུང་ཚོགས་རྒྱན་མི་བཙུགས།

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` དང་ `pop_hex` ས་སྒོ་ཡོད་པའི་དངོས་པོ་ཚུའི་གྲལ་སྒྲིག

</template>།
</param-table>།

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

### རྩ་བའི་སྒྲིག་སྟངས་གཞན {#root-other}

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | མཐུད་མཚམས་ཀྱི་ལྡེ་མིག་ལས་བཏོནམ་ཨིན | SoraNet སྐྱེལ་འདྲེན་འབྲེལ་མཐུད་འགོ་བཙུགསཔ་ད་ མཐུད་མཚམས་ངོས་འཛིན་འབད་མི་ Ed25519 ལྡེ་མིག |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | མཐུད་མཚམས་ཀྱི་ལྡེ་མིག་ལས་བཏོནམ་ཨིན | ལྡེ་མིག་དེའི་གསང་བའི་ཆ་ཤས། མང་ཤོས་གཅིག་སྒྲིགས། |
| `telemetry_profile` | `operator` | [རྒྱང་འཇལ་གནད་སྡུད](#telemetry) ལུ་བལྟ། |
| `lifecycle.exit_on_stdin_close` | `false` | ཚད་ལྡན་ནང་འཇུག་ཁ་བསྡམསཔ་ད་མཐུད་མཚམས་བཀག། མཐུད་མཚམས་ལྟ་རྟོག་འབད་མི་ལས་རིམ་ལུ་རྐྱངམ་ཅིག་ཨིན། |

## འགོ་ཐོག་སྡེབ་ཚན {#genesis}

གསརཔ་འགོ་བཙུགས་ནི་དང་ལོག་འགོ་བཙུགས་ནི་གཉིས་ཆ་ར་ལུ་ འགོ་ཐོག་གནས་སྟངས་ཀྱི་བློ་གཏད་རྩ་བའི་འབྱུང་ཁུངས་གཅིག་ཏག་ཏག་དགོ། འདི་ `genesis.expected_hash` ཡང་ན་ `genesis.expected_hash_file` ཨིན། བཟོ་བཏོན་འབད་བའི་མཐུད་གྲོགས་རིམ་སྒྲིག་ཚུ་གིས་ཕྱི་མ་ལག་ལེན་འཐབ་སྟེ་ མིང་རྟགས་བཀོད་པའི་སྡེབ་ཚན་གྱི་ཟུར་ཁར་ཡོད་པའི་ `genesis.expected_hash` ལུ་སྟོནམ་ཨིན། བཟོ་བཏོན་འབད་བའི་སྔོན་སྒྲིག་འདྲ་བཤུས་འབད་བའི་སྐབས་ འབྲེལ་མཐུད་འདི་མ་ཉམས་པར་བཞག།

### `genesis.file` {#param-genesis-file}

`kagami genesis sign` གིས་བཟོ་མི་མིང་རྟགས་ཅན་གྱི་འགོ་ཐོག་སྡེབ་ཚན་ནང་དོན་གནད་སྡུད་ཀྱི་ཡིག་སྣོད་ལམ། བཟོ་བཏོན་འབད་མི་གསལ་སྡུད་ཚུ་གིས་སྤྱིར་བཏང་འདི་ Norito `.nrt` ཡིག་སྣོད་སྦེ་འབྲིཝ་ཨིན།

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

འགོ་ཐོག་སྡེབ་ཚན་གྱི་ལྡེ་མིག་ཆ་གཅིག་ལས་མི་མང་ལྡེ་མིག།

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

མིང་རྟགས་བཀོད་པའི་འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཧེཤ་ཨིན་མི་ ཡོངས་འབྲེལ་ ID ཡོད་པའི་ཡིག་སྣོད། Kagami གིས་འགོ་ཐོག་སྡེབ་ཚན་ལུ་མིང་རྟགས་བཀོདཔ་ད་འདི་འབྲིཝ་ཨིན། མཐུད་མཚམས་ཀྱི་འགོ་ཐོག་སྡེབ་ཚན་ཡང་ན་གསོག་འཇོག་འབད་མི་སྡེབ་ཐག་གི་ཧེཤ་སོ་སོ་ཨིན་པ་ཅིན་ མཐུད་མཚམས་འགོ་མི་བཙུགས།

མཐུད་མཚམས་འགོ་བཙུགས་ཐེངས་རེ་རེ་ལུ་ སྒྲིག་སྟངས་འདི་ཡང་ན་ [`genesis.expected_hash`](#param-genesis-expected-hash) དགོ།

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

ཡིག་སྣོད་གཞན་ཅིག་ལུ་གཞི་བསྟུན་འབད་ནི་མེད་མི་ཡིག་སྣོད་ཀྱི་དོན་ལུ་ ཡོངས་འབྲེལ་ ID རང་ཨིན། Kagami གིས་འབྲི་མི་གནས་གོང་ཆ་ཚང་ སྔོན་རྟགས་ `hash:` དང་ཞིབ་དཔྱད་བསྡོམས་བཅས་འདྲ་བཤུས་བརྐྱབ།

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

མིང་རྟགས་མ་བཀོད་པའི་འགོ་ཐོག་སྡེབ་ཚན་གྱི་ཁ་གསལ་ཡིག་སྣོད་ཀྱི་གདམ་ཁ་ཅན་གྱི་འགྲུལ་ལམ། མཐུད་མཚམས་ཀྱིས་འགོ་བཙུགསཔ་ད་ དེ་མིང་རྟགས་བཀོད་པའི་འགོ་ཐོག་སྡེབ་ཚན་དང་ཕྱདཔ་ཨིན།

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## ཡོངས་འབྲེལ {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

མོས་མཐུན་ (sumeragi) དང་སྡེབ་ཚན་མཉམ་སྒྲིག་ (block_sync) གི་དོན་ལུ་ p2p བརྡ་དོན་སྤེལ་ནིའི་ཁ་བྱང་།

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

མཉམ་རོགས་ཕན་ཚུན་གྱི་ཁ་བྱང་ (མཉམ་རོགས་གཞན་ཚུ་གིས་མཐོང་མི་ཕྱི་ཁའི་ཁ་བྱང་)།

མཐུད་དེ་ཡོད་མི་མཉམ་རོགས་ཚུ་ལུ་ཕན་ཚུན་བརྡ་སྤེལ་ཐོག་གཏངམ་ཨིན། དེ་ལས་དེ་ཚུ་གིས་མཉམ་རོགས་གཞན་ལུ་དེ་སྦེ་རང་སྤེལ་ཚུགས།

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

སྡེབ་ཚན་མཉམ་སྒྲིག་འཕྲིན་དོན་གཅིག་ཐོབ་མི་མཉམ་རོགས་ཀྱི་གྱངས་ཁ་མང་མཐའ།

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

སྡེབ་ཚན་མཉམ་སྒྲིག་འཕྲིན་དོན་ཚུ་གི་བར་ནའི་དུས་ཡུན། ཐུང་ཤོས་མི་ལི་སྐར་ཆ་ 100 ཨིནམ་དང་ རིང་ཤོས་དེ་ `network.block_gossip_max_period_ms` གིས་སྒྲིགཔ་ཨིན། སྔོན་སྒྲིག་སྐར་ཆ་ 30 ཨིན།

ཕན་ཚུན་བརྡ་སྤེལ་ཐེངས་མངམ་འབདཝ་ད་མཉམ་སྒྲིག་གི་དུས་ཡུན་ཐུང་ཀུ་འགྱོ་རུང་ ཡོངས་འབྲེལ་ལུ་འགན་ལས་བརྒལ་སྲིད།

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

ཕན་ཚུན་བརྒྱུད་སྤེལ་གྱི་སྡེ་ཚན་འཕྲིན་དོན་ཅིག་ནང་ཚོང་འབྲེལ་གྱི་གྱངས་ཁ་མང་མཐའ་ 512 ཚུན།

ཚད་ཆུང་ཀུ་བཟོཝ་ད་མཉམ་སྒྲིག་ལུ་དུས་ཡུན་རིངམ་འགོར་རུང་ གནད་སྡུད་འཕྲིན་ཐུམ་ལེ་ཤ་བྱངམ་ཨིན་པ་ཅིན་ཕན་ཐོགས།

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

བསྒུག་སྟེ་ཡོད་མི་ཚོང་འབྲེལ་ཚུ་མཉམ་རོགས་ལུ་ལོག་གཏང་ནིའི་དུས་མཚམས། ཚོང་འབྲེལ་གསརཔ་ཅིག་དུས་མཚམས་འདི་ལུ་མ་བསྒུགས་པར་འཕྲལ་རང་བརྒྱུད་གཏངམ་ཨིན།

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

མཉམ་རོགས་ལཱ་མེད་པར་སྡོད་སྐབས་དེ་དང་མཐུད་ལམ་མ་བཏོག་པའི་ཧེ་མ་བསྒུག་ནིའི་དུས་ཡུན།

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### མཐུད་ལམ་གྱི་ཚད་དང་འཛུལ་སྤྱོད {#network-limits}

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | ཚད་མེད | དུས་གཅིག་ལུ་ནང་ན་འོང་མི་མཉམ་རོགས་མཐུད་ལམ |
| `network.max_total_connections` | ནང་སྒྲིག་ཚད | དུས་གཅིག་ལུ་ཡོད་མི་མཉམ་རོགས་མཐུད་ལམ་ཆ་མཉམ |
| `network.preauth_timeout_ms` | `30_000` | མཐུད་ལམ་གསརཔ་ཅིག་གིས་རང་གི་ངོ་རྟགས་བདེན་ཁུངས་སྟོན་ནིའི་དུས་ཡུན |
| `network.preauth_max_connections_per_ip` | `8` | IP ཁ་བྱང་གཅིག་ལས་འོང་སྟེ་ངོ་རྟགས་ཀྱི་བདེན་ཁུངས་མ་སྟོན་མི་མཐུད་ལམ |
| `network.dial_timeout_ms` | `5_000` | ཕྱི་ཁར་མཐུད་ནིའི་འབད་རྩོལ་ཐེངས་གཅིག་གི་དུས་ཚད |
| `network.allowlist_only` | `false` | `network.allow_keys` ནང་ལྡེ་མིག་ཡོད་མི་མཉམ་རོགས་རྐྱངམ་ཅིག་ངོས་ལེན་འབད། |
| `network.allow_keys`, `network.deny_keys` | སྟོངམ | ངོས་ལེན་འབད་ནི་ཡང་ན་མི་འབད་ནིའི་མཉམ་རོགས་ཀྱི་མི་མང་ལྡེ་མིག |
| `network.allow_cidrs`, `network.deny_cidrs` | སྟོངམ | ངོས་ལེན་འབད་ནི་ཡང་ན་མི་འབད་ནིའི་ IP ཁ་བྱང་ཁྱབ་ཚད |
| `network.max_frame_bytes` | 32 MiB དེ་ཅིག | གསང་བཟོ་འབད་ཡོད་པའི་འཕྲིན་དོན་སྦོམ་ཤོས། Env `P2P_MAX_FRAME_BYTES` |

### སྐྱེལ་འདྲེན་དང་བརྒྱུད་སྐྱེལ {#network-transport}

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` སྦེ་བཞག། མཉམ་རོགས་ཚུ་ TCP གུ་ TLS གིས་མཐུདཔ་ཨིནམ་དང་ `true` སྦེ་བཞག་པ་ཅིན་མཐུད་མཚམས་འགོ་མི་བཙུགས། Env `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | TCP གི་གནད་སྡུད་ཐུམ་ཆུང་ཚུ་ཕྱིར་འགྱངས་མེད་པར་གཏང་། Env `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | མེད | ཕྱིར་ཐོན་མཉམ་རོགས་མཐུད་ལམ་གྱི་ངོ་ཚབ |
| `network.relay_mode` | `disabled` | ཕན་ཚུན་མཐུད་མ་ཚུགས་མི་མཉམ་རོགས་ཚུ་གི་དོན་ལུ་བརྒྱུད་གཏང་ཐངས་ `disabled`, `hub`, `spoke` ཡང་ན་ `assist` |
| `network.relay_hub_addresses` | སྟོངམ | `spoke` ཡང་ན་ `assist` མཐུད་མཚམས་མཐུད་སའི་བརྒྱུད་སྐྱེལ་ལྟེ་བ་ཚུ |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN ཞབས་ཏོག། [SoraNet](/dz/blockchain/sora-nexus-services.md#soranet) ལུ་བལྟ། |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii སར་བར་གྱིས་ཉན་དགོ་ས་དང་ཞབས་ཏོག་ལེན་མི་ཚུ་གིས་ཞུ་བ་གཏང་སའི་ཁ་བྱང་།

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

[Torii མཐུད་ས་ཚུ](/dz/reference/torii-endpoints.md) གིས་ལེན་མི་ཞུ་བའི་ནང་དོན་རྗེན་པ་ནང་བཱའིཊི་གི་གྱངས་ཁ་མང་མཐའ།

ཚད་བཀག་འདི་ DOS གནོད་འཚེ་བཀག་ནི་ལུ་ལག་ལེན་འཐབ་ཨིན།

<param-table>
<template #type>

གྱངས་ཁ་ (བཱའིཊི་གི)

</template>།
<template #default-value>

`64_000_000` (བཱའིཊི་ས་ཡ་ 64)

</template>།
</param-table>།

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

འདྲི་དཔྱད་ཅིག་ལུ་འཛུལ་སྤྱོད་མ་འབད་བར་མཛོད་ནང་བཞག་ཆོག་པའི་དུས་ཡུན།

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

ཤུགས་ལྡན་འདྲི་དཔྱད་ཀྱི་གྱངས་ཁ་མང་མཐའ།

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

ལག་ལེན་པ་གཅིག་ལུ་ཤུགས་ལྡན་འདྲི་དཔྱད་ཀྱི་གྱངས་ཁ་མང་མཐའ།

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### ཞུ་བའི་ཚད {#torii-limits}

གཏང་ཚད་ཀྱི་ཚད་མཚམས་ “མཐོ་དྲགས” སྦེ་བཀོད་མི་ཚུ་གིས་སྤྱིར་བཏང་ལག་ལེན་གྱི་མགྱོགས་ཚད་མི་ཕབ། མི་མང་མཐུད་མཚམས་ལུ་གནས་གོང་དམའ་སུ་སྒྲིགས།

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | དུས་གཅིག་ལུ་ཡོད་མི་ TCP མཐུད་ལམ |
| `torii.transport.http.max_connections_per_ip` | `64` | IP ཁ་བྱང་གཅིག་ལས་འོང་མི་ TCP མཐུད་ལམ |
| `torii.transport.http.max_streams_per_client` | `32` | ཞབས་ཏོག་ལེན་མི་གཅིག་གི་འབྱུང་རྐྱེན་རྒྱུན་སྤེལ་དང་ WebSocket ལཱ་ཡུན |
| `torii.transport.trusted_proxy_cidrs` | སྟོངམ | `X-Forwarded-For` མགོ་ཡིག་ནང་ཞབས་ཏོག་ལེན་མིའི་ཁ་བྱང་བྱིན་མི་ལྡོག་ཕྱོགས་ངོ་ཚབ་ཚུ |
| `torii.preauth_rate_per_ip_per_sec` | མཐོ་དྲགས | IP ཁ་བྱང་གཅིག་ལས་སྐར་ཆ་རེ་ལུ་འོང་མི་ཞུ་བ |
| `torii.query_rate_per_authority_per_sec` | མཐོ་དྲགས | རྩིས་ཐོ་གཅིག་ལས་སྐར་ཆ་རེ་ལུ་འོང་མི་འདྲི་དཔྱད |
| `torii.tx_rate_per_authority_per_sec` | མཐོ་དྲགས | རྩིས་ཐོ་གཅིག་ལས་སྐར་ཆ་རེ་ལུ་འོང་མི་ཚོང་འབྲེལ |
| `torii.query_max_inflight` | `256` | དུས་གཅིག་ལུ་གཡོག་བཀོལ་མི་འདྲི་དཔྱད |
| `torii.query_heavy_max_inflight` | `64` | དུས་གཅིག་ལུ་གཡོག་བཀོལ་མི་ཐོན་ཁུངས་མངམ་དགོ་པའི་འདྲི་དཔྱད |
| `torii.app_api_default_list_limit` | `100` | ཞབས་ཏོག་ལེན་མི་གིས་ཚད་མ་བཟོཝ་ད་ ཐོ་ཡིག་ལན་གསལ་ནང་གི་གྲལ་ཐིག་གྱངས་ཁ |
| `torii.app_api_max_list_limit` | `500` | ཞབས་ཏོག་ལེན་མི་གིས་ཞུ་ཚུགས་མི་གྲལ་ཐིག་གྱངས་ཁ་མང་མཐའ |
| `torii.events_buffer_capacity` | `10_000` | རྒྱུན་སྤེལ་ཞབས་ཏོག་ལེན་མི་མགྱོགས་ཚད་དམའ་མི་ཚུ་གི་དོན་ལུ་བཞག་མི་འབྱུང་རྐྱེན |
| `torii.ws_message_timeout_ms` | `10_000` | WebSocket འཕྲིན་དོན་གཅིག་གི་བསྒུག་ཡུན་ཚད་མཚམས |

### ངོ་རྟགས་བདེན་དཔྱད {#torii-auth}

ཞུ་བའི་མགོ་ཡིག་ཚུ་གི་དོན་ལུ་ [ངོ་རྟགས་བདེན་དཔྱད་མདོར་བསྡུས](/dz/reference/torii-endpoints.md#authentication-at-a-glance) ལུ་བལྟ།

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | བཀོལ་སྤྱོད་པའི་མིང་རྟགས་ཅན་གྱི་ཞུ་བ་ངོས་ལེན་འབད། |
| `torii.operator_signatures.allow_node_key` | `true` | མཐུད་མཚམས་ཀྱི་ལྡེ་མིག་གིས་མིང་རྟགས་བཀོད་མི་ཞུ་བ་ངོས་ལེན་འབད། |
| `torii.operator_signatures.allowed_public_keys` | སྟོངམ | བཀོལ་སྤྱོད་པའི་མི་མང་ལྡེ་མིག་གཞན་ཚུ |
| `torii.operator_auth.enabled` | `false` | འཛུལ་ལྡེ་ (WebAuthn) གིས་འགོ་བཙུགས་མི་བཀོལ་སྤྱོད་པའི་ལཱ་ཡུན་ཡང་དགོཔ་བཟོ། ལཱ་ཡུན་གྱིས་ཞུ་བའི་མིང་རྟགས་ཀྱི་ཚབ་མི་འབད། |
| `torii.operator_auth.tokens` | སྟོངམ | འཛུལ་ལྡེ་དང་པ་ཐོ་བཀོད་འབད་ཚུགས་མི་ཊོ་ཀེན་ཚུ |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | མེད | འཛུལ་ལྡེའི་དོན་ལུ་མངའ་ཁོངས་དང་ཝེབ་ཁ་བྱང་ཚུ |
| `torii.app_auth_max_clock_skew_secs` | `60` | མིང་རྟགས་ཅན་གྱི་རྩིས་ཐོའི་ཞུ་བ་ལུ་ཆོག་པའི་ཆུ་ཚོད་ཀྱི་ཁྱད་པར |
| `torii.app_auth_nonce_ttl_secs` | `300` | མཐུད་མཚམས་ཀྱིས་ཞུ་བའི་ཐེངས་གཅིག་ལག་ལེན་གྱི་གནས་གོང་དྲན་ཏེ་བཞག་པའི་དུས་ཡུན། ཆུ་ཚོད་ཀྱི་ཁྱད་པར་ལྡབ་གཉིས་ལས་ལྷག་དགོ། |
| `torii.require_api_token` | `false` | གློག་རིམ་གྱི་འགྲུལ་ལམ་ཚུ་ལུ་ API ཊོ་ཀེན་དགོཔ་བཟོ། |
| `torii.api_tokens` | མེད | ངོས་ལེན་འབད་མི་ API ཊོ་ཀེན་ཚུ |

### ཞབས་ཏོག {#torii-services}

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | མཉམ་སྦྲགས་དང་ཝེབ་ཧུཀ་གྱལ་རིམ་བཟུམ་གྱི་ Torii གིས་བཞག་མི་ཡིག་སྣོད་ཚུ |
| `torii.transport.https.address` | མེད | HTTPS ཉན་མི་ཁ་སྐོང་། ཐིག་ཁྲམ་དེ་ནང་རང་ `certificate_chain` དང་ `private_key` ཡང་སྒྲིགས། |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, སྟོངམ | Torii འབོད་ཚུགས་མི་མངའ་ཁོངས་གཞན་གྱི་ཝེབ་ཤོག་ལེབ་ཚུ |
| `torii.mcp.enabled` | `true` | AI ངོ་ཚབ་ལས་རིམ་ཚུ་གི་དོན་ལུ་ `/v1/mcp` འགྲུལ་ལམ |
| `torii.mcp.profile` | `read_only` | ངོ་ཚབ་ལས་རིམ་ཚུ་གིས་ལག་ལེན་འཐབ་ཚུགས་མི་ལག་ཆས་ `read_only`, `writer` ཡང་ན་ `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect དངུལ་ཁུག་གི་ལཱ་ཡུན། Env `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | ཝེབ་ཧུཀ་འགྲུལ་ལམ། Env `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | འགྲུལ་འཕྲིན་ལུ་ཐད་ཀར་གཏང་མི་བརྡ་བསྐུལ |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 དངུལ་སྤྲོད་འཕྲིན་དོན། Env `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | མཉམ་སྦྲགས་ཚུ་གི་བདེན་ཁུངས་རྒྱབ་ཁར་ཞིབ་དཔྱད་འབད་ནི། Env `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Norito ནང་དོན་ལག་ལེན་འཐབ་ཚུགས་མི་ཞབས་ཏོག་ལེན་མི་ཚུ། [Norito](/dz/reference/norito.md) ལུ་བལྟ། |
| `torii.account_onboarding` | མེད | མཐུད་མཚམས་ཀྱིས་རྩིས་ཐོ་བཟོ་ནིའི་དངུལ་སྤྲོད་ཚུགསཔ་བཟོ་མི་ཐིག་ཁྲམ |
| `torii.faucet` | མེད | རྩིས་ཐོ་གསརཔ་ཚུ་ལུ་བརྟག་དཔྱད་རྒྱུ་དངོས་གཏང་མི་ཐིག་ཁྲམ |

## དྲན་ཐོ་བཀོད་ཆས {#logger}

### `logger.level` {#param-logger-level}

_སྤྱིར་བཏང་_ དྲན་ཐོའི་ཁ་གསལ་ཚད་ (ཞིབ་ཕྲའི་རིམ་སྒྲིག་ལུ་ [`logger.filter`](#param-logger-filter) བལྟ)།

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

ཡིག་རྒྱུན་ བཀོད་ཆོག་པའི་གནས་གོང་ཚུ:

- `TRACE`: རིམ་པ་འོག་མའི་ལཱ་ཚུ་བརྩིས་ཏེ་འབྱུང་རྐྱེན་ག་ར།
- `DEBUG`: སྐྱོན་བརྟག་ལུ་ཕན་ཐོགས་པའི་སྐྱོན་སེལ་རིམ་པའི་འཕྲིན་དོན།
- `INFO`: སྤྱིར་བཏང་བརྡ་དོན་སྤྲོད་མི་འཕྲིན་དོན།
- `WARN`: འབྱུང་སྲིད་པའི་དཀའ་ངལ་སྟོན་མི་ཉེན་བརྡ།
- `ERROR`: སྤྱིར་བཏང་ལཱ་འབད་ཐངས་ལུ་བར་ཆད་རྐྱབ་རུང་འཕྲོ་མཐུད་གཡོག་བཀོལ་ཚུགས་པའི་འཛོལ་བ།

ཁྱོད་ཀྱི་ལག་ལེན་ལུ་འོས་འབབ་ཆེ་ཤོས་ཀྱི་རིམ་པ་གདམ། དྲན་ཐོའི་རིམ་པ་སོ་སོ་ལག་ལེན་འཐབ་ཐངས་ཀྱི་ཁ་གསལ་ཁ་སྐོང་ལུ་ [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) བལྟ།

</template>།
</param-table>།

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

[`logger.level`](#param-logger-level) གི་ཁ་སྐོང་ལུ་དྲན་ཐོའི་ཚགས་མ་ཞིབ་ཕྲ་ཚུ། འདི་གིས་དམིགས་གཏད་རེ་རེ་ལུ་དྲན་ཐོའི་ཁ་གསལ་ཚད་རང་དགོས་ལྟར་བཟོ་ཚུགས།

<param-table type=string env=LOG_FILTER>
<template #type>

ལམ་སྟོན་གཅིག་ཡང་ན་ལེ་ཤ་ལྷོད་རྟགས་ཀྱིས་དབྱེ་མི་ཡིག་རྒྱུན་ཅིག་ཨིན། ལམ་སྟོན་རེ་རེ་ལུ་དེ་དང་འབྲེལ་བའི་ཁ་གསལ་ཚད་མཐོ་ཤོས་ཀྱི་རིམ་པ་རེ་ཡོད་ཆོག། དེ་གིས་མཐུན་མི་རྗེས་འཚོལ་གྱི་དུས་མཚམས་དང་འབྱུང་རྐྱེན་ཚུ་ལྕོགས་ཅན་བཟོཝ་ (དཔེར་ན་ གདམ་ཨིནམ་) ཨིན། Iroha གིས་ཕྱིར་བཏོན་ཉུང་མི་རིམ་པ་ (`trace` ཡང་ན་ `info` བཟུམ་) ཚུ་ ཕྱིར་བཏོན་མང་མི་རིམ་པ་ (`error` ཡང་ན་ `warn` བཟུམ་) ལས་ཁ་གསལ་མངམ་སྟོན་མི་སྦེ་བརྩིཝ་ཨིན།

སྤྱིར་བཏང་ལུ་ལམ་སྟོན་གྱི་སྦྱོར་ཚུལ་ནང་ཆ་ཤས་དག་པ་ཅིག་ཡོད:

```
target[span{field=value}]=level
```

ཁ་གསལ་ཐེབས་ལུ་ [`tracing-subscriber` ཡིག་ཆ](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html) བལྟ།

</template>།

</param-table>།

::: code-group

```toml [Config File]
[logger]
filter = "iroha_core=debug,iroha_p2p=debug"
```

```shell [Environment]
LOG_FILTER=iroha_core=debug,iroha_p2p=debug
```

:::

::: info [`logger.level`](#param-logger-level) དང་གཅིག་ཁར་སྦྱར་ཐངས

`logger.filter` དང་ [`logger.level`](#param-logger-level) གཉིས་གཅིག་ཁར་ལཱ་འབདཝ་ཨིན། གཅིག་གིས་གཅིག་གི་ཚབ་མི་བཙུགས།

དཔེར་ན་ `logger.level` དེ་ `INFO` ལུ་དང་ `logger.filter` དེ་ `iroha_core=debug` ལུ་བཀོད་པ་ཅིན་ ཚགས་མའི་ཆ་ཚན་འདི་ `info,iroha_core=debug` འོངམ་ཨིན་ (སྡེ་ཕྲན་ག་ར་ལུ་ `info` དང་ `iroha_core` ལུ་ `debug` ཨིན)།

:::

### `logger.format` {#param-logger-format}

དྲན་ཐོའི་རྩ་སྒྲིག།

<param-table default-value=full env=LOG_FORMAT>
<template #type>

ཡིག་རྒྱུན་ བཀོད་ཆོག་པའི་གནས་གོང་ཚུ:

- `full`: སྔོན་སྒྲིག་རྩ་སྒྲིག་བཀོད་ཆས། འབྱུང་རྐྱེན་རེ་བྱུང་རེ་ལུ་མི་གིས་ལྷག་ཚུགས་པའི་དྲན་ཐོ་གྲལ་ཐིག་རེ་བཏོནམ་ཨིན། རྩ་སྒྲིག་བཀོད་མི་འབྱུང་རྐྱེན་གྱི་ཧེ་མ་ད་ལྟོའི་རྗེས་འཚོལ་དུས་མཚམས་ཀྱི་སྐབས་དོན་སྟོནམ་ཨིན།
- `compact`: གྲལ་ཐིག་ཐུང་ཀུ་བཟོ་ནི་ལུ་ལེགས་བཅོས་འབད་མི་སྔོན་སྒྲིག་རྩ་སྒྲིག་བཀོད་ཆས་ཀྱི་རྣམ་གྲངས་ཅིག། ད་ལྟོའི་རྗེས་འཚོལ་དུས་མཚམས་ཀྱི་སྐབས་དོན་ནང་གི་ས་སྒོ་ཚུ་ རྩ་སྒྲིག་བཀོད་མི་འབྱུང་རྐྱེན་གྱི་ས་སྒོ་ཚུའི་མཇུག་ལུ་སྦྱརཝ་ཨིན། དུས་མཚམས་ཀྱི་མིང་ཚུ་མི་སྟོནམ་དང་ ཁ་གསལ་ཚད་ཀྱི་རིམ་པ་ཡིག་འབྲུ་གཅིག་ལུ་བསྡུཝ་ཨིན།
- `pretty`: མི་གིས་ལྷག་ནི་འཇམ་ཐབས་ལུ་བཀོད་རིས་ལེགས་ཤོམ་སྦེ་རང་བཟོ་མི་གྲལ་ཐིག་ལེ་ཤ་ཅན་གྱི་དྲན་ཐོ་བཏོནམ་ཨིན། འདི་གཙོ་བོ་ས་གནས་ལུ་གོང་འཕེལ་དང་སྐྱོན་སེལ་འབདཝ་ད་ ཡང་ན་བརྡ་བཀོད་གྲལ་ཐིག་གི་གློག་རིམ་ནང་ལག་ལེན་འཐབ་ནི་ལུ་ཨིན། དེ་ཁར་དྲན་ཐོ་རང་བཞིན་གྱིས་དབྱེ་ཞིབ་འབད་ནི་དང་ས་སྟོང་ཉུང་སུ་ནང་གསོག་འཇོག་འབད་ནི་ལས་ ལྷག་ནི་འཇམ་ཏོང་ཏོ་དང་མཐོང་སྣང་ལེགས་ཤོམ་ལུ་གཙོ་རིམ་བྱིནམ་ཨིན།
- `json`: གྲལ་ཐིག་གསརཔ་གིས་དབྱེ་མི་ JSON དྲན་ཐོ་བཏོནམ་ཨིན། འདི་དབྱེ་ཞིབ་དང་བལྟ་ནིའི་ལག་ཆས་ཚུ་གིས་བཀོད་རིས་ཅན་གྱི་དྲན་ཐོ་ JSON སྦེ་ལེན་མི་རིམ་ལུགས་ཚུ་ནང་ལག་ལེན་ངོ་མའི་དོན་ལུ་ཨིན། JSON ཕྱིར་འདོན་དེ་མི་གིས་ལྷག་ནི་འཇམ་ཐབས་ལུ་ལེགས་བཅོས་འབད་དེ་མེད།

ཁ་གསལ་ཐེབས་དང་ཕྱིར་འདོན་གྱི་དཔེ་ཚུ་ལུ་ [`tracing-subscriber` ཡིག་ཆ](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html) བལྟ།

</template>།
</param-table>།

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

ཊར་མི་ནལ་གྱི་ཕྱིར་འདོན་ནང་ ANSI ཚོས་གཞི་ལག་ལེན་འཐབ། `iroha3d` གིས་ཨ་རྟག་རང་གནས་གོང་འདི་གི་ཚབ་ལུ་རང་གི་ [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) གདམ་ཁ་བཙུགསཔ་ལས་ གདམ་ཁ་དེ་རང་སྒྲིགས།

## Kura {#kura}

_Kura_ འདི་ Iroha གི་གཏན་གནས་གསོག་འཇོག་འཕྲུལ་ཆས་ཨིན་ (ཇ་པཱན་སྐད་ལས་ _མཛོད་ཁང་_ ཟེར་སླབ་ཨིན)།

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

དྲན་ཚད་ནང་སྡེབ་ཚན་མཇུག་གི་ N ཚུན་རྐྱངམ་ཅིག་གསོག་འཇོག་འབད་འོང་།

སྡེབ་ཚན་རྙིངམ་ཚུ་དྲན་ཚད་ལས་བཏོན་བཏང་སྟེ་ དགོ་པ་ཅིན་ཌིཀསི་ལས་ལོག་མངོན་གསལ་འབད་འོང་།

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

Kura འགོ་འཛུགས་ཐབས་ལམ། `strict` འདི་སྤྱིར་བཏང་དང་སྔོན་སྒྲིག་གི་ཐབས་ལམ་ཨིན། མཐུད་མཚམས་ཤུགས་ལྡན་མ་འགྱོ་བའི་ཧེ་མ་ ལོ་རྒྱུས་ཚད་ལྡན་ སླར་གསོའི་གྲུབ་ཆས་ ལྷན་ཐབས་ཟུར་ཐོ་དང་གསོག་འཇོག་ལག་ལེན་གྱི་རྩིས་བདེན་དཔྱད་འབདཝ་ཨིན།

`fast` འདི་འགོ་བཙུགསཔ་ད་རྩིས་ཞིབ་ཆ་ཚང་འབད་བ་ཅིན་ཞབས་ཏོག་ཆད་ཉེན་ཡོདཔ་ད་ བཀོལ་སྤྱོད་ཀྱི་གནས་སྟངས་ལོག་མཐོང་ཚུགས་ཐབས་ལུ་ཞབས་ཏོག་མར་ཕབ་འབད་མི་གློ་བུར་གྱི་ཐབས་ལམ་ཨིན། འདི་ལུ་ཧེ་མ་ `strict` གིས་འགོ་བཙུགས་མི་གསོག་འཇོག་དང་ གྲུབ་ཆས་ `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` དང་ `snapshot.merkle.json` ལྔ་ཏག་ཏག་ཡོད་མི་ད་ལྟོའི་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ཀྱི་ཐོན་རིམ་དགོ། མངའ་ཁོངས་སོ་སོར་ཕྱེ་མི་བཀོལ་སྤྱོད་པའི་མིང་རྟགས་ཀྱིས་ ཁྱབ་བསྒྲགས་འབད་མི་ནང་དོན་གནད་སྡུད་ཀྱི་བསྡུས་རྟགས་དང་ཚད་བཟོ་མི་ཁ་གསལ་ཡིག་སྣོད་བསྡམསཔ་ཨིན། ཁ་གསལ་ཡིག་སྣོད་ཀྱིས་ནང་དོན་གནད་སྡུད་ཀྱི་རིང་ཚད་ སྡེབ་ཐག་/ཡོངས་འབྲེལ་གྱི་ངོ་རྟགས་ མཇུག་གི་མཐོ་ཚད་དང་ཧེཤ་ SCCP སྲིད་བྱུས་ཀྱི་ཧེཤ་དང་འགོ་འཛུགས་ཀྱི་ཁུངས་རབས་ཡོད་མེད་བསྡམསཔ་ཨིན། Fast གིས་འགོ་འཛུགས་ཀྱི་ཁུངས་རབས་ངོས་ལེན་མི་འབད། གཏན་གནས་ Kura ལས་རྟགས་དང་གྱངས་ཁ་ སྡེབ་ཐག་མཇུག་གི་མཚམས་གསུམ་ཏག་ཏག་ཅོག་འཐདཔ་དགོ། གསར་བཏོན་དང་པའི་མཐུད་མཚམས་ཚུ་གིས་གྲུབ་ཆས་ལྔཔོ་དེ་རང་ལེནམ་ཨིན། གྲུབ་ཆས་ཀྱི་གྱངས་ཁ་ཡང་ན་ཡིག་སྣོད་མིང་གི་ཆ་ཚན་གཞན་ག་ཡང་ངོས་ལེན་མི་འབད།

Fast གིས་མིང་ལྔ་པོ་དེ་ཚུའི་ཐོ་བཟོ་སྟེ་ ནང་དོན་དང་ Merkle ཡིག་སྣོད་ཚུ་མེ་ཊ་གནད་སྡུད་ཀྱིས་འབྲེལ་མཐུད་འབདཝ་ཨིན། ཨིན་རུང་དེ་ཚུའི་ནང་དོན་ལྷག་ནི་ ཧེཤ་རྩིས་རྐྱབ་ནི་ དབྱེ་ཞིབ་འབད་ནི་ ཡང་ན་ཨང་བཤུག་ནི་མི་འབད། འདི་གིས་མིང་རྟགས་བཀོད་པའི་གསལ་ཐོ་ལས་ཉུང་མཐའི་ World དང་ SORA Nexus གནས་སྟངས་ བཟོ་ ཏག་ཏག་གི་ Kura ཧེཤ་འགོ་ཆ་ལྷག་ཙམ་སྦེ་མཐུདཔ་ཨིན། གནས་སྟངས་འདྲ་པར་གྱི་ World, སྡེབ་ཚན་ཧེཤ་གྱི་ཨེ་རེ་ ཚོང་འབྲེལ་ལོ་རྒྱུས་ བཏོན་པའི་ཟུར་ཐོ་ དང་བརྟན་བཞག་སླར་གསོའི་ཉིན་ཐོ་ཚུ་མི་ཁ་ཕྱེ། Merkle ཞིབ་དཔྱད་ གནས་སྟངས་འདྲ་པར་གྱི་ཚད་ལྡན་དང་གོ་དོན་ཞིབ་དཔྱད་ ཧེ་མའི་སྡེབ་ཚན་དང་མཐའ་དཔྱད་དང་ SCCP གི་མཐུན་སྒྲིག་ Sumeragi གི་ལག་ལེན་ནང་ཡོད་པའི་མཐོ་ཚད་སླར་གསོ་ མཉམ་བསྡུ་དང་འདྲི་དཔྱད་ཉིན་ཐོ་ རྒྱུན་ལམ་གྱི་གསལ་ཐོ་དང་མཐུན་སྒྲིག་འབྱུང་ཁུངས་ Kura ལུ་བརྟེན་པའི་ SoraFS ཡིག་མཛོད་ བསྐྱར་འཇུག་གསོག་འཇོག་རྩིས་ཞིབ་ དང་གདམ་ཁ་ཅན་ཞབས་ཏོག་མཐུན་སྒྲིག་མ་ལག་ཚུ་ཤུལ་ལུ་ཕར་བཤོལ་བཞགཔ་ཨིན། ཉེ་གནས་ཚོང་འབྲེལ་ངོས་ལེན་ གྲོས་འཆར་ ཚོགས་རྒྱན་ ཚད་ལྡན་འབྲི་ནི་ དང་ཟུར་སྣོན་བཟོ་བཏོན་མ་ལག་ཚུ་ལྕོགས་མིན་སྦེ་བཞགཔ་ཨིན། Kura རང་གིས་འབྲི་མི་མ་ལག་འགོ་བཙུགས་ནི་དང་བརྟན་བཞག་བསྒྱུར་བཅོས་ཚུ་ངོས་ལེན་མི་འབད། ལས་རིམ་འཕྲེང་དང་ FASTPQ གི་བརྟན་བཞག་གྲལ་རིམ་ཚུ་གིས་ལཱ་འདི་བཞག་ནི་ཡང་ན་ཨང་བཀོད་འབད་ནིའི་ཚབ་ལུ་ དེ་འཕྲལ་ལས་ངོས་ལེན་མི་འབད། Kura ལྷག་ནིའི་ APIs ཚུ་གིས་ཉམས་བཅོས་དང་བརྟན་བཞག་མཉམ་འབྱུང་གི་བྱ་སྤྱོད་ཡང་ལྕོགས་མིན་བཟོཝ་ཨིན། གནས་སྐབས་ཟུར་ཡིག་ཚུ་གཏན་འཇགས་སྦེ་མི་བཀལ་ མེད་པའི་རྒྱུན་ལམ་ཡིག་ཆ་ཚུ་མི་སྤེལ་ དང་ཡར་འཕེལ་བར་ཆད་ཚུ་ལུ་བརྟན་བཞག་མཉམ་འབྱུང་མི་འབད། Sumeragi དང་ཚོང་འབྲེལ་ཁྱབ་སྤེལ་འགོ་མི་བཙུགས། Torii གིས་གསོ་བ་ ལཱ་འབད་བཞིན་པ་ གྲ་སྒྲིག་ མཐུད་གྲོགས་ དང་རིམ་སྒྲིག་གི་ལས་བཀོལ་རྐྱངམ་ཅིག་སྟོནམ་ཨིན། API ཐོན་རིམ་ གནས་ཚད་ ཚད་འཇལ་ དང་སྤྱིར་བཏང་གནས་སྟངས་དང་ལོ་རྒྱུས་ཀྱི་ལམ་ག་ར་ལག་ལེན་འཐབ་མི་ཚུགས། Strict ཐབས་ལམ་ནང་ལོག་འགོ་མ་བཙུགས་ཚུན་ གྲ་སྒྲིག་ཆོག་པའི་གནས་ཚད་མི་ཐོབ།

རྐྱེན་ངན་བྱུངམ་ད་རྐྱངམ་ཅིག་ `fast` ལག་ལེན་འཐབ། ཞབས་ཏོག་བརྟན་ཏོག་ཏོ་འགྱོཝ་ཅིག་ མཐུད་མཚམས་བཀག་སྟེ་ `strict` ལུ་ལོག་བཀོད་ཞིནམ་ལས་ལོག་འགོ་བཙུགས། དེ་སྦེ་འབདཝ་ད་ མཉམ་རོགས་ཀྱིས་སྡེབ་ཚན་ལོག་མ་བཟོ་བའི་ཧེ་མ་ ཕར་ཕུད་བཞག་མི་ཞིབ་དཔྱད་དང་ཟུར་ཐོ་ལོག་བཟོ་ནི་ག་ར་གཡོག་བཀོལཝ་ཨིན། Fast ཐབས་ལམ་ལུ་ཕར་ཕུད་བཞག་མི་མཉམ་བསྡབ་དྲན་ཐོ་མི་དགོ། འདི་གིས་གསོག་འཇོག་ཚད་ལྡན་གསར་བཟོ་ བཅོ་ཁ་ མཇུག་བཏོག་ནི་ཡང་ན་ནང་འདྲེན་འབད་ནི་ཚུ་མི་འབད། དཔེ་སྐྲུན་མ་འབད་མི་མཇུག་ཆ་དང་བསྒུག་སྡོད་མི་ལྷན་ཐབས་སླར་གསོའི་རིམ་པ་ཚུ་མ་ལྷག་ མ་བསྒྱུར་བར་སྣང་མེད་བཞག་སྟེ་ Strict སླར་གསོ་ལུ་བཞགཔ་ཨིན། ནང་འདྲེན་འབད་མི་ཧེཤ་རྐྱངམ་ཅིག་ཡོད་པའི་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ཀྱི་ཁུངས་རབས་ད་རུང་མི་ཐོབ། ད་ལྟོའི་འདྲ་བཤུས་མེདཔ་ཡང་ན་ནུས་མེད་ཨིན་པ་ཅིན་འཕྲལ་རང་མཐར་མི་འཁྱོལ། Fast གིས་ཐབས་ལམ་འོག་མ་སྦེ་རྩིས་དེབ་ཀྱི་གནས་སྟངས་སྟོངམ་ལས་ལོག་བཟོ་ནི་ཡང་ན་ཧེ་མའི་སྡེབ་ཚན་ཚུ་བསྐྱར་གཡོག་བཀོལ་ཏེ་ལོག་བཟོ་ནི་རྩ་ལས་མི་འབད།

<param-table default-value=strict>
<template #type>

ཡིག་རྒྱུན་ བཀོད་ཆོག་པའི་གནས་གོང་ཚུ:

- `strict`: བདེན་དཔྱད་ཆ་ཚང་དང་ཨ་རྟག་དོ་བཟུམ་སྦེ་སྡེབ་ཚན་བཟོ་ནི།
- `fast`: ཚད་མཚམས་ཅན་གྱི་གློ་བུར་འགོ་འཛུགས། Strict ཐབས་ལམ་ནང་ལོག་འགོ་མ་བཙུགས་ཚུན་ མཉམ་རོགས་ཀྱིས་སྡེབ་ཚན་གཅིག་ཡང་མི་བཟོ།

</template>།
</param-table>།

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

སྡེབ་ཚན་ཚུ་གསོག་འཇོག་འབད་སའི་སྣོད་ཐོ་[^paths] བཀོདཔ་ཨིན།

[`snapshot.store_dir`](#param-snapshot-store-dir) ཡང་བལྟ།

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

### ཌིཀསི་ལག་ལེན་དང་གནད་སྡུད་ཡུན་གནས {#kura-durability}

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | སྡེབ་ཚན་གསོག་འཇོག་གི་ཌིཀསི་ས་སྟོང་མང་མཐའ། `0` འདི་ཚད་མེདཔ་ཨིན། Env `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` གིས་དུས་མཚམས་རེ་ལུ་བྲིས་མི་ཚུ་ཌིཀསི་གུ་ཕབ་སྲུང་འབདཝ་དང་ `always` གིས་འབྲི་ཐེངས་རེའི་ཤུལ་ལས་ཕབ་སྲུང་འབདཝ་ཨིན། Env `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` གི་དུས་མཚམས། Env `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

སྡེབ་ཚན་གསརཔ་ཚུ་ཀོན་སོལ་གུ་སྟོན་ནི་ལྕོགས་ཅན་བཟོ་མི་ཟུར་རྟགས།

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

བདེན་རྫུན་གནས་གོང་།

</template>།
</param-table>།

::: code-group

```toml [Config File]
[kura.debug]
output_new_blocks = true
```

```shell [Environment]
KURA_DEBUG_OUTPUT_NEW_BLOCKS=true
```

:::

## གྱལ་རིམ {#queue}

### `queue.capacity` {#param-queue-capacity}

གྱལ་རིམ་ནང་བསྒུག་སྡོད་མི་ཚོང་འབྲེལ་གྱི་གྱངས་ཁ་མང་མཐའ།

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

ལག་ལེན་པ་གཅིག་ལུ་གྱལ་རིམ་ནང་བསྒུག་སྡོད་མི་ཚོང་འབྲེལ་གྱི་གྱངས་ཁ་མང་མཐའ།

གཏང་ཚད་ཚད་འཛིན་འབད་ནི་ལུ་གདམ་ཁ་འདི་ལག་ལེན་འཐབ།

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

དུས་ཡུན་འདི་ཚངམ་ད་ཚོང་འབྲེལ་དེ་ད་རུང་གྱལ་རིམ་ནང་ཡོད་པ་ཅིན་བཏོན་གཏང་འོང་།

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### གྱལ་རིམ་གྱི་ཚད་གཞན {#queue-other}

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | གྱལ་རིམ་ནང་གི་ཚོང་འབྲེལ་ཚུ་ལུ་དགོ་པའི་དྲན་ཚད་ཕོག་ཚོད |
| `queue.expired_cull_interval_ms` | `1_000` | དུས་ཡོལ་ཚོང་འབྲེལ་ཞིབ་དཔྱད་ཐེངས་རེའི་བར་གྱི་དུས་ཡུན |
| `queue.anonymous_ballots.pending_limit` | `1_024` | ཞིབ་དཔྱད་འབད་དེ་སྡེབ་ཚན་ཅིག་ལུ་བསྒུག་མི་སྤྱི་ཚོགས་ཀྱི་མིང་མེད་རྒྱན་ཤོག་ཚུ། དེ་ཚུ་གིས་ `queue.capacity` ལག་ལེན་མི་འཐབ། |

## Sumeragi {#sumeragi}

Sumeragi འདི་ [མོས་མཐུན](/dz/blockchain/consensus.md) གྱི་འཕྲུལ་རིམ་ཨིན། མོས་མཐུན་ཐབས་ལམ་དང་ སྡེབ་ཚན་བཟོ་བའི་དུས་མཚམས་ ཚོགས་ཆུང་ ཚོགས་གྲངས་ཚུ་འགོ་ཐོག་སྡེབ་ཚན་དང་རྩིས་དེབ་ལས་འོངམ་ཨིན། ནཱ་གི་སྒྲིག་སྟངས་ཚུ་གིས་ས་གནས་ཀྱི་མཐུད་མཚམས་རྐྱངམ་ཅིག་ཚད་འཛིན་འབདཝ་ཨིན།

### `sumeragi.role` {#param-sumeragi-role}

མོས་མཐུན་ནང་མཐུད་མཚམས་ཀྱིས་འབད་མི་ལཱ།

<param-table default-value=validator>
<template #type>

ཡིག་རྒྱུན་ བཀོད་ཆོག་པའི་གནས་གོང་ཚུ:

- `validator` གིས་སྡེབ་ཚན་བཟོ་སྐྲུན་འབད་ནི་དང་ཚོགས་རྒྱན་བཙུགས་ནི་ནང་བཅའ་མར་གཏོགསཔ་ཨིན།
- `observer` གིས་སྡེབ་ཚན་ཚུ་ལེནམ་ཨིན་རུང་ཚོགས་རྒྱན་མི་བཙུགས།

</template>།
</param-table>།

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### ལྡེ་མིག་གི་ཉེན་སྲུང {#sumeragi-key-safety}

བདེན་དཔྱད་པ་ཅིག་གིས་རིམ་པ་གཅིག་ལུ་ཚོགས་རྒྱན་སོ་སོ་གཉིས་གུ་རྩ་ལས་མིང་རྟགས་བཀོད་མི་ཆོག། ཡིག་སྣོད་འདི་ཚུ་གིས་ལོག་འགོ་བཙུགས་ཞིནམ་ལས་དེ་སྦེ་འབྱུང་ནི་བཀགཔ་ཨིན། དེ་ཚུ་ཉེན་སྲུང་འདྲ་བཤུས་ལས་སླར་གསོ་མ་འབད།

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir` གི་ཟུར་ཁར་ `<name>-sumeragi-records` ཟེར་མི | མོས་མཐུན་ལྡེ་མིག་རེ་རེ་གིས་ག་ཅི་ལུ་མིང་རྟགས་བཀོད་ཅི་ག་གི་ཐོ། `kura.store_dir` གི་ཕྱི་ཁར་འོང་དགོ། |
| `sumeragi.installation_log` | `kura.store_dir` གི་ཟུར་ཁར་ `<name>-sumeragi-installation.log` ཟེར་མི | མཐུད་མཚམས་འདི་གུ་གཞི་བཙུགས་འབད་མི་ལྡེ་མིག་ཚུ་གི་ཐོ། `records_dir` གི་ཕྱི་ཁར་འོང་དགོ། |
| `sumeragi.retired_keys` | སྟོངམ | ལྡེ་མིག་བརྗེ་སོར་གྱི་ཤུལ་ལས་ཀྱི་མོས་མཐུན་ལྡེ་མིག་རྙིངམ་ཚུ། ཐོ་ཡིག་ནང་རྟག་བརྟན་སྦེ་བཞག། |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | ངོས་ལེན་འབད་མི་མོས་མཐུན་ལྡེ་མིག་གི་ཨཱལ་གོ་རི་དམ་ཚུ |
| `sumeragi.keys.activation_lead_blocks` | `1` | ལྡེ་མིག་གསརཔ་དཔར་བསྐྲུན་འབད་བའི་ཤུལ་ལས་ལག་ལེན་མ་འཐབ་ཚུན་དགོ་པའི་སྡེབ་ཚན་ཉུང་མཐའ |
| `sumeragi.keys.overlap_grace_blocks` | `8` | ལྡེ་མིག་རྙིངམ་དང་གསརཔ་གཉིས་ཆ་ར་ཆ་གནས་མི་སྡེབ་ཚན་གྱངས་ཁ |

### དུས་ཚོད་སྔོན་སྒྲིག་གི་ཚབ་བཙུགས་ནི {#sumeragi-timing}

མཐུད་མཚམས་ཀྱིས་ཚོགས་ཆུང་གི་འཐུས་མིའི་གྱངས་ཁ་དང་འཁྲིལ་ཏེ་གནས་གོང་འདི་ཚུ་གདམ་ཨིན། དཀའ་ངལ་ཅིག་གི་ཚད་འཇལ་ཞིནམ་ལས་རྐྱངམ་ཅིག་གནས་གོང་སྒྲིགས། མཐུད་མཚམས་ཀྱིས་འགོ་བཙུགསཔ་ད་ཚན་པ་ཆ་ཚང་ཞིབ་དཔྱད་འབདཝ་ཨིན།

| སྒྲིག་སྟངས | འཐུས་མི་ 9 ཚུན | འཐུས་མི་ 10 ཡང་ན་དེ་ལས་ལྷགཔ | དམིགས་དོན |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | མོས་མཐུན་གྱི་ཐེངས་ཅིག་གི་བསྒུག་ཡུན་ཚད་མཚམས་དང་པ |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | མོས་མཐུན་གྱི་ཐེངས་ཅིག་གི་བསྒུག་ཡུན་ཚད་མཚམས་རིང་ཤོས |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | མཐུད་མཚམས་ཀྱིས་རང་གི་ཚོགས་རྒྱན་ཚུ་ལོག་མ་གཏང་ཚུན་གྱི་དུས་ཡུན |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | ལཱ་མེདཔ་ད་གནས་ཚད་འཕྲིན་དོན་ཚུ་གི་བར་གྱི་དུས་ཡུན |
| `sumeragi.build_timeout_ms` | `200` | `200` | འགོ་དཔོན་གྱིས་སྡེབ་ཚན་ཅིག་བཟོ་སྐྲུན་འབད་ནིའི་དུས་ཡུན |
| `sumeragi.fetch_retry_ms` | `250` | `500` | མ་ཚང་མི་སྡེབ་ཚན་གྱི་ནང་དོན་ལོག་མ་ཞུ་ཚུན་གྱི་དུས་ཡུན |
| `sumeragi.sync_batch` | `64` | `64` | མཉམ་སྒྲིག་ཞུ་བ་གཅིག་ནང་གི་ཐོ་བཀོད་གྱངས་ཁ |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | མཉམ་སྒྲིག་ཞུ་བ་ལོག་མ་གཏང་ཚུན་གྱི་དུས་ཡུན |
| `sumeragi.max_observers` | `64` | `64` | མཐུད་མཚམས་ཀྱིས་རྗེས་འདེད་འབད་མི་ལྟ་རྟོག་པ་ཚུ |

## SORA Nexus {#nexus}

`[nexus]` གིས་ཡོངས་འབྲེལ་གྱི་ལམ་ཕྲན་དང་གནད་སྡུད་ས་ཁོངས་ཚུ་གསལ་བཤད་འབདཝ་ཨིན། དབྱེ་ཚན་འདིའི་མང་ཤོས་མིང་རྟགས་བཀོད་པའི་འགོ་ཐོག་སྡེབ་ཚན་གྱིས་གཏན་འཁེལ་བཟོཝ་ལས་ གནས་གོང་མ་འདྲ་བའི་མཐུད་མཚམས་ཚུ་འགོ་མི་བཙུགས། མཐུད་མཚམས་ཆ་མཉམ་གྱིས་མཉམ་སྤྱོད་འབད་མི་ཡིག་སྣོད་བརྒྱུད་དེ་རྐྱངམ་ཅིག་བསྒྱུར། [ལམ་ཕྲན་དང་གནད་སྡུད་ས་ཁོངས](/dz/blockchain/lanes-and-dataspaces.md) ལུ་བལྟ།

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, སྟོངམ | ཡོངས་འབྲེལ་འགོ་བཙུགསཔ་དའི་ལམ་ཕྲན་ཚུ |
| `nexus.dataspace_catalog` | སྟོངམ | `universal` མ་གཏོགས་པའི་གནད་སྡུད་ས་ཁོངས་ཚུ |
| `nexus.routing_policy` | ནང་སྒྲིག | ཚོང་འབྲེལ་ཅིག་ལམ་ཕྲན་ཅིག་ལུ་གཏང་ནིའི་ལམ་ལུགས |
| `nexus.autoscale.enabled` | `false` | ལཱ་གི་འབོར་ཚད་འགྱུརཝ་དང་བསྟུན་ཏེ་ལམ་ཕྲན་ཁ་སྐོང་བཙུགས་ནི་དང་བཏོན་ནི། |
| `nexus.registry.manifest_directory` | མེད | ལམ་ཕྲན་གྱི་ཁ་གསལ་ཡིག་སྣོད་ཚུ་གི་སྣོད་ཐོ |
| `nexus.compliance.enabled` | `false` | ལམ་ཕྲན་གྱི་ཚོང་འབྲེལ་ཚུ་སྲིད་བྱུས་དང་འཁྲིལ་མིན་ཞིབ་དཔྱད་འབད། |
| `nexus.storage.local_budget_bytes` | མེད | སྡེབ་ཚན་དང་ དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ SoraFS གནད་སྡུད་ཚུ་གི་ཌིཀསི་ས་སྟོང་བསྡོམས |

## SORA Nexus གི་ཆ་ཚང་མཉམ་འབྱུང་གསང་བའི་རྩིས་སྒྲིག {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` གིས་ [གསང་བའི་རྩིས་སྤྲོད](/dz/get-started/atomic-private-settlement.md) ཀྱི་དོན་ལུ་མཐུད་མཚམས་གཅིག་གིས་ལག་ལེན་འཐབ་མི་གསོག་འཇོག་དང་ཞུ་བ་ཚུ་ལུ་ཚད་བཟོཝ་ཨིན། སྒྲིག་སྟངས་འདི་ཚུ་གིས་ཁྱད་ཆོས་འདི་ལྕོགས་ཅན་ཡང་མི་བཟོ་ སྡེབ་ཐག་གིས་ག་ཅི་ངོས་ལེན་འབདཝ་ཨིན་ན་ཡང་མི་བསྒྱུར། དེ་སྡེབ་ཐག་གུའི་སྲིད་བྱུས་ཀྱིས་ཐག་བཅདཔ་ཨིན།

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | མཐུད་མཚམས་འདི་གུ་བཞག་མི་གསང་བཟོ་འབད་ཡོད་པའི་རྩིས་སྤྲོད་ཐོ་ཚུ |
| `sidecar_max_total_bytes` | 3 GiB | ཐོ་དེ་ཚུ་གི་སྦོམ་ཆུང་བསྡོམས |
| `sidecar_max_unbound_records_per_sponsor` | `32` | བདེན་དཔྱད་པ་ཚུ་གིས་ངོས་སྦྱོར་མ་འབད་ཚུན་ འཐུས་ཚབ་སྤྲོད་འབད་མི་རྩིས་ཐོ་གཅིག་གིས་བཞག་ཚུགས་མི་ཐོ་ཚུ |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | བདེན་དཔྱད་པ་ཚུ་གིས་ངོས་སྦྱོར་མ་འབད་ཚུན་ འཐུས་ཚབ་སྤྲོད་འབད་མི་རྩིས་ཐོ་གཅིག་གིས་བཞག་ཚུགས་མི་ཐོ་ཚུ་གི་སྦོམ་ཆུང་ |
| `max_inflight_requests` | `32` | དུས་གཅིག་ལུ་ལག་བསྟར་འབད་མི་རིགས་གཅིག་གི་ཞུ་བ་ཚུ |
| `max_inflight_requests_per_account` | `8` | དུས་གཅིག་ལུ་ལག་བསྟར་འབད་མི་རྩིས་ཐོ་གཅིག་གི་ཞུ་བ་ཚུ |

## དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས {#snapshot}

སྡེ་ཕྲན་འདི་གིས་ [རྩིས་དེབ་ཀྱི་ད་ལྟོའི་གནས་སྟངས་མཐོང་སྣང་](/dz/blockchain/world#world-state-view-wsv) གི་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ཚུ་ལྷག་ནི་དང་འབྲི་ནིའི་འགན་འབགཔ་ཨིན།

མཉམ་རོགས་ཅིག་གིས་ Kura ལས་སྡེབ་ཚན་རེ་རེ་བསྐྱར་གཡོག་མ་བཀོལ་བར་ལོག་འགོ་བཙུགས་ཚུགས་ཐབས་ལུ་ དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ནང་རྩིས་དེབ་ཀྱི་ད་ལྟོའི་གནས་སྟངས་མཐོང་སྣང་གི་ཞིབ་དཔྱད་མཚམས་དེ་བཱའིཊི་འབྱུང་རིམ་ལུ་བསྒྱུར་ཏེ་བཞགཔ་ཨིན། སྡེབ་ཚན་གྱི་ལོ་རྒྱུས་གཏན་གནས་སྦེ་བཞག་ས་དང་བསྐྱར་གཡོག་བཀོལ་ནིའི་ཁུངས་གཏུགས་ས་ངོ་མ་འདི་ Kura རང་ཨིན། འདྲ་བཤུས་ཚུ་མགྱོགས་ཚད་ཡར་སེང་གི་ཐབས་ལམ་ཨིན། འགོ་བཙུགསཔ་ད་ Iroha གིས་འདྲ་བཤུས་ཀྱི་མེ་ཊ་ཌེ་ཊ་དེ་རིམ་སྒྲིག་འབད་མི་སྡེབ་ཐག་དང་གསོག་འཇོག་འབད་མི་སྡེབ་ཚན་ཚུ་དང་མཐུན་མི་མཐུན་བལྟ་སྟེ་ འདྲ་བཤུས་མངོན་གསལ་འབད་ནི་ཨིན་ན་ཐབས་ལམ་འོག་མ་སྦེ་བསྐྱར་གཡོག་བཀོལ་ནི་ཨིན་ན་ཐག་བཅདཔ་ཨིན།

::: tip དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ག་ར་བསུབ་ནི

དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་རིམ་ལུགས་ལུ་སྐྱོན་ཅིག་ཡོདཔ་དང་ འདྲ་བཤུས་རྙིངམ་ག་ནི་ཡང་མེད་པར་ལོག་འགོ་བཙུགས་དགོ་མནོ་བ་ཅིན་ [`snapshot.store_dir`](#param-snapshot-store-dir) གིས་བཀོད་མི་སྣོད་ཐོ་དེ་བསུབ་བཏང་ཆོག།

:::

### `snapshot.mode` {#param-snapshot-mode}

དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་རིམ་ལུགས་གཡོག་བཀོལ་བའི་ཐབས་ལམ།

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

ཡིག་རྒྱུན་ བཀོད་ཆོག་པའི་གནས་གོང་ཚུ:

- `read_write`: Iroha གིས་ [`snapshot.create_every_ms`](#param-snapshot-create-every-ms) ནང་བཀོད་མི་དུས་མཚམས་རེ་ལུ་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་བཟོཝ་ཨིན། འགོ་བཙུགསཔ་ད་ Iroha གིས་ད་ཡོད་འདྲ་བཤུས་ཡོད་པ་ཅིན་ལྷག་སྟེ་ སྡེབ་ཚན་གསོག་འཇོག་དང་འཁྲིལ་ཏེ་དུས་མཐུན་ཡོད་མེད་ཞིབ་དཔྱད་འབདཝ་ཨིན།
- `readonly`: `read_write` དང་འདྲ་རུང་ Iroha གིས་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་གཅིག་ཡང་མི་བཟོ།
- `disabled`: Iroha གིས་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་གསརཔ་ཡང་མི་བཟོ་ འགོ་བཙུགསཔ་ད་ད་ཡོད་འདྲ་བཤུས་ཡང་མི་ལྷག།

</template>།
</param-table>།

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

དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་བཟོ་ཐེངས།

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ཚུ་གསོག་འཇོག་འབད་སའི་སྣོད་ཐོ། `kura.store_dir` བསྒྱུར་ཏེ་སྒྲིག་སྟངས་འདི་མ་བཙུགས་པ་ཅིན་ མཐུད་མཚམས་ཀྱིས་དེའི་ནང་གི་ `snapshot` སྣོད་ཐོ་ལག་ལེན་འཐབ་ཨིན།

[`kura.store_dir`](#param-kura-store-dir) ཡང་བལྟ།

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

### མིང་རྟགས་བཀོད་ནི་དང་སྦོམ་ཆུང {#snapshot-signing}

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | མཐུད་མཚམས་ཀྱི་ལྡེ་མིག | དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་གསརཔ་ཚུ་ལུ་མིང་རྟགས་བཀོད་མི་ལྡེ་མིག |
| `snapshot.verification_public_key` | མཐུད་མཚམས་ཀྱི་ལྡེ་མིག | མཐུད་མཚམས་ཀྱིས་མངོན་གསལ་མ་འབད་བའི་ཧེ་མ་ དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་ཞིབ་དཔྱད་འབད་མི་ལྡེ་མིག |
| `snapshot.max_payload_bytes` | 1 GiB | མཐུད་མཚམས་ཀྱིས་མངོན་གསལ་འབད་མི་དུས་མཚམས་ཀྱི་གནས་སྟངས་འདྲ་བཤུས་སྦོམ་ཤོས |

## རྒྱང་འཇལ་གནད་སྡུད {#telemetry}

`telemetry_profile` གིས་མཐུད་མཚམས་ཀྱིས་ག་ཅིའི་ཚད་འཇལ་ནི་དང་ འགྲུལ་ལམ་ག་གིས་དེ་ཚུ་སྤྲོད་ནི་ཨིན་ན་ཚད་འཛིན་འབདཝ་ཨིན། `[telemetry]` དབྱེ་ཚན་འདི་སོ་སོ་དང་གདམ་ཁ་ཅན་ཅིག་ཨིན། འདི་གིས་མཉམ་རོགས་ཀྱི་སྐྱོན་བརྟག་གནས་ཚུལ་ཚུ་ ཕྱིའི་རྒྱང་འཇལ་གནད་སྡུད་བསྡུ་མི་ཅིག་ལུ་གཏངམ་ཨིན།

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

ཡིག་རྒྱུན་ བཀོད་ཆོག་པའི་གནས་གོང་ཚུ:

- `disabled` རྒྱང་འཇལ་གནད་སྡུད་མེད།
- `operator` ཚད་འཇལ་གྲངས་ཐོ་དང་གནས་ཚད་ཀྱི་འགྲུལ་ལམ།
- `extended` འདི་ `operator` གུ་དུས་ཡུན་རིང་སུ་འགོར་མི་ཚད་འཇལ་ཁ་གསལ་བཀོད་མི་ཚུ་ཁ་སྐོང་བཙུགས་མི་ཨིན།
- `developer` འདི་ `operator` གུ་གོང་འཕེལ་གཏང་མིའི་ཕྱིར་འདོན་ཚུ་ཁ་སྐོང་བཙུགས་མི་ཨིན།
- `full` བཟོ་སྐྲུན་འབད་མི་ཐོན་རིམ་གྱིས་རྒྱབ་སྐྱོར་འབད་མི་ཆ་མཉམ།

</template>།
</param-table>།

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

རྒྱང་འཇལ་གནད་སྡུད་བསྡུ་མིའི་ WebSocket URL ཨིན། `ws://` ཡང་ན་ `wss://` གིས་འགོ་བཙུགས་དགོ།

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

ལོག་མ་མཐུད་པའི་ཧེ་མ་བསྒུག་དགོ་པའི་དུས་ཡུན་ཉུང་མཐའ།

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

ལོག་མཐུད་ཐེངས་ཚུའི་བར་ན་བསྒུག་ཡུན་ཡར་སེང་འབད་ནི་ལུ་ལག་ལེན་འཐབ་མི་ 2 ཀྱི་རང་སྒྱུར་གྲངས་མཐོ་ཤོས།

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

གོང་འཕེལ་གྱི་རྒྱང་འཇལ་གནད་སྡུད་འབྲི་སའི་ཡིག་སྣོད་ལམ

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### ཉེན་བརྡ་དང་གནད་སྡུད་ཀྱི་ཆ་ཚང་རང་བཞིན {#telemetry-other}

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | མེད | Telegram ཁ་སླབ་ས་ཅིག་ལུ་ཉེན་བརྡ་གཏང་། གཉིས་ཆ་ར་སྒྲིགས། |
| `telemetry.telegram_min_level` | མེད | `WARN` བཟུམ་གྱི་ཉེན་བརྡ་གཏང་བཅུག་མི་གནས་རིམ་དམའ་ཤོས |
| `telemetry_integrity.enabled` | `true` | ཐོ་ཅིག་མ་ཚང་པ་ཅིན་མཐོང་ཚུགསཔ་སྦེ་ ཕྱིར་འདྲེན་འབད་མི་ཐོ་ཚུ་ཧེཤ་གིས་སྦྲེལ། |
| `telemetry_integrity.state_dir` | མེད | ལོག་འགོ་བཙུགས་ཞིནམ་ལས་ཡང་ཧེཤ་གི་རྒྱུད་ཐག་བཞག་མི་སྣོད་ཐོ |

## གསོག་འཇོག་དང་ལག་བསྟར {#storage-and-execution}

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | འཕྲལ་འཕྲལ་རྐྱངམ་ཅིག་ལག་ལེན་འཐབ་མི་གནས་སྟངས་ཌིཀསི་གུ་སྤོ། |
| `tiered_state.cold_store_root` | མེད | གནས་སྟངས་དེའི་སྣོད་ཐོ |
| `pipeline.workers` | `0` | ཚོང་འབྲེལ་གྲ་སྒྲིག་འབད་མི་ལས་རྒྱུན་ཚུ། `0` གིས་མཐུད་མཚམས་ལུ་གདམ་བཅུགཔ་ཨིན། |
| `pipeline.parallel_apply` | `true` | ཕན་ཚུན་མི་འགལ་མི་ཚོང་འབྲེལ་ཚུ་མཉམ་འགྲོས་སྦེ་ལག་བསྟར་འབད། |
| `concurrency.scheduler_max_threads` | `0` | དུས་རིམ་སྒྲིག་མིའི་ལས་རྒྱུན་གྱངས་ཁ་མང་མཐའ། `0` གིས་ལས་སྦྱོར་འཕྲུལ་ཆས་ཆ་མཉམ་ལག་ལེན་འཐབ་ཨིན། Env `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | སྲ་ཆས་ཀྱིས་མགྱོགས་ཚད་ཡར་སེང་འབད་ཚུགས་པ་ཅིན་ལག་ལེན་འཐབ། དེ་མེད་རུང་གྲུབ་འབྲས་ཅོག་ར་འཐད། |
| `accel.max_gpus` | མེད | མཐུད་མཚམས་ཀྱིས་ལག་ལེན་འཐབ་མི་ GPU གི་གྱངས་ཁ་མང་མཐའ། `0` ཨིན་པ་ཅིན་གཅིག་ཡང་ལག་ལེན་མི་འཐབ། |
| `norito.max_archive_len` | 1 GiB | མཐུད་མཚམས་ཀྱིས་ལྷག་མི་ Norito ཡིག་མཛོད་སྦོམ་ཤོས། Env `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | SM ཨཱལ་གོ་རི་དམ་ཚུ་གི་དོན་ལུ་ལས་སྦྱོར་འཕྲུལ་ཆས་ཀྱི་བཀོད་རྒྱ་ `auto`, `force-enable` ཡང་ན་ `force-disable`། Env `CRYPTO_SM_INTRINSICS` |

རྩིས་ཐོ་ཚུ་གིས་མིང་རྟགས་བཀོད་ནི་ལུ་ལག་ལེན་འཐབ་ཚུགས་མི་ཨཱལ་གོ་རི་དམ་ཚུ་ འགོ་ཐོག་སྡེབ་ཚན་ལས་འོངམ་ཨིན། `[crypto]` ལས་མེན།

## ཡོངས་འབྲེལ་གྱི་དུས་ཚོད {#nts}

`[nts]` གིས་མཉམ་རོགས་ཚུ་གི་ཆུ་ཚོད་གཤིབ་བསྡུར་འབདཝ་ཨིན། མོས་མཐུན་ཡང་ན་སྡེབ་ཚན་གྱི་དུས་རྟགས་མི་བསྒྱུར།

| སྒྲིག་སྟངས | སྔོན་སྒྲིག | དམིགས་དོན |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | ཆུ་ཚོད་ཀྱི་དཔེ་ཚད་ལེན་ཐེངས་རེའི་བར་གྱི་དུས་ཡུན |
| `nts.max_offset_ms` | `1_000` | མཐུད་མཚམས་ཀྱིས་དཀའ་ངལ་སྙན་ཞུ་འབད་དགོ་པའི་ཆུ་ཚོད་ཀྱི་ཁྱད་པར། Env `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` གིས་དཀའ་ངལ་དྲན་ཐོ་ནང་བཀོདཔ་ཨིན། `reject` གིས་དེ་གུ་ཡོངས་འབྲེལ་གྱི་དུས་ཚོད་ལུ་བརྟེན་མི་ཚོང་འབྲེལ་ཚུ་ཡང་ངོས་ལེན་མི་འབད། Env `NTS_ENFORCEMENT_MODE` |

## ཞབས་ཏོག་གི་དབྱེ་ཚན {#services}

དབྱེ་ཚན་འདི་ཚུ་རེ་རེ་གིས་གདམ་ཁ་ཅན་གྱི་ཞབས་ཏོག་རེ་རིམ་སྒྲིག་འབདཝ་ཨིན། ཞབས་ཏོག་དེ་ལུ་དགོ་པའི་སྒྲིག་སྟངས་ཚུ་གི་དོན་ལུ་འབྲེལ་ལམ་ལུ་བལྟ།

| དབྱེ་ཚན | སྔོན་སྒྲིག | དམིགས་དོན | ཁ་གསལ་ཐེབས |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | སྒོ་བསྡམས | ཡིག་སྣོད་གསོག་འཇོག་དང་ གཏན་འཇགས་སྦེ་བཞག་ནི་ འཛུལ་སྒོ | [SoraFS](/dz/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | སྒོ་ཕྱེ་བསྡམ་གྱི་སྒྲིག་སྟངས་མེད། རྩིས་དེབ་དང་འཁྲིལཝ་ཨིན། | ཧོསཊི་གློག་རིག་གུ་ཡོད་མི་གློག་རིམ་དང་ Inrou བརྟག་བཟོའི་འཕྲུལ་ཆས་ཚུ | [Soracloud](/dz/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | སྒོ་ཕྱེ | Norito རྒྱུན་སྤེལ་གྱི་ལྡེ་མིག་དང་ལཱ་ཡུན་ཡིག་སྣོད | [Norito Streaming](/dz/reference/norito.md#norito-streaming) |
| `[gov]` | འགོ་ཐོག་སྡེབ་ཚན་གྱིས་གཏན་འཁེལ་བཟོཝ་ཨིན | ཚོགས་རྒྱན་གྱི་རྒྱུ་དངོས་དང་ གཏའ་མ་ ཚོགས་ཆུང་གི་འཐུས་མིའི་གྱངས་ཁ་ ཚོགས་རྒྱན་བཙུགས་པའི་དུས་ཡུན | [གཞུང་སྐྱོང་](/dz/blockchain/governance.md) |
| `[oracle]` | འགོ་ཐོག་སྡེབ་ཚན་གྱིས་གཏན་འཁེལ་བཟོཝ་ཨིན | ཕྱིའི་གནད་སྡུད་སྤྲོད་མིའི་གསོལ་རས་དང་ ཉེས་ཆད་ གནང་བ་གྲུབ་པའི་གྱངས་ཁ | [རིམ་སྒྲིག་གི་འབྱུང་ཁུངས་ཀོཌི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | `confidential.enabled` གིས་སྒྲིགཔ་ཨིན | གསང་བའི་རྒྱུ་དངོས་དང་བདེན་ཁུངས་ཞིབ་དཔྱད | [མིང་མེད་པའི་ཚོང་འབྲེལ་ཚུ](/dz/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | མཐུད་ས་མེད་པ་ཅིན་སྒོ་བསྡམས | ཕྱིའི་ཉེན་ཁ་དབྱེ་ཞིབ་ཞབས་ཏོག | [མགུ་སྐོར་ལྟ་རྟོག](/dz/guide/security/fraud-monitoring.md) |
| `[sccp]` | སྒོ་ཕྱེ | སྡེབ་ཐག་ཕན་ཚུན་གྱི་ཞབས་ཏོག་ལེན་མི་ཚུ་བདག་འཛིན་འཐབ་མི | [རིམ་སྒྲིག་གི་འབྱུང་ཁུངས་ཀོཌི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` སྒོ་བསྡམས | རྩིས་བརྐྱབ་ནིའི་འབོད་བརྡ་དང་ནང་དོན་གྱི་འགྲུལ་ལམ | [རིམ་སྒྲིག་གི་འབྱུང་ཁུངས་ཀོཌི](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
