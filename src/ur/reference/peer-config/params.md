---
translation_locale: ur
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# کنفیگریشن پیرامیٹرز {#configuration-parameters}

یہ صفحہ `iroha3d` نوڈ کی سیٹنگز کی فہرست دیتا ہے۔ زیادہ تر نوڈز صرف اپنے ایڈریس اور کلیدیں سیٹ کرتے ہیں، کیونکہ باقی ہر سیٹنگ کی ایک ڈیفالٹ قدر ہوتی ہے۔ فائلیں لکھنے اور ملانے کا طریقہ جاننے کے لیے پہلے [Iroha کو کنفیگر کریں](./index.md) پڑھیں۔

- `torii.address` جیسے نام کا مطلب `[torii]` ٹیبل کی کلید `address` ہے۔
- **Env** کسی ماحولیاتی متغیر کا نام بتاتا ہے۔ `--config` کے ساتھ شروع کیا گیا نوڈ اسے نظر انداز کرتا ہے۔
- نوڈ ایسی فائل کو رد کر دیتا ہے جس میں کوئی نامعلوم کلید ہو۔
- یہ سیٹنگز ایک نوڈ تک مقامی ہیں۔ جو قواعد تمام ویلیڈیٹرز میں مشترک ہونے چاہییں، جیسے بلاکس کا وقفہ، وہ [جینیسس بلاک](/ur/reference/genesis.md) سے آتے ہیں۔

کچھ سروسز کے سیکشنز میں اس صفحے پر دکھائی گئی کلیدوں سے کہیں زیادہ کلیدیں ہوتی ہیں۔ [کنفیگریشن کا سورس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) ان سب کی تعریف کرتا ہے۔

[[toc]]

## بنیادی سطح {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

چین کا نام۔ ایک نیٹ ورک کے تمام نوڈز ایک ہی قدر استعمال کرتے ہیں، اور اس کا دستخط شدہ جینیسس بلاک سے مطابقت رکھنا لازمی ہے۔

`chain` کے لیے آپریٹر کا منتخب کردہ `ChainId` مقرر کریں۔ ASCII کے 1 سے 128 حروف استعمال کریں، جن میں بڑے اور چھوٹے حروف الگ سمجھے جاتے ہیں۔ آغاز اور اختتام کسی حرف یا ہندسے سے کریں۔ درمیان میں `.`، `_`، `:`، `-` بھی استعمال کر سکتے ہیں۔

