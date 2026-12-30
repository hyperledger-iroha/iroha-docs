---
translation_locale: my
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+gpt-6.3-astra+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# ပြင်ဆင်သတ်မှတ်ချက် ပါရာမီတာများ {#configuration-parameters}

ဤစာမျက်နှာတွင် `iroha3d` နုဒ်တစ်ခု၏ ဆက်တင်များကို ဖော်ပြထားသည်။ အခြားဆက်တင်တိုင်းတွင် မူလသတ်မှတ်ချက် ရှိသဖြင့် နုဒ်အများစုတွင် လိပ်စာနှင့် ကီးများကိုသာ သတ်မှတ်သည်။ ဖိုင်များ ရေးနည်းနှင့် ပေါင်းစပ်နည်းကို လေ့လာရန် [Iroha ပြင်ဆင်သတ်မှတ်ခြင်း](./index.md) ကို ဦးစွာ ဖတ်ပါ။

- `torii.address` ကဲ့သို့သော အမည်သည် `[torii]` ဇယားရှိ `address` ကီးကို ဆိုလိုသည်။
- **Env** သည် ပတ်ဝန်းကျင်ကိန်းရှင်အမည်ကို ဖော်ပြသည်။ `--config` ဖြင့် စတင်သည့် နုဒ်က ၎င်းကို လျစ်လျူရှုသည်။
- မသိသည့်ကီး ပါသောဖိုင်ကို နုဒ်က ငြင်းပယ်သည်။
- ဤဆက်တင်များသည် နုဒ်တစ်ခုတည်းအတွက် ဖြစ်သည်။ ဘလောက်ထုတ်နှုန်းကဲ့သို့ အတည်ပြုသူအားလုံး တူညီစွာ လိုက်နာရမည့် စည်းမျဉ်းများကို [မူလဘလောက်](/my/reference/genesis.md) မှ ရယူသည်။

ဝန်ဆောင်မှုအပိုင်းအချို့တွင် ဤစာမျက်နှာ၌ ဖော်ပြထားသည်ထက် များစွာပိုသော ကီးများရှိသည်။ [ပြင်ဆင်သတ်မှတ်ချက် မူရင်းကုဒ်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) တွင် အားလုံးကို သတ်မှတ်ထားသည်။

[[toc]]

## အပေါ်ဆုံးအဆင့် ဆက်တင်များ {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

ချိန်းအမည်ဖြစ်သည်။ ကွန်ရက်တစ်ခုရှိ နုဒ်အားလုံးသည် တူညီသည့်တန်ဖိုးကို သုံးပြီး ယင်းသည် လက်မှတ်ပါ မူလဘလောက်နှင့် ကိုက်ညီရမည်။

`chain` တွင် စနစ်ထိန်းသိမ်းသူ ရွေးထားသော `ChainId` ကို သတ်မှတ်ပါ။ စာလုံးအကြီးအသေး ခွဲခြားသည့် ASCII အက္ခရာ 1 လုံးမှ 128 လုံးအထိ သုံးပါ။ အစနှင့်အဆုံးတွင် စာလုံး သို့မဟုတ် ဂဏန်းထားပါ။ အလယ်တွင် `.`, `_`, `:`, `-` တို့ကိုလည်း သုံးနိုင်သည်။

