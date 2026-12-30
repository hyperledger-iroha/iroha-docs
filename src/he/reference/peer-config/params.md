---
translation_locale: he
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: nllb-200-ct2+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# פרמטרי תצורה {#configuration-parameters}

בדף הזה מפורטות ההגדרות של צומת `iroha3d`. ברוב הצמתים מגדירים רק את הכתובות והמפתחות, כי לכל הגדרה אחרת יש ערך ברירת מחדל. כדי ללמוד איך לכתוב את הקבצים ולשלב אותם, קראו תחילה את [הגדרת Iroha](./index.md).

- שם כגון `torii.address` פירושו המפתח `address` בטבלה `[torii]`.
- **Env** מציין את שמו של משתנה סביבה. צומת שמפעילים עם `--config` מתעלם ממנו.
- הצומת דוחה קובץ שמכיל מפתח לא מוכר.
- ההגדרות האלה מקומיות לצומת אחד. כללים שכל המאמתים חייבים לחלוק, כגון קצב הבלוקים, מגיעים מ[בלוק הבראשית](/he/reference/genesis.md).

בכמה מקטעי שירות יש הרבה יותר מפתחות משמוצג בדף הזה. [קוד המקור של התצורה](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) מגדיר את כולם.

[[toc]]

## הגדרות ברמת השורש {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

שם השרשרת. כל הצמתים ברשת משתמשים באותו ערך, והוא חייב להתאים לבלוק הבראשית החתום.

הגדירו ב־`chain` את ה־`ChainId` שבחר המפעיל. השתמשו ב־1 עד 128 תווי ASCII תוך הבחנה בין אותיות גדולות לקטנות. התו הראשון והאחרון חייבים להיות אות או ספרה. ביניהם אפשר להשתמש גם בתווים `.`, `_`, `:`, `-`.

