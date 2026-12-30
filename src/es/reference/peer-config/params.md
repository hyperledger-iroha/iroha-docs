---
translation_locale: es
translation_source: /reference/peer-config/params.md
translation_source_hash: 4182a33e7a7cea698e811beecde6af0cf763966b0fbc34fdfe9fef0c9086d9ee
translation_status: machine-validated
translation_engine: bing-translator-llm+reviewed-delta+claude-opus-5-6

outline: [2, 3]
---

<script setup>
import ParamTable from './ParamTable.vue';
</script>

# Parámetros de configuración {#configuration-parameters}

En esta página se enumeran los ajustes de un nodo `iroha3d`. La mayoría de los nodos solo definen sus direcciones y claves, porque todos los demás ajustes tienen un valor predeterminado. Para aprender a escribir y combinar los archivos, lee primero [Configurar Iroha](./index.md).

- Un nombre como `torii.address` significa la clave `address` de la tabla `[torii]`.
- **Env** indica una variable de entorno. Un nodo que inicias con `--config` la ignora.
- El nodo rechaza un archivo que contenga una clave desconocida.
- Estos ajustes son locales de un nodo. Las reglas que todos los validadores deben compartir, como la cadencia de bloques, proceden del [bloque génesis](/es/reference/genesis.md).

Algunas secciones de servicios tienen muchas más claves de las que muestra esta página. El [código fuente de la configuración](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) las define todas.

[[toc]]

## Nivel raíz {#root}

### `chain` <Badge text="required" /> {#param-chain-id}

Nombre de la cadena. Todos los nodos de una red usan el mismo valor, que debe coincidir con el bloque génesis firmado.

Asigna a `chain` el `ChainId` elegido por el operador. Usa de 1 a 128 caracteres ASCII y respeta las mayúsculas y minúsculas. Empieza y termina con una letra o un dígito. Entre ambos también puedes usar `.`, `_`, `:`, `-`.