ထရန်ဇက်ရှင်များတွင် ဤတန်ဖိုး မပါပါ။ မူလဘလောက်၏ ဟက်ရှ်ဖြစ်သော [ကွန်ရက် ID](#param-genesis-expected-hash) ပါဝင်သဖြင့် ကွန်ရက်တစ်ခုအတွက် လက်မှတ်ထိုးထားသည့် ထရန်ဇက်ရှင်သည် အခြားကွန်ရက်တွင် အကျုံးမဝင်ပါ။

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

peer ၏ အများသုံးကီးဖြစ်သည်။ ML-DSA-65 သို့မဟုတ် BLS-normal ကီး ဖြစ်ရပြီး ကွန်ရက်တစ်ခု၏ အတည်ပြုသူအားလုံးက တူညီသည့် အယ်လ်ဂိုရစ်သမ်ကို သုံးသည်။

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

peer ၏ လျှို့ဝှက်ကီးဖြစ်သည်။ `public_key` နှင့် ကိုက်ညီရမည်။

`private_key` နှင့် [`private_key_file`](#param-private-key-file) တို့အနက် တစ်ခုတည်းကိုသာ သတ်မှတ်ပါ။ ကီးဖိုင်သုံးလျှင် ပြင်ဆင်သတ်မှတ်ချက်ထဲ၌ လျှို့ဝှက်ကီးကို ထည့်စရာမလိုပါ။

<param-table env="PRIVATE_KEY">
<template #type>

စာသားတွဲ၊ လျှို့ဝှက်ကီး၏ မာလ်တီဟက်ရှ်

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

peer ၏ လျှို့ဝှက်ကီးတစ်ခုတည်းသာ ပါသည့် ဖိုင်ဖြစ်သည်။ နုဒ်လုပ်ငန်းစဉ် ပိုင်ရှင်သာ ဖတ်နိုင်သင့်သည်။

[`data_dir`](#param-data-dir) ကို သတ်မှတ်ထားပြီး ကီးမသတ်မှတ်ထားလျှင် နုဒ်က `<data_dir>/secrets/validator.key` ကို သုံးသည်။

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

နုဒ်၏ ဖိုင်တွဲဖြစ်သည်။ ဖိုင်ထဲတွင် မသတ်မှတ်ထားသည့် အခြေအနေဒေတာ လမ်းကြောင်းများကို `<data_dir>/state/` အောက်တွင် ထားပြီး ကီးဖိုင်များကို `<data_dir>/secrets/` အောက်တွင် ထားသည်။ နှိုင်းရလမ်းကြောင်းသည် ၎င်းကို သတ်မှတ်ထားသည့်ဖိုင် ရှိရာဖိုင်တွဲမှ စသည်။

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

[အကောင့်လိပ်စာများ](/my/reference/i105.md) ၏ ရှေ့ဆက်တန်ဖိုးကို ရွေးပေးသည့် ကိန်းဖြစ်သည်။ Minamoto အတွက် `753`၊ Taira အတွက် `369` သို့မဟုတ် ကိုယ်ပိုင်ကွန်ရက်အတွက် အခြားတန်ဖိုးတစ်ခုကို သုံးပါ။ ကွန်ရက်တစ်ခုရှိ နုဒ်နှင့် ကလိုင်းယင့်အားလုံး တူညီသည့် တန်ဖိုးကို သုံးရမည်။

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

ကြိုတင်သတ်မှတ်ထားသည့် ယုံကြည်ရသော peer စာရင်း။

အားလုံးသည် ဤနုဒ်နှင့် တူညီသည့် အများသဘောတူညီမှုရယူရေး အယ်လ်ဂိုရစ်သမ်ဖြစ်သော ML-DSA-65 သို့မဟုတ် BLS-normal ကို သုံးရမည်။ အတည်ပြုသူတစ်ဦးစီအတွက် ကိုက်ညီသည့် [`trusted_peers_pop`](#param-trusted-peers-pop) စာရင်းဝင်တန်ဖိုးကိုလည်း ထည့်ပေးပါ။

<param-table env="TRUSTED_PEERS">
<template #type>

peer စာသားတွဲများ၏ အာရေးဖြစ်သည်။ P2P လိပ်စာကို သိလျှင် `PUBLIC_KEY@ADDRESS` ကို သုံးပါ။ `PUBLIC_KEY` တစ်ခုတည်းကိုလည်း လက်ခံပြီး ထိုသို့သုံးလျှင် peer အချင်းချင်း သတင်းဖြန့်ဝေရာမှ လိပ်စာကို ရှာဖွေသိရှိနိုင်သည်။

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

အတည်ပြုသူအဖြစ် ပါဝင်သည့် ယုံကြည်ရသော peer များအတွက် ကီးလက်ဝယ်ရှိကြောင်း သက်သေစာရင်းဖြစ်သည်။ သက်သေက အတည်ပြုသူတစ်ဦးသည် ၎င်း၏ အများသုံးကီးနှင့် တွဲဖက်သည့် လျှို့ဝှက်ကီးကို လက်ဝယ်ထားရှိကြောင်း ပြသည်။ စာရင်းတွင် မပါသည့် ယုံကြည်ရသော peer သည် လေ့လာသူဖြစ်ပြီး ချိန်းကို လိုက်လံမှတ်သားသော်လည်း မဲမပေးပါ။

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` နှင့် `pop_hex` အကွက်များပါသည့် အော့ဘ်ဂျက်များ၏ အာရေး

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

### အခြားအပေါ်ဆုံးအဆင့် ဆက်တင်များ {#root-other}

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | နုဒ်ကီးမှ ဆင်းသက်တွက်ယူသည် | SoraNet ဒေတာပို့ဆောင်ရေး ချိတ်ဆက်မှု စတင်ညှိနှိုင်းစဉ် နုဒ်ကို ခွဲခြားသတ်မှတ်သည့် Ed25519 ကီး |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | နုဒ်ကီးမှ ဆင်းသက်တွက်ယူသည် | ထိုကီးအတွဲ၏ လျှို့ဝှက်ကီး။ အများဆုံး တစ်ခုသာ သတ်မှတ်ပါ။ |
| `telemetry_profile` | `operator` | [အဝေးမှ စုဆောင်းသည့် လည်ပတ်မှုဒေတာ](#telemetry) ကို ကြည့်ပါ။ |
| `lifecycle.exit_on_stdin_close` | `false` | စံအဝင်ပိတ်သည့်အခါ နုဒ်ကို ရပ်ပါ။ နုဒ်ကို ကြီးကြပ်သည့် ပရိုဂရမ်အတွက်သာ ဖြစ်သည်။ |

## မူလဘလောက် {#genesis}

အသစ်စတင်ချိန်နှင့် ပြန်စတင်ချိန်တွင် ကနဦးဘလော့ခ်၏ ယုံကြည်မှုအခြေခံရင်းမြစ် `genesis.expected_hash` သို့မဟုတ် `genesis.expected_hash_file` နှစ်ခုအနက် တစ်ခုအတိအကျ လိုအပ်သည်။ ထုတ်လုပ်ထားသော နိုဒ်ပြင်ဆင်သတ်မှတ်မှုများသည် နောက်တစ်မျိုးကို သုံးပြီး လက်မှတ်ထိုးထားသော ဘလော့ခ်ဘေးရှိ `genesis.expected_hash` ကို ညွှန်ပြသည်။ ထုတ်လုပ်ထားသော ပရိုဖိုင်ကို ကူးယူရာတွင် ဤချည်နှောင်မှုကို ထိန်းသိမ်းပါ။

### `genesis.file` {#param-genesis-file}

`kagami genesis sign` ဖြင့် ထုတ်လုပ်ထားသည့် လက်မှတ်ပါ မူလဘလောက်၏ ပေးပို့ဒေတာဖိုင်လမ်းကြောင်း ဖြစ်သည်။ အလိုအလျောက် ထုတ်ပေးထားသော ပရိုဖိုင်များတွင် ၎င်းကို Norito `.nrt` ဖိုင်အဖြစ် ရေးလေ့ရှိသည်။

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

မူလဘလောက်အတွက် ကီးအတွဲ၏ အများသုံးကီးဖြစ်သည်။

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

လက်မှတ်ပါ မူလဘလောက်၏ ဟက်ရှ်ဖြစ်သည့် ကွန်ရက် ID ပါဝင်သော ဖိုင်ဖြစ်သည်။ Kagami က မူလဘလောက်ကို လက်မှတ်ထိုးချိန်တွင် ထိုဖိုင်ကို ရေးသည်။ နုဒ်၏ မူလဘလောက် သို့မဟုတ် သိမ်းထားသည့် ချိန်း၏ ဟက်ရှ် မတူလျှင် နုဒ်က စတင်ရန် ငြင်းပယ်သည်။

နုဒ်ကို စတင်တိုင်း ဤဆက်တင် သို့မဟုတ် [`genesis.expected_hash`](#param-genesis-expected-hash) လိုအပ်သည်။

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

အခြားဖိုင်ကို မညွှန်းသင့်သည့် ဖိုင်တွင် ကွန်ရက် ID ကို တိုက်ရိုက်ထည့်ပါ။ Kagami ရေးပေးသည့် တန်ဖိုးတစ်ခုလုံးကို `hash:` ရှေ့ဆက်စာသားနှင့် စစ်ဆေးပေါင်းလဒ်အပါအဝင် ကူးယူပါ။

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

လက်မှတ်မထိုးရသေးသည့် မူလဘလောက် အကြောင်းအရာဖော်ပြချက်ဖိုင်၏ လမ်းကြောင်းဖြစ်ပြီး မသတ်မှတ်ဘဲ ထားနိုင်သည်။ နုဒ်က စတင်ချိန်တွင် ၎င်းကို လက်မှတ်ပါ မူလဘလောက်နှင့် တိုက်စစ်သည်။

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## ကွန်ရက် {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

အများသဘောတူညီမှု ရယူရန် (sumeragi) နှင့် ဘလောက်ဒေတာ တစ်ပြေးညီဖြစ်စေရန် (block_sync) သုံးသည့် p2p ဆက်သွယ်ရေးလိပ်စာ ဖြစ်သည်။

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

peer အချင်းချင်း ဆက်သွယ်သည့် လိပ်စာ (အခြား peer များ မြင်ရသည့် ပြင်ပလိပ်စာ)။

ချိတ်ဆက်ထားသော peer များထံ ဖြန့်ဝေပေးမည်ဖြစ်သဖြင့် ၎င်းတို့က အခြား peer များထံ တစ်ဆင့် ဖြန့်ဝေနိုင်သည်။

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

ဘလောက်ဒေတာ တစ်ပြေးညီဖြစ်စေရန် ပို့သည့် မက်ဆေ့ချ်တစ်စောင်ကို လက်ခံရမည့် peer အရေအတွက် အများဆုံးဖြစ်သည်။

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

ဘလောက်ဒေတာ တစ်ပြေးညီဖြစ်စေရန် ပို့သည့် မက်ဆေ့ချ်များကြား အချိန်ကာလဖြစ်သည်။ အတိုဆုံးကာလမှာ 100 မီလီစက္ကန့်ဖြစ်ပြီး အရှည်ဆုံးကာလကို `network.block_gossip_max_period_ms` ဖြင့် သတ်မှတ်သည် (မူလသတ်မှတ်ချက်အရ 30 စက္ကန့်)။

မကြာခဏ တစ်ဆင့်ချင်း ဖြန့်ဝေလျှင် ဒေတာတစ်ပြေးညီဖြစ်ရန် ကြာချိန်တိုသော်လည်း ကွန်ရက်ကို ဝန်ပိစေနိုင်သည်။

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

သတင်းဖြန့်ဝေသည့် မက်ဆေ့ချ်တစ်စောင်တွင် တစ်သုတ်လျှင် ပါဝင်နိုင်သည့် ထရန်ဇက်ရှင်အရေအတွက် အများဆုံးဖြစ်ပြီး 512 အထိ သတ်မှတ်နိုင်သည်။

အရွယ်အစား ပိုသေးလျှင် ဒေတာတစ်ပြေးညီဖြစ်ရန် ပိုကြာသော်လည်း ပက်ကက်ဆုံးရှုံးမှု များသည့်အခါ အသုံးဝင်သည်။

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

စောင့်ဆိုင်းဆဲ ထရန်ဇက်ရှင်များကို peer များထံ ပြန်ပို့သည့် အချိန်အပိုင်းအခြားဖြစ်သည်။ ထရန်ဇက်ရှင်အသစ်ကို ဤကာလအထိ မစောင့်ဘဲ ချက်ချင်း တစ်ဆင့်ပို့သည်။

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

peer နှင့် ဒေတာအဝင်အထွက် မရှိလျှင် ချိတ်ဆက်မှု မဖြတ်မီ စောင့်သည့် ကြာချိန်ဖြစ်သည်။

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### ချိတ်ဆက်မှု ကန့်သတ်ချက်များနှင့် ဝင်ရောက်ခွင့် {#network-limits}

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | အကန့်အသတ်မရှိ | တစ်ပြိုင်နက် ဝင်လာနိုင်သည့် peer ချိတ်ဆက်မှုများ |
| `network.max_total_connections` | မူလပါ ကန့်သတ်ချက် | တစ်ပြိုင်နက် ချိတ်ဆက်နိုင်သည့် peer ချိတ်ဆက်မှု စုစုပေါင်း |
| `network.preauth_timeout_ms` | `30_000` | ချိတ်ဆက်မှုအသစ်တစ်ခုက မည်သူဖြစ်ကြောင်း သက်သေပြရန် အချိန် |
| `network.preauth_max_connections_per_ip` | `8` | မည်သူဖြစ်ကြောင်း သက်သေမပြရသေးသည့် IP လိပ်စာတစ်ခုတည်းမှ ချိတ်ဆက်မှုများ |
| `network.dial_timeout_ms` | `5_000` | အထွက်ချိတ်ဆက်မှု တစ်ကြိမ်ကြိုးစားရန် အချိန်ကန့်သတ်ချက် |
| `network.allowlist_only` | `false` | `network.allow_keys` ထဲတွင် ကီးပါသည့် peer များကိုသာ လက်ခံခြင်း |
| `network.allow_keys`, `network.deny_keys` | ဗလာ | လက်ခံမည့် သို့မဟုတ် ငြင်းပယ်မည့် peer အများသုံးကီးများ |
| `network.allow_cidrs`, `network.deny_cidrs` | ဗလာ | လက်ခံမည့် သို့မဟုတ် ငြင်းပယ်မည့် IP လိပ်စာအပိုင်းအခြားများ |
| `network.max_frame_bytes` | 32 MiB ခန့် | အကြီးဆုံး ကုဒ်ဝှက်မက်ဆေ့ချ်။ Env `P2P_MAX_FRAME_BYTES` |

### ဒေတာပို့ဆောင်မှုနှင့် တစ်ဆင့်ပို့စနစ်များ {#network-transport}

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` အတိုင်း ထားပါ။ peer များက TCP ပေါ်တွင် TLS ဖြင့် ချိတ်ဆက်ပြီး `true` သတ်မှတ်လျှင် နုဒ်က စတင်ရန် ငြင်းပယ်သည်။ Env `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | TCP ပက်ကက်ငယ်များကို မဆိုင်းဘဲ ပို့ခြင်း။ Env `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | မရှိ | အထွက် peer ချိတ်ဆက်မှုများအတွက် ပရောက်စီ |
| `network.relay_mode` | `disabled` | အချင်းချင်း မချိတ်ဆက်နိုင်သည့် peer များအတွက် တစ်ဆင့်ပို့နည်း `disabled`၊ `hub`၊ `spoke` သို့မဟုတ် `assist` |
| `network.relay_hub_addresses` | ဗလာ | `spoke` သို့မဟုတ် `assist` နုဒ် ချိတ်ဆက်သည့် တစ်ဆင့်ပို့ဗဟိုများ |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN ဝန်ဆောင်မှု။ [SoraNet](/my/blockchain/sora-nexus-services.md#soranet) ကို ကြည့်ပါ။ |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Torii ဆာဗာက တောင်းဆိုချက်များကို စောင့်နားထောင်ရမည့် လိပ်စာဖြစ်ပြီး ကလိုင်းယင့်များက ထိုလိပ်စာသို့ တောင်းဆိုချက်များ ပို့သည်။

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

[Torii ဆက်သွယ်ရာလိပ်စာများ](/my/reference/torii-endpoints.md) က လက်ခံသည့် တောင်းဆိုချက်၏ မူရင်းကိုယ်ထည်တွင် ပါဝင်နိုင်သော ဘိုက်အရေအတွက် အများဆုံးဖြစ်သည်။

DOS တိုက်ခိုက်မှုများကို ကာကွယ်ရန် ဤကန့်သတ်ချက်ကို သုံးသည်။

<param-table>
<template #type>

ကိန်းဂဏန်း (ဘိုက်အရေအတွက်)

</template>
<template #default-value>

`64_000_000` (ဘိုက် 64 သန်း)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

ဒေတာဖတ်ရန် တောင်းဆိုချက်တစ်ခုကို ဝင်မကြည့်ဘဲ ထားလျှင် သိုလှောင်ရာတွင် ဆက်ရှိနိုင်သည့် ကြာချိန်ဖြစ်သည်။

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

လက်ရှိ အသုံးပြုဆဲ ဒေတာဖတ်ရန် တောင်းဆိုချက်များ၏ အများဆုံးအရေအတွက် ဖြစ်သည်။

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

အသုံးပြုသူတစ်ဦးအတွက် လက်ရှိ အသုံးပြုဆဲ ဒေတာဖတ်ရန် တောင်းဆိုချက်များ၏ အများဆုံးအရေအတွက် ဖြစ်သည်။

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### တောင်းဆိုချက် ကန့်သတ်ချက်များ {#torii-limits}

“အလွန်မြင့်” ဟု မှတ်သားထားသည့် နှုန်းကန့်သတ်ချက်များကြောင့် ပုံမှန်အသုံးပြုမှု မနှေးကွေးပါ။ အများသုံးနုဒ်အတွက် ပိုနိမ့်သည့် တန်ဖိုးများကို သတ်မှတ်ပါ။

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | တစ်ပြိုင်နက် ရှိနိုင်သည့် TCP ချိတ်ဆက်မှုများ |
| `torii.transport.http.max_connections_per_ip` | `64` | IP လိပ်စာတစ်ခုမှ TCP ချိတ်ဆက်မှုများ |
| `torii.transport.http.max_streams_per_client` | `32` | ကလိုင်းယင့်တစ်ခုအတွက် ဖြစ်ရပ်ဒေတာစီးကြောင်းများနှင့် WebSocket ဆက်သွယ်မှုကာလများ |
| `torii.transport.trusted_proxy_cidrs` | ဗလာ | `X-Forwarded-For` ခေါင်းစီးမှ ကလိုင်းယင့်လိပ်စာကို ရယူနိုင်သည့် ပြောင်းပြန်ပရောက်စီများ |
| `torii.preauth_rate_per_ip_per_sec` | အလွန်မြင့် | IP လိပ်စာတစ်ခုမှ တစ်စက္ကန့်လျှင် တောင်းဆိုချက်အရေအတွက် |
| `torii.query_rate_per_authority_per_sec` | အလွန်မြင့် | အကောင့်တစ်ခုမှ တစ်စက္ကန့်လျှင် ဒေတာဖတ်ရန် တောင်းဆိုချက်အရေအတွက် |
| `torii.tx_rate_per_authority_per_sec` | အလွန်မြင့် | အကောင့်တစ်ခုမှ တစ်စက္ကန့်လျှင် ထရန်ဇက်ရှင်အရေအတွက် |
| `torii.query_max_inflight` | `256` | တစ်ပြိုင်နက် လုပ်ဆောင်သည့် ဒေတာဖတ်ရန် တောင်းဆိုချက်များ |
| `torii.query_heavy_max_inflight` | `64` | တစ်ပြိုင်နက် လုပ်ဆောင်သည့် အရင်းအမြစ်သုံးစွဲမှုများသော ဒေတာဖတ်ရန် တောင်းဆိုချက်များ |
| `torii.app_api_default_list_limit` | `100` | ကလိုင်းယင့်က မကန့်သတ်လျှင် စာရင်းပုံစံ တုံ့ပြန်ချက်တွင် ပါမည့် အတန်းအရေအတွက် |
| `torii.app_api_max_list_limit` | `500` | ကလိုင်းယင့်တစ်ခု တောင်းဆိုနိုင်သည့် အများဆုံး အတန်းအရေအတွက် |
| `torii.events_buffer_capacity` | `10_000` | ဒေတာစီးကြောင်းကို နှေးကွေးစွာ လက်ခံသည့် ကလိုင်းယင့်များအတွက် သိမ်းထားသည့် ဖြစ်ရပ်များ |
| `torii.ws_message_timeout_ms` | `10_000` | WebSocket မက်ဆေ့ချ်တစ်စောင်အတွက် အချိန်ကန့်သတ်ချက် |

### မည်သူဖြစ်ကြောင်း စစ်ဆေးအတည်ပြုခြင်း {#torii-auth}

တောင်းဆိုချက်ခေါင်းစီးများအတွက် [မည်သူဖြစ်ကြောင်း စစ်ဆေးအတည်ပြုပုံ အကျဉ်းချုပ်](/my/reference/torii-endpoints.md#authentication-at-a-glance) ကို ကြည့်ပါ။

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | အော်ပရေတာ၏ လက်မှတ်ပါ တောင်းဆိုချက်များကို လက်ခံခြင်း |
| `torii.operator_signatures.allow_node_key` | `true` | နုဒ်ကီးဖြင့် လက်မှတ်ထိုးထားသော တောင်းဆိုချက်များကို လက်ခံခြင်း |
| `torii.operator_signatures.allowed_public_keys` | ဗလာ | အော်ပရေတာ၏ အခြားအများသုံးကီးများ |
| `torii.operator_auth.enabled` | `false` | အော်ပရေတာက ဝင်ရောက်ခွင့်ကီး (WebAuthn) ဖြင့်လည်း လော့ဂ်အင်ဝင်ထားရသည်။ ထိုသို့ ဝင်ထားခြင်းသည် တောင်းဆိုချက်၏ လက်မှတ်ကို အစားမထိုးပါ။ |
| `torii.operator_auth.tokens` | ဗလာ | ပထမဆုံး ဝင်ရောက်ခွင့်ကီးကို မှတ်ပုံတင်နိုင်သည့် တိုကင်များ |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | မရှိ | ဝင်ရောက်ခွင့်ကီးများအတွက် ဒိုမိန်းနှင့် ဝဘ်လိပ်စာများ |
| `torii.app_auth_max_clock_skew_secs` | `60` | လက်မှတ်ပါ အကောင့်တောင်းဆိုချက်များအတွက် ခွင့်ပြုသည့် နာရီအချိန် ကွာဟချက် |
| `torii.app_auth_nonce_ttl_secs` | `300` | တောင်းဆိုချက်၏ တစ်ကြိမ်သုံးတန်ဖိုးကို နုဒ်က မှတ်ထားသည့်ကြာချိန်။ နာရီအချိန် ကွာဟချက်၏ နှစ်ဆထက် ပိုရမည်။ |
| `torii.require_api_token` | `false` | အက်ပ်လမ်းကြောင်းများအတွက် API တိုကင် လိုအပ်စေခြင်း |
| `torii.api_tokens` | မရှိ | လက်ခံသည့် API တိုကင်များ |

### ဝန်ဆောင်မှုများ {#torii-services}

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | ပူးတွဲဖိုင်များနှင့် ဝဘ်ဟုခ် တန်းစီစာရင်းများကဲ့သို့ Torii က သိမ်းထားသည့် ဖိုင်များ |
| `torii.transport.https.address` | မရှိ | အပို HTTPS ချိတ်ဆက်မှု လက်ခံသည့်စနစ်။ တူညီသည့်ဇယားတွင် `certificate_chain` နှင့် `private_key` ကိုလည်း သတ်မှတ်ပါ။ |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`၊ ဗလာ | Torii ကို ခေါ်သုံးနိုင်သည့် အခြားဒိုမိန်းများမှ ဝဘ်စာမျက်နှာများ |
| `torii.mcp.enabled` | `true` | AI အေးဂျင့်များအတွက် `/v1/mcp` လမ်းကြောင်း |
| `torii.mcp.profile` | `read_only` | အေးဂျင့်များ သုံးနိုင်သည့်ကိရိယာများ `read_only`၊ `writer` သို့မဟုတ် `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect ဝေါလက် ချိတ်ဆက်အသုံးပြုမှုများ။ Env `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | ဝဘ်ဟုခ် လမ်းကြောင်းများ။ Env `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | မိုဘိုင်းစက်သို့ တိုက်ရိုက်ပို့သည့် အသိပေးချက်များ |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 ငွေပေးချေမှု မက်ဆေ့ချ်များ။ Env `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | ပူးတွဲဖိုင်များအတွက် နောက်ကွယ်မှ သက်သေစစ်ဆေးမှုများ။ Env `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Norito ကိုယ်ထည်များ သုံးနိုင်သည့် ကလိုင်းယင့်များ။ [Norito](/my/reference/norito.md) ကို ကြည့်ပါ။ |
| `torii.account_onboarding` | မရှိ | အကောင့်များ ဖန်တီးရန် နုဒ်က ငွေပေးချေနိုင်စေသည့် ဇယား |
| `torii.faucet` | မရှိ | အကောင့်အသစ်များသို့ စမ်းသပ်သုံး ပိုင်ဆိုင်မှုများ ပို့ပေးသည့် ဇယား |

## လုပ်ဆောင်မှုမှတ်တမ်း {#logger}

### `logger.level` {#param-logger-level}

လုပ်ဆောင်မှုမှတ်တမ်းတွင် အသေးစိတ်ဖော်ပြမည့် _ယေဘုယျ_ အဆင့်ဖြစ်သည် (ပိုမိုအသေးစိတ် ပြင်ဆင်သတ်မှတ်ရန် [`logger.filter`](#param-logger-filter) ကို ကြည့်ပါ)။

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

စာသားတွဲဖြစ်ပြီး အောက်ပါတန်ဖိုးများကို သုံးနိုင်သည်:

- `TRACE`: အောက်ခြေအဆင့် လုပ်ဆောင်ချက်များအပါအဝင် ဖြစ်ရပ်အားလုံး။
- `DEBUG`: ပြဿနာရှာဖွေရာတွင် အသုံးဝင်သည့် အမှားရှာဖွေရေးအဆင့် မက်ဆေ့ချ်များ။
- `INFO`: ယေဘုယျ အသိပေးမက်ဆေ့ချ်များ။
- `WARN`: ဖြစ်ပေါ်လာနိုင်သည့် ပြဿနာများကို ဖော်ပြသည့် သတိပေးချက်များ။
- `ERROR`: ပုံမှန်လုပ်ဆောင်မှုကို အနှောင့်အယှက်ဖြစ်စေသော်လည်း စနစ် ဆက်လည်ပတ်နိုင်သေးသည့် အမှားများ။

သင်အသုံးပြုမည့်ပုံစံနှင့် အသင့်တော်ဆုံးအဆင့်ကို ရွေးပါ။ လုပ်ဆောင်မှုမှတ်တမ်းအဆင့် အမျိုးမျိုးကို အသုံးပြုပုံအကြောင်း ထပ်မံသိရှိရန် [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) ကို ကြည့်ပါ။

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

[`logger.level`](#param-logger-level) အပြင် ထပ်မံသတ်မှတ်နိုင်သည့် အသေးစိတ် လုပ်ဆောင်မှုမှတ်တမ်း စစ်ထုတ်ကိန်းများ ဖြစ်သည်။ _ရည်ညွှန်းရာတစ်ခုချင်း_ အလိုက် မှတ်တမ်းတွင် အသေးစိတ်ဖော်ပြမည့် အဆင့်ကို စိတ်ကြိုက်သတ်မှတ်နိုင်သည်။

<param-table type=string env=LOG_FILTER>
<template #type>

ကော်မာဖြင့် ခွဲထားသော ညွှန်ဆိုချက်တစ်ခု သို့မဟုတ် တစ်ခုထက်ပို၍ ပါသည့် စာသားတွဲဖြစ်သည်။ ညွှန်ဆိုချက်တစ်ခုစီတွင် အသေးစိတ်ဖော်ပြမှု အမြင့်ဆုံး *အဆင့်* ကို သတ်မှတ်နိုင်သည်။ ထိုအဆင့်က ကိုက်ညီသည့် လုပ်ဆောင်မှုအပိုင်းအခြားများနှင့် ဖြစ်ရပ်များကို ဖွင့်ပေးသည် (ဥပမာ *ရွေးထုတ်ပေးသည်*)။ Iroha က `trace` သို့မဟုတ် `info` ကဲ့သို့ ချန်လှပ်မှုနည်းသည့် အဆင့်များကို `error` သို့မဟုတ် `warn` ကဲ့သို့ ချန်လှပ်မှုများသည့် အဆင့်များထက် ပိုမိုအသေးစိတ် ဖော်ပြသော အဆင့်များဟု သတ်မှတ်သည်။

ခြုံ၍ကြည့်လျှင် ညွှန်ကြားချက်များ၏ ရေးထုံးတွင် အစိတ်အပိုင်းအချို့ ပါဝင်သည်:

```
target[span{field=value}]=level
```

အသေးစိတ်ကို [`tracing-subscriber` စာတမ်း](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html) တွင် ကြည့်ပါ။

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

::: info [`logger.level`](#param-logger-level) နှင့် တွဲသုံးပုံ

`logger.filter` နှင့် [`logger.level`](#param-logger-level) တို့သည် _အတူတကွ_ အလုပ်လုပ်ပြီး တစ်ခုက အခြားတစ်ခုကို အစားမထိုးပါ။

ဥပမာ `logger.level` ကို `INFO` ဟု သတ်မှတ်ပြီး `logger.filter` ကို `iroha_core=debug` ဟု သတ်မှတ်လျှင် ရလဒ်အဖြစ် `info,iroha_core=debug` စစ်ထုတ်ကိန်းအစုကို ရသည် (ဆိုလိုသည်မှာ မော်ဂျူးအားလုံးအတွက် `info` နှင့် `iroha_core` အတွက် `debug` ဖြစ်သည်)။

:::

### `logger.format` {#param-logger-format}

လုပ်ဆောင်မှုမှတ်တမ်းပုံစံ။

<param-table default-value=full env=LOG_FORMAT>
<template #type>

စာသားတွဲဖြစ်ပြီး အောက်ပါတန်ဖိုးများကို သုံးနိုင်သည်:

- `full` သည် မူလသတ်မှတ်ချက်အရ သုံးသည့် ပုံစံချကိရိယာဖြစ်သည်။ ဖြစ်ပေါ်သည့် ဖြစ်ရပ်တစ်ခုစီအတွက် လူဖတ်ရလွယ်သည့် တစ်ကြောင်းစာ လုပ်ဆောင်မှုမှတ်တမ်းကို ထုတ်ပေးပြီး ပုံစံချထားသည့် ဖြစ်ရပ်ဖော်ပြချက်မတိုင်မီ လက်ရှိ လုပ်ဆောင်မှုအပိုင်းအခြား၏ နောက်ခံအချက်အလက်ကို ပြသည်။
- `compact` သည် စာကြောင်းတိုစေရန် ပြင်ဆင်ထားသည့် မူလပုံစံချကိရိယာ၏ ပုံစံအခွဲဖြစ်သည်။ လက်ရှိ လုပ်ဆောင်မှုအပိုင်းအခြား၏ နောက်ခံအချက်အလက်မှ အကွက်များကို ပုံစံချထားသည့် ဖြစ်ရပ်အကွက်များနောက်၌ ထပ်ဖြည့်ပြီး အပိုင်းအခြားအမည်များကို မပြပါ။ အသေးစိတ်ဖော်ပြမှုအဆင့်ကို အက္ခရာတစ်လုံးတည်းဖြင့် အတိုကောက်ပြသည်။
- `pretty`: လူဖတ်ရလွယ်စေရန် အထူးအလှဆင်ထားသည့် စာကြောင်းများစွာပါ လုပ်ဆောင်မှုမှတ်တမ်းများကို ထုတ်ပေးသည်။ မှတ်တမ်းများကို အလိုအလျောက် ခွဲခြမ်းစိတ်ဖြာရန်နှင့် နေရာသက်သာစွာ သိမ်းဆည်းရန်ထက် ဖတ်ရလွယ်ကူပြီး ကြည့်ကောင်းစေရန် ပိုအရေးကြီးသည့်အခါ သုံးရန် အဓိကရည်ရွယ်သည်။ ဥပမာ စက်တွင်း၌ ဆော့ဖ်ဝဲရေးသားချိန်၊ အမှားရှာချိန်နှင့် ကွန်မန်းလိုင်းသုံး အက်ပ်များတွင် ဖြစ်သည်။
- `json` သည် တစ်ကြောင်းစီ ခွဲထားသော JSON လုပ်ဆောင်မှုမှတ်တမ်းများကို ထုတ်ပေးသည်။ ပုံစံတကျ ဖွဲ့စည်းထားသည့် လုပ်ဆောင်မှုမှတ်တမ်းများကို ခွဲခြမ်းစိတ်ဖြာရေးနှင့် ကြည့်ရှုရေးကိရိယာများက JSON အဖြစ် ဖတ်ယူသည့် စနစ်များတွင် လက်တွေ့သုံးရန် ရည်ရွယ်သည်။ JSON အထွက်ကို လူဖတ်ရလွယ်စေရန် အထူးပြင်ဆင်ထားခြင်း မရှိပါ။

အသေးစိတ်နှင့် အထွက်နမူနာများကို [`tracing-subscriber` စာတမ်း](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html) တွင် ကြည့်ပါ။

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

တာမီနယ်အထွက်တွင် ANSI အရောင်များကို သုံးပါ။ `iroha3d` သည် ဤတန်ဖိုးကို ၎င်း၏ [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) ရွေးချယ်စရာဖြင့် အမြဲအစားထိုးသဖြင့် ထိုရွေးချယ်စရာကိုသာ သတ်မှတ်ပါ။

## Kura {#kura}

_Kura_ သည် Iroha ၏ ဒေတာအမြဲသိမ်းဆည်းပေးသည့် သိုလှောင်မှုစနစ် ဖြစ်သည် (ဂျပန်ဘာသာဖြင့် _ကုန်လှောင်ရုံ_ ဟု အဓိပ္ပာယ်ရသည်)။

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

နောက်ဆုံးဘလောက်များထဲမှ အများဆုံး N ခုကို မှတ်ဉာဏ်ထဲတွင် သိမ်းထားမည်။

အစောပိုင်း ဘလောက်များကို မှတ်ဉာဏ်ထဲမှ ဖယ်ရှားပြီး လိုအပ်သည့်အခါ ဒစ်မှ ပြန်ဖတ်တင်မည်။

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

Kura ကို ကနဦးပြင်ဆင်သည့် စနစ်ဖြစ်သည်။ ပုံမှန်သုံးသည့် `strict` သည် မူလသတ်မှတ်ချက်လည်း ဖြစ်သည်။ နုဒ် အလုပ်မလုပ်မီ စံအဖြစ် သတ်မှတ်ထားသော မှတ်တမ်းအစဉ်၊ ပြန်လည်ရယူရန် ဖိုင်များ၊ အရန်အညွှန်းများနှင့် သိုလှောင်မှု ပမာဏစာရင်းတို့ မှန်ကန်ကြောင်း စစ်ဆေးသည်။

စတင်ချိန်၌ စာရင်းအပြည့်အစုံ စစ်ဆေးလျှင် ဝန်ဆောင်မှု ရပ်တန့်နိုင်သည့်အခါ လည်ပတ်မှုအခြေအနေကို ပြန်လည်မြင်နိုင်ရန် အရေးပေါ်သုံးသည့် `fast` စနစ်တွင် ဝန်ဆောင်မှုအချို့သာ ရနိုင်သည်။ သိုလှောင်မှုစနစ်ကို ယခင်က `strict` ဖြင့် ကနဦးပြင်ဆင်ထားရမည်။ လက်ရှိမျိုးဆက်၏ အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူတွင် `snapshot.data`၊ `snapshot.sha256`၊ `snapshot.sig`၊ `snapshot.fast.norito` နှင့် `snapshot.merkle.json` ဟူသော ဖိုင်ငါးခု အတိအကျ ပါရမည်။ အသုံးပြုရာနယ်ပယ်အလိုက် သီးခြားခွဲထားသော အော်ပရေတာလက်မှတ်က ကြေညာထားသည့် ပေးပို့ဒေတာ၏ ဟက်ရှ်အနှစ်ချုပ်နှင့် အကန့်အသတ် သတ်မှတ်ထားသည့် အကြောင်းအရာဖော်ပြချက်ဖိုင်ကို ချည်နှောင်ထားသည်။ ထိုဖိုင်က ပေးပို့ဒေတာအလျား၊ ချိန်းနှင့် ကွန်ရက်၏ အထောက်အထား၊ နောက်ဆုံးဘလောက်အမြင့်နှင့် ဟက်ရှ်၊ SCCP မူဝါဒဟက်ရှ်နှင့် ကနဦးဒေတာ ရယူခဲ့သည့် မူလရင်းမြစ်မှတ်တမ်း ပါမပါကို ချည်နှောင်ထားသည်။ အမြန်စနစ်က ထိုမူလရင်းမြစ်မှတ်တမ်း ပါလျှင် ငြင်းပယ်ပြီး Kura တွင် အမြဲသိမ်းထားသည့် အမှတ်အသား၊ အရေအတွက်နှင့် ချိန်းထိပ်ဆုံးဘလောက်တို့ သတ်မှတ်ပေးသည့် နယ်နိမိတ်နှင့် အတိအကျ ကိုက်ညီမှသာ လက်ခံသည်။ ပထမဆုံး ထုတ်ဝေသည့်ဗားရှင်းကို သုံးသည့် နုဒ်များက ထိုဖိုင်ငါးခု အတိအကျကိုသာ လက်ခံပြီး ဖိုင်အရေအတွက် သို့မဟုတ် ဖိုင်အမည်အစု ကွဲလွဲသည့် အခြေအနေအားလုံးကို ငြင်းပယ်သည်။

Fast သည် ထိုဖိုင်အမည်ငါးခုကို စာရင်းပြုစုပြီး payload နှင့် Merkle ဖိုင်များကို metadata ဖြင့် ချည်နှောင်သော်လည်း ၎င်းတို့၏ အကြောင်းအရာများကို မဖတ်၊ ဟက်ရှ်မတွက်၊ parse မလုပ်၊ decode မလုပ်ပါ။ လက်မှတ်ထိုးထားသော manifest မှ အနည်းဆုံးလိုအပ်သော World နှင့် SORA Nexus အခြေအနေကို တည်ဆောက်ပြီး Kura ဟက်ရှ်ရှေ့ပိုင်း အတိအကျကို ဖတ်ရှုရန်သာ map လုပ်သည်။ Snapshot ၏ World၊ ဘလော့ခ်ဟက်ရှ် array၊ transaction သမိုင်း၊ ဆင်းသက်အညွှန်းများနှင့် ရေရှည်တည်မြဲသော ပြန်လည်ရယူရေး journal များကို မဖွင့်ဘဲ ထားသည်။ Merkle၊ စံပုံစံနှင့် အဓိပ္ပါယ်ဆိုင်ရာ snapshot စာရင်းစစ်များ၊ သမိုင်းဘလော့ခ်/အပြီးသတ်အတည်ဖြစ်မှု/SCCP ညှိနှိုင်းမှု၊ Sumeragi လက်ရှိအမြင့် ပြန်လည်ရယူမှု၊ ပေါင်းစည်းမှုနှင့် query journal များ၊ lane manifest/စည်းမျဉ်းလိုက်နာမှု ရင်းမြစ်များ၊ Kura အခြေပြု SoraFS မော်ကွန်းများ၊ သိုလှောင်နေရာအသုံးပြုမှုကို ဖိုင်တွဲအဆင့်ဆင့်အထိ တွက်ချက်ခြင်းနှင့် မဖြစ်မနေမဟုတ်သော ဝန်ဆောင်မှုညှိနှိုင်းသူများကို ဆက်လက်ဆိုင်းငံ့ထားသည်။ ဒေသတွင်း transaction လက်ခံမှု၊ အဆိုပြုမှု၊ မဲပေးမှု၊ စံရေးသားမှုနှင့် အကူထုတ်လုပ်သူများကို ဆက်လက်ပိတ်ထားသည်။ Kura ကိုယ်တိုင်က writer စတင်မှုနှင့် ရေရှည်တည်မြဲသော ပြောင်းလဲမှုများကို ငြင်းပယ်သည်။ Pipeline နှင့် FASTPQ သိမ်းဆည်းရေး တန်းစီစာရင်းများသည် အလုပ်ကို ထိန်းသိမ်း သို့မဟုတ် ကုဒ်သွင်းမည့်အစား ချက်ချင်း ငြင်းပယ်သည်။ Kura ဖတ်ရှုရေး APIs များတွင်လည်း ပြုပြင်မှုနှင့် ရေရှည်တည်မြဲရေး ထပ်တူပြုမှုကို ပိတ်ထားသည်။ ယာယီ sidecar များကို တရားဝင်အဖြစ် မတင်မြှောက်၊ ပျောက်နေသော lane ပစ္စည်းများကို မထုတ်ပြန်၊ တိုးတက်မှုအတားအဆီးများကို fsync မလုပ်ပါ။ Sumeragi နှင့် transaction gossip ကို မစတင်ပါ။ Torii သည် ကျန်းမာရေး၊ အသက်ဝင်မှု၊ အသင့်ဖြစ်မှု၊ အဆင့်တူနိုဒ်နှင့် ပြင်ဆင်သတ်မှတ်မှု လုပ်ဆောင်ချက်များကိုသာ ဖွင့်ပေးသည်။ API version၊ အခြေအနေ၊ တိုင်းတာချက်များနှင့် ပုံမှန် အခြေအနေ/သမိုင်း လမ်းကြောင်းအားလုံးကို မရရှိနိုင်ပါ။ Strict ဖြင့် ပြန်စတင်သည်အထိ အသင့်ဖြစ်မှုကို မရရှိနိုင်ပါ။

လည်ပတ်မှုပြဿနာ တစ်စုံတစ်ရာ ဖြစ်ပွားချိန်တွင်သာ `fast` ကို သုံးပါ။ ဝန်ဆောင်မှု တည်ငြိမ်သည်နှင့် နုဒ်ကို ရပ်ပြီး `strict` သို့ ပြန်ပြောင်းကာ နုဒ်ကို ပြန်စပါ။ သို့မှသာ peer က ဘလောက်များ ပြန်မထုတ်မီ ရွှေ့ဆိုင်းထားသည့် စစ်ဆေးမှုများနှင့် အညွှန်းပြန်လည်တည်ဆောက်မှုများ အားလုံးကို လုပ်ဆောင်မည်။ အမြန်စနစ်တွင် နောက်မှ ပေါင်းစည်းရန် ရွှေ့ဆိုင်းထားသည့် လုပ်ဆောင်မှုမှတ်တမ်း မလိုအပ်ပါ။ စံအဖြစ် သတ်မှတ်ထားသော သိုလှောင်မှုစနစ်ကို ဖန်တီးခြင်း၊ ပြုပြင်ခြင်း၊ အဆုံးပိုင်း ဖြတ်တောက်ခြင်း သို့မဟုတ် တင်သွင်းခြင်းလည်း မပြုပါ။ မထုတ်ပြန်ရသေးသည့် နောက်ဆက်တွဲအပိုင်းများနှင့် လုပ်ဆောင်ရန် ကျန်နေသည့် အထောက်အကူပြု ပြန်လည်ရယူရေးအဆင့်များကို ဖတ်ခြင်း၊ ပြောင်းလဲခြင်း မပြုဘဲ ကျော်သွားပြီး တင်းကျပ်စွာ စစ်ဆေးသည့်စနစ်ဖြင့် ပြန်လည်ရယူရန် ချန်ထားသည်။ ဟက်ရှ်သာပါသည့် အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူကို တင်သွင်းရာမှ ရလာသည့် မူလရင်းမြစ်မှတ်တမ်းကို အသုံးမပြုနိုင်သေးပါ။ လက်ရှိ အခြေအနေမိတ္တူ ပျောက်နေပါက သို့မဟုတ် မမှန်ကန်ပါက ချက်ချင်း မအောင်မြင်ဘဲ ရပ်သည်။ အမြန်စနစ်သည် အစားထိုးနည်းလမ်းအဖြစ် လယ်ဂျာအခြေအနေအလွတ်မှ စတင်ခြင်း သို့မဟုတ် ယခင်မှတ်တမ်းများကို ပြန်လည်လုပ်ဆောင်၍ ပြန်လည်တည်ဆောက်ခြင်း လုံးဝ မပြုပါ။

<param-table default-value=strict>
<template #type>

စာသားတွဲဖြစ်ပြီး အောက်ပါတန်ဖိုးများကို သုံးနိုင်သည်:

- `strict`: မှန်ကန်မှု အပြည့်အစုံ စစ်ဆေးရန်နှင့် ဘလောက်များ ပုံမှန်ထုတ်ရန်
- `fast`: အကန့်အသတ်ဖြင့် အရေးပေါ် စတင်ရန်။ တင်းကျပ်စွာ စစ်ဆေးသည့်စနစ်ဖြင့် ပြန်မစမချင်း peer က ဘလောက်များ မထုတ်ပါ

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

ဘလောက်များကို သိမ်းဆည်းသည့် ဖိုင်တွဲ[^paths] ကို သတ်မှတ်သည်။

[`snapshot.store_dir`](#param-snapshot-store-dir) ကိုလည်း ကြည့်ပါ။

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

### ဒစ်အသုံးပြုမှုနှင့် ဒေတာမပျောက်မပျက် သိမ်းဆည်းမှု {#kura-durability}

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | ဘလောက်သိုလှောင်မှုအတွက် အများဆုံးသုံးနိုင်သည့် ဒစ်နေရာ။ `0` ဆိုလျှင် အကန့်အသတ်မရှိပါ။ Env `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` က သတ်မှတ်အချိန်ခြား၍ ဒစ်ပေါ်သို့ ရေးချပြီး `always` က ရေးသွင်းမှုတိုင်းပြီးလျှင် ဒစ်ပေါ်သို့ ရေးချသည်။ Env `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` အတွက် အချိန်အပိုင်းအခြား။ Env `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

ဘလောက်အသစ်များကို ကွန်ဆိုးလ်တွင် ရေးထုတ်ရန် ဖွင့်ပေးသည့် အလံဖြစ်သည်။

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

အမှန်၊ အမှားတန်ဖိုး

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

## တန်းစီစာရင်း {#queue}

### `queue.capacity` {#param-queue-capacity}

တန်းစီစာရင်းတွင် စောင့်ဆိုင်းနေသည့် ထရန်ဇက်ရှင်များ၏ အများဆုံးအရေအတွက် ဖြစ်သည်။

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

အသုံးပြုသူတစ်ဦးအတွက် တန်းစီစာရင်းတွင် စောင့်ဆိုင်းနေသည့် ထရန်ဇက်ရှင်များ၏ အများဆုံးအရေအတွက် ဖြစ်သည်။

လုပ်ဆောင်နှုန်းကို ကန့်သတ်ရန် ဤရွေးချယ်စရာကို သုံးပါ။

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

ဤအချိန် ကုန်ဆုံးသည့်အခါ ထရန်ဇက်ရှင်သည် တန်းစီစာရင်းထဲတွင် ရှိနေသေးလျှင် ၎င်းကို ဖယ်ရှားမည်။

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### တန်းစီစာရင်း၏ အခြားကန့်သတ်ချက်များ {#queue-other}

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | တန်းစီထားသည့် ထရန်ဇက်ရှင်များအတွက် ခန့်မှန်းမှတ်ဉာဏ်ပမာဏ |
| `queue.expired_cull_interval_ms` | `1_000` | သက်တမ်းကုန် ထရန်ဇက်ရှင်များ ရှိမရှိ စစ်ဆေးသည့် အချိန်အပိုင်းအခြား |
| `queue.anonymous_ballots.pending_limit` | `1_024` | စစ်ဆေးပြီး ဘလောက်တစ်ခုကို စောင့်နေသည့် အမည်မဖော်သော ပါလီမန်မဲလက်မှတ်များ။ ၎င်းတို့က `queue.capacity` ကို မသုံးပါ။ |

## Sumeragi {#sumeragi}

Sumeragi သည် [အများသဘောတူညီမှုရယူရေး](/my/blockchain/consensus.md) စနစ်ဖြစ်သည်။ အများသဘောတူညီမှုရယူပုံ၊ ဘလောက်ထုတ်နှုန်း၊ ကော်မတီနှင့် အထမြောက်ဦးရေတို့ကို မူလဘလောက်နှင့် လယ်ဂျာမှ ရယူသည်။ ဤဆက်တင်များက စက်တွင်းနုဒ်ကိုသာ ထိန်းချုပ်သည်။

### `sumeragi.role` {#param-sumeragi-role}

အများသဘောတူညီမှုရယူရာတွင် နုဒ်၏ လုပ်ဆောင်ချက်။

<param-table default-value=validator>
<template #type>

စာသားတွဲဖြစ်ပြီး အောက်ပါတန်ဖိုးများကို သုံးနိုင်သည်:

- `validator` သည် ဘလောက်တည်ဆောက်ခြင်းနှင့် မဲပေးခြင်းတွင် ပါဝင်သည်။
- `observer` သည် ဘလောက်များကို လက်ခံပြီး မဲမပေးပါ။

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### ကီးများ ဘေးကင်းလုံခြုံရေး {#sumeragi-key-safety}

အတည်ပြုသူတစ်ဦးသည် တစ်ဆင့်တည်းအတွက် မတူညီသည့် မဲနှစ်ခုကို မည်သည့်အခါမျှ လက်မှတ်မထိုးရပါ။ ပြန်လည်စတင်ပြီးနောက် ထိုသို့မဖြစ်စေရန် ဤဖိုင်များက ကာကွယ်ပေးသည်။ ၎င်းတို့ကို အရန်မိတ္တူမှ ပြန်မတင်ပါနှင့်။

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir` နှင့် ကပ်လျက်ရှိသည့် `<name>-sumeragi-records` | အများသဘောတူညီမှုရယူရေးကီး တစ်ခုစီဖြင့် လက်မှတ်ထိုးခဲ့သည့်အရာများ၏ မှတ်တမ်း။ `kura.store_dir` အပြင်ဘက်တွင် ရှိရမည်။ |
| `sumeragi.installation_log` | `kura.store_dir` နှင့် ကပ်လျက်ရှိသည့် `<name>-sumeragi-installation.log` | ဤနုဒ်တွင် ထည့်သွင်းထားသည့် ကီးများ၏ မှတ်တမ်း။ `records_dir` အပြင်ဘက်တွင် ရှိရမည်။ |
| `sumeragi.retired_keys` | ဗလာ | ကီးအစားထိုးလဲလှယ်ပြီးနောက် ကျန်သည့် အများသဘောတူညီမှုရယူရေးကီးအဟောင်းများ။ စာရင်းထဲတွင် အမြဲထားပါ။ |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | လက်ခံသည့် အများသဘောတူညီမှုရယူရေးကီး အယ်လ်ဂိုရစ်သမ်များ |
| `sumeragi.keys.activation_lead_blocks` | `1` | ကီးအသစ် ထုတ်ပြန်ချိန်နှင့် အသုံးပြုချိန်ကြား အနည်းဆုံး ဘလောက်အရေအတွက် |
| `sumeragi.keys.overlap_grace_blocks` | `8` | ကီးအဟောင်းနှင့် အသစ် နှစ်ခုစလုံး အကျုံးဝင်သည့် ဘလောက်အရေအတွက် |

### အချိန်သတ်မှတ်ချက်များကို အစားထိုးခြင်း {#sumeragi-timing}

နုဒ်က ကော်မတီဝင်အရေအတွက်အလိုက် ဤတန်ဖိုးများကို ရွေးသည်။ တိုင်းတာ၍ ပြဿနာတွေ့ရှိပြီးမှသာ သက်ဆိုင်ရာတန်ဖိုးကို သတ်မှတ်ပါ။ နုဒ်က စတင်ချိန်၌ တန်ဖိုးအားလုံးကို စစ်ဆေးသည်။

| ဆက်တင် | အဖွဲ့ဝင် 9 ဦးအထိ | အဖွဲ့ဝင် 10 ဦးနှင့်အထက် | ရည်ရွယ်ချက် |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | သဘောတူညီမှု ရယူသည့်အကြိမ်တိုင်းအတွက် ကနဦးအချိန်ကန့်သတ်ချက် |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | သဘောတူညီမှု ရယူသည့်အကြိမ်တိုင်းအတွက် အရှည်ဆုံး အချိန်ကန့်သတ်ချက် |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | နုဒ်က မဲများ ပြန်မပို့မီ စောင့်ချိန် |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | လုပ်ဆောင်စရာမရှိချိန်တွင် အခြေအနေပြ မက်ဆေ့ချ်များကြား ကြာချိန် |
| `sumeragi.build_timeout_ms` | `200` | `200` | ခေါင်းဆောင်က ဘလောက်တစ်ခု တည်ဆောက်ရန် အချိန် |
| `sumeragi.fetch_retry_ms` | `250` | `500` | ပျောက်နေသည့် ဘလောက်ကိုယ်ထည်ကို ထပ်မတောင်းမီ စောင့်ချိန် |
| `sumeragi.sync_batch` | `64` | `64` | ဒေတာတစ်ပြေးညီဖြစ်စေရန် တောင်းဆိုချက်တစ်ခုတွင် ပါသည့် စာရင်းဝင်အရေအတွက် |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | ဒေတာတစ်ပြေးညီဖြစ်စေရန် ထပ်မတောင်းမီ စောင့်ချိန် |
| `sumeragi.max_observers` | `64` | `64` | နုဒ်က ခြေရာခံထားသည့် လေ့လာသူများ |

## SORA Nexus {#nexus}

`[nexus]` တွင် ကွန်ရက်၏ လုပ်ဆောင်မှုလမ်းကြောင်းများနှင့် ဒေတာနေရာများကို ဖော်ပြသည်။ ဤအပိုင်းအများစုကို လက်မှတ်ပါ မူလဘလောက်က ပုံသေသတ်မှတ်သဖြင့် တန်ဖိုးမတူသည့် နုဒ်များက စတင်ရန် ငြင်းပယ်သည်။ နုဒ်အားလုံး မျှဝေသုံးသည့် ဖိုင်မှတစ်ဆင့်သာ ပြောင်းလဲပါ။ [လုပ်ဆောင်မှုလမ်းကြောင်းများနှင့် ဒေတာနေရာများ](/my/blockchain/lanes-and-dataspaces.md) ကို ကြည့်ပါ။

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`၊ ဗလာ | ကွန်ရက်စတင်ချိန်ရှိ လုပ်ဆောင်မှုလမ်းကြောင်းများ |
| `nexus.dataspace_catalog` | ဗလာ | `universal` အပြင် အခြားဒေတာနေရာများ |
| `nexus.routing_policy` | မူလပါ | ထရန်ဇက်ရှင်ကို လုပ်ဆောင်မှုလမ်းကြောင်းတစ်ခုသို့ ပို့သည့် စည်းမျဉ်းများ |
| `nexus.autoscale.enabled` | `false` | လုပ်ငန်းပမာဏ အပြောင်းအလဲအလိုက် လုပ်ဆောင်မှုလမ်းကြောင်းများ ထည့်ခြင်းနှင့် ဖယ်ခြင်း |
| `nexus.registry.manifest_directory` | မရှိ | လုပ်ဆောင်မှုလမ်းကြောင်း၏ အကြောင်းအရာဖော်ပြချက်ဖိုင်များရှိရာ ဖိုင်တွဲ |
| `nexus.compliance.enabled` | `false` | လုပ်ဆောင်မှုလမ်းကြောင်းရှိ ထရန်ဇက်ရှင်များကို မူဝါဒနှင့် တိုက်စစ်ခြင်း |
| `nexus.storage.local_budget_bytes` | မရှိ | ဘလောက်များ၊ အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူများနှင့် SoraFS ဒေတာအတွက် ဒစ်နေရာစုစုပေါင်း |

## SORA Nexus အက်တမ်သဘောရှိသော သီးသန့် ငွေစာရင်းရှင်းလင်းမှု {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` က [လျှို့ဝှက်စာရင်းရှင်းလင်းမှု](/my/get-started/atomic-private-settlement.md) အတွက် နုဒ်တစ်ခု အသုံးပြုသည့် သိုလှောင်မှုပမာဏနှင့် တောင်းဆိုချက်များကို ကန့်သတ်သည်။ ဤဆက်တင်များက ထိုလုပ်ဆောင်ချက်ကို ဖွင့်မပေးသလို ချိန်းက လက်ခံသည့်အရာများကိုလည်း မပြောင်းလဲပါ။ ယင်းတို့ကို ချိန်းပေါ်ရှိ မူဝါဒက ဆုံးဖြတ်သည်။

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | ဤနုဒ်၌ သိမ်းထားသည့် ကုဒ်ဝှက်ထားသော စာရင်းရှင်းလင်းမှုမှတ်တမ်းများ |
| `sidecar_max_total_bytes` | 3 GiB | ထိုမှတ်တမ်းများ၏ စုစုပေါင်းအရွယ်အစား |
| `sidecar_max_unbound_records_per_sponsor` | `32` | အတည်ပြုသူများ အသိအမှတ်မပြုမီ ကျခံပေးသူတစ်ဦး ထိန်းသိမ်းထားနိုင်သည့် မှတ်တမ်းများ |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | အတည်ပြုသူများ အသိအမှတ်မပြုမီ ကျခံပေးသူတစ်ဦး ထိန်းသိမ်းထားနိုင်သည့် မှတ်တမ်းများ၏ အရွယ်အစား |
| `max_inflight_requests` | `32` | တစ်ပြိုင်နက် လုပ်ဆောင်သည့် အမျိုးအစားတူ တောင်းဆိုချက်များ |
| `max_inflight_requests_per_account` | `8` | တစ်ပြိုင်နက် လုပ်ဆောင်သည့် အကောင့်တစ်ခုတည်းမှ တောင်းဆိုချက်များ |

## အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူ {#snapshot}

ဤမော်ဂျူးသည် [လယ်ဂျာ၏ လက်ရှိအခြေအနေ မြင်ကွင်း](/my/blockchain/world#world-state-view-wsv) အတွက် အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူများကို ဖတ်ခြင်းနှင့် ရေးခြင်းတို့ကို တာဝန်ယူသည်။

လယ်ဂျာ၏ လက်ရှိအခြေအနေ မြင်ကွင်းတွင် ပြန်စနိုင်ရန် မှတ်သားထားသည့်နေရာကို ဘိုက်အစဉ်အဖြစ် ပြောင်း၍ အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူတွင် သိမ်းသည်။ ထို့ကြောင့် peer တစ်ခုသည် Kura မှ ဘလောက်တိုင်းကို ပြန်လည်လုပ်ဆောင်စရာမလိုဘဲ ပြန်စနိုင်သည်။ ဘလောက်မှတ်တမ်းအစဉ်ကို အမြဲသိမ်းထားပြီး ပြန်လည်လုပ်ဆောင်ရာတွင် အတည်ယူရမည့် မူရင်းမှာ Kura ပင်ဖြစ်သည်။ အခြေအနေမိတ္တူများက လုပ်ဆောင်မှု ပိုမြန်စေရန်သာ ဖြစ်သည်။ စတင်ချိန်တွင် Iroha က အခြေအနေမိတ္တူ၏ မက်တာဒေတာကို ပြင်ဆင်သတ်မှတ်ထားသည့် ချိန်း၊ သိမ်းထားသည့် ဘလောက်များနှင့် တိုက်စစ်သည်။ ထို့နောက်မှ အခြေအနေမိတ္တူကို ဖတ်တင်မည် သို့မဟုတ် အစားထိုးနည်းလမ်းအဖြစ် ဘလောက်များကို ပြန်လည်လုပ်ဆောင်မည်ဟု ဆုံးဖြတ်သည်။

::: tip အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူများအားလုံး ဖျက်ခြင်း

အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူများကို စီမံသည့်စနစ်တွင် ပြဿနာတစ်ခုခု ရှိပြီး အခြေအနေမိတ္တူအဟောင်းများ မပါဘဲ အသစ်ပြန်စလိုလျှင် [`snapshot.store_dir`](#param-snapshot-store-dir) တွင် သတ်မှတ်ထားသည့် ဖိုင်တွဲကို ဖယ်ရှားနိုင်သည်။

:::

### `snapshot.mode` {#param-snapshot-mode}

အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူများကို စီမံသည့်စနစ်၏ လုပ်ဆောင်ပုံကို သတ်မှတ်သည်။

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

စာသားတွဲဖြစ်ပြီး အောက်ပါတန်ဖိုးများကို သုံးနိုင်သည်:

- `read_write` တွင် Iroha က [`snapshot.create_every_ms`](#param-snapshot-create-every-ms) ဖြင့် သတ်မှတ်ထားသည့် အချိန်အတိုင်းအတာအလိုက် အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူများကို ဖန်တီးသည်။ စတင်ချိန်တွင် အခြေအနေမိတ္တူ ရှိပြီးသားဖြစ်လျှင် Iroha က ထိုမိတ္တူကို ဖတ်ပြီး ဘလောက်သိုလှောင်ရာရှိ နောက်ဆုံးအခြေအနေနှင့် ကိုက်ညီကြောင်း စစ်ဆေးအတည်ပြုသည်။
- `readonly`: `read_write` နှင့် ဆင်တူသော်လည်း Iroha က အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူများ မဖန်တီးပါ။
- `disabled`: Iroha က အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူအသစ်များကို မဖန်တီးသလို စတင်ချိန်တွင် ရှိပြီးသား မိတ္တူကိုလည်း မဖတ်ပါ။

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

အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူများ ဖန်တီးသည့် အကြိမ်နှုန်း။

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

အချိန်တစ်ခုရှိ အခြေအနေမိတ္တူများကို သိမ်းမည့် ဖိုင်တွဲဖြစ်သည်။ `kura.store_dir` ကို ပြောင်းပြီး ဤဆက်တင်ကို ချန်ထားလျှင် နုဒ်က ၎င်းအတွင်းရှိ `snapshot` ဖိုင်တွဲကို သုံးသည်။

[`kura.store_dir`](#param-kura-store-dir) ကိုလည်း ကြည့်ပါ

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

### လက်မှတ်ထိုးခြင်းနှင့် အရွယ်အစား {#snapshot-signing}

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | နုဒ်ကီး | အခြေအနေမိတ္တူအသစ်များကို လက်မှတ်ထိုးသည့်ကီး |
| `snapshot.verification_public_key` | နုဒ်ကီး | နုဒ်က အခြေအနေမိတ္တူကို မဖတ်တင်မီ စစ်ဆေးသည့်ကီး |
| `snapshot.max_payload_bytes` | 1 GiB | နုဒ်က ဖတ်တင်မည့် အကြီးဆုံး အခြေအနေမိတ္တူ |

## အဝေးမှ စုဆောင်းသည့် လည်ပတ်မှုဒေတာ {#telemetry}

`telemetry_profile` က နုဒ်တွင် မည်သည့်အရာများကို တိုင်းတာမည်၊ မည်သည့်လမ်းကြောင်းများမှ ထိုတိုင်းတာချက်များကို ပေးမည်ဆိုသည်ကို ထိန်းချုပ်သည်။ `[telemetry]` အပိုင်းသည် သီးခြားဖြစ်ပြီး ထည့်သွင်းရန် မလိုအပ်ပါ။ ၎င်းက peer ၏ ပြဿနာရှာဖွေရေးဒေတာကို အဝေးမှ လည်ပတ်မှုဒေတာ စုဆောင်းသည့် ပြင်ပစနစ်သို့ ပို့သည်။

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

စာသားတွဲဖြစ်ပြီး အောက်ပါတန်ဖိုးများကို သုံးနိုင်သည်:

- `disabled` တွင် အဝေးမှ လည်ပတ်မှုဒေတာ စုဆောင်းခြင်း မရှိပါ။
- `operator` တွင် တိုင်းတာချက်များနှင့် အခြေအနေအတွက် လမ်းကြောင်းများ ပါသည်။
- `extended` တွင် `operator` အပြင် အချိန်ပိုယူပြီး ပိုမိုအသေးစိတ်ကျသည့် တိုင်းတာချက်များ ပါသည်။
- `developer` တွင် `operator` အပြင် ဆော့ဖ်ဝဲရေးသားသူများအတွက် အထွက်ဒေတာ ပါသည်။
- `full` တွင် တည်ဆောက်ထားသည့် ပရိုဂရမ်က ပံ့ပိုးသမျှ ပါသည်။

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

အဝေးမှ လည်ပတ်မှုဒေတာ စုဆောင်းသည့်စနစ်၏ WebSocket URL ဖြစ်သည်။ `ws://` သို့မဟုတ် `wss://` ဖြင့် စရမည်။

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

ပြန်လည်မချိတ်ဆက်မီ စောင့်ရမည့် အနည်းဆုံးကြာချိန်။

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

ပြန်လည်ချိတ်ဆက်မှု တစ်ကြိမ်နှင့် တစ်ကြိမ်ကြား စောင့်ချိန်တိုးရန် သုံးသည့် အခြေ 2 ၏ အမြင့်ဆုံး ထပ်ကိန်း။

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

ဆော့ဖ်ဝဲရေးသားစဉ် အဝေးမှ စုဆောင်းသည့် လည်ပတ်မှုဒေတာကို ရေးသွင်းမည့် ဖိုင်လမ်းကြောင်း

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### သတိပေးချက်များနှင့် ဒေတာမပျက်မယွင်းရှိမှု {#telemetry-other}

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | မရှိ | Telegram စကားဝိုင်းသို့ သတိပေးချက်များ ပို့ခြင်း။ နှစ်ခုစလုံး သတ်မှတ်ပါ။ |
| `telemetry.telegram_min_level` | မရှိ | `WARN` ကဲ့သို့ သတိပေးချက် စတင်ထုတ်ပေးမည့် အနိမ့်ဆုံးအဆင့် |
| `telemetry_integrity.enabled` | `true` | မှတ်တမ်းတစ်ခု ပျောက်နေလျှင် သိနိုင်ရန် ထုတ်ယူထားသည့် မှတ်တမ်းများကို ဟက်ရှ်များဖြင့် ချိတ်ဆက်ခြင်း |
| `telemetry_integrity.state_dir` | မရှိ | ပြန်လည်စတင်ပြီးနောက် ဟက်ရှ်ချိန်းကို ဆက်သိမ်းထားသည့် ဖိုင်တွဲ |

## သိုလှောင်မှုနှင့် လုပ်ဆောင်မှု {#storage-and-execution}

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | အသုံးနည်းသည့် အခြေအနေဒေတာကို ဒစ်ပေါ်သို့ ရွှေ့ခြင်း |
| `tiered_state.cold_store_root` | မရှိ | ထိုအခြေအနေဒေတာအတွက် ဖိုင်တွဲ |
| `pipeline.workers` | `0` | ထရန်ဇက်ရှင်များကို ပြင်ဆင်သည့် လုပ်ငန်းစဉ်ခွဲများ။ `0` ဆိုလျှင် နုဒ်က ရွေးသည်။ |
| `pipeline.parallel_apply` | `true` | အချင်းချင်း မငြိစွန်းသည့် ထရန်ဇက်ရှင်များကို အပြိုင်လုပ်ဆောင်ခြင်း |
| `concurrency.scheduler_max_threads` | `0` | အချိန်ဇယားစီမံသည့် လုပ်ငန်းစဉ်ခွဲ အများဆုံးအရေအတွက်။ `0` ဆိုလျှင် ပရိုဆက်ဆာအားလုံးကို သုံးသည်။ Env `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | ရရှိနိုင်လျှင် ဟာ့ဒ်ဝဲဖြင့် အရှိန်မြှင့်ခြင်း။ အရှိန်မမြှင့်လည်း ရလဒ်တူသည်။ |
| `accel.max_gpus` | မရှိ | နုဒ်က သုံးမည့် GPU အများဆုံးအရေအတွက်။ `0` ဆိုလျှင် တစ်ခုမျှ မသုံးပါ။ |
| `norito.max_archive_len` | 1 GiB | နုဒ်က ဖတ်မည့် အကြီးဆုံး Norito ဖိုင်စု။ Env `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | SM အယ်လ်ဂိုရစ်သမ်များအတွက် ပရိုဆက်ဆာညွှန်ကြားချက်များ `auto`၊ `force-enable` သို့မဟုတ် `force-disable`။ Env `CRYPTO_SM_INTRINSICS` |

အကောင့်များ လက်မှတ်ထိုးရာတွင် သုံးနိုင်သည့် အယ်လ်ဂိုရစ်သမ်များကို မူလဘလောက်မှ ရယူသည်။ `[crypto]` မှ မယူပါ။

## ကွန်ရက်အချိန် {#nts}

`[nts]` က peer များ၏ နာရီအချိန်များကို နှိုင်းယှဉ်သည်။ အများသဘောတူညီမှုရယူခြင်းနှင့် ဘလောက်အချိန်မှတ်များကို မပြောင်းလဲပါ။

| ဆက်တင် | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | နာရီအချိန် နမူနာယူသည့် အချိန်အပိုင်းအခြား |
| `nts.max_offset_ms` | `1_000` | နုဒ်က ပြဿနာရှိကြောင်း စတင်တင်ပြမည့် နာရီအချိန် ကွာဟချက်။ Env `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` က ပြဿနာကို လုပ်ဆောင်မှုမှတ်တမ်းတွင် ရေးသည်။ `reject` က ကွန်ရက်အချိန်အပေါ် မူတည်သည့် ထရန်ဇက်ရှင်များကိုပါ ငြင်းပယ်သည်။ Env `NTS_ENFORCEMENT_MODE` |

## ဝန်ဆောင်မှုဆိုင်ရာ အပိုင်းများ {#services}

အပိုင်းတစ်ခုစီသည် ရွေးချယ်သုံးနိုင်သော ဝန်ဆောင်မှုတစ်ခုကို ပြင်ဆင်သတ်မှတ်ပေးသည်။ ဝန်ဆောင်မှုအတွက် လိုအပ်သော ဆက်တင်များကို သက်ဆိုင်ရာလင့်ခ်တွင် ကြည့်ပါ။

| အပိုင်း | မူလသတ်မှတ်ချက် | ရည်ရွယ်ချက် | အသေးစိတ်အချက်အလက် |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | ပိတ် | ဖိုင်သိုလှောင်မှု၊ အမြဲသိမ်းရန် မှတ်သားမှုနှင့် ဂိတ်ဝေး | [SoraFS](/my/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | အဖွင့်အပိတ် ဆက်တင်မရှိ၊ လယ်ဂျာအတိုင်း လိုက်နာသည် | လက်ခံလည်ပတ်ပေးထားသည့် အက်ပ်များနှင့် Inrou စက်အတုများ | [Soracloud](/my/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | ဖွင့် | Norito ဒေတာဆက်တိုက်ပို့လွှတ်မှုအတွက် ကီးများနှင့် ချိတ်ဆက်မှုတစ်ကြိမ်စီအတွက် ဖိုင်များ | [Norito Streaming](/my/reference/norito.md#norito-streaming) |
| `[gov]` | မူလဘလောက်က ပုံသေသတ်မှတ်သည် | မဲပေးရာတွင် သုံးသည့် ပိုင်ဆိုင်မှုများ၊ အာမခံငွေများ၊ ကော်မတီဝင်အရေအတွက်နှင့် မဲပေးကာလများ | [အုပ်ချုပ်မှု](/my/blockchain/governance.md) |
| `[oracle]` | မူလဘလောက်က ပုံသေသတ်မှတ်သည် | ပြင်ပဒေတာ ပံ့ပိုးသည့်စနစ်၏ ဆုကြေးများ၊ ပြစ်ဒဏ်များနှင့် ခွင့်ပြုအတည်ပြုချက် အရေအတွက် | [ပြင်ဆင်သတ်မှတ်ချက် မူရင်းကုဒ်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | `confidential.enabled` ဖြင့် သတ်မှတ်သည် | လျှို့ဝှက်ပိုင်ဆိုင်မှုများနှင့် သက်သေစစ်ဆေးမှုများ | [အမည်မဖော်သော ထရန်ဇက်ရှင်များ](/my/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | ဆက်သွယ်ရာလိပ်စာများ မရှိလျှင် ပိတ် | ပြင်ပ အန္တရာယ်အကဲဖြတ်ရေး ဝန်ဆောင်မှုများ | [လိမ်လည်မှု စောင့်ကြည့်ခြင်း](/my/guide/security/fraud-monitoring.md) |
| `[sccp]` | ဖွင့် | ချိန်းအချင်းချင်း ဆက်သွယ်သည့် ကလိုင်းယင့်များကို ထိန်းသိမ်းပေးသည့်စနစ် | [ပြင်ဆင်သတ်မှတ်ချက် မူရင်းကုဒ်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` ကို ပိတ်ထားသည် | တွက်ချက်ရန် ခေါ်သုံးမှုများနှင့် အကြောင်းအရာဆိုင်ရာ လမ်းကြောင်းများ | [ပြင်ဆင်သတ်မှတ်ချက် မူရင်းကုဒ်](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