עסקאות אינן מכילות את הערך הזה. הן מכילות את [מזהה הרשת](#param-genesis-expected-hash), שהוא ערך הגיבוב של בלוק הבראשית, ולכן עסקה שנחתמה עבור רשת אחת אינה תקפה ברשת אחרת.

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

המפתח הציבורי של העמית. הוא חייב להיות מפתח ML-DSA-65 או BLS-normal, וכל המאמתים ברשת משתמשים באותו אלגוריתם.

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

המפתח הפרטי של העמית. הוא חייב להתאים ל-`public_key`.

הגדירו בדיוק אחד מבין `private_key` ו-[`private_key_file`](#param-private-key-file). קובץ מפתח שומר את הסוד מחוץ לתצורה.

<param-table env="PRIVATE_KEY">
<template #type>

מחרוזת, multihash של מפתח פרטי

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

קובץ שמכיל את המפתח הפרטי של העמית ושום דבר אחר. רק הבעלים של תהליך הצומת צריך להיות מסוגל לקרוא אותו.

כשההגדרה [`data_dir`](#param-data-dir) קיימת ולא הוגדר מפתח, הצומת משתמש ב-`<data_dir>/secrets/validator.key`.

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

התיקייה של הצומת. נתיבי מצב שהקובץ אינו מגדיר ממוקמים תחת `<data_dir>/state/`, וקובצי מפתחות תחת `<data_dir>/secrets/`. נתיב יחסי מתחיל בתיקייה של הקובץ שמגדיר אותו.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

מספר שבוחר את הקידומת של [כתובות החשבונות](/he/reference/i105.md). השתמשו ב-`753` עבור Minamoto, ב-`369` עבור Taira או בערך אחר עבור רשת משלכם. כל הצמתים והלקוחות ברשת חייבים להשתמש באותו ערך.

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

רשימה של עמיתים מהימנים שהוגדרו מראש.

כולם חייבים להשתמש באותו אלגוריתם קונצנזוס כמו הצומת הזה: ML-DSA-65 או BLS-normal. לכל מאמת, ספקו גם רשומת [`trusted_peers_pop`](#param-trusted-peers-pop) תואמת.

<param-table env="TRUSTED_PEERS">
<template #type>

מערך של מחרוזות עמית. השתמשו ב-`PUBLIC_KEY@ADDRESS` כשכתובת ה-P2P ידועה; גם `PUBLIC_KEY` לבדו מתקבל, ומאפשר לגלות את כתובת העמית דרך gossip.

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

רשומות של הוכחת החזקה עבור עמיתים מהימנים שהם מאמתים. ההוכחה מראה שהמאמת מחזיק במפתח הפרטי של המפתח הציבורי שלו. עמית מהימן שאין לו רשומה הוא משקיף: הוא עוקב אחרי השרשרת אבל אינו מצביע.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

מערך של אובייקטים עם השדות `public_key` ו-`pop_hex`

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

### הגדרות שורש נוספות {#root-other}

| הגדרה | ברירת מחדל | מטרה |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | נגזר ממפתח הצומת | מפתח Ed25519 שמזהה את הצומת בלחיצת היד של תעבורת SoraNet |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | נגזר ממפתח הצומת | החצי הפרטי של המפתח הזה; הגדירו לכל היותר אחד מהם |
| `telemetry_profile` | `operator` | ראו [טלמטריה](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | עצירת הצומת כשהקלט הסטנדרטי שלו נסגר. רק עבור תוכנית שמפקחת על הצומת |

## בלוק הבראשית {#genesis}

הפעלה ראשונית והפעלה מחדש מחייבות בדיוק מקור אחד לשורש האמון של genesis: ‏`genesis.expected_hash` או `genesis.expected_hash_file`. תצורות עמיתים שנוצרו אוטומטית משתמשות באפשרות השנייה, המפנה ל־`genesis.expected_hash` לצד הבלוק החתום. שמרו על הקישור הזה בעת העתקת פרופיל שנוצר.

### `genesis.file` {#param-genesis-file}

נתיב הקובץ למטען של בלוק הבראשית החתום, שנוצר באמצעות `kagami genesis sign`. פרופילים שנוצרים בכלי כותבים אותו בדרך כלל כקובץ Norito מסוג `.nrt`.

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

המפתח הציבורי של זוג המפתחות של בלוק הבראשית.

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

קובץ שמכיל את מזהה הרשת, שהוא ערך הגיבוב של בלוק הבראשית החתום. Kagami כותב אותו כשהוא חותם על בלוק הבראשית. הצומת מסרב לפעול אם לבלוק הבראשית שלו או לשרשרת השמורה שלו יש ערך גיבוב אחר.

הצומת זקוק להגדרה הזאת או ל-[`genesis.expected_hash`](#param-genesis-expected-hash) בכל הפעלה.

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

מזהה הרשת עצמו, עבור קובץ שאינו אמור להפנות לקובץ אחר. העתיקו את הערך המלא ש-Kagami כותב, עם הקידומת `hash:` וסכום הביקורת שלו.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

נתיב אופציונלי של מניפסט הבראשית הלא חתום. הצומת משווה אותו לבלוק הבראשית החתום בזמן ההפעלה.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## רשת {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

כתובת לתקשורת p2p לצורכי קונצנזוס (sumeragi) וסנכרון בלוקים (block_sync).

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

כתובת לתקשורת בין עמיתים (חיצונית, כפי שעמיתים אחרים רואים אותה).

תופץ ב-gossip לעמיתים המחוברים, כדי שיוכלו להפיץ אותה לעמיתים אחרים.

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

המספר הגדול ביותר של עמיתים שמקבלים הודעה אחת של סנכרון בלוקים.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

מרווח הזמן בין הודעות סנכרון בלוקים. המרווח הקצר ביותר הוא 100 אלפיות שנייה, ו-`network.block_gossip_max_period_ms` קובע את הארוך ביותר (30 שניות כברירת מחדל).

הפצה תכופה יותר ב-gossip מקצרת את זמן הסנכרון, אבל עלולה להעמיס על הרשת.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

המספר המרבי של עסקאות בהודעת הפצה אחת של אצווה, עד 512.

גודל קטן יותר מאריך את זמן הסנכרון, אבל מועיל כשיש אובדן מנות גבוה.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

משך הזמן עד לשליחה חוזרת של עסקאות ממתינות לעמיתים. עסקה חדשה מועברת מיד ואינה ממתינה לפרק הזמן הזה.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

משך הזמן שאחריו החיבור לעמית נסגר, אם העמית אינו פעיל.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### מגבלות חיבורים וגישה {#network-limits}

| הגדרה | ברירת מחדל | מטרה |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | ללא הגבלה | חיבורי עמיתים נכנסים בו-זמנית |
| `network.max_total_connections` | מגבלה מובנית | כל חיבורי העמיתים בו-זמנית |
| `network.preauth_timeout_ms` | `30_000` | הזמן שיש לחיבור חדש להוכיח את זהותו |
| `network.preauth_max_connections_per_ip` | `8` | חיבורים מכתובת IP אחת שעדיין לא הוכיחו את זהותם |
| `network.dial_timeout_ms` | `5_000` | מגבלת הזמן לניסיון חיבור יוצא אחד |
| `network.allowlist_only` | `false` | קבלת עמיתים רק אם המפתח שלהם נמצא ב-`network.allow_keys` |
| `network.allow_keys`, `network.deny_keys` | ריק | מפתחות ציבוריים של עמיתים שיש לקבל או לדחות |
| `network.allow_cidrs`, `network.deny_cidrs` | ריק | טווחי כתובות IP שיש לקבל או לדחות |
| `network.max_frame_bytes` | כ-32 MiB | ההודעה המוצפנת הגדולה ביותר. Env: `P2P_MAX_FRAME_BYTES` |

### תעבורה וממסרים {#network-transport}

| הגדרה | ברירת מחדל | מטרה |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | השאירו `false`. עמיתים מתחברים ב-TLS מעל TCP, והצומת מסרב לפעול עם `true`. Env: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | שליחת חבילות TCP קטנות ללא השהיה. Env: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | אין | פרוקסי לחיבורי עמיתים יוצאים |
| `network.relay_mode` | `disabled` | העברה עבור עמיתים שאינם יכולים להתחבר זה לזה: `disabled`, `hub`, `spoke` או `assist` |
| `network.relay_hub_addresses` | ריק | רכזות ממסר שצומת `spoke` או `assist` מתחבר אליהן |
| `network.soranet_vpn.enabled` | `false` | שירות ה-VPN של SoraNet. ראו [SoraNet](/he/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

הכתובת ששרת Torii חייב להאזין לה ושאליה הלקוחות שולחים את הבקשות שלהם.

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

המספר המרבי של בתים בגוף בקשה גולמי ש[נקודות הקצה של Torii](/he/reference/torii-endpoints.md) מקבלות.

המגבלה הזאת נועדה למנוע התקפות DOS.

<param-table>
<template #type>

מספר (של בתים)

</template>
<template #default-value>

`64_000_000` (64 מיליון בתים)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

משך הזמן ששאילתה יכולה להישאר במאגר אם לא ניגשים אליה.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

הגבול העליון למספר השאילתות הפעילות.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

הגבול העליון למספר השאילתות הפעילות של משתמש יחיד.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### מגבלות בקשות {#torii-limits}

מגבלות קצב שמסומנות "גבוה מאוד" אינן מאטות שימוש רגיל. קבעו ערכים נמוכים יותר לצומת ציבורי.

| הגדרה | ברירת מחדל | מטרה |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | חיבורי TCP בו-זמנית |
| `torii.transport.http.max_connections_per_ip` | `64` | חיבורי TCP מכתובת IP אחת |
| `torii.transport.http.max_streams_per_client` | `32` | זרמי אירועים וחיבורי WebSocket ללקוח אחד |
| `torii.transport.trusted_proxy_cidrs` | ריק | פרוקסי הפוכים שכותרת ה-`X-Forwarded-For` שלהם נותנת את כתובת הלקוח |
| `torii.preauth_rate_per_ip_per_sec` | גבוה מאוד | בקשות לשנייה מכתובת IP אחת |
| `torii.query_rate_per_authority_per_sec` | גבוה מאוד | שאילתות לשנייה מחשבון אחד |
| `torii.tx_rate_per_authority_per_sec` | גבוה מאוד | עסקאות לשנייה מחשבון אחד |
| `torii.query_max_inflight` | `256` | שאילתות שרצות בו-זמנית |
| `torii.query_heavy_max_inflight` | `64` | שאילתות יקרות שרצות בו-זמנית |
| `torii.app_api_default_list_limit` | `100` | שורות בתגובת רשימה כשהלקוח אינו קובע מגבלה |
| `torii.app_api_max_list_limit` | `500` | מספר השורות המרבי שלקוח יכול לבקש |
| `torii.events_buffer_capacity` | `10_000` | אירועים שנשמרים עבור לקוחות זרם איטיים |
| `torii.ws_message_timeout_ms` | `10_000` | מגבלת הזמן להודעת WebSocket אחת |

### אימות זהות {#torii-auth}

לכותרות הבקשה, ראו [אימות זהות במבט מהיר](/he/reference/torii-endpoints.md#authentication-at-a-glance).

| הגדרה | ברירת מחדל | מטרה |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | קבלת בקשות מפעיל חתומות |
| `torii.operator_signatures.allow_node_key` | `true` | קבלת בקשות שנחתמו במפתח הצומת |
| `torii.operator_signatures.allowed_public_keys` | ריק | מפתחות ציבוריים אחרים של מפעילים |
| `torii.operator_auth.enabled` | `false` | דרישה נוספת לחיבור מפעיל, שמתחיל במפתח גישה (WebAuthn). חיבור כזה אינו מחליף את חתימת הבקשה |
| `torii.operator_auth.tokens` | ריק | אסימונים שיכולים לרשום את מפתח הגישה הראשון |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | אין | הדומיין וכתובות האינטרנט של מפתחות הגישה |
| `torii.app_auth_max_clock_skew_secs` | `60` | הפרש השעונים המותר בבקשות חשבון חתומות |
| `torii.app_auth_nonce_ttl_secs` | `300` | כמה זמן הצומת זוכר ערך חד-פעמי של בקשה. חייב להיות יותר מפי שניים מהפרש השעונים |
| `torii.require_api_token` | `false` | דרישת אסימון API בנקודות הקצה של היישומים |
| `torii.api_tokens` | אין | אסימוני API מקובלים |

### שירותים {#torii-services}

| הגדרה | ברירת מחדל | מטרה |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | קבצים ש-Torii שומר, כגון צרופות ותורים של webhook |
| `torii.transport.https.address` | אין | מאזין HTTPS נוסף. הגדירו גם את `certificate_chain` ואת `private_key` באותה טבלה |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, ריק | דפי אינטרנט בדומיינים אחרים שיכולים לקרוא ל-Torii |
| `torii.mcp.enabled` | `true` | נקודת הקצה `/v1/mcp` לסוכני AI |
| `torii.mcp.profile` | `read_only` | הכלים שסוכנים יכולים להשתמש בהם: `read_only`, `writer` או `operator` |
| `torii.connect.enabled` | `true` | חיבורי ארנק ב-IrohaConnect. Env: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | נקודות קצה של webhook. Env: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | התראות דחיפה לטלפון נייד |
| `torii.iso_bridge.enabled` | `false` | הודעות תשלום ISO 20022. Env: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | בדיקות הוכחה לצרופות ברקע. Env: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | הלקוחות שיכולים להשתמש בגופי Norito. ראו [Norito](/he/reference/norito.md) |
| `torii.account_onboarding` | אין | טבלה שמאפשרת לצומת לשלם על יצירת חשבונות |
| `torii.faucet` | אין | טבלה ששולחת נכסי בדיקה לחשבונות חדשים |

## רישום ביומן {#logger}

### `logger.level` {#param-logger-level}

רמת הפירוט ה*כללית* של היומן (ראו [`logger.filter`](#param-logger-filter) להגדרה מדויקת יותר).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

מחרוזת, הערכים האפשריים:

- `TRACE`: כל האירועים, כולל פעולות ברמה נמוכה.
- `DEBUG`: הודעות ברמת ניפוי שגיאות, שמועילות לאבחון.
- `INFO`: הודעות מידע כלליות.
- `WARN`: אזהרות שמצביעות על בעיות אפשריות.
- `ERROR`: שגיאות שמשבשות את הפעולה הרגילה אבל מאפשרות להמשיך לפעול.

בחרו את הרמה שמתאימה ביותר לשימוש שלכם. לפרטים נוספים על השימוש ברמות יומן שונות, ראו [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels).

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

מסנני יומן מדויקים יותר, בנוסף ל-[`logger.level`](#param-logger-level). מאפשרים להתאים את רמת הפירוט של היומן לכל _יעד_.

<param-table type=string env=LOG_FILTER>
<template #type>

מחרוזת שמורכבת מהנחיה אחת או יותר, מופרדות בפסיקים. לכל הנחיה יכולה להיות _רמת_ פירוט מרבית תואמת, שמפעילה (כלומר _בוחרת_) מקטעי מעקב ואירועים מתאימים. Iroha מחשיבה רמות פחות בררניות (כגון `trace` או `info`) כמפורטות יותר מרמות בררניות יותר (כגון `error` או `warn`).

באופן כללי, תחביר ההנחיות מורכב מכמה חלקים:

```
target[span{field=value}]=level
```

לפרטים נוספים, ראו את [התיעוד של `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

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

::: info שילוב עם [`logger.level`](#param-logger-level)

`logger.filter` פועל _יחד_ עם [`logger.level`](#param-logger-level), ואף אחד מהם אינו מחליף את האחר.

למשל, אם `logger.level` מוגדר כ-`INFO` ו-`logger.filter` מוגדר כ-`iroha_core=debug`, קבוצת המסננים שתתקבל היא `info,iroha_core=debug` (כלומר `info` לכל המודולים ו-`debug` ל-`iroha_core`).

:::

### `logger.format` {#param-logger-format}

פורמט היומנים.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

מחרוזת, הערכים האפשריים:

- `full`: המעצב של ברירת המחדל. כותב לכל אירוע יומן קריא לבני אדם בשורה אחת, ומציג את ההקשר של מקטע המעקב הנוכחי לפני הייצוג המעוצב של האירוע.
- `compact`: וריאנט של מעצב ברירת המחדל, שמותאם לשורות קצרות. השדות מהקשר מקטע המעקב הנוכחי מצורפים לשדות של האירוע המעוצב, שמות מקטעי המעקב אינם מוצגים, ורמת הפירוט מקוצרת לתו אחד.
- `pretty`: כותב יומנים מעוצבים מאוד בכמה שורות, שמותאמים לקריאה של בני אדם. הוא מיועד בעיקר לפיתוח מקומי ולניפוי שגיאות, או ליישומי שורת פקודה, שבהם ניתוח אוטומטי ואחסון קומפקטי של היומנים חשובים פחות מקריאות ומנראות.
- `json`: כותב יומני JSON מופרדים בשורות חדשות. הוא מיועד לסביבת ייצור, במערכות שבהן כלי ניתוח ותצוגה קוראים יומנים מובנים בצורת JSON. פלט ה-JSON אינו מותאם לקריאה של בני אדם.

לפרטים נוספים ולדוגמאות פלט, ראו את [התיעוד של `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html).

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

שימוש בצבעי ANSI בפלט המסוף. `iroha3d` תמיד מחליף את הערך הזה באפשרות [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) שלו, ולכן הגדירו את האפשרות במקום.

## Kura {#kura}

_Kura_ הוא מנוע האחסון הקבוע של Iroha (ביפנית: _מחסן_).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

לכל היותר N הבלוקים האחרונים נשמרים בזיכרון.

בלוקים ישנים יותר מוסרים מהזיכרון, ונטענים מהדיסק אם יש בהם צורך.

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

מצב האתחול של Kura. `strict` הוא המצב הרגיל ומצב ברירת המחדל: הוא מאמת את ההיסטוריה הקנונית, את קובצי השחזור, את אינדקסי העזר ואת חישוב נפח האחסון לפני שהצומת נעשה פעיל.

`fast` הוא מצב חירום של שירות מופחת, שנועד להחזיר את הנראות התפעולית כשביקורת הפעלה מלאה עלולה לגרום להשבתה. הוא דורש אחסון ש-`strict` כבר אתחל, ודור נוכחי של תמונת המצב שמכיל בדיוק חמישה קבצים: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` ו-`snapshot.merkle.json`. חתימת מפעיל עם הפרדת תחומים קושרת את תקציר המטען המוצהר ואת המניפסט שגודלו מוגבל; המניפסט קושר את אורך המטען, את זהות השרשרת והרשת, את הגובה והגיבוב הסופיים, את גיבוב המדיניות של SCCP ואת קיומה של שושלת אתחול. מצב Fast דוחה שושלת אתחול, ודורש את אותו גבול מדויק של סמן, מספר וקצה מתוך Kura העמידה. צמתים של הגרסה הראשונה מקבלים בדיוק את חמשת הקבצים האלה ודוחים כל מספר אחר של קבצים וכל קבוצה אחרת של שמות קבצים.

Fast מונה את חמשת השמות האלה וקושר את קובצי המטען וה־Merkle באמצעות מטא־נתונים, אך אינו קורא, מגבב, מנתח או מפענח את תוכנם. הוא בונה מצב World ו־SORA Nexus מינימלי מהמניפסט החתום, ממפה את קידומת גיבובי Kura המדויקת לקריאה בלבד ומשאיר סגורים את ה־World של תמונת המצב, מערך גיבובי הבלוקים, היסטוריית העסקאות, האינדקסים הנגזרים ויומני ההתאוששות העמידים. ביקורות Merkle וביקורות קנוניות וסמנטיות של תמונת המצב, התאמת היסטוריית הבלוקים/הסופיות/SCCP, התאוששות הגובה הפעיל של Sumeragi, יומני המיזוג והשאילתות, מקורות המניפסט והציות של הנתיבים, ארכיוני SoraFS המגובים ב־Kura, חישוב אחסון רקורסיבי ומנגנוני התאמה של שירותים אופציונליים נשארים דחויים. קבלת עסקאות מקומית, הצעות, הצבעה, כתיבות קנוניות ויצרנים נלווים נשארים מושבתים. Kura עצמו דוחה הפעלת כותב ושינויים עמידים; תורי השמירה העמידה של שרשרת העיבוד ושל FASTPQ דוחים עבודה מיד במקום לשמור או לקודד אותה. ממשקי הקריאה (APIs) של Kura משביתים גם פעולות תיקון וסנכרון לעמידות: נתוני צד זמניים אינם מקודמים, תוצרי נתיבים חסרים אינם מפורסמים ומחסומי התקדמות אינם מסונכרנים לדיסק. Sumeragi ורכילות העסקאות אינם מופעלים. Torii חושף רק פעולות בריאות, חיוּת, מוכנות, עמיתים ותצורה; גרסת API, מצב, מדדים וכל המסלולים הרגילים של מצב והיסטוריה נשארים לא זמינים. המוכנות נשארת לא זמינה עד להפעלה מחדש במצב Strict.

השתמשו ב-`fast` רק בזמן תקרית. כשהשירות יציב, עצרו את הצומת, החזירו את `strict` והפעילו מחדש, כדי שכל הבדיקות ובניות האינדקס שנדחו ירוצו לפני שהעמית חוזר לייצר בלוקים. המצב המהיר אינו דורש את יומן המיזוג הדחוי, ואינו יוצר, מתקן, מקצץ או מייבא אחסון קנוני; הוא מתעלם מסיומות שלא פורסמו ומשלבי שחזור נלווים ממתינים בלי לקרוא או לשנות אותם, ומשאיר אותם לשחזור Strict. שושלת של תמונות מצב שיובאה כגיבובים בלבד נשארת לא זמינה. כשתמונת המצב הנוכחית חסרה או לא תקינה, ההפעלה נכשלת מיד; Fast לעולם אינו עובר לבנייה מחדש מעולם ריק או מהרצה חוזרת של ההיסטוריה.

<param-table default-value=strict>
<template #type>

מחרוזת, הערכים האפשריים:

- `strict`: אימות מלא וייצור בלוקים רגיל
- `fast`: הפעלת חירום מוגבלת; העמית אינו מייצר בלוקים עד להפעלה מחדש במצב Strict

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

מציין את התיקייה[^paths] שבה הבלוקים מאוחסנים.

ראו גם: [`snapshot.store_dir`](#param-snapshot-store-dir).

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

### שימוש בדיסק ועמידות {#kura-durability}

| הגדרה | ברירת מחדל | מטרה |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | נפח הדיסק המרבי לאחסון בלוקים; `0` פירושו ללא הגבלה. Env: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` כותב את הנתונים לדיסק במרווחי זמן קבועים; `always` כותב אותם אחרי כל פעולת כתיבה. Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | המרווח עבור `batched`. Env: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

דגל שמפעיל הדפסה של בלוקים חדשים למסוף.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

בוליאני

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

## תור {#queue}

### `queue.capacity` {#param-queue-capacity}

הגבול העליון למספר העסקאות שממתינות בתור.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

הגבול העליון למספר העסקאות שממתינות בתור עבור משתמש יחיד.

השתמשו באפשרות הזאת כדי להגביל את הקצב.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

העסקה מוסרת אחרי הזמן הזה אם היא עדיין בתור.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### מגבלות תור נוספות {#queue-other}

| הגדרה | ברירת מחדל | מטרה |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | הזיכרון המשוער לעסקאות שבתור |
| `queue.expired_cull_interval_ms` | `1_000` | הזמן בין בדיקות לאיתור עסקאות שתוקפן פג |
| `queue.anonymous_ballots.pending_limit` | `1_024` | קולות אנונימיים של הפרלמנט שנבדקו וממתינים לבלוק. הם אינם נספרים ב-`queue.capacity` |

## Sumeragi {#sumeragi}

Sumeragi הוא מנוע ה[קונצנזוס](/he/blockchain/consensus.md). מצב הקונצנזוס, קצב הבלוקים, הוועדה והקוורום מגיעים מבלוק הבראשית ומספר החשבונות. ההגדרות שכאן שולטות רק בצומת המקומי.

### `sumeragi.role` {#param-sumeragi-role}

מה הצומת עושה בקונצנזוס.

<param-table default-value=validator>
<template #type>

מחרוזת, הערכים האפשריים:

- `validator`: משתתף בבניית בלוקים ובהצבעה
- `observer`: מקבל בלוקים ואינו מצביע

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### בטיחות המפתחות {#sumeragi-key-safety}

אסור למאמת לחתום על שתי הצבעות שונות עבור אותו שלב. הקבצים האלה מונעים זאת אחרי הפעלה מחדש. אל תשחזרו אותם מגיבוי.

| הגדרה | ברירת מחדל | מטרה |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | ליד `kura.store_dir`, בשם `<name>-sumeragi-records` | רישום של מה שכל מפתח קונצנזוס חתם עליו. חייב להיות מחוץ ל-`kura.store_dir` |
| `sumeragi.installation_log` | ליד `kura.store_dir`, בשם `<name>-sumeragi-installation.log` | רישום של המפתחות שהותקנו בצומת הזה. חייב להיות מחוץ ל-`records_dir` |
| `sumeragi.retired_keys` | ריק | מפתחות קונצנזוס ישנים אחרי החלפה. השאירו אותם ברשימה לצמיתות |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | האלגוריתמים המקובלים למפתחות קונצנזוס |
| `sumeragi.keys.activation_lead_blocks` | `1` | המספר הקטן ביותר של בלוקים בין פרסום מפתח חדש לשימוש בו |
| `sumeragi.keys.overlap_grace_blocks` | `8` | מספר הבלוקים שבהם המפתח הישן והמפתח החדש תקפים שניהם |

### דריסת ערכי התזמון {#sumeragi-timing}

הצומת בוחר את הערכים האלה לפי גודל הוועדה. הגדירו ערך רק אחרי שמדדתם בעיה. הצומת בודק את הקבוצה השלמה בזמן ההפעלה.

| הגדרה | עד 9 חברים | 10 חברים ומעלה | מטרה |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | מגבלת הזמן הראשונה למבט |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | מגבלת הזמן הארוכה ביותר למבט |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | הזמן עד שצומת שולח שוב את ההצבעות שלו |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | הזמן בין הודעות סטטוס כשאין פעילות |
| `sumeragi.build_timeout_ms` | `200` | `200` | הזמן שיש למנהיג לבנות בלוק |
| `sumeragi.fetch_retry_ms` | `250` | `500` | הזמן עד לבקשה חוזרת של גוף בלוק חסר |
| `sumeragi.sync_batch` | `64` | `64` | מספר הרשומות בבקשת סנכרון אחת |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | הזמן עד לחזרה על בקשת סנכרון |
| `sumeragi.max_observers` | `64` | `64` | מספר המשקיפים שהצומת עוקב אחריהם |

## SORA Nexus {#nexus}

`[nexus]` מתאר את הנתיבים ואת מרחבי הנתונים של הרשת. בלוק הבראשית החתום קובע את רוב המקטע הזה, ולכן צמתים עם ערכים שונים מסרבים לפעול. שנו אותו רק דרך הקובץ שמשותף לכל הצמתים. ראו [נתיבים ומרחבי נתונים](/he/blockchain/lanes-and-dataspaces.md).

| הגדרה | ברירת מחדל | מטרה |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, ריק | הנתיבים בתחילת הרשת |
| `nexus.dataspace_catalog` | ריק | מרחבי נתונים נוסף על `universal` |
| `nexus.routing_policy` | מובנה | כללים ששולחים עסקה לנתיב |
| `nexus.autoscale.enabled` | `false` | הוספה והסרה של נתיבים כשהעומס משתנה |
| `nexus.registry.manifest_directory` | אין | התיקייה של קובצי מניפסט הנתיבים |
| `nexus.compliance.enabled` | `false` | בדיקת עסקאות הנתיב מול מדיניות |
| `nexus.storage.local_budget_bytes` | אין | נפח הדיסק הכולל לבלוקים, לתמונות מצב ולנתוני SoraFS |

## סליקה פרטית אטומית ב־SORA Nexus {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` מגביל את האחסון ואת הבקשות שצומת אחד משתמש בהם עבור [סליקה פרטית](/he/get-started/atomic-private-settlement.md). ההגדרות האלה אינן מפעילות את התכונה ואינן משנות את מה שהשרשרת מקבלת. המדיניות שבשרשרת קובעת זאת.

| הגדרה | ברירת מחדל | מטרה |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | רשומות סליקה מוצפנות שנשמרות בצומת הזה |
| `sidecar_max_total_bytes` | 3 GiB | הגודל הכולל של הרשומות האלה |
| `sidecar_max_unbound_records_per_sponsor` | `32` | רשומות שמממן אחד יכול להחזיק לפני שהמאמתים מאשרים אותן בתעודה |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | גודל הרשומות שמממן אחד יכול להחזיק לפני שהמאמתים מאשרים אותן בתעודה |
| `max_inflight_requests` | `32` | בקשות מסוג אחד שרצות בו-זמנית |
| `max_inflight_requests_per_account` | `8` | בקשות של חשבון אחד שרצות בו-זמנית |

## תמונת מצב {#snapshot}

המודול הזה אחראי לקריאה ולכתיבה של תמונות מצב של [תצוגת מצב העולם](/he/blockchain/world#world-state-view-wsv).

תמונות מצב שומרות נקודת ביקורת של תצוגת מצב העולם אחרי סריאליזציה, כדי שאפשר יהיה להפעיל עמית מחדש בלי להריץ שוב כל בלוק מ-Kura. Kura נשארת היסטוריית הבלוקים הקבועה ומקור האמת להרצה חוזרת; תמונות מצב הן אמצעי האצה. בהפעלה, Iroha בודקת את המטא-נתונים של תמונת המצב מול השרשרת שהוגדרה והבלוקים השמורים, ורק אז מחליטה אם לטעון תמונת מצב או לעבור להרצה חוזרת.

::: tip מחיקת תמונות מצב

אם משהו אינו תקין במנגנון של תמונות מצב ואתם רוצים להתחיל מדף חלק (בלי תמונות מצב קודמות), אפשר להסיר את התיקייה שמוגדרת ב-[`snapshot.store_dir`](#param-snapshot-store-dir).

:::

### `snapshot.mode` {#param-snapshot-mode}

אופן הפעולה של המנגנון של תמונות מצב.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

מחרוזת, הערכים האפשריים:

- `read_write`: Iroha יוצרת תמונות מצב במרווח שמוגדר ב-[`snapshot.create_every_ms`](#param-snapshot-create-every-ms). בהפעלה, Iroha קוראת תמונת מצב קיימת (אם יש) ומוודאת שהיא מעודכנת ביחס לאחסון הבלוקים.
- `readonly`: דומה ל-`read_write`, אבל Iroha אינה יוצרת תמונות מצב.
- `disabled`: Iroha אינה יוצרת תמונות מצב חדשות ואינה קוראת תמונת מצב קיימת בהפעלה.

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

התדירות של יצירת תמונות מצב.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

התיקייה לשמירת תמונות מצב. אם אתם משנים את `kura.store_dir` ומשמיטים את ההגדרה הזאת, הצומת משתמש בתיקייה `snapshot` שבתוכה.

ראו גם: [`kura.store_dir`](#param-kura-store-dir)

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

### חתימה וגודל {#snapshot-signing}

| הגדרה | ברירת מחדל | מטרה |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | מפתח הצומת | המפתח שחותם על תמונות מצב חדשות |
| `snapshot.verification_public_key` | מפתח הצומת | המפתח שבודק תמונת מצב לפני שהצומת טוען אותה |
| `snapshot.max_payload_bytes` | 1 GiB | תמונת המצב הגדולה ביותר שהצומת טוען |

## טלמטריה {#telemetry}

`telemetry_profile` קובע אילו מדידות הצומת מבצע ואילו נקודות קצה מספקות אותן. המקטע `[telemetry]` נפרד ואופציונלי. הוא שולח נתוני אבחון של העמית לאוסף טלמטריה חיצוני.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

מחרוזת, הערכים האפשריים:

- `disabled`: ללא טלמטריה
- `operator`: נקודות קצה של מדדים וסטטוס
- `extended`: כמו `operator`, ובנוסף מדידות איטיות ומפורטות יותר
- `developer`: כמו `operator`, ובנוסף פלט למפתחים
- `full`: כל מה שהבנייה תומכת בו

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

כתובת ה-URL של WebSocket באוסף הטלמטריה. היא חייבת להתחיל ב-`ws://` או ב-`wss://`.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

משך הזמן המינימלי להמתנה לפני התחברות מחדש.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

המעריך המרבי של 2 שמשמש להגדלת ההשהיה בין התחברויות מחדש.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

נתיב הקובץ שאליו נכתבת טלמטריית הפיתוח

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### התראות ושלמות {#telemetry-other}

| הגדרה | ברירת מחדל | מטרה |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | אין | שליחת התראות לצ'אט ב-Telegram. הגדירו את שתיהן |
| `telemetry.telegram_min_level` | אין | הרמה הנמוכה ביותר שגורמת להתראה, כגון `WARN` |
| `telemetry_integrity.enabled` | `true` | קישור הרשומות המיוצאות באמצעות ערכי גיבוב, כדי שרשומה חסרה תבלוט |
| `telemetry_integrity.state_dir` | אין | התיקייה ששומרת את שרשרת הגיבוב אחרי הפעלה מחדש |

## אחסון והרצה {#storage-and-execution}

| הגדרה | ברירת מחדל | מטרה |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | העברה לדיסק של מצב שאינו בשימוש תכוף |
| `tiered_state.cold_store_root` | אין | התיקייה של המצב הזה |
| `pipeline.workers` | `0` | תהליכונים שמכינים עסקאות; עם `0` הצומת בוחר |
| `pipeline.parallel_apply` | `true` | החלה במקביל של עסקאות שאינן מתנגשות |
| `concurrency.scheduler_max_threads` | `0` | מספר התהליכונים המרבי של המתזמן; `0` משתמש בכל המעבדים. Env: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | שימוש בהאצת חומרה כשהיא זמינה. התוצאות זהות גם בלעדיה |
| `accel.max_gpus` | אין | מספר ה-GPU המרבי שהצומת משתמש בהם; `0` פירושו אף אחד |
| `norito.max_archive_len` | 1 GiB | ארכיון Norito הגדול ביותר שהצומת קורא. Env: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | פקודות מעבד לאלגוריתמי SM: `auto`, `force-enable` או `force-disable`. Env: `CRYPTO_SM_INTRINSICS` |

האלגוריתמים שחשבונות יכולים לחתום בהם מגיעים מבלוק הבראשית, לא מ-`[crypto]`.

## זמן הרשת {#nts}

`[nts]` משווה את השעונים של העמיתים. הוא אינו משנה את הקונצנזוס או את חותמות הזמן של הבלוקים.

| הגדרה | ברירת מחדל | מטרה |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | הזמן בין דגימות השעון |
| `nts.max_offset_ms` | `1_000` | הפרש השעונים שבו הצומת מדווח על בעיה. Env: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` רושם בעיה ביומן; `reject` גם מסרב לעסקאות שתלויות בזמן הרשת. Env: `NTS_ENFORCEMENT_MODE` |

## מקטעי שירותים {#services}

כל אחד מהמקטעים האלה מגדיר שירות אופציונלי אחד. היכנסו לקישור כדי לראות את ההגדרות שהשירות צריך.

| מקטע | ברירת מחדל | מטרה | מידע נוסף |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | כבוי | אחסון קבצים, נעיצה ושער | [SoraFS](/he/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | ללא הגדרת הפעלה או כיבוי; לפי ספר החשבונות | יישומים מתארחים ומכונות וירטואליות של Inrou | [Soracloud](/he/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | פועל | מפתחות וקובצי חיבור להזרמה של Norito | [הזרמה ב-Norito](/he/reference/norito.md#norito-streaming) |
| `[gov]` | קבוע בבלוק הבראשית | נכסי הצבעה, ערבונות, גודלי ועדות ותקופות הצבעה | [ממשל](/he/blockchain/governance.md) |
| `[oracle]` | קבוע בבלוק הבראשית | תגמולים, קנסות ומספרי אישורים של אורקלים | [קוד המקור של התצורה](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | נקבע לפי `confidential.enabled` | נכסים פרטיים ובדיקות הוכחה | [עסקאות אנונימיות](/he/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | כבוי ללא נקודות קצה | שירותים חיצוניים להערכת סיכונים | [ניטור הונאות](/he/guide/security/fraud-monitoring.md) |
| `[sccp]` | פועל | רכיב תחזוקה ללקוחות בין שרשראות | [קוד המקור של התצורה](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` כבוי | קריאות חישוב ונקודות קצה של תוכן | [קוד המקור של התצורה](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
