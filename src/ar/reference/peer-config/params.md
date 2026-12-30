---
translation_locale: ar
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# معلمات الإعدادات {#configuration-parameters}

تسرد هذه الصفحة إعدادات عقدة `iroha3d`. ولا تضبط معظم العقد سوى عناوينها ومفاتيحها، لأن لكل إعداد آخر قيمة افتراضية. لتتعلم كيف تكتب الملفات وتجمعها، اقرأ [إعدادات Iroha](./index.md) أولًا.

- الاسم مثل `torii.address` يعني المفتاح `address` في الجدول `[torii]`.
- تشير **البيئة** إلى متغير بيئة. وتتجاهله العقدة التي تبدأ تشغيلها باستخدام `--config`.
- ترفض العقدة أي ملف يحتوي على مفتاح غير معروف.
- هذه الإعدادات محلية تخص عقدة واحدة. أما القواعد التي يجب أن يشترك فيها كل المدققين، مثل إيقاع الكتل، فتأتي من [كتلة التكوين](/ar/reference/genesis.md).

لبعض أقسام الخدمات مفاتيح أكثر بكثير مما تعرضه هذه الصفحة. ويعرّفها كلها [الشيفرة المصدرية للإعدادات](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs).

[[toc]]

## المستوى الجذري {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

اسم السلسلة. تستخدم كل عقد الشبكة القيمة نفسها، ويجب أن تطابق كتلة التكوين الموقّعة.

اضبط `chain` على معرّف `ChainId` الذي يختاره المشغّل. استخدم من 1 إلى 128 محرفًا من ASCII مع مراعاة حالة الأحرف. ابدأ بحرف أو رقم واختم بحرف أو رقم. يمكنك أيضًا استخدام الرموز `.`، `_`، `:`، `-` بينهما.

