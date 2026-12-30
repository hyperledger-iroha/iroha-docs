---
translation_locale: fr
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Paramètres de configuration {#configuration-parameters}

Cette page énumère les réglages d’un nœud `iroha3d`. La plupart des nœuds ne définissent que leurs adresses et leurs clés, car tous les autres réglages ont une valeur par défaut. Pour apprendre à écrire et à combiner les fichiers, lisez d’abord [Configurer Iroha](./index.md).

- Un nom comme `torii.address` désigne la clé `address` de la table `[torii]`.
- **Env** indique une variable d’environnement. Un nœud que vous démarrez avec `--config` l’ignore.
- Le nœud rejette un fichier qui contient une clé inconnue.
- Ces réglages sont propres à un seul nœud. Les règles que tous les validateurs doivent partager, comme la cadence des blocs, proviennent du [bloc de genèse](/fr/reference/genesis.md).

Certaines sections de service comptent bien plus de clés que cette page n’en montre. Le [code source de la configuration](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) les définit toutes.

[[toc]]

## Niveau racine {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Nom de la chaîne. Tous les nœuds d’un réseau utilisent la même valeur, et elle doit correspondre au bloc de genèse signé.

Attribuez à `chain` le `ChainId` choisi par l’opérateur. Utilisez de 1 à 128 caractères ASCII en respectant la casse. Commencez et terminez par une lettre ou un chiffre. Entre les deux, vous pouvez aussi utiliser `.`, `_`, `:`, `-`.

Les transactions ne contiennent pas cette valeur. Elles contiennent l’[ID de réseau](#param-genesis-expected-hash), qui est le hash du bloc de genèse ; une transaction signée pour un réseau n’est donc pas valide sur un autre.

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

Clé publique du pair. Ce doit être une clé ML-DSA-65 ou BLS-normal, et tous les validateurs d’un réseau utilisent le même algorithme.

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

Clé privée du pair. Elle doit correspondre à `public_key`.

Définissez exactement un des deux réglages `private_key` et [`private_key_file`](#param-private-key-file). Un fichier de clé garde le secret hors de la configuration.

<param-table env="PRIVATE_KEY">
<template #type>

Chaîne, multihash de clé privée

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

Fichier qui contient la clé privée du pair et rien d’autre. Seul le propriétaire du processus du nœud doit pouvoir le lire.

Lorsque [`data_dir`](#param-data-dir) est défini et qu’aucune clé n’est configurée, le nœud utilise `<data_dir>/secrets/validator.key`.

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

Répertoire du nœud. Les chemins d’état que le fichier ne définit pas sont placés sous `<data_dir>/state/`, et les fichiers de clés sous `<data_dir>/secrets/`. Un chemin relatif part du répertoire du fichier qui le définit.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

Nombre qui sélectionne le préfixe des [adresses de compte](/fr/reference/i105.md). Utilisez `753` pour Minamoto, `369` pour Taira, ou une autre valeur pour votre propre réseau. Tous les nœuds et tous les clients d’un réseau doivent utiliser la même valeur.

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

Liste de pairs de confiance prédéfinis.

Tous doivent utiliser le même algorithme de consensus que ce nœud : ML-DSA-65 ou BLS-normal. Pour chaque validateur, fournissez aussi une entrée [`trusted_peers_pop`](#param-trusted-peers-pop) correspondante.

<param-table env="TRUSTED_PEERS">
<template #type>

Tableau de chaînes de pairs. Utilisez `PUBLIC_KEY@ADDRESS` lorsque l’adresse P2P est connue ; `PUBLIC_KEY` seul est aussi accepté et permet de découvrir l’adresse du pair par la propagation entre pairs.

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

Entrées de preuve de possession des pairs de confiance qui sont validateurs. La preuve montre qu’un validateur détient la clé privée de sa clé publique. Un pair de confiance sans entrée est un observateur : il suit la chaîne, mais ne vote pas.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

Tableau d’objets avec les champs `public_key` et `pop_hex`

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

### Autres réglages racine {#root-other}

| Réglage | Valeur par défaut | Rôle |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | dérivée de la clé du nœud | Clé Ed25519 qui identifie le nœud lors de la négociation du transport SoraNet |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | dérivée de la clé du nœud | Partie privée de cette clé ; définissez-en au plus un |
| `telemetry_profile` | `operator` | Voir [Télémétrie](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | Arrête le nœud lorsque son entrée standard se ferme. Réservé à un programme qui supervise le nœud |

## Genèse {#genesis}

Le premier démarrage comme les redémarrages exigent exactement une source de racine de confiance de genèse : `genesis.expected_hash` ou `genesis.expected_hash_file`. Les configurations de pairs générées utilisent la seconde, qui pointe vers `genesis.expected_hash` à côté du bloc signé. Conservez cette liaison lorsque vous copiez un profil généré.

### `genesis.file` {#param-genesis-file}

Chemin du fichier de la charge utile du bloc de genèse signé, générée par `kagami genesis sign`. Les profils générés l’écrivent en général sous forme de fichier Norito `.nrt`.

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

Clé publique de la paire de clés de genèse.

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

Fichier qui contient l’ID de réseau, c’est-à-dire le hash du bloc de genèse signé. Kagami l’écrit lorsqu’il signe la genèse. Le nœud refuse de démarrer si son bloc de genèse ou sa chaîne stockée a un hash différent.

Le nœud a besoin de ce réglage ou de [`genesis.expected_hash`](#param-genesis-expected-hash) à chaque démarrage.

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

L’ID de réseau lui-même, pour un fichier qui ne doit pas en référencer un autre. Copiez la valeur complète écrite par Kagami, avec son préfixe `hash:` et sa somme de contrôle.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Chemin facultatif du manifeste de genèse non signé. Le nœud le compare au bloc de genèse signé au démarrage.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Réseau {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Adresse de communication p2p pour le consensus (sumeragi) et la synchronisation des blocs (block_sync).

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

Adresse pair à pair (externe, telle que la voient les autres pairs).

Elle est propagée aux pairs connectés afin qu’ils puissent la propager à leur tour à d’autres pairs.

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

Nombre maximal de pairs qui reçoivent un même message de synchronisation de blocs.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

Intervalle entre les messages de synchronisation de blocs. L’intervalle le plus court est de 100 millisecondes, et `network.block_gossip_max_period_ms` fixe le plus long (30 secondes par défaut).

Une propagation plus fréquente raccourcit le temps de synchronisation, mais peut surcharger le réseau.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Nombre maximal de transactions dans un message de propagation par lot, jusqu’à 512.

Une taille plus petite allonge le temps de synchronisation, mais elle est utile en cas de forte perte de paquets.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Période de renvoi aux pairs des transactions en attente. Une nouvelle transaction est transmise immédiatement et n’attend pas cette période.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Durée au bout de laquelle la connexion avec un pair est fermée si ce pair est inactif.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Limites de connexion et accès {#network-limits}

| Réglage | Valeur par défaut | Rôle |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | aucune limite | Connexions entrantes de pairs simultanées |
| `network.max_total_connections` | limite intégrée | Total des connexions de pairs simultanées |
| `network.preauth_timeout_ms` | `30_000` | Délai accordé à une nouvelle connexion pour prouver son identité |
| `network.preauth_max_connections_per_ip` | `8` | Connexions depuis une même adresse IP qui n’ont pas encore prouvé leur identité |
| `network.dial_timeout_ms` | `5_000` | Délai maximal d’une tentative de connexion sortante |
| `network.allowlist_only` | `false` | N’accepter que les pairs dont la clé figure dans `network.allow_keys` |
| `network.allow_keys`, `network.deny_keys` | vide | Clés publiques des pairs à accepter ou à refuser |
| `network.allow_cidrs`, `network.deny_cidrs` | vide | Plages d’adresses IP à accepter ou à refuser |
| `network.max_frame_bytes` | environ 32 MiB | Taille maximale d’un message chiffré. Env : `P2P_MAX_FRAME_BYTES` |

### Transport et relais {#network-transport}

| Réglage | Valeur par défaut | Rôle |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | Conservez `false`. Les pairs se connectent en TLS sur TCP, et le nœud refuse de démarrer avec `true`. Env : `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Envoyer sans délai les petits paquets TCP. Env : `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | aucun | Proxy pour les connexions sortantes vers les pairs |
| `network.relay_mode` | `disabled` | Transmission pour les pairs qui ne peuvent pas se connecter entre eux : `disabled`, `hub`, `spoke` ou `assist` |
| `network.relay_hub_addresses` | vide | Concentrateurs de relais auxquels se connecte un nœud `spoke` ou `assist` |
| `network.soranet_vpn.enabled` | `false` | Service VPN de SoraNet. Voir [SoraNet](/fr/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Adresse sur laquelle le serveur Torii doit écouter et à laquelle les clients envoient leurs requêtes.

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

Nombre maximal d’octets d’un corps de requête brut accepté par les [points de terminaison Torii](/fr/reference/torii-endpoints.md).

Cette limite sert à prévenir les attaques DOS.

<param-table>
<template #type>

Nombre (d’octets)

</template>
<template #default-value>

`64_000_000` (64 millions d’octets)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

Durée pendant laquelle une requête peut rester en mémoire si personne n’y accède.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

Limite supérieure du nombre de requêtes actives.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

Limite supérieure du nombre de requêtes actives pour un seul utilisateur.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### Limites des requêtes {#torii-limits}

Les limites de débit indiquées comme « très élevée » ne ralentissent pas l’usage normal. Définissez des valeurs plus basses pour un nœud public.

| Réglage | Valeur par défaut | Rôle |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Connexions TCP simultanées |
| `torii.transport.http.max_connections_per_ip` | `64` | Connexions TCP depuis une même adresse IP |
| `torii.transport.http.max_streams_per_client` | `32` | Flux d’événements et sessions WebSocket pour un même client |
| `torii.transport.trusted_proxy_cidrs` | vide | Proxys inverses dont l’en-tête `X-Forwarded-For` donne l’adresse du client |
| `torii.preauth_rate_per_ip_per_sec` | très élevée | Requêtes reçues par seconde depuis une même adresse IP |
| `torii.query_rate_per_authority_per_sec` | très élevée | Requêtes sur le registre par seconde depuis un même compte |
| `torii.tx_rate_per_authority_per_sec` | très élevée | Transactions par seconde depuis un même compte |
| `torii.query_max_inflight` | `256` | Requêtes sur le registre exécutées simultanément |
| `torii.query_heavy_max_inflight` | `64` | Requêtes coûteuses sur le registre exécutées simultanément |
| `torii.app_api_default_list_limit` | `100` | Lignes d’une réponse de liste lorsque le client ne fixe pas de limite |
| `torii.app_api_max_list_limit` | `500` | Nombre maximal de lignes qu’un client peut demander |
| `torii.events_buffer_capacity` | `10_000` | Événements conservés pour les clients de flux lents |
| `torii.ws_message_timeout_ms` | `10_000` | Délai maximal pour un message WebSocket |

### Authentification {#torii-auth}

Pour les en-têtes de requête, voir [Authentification en bref](/fr/reference/torii-endpoints.md#authentication-at-a-glance).

| Réglage | Valeur par défaut | Rôle |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | Accepter les requêtes d’opérateur signées |
| `torii.operator_signatures.allow_node_key` | `true` | Accepter les requêtes signées avec la clé du nœud |
| `torii.operator_signatures.allowed_public_keys` | vide | Autres clés publiques d’opérateur |
| `torii.operator_auth.enabled` | `false` | Exiger en plus une session d’opérateur, qui s’ouvre avec une clé d’accès (WebAuthn). Une session ne remplace pas la signature de la requête |
| `torii.operator_auth.tokens` | vide | Jetons qui permettent d’enregistrer la première clé d’accès |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | aucun | Domaine et adresses web pour les clés d’accès |
| `torii.app_auth_max_clock_skew_secs` | `60` | Écart d’horloge autorisé pour les requêtes de compte signées |
| `torii.app_auth_nonce_ttl_secs` | `300` | Durée pendant laquelle le nœud se souvient du nonce d’une requête. Doit dépasser le double de l’écart d’horloge |
| `torii.require_api_token` | `false` | Exiger un jeton d’API pour les routes d’application |
| `torii.api_tokens` | aucun | Jetons d’API acceptés |

### Services {#torii-services}

| Réglage | Valeur par défaut | Rôle |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Fichiers que Torii conserve, comme les pièces jointes et les files d’attente de webhooks |
| `torii.transport.https.address` | aucun | Écouteur HTTPS supplémentaire. Définissez aussi `certificate_chain` et `private_key` dans la même table |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, vide | Pages web d’autres domaines autorisées à appeler Torii |
| `torii.mcp.enabled` | `true` | Route `/v1/mcp` pour les agents d’IA |
| `torii.mcp.profile` | `read_only` | Outils que les agents peuvent utiliser : `read_only`, `writer` ou `operator` |
| `torii.connect.enabled` | `true` | Sessions de portefeuille IrohaConnect. Env : `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Routes de webhook. Env : `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Notifications push sur mobile |
| `torii.iso_bridge.enabled` | `false` | Messages de paiement ISO 20022. Env : `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Vérification des preuves des pièces jointes en arrière-plan. Env : `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Clients autorisés à utiliser des corps Norito. Voir [Norito](/fr/reference/norito.md) |
| `torii.account_onboarding` | aucun | Table qui permet au nœud de payer la création de comptes |
| `torii.faucet` | aucun | Table qui envoie des actifs de test aux nouveaux comptes |

## Journalisation {#logger}

### `logger.level` {#param-logger-level}

Niveau de détail _général_ de la journalisation (voir [`logger.filter`](#param-logger-filter) pour une configuration plus fine).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

Chaîne, valeurs possibles :

- `TRACE` : tous les événements, y compris les opérations de bas niveau.
- `DEBUG` : messages de débogage, utiles pour les diagnostics.
- `INFO` : messages d’information généraux.
- `WARN` : avertissements qui signalent des problèmes potentiels.
- `ERROR` : erreurs qui perturbent le fonctionnement normal mais permettent de continuer.

Choisissez le niveau qui convient le mieux à votre cas d’usage. Consultez [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) pour plus de détails sur l’utilisation des différents niveaux de journalisation.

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

Filtres de journalisation plus fins, en complément de [`logger.level`](#param-logger-level). Ils permettent d’adapter le niveau de détail de la journalisation pour chaque _cible_.

<param-table type=string env=LOG_FILTER>
<template #type>

Chaîne composée d’une ou de plusieurs directives séparées par des virgules. Chaque directive peut avoir un _niveau_ de détail maximal correspondant, qui active (c’est-à-dire _sélectionne_) les spans et les événements concernés. Iroha considère que les niveaux moins exclusifs (comme `trace` ou `info`) sont plus détaillés que les niveaux plus exclusifs (comme `error` ou `warn`).

Dans l’ensemble, la syntaxe des directives comporte plusieurs parties :

```
target[span{field=value}]=level
```

Pour plus de détails, voir la [documentation de `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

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

::: info Combinaison avec [`logger.level`](#param-logger-level)

`logger.filter` agit _conjointement_ avec [`logger.level`](#param-logger-level), et aucun des deux ne remplace l’autre.

Par exemple, si `logger.level` vaut `INFO` et `logger.filter` vaut `iroha_core=debug`, l’ensemble de filtres obtenu est `info,iroha_core=debug` (c’est-à-dire `info` pour tous les modules et `debug` pour `iroha_core`).

:::

### `logger.format` {#param-logger-format}

Format des journaux.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

Chaîne, valeurs possibles :

- `full` : format par défaut. Il émet pour chaque événement une ligne de journal lisible, avec le contexte du span actuel affiché avant la représentation mise en forme de l’événement.
- `compact` : variante du format par défaut, optimisée pour des lignes courtes. Les champs du contexte du span actuel sont ajoutés à ceux de l’événement mis en forme, et les noms des spans ne sont pas affichés ; le niveau de détail est abrégé en un seul caractère.
- `pretty` : émet des journaux très mis en forme, sur plusieurs lignes, optimisés pour la lecture humaine. Ce format est surtout destiné au développement et au débogage en local, ou aux applications en ligne de commande, lorsque l’analyse automatisée et le stockage compact des journaux comptent moins que la lisibilité et l’aspect visuel.
- `json` : produit des journaux JSON séparés par des sauts de ligne. Ce format est destiné à la production, avec des systèmes où des outils d’analyse et de visualisation consomment les journaux structurés en JSON. La sortie JSON n’est pas optimisée pour la lecture humaine.

Pour plus de détails et des exemples de sortie, voir la [documentation de `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html).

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

Utilise les couleurs ANSI dans la sortie du terminal. `iroha3d` remplace toujours cette valeur par son option [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors) ; définissez donc plutôt l’option.

## Kura {#kura}

_Kura_ est le moteur de stockage persistant d’Iroha (_entrepôt_ en japonais).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

Au plus N derniers blocs sont conservés en mémoire.

Les blocs plus anciens sont retirés de la mémoire et chargés depuis le disque en cas de besoin.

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

Mode d’initialisation de Kura. `strict` est le mode normal et par défaut : il valide l’historique canonique, les artefacts de récupération, les index auxiliaires et la comptabilité du stockage avant que le nœud devienne actif.

`fast` est un mode de service dégradé d’urgence, qui sert à rétablir la visibilité opérationnelle lorsqu’un audit de démarrage complet risquerait de provoquer une interruption. Il exige un stockage déjà initialisé par `strict` et une génération d’instantané actuelle contenant exactement cinq artefacts : `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` et `snapshot.merkle.json`. Une signature d’opérateur à séparation de domaine lie l’empreinte annoncée de la charge utile et le manifeste borné ; le manifeste lie la longueur de la charge utile, l’identité de la chaîne et du réseau, la hauteur et le hash terminaux, le hash de politique SCCP et la présence d’une lignée d’amorçage. Fast rejette une lignée d’amorçage et exige de Kura, dans son état durable, exactement la même frontière de marqueur, de nombre et d’extrémité. Les nœuds de la première version acceptent exactement ces cinq artefacts et rejettent tout autre nombre d’artefacts ou ensemble de noms de fichiers.

Le mode Fast inventorie ces cinq noms et lie par métadonnées les fichiers de charge utile et de Merkle, mais il ne lit, ne hache, n'analyse ni ne décode leur contenu. Il construit un état World et SORA Nexus minimal à partir du manifeste signé, mappe en lecture seule le préfixe exact des empreintes de Kura et laisse fermés le World de l'instantané, le tableau des empreintes de blocs, l'historique des transactions, les index dérivés et les journaux de reprise durables. Les audits Merkle, canoniques et sémantiques des instantanés, la réconciliation historique des blocs, de la finalité et de SCCP, la reprise de la hauteur active de Sumeragi, les journaux de fusion et de requêtes, les sources de manifeste et de conformité des voies, les archives SoraFS adossées à Kura, la comptabilité récursive du stockage et les réconciliateurs des services facultatifs restent différés. L'admission des transactions locales, les propositions, le vote, les écritures canoniques et les producteurs auxiliaires restent désactivés. Kura refuse lui-même le démarrage d'un processus d'écriture et les modifications durables ; les files de persistance du pipeline et de FASTPQ rejettent immédiatement le travail au lieu de le conserver ou de l'encoder. Les APIs de lecture de Kura désactivent aussi la réparation et la synchronisation de durabilité : les fichiers auxiliaires temporaires ne sont pas promus, les artefacts de voie manquants ne sont pas publiés et les barrières de progression ne sont pas synchronisées par fsync. Sumeragi et la diffusion des transactions ne sont pas lancés. Torii expose uniquement les opérations de santé, de vivacité, de préparation, de pairs et de configuration ; la version d'API, l'état, les métriques et toutes les routes ordinaires d'état et d'historique restent indisponibles. La préparation reste indisponible jusqu'à un redémarrage en mode Strict.

N’utilisez `fast` que pour un incident. Une fois le service stable, arrêtez le nœud, rétablissez `strict` et redémarrez, afin que chaque vérification différée et chaque reconstruction d’index s’exécute avant que le pair ne recommence à produire des blocs. Le mode Fast n’exige pas le journal de fusion différé et ne crée, ne répare, ne tronque et n’importe aucun stockage canonique ; les suffixes non publiés et les étapes de récupération auxiliaires en attente sont ignorés, sans être lus ni modifiés, puis laissés à la récupération Strict. La lignée d’instantané importée qui ne contient que des hashs reste indisponible. Un instantané actuel absent ou non valide provoque un échec immédiat ; Fast ne se replie jamais sur une reconstruction à partir d’un monde vide ou par rejeu de l’historique.

<param-table default-value=strict>
<template #type>

Chaîne, valeurs possibles :

- `strict` : validation complète et production normale de blocs
- `fast` : démarrage d’urgence limité ; le pair ne produit aucun bloc jusqu’à un redémarrage en mode Strict

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Indique le répertoire[^paths] où les blocs sont stockés.

Voir aussi : [`snapshot.store_dir`](#param-snapshot-store-dir).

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

### Utilisation du disque et durabilité {#kura-durability}

| Réglage | Valeur par défaut | Rôle |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Espace disque maximal pour le stockage des blocs ; `0` signifie aucune limite. Env : `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` écrit les données sur le disque à intervalle régulier ; `always` les écrit après chaque opération. Env : `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | Intervalle pour `batched`. Env : `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Indicateur qui active l’affichage des nouveaux blocs dans la console.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Booléen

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

## File d’attente {#queue}

### `queue.capacity` {#param-queue-capacity}

Limite supérieure du nombre de transactions en attente dans la file d’attente.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

Limite supérieure du nombre de transactions en attente dans la file d’attente pour un seul utilisateur.

Utilisez cette option pour limiter le débit.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

La transaction est abandonnée après ce délai si elle se trouve encore dans la file d’attente.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Autres limites de la file d’attente {#queue-other}

| Réglage | Valeur par défaut | Rôle |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Mémoire estimée pour les transactions en file d’attente |
| `queue.expired_cull_interval_ms` | `1_000` | Intervalle entre les recherches de transactions expirées |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Bulletins de vote anonymes du Parlement, déjà vérifiés, qui attendent un bloc. Ils n’utilisent pas `queue.capacity` |

## Sumeragi {#sumeragi}

Sumeragi est le moteur de [consensus](/fr/blockchain/consensus.md). Le mode de consensus, la cadence des blocs, le comité et le quorum proviennent de la genèse et du registre. Les réglages présentés ici ne contrôlent que le nœud local.

### `sumeragi.role` {#param-sumeragi-role}

Ce que fait le nœud dans le consensus.

<param-table default-value=validator>
<template #type>

Chaîne, valeurs possibles :

- `validator` : participe à la construction des blocs et au vote
- `observer` : reçoit les blocs et ne vote pas

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Sûreté des clés {#sumeragi-key-safety}

Un validateur ne doit jamais signer deux votes différents pour la même étape. Ces fichiers l’empêchent après un redémarrage. Ne les restaurez pas à partir d’une sauvegarde.

| Réglage | Valeur par défaut | Rôle |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | à côté de `kura.store_dir`, sous le nom `<name>-sumeragi-records` | Enregistrement de ce que chaque clé de consensus a signé. Doit se trouver hors de `kura.store_dir` |
| `sumeragi.installation_log` | à côté de `kura.store_dir`, sous le nom `<name>-sumeragi-installation.log` | Enregistrement des clés installées sur ce nœud. Doit se trouver hors de `records_dir` |
| `sumeragi.retired_keys` | vide | Anciennes clés de consensus après une rotation. Conservez-les dans la liste de façon permanente |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Algorithmes de clé de consensus acceptés |
| `sumeragi.keys.activation_lead_blocks` | `1` | Nombre minimal de blocs entre la publication d’une nouvelle clé et son utilisation |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Nombre de blocs pendant lesquels l’ancienne et la nouvelle clé sont toutes deux valides |

### Remplacement des délais {#sumeragi-timing}

Le nœud choisit ces valeurs selon la taille du comité. N’en définissez une qu’après avoir mesuré un problème. Le nœud vérifie l’ensemble complet au démarrage.

| Réglage | Jusqu’à 9 membres | 10 membres ou plus | Rôle |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Premier délai maximal d’une vue |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Délai maximal le plus long d’une vue |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Délai avant qu’un nœud renvoie ses votes |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Intervalle entre les messages de statut en période d’inactivité |
| `sumeragi.build_timeout_ms` | `200` | `200` | Temps accordé à un leader pour construire un bloc |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Délai avant de redemander un corps de bloc manquant |
| `sumeragi.sync_batch` | `64` | `64` | Entrées dans une requête de synchronisation |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Délai avant de répéter une requête de synchronisation |
| `sumeragi.max_observers` | `64` | `64` | Nombre d’observateurs que le nœud suit |

## SORA Nexus {#nexus}

`[nexus]` décrit les voies et les espaces de données du réseau. La genèse signée fixe la plus grande partie de cette section ; les nœuds dont les valeurs diffèrent refusent donc de démarrer. Ne la modifiez que dans le fichier partagé par tous les nœuds. Voir [Voies et espaces de données](/fr/blockchain/lanes-and-dataspaces.md).

| Réglage | Valeur par défaut | Rôle |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, vide | Voies au démarrage du réseau |
| `nexus.dataspace_catalog` | vide | Espaces de données autres que `universal` |
| `nexus.routing_policy` | intégrée | Règles qui dirigent une transaction vers une voie |
| `nexus.autoscale.enabled` | `false` | Ajouter et retirer des voies selon la charge |
| `nexus.registry.manifest_directory` | aucun | Répertoire des fichiers de manifeste de voie |
| `nexus.compliance.enabled` | `false` | Vérifier les transactions des voies par rapport à une politique |
| `nexus.storage.local_budget_bytes` | aucun | Espace disque total pour les blocs, les instantanés d’état et les données SoraFS |

## Règlement privé atomique de SORA Nexus {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` limite le stockage et les requêtes qu’un nœud consacre au [règlement privé](/fr/get-started/atomic-private-settlement.md). Ces réglages n’activent pas la fonctionnalité et ne changent pas ce que la chaîne accepte. C’est la politique sur la chaîne qui en décide.

| Réglage | Valeur par défaut | Rôle |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Enregistrements de règlement chiffrés conservés sur ce nœud |
| `sidecar_max_total_bytes` | 3 GiB | Taille totale de ces enregistrements |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Nombre d’enregistrements qu’un sponsor peut détenir avant que les validateurs les certifient |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Taille des enregistrements qu’un sponsor peut détenir avant que les validateurs les certifient |
| `max_inflight_requests` | `32` | Requêtes d’un même type exécutées simultanément |
| `max_inflight_requests_per_account` | `8` | Requêtes d’un même compte exécutées simultanément |

## Instantané {#snapshot}

Ce module lit et écrit les instantanés de la [vue de l’état mondial](/fr/blockchain/world#world-state-view-wsv).

Les instantanés stockent un point de contrôle sérialisé de la vue de l’état mondial, afin qu’un pair puisse redémarrer sans rejouer tous les blocs de Kura. Kura reste l’historique durable des blocs et la source de référence du rejeu ; les instantanés sont un moyen d’accélération. Au démarrage, Iroha compare les métadonnées de l’instantané à la chaîne configurée et aux blocs stockés avant de décider de charger un instantané ou de se replier sur le rejeu.

::: tip Effacer les instantanés

Si le système d’instantanés présente un problème et que vous voulez repartir de zéro (pour les instantanés), vous pouvez supprimer le répertoire indiqué par [`snapshot.store_dir`](#param-snapshot-store-dir).

:::

### `snapshot.mode` {#param-snapshot-mode}

Mode de fonctionnement du système d’instantanés.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

Chaîne, valeurs possibles :

- `read_write` : Iroha crée des instantanés à la période indiquée par [`snapshot.create_every_ms`](#param-snapshot-create-every-ms). Au démarrage, Iroha lit l’instantané existant, s’il y en a un, et vérifie qu’il est à jour par rapport au stockage des blocs.
- `readonly` : comme `read_write`, mais Iroha ne crée aucun instantané.
- `disabled` : Iroha ne crée pas de nouveaux instantanés et n’en lit aucun au démarrage.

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

Fréquence des instantanés.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Répertoire où stocker les instantanés. Si vous modifiez `kura.store_dir` sans définir ce réglage, le nœud utilise le répertoire `snapshot` qui s’y trouve.

Voir aussi : [`kura.store_dir`](#param-kura-store-dir)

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

### Signature et taille {#snapshot-signing}

| Réglage | Valeur par défaut | Rôle |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | clé du nœud | Clé qui signe les nouveaux instantanés |
| `snapshot.verification_public_key` | clé du nœud | Clé qui vérifie un instantané avant que le nœud le charge |
| `snapshot.max_payload_bytes` | 1 GiB | Taille maximale d’un instantané chargé par le nœud |

## Télémétrie {#telemetry}

`telemetry_profile` détermine les mesures que le nœud effectue et les routes qui les servent. La section `[telemetry]` est distincte et facultative. Elle envoie les diagnostics du pair à un collecteur de télémétrie externe.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

Chaîne, valeurs possibles :

- `disabled` : aucune télémétrie
- `operator` : routes de métriques et de statut
- `extended` : `operator`, avec des mesures plus lentes et plus détaillées
- `developer` : `operator`, avec des sorties pour les développeurs
- `full` : tout ce que le build prend en charge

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

URL WebSocket du collecteur de télémétrie. Elle doit commencer par `ws://` ou `wss://`.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

Durée minimale à attendre avant une reconnexion.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

Exposant maximal de 2 utilisé pour augmenter le délai entre les reconnexions.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

Chemin du fichier dans lequel écrire la télémétrie de développement (dev-telemetry)

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Alertes et intégrité {#telemetry-other}

| Réglage | Valeur par défaut | Rôle |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | aucun | Envoyer des alertes dans une discussion Telegram. Définissez les deux |
| `telemetry.telegram_min_level` | aucun | Niveau le plus bas qui provoque une alerte, comme `WARN` |
| `telemetry_integrity.enabled` | `true` | Relier par des hashs les enregistrements exportés, afin qu’un enregistrement manquant soit visible |
| `telemetry_integrity.state_dir` | aucun | Répertoire qui conserve la chaîne de hashs après un redémarrage |

## Stockage et exécution {#storage-and-execution}

| Réglage | Valeur par défaut | Rôle |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Déplacer sur le disque l’état rarement utilisé |
| `tiered_state.cold_store_root` | aucun | Répertoire de cet état |
| `pipeline.workers` | `0` | Threads qui préparent les transactions ; `0` laisse le nœud choisir |
| `pipeline.parallel_apply` | `true` | Appliquer en parallèle les transactions sans conflit |
| `concurrency.scheduler_max_threads` | `0` | Nombre maximal de threads de l’ordonnanceur ; `0` utilise tous les processeurs. Env : `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Utiliser l’accélération matérielle lorsqu’elle est disponible. Les résultats sont identiques sans elle |
| `accel.max_gpus` | aucun | Nombre maximal de GPU que le nœud utilise ; `0` n’en utilise aucun |
| `norito.max_archive_len` | 1 GiB | Taille maximale d’une archive Norito lue par le nœud. Env : `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | Instructions du processeur pour les algorithmes SM : `auto`, `force-enable` ou `force-disable`. Env : `CRYPTO_SM_INTRINSICS` |

Les algorithmes avec lesquels les comptes peuvent signer proviennent de la genèse, et non de `[crypto]`.

## Heure du réseau {#nts}

`[nts]` compare les horloges des pairs. Cette section ne modifie ni le consensus ni les horodatages des blocs.

| Réglage | Valeur par défaut | Rôle |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Intervalle entre les relevés d’horloge |
| `nts.max_offset_ms` | `1_000` | Écart d’horloge à partir duquel le nœud signale un problème. Env : `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` consigne un problème dans le journal ; `reject` refuse en plus les transactions qui dépendent de l’heure du réseau. Env : `NTS_ENFORCEMENT_MODE` |

## Sections des services {#services}

Chacune de ces sections configure un service facultatif. Suivez le lien pour connaître les réglages dont le service a besoin.

| Section | Valeur par défaut | Rôle | Pour en savoir plus |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | Désactivé | Stockage de fichiers, épinglage et passerelle | [SoraFS](/fr/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Aucun réglage d’activation ; suit le registre | Applications hébergées et machines virtuelles Inrou | [Soracloud](/fr/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Activé | Clés et fichiers de session pour le streaming Norito | [Norito Streaming](/fr/reference/norito.md#norito-streaming) |
| `[gov]` | Fixé par la genèse | Actifs de vote, cautions, tailles des comités et périodes de vote | [Gouvernance](/fr/blockchain/governance.md) |
| `[oracle]` | Fixé par la genèse | Récompenses, pénalités et nombres d’approbations des oracles | [Code source de la configuration](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | Défini par `confidential.enabled` | Actifs privés et vérification des preuves | [Transactions anonymes](/fr/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | Désactivé sans point de terminaison | Services externes d’évaluation des risques | [Surveillance de la fraude](/fr/guide/security/fraud-monitoring.md) |
| `[sccp]` | Activé | Service qui tient à jour les clients interchaînes | [Code source de la configuration](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` est désactivé | Appels de calcul et routes de contenu | [Code source de la configuration](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