ٹرانزیکشنز میں یہ قدر نہیں ہوتی۔ ان میں [نیٹ ورک آئی ڈی](#param-genesis-expected-hash) ہوتی ہے، جو جینیسس بلاک کا ہیش ہے، اس لیے ایک نیٹ ورک کے لیے دستخط کی گئی ٹرانزیکشن دوسرے پر درست نہیں ہوتی۔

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

پیئر کی عوامی کلید۔ یہ ML-DSA-65 یا BLS-normal کلید ہونی چاہیے، اور ایک نیٹ ورک کے تمام ویلیڈیٹرز ایک ہی الگورتھم استعمال کرتے ہیں۔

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

پیئر کی نجی کلید۔ اس کا `public_key` سے مطابقت رکھنا لازمی ہے۔

`private_key` اور [`private_key_file`](#param-private-key-file) میں سے ٹھیک ایک سیٹ کریں۔ کلید کی فائل خفیہ قدر کو کنفیگریشن سے باہر رکھتی ہے۔

<param-table env="PRIVATE_KEY">
<template #type>

اسٹرنگ، نجی کلید کا multihash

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

وہ فائل جس میں پیئر کی نجی کلید ہوتی ہے اور کچھ نہیں۔ اسے صرف نوڈ پروسیس کا مالک پڑھ سکتا ہو۔

جب [`data_dir`](#param-data-dir) سیٹ ہو اور کوئی کلید کنفیگر نہ ہو تو نوڈ `<data_dir>/secrets/validator.key` استعمال کرتا ہے۔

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

نوڈ کی ڈائریکٹری۔ حالت کے جو پاتھ فائل میں سیٹ نہ ہوں وہ `<data_dir>/state/` کے تحت رکھے جاتے ہیں، اور کلیدوں کی فائلیں `<data_dir>/secrets/` کے تحت۔ نسبتی پاتھ اس فائل کی ڈائریکٹری سے شروع ہوتا ہے جو اسے سیٹ کرتی ہے۔

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

وہ عدد جو [اکاؤنٹ ایڈریسز](/ur/reference/i105.md) کا پریفکس منتخب کرتا ہے۔ Minamoto کے لیے `753`، Taira کے لیے `369`، یا اپنے نیٹ ورک کے لیے کوئی اور قدر استعمال کریں۔ ایک نیٹ ورک کے تمام نوڈز اور کلائنٹس کو ایک ہی قدر استعمال کرنی چاہیے۔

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

پہلے سے متعین قابلِ اعتماد پیئرز کی فہرست۔

ان سب کو اتفاقِ رائے کا وہی الگورتھم استعمال کرنا ہوگا جو یہ نوڈ کرتا ہے: ML-DSA-65 یا BLS-normal۔ ہر ویلیڈیٹر کے لیے [`trusted_peers_pop`](#param-trusted-peers-pop) کا متعلقہ اندراج بھی فراہم کریں۔

<param-table env="TRUSTED_PEERS">
<template #type>

پیئر اسٹرنگز کی ارے۔ جب P2P ایڈریس معلوم ہو تو `PUBLIC_KEY@ADDRESS` استعمال کریں؛ صرف `PUBLIC_KEY` بھی قبول ہوتی ہے اور اس صورت میں پیئر کا ایڈریس گوسپ سے معلوم کیا جاتا ہے۔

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

قابلِ اعتماد ویلیڈیٹر پیئرز کے لیے کلید کی ملکیت کے ثبوت کے اندراجات۔ یہ ثبوت ظاہر کرتا ہے کہ ویلیڈیٹر کے پاس اس کی عوامی کلید کی نجی کلید موجود ہے۔ جس قابلِ اعتماد پیئر کا اندراج نہ ہو وہ آبزرور ہے: وہ چین کی پیروی کرتا ہے مگر ووٹ نہیں دیتا۔

<param-table env="TRUSTED_PEERS_POP">
<template #type>

`public_key` اور `pop_hex` فیلڈز والے آبجیکٹس کی ارے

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

### بنیادی سطح کی دوسری سیٹنگز {#root-other}

| سیٹنگ | ڈیفالٹ | مقصد |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | نوڈ کی کلید سے ماخوذ | Ed25519 کلید جو SoraNet ٹرانسپورٹ ہینڈ شیک میں نوڈ کی شناخت کراتی ہے |
| `soranet_transport_private_key`، `soranet_transport_private_key_file` | نوڈ کی کلید سے ماخوذ | اس کلید کا نجی حصہ؛ زیادہ سے زیادہ ایک سیٹ کریں |
| `telemetry_profile` | `operator` | [ٹیلی میٹری](#telemetry) دیکھیں |
| `lifecycle.exit_on_stdin_close` | `false` | معیاری ان پٹ بند ہونے پر نوڈ روک دیتا ہے۔ صرف ایسے پروگرام کے لیے جو نوڈ کی نگرانی کرتا ہو |

## جینیسس {#genesis}

پہلے آغاز اور دوبارہ آغاز کے لیے جینیسس کے ٹرسٹ روٹ کا عین ایک ماخذ لازم ہے: `genesis.expected_hash` یا `genesis.expected_hash_file`۔ تیار کردہ پیئر ترتیبات مؤخر الذکر استعمال کرتی ہیں، جو دستخط شدہ بلاک کے ساتھ موجود `genesis.expected_hash` کی طرف اشارہ کرتا ہے۔ تیار کردہ پروفائل نقل کرتے وقت یہ وابستگی برقرار رکھیں۔

### `genesis.file` {#param-genesis-file}

`kagami genesis sign` سے بنے دستخط شدہ جینیسس بلاک کے پے لوڈ کی فائل کا پاتھ۔ تیار کردہ پروفائلز عموماً اسے Norito کی `.nrt` فائل کے طور پر لکھتے ہیں۔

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

جینیسس کے کلیدی جوڑے کی عوامی کلید۔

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

وہ فائل جس میں نیٹ ورک آئی ڈی، یعنی دستخط شدہ جینیسس بلاک کا ہیش، ہوتی ہے۔ Kagami جینیسس پر دستخط کرتے وقت اسے لکھتا ہے۔ اگر نوڈ کے جینیسس بلاک یا اس کی محفوظ چین کا ہیش مختلف ہو تو نوڈ شروع ہونے سے انکار کر دیتا ہے۔

نوڈ کو ہر آغاز پر یہ سیٹنگ یا [`genesis.expected_hash`](#param-genesis-expected-hash) درکار ہوتی ہے۔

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

خود نیٹ ورک آئی ڈی، ایسی فائل کے لیے جسے کسی دوسری فائل کا حوالہ نہیں دینا چاہیے۔ Kagami کی لکھی ہوئی پوری قدر اس کے `hash:` پریفکس اور چیک سم سمیت کاپی کریں۔

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

غیر دستخط شدہ جینیسس مینی فیسٹ کا اختیاری پاتھ۔ نوڈ آغاز پر اس کا موازنہ دستخط شدہ جینیسس بلاک سے کرتا ہے۔

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## نیٹ ورک {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

اتفاقِ رائے (sumeragi) اور بلاک کی ہم وقت سازی (block_sync) کے لیے p2p رابطے کا ایڈریس۔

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

پیئر ٹو پیئر ایڈریس (بیرونی، جیسا دوسرے پیئرز کو نظر آتا ہے)۔

اسے منسلک پیئرز کو گوسپ کیا جاتا ہے تاکہ وہ اسے دوسرے پیئرز تک گوسپ کر سکیں۔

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

پیئرز کی وہ زیادہ سے زیادہ تعداد جنہیں بلاک کی ہم وقت سازی کا ایک پیغام ملتا ہے۔

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

بلاک کی ہم وقت سازی کے پیغامات کے درمیان وقفہ۔ کم ترین وقفہ 100 ملی سیکنڈ ہے، اور `network.block_gossip_max_period_ms` زیادہ سے زیادہ وقفہ مقرر کرتا ہے (ڈیفالٹ 30 سیکنڈ)۔

زیادہ بار گوسپ کرنے سے ہم وقت سازی کا وقت کم ہوتا ہے، لیکن اس سے نیٹ ورک پر زیادہ بوجھ پڑ سکتا ہے۔

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

گوسپ بیچ کے ایک پیغام میں ٹرانزیکشنز کی زیادہ سے زیادہ تعداد، 512 تک۔

چھوٹا سائز ہم وقت سازی کا وقت بڑھا دیتا ہے، لیکن پیکٹس کا ضیاع زیادہ ہو تو مفید ہے۔

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

زیرِ التوا ٹرانزیکشنز پیئرز کو دوبارہ بھیجنے کا وقفہ۔ نئی ٹرانزیکشن فوراً آگے بھیجی جاتی ہے اور اس وقفے کا انتظار نہیں کرتی۔

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

وہ دورانیہ جس کے بعد پیئر کے غیر فعال رہنے پر اس کے ساتھ کنکشن ختم کر دیا جاتا ہے۔

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### کنکشن کی حدود اور رسائی {#network-limits}

| سیٹنگ | ڈیفالٹ | مقصد |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | کوئی حد نہیں | ایک وقت میں پیئرز کے آنے والے کنکشنز |
| `network.max_total_connections` | بلٹ اِن حد | ایک وقت میں پیئرز کے تمام کنکشنز |
| `network.preauth_timeout_ms` | `30_000` | نئے کنکشن کے پاس اپنی شناخت ثابت کرنے کا وقت |
| `network.preauth_max_connections_per_ip` | `8` | ایک IP ایڈریس کے وہ کنکشنز جنہوں نے اپنی شناخت ثابت نہیں کی |
| `network.dial_timeout_ms` | `5_000` | باہر جانے والے کنکشن کی ایک کوشش کی مدت |
| `network.allowlist_only` | `false` | صرف وہ پیئرز قبول کرتا ہے جن کی کلید `network.allow_keys` میں ہو |
| `network.allow_keys`، `network.deny_keys` | خالی | پیئرز کی وہ عوامی کلیدیں جنہیں قبول یا رد کرنا ہے |
| `network.allow_cidrs`، `network.deny_cidrs` | خالی | IP ایڈریسز کی وہ رینجز جنہیں قبول یا رد کرنا ہے |
| `network.max_frame_bytes` | تقریباً 32 MiB | سب سے بڑا انکرپٹ شدہ پیغام۔ Env: `P2P_MAX_FRAME_BYTES` |

### ٹرانسپورٹ اور ریلے {#network-transport}

| سیٹنگ | ڈیفالٹ | مقصد |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | `false` ہی رکھیں۔ پیئرز TCP پر TLS کے ذریعے جڑتے ہیں، اور `true` ہونے پر نوڈ شروع ہونے سے انکار کر دیتا ہے۔ Env: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | چھوٹے TCP پیکٹ بغیر تاخیر کے بھیجتا ہے۔ Env: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | کوئی نہیں | پیئرز کے باہر جانے والے کنکشنز کے لیے پراکسی |
| `network.relay_mode` | `disabled` | ان پیئرز کے لیے فارورڈنگ جو ایک دوسرے سے نہیں جڑ سکتے: `disabled`، `hub`، `spoke` یا `assist` |
| `network.relay_hub_addresses` | خالی | وہ ریلے ہبز جن سے `spoke` یا `assist` نوڈ جڑتا ہے |
| `network.soranet_vpn.enabled` | `false` | SoraNet VPN سروس۔ [SoraNet](/ur/blockchain/sora-nexus-services.md#soranet) دیکھیں |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

وہ ایڈریس جس پر Torii سرور کو سننا چاہیے اور جس پر کلائنٹ یا کلائنٹس اپنی درخواستیں بھیجتے ہیں۔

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

خام درخواست کی باڈی میں بائٹس کی وہ زیادہ سے زیادہ تعداد جو [Torii اینڈ پوائنٹس](/ur/reference/torii-endpoints.md) قبول کرتے ہیں۔

یہ حد DOS حملوں کو روکنے کے لیے استعمال ہوتی ہے۔

<param-table>
<template #type>

عدد (بائٹس کا)

</template>
<template #default-value>

`64_000_000` (64 ملین بائٹس)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

وہ وقت جس تک رسائی نہ ہونے کی صورت میں کوئری اسٹور میں رہ سکتی ہے۔

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

لائیو کوئریز کی تعداد کی بالائی حد۔

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

ایک صارف کے لیے لائیو کوئریز کی تعداد کی بالائی حد۔

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### درخواستوں کی حدود {#torii-limits}

جن شرحی حدود کے آگے “بہت زیادہ” لکھا ہے، وہ عام استعمال کو سست نہیں کرتیں۔ عوامی نوڈ کے لیے کم قدریں مقرر کریں۔

| سیٹنگ | ڈیفالٹ | مقصد |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | ایک وقت میں TCP کنکشنز |
| `torii.transport.http.max_connections_per_ip` | `64` | ایک IP ایڈریس سے TCP کنکشنز |
| `torii.transport.http.max_streams_per_client` | `32` | ایک کلائنٹ کے لیے ایونٹ اسٹریمز اور WebSocket سیشنز |
| `torii.transport.trusted_proxy_cidrs` | خالی | وہ ریورس پراکسیز جن کا `X-Forwarded-For` ہیڈر کلائنٹ کا ایڈریس بتاتا ہے |
| `torii.preauth_rate_per_ip_per_sec` | بہت زیادہ | ایک IP ایڈریس سے فی سیکنڈ درخواستیں |
| `torii.query_rate_per_authority_per_sec` | بہت زیادہ | ایک اکاؤنٹ سے فی سیکنڈ کوئریز |
| `torii.tx_rate_per_authority_per_sec` | بہت زیادہ | ایک اکاؤنٹ سے فی سیکنڈ ٹرانزیکشنز |
| `torii.query_max_inflight` | `256` | ایک وقت میں چلنے والی کوئریز |
| `torii.query_heavy_max_inflight` | `64` | ایک وقت میں چلنے والی بھاری کوئریز |
| `torii.app_api_default_list_limit` | `100` | فہرست والے جواب کی سطریں جب کلائنٹ کوئی حد مقرر نہ کرے |
| `torii.app_api_max_list_limit` | `500` | زیادہ سے زیادہ سطریں جو کلائنٹ مانگ سکتا ہے |
| `torii.events_buffer_capacity` | `10_000` | سست اسٹریم کلائنٹس کے لیے رکھے جانے والے ایونٹس |
| `torii.ws_message_timeout_ms` | `10_000` | ایک WebSocket پیغام کی مدت |

### توثیقِ شناخت {#torii-auth}

درخواست کے ہیڈرز کے لیے [توثیقِ شناخت ایک نظر میں](/ur/reference/torii-endpoints.md#authentication-at-a-glance) دیکھیں۔

| سیٹنگ | ڈیفالٹ | مقصد |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | آپریٹر کی دستخط شدہ درخواستیں قبول کرتا ہے |
| `torii.operator_signatures.allow_node_key` | `true` | نوڈ کی کلید سے دستخط کی گئی درخواستیں قبول کرتا ہے |
| `torii.operator_signatures.allowed_public_keys` | خالی | آپریٹرز کی دوسری عوامی کلیدیں |
| `torii.operator_auth.enabled` | `false` | آپریٹر سیشن بھی لازم کرتا ہے، جو passkey (WebAuthn) سے شروع ہوتا ہے۔ سیشن درخواست کے دستخط کی جگہ نہیں لیتا |
| `torii.operator_auth.tokens` | خالی | وہ ٹوکن جو پہلی passkey رجسٹر کر سکتے ہیں |
| `torii.operator_auth.webauthn.rp_id`، `torii.operator_auth.webauthn.origins` | کوئی نہیں | passkeys کے لیے ڈومین اور ویب ایڈریسز |
| `torii.app_auth_max_clock_skew_secs` | `60` | اکاؤنٹ کی دستخط شدہ درخواستوں کے لیے گھڑیوں کا قابلِ قبول فرق |
| `torii.app_auth_nonce_ttl_secs` | `300` | نوڈ درخواست کا نانس کتنی دیر یاد رکھتا ہے۔ یہ گھڑیوں کے فرق کے دو گنا سے زیادہ ہونا چاہیے |
| `torii.require_api_token` | `false` | ایپلیکیشن روٹس کے لیے API ٹوکن لازم کرتا ہے |
| `torii.api_tokens` | کوئی نہیں | قابلِ قبول API ٹوکن |

### سروسز {#torii-services}

| سیٹنگ | ڈیفالٹ | مقصد |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | وہ فائلیں جو Torii رکھتا ہے، جیسے منسلکات اور webhook کی قطاریں |
| `torii.transport.https.address` | کوئی نہیں | اضافی HTTPS لسنر۔ اسی ٹیبل میں `certificate_chain` اور `private_key` بھی سیٹ کریں |
| `torii.cors.enabled`، `torii.cors.allowed_origins` | `false`، خالی | دوسرے ڈومینز کے وہ ویب صفحات جو Torii کو کال کر سکتے ہیں |
| `torii.mcp.enabled` | `true` | AI ایجنٹس کے لیے `/v1/mcp` روٹ |
| `torii.mcp.profile` | `read_only` | وہ ٹولز جو ایجنٹس استعمال کر سکتے ہیں: `read_only`، `writer` یا `operator` |
| `torii.connect.enabled` | `true` | IrohaConnect والیٹ سیشنز۔ Env: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Webhook روٹس۔ Env: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | موبائل پش اطلاعات |
| `torii.iso_bridge.enabled` | `false` | ISO 20022 ادائیگی کے پیغامات۔ Env: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | منسلکات کے ثبوتوں کی پس منظر میں جانچ۔ Env: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | وہ کلائنٹس جو Norito باڈیز استعمال کر سکتے ہیں۔ [Norito](/ur/reference/norito.md) دیکھیں |
| `torii.account_onboarding` | کوئی نہیں | وہ ٹیبل جو نوڈ کو اکاؤنٹس بنانے کا خرچ ادا کرنے دیتی ہے |
| `torii.faucet` | کوئی نہیں | وہ ٹیبل جو نئے اکاؤنٹس کو آزمائشی اثاثے بھیجتی ہے |

## لاگر {#logger}

### `logger.level` {#param-logger-level}

لاگنگ کی _عمومی_ تفصیل کی سطح (باریک کنفیگریشن کے لیے [`logger.filter`](#param-logger-filter) دیکھیں)۔

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

اسٹرنگ، ممکنہ قدریں:

- `TRACE`: تمام ایونٹس، بشمول نچلی سطح کی کارروائیاں۔
- `DEBUG`: ڈیبگ کی سطح کے پیغامات، تشخیص کے لیے مفید۔
- `INFO`: عمومی معلوماتی پیغامات۔
- `WARN`: انتباہات جو ممکنہ مسائل ظاہر کرتے ہیں۔
- `ERROR`: خرابیاں جو معمول کے کام میں خلل ڈالتی ہیں لیکن کام جاری رہنے دیتی ہیں۔

وہ لیول چنیں جو آپ کے استعمال کے لیے سب سے موزوں ہو۔ مختلف لاگ لیولز استعمال کرنے کی مزید تفصیل کے لیے [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) دیکھیں۔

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

[`logger.level`](#param-logger-level) کے علاوہ لاگ کے باریک فلٹرز۔ لاگنگ کی تفصیل کی سطح ہر _ٹارگٹ_ کے لیے الگ مقرر کی جا سکتی ہے۔

<param-table type=string env=LOG_FILTER>
<template #type>

اسٹرنگ، جو کوما سے الگ کی گئی ایک یا زیادہ ہدایات پر مشتمل ہوتی ہے۔ ہر ہدایت میں تفصیل کی ایک متعلقہ زیادہ سے زیادہ _سطح_ ہو سکتی ہے جو مطابقت رکھنے والے اسپینز اور ایونٹس کو فعال (یعنی _منتخب_) کرتی ہے۔ Iroha کم محدود سطحوں (جیسے `trace` یا `info`) کو زیادہ محدود سطحوں (جیسے `error` یا `warn`) سے زیادہ تفصیلی سمجھتا ہے۔

مجموعی طور پر ہدایات کا نحو کئی حصوں پر مشتمل ہے:

```
target[span{field=value}]=level
```

مزید تفصیل کے لیے [`tracing-subscriber` کی دستاویزات](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html) دیکھیں۔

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

::: info [`logger.level`](#param-logger-level) کے ساتھ استعمال

`logger.filter`، [`logger.level`](#param-logger-level) کے _ساتھ مل کر_ کام کرتا ہے اور دونوں میں سے کوئی دوسرے کو اووررائیڈ نہیں کرتا۔

مثال کے طور پر، اگر `logger.level` کی قدر `INFO` اور `logger.filter` کی قدر `iroha_core=debug` ہو تو حاصل ہونے والا فلٹر سیٹ `info,iroha_core=debug` ہوگا (یعنی تمام ماڈیولز کے لیے `info`، اور `iroha_core` کے لیے `debug`)۔

:::

### `logger.format` {#param-logger-format}

لاگز کا فارمیٹ۔

<param-table default-value=full env=LOG_FORMAT>
<template #type>

اسٹرنگ، ممکنہ قدریں:

- `full`: ڈیفالٹ فارمیٹر۔ یہ ہر ایونٹ کے لیے پڑھنے میں آسان، ایک سطر کے لاگز لکھتا ہے، جن میں ایونٹ کی فارمیٹ شدہ شکل سے پہلے موجودہ اسپین کا سیاق دکھایا جاتا ہے۔
- `compact`: ڈیفالٹ فارمیٹر کی ایک قسم، جو سطروں کی کم لمبائی کے لیے بہتر بنائی گئی ہے۔ موجودہ اسپین کے سیاق کے فیلڈز فارمیٹ شدہ ایونٹ کے فیلڈز کے بعد جوڑے جاتے ہیں، اور اسپینز کے نام نہیں دکھائے جاتے؛ تفصیل کی سطح ایک حرف میں مختصر کی جاتی ہے۔
- `pretty`: حد سے زیادہ خوش نما، کئی سطروں کے لاگز لکھتا ہے، جو انسانوں کے پڑھنے کے لیے بہتر بنائے گئے ہیں۔ یہ بنیادی طور پر مقامی ڈیولپمنٹ اور ڈیبگنگ، یا ایسی کمانڈ لائن ایپلیکیشنز کے لیے ہے جہاں لاگز کے خودکار تجزیے اور مختصر اسٹوریج کے مقابلے میں پڑھنے کی آسانی اور ظاہری خوبصورتی زیادہ اہم ہو۔
- `json`: نئی سطروں سے الگ کیے گئے JSON لاگز لکھتا ہے۔ یہ ایسے نظاموں کے ساتھ پروڈکشن میں استعمال کے لیے ہے جہاں تجزیے اور دیکھنے کے ٹولز ساختہ لاگز کو JSON کی شکل میں استعمال کرتے ہیں۔ JSON آؤٹ پٹ انسانوں کے پڑھنے کے لیے بہتر نہیں بنایا گیا۔

مزید تفصیل اور آؤٹ پٹ کے نمونوں کے لیے [`tracing-subscriber` کی دستاویزات](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html) دیکھیں۔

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

ٹرمینل آؤٹ پٹ میں ANSI رنگ استعمال کرتا ہے۔ `iroha3d` ہمیشہ اس قدر کو اپنے [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) آپشن سے بدل دیتا ہے، اس لیے اس کے بجائے وہ آپشن سیٹ کریں۔

## Kura {#kura}

_Kura_ مستقل اسٹوریج کا وہ انجن ہے جو Iroha استعمال کرتا ہے (جاپانی میں _گودام_)۔

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

زیادہ سے زیادہ آخری N بلاکس میموری میں رکھے جائیں گے۔

پرانے بلاکس میموری سے نکال دیے جائیں گے اور ضرورت پڑنے پر ڈسک سے لوڈ کیے جائیں گے۔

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

Kura کے آغاز کا موڈ۔ `strict` عام اور ڈیفالٹ موڈ ہے: یہ نوڈ کے فعال ہونے سے پہلے کینونیکل تاریخ، بحالی کے آرٹیفیکٹس، معاون انڈیکسز اور اسٹوریج کے حساب کی توثیق کرتا ہے۔

`fast` محدود سروس کا ایک ہنگامی موڈ ہے جو آپریشنل نگرانی بحال کرنے کے لیے ہے، جب آغاز کے مکمل آڈٹ سے سروس بند ہونے کا خطرہ ہو۔ اس کے لیے ایسی اسٹوریج درکار ہے جسے پہلے `strict` نے تیار کیا ہو، اور موجودہ اسنیپ شاٹ جنریشن جس میں ٹھیک پانچ آرٹیفیکٹس ہوں: `snapshot.data`، `snapshot.sha256`، `snapshot.sig`، `snapshot.fast.norito` اور `snapshot.merkle.json`۔ ڈومین سے الگ کیا گیا آپریٹر کا دستخط پے لوڈ کے اعلان کردہ ڈائجسٹ اور محدود مینی فیسٹ کو باہم باندھتا ہے؛ مینی فیسٹ پے لوڈ کی لمبائی، چین/نیٹ ورک کی شناخت، آخری اونچائی/ہیش، SCCP پالیسی کا ہیش، اور بوٹ اسٹریپ سلسلے کی موجودگی کو باندھتا ہے۔ Fast بوٹ اسٹریپ سلسلے کو رد کرتا ہے اور پائیدار Kura سے عین وہی مارکر/تعداد/آخری بلاک کی حد لازم کرتا ہے۔ پہلی ریلیز کے نوڈز ٹھیک یہی پانچ آرٹیفیکٹس قبول کرتے ہیں اور آرٹیفیکٹس کی کوئی اور تعداد یا فائل ناموں کا کوئی اور مجموعہ رد کر دیتے ہیں۔

Fast ان پانچ ناموں کی فہرست بناتا اور پیلوڈ و مرکل فائلوں کو میٹاڈیٹا سے باندھتا ہے، لیکن ان کا مواد نہ پڑھتا، ہیش کرتا، پارس کرتا اور نہ ڈیکوڈ کرتا ہے۔ یہ دستخط شدہ مانیفیسٹ سے World اور SORA Nexus کی کم سے کم حالت بناتا ہے، Kura ہیش کے عین سابقے کو صرف پڑھنے کے لیے میپ کرتا ہے، اور اسنیپ شاٹ World، بلاک ہیش ارے، لین دین کی تاریخ، اخذ کردہ اشاریے اور پائیدار بازیابی جرنلز نہیں کھولتا۔ مرکل، کینونیکل اور معنوی اسنیپ شاٹ آڈٹس، تاریخی بلاک/حتمیت/SCCP کی مطابقت، Sumeragi کی فعال اونچائی کی بازیابی، انضمام اور کوئری جرنلز، لین مانیفیسٹ/تعمیل کے ماخذ، Kura پر مبنی SoraFS آرکائیوز، ذخیرے کا تکراری حساب اور اختیاری خدماتی مطابقت کے کام مؤخر رہتے ہیں۔ مقامی لین دین کا داخلہ، تجاویز، ووٹنگ، کینونیکل تحریر اور معاون پیداکار غیر فعال رہتے ہیں۔ Kura خود رائٹر کا آغاز اور پائیدار تبدیلیاں مسترد کرتا ہے؛ پائپ لائن اور FASTPQ کی محفوظ کرنے والی قطاریں کام کو رکھنے یا انکوڈ کرنے کے بجائے فوراً مسترد کرتی ہیں۔ Kura کے پڑھنے والے APIs مرمت اور پائیداری کی ہم وقت سازی بھی غیر فعال کرتے ہیں: عارضی ضمنی ریکارڈ مستقل نہیں بنتے، غائب لین آرٹفیکٹس شائع نہیں ہوتے اور پیش رفت کی رکاوٹوں پر fsync نہیں ہوتا۔ Sumeragi اور لین دین کا گوسپ شروع نہیں کیے جاتے۔ Torii صرف صحت، زندہ ہونے، تیاری، پیئر اور ترتیب کی کارروائیاں فراہم کرتا ہے؛ API ورژن، حیثیت، میٹرکس اور حالت/تاریخ کے تمام عام راستے غیر دستیاب رہتے ہیں۔ Strict میں دوبارہ آغاز تک تیاری غیر دستیاب رہتی ہے۔

`fast` صرف کسی واقعے کے دوران استعمال کریں۔ سروس مستحکم ہو جائے تو نوڈ روکیں، `strict` واپس لگائیں، اور ری اسٹارٹ کریں تاکہ پیئر کے دوبارہ بلاکس بنانے سے پہلے ہر مؤخر جانچ اور انڈیکس کی دوبارہ تعمیر چل جائے۔ Fast موڈ کو مؤخر کیے گئے مرج لاگ کی ضرورت نہیں، اور یہ کینونیکل اسٹوریج نہ بناتا ہے، نہ اس کی مرمت کرتا ہے، نہ اسے چھوٹا کرتا ہے اور نہ امپورٹ کرتا ہے؛ غیر شائع شدہ آخری حصے اور بحالی کے زیرِ التوا معاون مراحل پڑھے یا بدلے بغیر نظر انداز کیے جاتے ہیں، اور پھر Strict کی بحالی کے لیے چھوڑ دیے جاتے ہیں۔ امپورٹ کیا گیا صرف ہیش والا اسنیپ شاٹ سلسلہ دستیاب نہیں ہوتا۔ موجودہ اسنیپ شاٹ غائب یا غلط ہو تو آغاز فوراً ناکام ہو جاتا ہے؛ Fast کبھی متبادل کے طور پر خالی ورلڈ سے یا تاریخ کے ری پلے سے دوبارہ تعمیر نہیں کرتا۔

<param-table default-value=strict>
<template #type>

اسٹرنگ، ممکنہ قدریں:

- `strict`: مکمل توثیق اور معمول کے مطابق بلاک بنانا
- `fast`: محدود ہنگامی آغاز؛ Strict موڈ میں ری اسٹارٹ تک پیئر کوئی بلاک نہیں بناتا

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

اس ڈائریکٹری[^paths] کا پاتھ جس میں بلاکس محفوظ ہوتے ہیں۔

مزید دیکھیں: [`snapshot.store_dir`](#param-snapshot-store-dir)۔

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

### ڈسک کا استعمال اور پائیداری {#kura-durability}

| سیٹنگ | ڈیفالٹ | مقصد |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | بلاک اسٹوریج کے لیے زیادہ سے زیادہ ڈسک کی جگہ؛ `0` کا مطلب ہے کوئی حد نہیں۔ Env: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` ایک وقفے سے تحریریں ڈسک پر منتقل کرتا ہے؛ `always` ہر تحریر کے بعد منتقل کرتا ہے۔ Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | `batched` کے لیے وقفہ۔ Env: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

نئے بلاکس کنسول پر دکھانے کا فلیگ۔

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

بولین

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

## قطار {#queue}

### `queue.capacity` {#param-queue-capacity}

قطار میں انتظار کرنے والی ٹرانزیکشنز کی تعداد کی بالائی حد۔

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

ایک صارف کے لیے قطار میں انتظار کرنے والی ٹرانزیکشنز کی تعداد کی بالائی حد۔

رفتار محدود کرنے کے لیے یہ آپشن استعمال کریں۔

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

اگر ٹرانزیکشن اس وقت کے بعد بھی قطار میں ہو تو اسے نکال دیا جائے گا۔

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### قطار کی دوسری حدود {#queue-other}

| سیٹنگ | ڈیفالٹ | مقصد |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | قطار میں موجود ٹرانزیکشنز کے لیے تخمینی میموری |
| `queue.expired_cull_interval_ms` | `1_000` | میعاد ختم شدہ ٹرانزیکشنز کی جانچوں کے درمیان وقفہ |
| `queue.anonymous_ballots.pending_limit` | `1_024` | پارلیمنٹ کے وہ جانچے ہوئے گمنام بیلٹس جو کسی بلاک کے منتظر ہیں۔ یہ `queue.capacity` استعمال نہیں کرتے |

## Sumeragi {#sumeragi}

Sumeragi [اتفاقِ رائے](/ur/blockchain/consensus.md) کا انجن ہے۔ اتفاقِ رائے کا موڈ، بلاکس کا وقفہ، کمیٹی اور کورم جینیسس اور لیجر سے آتے ہیں۔ یہاں کی سیٹنگز صرف مقامی نوڈ کو کنٹرول کرتی ہیں۔

### `sumeragi.role` {#param-sumeragi-role}

نوڈ اتفاقِ رائے میں کیا کرتا ہے۔

<param-table default-value=validator>
<template #type>

اسٹرنگ، ممکنہ قدریں:

- `validator`: بلاکس بنانے اور ووٹنگ میں حصہ لیتا ہے
- `observer`: بلاکس وصول کرتا ہے اور ووٹ نہیں دیتا

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### کلیدوں کا تحفظ {#sumeragi-key-safety}

ویلیڈیٹر کو ایک ہی مرحلے کے لیے کبھی دو مختلف ووٹوں پر دستخط نہیں کرنے چاہییں۔ یہ فائلیں ری اسٹارٹ کے بعد ایسا ہونے سے روکتی ہیں۔ انہیں بیک اپ سے بحال نہ کریں۔

| سیٹنگ | ڈیفالٹ | مقصد |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | `kura.store_dir` کے برابر میں، `<name>-sumeragi-records` نام سے | اس بات کا ریکارڈ کہ اتفاقِ رائے کی ہر کلید نے کس چیز پر دستخط کیے۔ اس کا `kura.store_dir` سے باہر ہونا لازمی ہے |
| `sumeragi.installation_log` | `kura.store_dir` کے برابر میں، `<name>-sumeragi-installation.log` نام سے | اس نوڈ پر نصب کلیدوں کا ریکارڈ۔ اس کا `records_dir` سے باہر ہونا لازمی ہے |
| `sumeragi.retired_keys` | خالی | تبدیلی کے بعد اتفاقِ رائے کی پرانی کلیدیں۔ انہیں مستقل طور پر فہرست میں رکھیں |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | اتفاقِ رائے کی کلیدوں کے قابلِ قبول الگورتھمز |
| `sumeragi.keys.activation_lead_blocks` | `1` | نئی کلید شائع کرنے اور اسے استعمال کرنے کے درمیان بلاکس کی کم از کم تعداد |
| `sumeragi.keys.overlap_grace_blocks` | `8` | وہ بلاکس جن کے دوران پرانی اور نئی دونوں کلیدیں درست رہتی ہیں |

### اوقات کی حسبِ ضرورت قدریں {#sumeragi-timing}

نوڈ یہ قدریں کمیٹی کے سائز کے مطابق چنتا ہے۔ کوئی قدر صرف اس وقت سیٹ کریں جب آپ پیمائش سے کسی مسئلے کی تصدیق کر لیں۔ نوڈ آغاز پر پورے مجموعے کی جانچ کرتا ہے۔

| سیٹنگ | 9 ارکان تک | 10 یا زیادہ ارکان | مقصد |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | ویو کی ابتدائی مدت |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | ویو کی طویل ترین مدت |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | نوڈ کے اپنے ووٹ دوبارہ بھیجنے سے پہلے کا وقت |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | بے کار حالت میں اسٹیٹس پیغامات کے درمیان وقفہ |
| `sumeragi.build_timeout_ms` | `200` | `200` | لیڈر کے پاس بلاک بنانے کا وقت |
| `sumeragi.fetch_retry_ms` | `250` | `500` | غیر موجود بلاک باڈی کی دوبارہ درخواست سے پہلے کا وقت |
| `sumeragi.sync_batch` | `64` | `64` | ہم وقت سازی کی ایک درخواست میں اندراجات |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | ہم وقت سازی کی درخواست دہرانے سے پہلے کا وقت |
| `sumeragi.max_observers` | `64` | `64` | وہ آبزرورز جن پر نوڈ نظر رکھتا ہے |

## SORA Nexus {#nexus}

`[nexus]` نیٹ ورک کی لینز اور ڈیٹا اسپیسز بیان کرتا ہے۔ دستخط شدہ جینیسس اس سیکشن کا زیادہ تر حصہ مقرر کر دیتا ہے، اس لیے مختلف قدروں والے نوڈز شروع ہونے سے انکار کر دیتے ہیں۔ اسے صرف اس فائل کے ذریعے بدلیں جو تمام نوڈز میں مشترک ہے۔ [لینز اور ڈیٹا اسپیسز](/ur/blockchain/lanes-and-dataspaces.md) دیکھیں۔

| سیٹنگ | ڈیفالٹ | مقصد |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`، `nexus.lane_catalog` | `1`، خالی | نیٹ ورک کے آغاز پر لینز |
| `nexus.dataspace_catalog` | خالی | `universal` کے علاوہ ڈیٹا اسپیسز |
| `nexus.routing_policy` | بلٹ اِن | وہ قواعد جو ٹرانزیکشن کو کسی لین میں بھیجتے ہیں |
| `nexus.autoscale.enabled` | `false` | لوڈ بدلنے کے ساتھ لینز بڑھاتا اور گھٹاتا ہے |
| `nexus.registry.manifest_directory` | کوئی نہیں | لین مینی فیسٹ فائلوں کی ڈائریکٹری |
| `nexus.compliance.enabled` | `false` | لین کی ٹرانزیکشنز کو ایک پالیسی کے مطابق جانچتا ہے |
| `nexus.storage.local_budget_bytes` | کوئی نہیں | بلاکس، حالت کے اسنیپ شاٹس اور SoraFS ڈیٹا کے لیے ڈسک کی کل جگہ |

## SORA Nexus ایٹمی نجی تصفیہ {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` اس اسٹوریج اور ان درخواستوں کو محدود کرتا ہے جو ایک نوڈ [نجی تصفیے](/ur/get-started/atomic-private-settlement.md) کے لیے استعمال کرتا ہے۔ یہ سیٹنگز فیچر کو فعال نہیں کرتیں اور یہ نہیں بدلتیں کہ چین کیا قبول کرتی ہے۔ اس کا فیصلہ آن چین پالیسی کرتی ہے۔

| سیٹنگ | ڈیفالٹ | مقصد |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | اس نوڈ پر رکھے گئے تصفیے کے انکرپٹ شدہ ریکارڈز |
| `sidecar_max_total_bytes` | 3 GiB | ان ریکارڈز کا کل سائز |
| `sidecar_max_unbound_records_per_sponsor` | `32` | وہ ریکارڈز جو ایک اسپانسر ویلیڈیٹرز کی تصدیق سے پہلے رکھ سکتا ہے |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | ان ریکارڈز کا سائز جو ایک اسپانسر ویلیڈیٹرز کی تصدیق سے پہلے رکھ سکتا ہے |
| `max_inflight_requests` | `32` | ایک قسم کی وہ درخواستیں جو ایک وقت میں چلتی ہیں |
| `max_inflight_requests_per_account` | `8` | ایک اکاؤنٹ کی وہ درخواستیں جو ایک وقت میں چلتی ہیں |

## اسنیپ شاٹ {#snapshot}

یہ ماڈیول [ورلڈ اسٹیٹ ویو](/ur/blockchain/world#world-state-view-wsv) کے اسنیپ شاٹس پڑھنے اور لکھنے کا ذمہ دار ہے۔

اسنیپ شاٹس ورلڈ اسٹیٹ ویو کا سیریلائز شدہ چیک پوائنٹ محفوظ کرتے ہیں تاکہ پیئر Kura کے ہر بلاک کا ری پلے کیے بغیر ری اسٹارٹ ہو سکے۔ بلاکس کی پائیدار تاریخ اور ری پلے کا مستند ماخذ Kura ہی رہتا ہے؛ اسنیپ شاٹس صرف آغاز تیز کرنے کا ذریعہ ہیں۔ آغاز پر Iroha اسنیپ شاٹ کے میٹا ڈیٹا کو کنفیگر کی گئی چین اور محفوظ شدہ بلاکس کے مقابل جانچتا ہے، پھر طے کرتا ہے کہ اسنیپ شاٹ لوڈ کرے یا متبادل کے طور پر ری پلے کرے۔

::: tip اسنیپ شاٹس صاف کریں

اگر اسنیپ شاٹس کے نظام میں کچھ خراب ہو اور آپ اسنیپ شاٹس کے لحاظ سے بالکل نئے سرے سے شروع کرنا چاہیں تو آپ وہ ڈائریکٹری ہٹا سکتے ہیں جو [`snapshot.store_dir`](#param-snapshot-store-dir) میں دی گئی ہے۔

:::

### `snapshot.mode` {#param-snapshot-mode}

وہ موڈ جس میں اسنیپ شاٹ کا نظام کام کرتا ہے۔

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

اسٹرنگ، ممکنہ قدریں:

- `read_write`: Iroha [`snapshot.create_every_ms`](#param-snapshot-create-every-ms) میں دیے گئے وقفے سے اسنیپ شاٹس بناتا ہے۔ آغاز پر Iroha موجودہ اسنیپ شاٹ (اگر ہو) پڑھتا ہے اور تصدیق کرتا ہے کہ وہ بلاک اسٹوریج کے مطابق تازہ ترین ہے۔
- `readonly`: `read_write` جیسا، لیکن Iroha کوئی اسنیپ شاٹ نہیں بناتا۔
- `disabled`: Iroha آغاز پر نہ نئے اسنیپ شاٹس بناتا ہے اور نہ موجودہ اسنیپ شاٹ پڑھتا ہے۔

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

اسنیپ شاٹس بنانے کی تعدد۔

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

وہ ڈائریکٹری جہاں اسنیپ شاٹس محفوظ کیے جاتے ہیں۔ اگر آپ `kura.store_dir` بدلیں اور یہ سیٹنگ نہ دیں تو نوڈ اس کے اندر موجود `snapshot` ڈائریکٹری استعمال کرتا ہے۔

مزید دیکھیں: [`kura.store_dir`](#param-kura-store-dir)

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

### دستخط اور سائز {#snapshot-signing}

| سیٹنگ | ڈیفالٹ | مقصد |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | نوڈ کی کلید | وہ کلید جو نئے اسنیپ شاٹس پر دستخط کرتی ہے |
| `snapshot.verification_public_key` | نوڈ کی کلید | وہ کلید جو نوڈ کے لوڈ کرنے سے پہلے اسنیپ شاٹ کو جانچتی ہے |
| `snapshot.max_payload_bytes` | 1 GiB | سب سے بڑا اسنیپ شاٹ جسے نوڈ لوڈ کرتا ہے |

## ٹیلی میٹری {#telemetry}

`telemetry_profile` طے کرتا ہے کہ نوڈ کون سی پیمائشیں کرتا ہے اور کون سے روٹس انہیں فراہم کرتے ہیں۔ `[telemetry]` سیکشن الگ اور اختیاری ہے۔ یہ پیئر کی تشخیصی معلومات ایک بیرونی ٹیلی میٹری کلیکٹر کو بھیجتا ہے۔

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

اسٹرنگ، ممکنہ قدریں:

- `disabled`: کوئی ٹیلی میٹری نہیں
- `operator`: میٹرکس اور اسٹیٹس کے روٹس
- `extended`: `operator` کے ساتھ سست مگر زیادہ تفصیلی پیمائشیں
- `developer`: `operator` کے ساتھ ڈیولپرز کے آؤٹ پٹس
- `full`: وہ سب کچھ جس کی بلڈ معاونت کرتا ہے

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

ٹیلی میٹری کلیکٹر کا WebSocket URL۔ اسے `ws://` یا `wss://` سے شروع ہونا چاہیے۔

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

دوبارہ جڑنے سے پہلے انتظار کا کم از کم وقت۔

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

2 کا وہ زیادہ سے زیادہ ایکسپوننٹ جو دوبارہ جڑنے کی کوششوں کے درمیان تاخیر بڑھانے کے لیے استعمال ہوتا ہے۔

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

وہ فائل پاتھ جس پر dev-telemetry لکھی جائے

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### الرٹس اور سالمیت {#telemetry-other}

| سیٹنگ | ڈیفالٹ | مقصد |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`، `telemetry.telegram_chat_id` | کوئی نہیں | الرٹس ایک Telegram چیٹ کو بھیجتا ہے۔ دونوں سیٹ کریں |
| `telemetry.telegram_min_level` | کوئی نہیں | وہ کم ترین لیول جو الرٹ پیدا کرتا ہے، جیسے `WARN` |
| `telemetry_integrity.enabled` | `true` | ایکسپورٹ کیے گئے ریکارڈز کو ہیشز سے جوڑتا ہے، تاکہ غائب ریکارڈ نظر آ جائے |
| `telemetry_integrity.state_dir` | کوئی نہیں | وہ ڈائریکٹری جو ری اسٹارٹ کے بعد بھی ہیش چین کو برقرار رکھتی ہے |

## اسٹوریج اور عمل درآمد {#storage-and-execution}

| سیٹنگ | ڈیفالٹ | مقصد |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | وہ حالت ڈسک پر منتقل کرتا ہے جو اکثر استعمال نہیں ہوتی |
| `tiered_state.cold_store_root` | کوئی نہیں | اس حالت کی ڈائریکٹری |
| `pipeline.workers` | `0` | ٹرانزیکشنز تیار کرنے والے تھریڈز؛ `0` انتخاب نوڈ پر چھوڑ دیتا ہے |
| `pipeline.parallel_apply` | `true` | ایسی ٹرانزیکشنز متوازی طور پر لاگو کرتا ہے جن میں ٹکراؤ نہ ہو |
| `concurrency.scheduler_max_threads` | `0` | شیڈولر کے زیادہ سے زیادہ تھریڈز؛ `0` تمام پروسیسرز استعمال کرتا ہے۔ Env: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`، `accel.enable_metal`، `accel.enable_cuda` | `true` | دستیاب ہونے پر ہارڈ ویئر کی تیز رفتاری استعمال کرتا ہے۔ اس کے بغیر بھی نتائج وہی رہتے ہیں |
| `accel.max_gpus` | کوئی نہیں | نوڈ زیادہ سے زیادہ کتنے GPU استعمال کرتا ہے؛ `0` کوئی استعمال نہیں کرتا |
| `norito.max_archive_len` | 1 GiB | سب سے بڑا Norito آرکائیو جسے نوڈ پڑھتا ہے۔ Env: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | SM الگورتھمز کے لیے پروسیسر کی انسٹرکشنز: `auto`، `force-enable` یا `force-disable`۔ Env: `CRYPTO_SM_INTRINSICS` |

وہ الگورتھمز جن سے اکاؤنٹس دستخط کر سکتے ہیں، جینیسس سے آتے ہیں، `[crypto]` سے نہیں۔

## نیٹ ورک کا وقت {#nts}

`[nts]` پیئرز کی گھڑیوں کا موازنہ کرتا ہے۔ یہ اتفاقِ رائے یا بلاک کے ٹائم اسٹیمپس نہیں بدلتا۔

| سیٹنگ | ڈیفالٹ | مقصد |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | گھڑی کے نمونوں کے درمیان وقفہ |
| `nts.max_offset_ms` | `1_000` | گھڑیوں کا وہ فرق جس پر نوڈ مسئلے کی اطلاع دیتا ہے۔ Env: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` مسئلہ لاگ کرتا ہے؛ `reject` نیٹ ورک کے وقت پر منحصر ٹرانزیکشنز کو رد بھی کرتا ہے۔ Env: `NTS_ENFORCEMENT_MODE` |

## سروسز کے سیکشنز {#services}

ان میں سے ہر سیکشن ایک اختیاری سروس کنفیگر کرتا ہے۔ سروس کو درکار سیٹنگز کے لیے لنک پر جائیں۔

| سیکشن | ڈیفالٹ | مقصد | مزید معلومات |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | بند | فائلوں کا اسٹوریج، پننگ اور گیٹ وے | [SoraFS](/ur/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | آن/آف کی کوئی سیٹنگ نہیں؛ لیجر کے مطابق چلتا ہے | ہوسٹ کی گئی ایپلیکیشنز اور Inrou ورچوئل مشینیں | [Soracloud](/ur/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | آن | Norito اسٹریمنگ کی کلیدیں اور سیشن فائلیں | [Norito اسٹریمنگ](/ur/reference/norito.md#norito-streaming) |
| `[gov]` | جینیسس سے مقرر | ووٹنگ کے اثاثے، بانڈز، کمیٹیوں کے سائز اور ووٹنگ کی مدتیں | [گورننس](/ur/blockchain/governance.md) |
| `[oracle]` | جینیسس سے مقرر | اوریکل کے انعامات، جرمانے اور منظوریوں کی تعداد | [کنفیگریشن کا سورس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`، `[zk]` | `confidential.enabled` سے طے ہوتا ہے | نجی اثاثے اور ثبوتوں کی جانچ | [گمنام ٹرانزیکشنز](/ur/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | اینڈ پوائنٹس نہ ہوں تو بند | خطرے کے جائزے کی بیرونی سروسز | [فراڈ کی مانیٹرنگ](/ur/guide/security/fraud-monitoring.md) |
| `[sccp]` | آن | کراس چین کلائنٹس کا کیپر | [کنفیگریشن کا سورس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`، `[content]` | `compute` بند ہے | کمپیوٹ کالز اور مواد کے روٹس | [کنفیگریشن کا سورس](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