Las transacciones no contienen este valor. Contienen el [ID de red](#param-genesis-expected-hash), que es el hash del bloque génesis, de modo que una transacción firmada para una red no es válida en otra.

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

Clave pública del nodo. Debe ser una clave ML-DSA-65 o BLS-normal, y todos los validadores de una red usan el mismo algoritmo.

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

Clave privada del nodo. Debe corresponder a `public_key`.

Define exactamente uno de los dos ajustes, `private_key` o [`private_key_file`](#param-private-key-file). Un archivo de clave mantiene el secreto fuera de la configuración.

<param-table env="PRIVATE_KEY">
<template #type>

Cadena, multihash de clave privada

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

Archivo que contiene la clave privada del nodo y nada más. Solo el propietario del proceso del nodo debería poder leerlo.

Cuando [`data_dir`](#param-data-dir) está definido y no se ha configurado ninguna clave, el nodo usa `<data_dir>/secrets/validator.key`.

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

Directorio del nodo. Las rutas de estado que el archivo no define se colocan en `<data_dir>/state/`, y los archivos de clave, en `<data_dir>/secrets/`. Una ruta relativa parte del directorio del archivo que la define.

<param-table type="file-path" />

::: code-group

```toml [Config File]
data_dir = "."
```

:::

### `chain_discriminant` {#param-chain-discriminant}

Número que selecciona el prefijo de las [direcciones de cuenta](/es/reference/i105.md). Usa `753` para Minamoto, `369` para Taira u otro valor para tu propia red. Todos los nodos y clientes de una red deben usar el mismo valor.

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

Lista de nodos de confianza predefinidos.

Todos deben usar el mismo algoritmo de consenso que este nodo: ML-DSA-65 o BLS-normal. Para cada validador, proporciona también la entrada correspondiente de [`trusted_peers_pop`](#param-trusted-peers-pop).

<param-table env="TRUSTED_PEERS">
<template #type>

Array de cadenas de nodo. Usa `PUBLIC_KEY@ADDRESS` cuando se conozca la dirección P2P; también se acepta `PUBLIC_KEY` sin dirección, lo que permite descubrir la dirección del nodo mediante la propagación entre nodos.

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

Entradas de prueba de posesión de los nodos de confianza que son validadores. La prueba demuestra que un validador tiene la clave privada de su clave pública. Un nodo de confianza sin entrada es un observador: sigue la cadena, pero no vota.

<param-table env="TRUSTED_PEERS_POP">
<template #type>

Array de objetos con los campos `public_key` y `pop_hex`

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

### Otros ajustes de nivel raíz {#root-other}

| Ajuste | Valor predeterminado | Propósito |
| --------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------- |
| `soranet_transport_public_key` | derivado de la clave del nodo | Clave Ed25519 que identifica al nodo en el protocolo de enlace del transporte de SoraNet |
| `soranet_transport_private_key`, `soranet_transport_private_key_file` | derivado de la clave del nodo | Mitad privada de esa clave; define como máximo uno de los dos |
| `telemetry_profile` | `operator` | Consulta [Telemetría](#telemetry) |
| `lifecycle.exit_on_stdin_close` | `false` | Detener el nodo cuando se cierra su entrada estándar. Solo para un programa que supervisa el nodo |

## Génesis {#genesis}

Tanto el primer arranque como los reinicios requieren exactamente una fuente para la raíz de confianza del génesis: `genesis.expected_hash` o `genesis.expected_hash_file`. Las configuraciones de pares generadas utilizan la segunda opción, que apunta a `genesis.expected_hash` junto al bloque firmado. Conserve esa vinculación al copiar un perfil generado.

### `genesis.file` {#param-genesis-file}

Ruta del archivo con la carga útil del bloque génesis firmado que genera `kagami genesis sign`. Los perfiles generados suelen escribirla como un archivo Norito `.nrt`.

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

Clave pública del par de claves del génesis.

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

Archivo que contiene el ID de red, que es el hash del bloque génesis firmado. Kagami lo escribe al firmar el génesis. El nodo no se inicia si su bloque génesis o su cadena almacenada tienen un hash distinto.

El nodo necesita este ajuste o [`genesis.expected_hash`](#param-genesis-expected-hash) en cada inicio.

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

El propio ID de red, para un archivo que no deba hacer referencia a otro. Copia el valor completo que escribe Kagami, con su prefijo `hash:` y su suma de comprobación.

<param-table type="string" env="GENESIS_EXPECTED_HASH" />

### `genesis.manifest_json` {#param-genesis-manifest-json}

Ruta opcional del manifiesto de génesis sin firmar. El nodo lo compara con el bloque génesis firmado al iniciarse.

<param-table type="file-path" env="GENESIS_MANIFEST_JSON" />

## Red {#network}

### `network.address` <Badge text="required" /> {#param-network-address}

Dirección para la comunicación entre pares que usan el consenso (sumeragi) y la sincronización de bloques (block_sync).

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

Dirección entre pares (externa, tal como la ven otros nodos).

Se propagará a los nodos conectados para que estos puedan propagarla a otros nodos.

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

El número máximo de nodos que reciben un mensaje de sincronización de bloques.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[network]
block_gossip_size = 8
```

:::

### `network.block_gossip_period_ms` {#param-network-block-gossip-period-ms}

El intervalo de tiempo entre los mensajes de sincronización de bloques. El intervalo más corto es de 100 milisegundos, y `network.block_gossip_max_period_ms` fija el más largo (30 segundos de forma predeterminada).

Una propagación más frecuente acorta el tiempo de sincronización, pero puede sobrecargar la red.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[network]
block_gossip_period_ms = 1_000
```

:::

### `network.transaction_gossip_size` {#param-network-transaction-gossip-size}

Número máximo de transacciones en un mensaje de lote de gossip, hasta 512.

Un tamaño menor alarga el tiempo de sincronización, pero es útil si hay mucha pérdida de paquetes.

<param-table type=number default-value=500 />

::: code-group

```toml [Config File]
[network]
transaction_gossip_size = 256
```

:::

### `network.transaction_gossip_period_ms` {#param-network-transaction-gossip-period-ms}

Período para volver a enviar a los nodos las transacciones pendientes. Una transacción nueva se reenvía de inmediato y no espera a que transcurra este período.

<param-table type=millis default-value=1_000 default-note="1 second" />

::: code-group

```toml [Config File]
[network]
transaction_gossip_period_ms = 5_000
```

:::

### `network.idle_timeout_ms` {#param-network-idle-timeout-ms}

Tiempo tras el que se termina la conexión con un nodo si este está inactivo.

<param-table type=millis default-value=300_000 default-note="5 minutes" />

::: code-group

```toml [Config File]
[network]
idle_timeout_ms = 300_000
```

:::

### Límites de conexión y acceso {#network-limits}

| Ajuste | Valor predeterminado | Propósito |
| ------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| `network.max_incoming` | sin límite | Conexiones entrantes de nodos simultáneas |
| `network.max_total_connections` | límite integrado | Total de conexiones de nodos simultáneas |
| `network.preauth_timeout_ms` | `30_000` | Tiempo para que una conexión nueva demuestre su identidad |
| `network.preauth_max_connections_per_ip` | `8` | Conexiones desde una dirección IP que aún no han demostrado su identidad |
| `network.dial_timeout_ms` | `5_000` | Límite de tiempo para un intento de conexión saliente |
| `network.allowlist_only` | `false` | Aceptar solo los nodos cuya clave está en `network.allow_keys` |
| `network.allow_keys`, `network.deny_keys` | vacío | Claves públicas de los nodos que se aceptan o se rechazan |
| `network.allow_cidrs`, `network.deny_cidrs` | vacío | Rangos de direcciones IP que se aceptan o se rechazan |
| `network.max_frame_bytes` | unos 32 MiB | Mensaje cifrado más grande. Env: `P2P_MAX_FRAME_BYTES` |

### Transporte y nodos de retransmisión {#network-transport}

| Ajuste | Valor predeterminado | Propósito |
| ----------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `network.quic_enabled` | `false` | Mantén `false`. Los nodos se conectan con TLS sobre TCP, y el nodo no se inicia con `true`. Env: `P2P_QUIC` |
| `network.tcp_nodelay` | `true` | Enviar sin demora los paquetes TCP pequeños. Env: `P2P_TCP_NODELAY` |
| `network.p2p_proxy` | ninguno | Proxy para las conexiones salientes con otros nodos |
| `network.relay_mode` | `disabled` | Reenvío para los nodos que no pueden conectarse entre sí: `disabled`, `hub`, `spoke` o `assist` |
| `network.relay_hub_addresses` | vacío | Concentradores de retransmisión a los que se conecta un nodo `spoke` o `assist` |
| `network.soranet_vpn.enabled` | `false` | Servicio de VPN de SoraNet. Consulta [SoraNet](/es/blockchain/sora-nexus-services.md#soranet) |

## Torii {#torii}

### `torii.address` <Badge text="required" /> {#param-torii-address}

Dirección en la que debe escuchar el servidor Torii y a la que los clientes envían sus solicitudes.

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

El número máximo de bytes del cuerpo sin procesar de una solicitud que aceptan los [endpoints de Torii](/es/reference/torii-endpoints.md).

Este límite se usa para prevenir ataques DOS.

<param-table>
<template #type>

Número (de bytes)

</template>
<template #default-value>

`64_000_000` (64 millones de bytes)

</template>
</param-table>

::: code-group

```toml [Config File]
[torii]
max_content_len = 64_000_000
```

:::

### `torii.query_idle_time_ms` {#param-torii-query-idle-time-ms}

Tiempo que una consulta puede permanecer en el almacén si no se accede a ella.

<param-table type=millis default-value=10_000 default-note="10 seconds" />

::: code-group

```toml [Config File]
[torii]
query_idle_time_ms = 10_000
```

:::

### `torii.query_store_capacity` {#param-torii-query-store-capacity}

Límite superior del número de consultas activas.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity = 128
```

:::

### `torii.query_store_capacity_per_user` {#param-torii-query-store-capacity-per-user}

Límite superior del número de consultas activas de un solo usuario.

<param-table type=number default-value=128 />

::: code-group

```toml [Config File]
[torii]
query_store_capacity_per_user = 128
```

:::

### Límites de solicitudes {#torii-limits}

Los límites de frecuencia marcados como "muy alto" no ralentizan el uso normal. Define valores más bajos en un nodo público.

| Ajuste | Valor predeterminado | Propósito |
| --------------------------------------------- | --------- | ----------------------------------------------------------------------- |
| `torii.transport.http.max_connections` | `1024` | Conexiones TCP simultáneas |
| `torii.transport.http.max_connections_per_ip` | `64` | Conexiones TCP desde una dirección IP |
| `torii.transport.http.max_streams_per_client` | `32` | Flujos de eventos y sesiones WebSocket de un cliente |
| `torii.transport.trusted_proxy_cidrs` | vacío | Proxies inversos cuya cabecera `X-Forwarded-For` indica la dirección del cliente |
| `torii.preauth_rate_per_ip_per_sec` | muy alto | Solicitudes por segundo desde una dirección IP |
| `torii.query_rate_per_authority_per_sec` | muy alto | Consultas por segundo de una cuenta |
| `torii.tx_rate_per_authority_per_sec` | muy alto | Transacciones por segundo de una cuenta |
| `torii.query_max_inflight` | `256` | Consultas que se ejecutan a la vez |
| `torii.query_heavy_max_inflight` | `64` | Consultas costosas que se ejecutan a la vez |
| `torii.app_api_default_list_limit` | `100` | Filas de una respuesta de lista cuando el cliente no fija un límite |
| `torii.app_api_max_list_limit` | `500` | Máximo de filas que puede solicitar un cliente |
| `torii.events_buffer_capacity` | `10_000` | Eventos que se conservan para los clientes de flujo lentos |
| `torii.ws_message_timeout_ms` | `10_000` | Límite de tiempo para un mensaje WebSocket |

### Autenticación {#torii-auth}

Para ver las cabeceras de las solicitudes, consulta [Resumen de la autenticación](/es/reference/torii-endpoints.md#authentication-at-a-glance).

| Ajuste | Valor predeterminado | Propósito |
| ---------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `torii.operator_signatures.enabled` | `true` | Aceptar solicitudes de operador firmadas |
| `torii.operator_signatures.allow_node_key` | `true` | Aceptar solicitudes firmadas con la clave del nodo |
| `torii.operator_signatures.allowed_public_keys` | vacío | Otras claves públicas de operador |
| `torii.operator_auth.enabled` | `false` | Exigir además una sesión de operador, que se inicia con una passkey (WebAuthn). Una sesión no sustituye la firma de la solicitud |
| `torii.operator_auth.tokens` | vacío | Tokens que pueden registrar la primera passkey |
| `torii.operator_auth.webauthn.rp_id`, `torii.operator_auth.webauthn.origins` | ninguno | Dominio y direcciones web para las passkeys |
| `torii.app_auth_max_clock_skew_secs` | `60` | Diferencia de reloj permitida para las solicitudes de cuenta firmadas |
| `torii.app_auth_nonce_ttl_secs` | `300` | Tiempo durante el que el nodo recuerda el nonce de una solicitud. Debe ser más del doble de la diferencia de reloj |
| `torii.require_api_token` | `false` | Exigir un token de API para las rutas de aplicación |
| `torii.api_tokens` | ninguno | Tokens de API aceptados |

### Servicios {#torii-services}

| Ajuste | Valor predeterminado | Propósito |
| -------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `torii.data_dir` | `./storage/torii` | Archivos que guarda Torii, como adjuntos y colas de webhooks |
| `torii.transport.https.address` | ninguno | Punto de escucha HTTPS adicional. Define también `certificate_chain` y `private_key` en la misma tabla |
| `torii.cors.enabled`, `torii.cors.allowed_origins` | `false`, vacío | Páginas web de otros dominios que pueden llamar a Torii |
| `torii.mcp.enabled` | `true` | Ruta `/v1/mcp` para agentes de IA |
| `torii.mcp.profile` | `read_only` | Herramientas que pueden usar los agentes: `read_only`, `writer` u `operator` |
| `torii.connect.enabled` | `true` | Sesiones de billetera de IrohaConnect. Env: `CONNECT_ENABLED` |
| `torii.webhooks_enabled` | `true` | Rutas de webhooks. Env: `TORII_WEBHOOKS_ENABLED` |
| `torii.push.enabled` | `false` | Notificaciones push para móviles |
| `torii.iso_bridge.enabled` | `false` | Mensajes de pago ISO 20022. Env: `ISO_BRIDGE_ENABLED` |
| `torii.zk_prover_enabled` | `true` | Comprobaciones de pruebas en segundo plano para los adjuntos. Env: `TORII_ZK_PROVER_ENABLED` |
| `torii.transport.norito_rpc.stage` | `ga` | Clientes que pueden usar cuerpos en Norito. Consulta [Norito](/es/reference/norito.md) |
| `torii.account_onboarding` | ninguno | Tabla que permite que el nodo pague la creación de cuentas |
| `torii.faucet` | ninguno | Tabla que envía activos de prueba a las cuentas nuevas |

## Registro de actividad {#logger}

### `logger.level` {#param-logger-level}

Nivel de detalle _general_ de los registros (consulta [`logger.filter`](#param-logger-filter) para una configuración más precisa).

<param-table default-value=INFO env=LOG_LEVEL>
<template #type>

Cadena; valores posibles:

- `TRACE`: todos los eventos, incluidas las operaciones de bajo nivel.
- `DEBUG`: mensajes de depuración, útiles para el diagnóstico.
- `INFO`: mensajes informativos generales.
- `WARN`: advertencias que indican posibles problemas.
- `ERROR`: errores que alteran el funcionamiento normal, pero permiten seguir operando.

Elige el nivel que mejor se adapte a tu caso. Consulta [Stack Overflow](https://stackoverflow.com/questions/2031163/when-to-use-the-different-log-levels) para obtener más detalles sobre cómo usar los distintos niveles de registro.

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

Filtros de registro más precisos, además de [`logger.level`](#param-logger-level). Permite personalizar el nivel de detalle de los registros por _destino_ (target).

<param-table type=string env=LOG_FILTER>
<template #type>

Cadena formada por una o varias directivas separadas por comas. Cada directiva puede tener el correspondiente _nivel_ máximo de detalle, que habilita (es decir, _selecciona_) los intervalos (spans) y eventos que coinciden. Iroha considera que los niveles menos exclusivos (como `trace` o `info`) son más detallados que los más exclusivos (como `error` o `warn`).

A grandes rasgos, la sintaxis de las directivas consta de varias partes:

```
target[span{field=value}]=level
```

Para obtener más detalles, consulta la [documentación de `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html).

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

::: info Combinación con [`logger.level`](#param-logger-level)

`logger.filter` funciona _junto_ con [`logger.level`](#param-logger-level), y ninguno de los dos sobrescribe al otro.

Por ejemplo, si `logger.level` es `INFO` y `logger.filter` es `iroha_core=debug`, el conjunto de filtros resultante será `info,iroha_core=debug` (es decir, `info` para todos los módulos y `debug` para `iroha_core`).

:::

### `logger.format` {#param-logger-format}

Formato de los registros.

<param-table default-value=full env=LOG_FORMAT>
<template #type>

Cadena; valores posibles:

- `full`: el formateador predeterminado. Emite registros de una sola línea, legibles para las personas, por cada evento que se produce, y muestra el contexto del intervalo (span) actual antes de la representación con formato del evento.
- `compact`: una variante del formateador predeterminado, optimizada para líneas cortas. Los campos del contexto del intervalo (span) actual se añaden a los campos del evento con formato y no se muestran los nombres de los intervalos; el nivel de detalle se abrevia a un solo carácter.
- `pretty`: emite registros de varias líneas con un formato muy cuidado, optimizados para la lectura humana. Está pensado sobre todo para el desarrollo y la depuración en local, o para aplicaciones de línea de comandos, donde el análisis automático y el almacenamiento compacto de los registros importan menos que la legibilidad y el atractivo visual.
- `json`: produce registros JSON delimitados por saltos de línea. Está pensado para producción, en sistemas donde las herramientas de análisis y visualización consumen los registros estructurados como JSON. La salida JSON no está optimizada para la lectura humana.

Para ver más detalles y ejemplos de salida, consulta la [documentación de `tracing-subscriber`](https://docs.rs/tracing-subscriber/latest/tracing_subscriber/fmt/format/index.html).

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

Usar colores ANSI en la salida del terminal. `iroha3d` siempre sustituye este valor por el de su opción [`--terminal-colors`](../iroha3d-cli.md#arg-terminal-colors), así que define la opción en su lugar.

## Kura {#kura}

_Kura_ es el motor de almacenamiento persistente de Iroha (significa _almacén_ en japonés).

### `kura.blocks_in_memory` {#param-kura-blocks-in-memory}

Se guardan en memoria como máximo los últimos N bloques.

Los bloques más antiguos se eliminan de la memoria y se cargan desde el disco si se necesitan.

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

Modo de inicialización de Kura. `strict` es el modo normal y predeterminado: valida el historial canónico, los artefactos de recuperación, los índices auxiliares y la contabilidad del almacenamiento antes de que el nodo pase a estar activo.

`fast` es un modo de emergencia con servicio degradado que sirve para recuperar la visibilidad operativa cuando una auditoría completa durante el inicio supondría un riesgo de interrupción. Requiere un almacenamiento inicializado previamente con `strict` y una generación de instantánea actual que contenga exactamente cinco artefactos: `snapshot.data`, `snapshot.sha256`, `snapshot.sig`, `snapshot.fast.norito` y `snapshot.merkle.json`. Una firma de operador con separación de dominios vincula el resumen criptográfico anunciado de la carga útil y el manifiesto acotado; el manifiesto vincula la longitud de la carga útil, la identidad de la cadena y de la red, la altura y el hash terminales, el hash de la política SCCP y la presencia de linaje de inicialización (bootstrap). El modo Fast rechaza el linaje de inicialización y exige que el Kura duradero tenga exactamente el mismo límite de marcador, recuento y último bloque. Los nodos de la primera versión aceptan exactamente esos cinco artefactos y rechazan cualquier otro número de artefactos o conjunto de nombres de archivo.

Fast inventaría esos cinco nombres y vincula los archivos de carga útil y de Merkle mediante metadatos, pero no lee, calcula el hash, analiza ni decodifica su contenido. Construye un estado mínimo de World y SORA Nexus a partir del manifiesto firmado, mapea en modo de solo lectura el prefijo exacto de hashes de Kura y deja sin abrir el World de la instantánea, el vector de hashes de bloques, el historial de transacciones, los índices derivados y los diarios duraderos de recuperación. Se posponen las auditorías de Merkle y de la forma canónica y la semántica de la instantánea; la conciliación histórica de bloques, finalidad y SCCP; la recuperación de la altura activa de Sumeragi; los diarios de fusión y consultas; las fuentes de manifiestos y cumplimiento de carriles; los archivos de SoraFS respaldados por Kura; el cómputo recursivo del almacenamiento; y los conciliadores de servicios opcionales. La admisión local de transacciones, las propuestas, la votación, las escrituras canónicas y los productores auxiliares permanecen deshabilitados. El propio Kura rechaza el inicio de escritores y las modificaciones duraderas; las colas de persistencia de la canalización y de FASTPQ rechazan el trabajo inmediatamente, en lugar de retenerlo o codificarlo. Las APIs de lectura de Kura también deshabilitan la reparación y la sincronización para garantizar durabilidad: los registros auxiliares temporales no se promueven, los artefactos de carriles ausentes no se publican y las barreras de progreso no se sincronizan con fsync. No se inician Sumeragi ni la difusión de transacciones. Torii solo expone operaciones de salud, actividad, disponibilidad, pares y configuración; la versión de API, el estado, las métricas y todas las rutas ordinarias de estado e historial permanecen inaccesibles. La disponibilidad sigue sin alcanzarse hasta reiniciar en modo Strict.

Usa `fast` solo durante un incidente. Cuando el servicio sea estable, detén el nodo, restablece `strict` y reinícialo para que todas las comprobaciones aplazadas y las reconstrucciones de índices se ejecuten antes de que el nodo vuelva a producir bloques. El modo Fast no requiere el registro de combinación aplazado y no crea, repara, trunca ni importa almacenamiento canónico; los sufijos no publicados y las etapas de recuperación auxiliares pendientes se ignoran sin leerlos ni modificarlos, y se dejan para la recuperación en modo Strict. El linaje de instantáneas importadas que solo contienen hashes sigue sin estar disponible. Si falta la instantánea actual o no es válida, el inicio falla de inmediato; el modo Fast nunca recurre a un mundo vacío ni a una reconstrucción mediante la reproducción del historial.

<param-table default-value=strict>
<template #type>

Cadena; valores posibles:

- `strict`: validación completa y producción normal de bloques
- `fast`: inicio de emergencia limitado; el nodo no produce bloques hasta un reinicio en modo Strict

</template>
</param-table>

::: code-group

```toml [Config File]
[kura]
init_mode = "fast"
```

:::

### `kura.store_dir` {#param-kura-store-dir}

Especifica el directorio[^paths] donde se guardan los bloques.

Consulta también: [`snapshot.store_dir`](#param-snapshot-store-dir).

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

### Uso de disco y durabilidad {#kura-durability}

| Ajuste | Valor predeterminado | Propósito |
| --------------------------- | --------- | ---------------------------------------------------------------------------------------------------------- |
| `kura.max_disk_usage_bytes` | `0` | Espacio de disco máximo para el almacenamiento de bloques; `0` significa sin límite. Env: `KURA_MAX_DISK_USAGE_BYTES` |
| `kura.fsync_mode` | `batched` | `batched` vuelca las escrituras en el disco cada cierto intervalo; `always` las vuelca después de cada escritura. Env: `KURA_FSYNC_MODE` |
| `kura.fsync_interval_ms` | `50` | Intervalo para `batched`. Env: `KURA_FSYNC_INTERVAL_MS` |

### `kura.debug.output_new_blocks` <Badge type="warning" text="debug" /> {#param-kura-debug-output-new-blocks}

Indicador que habilita la impresión de los bloques nuevos en la consola.

<param-table env=KURA_DEBUG_OUTPUT_NEW_BLOCKS default-value=false>
<template #type>

Booleano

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

## Cola {#queue}

### `queue.capacity` {#param-queue-capacity}

Límite superior del número de transacciones que esperan en la cola.

<param-table type=number default-value=262_144 />

::: code-group

```toml [Config File]
[queue]
capacity = 1_048_576
```

:::

### `queue.capacity_per_user` {#param-queue-capacity-per-user}

Límite superior del número de transacciones de un solo usuario que esperan en la cola.

Usa esta opción para limitar el ritmo de envío.

<param-table type=number default-value=16_384 />

::: code-group

```toml [Config File]
[queue]
capacity_per_user = 1_024
```

:::

### `queue.transaction_time_to_live_ms` {#param-queue-transaction-time-to-live-ms}

La transacción se descarta pasado este tiempo si sigue en la cola.

<param-table type=millis default-value=86_400_000 default-note="24 hours" />

::: code-group

```toml [Config File]
[queue]
transaction_time_to_live_ms = 43_200_000
```

:::

### Otros límites de la cola {#queue-other}

| Ajuste | Valor predeterminado | Propósito |
| --------------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `queue.max_retained_bytes` | 128 MiB | Memoria estimada para las transacciones en cola |
| `queue.expired_cull_interval_ms` | `1_000` | Tiempo entre las comprobaciones de transacciones vencidas |
| `queue.anonymous_ballots.pending_limit` | `1_024` | Papeletas anónimas del Parlamento ya comprobadas que esperan un bloque. No consumen `queue.capacity` |

## Sumeragi {#sumeragi}

Sumeragi es el motor de [consenso](/es/blockchain/consensus.md). El modo de consenso, la cadencia de bloques, el comité y el quórum proceden del génesis y del libro mayor. Los ajustes de esta sección solo controlan el nodo local.

### `sumeragi.role` {#param-sumeragi-role}

Qué hace el nodo en el consenso.

<param-table default-value=validator>
<template #type>

Cadena; valores posibles:

- `validator`: participa en la construcción de bloques y en la votación
- `observer`: recibe bloques y no vota

</template>
</param-table>

::: code-group

```toml [Config File]
[sumeragi]
role = "observer"
```

:::

### Seguridad de las claves {#sumeragi-key-safety}

Un validador nunca debe firmar dos votos distintos para el mismo paso. Estos archivos lo evitan después de un reinicio. No los restaures desde una copia de seguridad.

| Ajuste | Valor predeterminado | Propósito |
| -------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `sumeragi.records_dir` | junto a `kura.store_dir`, con el nombre `<name>-sumeragi-records` | Registro de lo que ha firmado cada clave de consenso. Debe estar fuera de `kura.store_dir` |
| `sumeragi.installation_log` | junto a `kura.store_dir`, con el nombre `<name>-sumeragi-installation.log` | Registro de las claves instaladas en este nodo. Debe estar fuera de `records_dir` |
| `sumeragi.retired_keys` | vacío | Claves de consenso antiguas después de una rotación. Mantenlas en la lista de forma permanente |
| `sumeragi.keys.allowed_algorithms` | `["bls_normal", "ml-dsa"]` | Algoritmos aceptados para las claves de consenso |
| `sumeragi.keys.activation_lead_blocks` | `1` | Número mínimo de bloques entre la publicación de una clave nueva y su uso |
| `sumeragi.keys.overlap_grace_blocks` | `8` | Bloques durante los que son válidas tanto la clave antigua como la nueva |

### Ajustes manuales de tiempos {#sumeragi-timing}

El nodo elige estos valores según el tamaño del comité. Define uno solo después de medir un problema. El nodo comprueba el conjunto completo al iniciarse.

| Ajuste | Hasta 9 miembros | 10 o más miembros | Propósito |
| ---------------------------------- | --------------- | ------------------ | --------------------------------------------------- |
| `sumeragi.view_timeout_base_ms` | `2000` | `3000` | Primer límite de tiempo de una vista |
| `sumeragi.view_timeout_max_ms` | `30000` | `30000` | Límite de tiempo más largo de una vista |
| `sumeragi.rebroadcast_interval_ms` | `500` | `1000` | Tiempo hasta que un nodo vuelve a enviar sus votos |
| `sumeragi.status_keepalive_ms` | `5000` | `5000` | Tiempo entre mensajes de estado en inactividad |
| `sumeragi.build_timeout_ms` | `200` | `200` | Tiempo de que dispone un líder para construir un bloque |
| `sumeragi.fetch_retry_ms` | `250` | `500` | Tiempo hasta que se vuelve a solicitar el cuerpo de un bloque que falta |
| `sumeragi.sync_batch` | `64` | `64` | Entradas en una solicitud de sincronización |
| `sumeragi.sync_retry_ms` | `1000` | `1000` | Tiempo hasta que se repite una solicitud de sincronización |
| `sumeragi.max_observers` | `64` | `64` | Observadores de los que el nodo hace seguimiento |

## SORA Nexus {#nexus}

`[nexus]` describe los carriles y los espacios de datos de la red. El génesis firmado fija la mayor parte de esta sección, así que los nodos con valores distintos no se inician. Cámbiala solo mediante el archivo que comparten todos los nodos. Consulta [Carriles y espacios de datos](/es/blockchain/lanes-and-dataspaces.md).

| Ajuste | Valor predeterminado | Propósito |
| ---------------------------------------- | ---------- | ------------------------------------------------------------ |
| `nexus.lane_count`, `nexus.lane_catalog` | `1`, vacío | Carriles al inicio de la red |
| `nexus.dataspace_catalog` | vacío | Espacios de datos además de `universal` |
| `nexus.routing_policy` | integrado | Reglas que envían una transacción a un carril |
| `nexus.autoscale.enabled` | `false` | Añadir y quitar carriles a medida que cambia la carga |
| `nexus.registry.manifest_directory` | ninguno | Directorio de los archivos de manifiesto de los carriles |
| `nexus.compliance.enabled` | `false` | Comprobar las transacciones de los carriles según una política |
| `nexus.storage.local_budget_bytes` | ninguno | Espacio total de disco para bloques, instantáneas de estado y datos de SoraFS |

## Liquidación privada atómica de SORA Nexus {#nexus-atomic-private-settlement}

`[nexus.atomic_private_settlement]` limita el almacenamiento y las solicitudes que usa un nodo para la [liquidación privada](/es/get-started/atomic-private-settlement.md). Estos ajustes no habilitan la función ni cambian lo que acepta la cadena. Eso lo decide la política en la cadena.

| Ajuste | Valor predeterminado | Propósito |
| ----------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `sidecar_max_records` | `256` | Registros cifrados de liquidación que se conservan en este nodo |
| `sidecar_max_total_bytes` | 3 GiB | Tamaño total de esos registros |
| `sidecar_max_unbound_records_per_sponsor` | `32` | Registros que puede tener un patrocinador antes de que los validadores los certifiquen |
| `sidecar_max_unbound_bytes_per_sponsor` | 384 MiB | Tamaño de los registros que puede tener un patrocinador antes de que los validadores los certifiquen |
| `max_inflight_requests` | `32` | Solicitudes de un mismo tipo que se ejecutan a la vez |
| `max_inflight_requests_per_account` | `8` | Solicitudes de una misma cuenta que se ejecutan a la vez |

## Instantánea {#snapshot}

Este módulo se encarga de leer y escribir instantáneas de la [vista del estado mundial](/es/blockchain/world#world-state-view-wsv).

Las instantáneas guardan un punto de control serializado de la vista del estado mundial para que un nodo pueda reiniciarse sin reproducir todos los bloques desde Kura. Kura sigue siendo el historial duradero de bloques y la fuente de verdad para la reproducción; las instantáneas son una vía de aceleración. Durante el inicio, Iroha compara los metadatos de la instantánea con la cadena configurada y los bloques almacenados antes de decidir si carga una instantánea o recurre a la reproducción.

::: tip Borrar las instantáneas

Si algo va mal en el sistema de instantáneas y quieres empezar desde cero (en lo que respecta a las instantáneas), puedes eliminar el directorio que indica [`snapshot.store_dir`](#param-snapshot-store-dir).

:::

### `snapshot.mode` {#param-snapshot-mode}

Modo en el que funciona el sistema de instantáneas.

<param-table default-value=read_write env=SNAPSHOT_MODE>
<template #type>

Cadena; valores posibles:

- `read_write`: Iroha crea instantáneas con el período que indica [`snapshot.create_every_ms`](#param-snapshot-create-every-ms). Durante el inicio, Iroha lee la instantánea existente (si la hay) y verifica que esté al día con el almacenamiento de bloques.
- `readonly`: similar a `read_write`, pero Iroha no crea ninguna instantánea.
- `disabled`: Iroha no crea instantáneas nuevas ni lee una existente durante el inicio.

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

Frecuencia de las instantáneas.

<param-table type=millis default-value=600_000 default-note="10 minutes" />

::: code-group

```toml [Config File]
[snapshot]
create_every_ms = 60_000
```

:::

### `snapshot.store_dir` {#param-snapshot-store-dir}

Directorio donde se guardan las instantáneas. Si cambias `kura.store_dir` y omites este ajuste, el nodo usa el directorio `snapshot` que está dentro de él.

Consulta también: [`kura.store_dir`](#param-kura-store-dir)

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

### Firma y tamaño {#snapshot-signing}

| Ajuste | Valor predeterminado | Propósito |
| ---------------------------------- | -------- | --------------------------------------------------- |
| `snapshot.signing_private_key` | clave del nodo | Clave que firma las instantáneas nuevas |
| `snapshot.verification_public_key` | clave del nodo | Clave que comprueba una instantánea antes de que el nodo la cargue |
| `snapshot.max_payload_bytes` | 1 GiB | Instantánea más grande que carga el nodo |

## Telemetría {#telemetry}

`telemetry_profile` controla qué mediciones hace el nodo y qué rutas las ofrecen. La sección `[telemetry]` es independiente y opcional. Envía diagnósticos del nodo a un recolector de telemetría externo.

### `telemetry_profile` {#param-telemetry-profile}

<param-table default-value=operator env=TELEMETRY_PROFILE>
<template #type>

Cadena; valores posibles:

- `disabled`: sin telemetría
- `operator`: métricas y rutas de estado
- `extended`: `operator` más mediciones más lentas y detalladas
- `developer`: `operator` más salidas para desarrolladores
- `full`: todo lo que admite la compilación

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

La URL de WebSocket del recolector de telemetría. Debe empezar por `ws://` o `wss://`.

<param-table type=string />

::: code-group

```toml [Config File]
[telemetry]
url = "ws://telemetry.example.com/submit"
```

:::

### `telemetry.min_retry_period_ms` {#param-telemetry-min-retry-period-ms}

Período mínimo de espera antes de volver a conectarse.

<param-table type=millis default-value=1_000  default-note="1 second" />

::: code-group

```toml [Config File]
[telemetry]
min_retry_period_ms = 5_000
```

:::

### `telemetry.max_retry_delay_exponent` {#param-telemetry-max-retry-delay-exponent}

Exponente máximo de 2 que se usa para aumentar la espera entre reconexiones.

<param-table type=number default-value=4 />

::: code-group

```toml [Config File]
[telemetry]
max_retry_delay_exponent = 4
```

:::

### `dev_telemetry.out_file` {#param-dev-telemetry-out-file}

Ruta del archivo en el que se escribe la telemetría de desarrollo

<param-table type=file-path />

::: code-group

```toml [Config File]
[dev_telemetry]
out_file = "/path/to/file.json"
```

:::

### Alertas e integridad {#telemetry-other}

| Ajuste | Valor predeterminado | Propósito |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `telemetry.telegram_bot_key`, `telemetry.telegram_chat_id` | ninguno | Enviar alertas a un chat de Telegram. Define ambos |
| `telemetry.telegram_min_level` | ninguno | Nivel más bajo que provoca una alerta, como `WARN` |
| `telemetry_integrity.enabled` | `true` | Enlazar con hashes los registros exportados, para que se note si falta alguno |
| `telemetry_integrity.state_dir` | ninguno | Directorio que conserva la cadena de hashes después de un reinicio |

## Almacenamiento y ejecución {#storage-and-execution}

| Ajuste | Valor predeterminado | Propósito |
| -------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `tiered_state.enabled` | `false` | Mover al disco el estado que no se usa con frecuencia |
| `tiered_state.cold_store_root` | ninguno | Directorio para ese estado |
| `pipeline.workers` | `0` | Hilos que preparan las transacciones; con `0`, elige el nodo |
| `pipeline.parallel_apply` | `true` | Aplicar en paralelo las transacciones sin conflictos |
| `concurrency.scheduler_max_threads` | `0` | Máximo de hilos del planificador; `0` usa todos los procesadores. Env: `CONCURRENCY_SCHEDULER_MAX` |
| `accel.enable_simd`, `accel.enable_metal`, `accel.enable_cuda` | `true` | Usar la aceleración por hardware cuando está disponible. Sin ella, los resultados son los mismos |
| `accel.max_gpus` | ninguno | Máximo de GPU que usa el nodo; `0` no usa ninguna |
| `norito.max_archive_len` | 1 GiB | Archivo Norito más grande que lee el nodo. Env: `NORITO_MAX_ARCHIVE_LEN` |
| `crypto.sm_intrinsics` | `auto` | Instrucciones del procesador para los algoritmos SM: `auto`, `force-enable` o `force-disable`. Env: `CRYPTO_SM_INTRINSICS` |

Los algoritmos con los que pueden firmar las cuentas proceden del génesis, no de `[crypto]`.

## Hora de la red {#nts}

`[nts]` compara los relojes de los nodos. No cambia el consenso ni las marcas de tiempo de los bloques.

| Ajuste | Valor predeterminado | Propósito |
| ------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `nts.sample_interval_ms` | `5_000` | Tiempo entre muestras de reloj |
| `nts.max_offset_ms` | `1_000` | Diferencia de reloj a partir de la cual el nodo informa de un problema. Env: `NTS_MAX_OFFSET_MS` |
| `nts.enforcement_mode` | `warn` | `warn` anota un problema en el registro; `reject` también rechaza las transacciones que dependen de la hora de la red. Env: `NTS_ENFORCEMENT_MODE` |

## Secciones de servicios {#services}

Cada una de estas secciones configura un servicio opcional. Sigue el enlace para ver los ajustes que necesita el servicio.

| Sección | Valor predeterminado | Propósito | Más información |
| ------------------------ | ------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[sorafs]` | Desactivado | Almacenamiento de archivos, fijación y puerta de enlace | [SoraFS](/es/blockchain/sora-nexus-services.md#sorafs) |
| `[soracloud_runtime]` | Sin ajuste de activación; sigue al libro mayor | Aplicaciones alojadas y máquinas virtuales de Inrou | [Soracloud](/es/blockchain/sora-nexus-services.md#soracloud) |
| `[streaming]` | Activado | Claves y archivos de sesión para el streaming de Norito | [Norito Streaming](/es/reference/norito.md#norito-streaming) |
| `[gov]` | Fijado por el génesis | Activos de votación, fianzas, tamaños de los comités y períodos de votación | [Gobernanza](/es/blockchain/governance.md) |
| `[oracle]` | Fijado por el génesis | Recompensas, penalizaciones y número de aprobaciones de los oráculos | [Código fuente de la configuración](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
| `[confidential]`, `[zk]` | Lo define `confidential.enabled` | Activos privados y comprobación de pruebas | [Transacciones anónimas](/es/blockchain/anonymous-transactions.md) |
| `[fraud_monitoring]` | Desactivado si no hay endpoints | Servicios externos de evaluación de riesgos | [Supervisión del fraude](/es/guide/security/fraud-monitoring.md) |
| `[sccp]` | Activado | Proceso de mantenimiento de los clientes entre cadenas | [Código fuente de la configuración](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user/sccp.rs) |
| `[compute]`, `[content]` | `compute` está desactivado | Llamadas de cómputo y rutas de contenido | [Código fuente de la configuración](https://github.com/hyperledger-iroha/iroha/blob/ccca3ef0fa9c63f930aaeeb6f3a922805c3a5d76/crates/iroha_config/src/parameters/user.rs) |