لا تحتوي المعاملات على هذه القيمة. بل تحتوي على [معرّف الشبكة](#param-genesis-expected-hash)، وهو قيمة تجزئة كتلة التكوين، ولذلك لا تكون المعاملة الموقّعة لشبكة صالحة على شبكة أخرى.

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

المفتاح العام للنظير. يجب أن يكون مفتاح ML-DSA-65 أو BLS-normal، ويستخدم كل مدققي الشبكة الخوارزمية نفسها.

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

المفتاح الخاص للنظير. يجب أن يطابق `public_key`.

اضبط واحدًا فقط من `private_key` و[`private_key_file`](#param-private-key-file). يُبقي ملف المفتاح السر خارج الإعدادات.

<param-table env="PRIVATE_KEY">
<template #type>

سلسلة نصية، مفتاح خاص بصيغة multihash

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

ملف يحتوي على المفتاح الخاص للنظير ولا شيء غيره. وينبغي ألا يستطيع قراءته إلا مالك عملية العقدة.

عند ضبط [`data_dir`](#param-data-dir) من دون ضبط أي مفتاح، تستخدم العقدة `<data_dir>/secrets/validator.key`.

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

مجلد العقدة. توضع مسارات الحالة التي لا يحددها الملف تحت `<data_dir>/state/`، وملفات المفاتيح تحت `<data_dir>/secrets/`. ويبدأ المسار النسبي من مجلد الملف الذي يحدده.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

رقم يحدد بادئة [عناوين الحسابات](/ar/reference/i105.md). استخدم `753` لشبكة Minamoto، أو `369` لشبكة Taira، أو قيمة أخرى لشبكتك الخاصة. ويجب أن تستخدم كل عقد الشبكة وعملاؤها القيمة نفسها.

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

قائمة النظراء الموثوق بهم المحددين مسبقًا.

يجب أن تستخدم كلها خوارزمية الإجماع نفسها التي تستخدمها هذه العقدة: ML-DSA-65 أو BLS-normal. وقدّم أيضًا لكل مدقق مدخلًا مطابقًا في [`trusted_peers_pop`](#param-trusted-peers-pop).

<param-table env="TRUSTED_PEERS">
<template #type>

مصفوفة من السلاسل النصية للنظراء. استخدم `PUBLIC_KEY@ADDRESS` عندما يكون عنوان P2P معروفًا؛ وتُقبل أيضًا `PUBLIC_KEY` وحدها، وتتيح اكتشاف عنوان النظير من الرسائل المتبادلة بين النظراء.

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

مدخلات إثبات الحيازة للنظراء الموثوقين من المدققين. يُظهر الإثبات أن المدقق يملك المفتاح الخاص المقابل لمفتاحه العام. والنظير الموثوق الذي ليس له مدخل هو مراقب: يتابع السلسلة لكنه لا يصوّت.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

مصفوفة من الكائنات ذات الحقلين `public_key` و`pop_hex`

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

### الإعدادات الجذرية الأخرى {#root-other}

| الإعداد | القيمة الافتراضية | الغرض |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | مشتق من مفتاح العقدة | مفتاح Ed25519 يعرّف العقدة في مصافحة نقل SoraNet |
| `soranet_transport_private_key`، `soranet_transport_private_key_file` | مشتق من مفتاح العقدة | النصف الخاص من ذلك المفتاح؛ اضبط واحدًا على الأكثر |
| `telemetry_profile` | `operator` | راجع [القياس عن بُعد](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | إيقاف العقدة عند إغلاق مدخلها القياسي. مخصص فقط لبرنامج يشرف على العقدة |

## كتلة التكوين {#genesis}

يتطلب البدء من جديد وإعادة التشغيل مصدرًا واحدًا بالضبط لجذر الثقة في التكوين الأولي: `genesis.expected_hash` أو `genesis.expected_hash_file`. تستخدم إعدادات الأقران المولّدة الخيار الثاني، مشيرة إلى `genesis.expected_hash` بجوار الكتلة الموقّعة. حافظ على هذا الارتباط عند نسخ ملف إعداد مولّد.

### `genesis.file` {#param-genesis-file}

مسار ملف حمولة كتلة التكوين الموقّعة التي يولّدها `kagami genesis sign`. وتكتبها ملفات التعريف المولّدة عادةً في ملف Norito بامتداد `.nrt`.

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

المفتاح العام من زوج مفاتيح التكوين.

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

ملف يحتوي على معرّف الشبكة، وهو قيمة تجزئة كتلة التكوين الموقّعة. يكتبه Kagami عندما يوقّع كتلة التكوين. وترفض العقدة بدء التشغيل إذا كانت لكتلة التكوين لديها أو لسلسلتها المخزّنة قيمة تجزئة مختلفة.

تحتاج العقدة إلى هذا الإعداد أو إلى [`genesis.expected_hash`](#param-genesis-expected-hash) عند كل بدء تشغيل.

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

معرّف الشبكة نفسه، لملف ينبغي ألا يشير إلى ملف آخر. انسخ القيمة الكاملة التي يكتبها Kagami، مع البادئة `hash:` ومجموع التحقق.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

مسار اختياري لملف بيان التكوين غير الموقّع. تقارنه العقدة بكتلة التكوين الموقّعة عند بدء التشغيل.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## الشبكة {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

عنوان الاتصال بين النظراء لأغراض الإجماع (sumeragi) ومزامنة الكتل (block_sync).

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

عنوان الاتصال بين النظراء (الخارجي، كما يراه النظراء الآخرون).

يُرسل إلى النظراء المتصلين كي ينشروه بدورهم إلى نظراء آخرين.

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

أكبر عدد من النظراء الذين يتلقون رسالة واحدة لمزامنة الكتل.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

الفترة الزمنية بين رسائل مزامنة الكتل. أقصر فترة هي 100 مللي ثانية، ويحدد `network.block_gossip_max_period_ms` أطولها (30 ثانية افتراضيًا).

يقصّر التبادل الأكثر تكرارًا زمن المزامنة، لكنه قد يحمّل الشبكة فوق طاقتها.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

أقصى عدد من المعاملات في رسالة واحدة لنشر دفعة بين النظراء، حتى 512.

يطيل الحجم الأصغر زمن المزامنة، لكنه مفيد عند ارتفاع معدل فقدان الحزم.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

الفترة الفاصلة قبل إعادة إرسال المعاملات المعلّقة إلى النظراء. تُرسل المعاملة الجديدة فورًا ولا تنتظر هذه الفترة.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

المدة التي يُنهى بعدها الاتصال بالنظير إذا كان خاملًا.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### حدود الاتصال والوصول {#network-limits}

| الإعداد | القيمة الافتراضية | الغرض |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | بلا حد | اتصالات النظراء الواردة في الوقت نفسه |
| `network.max_total_connections` | حد مدمج | كل اتصالات النظراء في الوقت نفسه |
| `network.preauth_timeout_ms` | `30_000` | المدة المتاحة لاتصال جديد كي يثبت هويته |
| `network.preauth_max_connections_per_ip` | `8` | الاتصالات من عنوان IP واحد التي لم تثبت هويتها بعد |
| `network.dial_timeout_ms` | `5_000` | المهلة الزمنية لمحاولة اتصال صادر واحدة |
| `network.allowlist_only` | `false` | عدم قبول أي نظير إلا إذا كان مفتاحه في `network.allow_keys` |
| `network.allow_keys`، `network.deny_keys` | فارغة | المفاتيح العامة للنظراء المقبولين أو المرفوضين |
| `network.allow_cidrs`، `network.deny_cidrs` | فارغة | نطاقات عناوين IP المقبولة أو المرفوضة |
| `network.max_frame_bytes` | نحو 32 MiB | أكبر رسالة مشفّرة. البيئة: `P2P_MAX_FRAME_BYTES` |

### النقل والترحيل {#network-transport}

| الإعداد | القيمة الافتراضية | الغرض |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | أبقِه `false`. يتصل النظراء عبر TLS فوق TCP، وترفض العقدة بدء التشغيل مع `true`. البيئة: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | إرسال حزم TCP الصغيرة بلا تأخير. البيئة: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | لا شيء | وكيل لاتصالات النظراء الصادرة |
| `network.relay_mode` | `disabled` | التمرير بين النظراء الذين لا يستطيعون الاتصال بعضهم ببعض: `disabled` أو `hub` أو `spoke` أو `assist` |
| `network.relay_hub_addresses` | فارغة | مراكز الترحيل التي تتصل بها عقدة `spoke` أو `assist` |
| `network.soranet_vpn.enabled` | `false` | خدمة SoraNet VPN. راجع [SoraNet](/ar/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

العنوان الذي يجب أن يستمع إليه خادم Torii والذي يرسل إليه العملاء طلباتهم.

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

أقصى عدد من البايتات في جسم الطلب الخام الذي تقبله [نقاط نهاية Torii](/ar/reference/torii-endpoints.md).

يُستخدم هذا الحد لمنع هجمات DOS.

<param-table>
<template #type>

عدد (بالبايت)

</template>
<template #default-value>

`64_000_000` (64 مليون بايت)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

المدة التي يمكن أن يبقى فيها الاستعلام في المخزن من دون الوصول إليه.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

الحد الأعلى لعدد الاستعلامات النشطة.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

الحد الأعلى لعدد الاستعلامات النشطة لمستخدم واحد.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### حدود الطلبات {#torii-limits}

حدود المعدل الموصوفة بأنها «مرتفعة جدًا» لا تبطئ الاستخدام العادي. اضبط قيمًا أقل لعقدة عامة.

| الإعداد | القيمة الافتراضية | الغرض |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | اتصالات TCP في الوقت نفسه |
| `torii.transport.http.max_connections_per_ip` | `64` | اتصالات TCP من عنوان IP واحد |
| `torii.transport.http.max_streams_per_client` | `32` | قنوات بث الأحداث وجلسات WebSocket لعميل واحد |
| `torii.transport.trusted_proxy_cidrs` | فارغة | الوكلاء العكسيون الذين تعطي ترويسة `X-Forwarded-For` منهم عنوان العميل |
| `torii.preauth_rate_per_ip_per_sec` | مرتفعة جدًا | الطلبات في الثانية من عنوان IP واحد |
| `torii.query_rate_per_authority_per_sec` | مرتفعة جدًا | الاستعلامات في الثانية من حساب واحد |
| `torii.tx_rate_per_authority_per_sec` | مرتفعة جدًا | المعاملات في الثانية من حساب واحد |
| `torii.query_max_inflight` | `256` | الاستعلامات التي تعمل في الوقت نفسه |
| `torii.query_heavy_max_inflight` | `64` | الاستعلامات المكلفة التي تعمل في الوقت نفسه |
| `torii.app_api_default_list_limit` | `100` | عدد الصفوف في استجابة القائمة عندما لا يحدد العميل حدًا |
| `torii.app_api_max_list_limit` | `500` | أقصى عدد من الصفوف يستطيع العميل طلبه |
| `torii.events_buffer_capacity` | `10_000` | الأحداث المحتفظ بها لعملاء البث البطيئين |
| `torii.ws_message_timeout_ms` | `10_000` | المهلة الزمنية لرسالة WebSocket واحدة |

### المصادقة {#torii-auth}

للاطلاع على ترويسات الطلبات، راجع [لمحة عن المصادقة](/ar/reference/torii-endpoints.md#authentication-at-a-glance).

| الإعداد | القيمة الافتراضية | الغرض |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | قبول طلبات المشغّل الموقّعة |
| `torii.operator_signatures.allow_node_key` | `true` | قبول الطلبات الموقّعة بمفتاح العقدة |
| `torii.operator_signatures.allowed_public_keys` | فارغة | المفاتيح العامة الأخرى للمشغّلين |
| `torii.operator_auth.enabled` | `false` | اشتراط جلسة مشغّل أيضًا، تبدأ بمفتاح مرور (WebAuthn). ولا تغني الجلسة عن توقيع الطلب |
| `torii.operator_auth.tokens` | فارغة | الرموز المميزة التي تستطيع تسجيل أول مفتاح مرور |
| `torii.operator_auth.webauthn.rp_id`، `torii.operator_auth.webauthn.origins` | لا شيء | النطاق وعناوين الويب لمفاتيح المرور |
| `torii.app_auth_max_clock_skew_secs` | `60` | فرق الساعة المسموح به لطلبات الحساب الموقّعة |
| `torii.app_auth_nonce_ttl_secs` | `300` | المدة التي تتذكر فيها العقدة قيمة nonce للطلب. يجب أن تزيد على ضعف فرق الساعة |
| `torii.require_api_token` | `false` | اشتراط رمز API مميز لمسارات التطبيقات |
| `torii.api_tokens` | لا شيء | رموز API المميزة المقبولة |

### الخدمات {#torii-services}

| الإعداد | القيمة الافتراضية | الغرض |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | الملفات التي يحتفظ بها Torii، مثل المرفقات وقوائم انتظار webhook |
| `torii.transport.https.address` | لا شيء | مستمع HTTPS إضافي. اضبط أيضًا `certificate_chain` و`private_key` في الجدول نفسه |
| `torii.cors.enabled`، `torii.cors.allowed_origins` | `false`، فارغة | صفحات الويب على نطاقات أخرى التي تستطيع استدعاء Torii |
| `torii.mcp.enabled` | `true` | مسار `/v1/mcp` لوكلاء AI |
| `torii.mcp.profile` | `read_only` | الأدوات التي يستطيع الوكلاء استخدامها: `read_only` أو `writer` أو `operator` |
| `torii.connect.enabled` | `true` | جلسات محفظة IrohaConnect. البيئة: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | مسارات webhook. البيئة: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | الإشعارات الفورية على الأجهزة المحمولة |
| `torii.iso_bridge.enabled` | `false` | رسائل الدفع ISO 20022. البيئة: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | فحص إثباتات المرفقات في الخلفية. البيئة: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | العملاء الذين يستطيعون استخدام أجسام Norito. راجع [Norito](/ar/reference/norito.md) |
| `torii.account_onboarding` | لا شيء | جدول يتيح للعقدة دفع تكاليف إنشاء الحسابات |
| `torii.faucet` | لا شيء | جدول يرسل أصول اختبار إلى الحسابات الجديدة |

## سجل التشغيل {#logger}

### `logger.level` {#param-logger-level}

مستوى التفصيل _العام_ لسجل التشغيل (راجع [`logger.filter`](#param-logger-filter) لضبط أدق).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

سلسلة نصية، والقيم الممكنة:

- `TRACE`: جميع الأحداث، بما فيها العمليات منخفضة المستوى.
- `DEBUG`: رسائل بمستوى تصحيح الأخطاء، مفيدة للتشخيص.
- `INFO`: رسائل معلومات عامة.
- `WARN`: تحذيرات تدل على مشكلات محتملة.
- `ERROR`: أخطاء تعطّل العمل الطبيعي لكنها تسمح بمواصلة التشغيل.

اختر المستوى الأنسب لحالتك. وراجع [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) لمزيد من التفاصيل عن استخدام مستويات سجل التشغيل المختلفة.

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

عوامل تصفية أدق لسجل التشغيل إضافةً إلى [`logger.level`](#param-logger-level). وتتيح تخصيص مستوى التفصيل لكل _هدف_.

<param-table type=string env=LOG_FILTER>
<template #type>

سلسلة نصية تتكون من توجيه واحد أو أكثر تفصل بينها فواصل. ويمكن أن يكون لكل توجيه _مستوى_ أقصى مقابل للتفصيل يفعّل (أي _يختار_) مقاطع التتبّع والأحداث المطابقة. ويعدّ Iroha المستويات الأقل حصرًا (مثل `trace` أو `info`) أكثر تفصيلًا من المستويات الأكثر حصرًا (مثل `error` أو `warn`).

على مستوى عام، تتكون صيغة التوجيهات من عدة أجزاء:

```
target[span{field=value}]=level
```

لمزيد من التفاصيل، راجع [توثيق `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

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

::: info الجمع مع [`logger.level`](#param-logger-level)

يعمل `logger.filter` _مع_ [`logger.level`](#param-logger-level)، ولا يستبدل أي منهما الآخر.

فمثلًا، إذا ضُبط `logger.level` على `INFO` وضُبط `logger.filter` على `iroha_core=debug`، تكون مجموعة عوامل التصفية الناتجة `info,iroha_core=debug` (أي `info` لجميع الوحدات، و`debug` لـ `iroha_core`).

:::

### `logger.format` {#param-logger-format}

صيغة سجلات التشغيل.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

سلسلة نصية، والقيم الممكنة:

- `full`: المنسّق الافتراضي. يُخرج سجلات مقروءة للبشر من سطر واحد لكل حدث، مع عرض سياق مقطع التتبّع الحالي قبل التمثيل المنسّق للحدث.
- `compact`: صورة من المنسّق الافتراضي محسّنة للأسطر القصيرة. تُلحق حقول سياق مقطع التتبّع الحالي بحقول الحدث المنسّق، ولا تُعرض أسماء مقاطع التتبّع؛ ويُختصر مستوى التفصيل إلى محرف واحد.
- `pretty`: يُخرج سجلات متعددة الأسطر شديدة التنسيق ومحسّنة لسهولة قراءتها. وهو مخصص أساسًا للتطوير المحلي وتصحيح الأخطاء، أو لتطبيقات سطر الأوامر، حيث تكون سهولة القراءة والمظهر أهم من التحليل الآلي والتخزين المدمج لسجلات التشغيل.
- `json`: يُخرج سجلات JSON مفصولة بأسطر جديدة. وهو مخصص لبيئات الإنتاج مع الأنظمة التي تستهلك فيها أدوات التحليل والعرض السجلات المهيكلة بصيغة JSON. ومخرجات JSON غير محسّنة لقراءة البشر.

لمزيد من التفاصيل وعينات المخرجات، راجع [توثيق `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html).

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

استخدام ألوان ANSI في مخرجات الطرفية. يستبدل `iroha3d` هذه القيمة دائمًا بخياره [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors)، ولذلك اضبط الخيار بدلًا منها.

## Kura {#kura}

_Kura_ هو محرك التخزين الدائم في Iroha (ومعنى الكلمة باليابانية _مستودع_).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

يُخزَّن في الذاكرة آخر N كتلة على الأكثر.

تُزال الكتل الأقدم من الذاكرة وتُحمَّل من القرص عند الحاجة إليها.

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

نمط تهيئة Kura. النمط `strict` هو النمط العادي والافتراضي: فهو يتحقق من السجل المعياري ونواتج الاستعادة والفهارس المساعدة وحساب مساحة التخزين قبل أن تصبح العقدة نشطة.

النمط `fast` نمط طوارئ بخدمة منخفضة لاستعادة إمكان مراقبة التشغيل عندما قد يؤدي الفحص الكامل عند بدء التشغيل إلى انقطاع الخدمة. وهو يتطلب تخزينًا سبقت تهيئته بالنمط `strict`، وجيلًا حاليًا من اللقطات يحتوي على خمسة نواتج بالضبط: `snapshot.data` و`snapshot.sha256` و`snapshot.sig` و`snapshot.fast.norito` و`snapshot.merkle.json`. ويربط توقيع مشغّل مفصول المجال الملخص التشفيري المعلن للحمولة بملف البيان المحدود الحجم؛ ويربط ملف البيان طول الحمولة، وهوية السلسلة والشبكة، والارتفاع النهائي وقيمة تجزئته، وقيمة تجزئة سياسة SCCP، ووجود نسب التهيئة الأولية. ويرفض النمط السريع نسب التهيئة الأولية، ويشترط أن يطابق حد العلامة والعدد والكتلة الأخيرة ما هو محفوظ في Kura تطابقًا تامًا. ولا تقبل عقد الإصدار الأول إلا تلك النواتج الخمسة، وترفض أي عدد آخر من النواتج أو أي مجموعة أخرى من أسماء الملفات.

يحصر نمط Fast تلك الأسماء الخمسة ويربط ملفات الحمولة وMerkle ببياناتها الوصفية، لكنه لا يقرأ محتوياتها ولا يحسب تجزئاتها ولا يحللها ولا يفك ترميزها. يبني حالة World وSORA Nexus في حدّها الأدنى من البيان الموقّع، ويعيّن بادئة تجزئات Kura الدقيقة في وضع القراءة فقط، ويترك World الخاص باللقطة ومصفوفة تجزئات الكتل وسجل المعاملات والفهارس المشتقة ويوميات الاسترداد الدائمة دون فتح. تظل مؤجلة تدقيقات Merkle والصيغة المعيارية ودلالات اللقطة، ومطابقة تاريخ الكتل والنهائية وSCCP، واسترداد ارتفاع Sumeragi النشط، ويوميات الدمج والاستعلام، ومصادر بيانات مسارات التنفيذ والامتثال، وأرشيفات SoraFS المدعومة بـKura، واحتساب التخزين بصورة تكرارية، وعمليات المطابقة الاختيارية للخدمات. يظل قبول المعاملات المحلية والاقتراح والتصويت والكتابات المعيارية والمنتجون المساعدون معطّلين. يرفض Kura نفسه بدء الكتّاب والتغييرات الدائمة؛ وترفض طوابير الحفظ في خط المعالجة وFASTPQ العمل فورًا بدلًا من الاحتفاظ به أو ترميزه. تعطّل واجهات القراءة APIs في Kura أيضًا الإصلاح ومزامنة الحفظ الدائم: لا تُرقّى السجلات المساعدة المؤقتة، ولا تُنشر عناصر مسارات التنفيذ المفقودة، ولا تُزامَن حواجز التقدم باستخدام fsync. لا يبدأ Sumeragi ولا النشر المتبادل للمعاملات. لا يتيح Torii إلا عمليات الصحة والحيوية والجاهزية والأقران والإعدادات؛ وتظل نسخة API والحالة والمقاييس وجميع مسارات الحالة والتاريخ المعتادة غير متاحة. وتظل الجاهزية غير متاحة حتى إعادة التشغيل بنمط Strict.

لا تستخدم `fast` إلا أثناء حادث. وبعد استقرار الخدمة، أوقف العقدة، وأعد النمط `strict`، ثم أعد التشغيل كي يعمل كل فحص مؤجل وكل إعادة بناء للفهارس قبل أن يعود النظير إلى إنتاج الكتل. ولا يتطلب النمط السريع سجل الدمج المؤجل، ولا ينشئ التخزين المعياري أو يصلحه أو يقتطعه أو يستورده؛ وتُتجاهل الأجزاء الأخيرة غير المنشورة ومراحل الاستعادة المساعدة المعلّقة من دون قراءتها أو تغييرها، ثم تُترك للاستعادة بالنمط الصارم. ويبقى نسب اللقطات المستورد الذي لا يتضمن إلا قيم التجزئة غير متاح. وتفشل العملية فورًا إذا كانت اللقطة الحالية مفقودة أو غير صالحة؛ ولا يلجأ النمط السريع أبدًا إلى إعادة البناء من عالم فارغ أو بإعادة تنفيذ السجل السابق.

<param-table default-value=strict>
<template #type>

سلسلة نصية، والقيم الممكنة:

- `strict`: تحقق كامل وإنتاج عادي للكتل
- `fast`: بدء تشغيل طارئ محدود؛ ولا ينتج النظير أي كتل حتى إعادة التشغيل بالنمط الصارم

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

يحدد المجلد[^paths] الذي تُخزَّن فيه الكتل.

راجع أيضًا: [`snapshot.store_dir`](#param-snapshot-store-dir).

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

### استخدام القرص والحفظ الدائم {#kura-durability}

| الإعداد | القيمة الافتراضية | الغرض |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | أقصى مساحة قرص لتخزين الكتل؛ وتعني `0` عدم وجود حد. البيئة: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | تُفرغ `batched` الكتابات إلى القرص على فترات؛ وتُفرغها `always` بعد كل كتابة. البيئة: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | الفترة الزمنية لـ `batched`. البيئة: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

علم لتفعيل طباعة الكتل الجديدة في الطرفية.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

قيمة منطقية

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

## قائمة الانتظار {#queue}

### `queue.capacity` {#param-queue-capacity}

الحد الأعلى لعدد المعاملات المنتظرة في قائمة الانتظار.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

الحد الأعلى لعدد المعاملات المنتظرة في قائمة الانتظار لمستخدم واحد.

استخدم هذا الخيار لتقييد معدل المعاملات.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

تُسقَط المعاملة بعد هذه المدة إذا كانت لا تزال في قائمة الانتظار.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### الحدود الأخرى لقائمة الانتظار {#queue-other}

| الإعداد | القيمة الافتراضية | الغرض |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | الذاكرة المقدّرة للمعاملات في قائمة الانتظار |
| `queue.expired_cull_interval_ms` | `1_000` | الفترة بين عمليات فحص المعاملات المنتهية الصلاحية |
| `queue.anonymous_ballots.pending_limit` | `1_024` | بطاقات اقتراع البرلمان المجهولة الهوية التي فُحصت وتنتظر كتلة. وهي لا تستخدم `queue.capacity` |

## Sumeragi {#sumeragi}

Sumeragi هو محرك [الإجماع](/ar/blockchain/consensus.md). ويأتي نمط الإجماع وإيقاع الكتل واللجنة والنصاب من كتلة التكوين ودفتر الأستاذ. أما الإعدادات الواردة هنا فلا تتحكم إلا في العقدة المحلية.

### `sumeragi.role` {#param-sumeragi-role}

دور العقدة في الإجماع.

<param-table default-value=validator>
<template #type>

سلسلة نصية، والقيم الممكنة:

- `validator`: تشارك في بناء الكتل والتصويت
- `observer`: تتلقى الكتل ولا تصوّت

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### أمان المفاتيح {#sumeragi-key-safety}

يجب ألا يوقّع المدقق أبدًا صوتين مختلفين للخطوة نفسها. وتمنع هذه الملفات ذلك بعد إعادة التشغيل. لا تستعدها من نسخة احتياطية.

| الإعداد | القيمة الافتراضية | الغرض |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | بجوار `kura.store_dir`، وباسم `<name>-sumeragi-records` | سجل ما وقّعه كل مفتاح إجماع. يجب أن يكون خارج `kura.store_dir` |
| `sumeragi.installation_log` | بجوار `kura.store_dir`، وباسم `<name>-sumeragi-installation.log` | سجل المفاتيح المثبّتة على هذه العقدة. يجب أن يكون خارج `records_dir` |
| `sumeragi.retired_keys` | فارغة | مفاتيح الإجماع القديمة بعد التدوير. أبقِها في القائمة بصورة دائمة |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | خوارزميات مفاتيح الإجماع المقبولة |
| `sumeragi.keys.activation_lead_blocks` | `1` | أقل عدد من الكتل بين نشر مفتاح جديد واستخدامه |
| `sumeragi.keys.overlap_grace_blocks` | `8` | عدد الكتل التي يكون فيها المفتاحان القديم والجديد صالحين معًا |

### تجاوز القيم الزمنية {#sumeragi-timing}

تختار العقدة هذه القيم وفق حجم اللجنة. لا تضبط أيًا منها إلا بعد قياس مشكلة. وتتحقق العقدة من المجموعة الكاملة عند بدء التشغيل.

| الإعداد | حتى 9 أعضاء | 10 أعضاء أو أكثر | الغرض |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | المهلة الأولى للمحاولة |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | أطول مهلة للمحاولة |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | المدة قبل أن تعيد العقدة إرسال أصواتها |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | الفترة بين رسائل الحالة عند الخمول |
| `sumeragi.build_timeout_ms` | `200` | `200` | المدة المتاحة للقائد لبناء كتلة |
| `sumeragi.fetch_retry_ms` | `250` | `500` | المدة قبل إعادة طلب متن كتلة مفقود |
| `sumeragi.sync_batch` | `64` | `64` | عدد المدخلات في طلب مزامنة واحد |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | المدة قبل تكرار طلب المزامنة |
| `sumeragi.max_observers` | `64` | `64` | عدد المراقبين الذين تتابعهم العقدة |

## SORA Nexus {#nexus}

يصف `[nexus]` مسارات الشبكة ومساحات بياناتها. وتثبّت كتلة التكوين الموقّعة معظم هذا القسم، ولذلك ترفض العقد ذات القيم المختلفة بدء التشغيل. لا تغيّره إلا عبر الملف الذي تشترك فيه كل العقد. راجع [المسارات ومساحات البيانات](/ar/blockchain/lanes-and-dataspaces.md).

| الإعداد | القيمة الافتراضية | الغرض |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`، `nexus.lane_catalog` | `1`، فارغة | المسارات عند بدء الشبكة |
| `nexus.dataspace_catalog` | فارغة | مساحات البيانات الأخرى إلى جانب `universal` |
| `nexus.routing_policy` | مدمجة | القواعد التي ترسل المعاملة إلى مسار |
| `nexus.autoscale.enabled` | `false` | إضافة المسارات وإزالتها مع تغيّر الحمل |
| `nexus.registry.manifest_directory` | لا شيء | مجلد ملفات بيان المسارات |
| `nexus.compliance.enabled` | `false` | فحص معاملات المسار وفق سياسة |
| `nexus.storage.local_budget_bytes` | لا شيء | إجمالي مساحة القرص للكتل ولقطات الحالة وبيانات SoraFS |

## التسوية الخاصة الذرية في SORA Nexus {#nexus-atomic-private-settlement}

يحدّ `[nexus.atomic_private_settlement]` من التخزين والطلبات التي تستخدمها عقدة واحدة لـ[التسوية الخاصة](/ar/get-started/atomic-private-settlement.md). لا تفعّل هذه الإعدادات الميزة ولا تغيّر ما تقبله السلسلة، فالسياسة المسجّلة على السلسلة هي التي تقرر ذلك.

| الإعداد | القيمة الافتراضية | الغرض |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | سجلات التسوية المشفّرة المحفوظة على هذه العقدة |
| `sidecar_max_total_bytes` | 3 GiB | الحجم الإجمالي لتلك السجلات |
| `sidecar_max_unbound_records_per_sponsor` | `32` | السجلات التي يستطيع راعٍ واحد الاحتفاظ بها قبل أن يصدّق عليها المدققون |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | حجم السجلات التي يستطيع راعٍ واحد الاحتفاظ بها قبل أن يصدّق عليها المدققون |
| `max_inflight_requests` | `32` | الطلبات من نوع واحد التي تعمل في الوقت نفسه |
| `max_inflight_requests_per_account` | `8` | طلبات الحساب الواحد التي تعمل في الوقت نفسه |

## اللقطة {#snapshot}

هذه الوحدة مسؤولة عن قراءة لقطات [عرض حالة العالم](/ar/blockchain/world#world-state-view-wsv) وكتابتها.

تخزّن اللقطات نقطة تحقق متسلسلة من عرض حالة العالم كي يستطيع النظير إعادة التشغيل من دون إعادة تنفيذ كل كتلة من Kura. ويبقى Kura السجل الدائم للكتل والمرجع المعتمد لإعادة التنفيذ؛ أما اللقطات فوسيلة للتسريع. وعند بدء التشغيل، يقارن Iroha البيانات الوصفية للقطة بالسلسلة المضبوطة وبالكتل المخزّنة قبل أن يقرر هل يحمّل لقطة أم يلجأ إلى إعادة التنفيذ.

::: tip مسح اللقطات

إذا حدث خلل في نظام اللقطات وأردت البدء من جديد (فيما يخص اللقطات)، يمكنك إزالة المجلد المحدد في [`snapshot.store_dir`](#param-snapshot-store-dir).

:::

### `snapshot.mode` {#param-snapshot-mode}

النمط الذي يعمل به نظام اللقطات.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

سلسلة نصية، والقيم الممكنة:

- `read_write`: ينشئ Iroha اللقطات بالفترة المحددة في [`snapshot.create_every_ms`](#param-snapshot-create-every-ms). وعند بدء التشغيل، يقرأ Iroha اللقطة الموجودة (إن وُجدت) ويتحقق من أنها محدّثة وفق تخزين الكتل.
- `readonly`: مثل `read_write`، لكن Iroha لا ينشئ أي لقطات.
- `disabled`: لا ينشئ Iroha لقطات جديدة، ولا يقرأ لقطة موجودة عند بدء التشغيل.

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

معدل إنشاء اللقطات.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

المجلد الذي تُخزَّن فيه اللقطات. إذا غيّرت `kura.store_dir` وتركت هذا الإعداد، تستخدم العقدة المجلد `snapshot` داخله.

راجع أيضًا: [`kura.store_dir`](#param-kura-store-dir)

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

### التوقيع والحجم {#snapshot-signing}

| الإعداد | القيمة الافتراضية | الغرض |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | مفتاح العقدة | المفتاح الذي يوقّع اللقطات الجديدة |
| `snapshot.verification_public_key` | مفتاح العقدة | المفتاح الذي يفحص اللقطة قبل أن تحمّلها العقدة |
| `snapshot.max_payload_bytes` | 1 GiB | أكبر لقطة تحمّلها العقدة |

## القياس عن بُعد {#telemetry}

يتحكم `telemetry_profile` في القياسات التي تجريها العقدة وفي المسارات التي تقدّمها. أما القسم `[telemetry]` فمستقل واختياري، ويرسل بيانات تشخيص النظير إلى جامع قياسات خارجي.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

سلسلة نصية، والقيم الممكنة:

- `disabled`: بلا قياس عن بُعد
- `operator`: المقاييس ومسارات الحالة
- `extended`: كل ما في `operator` مع قياسات أبطأ وأكثر تفصيلًا
- `developer`: كل ما في `operator` مع مخرجات للمطورين
- `full`: كل ما تدعمه النسخة المبنية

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

عنوان URL بصيغة WebSocket لجامع القياسات. يجب أن يبدأ بـ `ws://` أو `wss://`.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

أقل مدة انتظار قبل إعادة الاتصال.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

أقصى أس للعدد 2 يُستخدم لزيادة التأخير بين محاولات إعادة الاتصال.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

مسار الملف الذي تُكتب فيه قياسات التطوير عن بُعد

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### التنبيهات وسلامة السجلات {#telemetry-other}

| الإعداد | القيمة الافتراضية | الغرض |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`، `telemetry.telegram_chat_id` | لا شيء | إرسال التنبيهات إلى محادثة Telegram. اضبط الاثنين معًا |
| `telemetry.telegram_min_level` | لا شيء | أدنى مستوى يسبب تنبيهًا، مثل `WARN` |
| `telemetry_integrity.enabled` | `true` | ربط السجلات المصدَّرة بقيم تجزئة، فيظهر أي سجل مفقود |
| `telemetry_integrity.state_dir` | لا شيء | المجلد الذي يحفظ سلسلة التجزئة بعد إعادة التشغيل |

## التخزين والتنفيذ {#storage-and-execution}

| الإعداد | القيمة الافتراضية | الغرض |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | نقل الحالة التي لا يكثر استخدامها إلى القرص |
| `tiered_state.cold_store_root` | لا شيء | مجلد تلك الحالة |
| `pipeline.workers` | `0` | خيوط التنفيذ التي تجهّز المعاملات؛ وتترك `0` الاختيار للعقدة |
| `pipeline.parallel_apply` | `true` | تطبيق المعاملات غير المتعارضة على التوازي |
| `concurrency.scheduler_max_threads` | `0` | أقصى عدد لخيوط المُجدوِل؛ وتستخدم `0` كل المعالجات. البيئة: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`، `accel.enable_metal`، `accel.enable_cuda` | `true` | استخدام تسريع العتاد عند توفره. وتبقى النتائج نفسها من دونه |
| `accel.max_gpus` | لا شيء | أقصى عدد من GPU تستخدمه العقدة؛ ومع `0` لا تستخدم أيًا منها |
| `norito.max_archive_len` | 1 GiB | أكبر أرشيف Norito تقرؤه العقدة. البيئة: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | تعليمات المعالج لخوارزميات SM: `auto` أو `force-enable` أو `force-disable`. البيئة: `CRYPTO_SM_INTRINSICS` |

تأتي الخوارزميات التي تستطيع الحسابات التوقيع بها من كتلة التكوين، لا من `[crypto]`.

## وقت الشبكة {#nts}

يقارن `[nts]` ساعات النظراء. وهو لا يغيّر الإجماع ولا الطوابع الزمنية للكتل.

| الإعداد | القيمة الافتراضية | الغرض |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | الفترة بين عينات الساعة |
| `nts.max_offset_ms` | `1_000` | فرق الساعة الذي تبلّغ العقدة عنده عن مشكلة. البيئة: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | تسجّل `warn` المشكلة في سجل التشغيل؛ وترفض `reject` أيضًا المعاملات التي تعتمد على وقت الشبكة. البيئة: `NTS_ENFORCEMENT_MODE` |

## أقسام الخدمات {#services}

يضبط كل قسم من هذه الأقسام خدمة اختيارية واحدة. اتبع الرابط لمعرفة الإعدادات التي تحتاج إليها الخدمة.

| القسم | القيمة الافتراضية | الغرض | مزيد من المعلومات |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | معطّل | تخزين الملفات والتثبيت والبوابة | [SoraFS](/ar/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | بلا إعداد للتشغيل والإيقاف؛ يتبع دفتر الأستاذ | التطبيقات المستضافة وآلات Inrou الافتراضية | [Soracloud](/ar/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | مفعّل | المفاتيح وملفات الجلسات لبث Norito | [بث Norito](/ar/reference/norito.md#norito-streaming) |
| `[gov]` | تثبّته كتلة التكوين | أصول التصويت، ومبالغ التأمين، وأحجام اللجان، وفترات التصويت | [الحوكمة](/ar/blockchain/governance.md) |
| `[oracle]` | تثبّته كتلة التكوين | مكافآت أوراكل البيانات وعقوباته وأعداد الموافقات | [الشيفرة المصدرية للإعدادات](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`، `[zk]` | يحدده `confidential.enabled` | الأصول الخاصة وفحص الإثباتات | [المعاملات المجهولة الهوية](/ar/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | معطّل من دون نقاط نهاية | خدمات خارجية لتقييم المخاطر | [مراقبة الاحتيال](/ar/guide/security/fraud-monitoring.md) |
| `[sccp]` | مفعّل | خدمة تتعهد العملاء العابرين للسلاسل | [الشيفرة المصدرية للإعدادات](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`، `[content]` | `compute` معطّل | استدعاءات الحوسبة ومسارات المحتوى | [الشيفرة المصدرية للإعدادات](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
